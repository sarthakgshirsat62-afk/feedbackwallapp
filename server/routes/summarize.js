const express = require('express');
const OpenAI = require('openai').default;

const router = express.Router();

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

router.post('/', async (req, res) => {
  if (!openai) {
    return res.status(503).json({ error: 'OPENAI_API_KEY is not configured on the server.' });
  }

  const { content, author } = req.body;

  if (!content || typeof content !== 'string' || content.trim().length === 0) {
    return res.status(400).json({ error: 'content is required' });
  }

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4.1-nano',
      messages: [
        {
          role: 'system',
          content:
            'You are a concise summarizer. Summarize the feedback in 1–2 short, clear sentences. Be specific and neutral. Do not repeat the author name or start with "The feedback".',
        },
        {
          role: 'user',
          content: `Author: ${author || 'Anonymous'}\nFeedback: ${content.trim()}`,
        },
      ],
      max_tokens: 80,
      temperature: 0.4,
    });

    const summary = response.choices[0]?.message?.content?.trim() ?? '';
    res.json({ summary });
  } catch (err) {
    console.error('OpenAI error:', err.message);
    res.status(500).json({ error: 'Failed to generate summary. Check your API key.' });
  }
});

module.exports = router;
