import { Outlet, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import Sidebar from './Sidebar';

const pageTitles = {
  '/admin': 'Dashboard',
  '/admin/users': 'User Management',
  '/admin/students': 'Students',
  '/admin/attendance': 'Mark Attendance',
  '/admin/reports': 'Reports',
  '/faculty': 'Dashboard',
  '/faculty/attendance': 'Mark Attendance',
  '/faculty/reports': 'Reports',
  '/student': 'Dashboard',
  '/student/profile': 'My Profile',
};

const pageBreadcrumbs = {
  '/admin': ['Admin', 'Dashboard'],
  '/admin/users': ['Admin', 'User Management'],
  '/admin/students': ['Admin', 'Students'],
  '/admin/attendance': ['Admin', 'Mark Attendance'],
  '/admin/reports': ['Admin', 'Reports'],
  '/faculty': ['Faculty', 'Dashboard'],
  '/faculty/attendance': ['Faculty', 'Mark Attendance'],
  '/faculty/reports': ['Faculty', 'Reports'],
  '/student': ['Student', 'Dashboard'],
  '/student/profile': ['Student', 'My Profile'],
};

export default function Layout() {
  const location = useLocation();
  const pageTitle = pageTitles[location.pathname] || 'Dashboard';
  const breadcrumbs = pageBreadcrumbs[location.pathname] || ['Dashboard'];
  const { user } = useAuth();

  return (
    <div className="flex min-h-screen bg-[var(--bg-primary)] transition-colors duration-200">
      <Sidebar />
      <main className="flex-1 min-h-screen overflow-x-hidden">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-20 border-b border-[var(--border-color)] bg-[var(--bg-secondary)]/90 backdrop-blur-xl">
          <div className="max-w-[1440px] mx-auto flex items-center justify-between h-16 px-4 lg:px-8">
            <div className="flex items-center gap-3">
              {/* Mobile spacer for hamburger */}
              <div className="lg:hidden w-10" />
              <nav className="flex items-center gap-1.5 text-sm ml-1 lg:ml-4" aria-label={`${pageTitle} breadcrumb`}>
                {breadcrumbs.map((crumb, i) => (
                  <span key={i} className="flex items-center gap-1.5">
                    {i > 0 && (
                      <svg className="w-3.5 h-3.5 text-[var(--text-muted)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                      </svg>
                    )}
                    <span className={`${i === breadcrumbs.length - 1 ? 'text-[var(--text-primary)] font-semibold' : 'text-[var(--text-muted)] font-medium'}`}>
                      {crumb}
                    </span>
                  </span>
                ))}
              </nav>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--bg-tertiary)] border border-[var(--border-color)]">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_0_3px_rgba(16,185,129,.12)]" />
                <span className="text-xs font-medium text-[var(--text-secondary)]">
                  {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                </span>
              </div>
              {/* User avatar in topbar */}
              <div className="hidden sm:flex items-center gap-2.5 pl-3 border-l border-[var(--border-color)]">
                <div className="w-7 h-7 rounded-full bg-[var(--accent-light)] text-[var(--accent)] flex items-center justify-center flex-shrink-0 text-xs font-bold">
                  {user?.name?.charAt(0)?.toUpperCase()}
                </div>
                <span className="text-[13px] font-medium text-[var(--text-primary)] hidden md:inline">
                  {user?.name}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-4 pt-6 lg:p-8 lg:pt-9">
          <div className="max-w-[1440px] mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
              >
                <Outlet />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}
