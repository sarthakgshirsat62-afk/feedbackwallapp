# Architecture — Feedback Wall

## Folder Structure

```
feedback-wall/
├── CLAUDE.md                        # Claude Code primary context
├── docs/                            # All spec and context files
│   ├── tech-stack.md
│   ├── architecture.md              # This file
│   ├── database.md
│   ├── api.md
│   ├── frontend.md
│   └── dev-setup.md
│
├── client/                          # React + Vite frontend
│   ├── index.html
│   ├── vite.config.js               # Includes /api proxy to Express
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── src/
│       ├── main.jsx                 # React entry point
│       ├── App.jsx                  # Root component, polling lives here
│       ├── api/
│       │   └── feedbacks.js         # All fetch() calls to the backend
│       └── components/
│           ├── FeedbackForm.jsx     # Name + content inputs, submit button
│           ├── FeedbackCard.jsx     # Single sticky-note card
│           └── FeedbackWall.jsx     # Grid/wall layout of all cards
│
├── server/                          # Express backend
│   ├── index.js                     # Express app setup, middleware, listen
│   ├── db.js                        # better-sqlite3 connection + schema init
│   ├── db/
│   │   ├── schema.sql               # Table definitions (committed to git)
│   │   └── feedback.db              # SQLite file (gitignored, auto-created)
│   └── routes/
│       └── feedbacks.js             # GET + POST /api/feedbacks
│
├── .env                             # Local env vars (gitignored)
├── .env.example                     # Env var template (committed)
├── .gitignore
└── package.json                     # Root package — scripts use concurrently
```

---

## System Design

```
┌─────────────────────────────────┐
│         Browser (React)         │
│                                 │
│  FeedbackForm   FeedbackWall    │
│      │               ▲          │
│      │ POST          │ GET       │
│      │          every 8s        │
└──────┼───────────────┼──────────┘
       │               │
       ▼               │
┌─────────────────────────────────┐
│     Express Server :3001        │
│                                 │
│  POST /api/feedbacks            │
│  GET  /api/feedbacks            │
└──────────────┬──────────────────┘
               │ better-sqlite3
               │ (synchronous)
               ▼
┌─────────────────────────────────┐
│   SQLite — feedback.db          │
│                                 │
│   table: feedbacks              │
└─────────────────────────────────┘
```

---

## Request Flow

### Viewing the wall
1. React mounts → `useEffect` fires `GET /api/feedbacks` immediately
2. Express queries SQLite → returns JSON array
3. React renders each item as a `<FeedbackCard />`
4. `setInterval` repeats step 1 every 8 seconds

### Submitting feedback
1. User fills form → clicks Submit
2. React sends `POST /api/feedbacks` with `{ content, author }`
3. Express validates → inserts into SQLite → returns created record
4. React clears the form; next poll picks up the new card automatically

---

## Key Design Decisions

### Vite proxy for `/api`
Vite is configured to proxy all `/api/*` requests to `http://localhost:3001`.
This means the frontend always calls `/api/feedbacks` — never a hardcoded host.
In production, Express serves the built React app and the proxy is not needed.

### Synchronous DB access
`better-sqlite3` is synchronous. This fits Express route handlers naturally —
no async/await, no promise chains, just clean procedural code.

### Polling over WebSockets
Polling every 8 seconds means each client opens a short HTTP request instead of
maintaining a persistent connection. Simpler to implement, debug, and scale.
Acceptable UX for a feedback wall where real-time precision is not critical.

### Single package.json at root
`concurrently` runs both Vite and Express from root-level scripts.
`client/` and `server/` do not have their own `package.json` files.
All dependencies are installed at the root.

---

_Last updated: project initialisation_
