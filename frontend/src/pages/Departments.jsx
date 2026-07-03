import React, { useState, useEffect } from 'react';
import api from '../services/api.js';
import { 
  Building2, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  X, 
  FolderEdit, 
  AlertTriangle 
} from 'lucide-react';
import toast from 'react-hot-toast';

const Departments = () => {
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' or 'edit'
  const [activeDept, setActiveDept] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '' });

  const fetchDepartments = async () => {
    try {
      const { data } = await api.get('/departments');
      setDepartments(data);
    } catch (err) {
      toast.error('Failed to load departments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const openAddModal = () => {
    setModalMode('add');
    setActiveDept(null);
    setFormData({ name: '', description: '' });
    setShowModal(true);
  };

  const openEditModal = (dept) => {
    setModalMode('edit');
    setActiveDept(dept);
    setFormData({ name: dept.name, description: dept.description });
    setShowModal(true);
  };

  const handleModalSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return toast.error('Name is required');

    try {
      if (modalMode === 'add') {
        const { data } = await api.post('/departments', formData);
        setDepartments(prev => [...prev, { ...data, employeeCount: 0 }]);
        toast.success('Department created successfully!');
      } else {
        const { data } = await api.put(`/departments/${activeDept._id}`, formData);
        setDepartments(prev => prev.map(d => d._id === activeDept._id ? { ...d, ...data } : d));
        toast.success('Department updated successfully!');
      }
      setShowModal(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (dept) => {
    if (dept.employeeCount > 0) {
      return toast.error(`Cannot delete ${dept.name}. There are still ${dept.employeeCount} employees assigned to it.`);
    }

    if (!window.confirm(`Are you sure you want to delete the ${dept.name} department?`)) {
      return;
    }

    try {
      await api.delete(`/departments/${dept._id}`);
      setDepartments(prev => prev.filter(d => d._id !== dept._id));
      toast.success('Department deleted successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  // Filtered list
  const filtered = departments.filter((d) => 
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-4 sm:space-y-0">
        <div className="space-y-1">
          <h1 className="text-xl font-extrabold text-slate-800 dark:text-white flex items-center space-x-2">
            <Building2 className="h-6 w-6 text-primary-500" />
            <span>Departments Management</span>
          </h1>
          <p className="text-xs text-slate-400">Create, edit, or remove corporate operational units.</p>
        </div>
        
        <button
          onClick={openAddModal}
          className="bg-primary-550 hover:bg-primary-600 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center space-x-1.5 transition duration-200 self-start sm:self-auto shadow-lg shadow-primary-500/10"
        >
          <Plus className="h-4 w-4" />
          <span>Add Department</span>
        </button>
      </div>

      {/* Controls */}
      <div className="flex bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
        <div className="relative w-full max-w-md">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
            <Search className="h-4 w-4" />
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by department name or description..."
            className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 focus:border-primary-500 rounded-xl py-2 pl-9 pr-4 text-xs text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none transition duration-200"
          />
        </div>
      </div>

      {/* Main List Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 space-y-4 animate-pulse">
            <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-full"></div>
            <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-full"></div>
            <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-full"></div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-slate-400 space-y-2">
            <Building2 className="h-10 w-10 mx-auto text-slate-350" />
            <p className="text-xs">No departments found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-50/50 dark:bg-slate-800/10">
                  <th className="py-4 px-6">Department Name</th>
                  <th className="py-4 px-6">Description</th>
                  <th className="py-4 px-6 text-center">Employees Assigned</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((dept) => (
                  <tr key={dept._id} className="border-b border-slate-50 dark:border-slate-800/30 text-xs hover:bg-slate-50/40 dark:hover:bg-slate-800/10 transition-colors">
                    <td className="py-4 px-6 font-bold text-slate-800 dark:text-white">{dept.name}</td>
                    <td className="py-4 px-6 text-slate-500 dark:text-slate-400 max-w-sm truncate">{dept.description || 'No description provided'}</td>
                    <td className="py-4 px-6 text-center">
                      <span className="inline-flex items-center justify-center font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {dept.employeeCount}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end space-x-2.5">
                        <button
                          onClick={() => openEditModal(dept)}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-primary-500 text-slate-500 hover:text-primary-500 transition duration-200"
                          title="Edit department"
                        >
                          <Edit className="h-4.5 w-4.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(dept)}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-rose-500 text-slate-500 hover:text-rose-500 transition duration-200"
                          title="Delete department"
                        >
                          <Trash2 className="h-4.5 w-4.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Overlay */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6 glass animate-in fade-in zoom-in-95 duration-205">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                {modalMode === 'add' ? (
                  <Plus className="h-5 w-5 text-primary-500" />
                ) : (
                  <FolderEdit className="h-5 w-5 text-primary-500" />
                )}
                <h3 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-wider">
                  {modalMode === 'add' ? 'Create Department' : 'Edit Department'}
                </h3>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleModalSubmit} className="space-y-4">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-450 block mb-1.5">Department Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Finance, Support, Engineering"
                  className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 focus:border-primary-500 rounded-xl py-2.5 px-4 text-xs text-slate-800 dark:text-white placeholder-slate-450 focus:outline-none transition duration-200"
                  required
                />
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-450 block mb-1.5">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Short description of department responsibilities..."
                  rows={4}
                  className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 focus:border-primary-500 rounded-xl py-2.5 px-4 text-xs text-slate-800 dark:text-white placeholder-slate-450 focus:outline-none transition duration-200 resize-none"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-650 dark:text-slate-300 font-bold rounded-xl text-xs transition duration-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary-550 hover:bg-primary-600 text-white font-bold rounded-xl text-xs transition duration-200 shadow-lg shadow-primary-500/10"
                >
                  {modalMode === 'add' ? 'Create' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Departments;
