import express from 'express';
import { 
  getEmployees, 
  getEmployeeById, 
  createEmployee, 
  updateEmployee, 
  deleteEmployee, 
  updateProfile 
} from '../controllers/employee.controller.js';
import { protect, adminOnly } from '../middleware/auth.middleware.js';
import upload from '../middleware/upload.middleware.js';

const router = express.Router();

router.put('/profile/update', protect, upload.single('profileImage'), updateProfile);

router.route('/')
  .get(protect, adminOnly, getEmployees)
  .post(protect, adminOnly, upload.single('profileImage'), createEmployee);

router.route('/:id')
  .get(protect, adminOnly, getEmployeeById)
  .put(protect, adminOnly, upload.single('profileImage'), updateEmployee)
  .delete(protect, adminOnly, deleteEmployee);

export default router;
