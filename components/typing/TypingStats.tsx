import React from 'react';
import { formatTime } from '../../utils/dateUtils';

interface TypingStatsProps {
    wpm: number;
    accuracy: number;
    mistakes: number;
    timeLeft: number;
    isExam: boolean;
}

export const TypingStats: React.FC<TypingStatsProps> = ({ wpm, accuracy, mistakes, timeLeft, isExam }) => {
    return (
        <div className="flex justify-center gap-8 md:gap-12 text-slate-600 dark:text-slate-300 mb-8 font-mono text-lg md:text-xl bg-white dark:bg-slate-800 px-6 py-3 rounded-full shadow-sm border border-slate-100 dark:border-slate-700 relative">

            {/* Exam Timer Display */}
            {isExam && (
                <div className={`absolute -top-12 left-1/2 transform -translate-x-1/2 px-4 py-1 rounded-lg font-bold text-white shadow-lg ${timeLeft < 30 ? 'bg-red-500 animate-pulse' : 'bg-blue-600'}`}>
                    {formatTime(timeLeft)}
                </div>
            )}

            <div className="flex flex-col items-center">
                <span className="text-xs uppercase text-slate-400 dark:text-slate-500 font-bold">WPM</span>
                <span className="font-bold text-slate-900 dark:text-white">{wpm}</span>
            </div>
            <div className="w-px bg-slate-200 dark:bg-slate-700 h-8 my-auto"></div>
            <div className="flex flex-col items-center">
                <span className="text-xs uppercase text-slate-400 dark:text-slate-500 font-bold">ACC</span>
                <span className="font-bold text-slate-900 dark:text-white">{accuracy}%</span>
            </div>
            <div className="w-px bg-slate-200 dark:bg-slate-700 h-8 my-auto"></div>
            <div className="flex flex-col items-center">
                <span className="text-xs uppercase text-slate-400 dark:text-slate-500 font-bold">ERR</span>
                <span className="font-bold text-red-500 dark:text-red-400">{mistakes}</span>
            </div>
        </div>
    );
};
