# CLAUDE.md — Feedback Wall

This is the primary context file for Claude Code.
Read this file first before every task. Then load the relevant doc file for the layer you are working on.

---

## What This App Does

A **Feedback Wall** — a digital sticky-note board where anyone can post a short comment
and see all feedback on a live, auto-updating wall. No login required.

---

## Docs Index

| File | What's Inside | When to Read |
|------|--------------|--------------|
| `docs/tech-stack.md` | All technology choices with reasons | Before any setup or config task |
| `docs/architecture.md` | Folder structure, system design, key decisions | Before structural changes |
| `docs/database.md` | SQLite schema, queries, DB conventions | Before any DB or model work |
| `docs/api.md` | All endpoints, request/response shapes, error handling | Before any route work |
| `docs/frontend.md` | Component tree, UI behaviour, styling rules, polling | Before any UI/component work |
| `docs/dev-setup.md` | How to install, run, and build the project | Before running or configuring the app |

**Rule: always read the relevant doc file before working on that layer.**

---

## Project Conventions

- **No TypeScript** — plain JavaScript (ES modules on frontend, CommonJS on backend)
- **No ORM** — raw SQL via `better-sqlite3` only
- **No auth** — app is fully public, no login/session logic
- **No external services** — everything runs locally, SQLite file lives inside the project
- **No UI libraries** — Tailwind CSS only (no shadcn, MUI, Chakra, etc.)
- **Error handling** — all Express routes must use try/catch; all React fetch calls must handle errors gracefully
- **Polling only** — live updates via `setInterval`, no WebSockets or SSE unless explicitly requested

---

## Port Conventions

| Service | Port |
|---------|------|
| Vite (frontend dev) | 5173 |
| Express (backend) | 3001 |

---

## Core Constraints

- Feedback `content`: max **280 characters**
- Feedback `author`: max **50 characters**, defaults to `"Anonymous"` if blank
- Wall displays newest feedback first (`ORDER BY created_at DESC`)
- Polling interval: **every 8 seconds**
- SQLite DB file lives at: `server/db/feedback.db`

---

## Doc Update Rules (Important)

These rules govern when Claude Code should update the docs. Follow them strictly.

### ✅ DO update docs when:
- A **new feature is added** (new page, new entity, new user-facing behaviour)
- An **API endpoint is added, removed, or its contract changes** (new fields, method, or URL)
- The **database schema changes** (new table, new column, altered constraint)
- A **new major dependency is added** to the tech stack
- The **folder structure changes significantly** (new top-level directory, new layer)
- A **port, env variable, or run command changes**

### ❌ DO NOT update docs when:
- Fixing a bug without changing any interface or schema
- Refactoring code internals (renaming variables, extracting a helper function)
- Changing styles, colours, spacing, or UI copy
- Adding code comments or cleaning up formatting
- Making performance tweaks that don't affect external behaviour

### How to update:
- Edit only the **specific section** that changed — do not rewrite whole files
- Keep the same tone and table/heading format as existing content
- Add a `_Last updated:_` line at the bottom of any file you modify
