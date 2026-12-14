/* ============================================================
   Validator — strict coordinate & URL input validation
   ============================================================ */

export class Validator {
  static LAT_RANGE  = [-90, 90];
  static LNG_RANGE  = [-180, 180];

  /**
   * Validate a latitude value.
   * @param {*} value
   * @returns {{ ok: boolean, value?: number, error?: string }}
   */
  static latitude(value) {
    return this.#numeric(value, this.LAT_RANGE, 'Latitude');
  }

  /**
   * Validate a longitude value.
   */
  static longitude(value) {
    return this.#numeric(value, this.LNG_RANGE, 'Longitude');
  }

  /**
   * Validate both coordinates at once.
   */
  static coordinates(lat, lng) {
    const latRes = this.latitude(lat);
    if (!latRes.ok) return latRes;
    const lngRes = this.longitude(lng);
    if (!lngRes.ok) return lngRes;
    return { ok: true, lat: latRes.value, lng: lngRes.value };
  }

  /**
   * Safely parse a share URL hash into validated coordinates.
   * Rejects anything malformed, out-of-range, or suspicious.
   */
  static parseShareHash(hash) {
    if (!hash || typeof hash !== 'string') {
      return { ok: false, error: 'Empty hash' };
    }

    // Strip leading '#'
    const clean = hash.startsWith('#') ? hash.slice(1) : hash;

    // Reject overly long hashes (DoS protection)
    if (clean.length > 200) {
      return { ok: false, error: 'Hash too long' };
    }

    // Reject characters outside safe set (digits, ., -, +, =, &, _)
    if (!/^[0-9.\-+=&_a-zA-Z]*$/.test(clean)) {
      return { ok: false, error: 'Invalid characters in hash' };
    }

    let params;
    try {
      params = new URLSearchParams(clean);
    } catch {
      return { ok: false, error: 'Malformed hash' };
    }

    const rawLat = params.get('lat');
    const rawLng = params.get('lng');

    if (rawLat === null || rawLng === null) {
      return { ok: false, error: 'Missing lat/lng' };
    }

    return this.coordinates(rawLat, rawLng);
  }

  /* ---- internal ---- */
  static #numeric(value, [min, max], label) {
    if (value === null || value === undefined || value === '') {
      return { ok: false, error: `${label} is required` };
    }
    const n = typeof value === 'number' ? value : Number(value);
    if (!Number.isFinite(n)) {
      return { ok: false, error: `${label} must be a finite number` };
    }
    if (n < min || n > max) {
      return { ok: false, error: `${label} must be between ${min} and ${max}` };
    }
    return { ok: true, value: n };
  }
}
