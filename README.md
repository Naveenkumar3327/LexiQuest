# LexiQuest 🎮

A gamified English learning platform built using the MERN stack. LexiQuest helps learners improve their vocabulary, grammar, and speaking skills through interactive quizzes, adaptive learning, and educational games.

## Features

- Interactive English learning levels
- Picture-based vocabulary learning
- Adaptive learning system
- Speaking and pronunciation practice
- Treasure Hunt game with 10 stages
- Interactive quizzes
- XP, coins, achievements, and daily streaks
- Student dashboard with progress tracking
- Admin dashboard with content management
- Dark and Light mode
- Responsive and animated UI

## Tech Stack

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

The repository includes a Render Blueprint in `render.yaml`. Apply it from **Render Dashboard → New → Blueprint** after pushing the repository to GitHub. It builds from `server`, compiles the TypeScript backend, and starts it with `npm start`.

If configuring a Web Service manually, use:

- **Root Directory:** `server`
- **Build Command:** `npm ci --include=dev && npm run build && npm prune --omit=dev`
- **Start Command:** `npm start`

Set `MONGODB_URI` to your MongoDB Atlas connection string and `CLIENT_URL` to your deployed frontend origin in Render's environment settings. Keep the JWT secrets private; the Blueprint generates them. The frontend is deployed separately and needs `VITE_API_URL=https://<your-render-service>.onrender.com/api`.

Check `https://<your-render-service>.onrender.com/api/health` after deployment. Do not run `npm run seed` or `npm run seed:admin` against production; they create accounts with publicly documented passwords.

---

## Deploy the Frontend to Vercel

The production frontend calls the Render backend at `https://lexiquest-1-3k5c.onrender.com/api`, configured in `client/.env.production`. `client/vercel.json` sends app routes to `index.html` so React Router works when a page is refreshed or opened directly.

1. Push the repository to GitHub, then import `Naveenkumar3327/LexiQuest` into Vercel.
2. Set **Root Directory** to `client` and select the Vite framework preset.
3. Use **Install Command** `npm ci --include=dev`, **Build Command** `npm run build`, and **Output Directory** `dist`.
4. In the Vercel project's **Environment Variables**, add `VITE_API_URL` with value `https://lexiquest-1-3k5c.onrender.com/api` for the Production environment. (The same value is already in `client/.env.production`.) Deploy the project.
5. In the Render backend service's **Environment** settings, set `CLIENT_URL` to the exact production Vercel origin (for example, `https://<your-project>.vercel.app`, without a trailing slash). Save and let the backend redeploy; CORS and credentialed login requests require this.
6. Verify the frontend at its Vercel URL and check `https://lexiquest-1-3k5c.onrender.com/api/health`. Vercel uses `client/vercel.json` for SPA route rewrites.

If the backend domain changes, update `client/.env.production` and the Vercel `VITE_API_URL` environment variable, then redeploy the frontend.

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

- `GET /` — API status and health-check URL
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
