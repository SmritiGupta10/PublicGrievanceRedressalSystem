# 🏛️ Public Grievance Redressal System (PGRS)

A full-stack web application for managing public grievances with a professional blue-themed UI, real-time tracking, and role-based access control.

![PGRS](https://img.shields.io/badge/Status-Active-success)
![React](https://img.shields.io/badge/React-18.3.1-blue)
![Node.js](https://img.shields.io/badge/Node.js-Express-green)
![Database](https://img.shields.io/badge/Database-SQLite-orange)

---

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- npm
- Git

### Installation & Running

1. **Clone the repository**
```bash
git clone https://github.com/SmritiGupta10/PublicGrievanceRedressalSystem.git
cd PublicGrievanceRedressalSystem
```

2. **Setup & Start Backend** (Terminal 1)
```bash
cd backend
npm install
node server.js
```
✅ Backend runs on: `http://localhost:5000`

3. **Setup & Start Frontend** (Terminal 2)
```bash
# From root directory
npm install
npm run dev
```
✅ Frontend runs on: `http://localhost:5174`

4. **Open in Browser**
```
http://localhost:5174
```

---

## 🔐 Login Credentials

### Admin Account
- **Email**: `admin@pgrs.gov`
- **Password**: `admin123`

### Create Citizen Account
- Click "Sign Up" and register

---

## ✨ Features

### 🎨 Modern UI/UX
- Professional blue gradient theme
- Responsive design
- Smooth animations
- Toast notifications
- Loading spinners

### 🔐 Authentication
- JWT-based auth
- Role-based access (Admin/Citizen)
- Password visibility toggles
- Remember Me
- Session persistence

### 📝 Complaint Management
- Submit with image upload
- Real-time status tracking
- Search & filter
- Pagination
- Edit/Delete own complaints

### 👥 User Roles

**Citizens:**
- Submit complaints with images
- Track status
- View own complaints
- Receive notifications

**Admins:**
- View all complaints
- Update status
- Assign departments
- Manage priorities

---

## 📁 Project Structure

```
PublicGrievanceRedressalSystem/
├── backend/              # Backend API
│   ├── server.js        # Express server
│   ├── database.js      # SQLite setup
│   └── uploads/         # Images
│
├── src/                 # Frontend
│   ├── App.jsx         # Main component
│   └── api/            # API layer
│
└── README.md           # This file
```

---

## 🛠️ Tech Stack

**Frontend:** React, Vite, Tailwind CSS, Lucide Icons  
**Backend:** Node.js, Express, SQLite, JWT, bcrypt, Multer  

---

## 📡 API Endpoints

- `POST /api/auth/register` - Register
- `POST /api/auth/login` - Login
- `POST /api/complaints` - Submit complaint
- `GET /api/complaints` - Get user complaints
- `GET /api/complaints/all` - Get all (Admin)
- `PUT /api/complaints/:id/status` - Update status (Admin)

---

## 🐛 Troubleshooting

### Port Already in Use
```bash
netstat -ano | findstr :5000
taskkill /PID <process_id> /F
```

### Module Not Found
```bash
rm -rf node_modules
npm install
```

---

## 📝 Development

```bash
# Backend with auto-reload
cd backend
nodemon server.js

# Frontend
npm run dev
```

---

## ✅ Quick Test

- [ ] Both servers running
- [ ] Can access http://localhost:5174
- [ ] Can login as admin
- [ ] Can submit complaint
- [ ] Can view complaints

---

**Made with ❤️ for better civic engagement**

**Contributors:** Smriti Gupta (Frontend & Integration), Navya Duby (Backend)
