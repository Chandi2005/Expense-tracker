# Expense Tracker

A full-stack expense management application built with Angular, Express.js, and MySQL.

---

## 🚀 Quick Start

### Prerequisites
- Node.js (v18+)
- MySQL Server
- npm

---

## 📋 Setup Order

### Step 1: Database Setup

Start MySQL and create database:

```bash
mysql -u root -p
```

```sql
CREATE DATABASE expense_tracker;
```

Import tables:
```bash
mysql -u root -p expense_tracker < backend/database.sql
```

---

### Step 2: Backend Setup

```bash
cd backend
npm install
```

Create `.env` file:
```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=expense_tracker
JWT_SECRET=your_secret_key
NODE_ENV=development
```

**Start backend:**
```bash
npm run dev
```

✅ Backend runs on `http://localhost:5000`

---

### Step 3: Frontend Setup

Open new terminal:

```bash
cd frontend/my-angular-app
npm install
```

Create `.env` file:
```env
NG_APP_API_URL=http://localhost:5000/api
```

**Start frontend:**
```bash
npm start
```

✅ Frontend runs on `http://localhost:4200`

---

## ✨ Done!

Open browser → `http://localhost:4200`

Register an account and start using the app.

---

## 📝 Common Commands

**Backend:**
- `npm run dev` - Development server (with auto-reload)
- `npm run build` - Build for production
- `npm start` - Run production build

**Frontend:**
- `npm start` - Development server
- `npm run build` - Build for production

---

## 🛠️ Troubleshooting

**MySQL connection error:**
- Check MySQL is running
- Verify username/password in `.env`
- Ensure `expense_tracker` database exists

**Port 5000 already in use:**
- Change `PORT` in backend `.env`

**Port 4200 already in use:**
- Run `ng serve --port 4300`

**API connection failed:**
- Verify backend is running on port 5000
- Check `.env` in frontend has correct API URL
