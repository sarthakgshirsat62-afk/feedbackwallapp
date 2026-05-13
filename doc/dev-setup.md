# Dev Setup — Feedback Wall

## Prerequisites

| Tool | Minimum version | Check with |
|------|----------------|------------|
| Node.js | 20.x | `node -v` |
| npm | 9.x | `npm -v` |

---

## First-Time Setup

```bash
# 1. Clone the repo and enter the project
git clone <repo-url>
cd feedback-wall

# 2. Install all dependencies (root package.json covers everything)
npm install
```

That's it. The SQLite database file is created automatically when the server starts for the first time.

---

## Running in Development

```bash
npm run dev
```

This single command uses `concurrently` to start:

| Process | URL | Notes |
|---------|-----|-------|
| Vite (frontend) | http://localhost:5173 | HMR enabled |
| Express (backend) | http://localhost:3001 | nodemon watches `server/` |

Open **http://localhost:5173** in your browser.

---

## Environment Variables

The `.env` file lives at project root. It is gitignored.
Copy `.env.example` to get started:

```bash
cp .env.example .env
```

**`.env.example`**
```
PORT=3001
```

Only `PORT` is needed right now. Express falls back to `3001` if `.env` is missing.

---

## Available Scripts

| Command | What it does |
|---------|-------------|
| `npm run dev` | Starts Vite + Express concurrently |
| `npm run dev:client` | Starts Vite only |
| `npm run dev:server` | Starts Express only (with nodemon) |
| `npm run build` | Builds the React app to `client/dist/` |

---

## Project Dependencies

### Runtime dependencies
```json
{
  "better-sqlite3": "^9.x",
  "cors": "^2.x",
  "dotenv": "^16.x",
  "express": "^4.x"
}
```

### Dev dependencies
```json
{
  "@vitejs/plugin-react": "^4.x",
  "autoprefixer": "^10.x",
  "concurrently": "^8.x",
  "nodemon": "^3.x",
  "postcss": "^8.x",
  "react": "^18.x",
  "react-dom": "^18.x",
  "tailwindcss": "^3.x",
  "vite": "^5.x"
}
```

---

## Root package.json Scripts Reference

```json
{
  "scripts": {
    "dev": "concurrently \"npm run dev:server\" \"npm run dev:client\"",
    "dev:client": "vite client",
    "dev:server": "nodemon server/index.js",
    "build": "vite build client"
  }
}
```

---

## Database Access (Manual)

To inspect or query the SQLite DB directly during development:

```bash
# Open the SQLite shell
npx better-sqlite3 server/db/feedback.db

# Useful queries
SELECT * FROM feedbacks ORDER BY created_at DESC;
SELECT COUNT(*) FROM feedbacks;
DELETE FROM feedbacks;   -- wipe all data (dev only)
```

---

## Common Issues

| Problem | Fix |
|---------|-----|
| Port 3001 already in use | Change `PORT` in `.env` and update Vite proxy in `vite.config.js` |
| `feedback.db` permission error | Delete the file and restart — it will be recreated |
| Vite can't reach the API | Make sure Express is running; check the proxy in `vite.config.js` |
| `better-sqlite3` build error | Run `npm rebuild better-sqlite3` — it has a native addon |

---

_Last updated: project initialisation_
