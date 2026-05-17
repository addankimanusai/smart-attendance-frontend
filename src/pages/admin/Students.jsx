import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { HiPlus, HiPencil, HiTrash, HiSearch } from 'react-icons/hi';
import API from '../../api/axios';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';

const initialForm = { rollNumber: '', name: '', department: '', year: 1 };

export default function Students() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  const fetchStudents = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await API.get('/students', {
        params: { search, page, limit: 10 },
      });
      setStudents(data.students);
      setTotalPages(data.pages);
    } catch (err) {
      toast.error('Failed to fetch students');
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  // Debounced search
  useEffect(() => {
    setPage(1);
  }, [search]);

  const openAdd = () => {
    setForm(initialForm);
    setEditingId(null);
    setModalOpen(true);
  };

  const openEdit = (student) => {
    setForm({
      rollNumber: student.rollNumber,
      name: student.name,
      department: student.department,
      year: student.year,
    });
    setEditingId(student._id);
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this student?')) return;
    try {
      await API.delete(`/students/${id}`);
      toast.success('Student deleted');
      fetchStudents();
    } catch (err) {
      toast.error('Failed to delete student');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await API.put(`/students/${editingId}`, form);
        toast.success('Student updated');
      } else {
        await API.post('/students', form);
        toast.success('Student added');
      }
      setModalOpen(false);
      fetchStudents();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { key: 'rollNumber', label: 'Roll No' },
    {
      key: 'name',
      label: 'Name',
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[var(--accent-light)] text-[var(--accent)] flex items-center justify-center flex-shrink-0 text-xs font-bold">
            {row.name?.charAt(0)?.toUpperCase()}
          </div>
          <span className="font-medium">{row.name}</span>
        </div>
      ),
    },
    {
      key: 'department',
      label: 'Department',
      render: (row) => (
        <span className="text-[var(--text-secondary)]">{row.department}</span>
      ),
    },
    {
      key: 'year',
      label: 'Year',
      render: (row) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-[var(--bg-tertiary)] text-[var(--text-secondary)] border border-[var(--border-color)]">
          Year {row.year}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex gap-1">
          <button
            onClick={() => openEdit(row)}
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--accent)] hover:bg-[var(--accent-light)] transition-all"
            title="Edit student"
          >
            <HiPencil className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDelete(row._id)}
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-all"
            title="Delete student"
          >
            <HiTrash className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Students
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Manage your student directory
          </p>
        </div>
        <button
          id="add-student-btn"
          onClick={openAdd}
          className="btn-primary gap-2 px-4 py-2"
        >
          <HiPlus className="w-4 h-4" />
          Add Student
        </button>
      </motion.div>

      {/* Search */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="relative max-w-md"
      >
        <HiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[var(--text-muted)]" />
        <input
          id="student-search"
          type="text"
          placeholder="Search by name or roll number..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="modern-input w-full pl-10 py-2.5"
        />
      </motion.div>

      {/* Table */}
      {loading ? (
        <div className="card p-10">
          <LoadingSpinner />
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={students}
          currentPage={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Student' : 'Add New Student'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[13px] font-medium mb-2 text-[var(--text-primary)]">
              Roll Number
            </label>
            <input
              id="student-roll"
              type="text"
              value={form.rollNumber}
              onChange={(e) => setForm({ ...form, rollNumber: e.target.value })}
              className="modern-input w-full py-2.5"
              placeholder="e.g. CO2024001"
              required
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium mb-2 text-[var(--text-primary)]">
              Name
            </label>
            <input
              id="student-name"
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="modern-input w-full py-2.5"
              placeholder="Student full name"
              required
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium mb-2 text-[var(--text-primary)]">
              Department
            </label>
            <select
              id="student-dept"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              className="modern-input w-full py-2.5"
              required
            >
              <option value="">Select Department</option>
              <option value="Computer Science">Computer Science</option>
              <option value="Electronics">Electronics</option>
              <option value="Mechanical">Mechanical</option>
              <option value="Civil">Civil</option>
              <option value="Electrical">Electrical</option>
            </select>
          </div>
          <div>
            <label className="block text-[13px] font-medium mb-2 text-[var(--text-primary)]">
              Year
            </label>
            <select
              id="student-year"
              value={form.year}
              onChange={(e) => setForm({ ...form, year: Number(e.target.value) })}
              className="modern-input w-full py-2.5"
              required
            >
              <option value={1}>1st Year</option>
              <option value={2}>2nd Year</option>
              <option value={3}>3rd Year</option>
              <option value={4}>4th Year</option>
            </select>
          </div>
          <div className="flex gap-3 pt-4 border-t border-[var(--border-color)]">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="btn-secondary flex-1 py-2.5"
            >
              Cancel
            </button>
            <button
              id="student-save"
              type="submit"
              disabled={saving}
              className="btn-primary flex-1 py-2.5"
            >
              {saving ? 'Saving...' : editingId ? 'Update Student' : 'Add Student'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
