import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  HiUserGroup,
  HiCheckCircle,
  HiXCircle,
  HiTrendingUp,
} from 'react-icons/hi';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from 'recharts';
import API from '../../api/axios';
import StatsCard from '../../components/StatsCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';

const PIE_COLORS = ['#4F46E5', '#EF4444'];

const CustomTooltipStyle = {
  backgroundColor: 'var(--bg-elevated)',
  border: '1px solid var(--border-color)',
  borderRadius: '10px',
  color: 'var(--text-primary)',
  boxShadow: 'var(--shadow-lg)',
  padding: '10px 14px',
  fontSize: '13px',
  fontWeight: 500,
};

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const { data } = await API.get('/attendance/stats');
      setStats(data);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  const pieData = [
    { name: 'Present', value: stats?.presentCount || 0 },
    { name: 'Absent', value: stats?.absentCount || 0 },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Welcome back, {user?.name?.split(' ')[0]}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Here's an overview of your attendance data
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] self-start sm:self-auto">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span className="text-xs font-medium text-[var(--text-secondary)]">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </span>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Students"
          value={stats?.totalStudents || 0}
          subtitle="Enrolled students"
          icon={HiUserGroup}
          colorName="indigo"
          delay={0}
        />
        <StatsCard
          title="Present Rate"
          value={`${stats?.presentPercentage || 0}%`}
          subtitle="Overall attendance"
          icon={HiCheckCircle}
          colorName="emerald"
          delay={0.05}
        />
        <StatsCard
          title="Absent Rate"
          value={`${stats?.absentPercentage || 0}%`}
          subtitle="Overall absence"
          icon={HiXCircle}
          colorName="rose"
          delay={0.1}
        />
        <StatsCard
          title="Total Records"
          value={stats?.totalRecords || 0}
          subtitle="Attendance entries"
          icon={HiTrendingUp}
          colorName="amber"
          delay={0.15}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Attendance Trend */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2 card p-6 flex flex-col"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-[15px] font-semibold tracking-tight text-[var(--text-primary)]">
                Attendance Trend
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">Last 7 days overview</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium">
              <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#4F46E5]" /> Present
              </span>
              <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#EF4444]" /> Absent
              </span>
            </div>
          </div>
          <div className="flex-1 min-h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats?.dailyTrend || []} margin={{ top: 5, right: 10, left: -20, bottom: 20 }}>
                <defs>
                  <linearGradient id="colorPresent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorAbsent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EF4444" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'var(--text-muted)', fontSize: 11, fontWeight: 500 }}
                  tickFormatter={(d) => new Date(d).toLocaleDateString('en-US', { weekday: 'short' })}
                  dy={8}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'var(--text-muted)', fontSize: 11, fontWeight: 500 }}
                />
                <Tooltip
                  contentStyle={CustomTooltipStyle}
                  itemStyle={{ padding: '2px 0' }}
                />
                <Area
                  type="monotone"
                  dataKey="present"
                  stroke="#4F46E5"
                  strokeWidth={2}
                  fill="url(#colorPresent)"
                  name="Present"
                  activeDot={{ r: 4, strokeWidth: 0, fill: '#4F46E5' }}
                />
                <Area
                  type="monotone"
                  dataKey="absent"
                  stroke="#EF4444"
                  strokeWidth={2}
                  fill="url(#colorAbsent)"
                  name="Absent"
                  activeDot={{ r: 4, strokeWidth: 0, fill: '#EF4444' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Pie Chart */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="card p-6 flex flex-col"
        >
          <div className="mb-6">
            <h3 className="text-[15px] font-semibold tracking-tight text-[var(--text-primary)]">
              Overall Split
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">Total records distribution</p>
          </div>
          <div className="flex-1 flex items-center justify-center min-h-[240px]">
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={CustomTooltipStyle}
                  itemStyle={{ padding: '2px 0' }}
                />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: '12px', fontWeight: 500, paddingTop: '16px', color: 'var(--text-secondary)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Department Stats */}
      {stats?.deptStats && stats.deptStats.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card p-6 flex flex-col"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-[15px] font-semibold tracking-tight text-[var(--text-primary)]">
                Department-wise Attendance
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">Breakdown by department</p>
            </div>
          </div>
          <div className="w-full min-h-[300px]">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats.deptStats} margin={{ top: 5, right: 10, left: -20, bottom: 25 }} barSize={28} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                <XAxis
                  dataKey="department"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'var(--text-muted)', fontSize: 11, fontWeight: 500 }}
                  dy={8}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'var(--text-muted)', fontSize: 11, fontWeight: 500 }}
                />
                <Tooltip
                  cursor={{ fill: 'var(--hover-bg)', opacity: 0.5 }}
                  contentStyle={CustomTooltipStyle}
                  itemStyle={{ padding: '2px 0' }}
                />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: '12px', fontWeight: 500, paddingTop: '8px', color: 'var(--text-secondary)' }}
                />
                <Bar dataKey="present" fill="#4F46E5" name="Present" radius={[4, 4, 0, 0]} />
                <Bar dataKey="absent" fill="#EF4444" name="Absent" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      )}
    </div>
  );
}
