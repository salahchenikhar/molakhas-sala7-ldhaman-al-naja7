import { WEAK_THRESHOLD } from '../data/lessons';
import type {
  FinalReviewRecord,
  LessonProgress,
  SavedExplanation,
  StudyStore,
} from '../types/ml';

const STORAGE_KEY = 'ml-exam-lab-store-v1';

export function createEmptyLessonProgress(lessonId: number): LessonProgress {
  return {
    lessonId,
    visited: false,
    completed: false,
    attempts: 0,
    bestScore: null,
    lastScore: null,
    missedQuestionIds: [],
    weakFlag: false,
    lastUpdated: 0,
  };
}

export function createDefaultStore(): StudyStore {
  return {
    lessons: {},
    finalReviewHistory: [],
    savedExplanations: [],
    lastActiveLessonId: 1,
  };
}

export function loadStore(): StudyStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultStore();
    const parsed = JSON.parse(raw) as Partial<StudyStore>;
    return {
      lessons: parsed.lessons && typeof parsed.lessons === 'object' ? parsed.lessons : {},
      finalReviewHistory: Array.isArray(parsed.finalReviewHistory)
        ? parsed.finalReviewHistory
        : [],
      savedExplanations: Array.isArray(parsed.savedExplanations)
        ? parsed.savedExplanations
        : [],
      lastActiveLessonId:
        typeof parsed.lastActiveLessonId === 'number' ? parsed.lastActiveLessonId : 1,
    };
  } catch {
    return createDefaultStore();
  }
}

export function saveStore(store: StudyStore): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getLessonProgress(store: StudyStore, lessonId: number): LessonProgress {
  return store.lessons[lessonId] ?? createEmptyLessonProgress(lessonId);
}

export function recordQuizResult(
  store: StudyStore,
  lessonId: number,
  scorePct: number,
  missedQuestionIds: string[]
): StudyStore {
  const prev = getLessonProgress(store, lessonId);
  const rounded = Math.round(scorePct);
  const nextBest = prev.bestScore === null ? rounded : Math.max(prev.bestScore, rounded);
  const weakFlag = rounded < WEAK_THRESHOLD;
  return {
    ...store,
    lastActiveLessonId: lessonId,
    lessons: {
      ...store.lessons,
      [lessonId]: {
        ...prev,
        visited: true,
        completed: true,
        attempts: prev.attempts + 1,
        bestScore: nextBest,
        lastScore: rounded,
        missedQuestionIds,
        weakFlag,
        lastUpdated: Date.now(),
      },
    },
  };
}

export function markLessonVisited(store: StudyStore, lessonId: number): StudyStore {
  const prev = getLessonProgress(store, lessonId);
  return {
    ...store,
    lastActiveLessonId: lessonId,
    lessons: {
      ...store.lessons,
      [lessonId]: {
        ...prev,
        visited: true,
        lastUpdated: Date.now(),
      },
    },
  };
}

export function recordFinalReview(
  store: StudyStore,
  record: FinalReviewRecord
): StudyStore {
  const updatedLessons = { ...store.lessons };
  for (const [lidStr, stats] of Object.entries(record.perLesson)) {
    const lid = Number(lidStr);
    if (stats.total > 0) {
      const pct = Math.round((stats.correct / stats.total) * 100);
      const prev = updatedLessons[lid] ?? createEmptyLessonProgress(lid);
      // Flag lesson as weak if missed items in final mixed review
      if (pct < WEAK_THRESHOLD) {
        updatedLessons[lid] = {
          ...prev,
          weakFlag: true,
          lastUpdated: Date.now(),
        };
      }
    }
  }
  return {
    ...store,
    lessons: updatedLessons,
    finalReviewHistory: [record, ...store.finalReviewHistory].slice(0, 10),
  };
}

export function addSavedExplanation(
  store: StudyStore,
  item: SavedExplanation
): StudyStore {
  const exists = store.savedExplanations.some(
    (s) =>
      s.lessonId === item.lessonId &&
      s.selectedText === item.selectedText &&
      s.language === item.language
  );
  if (exists) return store;
  return {
    ...store,
    savedExplanations: [item, ...store.savedExplanations].slice(0, 50),
  };
}

export function removeSavedExplanation(store: StudyStore, id: string): StudyStore {
  return {
    ...store,
    savedExplanations: store.savedExplanations.filter((s) => s.id !== id),
  };
}
