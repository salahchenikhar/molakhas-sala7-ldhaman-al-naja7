import { AlertTriangle, CheckCircle2, ArrowRight } from 'lucide-react';
import { LESSONS, getAllQuestionsById } from '../data/lessons';
import type { StudyStore } from '../types/ml';
import { getLessonProgress } from '../utils/storage';

interface WeakTopicsViewProps {
  store: StudyStore;
  onOpenLesson: (lessonId: number) => void;
}

export function WeakTopicsView({ store, onOpenLesson }: WeakTopicsViewProps) {
  const qMap = getAllQuestionsById();
  const weakLessons = LESSONS.filter((l) => getLessonProgress(store, l.id).weakFlag);
  const notStarted = LESSONS.filter((l) => !getLessonProgress(store, l.id).completed);

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Weak Topics Review Queue
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
          Any lesson quiz or final-review section scoring below 70% lands here automatically. Retake and score 70%+ to clear it.
        </p>
      </div>

      {weakLessons.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
          <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
          <h2 className="text-base font-semibold text-slate-900">No weak topics flagged right now</h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            {notStarted.length > 0
              ? `Keep working through the remaining ${notStarted.length} lessons or take the Final Mixed Review Quiz to stress-test yourself.`
              : 'All 11 lessons scored 70% or higher. Try the Final Mixed Review Quiz to stay sharp!'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {weakLessons.map((lesson) => {
            const prog = getLessonProgress(store, lesson.id);
            const missedQs = prog.missedQuestionIds
              .map((id) => qMap[id])
              .filter(Boolean);
            return (
              <div
                key={lesson.id}
                className="bg-white border border-amber-200 rounded-xl p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-amber-800 font-medium">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>
                        Lesson {lesson.id} · Last score {prog.lastScore ?? '—'}% · Best {prog.bestScore ?? '—'}%
                      </span>
                    </div>
                    <h2 className="text-lg font-semibold text-slate-900">{lesson.title}</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenLesson(lesson.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-amber-700 text-white rounded-lg hover:bg-amber-800 cursor-pointer"
                  >
                    Revisit Visual & Retake Quiz <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {missedQs.length > 0 && (
                  <div className="pt-3 border-t border-slate-100 space-y-2">
                    <div className="text-xs font-medium text-slate-500">Questions you missed last time:</div>
                    <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 list-disc list-inside">
                      {missedQs.map((q) => (
                        <li key={q.id}>{q.prompt}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {notStarted.length > 0 && (
        <div className="space-y-3 pt-4 border-t border-slate-200">
          <h2 className="text-sm font-semibold text-slate-900">
            Not quizzed yet ({notStarted.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {notStarted.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => onOpenLesson(l.id)}
                className="text-left px-4 py-3 bg-white border border-slate-200 rounded-lg hover:border-sky-400 text-sm flex items-center justify-between gap-2 cursor-pointer"
              >
                <span className="truncate font-medium text-slate-800">
                  {l.id}. {l.shortTitle}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
