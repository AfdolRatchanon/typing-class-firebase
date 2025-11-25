
import React, { useState, useEffect } from 'react';
import { User, Assignment } from '../types';
import { StorageService } from '../services/storage';
import { VirtualKeyboard } from './VirtualKeyboard';
import { useAssignments } from '../hooks/useAssignments';
import { useTypingGame } from '../hooks/useTypingGame';
import { TypingStats } from './typing/TypingStats';
import { TypingInput } from './typing/TypingInput';
import { ResultModal } from './typing/ResultModal';
import { AssignmentList } from './typing/AssignmentList';
import { Breadcrumb, BreadcrumbItem } from './common/Breadcrumb';

interface TypingAreaProps {
    user: User | null;
    onFinish: () => void;
    initialAssignmentId?: string;
}

export const TypingArea: React.FC<TypingAreaProps> = ({ user, onFinish, initialAssignmentId }) => {
    // Assignment Logic
    const {
        assignments,
        loading,
        selectedLang,
        setSelectedLang,
        activeTab,
        setActiveTab,
        filteredAssignments
    } = useAssignments(user);

    const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);

    // Game Logic
    const {
        input,
        currentIndex,
        wpm,
        accuracy,
        mistakeIndices,
        isFinished,
        isPass,
        isSaving,
        timeLeft,
        inputRef,
        handleInputChange,
        handleStart: restartGame
    } = useTypingGame(user, selectedAssignment, onFinish);

    const [consumedId, setConsumedId] = useState<string | null>(null);

    // Handle direct link (Auto-start)
    useEffect(() => {
        const loadTargetAssignment = async () => {
            if (initialAssignmentId && initialAssignmentId !== consumedId && !selectedAssignment) {
                // 1. Try finding in loaded assignments
                let target = assignments.find(a => a.id === initialAssignmentId);

                // 2. If not found, fetch from server (e.g. Class Assignment)
                if (!target) {
                    try {
                        const fetched = await StorageService.getAssignment(initialAssignmentId);
                        if (fetched) {
                            // If it's a reference, fetch master content
                            if (fetched.originalAssignmentId) {
                                const master = await StorageService.getAssignment(fetched.originalAssignmentId);
                                if (master) {
                                    target = {
                                        ...master,
                                        ...fetched,
                                        content: master.content
                                    };
                                } else {
                                    target = fetched;
                                }
                            } else {
                                target = fetched;
                            }
                        }
                    } catch (e) {
                        console.error("Failed to load target assignment", e);
                    }
                }

                if (target) {
                    // ... existing validation logic ...
                    const now = new Date();
                    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                    let isLocked = false;
                    let isOverdue = false;

                    if (target.startDate) {
                        const start = new Date(target.startDate);
                        if (today < start) isLocked = true;
                    }
                    if (target.dueDate) {
                        const due = new Date(target.dueDate);
                        due.setHours(23, 59, 59, 999);
                        if (now > due) isOverdue = true;
                    }

                    if (!isLocked && !isOverdue) {
                        setSelectedAssignment(target);
                        setConsumedId(initialAssignmentId);
                    }
                }
            }
        };
        loadTargetAssignment();
    }, [initialAssignmentId, assignments, selectedAssignment, consumedId]);

    const categories = Array.from(new Set(filteredAssignments.map(a => a.category)));

    // Breadcrumb Items
    const breadcrumbItems: BreadcrumbItem[] = [
        { label: 'Dashboard', onClick: onFinish },
        {
            label: 'Practice Arena',
            onClick: selectedAssignment ? () => setSelectedAssignment(null) : undefined,
            active: !selectedAssignment
        }
    ];

    if (selectedAssignment) {
        breadcrumbItems.push({
            label: selectedAssignment.title,
            active: true
        });
    }

    // ... existing useEffects

    // --- Rendering ---
    if (loading) return <div className="flex justify-center items-center h-full text-slate-500">Loading assignments...</div>;

    if (!selectedAssignment) {
        return (
            <div className="p-4 md:p-8 max-w-5xl mx-auto">
                <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                    <div className="flex items-center gap-4">
                        <Breadcrumb items={breadcrumbItems} />
                    </div>

                    {/* Language Toggle */}
                    <div className="flex bg-white dark:bg-slate-800 rounded-lg p-1 shadow-sm border border-slate-200 dark:border-slate-700">
                        {/* ... buttons */}
                        <button
                            onClick={() => setSelectedLang('th')}
                            className={`px - 6 py - 2 rounded - md font - medium transition ${selectedLang === 'th' ? 'bg-blue-600 text-white shadow' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'} `}
                        >
                            ภาษาไทย
                        </button>
                        <button
                            onClick={() => setSelectedLang('en')}
                            className={`px - 6 py - 2 rounded - md font - medium transition ${selectedLang === 'en' ? 'bg-blue-600 text-white shadow' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'} `}
                        >
                            English
                        </button>
                    </div>
                </div>

                {/* Student View Tabs */}
                {user?.role === 'student' && (
                    <div className="flex border-b border-slate-200 dark:border-slate-700 mb-8 space-x-6">
                        <button
                            onClick={() => setActiveTab('assigned')}
                            className={`pb - 3 font - bold text - sm transition relative ${activeTab === 'assigned' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'} `}
                        >
                            📋 My Assignments
                            {activeTab === 'assigned' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 dark:bg-blue-400 rounded-t-full"></span>}
                        </button>
                        <button
                            onClick={() => setActiveTab('library')}
                            className={`pb - 3 font - bold text - sm transition relative ${activeTab === 'library' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'} `}
                        >
                            📚 Practice Library
                            {activeTab === 'library' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 dark:bg-blue-400 rounded-t-full"></span>}
                        </button>
                    </div>
                )}

                {categories.length === 0 ? (
                    <div className="text-center py-16 bg-white dark:bg-slate-800 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
                        <div className="text-4xl mb-4">📭</div>
                        <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300">No lessons found</h3>
                        <p className="text-slate-500 dark:text-slate-400 mt-2">
                            {activeTab === 'assigned'
                                ? "You don't have any pending assignments for this language."
                                : "No public lessons available."}
                        </p>
                        {activeTab === 'assigned' && (
                            <button onClick={() => setActiveTab('library')} className="mt-4 text-blue-600 dark:text-blue-400 font-bold hover:underline">
                                Go to Practice Library &rarr;
                            </button>
                        )}
                    </div>
                ) : (
                    <AssignmentList
                        categories={categories}
                        filteredAssignments={filteredAssignments}
                        activeTab={activeTab}
                        user={user}
                        onStart={setSelectedAssignment}
                    />
                )}

                <button onClick={onFinish} className="mt-12 block mx-auto text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white font-medium transition">
                    &larr; Back to Dashboard
                </button>
            </div>
        );
    }

    // Handle Next Lesson
    const handleNextLesson = () => {
        if (!selectedAssignment) return;
        const currentIdx = filteredAssignments.findIndex(a => a.id === selectedAssignment.id);
        if (currentIdx !== -1 && currentIdx < filteredAssignments.length - 1) {
            setSelectedAssignment(filteredAssignments[currentIdx + 1]);
        } else {
            setSelectedAssignment(null);
        }
    };

    // Current Character to type logic
    const targetChar = selectedAssignment.content[currentIndex] || '';

    return (
        <div className="flex flex-col h-full max-w-6xl mx-auto p-2 md:p-4 relative z-10">
            {/* Header / Breadcrumb */}
            <div className="mb-4 backdrop-blur-md bg-white/60 dark:bg-slate-900/60 p-3 rounded-2xl border border-white/50 dark:border-slate-700/50 shadow-sm flex justify-between items-center">
                <Breadcrumb items={breadcrumbItems} />
                <button onClick={() => setSelectedAssignment(null)} className="text-slate-400 hover:text-red-500 dark:hover:text-red-400 text-sm font-medium transition flex items-center gap-2 px-3 py-1 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20">
                    <span>Exit Lesson</span>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
                </button>
            </div>

            {/* Stats Bar */}
            <div className="transform hover:scale-[1.01] transition-transform duration-300 mb-4">
                <TypingStats
                    wpm={wpm}
                    accuracy={accuracy}
                    mistakes={mistakeIndices.size}
                    timeLeft={timeLeft}
                    isExam={selectedAssignment.type === 'exam'}
                />
            </div>

            {/* Game Area */}
            <div className="flex-1 flex flex-col justify-center mb-4 min-h-[200px] bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 dark:border-slate-700/50 p-6 md:p-8 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-50" />
                <TypingInput
                    inputRef={inputRef}
                    input={input}
                    content={selectedAssignment.content}
                    currentIndex={currentIndex}
                    mistakeIndices={mistakeIndices}
                    isFinished={isFinished}
                    onInputChange={handleInputChange}
                />
            </div>

            {/* Result Modal */}
            {isFinished && (
                <ResultModal
                    wpm={wpm}
                    accuracy={accuracy}
                    mistakes={mistakeIndices.size}
                    timeTaken={selectedAssignment.timeLimit ? selectedAssignment.timeLimit * 60 - timeLeft : 0} // Approximate
                    isPass={isPass}
                    isSaving={isSaving}
                    selectedAssignment={selectedAssignment}
                    onRetry={restartGame}
                    onNext={handleNextLesson} // Go to next lesson or back to list
                />
            )}

            {/* Virtual Keyboard - Hidden on mobile, visible on medium screens and up */}
            <div className="mt-auto hidden md:block">
                <VirtualKeyboard activeChar={targetChar} language={selectedAssignment.language} />
            </div>

            {/* Mobile Keyboard Message */}
            <div className="mt-auto md:hidden text-center text-slate-400 text-sm p-4">
                <p>Please use a physical keyboard for the best experience.</p>
            </div>
        </div>
    );
};

