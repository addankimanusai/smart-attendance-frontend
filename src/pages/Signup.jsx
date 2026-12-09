import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiUser, HiMail, HiLockClosed, HiAcademicCap, HiEye, HiEyeOff, HiIdentification, HiOfficeBuilding, HiCalendar, HiCheckCircle } from 'react-icons/hi';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import API from '../api/axios';

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('student');
  const [rollNumber, setRollNumber] = useState('');
  const [department, setDepartment] = useState('');
  const [year, setYear] = useState('1');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password || !confirmPassword || !department) {
      toast.error('Please fill in all required fields');
      return;
    }
    if (role === 'student' && (!rollNumber || !year)) {
      toast.error('Please fill in student details');
      return;
    }
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9])/.test(password) || password.length < 8) {
      toast.error('Use 8+ characters with uppercase, lowercase, a number, and a symbol');
      return;
    }

    setLoading(true);
    try {
      const response = await API.post('/auth/register', {
        name,
        email,
        password,
        role,
        department,
        rollNumber: role === 'student' ? rollNumber : undefined,
        year: role === 'student' ? Number(year) : undefined,
      });
      setSuccess(true);
      toast.success(response.data.message || 'Registration successful!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "modern-input w-full pl-10 py-2.5";

  if (success) {
    return (
      <div className="auth-bg flex min-h-screen">
        {/* Left Panel - Branding */}
        <div className="auth-brand-panel hidden lg:flex lg:w-[480px] xl:w-[540px] flex-col justify-between p-12 bg-[var(--accent)] relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-16">
              <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <HiAcademicCap className="w-6 h-6 text-white" />
              </div>
              <span className="text-lg font-bold text-white tracking-tight">Smart Attendance</span>
            </div>
            <h2 className="text-4xl font-bold text-white leading-tight tracking-tight mb-4">
              Almost there!
            </h2>
            <p className="text-indigo-200 text-base leading-relaxed max-w-[360px]">
              Your registration has been submitted. An administrator will review your request shortly.
            </p>
          </div>
          <div className="relative z-10">
            <p className="text-indigo-200 text-sm">© {new Date().getFullYear()} Smart Attendance Management System</p>
          </div>
          <div className="absolute top-0 right-0 w-[400px] h-[400px] rounded-full bg-white/5 -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-[300px] h-[300px] rounded-full bg-white/5 translate-y-1/3 -translate-x-1/3" />
        </div>

        <div className="flex-1 flex items-center justify-center p-6 sm:p-8">
          <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="auth-form-panel w-full max-w-[440px]">
            <div className="text-center">
              <div className="w-16 h-16 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <HiCheckCircle className="w-8 h-8" />
              </div>
              <h1 className="text-2xl font-bold text-[var(--text-primary)] mb-3 tracking-tight">Registration Submitted</h1>
              <p className="text-[var(--text-secondary)] mb-8 leading-relaxed text-sm">
                Your account has been created and is currently <strong className="text-amber-600 dark:text-amber-400">PENDING</strong> approval.
                You'll be able to sign in once an administrator reviews your request.
              </p>
              <Link to="/login" className="btn-primary w-full py-2.5 inline-block text-center text-[15px]">
                Return to Sign in
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-bg flex min-h-screen">
      {/* Left Panel - Branding */}
      <div className="auth-brand-panel hidden lg:flex lg:w-[480px] xl:w-[540px] flex-col justify-between p-12 bg-[var(--accent)] relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-16">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <HiAcademicCap className="w-6 h-6 text-white" />
            </div>
            <span className="text-lg font-bold text-white tracking-tight">Smart Attendance</span>
          </div>
          <h2 className="text-4xl font-bold text-white leading-tight tracking-tight mb-4">
            Join the<br />platform today
          </h2>
          <p className="text-indigo-200 text-base leading-relaxed max-w-[360px]">
            Create an account to access the attendance management system. Your registration will be reviewed by an administrator.
          </p>
        </div>
        <div className="relative z-10">
          <p className="text-indigo-200 text-sm">© {new Date().getFullYear()} Smart Attendance Management System</p>
        </div>
        <div className="absolute top-0 right-0 w-[400px] h-[400px] rounded-full bg-white/5 -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] rounded-full bg-white/5 translate-y-1/3 -translate-x-1/3" />
      </div>

      {/* Right Panel - Form */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-8 overflow-y-auto">
        {/* Mobile brand */}
        <motion.div 
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:hidden flex items-center gap-3 mb-8"
        >
          <div className="w-10 h-10 rounded-xl bg-[var(--accent)] flex items-center justify-center">
            <HiAcademicCap className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold text-[var(--text-primary)] tracking-tight">Smart Attendance</span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="auth-form-panel w-full max-w-[460px]"
        >
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight mb-2">Create your account</h1>
            <p className="text-[var(--text-secondary)] text-sm">
              Fill in your details to get started
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Role */}
            <div>
              <label className="block text-[13px] font-medium text-[var(--text-primary)] mb-2">Account type</label>
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-[var(--bg-tertiary)] border border-[var(--border-color)]">
                {['student', 'faculty'].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`py-2 rounded-md text-[13px] font-medium transition-all duration-150 ${
                      role === r
                        ? 'bg-[var(--card-bg)] text-[var(--text-primary)] shadow-sm'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {r === 'faculty' ? 'Faculty Member' : 'Student'}
                  </button>
                ))}
              </div>
            </div>

            {/* Name */}
            <div>
              <label className="block text-[13px] font-medium text-[var(--text-primary)] mb-2">Full name</label>
              <div className="relative">
                <HiUser className="absolute left-3 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[var(--text-muted)]" />
                <input
                  id="signup-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className={inputClass}
                  required
                  maxLength={80}
                  autoComplete="name"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-[13px] font-medium text-[var(--text-primary)] mb-2">Email address</label>
              <div className="relative">
                <HiMail className="absolute left-3 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[var(--text-muted)]" />
                <input
                  id="signup-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={inputClass}
                  required
                  maxLength={254}
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Department */}
            <div>
              <label className="block text-[13px] font-medium text-[var(--text-primary)] mb-2">Department</label>
              <div className="relative">
                <HiOfficeBuilding className="absolute left-3 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[var(--text-muted)]" />
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="modern-input w-full pl-10 py-2.5"
                  required
                >
                  <option value="" disabled>Select Department</option>
                  <option value="Computer Science">Computer Science</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Mechanical">Mechanical</option>
                  <option value="Civil">Civil</option>
                </select>
              </div>
            </div>

            {/* Student Specific Fields */}
            {role === 'student' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="grid grid-cols-2 gap-4"
              >
                <div>
                  <label className="block text-[13px] font-medium text-[var(--text-primary)] mb-2">Roll number</label>
                  <div className="relative">
                    <HiIdentification className="absolute left-3 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[var(--text-muted)]" />
                    <input
                      id="signup-roll"
                      type="text"
                      value={rollNumber}
                      onChange={(e) => setRollNumber(e.target.value)}
                      placeholder="CO2024001"
                      className={inputClass}
                      required={role === 'student'}
                      maxLength={30}
                      autoComplete="off"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-[var(--text-primary)] mb-2">Year</label>
                  <div className="relative">
                    <HiCalendar className="absolute left-3 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[var(--text-muted)]" />
                    <select
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      className="modern-input w-full pl-10 py-2.5"
                      required={role === 'student'}
                    >
                      <option value="1">1st Year</option>
                      <option value="2">2nd Year</option>
                      <option value="3">3rd Year</option>
                      <option value="4">4th Year</option>
                    </select>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Password */}
            <div>
              <label className="block text-[13px] font-medium text-[var(--text-primary)] mb-2">Password</label>
              <div className="relative">
                <HiLockClosed className="absolute left-3 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[var(--text-muted)]" />
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
                  className="modern-input w-full pl-10 pr-10 py-2.5"
                  required
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  aria-describedby="password-requirements"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <HiEyeOff className="w-[18px] h-[18px]" /> : <HiEye className="w-[18px] h-[18px]" />}
                </button>
              </div>
              <p id="password-requirements" className="form-hint">8+ characters, with uppercase, lowercase, number, and symbol.</p>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-[13px] font-medium text-[var(--text-primary)] mb-2">Confirm password</label>
              <div className="relative">
                <HiLockClosed className="absolute left-3 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-[var(--text-muted)]" />
                <input
                  id="signup-confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className={inputClass}
                  required
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                />
              </div>
            </div>

            {/* Submit */}
            <div className="pt-1">
              <button
                id="signup-submit"
                type="submit"
                disabled={loading}
                className="btn-primary w-full py-2.5 text-[15px]"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin inline-block" />
                    Submitting...
                  </span>
                ) : (
                  'Create account'
                )}
              </button>
            </div>
          </form>

          <div className="text-center mt-6">
            <p className="text-sm text-[var(--text-secondary)]">
              Already have an account?{' '}
              <Link to="/login" className="text-[var(--accent)] font-semibold hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
