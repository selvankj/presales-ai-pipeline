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

// AI proxy routes
app.use('/api/ai', aiRouter);

// Config endpoint — tells the frontend what the server has available.
// Sends the app secret (so frontend can authenticate requests back to proxy)
// and which provider keys are configured server-side.
// NEVER sends the actual API key values — only booleans.
app.get('/api/config', (req, res) => {
  res.json({
    appSecret:    process.env.APP_SECRET    || null,
    hasClaudeKey: !!process.env.ANTHROPIC_API_KEY,
    hasOpenAIKey: !!process.env.OPENAI_API_KEY,
    hasGroqKey:   !!process.env.GROQ_API_KEY,
    hasGeminiKey: !!process.env.GEMINI_API_KEY,
  });
});

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', version: '1.0.0' }));

// Catch-all — serve frontend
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
    console.warn('  ⚠  APP_SECRET not set — /api/ai/* is unprotected.');
    console.warn('     Add APP_SECRET to your .env file.\n');
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    console.log('  ℹ  No ANTHROPIC_API_KEY in .env — users will enter their own key.\n');
  }
});
