
import React from 'react';
import { Classroom, TypingResult, User } from '../../types';
import { ClassList } from '../classroom/ClassList';

interface StudentViewProps {
    user: User;
    stats: TypingResult[];
    classes: Classroom[];
    onSelectClass: (c: Classroom) => void;
    onRefresh: () => void;
}

export const StudentView: React.FC<StudentViewProps> = ({ user, stats, classes, onSelectClass, onRefresh }) => {
    return (
        <div className="space-y-6">
            {/* Overview Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm p-6 rounded-xl shadow-sm border border-white/50 dark:border-slate-700/50 transition-colors">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>
                        </div>
                        <div>
                            <h3 className="text-slate-500 dark:text-slate-400 text-sm font-bold uppercase">Practices</h3>
                            <p className="text-2xl font-bold text-slate-800 dark:text-white">{stats.length}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm p-6 rounded-xl shadow-sm border border-white/50 dark:border-slate-700/50 transition-colors">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-lg">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                        </div>
                        <div>
                            <h3 className="text-slate-500 dark:text-slate-400 text-sm font-bold uppercase">Avg Speed</h3>
                            <p className="text-2xl font-bold text-slate-800 dark:text-white">{stats.length > 0 ? Math.round(stats.reduce((a, b) => a + b.wpm, 0) / stats.length) : 0} <span className="text-sm text-slate-400">WPM</span></p>
                        </div>
                    </div>
                </div>
                <div className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm p-6 rounded-xl shadow-sm border border-white/50 dark:border-slate-700/50 transition-colors">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-lg">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        </div>
                        <div>
                            <h3 className="text-slate-500 dark:text-slate-400 text-sm font-bold uppercase">Top Speed</h3>
                            <p className="text-2xl font-bold text-slate-800 dark:text-white">{stats.length > 0 ? Math.max(...stats.map(s => s.wpm)) : 0} <span className="text-sm text-slate-400">WPM</span></p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Class List */}
            <ClassList user={user} classes={classes} onSelectClass={onSelectClass} onRefresh={onRefresh} />
        </div>
    );
};
