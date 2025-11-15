# orgaNation - Organ Transplant Management System

## 🏥 Overview

**orgaNation** is a comprehensive local organ transplant management system built with the MERN stack (MySQL, Express, React, Node.js). This system runs entirely on localhost for maximum privacy and security, designed for healthcare providers to manage organ donations, transplant requests, and medical procedures.

### Theme: "LifeLink — Connecting Hope Through Technology"

## 🚀 Features

### Role-Based Access Control

### Technical Highlights

## 📋 Prerequisites

Before running orgaNation, ensure you have:

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
cd orgaNation
```

### 2. Database Setup

```bash
# Start MySQL service
# Create database and import schema
mysql -u root -p < database/schema.sql
```

### 3. Backend Setup

```bash
cd backend
npm install

# Copy environment configuration
cp .env.example .env

# Edit .env file with your MySQL credentials
# DB_USER=root
# DB_PASSWORD=your_mysql_password
# JWT_SECRET=organation_super_secret_jwt_key_2025_local_only_development

# Start backend server
npm run dev
```

### 4. Frontend Setup

```bash
cd ../frontend
npm install

# Start React development server
npm run dev
```

### 5. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/api/health

## 🏗️ Project Structure

```
orgaNation/
├── backend/
│   ├── config/
│   │   └── db.js                 # Database connection
│   ├── controllers/
│   │   ├── authController.js     # Authentication logic
│   │   ├── donorController.js    # Donor operations
│   │   ├── recipientController.js # Recipient operations
│   │   ├── hospitalController.js  # Hospital management
│   │   ├── staffController.js     # Medical staff operations
│   │   └── adminController.js     # Admin panel operations
│   ├── middleware/
│   │   ├── auth.js               # JWT authentication
│   │   └── errorHandler.js       # Error handling
│   ├── routes/
│   │   ├── auth.js               # Authentication routes
│   │   ├── donors.js             # Donor API endpoints
│   │   ├── recipients.js         # Recipient API endpoints
│   │   ├── hospitals.js          # Hospital API endpoints
│   │   ├── staff.js              # Staff API endpoints
│   │   └── admin.js              # Admin API endpoints
│   ├── server.js                 # Main server file
│   ├── package.json              # Backend dependencies
│   └── .env.example              # Environment template
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx        # Navigation component
│   │   │   ├── LoadingSpinner.jsx # Loading indicator
│   │   │   └── ProtectedRoute.jsx # Route protection
│   │   ├── context/
│   │   │   └── AuthContext.jsx   # Authentication context
│   │   ├── pages/
│   │   │   ├── HomePage.jsx      # Landing page
│   │   │   ├── LoginPage.jsx     # Login interface
│   │   │   ├── RegisterPage.jsx  # Registration forms
│   │   │   ├── DonorDashboard.jsx # Donor dashboard
│   │   │   ├── RecipientDashboard.jsx # Recipient dashboard
│   │   │   ├── HospitalDashboard.jsx # Hospital dashboard
│   │   │   ├── StaffDashboard.jsx # Staff dashboard
│   │   │   └── AdminDashboard.jsx # Admin panel
│   │   ├── App.jsx               # Main React app
│   │   ├── main.jsx              # React entry point
│   │   └── index.css             # Global styles
│   ├── package.json              # Frontend dependencies
│   ├── vite.config.js            # Vite configuration
│   └── index.html                # HTML template
├── database/
│   └── schema.sql                # Complete database schema
└── README.md                     # This file
```

## 🎯 API Endpoints

### Authentication

- `POST /api/auth/{userType}/register` - User registration
- `POST /api/auth/{userType}/login` - User login
- `GET /api/auth/profile/{userType}` - Get user profile
- `PUT /api/auth/profile/{userType}` - Update profile
- `PUT /api/auth/password/{userType}` - Change password

### Donors

- `GET /api/donors` - Get all donors (Admin only)
- `GET /api/donors/dashboard/me` - Donor dashboard
- `GET /api/donors/organs/me` - Get donor's organs
- `POST /api/donors/organs` - Add organ donation
- `PUT /api/donors/organs/:organId` - Update organ info

### Recipients

- `GET /api/recipients` - Get all recipients (Admin only)
- `GET /api/recipients/dashboard/me` - Recipient dashboard
- `GET /api/recipients/requests/me` - Get requests
- `POST /api/recipients/requests` - Create transplant request
- `GET /api/recipients/matches/me` - Get organ matches

### Hospitals

- `GET /api/hospitals` - Get all hospitals (Admin only)
- `GET /api/hospitals/dashboard/me` - Hospital dashboard
- `GET /api/hospitals/staff/me` - Get hospital staff
- `POST /api/hospitals/staff` - Add medical staff
- `GET /api/hospitals/surgeries/me` - Get surgeries

### Medical Staff

- `GET /api/staff` - Get all staff (Admin only)
- `GET /api/staff/dashboard/me` - Staff dashboard
- `GET /api/staff/surgeries/me` - Get assigned surgeries
- `GET /api/staff/organs/available` - View available organs
- `PUT /api/staff/surgeries/:surgeryId` - Update surgery
- `POST /api/staff/surgeries/:surgeryId/complete` - Complete surgery

### Admin

- `GET /api/admin/dashboard` - Admin dashboard with statistics
- `GET /api/admin/views/{viewName}` - Access MySQL views
- `PUT /api/admin/requests/:requestId/manage` - Approve/reject requests
- `PUT /api/admin/matches/:matchId/verify` - Verify organ matches
- `POST /api/admin/surgeries/schedule` - Schedule surgeries
- `GET /api/admin/audit-logs` - View audit logs

## 🗄️ Database Schema

### Core Tables

- **administrators** - System administrators
- **hospitals** - Hospital information and credentials
- **medical_staff** - Medical staff associated with hospitals
- **donors** - Organ donors
- **recipients** - Transplant recipients
- **organs** - Available organs for transplant
- **transplant_requests** - Recipient requests for organs
- **organ_matches** - Compatibility matches between organs and requests
- **surgeries** - Scheduled and completed surgeries
- **notifications** - System notifications
- **audit_logs** - Activity tracking

### MySQL Views

- `v_donor_details` - Donor information with donation statistics
- `v_recipient_details` - Recipient information with hospital data
- `v_hospital_info` - Hospital details with staff and surgery counts
- `v_staff_details` - Medical staff with hospital and surgery info
- `v_admin_details` - Administrator activity summary
- `v_organ_details` - Available organs with donor information

## 🔐 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Role-Based Access Control**: Granular permissions per user type
- **Password Hashing**: bcrypt encryption for all passwords
- **Rate Limiting**: API request throttling
- **CORS Protection**: Cross-origin request security
- **Helmet Security**: HTTP security headers
- **Local-Only Operation**: No external network access required

## 📊 Dashboard Features

### Donor Dashboard

- Total organs donated
- Available vs. used organs
- Successful matches
- Recent donation activities
- Notifications and updates

### Recipient Dashboard

- Transplant request status
- Potential matches found
- Scheduled surgeries
- Medical timeline
- Hospital coordination

### Hospital Dashboard

- Staff management
- Patient overview
- Surgery scheduling
- Success rate statistics
- Resource allocation

### Medical Staff Dashboard

- Assigned surgeries
- Available organ inventory
- Surgery completion rates
- Patient management
- Procedure updates

### Admin Dashboard

- System-wide statistics
- User management
- Request approvals
- Match verification
- Audit log monitoring

## 🧪 Testing

### Sample Users (Pre-loaded in database)

```
# Admin
Email: admin@organation.local
Password: password

