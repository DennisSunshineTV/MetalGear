// Einstieg: startet das Spiel, meldet Fehler sichtbar und unterstützt Hot-Reload-Schnappschüsse.
import './style.css';
import { Game } from './game/game.js';

function showError(err) {
  console.error(err);
  const t = document.getElementById('load-text');
  const msg = String(err && err.message ? err.message : err);
  const webgl = /webgl|context/i.test(msg);
  if (t) {
    t.textContent = webgl
      ? 'WebGL ist in diesem Browser nicht verfügbar. Bitte aktiviere die Hardwarebeschleunigung oder nutze einen aktuellen Browser.'
      : 'Beim Start ist ein Fehler aufgetreten: ' + msg;
    t.classList.add('err');
  }
}

// Nur auf dem lokalen Entwicklungsserver (localhost:5173), genau einmal: alle Spielstände löschen
// (Dateien aller Konten, Gast-Datei, alte Speicherstände). Konten und Einstellungen bleiben.
if (import.meta.env.DEV) {
  try {
    const MARK = 'abyssal.devreset.2026-12-08';
    if (!localStorage.getItem(MARK)) {
      const keys = Object.keys(localStorage).filter((k) => /^abyssal.(file.v1.|save.v1$|auto.v1$)/.test(k));
      for (const k of keys) localStorage.removeItem(k);
      localStorage.setItem(MARK, '1');
      console.info(`ABYSSAL: ${keys.length} Spielstand-Datei(en) gelöscht.`);
    }
  } catch (e) { /* Speicher gesperrt */ }
}

function start(hot) {
  try {
    const canvas = document.getElementById('game');
    const game = new Game(canvas, document.getElementById('ui'));
    window.ABYSSAL = game.debugApi();
    try { window.claude?.hot?.snapshot?.(() => game.hotState()); } catch (e) { /* ohne Hot-Reload */ }
    game.init().then(() => game.boot(hot || {})).catch(showError);
  } catch (e) {
    showError(e);
  }
}

const hot = window.claude?.hot;
if (hot && typeof hot.ready === 'function') hot.ready(start);
else start(hot?.data ?? {});
