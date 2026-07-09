# Demon Slayer | Breath of Shadows

A Demon Slayer themed animated fan site with a real Node.js/Express backend.

## Run it

```
npm install
npm start
```

Then open demon-slayer-two.vercel.app

## What's inside

- `server.js` — Express server. Serves the frontend and exposes:
  - `GET /api/characters` — card data (image, name, description)
  - `GET /api/techniques` — breathing styles for the interactive seal
  - `GET /api/quote` — a random rotating quote
  - `POST /api/strike` — increments a server-side lightning strike counter
  - `GET /api/stats` — visit + strike counts shown in the footer
- `data/characters.js` — the in-memory "database" the API reads from
- `public/` — all frontend assets
  - `index.html`
  - `css/style.css`
  - `js/script.js` — fetches the API above + drives the lightning canvas, embers, scroll reveals, and the breathing seal
  - `images/*_hd.jpg` — upscaled (3x, Lanczos resample + unsharp mask) versions of your original images

## Notes on the "HD" images

The `_hd.jpg` files are your original photos upscaled 3x with Lanczos resampling, mild denoise, and sharpening — this cleans up edges and lets the images sit larger on the page without looking pixelated, but it cannot invent detail that wasn't in the original low-resolution source. For true higher-fidelity art you'd want the original full-resolution source images.

## Lightning effect

Moving the mouse anywhere on the page has a chance to call down a small ambient bolt near the cursor. Clicking anywhere, hovering the Thunder Breathing card, hovering the Thunder Breathing list item, or hovering a gallery image triggers a full strike: brighter bolt, screen flash, and a short shake — each one is also reported to the backend via `POST /api/strike` and reflected in the footer counter.
