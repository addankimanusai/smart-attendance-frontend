import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { HiUser, HiMail, HiAcademicCap, HiIdentification, HiOfficeBuilding, HiCalendar, HiCheckCircle, HiXCircle } from 'react-icons/hi';
import API from '../../api/axios';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';

export default function Profile() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.studentInfo?._id) fetchStats();
    else setLoading(false);
  }, [user]);

  const fetchStats = async () => {
    try { const { data } = await API.get(`/attendance/student/${user.studentInfo._id}`); setStats(data.stats); }
    catch (err) { console.error('Failed to fetch stats'); }
    finally { setLoading(false); }
  };

  if (loading) return <LoadingSpinner />;

  const studentInfo = user?.studentInfo;
  const profileFields = [
    { icon: HiUser, label: 'Full Name', value: user?.name },
    { icon: HiMail, label: 'Email', value: user?.email },
    { icon: HiIdentification, label: 'Roll Number', value: studentInfo?.rollNumber || 'N/A' },
    { icon: HiOfficeBuilding, label: 'Department', value: studentInfo?.department || 'N/A' },
    { icon: HiCalendar, label: 'Year', value: studentInfo ? `Year ${studentInfo.year}` : 'N/A' },
    { icon: HiAcademicCap, label: 'Role', value: user?.role },
  ];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">My Profile</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">View your personal information and attendance summary</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Profile Card */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="lg:col-span-2 card p-6 flex flex-col">
          {/* Avatar Section */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 mb-8 pb-6 border-b border-[var(--border-color)]">
            <div className="w-16 h-16 rounded-2xl bg-[var(--accent)] flex items-center justify-center shrink-0">
              <span className="text-xl font-bold text-white tracking-wider">
                {user?.name?.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)}
              </span>
            </div>
            <div className="text-center sm:text-left pt-0.5">
              <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)] mb-2">{user?.name}</h2>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-3">
                <span className="px-2.5 py-1 rounded-lg text-xs font-semibold capitalize bg-[var(--accent-light)] text-[var(--accent)] border border-indigo-200/50 dark:border-indigo-500/20">
                  {user?.role}
                </span>
                <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-[var(--bg-tertiary)] text-[var(--text-secondary)] border border-[var(--border-color)]">
                  {studentInfo?.department || 'No Department'}
                </span>
              </div>
              {studentInfo && (
                <p className="text-[13px] font-medium text-[var(--text-muted)] flex items-center justify-center sm:justify-start gap-2">
                  <HiIdentification className="w-4 h-4" />
                  Roll: <span className="text-[var(--text-primary)]">{studentInfo.rollNumber}</span>
                  <span className="w-1 h-1 rounded-full bg-[var(--text-muted)]" />
                  Year <span className="text-[var(--text-primary)]">{studentInfo.year}</span>
                </p>
              )}
            </div>
          </div>

          {/* Profile Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {profileFields.map((field, idx) => (
              <motion.div key={field.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + idx * 0.03 }}
                className="flex items-center gap-3 p-4 rounded-xl bg-[var(--bg-tertiary)]/50 border border-[var(--border-color)] hover:border-[var(--accent)]/20 transition-colors">
                <div className="w-9 h-9 rounded-lg bg-[var(--accent-light)] text-[var(--accent)] flex items-center justify-center flex-shrink-0">
                  <field.icon className="w-[18px] h-[18px]" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-0.5">{field.label}</p>
                  <p className="text-sm font-medium text-[var(--text-primary)] truncate capitalize" title={field.value}>{field.value}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Attendance Summary Card */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="card p-6 flex flex-col">
          <div className="mb-6">
            <h3 className="text-[15px] font-semibold tracking-tight text-[var(--text-primary)]">Attendance Overview</h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">Current semester statistics</p>
          </div>

          {stats ? (
            <div className="flex-1 flex flex-col justify-between space-y-6">
              {/* Circular Progress */}
              <div className="relative mx-auto w-36 h-36">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r="52" fill="none" stroke="var(--border-color)" strokeWidth="8" />
                  <motion.circle cx="60" cy="60" r="52" fill="none" stroke="var(--accent)" strokeWidth="8" strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 52}`}
                    initial={{ strokeDashoffset: 2 * Math.PI * 52 }}
                    animate={{ strokeDashoffset: 2 * Math.PI * 52 * (1 - stats.percentage / 100) }}
                    transition={{ duration: 1.5, delay: 0.3, ease: 'easeOut' }} />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold tracking-tight text-[var(--text-primary)] tabular-nums">{stats.percentage}%</span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mt-0.5">Attendance</span>
                </div>
              </div>

              {/* Stats */}
              <div className="space-y-2">
                {[
                  { icon: HiCheckCircle, label: 'Present', value: stats.present, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
                  { icon: HiXCircle, label: 'Absent', value: stats.absent, color: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-50 dark:bg-rose-500/10' },
                  { icon: HiCalendar, label: 'Total', value: stats.total, color: 'text-[var(--accent)]', bg: 'bg-[var(--accent-light)]' },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-tertiary)]/50 border border-[var(--border-color)]">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${item.bg} ${item.color}`}>
                        <item.icon className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-[13px] font-medium text-[var(--text-secondary)]">{item.label}</span>
                    </div>
                    <span className="text-[15px] font-bold text-[var(--text-primary)] tabular-nums">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center p-6 rounded-xl border border-dashed border-[var(--border-color)]">
              <p className="text-sm font-medium text-[var(--text-muted)] text-center">No attendance data available yet.</p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
