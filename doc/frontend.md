# Frontend — Feedback Wall

## Overview

| Property | Value |
|----------|-------|
| Framework | React 18 |
| Build tool | Vite 5 |
| Styling | Tailwind CSS 3 |
| State management | `useState` + `useEffect` only |
| Live updates | `setInterval` polling every 8 seconds |

---

## Component Tree

```
App.jsx                        ← polling lives here; owns feedbacks state
├── FeedbackForm.jsx           ← controlled form; calls POST on submit
└── FeedbackWall.jsx           ← receives feedbacks array as prop
    └── FeedbackCard.jsx       ← renders one feedback item (sticky-note style)
```

---

## Component Responsibilities

### App.jsx
- Owns the `feedbacks` array in state
- Runs `GET /api/feedbacks` on mount and every 8 seconds via `setInterval`
- Passes feedbacks down to `FeedbackWall`
- Passes a `onSubmitSuccess` callback to `FeedbackForm` to trigger an immediate re-fetch after a post

### FeedbackForm.jsx
- Controlled inputs for `author` (optional) and `content` (required)
- Shows live character count for `content` (max 280)
- Calls `POST /api/feedbacks` on submit
- Shows inline error message on failure
- Clears form and calls `onSubmitSuccess` on success
- Submit button is disabled while request is in flight

### FeedbackWall.jsx
- Receives `feedbacks` array as a prop
- Renders a responsive grid of `<FeedbackCard />` components
- Shows an empty state message when there are no feedbacks yet

### FeedbackCard.jsx
- Receives a single feedback object as a prop: `{ id, content, author, created_at }`
- Renders as a sticky-note style card
- Displays `author`, `content`, and a human-readable relative time (e.g. "2 minutes ago")
- No click/expand behaviour — cards are read-only display elements

---

## API Module

File: `client/src/api/feedbacks.js`

All fetch calls live here. Components import from this file — no raw `fetch()` in components.

```js
const BASE = '/api/feedbacks';

export async function getFeedbacks() {
  const res = await fetch(BASE);
  if (!res.ok) throw new Error('Failed to fetch feedbacks');
  return res.json();
}

export async function postFeedback({ content, author }) {
  const res = await fetch(BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content, author }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Failed to submit feedback');
  }
  return res.json();
}
```

---

## Polling Logic

Polling is set up in `App.jsx` using `useEffect`:

```js
useEffect(() => {
  const load = () => getFeedbacks().then(setFeedbacks).catch(console.error);
  load(); // immediate fetch on mount
  const interval = setInterval(load, 8000);
  return () => clearInterval(interval); // cleanup on unmount
}, []);
```

---

## Vite Proxy Config

File: `client/vite.config.js`

The proxy routes all `/api` requests to Express during development.
Components always call `/api/feedbacks` — never a hardcoded port.

```js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
});
```

---

## UI Behaviour Rules

- **Character counter** on the content field turns red when over 280 characters
- **Submit button** is disabled when: content is empty, content exceeds 280 chars, or request is in flight
- **Author field** placeholder text: `"Your name (optional)"`
- **Content field** placeholder text: `"Share your feedback…"`
- **Empty wall state**: show a centred message — `"No feedback yet. Be the first to post!"`
- **Error state**: show an inline error below the form — do not use browser `alert()`
- Dates on cards: relative format — `"just now"`, `"5 minutes ago"`, `"2 hours ago"`, `"3 days ago"`

---

## Styling Notes

- Sticky-note card aesthetic — slightly off-white or pastel background, subtle shadow, slight rotation variance
- Responsive grid: 1 column on mobile, 2 on tablet, 3–4 on desktop
- No external icon library — use plain Unicode characters or emoji if icons are needed
- Tailwind classes only — no custom CSS files

---

_Last updated: project initialisation_
