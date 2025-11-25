import React, { useState, useEffect } from 'react';
import { User, PageView, Classroom, Assignment, TypingResult } from '../types';
import { StorageService } from '../services/storage';
import { StudentView } from './dashboard/StudentView';
import { TeacherView } from './dashboard/TeacherView';
import { ClassDetail } from './classroom/ClassDetail';
import { UserManagement } from './admin/UserManagement';


interface DashboardProps {
  user: User;
  onNavigate: (view: PageView) => void;
  onLaunchAssignment: (id: string) => void;
  onUpdateUser?: (user: User) => void;
  onOpenProfile?: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ user, onNavigate, onLaunchAssignment, onUpdateUser, onOpenProfile }) => {
  const [stats, setStats] = useState<TypingResult[]>([]);
  const [classes, setClasses] = useState<Classroom[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [users, setUsers] = useState<User[]>([]); // Keep users state as it's used in ClassDetail
  const [loading, setLoading] = useState(true); // Keep loading state
  const [selectedClass, setSelectedClass] = useState<Classroom | null>(null);
  const [showUserManagement, setShowUserManagement] = useState(false);

  const refreshData = async () => {
    setLoading(true);
    try {
      const fetchedUsers = await StorageService.getUsers();
      const fetchedAssignments = await StorageService.getAssignments();

      setUsers(fetchedUsers);
      setAssignments(fetchedAssignments);

      if (user.role === 'admin' || user.role === 'teacher' || user.role === 'super_admin') {
        const fetchedClasses = await StorageService.getClasses();
        const fetchedStats = await StorageService.getStats(); // Gets all stats for admin/teacher
        setClasses(fetchedClasses);
        setStats(fetchedStats);
      } else {
        // Filter for student
        const myStats = await StorageService.getStatsByUser(user.id);
        setStats(myStats);

        const allClasses = await StorageService.getClasses();
        setClasses(allClasses.filter(c => c.studentIds.includes(user.id)));
      }
    } catch (e) {
      console.error("Failed to fetch dashboard data", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, [user]);

  if (loading && !selectedClass && !showUserManagement && classes.length === 0) {
    return <div className="p-8 text-center text-slate-500">Loading Dashboard...</div>;
  }

  // User Management View
  if (showUserManagement) {
    return (
      <div className="p-4 md:p-8 max-w-7xl mx-auto">
        <UserManagement
          currentUser={user}
          onBack={() => setShowUserManagement(false)}
        />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      {!selectedClass && (
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Dashboard</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm">Welcome back, {user.name}</p>
          </div>
          <div className="flex gap-3">
            {(user.role === 'admin' || user.role === 'super_admin') && (
              <button
                onClick={() => setShowUserManagement(true)}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-700 transition shadow-lg shadow-purple-500/30 flex items-center gap-2"
              >
                <span>👥</span> Manage Users
              </button>
            )}
            <button
              onClick={() => onNavigate('practice')}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-500/30"
            >
              Start Practice
            </button>
            <button
              onClick={onOpenProfile}
              className="px-4 py-2 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-lg font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition shadow-sm flex items-center gap-2"
            >
              <span>⚙️</span> Settings
            </button>
          </div>
        </div>
      )}

      {/* Controller Logic */}
      {selectedClass ? (
        <ClassDetail
          user={user}
          classroom={selectedClass}
          assignments={assignments}
          stats={stats}
          users={users}
          onBack={() => setSelectedClass(null)}
          onRefresh={refreshData}
          onNavigate={onNavigate}
          onLaunchAssignment={onLaunchAssignment}
        />
      ) : (
        (user.role === 'admin' || user.role === 'teacher' || user.role === 'super_admin') ? (
          <TeacherView
            user={user}
            stats={stats}
            classes={classes}
            assignments={assignments}
            onSelectClass={setSelectedClass}
            onRefresh={refreshData}
          />
        ) : (
          <StudentView
            user={user}
            stats={stats}
            classes={classes}
            onSelectClass={setSelectedClass}
            onRefresh={refreshData}
          />
        )
      )}
    </div>
  );
};