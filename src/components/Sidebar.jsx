import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HiHome,
  HiUserGroup,
  HiClipboardCheck,
  HiChartBar,
  HiLogout,
  HiMenuAlt3,
  HiX,
  HiSun,
  HiMoon,
  HiAcademicCap,
  HiUser,
} from 'react-icons/hi';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const adminLinks = [
  { to: '/admin', icon: HiHome, label: 'Dashboard', end: true },
  { to: '/admin/users', icon: HiUserGroup, label: 'User Management' },
  { to: '/admin/students', icon: HiUserGroup, label: 'Students' },
  { to: '/admin/attendance', icon: HiClipboardCheck, label: 'Mark Attendance' },
  { to: '/admin/reports', icon: HiChartBar, label: 'Reports' },
];

const facultyLinks = [
  { to: '/faculty', icon: HiHome, label: 'Dashboard', end: true },
  { to: '/faculty/attendance', icon: HiClipboardCheck, label: 'Mark Attendance' },
  { to: '/faculty/reports', icon: HiChartBar, label: 'Reports' },
];

const studentLinks = [
  { to: '/student', icon: HiHome, label: 'Dashboard', end: true },
  { to: '/student/profile', icon: HiUser, label: 'My Profile' },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const navigate = useNavigate();

  let links = studentLinks;
  if (user?.role === 'admin') links = adminLinks;
  if (user?.role === 'faculty') links = facultyLinks;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo / Header */}
      <div className="h-14 px-5 flex items-center gap-3 border-b border-[var(--sidebar-border)] flex-shrink-0">
        <div className="w-8 h-8 rounded-lg bg-[var(--accent)] flex items-center justify-center flex-shrink-0">
          <HiAcademicCap className="w-[18px] h-[18px] text-white" />
        </div>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.15 }}
            className="overflow-hidden whitespace-nowrap"
          >
            <h1 className="text-[14px] font-semibold tracking-tight text-[var(--text-primary)]">
              Smart Attendance
            </h1>
          </motion.div>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 py-4 px-3 space-y-0.5 overflow-y-auto">
        <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-widest text-[var(--text-muted)]">
          {!collapsed && 'Navigation'}
        </p>
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `group relative flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-all duration-150 ${
                isActive
                  ? 'text-[var(--accent)] bg-[var(--accent-light)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--hover-bg)] hover:text-[var(--text-primary)]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-[var(--accent)]"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <link.icon className={`w-[18px] h-[18px] flex-shrink-0 transition-colors ${
                  isActive ? 'text-[var(--accent)]' : 'text-[var(--text-muted)] group-hover:text-[var(--text-secondary)]'
                }`} />
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="whitespace-nowrap"
                  >
                    {link.label}
                  </motion.span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom Section */}
      <div className="p-3 space-y-1 border-t border-[var(--sidebar-border)] flex-shrink-0">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium text-[var(--text-secondary)] hover:bg-[var(--hover-bg)] hover:text-[var(--text-primary)] transition-all duration-150"
        >
          {darkMode ? (
            <HiSun className="w-[18px] h-[18px] text-amber-500" />
          ) : (
            <HiMoon className="w-[18px] h-[18px] text-[var(--text-muted)]" />
          )}
          {!collapsed && <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>}
        </button>

        {/* User Info */}
        {!collapsed && (
          <div className="px-3 py-2.5 rounded-lg bg-[var(--bg-tertiary)] flex items-center gap-3 mt-1">
            <div className="w-8 h-8 rounded-full bg-[var(--accent-light)] text-[var(--accent)] flex items-center justify-center flex-shrink-0 text-xs font-bold">
              {user?.name?.charAt(0)?.toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-medium truncate text-[var(--text-primary)] leading-tight">
                {user?.name}
              </p>
              <p className="text-[11px] capitalize text-[var(--text-muted)] leading-tight mt-0.5">
                {user?.role}
              </p>
            </div>
          </div>
        )}

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="group w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium text-[var(--text-secondary)] hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 dark:hover:text-rose-400 transition-all duration-150"
        >
          <HiLogout className="w-[18px] h-[18px]" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 68 : 256 }}
        transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1.0] }}
        className="app-sidebar hidden lg:flex flex-col fixed left-0 top-0 h-screen z-30 bg-[var(--sidebar-bg)] border-r border-[var(--sidebar-border)]"
      >
        {sidebarContent}

        {/* Collapse Toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-5 w-6 h-6 rounded-full flex items-center justify-center bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-muted)] hover:text-[var(--text-primary)] shadow-sm transition-colors z-40"
        >
          <motion.div
            animate={{ rotate: collapsed ? 180 : 0 }}
            transition={{ duration: 0.15 }}
          >
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </motion.div>
        </button>
      </motion.aside>

      {/* Mobile Toggle Button */}
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed top-3 left-4 z-40 p-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-[var(--text-primary)] shadow-sm"
      >
        <HiMenuAlt3 className="w-5 h-5" />
      </button>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={() => setMobileOpen(false)}
              className="lg:hidden fixed inset-0 bg-[#0F172A]/40 backdrop-blur-sm z-40"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 350 }}
              className="app-sidebar lg:hidden fixed left-0 top-0 h-screen w-[256px] z-50 bg-[var(--sidebar-bg)] border-r border-[var(--sidebar-border)] shadow-xl"
            >
              <button
                onClick={() => setMobileOpen(false)}
                className="absolute top-3.5 right-3.5 p-1.5 rounded-lg text-[var(--text-muted)] hover:bg-[var(--hover-bg)] hover:text-[var(--text-primary)] transition-colors"
              >
                <HiX className="w-5 h-5" />
              </button>
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Spacer for desktop */}
      <div
        className="hidden lg:block flex-shrink-0 transition-all duration-200"
        style={{ width: collapsed ? 68 : 256 }}
      />
    </>
  );
}
