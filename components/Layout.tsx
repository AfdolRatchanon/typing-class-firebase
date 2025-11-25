import React, { useState, useEffect } from 'react';
import { User, PageView, Theme } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  user: User | null;
  onLogout: () => void;
  onNavigate: (view: PageView) => void;
  currentView: PageView;
  currentTheme: Theme;
  onThemeChange: (theme: Theme) => void;
  onOpenProfile?: () => void;
}

export const Layout: React.FC<LayoutProps> = ({
  children, user, onLogout, onNavigate, currentView, currentTheme, onThemeChange, onOpenProfile
}) => {
  const [imgError, setImgError] = useState(false);

  // Reset img error if user changes
  useEffect(() => {
    setImgError(false);
  }, [user?.photoURL, user?.id]);

  return (
    <div className="flex flex-col h-full relative z-0">
      {/* Global Background */}
      <div className="fixed inset-0 bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-950 dark:to-slate-900 -z-20" />
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-400/10 rounded-full blur-3xl" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-400/10 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <header className="sticky top-0 backdrop-blur-md bg-white/70 dark:bg-slate-900/70 border-b border-white/20 dark:border-slate-700/50 px-6 py-4 flex justify-between items-center shadow-sm z-50 transition-colors">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => onNavigate('home')}>
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold shadow-lg shadow-blue-500/30">T</div>
          <span className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">Typing<span className="text-blue-600 dark:text-blue-400">-Class</span></span>
        </div>

        <div className="flex items-center gap-4">
          {/* Theme Toggle */}
          <div className="flex bg-slate-100/50 dark:bg-slate-800/50 rounded-lg p-1 border border-slate-200/50 dark:border-slate-700/50 backdrop-blur-sm">
            <button
              onClick={() => onThemeChange('light')}
              className={`p-1.5 rounded-md transition ${currentTheme === 'light' ? 'bg-white dark:bg-slate-600 shadow text-amber-500' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`}
              title="Light Mode"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5" /><line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" /><line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" /><line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" /><line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" /></svg>
            </button>
            <button
              onClick={() => onThemeChange('system')}
              className={`p-1.5 rounded-md transition ${currentTheme === 'system' ? 'bg-white dark:bg-slate-600 shadow text-blue-500' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`}
              title="System Default"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" ry="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" /></svg>
            </button>
            <button
              onClick={() => onThemeChange('dark')}
              className={`p-1.5 rounded-md transition ${currentTheme === 'dark' ? 'bg-white dark:bg-slate-600 shadow text-purple-500' : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'}`}
              title="Dark Mode"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></svg>
            </button>
          </div>

          {user ? (
            <>
              {currentView !== 'practice' && (
                <button
                  onClick={() => onNavigate('practice')}
                  className="hidden sm:block bg-green-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-green-700 transition shadow-sm"
                >
                  Quick Practice
                </button>
              )}
              <div
                className="flex items-center gap-3 border-l border-slate-200 dark:border-slate-700 pl-4 cursor-pointer hover:opacity-80 transition-opacity"
                onClick={onOpenProfile}
              >
                {user.photoURL && !imgError ? (
                  <img
                    src={user.photoURL}
                    alt="Profile"
                    className="w-9 h-9 rounded-full border border-slate-200 dark:border-slate-600 object-cover"
                    onError={() => setImgError(true)}
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-300 flex items-center justify-center font-bold text-sm border border-slate-200 dark:border-slate-600 uppercase">
                    {user.name ? user.name.charAt(0) : 'U'}
                  </div>
                )}
                <div className="text-right hidden sm:block">
                  <div className="text-sm font-semibold text-slate-800 dark:text-slate-200 max-w-[120px] truncate">{user.name}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider">{user.role}</div>
                </div>
              </div>
              <button
                onClick={onLogout}
                className="text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 transition p-2"
                title="Logout"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" x2="9" y1="12" y2="12" /></svg>
              </button>
            </>
          ) : (
            <div className="text-sm text-slate-500 dark:text-slate-400">Offline Mode</div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-auto relative z-10">
        {children}
      </main>
    </div>
  );
};