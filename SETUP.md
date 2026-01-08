# Quick Setup Guide

Follow these steps to get your Library Management System up and running quickly.

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm run install-all
```

### 2. Setup Database
1. Create MySQL database:
```sql
CREATE DATABASE library_management;
```

2. Configure environment:
```bash
cd server
cp .env.example .env
# Edit .env with your database credentials
```

### 3. Initialize Database
```bash
npm run init-db
```

### 4. Start Application
```bash
npm run dev
```

## 🔑 Default Login Credentials

### Admin Access
- Email: `admin@library.com`
- Password: `admin123`

### Member Access  
- Email: `john@example.com`
- Password: `password123`

## 📍 Application URLs

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- Health Check: http://localhost:5000/api/health

## ✅ Verification Steps

1. Visit http://localhost:3000
2. Login with admin credentials
3. Check dashboard shows sample data
4. Browse books section
5. Test member login and book requests

## 🛠 Troubleshooting

- **Port conflicts**: Change PORT in server/.env
- **Database errors**: Verify MySQL is running and credentials are correct
- **Module errors**: Run `npm run install-all` again

That's it! Your Library Management System should now be running successfully. 🎉