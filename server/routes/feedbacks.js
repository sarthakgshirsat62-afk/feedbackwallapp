const express = require('express');
const db = require('../db');

const router = express.Router();

router.get('/', (req, res) => {
  try {
    const feedbacks = db.prepare('SELECT * FROM feedbacks ORDER BY created_at DESC').all();
    res.json(feedbacks);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch feedbacks' });
  }
});

router.post('/', (req, res) => {
  try {
    const { content, author, summary } = req.body;

    if (!content || typeof content !== 'string' || content.trim().length === 0) {
      return res.status(400).json({ error: 'content is required' });
    }
    if (content.length > 280) {
      return res.status(400).json({ error: 'content must be 280 characters or fewer' });
    }

    const resolvedAuthor =
      !author || typeof author !== 'string' || author.trim().length === 0
        ? 'Anonymous'
        : author.trim();

    if (resolvedAuthor.length > 50) {
      return res.status(400).json({ error: 'author must be 50 characters or fewer' });
    }

    const resolvedSummary = typeof summary === 'string' && summary.trim().length > 0
      ? summary.trim()
      : null;

    const created = db
      .prepare('INSERT INTO feedbacks (content, author, summary) VALUES (?, ?, ?) RETURNING *')
      .get(content.trim(), resolvedAuthor, resolvedSummary);

    res.status(201).json(created);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create feedback' });
  }
});

router.patch('/:id/summary', (req, res) => {
  try {
    const { id } = req.params;
    const { summary } = req.body;

    if (!summary || typeof summary !== 'string' || summary.trim().length === 0) {
      return res.status(400).json({ error: 'summary is required' });
    }

    const updated = db
      .prepare('UPDATE feedbacks SET summary = ? WHERE id = ? RETURNING *')
      .get(summary.trim(), Number(id));

    if (!updated) return res.status(404).json({ error: 'Feedback not found' });

    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to save summary' });
  }
});

module.exports = router;
