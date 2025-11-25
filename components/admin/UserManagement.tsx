import React, { useState, useEffect } from 'react';
import { User, UserRole } from '../../types';
import { StorageService } from '../../services/storage';

interface UserManagementProps {
    currentUser: User;
    onBack: () => void;
}

export const UserManagement: React.FC<UserManagementProps> = ({ currentUser, onBack }) => {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('');
    const [processingId, setProcessingId] = useState<string | null>(null);

    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = async () => {
        setLoading(true);
        try {
            const allUsers = await StorageService.getUsers();
            setUsers(allUsers);
        } catch (error) {
            console.error("Failed to load users", error);
        } finally {
            setLoading(false);
        }
    };

    const handleRoleChange = async (userId: string, newRole: UserRole) => {
        if (!window.confirm(`Are you sure you want to change this user's role to ${newRole}?`)) return;

        setProcessingId(userId);
        try {
            const userToUpdate = users.find(u => u.id === userId);
            if (userToUpdate) {
                const updatedUser = { ...userToUpdate, role: newRole };
                await StorageService.updateUser(updatedUser);
                setUsers(users.map(u => u.id === userId ? updatedUser : u));
            }
        } catch (error) {
            alert("Failed to update role");
        } finally {
            setProcessingId(null);
        }
    };

    const canManage = (targetUser: User) => {
        if (currentUser.role === 'super_admin') return true;
        if (currentUser.role === 'admin') {
            // Admin cannot manage Super Admin or other Admins
            if (targetUser.role === 'super_admin') return false;
            if (targetUser.role === 'admin') return false;
            return true;
        }
        return false;
    };

    const availableRoles: UserRole[] = ['guest', 'student', 'teacher', 'admin'];
    if (currentUser.role === 'super_admin') {
        availableRoles.push('super_admin');
    }

    const filteredUsers = users.filter(u =>
        u.name.toLowerCase().includes(filter.toLowerCase()) ||
        u.username.toLowerCase().includes(filter.toLowerCase()) ||
        u.email?.toLowerCase().includes(filter.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-2 mb-4">
                <button onClick={onBack} className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white flex items-center gap-1 transition">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" /></svg>
                    Back to Dashboard
                </button>
            </div>

            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800 dark:text-white">User Management</h1>
                    <p className="text-slate-500 dark:text-slate-400">Manage user roles and permissions</p>
                </div>
                <div className="w-full md:w-auto">
                    <input
                        type="text"
                        placeholder="Search users..."
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="w-full md:w-64 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 dark:text-white"
                    />
                </div>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700">
                            <tr>
                                <th className="p-4 font-bold text-slate-700 dark:text-slate-300">User</th>
                                <th className="p-4 font-bold text-slate-700 dark:text-slate-300">Role</th>
                                <th className="p-4 font-bold text-slate-700 dark:text-slate-300 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                            {loading ? (
                                <tr><td colSpan={3} className="p-8 text-center text-slate-500">Loading users...</td></tr>
                            ) : filteredUsers.length === 0 ? (
                                <tr><td colSpan={3} className="p-8 text-center text-slate-500">No users found.</td></tr>
                            ) : (
                                filteredUsers.map(user => (
                                    <tr key={user.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition">
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-lg">
                                                    {user.photoURL ? <img src={user.photoURL} alt={user.name} className="w-full h-full rounded-full" /> : <span>👤</span>}
                                                </div>
                                                <div>
                                                    <div className="font-bold text-slate-800 dark:text-white">{user.name}</div>
                                                    <div className="text-xs text-slate-500 dark:text-slate-400">@{user.username}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase 
                                                ${user.role === 'super_admin' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300' :
                                                    user.role === 'admin' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300' :
                                                        user.role === 'teacher' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' :
                                                            'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'}`}>
                                                {user.role.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right">
                                            {canManage(user) && (
                                                <select
                                                    value={user.role}
                                                    onChange={(e) => handleRoleChange(user.id, e.target.value as UserRole)}
                                                    disabled={processingId === user.id}
                                                    className="px-3 py-1 rounded border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm"
                                                >
                                                    {availableRoles.map(role => (
                                                        <option key={role} value={role}>{role.replace('_', ' ').toUpperCase()}</option>
                                                    ))}
                                                </select>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};
