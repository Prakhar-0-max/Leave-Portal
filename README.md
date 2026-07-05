# Employee Management & Leave Portal

A full-stack Employee Management & Leave Portal built using the MERN Stack. The application provides a secure and efficient platform for managing employees, leave requests, company announcements, and notifications through role-based access for Admin and Employees.

## Features

### Authentication
- Secure JWT Authentication
- Email OTP Verification using Nodemailer
- Password Encryption with bcrypt
- Role-Based Access Control (Admin & Employee)

### Employee Module
- Employee Dashboard
- Apply, Edit, and Cancel Leave Requests
- Leave History
- View Leave Balance
- Profile Management
- Profile Image Upload (Cloudinary)
- Receive Company Announcements
- Email Notifications for Leave Status

### Admin Module
- Admin Dashboard with Analytics
- Employee Management (Create, Update, Delete)
- Approve or Reject Leave Requests
- Company Announcement Management
- Search and Filter Employees
- Generate and Download PDF Reports

### Dashboard
- Total Leave Balance
- Pending Leaves
- Approved Leaves
- Rejected Leaves
- Recent Announcements
- Company Information
- Responsive Charts and Statistics

## Tech Stack

### Frontend
- React.js
- Tailwind CSS
- React Router DOM
- Axios

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- Nodemailer
- Cloudinary
- Multer
- bcrypt

## Project Structure

```
employee-management-portal/
│
├── frontend/
├── backend/
├── README.md
└── .gitignore
```

## Installation

Clone the repository

```bash
git clone <repository-url>
cd employee-management-portal
```

Install Backend

```bash
cd backend
npm install
npm run dev
```

Install Frontend

```bash
cd frontend
npm install
npm run dev
```

## Environment Variables

Create a `.env` file inside the backend folder and configure:

```env
MONGODB_URI=
JWT_SECRET=

SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASS=

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

## Highlights

- MERN Stack Architecture
- MVC Pattern
- Secure Authentication
- Email OTP Verification
- Role-Based Authorization
- Leave Management Workflow
- Company Announcements
- PDF Report Generation
- Cloudinary Image Upload
- Responsive UI
- Clean and Scalable Code Structure



##  Author

**Prakhar Sethiya**
