// server.js
// Simple Express backend that serves the static site and powers
// dynamic content: character data, techniques, rotating quotes,
// and a live "lightning strike" counter driven by user interaction
// on the frontend (see public/js/script.js).

const express = require("express");
const path = require("path");
const { characters, techniques, quotes, demons } = require("./data/characters");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ---- In-memory backend state (resets on server restart) ----
let totalVisits = 0;
let totalStrikes = 0;

// Track a visit once per server boot per request (simple demo logic)
app.use((req, res, next) => {
  if (req.path === "/" || req.path === "/index.html") {
    totalVisits += 1;
  }
  next();
});

// ---- API routes ----

// All character cards, served from the data layer instead of being
// hardcoded in the HTML — the frontend fetches this on load.
app.get("/api/characters", (req, res) => {
  res.json({ ok: true, data: characters });
});

// Breathing styles shown in the interactive seal section
app.get("/api/techniques", (req, res) => {
  res.json({ ok: true, data: techniques });
});

// A random themed quote, re-rolled on demand by the frontend
app.get("/api/quote", (req, res) => {
  const quote = quotes[Math.floor(Math.random() * quotes.length)];
  res.json({ ok: true, quote });
});

// The frontend calls this every time a lightning bolt strikes on
// screen (hover/click), so the strike counter is genuinely server-side
// state, not just a client-side variable.
app.post("/api/strike", (req, res) => {
  totalStrikes += 1;
  res.json({ ok: true, totalStrikes });
});

// Antagonist cards shown in the "Encounters" section
app.get("/api/demons", (req, res) => {
  res.json({ ok: true, data: demons });
});

// Simple stats endpoint, shown in the footer
app.get("/api/stats", (req, res) => {
  res.json({ ok: true, totalVisits, totalStrikes });
});

// Fallback to index.html for any other GET (single page app behaviour)
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`⚡ Demon Slayer site running at http://localhost:${PORT}`);
});
