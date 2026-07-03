import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';
import { 
  Bell, 
  Search, 
  Check, 
  CheckCheck, 
  Clock, 
  AlertTriangle, 
  Inbox, 
  ChevronLeft, 
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const Notifications = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters & Pagination
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState(''); // '', 'Read', 'Unread', 'High'
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(
        `/leaves/notifications?page=${page}&limit=10&search=${search}&filter=${filter}`
      );
      setNotifications(data.notifications || []);
      setPages(data.pages || 1);
      setTotal(data.total || 0);
    } catch (err) {
      toast.error('Failed to load notifications list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [page, filter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchNotifications();
  };

  const handleMarkRead = async (notifId) => {
    try {
      await api.patch(`/leaves/notifications/${notifId}/read`);
      setNotifications(prev => 
        prev.map(n => n._id === notifId ? { ...n, isRead: true } : n)
      );
      toast.success('Notification marked as read.');
    } catch (err) {
      toast.error('Operation failed.');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.patch('/leaves/notifications/mark-all-read');
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      toast.success('All notifications marked as read.');
    } catch (err) {
      toast.error('Failed to mark all as read.');
    }
  };

  const handleNotifClick = (notif) => {
    if (!notif.isRead) {
      handleMarkRead(notif._id);
    }
    if (notif.announcement) {
      const annId = typeof notif.announcement === 'object' ? notif.announcement._id : notif.announcement;
      navigate(`/announcements/${annId}`);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto font-sans">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-4 sm:space-y-0">
        <div className="space-y-1">
          <h1 className="text-xl font-extrabold text-slate-800 dark:text-white flex items-center space-x-2">
            <Bell className="h-6 w-6 text-primary-500" />
            <span>Corporate Announcements & Notifications</span>
          </h1>
          <p className="text-xs text-slate-400">Stay up to date with the latest corporate updates and system alerts.</p>
        </div>

        {notifications.some(n => !n.isRead) && (
          <button
            onClick={handleMarkAllRead}
            className="border border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-350 font-bold py-2 px-4 rounded-xl text-xs flex items-center space-x-1.5 transition self-start sm:self-auto shadow-sm"
          >
            <CheckCheck className="h-4 w-4" />
            <span>Mark All as Read</span>
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col md:flex-row gap-4">
        <form onSubmit={handleSearchSubmit} className="relative w-full max-w-md">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
            <Search className="h-4 w-4" />
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notifications..."
            className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 focus:border-primary-500 rounded-xl py-2 pl-9 pr-4 text-xs text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none transition duration-200"
          />
        </form>

        <div className="flex flex-wrap gap-2">
          {['', 'Unread', 'Read', 'High'].map((statusFilter) => {
            const label = statusFilter === '' ? 'All' : statusFilter === 'High' ? 'High Priority' : statusFilter;
            return (
              <button
                key={statusFilter}
                onClick={() => {
                  setFilter(statusFilter);
                  setPage(1);
                }}
                className={`py-2 px-4 rounded-xl text-xs font-bold transition duration-200 ${
                  filter === statusFilter
                    ? 'bg-primary-550 text-white shadow-lg shadow-primary-500/15'
                    : 'bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/40 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Notifications List */}
      <div className="space-y-4">
        {loading ? (
          <div className="p-12 space-y-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-sm animate-pulse">
            <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded w-full"></div>
            <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded w-full"></div>
            <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded w-full"></div>
          </div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-sm text-slate-400 space-y-2">
            <Inbox className="h-10 w-10 mx-auto text-slate-350" />
            <p className="text-xs">You don't have any notifications matching this filter.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((notif) => {
              const isHigh = notif.announcement?.priority === 'High';
              return (
                <div
                  key={notif._id}
                  onClick={() => handleNotifClick(notif)}
                  className={`p-4 rounded-2xl border transition-all duration-200 cursor-pointer flex items-start justify-between ${
                    notif.isRead
                      ? 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800/60 hover:bg-slate-50/50'
                      : 'bg-primary-50/30 border-primary-100/50 hover:bg-primary-50/50 dark:bg-primary-950/5 dark:border-primary-900/10'
                  }`}
                >
                  <div className="flex items-start space-x-3.5">
                    <div className={`p-2 rounded-xl mt-0.5 ${
                      isHigh 
                        ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-450' 
                        : notif.isRead 
                          ? 'bg-slate-100 text-slate-400 dark:bg-slate-800' 
                          : 'bg-primary-50 text-primary-500 dark:bg-primary-950/30 dark:text-primary-400'
                    }`}>
                      {isHigh ? <AlertTriangle className="h-4.5 w-4.5" /> : <Bell className="h-4.5 w-4.5" />}
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center space-x-2 flex-wrap">
                        <h3 className={`text-xs ${notif.isRead ? 'font-semibold text-slate-700 dark:text-slate-300' : 'font-extrabold text-slate-900 dark:text-white'}`}>
                          {notif.title}
                        </h3>
                        {isHigh && (
                          <span className="bg-rose-50 text-rose-600 dark:bg-rose-950/20 text-[9px] font-extrabold px-2 py-0.5 rounded-full border border-rose-100 dark:border-rose-900/30">
                            High Priority
                          </span>
                        )}
                        {!notif.isRead && (
                          <span className="w-2 h-2 rounded-full bg-primary-500"></span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-2xl">{notif.message}</p>
                      <div className="flex items-center space-x-3 text-[10px] text-slate-400 pt-0.5">
                        <span className="font-semibold">{notif.sender ? `${notif.sender.firstName} ${notif.sender.lastName}` : 'System'}</span>
                        <span>•</span>
                        <span className="flex items-center"><Clock className="h-3 w-3 mr-1" /> {new Date(notif.createdAt).toLocaleDateString()} {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2" onClick={(e) => e.stopPropagation()}>
                    {notif.announcement && (
                      <button
                        onClick={() => handleNotifClick(notif)}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-primary-500 text-slate-400 hover:text-primary-500 transition"
                        title="View Announcement Details"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </button>
                    )}
                    {!notif.isRead && (
                      <button
                        onClick={() => handleMarkRead(notif._id)}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-emerald-500 text-slate-450 hover:text-emerald-500 transition"
                        title="Mark as read"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {pages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-sm text-xs">
            <span className="text-slate-500">Page {page} of {pages}</span>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setPage(prev => Math.max(prev - 1, 1))}
                disabled={page === 1}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => setPage(prev => Math.min(prev + 1, pages))}
                disabled={page === pages}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;
