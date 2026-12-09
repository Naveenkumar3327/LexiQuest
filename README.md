# LexiQuest — Gamified English Learning Website (MERN Stack — Local Development)

A full-stack, locally hosted **Gamified English Learning Platform** built with **MongoDB Community Server**, **Express.js**, **React**, and **Node.js** using TypeScript. Designed to run 100% locally with **zero cloud dependencies, zero MongoDB Atlas, and zero paid APIs**.

---

## Features

- **Landing Page & Auth**: Student registration, JWT access tokens, secure `httpOnly` refresh token cookies, `bcrypt` password hashing, and role-based student/admin protection.
- **Student Dashboard**: Real-time XP, Coins, Daily Streak, Leaderboard Rank, Adaptive Difficulty, Daily Challenges, and Recharts score visualization.
- **Beginner / Intermediate / Advanced Levels**: 3 structured proficiency tiers and 18 guided lessons with audio examples.
- **Local Rule-Based Adaptive Engine**: Deterministic difficulty progression (`>= 80%` step up, `50–79%` maintain, `< 50%` revise & simplify) with weak/strong topic tracking.
- **Picture-Based Vocabulary Learning**: 108 vocabulary words across 12 categories (`Animals`, `Fruits`, `Vegetables`, `Colors`, `Nature`, `Household items`, `Transportation`, `Education`, `Food`, `Human body`, `Emotions`, `Daily activities`) with locally bundled SVG illustrations, audio playback, and mastery tracking.
- **Browser Speaking Practice**: Built-in Web Speech API (`SpeechSynthesis` & `SpeechRecognition`) with basic word-matching feedback, retry flow, and friendly browser compatibility notice.
- **10-Stage Treasure Hunt Game**: Interactive SVG island map with sequential unlocking, riddles, word scrambles, clues, hints, and collectible treasures.
- **Interactive Quiz Engine**: 21 quizzes featuring multiple-choice, fill-in-the-blank, and picture-match questions with duplicate-reward prevention.
- **Gamification Suite**: XP, Coins, 12 Achievements, 5 Daily Challenges, Streak System, Leaderboard, and customizable Student Profile.
- **Admin Studio**: Analytics & reports (Recharts), enrolled student monitoring, and full CRUD management for Vocabulary, Quizzes, and Treasure Hunt stages.
- **Modern UI/UX**: Indigo, violet, lavender, and sky-blue palette with glassmorphism cards, Framer Motion & GSAP animations, responsive layout, and Dark/Light mode.

---

## MERN Technology Stack

- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS, Framer Motion, GSAP, Rive, React Router DOM, TanStack Query, Zustand, React Hook Form, Zod, Recharts, Lucide React, Axios.
- **Backend**: Node.js, Express.js, TypeScript, JWT, bcrypt, Zod, Helmet, Cookie Parser, CORS.
- **Database**: Local MongoDB Community Server + Mongoose ODM + MongoDB Compass.

---

## Architecture & Folder Structure

```text
gamified-english-learning/
├── client/
│   ├── public/
│   │   ├── animations/       # Local mascot animation config
│   │   ├── images/vocab/     # 109 local SVG illustrations + hero SVG
│   │   └── sounds/           # Local WAV sound effects (success, coin, level-up, click)
│   └── src/
│       ├── components/       # Reusable UI, SafeImage, Mascot, AppLayout
│       ├── hooks/            # Auth initialization hook
│       ├── pages/            # All 20 student & admin modules
│       ├── routes/           # ProtectedRoute wrapper
│       ├── services/         # Axios instance with refresh interceptor
│       ├── store/            # Zustand auth & theme stores
│       ├── types/            # Shared TypeScript interfaces
│       └── utils/            # Sound & Web Speech synthesis helpers
├── server/
│   ├── src/
│   │   ├── config/           # Environment & local MongoDB connection
│   │   ├── controllers/      # REST API controllers
│   │   ├── middleware/       # Auth, Admin, DB availability, Error handling
│   │   ├── models/           # Mongoose schemas + RewardTransaction unique lock
│   │   ├── routes/           # Express API routers
│   │   ├── seeders/          # Idempotent seed & seed:admin scripts
│   │   ├── services/         # Adaptive engine, Gamification, Speaking comparator
│   │   ├── tests/            # Vitest + Supertest API integration tests
│   │   ├── utils/            # JWT & user sanitizer
│   │   └── validators/       # Zod request schemas
│   ├── .env
│   └── .env.example
├── scripts/
│   └── generateAssets.mjs    # Local SVG & WAV asset generator
├── package.json
└── README.md
```

---

## Local MongoDB & MongoDB Compass Setup

1. **Install MongoDB Community Server**:
   - Download and install MongoDB Community Server for your OS and start the `MongoDB` service.
   - Verify it is listening on `127.0.0.1:27017`.
