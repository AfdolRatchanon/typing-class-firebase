import React from 'react';
import { Assignment, User } from '../../types';
import { formatDateShort } from '../../utils/dateUtils';
import { AssignmentCard } from './AssignmentCard';

interface AssignmentListProps {
    categories: string[];
    filteredAssignments: Assignment[];
    activeTab: 'assigned' | 'library';
    user: User | null;
    onStart: (assignment: Assignment) => void;
}

interface GroupedSession {
    name: string;
    assignments: Assignment[];
}

interface GroupedUnit {
    name: string;
    sessions: Record<string, GroupedSession>;
}

export const AssignmentList: React.FC<AssignmentListProps> = ({ categories, filteredAssignments, activeTab, user, onStart }) => {

    // Group by Unit -> Session
    const groupedAssignments = React.useMemo(() => {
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

    if (activeTab === 'assigned') {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredAssignments.map(assignment => (
                    <AssignmentCard
                        key={assignment.id}
                        assignment={assignment}
                        user={user}
                        onStart={onStart}
                    />
                ))}
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {groupedAssignments.map((unit) => (
                <div key={unit.id} className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
                    <div className="bg-slate-50 dark:bg-slate-700/50 px-6 py-4 border-b border-slate-200 dark:border-slate-700">
                        <h3 className="text-xl font-bold text-slate-800 dark:text-white">{unit.name}</h3>
                    </div>

                    <div className="p-6 space-y-8">
                        {unit.sessions.map((session) => (
                            <div key={session.id}>
                                <h4 className="text-lg font-semibold text-slate-600 dark:text-slate-300 mb-4 flex items-center">
                                    <span className="w-2 h-8 bg-blue-500 rounded-full mr-3"></span>
                                    {session.name}
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {session.assignments.map(assignment => (
                                        <AssignmentCard
                                            key={assignment.id}
                                            assignment={assignment}
                                            user={user}
                                            onStart={onStart}
                                        />
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
};
