# Juridika — Legal platform (React + Node/Express)

A small, practical README tailored for contributors and developers. Juridika is a full-stack web app that connects clients and lawyers (Tunisia-focused initially).

Goals
- Help contributors run the app locally (backend + frontend).
- Describe environment variables and common commands.
- Point to repo layout and helpful troubleshooting tips.

Repository layout

```
Juridika/
├─ backend/        # Node.js / Express API
├─ frontend/       # React app (Create React App)
└─ README.md       # This file
```

Prerequisites

- Node.js 14+ (install from https://nodejs.org)
- npm (bundled with Node.js)
- MongoDB (local or MongoDB Atlas)
- Git

Quick start (development)

1) Clone the repo

```powershell
git clone <repository-url>
cd Juridika
```

2) Start backend

```powershell
cd backend
npm install
# create a `.env` file (example below)
npm run dev
```

Backend example `.env` (backend/.env)

```
MONGO_URI=mongodb://localhost:27017/juridika
JWT_SECRET=replace_this_with_a_secret
PORT=4000
```

3) Start frontend

```powershell
cd frontend
npm install
npm start
```

The frontend runs on http://localhost:3000 by default and the backend on http://localhost:4000 (adjust ports in `.env` if needed).

Common scripts

- Backend
   - npm run dev — start backend in development (nodemon)
   - npm start — production start

- Frontend
   - npm start — development (CRA)
   - npm run build — production build

Environment variables (summary)

- backend/.env
   - MONGO_URI — MongoDB connection string
   - JWT_SECRET — secret for signing JWT tokens
   - PORT — server port

Internationalization (i18next)

The frontend uses i18next for translations. Translation files are located in `frontend/src/locales/`.

- English: `frontend/src/locales/en/translation.json`
- Arabic: `frontend/src/locales/ar/translation.json`

To add new languages:
1. Create a new folder under `locales/` (e.g., `fr/`)
2. Add `translation.json` with translated strings
3. Update `frontend/src/i18n/index.js` to import and include the new language
4. Update the language switcher in `Navbar.js` to include the new language

Quick testing credentials (development only)

- Client: test1@example.com / password123
- Admin: admin@juridika.com / admin123
- Lawyer: avocat1@example.com / avocat12345

Where to look in the code

- backend/Controllers — request handlers
- backend/Model — Mongoose models (Avocat, Client, RendezVous, Case)
- backend/Routes — API routes
- backend/middleware — auth and role checks
- frontend/src/components — reusable UI
- frontend/src/pages — route-level pages
- frontend/src/services — API client helpers

Troubleshooting 

- Backend fails to connect to MongoDB: verify `MONGO_URI` and network access.
- Auth issues: confirm `JWT_SECRET` matches frontend expectations and tokens are stored (localStorage/session).
- CORS: update backend CORS config to allow frontend origin during development.

