import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { HiCheckCircle, HiXCircle, HiChartBar, HiCalendar } from 'react-icons/hi';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import API from '../../api/axios';
import StatsCard from '../../components/StatsCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';

const TIP_STYLE = {
  backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border-color)',
  borderRadius: '10px', color: 'var(--text-primary)', boxShadow: 'var(--shadow-lg)',
  padding: '10px 14px', fontSize: '13px', fontWeight: 500,
};

export default function StudentDashboard() {
  const [loading, setLoading] = useState(true);
  const [attendanceData, setAttendanceData] = useState(null);
  const [monthlyData, setMonthlyData] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    if (user?.studentInfo?._id) fetchAttendance();
    else setLoading(false);
  }, [user]);

  const fetchAttendance = async () => {
    try {
      const { data } = await API.get(`/attendance/student/${user.studentInfo._id}`);
      setAttendanceData(data);
      const monthMap = {};
      data.records.forEach((record) => {
        const d = new Date(record.date);
        const key = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        if (!monthMap[key]) monthMap[key] = { date: key, present: 0, absent: 0 };
        if (record.status === 'Present') monthMap[key].present += 1;
        else monthMap[key].absent += 1;
      });
      setMonthlyData(Object.values(monthMap).reverse().slice(-15));
    } catch (err) { console.error('Failed to fetch attendance:', err); }
    finally { setLoading(false); }
  };

  if (loading) return <LoadingSpinner />;

  if (!user?.studentInfo) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <div className="w-16 h-16 rounded-2xl bg-[var(--bg-tertiary)] flex items-center justify-center text-[var(--text-muted)] mb-5">
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
          </svg>
        </div>
        <h2 className="text-lg font-semibold mb-2 tracking-tight text-[var(--text-primary)]">No Student Profile Linked</h2>
        <p className="text-center max-w-sm text-sm text-[var(--text-muted)]">Your account is not linked to a student profile. Please contact your administrator.</p>
      </div>
    );
  }

  const stats = attendanceData?.stats || { total: 0, present: 0, absent: 0, percentage: 0 };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">Hello, {user?.name?.split(' ')[0]}</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">Here's your attendance overview</p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Attendance %" value={`${stats.percentage}%`} subtitle="Overall rate" icon={HiChartBar} colorName="indigo" delay={0} />
        <StatsCard title="Present Days" value={stats.present} subtitle="Total present" icon={HiCheckCircle} colorName="emerald" delay={0.05} />
        <StatsCard title="Absent Days" value={stats.absent} subtitle="Total absent" icon={HiXCircle} colorName="rose" delay={0.1} />
        <StatsCard title="Total Days" value={stats.total} subtitle="Days recorded" icon={HiCalendar} colorName="amber" delay={0.15} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Progress */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card p-6 flex flex-col justify-center">
          <div className="mb-6">
            <h3 className="text-[15px] font-semibold tracking-tight text-[var(--text-primary)]">Attendance Progress</h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">Current vs Required (75%)</p>
          </div>
          <div className="flex items-center gap-4 mb-4">
            <div className="flex-1">
              <div className="w-full h-3 rounded-full bg-[var(--border-color)] overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: `${stats.percentage}%` }} transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
                  className={`h-full rounded-full ${Number(stats.percentage) >= 75 ? 'bg-[var(--accent)]' : 'bg-rose-500'}`} />
              </div>
            </div>
            <span className="text-2xl font-bold tracking-tight min-w-[60px] text-right text-[var(--text-primary)] tabular-nums">{stats.percentage}%</span>
          </div>
          <div className="mt-3 p-4 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border-color)]">
            <p className="text-[13px] font-medium flex items-center gap-2">
              {Number(stats.percentage) >= 75 ? (
                <>
                  <HiCheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                  <span className="text-[var(--text-primary)]">Great attendance! Keep it up.</span>
                </>
              ) : (
                <>
                  <HiXCircle className="w-4 h-4 text-rose-500 flex-shrink-0" />
                  <span className="text-rose-600 dark:text-rose-400">Below 75%. Try to attend more classes.</span>
                </>
              )}
            </p>
          </div>
        </motion.div>

        {/* Chart */}
        {monthlyData.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="lg:col-span-2 card p-6 flex flex-col">
            <div className="mb-6">
              <h3 className="text-[15px] font-semibold tracking-tight text-[var(--text-primary)]">Recent Attendance History</h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">Last 15 records</p>
            </div>
            <div className="flex-1 min-h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="studentPresent" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 11, fontWeight: 500 }} dy={8} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 11, fontWeight: 500 }} />
                  <Tooltip contentStyle={TIP_STYLE} />
                  <Area type="monotone" dataKey="present" stroke="#4F46E5" strokeWidth={2} fill="url(#studentPresent)" name="Present" activeDot={{ r: 4, strokeWidth: 0, fill: '#4F46E5' }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        )}
      </div>

      {/* Recent Records */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card overflow-hidden">
        <div className="p-6 border-b border-[var(--border-color)]">
          <h3 className="text-[15px] font-semibold tracking-tight text-[var(--text-primary)]">Recent Attendance Records</h3>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">Your latest attendance entries</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[var(--bg-tertiary)] border-b border-[var(--border-color)]">
                <th className="px-5 py-3 text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider whitespace-nowrap">Date</th>
                <th className="px-5 py-3 text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider whitespace-nowrap">Day</th>
                <th className="px-5 py-3 text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider text-center whitespace-nowrap">Status</th>
              </tr>
            </thead>
            <tbody>
              {(attendanceData?.records || []).slice(0, 10).map((record, idx) => {
                const d = new Date(record.date);
                const isPresent = record.status === 'Present';
                return (
                  <tr key={record._id} className="border-b border-[var(--border-color)] last:border-b-0 hover:bg-[var(--hover-bg)] transition-colors">
                    <td className="px-5 py-3.5 text-sm font-medium text-[var(--text-primary)] whitespace-nowrap tabular-nums">{d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</td>
                    <td className="px-5 py-3.5 text-sm text-[var(--text-secondary)] whitespace-nowrap">{d.toLocaleDateString('en-US', { weekday: 'long' })}</td>
                    <td className="px-5 py-3.5 text-center">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border ${isPresent ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20' : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20'}`}>
                        {isPresent ? <HiCheckCircle className="w-3.5 h-3.5" /> : <HiXCircle className="w-3.5 h-3.5" />}
                        {record.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
