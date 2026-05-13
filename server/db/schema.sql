CREATE TABLE IF NOT EXISTS feedbacks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  content TEXT NOT NULL,
  author TEXT NOT NULL DEFAULT 'Anonymous',
  summary TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
