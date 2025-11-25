import React, { useState } from 'react';
import { AuthService } from '../services/auth';
import { User, UserRole } from '../types';

interface AuthProps {
    onLogin: (user: User) => void;
    onGuest: () => void;
}

export const Auth: React.FC<AuthProps> = ({ onLogin, onGuest }) => {
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleGoogleLogin = async () => {
        setIsLoading(true);
        setError('');
        try {
            await AuthService.signInWithGoogle();
            // onLogin is handled by onAuthStateChanged in App.tsx
        } catch (err: any) {
            console.error(err);
            setIsLoading(false);

            // Check both code and message string for unauthorized domain error
            const isUnauthorizedDomain =
                err.code === 'auth/unauthorized-domain' ||
                err.message?.includes('auth/unauthorized-domain') ||
                err.message?.includes('unauthorized domain');

            if (isUnauthorizedDomain || err.code === 'auth/operation-not-allowed') {
                setError(`Preview/Dev Environment Detected: Google Sign-In is restricted. Please use the "Developer Access" buttons below to test.`);
            } else if (err.code === 'auth/popup-closed-by-user') {
                setError('Sign in cancelled.');
            } else {
                setError('Failed to sign in with Google. ' + (err.message || ''));
            }
        }
    };

    const handleMockLogin = (role: UserRole) => {
        const mockUser: User = {
            id: `mock_${role}_${Date.now()}`,
            username: `demo_${role}`,
            name: `Demo ${role.charAt(0).toUpperCase() + role.slice(1)}`,
            role: role,
            email: `demo_${role}@example.com`,
            photoURL: '' // Empty to test fallback
        };
        onLogin(mockUser);
    };

    return (
        <div className="flex flex-col items-center justify-center h-full p-4 overflow-y-auto">
            <div className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl p-8 rounded-3xl shadow-2xl w-full max-w-md border border-white/50 dark:border-slate-700/50 transition-colors my-8 relative overflow-hidden">
                {/* Decorative glow */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-50" />

                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-2 tracking-tight">Typing<span className="text-blue-600 dark:text-blue-400">-Class</span></h1>
                    <p className="text-slate-500 dark:text-slate-400">Sign in to sync your progress across devices.</p>
                </div>

                {/* Google Login */}
                <button
                    onClick={handleGoogleLogin}
                    disabled={isLoading}
                    className={`w-full py-3 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl font-bold hover:bg-slate-50 dark:hover:bg-slate-600 transition shadow-sm flex items-center justify-center gap-3 text-slate-700 dark:text-white ${isLoading ? 'opacity-70 cursor-wait' : ''}`}
                >
                    {isLoading ? (
                        <span>Connecting...</span>
                    ) : (
                        <>
                            <svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 0 24 24" width="24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" /><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" /><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" /><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" /><path d="M1 1h22v22H1z" fill="none" /></svg>
                            Sign in with Google
                        </>
                    )}
                </button>

                {error && <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3 mt-4"><p className="text-red-600 dark:text-red-400 text-sm text-center break-words">{error}</p></div>}

                <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-700">
                    <button
                        onClick={onGuest}
                        className="w-full py-2 text-slate-500 dark:text-slate-400 text-sm font-medium hover:text-slate-700 dark:hover:text-slate-200 transition"
                        disabled={isLoading}
                    >
                        Continue as Guest (Limited)
                    </button>
                </div>
            </div>
        </div>
    );
};