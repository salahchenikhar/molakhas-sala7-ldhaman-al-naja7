import { ArrowRight, CheckCircle2, AlertTriangle, Bookmark } from 'lucide-react';
import { LESSONS, STUDY_DAYS } from '../data/lessons';
import type { AppView, StudyStore } from '../types/ml';
import { getLessonProgress } from '../utils/storage';

interface StudyHubProps {
  store: StudyStore;
  onOpenLesson: (lessonId: number) => void;
  onNavigate: (view: AppView) => void;
}

export function StudyHub({ store, onOpenLesson, onNavigate }: StudyHubProps) {
  const completedCount = LESSONS.filter((l) => getLessonProgress(store, l.id).completed).length;
  const pct = Math.round((completedCount / LESSONS.length) * 100);
  const weakLessons = LESSONS.filter((l) => getLessonProgress(store, l.id).weakFlag);
  const lastFinal = store.finalReviewHistory[0];

  return (
    <div className="space-y-10">
      {/* Focused Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pt-2">
        <div className="lg:col-span-8 space-y-3">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
            Master all 11 Machine Learning topics visually
          </h1>
          <p className="text-base text-slate-600 max-w-2xl leading-relaxed">
            Play with live simulations first, lock in short plain-language takeaways, highlight any sentence for an English or Arabic AI explanation, and track weak spots until exam day.
          </p>
        </div>

        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-3 tabular-nums">
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-medium text-slate-500">Course Mastery</span>
            <span className="text-sm font-mono font-semibold text-slate-900">
              {completedCount}/{LESSONS.length} done ({pct}%)
            </span>
          </div>
          <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-sky-600 rounded-full transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
            <span>Weak topics: {weakLessons.length}</span>
            <button
              type="button"
              onClick={() => onNavigate('notes')}
              className="inline-flex items-center gap-1 text-sky-700 hover:underline cursor-pointer"
            >
              <Bookmark className="w-3.5 h-3.5" />
              Saved notes ({store.savedExplanations.length})
            </button>
          </div>
        </div>
      </section>

      {/* Weak Topics Alert Strip */}
      {weakLessons.length > 0 && (
        <section className="bg-amber-50 border border-amber-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold text-amber-950">
                {weakLessons.length} topic{weakLessons.length > 1 ? 's' : ''} flagged to revisit
              </h2>
              <p className="text-xs text-amber-900 mt-0.5">
                {weakLessons.map((l) => `${l.id}. ${l.shortTitle}`).join(' · ')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('weak')}
            className="px-4 py-2 text-xs font-medium bg-amber-700 text-white rounded-lg hover:bg-amber-800 whitespace-nowrap cursor-pointer"
          >
            Review Weak Topics
          </button>
        </section>
      )}

      {/* Ordered 11-Lesson Grid grouped by Day */}
      <section className="space-y-8">
        {STUDY_DAYS.map((dayInfo) => {
          const dayLessons = LESSONS.filter((l) => l.day === dayInfo.day);
          return (
            <div key={dayInfo.day} className="space-y-3.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-slate-200">
                <h2 className="text-lg font-semibold text-slate-900">
                  {dayInfo.label}: {dayInfo.subtitle}
                </h2>
                <span className="text-xs text-slate-500 font-mono tabular-nums">{dayInfo.est}</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {dayLessons.map((lesson) => {
                  const prog = getLessonProgress(store, lesson.id);
                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => onOpenLesson(lesson.id)}
                      className="text-left bg-white border border-slate-200 rounded-xl p-5 hover:border-sky-400 transition-colors flex flex-col justify-between gap-4 cursor-pointer group"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                          <span className="font-mono tabular-nums">
                            {String(lesson.id).padStart(2, '0')} · {lesson.estimatedMinutes} min · {lesson.difficulty}
                          </span>
                          {prog.weakFlag ? (
                            <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
                              <AlertTriangle className="w-3.5 h-3.5" /> Review
                            </span>
                          ) : prog.completed ? (
                            <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                              <CheckCircle2 className="w-3.5 h-3.5" /> {prog.bestScore}%
                            </span>
                          ) : null}
                        </div>
                        <h3 className="text-base font-semibold text-slate-900 group-hover:text-sky-700 transition-colors leading-snug">
                          {lesson.title}
                        </h3>
                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                          {lesson.plainLanguage[0]}
                        </p>
                      </div>

                      <div className="flex items-center justify-between text-xs font-medium text-sky-700 pt-2 border-t border-slate-100">
                        <span>{prog.completed ? 'Revisit visual & quiz' : 'Open lesson'}</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>

      {/* Final Mixed Review Banner */}
      <section className="bg-slate-900 text-white rounded-xl p-6 sm:p-7 flex flex-wrap items-center justify-between gap-5">
        <div className="space-y-1.5 max-w-xl">
          <h2 className="text-xl font-semibold">Final Mixed Review Quiz (22 Questions)</h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Tests 2 randomized questions from every single lesson—mixing multiple choice and short answers—with a topic-by-topic accuracy report.
          </p>
          {lastFinal && (
            <p className="text-xs font-mono text-sky-300 tabular-nums pt-1">
              Last attempt: {lastFinal.correctCount}/{lastFinal.totalCount} ({lastFinal.score}%)
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => onNavigate('final')}
          className="px-5 py-2.5 text-sm font-medium bg-white text-slate-900 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap cursor-pointer"
        >
          Take Final Quiz
        </button>
      </section>
    </div>
  );
}
