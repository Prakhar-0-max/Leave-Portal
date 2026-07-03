import Leave from '../models/leave.model.js';
import User from '../models/user.model.js';
import Notification from '../models/notification.model.js';
import Department from '../models/department.model.js';
import Announcement from '../models/announcement.model.js';
import { 
  validateLeaveRequest, 
  deductLeaveBalance, 
  createLeaveNotification,
  getBalanceKey 
} from '../services/leave.service.js';
import sendEmail from '../utils/sendEmail.js';

// Helper to calculate leave duration
const calculateDuration = (startDate, endDate, leaveType) => {
  if (leaveType === 'Half Day') {
    return 0.5;
  }
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  // Set times to midnight to calculate pure days
  start.setHours(0,0,0,0);
  end.setHours(0,0,0,0);
  
  const diffTime = end.getTime() - start.getTime();
  if (diffTime < 0) return 0;
  
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // inclusive
  return diffDays;
};

// @desc    Apply for a leave
// @route   POST /api/leaves
// @access  Private/Employee
export const applyLeave = async (req, res, next) => {
  const { leaveType, startDate, endDate, reason } = req.body;

  try {
    if (!leaveType || !startDate || !endDate || !reason) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const duration = calculateDuration(startDate, endDate, leaveType);
    if (duration <= 0) {
      return res.status(400).json({ message: 'End date must be greater than or equal to start date' });
    }

    // Validate balances in service
    await validateLeaveRequest(req.user._id, leaveType, duration);

    const leave = await Leave.create({
      employee: req.user._id,
      leaveType,
      startDate,
      endDate,
      duration,
      reason,
      status: 'Pending',
    });

    // Create a notification for Admins
    const admins = await User.find({ role: 'Admin' });
    for (const admin of admins) {
      await createLeaveNotification(
        admin._id,
        req.user._id,
        'New Leave Application',
        `${req.user.firstName} ${req.user.lastName} has applied for a ${duration} day ${leaveType} leave.`
      );
    }

    res.status(201).json({
      success: true,
      message: 'Leave applied successfully. Pending approval.',
      leave,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get leaves (Admin sees all, Employee sees own)
// @route   GET /api/leaves
// @access  Private
export const getLeaves = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const status = req.query.status || '';
    const leaveType = req.query.leaveType || '';
    const search = req.query.search || '';

    const query = {};

    // Filter by user context
    if (req.user.role === 'Employee') {
      query.employee = req.user._id;
    }

    // Filter by Status
    if (status) {
      query.status = status;
    }

    // Filter by Leave Type
    if (leaveType) {
      query.leaveType = leaveType;
    }

    let populatedQuery = Leave.find(query)
      .populate({
        path: 'employee',
        select: 'firstName lastName employeeId designation profileImage department',
        populate: { path: 'department', select: 'name' }
      })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    // If Admin and searching, we need to filter matching employee names
    if (req.user.role === 'Admin' && search) {
      const matchingEmployees = await User.find({
        role: 'Employee',
        $or: [
          { firstName: { $regex: search, $options: 'i' } },
          { lastName: { $regex: search, $options: 'i' } },
          { employeeId: { $regex: search, $options: 'i' } },
        ]
      }).select('_id');

      const empIds = matchingEmployees.map(emp => emp._id);
      query.employee = { $in: empIds };
      
      populatedQuery = Leave.find(query)
        .populate({
          path: 'employee',
          select: 'firstName lastName employeeId designation profileImage department',
          populate: { path: 'department', select: 'name' }
        })
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit);
    }

    const total = await Leave.countDocuments(query);
    const leaves = await populatedQuery;

    res.status(200).json({
      leaves,
      page,
      pages: Math.ceil(total / limit),
      total,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Edit a pending leave request
// @route   PUT /api/leaves/:id
// @access  Private/Employee
export const editLeave = async (req, res, next) => {
  const { leaveType, startDate, endDate, reason } = req.body;

  try {
    const leave = await Leave.findById(req.params.id);
    if (!leave) {
      return res.status(404).json({ message: 'Leave request not found' });
    }

    if (leave.employee.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You are not authorized to edit this request' });
    }

    if (leave.status !== 'Pending') {
      return res.status(400).json({ message: 'Only pending leave requests can be modified' });
    }

    const duration = calculateDuration(
      startDate || leave.startDate,
      endDate || leave.endDate,
      leaveType || leave.leaveType
    );

    // Validate balance if duration or leave type changes
    if (leaveType || startDate || endDate) {
      await validateLeaveRequest(req.user._id, leaveType || leave.leaveType, duration);
    }

    leave.leaveType = leaveType || leave.leaveType;
    leave.startDate = startDate || leave.startDate;
    leave.endDate = endDate || leave.endDate;
    leave.reason = reason || leave.reason;
    leave.duration = duration;

    await leave.save();

    res.status(200).json({
      success: true,
      message: 'Leave request updated successfully',
      leave,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel a pending leave request
// @route   DELETE /api/leaves/:id
// @access  Private/Employee
export const cancelLeave = async (req, res, next) => {
  try {
    const leave = await Leave.findById(req.params.id);
    if (!leave) {
      return res.status(404).json({ message: 'Leave request not found' });
    }

    if (leave.employee.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You are not authorized to cancel this request' });
    }

    if (leave.status !== 'Pending') {
      return res.status(400).json({ message: 'Only pending leave requests can be cancelled' });
    }

    await Leave.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Leave request cancelled successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve or Reject a leave request (Admin Only)
// @route   PATCH /api/leaves/:id/approve-reject
// @access  Private/Admin
export const approveRejectLeave = async (req, res, next) => {
  const { status, adminComment } = req.body;

  try {
    if (!status || !['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ message: 'Please provide valid status (Approved or Rejected)' });
    }

    const leave = await Leave.findById(req.params.id).populate('employee');
    if (!leave) {
      return res.status(404).json({ message: 'Leave request not found' });
    }

    const oldStatus = leave.status;
    const balanceKey = getBalanceKey(leave.leaveType);

    if (status !== oldStatus) {
      // Handle dynamic adjustments of leave balances based on decision edits
      if (oldStatus === 'Pending') {
        if (status === 'Approved') {
          await validateLeaveRequest(leave.employee._id, leave.leaveType, leave.duration);
          await deductLeaveBalance(leave.employee._id, leave.leaveType, leave.duration);
        }
      } else if (oldStatus === 'Approved' && status === 'Rejected') {
        // Refund/credit the balance back
        if (balanceKey) {
          await User.findByIdAndUpdate(leave.employee._id, {
            $inc: { [`leaveBalances.${balanceKey}`]: leave.duration }
          });
        }
      } else if (oldStatus === 'Rejected' && status === 'Approved') {
        // Validate and deduct balance
        await validateLeaveRequest(leave.employee._id, leave.leaveType, leave.duration);
        await deductLeaveBalance(leave.employee._id, leave.leaveType, leave.duration);
      }
    }

    leave.status = status;
    leave.adminComment = adminComment || '';
    await leave.save();

    // Create notification for employee
    await createLeaveNotification(
      leave.employee._id,
      req.user._id,
      `Leave Request ${status}`,
      `Your request for ${leave.duration} day ${leave.leaveType} leave has been ${status.toLowerCase()}.${
        adminComment ? ` Admin Comment: "${adminComment}"` : ''
      }`
    );

    // Send email notification to employee
    try {
      await sendEmail({
        email: leave.employee.email,
        subject: `Leave Request Update: ${status}`,
        otp: '', // Not sending OTP, sending custom HTML instead
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 8px; max-width: 600px; margin: auto;">
            <h2 style="color: ${status === 'Approved' ? '#10b981' : '#f43f5e'}; margin-bottom: 20px;">Leave Request ${status}</h2>
            <p>Hello <strong>${leave.employee.firstName} ${leave.employee.lastName}</strong>,</p>
            <p>Your request for leave has been updated by the Admin. Please review the details below:</p>
            <div style="background-color: ${status === 'Approved' ? '#f0fdf4' : '#fff5f5'}; border: 1px solid ${status === 'Approved' ? '#bbf7d0' : '#fecdd3'}; border-radius: 6px; padding: 15px; margin: 20px 0; font-size: 14px;">
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 6px 0; color: #64748b; font-weight: bold; width: 120px;">Leave Type:</td>
                  <td style="padding: 6px 0; color: #1e293b; font-weight: bold;">${leave.leaveType}</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; color: #64748b; font-weight: bold;">Duration:</td>
                  <td style="padding: 6px 0; color: #1e293b; font-weight: bold;">${leave.duration} Days</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; color: #64748b; font-weight: bold;">Dates:</td>
                  <td style="padding: 6px 0; color: #1e293b; font-weight: bold;">${new Date(leave.startDate).toLocaleDateString()} to ${new Date(leave.endDate).toLocaleDateString()}</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; color: #64748b; font-weight: bold;">Status:</td>
                  <td style="padding: 6px 0; font-weight: bold; color: ${status === 'Approved' ? '#10b981' : '#f43f5e'};">${status}</td>
                </tr>
                ${adminComment ? `
                <tr>
                  <td style="padding: 6px 0; color: #64748b; font-weight: bold; vertical-align: top;">HR Comments:</td>
                  <td style="padding: 6px 0; color: #475569; font-style: italic;">"${adminComment}"</td>
                </tr>
                ` : ''}
              </table>
            </div>
            <p>Login to your portal to view this update or submit further requests.</p>
            <hr style="border: 0; border-top: 1px solid #eee; margin: 25px 0;" />
            <p style="font-size: 11px; color: #94a3b8; text-align: center;">This is an automated system notification. Please do not reply directly.</p>
          </div>
        `
      });
    } catch (mailError) {
      console.error('Failed to send status update email to employee:', mailError.message);
    }

    res.status(200).json({
      success: true,
      message: `Leave request ${status.toLowerCase()} successfully`,
      leave,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard analytics (Total, pending, approved, rejected leaves + user balances)
// @route   GET /api/leaves/analytics
// @access  Private
export const getDashboardAnalytics = async (req, res, next) => {
  try {
    if (req.user.role === 'Admin') {
      // Admin dashboard data
      const totalLeaves = await Leave.countDocuments();
      const pendingLeaves = await Leave.countDocuments({ status: 'Pending' });
      const approvedLeaves = await Leave.countDocuments({ status: 'Approved' });
      const rejectedLeaves = await Leave.countDocuments({ status: 'Rejected' });

      const totalEmployees = await User.countDocuments({ role: 'Employee' });
      const totalDepartments = await Department.countDocuments();

      // Monthly trends (last 6 months) for chart
      const chartData = [];
      for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const startOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
        const endOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0);

        const approved = await Leave.countDocuments({
          status: 'Approved',
          createdAt: { $gte: startOfMonth, $lte: endOfMonth }
        });
        const rejected = await Leave.countDocuments({
          status: 'Rejected',
          createdAt: { $gte: startOfMonth, $lte: endOfMonth }
        });

        const monthName = date.toLocaleString('default', { month: 'short' });
        chartData.push({
          month: monthName,
          Approved: approved,
          Rejected: rejected
        });
      }

      // Department breakdown for leave requests
      const deptBreakdown = [];
      const depts = await Department.find();
      for (const dept of depts) {
        const usersInDept = await User.find({ department: dept._id }).select('_id');
        const userIds = usersInDept.map(u => u._id);
        const count = await Leave.countDocuments({ employee: { $in: userIds } });
        deptBreakdown.push({
          name: dept.name,
          leaves: count
        });
      }

      res.status(200).json({
        role: 'Admin',
        stats: {
          totalLeaves,
          pendingLeaves,
          approvedLeaves,
          rejectedLeaves,
          totalEmployees,
          totalDepartments
        },
        chartData,
        deptBreakdown
      });
    } else {
      // Employee dashboard data
      const userId = req.user._id;

      const totalLeaves = await Leave.countDocuments({ employee: userId });
      const pendingLeaves = await Leave.countDocuments({ employee: userId, status: 'Pending' });
      const approvedLeaves = await Leave.countDocuments({ employee: userId, status: 'Approved' });
      const rejectedLeaves = await Leave.countDocuments({ employee: userId, status: 'Rejected' });

      // Leave distribution for employee (Total duration per leave type)
      const leaveDistribution = [];
      const leaveTypes = ['Casual', 'Sick', 'Earned', 'Work From Home', 'Half Day'];
      
      for (const type of leaveTypes) {
        const approvedOfType = await Leave.find({
          employee: userId,
          leaveType: type,
          status: 'Approved'
        });
        const totalDuration = approvedOfType.reduce((acc, curr) => acc + curr.duration, 0);
        leaveDistribution.push({
          name: type,
          days: totalDuration
        });
      }

      res.status(200).json({
        role: 'Employee',
        stats: {
          totalLeaves,
          pendingLeaves,
          approvedLeaves,
          rejectedLeaves,
        },
        leaveBalances: req.user.leaveBalances,
        leaveDistribution
      });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get user notifications with search, filters, pagination
// @route   GET /api/leaves/notifications
// @access  Private
export const getNotifications = async (req, res, next) => {
  const { page = 1, limit = 10, search = '', filter = '' } = req.query;

  try {
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skipVal = (pageNum - 1) * limitNum;

    // Base query
    let matchQuery = { recipient: req.user._id };

    // Search query
    if (search.trim()) {
      matchQuery.$or = [
        { title: { $regex: search, $options: 'i' } },
        { message: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter query
    if (filter === 'Unread') {
      matchQuery.isRead = false;
    } else if (filter === 'Read') {
      matchQuery.isRead = true;
    } else if (filter === 'High') {
      const highPriorityAnnouncements = await Announcement.find({ priority: 'High' }).select('_id');
      const announcementIds = highPriorityAnnouncements.map(a => a._id);
      matchQuery.announcement = { $in: announcementIds };
    }

    const total = await Notification.countDocuments(matchQuery);

    const notifications = await Notification.find(matchQuery)
      .populate('sender', 'firstName lastName profileImage')
      .populate('announcement')
      .sort({ createdAt: -1 })
      .skip(skipVal)
      .limit(limitNum);

    res.status(200).json({
      notifications,
      pages: Math.ceil(total / limitNum),
      total,
      page: pageNum
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark all user notifications as read
// @route   PATCH /api/leaves/notifications/mark-all-read
// @access  Private
export const markAllNotificationsRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      { recipient: req.user._id, isRead: false },
      { isRead: true }
    );
    res.status(200).json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark a notification as read
// @route   PATCH /api/leaves/notifications/:id/read
// @access  Private
export const markNotificationRead = async (req, res, next) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    if (notification.recipient.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    notification.isRead = true;
    await notification.save();

    res.status(200).json({ success: true, notification });
  } catch (error) {
    next(error);
  }
};

// @desc    Export Leave Reports as JSON Data
// @route   GET /api/leaves/reports/export
// @access  Private/Admin
export const exportReportData = async (req, res, next) => {
  try {
    const status = req.query.status || '';
    const leaveType = req.query.leaveType || '';
    
    const query = {};
    if (status) query.status = status;
    if (leaveType) query.leaveType = leaveType;

    const reports = await Leave.find(query)
      .populate({
        path: 'employee',
        select: 'firstName lastName employeeId designation department',
        populate: { path: 'department', select: 'name' }
      })
      .sort({ createdAt: -1 });

    const formatted = reports.map(r => ({
      'Employee ID': r.employee?.employeeId || 'N/A',
      'Employee Name': r.employee ? `${r.employee.firstName} ${r.employee.lastName}` : 'N/A',
      'Department': r.employee?.department?.name || 'N/A',
      'Designation': r.employee?.designation || 'N/A',
      'Leave Type': r.leaveType,
      'Start Date': new Date(r.startDate).toLocaleDateString(),
      'End Date': new Date(r.endDate).toLocaleDateString(),
      'Duration (Days)': r.duration,
      'Status': r.status,
      'Reason': r.reason,
      'Admin Comments': r.adminComment || 'N/A',
    }));

    res.status(200).json(formatted);
  } catch (error) {
    next(error);
  }
};
