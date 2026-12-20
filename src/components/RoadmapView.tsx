import { CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';
import { LESSONS, STUDY_DAYS } from '../data/lessons';
import type { StudyStore } from '../types/ml';
import { getLessonProgress } from '../utils/storage';

interface RoadmapViewProps {
  store: StudyStore;
  onOpenLesson: (lessonId: number) => void;
  onOpenFinal: () => void;
}

export function RoadmapView({ store, onOpenLesson, onOpenFinal }: RoadmapViewProps) {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          4-Day Exam Study Roadmap
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
          Paced for 2–2.5 hours per day across all 11 topics from easiest to hardest, leaving Day 5 as a calm buffer for weak spots and re-running the Final Mixed Quiz.
        </p>
      </div>

      <div className="space-y-5">
        {STUDY_DAYS.map((d) => {
          const dayLessons = LESSONS.filter((l) => l.day === d.day);
          const done = dayLessons.filter((l) => getLessonProgress(store, l.id).completed).length;
          const totalMin = dayLessons.reduce((s, l) => s + l.estimatedMinutes, 0);
          return (
            <div key={d.day} className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    {d.label}: {d.subtitle}
                  </h2>
                  <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                    {totalMin} min total ({d.est}) · {done}/{dayLessons.length} completed
                  </div>
                </div>
                <div className="w-32 h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 rounded-full transition-all"
                    style={{ width: `${(done / dayLessons.length) * 100}%` }}
                  />
                </div>
              </div>

              <div className="divide-y divide-slate-100">
                {dayLessons.map((l) => {
                  const prog = getLessonProgress(store, l.id);
                  return (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => onOpenLesson(l.id)}
                      className="w-full py-3 flex items-center justify-between gap-4 text-left hover:text-sky-700 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-mono text-xs text-slate-400 tabular-nums w-6 shrink-0">
                          {String(l.id).padStart(2, '0')}
                        </span>
                        <span className="font-medium text-sm text-slate-900 truncate">{l.title}</span>
                      </div>
                      <div className="flex items-center gap-3 text-xs shrink-0 tabular-nums">
                        <span className="text-slate-500 hidden sm:inline">{l.estimatedMinutes} min</span>
                        {prog.weakFlag ? (
                          <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
                            <AlertTriangle className="w-3.5 h-3.5" /> {prog.bestScore}%
                          </span>
                        ) : prog.completed ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                            <CheckCircle2 className="w-3.5 h-3.5" /> {prog.bestScore}%
                          </span>
                        ) : (
                          <span className="text-slate-400">Pending</span>
                        )}
                        <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* Day 5 Buffer */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-slate-900">Day 5 (Buffer): Mixed Review & Exam Warm-Up</h2>
            <p className="text-xs text-slate-600">
              Re-read saved English/Arabic AI notes, clear any flagged Weak Topics, and score 80%+ on the 22-question mixed review.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenFinal}
            className="px-4 py-2 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 whitespace-nowrap cursor-pointer"
          >
            Open Final Quiz
          </button>
        </div>
      </div>
    </div>
  );
}
