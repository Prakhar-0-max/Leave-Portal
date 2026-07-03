import express from 'express';
import { getSettings, updateSettings } from '../controllers/settings.controller.js';
import { protect, adminOnly } from '../middleware/auth.middleware.js';
import upload from '../middleware/upload.middleware.js';

const router = express.Router();

router.route('/')
  .get(protect, getSettings)
  .put(protect, adminOnly, upload.single('companyLogo'), updateSettings);

export default router;
