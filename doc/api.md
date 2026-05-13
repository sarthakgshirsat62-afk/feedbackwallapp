# API — Feedback Wall

## Overview

| Property | Value |
|----------|-------|
| Base URL (dev) | `http://localhost:3001` |
| Prefix | `/api` |
| Format | JSON request and response |
| Auth | None — all endpoints are public |

---

## Endpoints

### GET /api/feedbacks

Fetch all feedback entries, newest first.

**Request**
```
GET /api/feedbacks
```
No query params. No request body.

**Success — 200 OK**
```json
[
  {
    "id": 3,
    "content": "This is amazing!",
    "author": "Priya",
    "created_at": "2025-01-15T10:32:00"
  },
  {
    "id": 2,
    "content": "Love the sticky note vibe.",
    "author": "Anonymous",
    "created_at": "2025-01-15T09:10:00"
  }
]
```

**Error — 500**
```json
{ "error": "Failed to fetch feedbacks" }
```

---

### POST /api/feedbacks

Submit a new feedback entry.

**Request**
```
POST /api/feedbacks
Content-Type: application/json
```

**Request Body**
```json
{
  "content": "Your feedback here",
  "author": "Your name"
}
```

| Field | Required | Rules |
|-------|----------|-------|
| `content` | Yes | Non-empty string, max 280 characters |
| `author` | No | String, max 50 characters. Omit or send blank → stored as `"Anonymous"` |

**Success — 201 Created**

Returns the full created record so the frontend can use it immediately.
```json
{
  "id": 4,
  "content": "Your feedback here",
  "author": "Your name",
  "created_at": "2025-01-15T11:00:00"
}
```

**Validation Error — 400**
```json
{ "error": "Content is required and must be 280 characters or less" }
```

**Server Error — 500**
```json
{ "error": "Failed to save feedback" }
```

---

## Route Implementation Reference

File: `server/routes/feedbacks.js`

```js
const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/feedbacks
router.get('/', (req, res) => {
  try {
    const feedbacks = db
      .prepare('SELECT id, content, author, created_at FROM feedbacks ORDER BY created_at DESC')
      .all();
    res.json(feedbacks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch feedbacks' });
  }
});

// POST /api/feedbacks
router.post('/', (req, res) => {
  try {
    const { content, author } = req.body;
    const trimmedContent = (content || '').trim();
    const trimmedAuthor = (author || '').trim() || 'Anonymous';

    if (!trimmedContent || trimmedContent.length > 280) {
      return res.status(400).json({ error: 'Content is required and must be 280 characters or less' });
    }
    if (trimmedAuthor.length > 50) {
      return res.status(400).json({ error: 'Author name must be 50 characters or less' });
    }

    const result = db
      .prepare('INSERT INTO feedbacks (content, author) VALUES (?, ?)')
      .run(trimmedContent, trimmedAuthor);

    const created = db
      .prepare('SELECT id, content, author, created_at FROM feedbacks WHERE id = ?')
      .get(result.lastInsertRowid);

    res.status(201).json(created);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to save feedback' });
  }
});

module.exports = router;
```

---

## Express App Setup Reference

File: `server/index.js`

```js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const feedbackRoutes = require('./routes/feedbacks');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use('/api/feedbacks', feedbackRoutes);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
```

---

_Last updated: project initialisation_
