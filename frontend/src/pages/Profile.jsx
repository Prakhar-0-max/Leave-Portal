import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';
import { 
  UserCircle2, 
  Upload, 
  KeyRound, 
  Briefcase, 
  Building2, 
  User, 
  Mail,
  UserCheck
} from 'lucide-react';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateProfileState } = useAuth();

  // Profile fields
  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [profileFile, setProfileFile] = useState(null);
  const [filePreview, setFilePreview] = useState(user?.profileImage || '');
  const [updatingProfile, setUpdatingProfile] = useState(false);

  // Password fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [updatingPassword, setUpdatingPassword] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileFile(file);
      setFilePreview(URL.createObjectURL(file));
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim()) {
      return toast.error('First and last names are required.');
    }

    setUpdatingProfile(true);
    const formData = new FormData();
    formData.append('firstName', firstName);
    formData.append('lastName', lastName);
    if (profileFile) {
      formData.append('profileImage', profileFile);
    }

    try {
      const { data } = await api.put('/employees/profile/update', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      updateProfileState(data.user);
      toast.success('Profile details updated successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      return toast.error('Please fill in all password fields.');
    }
    if (newPassword !== confirmPassword) {
      return toast.error('New passwords do not match.');
    }
    if (newPassword.length < 6) {
      return toast.error('Password must be at least 6 characters long.');
    }

    setUpdatingPassword(true);
    try {
      const { data } = await api.put('/auth/change-password', {
        currentPassword,
        newPassword
      });
      toast.success(data.message || 'Password changed successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password. Make sure current password is correct.');
    } finally {
      setUpdatingPassword(false);
    }
  };

  return (
    <div className="p-6 space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
        <h1 className="text-xl font-extrabold text-slate-800 dark:text-white flex items-center space-x-2">
          <UserCircle2 className="h-6 w-6 text-primary-500" />
          <span>My Profile Settings</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">Manage your corporate credentials and change security settings.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side: Summary & Quick Details */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm text-center flex flex-col items-center">
            <img
              src={filePreview || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200'}
              alt="Profile"
              className="w-24 h-24 rounded-full object-cover border-4 border-primary-500/20 shadow-md mb-4"
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200';
              }}
            />
            <h3 className="text-base font-extrabold text-slate-800 dark:text-white leading-tight">
              {user ? `${user.firstName} ${user.lastName}` : 'Guest User'}
            </h3>
            <span className="text-xs bg-primary-50 dark:bg-primary-950/30 text-primary-600 dark:text-primary-400 font-bold px-2.5 py-0.5 rounded-full mt-2 inline-block">
              {user?.role}
            </span>

            <div className="w-full border-t border-slate-100 dark:border-slate-800 mt-6 pt-6 text-left space-y-4 text-xs text-slate-650 dark:text-slate-400">
              <div className="flex items-center space-x-3">
                <User className="h-4.5 w-4.5 text-slate-400 flex-shrink-0" />
                <span>Employee ID: <strong className="text-slate-850 dark:text-white">{user?.employeeId}</strong></span>
              </div>
              <div className="flex items-center space-x-3">
                <Mail className="h-4.5 w-4.5 text-slate-400 flex-shrink-0" />
                <span>Email Address: <strong className="text-slate-850 dark:text-white">{user?.email}</strong></span>
              </div>
              <div className="flex items-center space-x-3">
                <Building2 className="h-4.5 w-4.5 text-slate-400 flex-shrink-0" />
                <span>Department: <strong className="text-slate-850 dark:text-white">{user?.department?.name || 'N/A'}</strong></span>
              </div>
              <div className="flex items-center space-x-3">
                <Briefcase className="h-4.5 w-4.5 text-slate-400 flex-shrink-0" />
                <span>Designation: <strong className="text-slate-850 dark:text-white">{user?.designation || 'Staff'}</strong></span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Edit Forms */}
        <div className="lg:col-span-2 space-y-8">
          {/* Edit Profile */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-6">
            <h2 className="text-sm font-bold text-slate-850 dark:text-white uppercase tracking-wider flex items-center space-x-2">
              <UserCheck className="h-5 w-5 text-primary-500" />
              <span>Modify Personal Information</span>
            </h2>
            <form onSubmit={handleProfileSubmit} className="space-y-4">
              <div className="flex items-center space-x-4 p-4 bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-850 rounded-2xl">
                <img
                  src={filePreview || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100'}
                  alt="Preview"
                  className="w-12 h-12 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100';
                  }}
                />
                <div className="space-y-1">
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block mb-1">First Name</label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 focus:border-primary-500 rounded-xl py-2.5 px-4 text-xs text-slate-800 dark:text-white focus:outline-none transition duration-200"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block mb-1">Last Name</label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 focus:border-primary-500 rounded-xl py-2.5 px-4 text-xs text-slate-800 dark:text-white focus:outline-none transition duration-200"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={updatingProfile}
                  className="px-4 py-2.5 bg-primary-550 hover:bg-primary-600 text-white font-bold rounded-xl text-xs transition shadow-lg shadow-primary-500/10 disabled:opacity-55"
                >
                  {updatingProfile ? 'Saving Details...' : 'Save Profile Details'}
                </button>
              </div>
            </form>
          </div>

          {/* Change Password */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-6">
            <h2 className="text-sm font-bold text-slate-850 dark:text-white uppercase tracking-wider flex items-center space-x-2">
              <KeyRound className="h-5 w-5 text-primary-500" />
              <span>Security Password Updates</span>
            </h2>
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block mb-1">Current Password</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 focus:border-primary-500 rounded-xl py-2.5 px-4 text-xs text-slate-800 dark:text-white focus:outline-none transition duration-200"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block mb-1">New Password</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 focus:border-primary-500 rounded-xl py-2.5 px-4 text-xs text-slate-800 dark:text-white focus:outline-none transition duration-200"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block mb-1">Confirm New Password</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 focus:border-primary-500 rounded-xl py-2.5 px-4 text-xs text-slate-800 dark:text-white focus:outline-none transition duration-200"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={updatingPassword}
                  className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white dark:text-slate-100 font-bold rounded-xl text-xs transition disabled:opacity-55"
                >
                  {updatingPassword ? 'Changing Password...' : 'Change Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
