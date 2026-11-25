import React from 'react';
import { Scissors, Sun, Moon, Monitor, Settings, ShieldCheck } from 'lucide-react';
import { ThemeMode } from '../types';

interface HeaderProps {
  theme: ThemeMode;
  onThemeChange: (theme: ThemeMode) => void;
  onOpenSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  theme,
  onThemeChange,
  onOpenSettings,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-neutral-200/80 dark:border-neutral-800/80 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-md px-4 sm:px-6 py-3 transition-colors">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Brand & Title */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 dark:bg-indigo-500 text-white flex items-center justify-center shadow-sm shadow-indigo-500/20">
            <Scissors className="w-5 h-5 -rotate-45" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-neutral-900 dark:text-white">
                Video Cutter
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium tracking-wide px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/60">
                <ShieldCheck className="w-3 h-3" />
                Local Processing
              </span>
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 hidden sm:block">
              Smart client-side social media clip generator
            </p>
          </div>
        </div>

        {/* Right actions: Theme selector & Settings */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Theme switcher segmented control */}
          <div className="flex items-center p-0.5 bg-neutral-100 dark:bg-neutral-800 rounded-lg border border-neutral-200 dark:border-neutral-700/60 text-neutral-600 dark:text-neutral-400">
            <button
              type="button"
              onClick={() => onThemeChange('light')}
              title="Light theme"
              className={`p-1.5 rounded-md text-xs font-medium transition-all ${
                theme === 'light'
                  ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-xs'
                  : 'hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              <Sun className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onThemeChange('dark')}
              title="Dark theme"
              className={`p-1.5 rounded-md text-xs font-medium transition-all ${
                theme === 'dark'
                  ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-xs'
                  : 'hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              <Moon className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onThemeChange('system')}
              title="Follow system theme"
              className={`p-1.5 rounded-md text-xs font-medium transition-all ${
                theme === 'system'
                  ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-xs'
                  : 'hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              <Monitor className="w-4 h-4" />
            </button>
          </div>

          {/* Settings button */}
          <button
            type="button"
            onClick={onOpenSettings}
            className="p-2 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg border border-neutral-200 dark:border-neutral-700/60 transition-colors"
            title="Application settings & info"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
