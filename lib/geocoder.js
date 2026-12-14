/* ============================================================
   Geocoder — Nominatim client
   
   Respects OpenStreetMap Nominatim usage policy:
     • Max 1 request per second
     • Identifies the application via a custom header
     • Handles 429 (rate limit) with backoff
     • Queues concurrent requests instead of dropping them
   ============================================================ */

import { RequestQueue } from './queue.js';
import { Validator } from './validator.js';

export class Geocoder {
  constructor({ endpoint, appName, minIntervalMs = 1100, language = 'en' }) {
    this.endpoint = endpoint;
    this.appName  = appName;
    this.language = language;
    this.queue    = new RequestQueue(minIntervalMs);
    this.cache    = new Map(); // simple in-memory cache
  }

  /**
   * Reverse geocode a coordinate pair.
   * Returns a Promise<string> with the display name, or a fallback.
   */
  async reverse(lat, lng) {
    const coords = Validator.coordinates(lat, lng);
    if (!coords.ok) {
      console.warn('[Geocoder] rejected:', coords.error);
      return this.#fallback(lat, lng);
    }

    const key = `${coords.lat.toFixed(5)},${coords.lng.toFixed(5)}`;
    if (this.cache.has(key)) return this.cache.get(key);

    const url = new URL(this.endpoint);
    url.searchParams.set('format', 'json');
    url.searchParams.set('lat', coords.lat.toFixed(6));
    url.searchParams.set('lon', coords.lng.toFixed(6));
    url.searchParams.set('zoom', '18');
    url.searchParams.set('addressdetails', '1');
    url.searchParams.set('accept-language', this.language);

    try {
      const data = await this.queue.enqueue(() => this.#fetch(url));
      const name = data?.display_name || this.#fallback(lat, lng);
      this.cache.set(key, name);
      return name;
    } catch (err) {
      console.warn('[Geocoder] request failed:', err.message);
      return this.#fallback(lat, lng);
    }
  }

  async #fetch(url) {
    const res = await fetch(url, {
      headers: {
        'Accept': 'application/json',
        // Browsers forbid overriding User-Agent in fetch(), so we
        // identify the app via a custom header (Nominatim accepts this).
        'X-App-Identifier': this.appName
      }
    });

    if (res.status === 429) {
      // Respect Retry-After if provided, else exponential backoff
      const retryAfter = parseInt(res.headers.get('Retry-After') || '2', 10);
      const err = new Error(`Rate limited (429). Retry in ${retryAfter}s`);
      err.retryAfterMs = retryAfter * 1000;
      throw err;
    }
    if (!res.ok) {
      throw new Error(`Geocode HTTP ${res.status}`);
    }
    return res.json();
  }

  #fallback(lat, lng) {
    const la = Number(lat), ln = Number(lng);
    if (Number.isFinite(la) && Number.isFinite(ln)) {
      return `${la.toFixed(4)}°, ${ln.toFixed(4)}°`;
    }
    return 'Unknown location';
  }
}