# Hospital
Email: contact@citygeneral.local
Password: password

# Medical Staff
Email: dr.smith@citygeneral.local
Password: password

# Donor
Email: john.anderson@email.local
Password: password

# Recipient
Email: sarah.johnson@email.local
Password: password
```

## 🔧 Development

### Backend Development

```bash
cd backend
npm run dev  # Starts nodemon for auto-restart
```

### Frontend Development

```bash
cd frontend
npm run dev  # Starts Vite dev server with hot reload
```

### Production Build

```bash
# Frontend production build
cd frontend
npm run build

# Backend production start
cd backend
npm start
```

## 📈 Performance

- **Local MySQL**: Optimized queries with indexes
- **Connection Pooling**: Efficient database connections
- **Compressed Responses**: Gzip compression enabled
- **Caching**: Browser and API response caching
- **Optimized Queries**: MySQL views for complex data

## 🛠️ Troubleshooting

### Common Issues

1. **Database Connection Error**

   ```bash
   # Check MySQL service status
   # Verify credentials in .env file
   # Ensure database schema is imported
   ```

2. **Port Already in Use**

   ```bash
   # Backend (port 5000)
   lsof -ti:5000 | xargs kill -9

   # Frontend (port 3000)
   lsof -ti:3000 | xargs kill -9
   ```

3. **JWT Token Errors**
   ```bash
   # Clear browser localStorage
   # Check JWT_SECRET in .env
   # Restart backend server
   ```

🏥 **orgaNation - Connecting Hope Through Technology** 🏥

> > > > > > > a525b6c (Full Project)
