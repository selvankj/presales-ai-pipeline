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

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', version: '1.0.0' }));

// Config endpoint — exposes only the APP_SECRET to the frontend (not AI keys)
// The frontend uses this secret to authenticate its own requests to /api/ai/*
// AI provider keys stay server-side only
app.get('/api/config', (req, res) => {
  res.json({
    appSecret: process.env.APP_SECRET || '',
    // Tell the frontend which providers are pre-configured server-side
    // so it knows it doesn't need to ask for those keys in the UI
    providers: {
      claude:  !!process.env.ANTHROPIC_API_KEY,
      openai:  !!process.env.OPENAI_API_KEY,
      groq:    !!process.env.GROQ_API_KEY,
      gemini:  !!process.env.GEMINI_API_KEY,
      ollama:  !!process.env.OLLAMA_URL,
    }
  });
});

// Catch-all — serve index.html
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
  if (!process.env.APP_SECRET) {
    console.warn('  ⚠  APP_SECRET not set — proxy is unprotected.');
    console.warn('     Add APP_SECRET=your-random-string to .env\n');
  }
});
