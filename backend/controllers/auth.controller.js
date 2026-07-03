import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';
import { generateOTP } from '../utils/otp.js';
import sendEmail from '../utils/sendEmail.js';

// @desc    User login & send OTP
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res, next) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    const user = await User.findOne({ email }).populate('department');
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Bypass OTP if user is Admin
    if (user.role === 'Admin') {
      const token = jwt.sign(
        { id: user._id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
      );

      return res.status(200).json({
        success: true,
        token,
        bypassOTP: true,
        user: {
          _id: user._id,
          employeeId: user.employeeId,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user.role,
          department: user.department,
          designation: user.designation,
          profileImage: user.profileImage,
          leaveBalances: user.leaveBalances,
        },
      });
    }

    // Generate 6-digit OTP for Employee
    const otp = generateOTP();
    const otpExpire = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes validity

    // Store in database
    user.otp = otp;
    user.otpExpire = otpExpire;
    await user.save();

    // Send email (falls back to console log if SMTP is not set up)
    await sendEmail({
      email: user.email,
      subject: 'OTP Verification - Employee Leave Management System',
      otp: otp,
    });

    res.status(200).json({
      success: true,
      bypassOTP: false,
      message: 'OTP sent successfully to your registered email address.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify OTP and return JWT token
// @route   POST /api/auth/verify-otp
// @access  Public
export const verifyOTP = async (req, res, next) => {
  const { email, otp } = req.body;

  try {
    if (!email || !otp) {
      return res.status(400).json({ message: 'Please provide email and OTP' });
    }

    const user = await User.findOne({ email }).populate('department');
    if (!user) {
      return res.status(400).json({ message: 'User not found' });
    }

    // Check if OTP matches and is not expired
    if (!user.otp || user.otp !== otp || new Date() > user.otpExpire) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    // Clear OTP fields
    user.otp = null;
    user.otpExpire = null;
    await user.save();

    // Generate JWT Token
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.status(200).json({
      success: true,
      token,
      user: {
        _id: user._id,
        employeeId: user.employeeId,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        department: user.department,
        designation: user.designation,
        profileImage: user.profileImage,
        leaveBalances: user.leaveBalances,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Change password
// @route   PUT /api/auth/change-password
// @access  Private
export const changePassword = async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;

  try {
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Please provide current and new passwords' });
    }

    const user = await User.findById(req.user._id);
    const isMatch = await user.comparePassword(currentPassword);
    
    if (!isMatch) {
      return res.status(400).json({ message: 'Incorrect current password' });
    }

    user.password = newPassword; // Pre-save hook hashes it
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password updated successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Register a new employee
// @route   POST /api/auth/register
// @access  Public
export const register = async (req, res, next) => {
  const { firstName, lastName, email, password, department, designation } = req.body;

  try {
    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const emailExists = await User.findOne({ email });
    if (emailExists) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Auto-generate employeeId
    const userCount = await User.countDocuments();
    const employeeId = `EMP-${1000 + userCount + 1}`;

    const newUser = await User.create({
      employeeId,
      firstName,
      lastName,
      email,
      password, // Pre-save hooks will encrypt
      department: department || null,
      designation: designation || '',
      role: 'Employee', // default self-registration is Employee
    });

    res.status(201).json({
      success: true,
      message: 'Registration successful! Please log in with your credentials.',
      user: {
        id: newUser._id,
        employeeId: newUser.employeeId,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        email: newUser.email,
      }
    });
  } catch (error) {
    next(error);
  }
};
