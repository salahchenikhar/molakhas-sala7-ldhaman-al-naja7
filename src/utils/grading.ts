import type { ShortAnswerQuestion } from '../types/ml';

export interface ShortGradeResult {
  passed: boolean;
  hitCount: number;
  requiredCount: number;
  totalGroups: number;
  matchedTerms: string[];
}

export function gradeShortAnswer(
  question: ShortAnswerQuestion,
  userInput: string
): ShortGradeResult {
  const normalized = userInput
    .toLowerCase()
    .replace(/[^\w\s0-9ŷ,.-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const matchedTerms: string[] = [];
  let hitCount = 0;

  for (const group of question.conceptGroups) {
    const matched = group.find((kw) => normalized.includes(kw.toLowerCase()));
    if (matched) {
      hitCount += 1;
      matchedTerms.push(matched);
    }
  }

  const requiredCount = Math.min(
    question.minGroups ?? question.conceptGroups.length,
    question.conceptGroups.length
  );

  return {
    passed: normalized.length >= 2 && hitCount >= requiredCount,
    hitCount,
    requiredCount,
    totalGroups: question.conceptGroups.length,
    matchedTerms,
  };
}
