export type VisualId =
  | 'agents'
  | 'ml-core'
  | 'linear-regression'
  | 'multiple-regression'
  | 'gradient-descent'
  | 'decision-trees'
  | 'naive-bayes'
  | 'knn'
  | 'kmeans'
  | 'perceptron'
  | 'mlp';

export interface GlossaryEntry {
  term: string;
  shortDef: string;
  csAnalogy?: string;
}

export interface FormulaItem {
  label: string;
  expression: string;
  symbols: { symbol: string; meaning: string }[];
}

export interface McqQuestion {
  id: string;
  lessonId: number;
  type: 'mcq';
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ShortAnswerQuestion {
  id: string;
  lessonId: number;
  type: 'short';
  prompt: string;
  hint?: string;
  /** Groups of synonyms; student hits a concept if ANY term in the group matches. */
  conceptGroups: string[][];
  /** Minimum number of conceptGroups required to pass automatically (defaults to all or 2). */
  minGroups?: number;
  sampleAnswer: string;
  explanation: string;
}

export type QuizQuestion = McqQuestion | ShortAnswerQuestion;

export interface LessonData {
  id: number;
  slug: string;
  day: 1 | 2 | 3 | 4;
  estimatedMinutes: number;
  difficulty: 'Easy' | 'Easy-Med' | 'Medium' | 'Med-Hard' | 'Hard';
  title: string;
  shortTitle: string;
  visualId: VisualId;
  visualPrompt: string;
  plainLanguage: string[];
  concreteExample: {
    title: string;
    body: string;
  };
  whyItMatters: string;
  formulas?: FormulaItem[];
  csBridge: string;
  firstTerms: string[];
  examTips: string[];
  quiz: QuizQuestion[];
}

export interface SavedAnswer {
  questionId: string;
  lessonId: number;
  correct: boolean;
  userAnswer: string;
}

export interface LessonProgress {
  lessonId: number;
  visited: boolean;
  completed: boolean;
  attempts: number;
  bestScore: number | null; // 0-100 percentage
  lastScore: number | null; // 0-100 percentage
  missedQuestionIds: string[];
  weakFlag: boolean;
  lastUpdated: number;
}

export interface FinalReviewRecord {
  score: number; // 0-100
  correctCount: number;
  totalCount: number;
  timestamp: number;
  perLesson: Record<number, { correct: number; total: number }>;
  missedQuestionIds: string[];
}

export interface SavedExplanation {
  id: string;
  lessonId: number;
  lessonTitle: string;
  selectedText: string;
  language: 'en' | 'ar';
  simpleExplanation: string;
  deeperBreakdown: string;
  concreteExample: string;
  keyTermNote: string;
  timestamp: number;
}

export interface StudyStore {
  lessons: Record<number, LessonProgress>;
  finalReviewHistory: FinalReviewRecord[];
  savedExplanations: SavedExplanation[];
  lastActiveLessonId: number;
}

export type AppView = 'hub' | 'lesson' | 'weak' | 'roadmap' | 'final' | 'notes';
