require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const aiRouter = require('./routes/ai');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, '../public')));
app.use('/api/ai', aiRouter);
app.get('/api/health', (req, res) => res.json({ status: 'ok', version: '1.0.0' }));

// Catch-all — serve index.html (Express 5 compatible)
app.use((req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.listen(PORT, () => {
  console.log('');
  console.log('  ╔══════════════════════════════════════════╗');
  console.log('  ║   PreSales AI Pipeline  —  Running ✓     ║');
  console.log('  ╠══════════════════════════════════════════╣');
  console.log(`  ║   Local  →  http://localhost:${PORT}          ║`);
  console.log('  ║   Stop   →  Ctrl + C                     ║');
  console.log('  ╚══════════════════════════════════════════╝');
  console.log('');
});
