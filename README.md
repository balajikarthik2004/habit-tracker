# HabitFlow – MERN Habit Tracker

A full-stack habit tracking app built with **MongoDB · Express · React · Node.js** and Tailwind CSS.

---

## Project Structure

```
habit-tracker/
├── backend/           ← Express + MongoDB REST API
│   ├── config/        ← Database connection
│   ├── controllers/   ← Route logic (auth, habits, logs)
│   ├── middleware/     ← JWT auth guard
│   ├── models/        ← Mongoose schemas (User, Habit, HabitLog)
│   ├── routes/        ← API route declarations
│   ├── server.js      ← Entry point
│   └── .env.example   ← Environment variables template
│
└── frontend/          ← React + Vite + Tailwind
    └── src/
        ├── components/ ← HabitCard, HabitModal, Layout, WeekStrip, StatCard
        ├── context/    ← AuthContext, HabitsContext
        ├── pages/      ← Login, Register, Dashboard, Habits, Analytics
        └── utils/      ← Axios instance, date helpers
```

---

## Quick Start

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env    # fill in your MONGO_URI and JWT_SECRET
npm run dev             # runs on http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev             # runs on http://localhost:5173
```

> The Vite dev server proxies `/api` to `localhost:5000` automatically.

---

## API Endpoints

| Method | Endpoint              | Auth | Description               |
|--------|-----------------------|------|---------------------------|
| POST   | /api/auth/register    | ✗    | Register new user         |
| POST   | /api/auth/login       | ✗    | Login, returns JWT        |
| GET    | /api/auth/me          | ✓    | Get current user          |
| GET    | /api/habits           | ✓    | List all habits           |
| POST   | /api/habits           | ✓    | Create a habit            |
| PUT    | /api/habits/:id       | ✓    | Update habit              |
| DELETE | /api/habits/:id       | ✓    | Delete habit + logs       |
| GET    | /api/habits/:id/stats | ✓    | Habit stats + log history |
| GET    | /api/logs             | ✓    | Fetch logs (date range)   |
| GET    | /api/logs/today       | ✓    | Today's completions       |
| POST   | /api/logs/toggle      | ✓    | Toggle habit for a date   |

---

## Features

- 🔐 JWT authentication (register / login)
- ✅ Daily habit check-in with one click
- 🔥 Automatic streak calculation (current + longest)
- 📊 30-day activity heatmap
- 📈 Per-habit completion analytics with progress bars
- 🎨 Custom icon + color per habit
- 🔍 Habit search filter
- 📱 Responsive dark-mode UI

---

## Environment Variables (`backend/.env`)

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/habit-tracker
JWT_SECRET=change_this_to_a_long_random_string
JWT_EXPIRE=30d
NODE_ENV=development
```

## Tech Stack

| Layer    | Technology                     |
|----------|--------------------------------|
| Database | MongoDB + Mongoose             |
| Backend  | Node.js + Express              |
| Auth     | bcryptjs + JSON Web Tokens     |
| Frontend | React 18 + Vite                |
| Styling  | Tailwind CSS                   |
| Routing  | React Router v6                |
| HTTP     | Axios                          |
| Toasts   | react-hot-toast                |
