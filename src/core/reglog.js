// Registrierungs-Log auf dem Server (api/register-log.php) und Geräteerkennung für den Admin-Bereich.
// Ohne PHP (z. B. Vite-Entwicklungsserver, Einzeldatei-Version) schlägt jeder Aufruf still fehl: Registrieren geht trotzdem.

const API = 'api/register-log.php';
const KEY_STORE = 'abyssal.adminkey.v1';

/** Betriebssystem und Browser dieses Geräts. Windows 10 und 11 sowie die Android-Version unterscheiden Browser nur über
 *  https (Client Hints, Chrome/Edge); über http steht dann „Windows 10/11“ bzw. „Android“ ohne Version. */
export async function detectDevice() {
  const ua = navigator.userAgent || '';
  const uad = navigator.userAgentData;
  let hi = null;
  try { hi = uad?.getHighEntropyValues ? await uad.getHighEntropyValues(['platform', 'platformVersion', 'model']) : null; } catch (e) { hi = null; }
  const plat = hi?.platform || uad?.platform || '';
  const major = parseInt(String(hi?.platformVersion || '').split('.')[0], 10);
  let os = '';
  if (/iPhone/i.test(ua)) os = 'iPhone (iOS)';
  else if (/iPad/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) os = 'iPad (iPadOS)';
  else if (/Android/i.test(ua) || plat === 'Android') {
    // Mit Client Hints (nur https) die echte Version; Chrome schreibt sonst immer „Android 10; K“ in die Kennung
    const frozen = /Android 10; K\)/.test(ua);
    const v = Number.isFinite(major) && major > 0 ? major : frozen ? '' : (/Android\s*(\d+)/i.exec(ua) || [])[1] || '';
    os = 'Android' + (v ? ' ' + v : '') + (hi?.model ? ' · ' + hi.model : '');
  } else if (plat === 'Windows' || /Windows/i.test(ua)) {
    // Chromium meldet die Windows-Version: ab 13 ist es Windows 11, 1–10 ist Windows 10
    if (Number.isFinite(major) && plat === 'Windows') os = major >= 13 ? 'Windows 11' : major > 0 ? 'Windows 10' : 'Windows 7/8';
    else os = /Windows NT 10\.0/i.test(ua) ? 'Windows 10/11' : /Windows NT 6\.[23]/i.test(ua) ? 'Windows 8' : /Windows NT 6\.1/i.test(ua) ? 'Windows 7' : 'Windows';
  } else if (plat === 'macOS' || /Mac OS X/i.test(ua)) os = 'macOS';
  else if (plat === 'Chrome OS' || /CrOS/i.test(ua)) os = 'ChromeOS';
  else if (plat === 'Linux' || /Linux/i.test(ua)) os = 'Linux';
  else os = 'unbekannt';
  const browser = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /SamsungBrowser/.test(ua) ? 'Samsung Internet'
    : /Firefox\//.test(ua) ? 'Firefox' : /CriOS/.test(ua) ? 'Chrome' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : '';
  return { os, browser };
}

async function call(action, { method = 'GET', body = null, key = '' } = {}, timeout = 7000) {
  const ctl = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = ctl ? setTimeout(() => ctl.abort(), timeout) : 0;
  try {
    const r = await fetch(`${API}?action=${action}`, {
      method,
      headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(key ? { 'X-Abyssal-Key': key } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      cache: 'no-store',
      signal: ctl?.signal,
    });
    const text = await r.text();
    let data = null;
    try { data = JSON.parse(text); } catch (e) { data = null; }
    // Kein JSON: PHP läuft dort nicht (die Datei wird als Text ausgeliefert) oder sie fehlt
    if (!data) return { ok: false, noPhp: true, status: r.status };
    return { ...data, status: r.status };
  } catch (e) {
    return { ok: false, offline: true, error: e.name === 'AbortError' ? 'Zeitüberschreitung' : 'Server nicht erreichbar' };
  } finally { clearTimeout(timer); }
}

/** Neue Registrierung melden. Liefert die IP, die der Server gesehen hat, oder null. */
export async function logRegistration({ name, email, os, browser }) {
  const r = await call('log', { method: 'POST', body: { name, email, os, browser } });
  return r.ok ? r.ip || null : null;
}

/** Lebenszeichen für „online“ im Admin-Bereich. bye = abmelden; beim Schließen der Seite per sendBeacon, das auch dann
 *  noch ankommt, wenn die Seite schon weg ist. */
export function sendBeat(name, bye = false) {
  if (!name) return;
  if (bye && navigator.sendBeacon) {
    try { if (navigator.sendBeacon(`${API}?action=beat`, JSON.stringify({ name, bye: true }))) return; } catch (e) { /* weiter mit fetch */ }
  }
  call('beat', { method: 'POST', body: { name, bye } }, 5000).catch(() => {});
}

/** Solange jemand eingeloggt ist und die Seite offen hat: jede Minute ein Lebenszeichen. */
export function startPresence(accounts) {
  let name = null, timer = 0;
  const beat = () => { if (name) sendBeat(name); };
  const sync = (u) => {
    const next = u?.name || null;
    if (next === name) return;
    if (name) sendBeat(name, true); // Abmelden oder Kontowechsel: sofort offline
    name = next;
    clearInterval(timer);
    timer = 0;
    if (name) { beat(); timer = setInterval(beat, 60000); }
  };
  accounts.onChange(sync);
  sync(accounts.current());
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') beat(); });
  window.addEventListener('pagehide', () => { if (name) sendBeat(name, true); });
  // Aus dem Zwischenspeicher zurück (Zurück-Taste): wieder melden
  window.addEventListener('pageshow', (e) => { if (e.persisted) beat(); });
}

export const pingServer = () => call('ping');
export const listRegistrations = (key) => call('list', { key });
export const deleteRegistration = (key, id) => call('delete', { method: 'POST', body: { id }, key });

/** Admin-Schlüssel nur in diesem Browser merken. */
export function getAdminKey() { try { return localStorage.getItem(KEY_STORE) || ''; } catch (e) { return ''; } }
export function setAdminKey(k) { try { if (k) localStorage.setItem(KEY_STORE, k); else localStorage.removeItem(KEY_STORE); } catch (e) { /* egal */ } }
