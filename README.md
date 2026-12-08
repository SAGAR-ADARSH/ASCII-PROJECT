# ASCII Habitat — Creature Studio

A full-viewport React + TypeScript creature simulation built on HTML5 Canvas, with seven procedural species and a streaming, web-grounded assistant layered over the live ASCII field.

## Run locally

Configure the Gemini key in a local environment file (never use a `VITE_` prefix):

```bash
cp .env.example .env
# Edit .env and set GEMINI_API_KEY=...
```

Install both sets of dependencies:

```bash
npm install
python3 -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
```

Start the API and Vite in separate terminals from the repository root:

```bash
# Terminal 1: Gemini API at http://127.0.0.1:8000
. .venv/bin/activate
python server.py

# Terminal 2: React app at http://localhost:5173
npm run dev
```

Vite proxies `/api/*` to the Python server. The browser always stays on port 5173 and uses relative `fetch('/api/chat')` requests. If you change `.env`, restart `server.py`.

## Features

- Seven animated ASCII creatures: Butterfly, Koi, Jellyfish, Dragonfly, Frog, Crane, and Crab.
- Prompt-based creature spawning with four independent variants; `1`–`4` selects a favorite.
- Streaming Markdown chat with Gemini Google Search grounding, source citations, code highlighting, and Copy code controls.
- `.txt`, `.md`, `.json`, `.csv`, and image attachments (images are base64-encoded for Gemini).
- Browser SpeechRecognition microphone input, where supported.
- A live Tweaks inspector for movement, scale, flight, color, trails, grid, and ASCII density.

## API notes

`server.py` loads `.env` with `python-dotenv`, serves `POST /api/chat` as SSE, and returns JSON errors for invalid requests or a missing `GEMINI_API_KEY`. The API listens on loopback only. `requirements.txt` lists the Python backend dependencies.