2. **Connect with MongoDB Compass**:
   - Open MongoDB Compass.
   - Use connection string: `mongodb://127.0.0.1:27017`
   - After running the seed script, inspect the database `gamified_english_learning`.

---

## Environment Configuration

`server/.env` (already configured for local development; see `server/.env.example`):

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/gamified_english_learning
JWT_ACCESS_SECRET=replace_with_local_dev_secret
JWT_REFRESH_SECRET=replace_with_local_dev_refresh_secret
CLIENT_URL=http://localhost:5173
ACCESS_TOKEN_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=7d
```

---

## Deploy the Backend to Render

The repository includes a Render Blueprint (`render.yaml`) for deploying the API as a Node web service.

1. Push the repository to GitHub and create a MongoDB database on MongoDB Atlas (Render does not provide a MongoDB service).
2. In Atlas, create a database user and allow network access from Render. For services without static outbound IPs, Atlas may require allowing `0.0.0.0/0`; use a strong database password and restrict access further if you have a static outbound IP.
3. In the Render Dashboard, choose **New → Blueprint**, connect this repository, and apply the `render.yaml` blueprint. Render builds and starts the backend from the `server` directory.
4. Provide these values when prompted or in the service's **Environment** settings:
   - `MONGODB_URI`: the Atlas connection string, including the database name `gamified_english_learning`.
   - `CLIENT_URL`: the exact origin of your deployed frontend (for example, `https://your-frontend.example.com`, with no trailing slash). Set this before using browser-based login.
   - Render generates `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` for you. Keep them private and do not commit them.
5. After deployment, check `https://<your-render-service>.onrender.com/api/health`. A healthy response reports `"status": "ok"` and `"database": "connected"`.

The frontend is not deployed by this Blueprint. When deploying it separately, set its `VITE_API_URL` environment variable to `https://<your-render-service>.onrender.com/api` and set `CLIENT_URL` to that frontend's origin in Render. If you change either domain, update the corresponding setting.

**Production warning:** Do not run `npm run seed` or `npm run seed:admin` against the production database. These development seed scripts create accounts with publicly documented passwords.

---

## Installation, Seeding & Running Locally

1. **Install all dependencies**:
   ```bash
   npm run install:all
   ```
2. **Seed local MongoDB** (idempotent — safe to run multiple times):
   ```bash
   npm run seed
   npm run seed:admin
   ```
   **Seeded Development Accounts**:
   - **Student**: `student@local.dev` / `Student123!`
   - **Admin**: `admin@local.dev` / `Admin123!`
3. **Start both Frontend & Backend concurrently**:
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000/api`
4. **Other Useful Commands**:
   - `npm run dev:client` — Start React frontend only
   - `npm run dev:server` — Start Express backend only
   - `npm run build` — Build both server and client
   - `npm run test` — Run backend (Supertest) and frontend (RTL) test suites

---

## Local API Endpoints

- `GET /api/health` — Backend & local MongoDB connectivity check
- `POST /api/auth/register` | `POST /api/auth/login` | `POST /api/auth/refresh` | `POST /api/auth/logout`
- `GET /api/auth/me` | `PATCH /api/auth/profile` | `POST /api/auth/verify-local`
- `GET /api/learning/levels` | `GET /api/learning/lessons` | `GET /api/learning/lessons/:slug` | `POST /api/learning/lessons/:id/complete` | `GET /api/learning/adaptive`
- `GET /api/vocabulary` | `POST /api/vocabulary/:id/master`
- `GET /api/quizzes` | `GET /api/quizzes/:id` | `POST /api/quizzes/:id/submit` | `GET /api/quizzes/attempts/me`
- `GET /api/treasure-hunt` | `POST /api/treasure-hunt/:stageNumber/submit`
- `GET /api/speaking/prompts` | `POST /api/speaking/compare`
- `GET /api/gamification/dashboard` | `GET /api/gamification/achievements` | `GET /api/gamification/daily-challenges` | `GET /api/gamification/leaderboard`
- `GET /api/admin/analytics` | `GET /api/admin/students` | CRUD `/api/admin/vocabulary`, `/api/admin/quizzes`, `/api/admin/treasure-stages`

---

## Troubleshooting MongoDB Connection Errors

- **`MongoServerSelectionError` / `ECONNREFUSED 127.0.0.1:27017`**:
  - On Windows: Open Services (`services.msc`) and verify **MongoDB Server (MongoDB)** is **Running**, or run `net start MongoDB` in an elevated terminal.
- **API returns `503 database_unavailable`**:
  - The backend intentionally refuses to fall back to in-memory storage when local MongoDB is stopped. Start MongoDB and refresh.
- **Speech Recognition unavailable**:
  - Use Google Chrome or Microsoft Edge on `http://localhost:5173` with microphone access allowed.
