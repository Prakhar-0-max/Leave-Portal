import express from 'express';
import { login, verifyOTP, changePassword, register } from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/login', login);
router.post('/verify-otp', verifyOTP);
router.post('/register', register);
router.put('/change-password', protect, changePassword);

export default router;
