import type { AppView } from '../types/ml';

interface TopBarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onResumeLesson: () => void;
  hasStarted: boolean;
  weakCount: number;
}

export function TopBar({
  activeView,
  onNavigate,
  onResumeLesson,
  hasStarted,
  weakCount,
}: TopBarProps) {
  const navItems: { view: AppView; label: string }[] = [
    { view: 'hub', label: 'Lessons' },
    { view: 'weak', label: weakCount > 0 ? `Weak Topics (${weakCount})` : 'Weak Topics' },
    { view: 'roadmap', label: 'Roadmap' },
    { view: 'final', label: 'Final Quiz' },
  ];

  return (
    <header className="sticky top-0 z-30 bg-[#F8FAFC]/90 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('hub')}
          className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
        >
          ML Exam Lab
        </button>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          {navItems.map((item) => {
            const isActive =
              activeView === item.view || (item.view === 'hub' && activeView === 'lesson');
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => onNavigate(item.view)}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'border-sky-600 text-slate-900'
                    : 'border-transparent hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onResumeLesson}
            className="px-4 py-2 text-xs sm:text-sm font-medium bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {hasStarted ? 'Resume Lesson' : 'Start Learning'}
          </button>
        </div>
      </div>

      {/* Compact mobile nav row */}
      <nav className="flex md:hidden items-center justify-between px-4 pb-2.5 gap-2 overflow-x-auto text-xs font-medium text-slate-600">
        {navItems.map((item) => {
          const isActive =
            activeView === item.view || (item.view === 'hub' && activeView === 'lesson');
          return (
            <button
              key={item.view}
              type="button"
              onClick={() => onNavigate(item.view)}
              className={`px-2 py-1 rounded whitespace-nowrap shrink-0 cursor-pointer ${
                isActive ? 'text-sky-700 font-semibold bg-sky-50' : 'text-slate-600'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
