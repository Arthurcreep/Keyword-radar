const express = require('express');

const seedRoutes = require('./routes/seed.routes');
const keywordRoutes = require('./routes/keyword.routes');
const nicheRoutes = require('./routes/niche.routes');

const app = express();

app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/seeds', seedRoutes);
app.use('/api/keywords', keywordRoutes);
app.use('/api/niches', nicheRoutes);

app.use((err, req, res, next) => {
  res.status(500).json({
    success: false,
    message: err.message || 'Internal server error',
  });
});

module.exports = app;
