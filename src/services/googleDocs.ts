import { GoogleDocSummary, JyotishQuestion } from '../types/jyotish';

export function extractDocIdFromInput(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Match full Google Docs URL: https://docs.google.com/document/d/<ID>/...
  const urlMatch = trimmed.match(/\/document\/d\/([a-zA-Z0-9_-]{10,120})/);
  if (urlMatch?.[1]) return urlMatch[1];

  // Match Drive open?id=<ID>
  const queryMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]{10,120})/);
  if (queryMatch?.[1]) return queryMatch[1];

  // Match bare Document ID
  if (/^[a-zA-Z0-9_-]{15,120}$/.test(trimmed)) {
    return trimmed;
  }

  return null;
}

export async function listUserGoogleDocs(
  accessToken: string,
  searchQuery = ''
): Promise<GoogleDocSummary[]> {
  const safeQuery = searchQuery.trim().replace(/'/g, "\\'");
  const qParts = [
    "mimeType='application/vnd.google-apps.document'",
    'trashed=false',
  ];
  if (safeQuery) {
    qParts.push(`name contains '${safeQuery}'`);
  }

  const params = new URLSearchParams({
    q: qParts.join(' and '),
    fields: 'files(id,name,modifiedTime,webViewLink)',
    orderBy: 'modifiedTime desc',
    pageSize: '25',
  });

  const res = await fetch(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!res.ok) {
    if (res.status === 401) {
      throw new Error('AUTH_EXPIRED');
    }
    throw new Error(`Could not list Google Docs (${res.status}).`);
  }

  const data = await res.json();
  return (data.files ?? []) as GoogleDocSummary[];
}

export async function getDocModifiedTime(
  accessToken: string,
  documentId: string
): Promise<{ name: string; modifiedTime: string } | null> {
  try {
    const res = await fetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(documentId)}?fields=name,modifiedTime`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    return {
      name: data.name || 'Jyotish Class Notes',
      modifiedTime: data.modifiedTime || '',
    };
  } catch {
    return null;
  }
}

export async function fetchGoogleDocContent(
  accessToken: string,
  documentId: string
): Promise<{ documentId: string; title: string; revisionId: string; text: string }> {
  const res = await fetch(`/api/google/doc/${encodeURIComponent(documentId)}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  const data = await res.json();
  if (!res.ok) {
    if (res.status === 401) {
      throw new Error('AUTH_EXPIRED');
    }
    throw new Error(data.error || 'Failed to read Google Doc.');
  }

  return data;
}

export async function parseJyotishDocument(
  text: string,
  docTitle: string
): Promise<JyotishQuestion[]> {
  const res = await fetch('/api/docs/parse', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, docTitle }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to parse Jyotish questions from the document.');
  }

  return (data.questions ?? []) as JyotishQuestion[];
}

export async function fetchDeeperJyotishExplanation(params: {
  prompt: string;
  answerIndian: string;
  answerEnglish: string;
  originalDocAnswer?: string;
}): Promise<string> {
  const res = await fetch('/api/jyotish/explain', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to fetch deeper Jyotish explanation.');
  }

  return data.explanation || '';
}

export function hashTextSimple(text: string): string {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16);
}
