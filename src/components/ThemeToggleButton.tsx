import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

interface ThemeToggleButtonProps {
  compact?: boolean;
}

export const ThemeToggleButton: React.FC<ThemeToggleButtonProps> = ({ compact = false }) => {
  const { settings, updateSettings } = useAppStore();
  const isDark = (settings.theme ?? 'dark') !== 'light';

  const handleToggle = () => {
    updateSettings({ theme: isDark ? 'light' : 'dark' });
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      data-testid="theme-toggle"
      className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-200/80 hover:bg-slate-300/90 dark:bg-slate-800/90 dark:hover:bg-slate-700 border border-slate-300 dark:border-white/10 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-semibold shrink-0 whitespace-nowrap"
      title={isDark ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối'}
      aria-label="Chuyển đổi giao diện Sáng / Tối"
    >
      {isDark ? (
        <>
          <Sun className="w-4 h-4 text-amber-400" />
          {!compact && <span className="hidden sm:inline">Sáng</span>}
        </>
      ) : (
        <>
          <Moon className="w-4 h-4 text-sky-600" />
          {!compact && <span className="hidden sm:inline">Tối</span>}
        </>
      )}
    </button>
  );
};
