/* ============================================================
   Dash Location — Application Logic
   
   Modules:
     • Validator      — input & coordinate validation
     • RequestQueue   — rate-limited request scheduler
     • Geocoder       — Nominatim client (policy-compliant)
     • LocationManager— GPS + map interactions
     • UI             — DOM bindings & state rendering
   ============================================================ */

import { Validator } from './lib/validator.js';
import { Geocoder } from './lib/geocoder.js';
import { LocationManager } from './lib/location.js';
import { UI } from './lib/ui.js';

/* ------------------------------------------------------------
   Bootstrap
   ------------------------------------------------------------ */
const geocoder = new Geocoder({
  endpoint: 'https://nominatim.openstreetmap.org/reverse',
  appName: 'DashLocation/1.0 (https://dash.app)',
  minIntervalMs: 1100, // Nominatim policy: max 1 req/sec
  language: navigator.language || 'en'
});

const locationManager = new LocationManager({
  geocoder,
  onLocation: (data) => UI.renderLocation(data),
  onError: (msg) => UI.setStatus(msg, 'err') || UI.toast(msg)
});

const ui = new UI({ locationManager });

window.addEventListener('load', () => {
  ui.init();
  ui.loadFromHash();
});
window.addEventListener('hashchange', () => ui.loadFromHash());

