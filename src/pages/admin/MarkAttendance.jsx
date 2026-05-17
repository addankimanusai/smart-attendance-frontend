import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { HiCheck, HiX, HiCalendar, HiCheckCircle } from 'react-icons/hi';
import API from '../../api/axios';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';

export default function MarkAttendance() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendance, setAttendance] = useState({});
  const [existingRecords, setExistingRecords] = useState([]);

  useEffect(() => { fetchStudents(); }, []);
  useEffect(() => { if (date) fetchExistingAttendance(); }, [date]);

  const fetchStudents = async () => {
    try {
      const { data } = await API.get('/students/all');
      setStudents(data);
      const def = {};
      data.forEach((s) => (def[s._id] = 'Present'));
      setAttendance(def);
    } catch (err) { toast.error('Failed to load students'); }
    finally { setLoading(false); }
  };

  const fetchExistingAttendance = async () => {
    try {
      const { data } = await API.get(`/attendance/date/${date}`);
      setExistingRecords(data);
      if (data.length > 0) {
        const existing = {};
        data.forEach((r) => { if (r.studentId) existing[r.studentId._id] = r.status; });
        setAttendance((prev) => {
          const merged = { ...prev };
          Object.keys(existing).forEach((id) => (merged[id] = existing[id]));
          return merged;
        });
      }
    } catch (err) { console.error('Failed to fetch existing attendance'); }
  };

  const toggleStatus = (id) => setAttendance((p) => ({ ...p, [id]: p[id] === 'Present' ? 'Absent' : 'Present' }));
  const markAll = (status) => { const u = {}; students.forEach((s) => (u[s._id] = status)); setAttendance(u); };

  const handleSubmit = async () => {
    setSaving(true);
    try {
      const records = Object.entries(attendance).map(([studentId, status]) => ({ studentId, status }));
      await API.post('/attendance/mark', { date, records });
      toast.success(`Attendance saved for ${records.length} students`);
    } catch (err) { toast.error('Failed to save attendance'); }
    finally { setSaving(false); }
  };

  const presentCount = Object.values(attendance).filter((s) => s === 'Present').length;
  const absentCount = Object.values(attendance).filter((s) => s === 'Absent').length;

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">Mark Attendance</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">Select a date and mark attendance for all students</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="card p-5">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full md:w-auto">
            <div className="relative w-full sm:w-auto">
              <HiCalendar className="absolute left-3 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[var(--text-muted)] pointer-events-none" />
              <input id="attendance-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className="modern-input pl-10 w-full sm:w-auto py-2.5" />
            </div>
            <div className="hidden sm:block w-px h-8 bg-[var(--border-color)]" />
            <div className="flex gap-2">
              <button onClick={() => markAll('Present')} className="px-3 py-2 rounded-lg text-[13px] font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 dark:text-emerald-400 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/20 transition-colors border border-emerald-200 dark:border-emerald-500/20">All Present</button>
              <button onClick={() => markAll('Absent')} className="px-3 py-2 rounded-lg text-[13px] font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 dark:text-rose-400 dark:bg-rose-500/10 dark:hover:bg-rose-500/20 transition-colors border border-rose-200 dark:border-rose-500/20">All Absent</button>
            </div>
          </div>
          <div className="flex gap-3">
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[13px]">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-[var(--text-secondary)]">Present: <strong className="text-[var(--text-primary)] tabular-nums">{presentCount}</strong></span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[13px]">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              <span className="text-[var(--text-secondary)]">Absent: <strong className="text-[var(--text-primary)] tabular-nums">{absentCount}</strong></span>
            </div>
          </div>
        </div>
        {existingRecords.length > 0 && (
          <div className="mt-4 px-4 py-3 rounded-lg bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-700/30">
            <p className="text-[13px] font-medium text-amber-800 dark:text-amber-300 flex items-center gap-2">
              ⚠ Records already exist for this date. Saving will update them.
            </p>
          </div>
        )}
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[var(--bg-tertiary)] border-b border-[var(--border-color)] sticky top-0 z-10">
                <th className="px-5 py-3 text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider whitespace-nowrap bg-[var(--bg-tertiary)]">Roll No</th>
                <th className="px-5 py-3 text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider whitespace-nowrap bg-[var(--bg-tertiary)]">Student</th>
                <th className="px-5 py-3 text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider whitespace-nowrap bg-[var(--bg-tertiary)]">Department</th>
                <th className="px-5 py-3 text-[11px] font-semibold text-[var(--text-muted)] uppercase tracking-wider text-center whitespace-nowrap bg-[var(--bg-tertiary)]">Status</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student, idx) => {
                const isAbsent = attendance[student._id] === 'Absent';
                return (
                  <tr key={student._id} className={`border-b border-[var(--border-color)] last:border-b-0 transition-colors ${isAbsent ? 'bg-rose-50/40 dark:bg-rose-900/5' : 'hover:bg-[var(--hover-bg)]'}`}>
                    <td className="px-5 py-3.5 text-sm font-medium text-[var(--text-primary)] whitespace-nowrap tabular-nums">{student.rollNumber}</td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-full bg-[var(--accent-light)] text-[var(--accent)] flex items-center justify-center flex-shrink-0 text-[11px] font-bold">{student.name?.charAt(0)?.toUpperCase()}</div>
                        <span className="text-sm font-medium text-[var(--text-primary)]">{student.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-sm text-[var(--text-secondary)] whitespace-nowrap">{student.department}</td>
                    <td className="px-5 py-3.5 text-center">
                      <button onClick={() => toggleStatus(student._id)}
                        className={`inline-flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-medium w-[100px] transition-all border ${!isAbsent ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20' : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20'}`}>
                        {!isAbsent ? <><HiCheck className="w-3.5 h-3.5" /> Present</> : <><HiX className="w-3.5 h-3.5" /> Absent</>}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }} className="flex justify-end sticky bottom-6 z-10">
        <button id="save-attendance" onClick={handleSubmit} disabled={saving || students.length === 0} className="btn-primary gap-2 px-6 py-2.5 shadow-lg flex items-center">
          {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin inline-block" /> : <HiCheckCircle className="w-5 h-5" />}
          {saving ? 'Saving...' : 'Save Attendance'}
        </button>
      </motion.div>
    </div>
  );
}
