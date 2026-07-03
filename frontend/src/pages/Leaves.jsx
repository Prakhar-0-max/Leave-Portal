import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';
import { 
  CalendarDays, 
  Plus, 
  Search, 
  Clock, 
  CheckCircle, 
  XCircle, 
  X, 
  Edit, 
  Trash2, 
  ClipboardList,
  Eye,
  CalendarCheck
} from 'lucide-react';
import toast from 'react-hot-toast';

const Leaves = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';

  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters & Pagination
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);

  // Modals
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [showProcessModal, setShowProcessModal] = useState(false);
  
  // Apply Form Data
  const [applyData, setApplyData] = useState({
    leaveType: 'Casual',
    startDate: '',
    endDate: '',
    reason: ''
  });

  // Editing Pending Leave
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);

  // Process Form Data (Admin)
  const [activeLeave, setActiveLeave] = useState(null);
  const [processData, setProcessData] = useState({
    status: 'Approved',
    adminComment: ''
  });

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      const url = `/leaves?page=${page}&limit=10&status=${selectedStatus}&leaveType=${selectedType}&search=${search}`;
      const { data } = await api.get(url);
      setLeaves(data.leaves);
      setPages(data.pages);
      setTotal(data.total);
    } catch (err) {
      toast.error('Failed to load leave requests.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, [page, selectedType, selectedStatus]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchLeaves();
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    
    if (!applyData.startDate || !applyData.endDate || !applyData.reason.trim()) {
      return toast.error('Please fill in all fields.');
    }

    try {
      if (isEditing) {
        // Edit pending leave
        const { data } = await api.put(`/leaves/${editId}`, applyData);
        toast.success(data.message || 'Leave request updated successfully!');
      } else {
        // Apply for new leave
        const { data } = await api.post('/leaves', applyData);
        toast.success(data.message || 'Leave applied successfully!');
      }
      
      setShowApplyModal(false);
      setIsEditing(false);
      setEditId(null);
      fetchLeaves();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed. Check leave balance.');
    }
  };

  const openEditModal = (leave) => {
    setIsEditing(true);
    setEditId(leave._id);
    
    // Format dates to YYYY-MM-DD
    const formatDate = (dateStr) => {
      const d = new Date(dateStr);
      return d.toISOString().split('T')[0];
    };

    setApplyData({
      leaveType: leave.leaveType,
      startDate: formatDate(leave.startDate),
      endDate: formatDate(leave.endDate),
      reason: leave.reason
    });
    setShowApplyModal(true);
  };

  const handleDelete = async (leaveId) => {
    if (!window.confirm('Are you sure you want to cancel this pending leave request?')) {
      return;
    }

    try {
      await api.delete(`/leaves/${leaveId}`);
      toast.success('Leave request cancelled successfully.');
      fetchLeaves();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cancellation failed');
    }
  };

  const openProcessModal = (leave) => {
    setActiveLeave(leave);
    setProcessData({
      status: leave.status === 'Pending' ? 'Approved' : leave.status,
      adminComment: leave.adminComment || ''
    });
    setShowProcessModal(true);
  };

  const handleProcessSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.patch(`/leaves/${activeLeave._id}/approve-reject`, processData);
      toast.success(`Leave request ${processData.status.toLowerCase()} successfully!`);
      setShowProcessModal(false);
      fetchLeaves();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to process request');
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-4 sm:space-y-0">
        <div className="space-y-1">
          <h1 className="text-xl font-extrabold text-slate-800 dark:text-white flex items-center space-x-2">
            <CalendarDays className="h-6 w-6 text-primary-500" />
            <span>Leave Requests</span>
          </h1>
          <p className="text-xs text-slate-400">
            {isAdmin 
              ? 'Review, approve or reject corporate employee leave requests.' 
              : 'Submit leaves and monitor status/balances.'}
          </p>
        </div>

        {!isAdmin && (
          <button
            onClick={() => {
              setIsEditing(false);
              setApplyData({ leaveType: 'Casual', startDate: '', endDate: '', reason: '' });
              setShowApplyModal(true);
            }}
            className="bg-primary-550 hover:bg-primary-600 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center space-x-1.5 transition duration-200 self-start sm:self-auto shadow-lg shadow-primary-500/10"
          >
            <Plus className="h-4 w-4" />
            <span>Apply Leave</span>
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col md:flex-row gap-4">
        {isAdmin && (
          <form onSubmit={handleSearchSubmit} className="relative w-full max-w-md">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
              <Search className="h-4 w-4" />
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by Employee ID or Name..."
              className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 focus:border-primary-500 rounded-xl py-2 pl-9 pr-4 text-xs text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none transition duration-200"
            />
          </form>
        )}

        <div className="w-full md:w-44">
          <select
            value={selectedType}
            onChange={(e) => {
              setSelectedType(e.target.value);
              setPage(1);
            }}
            className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 focus:border-primary-500 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-white focus:outline-none transition duration-200"
          >
            <option value="">All Leave Types</option>
            <option value="Casual">Casual</option>
            <option value="Sick">Sick</option>
            <option value="Earned">Earned</option>
            <option value="Work From Home">Work From Home</option>
            <option value="Half Day">Half Day</option>
          </select>
        </div>

        <div className="w-full md:w-44">
          <select
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value);
              setPage(1);
            }}
            className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 focus:border-primary-500 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-white focus:outline-none transition duration-200"
          >
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 space-y-4 animate-pulse">
            <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-full"></div>
            <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-full"></div>
            <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-full"></div>
          </div>
        ) : leaves.length === 0 ? (
          <div className="text-center py-16 text-slate-400 space-y-2">
            <ClipboardList className="h-10 w-10 mx-auto text-slate-350" />
            <p className="text-xs">No leave requests found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse font-sans">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-50/50 dark:bg-slate-800/10">
                  {isAdmin && <th className="py-4 px-6">Employee</th>}
                  <th className="py-4 px-6">Leave Type</th>
                  <th className="py-4 px-6">Duration</th>
                  <th className="py-4 px-6">Dates</th>
                  <th className="py-4 px-6">Reason</th>
                  <th className="py-4 px-6 text-center">Status</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {leaves.map((leave) => {
                  const statusColors = {
                    Pending: 'bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400 border-amber-100 dark:border-amber-900/30',
                    Approved: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/30',
                    Rejected: 'bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400 border-rose-100 dark:border-rose-900/30'
                  };
                  return (
                    <tr key={leave._id} className="border-b border-slate-50 dark:border-slate-800/30 text-xs hover:bg-slate-50/40 dark:hover:bg-slate-800/10 transition-colors">
                      {isAdmin && (
                        <td className="py-4 px-6 flex items-center space-x-3">
                          <img
                            src={leave.employee?.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100'}
                            alt="Avatar"
                            className="w-9 h-9 rounded-full object-cover shadow-sm border border-slate-100 dark:border-slate-800"
                            onError={(e) => {
                              e.target.src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100';
                            }}
                          />
                          <div>
                            <p className="font-extrabold text-slate-800 dark:text-white">
                              {leave.employee ? `${leave.employee.firstName} ${leave.employee.lastName}` : 'Deleted User'}
                            </p>
                            <span className="text-[10px] text-slate-400">{leave.employee?.employeeId || 'N/A'}</span>
                          </div>
                        </td>
                      )}
                      <td className="py-4 px-6 font-bold text-slate-800 dark:text-white">{leave.leaveType}</td>
                      <td className="py-4 px-6 font-semibold text-slate-650 dark:text-slate-450">{leave.duration} days</td>
                      <td className="py-4 px-6 text-slate-500 dark:text-slate-400">
                        {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                      </td>
                      <td className="py-4 px-6 max-w-xs truncate text-slate-500 dark:text-slate-400" title={leave.reason}>
                        {leave.reason}
                        {leave.adminComment && (
                          <div className="text-[10px] text-slate-400 font-semibold italic mt-0.5">
                            HR Comment: "{leave.adminComment}"
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-6 text-center">
                        <span className={`inline-flex items-center border text-[10px] font-bold px-2.5 py-0.5 rounded-full ${statusColors[leave.status]}`}>
                          {leave.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          {isAdmin ? (
                            <button
                              onClick={() => openProcessModal(leave)}
                              className={`font-bold px-3 py-1.5 rounded-lg text-[10px] transition shadow text-white ${
                                leave.status === 'Pending'
                                  ? 'bg-primary-550 hover:bg-primary-600 shadow-primary-500/10'
                                  : 'bg-slate-500 hover:bg-slate-600 shadow-slate-550/10'
                              }`}
                            >
                              {leave.status === 'Pending' ? 'Review Request' : 'Edit Decision'}
                            </button>
                          ) : (
                            leave.status === 'Pending' ? (
                              <div className="flex items-center space-x-1.5">
                                <button
                                  onClick={() => openEditModal(leave)}
                                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-primary-500 text-slate-500 hover:text-primary-500 transition duration-200"
                                  title="Edit application"
                                >
                                  <Edit className="h-4.5 w-4.5" />
                                </button>
                                <button
                                  onClick={() => handleDelete(leave._id)}
                                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-rose-500 text-slate-500 hover:text-rose-500 transition duration-200"
                                  title="Cancel application"
                                >
                                  <Trash2 className="h-4.5 w-4.5" />
                                </button>
                              </div>
                            ) : (
                              <span className="text-[10px] text-slate-450 italic">Decision Made</span>
                            )
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pages > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/20 dark:bg-slate-800/10 text-xs">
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

      {/* Apply Leave Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6 glass animate-in fade-in zoom-in-95 duration-205">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <CalendarCheck className="h-5 w-5 text-primary-500" />
                <h3 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-wider">
                  {isEditing ? 'Modify Leave Request' : 'Apply for Leave'}
                </h3>
              </div>
              <button
                onClick={() => setShowApplyModal(false)}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleApplySubmit} className="space-y-4">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block mb-1">Leave Type</label>
                <select
                  value={applyData.leaveType}
                  onChange={(e) => setApplyData({ ...applyData, leaveType: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 focus:border-primary-500 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-white focus:outline-none transition duration-200"
                >
                  <option value="Casual">Casual</option>
                  <option value="Sick">Sick</option>
                  <option value="Earned">Earned</option>
                  <option value="Work From Home">Work From Home</option>
                  <option value="Half Day">Half Day</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block mb-1">Start Date</label>
                  <input
                    type="date"
                    value={applyData.startDate}
                    onChange={(e) => setApplyData({ ...applyData, startDate: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 focus:border-primary-500 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-white focus:outline-none transition duration-200"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block mb-1">End Date</label>
                  <input
                    type="date"
                    value={applyData.endDate}
                    onChange={(e) => setApplyData({ ...applyData, endDate: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 focus:border-primary-500 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-white focus:outline-none transition duration-200"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block mb-1">Reason</label>
                <textarea
                  value={applyData.reason}
                  onChange={(e) => setApplyData({ ...applyData, reason: e.target.value })}
                  placeholder="Detail the reason for your leave request..."
                  rows={4}
                  className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 focus:border-primary-500 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-white focus:outline-none transition duration-200 resize-none"
                  required
                />
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowApplyModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-650 dark:text-slate-350 font-bold rounded-xl text-xs transition duration-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary-550 hover:bg-primary-600 text-white font-bold rounded-xl text-xs transition duration-200 shadow-lg shadow-primary-500/10"
                >
                  {isEditing ? 'Modify Request' : 'Apply'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Process Leave Modal (Admin Only) */}
      {showProcessModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6 glass animate-in fade-in zoom-in-95 duration-205">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <Eye className="h-5 w-5 text-primary-500" />
                <h3 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-wider">
                  Review Leave Request
                </h3>
              </div>
              <button
                onClick={() => setShowProcessModal(false)}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3.5 bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400 font-semibold">Employee:</span>
                <span className="font-bold text-slate-800 dark:text-white">{activeLeave?.employee?.firstName} {activeLeave?.employee?.lastName} ({activeLeave?.employee?.employeeId})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-semibold">Leave Type:</span>
                <span className="font-bold text-slate-800 dark:text-white">{activeLeave?.leaveType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-semibold">Duration:</span>
                <span className="font-bold text-slate-800 dark:text-white">{activeLeave?.duration} days</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-semibold">Dates:</span>
                <span className="font-bold text-slate-800 dark:text-white">{new Date(activeLeave?.startDate).toLocaleDateString()} to {new Date(activeLeave?.endDate).toLocaleDateString()}</span>
              </div>
              <div className="border-t border-slate-200 dark:border-slate-750 pt-2.5">
                <span className="text-slate-400 font-semibold block mb-1">Reason:</span>
                <p className="text-slate-700 dark:text-slate-350 leading-relaxed font-medium italic">"{activeLeave?.reason}"</p>
              </div>
            </div>

            <form onSubmit={handleProcessSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block mb-1">Decision</label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setProcessData({ ...processData, status: 'Approved' })}
                    className={`py-2.5 px-4 rounded-xl text-xs font-bold border transition ${
                      processData.status === 'Approved'
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-600 dark:bg-emerald-950/20'
                        : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50 dark:bg-slate-850 dark:border-slate-850 dark:hover:bg-slate-800'
                    }`}
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => setProcessData({ ...processData, status: 'Rejected' })}
                    className={`py-2.5 px-4 rounded-xl text-xs font-bold border transition ${
                      processData.status === 'Rejected'
                        ? 'bg-rose-50 border-rose-500 text-rose-600 dark:bg-rose-950/20'
                        : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50 dark:bg-slate-850 dark:border-slate-850 dark:hover:bg-slate-800'
                    }`}
                  >
                    Reject
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block mb-1">HR Comments</label>
                <textarea
                  value={processData.adminComment}
                  onChange={(e) => setProcessData({ ...processData, adminComment: e.target.value })}
                  placeholder="Explain details of approval or grounds of rejection..."
                  rows={3}
                  className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 focus:border-primary-500 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-white focus:outline-none transition duration-200 resize-none"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowProcessModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-650 dark:text-slate-350 font-bold rounded-xl text-xs transition duration-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`px-4 py-2 text-white font-bold rounded-xl text-xs transition duration-200 shadow-lg ${
                    processData.status === 'Approved' 
                      ? 'bg-emerald-555 hover:bg-emerald-600 bg-emerald-600 shadow-emerald-500/10' 
                      : 'bg-rose-555 hover:bg-rose-600 bg-rose-600 shadow-rose-500/10'
                  }`}
                >
                  Submit Decision
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Leaves;
