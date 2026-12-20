import type { LessonData, QuizQuestion } from '../types/ml';
import { LESSONS_PART_1 } from './lessonsPart1';
import { LESSONS_PART_2 } from './lessonsPart2';

export const LESSONS: LessonData[] = [...LESSONS_PART_1, ...LESSONS_PART_2];

export const LESSON_BY_ID: Record<number, LessonData> = Object.fromEntries(
  LESSONS.map((l) => [l.id, l])
);

export const STUDY_DAYS: { day: 1 | 2 | 3 | 4; label: string; subtitle: string; est: string }[] = [
  { day: 1, label: 'Day 1', subtitle: 'Foundations & First Models', est: '~1.5 hrs' },
  { day: 2, label: 'Day 2', subtitle: 'Multi-Feature, Descent & Trees', est: '~2 hrs' },
  { day: 3, label: 'Day 3', subtitle: 'Probability, Distance & Clusters', est: '~1.75 hrs' },
  { day: 4, label: 'Day 4', subtitle: 'Neural Nets & Final Review', est: '~2 hrs' },
];

export const WEAK_THRESHOLD = 70;

/**
 * Deterministic-yet-shuffled mixed review quiz pulling 2 questions per lesson
 * (22 total across all 11 topics, blending MCQs and short answers).
 */
export function buildFinalReviewQuiz(): QuizQuestion[] {
  const picked: QuizQuestion[] = [];
  for (const lesson of LESSONS) {
    const mcqs = lesson.quiz.filter((q) => q.type === 'mcq');
    const shorts = lesson.quiz.filter((q) => q.type === 'short');
    if (mcqs.length > 0 && shorts.length > 0) {
      picked.push(mcqs[Math.floor(Math.random() * mcqs.length)]);
      picked.push(shorts[Math.floor(Math.random() * shorts.length)]);
    } else {
      picked.push(...lesson.quiz.slice(0, 2));
    }
  }
  // Fisher-Yates shuffle
  for (let i = picked.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [picked[i], picked[j]] = [picked[j], picked[i]];
  }
  return picked;
}

export function getAllQuestionsById(): Record<string, QuizQuestion> {
  const map: Record<string, QuizQuestion> = {};
  for (const l of LESSONS) {
    for (const q of l.quiz) {
      map[q.id] = q;
    }
  }
  return map;
}
