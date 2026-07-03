import Announcement from '../models/announcement.model.js';
import Notification from '../models/notification.model.js';
import User from '../models/user.model.js';
import fs from 'fs';
import path from 'path';

// @desc    Get announcements for active user
// @route   GET /api/announcements
// @access  Private
export const getAnnouncements = async (req, res, next) => {
  try {
    let query = {};

    // Employees only see active targeted announcements
    if (req.user.role !== 'Admin') {
      query = {
        $or: [
          { 'targetAudience.type': 'All' },
          { 
            'targetAudience.type': 'Department', 
            'targetAudience.departmentId': req.user.department?._id || req.user.department 
          },
          { 
            'targetAudience.type': 'Employee', 
            'targetAudience.employeeId': req.user._id 
          }
        ],
        $and: [
          {
            $or: [
              { expiryDate: null },
              { expiryDate: { $gt: new Date() } }
            ]
          }
        ]
      };
    }

    const announcements = await Announcement.find(query)
      .populate('createdBy', 'firstName lastName profileImage')
      .populate('targetAudience.departmentId', 'name')
      .populate('targetAudience.employeeId', 'firstName lastName employeeId')
      .sort({ isPinned: -1, createdAt: -1 });

    res.status(200).json(announcements);
  } catch (error) {
    next(error);
  }
};

// @desc    Get announcement details
// @route   GET /api/announcements/:id
// @access  Private
export const getAnnouncementDetails = async (req, res, next) => {
  try {
    const announcement = await Announcement.findById(req.params.id)
      .populate('createdBy', 'firstName lastName profileImage')
      .populate('targetAudience.departmentId', 'name')
      .populate('targetAudience.employeeId', 'firstName lastName employeeId');

    if (!announcement) {
      return res.status(404).json({ message: 'Announcement not found' });
    }

    // Auto mark matching notification as read
    await Notification.findOneAndUpdate(
      { recipient: req.user._id, announcement: announcement._id },
      { isRead: true }
    );

    res.status(200).json(announcement);
  } catch (error) {
    next(error);
  }
};

// @desc    Create new announcement (Admin Only)
// @route   POST /api/announcements
// @access  Private/Admin
export const createAnnouncement = async (req, res, next) => {
  const { title, description, priority, targetAudience, expiryDate } = req.body;

  try {
    if (!title || !description) {
      return res.status(400).json({ message: 'Title and Description are required' });
    }

    // Parse targetAudience if sent as string (Multipart/Form-Data form)
    let parsedAudience = { type: 'All' };
    if (targetAudience) {
      parsedAudience = typeof targetAudience === 'string' 
        ? JSON.parse(targetAudience) 
        : targetAudience;
    }

    let attachmentUrl = '';
    if (req.file) {
      attachmentUrl = req.file.path ? req.file.path : `/uploads/${req.file.filename}`;
    }

    const newAnnouncement = await Announcement.create({
      title,
      description,
      priority: priority || 'Medium',
      targetAudience: parsedAudience,
      createdBy: req.user._id,
      expiryDate: expiryDate ? new Date(expiryDate) : null,
      attachment: attachmentUrl,
    });

    // Determine targeted employees
    let employeesQuery = { role: 'Employee' };
    if (parsedAudience.type === 'Department' && parsedAudience.departmentId) {
      employeesQuery.department = parsedAudience.departmentId;
    } else if (parsedAudience.type === 'Employee' && parsedAudience.employeeId) {
      employeesQuery._id = parsedAudience.employeeId;
    }

    const targetedEmployees = await User.find(employeesQuery);

    // Create Notification records in database
    const notificationList = targetedEmployees.map(emp => ({
      recipient: emp._id,
      sender: req.user._id,
      title: `Announcement: ${title}`,
      message: description.length > 100 ? `${description.substring(0, 100)}...` : description,
      announcement: newAnnouncement._id,
    }));

    if (notificationList.length > 0) {
      await Notification.insertMany(notificationList);
    }

    res.status(201).json({
      success: true,
      message: 'Announcement published successfully',
      announcement: newAnnouncement
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update announcement (Admin Only)
// @route   PUT /api/announcements/:id
// @access  Private/Admin
export const updateAnnouncement = async (req, res, next) => {
  const { title, description, priority, targetAudience, expiryDate } = req.body;

  try {
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) {
      return res.status(404).json({ message: 'Announcement not found' });
    }

    if (title) announcement.title = title;
    if (description) announcement.description = description;
    if (priority) announcement.priority = priority;
    if (expiryDate !== undefined) announcement.expiryDate = expiryDate ? new Date(expiryDate) : null;

    if (targetAudience) {
      announcement.targetAudience = typeof targetAudience === 'string'
        ? JSON.parse(targetAudience)
        : targetAudience;
    }

    if (req.file) {
      // Remove old attachment file if it was locally uploaded
      if (announcement.attachment && announcement.attachment.startsWith('/uploads/')) {
        const oldPath = path.join('.', announcement.attachment);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
      announcement.attachment = req.file.path ? req.file.path : `/uploads/${req.file.filename}`;
    }

    await announcement.save();

    res.status(200).json({
      success: true,
      message: 'Announcement updated successfully',
      announcement
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete announcement (Admin Only)
// @route   DELETE /api/announcements/:id
// @access  Private/Admin
export const deleteAnnouncement = async (req, res, next) => {
  try {
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) {
      return res.status(404).json({ message: 'Announcement not found' });
    }

    // Remove local file
    if (announcement.attachment && announcement.attachment.startsWith('/uploads/')) {
      const filePath = path.join('.', announcement.attachment);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await announcement.deleteOne();

    // Cascade delete related notifications
    await Notification.deleteMany({ announcement: announcement._id });

    res.status(200).json({
      success: true,
      message: 'Announcement and associated notifications deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle Pin/Unpin Announcement (Admin Only)
// @route   PATCH /api/announcements/:id/pin
// @access  Private/Admin
export const togglePinAnnouncement = async (req, res, next) => {
  try {
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) {
      return res.status(404).json({ message: 'Announcement not found' });
    }

    announcement.isPinned = !announcement.isPinned;
    await announcement.save();

    res.status(200).json({
      success: true,
      message: `Announcement ${announcement.isPinned ? 'pinned' : 'unpinned'} successfully`,
      announcement
    });
  } catch (error) {
    next(error);
  }
};
