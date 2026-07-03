import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import DashboardCard from '../components/common/DashboardCard.jsx';
import { MonthlyTrendsChart, DepartmentBreakdownChart, LeaveDistributionChart } from '../components/charts/DashboardCharts.jsx';
import api from '../services/api.js';
import { 
  Users, 
  Building2, 
  Clock, 
  CheckCircle, 
  XCircle, 
  CalendarCheck,
  CalendarDays,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [recentLeaves, setRecentLeaves] = useState([]);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const statsRes = await api.get('/leaves/analytics');
      setData(statsRes.data);

      const recentRes = await api.get('/leaves?limit=5');
      setRecentLeaves(recentRes.data.leaves);

      const settingsRes = await api.get('/settings');
      setSettings(settingsRes.data);
    } catch (err) {
      toast.error('Failed to load dashboard statistics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="p-8 space-y-6 animate-pulse">
        <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded w-1/4"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="h-32 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
          <div className="h-32 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
          <div className="h-32 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
          <div className="h-32 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-80 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
          <div className="h-80 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  const isAdmin = user?.role === 'Admin';
  const stats = data?.stats;

  return (
    <div className="p-6 space-y-8 max-w-7xl mx-auto">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 p-6 sm:p-8 rounded-3xl text-white shadow-xl">
        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-primary-400">Workspace Dashboard</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {user?.firstName}!
          </h1>
          <p className="text-xs text-slate-300">
            {isAdmin 
              ? 'Manage corporate employees, departments, and approve leave requests.' 
              : 'Apply for leaves, view balances, and check status of leave requests.'}
          </p>
        </div>
        <div className="mt-4 sm:mt-0 flex items-center space-x-3 bg-white/10 px-4 py-3 rounded-2xl border border-white/10 self-start sm:self-auto">
          <div className="h-10 w-10 bg-primary-500/20 text-primary-350 rounded-xl flex items-center justify-center">
            <CalendarCheck className="h-5 w-5 text-primary-400" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-semibold">Today's Date</p>
            <p className="text-xs font-bold text-slate-250">{new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      {isAdmin ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <DashboardCard title="Total Employees" value={stats?.totalEmployees || 0} icon={Users} color="blue" subtitle="Active staff members" />
          <DashboardCard title="Departments" value={stats?.totalDepartments || 0} icon={Building2} color="amber" subtitle="Active operations centers" />
          <DashboardCard title="Pending Approvals" value={stats?.pendingLeaves || 0} icon={Clock} color="amber" subtitle="Awaiting admin reviews" />
          <DashboardCard title="Approved Leaves" value={stats?.approvedLeaves || 0} icon={CheckCircle} color="emerald" subtitle="Processed leaves" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <DashboardCard title="Total Leaves Applied" value={stats?.totalLeaves || 0} icon={CalendarDays} color="blue" subtitle="Total applied requests" />
          <DashboardCard title="Pending Requests" value={stats?.pendingLeaves || 0} icon={Clock} color="amber" subtitle="Awaiting HR review" />
          <DashboardCard title="Approved Leaves" value={stats?.approvedLeaves || 0} icon={CheckCircle} color="emerald" subtitle="Ready for out-of-office" />
          <DashboardCard title="Rejected Requests" value={stats?.rejectedLeaves || 0} icon={XCircle} color="rose" subtitle="Declined leave requests" />
        </div>
      )}

      {/* Leave Balances for Employees */}
      {!isAdmin && (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Leave Balances</h2>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            {Object.entries(data?.leaveBalances || {}).map(([key, val]) => {
              const displayNames = {
                casual: 'Casual Leave',
                sick: 'Sick Leave',
                earned: 'Earned Leave',
                wfh: 'Work From Home',
                halfDay: 'Half Day'
              };
              return (
                <div key={key} className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
                  <span className="text-xs font-semibold text-slate-400 capitalize">{displayNames[key] || key}</span>
                  <div className="mt-3 flex items-baseline space-x-1">
                    <span className="text-xl font-extrabold text-slate-800 dark:text-white">{val}</span>
                    <span className="text-[10px] text-slate-400 font-medium">days</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Office Timings for Employees */}
      {!isAdmin && settings && (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider flex items-center space-x-2">
            <Clock className="h-4.5 w-4.5 text-primary-500" />
            <span>Office Hours & Shifts</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Working Days</span>
              <p className="mt-1.5 text-xs font-extrabold text-slate-800 dark:text-white leading-tight">
                {settings.workingDays && settings.workingDays.length > 0 
                  ? settings.workingDays.join(', ') 
                  : 'N/A'}
              </p>
            </div>
            <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Shift Start</span>
              <p className="mt-1.5 text-xs font-extrabold text-slate-800 dark:text-white">{settings.officeStartTime || 'N/A'}</p>
            </div>
            <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Shift End</span>
              <p className="mt-1.5 text-xs font-extrabold text-slate-800 dark:text-white">{settings.officeEndTime || 'N/A'}</p>
            </div>
            <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Lunch Break</span>
              <p className="mt-1.5 text-xs font-extrabold text-slate-800 dark:text-white">{settings.lunchBreakTime || 'N/A'}</p>
            </div>
          </div>
        </div>
      )}

      {/* Charts & Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          {isAdmin ? (
            <MonthlyTrendsChart data={data?.chartData || []} />
          ) : (
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm h-80 flex flex-col justify-between">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-800 dark:text-white">Quick Actions</h3>
                <p className="text-xs text-slate-400">Get tasks done immediately without diving deep into menus.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-auto">
                <Link
                  to="/leaves"
                  className="p-5 rounded-2xl border border-primary-100 dark:border-primary-900/30 hover:border-primary-500 bg-primary-50/20 hover:bg-primary-50/50 dark:bg-primary-950/10 dark:hover:bg-primary-950/20 text-slate-800 dark:text-white flex flex-col justify-between text-left transition duration-200 group"
                >
                  <span className="font-bold text-sm block">Apply for Leave</span>
                  <span className="text-[11px] text-slate-400 mt-1 block">Submit a WFH, Sick, or Casual request</span>
                  <div className="flex items-center space-x-1.5 text-xs text-primary-500 font-bold mt-4">
                    <span>Go to Forms</span>
                    <ChevronRight className="h-3.5 w-3.5 transform group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
                <Link
                  to="/profile"
                  className="p-5 rounded-2xl border border-slate-150 dark:border-slate-800 hover:border-slate-400 bg-slate-50/40 hover:bg-slate-50 dark:bg-slate-800/10 dark:hover:bg-slate-800/30 text-slate-800 dark:text-white flex flex-col justify-between text-left transition duration-200 group"
                >
                  <span className="font-bold text-sm block">Account Profile</span>
                  <span className="text-[11px] text-slate-400 mt-1 block">Update profile details & change password</span>
                  <div className="flex items-center space-x-1.5 text-xs text-slate-500 font-bold mt-4">
                    <span>Manage Account</span>
                    <ChevronRight className="h-3.5 w-3.5 transform group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              </div>
            </div>
          )}
        </div>
        <div className="lg:col-span-1">
          {isAdmin ? (
            <DepartmentBreakdownChart data={data?.deptBreakdown || []} />
          ) : (
            <LeaveDistributionChart data={data?.leaveDistribution || []} />
          )}
        </div>
      </div>

      {/* Recent Leaves Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 rounded-2xl shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Recent Leave Applications</h2>
            <p className="text-xs text-slate-400">Last 5 leave submissions</p>
          </div>
          <Link
            to="/leaves"
            className="text-xs font-bold text-primary-550 dark:text-primary-400 flex items-center space-x-1 hover:underline"
          >
            <span>View All</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {isAdmin && <th className="pb-3 pr-4">Employee</th>}
                <th className="pb-3 px-4">Leave Type</th>
                <th className="pb-3 px-4">Duration</th>
                <th className="pb-3 px-4">Dates</th>
                <th className="pb-3 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentLeaves.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 5 : 4} className="py-6 text-center text-xs text-slate-400">
                    No recent leave applications.
                  </td>
                </tr>
              ) : (
                recentLeaves.map((leave) => {
                  const statusColors = {
                    Pending: 'bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400 border-amber-100 dark:border-amber-900/30',
                    Approved: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/30',
                    Rejected: 'bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400 border-rose-100 dark:border-rose-900/30'
                  };
                  return (
                    <tr key={leave._id} className="border-b border-slate-50 dark:border-slate-800/30 text-xs hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                      {isAdmin && (
                        <td className="py-3.5 pr-4 flex items-center space-x-3">
                          <img
                            src={leave.employee?.profileImage || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100'}
                            alt="Avatar"
                            className="w-8 h-8 rounded-full object-cover"
                            onError={(e) => {
                              e.target.src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100';
                            }}
                          />
                          <div>
                            <p className="font-bold text-slate-800 dark:text-white">
                              {leave.employee ? `${leave.employee.firstName} ${leave.employee.lastName}` : 'Deleted User'}
                            </p>
                            <span className="text-[10px] text-slate-400">{leave.employee?.employeeId || 'N/A'}</span>
                          </div>
                        </td>
                      )}
                      <td className="py-3.5 px-4 font-semibold text-slate-800 dark:text-slate-100">{leave.leaveType}</td>
                      <td className="py-3.5 px-4 font-medium text-slate-600 dark:text-slate-350">{leave.duration} days</td>
                      <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400">
                        {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span className={`inline-flex items-center border text-[10px] font-bold px-2 py-0.5 rounded-full ${statusColors[leave.status]}`}>
                          {leave.status}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
