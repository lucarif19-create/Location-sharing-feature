# 📍 Dash • Location Share

A simple, responsive location sharing feature built for **Dash**. Drop a pin, share a link, done.

## 🚀 Quick Start

```bash
# Clone the repository
git clone https://github.com/your-username/Location-sharing-feature.git
cd Location-sharing-feature

# Run locally (requires a local server for ES modules + Geolocation API)
npx serve .
# or
python3 -m http.server 8000
```

Open `http://localhost:8000` (or the port your server provides).

> ⚠️ **Do not open `index.html` directly.** Browsers block the Geolocation API and ES modules in `file://` contexts.

## ✨ What It Does

- 📍 Get your GPS location with permission handling
- 🖱️ Click anywhere on the map to drop a custom pin
- 🏠 Auto-converts coordinates to a human-readable address
- 🔗 Share a link (Web Share API on mobile, clipboard fallback on desktop)
- 📱 Fully responsive (mobile, tablet, desktop)

## 📁 Files

```text
index.html       → The page structure
styles.css       → All styles + Leaflet dark theme overrides
app.js           → Entry point & dependency wiring
lib/
  validator.js   → Strict coordinate & URL input validation
  queue.js       → Rate-limited async request scheduler
  geocoder.js    → Nominatim client (policy-compliant)
  location.js    → GPS + map interaction manager
  ui.js          → DOM bindings & state rendering
```

## 🛠️ Built With

- HTML5, CSS3, Vanilla JavaScript (ES2022 Modules)
- [Leaflet](https://leafletjs.com/) + [OpenStreetMap](https://www.openstreetmap.org/)
- [Nominatim](https://nominatim.openstreetmap.org/) for reverse geocoding

## ⚖️ Nominatim Usage Policy Note

This app complies with the [OpenStreetMap Nominatim Usage Policy](https://operations.osmfoundation.org/policies/nominatim/):
- Enforces a minimum **1.1-second interval** between requests via `RequestQueue`.
- Handles `429 Too Many Requests` with exponential backoff.
- Uses an in-memory cache to prevent duplicate requests.

*Note: Browsers forbid overriding the `User-Agent` header in `fetch()`. This app uses a custom `X-App-Identifier` header as a best-effort alternative. For high-traffic production use, route requests through a backend proxy that can set a proper `User-Agent`, or use a dedicated geocoding service (e.g., LocationIQ, Mapbox).*

## 📄 License

MIT — do whatever you want with it.

---
Built for **Dash** 🤖

