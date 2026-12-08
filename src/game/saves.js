// Spielstand-Dateien: Jedes Konto hat eine eigene Datei (ohne Konto: die Gast-Datei) mit fünf Speicherplätzen und dem
// automatischen Speicherstand. Andere Konten lesen und schreiben diese Datei nie.
import { progressOf, bestOf } from './progress.js';

export const SLOTS = 5;
const PREFIX = 'abyssal.file.v1.';
const LEGACY_SAVE = 'abyssal.save.v1', LEGACY_AUTO = 'abyssal.auto.v1';

function read(key) { try { const r = localStorage.getItem(key); return r ? JSON.parse(r) : null; } catch (e) { return null; } }
const mem = {};

/** Die Datei eines Besitzers (owner: „u.<name>“ oder „guest“). */
export function loadFile(owner) {
  let f = read(PREFIX + owner) || mem[owner];
  if (!f) {
    f = { owner, slots: Array(SLOTS).fill(null), auto: null, updated: 0 };
    // Alte Spielstände (vor den Konten) gehören der Gast-Datei
    if (owner === 'guest') {
      const a = read(LEGACY_AUTO), s = read(LEGACY_SAVE);
      if (s) f.slots[0] = meta(s, 'Übernommen');
      if (a) f.auto = a;
    }
  }
  f.slots = Array.from({ length: SLOTS }, (_, i) => f.slots?.[i] || null);
  return f;
}

/** Schreibt die Datei. false, wenn der Browser-Speicher voll oder gesperrt ist (dann bleibt sie nur bis zum Neuladen). */
export function writeFile(owner, f) {
  f.updated = Date.now();
  mem[owner] = f;
  try { localStorage.setItem(PREFIX + owner, JSON.stringify(f)); return true; } catch (e) { return false; }
}

export function deleteFile(owner) {
  delete mem[owner];
  try { localStorage.removeItem(PREFIX + owner); } catch (e) { /* egal */ }
}

/** Alle Dateien in diesem Browser (für die Verwaltung). */
export function allFiles() {
  const out = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(PREFIX)) out.push(k.slice(PREFIX.length));
    }
  } catch (e) { /* egal */ }
  for (const k of Object.keys(mem)) if (!out.includes(k)) out.push(k);
  if (!out.includes('guest')) out.push('guest');
  return out.map((o) => loadFile(o));
}

/** Eintrag eines Speicherplatzes: Spielstand plus Angaben für die Liste. */
export function meta(snap, label = '') {
  return { t: snap.t || Date.now(), chapter: snap.flags?.chapter || 1, label, playTime: snap.playTime || 0, snap };
}

/** Neuester Stand der Datei: automatischer Speicherstand oder jüngster Platz. */
export function latest(f) {
  let best = f.auto ? { t: f.auto.t || 0, snap: f.auto } : null;
  for (const s of f.slots) if (s && (!best || s.t > best.t)) best = { t: s.t, snap: s.snap };
  return best ? best.snap : null;
}

/** Fortschritt eines Spielstands (Prozent je Kapitel und gesamt). */
export const snapProgress = (snap) => progressOf(snap?.flags || {});

/** Bester Fortschritt der ganzen Datei: gemerkter Bestwert, automatischer Stand und alle Plätze. */
export function fileProgress(f) {
  return bestOf([f.best, f.auto && snapProgress(f.auto), ...f.slots.map((s) => s && snapProgress(s.snap))]);
}

/** Merkt sich den Fortschritt eines Stands in der Datei (bleibt, auch wenn Plätze überschrieben werden). */
export function noteProgress(f, flags) {
  f.best = bestOf([f.best, progressOf(flags)]);
}
