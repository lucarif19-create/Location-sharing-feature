# 📍 Dash • Location Share

A simple, responsive location sharing feature built for **Dash**. Drop a pin, share a link, done.

## 🚀 Quick Start

```bash
git clone https://github.com/lucarif19-create/Location-sharing-feature.git
cd Location-sharing-feature
npx serve .
# or
python3 -m http.server 8000
```

Open `http://localhost:8000`.

> ⚠️ Don't open `index.html` directly. ES modules + Geolocation need a server.

## ✨ What It Does

- 📍 Get your GPS location with permission handling
- 🖱️ Click anywhere to drop a pin
- 🏠 Coordinates → readable address
- 🔗 Share a link (Web Share on mobile, clipboard on desktop)
- 📱 Works on phone, tablet, desktop

## 📁 Files

```text
index.html       → page
styles.css       → styles + Leaflet dark theme
app.js           → entry point
lib/
  validator.js   → coordinate & URL validation
  queue.js       → rate limiter
  geocoder.js    → Nominatim client
  location.js    → GPS + map logic
  ui.js          → DOM + rendering
```

## 🛠️ Built With

HTML5, CSS3, vanilla JS (ES modules), Leaflet, OpenStreetMap, Nominatim.

## ⚖️ Nominatim Note

Complies with the OSM policy: ≥1.1s between requests, 429 backoff, in-memory cache. Browsers block custom `User-Agent` in `fetch()`, so we send `X-App-Identifier` as a best-effort tag. For heavy traffic, proxy through a backend.

## 📄 License

MIT.

---
Built for **Dash** 🤖
