const express = require('express');
const path = require('path');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Serve static files from React build
const buildPath = path.join(__dirname, '..', 'build');
app.use(express.static(buildPath));

// Fallback to index.html for SPA routes (Express 5 compatible pattern)
app.get('/*', (_req, res) => {
  res.sendFile(path.join(buildPath, 'index.html'));
});

const port = process.env.PORT || 4000;
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`✅ Production server running on http://localhost:${port}`);
});

 