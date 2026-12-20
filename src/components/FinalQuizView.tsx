import { useState } from 'react';
import { RefreshCw, ArrowRight } from 'lucide-react';
import { LESSONS, buildFinalReviewQuiz } from '../data/lessons';
import type { FinalReviewRecord, QuizQuestion } from '../types/ml';
import { QuizEngine } from './QuizEngine';

interface FinalQuizViewProps {
  history: FinalReviewRecord[];
  onRecordFinal: (record: FinalReviewRecord) => void;
  onOpenLesson: (lessonId: number) => void;
}

export function FinalQuizView({ history, onRecordFinal, onOpenLesson }: FinalQuizViewProps) {
  const [questions, setQuestions] = useState<QuizQuestion[]>(() => buildFinalReviewQuiz());
  const [sessionKey, setSessionKey] = useState(0);
  const [latestResult, setLatestResult] = useState<FinalReviewRecord | null>(null);

  const reshuffle = () => {
    setQuestions(buildFinalReviewQuiz());
    setSessionKey((k) => k + 1);
    setLatestResult(null);
  };

  return (
    <div className="space-y-8" data-explain-zone="true" data-explain-lesson="Final Mixed Review">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Final Mixed Review Quiz
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
            22 randomized questions—2 from each of the 11 topics—blending multiple choice and short answers. Any missed topic is automatically added to Weak Topics.
          </p>
        </div>
        <button
          type="button"
          onClick={reshuffle}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-slate-200 bg-white text-slate-700 rounded-lg hover:bg-slate-50 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" /> New Random Set
        </button>
      </div>

      {latestResult && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900">
              Topic Breakdown — {latestResult.correctCount}/{latestResult.totalCount} ({latestResult.score}%)
            </h2>
            <span className="text-xs text-slate-500">Click any weak lesson to jump right back in</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs tabular-nums">
            {LESSONS.map((lesson) => {
              const s = latestResult.perLesson[lesson.id];
              const pct = s && s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0;
              const ok = pct >= 70;
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => onOpenLesson(lesson.id)}
                  className={`p-3 rounded-lg border text-left flex items-center justify-between gap-2 cursor-pointer ${
                    ok
                      ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                      : 'bg-amber-50 border-amber-200 text-amber-950'
                  }`}
                >
                  <span className="truncate font-medium">
                    {lesson.id}. {lesson.shortTitle}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono shrink-0">
                    {s ? `${s.correct}/${s.total}` : '—'}
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      <QuizEngine
        key={sessionKey}
        questions={questions}
        title="22-Question Mixed Exam"
        showLessonTag
        onComplete={(res) => {
          const rec: FinalReviewRecord = {
            score: res.scorePct,
            correctCount: res.correctCount,
            totalCount: res.totalCount,
            timestamp: Date.now(),
            perLesson: res.perLesson,
            missedQuestionIds: res.missedQuestionIds,
          };
          setLatestResult(rec);
          onRecordFinal(rec);
        }}
      />

      {history.length > 0 && (
        <section className="space-y-2.5 pt-4 border-t border-slate-200">
          <h2 className="text-sm font-semibold text-slate-900">Previous Attempts</h2>
          <div className="flex flex-wrap gap-3 text-xs font-mono tabular-nums text-slate-600">
            {history.slice(0, 5).map((h, i) => (
              <div key={i} className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg">
                {h.correctCount}/{h.totalCount} ({h.score}%) ·{' '}
                {new Date(h.timestamp).toLocaleDateString()}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
