'use client';

import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Users, ShieldCheck, Trash2, ShieldAlert } from 'lucide-react';
import { TableSkeleton } from '../../../components/SkeletonLoader';
import { useToast } from '../../../components/Toast';
import API from '../../../services/api';

export default function ManageUsers() {
  const { showToast } = useToast();
  const { userInfo } = useSelector((state) => state.auth);

  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAllUsers = async () => {
    try {
      setLoading(true);
      const res = await API.get('/auth/users');
      if (res.data.success) {
        setUsersList(res.data.users);
      }
    } catch (err) {
      console.error(err);
      showToast(err.response?.data?.message || 'Failed to retrieve users list', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllUsers();
  }, []);

  const handleRoleToggle = async (userId, currentRole) => {
    if (userId === userInfo._id) {
      showToast('You cannot alter your own admin privileges', 'error');
      return;
    }

    const targetRole = currentRole === 'admin' ? 'user' : 'admin';
    try {
      const res = await API.put(`/auth/users/${userId}/role`, { role: targetRole });
      if (res.data.success) {
        showToast('User role updated successfully!', 'success');
        fetchAllUsers();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update role', 'error');
    }
  };

  const handleDelete = async (userId, name) => {
    if (userId === userInfo._id) {
      showToast('You cannot delete your own admin account', 'error');
      return;
    }

    if (window.confirm(`Are you sure you want to permanently delete user: ${name}?`)) {
      try {
        const res = await API.delete(`/auth/users/${userId}`);
        if (res.data.success) {
          showToast('User deleted successfully!', 'success');
          fetchAllUsers();
        }
      } catch (err) {
        showToast(err.response?.data?.message || 'Failed to delete user', 'error');
      }
    }
  };

  if (loading) {
    return <TableSkeleton rows={5} cols={5} />;
  }

  return (
    <div className="space-y-6">
      
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-white">Manage Users</h1>
        <p className="text-xs text-slate-400 font-bold uppercase mt-0.5">Edit client access controls and permissions</p>
      </div>

      {usersList.length > 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-850 text-slate-450 border-b border-slate-100 dark:border-slate-800 uppercase text-2xs tracking-widest font-bold">
                  <th className="px-6 py-4">User Details</th>
                  <th className="px-6 py-4">Email Address</th>
                  <th className="px-6 py-4">Role Permission</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-850 font-semibold text-slate-750 dark:text-slate-250">
                {usersList.map((user) => (
                  <tr key={user._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/20 transition-colors">
                    <td className="px-6 py-4 flex items-center gap-3">
                      <img src={user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'} alt="" className="w-8 h-8 rounded-full object-cover bg-slate-50" />
                      <span className="font-bold text-slate-800 dark:text-white">{user.name}</span>
                    </td>
                    <td className="px-6 py-4 font-normal text-slate-500">{user.email}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-block px-3 py-1 rounded-full text-2xs font-extrabold uppercase ${user.role === 'admin' ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/20 dark:text-indigo-400' : 'bg-slate-50 text-slate-550 dark:bg-slate-850 dark:text-slate-350'}`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right flex justify-end gap-2 pt-4">
                      {user._id !== userInfo._id && (
                        <>
                          <button
                            onClick={() => handleRoleToggle(user._id, user.role)}
                            className="p-2 text-indigo-650 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950/20 rounded-lg transition-colors"
                            title="Toggle user role permission"
                          >
                            <ShieldCheck className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(user._id, user.name)}
                            className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-colors"
                            title="Delete user account"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="text-center py-16 p-6">
          <Users className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="font-bold text-lg text-slate-800 dark:text-white">No Users Found</h3>
        </div>
      )}

    </div>
  );
}
