import { Trash2, ArrowRight } from 'lucide-react';
import type { SavedExplanation } from '../types/ml';

interface SavedNotesViewProps {
  notes: SavedExplanation[];
  onDelete: (id: string) => void;
  onOpenLesson: (lessonId: number) => void;
}

export function SavedNotesView({ notes, onDelete, onOpenLesson }: SavedNotesViewProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Saved AI Explanations
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl">
          Bookmark helpful English or Arabic explanations whenever you highlight text in a lesson.
        </p>
      </div>

      {notes.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-600">
          No saved notes yet. Highlight any sentence inside a lesson, click <strong>Explain more</strong>, and hit <strong>Save</strong>.
        </div>
      ) : (
        <div className="space-y-4">
          {notes.map((n) => {
            const isAr = n.language === 'ar';
            return (
              <article
                key={n.id}
                className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenLesson(n.lessonId)}
                      className="inline-flex items-center gap-1 font-medium text-sky-700 hover:underline cursor-pointer"
                    >
                      Lesson {n.lessonId}: {n.lessonTitle} <ArrowRight className="w-3 h-3" />
                    </button>
                    <span aria-hidden="true">·</span>
                    <span>{isAr ? 'العربية (AR)' : 'English (EN)'}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDelete(n.id)}
                    className="inline-flex items-center gap-1 text-slate-400 hover:text-red-600 cursor-pointer"
                    aria-label="Delete note"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <blockquote className="text-xs italic text-slate-600 bg-slate-50 px-3 py-2 rounded-lg">
                  "{n.selectedText}"
                </blockquote>

                <div
                  dir={isAr ? 'rtl' : 'ltr'}
                  className={`space-y-2 text-sm text-slate-800 leading-relaxed ${isAr ? 'font-arabic text-right' : ''}`}
                >
                  <p>{n.simpleExplanation}</p>
                  {n.deeperBreakdown && <p className="text-slate-600">{n.deeperBreakdown}</p>}
                  {n.concreteExample && (
                    <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-lg">
                      <strong>{isAr ? 'مثال: ' : 'Example: '}</strong>
                      {n.concreteExample}
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
