# Tech Stack — Feedback Wall

## At a Glance

| Layer | Technology | Version |
|-------|-----------|---------|
| Frontend framework | React | 18 |
| Frontend build tool | Vite | 5 |
| Styling | Tailwind CSS | 3 |
| Backend runtime | Node.js | 20+ |
| Backend framework | Express | 4 |
| Database | SQLite via `better-sqlite3` | latest |
| Dev runner | `concurrently` + `nodemon` | latest |
| CORS | `cors` (Express middleware) | latest |
| Env config | `dotenv` | latest |

---

## Frontend

### React 18 + Vite
- Fast dev server with HMR (Hot Module Replacement)
- Component-based architecture — maps naturally to a "wall of cards" UI
- Vite's `/api` proxy eliminates CORS issues during development

### Tailwind CSS
- Utility-first — sticky-note aesthetic is quick to build and easy to tweak
- No CSS files to manage
- Configured via `tailwind.config.js` and `postcss.config.js`

### No state management library
- `useState` + `useEffect` is sufficient for this app's complexity
- No Redux, Zustand, or Context needed at this scale

---

## Backend

### Node.js + Express
- Minimal boilerplate — two routes is all this app needs
- Synchronous `better-sqlite3` fits naturally with Express's synchronous handler style
- Easy to extend later (rate limiting, middleware, etc.)

### better-sqlite3
- Synchronous API — no async/await complexity in route handlers
- Fastest SQLite library for Node.js
- DB file auto-created on first run

### cors
- Allows Vite dev server (port 5173) to call Express (port 3001) during development
- In production, Express serves the built React app — CORS middleware not needed

### dotenv
- Manages `PORT` and any future environment variables via `.env` file
- `.env` is gitignored; `.env.example` is committed

---

## Database

### SQLite
- File-based — no separate database server to install or run
- DB file lives inside the project at `server/db/feedback.db`
- Perfect for a single-server, low-to-medium traffic app

---

## Dev Tooling

### concurrently
- Runs the Vite dev server and Express server with a single `npm run dev` from project root
- Colour-coded output — frontend and backend logs are visually separated

### nodemon
- Watches `server/` for changes and auto-restarts Express
- Configured to ignore `server/db/` so DB file writes don't trigger restarts

---

## What Was Deliberately Left Out

| Thing | Reason Excluded |
|-------|----------------|
| TypeScript | Adds setup overhead; plain JS is faster to scaffold and iterate |
| ORM (Prisma, Drizzle) | Overkill for one table; raw SQL is explicit and simple |
| Auth / sessions | Core requirement is a public wall — no login needed |
| WebSockets / SSE | Polling every 8s is sufficient; simpler to reason about |
| UI component library | Tailwind alone covers all UI needs at this scale |
| Docker | Local SQLite file makes containerisation unnecessary for now |

---

_Last updated: project initialisation_
