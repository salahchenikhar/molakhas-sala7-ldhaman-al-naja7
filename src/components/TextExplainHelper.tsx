import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Sparkles, X, Bookmark, Check, RotateCcw, Languages } from 'lucide-react';
import type { SavedExplanation } from '../types/ml';

interface ExplainResult {
  language: 'en' | 'ar';
  selectedText: string;
  lessonTitle: string;
  simpleExplanation: string;
  deeperBreakdown: string;
  concreteExample: string;
  keyTermNote: string;
}

interface TextExplainHelperProps {
  onSaveExplanation: (item: SavedExplanation) => void;
  savedList: SavedExplanation[];
}

/**
 * Isolates English technical terms inside Arabic RTL paragraphs so punctuation
 * and multi-word terms like "gradient descent" stay in natural LTR order.
 */
function renderBidiText(text: string, isAr: boolean): ReactNode {
  if (!isAr) return text;
  const parts = text.split(/([A-Za-z][A-Za-z0-9\s'’_+\-*/=^().%]+?[A-Za-z0-9)%]|[A-Za-z])/g);
  return parts.map((part, idx) => {
    if (/^[A-Za-z]/.test(part)) {
      return (
        <bdi key={idx} dir="ltr" className="font-sans font-medium text-sky-900">
          {part}
        </bdi>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function TextExplainHelper({ onSaveExplanation, savedList }: TextExplainHelperProps) {
  const [popover, setPopover] = useState<{
    text: string;
    context: string;
    lessonTitle: string;
    lessonId: number;
    x: number;
    y: number;
    showLangs: boolean;
  } | null>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeQuery, setActiveQuery] = useState<{
    text: string;
    context: string;
    lessonTitle: string;
    lessonId: number;
    language: 'en' | 'ar';
  } | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ExplainResult | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleSelection = (ev: MouseEvent | KeyboardEvent) => {
      const target = ev.target as HTMLElement | null;
      if (target?.closest('[data-explain-ui="true"]')) return;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      window.setTimeout(() => {
        const sel = window.getSelection();
        const raw = sel?.toString().trim() ?? '';
        if (raw.length < 2 || raw.length > 800 || !sel || sel.rangeCount === 0) {
          setPopover(null);
          return;
        }

        const range = sel.getRangeAt(0);
        const anchorEl =
          range.commonAncestorContainer.nodeType === 1
            ? (range.commonAncestorContainer as HTMLElement)
            : range.commonAncestorContainer.parentElement;

        const lessonEl = anchorEl?.closest('[data-explain-lesson]') as HTMLElement | null;
        const zoneEl = anchorEl?.closest('[data-explain-zone]') as HTMLElement | null;
        if (!zoneEl && !lessonEl) {
          setPopover(null);
          return;
        }

        const rect = range.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) return;

        const clampedX = Math.max(90, Math.min(window.innerWidth - 90, rect.left + rect.width / 2));
        const aboveY = rect.top > 72 ? rect.top - 10 : rect.bottom + 46;

        const contextText = (anchorEl?.closest('p, li, article, div')?.textContent ?? '')
          .trim()
          .slice(0, 900);

        setPopover({
          text: raw,
          context: contextText,
          lessonTitle: lessonEl?.dataset.explainLesson ?? 'Machine Learning',
          lessonId: Number(lessonEl?.dataset.explainLessonId ?? 1),
          x: clampedX,
          y: aboveY,
          showLangs: false,
        });
      }, 20);
    };

    const handleScroll = () => {
      setPopover((prev) => (prev?.showLangs ? prev : null));
    };

    document.addEventListener('mouseup', handleSelection);
    document.addEventListener('keyup', handleSelection);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      document.removeEventListener('mouseup', handleSelection);
      document.removeEventListener('keyup', handleSelection);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const fetchExplanation = async (
    text: string,
    context: string,
    lessonTitle: string,
    lessonId: number,
    language: 'en' | 'ar'
  ) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setPopover(null);
    setDrawerOpen(true);
    setActiveQuery({ text, context, lessonTitle, lessonId, language });
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch('/api/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          selectedText: text,
          lessonTitle,
          contextSnippet: context,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Could not generate an explanation right now.');
        setLoading(false);
        return;
      }
      setResult(data as ExplainResult);
    } catch (err: unknown) {
      if ((err as { name?: string })?.name === 'AbortError') return;
      setError('Network error reaching the AI tutor. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const isSaved =
    result &&
    activeQuery &&
    savedList.some(
      (s) =>
        s.lessonId === activeQuery.lessonId &&
        s.selectedText === result.selectedText &&
        s.language === result.language
    );

  const handleSave = () => {
    if (!result || !activeQuery) return;
    onSaveExplanation({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      lessonId: activeQuery.lessonId,
      lessonTitle: activeQuery.lessonTitle,
      selectedText: result.selectedText,
      language: result.language,
      simpleExplanation: result.simpleExplanation,
      deeperBreakdown: result.deeperBreakdown,
      concreteExample: result.concreteExample,
      keyTermNote: result.keyTermNote,
      timestamp: Date.now(),
    });
  };

  const isAr = (result?.language ?? activeQuery?.language) === 'ar';

  return (
    <>
      {/* Floating selection popover */}
      {popover && (
        <div
          ref={popoverRef}
          data-explain-ui="true"
          style={{
            position: 'fixed',
            left: `${popover.x}px`,
            top: `${popover.y}px`,
            transform: 'translate(-50%, -100%)',
          }}
          className="z-50 bg-slate-900 text-white rounded-lg shadow-lg border border-slate-700 overflow-hidden flex items-center"
        >
          {!popover.showLangs ? (
            <button
              type="button"
              onClick={() => setPopover({ ...popover, showLangs: true })}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium hover:bg-slate-800 whitespace-nowrap cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-sky-300" />
              Explain more
            </button>
          ) : (
            <div className="flex items-center divide-x divide-slate-700">
              <button
                type="button"
                onClick={() =>
                  fetchExplanation(
                    popover.text,
                    popover.context,
                    popover.lessonTitle,
                    popover.lessonId,
                    'en'
                  )
                }
                className="px-3.5 py-2 text-xs font-medium hover:bg-sky-600 transition-colors whitespace-nowrap cursor-pointer"
              >
                English
              </button>
              <button
                type="button"
                onClick={() =>
                  fetchExplanation(
                    popover.text,
                    popover.context,
                    popover.lessonTitle,
                    popover.lessonId,
                    'ar'
                  )
                }
                className="px-3.5 py-2 text-xs font-arabic font-medium hover:bg-sky-600 transition-colors whitespace-nowrap cursor-pointer"
              >
                العربية
              </button>
            </div>
          )}
        </div>
      )}

      {/* Slide-over Explanation Drawer */}
      {drawerOpen && activeQuery && (
        <div
          data-explain-ui="true"
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/25 backdrop-blur-[1px]"
          onClick={() => setDrawerOpen(false)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white h-full border-l border-slate-200 shadow-xl flex flex-col"
          >
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Languages className="w-4 h-4 text-sky-600" />
                <span>AI Tutor Explanation</span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md cursor-pointer"
                aria-label="Close explanation drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 flex-1 overflow-y-auto space-y-5">
              {/* Language Switcher */}
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit text-xs">
                <button
                  type="button"
                  onClick={() =>
                    fetchExplanation(
                      activeQuery.text,
                      activeQuery.context,
                      activeQuery.lessonTitle,
                      activeQuery.lessonId,
                      'en'
                    )
                  }
                  className={`px-3 py-1.5 rounded-md font-medium cursor-pointer ${
                    !isAr ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() =>
                    fetchExplanation(
                      activeQuery.text,
                      activeQuery.context,
                      activeQuery.lessonTitle,
                      activeQuery.lessonId,
                      'ar'
                    )
                  }
                  className={`px-3 py-1.5 rounded-md font-arabic font-medium cursor-pointer ${
                    isAr ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  العربية (RTL)
                </button>
              </div>

              {/* Selected snippet */}
              <div className="space-y-1">
                <div className="text-[11px] font-medium text-slate-500">Selected snippet</div>
                <blockquote className="text-xs italic text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-3 leading-relaxed">
                  "{activeQuery.text}"
                </blockquote>
              </div>

              {loading && (
                <div className="space-y-3 pt-2 animate-pulse">
                  <div className="h-4 bg-slate-200 rounded w-1/3" />
                  <div className="h-14 bg-slate-100 rounded" />
                  <div className="h-4 bg-slate-200 rounded w-2/5" />
                  <div className="h-16 bg-slate-100 rounded" />
                  <p className="text-xs text-slate-500 pt-1">
                    {isAr ? 'جاري تبسيط المفهوم…' : 'Generating a simpler, deeper explanation…'}
                  </p>
                </div>
              )}

              {error && !loading && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl space-y-3 text-sm text-red-900">
                  <p>{error}</p>
                  <button
                    type="button"
                    onClick={() =>
                      fetchExplanation(
                        activeQuery.text,
                        activeQuery.context,
                        activeQuery.lessonTitle,
                        activeQuery.lessonId,
                        activeQuery.language
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-red-700 text-white rounded-md hover:bg-red-800 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Retry
                  </button>
                </div>
              )}

              {result && !loading && (
                <div
                  dir={isAr ? 'rtl' : 'ltr'}
                  className={`space-y-5 text-sm leading-relaxed ${
                    isAr ? 'font-arabic text-right' : 'text-left'
                  }`}
                >
                  <div className="space-y-1.5">
                    <h3 className="text-xs font-semibold text-sky-700">
                      {isAr ? 'الفكرة ببساطة' : 'Simple Intuition'}
                    </h3>
                    <p className="text-slate-900">
                      {renderBidiText(result.simpleExplanation, isAr)}
                    </p>
                  </div>

                  {result.deeperBreakdown && (
                    <div className="space-y-1.5">
                      <h3 className="text-xs font-semibold text-slate-600">
                        {isAr ? 'فهم أعمق' : 'Deeper Breakdown'}
                      </h3>
                      <p className="text-slate-700">
                        {renderBidiText(result.deeperBreakdown, isAr)}
                      </p>
                    </div>
                  )}

                  {result.concreteExample && (
                    <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                      <h3 className="text-xs font-semibold text-slate-900">
                        {isAr ? 'مثال عملي' : 'Concrete Example'}
                      </h3>
                      <p className="text-slate-700 text-[13.5px]">
                        {renderBidiText(result.concreteExample, isAr)}
                      </p>
                    </div>
                  )}

                  {result.keyTermNote && (
                    <div className="p-3.5 bg-sky-50/70 border border-sky-200 rounded-xl space-y-1">
                      <h3 className="text-xs font-semibold text-sky-900">
                        {isAr ? 'نقطة مهمة للامتحان' : 'Exam Takeaway'}
                      </h3>
                      <p className="text-slate-800 text-[13.5px]">
                        {renderBidiText(result.keyTermNote, isAr)}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {result && !loading && (
              <div className="p-4 border-t border-slate-200 flex items-center justify-between gap-3">
                <span className="text-[11px] text-slate-500">
                  {isAr ? 'المصطلحات التقنية محفوظة بالإنجليزية' : 'Saved locally in your browser'}
                </span>
                <button
                  type="button"
                  disabled={Boolean(isSaved)}
                  onClick={handleSave}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg cursor-pointer ${
                    isSaved
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-sky-600 text-white hover:bg-sky-700'
                  }`}
                >
                  {isSaved ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> Saved
                    </>
                  ) : (
                    <>
                      <Bookmark className="w-3.5 h-3.5" /> Save to notes
                    </>
                  )}
                </button>
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  );
}
