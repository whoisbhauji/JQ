import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '6mb' }));

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

/**
 * Extract plain readable text from a Google Docs API Document JSON payload,
 * including paragraphs, bullet items, and tables (rows joined by " | ").
 */
function extractTextFromGoogleDocJson(doc: any): string {
  const lines: string[] = [];

  function readParagraph(paragraph: any): string {
    if (!paragraph?.elements) return '';
    return paragraph.elements
      .map((el: any) => el?.textRun?.content ?? '')
      .join('')
      .replace(/\r/g, '')
      .trim();
  }

  function walkContent(content: any[]) {
    if (!Array.isArray(content)) return;
    for (const element of content) {
      if (element.paragraph) {
        const text = readParagraph(element.paragraph);
        if (text) lines.push(text);
      } else if (element.table?.tableRows) {
        for (const row of element.table.tableRows) {
          const cells: string[] = [];
          for (const cell of row.tableCells ?? []) {
            const cellParts: string[] = [];
            for (const cellEl of cell.content ?? []) {
              if (cellEl.paragraph) {
                const t = readParagraph(cellEl.paragraph);
                if (t) cellParts.push(t);
              }
            }
            cells.push(cellParts.join(' '));
          }
          const rowLine = cells.filter(Boolean).join(' | ');
          if (rowLine) lines.push(rowLine);
        }
      }
    }
  }

  if (doc?.body?.content) {
    walkContent(doc.body.content);
  }
  // Support multi-tab Google Docs if tabs array is present
  if (Array.isArray(doc?.tabs) && lines.length === 0) {
    for (const tab of doc.tabs) {
      if (tab?.documentTab?.body?.content) {
        walkContent(tab.documentTab.body.content);
      }
    }
  }

  return lines.join('\n');
}

/**
 * Proxy endpoint to fetch a Google Doc using the client's Google OAuth Bearer token
 * and return clean extracted text + metadata.
 */
app.get('/api/google/doc/:documentId', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Missing Google access token.' });
      return;
    }

    const { documentId } = req.params;
    if (!documentId || !/^[a-zA-Z0-9_-]{10,120}$/.test(documentId)) {
      res.status(400).json({ error: 'Invalid Google Document ID.' });
      return;
    }

    const docRes = await fetch(
      `https://docs.googleapis.com/v1/documents/${encodeURIComponent(documentId)}?includeTabsContent=true`,
      {
        headers: {
          Authorization: authHeader,
        },
      }
    );

    if (!docRes.ok) {
      const errBody = await docRes.text();
      res.status(docRes.status).json({
        error:
          docRes.status === 401
            ? 'Google session expired. Please sign in with Google again.'
            : docRes.status === 403 || docRes.status === 404
            ? 'Could not read this Google Doc. Confirm you have access to it and the URL or ID is correct.'
            : `Google Docs API error (${docRes.status})`,
        details: errBody.slice(0, 300),
      });
      return;
    }

    const docJson = await docRes.json();
    const extractedText = extractTextFromGoogleDocJson(docJson);

    res.json({
      documentId: docJson.documentId,
      title: docJson.title ?? 'Untitled Jyotish Doc',
      revisionId: docJson.revisionId ?? '',
      text: extractedText,
    });
  } catch (err: any) {
    console.error('Error fetching Google Doc:', err);
    res.status(500).json({ error: err?.message || 'Failed to read Google Doc.' });
  }
});

/**
 * Parse raw Jyotish Q&A text (from Google Doc or manual paste) into rich bilingual
 * multiple-choice (and occasional drag-match) questions with Graha abbreviation expansion
 * and classical Jyotish commentary via Gemini.
 */
