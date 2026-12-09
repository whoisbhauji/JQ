import React, { useEffect, useState } from 'react';
import {
  FileText,
  RefreshCw,
  Search,
  X,
  Link2,
  ClipboardPaste,
  BookOpen,
  LogOut,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { GoogleDocSummary, SyncedDocState } from '../types/jyotish';
import { extractDocIdFromInput, listUserGoogleDocs } from '../services/googleDocs';
import { GoogleSignInButton } from './GoogleSignInButton';

interface DocConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  accessToken: string | null;
  isSigningIn: boolean;
  onGoogleSignIn: () => Promise<void>;
  onGoogleSignOut: () => Promise<void>;
  syncedDoc: SyncedDocState | null;
  isSyncing: boolean;
  syncError: string | null;
  onSyncGoogleDoc: (docId: string, docNameHint?: string) => Promise<void>;
  onParsePastedText: (text: string, title: string) => Promise<void>;
  onLoadSampleDeck: () => void;
}

export const DocConnectModal: React.FC<DocConnectModalProps> = ({
  isOpen,
  onClose,
  user,
  accessToken,
  isSigningIn,
  onGoogleSignIn,
  onGoogleSignOut,
  syncedDoc,
  isSyncing,
  syncError,
  onSyncGoogleDoc,
  onParsePastedText,
  onLoadSampleDeck,
}) => {
  const [activeTab, setActiveTab] = useState<'google-docs' | 'paste'>('google-docs');
  const [docUrlInput, setDocUrlInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [docs, setDocs] = useState<GoogleDocSummary[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [docsError, setDocsError] = useState<string | null>(null);

  const [pastedTitle, setPastedTitle] = useState('My Jyotish Class Notes');
  const [pastedText, setPastedText] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !accessToken || activeTab !== 'google-docs') return;
    let cancelled = false;

    const load = async () => {
      setLoadingDocs(true);
      setDocsError(null);
      try {
        const list = await listUserGoogleDocs(accessToken, searchQuery);
        if (!cancelled) setDocs(list);
      } catch (err: any) {
        if (!cancelled) {
          setDocsError(
            err?.message === 'AUTH_EXPIRED'
              ? 'Your Google session expired. Sign in again to browse your documents.'
              : err?.message || 'Unable to load Google Docs.'
          );
        }
      } finally {
        if (!cancelled) setLoadingDocs(false);
      }
    };

    const timer = window.setTimeout(load, searchQuery ? 260 : 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [isOpen, accessToken, activeTab, searchQuery]);

  if (!isOpen) return null;

  const handleLinkByUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    const extracted = extractDocIdFromInput(docUrlInput);
    if (!extracted) {
      setLocalError('Enter a valid Google Docs URL or Document ID.');
      return;
    }
    await onSyncGoogleDoc(extracted);
  };

  const handleParsePaste = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    if (pastedText.trim().length < 15) {
      setLocalError('Paste at least one question and answer to generate a study deck.');
      return;
    }
    await onParsePastedText(pastedText, pastedTitle.trim() || 'Pasted Class Notes');
  };

  const formatModifiedDate = (iso: string) => {
    if (!iso) return '';
    try {
      return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }).format(new Date(iso));
    } catch {
      return '';
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040710]/80 backdrop-blur-sm p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="connect-doc-title"
    >
      <div className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl bg-[#11182B] border border-[#EAB354]/20 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-white/10">
          <div>
            <h2 id="connect-doc-title" className="text-xl font-semibold text-[#F4EFE6]">
              Connect Your Jyotish Study Document
            </h2>
            <p className="mt-1 text-sm text-[#A9B4CC]">
              Link your Google Doc so newly added class questions sync automatically into your quizzes.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#A9B4CC] hover:text-[#F4EFE6] hover:bg-white/5 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="px-6 pt-4 flex items-center justify-between gap-4 flex-wrap">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#0B1020] border border-white/10">
            <button
              type="button"
              onClick={() => {
                setActiveTab('google-docs');
                setLocalError(null);
              }}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2 ${
                activeTab === 'google-docs'
                  ? 'bg-[#D99B38] text-[#090D1A]'
                  : 'text-[#A9B4CC] hover:text-[#F4EFE6]'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              Google Docs (Live Sync)
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('paste');
                setLocalError(null);
              }}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2 ${
                activeTab === 'paste'
                  ? 'bg-[#D99B38] text-[#090D1A]'
                  : 'text-[#A9B4CC] hover:text-[#F4EFE6]'
              }`}
            >
              <ClipboardPaste className="w-3.5 h-3.5" />
              Paste Notes
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onLoadSampleDeck();
              onClose();
            }}
            className="text-xs font-medium text-[#EAB354] hover:text-[#F8CE7D] transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            Use Starter Class Deck
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {(syncError || localError || docsError) && (
            <div className="flex items-start gap-3 p-4 rounded-xl bg-rose-950/50 border border-rose-500/30 text-sm text-rose-200">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{syncError || localError || docsError}</span>
            </div>
          )}

          {activeTab === 'google-docs' && (
            <>
              {!accessToken ? (
                <div className="rounded-xl bg-[#0B1020] border border-white/10 p-6 text-center space-y-4">
                  <div className="mx-auto w-12 h-12 rounded-xl bg-[#D99B38]/12 border border-[#D99B38]/25 flex items-center justify-center text-[#EAB354]">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div className="space-y-1.5 max-w-md mx-auto">
                    <h3 className="text-base font-semibold text-[#F4EFE6]">
                      Sign in to read your Google Doc
                    </h3>
                    <p className="text-sm text-[#A9B4CC]">
                      Read-only access lets you pick your Jyotish class notes from Google Drive and pull in new questions whenever you update the document.
                    </p>
                  </div>
                  <div className="pt-1 flex justify-center">
                    <GoogleSignInButton
                      onClick={onGoogleSignIn}
                      disabled={isSigningIn}
                      label={isSigningIn ? 'Signing in...' : 'Sign in with Google'}
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Account bar */}
                  <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/10">
                    <div className="text-sm text-[#C7D0E4] min-w-0 truncate">
                      Connected as <span className="font-semibold text-[#F4EFE6]">{user?.email || user?.displayName}</span>
                    </div>
                    <button
                      type="button"
                      onClick={onGoogleSignOut}
                      className="text-xs font-medium text-[#A9B4CC] hover:text-[#F4EFE6] flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign out
                    </button>
                  </div>

                  {/* Active synced doc banner */}
                  {syncedDoc && (
                    <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-[#0B1020] border border-[#EAB354]/25">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs text-[#EAB354] font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>Currently Linked Document</span>
                        </div>
                        <p className="mt-1 text-sm font-semibold text-[#F4EFE6] truncate">
                          {syncedDoc.docTitle}
                        </p>
                        <p className="mt-0.5 text-xs text-[#94A3B8] font-mono tabular-nums">
                          {syncedDoc.questionIds.length} questions synced · Last updated{' '}
                          {new Date(syncedDoc.lastSyncedAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={isSyncing}
                        onClick={() => onSyncGoogleDoc(syncedDoc.docId, syncedDoc.docTitle)}
                        className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#D99B38] text-[#090D1A] hover:bg-[#EAB354] disabled:opacity-60 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                        {isSyncing ? 'Syncing...' : 'Sync Now'}
                      </button>
                    </div>
                  )}

                  {/* Paste Google Doc URL directly */}
                  <form onSubmit={handleLinkByUrl} className="space-y-2">
                    <label
                      htmlFor="doc-url-input"
                      className="block text-xs font-semibold text-[#C7D0E4]"
                    >
                      Paste a Google Doc link or Document ID
                    </label>
                    <div className="flex items-center gap-2">
                      <div className="relative flex-1">
                        <Link2 className="w-4 h-4 text-[#7C8AA5] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          id="doc-url-input"
                          type="text"
                          value={docUrlInput}
                          onChange={(e) => setDocUrlInput(e.target.value)}
                          placeholder="https://docs.google.com/document/d/..."
                          className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl bg-[#0B1020] border border-white/12 text-[#F4EFE6] placeholder:text-[#64748B] focus:outline-none focus:border-[#EAB354]"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={isSyncing || !docUrlInput.trim()}
                        className="px-4 py-2.5 text-sm font-semibold rounded-xl bg-[#D99B38] text-[#090D1A] hover:bg-[#EAB354] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {isSyncing ? 'Reading...' : 'Load Doc'}
                      </button>
                    </div>
                  </form>

                  {/* Search & pick from Drive */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <label htmlFor="drive-search" className="text-xs font-semibold text-[#C7D0E4]">
                        Or select from your Google Docs
                      </label>
                      <span className="text-xs text-[#7C8AA5] font-mono tabular-nums">
                        {docs.length} found
                      </span>
                    </div>

                    <div className="relative">
                      <Search className="w-4 h-4 text-[#7C8AA5] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="drive-search"
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search by document title (e.g., Jyotish, Class Notes)..."
                        className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl bg-[#0B1020] border border-white/12 text-[#F4EFE6] placeholder:text-[#64748B] focus:outline-none focus:border-[#EAB354]"
                      />
                    </div>

                    <div className="rounded-xl bg-[#0B1020] border border-white/10 divide-y divide-white/8 max-h-60 overflow-y-auto">
                      {loadingDocs ? (
                        <div className="p-6 text-center text-sm text-[#94A3B8]">
                          Loading your Google Docs...
                        </div>
                      ) : docs.length === 0 ? (
                        <div className="p-6 text-center text-sm text-[#94A3B8]">
                          No Google Docs matched your search. You can paste a direct Google Doc URL above.
                        </div>
                      ) : (
                        docs.map((doc) => {
                          const isCurrent = syncedDoc?.docId === doc.id;
                          return (
                            <button
                              key={doc.id}
                              type="button"
                              disabled={isSyncing}
                              onClick={() => onSyncGoogleDoc(doc.id, doc.name)}
                              className="w-full text-left px-4 py-3.5 hover:bg-white/[0.04] transition-colors flex items-center justify-between gap-4 disabled:opacity-60 cursor-pointer"
                            >
                              <div className="min-w-0 flex items-center gap-3">
                                <FileText className="w-4 h-4 text-[#EAB354] shrink-0" />
                                <div className="min-w-0">
                                  <p className="text-sm font-medium text-[#F4EFE6] truncate">
                                    {doc.name}
                                  </p>
                                  <p className="text-xs text-[#7C8AA5]">
                                    Modified {formatModifiedDate(doc.modifiedTime)}
                                    {isCurrent ? ' · Currently linked' : ''}
                                  </p>
                                </div>
                              </div>
                              <span className="text-xs font-semibold text-[#EAB354] whitespace-nowrap shrink-0">
                                {isSyncing && isCurrent ? 'Syncing...' : isCurrent ? 'Resync' : 'Use Doc'}
                              </span>
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {activeTab === 'paste' && (
            <form onSubmit={handleParsePaste} className="space-y-4">
              <div>
                <label htmlFor="paste-title" className="block text-xs font-semibold text-[#C7D0E4] mb-1.5">
                  Deck Title
                </label>
                <input
                  id="paste-title"
                  type="text"
                  value={pastedTitle}
                  onChange={(e) => setPastedTitle(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm rounded-xl bg-[#0B1020] border border-white/12 text-[#F4EFE6] focus:outline-none focus:border-[#EAB354]"
                />
              </div>
              <div>
                <label htmlFor="paste-notes" className="block text-xs font-semibold text-[#C7D0E4] mb-1.5">
                  Paste Questions & Answers (Graha short forms like Sy, Ch, Ma, Bu, Gu, Sk, Sa, Ra, Ke are automatically understood)
                </label>
                <textarea
                  id="paste-notes"
                  rows={8}
                  value={pastedText}
                  onChange={(e) => setPastedText(e.target.value)}
                  placeholder={`Example:\nQ1: Which graha is Karaka for Atma (soul)? Ans: Sy\nQ2: Which planet aspects 4th, 7th, and 8th houses? Ans: Ma\nQ3: Who rules Vrishabha and Tula? Ans: Sk`}
                  className="w-full px-4 py-3 text-sm rounded-xl bg-[#0B1020] border border-white/12 text-[#F4EFE6] placeholder:text-[#64748B] focus:outline-none focus:border-[#EAB354] font-mono"
                />
              </div>
              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-sm font-medium text-[#A9B4CC] hover:text-[#F4EFE6] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSyncing || pastedText.trim().length < 15}
                  className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-[#D99B38] text-[#090D1A] hover:bg-[#EAB354] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {isSyncing ? 'Extracting Questions...' : 'Build Bilingual Quiz'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
