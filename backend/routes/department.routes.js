import express from 'express';
import { 
  getDepartments, 
  createDepartment, 
  updateDepartment, 
  deleteDepartment 
} from '../controllers/department.controller.js';
import { protect, adminOnly } from '../middleware/auth.middleware.js';

const router = express.Router();

router.route('/')
  .get(protect, getDepartments)
  .post(protect, adminOnly, createDepartment);

router.route('/:id')
  .put(protect, adminOnly, updateDepartment)
  .delete(protect, adminOnly, deleteDepartment);

export default router;
