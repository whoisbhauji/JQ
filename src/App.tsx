import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { RefreshCw, FileText, CheckCircle2, AlertCircle } from 'lucide-react';
import {
  JyotishQuestion,
  SyncedDocState,
  TestResultSummary,
} from './types/jyotish';
import { SAMPLE_JYOTISH_QUESTIONS } from './data/jyotishGlossary';
import {
  clearAccessToken,
  googleSignIn,
  initAuth,
  logout,
} from './services/googleAuth';
import {
  fetchGoogleDocContent,
  getDocModifiedTime,
  hashTextSimple,
  parseJyotishDocument,
} from './services/googleDocs';
import { PracticeStage } from './components/PracticeStage';
import { FullTestStage } from './components/FullTestStage';
import { RashiMatchStudio } from './components/RashiMatchStudio';
import { JyotishReference } from './components/JyotishReference';
import { DocConnectModal } from './components/DocConnectModal';

type AppView = 'practice' | 'test' | 'match' | 'reference';

const STORAGE_QUESTIONS_KEY = 'jyotish_abhyasa_questions_v1';
const STORAGE_DOC_META_KEY = 'jyotish_abhyasa_doc_meta_v1';
const STORAGE_HISTORY_KEY = 'jyotish_abhyasa_test_history_v1';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('practice');

  // Google Auth state (access token strictly in memory, never in localStorage)
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  // Study deck & live synced Google Doc metadata
  const [questions, setQuestions] = useState<JyotishQuestion[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_QUESTIONS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore corrupted storage
    }
    return SAMPLE_JYOTISH_QUESTIONS;
  });

  const [syncedDoc, setSyncedDoc] = useState<SyncedDocState | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_DOC_META_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return null;
  });

  const [testHistory, setTestHistory] = useState<TestResultSummary[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_HISTORY_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [];
  });

  const [isDocModalOpen, setIsDocModalOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  // Initialize Firebase Auth listener
  useEffect(() => {
    const unsubscribe = initAuth(
      (signedInUser, token) => {
        setUser(signedInUser);
        setAccessToken(token);
      },
      (maybeUser) => {
        setUser(maybeUser);
        setAccessToken(null);
      }
    );
    return () => unsubscribe();
  }, []);

  // Persist deck & history locally (never storing OAuth tokens!)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_QUESTIONS_KEY, JSON.stringify(questions));
    } catch {
      // ignore quota errors
    }
  }, [questions]);

  useEffect(() => {
    try {
      if (syncedDoc) {
        localStorage.setItem(STORAGE_DOC_META_KEY, JSON.stringify(syncedDoc));
      } else {
        localStorage.removeItem(STORAGE_DOC_META_KEY);
      }
    } catch {
      // ignore
    }
  }, [syncedDoc]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(testHistory.slice(0, 20)));
    } catch {
      // ignore
    }
  }, [testHistory]);

  const handleGoogleSignIn = async () => {
    setIsSigningIn(true);
    setSyncError(null);
    try {
      const res = await googleSignIn();
      if (res) {
        setUser(res.user);
        setAccessToken(res.accessToken);
      }
    } catch (err: any) {
      setSyncError(
        err?.code === 'auth/popup-closed-by-user'
          ? 'Sign-in window was closed before completing.'
          : err?.message || 'Unable to sign in with Google.'
      );
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleGoogleSignOut = async () => {
    await logout();
    setUser(null);
    setAccessToken(null);
  };

  const applyParsedQuestions = (
    parsed: JyotishQuestion[],
    meta: { docId: string; docTitle: string; modifiedTime?: string; rawText: string }
  ) => {
    const previousIds = new Set(
      syncedDoc && syncedDoc.docId === meta.docId ? syncedDoc.questionIds : []
    );

    const isSameDocResync = Boolean(syncedDoc && syncedDoc.docId === meta.docId && previousIds.size > 0);
    let newCount = 0;

    const annotated: JyotishQuestion[] = parsed.map((q) => {
      const isNewlyAdded = isSameDocResync && !previousIds.has(q.id);
      if (isNewlyAdded) newCount += 1;
      return { ...q, isNew: isNewlyAdded };
    });

    // Keep one interactive Rashi Drag-Match question appended if none were in doc
    const hasDrag = annotated.some((q) => q.style === 'drag-match');
    const finalDeck = hasDrag
      ? annotated
      : [...annotated, SAMPLE_JYOTISH_QUESTIONS[2]];

    const nextDocState: SyncedDocState = {
      docId: meta.docId,
      docTitle: meta.docTitle,
      modifiedTime: meta.modifiedTime,
      lastSyncedAt: new Date().toISOString(),
      rawTextHash: hashTextSimple(meta.rawText),
      questionIds: annotated.map((q) => q.id),
      newCount,
    };

    setQuestions(finalDeck);
    setSyncedDoc(nextDocState);

    if (isSameDocResync) {
      setSyncNotice(
        newCount > 0
          ? `Synced "${meta.docTitle}" — ${newCount} new question${newCount === 1 ? '' : 's'} added (${annotated.length} total).`
          : `Synced "${meta.docTitle}" — all ${annotated.length} questions are up to date.`
      );
    } else {
      setSyncNotice(
        `Loaded ${annotated.length} bilingual questions from "${meta.docTitle}".`
      );
    }
  };

  const handleSyncGoogleDoc = async (docId: string, docNameHint?: string) => {
    if (!accessToken) {
      setIsDocModalOpen(true);
      setSyncError('Sign in with Google first to read your Google Doc.');
      return;
    }

    setIsSyncing(true);
    setSyncError(null);
    setSyncNotice(null);

    try {
      const [docContent, driveMeta] = await Promise.all([
        fetchGoogleDocContent(accessToken, docId),
        getDocModifiedTime(accessToken, docId),
      ]);

      const title = docContent.title || driveMeta?.name || docNameHint || 'Jyotish Class Notes';

      if (!docContent.text || docContent.text.trim().length < 15) {
        throw new Error(
          `The document "${title}" appears to have no readable text yet. Add Q&A lines and sync again.`
        );
      }

      const parsed = await parseJyotishDocument(docContent.text, title);
      if (parsed.length === 0) {
        throw new Error(
          `Could not identify question-and-answer pairs inside "${title}". Check that questions and answers are clearly listed.`
        );
      }

      applyParsedQuestions(parsed, {
        docId: docContent.documentId || docId,
        docTitle: title,
        modifiedTime: driveMeta?.modifiedTime,
        rawText: docContent.text,
      });

      setIsDocModalOpen(false);
    } catch (err: any) {
      if (err?.message === 'AUTH_EXPIRED') {
        clearAccessToken();
        setAccessToken(null);
        setSyncError('Your Google session expired. Sign in with Google again to sync.');
        setIsDocModalOpen(true);
      } else {
        setSyncError(err?.message || 'Unable to sync Google Doc.');
      }
    } finally {
      setIsSyncing(false);
    }
  };

  const handleParsePastedText = async (text: string, title: string) => {
    setIsSyncing(true);
    setSyncError(null);
    setSyncNotice(null);
    try {
      const parsed = await parseJyotishDocument(text, title);
      if (parsed.length === 0) {
        throw new Error('Could not extract Q&A pairs from the pasted notes.');
      }
      applyParsedQuestions(parsed, {
        docId: `paste-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        docTitle: title,
        rawText: text,
      });
      setIsDocModalOpen(false);
    } catch (err: any) {
      setSyncError(err?.message || 'Failed to parse pasted notes.');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleQuickResync = () => {
    if (!syncedDoc || syncedDoc.docId.startsWith('paste-')) {
      setIsDocModalOpen(true);
      return;
    }
    if (!accessToken) {
      setIsDocModalOpen(true);
      return;
    }
    handleSyncGoogleDoc(syncedDoc.docId, syncedDoc.docTitle);
  };

  const handleLoadSampleDeck = () => {
    setQuestions(SAMPLE_JYOTISH_QUESTIONS);
    setSyncedDoc(null);
    setSyncNotice('Loaded the 12-question Starter Jyotish Class Deck.');
  };

  const handleSaveTestResult = (summary: TestResultSummary) => {
    setTestHistory((prev) => [summary, ...prev].slice(0, 20));
  };

  return (
    <div className="min-h-screen celestial-stage text-[#F4EFE6] flex flex-col">
      {/* Top Bar Contract: strict 1-row, 3-zone header separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-[#090D1A]/85 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveView('practice')}
            className="font-display text-xl font-semibold tracking-tight text-[#F4EFE6] hover:text-[#EAB354] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Jyotish Abhyasa
          </button>

          {/* Zone 2: 4 clean single-line navigation links */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {(
              [
                ['practice', 'Practice'],
                ['test', 'Full Test'],
                ['match', 'Rashi Match'],
                ['reference', 'Reference'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveView(id)}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                  activeView === id
                    ? 'text-[#F4EFE6] border-[#EAB354]'
                    : 'text-[#A9B4CC] border-transparent hover:text-[#F4EFE6]'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setIsDocModalOpen(true)}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#D99B38] text-[#090D1A] hover:bg-[#EAB354] transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2 cursor-pointer"
            >
              {isSyncing ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <FileText className="w-3.5 h-3.5" />
              )}
              {syncedDoc ? 'Sync Doc' : 'Connect Doc'}
            </button>
          </div>
        </div>

        {/* Compact mobile navigation row */}
        <nav
          aria-label="Mobile navigation"
          className="md:hidden flex items-center justify-around px-3 py-2 border-t border-white/8 text-xs font-medium"
        >
          {(
            [
              ['practice', 'Practice'],
              ['test', 'Full Test'],
              ['match', 'Rashi Match'],
              ['reference', 'Reference'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveView(id)}
              className={`px-2 py-1 whitespace-nowrap cursor-pointer ${
                activeView === id ? 'text-[#EAB354] font-semibold' : 'text-[#A9B4CC]'
              }`}
            >
              {label}
            </button>
          ))}
        </nav>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-5 sm:px-8 py-8 space-y-8">
        {/* Sync Feedback Banner */}
        {(syncNotice || syncError) && (
          <div
            className={`flex items-center justify-between gap-4 px-5 py-3.5 rounded-xl border text-sm ${
              syncError
                ? 'bg-rose-950/50 border-rose-500/35 text-rose-200'
                : 'bg-[#11182B]/95 border-[#EAB354]/30 text-[#F4EFE6]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {syncError ? (
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-[#EAB354] shrink-0" />
              )}
              <span>{syncError || syncNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setSyncNotice(null);
                setSyncError(null);
              }}
              className="text-xs text-[#A9B4CC] hover:text-[#F4EFE6] whitespace-nowrap cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Observatory Hero Strip (Shown on Practice tab to establish theme & doc status cleanly) */}
        {activeView === 'practice' && (
          <section className="rounded-2xl bg-[#11182B]/85 border border-white/10 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-9 space-y-3">
              <div className="flex items-center gap-2 text-xs text-[#A9B4CC] flex-wrap">
                <span className="text-[#EAB354] font-semibold">
                  {syncedDoc ? syncedDoc.docTitle : 'Foundations of Jyotish (Starter Deck)'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{questions.length} Questions</span>
                <span aria-hidden="true">·</span>
                <span>Indian & English Bilingual</span>
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#F4EFE6] leading-tight text-balance">
                Study Vedic Astrology from Your Live Class Notes
              </h1>
              <p className="text-sm sm:text-base text-[#A9B4CC] max-w-2xl leading-relaxed">
                Practice one question at a time or take a full scored test. Graha abbreviations such as{' '}
                <span className="font-mono text-[#EAB354]">Sy</span>,{' '}
                <span className="font-mono text-[#EAB354]">Ch</span>,{' '}
                <span className="font-mono text-[#EAB354]">Ma</span>, and{' '}
                <span className="font-mono text-[#EAB354]">Gu</span> are recognized alongside full Sanskrit and English names.
              </p>
            </div>

            <div className="hidden lg:flex lg:col-span-3 justify-end">
              <div className="w-36 h-36 rounded-2xl overflow-hidden border border-[#EAB354]/25 bg-[#090D1A] shrink-0">
                <img
                  src="/src/assets/images/navagraha_mandala_art_1796723868953.jpg"
                  alt="Classical Navagraha celestial orbital mandala with North Indian Kundali lattice"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </section>
        )}

        {/* Active Study View */}
        {activeView === 'practice' && (
          <PracticeStage
            questions={questions}
            syncedDoc={syncedDoc}
            isSyncing={isSyncing}
            onOpenConnectModal={() => setIsDocModalOpen(true)}
            onQuickResync={handleQuickResync}
            onStartFullTest={() => setActiveView('test')}
          />
        )}

        {activeView === 'test' && (
          <FullTestStage
            questions={questions}
            docTitle={syncedDoc ? syncedDoc.docTitle : 'Starter Jyotish Class Deck'}
            testHistory={testHistory}
            onSaveResult={handleSaveTestResult}
          />
        )}

        {activeView === 'match' && <RashiMatchStudio />}

        {activeView === 'reference' && <JyotishReference />}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="mt-12 border-t border-white/8 py-6">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex items-center justify-between gap-4 flex-wrap text-xs text-[#7C8AA5]">
          <span>Jyotish Abhyasa · Bilingual Sidereal Astrology Study Companion</span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setActiveView('reference')}
              className="hover:text-[#EAB354] transition-colors cursor-pointer"
            >
              Graha Short-Form Guide
            </button>
            <button
              type="button"
              onClick={() => setIsDocModalOpen(true)}
              className="hover:text-[#EAB354] transition-colors cursor-pointer"
            >
              Manage Class Document
            </button>
          </div>
        </div>
      </footer>

      {/* Google Doc Connect & Sync Modal */}
      <DocConnectModal
        isOpen={isDocModalOpen}
        onClose={() => setIsDocModalOpen(false)}
        user={user}
        accessToken={accessToken}
        isSigningIn={isSigningIn}
        onGoogleSignIn={handleGoogleSignIn}
        onGoogleSignOut={handleGoogleSignOut}
        syncedDoc={syncedDoc}
        isSyncing={isSyncing}
        syncError={syncError}
        onSyncGoogleDoc={handleSyncGoogleDoc}
        onParsePastedText={handleParsePastedText}
        onLoadSampleDeck={handleLoadSampleDeck}
      />
    </div>
  );
}
