export type QuestionStyle = 'mcq' | 'typed' | 'drag-match';

export type QuestionCategory =
  | 'Grahas (Planets)'
  | 'Rashis (Signs)'
  | 'Bhavas (Houses)'
  | 'Nakshatras (Lunar Mansions)'
  | 'Dignities & Aspects'
  | 'Yogas & Principles'
  | 'Class Notes';

export interface BilingualChoice {
  id: string;
  indian: string;
  english: string;
  shortForm?: string;
}

export interface DragMatchPair {
  id: string;
  leftIndian: string;
  leftEnglish: string;
  leftHint?: string;
  rightLabel: string;
  rightSublabel?: string;
  symbolKey?: string;
}

export interface JyotishQuestion {
  id: string;
  source: 'doc' | 'sample';
  isNew?: boolean;
  category: QuestionCategory;
  style: QuestionStyle;
  /** Question prompt showing both Indian/Sanskrit and English terms */
  prompt: string;
  /** Original raw text snippet from the Google Doc, if applicable */
  originalDocQuestion?: string;
  /** Original raw answer from the Google Doc (e.g., "Sy, Ma") */
  originalDocAnswer?: string;
  /** Bilingual multiple choice options (for mcq style) */
  choices?: BilingualChoice[];
  /** Correct choice ID (for mcq) */
  correctChoiceId?: string;
  /** Canonical bilingual answer display string */
  canonicalAnswerIndian: string;
  canonicalAnswerEnglish: string;
  /** Short form(s) recognized (e.g. ["Sy", "Surya", "Sun"]) */
  acceptedAnswers: string[];
  /** Drag-and-drop pairs (for drag-match style) */
  matchPairs?: DragMatchPair[];
  /** Additional Jyotish wisdom from classical Vedic astrology */
  additionalInfo: string;
  /** Quick mnemonic or classical sutra reference */
  studyTip?: string;
}

export interface GoogleDocSummary {
  id: string;
  name: string;
  modifiedTime: string;
  webViewLink?: string;
}

export interface SyncedDocState {
  docId: string;
  docTitle: string;
  modifiedTime?: string;
  lastSyncedAt: string;
  rawTextHash: string;
  questionIds: string[];
  newCount: number;
}

export interface UserAnswerRecord {
  questionId: string;
  style: QuestionStyle;
  selectedChoiceId?: string;
  typedAnswer?: string;
  dragMapping?: Record<string, string>; // leftId -> rightId
  isCorrect: boolean;
  scoreRatio: number; // 0..1 (partial credit info for drag match)
}

export interface TestResultSummary {
  completedAt: string;
  docTitle: string;
  totalQuestions: number;
  correctCount: number;
  percentage: number;
  elapsedSeconds: number;
  records: UserAnswerRecord[];
  categoryBreakdown: Array<{
    category: string;
    correct: number;
    total: number;
  }>;
}
