import User from '../models/user.model.js';
import Leave from '../models/leave.model.js';
import Notification from '../models/notification.model.js';

export const validateLeaveRequest = async (userId, leaveType, duration) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new Error('User not found');
  }

  // Map input type to balance keys
  const balanceKey = getBalanceKey(leaveType);
  if (!balanceKey) {
    throw new Error('Invalid leave type');
  }

  const currentBalance = user.leaveBalances[balanceKey];
  if (currentBalance < duration) {
    throw new Error(`Insufficient leave balance. You have ${currentBalance} days remaining for ${leaveType} leave, but requested ${duration} days.`);
  }

  return user;
};

export const deductLeaveBalance = async (userId, leaveType, duration) => {
  const balanceKey = getBalanceKey(leaveType);
  if (!balanceKey) return;

  await User.findByIdAndUpdate(userId, {
    $inc: { [`leaveBalances.${balanceKey}`]: -duration }
  });
};

export const createLeaveNotification = async (recipientId, senderId, title, message) => {
  await Notification.create({
    recipient: recipientId,
    sender: senderId,
    title,
    message
  });
};

// Helper to map leave types to schema balance fields
export const getBalanceKey = (leaveType) => {
  switch (leaveType) {
    case 'Casual':
      return 'casual';
    case 'Sick':
      return 'sick';
    case 'Earned':
      return 'earned';
    case 'Work From Home':
      return 'wfh';
    case 'Half Day':
      return 'halfDay';
    default:
      return null;
  }
};
