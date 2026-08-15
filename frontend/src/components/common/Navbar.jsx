import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import ThemeToggle from './ThemeToggle.jsx';
import api from '../../services/api.js';
import { Bell, Briefcase, Building, ChevronDown, User, CalendarDays, Menu } from 'lucide-react';
import toast from 'react-hot-toast';

const Navbar = ({ onMenuClick }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);
  const [settings, setSettings] = useState(null);

  const fetchSettings = async () => {
    try {
      const { data } = await api.get('/settings');
      setSettings(data);
    } catch (err) {
      console.error('Failed to load settings in Navbar', err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchSettings();
      window.addEventListener('settingsUpdated', fetchSettings);
      return () => window.removeEventListener('settingsUpdated', fetchSettings);
    }
  }, [user]);

  // Fetch notifications
  const fetchNotifications = async () => {
    try {
      const { data } = await api.get('/leaves/notifications?limit=8');
      if (Array.isArray(data)) {
        setNotifications(data);
      } else if (data && Array.isArray(data.notifications)) {
        setNotifications(data.notifications);
      }
    } catch (err) {
      console.error('Failed to load notifications', err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();
      // Poll notifications every 30s as fallback
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  // Click outside to close dropdowns
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifDropdown(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfileDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const markAsRead = async (notifId) => {
    try {
      await api.patch(`/leaves/notifications/${notifId}/read`);
      setNotifications(prev => prev.map(n => n._id === notifId ? { ...n, isRead: true } : n));
    } catch (err) {
      console.error('Failed to update notification', err);
    }
  };

  const handleNotificationClick = async (notif) => {
    if (!notif.isRead) {
      await markAsRead(notif._id);
    }
    setShowNotifDropdown(false);
    if (notif.announcement) {
      const annId = typeof notif.announcement === 'object' ? notif.announcement._id : notif.announcement;
      navigate(`/announcements/${annId}`);
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <header className="sticky top-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 h-16 flex items-center justify-between px-6 transition-colors duration-200 z-20">
      {/* Left: Company Logo / Breadcrumbs */}
      <div className="flex items-center space-x-3">
        <button
          onClick={onMenuClick}
          className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-350 lg:hidden flex items-center justify-center transition"
          aria-label="Open Sidebar"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="bg-primary-500 text-white p-1.5 rounded-lg flex items-center justify-center">
          <CalendarDays className="h-5 w-5" />
        </div>
        <span className="text-sm font-semibold tracking-wide text-slate-500 dark:text-slate-400 hidden sm:inline-block">Employee Management Portal </span>
      </div>

      {/* Center: Company Name & Logo (Centered) */}
      <div className="absolute left-1/2 transform -translate-x-1/2 flex items-center justify-center space-x-2">
        {settings?.companyLogo && (
          <img
            src={settings.companyLogo}
            alt="Logo"
            className="h-7 w-auto object-contain max-w-[60px] hidden xs:block"
            onError={(e) => { e.target.style.display = 'none'; }}
          />
        )}
        <h2 className="text-xs sm:text-base font-extrabold tracking-wide text-slate-800 dark:text-white bg-gradient-to-r from-primary-600 to-sky-500 bg-clip-text text-transparent dark:from-primary-400 dark:to-sky-350 whitespace-nowrap">
          {settings?.companyName || 'GOOGLE ENTERPRISE'}
        </h2>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center space-x-4">
        <ThemeToggle />

        {/* Notifications Dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifDropdown(!showNotifDropdown)}
            className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-all duration-200 relative"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full ring-2 ring-white dark:ring-slate-900">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifDropdown && (
            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-850 rounded-xl border border-slate-200 dark:border-slate-750 shadow-2xl p-2 z-50 glass">
              <div className="flex items-center justify-between px-3 py-2 border-b border-slate-100 dark:border-slate-850">
                <span className="text-sm font-bold text-slate-800 dark:text-white">Notifications</span>
                <span className="text-xs font-semibold text-primary-500 bg-primary-50 dark:bg-primary-950/30 px-2 py-0.5 rounded-full">
                  {unreadCount} new
                </span>
              </div>
              <div className="max-h-64 overflow-y-auto mt-2 space-y-1">
                {notifications.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-6">No notifications yet.</p>
                ) : (
                  notifications.map((notif) => (
                    <div
                      key={notif._id}
                      onClick={() => handleNotificationClick(notif)}
                      className={`p-3 rounded-lg text-left transition-colors duration-150 cursor-pointer ${notif.isRead
                          ? 'hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-500'
                          : 'bg-primary-50/40 dark:bg-primary-950/10 hover:bg-primary-50 dark:hover:bg-primary-950/20 text-slate-800 dark:text-slate-100 font-medium'
                        }`}
                    >
                      <p className="text-xs font-bold">{notif.title}</p>
                      <p className="text-[11px] mt-0.5 leading-tight">{notif.message}</p>
                      <span className="text-[9px] text-slate-400 mt-1 block">
                        {new Date(notif.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))
                )}
              </div>
              <div className="border-t border-slate-100 dark:border-slate-800/60 p-2 text-center">
                <Link
                  to="/notifications"
                  onClick={() => setShowNotifDropdown(false)}
                  className="text-[10px] font-extrabold text-primary-550 dark:text-primary-400 hover:underline tracking-wider uppercase block py-1"
                >
                  View All Notifications
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Profile Card & Info Panel */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => setShowProfileDropdown(!showProfileDropdown)}
            className="flex items-center space-x-2 focus:outline-none"
          >
            <img
              src={user?.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100'}
              alt="Profile"
              className="w-9 h-9 rounded-full object-cover border-2 border-primary-500"
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100';
              }}
            />
            <ChevronDown className="h-4 w-4 text-slate-500" />
          </button>

          {showProfileDropdown && (
            <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-4 z-50 glass">
              <div className="flex flex-col items-center border-b border-slate-100 dark:border-slate-800 pb-3">
                <img
                  src={user?.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100'}
                  alt="Profile"
                  className="w-16 h-16 rounded-full object-cover border border-slate-200 dark:border-slate-700 shadow-md mb-2"
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100';
                  }}
                />
                <h4 className="text-sm font-bold text-slate-800 dark:text-white">
                  {user ? `${user.firstName} ${user.lastName}` : 'Guest'}
                </h4>
                <span className="text-xs bg-primary-50 dark:bg-primary-950/30 text-primary-600 dark:text-primary-400 font-semibold px-2.5 py-0.5 rounded-full mt-1">
                  {user?.role}
                </span>
              </div>
              <div className="py-3 space-y-2.5">
                <div className="flex items-center space-x-2.5 text-xs text-slate-600 dark:text-slate-350">
                  <User className="h-4 w-4 text-slate-400 flex-shrink-0" />
                  <span>ID: <strong className="text-slate-800 dark:text-white">{user?.employeeId || 'N/A'}</strong></span>
                </div>
                <div className="flex items-center space-x-2.5 text-xs text-slate-600 dark:text-slate-350">
                  <Building className="h-4 w-4 text-slate-400 flex-shrink-0" />
                  <span>Dept: <strong className="text-slate-800 dark:text-white">{user?.department?.name || 'N/A'}</strong></span>
                </div>
                <div className="flex items-center space-x-2.5 text-xs text-slate-600 dark:text-slate-350">
                  <Briefcase className="h-4 w-4 text-slate-400 flex-shrink-0" />
                  <span>Job: <strong className="text-slate-800 dark:text-white">{user?.designation || 'N/A'}</strong></span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
