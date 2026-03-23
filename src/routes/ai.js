const express = require('express');
const axios = require('axios');
const router = express.Router();

// ─────────────────────────────────────────
// APP SECRET GUARD
// Rejects any request that doesn't carry the correct x-app-secret header.
// Set APP_SECRET in .env (local) and in your hosting platform env vars.
// The frontend reads it from /api/config and sends it with every request.
// ─────────────────────────────────────────
router.use((req, res, next) => {
  const appSecret = process.env.APP_SECRET;
  if (!appSecret) {
    // No secret configured — warn in console but allow through (dev mode)
    console.warn('[WARN] APP_SECRET not set. Set it in .env to protect your API proxy.');
    return next();
  }
  const provided = req.headers['x-app-secret'];
  if (!provided || provided !== appSecret) {
    return res.status(401).json({ error: { message: 'Unauthorised. Invalid or missing app secret.' } });
  }
  next();
});

// ─────────────────────────────────────────
// HELPER
// ─────────────────────────────────────────
async function forwardRequest(url, headers, body, res) {
  try {
    const r = await axios.post(url, body, { headers, timeout: 120000 });
    res.json(r.data);
  } catch (err) {
    const status = err.response?.status || 502;
    const data   = err.response?.data  || { error: { message: err.message } };
    res.status(status).json(data);
  }
}

// ─────────────────────────────────────────
// ROUTES
// ─────────────────────────────────────────

// Claude
router.post('/claude', async (req, res) => {
  const key = req.headers['x-api-key'] || process.env.ANTHROPIC_API_KEY || '';
  if (!key) return res.status(401).json({ error: { message: 'No Claude API key. Set ANTHROPIC_API_KEY in .env or enter it in Config → Models.' } });
  await forwardRequest(
    'https://api.anthropic.com/v1/messages',
    { 'Content-Type': 'application/json', 'anthropic-version': '2023-06-01', 'x-api-key': key },
    req.body, res
  );
});

// OpenAI
router.post('/openai', async (req, res) => {
  const key = req.headers['authorization']?.replace('Bearer ', '') || process.env.OPENAI_API_KEY || '';
  if (!key) return res.status(401).json({ error: { message: 'No OpenAI API key.' } });
  await forwardRequest(
    'https://api.openai.com/v1/chat/completions',
    { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
    req.body, res
  );
});

// Groq
router.post('/groq', async (req, res) => {
  const key = req.headers['authorization']?.replace('Bearer ', '') || process.env.GROQ_API_KEY || '';
  if (!key) return res.status(401).json({ error: { message: 'No Groq API key.' } });
  await forwardRequest(
    'https://api.groq.com/openai/v1/chat/completions',
    { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
    req.body, res
  );
});

// Ollama
router.post('/ollama', async (req, res) => {
  const base = req.headers['x-ollama-url'] || process.env.OLLAMA_URL || 'http://localhost:11434';
  try {
    const r = await axios.post(`${base}/api/generate`, req.body, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 180000
    });
    res.json(r.data);
  } catch (err) {
    res.status(502).json({ error: { message: 'Ollama error: ' + err.message } });
  }
});

// Gemini
router.post('/gemini', async (req, res) => {
  const key   = req.headers['x-api-key'] || process.env.GEMINI_API_KEY || '';
  const model = req.body.model || 'gemini-1.5-flash';
  if (!key) return res.status(401).json({ error: { message: 'No Gemini API key.' } });
  await forwardRequest(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
    { 'Content-Type': 'application/json' },
    req.body, res
  );
});

module.exports = router;
