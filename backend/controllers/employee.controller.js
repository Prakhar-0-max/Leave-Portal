import User from '../models/user.model.js';
import Leave from '../models/leave.model.js';
import Notification from '../models/notification.model.js';
import fs from 'fs';
import path from 'path';

// @desc    Get all employees with pagination, search and filter
// @route   GET /api/employees
// @access  Private/Admin
export const getEmployees = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    const department = req.query.department || '';

    const query = {
      role: 'Employee' // Admin can only CRUD employee roles here
    };

    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { employeeId: { $regex: search, $options: 'i' } },
      ];
    }

    if (department) {
      query.department = department;
    }

    const total = await User.countDocuments(query);
    const employees = await User.find(query)
      .populate('department')
      .select('-password')
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ createdAt: -1 });

    res.status(200).json({
      employees,
      page,
      pages: Math.ceil(total / limit),
      total,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single employee
// @route   GET /api/employees/:id
// @access  Private/Admin
export const getEmployeeById = async (req, res, next) => {
  try {
    const employee = await User.findById(req.params.id)
      .populate('department')
      .select('-password');

    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    res.status(200).json(employee);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new employee
// @route   POST /api/employees
// @access  Private/Admin
export const createEmployee = async (req, res, next) => {
  const { firstName, lastName, email, password, department, designation, role } = req.body;

  try {
    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const emailExists = await User.findOne({ email });
    if (emailExists) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Auto-generate employeeId
    const userCount = await User.countDocuments();
    const employeeId = `EMP-${1000 + userCount + 1}`;

    const profileImage = req.file 
      ? (req.file.path ? req.file.path : `/uploads/${req.file.filename}`)
      : '';

    const newEmployee = await User.create({
      employeeId,
      firstName,
      lastName,
      email,
      password, // Pre-save hooks will encrypt
      department: department || null,
      designation: designation || '',
      role: role || 'Employee',
      profileImage,
    });

    const enriched = await User.findById(newEmployee._id).populate('department').select('-password');
    res.status(201).json(enriched);
  } catch (error) {
    next(error);
  }
};

// @desc    Update employee details (Admin version)
// @route   PUT /api/employees/:id
// @access  Private/Admin
export const updateEmployee = async (req, res, next) => {
  const { firstName, lastName, email, department, designation, role, password } = req.body;

  try {
    const employee = await User.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    if (email && email !== employee.email) {
      const emailExists = await User.findOne({ email });
      if (emailExists) {
        return res.status(400).json({ message: 'Email already in use by another user' });
      }
      employee.email = email;
    }

    if (firstName) employee.firstName = firstName;
    if (lastName) employee.lastName = lastName;
    if (department !== undefined) employee.department = department || null;
    if (designation !== undefined) employee.designation = designation;
    if (role) employee.role = role;
    if (password) employee.password = password; // Will be hashed in pre-save hook

    if (req.file) {
      // Delete old local profile image if exists
      if (employee.profileImage && employee.profileImage.startsWith('/uploads/')) {
        const oldPath = path.join('.', employee.profileImage);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
      employee.profileImage = req.file.path ? req.file.path : `/uploads/${req.file.filename}`;
    }

    await employee.save();

    const updated = await User.findById(employee._id).populate('department').select('-password');
    res.status(200).json(updated);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete employee
// @route   DELETE /api/employees/:id
// @access  Private/Admin
export const deleteEmployee = async (req, res, next) => {
  try {
    const employee = await User.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    // Delete local profile picture file if any
    if (employee.profileImage && employee.profileImage.startsWith('/uploads/')) {
      const imgPath = path.join('.', employee.profileImage);
      if (fs.existsSync(imgPath)) {
        fs.unlinkSync(imgPath);
      }
    }

    // Cascade delete leaves & notifications
    await Leave.deleteMany({ employee: employee._id });
    await Notification.deleteMany({ recipient: employee._id });

    await User.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Employee and associated records deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Update own profile (Employee or Admin self-update)
// @route   PUT /api/employees/profile/update
// @access  Private
export const updateProfile = async (req, res, next) => {
  const { firstName, lastName } = req.body;

  try {
    const user = await User.findById(req.user._id);
    
    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;

    if (req.file) {
      // Delete old local profile image if exists
      if (user.profileImage && user.profileImage.startsWith('/uploads/')) {
        const oldPath = path.join('.', user.profileImage);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
      user.profileImage = req.file.path ? req.file.path : `/uploads/${req.file.filename}`;
    }

    await user.save();
    
    const updated = await User.findById(user._id).populate('department').select('-password');
    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: updated,
    });
  } catch (error) {
    next(error);
  }
};
