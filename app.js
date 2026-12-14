/* ============================================================
   Dash Location — Application Logic
   
   Modules:
     • Geocoder       — Nominatim client (policy-compliant)
     • LocationManager— GPS + map interactions
     • UI             — DOM bindings & state rendering
   ============================================================ */

import { Geocoder } from './lib/geocoder.js';
import { LocationManager } from './lib/location.js';
import { UI } from './lib/ui.js';

/* ------------------------------------------------------------
   Bootstrap
   ------------------------------------------------------------ */

// 1. Initialize Geocoder
const geocoder = new Geocoder({
  endpoint: 'https://nominatim.openstreetmap.org/reverse',
  appName: 'DashLocation/1.0',
  minIntervalMs: 1100, // Nominatim policy: max 1 req/sec
  language: navigator.language || 'en'
});

// 2. Initialize Managers (without callbacks yet to avoid circular dependency)
const locationManager = new LocationManager({ geocoder });
const ui = new UI({ locationManager });

// 3. Wire up callbacks safely using the initialized 'ui' instance
locationManager.onLocation = (data) => ui.renderLocation(data);
locationManager.onError = (msg) => {
  ui.setStatus(msg, 'err');
  ui.toast(msg);
};

// 4. Event Listeners
window.addEventListener('load', () => {
  ui.init();
  ui.loadFromHash();
});

window.addEventListener('hashchange', () => ui.loadFromHash());
