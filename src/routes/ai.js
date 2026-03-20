const express = require('express');
const axios = require('axios');
const router = express.Router();

// ── App secret guard ──
// Protects the proxy from being called by anyone other than your app.
// Set APP_SECRET in your .env and in your hosting platform (Render/Railway/Fly).
// The frontend sends it as x-app-secret on every request.
router.use((req, res, next) => {
  const secret = process.env.APP_SECRET;
  if (!secret) {
    // If APP_SECRET is not set, log a warning but allow through (dev mode)
    console.warn('[WARN] APP_SECRET not set — proxy is unprotected. Set it in .env for production.');
    return next();
  }
  const provided = req.headers['x-app-secret'];
  if (!provided || provided !== secret) {
    return res.status(401).json({ error: { message: 'Unauthorised — invalid app secret.' } });
  }
  next();
});

// ── Shared forward helper ──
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

// ── Claude ──
router.post('/claude', async (req, res) => {
  const key = req.headers['x-api-key'] || process.env.ANTHROPIC_API_KEY || '';
  if (!key) return res.status(401).json({ error: { message: 'No Claude API key. Set ANTHROPIC_API_KEY in .env or provide x-api-key header.' } });
  await forwardRequest(
    'https://api.anthropic.com/v1/messages',
    { 'Content-Type': 'application/json', 'anthropic-version': '2023-06-01', 'x-api-key': key },
    req.body, res
  );
});

// ── OpenAI ──
router.post('/openai', async (req, res) => {
  const key = req.headers['authorization']?.replace('Bearer ', '') || process.env.OPENAI_API_KEY || '';
  if (!key) return res.status(401).json({ error: { message: 'No OpenAI API key. Set OPENAI_API_KEY in .env or provide Authorization header.' } });
  await forwardRequest(
    'https://api.openai.com/v1/chat/completions',
    { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
    req.body, res
  );
});

// ── Groq ──
router.post('/groq', async (req, res) => {
  const key = req.headers['authorization']?.replace('Bearer ', '') || process.env.GROQ_API_KEY || '';
  if (!key) return res.status(401).json({ error: { message: 'No Groq API key. Set GROQ_API_KEY in .env or provide Authorization header.' } });
  await forwardRequest(
    'https://api.groq.com/openai/v1/chat/completions',
    { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
    req.body, res
  );
});

// ── Ollama ──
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

// ── Gemini ──
router.post('/gemini', async (req, res) => {
  const key = req.headers['x-api-key'] || process.env.GEMINI_API_KEY || '';
  const model = req.body.model || 'gemini-1.5-flash';
  if (!key) return res.status(401).json({ error: { message: 'No Gemini API key. Set GEMINI_API_KEY in .env or provide x-api-key header.' } });
  await forwardRequest(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
    { 'Content-Type': 'application/json' },
    req.body, res
  );
});

module.exports = router;
