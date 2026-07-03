import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/user.model.js';
import Department from './models/department.model.js';
import Leave from './models/leave.model.js';
import Notification from './models/notification.model.js';

dotenv.config();

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected for seeding...');

    // Clear existing data
    await User.deleteMany();
    await Department.deleteMany();
    await Leave.deleteMany();
    await Notification.deleteMany();
    console.log('Cleared existing database records.');

    // Seed Departments
    const depts = [
      { name: 'Information Technology', description: 'Software and infrastructure operations' },
      { name: 'Human Resources', description: 'Talent management and compliance' },
      { name: 'Sales & Marketing', description: 'Revenue generation and brand management' },
    ];
    const createdDepts = await Department.insertMany(depts);
    console.log('Seeded Departments.');

    // Find IT department to assign to default employee
    const itDept = createdDepts.find(d => d.name === 'Information Technology');

    // Create Admin User
    await User.create({
      employeeId: 'EMP-1000',
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@company.com',
      password: 'admin123', // Will be hashed in pre-save hook
      role: 'Admin',
      designation: 'System Administrator',
      profileImage: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200',
    });

    // Create Employee User
    await User.create({
      employeeId: 'EMP-1001',
      firstName: 'John',
      lastName: 'Doe',
      email: 'employee@company.com',
      password: 'employee123', // Will be hashed in pre-save hook
      role: 'Employee',
      department: itDept._id,
      designation: 'Software Engineer',
      profileImage: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200',
      leaveBalances: {
        casual: 12,
        sick: 10,
        earned: 15,
        wfh: 13,
        halfDay: 10
      }
    });

    console.log('\n=================================================');
    console.log('DATABASE SEEDED SUCCESSFULLY!');
    console.log('-------------------------------------------------');
    console.log('ADMIN LOGIN CREDENTIALS:');
    console.log('Email: admin@company.com');
    console.log('Password: admin123');
    console.log('-------------------------------------------------');
    console.log('EMPLOYEE LOGIN CREDENTIALS:');
    console.log('Email: employee@company.com');
    console.log('Password: employee123');
    console.log('=================================================\n');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error.message);
    process.exit(1);
  }
};

seedDB();
