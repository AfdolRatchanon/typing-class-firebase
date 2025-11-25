
import React, { useState } from 'react';
import { Assignment, Classroom, TypingResult, User } from '../../types';
import { ClassList } from '../classroom/ClassList';
import { LessonManager } from '../lessons/LessonManager';

interface TeacherViewProps {
    user: User;
    stats: TypingResult[];
    classes: Classroom[];
    assignments: Assignment[];
    onSelectClass: (c: Classroom) => void;
    onRefresh: () => void;
}

export const TeacherView: React.FC<TeacherViewProps> = ({ user, stats, classes, assignments, onSelectClass, onRefresh }) => {
    const [activeTab, setActiveTab] = useState<'overview' | 'classes' | 'lessons'>('overview');

    return (
        <div className="space-y-6">
            {/* Navigation Tabs */}
            <div className="flex border-b border-slate-200 dark:border-slate-700 space-x-6 overflow-x-auto">
                <button
                    onClick={() => setActiveTab('overview')}
                    className={`pb-3 font-medium text-sm transition relative whitespace-nowrap ${activeTab === 'overview' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'}`}
                >
                    Overview
                    {activeTab === 'overview' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 dark:bg-blue-400 rounded-t-full"></span>}
                </button>
                <button
                    onClick={() => setActiveTab('classes')}
                    className={`pb-3 font-medium text-sm transition relative whitespace-nowrap ${activeTab === 'classes' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'}`}
                >
                    Classroom Management
                    {activeTab === 'classes' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 dark:bg-blue-400 rounded-t-full"></span>}
                </button>
                <button
                    onClick={() => setActiveTab('lessons')}
                    className={`pb-3 font-medium text-sm transition relative whitespace-nowrap ${activeTab === 'lessons' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'}`}
                >
                    Master Lesson Library
                    {activeTab === 'lessons' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 dark:bg-blue-400 rounded-t-full"></span>}
                </button>
            </div>

            {/* Content */}
            {activeTab === 'overview' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm p-6 rounded-xl shadow-sm border border-white/50 dark:border-slate-700/50 transition-colors">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                            </div>
                            <div>
                                <h3 className="text-slate-500 dark:text-slate-400 text-sm font-bold uppercase">Total Classes</h3>
                                <p className="text-2xl font-bold text-slate-800 dark:text-white">{classes.length}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm p-6 rounded-xl shadow-sm border border-white/50 dark:border-slate-700/50 transition-colors">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-lg">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
                            </div>
                            <div>
                                <h3 className="text-slate-500 dark:text-slate-400 text-sm font-bold uppercase">Total Lessons</h3>
                                <p className="text-2xl font-bold text-slate-800 dark:text-white">{assignments.length}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm p-6 rounded-xl shadow-sm border border-white/50 dark:border-slate-700/50 transition-colors">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-lg">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>
                            </div>
                            <div>
                                <h3 className="text-slate-500 dark:text-slate-400 text-sm font-bold uppercase">Total Practices</h3>
                                <p className="text-2xl font-bold text-slate-800 dark:text-white">{stats.length}</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'classes' && <ClassList user={user} classes={classes} onSelectClass={onSelectClass} onRefresh={onRefresh} />}

            {activeTab === 'lessons' && <LessonManager assignments={assignments} onRefresh={onRefresh} />}

        </div>
    );
};
