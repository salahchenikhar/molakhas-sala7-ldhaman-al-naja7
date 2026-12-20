import { useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw, ArrowRight } from 'lucide-react';
import type { QuizQuestion } from '../types/ml';
import { LESSON_BY_ID } from '../data/lessons';
import { gradeShortAnswer } from '../utils/grading';

interface QuizAnswerState {
  userInput: string;
  selectedIndex?: number;
  checked: boolean;
  correct: boolean;
}

interface QuizEngineProps {
  questions: QuizQuestion[];
  title?: string;
  showLessonTag?: boolean;
  onComplete: (result: {
    scorePct: number;
    correctCount: number;
    totalCount: number;
    missedQuestionIds: string[];
    perLesson: Record<number, { correct: number; total: number }>;
  }) => void;
  onNextLesson?: () => void;
  nextLessonLabel?: string;
}

export function QuizEngine({
  questions,
  title = 'Quick Knowledge Check',
  showLessonTag = false,
  onComplete,
  onNextLesson,
  nextLessonLabel,
}: QuizEngineProps) {
  const [answers, setAnswers] = useState<Record<string, QuizAnswerState>>({});
  const [submitted, setSubmitted] = useState(false);

  const answeredCount = Object.values(answers).filter((a) => a.checked).length;

  const chooseMcq = (q: QuizQuestion, idx: number) => {
    if (q.type !== 'mcq') return;
    if (answers[q.id]?.checked) return;
    setAnswers((prev) => ({
      ...prev,
      [q.id]: {
        userInput: q.options[idx],
        selectedIndex: idx,
        checked: true,
        correct: idx === q.correctIndex,
      },
    }));
  };

  const checkShort = (q: QuizQuestion) => {
    if (q.type !== 'short') return;
    const raw = answers[q.id]?.userInput ?? '';
    if (!raw.trim()) return;
    const res = gradeShortAnswer(q, raw);
    setAnswers((prev) => ({
      ...prev,
      [q.id]: {
        userInput: raw,
        checked: true,
        correct: res.passed,
      },
    }));
  };

  const overrideCorrect = (qId: string) => {
    setAnswers((prev) => {
      const existing = prev[qId];
      if (!existing) return prev;
      return {
        ...prev,
        [qId]: { ...existing, correct: true },
      };
    });
  };

  const finalizeQuiz = () => {
    let correctCount = 0;
    const missedQuestionIds: string[] = [];
    const perLesson: Record<number, { correct: number; total: number }> = {};

    for (const q of questions) {
      if (!perLesson[q.lessonId]) {
        perLesson[q.lessonId] = { correct: 0, total: 0 };
      }
      perLesson[q.lessonId].total += 1;
      const isOk = Boolean(answers[q.id]?.correct);
      if (isOk) {
        correctCount += 1;
        perLesson[q.lessonId].correct += 1;
      } else {
        missedQuestionIds.push(q.id);
      }
    }

    const scorePct = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
    setSubmitted(true);
    onComplete({
      scorePct,
      correctCount,
      totalCount: questions.length,
      missedQuestionIds,
      perLesson,
    });
  };

  const resetQuiz = () => {
    setAnswers({});
    setSubmitted(false);
  };

  const correctSoFar = Object.values(answers).filter((a) => a.checked && a.correct).length;
  const scorePct = questions.length > 0 ? Math.round((correctSoFar / questions.length) * 100) : 0;

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-slate-200">
        <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
        <span className="text-xs font-mono text-slate-500 tabular-nums">
          {answeredCount}/{questions.length} answered
        </span>
      </div>

      <div className="space-y-5">
        {questions.map((q, idx) => {
          const state = answers[q.id];
          const lessonMeta = LESSON_BY_ID[q.lessonId];
          return (
            <article
              key={q.id}
              className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono tabular-nums">Q{idx + 1}</span>
                  <span aria-hidden="true">·</span>
                  <span>{q.type === 'mcq' ? 'Multiple Choice' : 'Short Answer'}</span>
                  {showLessonTag && lessonMeta && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>
                        Lesson {lessonMeta.id}: {lessonMeta.shortTitle}
                      </span>
                    </>
                  )}
                </div>
                <p className="text-sm sm:text-base font-medium text-slate-900 leading-relaxed">
                  {q.prompt}
                </p>
              </div>

              {q.type === 'mcq' ? (
                <div className="grid grid-cols-1 gap-2">
                  {q.options.map((opt, oi) => {
                    const checked = state?.checked;
                    const isPicked = state?.selectedIndex === oi;
                    const isCorrectOpt = oi === q.correctIndex;
                    let cls =
                      'w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors cursor-pointer ';
                    if (!checked) {
                      cls += 'border-slate-200 hover:border-sky-400 hover:bg-sky-50/40 text-slate-800';
                    } else if (isCorrectOpt) {
                      cls += 'border-emerald-500 bg-emerald-50 text-emerald-950 font-medium';
                    } else if (isPicked && !isCorrectOpt) {
                      cls += 'border-red-400 bg-red-50 text-red-950';
                    } else {
                      cls += 'border-slate-100 bg-slate-50/50 text-slate-500';
                    }
                    return (
                      <button
                        key={oi}
                        type="button"
                        disabled={checked}
                        onClick={() => chooseMcq(q, oi)}
                        className={cls}
                      >
                        <span className="font-mono text-xs mr-2 text-slate-400">
                          {String.fromCharCode(65 + oi)}.
                        </span>
                        {opt}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-3">
                  {q.hint && !state?.checked && (
                    <div className="text-xs text-slate-500">Hint: {q.hint}</div>
                  )}
                  <textarea
                    rows={2}
                    disabled={state?.checked}
                    value={state?.userInput ?? ''}
                    onChange={(e) =>
                      setAnswers((prev) => ({
                        ...prev,
                        [q.id]: {
                          userInput: e.target.value,
                          checked: false,
                          correct: false,
                        },
                      }))
                    }
                    placeholder="Write a brief answer in your own words..."
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500 disabled:bg-slate-50"
                  />
                  {!state?.checked && (
                    <button
                      type="button"
                      onClick={() => checkShort(q)}
                      disabled={!(state?.userInput ?? '').trim()}
                      className="px-4 py-2 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
                    >
                      Check Answer
                    </button>
                  )}
                </div>
              )}

              {/* Instant Feedback */}
              {state?.checked && (
                <div
                  className={`p-3.5 rounded-lg border text-xs sm:text-sm space-y-1.5 ${
                    state.correct
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                      : 'bg-red-50 border-red-200 text-red-950'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 font-semibold">
                    <span className="inline-flex items-center gap-1.5">
                      {state.correct ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Correct
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4 text-red-600" /> Not quite
                        </>
                      )}
                    </span>
                    {!state.correct && q.type === 'short' && !submitted && (
                      <button
                        type="button"
                        onClick={() => overrideCorrect(q.id)}
                        className="text-xs underline font-medium text-red-800 hover:text-red-950 cursor-pointer"
                      >
                        I meant this (mark correct)
                      </button>
                    )}
                  </div>
                  <p className="leading-relaxed opacity-90">{q.explanation}</p>
                  {q.type === 'short' && (
                    <p className="text-xs opacity-85 pt-1">
                      <strong>Sample answer:</strong> {q.sampleAnswer}
                    </p>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* Submit / Summary */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        {!submitted ? (
          <>
            <div className="text-sm text-slate-600">
              {answeredCount < questions.length
                ? `Answer all ${questions.length} questions to save your score and update weak topics.`
                : 'All questions answered! Ready to record your score.'}
            </div>
            <button
              type="button"
              onClick={finalizeQuiz}
              disabled={answeredCount === 0}
              className="px-5 py-2.5 text-sm font-medium bg-sky-600 text-white rounded-lg hover:bg-sky-700 disabled:opacity-40 cursor-pointer"
            >
              Finish & Save Score
            </button>
          </>
        ) : (
          <>
            <div className="space-y-0.5 tabular-nums">
              <div className="text-base font-semibold text-slate-900">
                Score: {correctSoFar}/{questions.length} ({scorePct}%)
              </div>
              <div className="text-xs text-slate-600">
                {scorePct >= 70
                  ? 'Strong grasp! This topic is marked solid.'
                  : 'Flagged for Weak Topics review so you can quickly revisit it before the exam.'}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={resetQuiz}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Retry Quiz
              </button>
              {onNextLesson && (
                <button
                  type="button"
                  onClick={onNextLesson}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-sky-600 text-white rounded-lg hover:bg-sky-700 cursor-pointer"
                >
                  {nextLessonLabel ?? 'Next Lesson'} <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
