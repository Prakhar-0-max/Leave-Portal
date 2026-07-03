import React, { useState, useEffect } from 'react';
import api from '../services/api.js';
import { 
  FileSpreadsheet, 
  Download, 
  Search, 
  Filter, 
  CalendarDays,
  FileDown
} from 'lucide-react';
import toast from 'react-hot-toast';

const Reports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filtering
  const [selectedType, setSelectedType] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  const fetchReports = async () => {
    setLoading(true);
    try {
      const url = `/leaves?limit=100&status=${selectedStatus}&leaveType=${selectedType}`; // fetch maximum 100 entries for review
      const { data } = await api.get(url);
      setReports(data.leaves);
    } catch (err) {
      toast.error('Failed to load reports data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [selectedType, selectedStatus]);

  const handleExportCSV = async () => {
    try {
      const url = `/leaves/reports/export?status=${selectedStatus}&leaveType=${selectedType}`;
      const { data } = await api.get(url);

      if (data.length === 0) {
        return toast.error('No data available to export.');
      }

      // Format CSV String
      const headers = Object.keys(data[0]);
      const csvRows = [
        headers.join(','), // Header row
        ...data.map(row => 
          headers.map(fieldName => {
            const val = row[fieldName];
            // Escape double quotes and commas
            const escaped = ('' + val).replace(/"/g, '""');
            return `"${escaped}"`;
          }).join(',')
        )
      ];

      const csvContent = 'data:text/csv;charset=utf-8,' + csvRows.join('\n');
      const encodedUri = encodeURI(csvContent);
      
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `leave_report_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success('CSV Report downloaded successfully!');
    } catch (err) {
      toast.error('Export failed.');
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-4 sm:space-y-0">
        <div className="space-y-1">
          <h1 className="text-xl font-extrabold text-slate-800 dark:text-white flex items-center space-x-2">
            <FileSpreadsheet className="h-6 w-6 text-primary-500" />
            <span>Corporate Reports</span>
          </h1>
          <p className="text-xs text-slate-400">Generate, review and export corporate leave history audits.</p>
        </div>
        
        <button
          onClick={handleExportCSV}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center space-x-1.5 transition duration-200 self-start sm:self-auto shadow-lg shadow-emerald-500/10"
        >
          <Download className="h-4 w-4" />
          <span>Export CSV Report</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col md:flex-row gap-4">
        <div className="w-full md:w-44">
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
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
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 focus:border-primary-500 rounded-xl py-2 px-3 text-xs text-slate-800 dark:text-white focus:outline-none transition duration-200"
          >
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 space-y-4 animate-pulse">
            <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-full"></div>
            <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-full"></div>
          </div>
        ) : reports.length === 0 ? (
          <div className="text-center py-16 text-slate-400 space-y-2">
            <FileSpreadsheet className="h-10 w-10 mx-auto text-slate-350" />
            <p className="text-xs">No records matching the filter settings.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-50/50 dark:bg-slate-800/10">
                  <th className="py-4 px-6">Employee</th>
                  <th className="py-4 px-6">Leave Type</th>
                  <th className="py-4 px-6">Duration</th>
                  <th className="py-4 px-6">Dates</th>
                  <th className="py-4 px-6">Reason</th>
                  <th className="py-4 px-6 text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((r) => {
                  const statusColors = {
                    Pending: 'bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400 border-amber-100 dark:border-amber-900/30',
                    Approved: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/30',
                    Rejected: 'bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400 border-rose-100 dark:border-rose-900/30'
                  };
                  return (
                    <tr key={r._id} className="border-b border-slate-50 dark:border-slate-800/30 hover:bg-slate-50/40 dark:hover:bg-slate-800/10 transition-colors">
                      <td className="py-4 px-6 flex items-center space-x-3">
                        <img
                          src={r.employee?.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100'}
                          alt="Avatar"
                          className="w-8 h-8 rounded-full object-cover"
                          onError={(e) => {
                            e.target.src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100';
                          }}
                        />
                        <div>
                          <p className="font-bold text-slate-850 dark:text-white">
                            {r.employee ? `${r.employee.firstName} ${r.employee.lastName}` : 'Deleted User'}
                          </p>
                          <span className="text-[10px] text-slate-400">{r.employee?.employeeId || 'N/A'}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6 font-semibold text-slate-800 dark:text-slate-200">{r.leaveType}</td>
                      <td className="py-4 px-6 font-semibold text-slate-650 dark:text-slate-450">{r.duration} days</td>
                      <td className="py-4 px-6 text-slate-500 dark:text-slate-450">
                        {new Date(r.startDate).toLocaleDateString()} - {new Date(r.endDate).toLocaleDateString()}
                      </td>
                      <td className="py-4 px-6 max-w-xs truncate text-slate-500 dark:text-slate-450" title={r.reason}>
                        {r.reason}
                      </td>
                      <td className="py-4 px-6 text-center">
                        <span className={`inline-flex items-center border text-[9px] font-bold px-2 py-0.5 rounded-full ${statusColors[r.status]}`}>
                          {r.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;
