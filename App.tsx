import React, { useState, useEffect } from 'react';
import { StorageService } from './services/storage';
import { AuthService } from './services/auth';
import { User, PageView, Theme } from './types';
import { TypingArea } from './components/TypingArea';
import { Dashboard } from './components/Dashboard';
import { Layout } from './components/Layout';
import { Auth } from './components/Auth';
import { auth } from './services/firebase';

import { UserProfile } from './components/UserProfile';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<PageView>('home');
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState<Theme>('light');
  const [showProfile, setShowProfile] = useState(false);

  // Direct Link State
  const [targetAssignmentId, setTargetAssignmentId] = useState<string | undefined>(undefined);

  useEffect(() => {
    // 1. Setup Theme
    const storedTheme = localStorage.getItem('typing_app_theme') as Theme;
    if (storedTheme) setTheme(storedTheme);

    // 2. Setup Auth Listener
    const unsubscribe = auth.onAuthStateChanged(async (firebaseUser) => {
      setLoading(true);
      if (firebaseUser) {
        try {
          // FIX: Use syncUser to ensure the document exists in Firestore
          // This prevents the race condition where we try to read the doc before it's created
          const user = await AuthService.syncUser(firebaseUser);

          setCurrentUser(user);

          // Apply user theme preference if available
          if (user.preferences?.theme) {
            setTheme(user.preferences.theme);
          }

          // Only redirect to dashboard if we are currently on home/login page
          if (currentView === 'home' || currentView === 'login') {
            setCurrentView('dashboard');
          }
        } catch (err) {
          console.error("Error syncing user profile:", err);
          // Optional: Force logout if sync fails drastically
          // await AuthService.logout();
        }
      } else {
        // Logged out
        setCurrentUser(null);
        setCurrentView('home');
      }

      // Seed initial assignments/data if needed (non-blocking)
      StorageService.seedData().catch(console.error);

      setLoading(false);
    });

    return () => unsubscribe();
  }, []); // Remove currentView dependency

  // Theme Logic
  useEffect(() => {
    const root = window.document.documentElement;
    const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);

    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    localStorage.setItem('typing_app_theme', theme);
  }, [theme]);

  const handleThemeChange = (newTheme: Theme) => {
    setTheme(newTheme);
  };

  const handleLogin = (user: User) => {
    // Handled by onAuthStateChanged mostly, but kept for Guest flow
    setCurrentUser(user);
    if (user.preferences?.theme) {
      setTheme(user.preferences.theme);
    }
    setCurrentView('dashboard');
  };

  const handleLogout = async () => {
    if (currentUser?.role !== 'guest') {
      await AuthService.logout();
    }
    setCurrentUser(null);
    setCurrentView('home');
    setShowProfile(false);
  };

  const navigate = (view: PageView) => {
    setTargetAssignmentId(undefined); // Reset target on generic nav
    setCurrentView(view);
    setShowProfile(false);
  };

  const handleLaunchAssignment = (assignmentId: string) => {
    setTargetAssignmentId(assignmentId);
    setCurrentView('practice');
    setShowProfile(false);
  };

  if (loading) return <div className="h-screen flex items-center justify-center dark:bg-slate-900 dark:text-white"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;

  // Render Profile Overlay
  if (showProfile && currentUser) {
    return (
      <div className="h-full flex flex-col font-sans bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
        <Layout
          user={currentUser}
          onLogout={handleLogout}
          onNavigate={navigate}
          currentView={currentView}
          currentTheme={theme}
          onThemeChange={handleThemeChange}
          onOpenProfile={() => setShowProfile(true)}
        >
          <div className="p-4 md:p-8 max-w-6xl mx-auto">
            <div className="mb-8">
              <button
                onClick={() => setShowProfile(false)}
                className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white font-medium transition flex items-center gap-2"
              >
                &larr; Back
              </button>
            </div>
            <UserProfile
              user={currentUser}
              onUpdateUser={(updatedUser) => {
                setCurrentUser(updatedUser);
                if (updatedUser.preferences?.theme) {
                  setTheme(updatedUser.preferences.theme);
                }
              }}
              onClose={() => setShowProfile(false)}
            />
          </div>
        </Layout>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col font-sans bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
      <Layout
        user={currentUser}
        onLogout={handleLogout}
        onNavigate={navigate}
        currentView={currentView}
        currentTheme={theme}
        onThemeChange={handleThemeChange}
        onOpenProfile={() => setShowProfile(true)}
      >
        {currentView === 'home' && !currentUser && (
          <Auth
            onLogin={handleLogin}
            onGuest={() => {
              const guest: User = {
                id: `guest_${Date.now()}`,
                username: 'guest',
                name: 'Guest User',
                role: 'guest'
              };
              handleLogin(guest);
            }}
          />
        )}

        {currentView === 'home' && currentUser && (
          <div className="flex flex-col items-center justify-center h-full space-y-4">
            <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100">Welcome back, {currentUser.name}</h1>
            <button
              onClick={() => navigate('dashboard')}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-lg"
            >
              Go to Dashboard
            </button>
          </div>
        )}

        {currentView === 'dashboard' && currentUser && (
          <Dashboard
            user={currentUser}
            onNavigate={navigate}
            onLaunchAssignment={handleLaunchAssignment}
            onUpdateUser={(updatedUser) => {
              setCurrentUser(updatedUser);
              if (updatedUser.preferences?.theme) {
                setTheme(updatedUser.preferences.theme);
              }
            }}
            onOpenProfile={() => setShowProfile(true)}
          />
        )}

        {currentView === 'practice' && (
          <TypingArea
            user={currentUser}
            onFinish={() => navigate('dashboard')}
            initialAssignmentId={targetAssignmentId}
          />
        )}
      </Layout>
    </div>
  );
};

export default App;