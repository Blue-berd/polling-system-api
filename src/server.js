const express = require('express');
const path = require('node:path');
const questionRoutes = require('./routes/questionRoutes');
const optionRoutes = require('./routes/optionRoutes');

const app = express();
const port = Number(process.env.PORT) || 8000;

app.disable('x-powered-by');
app.use(express.json({ limit: '32kb' }));
app.use(express.urlencoded({ extended: false, limit: '32kb' }));
app.use('/questions', questionRoutes);
app.use('/options', optionRoutes);
app.get('/health', (_req, res) => res.json({ status: 'ok' }));
app.use((_req, res) => res.status(404).json({ error: 'route not found' }));
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(400).json({ error: 'invalid request body' });
});

if (require.main === module) {
  app.listen(port, () => console.log(`Polling API listening at http://localhost:${port}`));
}

module.exports = app;
