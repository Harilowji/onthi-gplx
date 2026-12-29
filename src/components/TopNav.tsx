import React from 'react';
import { ArrowLeft, BarChart3, Settings } from 'lucide-react';
import type { AppView } from '../types';
import { useActiveBank } from '../store/useAppStore';
import { ThemeToggleButton } from './ThemeToggleButton';

interface TopNavProps {
  currentView: AppView;
  title: string;
  subtitle?: string;
  onNavigate: (view: AppView) => void;
  onOpenSettings: () => void;
}

const QUICK_TABS: { view: AppView; label: string }[] = [
  { view: 'study', label: 'Học tập' },
  { view: 'exam', label: 'Thi thử' },
  { view: 'signs', label: 'Biển báo' },
  { view: 'cheatsheet', label: 'Kiến thức' },
  { view: 'practical', label: 'Sa hình' },
  { view: 'analytics', label: 'Thống kê' },
];

export const TopNav: React.FC<TopNavProps> = ({
  currentView,
  title,
  subtitle,
  onNavigate,
  onOpenSettings,
}) => {
  const { config } = useActiveBank();
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-white/10 bg-white/90 dark:bg-[#0B1120]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/90 dark:hover:bg-slate-700 border border-slate-300 dark:border-white/10 text-slate-800 dark:text-slate-200 text-xs sm:text-sm font-semibold shrink-0 whitespace-nowrap"
            title="Về Trang chủ"
            aria-label="Về Trang chủ"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Trang chủ</span>
          </button>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 min-w-0">
              <h1 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                {title}
              </h1>
              <span className="hidden sm:inline-flex px-2 py-0.5 rounded bg-[#F5C451] text-slate-950 font-extrabold text-[10px] tracking-wide shrink-0 whitespace-nowrap">
                {config.label.toUpperCase()}
              </span>
            </div>
            {subtitle && (
              <p
                className="text-xs text-slate-500 dark:text-slate-400 truncate"
                title={subtitle}
              >
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <nav className="hidden xl:flex items-center gap-1 shrink-0 whitespace-nowrap">
          {QUICK_TABS.map((t) => (
            <button
              key={t.view}
              type="button"
              onClick={() => onNavigate(t.view)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 whitespace-nowrap ${
                currentView === t.view
                  ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/40 dark:border-sky-400/40'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 border border-transparent'
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 whitespace-nowrap">
          <ThemeToggleButton compact />
          {currentView !== 'analytics' && (
            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              className="xl:hidden p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/90 dark:hover:bg-slate-700 border border-slate-300 dark:border-white/10 text-sky-600 dark:text-sky-400 shrink-0"
              title="Kết quả & Thống kê"
              aria-label="Kết quả và Thống kê"
            >
              <BarChart3 className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onOpenSettings}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/90 dark:hover:bg-slate-700 border border-slate-300 dark:border-white/10 text-slate-700 dark:text-slate-200 shrink-0"
            title="Cài đặt"
            aria-label="Cài đặt và Sao lưu"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
