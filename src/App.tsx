import { useEffect, useState } from 'react';
import { LESSONS, LESSON_BY_ID } from './data/lessons';
import type { AppView, StudyStore } from './types/ml';
import {
  addSavedExplanation,
  getLessonProgress,
  loadStore,
  markLessonVisited,
  recordFinalReview,
  recordQuizResult,
  removeSavedExplanation,
  saveStore,
} from './utils/storage';
import { TopBar } from './components/TopBar';
import { StudyHub } from './components/StudyHub';
import { LessonView } from './components/LessonView';
import { WeakTopicsView } from './components/WeakTopicsView';
import { RoadmapView } from './components/RoadmapView';
import { FinalQuizView } from './components/FinalQuizView';
import { SavedNotesView } from './components/SavedNotesView';
import { TextExplainHelper } from './components/TextExplainHelper';

export default function App() {
  const [store, setStore] = useState<StudyStore>(() => loadStore());
  const [view, setView] = useState<AppView>('hub');
  const [activeLessonId, setActiveLessonId] = useState<number>(() => store.lastActiveLessonId || 1);

  useEffect(() => {
    saveStore(store);
  }, [store]);

  const openLesson = (lessonId: number) => {
    setActiveLessonId(lessonId);
    setView('lesson');
    setStore((prev) => markLessonVisited(prev, lessonId));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigate = (nextView: AppView) => {
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const hasStarted = LESSONS.some((l) => getLessonProgress(store, l.id).visited);
  const weakCount = LESSONS.filter((l) => getLessonProgress(store, l.id).weakFlag).length;
  const activeLesson = LESSON_BY_ID[activeLessonId] ?? LESSONS[0];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <TopBar
        activeView={view}
        onNavigate={navigate}
        onResumeLesson={() => openLesson(activeLesson.id)}
        hasStarted={hasStarted}
        weakCount={weakCount}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-6 py-8 sm:py-10">
        {view === 'hub' && (
          <StudyHub store={store} onOpenLesson={openLesson} onNavigate={navigate} />
        )}

        {view === 'lesson' && (
          <LessonView
            lesson={activeLesson}
            progress={getLessonProgress(store, activeLesson.id)}
            totalLessons={LESSONS.length}
            onBack={() => navigate('hub')}
            onSelectLesson={openLesson}
            onQuizComplete={(res) =>
              setStore((prev) =>
                recordQuizResult(prev, activeLesson.id, res.scorePct, res.missedQuestionIds)
              )
            }
          />
        )}

        {view === 'weak' && <WeakTopicsView store={store} onOpenLesson={openLesson} />}

        {view === 'roadmap' && (
          <RoadmapView
            store={store}
            onOpenLesson={openLesson}
            onOpenFinal={() => navigate('final')}
          />
        )}

        {view === 'final' && (
          <FinalQuizView
            history={store.finalReviewHistory}
            onRecordFinal={(rec) => setStore((prev) => recordFinalReview(prev, rec))}
            onOpenLesson={openLesson}
          />
        )}

        {view === 'notes' && (
          <SavedNotesView
            notes={store.savedExplanations}
            onDelete={(id) => setStore((prev) => removeSavedExplanation(prev, id))}
            onOpenLesson={openLesson}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 py-6 mt-12">
        <div className="max-w-6xl mx-auto px-5 sm:px-6 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>ML Exam Lab · Visual study guide for all 11 course topics</span>
          <button
            type="button"
            onClick={() => navigate('notes')}
            className="hover:text-slate-800 cursor-pointer"
          >
            Saved Notes ({store.savedExplanations.length})
          </button>
        </div>
      </footer>

      <TextExplainHelper
        savedList={store.savedExplanations}
        onSaveExplanation={(item) => setStore((prev) => addSavedExplanation(prev, item))}
      />
    </div>
  );
}