app.post('/api/docs/parse', async (req, res) => {
  try {
    const { text, docTitle } = req.body as { text?: string; docTitle?: string };
    if (!text || typeof text !== 'string' || text.trim().length < 10) {
      res.status(400).json({ error: 'Document text is empty or too short to extract questions.' });
      return;
    }

    const ai = getGeminiClient();

    const trimmedText = text.trim().slice(0, 48000);

    const systemInstruction = `You are a classical Vedic Astrology (Jyotish Shastra) teacher and quiz designer.
Your job is to parse the user's Jyotish class Q&A notes into structured interactive quiz questions.

CRITICAL RULES:
1. Extract EVERY distinct question and answer present in the notes. Do NOT skip newly added questions at the bottom.
2. Recognize common Jyotish short forms / abbreviations used in class notes:
   - Sy / Su = Surya (Sun)
   - Ch / Mo = Chandra (Moon)
   - Ma / Ku = Mangala / Kuja (Mars)
   - Bu / Me = Budha (Mercury)
   - Gu / Ju / Br = Guru / Brihaspati (Jupiter)
   - Sk / Ve = Shukra (Venus)
   - Sa / Sn = Shani (Saturn)
   - Ra = Rahu (North Lunar Node)
   - Ke = Ketu (South Lunar Node)
   Also recognize Rashi names (Mesha/Aries, Vrishabha/Taurus, Mithuna/Gemini, Karka/Cancer, Simha/Leo, Kanya/Virgo, Tula/Libra, Vrishchika/Scorpio, Dhanu/Sagittarius, Makara/Capricorn, Kumbha/Aquarius, Meena/Pisces), Bhavas (Houses), Nakshatras, and Jyotish concepts.
3. BILINGUAL PRESENTATION (MANDATORY):
   - In every question "prompt", include BOTH the Indian/Sanskrit term AND the English term in parentheses (e.g., "Which Graha (Planet) rules Mesha Rashi (Aries)?").
   - For every multiple-choice option, provide both "indian" (Sanskrit/Indian name) and "english" (English equivalent), plus "shortForm" if it is a Graha or Rashi abbreviation (e.g., "Sy", "Gu", "Sk").
   - If a question/answer is a concept or number (like "1, 5, 9"), put the Sanskrit/Indian phrasing in "indian" (e.g., "1, 5, 9 (Trikona)") and English explanation in "english" (e.g., "Trine Houses").
4. PREFERRED STYLE: Generate "mcq" (4 plausible, distinct bilingual choices with exactly one correctChoiceId matching one choice's id: "a", "b", "c", or "d") for all standard Q&A items.
5. ACCEPTED ANSWERS: Populate "acceptedAnswers" with all valid typed answers a student might enter: the original doc short form (e.g. "Sy"), full Sanskrit name ("Surya"), alternate Sanskrit names ("Ravi"), and English name ("Sun").
6. ADDITIONAL JYOTISH WISDOM: For "additionalInfo", add 2-4 concise, accurate sentences of classical Jyotish context (exaltation/debilitation, drishti, tattva, karakatwa, or Brihat Parashara Hora Shastra nuance) beyond the bare doc answer.
7. Include a short practical "studyTip" (1 sentence) to help the student remember it.
8. Preserve the raw doc question in "originalDocQuestion" and raw doc answer in "originalDocAnswer".
9. Assign each question one of these exact categories:
   "Grahas (Planets)", "Rashis (Signs)", "Bhavas (Houses)", "Nakshatras (Lunar Mansions)", "Dignities & Aspects", "Yogas & Principles", "Class Notes".`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Document Title: ${docTitle || 'Jyotish Class Notes'}\n\nClass Q&A Document Content:\n${trimmedText}`,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  category: { type: Type.STRING },
                  prompt: { type: Type.STRING },
                  originalDocQuestion: { type: Type.STRING },
                  originalDocAnswer: { type: Type.STRING },
                  choices: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.STRING },
                        indian: { type: Type.STRING },
                        english: { type: Type.STRING },
                        shortForm: { type: Type.STRING },
                      },
                      required: ['id', 'indian', 'english'],
                    },
                  },
                  correctChoiceId: { type: Type.STRING },
                  canonicalAnswerIndian: { type: Type.STRING },
                  canonicalAnswerEnglish: { type: Type.STRING },
                  acceptedAnswers: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  additionalInfo: { type: Type.STRING },
                  studyTip: { type: Type.STRING },
                },
                required: [
                  'category',
                  'prompt',
                  'choices',
                  'correctChoiceId',
                  'canonicalAnswerIndian',
                  'canonicalAnswerEnglish',
                  'acceptedAnswers',
                  'additionalInfo',
                ],
              },
            },
          },
          required: ['questions'],
        },
      },
    });

    const rawJson = (response.text ?? '{"questions":[]}').trim();
    const parsed = JSON.parse(rawJson);

    const validCategories = new Set([
      'Grahas (Planets)',
      'Rashis (Signs)',
      'Bhavas (Houses)',
      'Nakshatras (Lunar Mansions)',
      'Dignities & Aspects',
      'Yogas & Principles',
      'Class Notes',
    ]);

    const normalizedQuestions = (parsed.questions || [])
      .filter((q: any) => q && q.prompt && Array.isArray(q.choices) && q.choices.length >= 2)
      .map((q: any, idx: number) => {
        // Stable deterministic ID based on normalized doc question so re-syncs detect newly added questions!
        const sigBase = (q.originalDocQuestion || q.prompt || `q-${idx}`)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')
          .slice(0, 48);
        const safeChoices = q.choices.slice(0, 4).map((c: any, cIdx: number) => ({
          id: c.id || ['a', 'b', 'c', 'd'][cIdx] || String(cIdx),
          indian: String(c.indian || c.english || '').trim(),
          english: String(c.english || c.indian || '').trim(),
          shortForm: c.shortForm ? String(c.shortForm).trim() : undefined,
        }));
        const hasCorrect = safeChoices.some((c: any) => c.id === q.correctChoiceId);
        return {
          id: `doc-${sigBase || idx}`,
          source: 'doc' as const,
          category: validCategories.has(q.category) ? q.category : 'Class Notes',
          style: 'mcq' as const,
          prompt: String(q.prompt).trim(),
          originalDocQuestion: q.originalDocQuestion ? String(q.originalDocQuestion).trim() : undefined,
          originalDocAnswer: q.originalDocAnswer ? String(q.originalDocAnswer).trim() : undefined,
          choices: safeChoices,
          correctChoiceId: hasCorrect ? q.correctChoiceId : safeChoices[0].id,
          canonicalAnswerIndian: String(q.canonicalAnswerIndian || safeChoices[0].indian).trim(),
          canonicalAnswerEnglish: String(q.canonicalAnswerEnglish || safeChoices[0].english).trim(),
          acceptedAnswers: Array.isArray(q.acceptedAnswers)
            ? q.acceptedAnswers.map((a: any) => String(a).trim()).filter(Boolean)
            : [String(q.canonicalAnswerIndian || ''), String(q.canonicalAnswerEnglish || '')].filter(Boolean),
          additionalInfo: String(q.additionalInfo || '').trim(),
          studyTip: q.studyTip ? String(q.studyTip).trim() : undefined,
        };
      });

    res.json({
      questions: normalizedQuestions,
      count: normalizedQuestions.length,
    });
  } catch (err: any) {
    console.error('Error parsing Jyotish doc:', err);
    const status = err?.status || err?.code === 429 ? 429 : 500;
    res.status(status).json({
      error: err?.message || 'Failed to parse document with Gemini.',
    });
  }
});

/**
 * On-demand deeper Vedic Astrology commentary for any question.
 */
app.post('/api/jyotish/explain', async (req, res) => {
  try {
    const { prompt, answerIndian, answerEnglish, originalDocAnswer } = req.body as {
      prompt?: string;
      answerIndian?: string;
      answerEnglish?: string;
      originalDocAnswer?: string;
    };

    if (!prompt) {
      res.status(400).json({ error: 'Question prompt is required.' });
      return;
    }

    const ai = getGeminiClient();

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Question: ${prompt}
Correct Answer: ${answerIndian || ''} (${answerEnglish || ''})
${originalDocAnswer ? `Class Note Shorthand: ${originalDocAnswer}` : ''}

Provide a clear, scholarly, well-structured Jyotish Shastra commentary (around 120–160 words) that deepens the student's understanding. Include both Sanskrit/Indian and English terminology, practical chart-reading relevance, and one related Jyotish principle.`,
      config: {
        systemInstruction:
          'You are an experienced traditional Vedic Astrology (Jyotish) teacher. Write clearly in concise paragraphs without markdown headings or bullet clutter. Always pair Sanskrit terms with their English equivalents.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });

    res.json({ explanation: (response.text ?? '').trim() });
  } catch (err: any) {
    console.error('Error generating deeper Jyotish explanation:', err);
    res.status(500).json({
      error: err?.message || 'Unable to generate extended explanation.',
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Jyotish Abhyasa server running on http://localhost:${PORT}`);
  });
}

startServer();
