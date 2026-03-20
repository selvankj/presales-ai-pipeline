# PreSales AI Pipeline

> AI-powered pre-sales proposal generator. Turn a client brief into a full proposal deck, market research, personas, architecture and mockup brief — in minutes.

![Node.js](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)

---

## What it does

Feed it a client brief (text or audio). It generates:

| Output | Format |
|--------|--------|
| Market research & competitive analysis | On-screen |
| User personas (ranked 1–3) & journey maps | On-screen |
| 15-slide proposal deck | `.pptx` download |
| Technical architecture & 5-phase project plan | On-screen + `.pptx` |
| Mockup brief | `.txt` for Lovable / Antigraviton |
| PRD per capability *(optional)* | `.md` download |
| FSD per capability *(optional)* | `.md` download |

Human-in-the-loop gates at every stage — review and approve or regenerate with feedback before proceeding.

---

## Supported AI Providers

| Provider | Best for | Key |
|----------|----------|-----|
| **Claude** (default) | All stages — best JSON reliability | [console.anthropic.com](https://console.anthropic.com) |
| OpenAI GPT-4o | Proposal writing | [platform.openai.com](https://platform.openai.com) |
| Groq | Fast research summaries | [console.groq.com](https://console.groq.com) |
| Ollama | Privacy-sensitive stages (local) | None — runs on your machine |
| Google Gemini | Large context analysis | [aistudio.google.com](https://aistudio.google.com) |

Each pipeline stage can use a different provider — configurable in the UI.

---

## Quick Start

```bash
# Clone
git clone https://github.com/your-org/presales-ai-pipeline.git
cd presales-ai-pipeline

# Install
npm install

# Configure
cp .env.example .env
# Edit .env — add at minimum: ANTHROPIC_API_KEY=sk-ant-...

# Run
npm start
```

Open [http://localhost:3000](http://localhost:3000)

---

## Project Structure

```
presales-ai-pipeline/
├── src/
│   ├── server.js              # Express server — serves app + proxies AI calls
│   └── routes/
│       └── ai.js              # AI provider proxy routes (/api/ai/*)
├── public/
│   └── index.html             # Full frontend (single portable file)
├── .github/
│   ├── workflows/
│   │   ├── ci.yml             # CI — runs on push/PR
│   │   └── deploy.yml         # Deploy — runs on main merge
│   ├── ISSUE_TEMPLATE/
│   └── PULL_REQUEST_TEMPLATE.md
├── .env.example               # Environment variable template
├── .gitignore
├── CONTRIBUTING.md
├── LICENSE
└── README.md
```

---

## Configuration

### Environment variables

Copy `.env.example` to `.env`:

```env
ANTHROPIC_API_KEY=sk-ant-...      # Claude (recommended)
OPENAI_API_KEY=sk-...             # OpenAI (optional)
GROQ_API_KEY=gsk_...              # Groq (optional)
GEMINI_API_KEY=AIza...            # Gemini (optional)
OLLAMA_URL=http://localhost:11434  # Ollama (optional)
PORT=3000
```

Keys set in `.env` are used as server-side fallbacks. Users can also enter keys directly in the browser UI (Config → Models) — they are stored in localStorage and sent as request headers to the proxy.

### Pipeline configuration (in-app)

The **Config** panel has 8 tabs:

| Tab | Controls |
|-----|----------|
| ⚙️ General | Org name, reference, deadline, tone, industry |
| 🔍 Research | What to research, competitor depth |
| 👤 Definition | Persona count, journey depth, capability count |
| 📊 Proposal | Individual slide toggles |
| 🏗 Architecture | Components, phases, estimates |
| 📦 Outputs | Which documents to generate |
| 🤖 Models | Provider + model per stage |
| ✏️ Prompts | System role, custom instructions, context fields per stage |

---

## API Routes

All routes are proxied through the Express server — no API keys exposed to the browser.

| Method | Route | Provider |
|--------|-------|----------|
| `POST` | `/api/ai/claude` | Anthropic Claude |
| `POST` | `/api/ai/openai` | OpenAI |
| `POST` | `/api/ai/groq` | Groq |
| `POST` | `/api/ai/ollama` | Ollama (local) |
| `POST` | `/api/ai/gemini` | Google Gemini |
| `GET` | `/api/health` | Health check |

---

## Deployment

### Railway
[![Deploy on Railway](https://railway.com/button.svg)](https://railway.com)

1. Push to GitHub
2. Connect repo in Railway dashboard
3. Set environment variables
4. Deploy

### Render
1. New Web Service → connect repo
2. Build command: `npm install`
3. Start command: `npm start`
4. Set environment variables

### Fly.io
```bash
fly launch
fly secrets set ANTHROPIC_API_KEY=sk-ant-...
fly deploy
```

### Docker
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

---

## Development

```bash
npm run dev    # Start with --watch (auto-restarts on changes)
npm start      # Production start
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for full development guide.

---

## Security

- API keys are never stored in code or committed to git
- `.env` is gitignored
- All AI provider calls are proxied server-side
- Browser localStorage is used only when keys are entered via UI
- No telemetry, no analytics, no data sent anywhere except your chosen AI provider

---

## License

MIT — see [LICENSE](LICENSE)
