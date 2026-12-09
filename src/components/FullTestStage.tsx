import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  RotateCcw,
  XCircle,
  ClipboardCheck,
} from 'lucide-react';
import {
  JyotishQuestion,
  TestResultSummary,
  UserAnswerRecord,
} from '../types/jyotish';
import {
  evaluateBilingualAnswer,
  expandShortFormLabel,
  RASHIS,
} from '../data/jyotishGlossary';
import { DragMatchQuestion } from './DragMatchQuestion';

interface FullTestStageProps {
  questions: JyotishQuestion[];
  docTitle: string;
  testHistory: TestResultSummary[];
  onSaveResult: (summary: TestResultSummary) => void;
}

function buildDynamicRashiDragQuestion(seedIdx: number): JyotishQuestion {
  const start = (seedIdx % 3) * 4;
  const slice = RASHIS.slice(start, start + 4);
  return {
    id: `test-rashi-drag-${seedIdx}`,
    source: 'sample',
    category: 'Rashis (Signs)',
    style: 'drag-match',
    prompt: 'Match each Rashi (Zodiac Sign) with its traditional Vedic emblem and English name.',
    canonicalAnswerIndian: slice.map((r) => `${r.indian}–${r.symbolEnglish}`).join(', '),
    canonicalAnswerEnglish: slice.map((r) => `${r.english}–${r.symbolEnglish}`).join(', '),
    acceptedAnswers: slice.map((r) => r.indian),
    matchPairs: slice.map((r) => ({
      id: r.id,
      leftIndian: r.indian,
      leftEnglish: r.english,
      leftHint: `Rashi ${r.number} · ${r.elementIndian} (${r.elementEnglish})`,
      rightLabel: r.symbolEnglish,
      rightSublabel: `Lord: ${r.lordIndian} (${r.lordEnglish})`,
      symbolKey: r.id,
    })),
    additionalInfo:
      'Mastering the 12 Rashi symbols alongside their Sanskrit and English names helps anchor sign temperaments, elements (Agni, Prithvi, Vayu, Jala), and planetary rulerships while reading any Kundali.',
  };
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const FullTestStage: React.FC<FullTestStageProps> = ({
  questions,
  docTitle,
  testHistory,
  onSaveResult,
}) => {
  const [phase, setPhase] = useState<'setup' | 'active' | 'results'>('setup');

  // Test Configuration
  const [questionCountOption, setQuestionCountOption] = useState<'all' | '10' | '15' | '20'>('all');
  const [includeDragRound, setIncludeDragRound] = useState(true);
  const [inputStyle, setInputStyle] = useState<'mcq' | 'mixed'>('mcq');

  // Active Test State
  const [testQuestions, setTestQuestions] = useState<JyotishQuestion[]>([]);
  const [perQuestionInputType, setPerQuestionInputType] = useState<Record<string, 'mcq' | 'typed' | 'drag-match'>>({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedChoices, setSelectedChoices] = useState<Record<string, string>>({});
  const [typedAnswers, setTypedAnswers] = useState<Record<string, string>>({});
  const [dragAnswers, setDragAnswers] = useState<Record<string, Record<string, string>>>({});
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [confirmEarlySubmit, setConfirmEarlySubmit] = useState(false);

  // Results
  const [lastSummary, setLastSummary] = useState<TestResultSummary | null>(null);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'missed'>('all');

  useEffect(() => {
    if (phase !== 'active') return;
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [phase]);

  const startTest = (customDeck?: JyotishQuestion[]) => {
    let pool = customDeck ? [...customDeck] : [...questions];
    // Shuffle pool
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    if (!customDeck) {
      const targetLimit =
        questionCountOption === 'all' ? pool.length : Math.min(pool.length, Number(questionCountOption));
      pool = pool.slice(0, targetLimit);

      // Add a Rashi drag-and-drop question if requested and not already present
      const hasDrag = pool.some((q) => q.style === 'drag-match');
      if (includeDragRound && !hasDrag) {
        pool.push(buildDynamicRashiDragQuestion(Date.now() % 3));
      } else if (!includeDragRound) {
        pool = pool.filter((q) => q.style !== 'drag-match');
      }
    }

    const modeMap: Record<string, 'mcq' | 'typed' | 'drag-match'> = {};
    pool.forEach((q, idx) => {
      if (q.style === 'drag-match') {
        modeMap[q.id] = 'drag-match';
      } else if (inputStyle === 'mixed' && idx % 3 === 2) {
        modeMap[q.id] = 'typed';
      } else {
        modeMap[q.id] = 'mcq';
      }
    });

    setTestQuestions(pool);
    setPerQuestionInputType(modeMap);
    setCurrentIdx(0);
    setSelectedChoices({});
    setTypedAnswers({});
    setDragAnswers({});
    setElapsedSeconds(0);
    setConfirmEarlySubmit(false);
    setLastSummary(null);
    setReviewFilter('all');
    setPhase('active');
  };

  const isQuestionAnswered = (q: JyotishQuestion): boolean => {
    const mode = perQuestionInputType[q.id] || q.style;
    if (mode === 'drag-match') {
      const mapping = dragAnswers[q.id] || {};
      return Boolean(q.matchPairs && Object.keys(mapping).length >= q.matchPairs.length);
    }
    if (mode === 'typed') {
      return Boolean((typedAnswers[q.id] || '').trim().length > 0);
    }
    return Boolean(selectedChoices[q.id]);
  };

  const answeredCount = useMemo(
    () => testQuestions.filter(isQuestionAnswered).length,
    [testQuestions, selectedChoices, typedAnswers, dragAnswers, perQuestionInputType]
  );

  const finalizeTest = () => {
    const records: UserAnswerRecord[] = testQuestions.map((q) => {
      const mode = perQuestionInputType[q.id] || q.style;
      if (mode === 'drag-match' && q.matchPairs) {
        const mapping = dragAnswers[q.id] || {};
        const matched = q.matchPairs.filter((p) => mapping[p.id] === p.id).length;
        const ratio = q.matchPairs.length > 0 ? matched / q.matchPairs.length : 0;
        return {
          questionId: q.id,
          style: 'drag-match',
          dragMapping: mapping,
          isCorrect: matched === q.matchPairs.length,
          scoreRatio: ratio,
        };
      }
      if (mode === 'typed') {
        const raw = typedAnswers[q.id] || '';
        const ok = evaluateBilingualAnswer(
          raw,
          q.acceptedAnswers,
          q.canonicalAnswerIndian,
          q.canonicalAnswerEnglish
        );
        return {
          questionId: q.id,
          style: 'typed',
          typedAnswer: raw,
          isCorrect: ok,
          scoreRatio: ok ? 1 : 0,
        };
      }
      const chosen = selectedChoices[q.id];
      const ok = Boolean(chosen && chosen === q.correctChoiceId);
      return {
        questionId: q.id,
        style: 'mcq',
        selectedChoiceId: chosen,
        isCorrect: ok,
        scoreRatio: ok ? 1 : 0,
      };
    });

    const correctCount = records.filter((r) => r.isCorrect).length;
    const totalQuestions = records.length;
    const percentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

    // Category breakdown
    const catMap = new Map<string, { correct: number; total: number }>();
    testQuestions.forEach((q, idx) => {
      const prev = catMap.get(q.category) || { correct: 0, total: 0 };
      prev.total += 1;
      if (records[idx]?.isCorrect) prev.correct += 1;
      catMap.set(q.category, prev);
    });

    const summary: TestResultSummary = {
      completedAt: new Date().toISOString(),
      docTitle,
      totalQuestions,
      correctCount,
      percentage,
      elapsedSeconds,
      records,
      categoryBreakdown: Array.from(catMap.entries()).map(([category, vals]) => ({
        category,
        ...vals,
      })),
    };

    setLastSummary(summary);
    onSaveResult(summary);
    setPhase('results');
  };

  const handleSubmitRequest = () => {
    if (answeredCount < testQuestions.length && !confirmEarlySubmit) {
      setConfirmEarlySubmit(true);
      return;
    }
    finalizeTest();
  };

  // --- SETUP SCREEN ---
  if (phase === 'setup') {
    const maxCount = questions.length;
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section className="lg:col-span-8 rounded-2xl bg-[#11182B]/95 border border-white/10 p-6 sm:p-8 space-y-7">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#EAB354]">Full Assessment Mode</p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#F4EFE6] text-balance">
              Test Your Jyotish Mastery
            </h2>
            <p className="text-sm text-[#A9B4CC] max-w-2xl leading-relaxed">
              Complete a full scored exam drawn from <span className="text-[#F4EFE6] font-medium">{docTitle}</span>. Answers are graded at the end with a full bilingual breakdown and classical Vedic commentary for every question.
            </p>
          </div>

          {/* Options */}
          <div className="space-y-6 pt-2 border-t border-white/10">
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-[#C7D0E4]">Number of Questions</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {(['all', '10', '15', '20'] as const).map((opt) => {
                  const label = opt === 'all' ? `All (${maxCount})` : `${Math.min(Number(opt), maxCount)} Questions`;
                  const isDisabled = opt !== 'all' && maxCount < Number(opt) && maxCount > 0 && Number(opt) > maxCount + 4;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={isDisabled}
                      onClick={() => setQuestionCountOption(opt)}
                      className={`px-3.5 py-2.5 text-sm font-medium rounded-xl border transition-colors whitespace-nowrap cursor-pointer disabled:opacity-40 ${
                        questionCountOption === opt
                          ? 'bg-[#D99B38]/18 border-[#EAB354] text-[#FEF7E6]'
                          : 'bg-[#0B1020] border-white/10 text-[#A9B4CC] hover:text-[#F4EFE6]'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-[#C7D0E4]">Answer Format</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setInputStyle('mcq')}
                  className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                    inputStyle === 'mcq'
                      ? 'bg-[#D99B38]/18 border-[#EAB354] text-[#FEF7E6]'
                      : 'bg-[#0B1020] border-white/10 text-[#A9B4CC] hover:text-[#F4EFE6]'
                  }`}
                >
                  <div className="text-sm font-semibold text-[#F4EFE6]">
                    Multiple Choice (Preferred)
                  </div>
                  <div className="text-xs text-[#94A3B8] mt-1">
                    All options presented in both Indian/Sanskrit and English names.
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setInputStyle('mixed')}
                  className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                    inputStyle === 'mixed'
                      ? 'bg-[#D99B38]/18 border-[#EAB354] text-[#FEF7E6]'
                      : 'bg-[#0B1020] border-white/10 text-[#A9B4CC] hover:text-[#F4EFE6]'
                  }`}
                >
                  <div className="text-sm font-semibold text-[#F4EFE6]">
                    Mixed Choices + Bilingual Recall
                  </div>
                  <div className="text-xs text-[#94A3B8] mt-1">
                    Includes typed recall accepting Sy/Surya/Sun and English equivalents.
                  </div>
                </button>
              </div>
            </div>

            <label className="flex items-start gap-3 p-4 rounded-xl bg-[#0B1020] border border-white/10 cursor-pointer">
              <input
                type="checkbox"
                checked={includeDragRound}
                onChange={(e) => setIncludeDragRound(e.target.checked)}
                className="mt-1 accent-[#D99B38] w-4 h-4"
              />
              <div>
                <div className="text-sm font-medium text-[#F4EFE6]">
                  Include Rashi & Symbol Drag-and-Drop Challenge
                </div>
                <div className="text-xs text-[#94A3B8] mt-0.5">
                  Adds an interactive zodiac symbol matching round to the exam.
                </div>
              </div>
            </label>
          </div>

          <div className="pt-2 flex items-center justify-between gap-4 flex-wrap">
            <span className="text-xs text-[#94A3B8] font-mono tabular-nums">
              {maxCount} questions currently available in deck
            </span>
            <button
              type="button"
              disabled={maxCount === 0}
              onClick={() => startTest()}
              className="px-6 py-3 text-sm font-semibold rounded-xl bg-[#D99B38] text-[#090D1A] hover:bg-[#EAB354] disabled:opacity-50 transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <ClipboardCheck className="w-4 h-4" />
              Start Full Test
            </button>
          </div>
        </section>

        {/* Recent Test History Sidebar */}
        <aside className="lg:col-span-4 rounded-2xl bg-[#11182B]/90 border border-white/10 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#F4EFE6]">Recent Test Scores</h3>
            <span className="text-xs text-[#8D9AB5] font-mono tabular-nums">
              {testHistory.length} taken
            </span>
          </div>

          {testHistory.length === 0 ? (
            <p className="text-sm text-[#8D9AB5] leading-relaxed">
              Your completed full test scores will appear here so you can track improvement as your class document grows.
            </p>
          ) : (
            <div className="divide-y divide-white/8">
              {testHistory.slice(0, 6).map((item, idx) => (
                <div key={`${item.completedAt}-${idx}`} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#F4EFE6] truncate">
                      {item.docTitle}
                    </p>
                    <p className="text-xs text-[#8D9AB5] font-mono tabular-nums">
                      {new Date(item.completedAt).toLocaleDateString()} · {formatDuration(item.elapsedSeconds)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-base font-semibold text-[#EAB354] font-mono tabular-nums">
                      {item.percentage}%
                    </div>
                    <div className="text-xs text-[#8D9AB5] font-mono tabular-nums">
                      {item.correctCount}/{item.totalQuestions}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    );
  }

  // --- ACTIVE TEST SCREEN ---
  if (phase === 'active') {
    const activeQ = testQuestions[currentIdx];
    const mode = activeQ ? perQuestionInputType[activeQ.id] || activeQ.style : 'mcq';

    return (
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Top Test Bar */}
        <div className="flex items-center justify-between gap-4 flex-wrap px-5 py-4 rounded-2xl bg-[#11182B]/95 border border-white/10">
          <div className="flex items-center gap-3 text-sm text-[#C7D0E4] font-mono tabular-nums">
            <span className="font-semibold text-[#F4EFE6]">
              Question {currentIdx + 1} / {testQuestions.length}
            </span>
            <span aria-hidden="true">·</span>
            <span>{answeredCount} answered</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="inline-flex items-center gap-1.5 text-sm font-mono tabular-nums text-[#EAB354]">
              <Clock className="w-4 h-4" />
              <span>{formatDuration(elapsedSeconds)}</span>
            </div>
            <button
              type="button"
              onClick={handleSubmitRequest}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#D99B38] text-[#090D1A] hover:bg-[#EAB354] transition-colors whitespace-nowrap cursor-pointer"
            >
              Submit Test
            </button>
          </div>
        </div>

        {confirmEarlySubmit && (
          <div className="flex items-center justify-between gap-4 flex-wrap p-4 rounded-xl bg-amber-950/45 border border-amber-500/40 text-sm text-amber-100">
            <span>
              You have answered {answeredCount} of {testQuestions.length} questions. Submit anyway and grade now?
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmEarlySubmit(false)}
                className="px-3 py-1.5 text-xs font-medium rounded-lg bg-white/10 hover:bg-white/15 text-[#F4EFE6] cursor-pointer"
              >
                Keep Answering
              </button>
              <button
                type="button"
                onClick={finalizeTest}
                className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-[#D99B38] text-[#090D1A] hover:bg-[#EAB354] cursor-pointer"
              >
                Confirm Submit
              </button>
            </div>
          </div>
        )}

        {/* Question Navigator Strip */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {testQuestions.map((q, idx) => {
            const done = isQuestionAnswered(q);
            const isCurrent = idx === currentIdx;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  setCurrentIdx(idx);
                  setConfirmEarlySubmit(false);
                }}
                className={`w-9 h-9 rounded-lg text-xs font-mono font-semibold tabular-nums border transition-colors cursor-pointer ${
                  isCurrent
                    ? 'bg-[#D99B38] text-[#090D1A] border-[#EAB354]'
                    : done
                    ? 'bg-[#1D2847] text-[#EAB354] border-[#EAB354]/35'
                    : 'bg-[#11182B] text-[#8D9AB5] border-white/10 hover:border-white/25'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        {/* Active Question Card */}
        {activeQ && (
          <section className="rounded-2xl bg-[#11182B]/95 border border-white/10 p-6 sm:p-8 space-y-6">
            <div className="space-y-2">
              <div className="text-xs text-[#94A3B8]">
                {activeQ.category} ·{' '}
                {mode === 'drag-match'
                  ? 'Drag & Drop Match'
                  : mode === 'typed'
                  ? 'Bilingual Typed Recall'
                  : 'Multiple Choice'}
              </div>
              <h2 className="text-xl sm:text-2xl font-semibold text-[#F4EFE6] leading-snug text-balance">
                {activeQ.prompt}
              </h2>
            </div>

            {mode === 'drag-match' && activeQ.matchPairs ? (
              <DragMatchQuestion
                pairs={activeQ.matchPairs}
                mapping={dragAnswers[activeQ.id] || {}}
                onChangeMapping={(next) =>
                  setDragAnswers((prev) => ({ ...prev, [activeQ.id]: next }))
                }
                isLocked={false}
                showResults={false}
              />
            ) : mode === 'typed' ? (
              <div className="space-y-2">
                <label
                  htmlFor="test-typed-input"
                  className="block text-xs font-medium text-[#A9B4CC]"
                >
                  Type Indian name, English name, or Graha short form (e.g., Sy, Surya, or Sun)
                </label>
                <input
                  id="test-typed-input"
                  type="text"
                  value={typedAnswers[activeQ.id] || ''}
                  onChange={(e) =>
                    setTypedAnswers((prev) => ({ ...prev, [activeQ.id]: e.target.value }))
                  }
                  placeholder="Enter your answer..."
                  className="w-full px-4 py-3 text-base rounded-xl bg-[#0B1020] border border-white/15 text-[#F4EFE6] placeholder:text-[#64748B] focus:outline-none focus:border-[#EAB354]"
                />
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {activeQ.choices?.map((choice, idx) => {
                  const isSelected = selectedChoices[activeQ.id] === choice.id;
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      onClick={() =>
                        setSelectedChoices((prev) => ({ ...prev, [activeQ.id]: choice.id }))
                      }
                      className={`text-left p-4 rounded-xl border transition-all flex items-start gap-3.5 cursor-pointer ${
                        isSelected
                          ? 'bg-[#D99B38]/18 border-[#EAB354] text-[#FEF7E6]'
                          : 'bg-[#0B1020]/85 border-white/12 text-[#F4EFE6] hover:border-[#EAB354]/45'
                      }`}
                    >
                      <span className="w-7 h-7 rounded-lg bg-white/6 border border-white/10 flex items-center justify-center text-xs font-mono font-semibold text-[#C7D0E4] shrink-0 mt-0.5 tabular-nums">
                        {idx + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-base font-semibold">{choice.indian}</span>
                          {choice.shortForm && (
                            <span className="text-xs font-mono text-[#EAB354]">
                              {choice.shortForm}
                            </span>
                          )}
                        </div>
                        <div className="text-sm text-[#A9B4CC] mt-0.5">{choice.english}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Navigation Footer */}
            <div className="pt-5 border-t border-white/10 flex items-center justify-between gap-4">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="px-4 py-2.5 text-sm font-medium rounded-xl bg-[#0B1020] border border-white/12 text-[#C7D0E4] hover:text-[#F4EFE6] disabled:opacity-40 transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Previous
              </button>

              {currentIdx < testQuestions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => Math.min(testQuestions.length - 1, i + 1))}
                  className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-[#D99B38] text-[#090D1A] hover:bg-[#EAB354] transition-colors inline-flex items-center gap-2 cursor-pointer"
                >
                  Next Question
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmitRequest}
                  className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-[#D99B38] text-[#090D1A] hover:bg-[#EAB354] transition-colors inline-flex items-center gap-2 cursor-pointer"
                >
                  Finish & Grade Test
                  <Award className="w-4 h-4" />
                </button>
              )}
            </div>
          </section>
        )}
      </div>
    );
  }

  // --- RESULTS SCREEN ---
  if (!lastSummary) return null;

  const missedQuestions = testQuestions.filter((_, idx) => !lastSummary.records[idx]?.isCorrect);
  const visibleReviewIndices = testQuestions
    .map((_, idx) => idx)
    .filter((idx) => (reviewFilter === 'missed' ? !lastSummary.records[idx]?.isCorrect : true));

  const masteryVerdict =
    lastSummary.percentage >= 90
      ? 'Jyotish Vidwan · Excellent Command'
      : lastSummary.percentage >= 75
      ? 'Strong Grasp · Ready for Deeper Yogas'
      : lastSummary.percentage >= 55
      ? 'Steady Progress · Review Highlighted Insights'
      : 'Foundational Practice · Revisit Missed Concepts';

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Score Summary Card */}
      <section className="rounded-2xl bg-[#11182B]/95 border border-[#EAB354]/25 p-6 sm:p-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-7 space-y-2.5">
            <p className="text-xs font-semibold text-[#EAB354]">Test Complete · {lastSummary.docTitle}</p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#F4EFE6]">
              {masteryVerdict}
            </h2>
            <p className="text-sm text-[#A9B4CC]">
              Completed {lastSummary.totalQuestions} questions in{' '}
              <span className="font-mono tabular-nums text-[#F4EFE6]">
                {formatDuration(lastSummary.elapsedSeconds)}
              </span>
              . Review every answer below with bilingual names and classical Jyotish commentary.
            </p>
            <div className="pt-3 flex items-center gap-3 flex-wrap">
              <button
                type="button"
                onClick={() => setPhase('setup')}
                className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-[#D99B38] text-[#090D1A] hover:bg-[#EAB354] transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                New Full Test
              </button>
              {missedQuestions.length > 0 && (
                <button
                  type="button"
                  onClick={() => startTest(missedQuestions)}
                  className="px-5 py-2.5 text-sm font-medium rounded-xl bg-[#0B1020] border border-white/15 text-[#F4EFE6] hover:border-[#EAB354]/50 transition-colors cursor-pointer"
                >
                  Retake Missed ({missedQuestions.length})
                </button>
              )}
            </div>
          </div>

          <div className="md:col-span-5 md:border-l md:border-white/10 md:pl-6 flex items-baseline md:justify-end gap-6">
            <div>
              <div className="text-xs text-[#8D9AB5]">Final Score</div>
              <div className="mt-1 text-5xl font-display font-semibold text-[#EAB354] tabular-nums">
                {lastSummary.percentage}%
              </div>
              <div className="mt-1 text-sm font-mono tabular-nums text-[#C7D0E4]">
                {lastSummary.correctCount} / {lastSummary.totalQuestions} correct
              </div>
            </div>
          </div>
        </div>

        {/* Category Breakdown */}
        {lastSummary.categoryBreakdown.length > 0 && (
          <div className="mt-7 pt-6 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {lastSummary.categoryBreakdown.map((cat) => {
              const pct = Math.round((cat.correct / cat.total) * 100);
              return (
                <div key={cat.category} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#C7D0E4] font-medium truncate pr-2">{cat.category}</span>
                    <span className="font-mono tabular-nums text-[#94A3B8]">
                      {cat.correct}/{cat.total} ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#090D1A] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#D99B38]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Detailed Answer Review */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <h3 className="text-xl font-semibold text-[#F4EFE6]">Answer Review & Jyotish Notes</h3>
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#11182B] border border-white/10">
            <button
              type="button"
              onClick={() => setReviewFilter('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                reviewFilter === 'all'
                  ? 'bg-[#D99B38] text-[#090D1A]'
                  : 'text-[#A9B4CC] hover:text-[#F4EFE6]'
              }`}
            >
              All ({testQuestions.length})
            </button>
            <button
              type="button"
              onClick={() => setReviewFilter('missed')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                reviewFilter === 'missed'
                  ? 'bg-[#D99B38] text-[#090D1A]'
                  : 'text-[#A9B4CC] hover:text-[#F4EFE6]'
              }`}
            >
              Missed ({missedQuestions.length})
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {visibleReviewIndices.map((idx) => {
            const q = testQuestions[idx];
            const rec = lastSummary.records[idx];
            const chosenChoice =
              rec.style === 'mcq' && rec.selectedChoiceId
                ? q.choices?.find((c) => c.id === rec.selectedChoiceId)
                : undefined;

            return (
              <article
                key={q.id}
                className="rounded-2xl bg-[#11182B]/90 border border-white/10 p-6 space-y-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xs text-[#8D9AB5] font-mono tabular-nums">
                      Q{idx + 1} · {q.category}
                    </div>
                    <h4 className="text-base sm:text-lg font-semibold text-[#F4EFE6] leading-snug">
                      {q.prompt}
                    </h4>
                  </div>
                  <div className="shrink-0 flex items-center gap-1.5 text-xs font-semibold">
                    {rec.isCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span className="text-emerald-300">Correct</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4 text-rose-400" />
                        <span className="text-rose-300">Missed</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm pt-2 border-t border-white/8">
                  <div>
                    <span className="text-xs text-[#8D9AB5] block">Your Answer</span>
                    <span className={rec.isCorrect ? 'text-emerald-300 font-medium' : 'text-rose-300 font-medium'}>
                      {rec.style === 'mcq'
                        ? chosenChoice
                          ? `${chosenChoice.indian} (${chosenChoice.english})`
                          : 'No choice selected'
                        : rec.style === 'typed'
                        ? rec.typedAnswer || 'Blank'
                        : `${Math.round(rec.scoreRatio * 100)}% pairs matched`}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-[#8D9AB5] block">Correct Answer (Indian · English)</span>
                    <span className="text-[#F4EFE6] font-semibold">
                      {q.canonicalAnswerIndian} ·{' '}
                      <span className="text-[#EAB354]">{q.canonicalAnswerEnglish}</span>
                    </span>
                    {q.originalDocAnswer && (
                      <span className="block text-xs font-mono text-[#8D9AB5] mt-0.5">
                        Doc note: {q.originalDocAnswer} → {expandShortFormLabel(q.originalDocAnswer)}
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-sm text-[#CBD5E1] leading-relaxed pt-2 border-t border-white/8">
                  {q.additionalInfo}
                </p>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
