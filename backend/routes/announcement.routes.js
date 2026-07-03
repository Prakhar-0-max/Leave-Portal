import express from 'express';
import { 
  getAnnouncements, 
  getAnnouncementDetails, 
  createAnnouncement, 
  updateAnnouncement, 
  deleteAnnouncement, 
  togglePinAnnouncement 
} from '../controllers/announcement.controller.js';
import { protect, adminOnly } from '../middleware/auth.middleware.js';
import upload from '../middleware/upload.middleware.js';

const router = express.Router();

router.route('/')
  .get(protect, getAnnouncements)
  .post(protect, adminOnly, upload.single('attachment'), createAnnouncement);

router.route('/:id')
  .get(protect, getAnnouncementDetails)
  .put(protect, adminOnly, upload.single('attachment'), updateAnnouncement)
  .delete(protect, adminOnly, deleteAnnouncement);

router.route('/:id/pin')
  .patch(protect, adminOnly, togglePinAnnouncement);

export default router;
