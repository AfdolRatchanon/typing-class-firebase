import React from 'react';
import { Assignment } from '../../types';

interface ResultModalProps {
    selectedAssignment: Assignment;
    wpm: number;
    accuracy: number;
    mistakes: number;
    isPass: boolean;
    isSaving: boolean;
    onRetry: () => void;
    onNewLesson: () => void;
}

export const ResultModal: React.FC<ResultModalProps> = ({
    selectedAssignment, wpm, accuracy, mistakes, isPass, isSaving, onRetry, onNewLesson
}) => {
    if (!selectedAssignment) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Overlay */}
            <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity" />

            {/* Modal Content */}
            <div className="relative bg-white/90 dark:bg-slate-800/90 backdrop-blur-xl p-8 rounded-3xl shadow-2xl max-w-md w-full text-center border border-white/50 dark:border-slate-700/50 transform transition-all scale-100">
                {selectedAssignment.type === 'exam' && (
                    <div className={`mb-6 p-4 rounded-xl border-2 ${isPass ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-red-500 bg-red-50 dark:bg-red-900/20'}`}>
                        <h2 className={`text-3xl font-black uppercase ${isPass ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                            {isPass ? 'PASSED' : 'FAILED'}
                        </h2>
                        <p className="text-sm mt-1 text-slate-600 dark:text-slate-300">{selectedAssignment.gradingCriteria}</p>
                    </div>
                )}
                {!selectedAssignment.type || selectedAssignment.type === 'lesson' ? (
                    <h2 className="text-3xl font-bold text-slate-800 dark:text-white mb-4">Lesson Complete!</h2>
                ) : null}

                <div className="grid grid-cols-3 gap-4 mb-8">
                    <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-2xl">
                        <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">{wpm}</div>
                        <div className="text-xs text-blue-400 dark:text-blue-300 uppercase font-bold">WPM</div>
                    </div>
                    <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-2xl">
                        <div className="text-3xl font-bold text-green-600 dark:text-green-400">{accuracy}%</div>
                        <div className="text-xs text-green-400 dark:text-green-300 uppercase font-bold">Accuracy</div>
                    </div>
                    <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-2xl">
                        <div className="text-3xl font-bold text-red-500 dark:text-red-400">{mistakes}</div>
                        <div className="text-xs text-red-400 dark:text-red-300 uppercase font-bold">Errors</div>
                    </div>
                </div>

                {isSaving ? (
                    <div className="text-blue-600 mb-4 animate-pulse font-medium">Saving result...</div>
                ) : (
                    <div className="flex gap-4 justify-center">
                        <button
                            onClick={onRetry}
                            className="px-6 py-3 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-white rounded-xl hover:bg-slate-200 dark:hover:bg-slate-600 font-bold transition"
                        >
                            Retry
                        </button>
                        <button
                            onClick={onNewLesson}
                            className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-bold transition shadow-lg shadow-blue-500/30"
                        >
                            New Lesson
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};
