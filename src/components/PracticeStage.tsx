import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  XCircle,
  Shuffle,
  RefreshCw,
  BookOpen,
  FileText,
  Sparkles,
  Keyboard,
  ListChecks,
} from 'lucide-react';
import { JyotishQuestion, SyncedDocState } from '../types/jyotish';
import { evaluateBilingualAnswer, expandShortFormLabel } from '../data/jyotishGlossary';
import { fetchDeeperJyotishExplanation } from '../services/googleDocs';
import { DragMatchQuestion } from './DragMatchQuestion';

interface PracticeStageProps {
  questions: JyotishQuestion[];
  syncedDoc: SyncedDocState | null;
  isSyncing: boolean;
  onOpenConnectModal: () => void;
  onQuickResync: () => void;
  onStartFullTest: () => void;
}

export const PracticeStage: React.FC<PracticeStageProps> = ({
  questions,
  syncedDoc,
  isSyncing,
  onOpenConnectModal,
  onQuickResync,
  onStartFullTest,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [onlyNew, setOnlyNew] = useState(false);
  const [answerMode, setAnswerMode] = useState<'mcq' | 'typed'>('mcq');
  const [deckOrder, setDeckOrder] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Per-question answer states
  const [selectedChoiceId, setSelectedChoiceId] = useState<string | null>(null);
  const [typedInput, setTypedInput] = useState('');
  const [dragMapping, setDragMapping] = useState<Record<string, string>>({});
  const [revealed, setRevealed] = useState(false);
  const [isCurrentCorrect, setIsCurrentCorrect] = useState<boolean | null>(null);

  // Session counters
  const [attemptedCount, setAttemptedCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);

  // On-demand deeper Gemini commentary
  const [deeperNotes, setDeeperNotes] = useState<Record<string, string>>({});
  const [loadingDeeper, setLoadingDeeper] = useState(false);
  const [deeperError, setDeeperError] = useState<string | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const q of questions) set.add(q.category);
    return ['All', ...Array.from(set)];
  }, [questions]);

  const newQuestionsCount = useMemo(
    () => questions.filter((q) => q.isNew).length,
    [questions]
  );

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      if (onlyNew && !q.isNew) return false;
      if (selectedCategory !== 'All' && q.category !== selectedCategory) return false;
      return true;
    });
  }, [questions, selectedCategory, onlyNew]);

  // Synchronize deck order when filtered list changes
  useEffect(() => {
    setDeckOrder(filteredQuestions.map((q) => q.id));
    setCurrentIndex(0);
    resetQuestionState();
  }, [filteredQuestions]);

  const orderedQuestions = useMemo(() => {
    const byId = new Map(filteredQuestions.map((q) => [q.id, q]));
    const resolved = deckOrder
      .map((id) => byId.get(id))
      .filter((q): q is JyotishQuestion => Boolean(q));
    return resolved.length > 0 ? resolved : filteredQuestions;
  }, [deckOrder, filteredQuestions]);

  const activeQuestion = orderedQuestions[currentIndex] || orderedQuestions[0] || null;

  function resetQuestionState() {
    setSelectedChoiceId(null);
    setTypedInput('');
    setDragMapping({});
    setRevealed(false);
    setIsCurrentCorrect(null);
    setDeeperError(null);
  }

  const handleShuffle = () => {
    const copy = [...orderedQuestions.map((q) => q.id)];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setDeckOrder(copy);
    setCurrentIndex(0);
    resetQuestionState();
  };

  const commitResult = (correct: boolean) => {
    setRevealed(true);
    setIsCurrentCorrect(correct);
    setAttemptedCount((c) => c + 1);
    if (correct) {
      setCorrectCount((c) => c + 1);
      setStreak((s) => s + 1);
    } else {
      setStreak(0);
    }
  };

  const handleSelectChoice = (choiceId: string) => {
    if (!activeQuestion || revealed) return;
    setSelectedChoiceId(choiceId);
    const correct = choiceId === activeQuestion.correctChoiceId;
    commitResult(correct);
  };

  const handleSubmitTyped = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeQuestion || revealed || !typedInput.trim()) return;
    const correct = evaluateBilingualAnswer(
      typedInput,
      activeQuestion.acceptedAnswers,
      activeQuestion.canonicalAnswerIndian,
      activeQuestion.canonicalAnswerEnglish
    );
    commitResult(correct);
  };

  const handleCheckDrag = () => {
    if (!activeQuestion?.matchPairs || revealed) return;
    const allMatched = activeQuestion.matchPairs.every(
      (pair) => dragMapping[pair.id] === pair.id
    );
    commitResult(allMatched);
  };

  const handleNext = () => {
    if (orderedQuestions.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % orderedQuestions.length);
    resetQuestionState();
  };

  const handleLoadDeeperInsight = async () => {
    if (!activeQuestion || loadingDeeper) return;
    setLoadingDeeper(true);
    setDeeperError(null);
    try {
      const text = await fetchDeeperJyotishExplanation({
        prompt: activeQuestion.prompt,
        answerIndian: activeQuestion.canonicalAnswerIndian,
        answerEnglish: activeQuestion.canonicalAnswerEnglish,
        originalDocAnswer: activeQuestion.originalDocAnswer,
      });
      setDeeperNotes((prev) => ({ ...prev, [activeQuestion.id]: text }));
    } catch (err: any) {
      setDeeperError(err?.message || 'Unable to generate extended commentary right now.');
    } finally {
      setLoadingDeeper(false);
    }
  };

  // Keyboard shortcuts 1-4 for MCQ choices & Enter for Next Question
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (!activeQuestion) return;

      if (
        !revealed &&
        activeQuestion.style === 'mcq' &&
        answerMode === 'mcq' &&
        activeQuestion.choices
      ) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < activeQuestion.choices.length) {
          handleSelectChoice(activeQuestion.choices[idx].id);
        }
      } else if (revealed && e.key === 'Enter') {
        e.preventDefault();
        handleNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeQuestion, revealed, answerMode]);

  const accuracy =
    attemptedCount > 0 ? Math.round((correctCount / attemptedCount) * 100) : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Main Practice Stage (Left 8 columns) */}
      <div className="lg:col-span-8 space-y-6">
        {/* Clean Toolbar Row */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2 text-xs text-[#A9B4CC] font-mono tabular-nums">
            <span>
              Question {orderedQuestions.length > 0 ? currentIndex + 1 : 0} of{' '}
              {orderedQuestions.length}
            </span>
            <span aria-hidden="true">·</span>
            <span>{activeQuestion?.category || 'Jyotish'}</span>
            {activeQuestion?.isNew && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#EAB354] font-semibold">New from Doc</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            {activeQuestion?.style === 'mcq' && (
              <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#11182B] border border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    if (!revealed) setAnswerMode('mcq');
                  }}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer ${
                    answerMode === 'mcq'
                      ? 'bg-[#D99B38] text-[#090D1A]'
                      : 'text-[#A9B4CC] hover:text-[#F4EFE6]'
                  }`}
                >
                  <ListChecks className="w-3.5 h-3.5" />
                  Choices
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!revealed) setAnswerMode('typed');
                  }}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer ${
                    answerMode === 'typed'
                      ? 'bg-[#D99B38] text-[#090D1A]'
                      : 'text-[#A9B4CC] hover:text-[#F4EFE6]'
                  }`}
                >
                  <Keyboard className="w-3.5 h-3.5" />
                  Type (Sy / Sun)
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={handleShuffle}
              className="px-3 py-2 text-xs font-medium rounded-lg bg-[#11182B] border border-white/10 text-[#C7D0E4] hover:border-[#EAB354]/40 hover:text-[#F4EFE6] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              Shuffle
            </button>
          </div>
        </div>

        {/* Question Card */}
        {activeQuestion ? (
          <section className="rounded-2xl bg-[#11182B]/95 border border-white/10 p-6 sm:p-8 space-y-6 shadow-xl">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-4 text-xs text-[#94A3B8]">
                <span>
                  {activeQuestion.source === 'doc'
                    ? `From ${syncedDoc?.docTitle || 'Your Class Doc'}`
                    : 'Starter Class Deck · Bilingual Sanskrit & English'}
                </span>
                {activeQuestion.style === 'mcq' && answerMode === 'mcq' && !revealed && (
                  <span className="hidden sm:inline text-[#7C8AA5]">
                    Press 1–4 to answer
                  </span>
                )}
              </div>

              <h2 className="text-xl sm:text-2xl font-semibold text-[#F4EFE6] leading-snug text-balance">
                {activeQuestion.prompt}
              </h2>
            </div>

            {/* Answer Interaction Area */}
            {activeQuestion.style === 'drag-match' && activeQuestion.matchPairs ? (
              <div className="space-y-5">
                <DragMatchQuestion
                  pairs={activeQuestion.matchPairs}
                  mapping={dragMapping}
                  onChangeMapping={setDragMapping}
                  isLocked={revealed}
                  showResults={revealed}
                />
                {!revealed && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={
                        Object.keys(dragMapping).length < activeQuestion.matchPairs.length
                      }
                      onClick={handleCheckDrag}
                      className="px-6 py-2.5 text-sm font-semibold rounded-xl bg-[#D99B38] text-[#090D1A] hover:bg-[#EAB354] disabled:opacity-45 transition-colors cursor-pointer"
                    >
                      Check Matches
                    </button>
                  </div>
                )}
              </div>
            ) : answerMode === 'typed' ? (
              <form onSubmit={handleSubmitTyped} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="bilingual-answer-input"
                    className="block text-xs font-medium text-[#A9B4CC]"
                  >
                    Enter Indian name, English name, or Graha short form (for example: Sy, Surya, or Sun)
                  </label>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      id="bilingual-answer-input"
                      type="text"
                      value={typedInput}
                      disabled={revealed}
                      onChange={(e) => setTypedInput(e.target.value)}
                      placeholder="Type your answer..."
                      autoComplete="off"
                      className="flex-1 px-4 py-3 text-base rounded-xl bg-[#0B1020] border border-white/15 text-[#F4EFE6] placeholder:text-[#64748B] focus:outline-none focus:border-[#EAB354] disabled:opacity-70"
                    />
                    {!revealed && (
                      <button
                        type="submit"
                        disabled={!typedInput.trim()}
                        className="px-6 py-3 text-sm font-semibold rounded-xl bg-[#D99B38] text-[#090D1A] hover:bg-[#EAB354] disabled:opacity-45 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Check Answer
                      </button>
                    )}
                  </div>
                </div>
              </form>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {activeQuestion.choices?.map((choice, idx) => {
                  const isSelected = selectedChoiceId === choice.id;
                  const isCorrectChoice = choice.id === activeQuestion.correctChoiceId;

                  let stateStyle =
                    'bg-[#0B1020]/85 border-white/12 text-[#F4EFE6] hover:border-[#EAB354]/55 hover:bg-[#141D35]';
                  if (revealed) {
                    if (isCorrectChoice) {
                      stateStyle = 'bg-emerald-950/45 border-emerald-500/60 text-[#F4EFE6]';
                    } else if (isSelected) {
                      stateStyle = 'bg-rose-950/45 border-rose-500/60 text-[#F4EFE6]';
                    } else {
                      stateStyle = 'bg-[#0B1020]/50 border-white/8 text-[#8D9AB5] opacity-70';
                    }
                  }

                  return (
                    <button
                      key={choice.id}
                      type="button"
                      disabled={revealed}
                      onClick={() => handleSelectChoice(choice.id)}
                      className={`text-left p-4 rounded-xl border transition-all duration-150 flex items-start gap-3.5 focus-visible:outline-2 focus-visible:outline-[#EAB354] ${
                        revealed ? 'cursor-default' : 'cursor-pointer'
                      } ${stateStyle}`}
                    >
                      <span className="w-7 h-7 rounded-lg bg-white/6 border border-white/10 flex items-center justify-center text-xs font-mono font-semibold text-[#C7D0E4] shrink-0 mt-0.5 tabular-nums">
                        {idx + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-base font-semibold leading-snug">
                            {choice.indian}
                          </span>
                          {choice.shortForm && (
                            <span className="text-xs font-mono text-[#EAB354] shrink-0">
                              {choice.shortForm}
                            </span>
                          )}
                        </div>
                        <div className="text-sm text-[#A9B4CC] mt-0.5">
                          {choice.english}
                        </div>
                      </div>
                      {revealed && isCorrectChoice && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                      )}
                      {revealed && isSelected && !isCorrectChoice && (
                        <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Answer Reveal & Classical Jyotish Insight */}
            {revealed && (
              <div className="pt-5 border-t border-white/10 space-y-5">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      {isCurrentCorrect ? (
                        <>
                          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                          <span className="text-emerald-300">Correct</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-5 h-5 text-rose-400" />
                          <span className="text-rose-300">Not quite</span>
                        </>
                      )}
                    </div>
                    <p className="text-base text-[#F4EFE6]">
                      <span className="font-semibold">{activeQuestion.canonicalAnswerIndian}</span>
                      <span className="text-[#94A3B8]"> · </span>
                      <span className="text-[#EAB354] font-medium">
                        {activeQuestion.canonicalAnswerEnglish}
                      </span>
                    </p>
                    {activeQuestion.originalDocAnswer && (
                      <p className="text-xs text-[#94A3B8] font-mono">
                        Doc shorthand: {activeQuestion.originalDocAnswer} →{' '}
                        {expandShortFormLabel(activeQuestion.originalDocAnswer)}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleNext}
                    className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-[#D99B38] text-[#090D1A] hover:bg-[#EAB354] transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
                  >
                    Next Question
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Additional Jyotish Knowledge */}
                <div className="rounded-xl bg-[#0B1020]/90 border border-white/10 p-5 space-y-3">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <span className="text-xs font-semibold text-[#EAB354]">
                      Classical Jyotish Insight
                    </span>
                    {!deeperNotes[activeQuestion.id] && (
                      <button
                        type="button"
                        disabled={loadingDeeper}
                        onClick={handleLoadDeeperInsight}
                        className="text-xs font-medium text-[#C7D0E4] hover:text-[#EAB354] transition-colors inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        {loadingDeeper ? 'Expanding commentary...' : 'Deepen Explanation'}
                      </button>
                    )}
                  </div>

                  <p className="text-sm leading-relaxed text-[#D7DFEE]">
                    {activeQuestion.additionalInfo}
                  </p>

                  {activeQuestion.studyTip && (
                    <p className="text-xs text-[#A9B4CC] pt-2 border-t border-white/8">
                      <span className="font-semibold text-[#EAB354]">Study note: </span>
                      {activeQuestion.studyTip}
                    </p>
                  )}

                  {deeperError && (
                    <p className="text-xs text-rose-300 pt-2 border-t border-white/8">
                      {deeperError}
                    </p>
                  )}

                  {deeperNotes[activeQuestion.id] && (
                    <div className="pt-3 border-t border-white/10 space-y-1.5">
                      <div className="text-xs font-semibold text-[#EAB354]">
                        Extended Traditional Commentary
                      </div>
                      <p className="text-sm leading-relaxed text-[#CBD5E1] whitespace-pre-line">
                        {deeperNotes[activeQuestion.id]}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>
        ) : (
          <div className="rounded-2xl bg-[#11182B] border border-white/10 p-10 text-center space-y-4">
            <p className="text-base text-[#C7D0E4]">
              No questions match your current filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setOnlyNew(false);
              }}
              className="px-4 py-2 text-sm font-semibold rounded-xl bg-[#D99B38] text-[#090D1A] cursor-pointer"
            >
              Show All Questions
            </button>
          </div>
        )}
      </div>

      {/* Right Control & Deck Sidebar (4 columns) */}
      <aside className="lg:col-span-4 space-y-6">
        {/* Session Stats */}
        <div className="rounded-2xl bg-[#11182B]/90 border border-white/10 p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#F4EFE6]">Study Session</h3>
            <button
              type="button"
              onClick={onStartFullTest}
              className="text-xs font-semibold text-[#EAB354] hover:text-[#F8CE7D] transition-colors cursor-pointer"
            >
              Take Full Test →
            </button>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-1 border-t border-white/10">
            <div className="pt-3">
              <div className="text-xs text-[#8D9AB5]">Answered</div>
              <div className="mt-1 text-2xl font-semibold text-[#F4EFE6] font-mono tabular-nums">
                {attemptedCount}
              </div>
            </div>
            <div className="pt-3">
              <div className="text-xs text-[#8D9AB5]">Accuracy</div>
              <div className="mt-1 text-2xl font-semibold text-[#EAB354] font-mono tabular-nums">
                {accuracy !== null ? `${accuracy}%` : '—'}
              </div>
            </div>
            <div className="pt-3">
              <div className="text-xs text-[#8D9AB5]">Streak</div>
              <div className="mt-1 text-2xl font-semibold text-[#F4EFE6] font-mono tabular-nums">
                {streak}
              </div>
            </div>
          </div>

          {/* Topic Filter */}
          <div className="pt-4 border-t border-white/10 space-y-2.5">
            <div className="flex items-center justify-between">
              <label htmlFor="topic-filter" className="text-xs font-semibold text-[#C7D0E4]">
                Filter by Topic
              </label>
              {newQuestionsCount > 0 && (
                <button
                  type="button"
                  onClick={() => setOnlyNew((v) => !v)}
                  className={`text-xs font-semibold transition-colors cursor-pointer ${
                    onlyNew ? 'text-[#EAB354] underline underline-offset-4' : 'text-[#94A3B8] hover:text-[#F4EFE6]'
                  }`}
                >
                  {onlyNew ? 'Showing New Only' : `New from Doc (${newQuestionsCount})`}
                </button>
              )}
            </div>

            <select
              id="topic-filter"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-[#0B1020] border border-white/12 text-[#F4EFE6] focus:outline-none focus:border-[#EAB354]"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Live Google Doc Sync Card */}
        <div className="rounded-2xl bg-[#11182B]/90 border border-white/10 overflow-hidden">
          <div className="relative h-28 overflow-hidden">
            <img
              src="/src/assets/images/rashi_wheel_observatory_1796723870227.jpg"
              alt="Ancient Indian sandstone astronomical observatory under twilight sky"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#11182B] via-[#11182B]/55 to-transparent" />
            <div className="absolute bottom-3 left-5 right-5 flex items-center justify-between">
              <span className="text-xs font-semibold text-[#EAB354]">Class Document Sync</span>
              <span className="text-xs font-mono text-[#C7D0E4] tabular-nums">
                {questions.length} Qs active
              </span>
            </div>
          </div>

          <div className="p-5 space-y-4">
            {syncedDoc ? (
              <>
                <div>
                  <p className="text-sm font-semibold text-[#F4EFE6] truncate">
                    {syncedDoc.docTitle}
                  </p>
                  <p className="text-xs text-[#94A3B8] mt-1">
                    Updated your Google Doc with new class questions? Sync to bring them straight into your deck.
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    disabled={isSyncing}
                    onClick={onQuickResync}
                    className="flex-1 px-4 py-2.5 text-xs font-semibold rounded-xl bg-[#D99B38] text-[#090D1A] hover:bg-[#EAB354] disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                    {isSyncing ? 'Syncing...' : 'Sync New Questions'}
                  </button>
                  <button
                    type="button"
                    onClick={onOpenConnectModal}
                    className="px-3.5 py-2.5 text-xs font-medium rounded-xl bg-[#0B1020] border border-white/12 text-[#C7D0E4] hover:text-[#F4EFE6] transition-colors cursor-pointer"
                  >
                    Change
                  </button>
                </div>
              </>
            ) : (
              <>
                <div>
                  <p className="text-sm font-semibold text-[#F4EFE6]">
                    Using Starter Class Deck
                  </p>
                  <p className="text-xs text-[#94A3B8] mt-1">
                    Connect your Jyotish Google Doc to generate bilingual quizzes from your live class notes.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenConnectModal}
                  className="w-full px-4 py-2.5 text-xs font-semibold rounded-xl bg-[#D99B38] text-[#090D1A] hover:bg-[#EAB354] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  Connect Google Doc
                </button>
              </>
            )}
          </div>
        </div>

        {/* Graha Abbreviation Quick Key */}
        <div className="rounded-2xl bg-[#11182B]/90 border border-white/10 p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#C7D0E4]">
            <BookOpen className="w-3.5 h-3.5 text-[#EAB354]" />
            <span>Recognized Graha Short Forms</span>
          </div>
          <div className="grid grid-cols-3 gap-x-3 gap-y-2 text-xs">
            {[
              ['Sy', 'Surya · Sun'],
              ['Ch', 'Chandra · Moon'],
              ['Ma', 'Mangala · Mars'],
              ['Bu', 'Budha · Mercury'],
              ['Gu', 'Guru · Jupiter'],
              ['Sk', 'Shukra · Venus'],
              ['Sa', 'Shani · Saturn'],
              ['Ra', 'Rahu · N. Node'],
              ['Ke', 'Ketu · S. Node'],
            ].map(([code, name]) => (
              <div key={code} className="truncate">
                <span className="font-mono font-semibold text-[#EAB354]">{code}</span>{' '}
                <span className="text-[#94A3B8]">{name.split(' · ')[0]}</span>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
};
