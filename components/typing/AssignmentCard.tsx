import React from 'react';
import { Assignment, User } from '../../types';
import { formatDateShort } from '../../utils/dateUtils';

interface AssignmentCardProps {
    assignment: Assignment;
    user: User | null;
    onStart: (assignment: Assignment) => void;
}

export const AssignmentCard: React.FC<AssignmentCardProps> = ({ assignment: a, user, onStart }) => {
    const getTaskStatus = (a: Assignment) => {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        if (a.startDate) {
            const start = new Date(a.startDate);
            if (today < start) return { state: 'locked', label: 'Not Started' };
        }

        if (a.dueDate) {
            const due = new Date(a.dueDate);
            due.setHours(23, 59, 59, 999);
            if (now > due) return { state: 'overdue', label: 'Overdue' };
        }

        return { state: 'active', label: 'Active' };
    };

    const { state } = getTaskStatus(a);
    const isLocked = state === 'locked';
    const isOverdue = state === 'overdue';
    const isDisabled = isLocked || isOverdue;

    return (
        <button
            onClick={() => !isDisabled && onStart(a)}
            disabled={isDisabled}
            className={`group text-left p-4 rounded-xl border hover:shadow-md transition duration-200 relative overflow-hidden w-full
        ${isDisabled ? 'opacity-50 cursor-not-allowed bg-slate-100 dark:bg-slate-700/30' :
                    a.type === 'exam' ? 'border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-900/10 hover:border-red-400' : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-700/50 hover:border-blue-400 hover:bg-white dark:hover:bg-slate-700'}
        `}
        >
            <div className="flex justify-between items-start mb-2 pr-6">
                <div className="flex gap-1">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded uppercase ${a.difficulty === 'easy' ? 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300' : a.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/50 dark:text-yellow-300' : 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300'}`}>
                        {a.difficulty}
                    </span>
                    {a.type === 'exam' && <span className="text-[10px] bg-red-600 text-white px-1.5 py-0.5 rounded font-bold uppercase animate-pulse">Exam</span>}
                </div>
            </div>

            <h4 className="font-semibold text-slate-800 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition mb-1 pr-4">{a.title}</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono truncate opacity-70 mb-3">{a.content}</p>

            {/* Meta Data */}
            <div className="flex items-center gap-3 text-[10px] text-slate-400 dark:text-slate-500 font-medium border-t border-slate-100 dark:border-slate-700 pt-2">
                {a.type === 'exam' && (
                    <span className="flex items-center gap-1 text-red-500">
                        ⏱ {a.timeLimit}m
                    </span>
                )}
                {a.dueDate && (
                    <span className={`flex items-center gap-1 ${isOverdue ? 'text-red-500 font-bold' : ''}`}>
                        📅 Due: {formatDateShort(a.dueDate)}
                    </span>
                )}
                {isLocked && a.startDate && (
                    <span className="flex items-center gap-1 text-orange-500">
                        🔓 Starts: {formatDateShort(a.startDate)}
                    </span>
                )}
            </div>
        </button>
    );
};
