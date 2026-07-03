import Settings from '../models/settings.model.js';
import fs from 'fs';
import path from 'path';

// @desc    Get corporate settings
// @route   GET /api/settings
// @access  Private
export const getSettings = async (req, res, next) => {
  try {
    let settings = await Settings.findOne();
    
    // Initialize defaults if no record exists
    if (!settings) {
      settings = await Settings.create({});
    }
    
    res.status(200).json(settings);
  } catch (error) {
    next(error);
  }
};

// @desc    Update corporate settings
// @route   PUT /api/settings
// @access  Private/Admin
export const updateSettings = async (req, res, next) => {
  const { 
    companyName, 
    companyEmail, 
    companyPhone, 
    companyAddress, 
    companyWebsite,
    workingDays,
    officeStartTime,
    officeEndTime,
    lunchBreakTime 
  } = req.body;

  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = new Settings();
    }

    if (companyName) settings.companyName = companyName;
    if (companyEmail) settings.companyEmail = companyEmail;
    if (companyPhone) settings.companyPhone = companyPhone;
    if (companyAddress) settings.companyAddress = companyAddress;
    if (companyWebsite) settings.companyWebsite = companyWebsite;
    if (officeStartTime) settings.officeStartTime = officeStartTime;
    if (officeEndTime) settings.officeEndTime = officeEndTime;
    if (lunchBreakTime) settings.lunchBreakTime = lunchBreakTime;

    // Handle workingDays conversion from request
    if (workingDays) {
      settings.workingDays = Array.isArray(workingDays) 
        ? workingDays 
        : JSON.parse(workingDays || '[]');
    }

    // Handle companyLogo file upload fallback
    if (req.file) {
      // Delete old local logo if exists
      if (settings.companyLogo && settings.companyLogo.startsWith('/uploads/')) {
        const oldPath = path.join('.', settings.companyLogo);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
      settings.companyLogo = req.file.path ? req.file.path : `/uploads/${req.file.filename}`;
    }

    await settings.save();
    res.status(200).json(settings);
  } catch (error) {
    next(error);
  }
};
