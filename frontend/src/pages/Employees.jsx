import React, { useState, useEffect } from 'react';
import api from '../services/api.js';
import { 
  Users, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  X, 
  Mail, 
  Briefcase, 
  Building2, 
  Key, 
  UserCircle2, 
  ChevronLeft, 
  ChevronRight,
  Upload
} from 'lucide-react';
import toast from 'react-hot-toast';

const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  
  // Search & Pagination States
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  // Modal States
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' or 'edit'
  const [activeEmp, setActiveEmp] = useState(null);
  
  // Form fields
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    department: '',
    designation: '',
    role: 'Employee'
  });
  const [profileFile, setProfileFile] = useState(null);
  const [filePreview, setFilePreview] = useState('');

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/employees?page=${page}&limit=8&search=${search}&department=${selectedDept}`);
      setEmployees(data.employees);
      setPages(data.pages);
      setTotal(data.total);
    } catch (err) {
      toast.error('Failed to load employees.');
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const { data } = await api.get('/departments');
      setDepartments(data);
    } catch (err) {
      console.error('Failed to fetch departments list', err);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  useEffect(() => {
    fetchEmployees();
  }, [page, selectedDept]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchEmployees();
  };

  const openAddModal = () => {
    setModalMode('add');
    setActiveEmp(null);
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      department: '',
      designation: '',
      role: 'Employee'
    });
    setProfileFile(null);
    setFilePreview('');
    setShowModal(true);
  };

  const openEditModal = (emp) => {
    setModalMode('edit');
    setActiveEmp(emp);
    setFormData({
      firstName: emp.firstName,
      lastName: emp.lastName,
      email: emp.email,
      password: '', // blank in edit unless changing
      department: emp.department?._id || '',
      designation: emp.designation || '',
      role: emp.role || 'Employee'
    });
    setProfileFile(null);
    setFilePreview(emp.profileImage || '');
    setShowModal(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileFile(file);
      setFilePreview(URL.createObjectURL(file));
    }
  };

  const handleModalSubmit = async (e) => {
    e.preventDefault();
    
    // Validations
    if (!formData.firstName.trim() || !formData.lastName.trim() || !formData.email.trim()) {
      return toast.error('Please enter name and email');
    }
    if (modalMode === 'add' && !formData.password) {
      return toast.error('Password is required for new employees');
    }

    const payload = new FormData();
    payload.append('firstName', formData.firstName);
    payload.append('lastName', formData.lastName);
    payload.append('email', formData.email);
    if (formData.password) payload.append('password', formData.password);
    payload.append('department', formData.department);
    payload.append('designation', formData.designation);
    payload.append('role', formData.role);
    if (profileFile) {
      payload.append('profileImage', profileFile);
    }

    try {
      if (modalMode === 'add') {
        await api.post('/employees', payload, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Employee created successfully!');
      } else {
        await api.put(`/employees/${activeEmp._id}`, payload, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Employee updated successfully!');
      }
      setShowModal(false);
      fetchEmployees();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async (emp) => {
    if (!window.confirm(`Are you sure you want to delete employee ${emp.firstName} ${emp.lastName}? All leave applications will be deleted.`)) {
      return;
    }

    try {
      await api.delete(`/employees/${emp._id}`);
      toast.success('Employee deleted successfully');
      fetchEmployees();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-4 sm:space-y-0">
        <div className="space-y-1">
          <h1 className="text-xl font-extrabold text-slate-800 dark:text-white flex items-center space-x-2">
            <Users className="h-6 w-6 text-primary-500" />
            <span>Employee Directory</span>
          </h1>
          <p className="text-xs text-slate-400">Total: {total} employee accounts managed.</p>
        </div>
        
        <button
          onClick={openAddModal}
          className="bg-primary-550 hover:bg-primary-600 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center space-x-1.5 transition duration-200 self-start sm:self-auto shadow-lg shadow-primary-500/10"
        >
          <Plus className="h-4 w-4" />
          <span>Add Employee</span>
        </button>
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col md:flex-row gap-4">
        <form onSubmit={handleSearchSubmit} className="relative w-full max-w-md">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
            <Search className="h-4 w-4" />
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by ID, name or email..."
            className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 focus:border-primary-500 rounded-xl py-2 pl-9 pr-4 text-xs text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none transition duration-200"
          />
        </form>

        <div className="w-full md:w-48">
          <select
            value={selectedDept}
            onChange={(e) => {
              setSelectedDept(e.target.value);
              setPage(1);
            }}
            className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 focus:border-primary-500 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-white focus:outline-none transition duration-200"
          >
            <option value="">All Departments</option>
            {departments.map(d => (
              <option key={d._id} value={d._id}>{d.name}</option>
            ))}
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
        ) : employees.length === 0 ? (
          <div className="text-center py-16 text-slate-400 space-y-2">
            <Users className="h-10 w-10 mx-auto text-slate-350" />
            <p className="text-xs">No employees found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-50/50 dark:bg-slate-800/10">
                  <th className="py-4 px-6">Employee Details</th>
                  <th className="py-4 px-6">Employee ID</th>
                  <th className="py-4 px-6">Department</th>
                  <th className="py-4 px-6">Designation</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp) => (
                  <tr key={emp._id} className="border-b border-slate-50 dark:border-slate-800/30 text-xs hover:bg-slate-50/40 dark:hover:bg-slate-800/10 transition-colors">
                    <td className="py-4 px-6 flex items-center space-x-3.5">
                      <img
                        src={emp.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100'}
                        alt="Avatar"
                        className="w-10 h-10 rounded-full object-cover border border-slate-100 dark:border-slate-800 shadow-sm"
                        onError={(e) => {
                          e.target.src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100';
                        }}
                      />
                      <div>
                        <p className="font-extrabold text-slate-800 dark:text-white">{emp.firstName} {emp.lastName}</p>
                        <p className="text-[10px] text-slate-450 flex items-center space-x-1 mt-0.5">
                          <Mail className="h-3 w-3" />
                          <span>{emp.email}</span>
                        </p>
                      </div>
                    </td>
                    <td className="py-4 px-6 font-bold text-slate-700 dark:text-slate-350">{emp.employeeId}</td>
                    <td className="py-4 px-6">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {emp.department?.name || 'N/A'}
                      </span>
                    </td>
                    <td className="py-4 px-6 font-semibold text-slate-650 dark:text-slate-400">{emp.designation || 'Staff'}</td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end space-x-2.5">
                        <button
                          onClick={() => openEditModal(emp)}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-primary-500 text-slate-500 hover:text-primary-500 transition duration-200"
                          title="Edit details"
                        >
                          <Edit className="h-4.5 w-4.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(emp)}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-rose-500 text-slate-500 hover:text-rose-500 transition duration-200"
                          title="Delete employee"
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

        {/* Pagination Panel */}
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

      {/* CRUD Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6 glass max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-205">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <UserCircle2 className="h-5 w-5 text-primary-500" />
                <h3 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-wider">
                  {modalMode === 'add' ? 'Create Employee Account' : 'Edit Employee Profile'}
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
              {/* Profile Image Upload Wrapper */}
              <div className="flex items-center space-x-4 p-4 bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-850 rounded-2xl">
                <img
                  src={filePreview || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100'}
                  alt="Preview"
                  className="w-14 h-14 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100';
                  }}
                />
                <div className="space-y-1.5 flex-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Avatar image</label>
                  <label className="cursor-pointer bg-white hover:bg-slate-100 dark:bg-slate-850 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-350 font-bold px-3 py-1.5 rounded-lg text-xs inline-flex items-center space-x-1.5 transition">
                    <Upload className="h-3.5 w-3.5" />
                    <span>Upload image</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Names */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block mb-1">First Name</label>
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    placeholder="John"
                    className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 focus:border-primary-500 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-white focus:outline-none transition duration-200"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block mb-1">Last Name</label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    placeholder="Doe"
                    className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 focus:border-primary-500 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-white focus:outline-none transition duration-200"
                    required
                  />
                </div>
              </div>

              {/* Email / Password */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block mb-1">Corporate Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="johndoe@company.com"
                    className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 focus:border-primary-500 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-white focus:outline-none transition duration-200"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block mb-1">
                    {modalMode === 'add' ? 'Default Password' : 'Change Password (optional)'}
                  </label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder={modalMode === 'add' ? '••••••••' : 'Leave empty to keep same'}
                    className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 focus:border-primary-500 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-white focus:outline-none transition duration-200"
                    required={modalMode === 'add'}
                  />
                </div>
              </div>

              {/* Department & Designation */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block mb-1">Department</label>
                  <select
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 focus:border-primary-500 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-white focus:outline-none transition duration-200"
                  >
                    <option value="">Select Department</option>
                    {departments.map(d => (
                      <option key={d._id} value={d._id}>{d.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block mb-1">Designation</label>
                  <input
                    type="text"
                    value={formData.designation}
                    onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    placeholder="e.g. Lead Designer, HR Analyst"
                    className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 focus:border-primary-500 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-white focus:outline-none transition duration-200"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-650 dark:text-slate-350 font-bold rounded-xl text-xs transition duration-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary-550 hover:bg-primary-600 text-white font-bold rounded-xl text-xs transition duration-200 shadow-lg shadow-primary-500/10"
                >
                  {modalMode === 'add' ? 'Create Account' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Employees;
