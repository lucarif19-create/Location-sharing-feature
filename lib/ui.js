/* ============================================================
   UI — DOM bindings, state rendering, share & hash handling
   ============================================================ */

import { Validator } from './validator.js';

export class UI {
  constructor({ locationManager }) {
    this.lm = locationManager;

    // DOM refs (lazy-bound in init())
    this.els = {};
    this._toastTimer = null;
  }

  init() {
    const $ = (id) => document.getElementById(id);
    this.els = {
      coords:    $('coords'),
      accuracy:  $('accuracy'),
      address:   $('address'),
      statusPill:$('statusPill'),
      statusText:$('statusText'),
      btnLocate: $('btnLocate'),
      btnShare:  $('btnShare'),
      btnReset:  $('btnReset'),
      toast:     $('toast')
    };

    this.lm.initMap($('map'));

    // Event wiring
    this.els.btnLocate.addEventListener('click', () => this.#onLocate());
    this.els.btnShare.addEventListener('click',  () => this.#onShare());
    this.els.btnReset.addEventListener('click',  () => this.#onReset());
    window.addEventListener('resize', () => this.lm.invalidateSize());
  }

  /* ---- Rendering ------------------------------------------- */
  renderLocation({ lat, lng, accuracy, address, fromHash }) {
    this.els.coords.textContent   = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
    this.els.accuracy.textContent = accuracy ? `± ${Math.round(accuracy)} m` : '—';
    this.els.address.textContent  = address;
    this.els.btnShare.disabled    = false;
    this.els.btnReset.disabled    = false;

    if (!fromHash) this.setStatus('Location acquired', 'ok');
  }

  setStatus(text, kind = 'idle') {
    this.els.statusText.textContent = text;
    this.els.statusPill.classList.remove('ok', 'err');
    if (kind === 'ok')  this.els.statusPill.classList.add('ok');
    if (kind === 'err') this.els.statusPill.classList.add('err');
  }

  toast(msg, duration = 2500) {
    this.els.toast.textContent = msg;
    this.els.toast.classList.add('show');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => this.els.toast.classList.remove('show'), duration);
  }

  /* ---- Handlers -------------------------------------------- */
  async #onLocate() {
    this.els.btnLocate.disabled = true;
    this.els.btnLocate.innerHTML = '<span class="loader"></span><span>Locating…</span>';
    this.setStatus('Requesting permission…', 'idle');
    await this.lm.requestGPS();
    this.els.btnLocate.disabled = false;
    this.els.btnLocate.innerHTML = '<span>📍</span><span>Get My Location</span>';
  }

  async #onShare() {
    const { lat, lng, address } = this.lm.getState();
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

    const url = `${location.origin}${location.pathname}#lat=${lat.toFixed(6)}&lng=${lng.toFixed(6)}`;
    const shareData = {
      title: 'My Location',
      text: address || `Location: ${lat.toFixed(5)}, ${lng.toFixed(5)}`,
      url
    };

    try {
      if (navigator.share && /Mobi|Android/i.test(navigator.userAgent)) {
        await navigator.share(shareData);
        this.toast('Shared!');
      } else {
        await navigator.clipboard.writeText(url);
        this.toast('Link copied to clipboard');
      }
    } catch {
      try {
        await navigator.clipboard.writeText(url);
        this.toast('Link copied');
      } catch {
        prompt('Copy this link:', url);
      }
    }
  }

  #onReset() {
    this.lm.reset();
    this.els.coords.textContent   = '— , —';
    this.els.accuracy.textContent = '—';
    this.els.address.textContent  = 'Tap map or use GPS';
    this.els.btnShare.disabled    = true;
    this.els.btnReset.disabled    = true;
    this.setStatus('Tap to get location', 'idle');
    history.replaceState(null, '', location.pathname);
  }

  /* ---- Hash loading (with validation) ---------------------- */
  loadFromHash() {
    const result = Validator.parseShareHash(location.hash);
    if (!result.ok) {
      if (location.hash) {
        console.warn('[Hash] rejected:', result.error);
        this.toast('Invalid shared location');
        history.replaceState(null, '', location.pathname);
      }
      return;
    }

    this.setStatus('Shared location loaded', 'ok');
    this.lm.setFromHash(result.lat, result.lng);
  }
}
