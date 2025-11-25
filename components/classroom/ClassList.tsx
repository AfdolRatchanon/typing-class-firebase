import React, { useState } from 'react';
import { Classroom, User } from '../../types';
import { StorageService } from '../../services/storage';

interface ClassListProps {
    user: User;
    classes: Classroom[];
    onSelectClass: (c: Classroom) => void;
    onRefresh: () => void;
}

export const ClassList: React.FC<ClassListProps> = ({ user, classes, onSelectClass, onRefresh }) => {
    const [editingClass, setEditingClass] = useState<Classroom | null>(null);
    const [classNameInput, setClassNameInput] = useState('');
    const [joinCode, setJoinCode] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSaveClass = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!classNameInput) return;
        setIsLoading(true);

        const newClass: Classroom = editingClass ? {
            ...editingClass,
            name: classNameInput
        } : {
            id: `class_${Date.now()}`,
            name: classNameInput,
            teacherId: user.id,
            inviteCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
            studentIds: []
        };

        try {
            await StorageService.saveClass(newClass);
            setClassNameInput('');
            setEditingClass(null);
            onRefresh();
        } catch (e) {
            alert("Failed to save class");
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeleteClass = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (window.confirm('Are you sure you want to delete this class?')) {
            setIsLoading(true);
            try {
                await StorageService.deleteClass(id);
                onRefresh();
            } catch (e) {
                alert("Failed to delete class");
            } finally {
                setIsLoading(false);
            }
        }
    };

    const handleJoinClass = async () => {
        setIsLoading(true);
        try {
            if (await StorageService.joinClass(user.id, joinCode)) {
                alert("Joined class successfully!");
                setJoinCode('');
                onRefresh();
            } else {
                alert("Invalid code or already joined.");
            }
        } catch (e) {
            alert("Error joining class");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 relative">
            {isLoading && <div className="absolute inset-0 bg-white/50 dark:bg-slate-900/50 z-10 flex justify-center items-center rounded-xl"><div className="animate-spin h-8 w-8 border-2 border-blue-600 rounded-full border-b-transparent"></div></div>}

            {/* Left: Form (Teacher) or Join (Student) */}
            {(user.role === 'admin' || user.role === 'teacher') && (
                <div className="lg:col-span-1">
                    <div className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm rounded-xl shadow-sm border border-white/50 dark:border-slate-700/50 p-6 sticky top-6 transition-colors">
                        <h3 className="font-bold text-slate-800 dark:text-white mb-4">{editingClass ? 'Edit Class' : 'Create New Class'}</h3>
                        <form onSubmit={handleSaveClass} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">Class Name</label>
                                <input
                                    type="text"
                                    className="w-full px-4 py-2 border border-slate-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white dark:bg-slate-700 text-slate-900 dark:text-white transition-colors"
                                    placeholder="e.g., Grade 4/1"
                                    value={classNameInput}
                                    onChange={e => setClassNameInput(e.target.value)}
                                />
                            </div>
                            <div className="flex gap-2">
                                <button disabled={isLoading} className="flex-1 bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 font-medium transition shadow-sm">
                                    {editingClass ? 'Update Class' : 'Create Class'}
                                </button>
                                {editingClass && (
                                    <button
                                        type="button"
                                        onClick={() => { setEditingClass(null); setClassNameInput(''); }}
                                        className="px-4 py-2 border border-slate-200 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
                                    >
                                        Cancel
                                    </button>
                                )}
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Student Join Section */}
            {user.role === 'student' && (
                <div className="lg:col-span-3 mb-4">
                    <div className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm rounded-xl shadow-sm border border-white/50 dark:border-slate-700/50 p-6 flex flex-col sm:flex-row gap-4 items-center">
                        <div className="flex-1">
                            <h3 className="font-bold text-slate-800 dark:text-white">Join a Class</h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400">Enter the 6-digit code provided by your teacher.</p>
                        </div>
                        <div className="flex gap-2 w-full sm:w-auto">
                            <input
                                type="text"
                                placeholder="Enter Invite Code"
                                className="flex-1 sm:w-40 px-4 py-2 border rounded-lg text-sm bg-white dark:bg-slate-700 text-slate-900 dark:text-white border-slate-200 dark:border-slate-600 focus:ring-2 focus:ring-blue-500 outline-none transition-colors"
                                value={joinCode}
                                onChange={e => setJoinCode(e.target.value)}
                            />
                            <button disabled={isLoading} onClick={handleJoinClass} className="bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 shadow-sm">Join</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Right: List */}
            <div className={(user.role === 'admin' || user.role === 'teacher') ? "lg:col-span-2 space-y-4" : "lg:col-span-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"}>
                {classes.map(c => (
                    <div
                        key={c.id}
                        onClick={() => onSelectClass(c)}
                        className={`bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm p-4 rounded-xl shadow-sm border border-white/50 dark:border-slate-700/50 flex flex-col justify-between gap-4 transition-colors cursor-pointer hover:border-blue-400 dark:hover:border-blue-500 hover:shadow-md ${(user.role === 'admin' || user.role === 'teacher') ? 'sm:flex-row items-center' : ''}`}
                    >
                        <div className="flex-1">
                            <h4 className="font-bold text-slate-800 dark:text-white text-lg">{c.name}</h4>
                            <div className="flex items-center gap-4 text-sm text-slate-500 dark:text-slate-400 mt-1">
                                {(user.role === 'admin' || user.role === 'teacher') && (
                                    <span className="flex items-center gap-1 bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded">
                                        Code: <span className="font-mono font-bold text-slate-700 dark:text-slate-300">{c.inviteCode}</span>
                                    </span>
                                )}
                                <span>{c.studentIds.length} Students</span>
                            </div>
                            {user.role === 'student' && <div className="mt-3 text-sm text-blue-600 dark:text-blue-400 font-medium">View Assignments &rarr;</div>}
                        </div>

                        {(user.role === 'admin' || user.role === 'teacher') && (
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={(e) => { e.stopPropagation(); onSelectClass(c); }}
                                    className="bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 px-4 py-2 rounded-lg text-sm font-bold hover:bg-blue-100 dark:hover:bg-blue-900/50 transition"
                                >
                                    Manage
                                </button>
                                <button
                                    onClick={(e) => { e.stopPropagation(); setEditingClass(c); setClassNameInput(c.name); }}
                                    className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                </button>
                                <button
                                    onClick={(e) => handleDeleteClass(c.id, e)}
                                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                </button>
                            </div>
                        )}
                    </div>
                ))}
                {classes.length === 0 && <div className="text-center p-8 text-slate-400 bg-white dark:bg-slate-800 rounded-xl border border-dashed border-slate-200 dark:border-slate-700 col-span-full">No classes found.</div>}
            </div>
        </div>
    );
};