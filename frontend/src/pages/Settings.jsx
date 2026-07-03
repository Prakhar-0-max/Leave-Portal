import React, { useState, useEffect } from 'react';
import api from '../services/api.js';
import { 
  Settings as SettingsIcon, 
  Building2, 
  Clock, 
  Mail, 
  Phone, 
  MapPin, 
  Globe, 
  Upload, 
  Save, 
  CheckSquare, 
  Square 
} from 'lucide-react';
import toast from 'react-hot-toast';

const Settings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form states
  const [companyName, setCompanyName] = useState('');
  const [companyEmail, setCompanyEmail] = useState('');
  const [companyPhone, setCompanyPhone] = useState('');
  const [companyAddress, setCompanyAddress] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');
  
  const [officeStartTime, setOfficeStartTime] = useState('');
  const [officeEndTime, setOfficeEndTime] = useState('');
  const [lunchBreakTime, setLunchBreakTime] = useState('');
  
  const [workingDays, setWorkingDays] = useState([]);
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState('');

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  const fetchSettings = async () => {
    try {
      const { data } = await api.get('/settings');
      setCompanyName(data.companyName || '');
      setCompanyEmail(data.companyEmail || '');
      setCompanyPhone(data.companyPhone || '');
      setCompanyAddress(data.companyAddress || '');
      setCompanyWebsite(data.companyWebsite || '');
      setOfficeStartTime(data.officeStartTime || '');
      setOfficeEndTime(data.officeEndTime || '');
      setLunchBreakTime(data.lunchBreakTime || '');
      setWorkingDays(data.workingDays || []);
      setLogoPreview(data.companyLogo || '');
    } catch (err) {
      toast.error('Failed to load portal settings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleDayToggle = (day) => {
    setWorkingDays((prev) => 
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!companyName.trim()) return toast.error('Company Name is required.');

    setSaving(true);
    const payload = new FormData();
    payload.append('companyName', companyName);
    payload.append('companyEmail', companyEmail);
    payload.append('companyPhone', companyPhone);
    payload.append('companyAddress', companyAddress);
    payload.append('companyWebsite', companyWebsite);
    payload.append('officeStartTime', officeStartTime);
    payload.append('officeEndTime', officeEndTime);
    payload.append('lunchBreakTime', lunchBreakTime);
    payload.append('workingDays', JSON.stringify(workingDays));
    
    if (logoFile) {
      payload.append('companyLogo', logoFile);
    }

    try {
      await api.put('/settings', payload, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Corporate settings updated successfully!');
      // Force trigger refresh of logo/name on Navbar
      window.dispatchEvent(new Event('settingsUpdated'));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 space-y-6 animate-pulse">
        <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-1/4"></div>
        <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-3xl"></div>
        <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-3xl"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8 max-w-5xl mx-auto font-sans">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-xl font-extrabold text-slate-800 dark:text-white flex items-center space-x-2">
            <SettingsIcon className="h-6 w-6 text-primary-500" />
            <span>Portal Settings</span>
          </h1>
          <p className="text-xs text-slate-400">Configure global company profile details and working hours.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Section 1: Company Profile */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-6">
          <h2 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider flex items-center space-x-2">
            <Building2 className="h-5 w-5 text-primary-500" />
            <span>Company Profile</span>
          </h2>

          <div className="flex flex-col sm:flex-row items-center sm:space-x-6 p-4 bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 rounded-2xl">
            <div className="relative h-16 w-32 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl overflow-hidden flex items-center justify-center p-2 mb-4 sm:mb-0">
              {logoPreview ? (
                <img src={logoPreview} alt="Company Logo" className="max-h-full max-w-full object-contain" />
              ) : (
                <span className="text-[10px] text-slate-400 font-bold uppercase">No Logo</span>
              )}
            </div>
            <div className="space-y-1.5 text-center sm:text-left flex-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Company Logo Banner</label>
              <label className="cursor-pointer bg-white hover:bg-slate-100 dark:bg-slate-850 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-350 font-bold px-3 py-1.5 rounded-lg text-xs inline-flex items-center space-x-1.5 transition">
                <Upload className="h-3.5 w-3.5" />
                <span>Upload Logo Image</span>
                <input type="file" accept="image/*" onChange={handleLogoChange} className="hidden" />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block mb-1">Company Name *</label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. Google Enterprise"
                className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 focus:border-primary-500 rounded-xl py-2.5 px-4 text-xs text-slate-800 dark:text-white focus:outline-none transition duration-200"
                required
              />
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block mb-1">Website URL</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <Globe className="h-4 w-4" />
                </span>
                <input
                  type="url"
                  value={companyWebsite}
                  onChange={(e) => setCompanyWebsite(e.target.value)}
                  placeholder="https://google.com"
                  className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 focus:border-primary-500 rounded-xl py-2.5 pl-9 pr-4 text-xs text-slate-800 dark:text-white focus:outline-none transition duration-200"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block mb-1">Corporate Email</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <Mail className="h-4 w-4" />
                </span>
                <input
                  type="email"
                  value={companyEmail}
                  onChange={(e) => setCompanyEmail(e.target.value)}
                  placeholder="info@company.com"
                  className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 focus:border-primary-500 rounded-xl py-2.5 pl-9 pr-4 text-xs text-slate-800 dark:text-white focus:outline-none transition duration-200"
                />
              </div>
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block mb-1">Contact Phone</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <Phone className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  value={companyPhone}
                  onChange={(e) => setCompanyPhone(e.target.value)}
                  placeholder="+1 (555) 019-2834"
                  className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 focus:border-primary-500 rounded-xl py-2.5 pl-9 pr-4 text-xs text-slate-800 dark:text-white focus:outline-none transition duration-200"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block mb-1">Corporate Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 pt-3 text-slate-400">
                <MapPin className="h-4 w-4" />
              </span>
              <textarea
                value={companyAddress}
                onChange={(e) => setCompanyAddress(e.target.value)}
                placeholder="1600 Amphitheatre Pkwy, Mountain View, CA"
                rows={3}
                className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 focus:border-primary-500 rounded-xl py-2.5 pl-9 pr-4 text-xs text-slate-800 dark:text-white focus:outline-none transition duration-200 resize-none"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Office Timings */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-6">
          <h2 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider flex items-center space-x-2">
            <Clock className="h-5 w-5 text-primary-500" />
            <span>Office Hours & Shift Timings</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block mb-1">Office Start Time</label>
              <input
                type="text"
                value={officeStartTime}
                onChange={(e) => setOfficeStartTime(e.target.value)}
                placeholder="e.g. 09:00 AM"
                className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 focus:border-primary-500 rounded-xl py-2.5 px-4 text-xs text-slate-800 dark:text-white focus:outline-none transition duration-200"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block mb-1">Office End Time</label>
              <input
                type="text"
                value={officeEndTime}
                onChange={(e) => setOfficeEndTime(e.target.value)}
                placeholder="e.g. 06:00 PM"
                className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 focus:border-primary-500 rounded-xl py-2.5 px-4 text-xs text-slate-800 dark:text-white focus:outline-none transition duration-200"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block mb-1">Lunch Break Hours</label>
              <input
                type="text"
                value={lunchBreakTime}
                onChange={(e) => setLunchBreakTime(e.target.value)}
                placeholder="e.g. 01:00 PM - 02:00 PM"
                className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 focus:border-primary-500 rounded-xl py-2.5 px-4 text-xs text-slate-800 dark:text-white focus:outline-none transition duration-200"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-450 block mb-3">Corporate Working Days</label>
            <div className="flex flex-wrap gap-3">
              {daysOfWeek.map((day) => {
                const isSelected = workingDays.includes(day);
                return (
                  <button
                    type="button"
                    key={day}
                    onClick={() => handleDayToggle(day)}
                    className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl border text-xs font-bold transition duration-150 ${
                      isSelected
                        ? 'bg-primary-50 border-primary-500 text-primary-600 dark:bg-primary-950/20'
                        : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50 dark:bg-slate-850 dark:border-slate-850 dark:hover:bg-slate-800'
                    }`}
                  >
                    {isSelected ? <CheckSquare className="h-4 w-4" /> : <Square className="h-4 w-4" />}
                    <span>{day}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Form submit */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="bg-primary-550 hover:bg-primary-600 text-white font-bold py-3 px-6 rounded-2xl text-xs flex items-center justify-center space-x-1.5 transition duration-200 shadow-xl shadow-primary-500/10 disabled:opacity-55"
          >
            <Save className="h-4.5 w-4.5" />
            <span>{saving ? 'Saving Config...' : 'Save Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default Settings;
