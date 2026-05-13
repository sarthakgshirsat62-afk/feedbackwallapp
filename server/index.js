const express = require('express');
const cors = require('cors');
require('dotenv').config();

const feedbacksRouter = require('./routes/feedbacks');
const summarizeRouter = require('./routes/summarize');
const summarizeAllRouter = require('./routes/summarizeAll');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

app.use('/api/feedbacks', feedbacksRouter);
app.use('/api/summarize', summarizeRouter);
app.use('/api/summarize-all', summarizeAllRouter);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
