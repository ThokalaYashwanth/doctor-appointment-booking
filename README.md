# 🏥 Doctor Appointment Booking System

A full-stack web application with **Node.js + Express** backend and **React** frontend, featuring JWT authentication and role-based access for Users, Doctors, and Admins.

## 📌 Features
- JWT-based secure authentication
- Role-Based Access Control (User / Doctor / Admin)
- Appointment booking, cancellation, real-time status updates
- Admin dashboard for monitoring all appointments
- RESTful API with MongoDB persistence

## 🛠️ Tech Stack
| Layer | Tools |
|---|---|
| Backend | Node.js, Express.js |
| Frontend | React.js |
| Database | MongoDB (Mongoose ODM) |
| Auth | JWT + bcryptjs |

## 🚀 Quick Start

### Backend
```bash
cd backend
npm install
# create .env with MONGO_URI and JWT_SECRET
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm start
```

## 🔗 API Endpoints
| Method | Endpoint | Role |
|---|---|---|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| GET  | /api/doctors | Public |
| POST | /api/appointments | User |
| GET  | /api/appointments/my | User |
| PATCH | /api/appointments/:id/cancel | User/Admin |
| GET  | /api/admin/appointments | Admin |

## 📁 Structure
```
doctor_appointment_booking/
├── backend/
│   ├── server.js
│   └── package.json
├── frontend/
│   └── src/
└── README.md
```

## 👤 Author
**Thokala Yashwanth** — NIT Warangal | thokalayashwanth143@gmail.com
