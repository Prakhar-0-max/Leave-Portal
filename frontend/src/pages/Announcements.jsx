import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';
import { 
  Megaphone, 
  Plus, 
  Trash2, 
  Edit, 
  Pin, 
  Paperclip, 
  Calendar, 
  Briefcase, 
  Clock, 
  Eye, 
  Users, 
  Building2, 
  User, 
  X, 
  Save 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const Announcements = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';
  const navigate = useNavigate();

  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  // Lists for Target Dropdowns
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [expiryDate, setExpiryDate] = useState('');
  const [attachmentFile, setAttachmentFile] = useState(null);
  
  // Target audience selection state
  const [targetType, setTargetType] = useState('All'); // 'All', 'Department', 'Employee'
  const [selectedDeptId, setSelectedDeptId] = useState('');
  const [selectedEmpId, setSelectedEmpId] = useState('');

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/announcements');
      setAnnouncements(data);
    } catch (err) {
      toast.error('Failed to load announcements.');
    } finally {
      setLoading(false);
    }
  };

  const fetchMetadata = async () => {
    if (!isAdmin) return;
    try {
      const deptRes = await api.get('/departments');
      setDepartments(deptRes.data.departments || deptRes.data || []);

      const empRes = await api.get('/employees');
      setEmployees(empRes.data.employees || empRes.data || []);
    } catch (err) {
      console.error('Failed to load target metadata', err);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
    fetchMetadata();
  }, []);

  const openCreateModal = () => {
    setIsEditing(false);
    setEditId(null);
    setTitle('');
    setDescription('');
    setPriority('Medium');
    setExpiryDate('');
    setTargetType('All');
    setSelectedDeptId('');
    setSelectedEmpId('');
    setAttachmentFile(null);
    setShowAddModal(true);
  };

  const openEditModal = (ann) => {
    setIsEditing(true);
    setEditId(ann._id);
    setTitle(ann.title);
    setDescription(ann.description);
    setPriority(ann.priority);
    setExpiryDate(ann.expiryDate ? ann.expiryDate.split('T')[0] : '');
    setTargetType(ann.targetAudience?.type || 'All');
    setSelectedDeptId(ann.targetAudience?.departmentId?._id || ann.targetAudience?.departmentId || '');
    setSelectedEmpId(ann.targetAudience?.employeeId?._id || ann.targetAudience?.employeeId || '');
    setAttachmentFile(null);
    setShowAddModal(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      return toast.error('Please fill in the title and description.');
    }

    const payload = new FormData();
    payload.append('title', title);
    payload.append('description', description);
    payload.append('priority', priority);
    if (expiryDate) payload.append('expiryDate', expiryDate);

    // Build targetAudience JSON structure
    const targetAudience = {
      type: targetType,
      departmentId: targetType === 'Department' ? selectedDeptId : null,
      employeeId: targetType === 'Employee' ? selectedEmpId : null
    };
    payload.append('targetAudience', JSON.stringify(targetAudience));

    if (attachmentFile) {
      payload.append('attachment', attachmentFile);
    }

    try {
      if (isEditing) {
        await api.put(`/announcements/${editId}`, payload, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Announcement modified successfully!');
      } else {
        await api.post('/announcements', payload, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Announcement published successfully!');
      }
      setShowAddModal(false);
      fetchAnnouncements();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this announcement? This action also removes associated notifications.')) {
      return;
    }

    try {
      await api.delete(`/announcements/${id}`);
      toast.success('Announcement deleted successfully.');
      fetchAnnouncements();
    } catch (err) {
      toast.error('Failed to delete announcement.');
    }
  };

  const handleTogglePin = async (id) => {
    try {
      const { data } = await api.patch(`/announcements/${id}/pin`);
      toast.success(data.message);
      fetchAnnouncements();
    } catch (err) {
      toast.error('Failed to pin/unpin announcement.');
    }
  };

  const priorityColors = {
    High: 'bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400 border-rose-100 dark:border-rose-900/30',
    Medium: 'bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400 border-amber-100 dark:border-amber-900/30',
    Low: 'bg-slate-50 text-slate-500 dark:bg-slate-800 dark:text-slate-400 border-slate-200 dark:border-slate-700'
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto font-sans">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-4 sm:space-y-0">
        <div className="space-y-1">
          <h1 className="text-xl font-extrabold text-slate-800 dark:text-white flex items-center space-x-2">
            <Megaphone className="h-6 w-6 text-primary-500" />
            <span>Corporate Announcements</span>
          </h1>
          <p className="text-xs text-slate-400">
            {isAdmin 
              ? 'Publish, pin, and manage company-wide corporate updates.' 
              : 'Read the latest company announcements and corporate updates.'}
          </p>
        </div>

        {isAdmin && (
          <button
            onClick={openCreateModal}
            className="bg-primary-550 hover:bg-primary-600 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center space-x-1.5 transition self-start sm:self-auto shadow-lg shadow-primary-500/10"
          >
            <Plus className="h-4 w-4" />
            <span>Add Announcement</span>
          </button>
        )}
      </div>

      {/* Grid of Announcements */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
          <div className="h-48 bg-slate-200 dark:bg-slate-800 rounded-3xl"></div>
          <div className="h-48 bg-slate-200 dark:bg-slate-800 rounded-3xl"></div>
          <div className="h-48 bg-slate-200 dark:bg-slate-800 rounded-3xl"></div>
        </div>
      ) : announcements.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl text-slate-450 space-y-2 max-w-lg mx-auto">
          <Megaphone className="h-10 w-10 mx-auto text-slate-350" />
          <p className="text-xs">No active announcements at the moment.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {announcements.map((ann) => {
            const isHigh = ann.priority === 'High';
            return (
              <div
                key={ann._id}
                onClick={() => navigate(`/announcements/${ann._id}`)}
                className={`group border rounded-3xl p-5 shadow-sm hover:shadow-md hover:scale-[1.01] transition duration-200 flex flex-col justify-between relative cursor-pointer ${
                  ann.isPinned
                    ? 'bg-primary-50/10 border-primary-100/50 dark:bg-primary-950/5 dark:border-primary-900/10'
                    : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800/80'
                }`}
              >
                {/* Pin Badge icon */}
                {ann.isPinned && (
                  <div className="absolute top-4 right-4 text-primary-500" title="Pinned Announcement">
                    <Pin className="h-4 w-4 fill-current rotate-45" />
                  </div>
                )}

                <div className="space-y-4">
                  {/* Priority & attachment tags */}
                  <div className="flex items-center space-x-2">
                    <span className={`inline-flex items-center border text-[9px] font-extrabold px-2.5 py-0.5 rounded-full ${priorityColors[ann.priority]}`}>
                      {ann.priority}
                    </span>
                    {ann.attachment && (
                      <span className="bg-slate-50 text-slate-500 border border-slate-100 dark:bg-slate-850 dark:text-slate-400 dark:border-slate-800 text-[9px] font-extrabold px-2.5 py-0.5 rounded-full flex items-center space-x-0.5">
                        <Paperclip className="h-3 w-3" />
                        <span>Attachment</span>
                      </span>
                    )}
                  </div>

                  {/* Title & Description */}
                  <div className="space-y-1.5">
                    <h3 className="text-sm font-extrabold text-slate-800 dark:text-white leading-snug group-hover:text-primary-500 transition-colors duration-150 pr-4">
                      {ann.title}
                    </h3>
                    <p className="text-xs text-slate-400 dark:text-slate-450 line-clamp-3 leading-relaxed">
                      {ann.description}
                    </p>
                  </div>
                </div>

                {/* Footer Meta */}
                <div className="border-t border-slate-50 dark:border-slate-800/60 pt-4 mt-5 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <img
                      src={ann.createdBy?.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100'}
                      alt="Avatar"
                      className="w-6 h-6 rounded-full object-cover border"
                    />
                    <span className="text-[10px] font-semibold text-slate-400">
                      {ann.createdBy ? `${ann.createdBy.firstName} ${ann.createdBy.lastName}` : 'Admin'}
                    </span>
                  </div>

                  <div className="flex items-center space-x-2 text-[10px] text-slate-400">
                    <span className="flex items-center"><Calendar className="h-3 w-3 mr-0.5" /> {new Date(ann.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                {/* Admin Management Overlay buttons */}
                {isAdmin && (
                  <div 
                    onClick={(e) => e.stopPropagation()} 
                    className="absolute top-4 right-10 flex items-center space-x-1.5 bg-white/95 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl px-2 py-1 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                  >
                    <button
                      onClick={() => handleTogglePin(ann._id)}
                      className={`p-1 rounded text-slate-450 hover:text-primary-500 transition`}
                      title={ann.isPinned ? 'Unpin Announcement' : 'Pin Announcement'}
                    >
                      <Pin className={`h-3.5 w-3.5 ${ann.isPinned ? 'fill-current text-primary-500' : ''}`} />
                    </button>
                    <button
                      onClick={() => openEditModal(ann)}
                      className="p-1 rounded text-slate-450 hover:text-amber-500 transition"
                      title="Edit Announcement"
                    >
                      <Edit className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(ann._id)}
                      className="p-1 rounded text-slate-450 hover:text-rose-500 transition"
                      title="Delete Announcement"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Modal (Admin Only) */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6 glass animate-in fade-in zoom-in-95 duration-205 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <Megaphone className="h-5 w-5 text-primary-500" />
                <h3 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-wider">
                  {isEditing ? 'Modify Announcement' : 'Publish New Announcement'}
                </h3>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block mb-1">Announcement Title *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Quarterly Team Meeting Schedule"
                  className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 focus:border-primary-500 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-white focus:outline-none transition duration-200"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block mb-1">Description / Content *</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Detail the contents of your announcement..."
                  rows={5}
                  className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 focus:border-primary-500 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-white focus:outline-none transition duration-200 resize-none font-medium"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block mb-1">Priority Level</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 focus:border-primary-500 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-white focus:outline-none transition duration-200"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block mb-1">Expiry Date (Optional)</label>
                  <input
                    type="date"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 focus:border-primary-500 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-white focus:outline-none transition duration-200"
                  />
                </div>
              </div>

              {/* Target Audience Selector */}
              <div className="bg-slate-50 dark:bg-slate-800/20 border border-slate-100 dark:border-slate-850 p-4 rounded-2xl space-y-4">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block mb-1.5">Target Audience *</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { type: 'All', icon: Users, label: 'All Staff' },
                      { type: 'Department', icon: Building2, label: 'Department' },
                      { type: 'Employee', icon: User, label: 'Individual' }
                    ].map((target) => {
                      const Icon = target.icon;
                      const isSelected = targetType === target.type;
                      return (
                        <button
                          type="button"
                          key={target.type}
                          onClick={() => setTargetType(target.type)}
                          className={`py-2 px-3 rounded-xl border text-[10px] font-bold transition flex items-center justify-center space-x-1.5 ${
                            isSelected
                              ? 'bg-primary-50 border-primary-500 text-primary-600 dark:bg-primary-950/20'
                              : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50 dark:bg-slate-850 dark:border-slate-850'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                          <span>{target.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {targetType === 'Department' && (
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block mb-1">Select Department</label>
                    <select
                      value={selectedDeptId}
                      onChange={(e) => setSelectedDeptId(e.target.value)}
                      className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-primary-500 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-white focus:outline-none transition"
                      required
                    >
                      <option value="">-- Choose Department --</option>
                      {departments.map((dept) => (
                        <option key={dept._id} value={dept._id}>{dept.name}</option>
                      ))}
                    </select>
                  </div>
                )}

                {targetType === 'Employee' && (
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block mb-1">Select Employee</label>
                    <select
                      value={selectedEmpId}
                      onChange={(e) => setSelectedEmpId(e.target.value)}
                      className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-primary-500 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-white focus:outline-none transition"
                      required
                    >
                      <option value="">-- Choose Employee --</option>
                      {employees.map((emp) => (
                        <option key={emp._id} value={emp._id}>{emp.firstName} {emp.lastName} ({emp.employeeId})</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block mb-1">Upload Attachment (PDF/Image)</label>
                <div className="border border-dashed border-slate-200 dark:border-slate-750 rounded-2xl p-4 flex flex-col items-center justify-center bg-slate-50/50">
                  <input
                    type="file"
                    id="attachment-file"
                    onChange={(e) => setAttachmentFile(e.target.files[0])}
                    className="hidden"
                  />
                  <label htmlFor="attachment-file" className="cursor-pointer text-center space-y-1">
                    <Paperclip className="h-6 w-6 text-slate-400 mx-auto" />
                    <p className="text-[10px] text-slate-400 font-bold uppercase">
                      {attachmentFile ? attachmentFile.name : 'Click to select attachment file'}
                    </p>
                    <p className="text-[9px] text-slate-400">PDF, JPG, JPEG, PNG, WEBP files up to 5MB</p>
                  </label>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-650 dark:text-slate-350 font-bold rounded-xl text-xs transition duration-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary-550 hover:bg-primary-600 text-white font-bold rounded-xl text-xs flex items-center space-x-1 transition duration-200 shadow-lg shadow-primary-500/10"
                >
                  <Save className="h-4 w-4" />
                  <span>{isEditing ? 'Save Changes' : 'Publish'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Announcements;
