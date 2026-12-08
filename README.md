# PIXEL//SWARM — Neon CRT Critters

![PIXEL//SWARM running](preview.gif)

A full-screen, interactive HTML5 Canvas animation with a dark cyberpunk / CRT
aesthetic. Swarms of **pixelated creatures — butterflies, dragonflies and frogs** —
drift, dart and hop across the screen, drawn entirely from small glowing squares
that leave fading phosphor trails behind them, floating over a **blurry
glassmorphism desktop**.

## Features

- **Pixel-art creatures** built from hand-authored sprite maps (`#` = glowing square), snap-locked to a pixel grid so they read as distinctly low-res.
- **Three behaviours** driven by Perlin noise + sine waves:
  - *Butterflies* — slow organic wander with a sine-driven flutter and 2-frame wing flap.
  - *Dragonflies* — fast glides that steer on Perlin noise with occasional darting bursts.
  - *Frogs* — a sit → crouch → leap → land hop cycle, leaving dotted trails.
- **Phosphor trails** — the canvas is never cleared. Every frame starts with a
  semi-transparent black rectangle (`rgba(0, 0, 0, ~0.1)`) over the whole
  canvas, so every creature smears a glowing wake.
- **Transparent canvas** — the canvas holds *only* the faint square grid, the
  sprites and their trails; everything else shows the CSS layer behind it.
- **Glassmorphism desktop backdrop** — a blurry, dark mock-UI (fake windows,
  terminal, chart, dock, sidebar — all CSS) sits behind the canvas to simulate
  an out-of-focus desktop, and the Tweaks panel frosts over it with
  `backdrop-filter: blur()`.
- **Neon colour cycling** — each creature's hue eases smoothly through a green /
  cyan / pink palette, baked into cached glow sprites (one `drawImage` per
  creature per frame).
- **Tweaks panel powered by [lil-gui](https://lil-gui.georgealways.com)** (MIT,
  vendored in `vendor/` — works fully offline) with real-time sliders:
  - **Speed** (0.1–3×)
  - **Hue Shift** (0–360° — rotates the whole swarm's colour)
  - **Density** (1–150 creatures)
  - **Trail Opacity** (0–100% — how long the fading trails last)

## Run it

No build step — static files only:

```bash
# either just open it (vendor/ ships with the repo)
open index.html            # macOS
xdg-open index.html        # Linux

# or serve it (recommended)
python3 -m http.server 8000
# → http://localhost:8000
```

## Controls

| Input | Action |
|---|---|
| `Space` | pause / resume the swarm |
| `H` | hide / show the Tweaks panel (reopen chip at bottom-right) |
| Sliders | tweak speed, hue, density and trail length in real time |

## Tech notes

- Three files, zero runtime dependencies: `index.html`, `vendor/lil-gui.min.js`,
  `vendor/lil-gui.min.css` (lil-gui v0.21.0, MIT —
  © George Michael Brower).
- **Trail mechanics:** a `destination-out` fill of `rgba(0, 0, 0, α)` acts as
  the semi-transparent black veil. On a transparent canvas a normal
  source-over black rect would slowly turn the canvas opaque and hide the
  desktop layer; the destination-out erase produces the identical fading-trail
  look while keeping everything except grid + sprites fully transparent.
- **Grid mechanics:** the grid is redrawn each frame with the `copy` composite
  operation so its alpha stays exact — a plain source-over redraw would
  accumulate against the per-frame fade and blow the lines out.
- DevicePixelRatio-aware (capped at 2×); the sprite cache is re-baked on resize.
- Sprites are pre-rendered per hue-bucket / size into offscreen canvases, so the
  hot path is a handful of composite ops plus one `drawImage` per creature —
  smooth even at density 150.
