import React, { useState } from 'react';
import { Assignment } from '../../types';
import { StorageService } from '../../services/storage';

interface LessonManagerProps {
    assignments: Assignment[];
    onRefresh: () => void;
}

interface GroupedSession {
    name: string;
    assignments: Assignment[];
}

interface GroupedUnit {
    name: string;
    sessions: Record<string, GroupedSession>;
}

export const LessonManager: React.FC<LessonManagerProps> = ({ assignments, onRefresh }) => {
    // View State
    const [selectedLang, setSelectedLang] = useState<'th' | 'en'>('th');

    // Form State
    const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);
    const [assignTitle, setAssignTitle] = useState('');
    const [assignContent, setAssignContent] = useState('');
    const [assignCategory, setAssignCategory] = useState('');
    const [assignSubCategory, setAssignSubCategory] = useState('');
    const [assignLang, setAssignLang] = useState<'th' | 'en'>('th');
    const [assignDifficulty, setAssignDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
    const [assignType, setAssignType] = useState<'lesson' | 'exam'>('lesson');

    // Exam specific
    const [examTimeLimit, setExamTimeLimit] = useState<number>(5);
    const [examPassingScore, setExamPassingScore] = useState<number>(80);
    const [examCriteria, setExamCriteria] = useState('');

    // UI State
    const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});
    const [isLoading, setIsLoading] = useState(false);

    const toggleCategory = (key: string) => {
        setExpandedCategories(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const resetForm = () => {
        setEditingAssignment(null);
        setAssignTitle('');
        setAssignContent('');
        setAssignCategory('');
        setAssignSubCategory('');
        setAssignLang(selectedLang); // Default to current view lang
        setAssignType('lesson');
        setExamTimeLimit(5);
        setExamPassingScore(80);
        setExamCriteria('');
    };

    const handleEdit = (asg: Assignment) => {
        setEditingAssignment(asg);
        setAssignTitle(asg.title);
        setAssignContent(asg.content);
        setAssignCategory(asg.category);
        setAssignSubCategory(asg.subCategory || '');
        setAssignLang(asg.language);
        setAssignDifficulty(asg.difficulty);
        setAssignType(asg.type);

        if (asg.type === 'exam') {
            setExamTimeLimit(asg.timeLimit || 5);
            setExamPassingScore(asg.passingScore || 80);
            setExamCriteria(asg.gradingCriteria || '');
        } else {
            setExamTimeLimit(5);
            setExamPassingScore(80);
            setExamCriteria('');
        }
    };

    const handleDelete = async (id: string) => {
        if (window.confirm('Delete this lesson?')) {
            setIsLoading(true);
            try {
                await StorageService.deleteAssignment(id);
                onRefresh();
            } catch (e) {
                alert("Failed to delete lesson");
            } finally {
                setIsLoading(false);
            }
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!assignTitle || !assignContent) return;
        setIsLoading(true);

        const newAssign: Assignment = editingAssignment ? {
            ...editingAssignment,
            title: assignTitle,
            category: assignCategory || 'General',
            subCategory: assignSubCategory,
            content: assignContent,
            language: assignLang,
            difficulty: assignDifficulty,
            type: assignType,
            timeLimit: assignType === 'exam' ? examTimeLimit : undefined,
            passingScore: assignType === 'exam' ? examPassingScore : undefined,
            gradingCriteria: assignType === 'exam' ? examCriteria : undefined,
        } : {
            id: `asg_${Date.now()}`,
            title: assignTitle,
            category: assignCategory || 'General',
            subCategory: assignSubCategory,
            content: assignContent,
            classId: 'public',
            language: assignLang,
            difficulty: assignDifficulty,
            type: assignType,
            timeLimit: assignType === 'exam' ? examTimeLimit : undefined,
            passingScore: assignType === 'exam' ? examPassingScore : undefined,
            gradingCriteria: assignType === 'exam' ? examCriteria : undefined,
        };

        try {
            await StorageService.saveAssignment(newAssign);
            resetForm();
            onRefresh();
        } catch (e) {
            alert("Failed to save lesson");
        } finally {
            setIsLoading(false);
        }
    };

    // Grouping Logic - Filter by selectedLang first
    const filteredAssignments = assignments.filter(a => a.classId === 'public' && a.language === selectedLang);

    // Helper to sort by ID (e.g., thai-unit-1 vs thai-unit-2)
    const sortById = (aId: string, bId: string) => {
        const getNums = (str: string) => str.match(/\d+/g)?.map(Number) || [];
        const aNums = getNums(aId);
        const bNums = getNums(bId);

        for (let i = 0; i < Math.max(aNums.length, bNums.length); i++) {
            const aVal = aNums[i] || 0;
            const bVal = bNums[i] || 0;
            if (aVal !== bVal) return aVal - bVal;
        }
        return aId.localeCompare(bId);
    };

    const groupedUnits = React.useMemo(() => {
        const units: Record<string, GroupedUnit> = {};

        filteredAssignments.forEach(asg => {
            // Fallback for legacy data or manual entries without hierarchy
            // If unitId is missing, use category as the grouping key (Unit ID)
            const category = asg.category || 'Uncategorized';
            const uId = asg.unitId || category;
            const uName = asg.unitName || category;

            // Use subCategory as session if available, otherwise fallback
            const sId = asg.sessionId || asg.subCategory || 'default_session';
            const sName = asg.sessionName || asg.subCategory || 'Lessons';

            if (!units[uId]) {
                units[uId] = { name: uName, sessions: {} };
            }
            if (!units[uId].sessions[sId]) {
                units[uId].sessions[sId] = { name: sName, assignments: [] };
            }
            units[uId].sessions[sId].assignments.push(asg);
        });

        // Sort assignments within sessions
        Object.values(units).forEach(unit => {
            Object.values(unit.sessions).forEach(session => {
                session.assignments.sort((a, b) => (a.order || 0) - (b.order || 0));
            });
        });

        // Return sorted entries
        const sortedUnits = Object.entries(units).sort(([aId], [bId]) => sortById(aId, bId));

        return sortedUnits.map(([uId, unit]) => {
            const sortedSessions = Object.entries(unit.sessions)
                .sort(([aId], [bId]) => sortById(aId, bId))
                .map(([sId, session]) => ({ id: sId, ...session }));

            return {
                id: uId,
                name: unit.name,
                sessions: sortedSessions
            };
        });
    }, [filteredAssignments]);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 relative">
            {isLoading && <div className="absolute inset-0 bg-white/50 dark:bg-slate-900/50 z-20 flex justify-center items-center rounded-xl"><div className="animate-spin h-8 w-8 border-2 border-blue-600 rounded-full border-b-transparent"></div></div>}

            {/* Form Section */}
            <div className="lg:col-span-4">
                <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 p-6 sticky top-6 transition-colors">
                    <h3 className="font-bold text-slate-800 dark:text-white mb-4 pb-2 border-b border-slate-100 dark:border-slate-700">
                        {editingAssignment ? 'Edit Lesson' : 'Create New Lesson'}
                    </h3>
                    <form onSubmit={handleSave} className="space-y-4">
                        <div className="flex bg-slate-100 dark:bg-slate-700 p-1 rounded-lg">
                            <button type="button" onClick={() => setAssignType('lesson')} className={`flex-1 py-1.5 text-sm font-bold rounded-md transition ${assignType === 'lesson' ? 'bg-white dark:bg-slate-600 shadow text-slate-800 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`}>Practice Lesson</button>
                            <button type="button" onClick={() => setAssignType('exam')} className={`flex-1 py-1.5 text-sm font-bold rounded-md transition ${assignType === 'exam' ? 'bg-red-500 shadow text-white' : 'text-slate-500 dark:text-slate-400'}`}>Exam Mode</button>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Language</label>
                                <select
                                    value={assignLang}
                                    onChange={(e) => setAssignLang(e.target.value as 'th' | 'en')}
                                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg text-sm bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 transition-colors"
                                >
                                    <option value="th">Thai</option>
                                    <option value="en">English</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Difficulty</label>
                                <select
                                    value={assignDifficulty}
                                    onChange={(e) => setAssignDifficulty(e.target.value as any)}
                                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg text-sm bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 transition-colors"
                                >
                                    <option value="easy">Easy</option>
                                    <option value="medium">Medium</option>
                                    <option value="hard">Hard</option>
                                </select>
                            </div>
                        </div>

                        {assignType === 'exam' && (
                            <div className="bg-red-50 dark:bg-red-900/10 p-4 rounded-lg border border-red-100 dark:border-red-900/30 space-y-3">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold text-red-600 dark:text-red-400 uppercase mb-1">Time Limit (Min)</label>
                                        <input type="number" min="1" max="60" value={examTimeLimit} onChange={e => setExamTimeLimit(parseInt(e.target.value))} className="w-full px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg text-sm bg-white dark:bg-slate-700 dark:text-white" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-red-600 dark:text-red-400 uppercase mb-1">Pass Score (%)</label>
                                        <input type="number" min="0" max="100" value={examPassingScore} onChange={e => setExamPassingScore(parseInt(e.target.value))} className="w-full px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg text-sm bg-white dark:bg-slate-700 dark:text-white" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-red-600 dark:text-red-400 uppercase mb-1">Grading Criteria</label>
                                    <input type="text" value={examCriteria} onChange={e => setExamCriteria(e.target.value)} placeholder="e.g. Must achieve 80% accuracy" className="w-full px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg text-sm bg-white dark:bg-slate-700 dark:text-white" />
                                </div>
                            </div>
                        )}

                        <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Category</label>
                            <input
                                type="text"
                                list="categories_list"
                                className="w-full px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg text-sm bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 transition-colors"
                                placeholder="e.g. Basics, Shift Keys, Exams"
                                value={assignCategory}
                                onChange={e => setAssignCategory(e.target.value)}
                            />
                            <datalist id="categories_list">
                                <option value="พื้นฐาน (Basics)" />
                                <option value="อักษรบน (Shift Keys)" />
                                <option value="ประโยค (Sentences)" />
                                <option value="การสอบ (Examinations)" />
                            </datalist>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Sub-Category</label>
                            <input
                                type="text"
                                className="w-full px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg text-sm bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 transition-colors"
                                placeholder="e.g. Unit 1, Level 2 (Optional)"
                                value={assignSubCategory}
                                onChange={e => setAssignSubCategory(e.target.value)}
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Title</label>
                            <input
                                type="text"
                                className="w-full px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg text-sm bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 transition-colors"
                                placeholder="Lesson Title"
                                value={assignTitle}
                                onChange={e => setAssignTitle(e.target.value)}
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Content</label>
                            <textarea
                                className="w-full px-3 py-2 border border-slate-200 dark:border-slate-600 rounded-lg text-sm h-32 font-thai leading-relaxed bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 transition-colors"
                                placeholder="Type the text for students to practice..."
                                value={assignContent}
                                onChange={e => setAssignContent(e.target.value)}
                            />
                        </div>

                        <div className="flex gap-2 pt-2">
                            <button disabled={isLoading} className="flex-1 bg-blue-600 text-white py-2.5 rounded-lg hover:bg-blue-700 font-bold text-sm transition shadow-sm disabled:opacity-70">
                                {editingAssignment ? 'Update Lesson' : 'Save Lesson'}
                            </button>
                            {editingAssignment && (
                                <button
                                    type="button"
                                    onClick={resetForm}
                                    className="px-4 py-2.5 border border-slate-200 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-sm font-medium"
                                >
                                    Cancel
                                </button>
                            )}
                        </div>
                    </form>
                </div>
            </div>

            {/* List Section */}
            <div className="lg:col-span-8 space-y-6">
                {/* Language Toggle */}
                <div className="flex justify-between items-center">
                    <h2 className="text-xl font-bold text-slate-800 dark:text-white">Master Lesson Library</h2>
                    <div className="flex bg-white dark:bg-slate-800 rounded-lg p-1 shadow-sm border border-slate-200 dark:border-slate-700">
                        <button
                            onClick={() => setSelectedLang('th')}
                            className={`px-4 py-1.5 rounded-md text-sm font-bold transition ${selectedLang === 'th' ? 'bg-blue-600 text-white shadow' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'}`}
                        >
                            🇹🇭 Thai
                        </button>
                        <button
                            onClick={() => setSelectedLang('en')}
                            className={`px-4 py-1.5 rounded-md text-sm font-bold transition ${selectedLang === 'en' ? 'bg-blue-600 text-white shadow' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'}`}
                        >
                            🇬🇧 English
                        </button>
                    </div>
                </div>

                {groupedUnits.length === 0 ? (
                    <div className="text-center py-12 bg-white dark:bg-slate-800 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
                        <p className="text-slate-500 dark:text-slate-400">No lessons found for this language.</p>
                    </div>
                ) : (
                    groupedUnits.map((unit) => {
                        const isExpanded = expandedCategories[unit.id] !== false; // Default open

                        return (
                            <div key={unit.id} className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden transition-colors">
                                <button
                                    onClick={() => toggleCategory(unit.id)}
                                    className="w-full flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-700 transition text-left"
                                >
                                    <span className="font-bold text-slate-700 dark:text-slate-200">{unit.name}</span>
                                    <span className={`transform transition-transform ${isExpanded ? 'rotate-180' : ''}`}>
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-400" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                                    </span>
                                </button>

                                {isExpanded && (
                                    <div className="divide-y divide-slate-100 dark:divide-slate-700 p-4 space-y-4">
                                        {unit.sessions.map(session => (
                                            <div key={session.id}>
                                                <h4 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase mb-2 pl-2 border-l-4 border-blue-500">
                                                    {session.name}
                                                </h4>
                                                <div className="space-y-2">
                                                    {session.assignments.map(item => (
                                                        <div key={item.id} className="p-3 rounded-lg border border-slate-100 dark:border-slate-700 hover:bg-blue-50/30 dark:hover:bg-blue-900/10 transition flex gap-4 justify-between group bg-slate-50/50 dark:bg-slate-800/50">
                                                            <div className="min-w-0">
                                                                <div className="flex items-center gap-2 mb-1">
                                                                    {item.type === 'exam' && <span className="text-[10px] uppercase px-1.5 py-0.5 rounded font-bold bg-red-600 text-white">EXAM</span>}
                                                                    <span className={`text-[10px] uppercase px-1.5 py-0.5 rounded font-bold ${item.difficulty === 'easy' ? 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300' : item.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/50 dark:text-yellow-300' : 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300'}`}>
                                                                        {item.difficulty}
                                                                    </span>
                                                                    <h4 className="font-semibold text-slate-800 dark:text-slate-200 truncate">{item.title}</h4>
                                                                </div>
                                                                <p className="text-xs text-slate-500 dark:text-slate-400 font-mono truncate opacity-60">{item.content}</p>
                                                            </div>
                                                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                                <button
                                                                    onClick={() => handleEdit(item)}
                                                                    className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded transition"
                                                                    title="Edit"
                                                                >
                                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                                                                </button>
                                                                <button
                                                                    onClick={() => handleDelete(item.id)}
                                                                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30 rounded transition"
                                                                    title="Delete"
                                                                >
                                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                                                </button>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};