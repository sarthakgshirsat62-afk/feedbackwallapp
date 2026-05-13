const express = require('express');
const OpenAI = require('openai').default;
const db = require('../db');

const router = express.Router();

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

router.post('/', async (req, res) => {
  if (!openai) {
    return res.status(503).json({ error: 'OPENAI_API_KEY is not configured on the server.' });
  }

  try {
    const feedbacks = db
      .prepare('SELECT id, author, content FROM feedbacks ORDER BY created_at ASC')
      .all();

    if (feedbacks.length === 0) {
      return res.status(400).json({ error: 'No feedback available to summarize.' });
    }

    const formatted = feedbacks
      .map((f, i) => `[${i + 1}] ${f.author}: ${f.content}`)
      .join('\n');

    const response = await openai.chat.completions.create({
      model: 'gpt-4.1-nano',
      messages: [
        {
          role: 'system',
          content: `You are an expert analyst. You will receive a numbered list of feedback entries, each prefixed with [N] AuthorName.
Your task:
1. Identify the key themes and patterns across all feedback.
2. Write a structured consolidated summary with the following sections:
   - **Overview**: 2-3 sentence high-level synthesis.
   - **Key Themes**: bullet points, each theme supported by inline citations like [1], [3], [5].
   - **Strengths Highlighted**: what areas are consistently praised or progressing well.
   - **Areas for Improvement**: common gaps or growth opportunities.
   - **Conclusion**: 1-2 sentences final takeaway.
Use inline citation numbers (e.g. [2], [7]) to reference specific feedback entries. Be concise and professional.`,
        },
        {
          role: 'user',
          content: `Here are ${feedbacks.length} feedback entries:\n\n${formatted}`,
        },
      ],
      max_tokens: 900,
      temperature: 0.4,
    });

    const summary = response.choices[0]?.message?.content?.trim() ?? '';

    // Build citation map so the frontend can show tooltips
    const citations = feedbacks.map((f, i) => ({
      index: i + 1,
      author: f.author,
      excerpt: f.content.length > 100 ? f.content.slice(0, 100) + '…' : f.content,
    }));

    res.json({ summary, citations, total: feedbacks.length });
  } catch (err) {
    console.error('summarize-all error:', err.message);
    res.status(500).json({ error: 'Failed to generate consolidated summary.' });
  }
});

module.exports = router;
