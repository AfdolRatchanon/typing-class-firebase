import { useState, useEffect } from 'react';
import { Assignment, User } from '../types';
import { StorageService } from '../services/storage';

export const useAssignments = (user: User | null) => {
    const [assignments, setAssignments] = useState<Assignment[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedLang, setSelectedLang] = useState<'th' | 'en'>('th');
    const [activeTab, setActiveTab] = useState<'assigned' | 'library'>('library');

    useEffect(() => {
        const loadAssignments = async () => {
            setLoading(true);
            try {
                const all = await StorageService.getAssignments();
                if (user?.role === 'guest') {
                    setAssignments(all.filter(a => a.classId === 'public'));
                    setActiveTab('library');
                } else if (user?.role === 'student') {
                    const classes = await StorageService.getClasses();
                    const myClasses = classes.filter(c => c.studentIds.includes(user!.id));

                    // Fetch assignments for each class
                    const classAssignmentsPromises = myClasses.map(c => StorageService.getClassAssignments(c.id));
                    const classAssignmentsArrays = await Promise.all(classAssignmentsPromises);
                    const myClassAssignments = classAssignmentsArrays.flat();

                    // Combine public + class assignments
                    const publicAssignments = all.filter(a => a.classId === 'public');
                    setAssignments([...publicAssignments, ...myClassAssignments]);

                    setActiveTab('assigned');
                } else {
                    setAssignments(all);
                    setActiveTab('library');
                }
            } catch (e) {
                console.error("Failed to load assignments", e);
            } finally {
                setLoading(false);
            }
        };
        loadAssignments();
    }, [user]);

    const filteredAssignments = assignments.filter(a => {
        if (a.language !== selectedLang) return false;

        const isPublicView = user?.role === 'guest' || (user?.role === 'student' && activeTab === 'library');
        if (isPublicView && a.type === 'exam') {
            return false;
        }

        if (user?.role === 'student') {
            if (activeTab === 'assigned') return a.classId !== 'public';
            if (activeTab === 'library') return a.classId === 'public';
        }
        return true;
    });

    return {
        assignments,
        loading,
        selectedLang,
        setSelectedLang,
        activeTab,
        setActiveTab,
        filteredAssignments
    };
};
