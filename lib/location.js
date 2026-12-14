/* ============================================================
   LocationManager — GPS + map click interactions
   ============================================================ */

import { Validator } from './validator.js';

export class LocationManager {
  constructor({ geocoder }) {
    this.geocoder   = geocoder;
    this.onLocation = null; // Assigned later in app.js
    this.onError    = null; // Assigned later in app.js
    this.state      = { lat: null, lng: null, accuracy: null, address: '' };

    this.map     = null;
    this.marker  = null;
    this.circle  = null;
  }

  /* ---- Map setup ------------------------------------------- */
  initMap(container) {
    this.map = L.map(container, { zoomControl: true }).setView([20, 0], 2);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap contributors'
    }).addTo(this.map);

    this.map.on('click', (e) => this.setFromClick(e.latlng.lat, e.latlng.lng));
    return this.map;
  }

  invalidateSize() { 
    if (this.map) this.map.invalidateSize(); 
  }
  
  getMap() { return this.map; }
  getState() { return { ...this.state }; }

  /* ---- GPS ------------------------------------------------- */
  async requestGPS() {
    if (!('geolocation' in navigator)) {
      if (this.onError) this.onError('Geolocation unsupported');
      return false;
    }

    // Pre-check permissions where supported
    if (navigator.permissions?.query) {
      try {
        const perm = await navigator.permissions.query({ name: 'geolocation' });
        if (perm.state === 'denied') {
          if (this.onError) this.onError('Location permission denied');
          return false;
        }
      } catch (_) { /* ignore */ }
    }

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const { latitude, longitude, accuracy } = pos.coords;
          await this.#commit(latitude, longitude, accuracy);
          resolve(true);
        },
        (err) => {
          const msgs = { 
            1: 'Permission denied', 
            2: 'Position unavailable', 
            3: 'Request timed out' 
          };
          if (this.onError) this.onError(msgs[err.code] || 'Unable to get location');
          resolve(false);
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
      );
    });
  }

  /* ---- Click / shared -------------------------------------- */
  async setFromClick(lat, lng) {
    await this.#commit(lat, lng, null);
  }

  async setFromHash(lat, lng) {
    await this.#commit(lat, lng, null, true);
  }

  /* ---- Reset ----------------------------------------------- */
  reset() {
    if (this.marker) this.map.removeLayer(this.marker);
    if (this.circle) this.map.removeLayer(this.circle);
    this.marker = null; 
    this.circle = null;
    this.state = { lat: null, lng: null, accuracy: null, address: '' };
    if (this.map) {
      this.map.flyTo([20, 0], 2, { duration: 0.8 });
    }
  }

  /* ---- Internal -------------------------------------------- */
  async #commit(lat, lng, accuracy, fromHash = false) {
    // Defense-in-depth: strict range and type validation
    const validation = Validator.coordinates(lat, lng);
    if (!validation.ok) {
      console.error('[LocationManager] Invalid coordinates:', validation.error);
      if (this.onError) this.onError('Invalid coordinates received');
      return;
    }

    const { lat: validLat, lng: validLng } = validation;

    this.#placeMarker(validLat, validLng, accuracy);
    this.state = { lat: validLat, lng: validLng, accuracy, address: 'Resolving address…' };
    
    if (this.onLocation) {
      this.onLocation({ ...this.state, fromHash });
    }

    const address = await this.geocoder.reverse(validLat, validLng);
    this.state.address = address;
    
    if (this.onLocation) {
      this.onLocation({ ...this.state, fromHash });
    }
  }

  #placeMarker(lat, lng, accuracy) {
    if (this.marker) this.map.removeLayer(this.marker);
    if (this.circle) this.map.removeLayer(this.circle);

    const icon = L.divIcon({
      className: 'pulse-marker',
      html: `
        <div style="position:relative;width:22px;height:22px;">
          <div style="position:absolute;inset:0;border-radius:50%;
                      background:rgba(56,189,248,0.35);
                      animation:pulse 2s infinite;"></div>
          <div style="position:absolute;inset:5px;border-radius:50%;
                      background:#38bdf8;border:2px solid white;
                      box-shadow:0 2px 8px rgba(0,0,0,0.4);"></div>
        </div>`,
      iconSize: [22, 22],
      iconAnchor: [11, 11]
    });

    this.marker = L.marker([lat, lng], { icon })
      .addTo(this.map)
      .bindPopup(`📍 ${lat.toFixed(5)}, ${lng.toFixed(5)}`)
      .openPopup();

    if (accuracy && accuracy < 5000) {
      this.circle = L.circle([lat, lng], {
        radius: accuracy,
        color: '#38bdf8', 
        fillColor: '#38bdf8',
        fillOpacity: 0.1, 
        weight: 1
      }).addTo(this.map);
    }

    this.map.flyTo([lat, lng], Math.max(this.map.getZoom(), 15), { duration: 0.8 });
  }
}
