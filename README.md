# SkillSwap

A full-stack skill-swapping app.

- **Frontend:** React + Vite
- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT auth

## Project structure

```
skillswap/
├── backend/      # Express API
└── frontend/     # React app
```

## Setup

### 1. Backend
```bash
cd backend
npm install
copy .env.example .env      # Windows (use cp on Mac/Linux), then fill in real values
npm run dev
```
Runs on http://localhost:5001

### 2. Frontend
```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```
Runs on http://localhost:5173
