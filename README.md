# HobbyTrack — Track Your Passion. Celebrate Your Progress.

A modern, full-stack personal hobby management platform built with React, Tailwind CSS, Recharts, Node.js, Express, MongoDB, JWT, and Cloudinary.

## Project Structure

- `frontend/` — React + Vite + Tailwind CSS + React Router + Axios + Lucide React + Recharts
- `backend/` — Node.js + Express + Mongoose + JWT + Bcrypt + Multer + Cloudinary

## Prerequisites

- Node.js (v18+ LTS)
- MongoDB running locally on `mongodb://127.0.0.1:27017/hobbytrack` (or a MongoDB Atlas URI)
- Optional: Cloudinary account credentials for cloud image uploads (falls back cleanly to `backend/uploads/` locally when unconfigured)

## Setup & Running

### 1. Backend

```bash
cd backend
npm install
# Configure backend/.env (already pre-populated for local dev)
npm run dev
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.
