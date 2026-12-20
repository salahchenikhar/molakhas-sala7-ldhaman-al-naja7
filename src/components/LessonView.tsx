import { ArrowLeft, ArrowRight, CheckCircle2, AlertTriangle } from 'lucide-react';
import type { LessonData, LessonProgress } from '../types/ml';
import { LessonVisual } from './visuals/LessonVisual';
import { TermGlossaryStrip } from './TermText';
import { QuizEngine } from './QuizEngine';

interface LessonViewProps {
  lesson: LessonData;
  progress: LessonProgress;
  totalLessons: number;
  onBack: () => void;
  onSelectLesson: (id: number) => void;
  onQuizComplete: (result: {
    scorePct: number;
    correctCount: number;
    totalCount: number;
    missedQuestionIds: string[];
  }) => void;
}

export function LessonView({
  lesson,
  progress,
  totalLessons,
  onBack,
  onSelectLesson,
  onQuizComplete,
}: LessonViewProps) {
  const hasPrev = lesson.id > 1;
  const hasNext = lesson.id < totalLessons;

  return (
    <div className="space-y-10" data-explain-lesson={lesson.title} data-explain-lesson-id={lesson.id}>
      {/* Lesson Header */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> All Lessons
          </button>
          <div className="flex items-center gap-2 font-mono tabular-nums">
            <span>Lesson {lesson.id} of {totalLessons}</span>
            <span aria-hidden="true">·</span>
            <span>Day {lesson.day}</span>
            <span aria-hidden="true">·</span>
            <span>{lesson.estimatedMinutes} min</span>
            {progress.weakFlag ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-amber-700 font-sans font-medium">
                  <AlertTriangle className="w-3.5 h-3.5" /> Needs review
                </span>
              </>
            ) : progress.completed ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-emerald-700 font-sans font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Best {progress.bestScore}%
                </span>
              </>
            ) : null}
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
          {lesson.id}. {lesson.title}
        </h1>
        <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
          {lesson.visualPrompt}
        </p>
      </div>

      {/* HERO: Interactive Visual Stage FIRST */}
      <section aria-label="Interactive simulation">
        <LessonVisual visualId={lesson.visualId} />
      </section>

      {/* Highlight Tip */}
      <div className="text-xs text-slate-500 border-t border-b border-slate-200 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <span>Tip: Highlight any sentence below and click <strong>Explain more</strong> for a simpler English or Arabic explanation.</span>
        <span className="font-mono">{lesson.difficulty}</span>
      </div>

      {/* Concise Visual-First Notes (No walls of text) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start" data-explain-zone="true">
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-slate-900">In Plain English</h2>
            <ul className="space-y-2.5 text-sm sm:text-[15px] text-slate-700 leading-relaxed">
              {lesson.plainLanguage.map((line, i) => (
                <li key={i} className="flex gap-2.5">
                  <span className="font-mono text-xs text-sky-700 mt-1 shrink-0">0{i + 1}</span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1.5">
            <div className="text-xs font-medium text-slate-500">Concrete Example</div>
            <h3 className="text-base font-semibold text-slate-900">{lesson.concreteExample.title}</h3>
            <p className="text-sm text-slate-700 leading-relaxed">{lesson.concreteExample.body}</p>
          </div>

          <div className="bg-sky-50/70 border border-sky-200 rounded-xl p-5 space-y-1">
            <div className="text-xs font-semibold text-sky-900">Why It Matters</div>
            <p className="text-sm text-slate-800 leading-relaxed">{lesson.whyItMatters}</p>
          </div>

          <TermGlossaryStrip terms={lesson.firstTerms} />
        </div>

        <div className="lg:col-span-5 space-y-5">
          {lesson.formulas && lesson.formulas.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <h2 className="text-sm font-semibold text-slate-900">Formula Decoder</h2>
              {lesson.formulas.map((f, i) => (
                <div key={i} className={i > 0 ? 'pt-3 border-t border-slate-100 space-y-2' : 'space-y-2'}>
                  <div className="text-xs text-slate-500">{f.label}</div>
                  <div className="p-2.5 bg-slate-50 rounded-lg font-mono text-sm text-slate-900 overflow-x-auto">
                    {f.expression}
                  </div>
                  <dl className="space-y-1 text-xs">
                    {f.symbols.map((s) => (
                      <div key={s.symbol} className="flex gap-2">
                        <dt className="font-mono font-semibold text-sky-800 shrink-0">{s.symbol}:</dt>
                        <dd className="text-slate-600">{s.meaning}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
          )}

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1.5">
            <div className="text-xs font-semibold text-slate-900">CS / SQL Bridge</div>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-mono">{lesson.csBridge}</p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-2">
            <div className="text-xs font-semibold text-slate-900">Exam Tips</div>
            <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 list-disc list-inside leading-relaxed">
              {lesson.examTips.map((tip, i) => (
                <li key={i}>{tip}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Lesson Quiz */}
      <div className="pt-4" data-explain-zone="true">
        <QuizEngine
          key={lesson.id}
          questions={lesson.quiz}
          title={`Lesson ${lesson.id} Quiz`}
          onComplete={onQuizComplete}
          onNextLesson={hasNext ? () => onSelectLesson(lesson.id + 1) : undefined}
          nextLessonLabel={hasNext ? `Lesson ${lesson.id + 1}` : undefined}
        />
      </div>

      {/* Bottom Prev / Next */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-200 text-sm">
        {hasPrev ? (
          <button
            type="button"
            onClick={() => onSelectLesson(lesson.id - 1)}
            className="inline-flex items-center gap-1.5 text-slate-700 hover:text-sky-700 font-medium cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Previous Lesson
          </button>
        ) : (
          <span />
        )}
        {hasNext ? (
          <button
            type="button"
            onClick={() => onSelectLesson(lesson.id + 1)}
            className="inline-flex items-center gap-1.5 text-slate-700 hover:text-sky-700 font-medium cursor-pointer"
          >
            Next Lesson <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <span />
        )}
      </div>
    </div>
  );
}
