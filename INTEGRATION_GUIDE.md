# PGRS Frontend-Backend Integration Guide

## 🎯 Overview
This guide explains how to connect your PGRS frontend with the backend API.

---

## 📋 Prerequisites

1. **Backend Repository**: Clone from https://github.com/dubynavya/pgrs-system
2. **Node.js**: Version 14 or higher
3. **npm**: Comes with Node.js

---

## 🚀 Setup Instructions

### Step 1: Start the Backend Server

```bash
# Navigate to backend folder
cd path/to/pgrs-system/backend

# Install dependencies (first time only)
npm install

# Start the backend server
node server.js
```

**Backend will run on**: `http://localhost:5000`

### Step 2: Start the Frontend

```bash
# Navigate to frontend folder
cd path/to/pgrs-frontend

# Install dependencies (if not already done)
npm install

# Start the frontend dev server
npm run dev
```

**Frontend will run on**: `http://localhost:5174`

---

## 🔐 Default Login Credentials

### Admin Account
- **Email**: `admin@pgrs.gov`
- **Password**: `admin123`

### Create New Citizen Account
- Click "Sign Up" on the landing page
- Fill in your details
- Account type: Select "Citizen"

---

## ✨ Features Integrated

### Authentication
- ✅ JWT-based authentication
- ✅ Login with email/password
- ✅ User registration
- ✅ Session persistence (Remember Me)
- ✅ Auto-login on page reload

### Complaints Management
- ✅ Submit complaints with image upload
- ✅ View user's own complaints (Citizen)
- ✅ View all complaints (Admin)
- ✅ Update complaint status (Admin)
- ✅ Real-time data sync

### Image Upload
- ✅ Single image upload per complaint
- ✅ Max 5MB file size
- ✅ Image preview before submission
- ✅ Images stored in backend `/uploads` folder

---

## 🔧 API Endpoints Used

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Complaints
- `POST /api/complaints` - Submit complaint (with image)
- `GET /api/complaints` - Get user's complaints
- `GET /api/complaints/all` - Get all complaints (Admin)
- `PUT /api/complaints/:id/status` - Update status (Admin)

---

## 🐛 Troubleshooting

### Backend Not Starting?
```bash
# Check if port 5000 is already in use
netstat -ano | findstr :5000

# Kill the process if needed
taskkill /PID <process_id> /F
```

### CORS Errors?
- Backend already has CORS enabled for all origins
- Make sure backend is running on port 5000

### Login Not Working?
1. Check backend console for errors
2. Verify database is initialized (check for `pgrs_database.db`)
3. Try creating a new account first

### Images Not Uploading?
1. Check `backend/uploads` folder exists
2. Verify file size is under 5MB
3. Check backend console for upload errors

---

## 📁 Project Structure

```
pgrs-system/
├── backend/
│   ├── server.js          # Main backend server
│   ├── database.js        # SQLite database setup
│   ├── uploads/           # Uploaded images
│   └── pgrs_database.db   # SQLite database file
│
pgrs-frontend/
├── src/
│   ├── App.jsx           # Main React component
│   ├── api/
│   │   └── apiService.js # API integration layer
│   └── index.css         # Styles
└── INTEGRATION_GUIDE.md  # This file
```

---

## 🔄 Data Flow

1. **User Login**:
   - Frontend sends credentials to `/api/auth/login`
   - Backend validates and returns JWT token
   - Frontend stores token in localStorage
   - Token sent with all subsequent requests

2. **Submit Complaint**:
   - User fills form and uploads image
   - Frontend sends FormData to `/api/complaints`
   - Backend saves to database and stores image
   - Frontend reloads complaints list

3. **Admin Updates Status**:
   - Admin changes status dropdown
   - Frontend sends PUT request to `/api/complaints/:id/status`
   - Backend updates database
   - Frontend updates UI

---

## 🎨 Key Changes Made

### Frontend Changes
1. Created `src/api/apiService.js` - API integration layer
2. Updated authentication to use JWT tokens
3. Modified complaint submission to upload images
4. Added real-time data loading from backend
5. Removed localStorage mock data (now uses real DB)

### What Stays the Same
- ✅ UI/UX remains identical
- ✅ All features work as before
- ✅ Blue professional theme
- ✅ Toast notifications
- ✅ Form validations
- ✅ Pagination
- ✅ Image preview

---

## 📝 Notes

- **Session Storage**: Login sessions persist in localStorage if "Remember Me" is checked
- **Image Limit**: Backend accepts 1 image per complaint (frontend allows selecting multiple but sends first one)
- **Database**: SQLite database is created automatically on first run
- **Network Access**: Backend listens on `0.0.0.0` so it's accessible on your local network

---

## 🆘 Need Help?

1. Check backend console for error messages
2. Check browser console (F12) for frontend errors
3. Verify both servers are running
4. Make sure you're using the correct ports

---

## ✅ Testing Checklist

- [ ] Backend starts without errors
- [ ] Frontend starts without errors
- [ ] Can create new account
- [ ] Can login with credentials
- [ ] Can submit complaint with image
- [ ] Can view complaints list
- [ ] Admin can update complaint status
- [ ] Images display correctly
- [ ] Logout works properly

---

**🎉 Your PGRS application is now fully integrated with the backend!**
