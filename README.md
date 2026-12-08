# ASCII Habitat — Creature Studio

A full-viewport React + TypeScript creature simulation built on HTML5 Canvas. Seven procedural species drift through a high-contrast ASCII field, with live movement and rendering controls. The start-screen prompt also opens a streaming, web-grounded AI chat with Markdown, source links, file attachments, and voice dictation; Sparkles switches into the four-variant creature studio.

## Run locally

```bash
npm install
cp .env.example .env
# Add your Google AI Studio key to GEMINI_API_KEY in .env
npm run dev
```

The dev server prints the local URL (usually `http://localhost:5173`). The API key stays in the Vite server process and must **not** use a `VITE_` prefix. If `.env` is added or changed after the server starts, restart the dev server. To build and preview:

```bash
npm run build
npm run preview
```

## Interaction

- Choose Butterfly, Koi, Jellyfish, Dragonfly, Frog, Crane, or Crab from the species pill.
- Ask a question in the center prompt to start an assistant conversation. Responses stream in as Markdown; grounded answers include clickable source pills. **Clear / Home** returns to the idle screen.
- Use the **Sparkles** control to toggle Creature Spawn Mode, then submit a species prompt to open four independent ASCII variants. Select a variant or press `1`–`4` to promote it.
- Attach `.txt`, `.md`, `.json`, `.csv`, or supported images (PNG, JPEG, WebP, GIF). Files are sent with the current question; images are base64 encoded for the server-side Gemini request.
- The microphone uses the browser SpeechRecognition API when available. Browser permission is required.
- Open **Tweaks** to adjust movement, scale, flight, and visual parameters. **Copy** exports settings as JSON; double-click a numeric value to reset it.
- Move the pointer over the field to illuminate nearby ASCII cells.

## Implementation

- React 18, TypeScript, Vite, Tailwind CSS, HTML5 Canvas, and Lucide icons.
- `/api/chat` is a server-side Vite middleware using the official `@google/genai` SDK with Google Search grounding and SSE streaming. The endpoint is available in both Vite dev and preview servers.
- Seven procedural creature blueprints draw hard-edged articulated silhouettes into a supersampled offscreen buffer. Sampling, density mapping, cursor illumination, and trails run in `requestAnimationFrame` without frame-driven React renders.
