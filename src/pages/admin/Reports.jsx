import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { HiDownload, HiCalendar, HiFilter } from 'react-icons/hi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import API from '../../api/axios';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';

const TIP_STYLE = {
  backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border-color)',
  borderRadius: '10px', color: 'var(--text-primary)', boxShadow: 'var(--shadow-lg)',
  padding: '10px 14px', fontSize: '13px', fontWeight: 500,
};

export default function Reports() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [dateRecords, setDateRecords] = useState([]);
  const [loadingRecords, setLoadingRecords] = useState(false);

  useEffect(() => {
    fetchStats();
    const end = new Date(); const start = new Date();
    start.setDate(start.getDate() - 30);
    setStartDate(start.toISOString().split('T')[0]);
    setEndDate(end.toISOString().split('T')[0]);
  }, []);

  const fetchStats = async () => {
    try { const { data } = await API.get('/attendance/stats'); setStats(data); }
    catch (err) { toast.error('Failed to fetch stats'); }
    finally { setLoading(false); }
  };

  const fetchDateRecords = async () => {
    if (!selectedDate) return;
    setLoadingRecords(true);
    try { const { data } = await API.get(`/attendance/date/${selectedDate}`); setDateRecords(data); }
    catch (err) { toast.error('Failed to fetch records'); }
    finally { setLoadingRecords(false); }
  };

  useEffect(() => { if (selectedDate) fetchDateRecords(); }, [selectedDate]);

  const downloadCSV = async () => {
    try {
      const response = await API.get('/attendance/export/csv', { params: { startDate, endDate }, responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a'); link.href = url;
      link.setAttribute('download', 'attendance_report.csv');
      document.body.appendChild(link); link.click(); link.remove();
      toast.success('CSV downloaded!');
    } catch (err) { toast.error('Failed to download CSV'); }
  };

  const downloadPDF = async () => {
    try {
      const response = await API.get('/attendance/export/pdf', { params: { startDate, endDate }, responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a'); link.href = url;
      link.setAttribute('download', 'attendance_report.pdf');
      document.body.appendChild(link); link.click(); link.remove();
      toast.success('PDF downloaded!');
    } catch (err) { toast.error('Failed to download PDF'); }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">Attendance Reports</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">View analytics and download reports</p>
      </motion.div>

      {/* Filters & Export */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="card p-6">
        <div className="flex flex-col md:flex-row items-start md:items-end gap-5">
          <div>
            <label className="block text-[13px] font-medium mb-2 text-[var(--text-primary)]">Start Date</label>
            <div className="relative">
              <HiCalendar className="absolute left-3 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[var(--text-muted)] pointer-events-none" />
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="modern-input pl-10 w-full md:w-auto py-2.5" />
            </div>
          </div>
          <div>
            <label className="block text-[13px] font-medium mb-2 text-[var(--text-primary)]">End Date</label>
            <div className="relative">
              <HiCalendar className="absolute left-3 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[var(--text-muted)] pointer-events-none" />
              <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="modern-input pl-10 w-full md:w-auto py-2.5" />
            </div>
          </div>
          <div className="flex gap-2 md:ml-auto w-full md:w-auto">
            <button id="download-csv" onClick={downloadCSV} className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-[13px] font-medium text-white bg-emerald-600 hover:bg-emerald-700 transition-colors shadow-sm">
              <HiDownload className="w-4 h-4" /> CSV
            </button>
            <button id="download-pdf" onClick={downloadPDF} className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-[13px] font-medium text-white bg-rose-600 hover:bg-rose-700 transition-colors shadow-sm">
              <HiDownload className="w-4 h-4" /> PDF
            </button>
          </div>
        </div>
      </motion.div>

      {/* Department Chart */}
      {stats?.deptStats && stats.deptStats.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card p-6 flex flex-col">
          <div className="mb-6">
            <h3 className="text-[15px] font-semibold tracking-tight text-[var(--text-primary)]">Department-wise Attendance</h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">Attendance rate by department</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {stats.deptStats.map((dept, idx) => (
              <div key={dept.department} className="p-4 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border-color)]">
                <p className="text-[12px] font-medium truncate text-[var(--text-muted)] mb-1">{dept.department}</p>
                <p className="text-2xl font-bold text-[var(--text-primary)] tracking-tight tabular-nums">{dept.percentage}%</p>
                <div className="w-full h-1.5 rounded-full mt-3 bg-[var(--border-color)] overflow-hidden">
                  <div className="h-full bg-[var(--accent)] rounded-full transition-all duration-700 ease-out" style={{ width: `${dept.percentage}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="flex-1 min-h-[280px]">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={stats.deptStats} margin={{ top: 5, right: 10, left: -20, bottom: 0 }} barSize={28} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                <XAxis dataKey="department" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 11, fontWeight: 500 }} dy={8} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 11, fontWeight: 500 }} />
                <Tooltip cursor={{ fill: 'var(--hover-bg)', opacity: 0.5 }} contentStyle={TIP_STYLE} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px', fontWeight: 500, paddingTop: '8px' }} />
                <Bar dataKey="present" fill="#4F46E5" name="Present" radius={[4, 4, 0, 0]} />
                <Bar dataKey="absent" fill="#EF4444" name="Absent" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      )}

      {/* View by Date */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card p-6 flex flex-col">
        <div className="mb-6">
          <h3 className="text-[15px] font-semibold tracking-tight text-[var(--text-primary)]">View Attendance by Date</h3>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">Select a date to view records</p>
        </div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-6">
          <div className="relative">
            <HiFilter className="absolute left-3 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[var(--text-muted)] pointer-events-none" />
            <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="modern-input pl-10 pr-4 py-2.5 w-full sm:w-auto" />
          </div>
          {dateRecords.length > 0 && (
            <div className="flex gap-3">
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[13px]">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="text-[var(--text-secondary)]">Present: <strong className="text-[var(--text-primary)]">{dateRecords.filter((r) => r.status === 'Present').length}</strong></span>
              </div>
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[13px]">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                <span className="text-[var(--text-secondary)]">Absent: <strong className="text-[var(--text-primary)]">{dateRecords.filter((r) => r.status === 'Absent').length}</strong></span>
              </div>
            </div>
          )}
        </div>

        {loadingRecords ? (
          <div className="py-12"><LoadingSpinner size="sm" /></div>
        ) : selectedDate && dateRecords.length > 0 ? (
          <div className="overflow-x-auto rounded-xl border border-[var(--border-color)]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[var(--bg-tertiary)] border-b border-[var(--border-color)]">
                  <th className="px-5 py-3 text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider whitespace-nowrap">Roll No</th>
                  <th className="px-5 py-3 text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider whitespace-nowrap">Name</th>
                  <th className="px-5 py-3 text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider whitespace-nowrap">Department</th>
                  <th className="px-5 py-3 text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider text-center whitespace-nowrap">Status</th>
                </tr>
              </thead>
              <tbody>
                {dateRecords.map((record, idx) => (
                  <tr key={record._id} className="border-b border-[var(--border-color)] last:border-b-0 hover:bg-[var(--hover-bg)] transition-colors">
                    <td className="px-5 py-3.5 text-sm font-medium text-[var(--text-primary)] whitespace-nowrap tabular-nums">{record.studentId?.rollNumber}</td>
                    <td className="px-5 py-3.5 text-sm font-medium text-[var(--text-primary)] whitespace-nowrap">{record.studentId?.name}</td>
                    <td className="px-5 py-3.5 text-sm text-[var(--text-secondary)] whitespace-nowrap">{record.studentId?.department}</td>
                    <td className="px-5 py-3.5 text-center">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium border ${record.status === 'Present' ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20' : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20'}`}>
                        {record.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : selectedDate ? (
          <div className="py-16 flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-color)]">
            <p className="text-sm font-medium text-[var(--text-muted)]">No records found for this date</p>
          </div>
        ) : (
          <div className="py-16 flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-color)]">
            <p className="text-sm font-medium text-[var(--text-muted)]">Select a date to view attendance records</p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
