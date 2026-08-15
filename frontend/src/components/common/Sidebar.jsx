import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  LayoutDashboard,
  Users,
  Building2,
  CalendarDays,
  FileSpreadsheet,
  UserCircle2,
  LogOut,
  Settings,
  Megaphone
} from 'lucide-react';

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const isAdmin = user?.role === 'Admin';

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    ...(isAdmin ? [
      { name: 'Employees', path: '/employees', icon: Users },
      { name: 'Departments', path: '/departments', icon: Building2 },
    ] : []),
    { name: 'Leaves', path: '/leaves', icon: CalendarDays },
    { name: 'Announcements', path: '/announcements', icon: Megaphone },
    ...(isAdmin ? [
      { name: 'Reports', path: '/reports', icon: FileSpreadsheet },
      { name: 'Settings', path: '/settings', icon: Settings },
    ] : []),
    { name: 'Profile', path: '/profile', icon: UserCircle2 },
  ];

  return (
    <aside className={`fixed inset-y-0 left-0 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col h-screen transition-transform duration-300 ease-in-out z-50 lg:sticky lg:top-0 lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      {/* Sidebar Header */}
      <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center space-x-3">
        <div className="bg-primary-500 text-white p-2 rounded-lg">
          <CalendarDays className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-base font-bold text-slate-800 dark:text-white leading-tight">LeavePortal</h1>
          <span className="text-xs text-slate-400 font-medium">Enterprise HR</span>
        </div>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.path}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200 ${isActive
                  ? 'bg-primary-550 text-white shadow-lg shadow-primary-500/20 dark:shadow-primary-500/10'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                }`
              }
            >
              <Icon className="h-5 w-5 flex-shrink-0" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* User Card & Logout */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800">
        <div className="flex items-center space-x-3 p-2 mb-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
          <img
            src={user?.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100'}
            alt="Profile"
            className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-700"
            onError={(e) => {
              e.target.src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100';
            }}
          />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-slate-800 dark:text-white truncate">
              {user ? `${user.firstName} ${user.lastName}` : 'Guest User'}
            </p>
            <p className="text-[10px] text-slate-400 font-medium truncate">{user?.designation || 'Staff'}</p>
          </div>
        </div>

        <button
          onClick={() => {
            onClose();
            logout();
          }}
          className="flex items-center space-x-3 w-full px-4 py-2.5 rounded-xl font-medium text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all duration-200"
        >
          <LogOut className="h-5 w-5" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
