# Contributing

## Setup

```bash
git clone https://github.com/your-org/presales-ai-pipeline.git
cd presales-ai-pipeline
npm install
cp .env.example .env
# add your API key to .env
npm run dev
```

## Project structure

```
src/server.js          — Express entry point, static file serving
src/routes/ai.js       — AI provider proxy routes
public/index.html      — Entire frontend (single file)
```

## Frontend

The entire frontend lives in `public/index.html`. It is intentionally a single file for portability — anyone can open it, share it, or run it without a build step.

When editing `index.html`:
- Keep all CSS in the `<style>` block
- Keep all JS in the `<script>` block at the bottom
- Do not add external dependencies that require npm/bundling
- Test with `npm start` and open `http://localhost:3000`

## Adding a new AI provider

1. Add route in `src/routes/ai.js`
2. Add provider entry in `PROVIDERS` object in `public/index.html`
3. Add `case 'yourprovider':` in `callAI()` function
4. Add `callYourProvider()` function
5. Add key input field in the Models config pane

## Environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `ANTHROPIC_API_KEY` | No* | Claude API key (*required if not entering in UI) |
| `OPENAI_API_KEY` | No | OpenAI key |
| `GROQ_API_KEY` | No | Groq key |
| `GEMINI_API_KEY` | No | Google Gemini key |
| `OLLAMA_URL` | No | Ollama base URL (default: http://localhost:11434) |
| `PORT` | No | Server port (default: 3000) |

## Commit style

```
feat: add new AI provider support
fix: resolve key not found on fresh load
docs: update deployment section in README
refactor: simplify getKey() resolution logic
```
