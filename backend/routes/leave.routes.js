import express from 'express';
import { 
  applyLeave, 
  getLeaves, 
  editLeave, 
  cancelLeave, 
  approveRejectLeave, 
  getDashboardAnalytics, 
  getNotifications, 
  markNotificationRead,
  markAllNotificationsRead,
  exportReportData
} from '../controllers/leave.controller.js';
import { protect, adminOnly } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/analytics', protect, getDashboardAnalytics);
router.get('/notifications', protect, getNotifications);
router.patch('/notifications/mark-all-read', protect, markAllNotificationsRead);
router.patch('/notifications/:id/read', protect, markNotificationRead);
router.get('/reports/export', protect, adminOnly, exportReportData);

router.route('/')
  .get(protect, getLeaves)
  .post(protect, applyLeave);

router.route('/:id')
  .put(protect, editLeave)
  .delete(protect, cancelLeave);

router.patch('/:id/approve-reject', protect, adminOnly, approveRejectLeave);

export default router;
