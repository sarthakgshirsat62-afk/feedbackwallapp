# Database — Feedback Wall

## Overview

| Property | Value |
|----------|-------|
| Engine | SQLite |
| Library | `better-sqlite3` |
| File location | `server/db/feedback.db` |
| Git status | `feedback.db` is gitignored; `schema.sql` is committed |
| Initialisation | Auto-created on first server start |

---

## Schema

```sql
-- server/db/schema.sql

CREATE TABLE IF NOT EXISTS feedbacks (
  id          INTEGER  PRIMARY KEY AUTOINCREMENT,
  content     TEXT     NOT NULL CHECK(length(content) <= 280),
  author      TEXT     NOT NULL DEFAULT 'Anonymous' CHECK(length(author) <= 50),
  created_at  TEXT     NOT NULL DEFAULT (datetime('now'))
);
```

### Column Reference

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| `id` | INTEGER | Primary key, autoincrement | Never set manually |
| `content` | TEXT | NOT NULL, max 280 chars | Validated at API layer too |
| `author` | TEXT | NOT NULL, max 50 chars, default `'Anonymous'` | Blank input → `'Anonymous'` |
| `created_at` | TEXT | NOT NULL, default `datetime('now')` | ISO 8601 string; format in frontend |

---

## DB Connection Setup

File: `server/db.js`

```js
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, 'db', 'feedback.db');
const SCHEMA_PATH = path.join(__dirname, 'db', 'schema.sql');

const db = new Database(DB_PATH);

// Run schema on every startup — CREATE TABLE IF NOT EXISTS is safe to repeat
const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
db.exec(schema);

module.exports = db;
```

---

## Queries

### Fetch all feedbacks (newest first)
```sql
SELECT id, content, author, created_at
FROM feedbacks
ORDER BY created_at DESC;
```

### Insert a new feedback
```sql
INSERT INTO feedbacks (content, author)
VALUES (?, ?);
```
Always use parameterized queries (`?`). Never interpolate user input into SQL strings.

### Fetch a single feedback by ID (used after insert to return created record)
```sql
SELECT id, content, author, created_at
FROM feedbacks
WHERE id = ?;
```

---

## Conventions

- Use `better-sqlite3` **synchronous** methods only: `.all()`, `.get()`, `.run()`
- Validate `content` length and presence **in the route handler** before hitting the DB
- `created_at` is stored as a plain TEXT string — all date formatting happens in the frontend
- The `db` instance is a singleton — import it directly into routes from `server/db.js`
- Never expose a raw query builder or dynamic table name to user input

---

## Seed Data (Development Only)

To pre-populate the wall during development, run this in the SQLite shell
(`npx better-sqlite3 server/db/feedback.db`) or add a temporary seed script:

```sql
INSERT INTO feedbacks (content, author) VALUES
  ('This feedback wall is such a cool idea!', 'Priya'),
  ('Really clean UI. Love the sticky note vibe.', 'Anonymous'),
  ('Would love a dark mode version of this.', 'Ravi'),
  ('Simple and effective. Great work!', 'Anonymous'),
  ('Can we add emoji reactions? 🙌', 'Meera');
```

---

_Last updated: project initialisation_
