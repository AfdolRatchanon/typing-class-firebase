import React, { useState } from 'react';
import { Classroom, User, Assignment, TypingResult, PageView } from '../../types';
import { StorageService } from '../../services/storage';

interface ClassDetailProps {
    user: User;
    classroom: Classroom;
    assignments: Assignment[];
    stats: TypingResult[];
    users: User[]; // Needed for student names
    onBack: () => void;
    onRefresh: () => void;
    onNavigate: (view: PageView) => void;
    onLaunchAssignment: (id: string) => void;
}

export const ClassDetail: React.FC<ClassDetailProps> = ({
    user, classroom, assignments, stats, users, onBack, onRefresh, onNavigate, onLaunchAssignment
}) => {
    const isTeacher = user.role === 'teacher' || user.role === 'admin';
    // const classAssignments = assignments.filter(a => a.classId === classroom.id); // OLD
    const [localAssignments, setLocalAssignments] = useState<Assignment[]>([]);
    const classStudents = users.filter(u => classroom.studentIds.includes(u.id));

    const [activeClassTab, setActiveClassTab] = useState<'assignments' | 'students'>('assignments');
    const [isScheduling, setIsScheduling] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);

    // Scheduling State
    const [scheduleBaseLessonId, setScheduleBaseLessonId] = useState('');
    const [scheduleStartDate, setScheduleStartDate] = useState('');
    const [scheduleDueDate, setScheduleDueDate] = useState('');

    // Fetch Class Assignments
    const fetchClassAssignments = async () => {
        try {
            const asgs = await StorageService.getClassAssignments(classroom.id);
            setLocalAssignments(asgs);
        } catch (error) {
            console.error("Failed to fetch class assignments:", error);
        }
    };

    React.useEffect(() => {
        fetchClassAssignments();
    }, [classroom.id]);

    const handleAssignToClass = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!scheduleBaseLessonId || !scheduleStartDate || !scheduleDueDate) return;
        setIsProcessing(true);

        const baseLesson = assignments.find(a => a.id === scheduleBaseLessonId);
        if (!baseLesson) return;

        // Create a copy of the lesson specifically for this class with dates
        const newAssignment: Assignment = {
            ...baseLesson,
            id: `class_asg_${Date.now()}`,
            classId: classroom.id,
            startDate: scheduleStartDate,
            dueDate: scheduleDueDate,
            title: `${baseLesson.title} (Class Task)`,
            category: 'มอบหมายแล้ว (Assigned)',
            type: 'class_assignment', // Explicitly set type
            originalAssignmentId: baseLesson.id, // Reference to master
            content: '' // Don't store content, fetch it dynamically
        };

        try {
            await StorageService.saveAssignment(newAssignment);
            setIsScheduling(false);
            setScheduleBaseLessonId('');
            // onRefresh(); // No longer needed for assignments, but maybe for other things?
            fetchClassAssignments(); // Refresh local list
        } catch (e) {
            alert("Failed to assign lesson");
        } finally {
            setIsProcessing(false);
        }
    };

    const handleDeleteAssignment = async (id: string) => {
        if (window.confirm('Remove this assignment from the class?')) {
            setIsProcessing(true);
            try {
                await StorageService.deleteAssignment(id);
                // onRefresh();
                fetchClassAssignments(); // Refresh local list
            } catch (e) {
                alert("Failed to delete assignment");
            } finally {
                setIsProcessing(false);
            }
        }
    };

    const formatDateThai = (dateStr?: string) => {
        if (!dateStr) return '-';
        const date = new Date(dateStr);
        return date.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' });
    };

    const getAssignmentStatus = (asg: Assignment) => {
        const isDone = stats.some(s => s.assignmentId === asg.id && (asg.type !== 'exam' || s.isPass));
        const now = new Date();
        // Use proper date comparisons
        const start = asg.startDate ? new Date(asg.startDate) : null;
        const due = asg.dueDate ? new Date(asg.dueDate) : null;
        if (due) due.setHours(23, 59, 59); // End of day

        if (isDone) return { status: 'completed', label: 'เรียบร้อย', color: 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300' };
        if (start && now < start) return { status: 'locked', label: 'ยังไม่ถึงเวลา', color: 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400' };
        if (due && now > due) return { status: 'overdue', label: 'เลยกำหนด', color: 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300' };

        return { status: 'available', label: 'ทำแบบฝึกหัด', color: 'bg-blue-600 text-white shadow-md hover:bg-blue-700' };
    };

    return (
        <div className="space-y-6 relative">
            {isProcessing && <div className="absolute inset-0 bg-white/50 dark:bg-slate-900/50 z-20 flex justify-center items-center rounded-xl"><div className="animate-spin h-8 w-8 border-2 border-blue-600 rounded-full border-b-transparent"></div></div>}

            {/* Breadcrumb & Header */}
            <div className="flex items-center gap-2 mb-4">
                <button onClick={onBack} className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white flex items-center gap-1 transition">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" /></svg>
                    Back to Dashboard
                </button>
            </div>

            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-colors">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-1">{classroom.name}</h1>
                    <p className="text-slate-500 dark:text-slate-400">
                        Invite Code: <span className="font-mono font-bold bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded text-slate-800 dark:text-slate-200">{classroom.inviteCode}</span>
                        <span className="mx-2">•</span>
                        {classStudents.length} Students
                    </p>
                </div>
                {isTeacher && (
                    <button
                        onClick={() => setIsScheduling(!isScheduling)}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg font-bold shadow-sm hover:bg-blue-700 transition flex items-center gap-2"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" /></svg>
                        Assign Lesson
                    </button>
                )}
            </div>

            {/* Scheduling Form (Teacher Only) */}
            {isTeacher && isScheduling && (
                <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-xl border border-blue-100 dark:border-blue-900/50 animation-fade-in">
                    <h3 className="font-bold text-slate-800 dark:text-white mb-4">Assign New Task</h3>
                    <form onSubmit={handleAssignToClass} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                        <div className="md:col-span-2">
                            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Select Master Lesson</label>
                            <select
                                value={scheduleBaseLessonId}
                                onChange={e => setScheduleBaseLessonId(e.target.value)}
                                className="w-full px-3 py-2 border rounded-lg bg-white dark:bg-slate-800 dark:border-slate-600 dark:text-white"
                                required
                            >
                                <option value="">-- Choose a lesson --</option>
                                {assignments.filter(a => a.classId === 'public').map(a => (
                                    <option key={a.id} value={a.id}>[{a.language.toUpperCase()}] {a.title}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Start Date</label>
                            <input
                                type="date"
                                value={scheduleStartDate}
                                onChange={e => setScheduleStartDate(e.target.value)}
                                className="w-full px-3 py-2 border rounded-lg bg-white dark:bg-slate-800 dark:border-slate-600 dark:text-white"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Due Date</label>
                            <input
                                type="date"
                                value={scheduleDueDate}
                                onChange={e => setScheduleDueDate(e.target.value)}
                                className="w-full px-3 py-2 border rounded-lg bg-white dark:bg-slate-800 dark:border-slate-600 dark:text-white"
                                required
                            />
                        </div>
                        <div className="md:col-span-4 flex justify-end gap-2 mt-2">
                            <button type="button" onClick={() => setIsScheduling(false)} className="px-4 py-2 text-slate-500">Cancel</button>
                            <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold">Assign Task</button>
                        </div>
                    </form>
                </div>
            )}

            {/* Tabs */}
            <div className="flex border-b border-slate-200 dark:border-slate-700 space-x-6">
                <button
                    onClick={() => setActiveClassTab('assignments')}
                    className={`pb-3 font-medium text-sm transition relative ${activeClassTab === 'assignments' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'}`}
                >
                    Assignments
                    {activeClassTab === 'assignments' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 dark:bg-blue-400 rounded-t-full"></span>}
                </button>
                {isTeacher && (
                    <button
                        onClick={() => setActiveClassTab('students')}
                        className={`pb-3 font-medium text-sm transition relative ${activeClassTab === 'students' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'}`}
                    >
                        Students & Progress
                        {activeClassTab === 'students' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 dark:bg-blue-400 rounded-t-full"></span>}
                    </button>
                )}
            </div>

            {/* Content Area */}
            <div className="min-h-[300px]">
                {/* ASSIGNMENTS LIST */}
                {activeClassTab === 'assignments' && (
                    <div className="grid grid-cols-1 gap-4">
                        {localAssignments.length === 0 ? (
                            <div className="text-center py-12 text-slate-400 bg-white dark:bg-slate-800 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">No assignments yet.</div>
                        ) : (
                            localAssignments.map(asg => {
                                // Determine status for Student
                                const statusInfo = !isTeacher ? getAssignmentStatus(asg) : null;

                                return (
                                    <div key={asg.id} className="bg-white dark:bg-slate-800 p-5 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 flex flex-col sm:flex-row justify-between items-center gap-4 transition-colors">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                {asg.type === 'exam' && <span className="text-[10px] bg-red-600 text-white px-1.5 py-0.5 rounded font-bold uppercase">Exam</span>}
                                                <h4 className="font-bold text-lg text-slate-800 dark:text-white">{asg.title}</h4>
                                            </div>
                                            <div className="text-sm text-slate-500 dark:text-slate-400 flex flex-wrap gap-x-4 gap-y-1">
                                                <span>📅 Start: {formatDateThai(asg.startDate)}</span>
                                                <span>🚨 Due: {formatDateThai(asg.dueDate)}</span>
                                                {asg.type === 'exam' && <span className="text-red-500">⏱ {asg.timeLimit} mins</span>}
                                            </div>
                                        </div>

                                        {isTeacher ? (
                                            <div className="flex items-center gap-2">
                                                <button onClick={() => handleDeleteAssignment(asg.id)} className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 p-2 rounded transition">Delete</button>
                                            </div>
                                        ) : (
                                            // Student Action Button
                                            <div className="flex items-center gap-3">
                                                {statusInfo?.status === 'completed' && (
                                                    <div className="text-right mr-2">
                                                        <div className="text-xs text-slate-400 font-bold uppercase">Score</div>
                                                        <div className="font-bold text-green-600 dark:text-green-400">
                                                            {Math.max(...stats.filter(s => s.assignmentId === asg.id).map(s => s.accuracy))}%
                                                        </div>
                                                    </div>
                                                )}

                                                {statusInfo?.status === 'available' || statusInfo?.status === 'overdue' ? (
                                                    <button
                                                        onClick={() => onLaunchAssignment(asg.id)}
                                                        className={`px-6 py-2 rounded-lg font-bold text-sm transition ${statusInfo.color}`}
                                                    >
                                                        {statusInfo.label}
                                                    </button>
                                                ) : (
                                                    <span className={`px-4 py-2 rounded-lg text-sm font-bold ${statusInfo?.color}`}>
                                                        {statusInfo?.label}
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                );
                            })
                        )}
                    </div>
                )}

                {/* STUDENTS LIST (TEACHER ONLY) */}
                {isTeacher && activeClassTab === 'students' && (
                    <div className="overflow-x-auto bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700">
                                <tr>
                                    <th className="p-4 font-bold text-slate-700 dark:text-slate-300">Student Name</th>
                                    <th className="p-4 font-bold text-slate-700 dark:text-slate-300">Username</th>
                                    {localAssignments.map(asg => (
                                        <th key={asg.id} className="p-4 font-bold text-slate-700 dark:text-slate-300 whitespace-nowrap">
                                            {asg.title.substring(0, 15)}...
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                                {classStudents.map(std => (
                                    <tr key={std.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition">
                                        <td className="p-4 font-medium text-slate-800 dark:text-slate-200">{std.name}</td>
                                        <td className="p-4 text-slate-500 dark:text-slate-400">{std.username}</td>
                                        {localAssignments.map(asg => {
                                            // Find best score for this student & assignment
                                            const sStats = stats.filter(s => s.userId === std.id && s.assignmentId === asg.id);
                                            const bestAcc = sStats.length > 0 ? Math.max(...sStats.map(s => s.accuracy)) : null;
                                            const bestWpm = sStats.length > 0 ? Math.max(...sStats.map(s => s.wpm)) : null;

                                            return (
                                                <td key={asg.id} className="p-4">
                                                    {bestAcc !== null ? (
                                                        <div className="flex flex-col">
                                                            <span className={`font-bold ${bestAcc >= (asg.passingScore || 50) ? 'text-green-600' : 'text-red-500'}`}>
                                                                {bestAcc}%
                                                            </span>
                                                            <span className="text-xs text-slate-400">{bestWpm} WPM</span>
                                                        </div>
                                                    ) : (
                                                        <span className="text-slate-300 dark:text-slate-600">-</span>
                                                    )}
                                                </td>
                                            );
                                        })}
                                    </tr>
                                ))}
                                {classStudents.length === 0 && (
                                    <tr><td colSpan={2 + localAssignments.length} className="p-8 text-center text-slate-400">No students joined yet.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};