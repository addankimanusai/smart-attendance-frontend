import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { HiCheck, HiX, HiBan, HiTrash, HiShieldCheck, HiUserGroup } from 'react-icons/hi';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('PENDING');
  const [roleFilter, setRoleFilter] = useState('all');

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    try { const { data } = await API.get('/users'); setUsers(data); }
    catch (err) { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  };

  const updateStatus = async (userId, newStatus) => {
    try {
      await API.put(`/users/${userId}/status`, { status: newStatus });
      toast.success(`User status updated to ${newStatus}`);
      fetchUsers();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to update user'); }
  };

  const deleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try { await API.delete(`/users/${userId}`); toast.success('User deleted'); fetchUsers(); }
    catch (err) { toast.error('Failed to delete user'); }
  };

  if (loading) return <LoadingSpinner />;

  const filteredUsers = users.filter(u => u.status === activeTab && (roleFilter === 'all' || u.role === roleFilter));

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case 'admin': return 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-500/10 dark:text-purple-400 dark:border-purple-500/20';
      case 'faculty': return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20';
      case 'student': return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20';
      default: return 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] border-[var(--border-color)]';
    }
  };

  const tabCounts = {
    PENDING: users.filter(u => u.status === 'PENDING').length,
    APPROVED: users.filter(u => u.status === 'APPROVED').length,
    BLOCKED: users.filter(u => u.status === 'BLOCKED').length,
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">User Management</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">Approve accounts and manage user access</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="card overflow-hidden">
        {/* Tabs & Filters */}
        <div className="border-b border-[var(--border-color)] px-5 py-4 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
          <div className="flex gap-1 p-1 rounded-lg bg-[var(--bg-tertiary)] border border-[var(--border-color)]">
            {['PENDING', 'APPROVED', 'BLOCKED'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-md text-[13px] font-medium transition-all ${
                  activeTab === tab
                    ? 'bg-[var(--card-bg)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tab.charAt(0) + tab.slice(1).toLowerCase()}
                <span className={`ml-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
                  activeTab === tab ? 'bg-[var(--accent-light)] text-[var(--accent)]' : 'bg-[var(--bg-secondary)] text-[var(--text-muted)]'
                }`}>
                  {tabCounts[tab]}
                </span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">Role:</span>
            <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="modern-input py-1.5 px-3 text-sm">
              <option value="all">All Roles</option>
              <option value="student">Students</option>
              <option value="faculty">Faculty</option>
              <option value="admin">Admins</option>
            </select>
          </div>
        </div>

        {/* User Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[var(--bg-tertiary)] border-b border-[var(--border-color)]">
                <th className="px-5 py-3 text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">User</th>
                <th className="px-5 py-3 text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">Role</th>
                <th className="px-5 py-3 text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">Department</th>
                <th className="px-5 py-3 text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="4" className="p-12 text-center">
                    <HiUserGroup className="w-10 h-10 mx-auto mb-3 text-[var(--text-muted)] opacity-40" />
                    <p className="text-sm font-medium text-[var(--text-muted)]">No users found in this category</p>
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => (
                  <tr key={u._id} className="border-b border-[var(--border-color)] last:border-b-0 hover:bg-[var(--hover-bg)] transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-[var(--accent-light)] text-[var(--accent)] flex items-center justify-center flex-shrink-0 text-xs font-bold">
                          {u.name?.charAt(0)?.toUpperCase()}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-[var(--text-primary)]">{u.name}</div>
                          <div className="text-xs text-[var(--text-muted)]">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      {u.role === 'admin' ? (
                        <span className={`px-2.5 py-1 text-xs font-medium border rounded-lg ${getRoleBadgeColor(u.role)}`}>
                          {u.role.toUpperCase()}
                        </span>
                      ) : (
                        <select
                          value={u.role}
                          onChange={async (e) => {
                            try {
                              await API.put(`/users/${u._id}/role`, { role: e.target.value });
                              toast.success('Role updated');
                              fetchUsers();
                            } catch (err) { toast.error('Failed to update role'); }
                          }}
                          className={`px-2.5 py-1 text-xs font-medium border rounded-lg cursor-pointer outline-none focus:ring-2 focus:ring-[var(--accent)] ${getRoleBadgeColor(u.role)}`}
                        >
                          <option value="student">Student</option>
                          <option value="faculty">Faculty</option>
                          <option value="admin">Admin</option>
                        </select>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-sm text-[var(--text-secondary)]">{u.department || '—'}</span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1">
                        {activeTab === 'PENDING' && (
                          <>
                            <button onClick={() => updateStatus(u._id, 'APPROVED')} className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 rounded-lg transition-colors" title="Approve">
                              <HiCheck className="w-4 h-4" />
                            </button>
                            <button onClick={() => updateStatus(u._id, 'REJECTED')} className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg transition-colors" title="Reject">
                              <HiX className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        {activeTab === 'APPROVED' && u.role !== 'admin' && (
                          <button onClick={() => updateStatus(u._id, 'BLOCKED')} className="p-1.5 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-500/10 rounded-lg transition-colors" title="Block">
                            <HiBan className="w-4 h-4" />
                          </button>
                        )}
                        {activeTab === 'BLOCKED' && (
                          <button onClick={() => updateStatus(u._id, 'APPROVED')} className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 rounded-lg transition-colors" title="Unblock">
                            <HiShieldCheck className="w-4 h-4" />
                          </button>
                        )}
                        {u.role !== 'admin' && (
                          <button onClick={() => deleteUser(u._id)} className="p-1.5 text-[var(--text-muted)] hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg transition-colors" title="Delete">
                            <HiTrash className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
