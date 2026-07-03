import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      default: 'Google Enterprise',
      trim: true,
    },
    companyLogo: {
      type: String,
      default: '',
    },
    companyEmail: {
      type: String,
      default: 'contact@google.com',
      trim: true,
    },
    companyPhone: {
      type: String,
      default: '+1 (555) 019-2834',
      trim: true,
    },
    companyAddress: {
      type: String,
      default: '1600 Amphitheatre Pkwy, Mountain View, CA',
      trim: true,
    },
    companyWebsite: {
      type: String,
      default: 'https://google.com',
      trim: true,
    },
    workingDays: {
      type: [String],
      default: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    },
    officeStartTime: {
      type: String,
      default: '09:00 AM',
    },
    officeEndTime: {
      type: String,
      default: '06:00 PM',
    },
    lunchBreakTime: {
      type: String,
      default: '01:00 PM - 02:00 PM',
    },
  },
  {
    timestamps: true,
  }
);

const Settings = mongoose.model('Settings', settingsSchema);
export default Settings;
