// Benutzeroberfläche: HUD, Menüs, Terminal, Inventar mit Karte/Logbuch/Scans, Untertitel und Touch-Steuerung.
import { openKeypad, openCircuit, openSignal, openBallast, openPower, openRadio, openRods, openResonance, openSpectrum, openNutrient, openValves, openHeat, openRings, openCipher } from './puzzles.js';
import { T } from '../world/grid.js';
import { MAP_VIEW2 } from '../chapters/ch2/layout.js';
import { MAP_VIEW3 } from '../chapters/ch3/layout.js';
import { MAP_VIEW4 } from '../chapters/ch4/layout.js';
import { MAP_VIEW5 } from '../chapters/ch5/layout.js';
import { MAP_VIEW6 } from '../chapters/ch6/layout.js';
import { MAP_VIEW7 } from '../chapters/ch7/layout.js';
import { MAP_VIEW8 } from '../chapters/ch8/layout.js';
import { MAP_VIEW9 } from '../chapters/ch9/layout.js';
import { MAP_VIEW10 } from '../chapters/ch10/layout.js';
import { MAP_VIEW11 } from '../chapters/ch11/layout.js';
import { MAP_VIEW12 } from '../chapters/ch12/layout.js';
import { installAccountUI } from './account.js';
import { defaultSettings } from '../core/engine.js';
import { helpState, puzzleTips } from '../game/help.js';
import { tipPicture } from './solutions.js';

/** Regler in den Einstellungen: Schlüssel, Name, min, max, Schritt. */
const SLIDERS = [
  ['sensitivity', 'Mausempfindlichkeit', 0.3, 2.5, 0.05],
  ['fov', 'Sichtfeld', 60, 95, 1],
  ['master', 'Gesamtlautstärke', 0, 1, 0.05],
  ['music', 'Musik', 0, 1, 0.05],
  ['sfx', 'Effekte', 0, 1, 0.05],
  ['actions', 'Aktionen', 0, 1, 0.05],
  ['ambient', 'Umgebungsgeräusche', 0, 1, 0.05],
  ['voiceVol', 'Stimme', 0, 1, 0.05],
  ['reverb', 'Hall', 0, 1, 0.05],
];
/** Erklärung zu jedem Regler (Knopf „i“). */
const SLIDER_INFO = {
  sensitivity: 'Wie schnell sich die Kamera mit der Maus dreht. Höher = schon kleine Mausbewegungen drehen weit.',
  fov: 'Wie viel du von der Umgebung siehst (Blickwinkel in Grad). Höher = mehr Überblick am Rand, die Mitte wirkt kleiner.',
  master: 'Lautstärke aller Geräusche des Spiels zusammen: Musik, Effekte, Aktionen, Umgebungsgeräusche und Hall. Im Pausenmenü wird es automatisch halb so laut. Die Stimme hat ihren eigenen Regler.',
  music: 'Die Hintergrundmusik: Klangflächen und Akkorde, Sonar-Pings, der Puls bei Gefahr und kurze Klänge bei Entdeckungen, mitsamt dem Hall der Musik.',
  sfx: 'Alle einzelnen Geräusche: Schritte und Landen, Türen, Schleusen, Lifte, Schalter, Tastenfelder und Terminals, Klicks in Rätseln, Gegenstände aufnehmen, Stromschläge, Explosion, Treffer, Herzschlag, Sauerstoffwarnung, Funkknacken und Anzugpiepen, Kreaturen (Driftlinge, Besatzung, Echos, Leviathan, Flüstern), Leuchtfackeln, Splittern, Tropfen sowie der Motor der Drohnen.',
  actions: 'Geräusche deiner eigenen Ausrüstung: Taschenlampe an/aus (F), Lichtimpuls (Q), Scannen (R) und medizinisches Set (H).',
  ambient: 'Dauergeräusche der Umgebung: Meeresrauschen, Brummen der Anlagen, Lüftung, Generator, Wasser, Alarmsirene, Rauschen und das Summen der Formation.',
  voiceVol: 'Lautstärke der Sprachausgabe, wenn Funksprüche und Dialoge vorgelesen werden. Unabhängig von allen anderen Reglern, 0 % schaltet die Stimme ganz ab.',
  reverb: 'Der Nachhall im ganzen Spiel, für Musik und Geräusche. 50 % ist der normale Hall, 0 % klingt ganz trocken, 100 % etwa dreimal so hallig. Höhlen klingen trotzdem immer halliger als Räume.',
};

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const $ = (root, sel) => root.querySelector(sel);

const ICONS = {
  bag: '<svg viewBox="0 0 48 48"><rect x="7" y="16" width="34" height="22" rx="4" fill="#2a3a48" stroke="#9fb3ba" stroke-width="2"/><rect x="7" y="22" width="34" height="4" fill="#d9b21c"/><path d="M17 16v-4h14v4" stroke="#9fb3ba" stroke-width="2.5" fill="none"/></svg>',
  flare: '<svg viewBox="0 0 48 48"><g transform="rotate(-35 24 24)"><rect x="20" y="8" width="8" height="30" rx="2" fill="#d8261c" stroke="#20292e" stroke-width="1.5"/><rect x="20" y="32" width="8" height="6" rx="1" fill="#20292e"/><circle cx="24" cy="8" r="5" fill="#ff7a4a"/><circle cx="24" cy="8" r="9" fill="#ff5a3a" opacity="0.25"/></g></svg>',
  sample: '<svg viewBox="0 0 48 48"><rect x="16" y="8" width="16" height="32" rx="4" fill="#20292e" stroke="#b9c4c8" stroke-width="2"/><rect x="14" y="6" width="20" height="5" rx="1.5" fill="#b9c4c8"/><path d="M24 36 L20 24 L23 26 L24 14 L26 25 L29 22 Z" fill="#3ee8da"/><circle cx="24" cy="24" r="9" fill="#3ee8da" opacity="0.18"/></svg>',
  badge: '<svg viewBox="0 0 48 48"><rect x="10" y="14" width="28" height="20" rx="3" fill="#b9c4c8" stroke="#20292e" stroke-width="2"/><rect x="13" y="18" width="8" height="10" rx="1" fill="#4a5a60"/><rect x="24" y="19" width="11" height="2.5" fill="#20292e"/><rect x="24" y="24" width="8" height="2" fill="#6ff4ff"/><path d="M24 14 V6" stroke="#20292e" stroke-width="2"/><path d="M30 35 l4 5 M18 35 l-3 6" stroke="#6a4a3a" stroke-width="1.5"/></svg>',
  scanner: '<svg viewBox="0 0 48 48"><rect x="12" y="6" width="24" height="36" rx="4" fill="#20292e" stroke="#5ff7e8" stroke-width="2"/><rect x="16" y="11" width="16" height="12" rx="2" fill="#0b3a3e"/><path d="M17 20l4-5 4 4 3-3 3 4" stroke="#5ff7e8" stroke-width="1.6" fill="none"/><circle cx="24" cy="33" r="4" fill="#5ff7e8"/></svg>',
  drive: '<svg viewBox="0 0 48 48"><rect x="8" y="14" width="32" height="20" rx="3" fill="#20292e" stroke="#9fb3ba" stroke-width="2"/><rect x="12" y="19" width="14" height="10" rx="1" fill="#0b3a3e"/><circle cx="33" cy="24" r="2.5" fill="#5ff7e8"/></svg>',
  medkit: '<svg viewBox="0 0 48 48"><rect x="7" y="13" width="34" height="25" rx="4" fill="#e9eeee"/><rect x="18" y="8" width="12" height="6" rx="2" fill="none" stroke="#9aa6a8" stroke-width="2"/><rect x="21" y="17" width="6" height="17" fill="#1fa65a"/><rect x="15.5" y="22.5" width="17" height="6" fill="#1fa65a"/></svg>',
  cell: '<svg viewBox="0 0 48 48"><rect x="15" y="8" width="18" height="34" rx="4" fill="#20292e" stroke="#9fb3ba" stroke-width="2"/><rect x="15" y="18" width="18" height="12" fill="#3ee8da"/><rect x="20" y="4" width="8" height="5" rx="1" fill="#c89a18"/></svg>',
  card: '<svg viewBox="0 0 48 48"><rect x="7" y="13" width="34" height="22" rx="3" fill="#d6dde0"/><rect x="7" y="18" width="34" height="4" fill="#3aa8ff"/><rect x="11" y="26" width="12" height="5" rx="1" fill="#8a969a"/><text x="33" y="32" font-size="7" font-family="sans-serif" font-weight="700" fill="#23495a">B</text></svg>',
  tool: '<svg viewBox="0 0 48 48"><rect x="8" y="20" width="22" height="9" rx="2" fill="#d2562c"/><rect x="29" y="22.5" width="13" height="4" rx="1" fill="#a9b3b8"/><rect x="11" y="28" width="7" height="12" rx="2" fill="#15181a"/></svg>',
  dosimeter: '<svg viewBox="0 0 48 48"><rect x="13" y="6" width="22" height="36" rx="4" fill="#d9b21c" stroke="#20292e" stroke-width="2"/><rect x="17" y="11" width="14" height="10" rx="1.5" fill="#0c2a12"/><path d="M19 18l3-3 2 2 3-4" stroke="#7dff5a" stroke-width="1.5" fill="none"/><circle cx="24" cy="31" r="5" fill="#20292e"/><path d="M24 31l-3.5-4.5h7z M24 31l5 1.5-2 3.8z M24 31l-5 1.5 2 3.8z" fill="#d9b21c"/></svg>',
  recorder: '<svg viewBox="0 0 48 48"><rect x="14" y="6" width="20" height="36" rx="4" fill="#d9b21c" stroke="#20292e" stroke-width="2"/><rect x="18" y="11" width="12" height="9" rx="1.5" fill="#1b2a2e"/><path d="M19 16h2l1-3 2 6 1-3h4" stroke="#5ff7e8" stroke-width="1.2" fill="none"/><circle cx="24" cy="30" r="5" fill="#20292e"/><circle cx="24" cy="30" r="2" fill="#d8261c"/></svg>',
  tracker: '<svg viewBox="0 0 48 48"><rect x="11" y="8" width="26" height="34" rx="5" fill="#20292e" stroke="#ffb070" stroke-width="2"/><circle cx="24" cy="22" r="9" fill="#0b2a2e" stroke="#5ff7e8" stroke-width="1.4"/><path d="M24 22 L30 16" stroke="#5ff7e8" stroke-width="1.6"/><circle cx="27" cy="25" r="1.8" fill="#ffb070"/><rect x="16" y="35" width="16" height="3" rx="1" fill="#5ff7e8"/></svg>',
};

const SURF_NAMES = { 0: 'Station', 1: 'Höhlen · −18 m', 2: 'Unterdeck · −8 m', 3: 'Wohnmodul Thetis · −12 m', 4: 'Kernebene · −26 m', 5: 'Tiefe Höhlen · −44 m', 6: 'Funkkuppel · +7 m', 7: 'Labor Null · −34 m', 8: 'Bohrstollen 12 · −40 m', 9: 'Der Graben · −96 m', 10: 'Der Ursprung · −138 m', 11: 'ARGUS · über dem Graben' };
const MAP_VIEWS = { 0: [12, 50, 158, 146], 1: [40, 20, 150, 76], 2: MAP_VIEW2, 3: MAP_VIEW3, 4: MAP_VIEW4, 5: MAP_VIEW5, 6: MAP_VIEW6, 7: MAP_VIEW7, 8: MAP_VIEW8, 9: MAP_VIEW9, 10: MAP_VIEW10, 11: MAP_VIEW11, 12: MAP_VIEW12 };

export class UI {
  constructor(game, root) {
    this.game = game;
    this.root = root;
    this.panel = null; // { el, key, kind }
    this.notes = [];
    this.subT = 0;
    this.hudOn = false;
    this.touch = false;
    this.lastPauseAt = 0;
    this.build();
    this.setupAccount();
    window.addEventListener('keydown', (e) => this.onKey(e), true);
    window.addEventListener('resize', () => this.placeBesideTitle());
  }

  /* ------------------------------------------------------------ Aufbau */
  build() {
    this.root.innerHTML = `
      <div id="hud" class="hud hidden">
        <div class="obj"><div class="obj-k">Ziel</div><div class="obj-t"></div><ul class="obj-l"></ul><div class="obj-tip hidden"><b>Tipp</b><span></span></div></div>
        <div class="compass"><div class="cmp-strip"></div><div class="cmp-mark"></div><div class="cmp-mark help"></div><div class="cmp-center"></div></div>
        <div class="zone"></div>
        <div class="toasts"></div>
        <div class="vitals">
          <div class="fps hidden"><span class="fps-v">--</span> FPS</div>
          <div class="vit hp"><span class="vl">Vitalität</span><div class="bar"><i></i></div><span class="vv"></span></div>
          <div class="vit o2"><span class="vl">O₂</span><div class="bar"><i></i></div><span class="vv"></span></div>
          <div class="vit bat"><span class="vl">Akku</span><div class="bar"><i></i></div><span class="vv"></span></div>
        </div>
        <div class="quick">
          <div class="qk" data-k="lamp"><b>F</b><span>Lampe</span></div>
          <div class="qk" data-k="flash"><b>Q</b><span>Impuls</span></div>
          <div class="qk" data-k="scan"><b>R</b><span>Scan</span></div>
          <div class="qk" data-k="med"><b>H</b><span>Med-Set <em>0</em></span></div>
          <div class="qk hidden" data-k="flare"><b>G</b><span>Fackel <em>0</em></span></div>
        </div>
        <div class="cross"><div class="dot"></div><svg class="ring" viewBox="0 0 40 40"><circle cx="20" cy="20" r="16"/></svg></div>
        <div class="eye"><svg viewBox="0 0 40 24"><path d="M2 12 Q20 -6 38 12 Q20 30 2 12Z" class="eo"/><clipPath id="eyeclip"><path d="M2 12 Q20 -6 38 12 Q20 30 2 12Z"/></clipPath><rect class="ef" x="0" y="0" width="40" height="24" clip-path="url(#eyeclip)"/><circle cx="20" cy="12" r="4.5" class="ep"/></svg><span class="ex">!</span></div>
        <div class="prompt"></div>
        <div class="scanp"></div>
        <div class="marker"><div class="mk-d"></div><div class="mk-t"></div></div>
        <div class="marker help"><div class="mk-d"></div><div class="mk-t"></div></div>
        <div class="lockhint hidden">Klicke ins Bild, um weiterzuspielen</div>
        <div class="trk hidden"><div class="trk-k">Signaturtracker</div><div class="trk-b"><i></i><i></i><i></i><i></i><i></i></div><div class="trk-d"></div></div>
        <div class="dos hidden"><div class="dos-k">Dosimeter</div><div class="dos-b"><i></i></div><div class="dos-d"></div></div>
        <div class="thm hidden"><div class="thm-k">Körperwärme</div><div class="thm-b"><i></i></div><div class="thm-d"></div></div>
        <div class="pls hidden"><div class="pls-k">Puls des Ursprungs</div><div class="pls-b"><i></i></div><div class="pls-d"></div></div>
        <div class="mnd hidden"><div class="mnd-k">Erinnerung</div><div class="mnd-b"><i></i></div><div class="mnd-d"></div></div>
      </div>
      <div class="subs hidden"><div class="sub-n"></div><div class="sub-t"></div></div>
      <div class="goalnote hidden"><div class="bn-k">Neues Ziel</div><div class="bn-t"></div></div>
      <div id="title" class="screen title hidden">
        <div class="tt-wrap">
          <div class="tt-logo"><span class="tt-a">ABYSSAL</span><span class="tt-b">THE LOST SIGNAL</span></div>
          <div class="tt-ch">Kapitel 1 – 12 · The Silent Station  ·  Beneath the Surface  ·  Lost Personnel  ·  The Energy Core  ·  The Deep Caverns  ·  Unknown Signal  ·  The Experiment  ·  No Return  ·  Below Zero  ·  The Origin  ·  The Last Decision  ·  Abyssal</div>
          <div class="menu">
            <button data-a="new" class="primary">Neues Spiel</button>
            <button data-a="continue">Fortsetzen</button>
            <button data-a="load">Spielstand laden</button>
            <button data-a="chapters">Kapitel wählen</button>
            <button data-a="progress">Fortschritt</button>
            <button data-a="history">Geschichte</button>
            <button data-a="settings">Einstellungen</button>
            <button data-a="controls">Steuerung</button>
            <button data-a="quit">Spiel beenden</button>
          </div>
          <div class="tt-foot">Kopfhörer empfohlen · Musik und Klänge entstehen live im Browser</div>
        </div>
        <button class="tt-fs fs-btn" data-fs type="button" title="Vollbild ein- oder ausschalten"><span class="tt-fs-i" aria-hidden="true"></span><span class="fs-t">Vollbild</span></button>
      </div>
      <div id="intro" class="screen intro hidden"><div class="in-card"></div><div class="in-skip">Klicken oder Leertaste zum Überspringen</div></div>
      <div id="fade" class="fade"></div>
      <div id="panels"></div>
      <div id="touch" class="touch hidden">
        <div class="stick"><div class="knob"></div></div>
        <div class="tbtns">
          <button data-k="KeyE" class="big">E</button>
          <button data-k="Space">⤒</button>
          <button data-k="ShiftLeft" data-hold="1">⇧</button>
          <button data-k="KeyF">F</button>
          <button data-k="KeyQ">Q</button>
          <button data-k="KeyR">R</button>
          <button data-k="KeyG">G</button>
          <button data-k="KeyC" data-hold="1">C</button>
          <button data-k="Tab">☰</button>
          <button data-k="Escape">II</button>
        </div>
      </div>`;
    const r = this.root;
    this.el = {
      hud: $(r, '#hud'), objT: $(r, '.obj-t'), objL: $(r, '.obj-l'), obj: $(r, '.obj'),
      cmpStrip: $(r, '.cmp-strip'), cmpMark: $(r, '.cmp-mark'), cmpHelp: $(r, '.cmp-mark.help'), objTip: $(r, '.obj-tip'), objTipT: $(r, '.obj-tip span'), hmk: $(r, '.marker.help'), hmkT: $(r, '.marker.help .mk-t'), hmkD: $(r, '.marker.help .mk-d'), zone: $(r, '.zone'), toasts: $(r, '.toasts'),
      fps: $(r, '.fps'), fpsV: $(r, '.fps-v'), hp: $(r, '.vit.hp'), o2: $(r, '.vit.o2'), bat: $(r, '.vit.bat'), quick: $(r, '.quick'),
      cross: $(r, '.cross'), ring: $(r, '.cross .ring circle'), eye: $(r, '.eye'), eyeFill: $(r, '.eye .ef'),
      prompt: $(r, '.prompt'), scanp: $(r, '.scanp'), marker: $(r, '.marker'), mkT: $(r, '.mk-t'), mkD: $(r, '.mk-d'),
      lockhint: $(r, '.lockhint'), subs: $(r, '.subs'), subN: $(r, '.sub-n'), subT: $(r, '.sub-t'),
      banner: $(r, '.goalnote'), bnT: $(r, '.bn-t'), title: $(r, '#title'), intro: $(r, '#intro'), inCard: $(r, '.in-card'),
      fade: $(r, '#fade'), panels: $(r, '#panels'), touch: $(r, '#touch'),
      trk: $(r, '.trk'), trkBars: [...r.querySelectorAll('.trk-b i')], trkD: $(r, '.trk-d'), dos: $(r, '.dos'), dosBar: $(r, '.dos-b i'), dosD: $(r, '.dos-d'),
      thm: $(r, '.thm'), thmBar: $(r, '.thm-b i'), thmD: $(r, '.thm-d'), thmK: $(r, '.thm-k'),
      pls: $(r, '.pls'), plsBar: $(r, '.pls-b i'), plsD: $(r, '.pls-d'), plsK: $(r, '.pls-k'),
      mnd: $(r, '.mnd'), mndBar: $(r, '.mnd-b i'), mndD: $(r, '.mnd-d'), mndK: $(r, '.mnd-k'),
    };
    // Kompass
    const labels = ['N', 'NO', 'O', 'SO', 'S', 'SW', 'W', 'NW'];
    let strip = '';
    for (let rep = -1; rep <= 1; rep++) for (let i = 0; i < 72; i++) {
      const deg = i * 5, x = (rep * 360 + deg) * 2;
      if (deg % 45 === 0) strip += `<span class="cl${deg % 90 === 0 ? ' major' : ''}" style="left:${x}px">${labels[deg / 45]}</span>`;
      else if (deg % 15 === 0) strip += `<span class="ct" style="left:${x}px"></span>`;
    }
    this.el.cmpStrip.innerHTML = strip;
    // Titelmenü
    this.el.title.querySelectorAll('button[data-a]').forEach((b) => b.addEventListener('click', () => this.game.titleAction(b.dataset.a)));
    this.setupFullscreen();
    this.el.lockhint.addEventListener('click', () => this.game.requestLock());
    this.setupTouch();
  }

  /* ------------------------------------------------------------ Laden */
  loading(p, text) {
    const bar = document.getElementById('load-bar'), t = document.getElementById('load-text');
    if (bar) bar.style.width = Math.round(p * 100) + '%';
    if (t && text) t.textContent = text;
  }
  loaded() {
    const l = document.getElementById('loading');
    if (l) { l.classList.add('done'); setTimeout(() => l.remove(), 900); }
  }

  /* ------------------------------------------------------------ Vollbild */
  /** Vollbild (Browserleisten weg) ↔ Fenstermodus: Knopf unten rechts im Hauptmenü und unter „Hauptmenü“ in der Pause.
   *  Alle Knöpfe mit [data-fs] schalten um, ihr Text steht in .fs-t. */
  setupFullscreen() {
    const d = document, root = d.documentElement;
    const isFs = () => !!(d.fullscreenElement || d.webkitFullscreenElement);
    const enter = root.requestFullscreen || root.webkitRequestFullscreen;
    const leave = d.exitFullscreen || d.webkitExitFullscreen;
    const ok = !!enter && d.fullscreenEnabled !== false && !(d.fullscreenEnabled === undefined && !d.webkitFullscreenEnabled);
    this.fsSupported = ok;
    // Ohne Vollbild-Unterstützung (z. B. iPhone, oder eingebettet ohne Erlaubnis) gibt es keine Knöpfe
    if (!ok) { $(this.el.title, '.tt-fs')?.remove(); return; }
    // Verlassen nur über einen Knopf „Fenstermodus“, weder mit Esc noch mit gehaltenem Esc:
    // Chrome/Edge: Keyboard Lock gibt Esc im Vollbild ans Spiel weiter (öffnet die Pause). Gehaltenes Esc beendet
    // das Vollbild trotzdem (das erzwingt der Browser), ebenso Esc in Browsern ohne Keyboard Lock: dann geht es
    // sofort zurück ins Vollbild, wenn der Browser es erlaubt, sonst beim nächsten Klick oder Tastendruck.
    const kb = navigator.keyboard;
    let want = false;
    const lockEsc = () => { try { kb?.lock?.(['Escape'])?.catch?.(() => {}); } catch (e) { /* egal */ } };
    const unlockEsc = () => { try { kb?.unlock?.(); } catch (e) { /* egal */ } };
    const goFull = (quiet) => {
      try {
        const r = enter.call(root, { navigationUI: 'hide' });
        if (r && r.then) r.then(lockEsc, () => { if (!quiet) this.notify?.('Vollbild ist hier nicht möglich.', 'warn'); });
        else lockEsc();
      } catch (e) { if (!quiet) this.notify?.('Vollbild ist hier nicht möglich.', 'warn'); }
    };
    const sync = () => {
      const on = isFs();
      for (const b of d.querySelectorAll('[data-fs]')) {
        const l = b.querySelector('.fs-t');
        if (l) l.textContent = on ? 'Fenstermodus' : 'Vollbild';
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', String(on));
      }
      if (on) lockEsc();
      else {
        unlockEsc();
        if (want) goFull(true); // nicht über den Knopf beendet: gleich wieder ins Vollbild
      }
    };
    this.syncFullscreen = sync;
    this.toggleFullscreen = () => {
      if (isFs()) {
        want = false;
        unlockEsc();
        try { leave.call(d)?.catch?.(() => {}); } catch (e) { /* egal */ }
      } else {
        want = true;
        goFull(false);
      }
    };
    d.addEventListener('click', (e) => {
      const b = e.target.closest?.('[data-fs]');
      if (!b) return;
      this.toggleFullscreen();
      b.blur();
    });
    const rejoin = (e) => {
      if (!want || isFs() || e.code === 'Escape' || e.target.closest?.('[data-fs]')) return;
      goFull(true);
    };
    d.addEventListener('pointerdown', rejoin, true);
    d.addEventListener('keydown', rejoin, true);
    d.addEventListener('fullscreenchange', sync);
    d.addEventListener('webkitfullscreenchange', sync);
    sync();
  }

  /* ------------------------------------------------------------ Bildschirme */
  showTitle(hasSave) {
    this.el.title.classList.remove('hidden');
    // Ohne Login gibt es weder Spielstände noch Fortschritt
    const logged = !!this.game.accounts.current();
    this.el.title.querySelector('[data-a="continue"]').style.display = hasSave && logged ? '' : 'none';
    this.el.title.querySelector('[data-a="load"]').style.display = hasSave && logged ? '' : 'none';
    this.el.title.querySelector('[data-a="progress"]').style.display = logged ? '' : 'none';
    this.setHud(false);
    this.updateAcctVisibility();
  }
  hideTitle() { this.el.title.classList.add('hidden'); this.updateAcctVisibility(); }
  /** Nach An- oder Abmelden: „Fortsetzen“ und „Laden“ zeigen die Datei des neuen Kontos. */
  refreshTitle() {
    if (this.game.state === 'title' && !this.el.title.classList.contains('hidden')) this.showTitle(!!this.game.latestSave());
  }

  showIntro(cards, onDone) {
    const el = this.el.intro;
    el.classList.remove('hidden');
    this.updateAcctVisibility();
    let i = -1, timer = 0, done = false;
    const next = () => {
      if (done) return;
      i++;
      if (i >= cards.length) { finish(); return; }
      this.el.inCard.classList.remove('show');
      setTimeout(() => {
        this.el.inCard.textContent = cards[i];
        this.el.inCard.classList.add('show');
      }, 380);
      clearTimeout(timer);
      timer = setTimeout(next, 3600 + cards[i].length * 25);
    };
    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      el.classList.add('hidden');
      el.removeEventListener('click', next);
      this.introKey = null;
      onDone();
      this.updateAcctVisibility();
    };
    el.addEventListener('click', next);
    this.introKey = (e) => { if (e.code === 'Space' || e.code === 'Enter') { next(); return true; } if (e.code === 'Escape') { finish(); return true; } return false; };
    next();
  }

  fade(to, ms = 600) {
    this.el.fade.style.transition = `opacity ${ms}ms ease`;
    this.el.fade.style.opacity = to;
    return new Promise((res) => setTimeout(res, ms));
  }

  /* ------------------------------------------------------------ HUD */
  setHud(v) {
    this.hudOn = v;
    this.el.hud.classList.toggle('hidden', !v);
    this.el.touch.classList.toggle('hidden', !(v && this.touch));
  }

  updateHud(s) {
    const e = this.el;
    const setBar = (el, v, warn) => {
      el.querySelector('i').style.width = Math.max(0, Math.min(100, v)) + '%';
      el.querySelector('.vv').textContent = Math.round(v);
      el.classList.toggle('warn', !!warn);
    };
    setBar(e.hp, s.health, s.health < 30);
    setBar(e.o2, s.o2, s.o2 < 25);
    setBar(e.bat, s.battery, s.battery < 15);
    e.o2.classList.toggle('active', s.wet);
    // Schnellzugriff
    const q = e.quick;
    q.querySelector('[data-k="lamp"]').classList.toggle('on', s.flashlight);
    q.querySelector('[data-k="flash"]').classList.toggle('off', s.battery < 35 || s.flashCd > 0);
    q.querySelector('[data-k="med"] em').textContent = s.medkits;
    q.querySelector('[data-k="med"]').classList.toggle('off', s.medkits === 0);
    const fq = q.querySelector('[data-k="flare"]');
    fq.classList.toggle('hidden', s.flares == null);
    if (s.flares != null) { fq.querySelector('em').textContent = s.flares; fq.classList.toggle('off', s.flares === 0); }
    // Ziel
    const m = s.mission;
    if (m && m.title !== this.lastObj) {
      this.lastObj = m.title;
      e.objT.textContent = m.title;
    }
    const tasksKey = m ? JSON.stringify(m.tasks) : '';
    if (tasksKey !== this.lastTasks) {
      this.lastTasks = tasksKey;
      e.objL.innerHTML = (m?.tasks || []).map((t) => `<li class="${t.done ? 'done' : ''}${t.muted ? ' muted' : ''}">${esc(t.t)}</li>`).join('');
    }
    // Kompass
    const head = ((s.heading * 180) / Math.PI + 360) % 360;
    e.cmpStrip.style.transform = `translateX(${-head * 2}px)`;
    const cmp = (el, b) => {
      if (b == null) { el.style.display = 'none'; return; }
      const d = ((b * 180) / Math.PI - head + 540) % 360 - 180;
      el.style.display = '';
      el.style.transform = `translateX(${Math.max(-200, Math.min(200, d * 2))}px)`;
      el.classList.toggle('edge', Math.abs(d * 2) > 200);
    };
    cmp(e.cmpMark, s.markerBearing);
    cmp(e.cmpHelp, s.help?.bearing);
    // Schwierigkeitsgrad „Leicht“: Tipp unter dem Ziel
    const tip = s.help?.tip || '';
    if (tip !== this.lastTip) {
      this.lastTip = tip;
      e.objTipT.textContent = tip;
      e.objTip.classList.toggle('hidden', !tip);
    }
    // Fadenkreuz & Hinweise
    e.prompt.innerHTML = s.prompt ? `<b>${s.promptKey || 'E'}</b>${esc(s.prompt)}` : '';
    e.prompt.classList.toggle('show', !!s.prompt);
    e.scanp.innerHTML = s.scanPrompt ? `<b>R</b>${esc(s.scanPrompt)}` : '';
    e.scanp.classList.toggle('show', !!s.scanPrompt && !s.prompt);
    e.cross.classList.toggle('target', !!(s.prompt || s.scanPrompt));
    const circ = 2 * Math.PI * 16;
    e.ring.style.strokeDasharray = `${circ * (s.scanProgress || 0)} ${circ}`;
    e.cross.classList.toggle('scanning', (s.scanProgress || 0) > 0);
    // Entdeckung
    const det = Math.max(0, Math.min(1, s.detection));
    e.eye.classList.toggle('show', det > 0.02 || s.alerted);
    e.eye.classList.toggle('alert', !!s.alerted);
    e.eyeFill.setAttribute('y', String(24 - det * 24));
    // Zielmarkierung
    if (s.marker) {
      e.marker.style.display = '';
      e.marker.style.transform = `translate(${s.marker.x}px, ${s.marker.y}px)`;
      e.mkT.textContent = s.marker.dist + ' m';
      e.marker.classList.toggle('edge', s.marker.edge);
      e.mkD.style.transform = s.marker.edge ? `rotate(${s.marker.angle}rad)` : '';
    } else e.marker.style.display = 'none';
    // Blaue Markierung: Questgegenstand oder Hinweis (Code, Notiz)
    const hm = s.help?.marker;
    if (hm) {
      e.hmk.style.display = '';
      e.hmk.style.transform = `translate(${hm.x}px, ${hm.y}px)`;
      e.hmkT.textContent = `${hm.kind} · ${hm.dist} m`;
      e.hmk.classList.toggle('edge', hm.edge);
      e.hmkD.style.transform = hm.edge ? `rotate(${hm.angle}rad)` : '';
    } else e.hmk.style.display = 'none';
    e.lockhint.classList.toggle('hidden', !s.needLock);
    // Signaturtracker
    const tk = s.tracker;
    e.trk.classList.toggle('hidden', !tk);
    if (tk) {
      const lv = Math.ceil(tk.strength * 5 - 0.001);
      e.trkBars.forEach((b, i) => b.classList.toggle('on', i < lv));
      e.trkD.textContent = tk.left ? `${tk.left} Signatur${tk.left > 1 ? 'en' : ''} · ~${tk.dist} m` : 'alle Signaturen gefunden';
      e.trk.classList.toggle('near', tk.strength > 0.8);
    }
    // Dosimeter (Kernebene)
    const ds = s.dosimeter;
    e.dos.classList.toggle('hidden', !ds);
    if (ds) {
      const d = Math.min(100, ds.dose);
      e.dosBar.style.width = d.toFixed(1) + '%';
      e.dosD.textContent = `Dosis ${Math.round(d)} %  ·  ${ds.rate > 0.05 ? ds.rate.toFixed(1) + ' %/s' : 'Hintergrund'}`;
      e.dos.classList.toggle('warn', d >= 50 || ds.rate > 1.5);
      e.dos.classList.toggle('crit', d >= 80);
    }
    // Körperwärme (Graben)
    const th = s.thermo;
    e.thm.classList.toggle('hidden', !th);
    if (th) {
      const w = Math.max(0, Math.min(100, th.warmth));
      const fmt = (v) => (v < 0 ? '−' : '') + Math.abs(v).toFixed(1).replace('.', ',');
      e.thmBar.style.width = w.toFixed(1) + '%';
      e.thmK.textContent = th.rate > 0.2 ? 'Körperwärme · wärmt auf' : th.rate < -3 ? 'Körperwärme · kühlt schnell aus' : 'Körperwärme · kühlt aus';
      e.thmD.textContent = `Kern ${fmt(th.core)} °C  ·  Wasser ${fmt(th.water)} °C`;
      e.thm.classList.toggle('warm', th.rate > 0.2);
      e.thm.classList.toggle('warn', w < 40 && w >= 15);
      e.thm.classList.toggle('crit', w < 15);
    }
    // Puls des Ursprungs (Hohlraum)
    const pl = s.pulse;
    e.pls.classList.toggle('hidden', !pl);
    if (pl) {
      e.plsBar.style.width = Math.max(0, Math.min(100, (1 - pl.left / 7.3) * 100)).toFixed(1) + '%';
      e.plsK.textContent = pl.heart ? 'Puls des Ursprungs' : 'Puls der Herzknoten';
      e.plsD.textContent = (pl.open ? 'OFFEN · keine Deckung' : 'IN DECKUNG') + '  ·  nächste Welle ' + pl.left.toFixed(1).replace('.', ',') + ' s';
      e.pls.classList.toggle('cover', !pl.open);
      e.pls.classList.toggle('warn', pl.warn && pl.open);
    }
    // Erinnerung (am Grund): schwindet im Dunkeln, kehrt im Licht zurück
    const mn = s.mind;
    e.mnd.classList.toggle('hidden', !mn);
    if (mn) {
      const v = Math.max(0, Math.min(100, mn.mind));
      e.mndBar.style.width = v.toFixed(1) + '%';
      e.mndK.textContent = mn.dark ? (mn.mem ? 'Erinnerung · verblasst schnell' : 'Erinnerung · verblasst') : 'Erinnerung · kehrt zurück';
      e.mndD.textContent = (mn.dark ? 'Lampe aus' : 'Lampe an') + '  ·  ' + Math.round(v) + ' %';
      e.mnd.classList.toggle('lit', !mn.dark);
      e.mnd.classList.toggle('warn', v < 40 && v >= 15);
      e.mnd.classList.toggle('crit', v < 15);
    }
  }

  /** FPS-Anzeige über „Vitalität“ ein- oder ausblenden. */
  showFps(on) {
    this.el.fps.classList.toggle('hidden', !on);
    if (!on) this.el.fpsV.textContent = '--';
  }
  setFps(fps) {
    const v = Math.round(fps);
    this.el.fpsV.textContent = v;
    this.el.fps.classList.toggle('low', v < 30);
  }

  notify(text, kind = '') {
    const t = document.createElement('div');
    t.className = 'toast ' + kind;
    t.textContent = text;
    this.el.toasts.prepend(t);
    while (this.el.toasts.children.length > 4) this.el.toasts.lastChild.remove();
    setTimeout(() => t.classList.add('out'), 4200);
    setTimeout(() => t.remove(), 4800);
  }

  objectiveToast(title) {
    const b = this.el.banner;
    this.el.bnT.textContent = title;
    b.classList.remove('hidden', 'show');
    void b.offsetWidth;
    b.classList.add('show');
    clearTimeout(this.bannerT);
    this.bannerT = setTimeout(() => b.classList.remove('show'), 4200);
    this.el.obj.classList.remove('flash');
    void this.el.obj.offsetWidth;
    this.el.obj.classList.add('flash');
  }

  zoneBanner(name) {
    const z = this.el.zone;
    z.textContent = name;
    z.classList.remove('show');
    void z.offsetWidth;
    z.classList.add('show');
  }

  subtitle(sp, text) {
    const s = this.el.subs;
    if (!sp) { s.classList.add('hidden'); return; }
    s.classList.remove('hidden');
    s.className = 'subs ' + sp.cls;
    this.el.subN.textContent = sp.name;
    this.el.subT.textContent = text;
  }

  /* ------------------------------------------------------------ Panels */
  isOpen() { return !!this.panel; }

  open(kind, el, key, onClose) {
    this.closePanel(true);
    this.panel = { kind, el, key, onClose };
    this.el.panels.appendChild(el);
    this.placeBesideTitle();
    this.game.onPanel(true);
    this.updateAcctVisibility();
  }

  /** Im Hauptmenü: Fenster direkt rechts neben dem Spielnamen (zu wenig Platz → darunter). */
  placeBesideTitle() {
    const p = this.panel, modal = p?.el;
    if (!modal || !modal.classList.contains('modal')) return;
    modal.classList.remove('beside', 'below');
    modal.style.removeProperty('--beside-w');
    modal.style.removeProperty('--below-top');
    if (this.el.title.classList.contains('hidden')) return;
    // Ausdehnung des Schriftzugs selbst (nicht der Flex-Spalte)
    let right = 0, bottom = 0;
    for (const t of this.el.title.querySelectorAll('.tt-a, .tt-b')) {
      const rg = document.createRange();
      rg.selectNodeContents(t);
      const r = rg.getBoundingClientRect();
      right = Math.max(right, r.right);
      bottom = Math.max(bottom, r.bottom);
    }
    if (!right) return;
    const W = window.innerWidth, edge = Math.round(Math.max(48, W * 0.04)); // freier Rand rechts
    const left = right + 28; // linke Fensterkante kurz hinter dem Schriftzug
    const avail = W - left - edge;
    if (avail >= 520) {
      modal.classList.add('beside');
      modal.style.setProperty('--beside-left', Math.floor(left) + 'px');
      modal.style.setProperty('--beside-edge', edge + 'px');
      modal.style.setProperty('--beside-w', Math.floor(avail) + 'px');
    } else if (window.innerHeight - bottom > 360) {
      modal.classList.add('below');
      modal.style.setProperty('--below-top', Math.ceil(bottom + 16) + 'px');
    }
  }

  closePanel(silent = false) {
    const p = this.panel;
    if (!p) return;
    this.panel = null;
    p.el.remove();
    p.onClose?.();
    if (!silent) this.game.onPanel(false);
    this.updateAcctVisibility();
  }

  onKey(e) {
    if (this.introKey && !this.el.intro.classList.contains('hidden')) {
      if (this.introKey(e)) { e.preventDefault(); e.stopImmediatePropagation(); }
      return;
    }
    if (!this.panel) return;
    // In Eingabefeldern (Konto-Formulare) tippt man normal; nur Esc schließt das Fenster
    const ae = document.activeElement;
    const typing = ae && (ae.tagName === 'TEXTAREA' || ae.tagName === 'SELECT' || (ae.tagName === 'INPUT' && /^(text|email|password|search|number)$/.test(ae.type)));
    if (typing && e.code !== 'Escape') { e.stopImmediatePropagation(); return; }
    if (document.activeElement && document.activeElement !== document.body && (e.code === 'Space' || e.code === 'Enter')) document.activeElement.blur();
    if (e.code === 'Escape' && performance.now() - this.lastPauseAt < 350) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    let used = false;
    if (this.panel.key) used = this.panel.key(e) || false;
    if (!used && (e.code === 'Escape' || (this.panel.closeKeys || []).includes(e.code))) { this.closePanel(); used = true; }
    if (used || ['Tab', 'Space'].includes(e.code)) { e.preventDefault(); }
    e.stopImmediatePropagation();
  }

  modal(cls, inner, autoX = true) {
    const wrap = document.createElement('div');
    wrap.className = 'modal';
    wrap.innerHTML = `<div class="panel ${cls}">${inner}</div>`;
    if (autoX) wrap.querySelectorAll('.btn-x').forEach((b) => b.addEventListener('click', () => this.closePanel()));
    return wrap;
  }

  /* ------------------------------------------------------------ Terminal */
  openTerminal(def, o) {
    const g = this.game;
    const wrap = this.modal('terminal', `
      <div class="panel-head"><div><div class="panel-kicker">NEREID-9 · Terminal</div><div class="panel-title">${esc(def.title)}</div></div><button class="btn-x" title="Schließen (Esc)">✕</button></div>
      <div class="term-body"><div class="term-list"></div><div class="term-view"><pre class="term-text"></pre><div class="term-dl hidden"><div class="dl-l">Übertragung auf Datenspeicher</div><div class="dl-bar"><i></i></div><div class="dl-p">0 %</div></div><div class="term-act"></div></div></div>
      <div class="panel-foot">↑ ↓ Auswahl · Enter öffnen · Esc schließen</div>`);
    const list = $(wrap, '.term-list'), text = $(wrap, '.term-text'), act = $(wrap, '.term-act'), dl = $(wrap, '.term-dl');
    let sel = 0, typer = 0, busy = false;
    const chap = g.flags.chapter || 1;
    const entries = def.entries.filter((en) => !en.minCh || chap >= en.minCh);
    const renderList = () => {
      list.innerHTML = entries.map((en, i) => `<button class="te ${i === sel ? 'sel' : ''} ${g.isRead(en.id) ? '' : 'new'} ${en.fragment ? 'frag' : ''}" data-i="${i}">${en.fragment ? '◆ ' : ''}${esc(en.label)}</button>`).join('');
      list.querySelectorAll('.te').forEach((b) => b.addEventListener('click', () => { sel = +b.dataset.i; show(); }));
    };
    const typeText = (str) => {
      clearInterval(typer);
      text.textContent = '';
      let n = 0;
      typer = setInterval(() => {
        n += 6;
        text.textContent = str.slice(0, n);
        if (n >= str.length) clearInterval(typer);
      }, 16);
      g.audio.play('type');
    };
    const show = () => {
      if (busy) return;
      const en = entries[sel];
      renderList();
      const str = typeof en.text === 'function' ? g.mission.dynamicText(en.id) : en.text;
      act.innerHTML = '';
      const finish = () => {
        typeText(str);
        o.onRead(en);
        renderList();
        if (en.action) {
          const done = en.action.flag && g.flags[en.action.flag];
          const b = document.createElement('button');
          b.className = 'btn act';
          if (done) { b.textContent = en.action.done || 'Ausgeführt'; b.disabled = true; } else {
            b.textContent = en.action.label;
            b.disabled = !g.mission.actionEnabled(en.action.id);
            b.addEventListener('click', () => { o.onAction(en.action, () => show()); });
          }
          act.appendChild(b);
        }
      };
      if (en.fragment && !g.flags['frag' + en.fragment]) {
        busy = true;
        text.textContent = '';
        dl.classList.remove('hidden');
        g.audio.play('scan');
        let p = 0;
        const iv = setInterval(() => {
          p = Math.min(100, p + 3 + Math.random() * 4);
          $(dl, 'i').style.width = p + '%';
          $(dl, '.dl-p').textContent = Math.round(p) + ' %';
          if (p >= 100) {
            clearInterval(iv);
            dl.classList.add('hidden');
            busy = false;
            g.audio.play('scan_done');
            finish();
          }
        }, 60);
        this.dlTimer = iv;
      } else finish();
    };
    this.open('terminal', wrap, (e) => {
      if (busy) return e.code !== 'Escape';
      if (e.code === 'ArrowDown' || e.code === 'KeyS') { sel = (sel + 1) % entries.length; renderList(); return true; }
      if (e.code === 'ArrowUp' || e.code === 'KeyW') { sel = (sel + entries.length - 1) % entries.length; renderList(); return true; }
      if (e.code === 'Enter' || e.code === 'Space') { show(); return true; }
      return false;
    }, () => { clearInterval(typer); clearInterval(this.dlTimer); o.onClose?.(); });
    this.panel.closeKeys = ['KeyE'];
    renderList();
    show();
  }

  openNote(title, text, paper) {
    const wrap = this.modal('note' + (paper ? ' paper' : ''), `
      <div class="panel-head"><div><div class="panel-kicker">${paper ? 'Dokument' : 'Hinweis'}</div><div class="panel-title">${esc(title)}</div></div><button class="btn-x">✕</button></div>
      <pre class="note-text">${esc(text)}</pre>
      <div class="panel-foot">E oder Esc schließt</div>`);
    this.open('note', wrap, null);
    this.panel.closeKeys = ['KeyE', 'Enter', 'Space'];
  }

  /* ------------------------------------------------------------ Inventar */
  openInventory(tab = 'items') {
    const g = this.game;
    const wrap = this.modal('inv', `
      <div class="panel-head"><div><div class="panel-kicker">Expeditionsausrüstung · Dr. S. Voss</div><div class="panel-title">Inventar</div></div><button class="btn-x">✕</button></div>
      <div class="tabs"><button data-t="items">Ausrüstung</button><button data-t="map">Karte</button><button data-t="logs">Logbuch</button><button data-t="scans">Scans</button></div>
      <div class="tab-body"></div>
      <div class="panel-foot">1–4 oder ← → wechselt den Reiter · Tab oder Esc schließt</div>`);
    const body = $(wrap, '.tab-body');
    const tabs = ['items', 'map', 'logs', 'scans'];
    let cur = tab;
    const showTab = (t) => {
      cur = t;
      wrap.querySelectorAll('.tabs button').forEach((b) => b.classList.toggle('sel', b.dataset.t === t));
      if (t === 'items') this.tabItems(body);
      else if (t === 'map') this.tabMap(body);
      else if (t === 'logs') this.tabList(body, 'logs');
      else this.tabList(body, 'scans');
    };
    wrap.querySelectorAll('.tabs button').forEach((b) => b.addEventListener('click', () => showTab(b.dataset.t)));
    this.open('inv', wrap, (e) => {
      const i = tabs.indexOf(cur);
      if (/^Digit[1-4]$/.test(e.code)) { showTab(tabs[+e.code.slice(-1) - 1]); return true; }
      if (e.code === 'ArrowRight' || e.code === 'KeyD') { showTab(tabs[(i + 1) % 4]); return true; }
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') { showTab(tabs[(i + 3) % 4]); return true; }
      if (e.code === 'KeyM') { if (cur === 'map') return false; showTab('map'); return true; }
      if (e.code === 'KeyH') { g.useMedkit(); showTab(cur); return true; }
      return false;
    });
    this.panel.closeKeys = ['Tab', 'KeyI', 'KeyM'];
    showTab(tab);
  }

  tabItems(body) {
    const g = this.game, ITEMS = g.story.ITEMS;
    const owned = Object.keys(ITEMS).filter((id) => g.itemCount(id) > 0);
    const f = g.flags;
    body.innerHTML = `
      <div class="inv-grid">${owned.map((id) => `<button class="itm" data-id="${id}">${ICONS[ITEMS[id].icon] || ''}<span>${esc(ITEMS[id].name)}</span>${g.itemCount(id) > 1 ? `<em>×${g.itemCount(id)}</em>` : ''}</button>`).join('') || '<div class="empty">Keine Gegenstände.</div>'}</div>
      <div class="inv-side">
        <div class="inv-detail"><div class="idt">Gegenstand wählen</div><div class="idd">Klicke auf einen Gegenstand, um Details zu sehen.</div></div>
        <div class="frags"><div class="fk">Datenfragmente</div>
          ${[1, 2, 3].map((n) => `<div class="fr ${f['frag' + n] ? 'ok' : ''}"><span>Fragment 0${n}</span><b>${f['frag' + n] ? 'gesichert' : 'fehlt'}</b></div>`).join('')}
        </div>
        ${this.decisionsHtml()}
        <div class="stats">Logs ${g.logs.length} / ${g.story.allLogIds().length} · Scans ${g.scans.length} / ${Object.keys(g.story.SCANS).length}</div>
      </div>`;
    body.querySelectorAll('.itm').forEach((b) => b.addEventListener('click', () => {
      body.querySelectorAll('.itm').forEach((x) => x.classList.remove('sel'));
      b.classList.add('sel');
      const it = ITEMS[b.dataset.id];
      const det = $(body, '.inv-detail');
      det.innerHTML = `<div class="idt">${esc(it.name)}</div><div class="idd">${esc(it.desc)}</div>`;
      if (it.usable) {
        const u = document.createElement('button');
        u.className = 'btn';
        u.textContent = 'Benutzen';
        u.disabled = g.player.health >= 100;
        u.addEventListener('click', () => { g.useMedkit(); this.tabItems(body); });
        det.appendChild(u);
      }
    }));
  }

  decisionsHtml() {
    const g = this.game, f = g.flags, D = g.story.DECISIONS;
    if ((f.chapter || 1) < 2) return '';
    const rows = Object.entries(D).filter(([, d]) => (d.chapter || 2) <= (f.chapter || 1)).map(([k, d]) => {
      const o = d.options.find((x) => x.id === f['dec_' + k]);
      return `<div class="fr ${o ? 'ok dec-' + o.id : ''}"><span>${esc(d.title)}</span><b>${o ? esc(g.story.TENDENCIES[o.id].name) : 'offen'}</b></div>`;
    }).join('');
    return `<div class="frags decs"><div class="fk">Entscheidungen</div>${rows}</div>`;
  }

  tabList(body, kind) {
    const g = this.game, S = g.story;
    const ids = kind === 'logs' ? g.logs : g.scans;
    const total = kind === 'logs' ? S.allLogIds().length : Object.keys(S.SCANS).length;
    const get = (id) => (kind === 'logs' ? S.findLog(id) : { title: S.SCANS[id].name, text: S.SCANS[id].text });
    body.innerHTML = `<div class="lst"><div class="lst-h">${kind === 'logs' ? 'Logbuch' : 'Scan-Datenbank'} · ${ids.length} / ${total}</div><div class="lst-items">${ids.map((id, i) => `<button data-i="${i}">${esc(get(id)?.title || id)}</button>`).join('') || `<div class="empty">${kind === 'logs' ? 'Noch keine Aufzeichnungen. Lies Terminals und Notizen.' : 'Noch keine Scans. Ziele anvisieren und [R] drücken.'}</div>`}</div></div><div class="lst-view"><pre></pre></div>`;
    const pre = $(body, '.lst-view pre');
    const pick = (i) => {
      body.querySelectorAll('.lst-items button').forEach((b) => b.classList.toggle('sel', +b.dataset.i === i));
      const it = get(ids[i]);
      pre.textContent = it ? `${it.title}\n\n${it.text}` : '';
    };
    body.querySelectorAll('.lst-items button').forEach((b) => b.addEventListener('click', () => pick(+b.dataset.i)));
    if (ids.length) pick(ids.length - 1);
  }

  tabMap(body) {
    const g = this.game;
    let floor = g.player.floor;
    const deck = g.flags.deckVisited || (g.flags.chapter || 1) >= 2;
    const hab = g.flags.habVisited || g.player.floor === 3;
    const core = g.flags.coreVisited || g.player.floor === 4;
    const deep = g.flags.deepVisited || g.player.floor === 5;
    const dome = g.flags.domeVisited || g.player.floor === 6;
    const lab0 = g.flags.lab0Visited || g.player.floor === 7;
    const b12 = g.flags.trig_canalStart || g.player.floor === 8;
    const trench = g.flags.trig_landing9 || g.player.floor === 9;
    const origin = (g.flags.chapter || 1) >= 10 || g.player.floor === 10;
    const argus = (g.flags.chapter || 1) >= 11 || g.player.floor === 11;
    const abyss = (g.flags.chapter || 1) >= 12 || g.player.floor === 12;
    body.innerHTML = `<div class="map-wrap"><canvas class="map-cv"></canvas><div class="map-ui"><div class="map-fl"><button data-f="0">Station</button>${deck ? '<button data-f="2">Unterdeck · −8 m</button>' : ''}${hab ? '<button data-f="3">Wohnmodul · −12 m</button>' : ''}${core ? '<button data-f="4">Kernebene · −26 m</button>' : ''}<button data-f="1">Höhlen · −18 m</button>${deep ? '<button data-f="5">Tiefe Höhlen · −44 m</button>' : ''}${dome ? '<button data-f="6">Funkkuppel · +7 m</button>' : ''}${lab0 ? '<button data-f="7">Labor Null · −34 m</button>' : ''}${b12 ? '<button data-f="8">Bohrstollen 12 · −40 m</button>' : ''}${trench ? '<button data-f="9">Der Graben · −96 m</button>' : ''}${origin ? '<button data-f="10">Der Ursprung · −138 m</button>' : ''}${argus ? '<button data-f="11">ARGUS</button>' : ''}${abyss ? '<button data-f="12">Der Grund · −186 m</button>' : ''}</div><div class="map-leg"><span><i class="lg-me"></i>Du</span>${g.hard ? '' : '<span><i class="lg-obj"></i>Ziel</span>'}${g.easy ? '<span><i class="lg-obj lg-help"></i>Hilfe</span>' : ''}<span><i class="lg-door"></i>Tür offen</span><span><i class="lg-lock"></i>verschlossen</span></div></div></div>`;
    const cv = $(body, '.map-cv');
    const draw = () => {
      body.querySelectorAll('.map-fl button').forEach((b) => b.classList.toggle('sel', +b.dataset.f === floor));
      this.drawMap(cv, floor);
    };
    body.querySelectorAll('.map-fl button').forEach((b) => b.addEventListener('click', () => { floor = +b.dataset.f; draw(); }));
    requestAnimationFrame(draw);
  }

  drawMap(cv, floor) {
    const g = this.game, grid = g.world.floors[floor], zones = g.world.zones, ex = g.explored[floor];
    const W = grid.w, H = grid.h;
    const full = MAP_VIEWS[floor] || MAP_VIEWS[0];
    // Ausschnitt auf erkundete Bereiche zoomen (mit Rand und Mindestgröße)
    let bx0 = 1e9, bz0 = 1e9, bx1 = -1e9, bz1 = -1e9;
    for (let z = full[1]; z < full[3]; z++) for (let x = full[0]; x < full[2]; x++) {
      if (x < 0 || z < 0 || x >= W || z >= H || !ex[z * W + x]) continue;
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (z < bz0) bz0 = z; if (z > bz1) bz1 = z;
    }
    let view = full;
    if (bx1 >= bx0) {
      const cxm = (bx0 + bx1 + 1) / 2, czm = (bz0 + bz1 + 1) / 2;
      const hw = Math.max(24, (bx1 - bx0 + 1) / 2 + 4), hh = Math.max(15, (bz1 - bz0 + 1) / 2 + 4);
      view = [Math.max(full[0], cxm - hw), Math.max(full[1], czm - hh), Math.min(full[2], cxm + hw), Math.min(full[3], czm + hh)].map(Math.round);
    }
    const vw = view[2] - view[0], vh = view[3] - view[1];
    const cw = cv.clientWidth || 800, ch = cv.clientHeight || 460;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
    const c = cv.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = '#05090c';
    c.fillRect(0, 0, cw, ch);
    const s = Math.min((cw - 20) / vw, (ch - 20) / vh);
    const ox = (cw - vw * s) / 2 - view[0] * s, oz = (ch - vh * s) / 2 - view[1] * s;
    const P = (x, z) => [ox + x * s, oz + z * s];
    const zoneCol = (zi) => {
      const z = zones[zi];
      if (z.cave) return '#123a3c';
      if (z.style === 'lab') return '#24414a';
      if (z.style === 'office') return '#3a3830';
      if (z.style === 'ind') return '#3a3326';
      if (z.style === 'outpost') return '#2c3a30';
      return '#2a3b44';
    };
    for (let z = view[1]; z < view[3]; z++) for (let x = view[0]; x < view[2]; x++) {
      if (x < 0 || z < 0 || x >= W || z >= H) continue;
      if (!ex[z * W + x]) continue;
      const t = grid.get(x, z);
      let col = null;
      if (t === T.FLOOR || t === T.DOOR || t === T.LIFT) col = zoneCol(grid.zoneAt(x, z));
      else if (t === T.WATER) col = '#1d4a58';
      else if (t === T.WALL) col = '#8aa0a8';
      else if (t === T.GLASS) col = '#5fd6e8';
      else if (t === T.EXT) col = '#1b2629';
      else if (t === T.CAVE) col = '#173436';
      else if (t === T.ROCK) col = '#0e1416';
      if (!col) continue;
      c.fillStyle = col;
      const [px, pz] = P(x, z);
      c.fillRect(px, pz, s + 0.6, s + 0.6);
    }
    // Türen
    for (const e of g.entities) {
      if (!e.box || !e.state || e.floor !== floor) continue;
      const cx = Math.floor(e.pos.x), cz = Math.floor(e.pos.z);
      if (!ex[cz * W + cx] && !ex[cz * W + cx - 1] && !ex[(cz - 1) * W + cx]) continue;
      const st = e.state();
      c.fillStyle = st === 'open' ? '#3dff8a' : st === 'jammed' ? '#ffa640' : '#ff4a3a';
      const [px, pz] = P(e.box.x0, e.box.z0);
      c.fillRect(px, pz, Math.max(2, (e.box.x1 - e.box.x0) * s), Math.max(2, (e.box.z1 - e.box.z0) * s));
    }
    // Zonennamen
    c.font = `600 ${Math.max(10, Math.min(13, s * 3.2))}px Barlow, sans-serif`;
    c.textAlign = 'center';
    const seen = new Map();
    for (let z = view[1]; z < view[3]; z++) for (let x = view[0]; x < view[2]; x++) {
      if (x < 0 || z < 0 || x >= W || z >= H || !ex[z * W + x]) continue;
      const t = grid.get(x, z);
      if (t !== T.FLOOR && t !== T.WATER && t !== T.CAVE) continue;
      const zi = grid.zoneAt(x, z);
      const a = seen.get(zi) || { x: 0, z: 0, n: 0, x0: x, x1: x };
      a.x += x; a.z += z; a.n++;
      if (x < a.x0) a.x0 = x; if (x > a.x1) a.x1 = x;
      seen.set(zi, a);
    }
    // Große Räume zuerst beschriften; Namen, die sich überdecken würden, kürzen oder weglassen
    const placed = [];
    const hits = (r) => placed.some((q) => r.x0 < q.x1 && r.x1 > q.x0 && r.y0 < q.y1 && r.y1 > q.y0);
    for (const [zi, a] of [...seen].sort((p, q) => q[1].n - p[1].n)) {
      const zone = zones[zi];
      if (zone.ext || a.n < 6) continue;
      if (zone.id === 'offices' || zone.id === 'caves') continue;
      const [px, pz] = P(a.x / a.n + 0.5, a.z / a.n + 0.5);
      const roomW = (a.x1 - a.x0 + 1) * s;
      const names = [zone.name];
      if (zone.name.includes('·')) names.push(zone.name.split('·').pop().trim());
      for (const name of names) {
        const w = c.measureText(name).width + 8;
        const r = { x0: px - w / 2, x1: px + w / 2, y0: pz - 8, y1: pz + 7 };
        if ((w > roomW + 26 && name !== names[names.length - 1]) || hits(r)) continue;
        placed.push(r);
        c.fillStyle = 'rgba(5,9,12,0.65)';
        c.fillRect(r.x0, r.y0, w, 15);
        c.fillStyle = '#cfe7ec';
        c.fillText(name, px, pz + 4);
        break;
      }
    }
    // Ziel
    const mk = g.hard ? null : g.mission.state.marker;
    if (mk && mk.floor === floor) {
      const [px, pz] = P(mk.x, mk.z);
      c.save(); c.translate(px, pz); c.rotate(Math.PI / 4);
      c.fillStyle = '#ffc46b'; c.fillRect(-5, -5, 10, 10);
      c.restore();
    }
    // Leicht: blaues Ziel (Gegenstand / Hinweis)
    const ht = g.easy ? helpState(g)?.target : null;
    if (ht && ht.floor === floor) {
      const [px, pz] = P(ht.x, ht.z);
      c.save(); c.translate(px, pz); c.rotate(Math.PI / 4);
      c.fillStyle = '#4f9dff'; c.strokeStyle = '#d8ecff'; c.lineWidth = 1.5;
      c.fillRect(-5, -5, 10, 10); c.strokeRect(-5, -5, 10, 10);
      c.restore();
    }
    // Spielerin
    if (g.player.floor === floor) {
      const [px, pz] = P(g.player.pos.x, g.player.pos.z);
      c.save(); c.translate(px, pz); c.rotate(-g.player.yaw + Math.PI);
      c.fillStyle = '#5ff7e8';
      c.beginPath(); c.moveTo(0, -9); c.lineTo(6, 7); c.lineTo(0, 3); c.lineTo(-6, 7); c.closePath(); c.fill();
      c.restore();
    }
    c.fillStyle = '#7f969c';
    c.textAlign = 'left';
    c.font = '12px "JetBrains Mono", monospace';
    c.fillText(SURF_NAMES[floor] + ' · N ↑', 10, ch - 10);
  }

  /* ------------------------------------------------------------ Pause & Einstellungen */
  openPause() {
    this.lastPauseAt = performance.now();
    const g = this.game;
    const wrap = this.modal('pause', `
      <div class="panel-head"><div><div class="panel-kicker">${esc(this.chapterLabel())}</div><div class="panel-title">Pause</div></div></div>
      <div class="menu">
        <button data-a="resume" class="primary">Fortsetzen</button>
        <button data-a="save">Spiel speichern</button>
        <button data-a="load">Spielstand laden</button>
        <button data-a="progress">Fortschritt</button>
        <button data-a="settings">Einstellungen</button>
        <button data-a="controls">Steuerung</button>
        <button data-a="menu">Hauptmenü</button>
        ${this.fsSupported ? `<button class="fs-btn pause-fs" data-fs type="button"><span class="fs-t">${document.fullscreenElement || document.webkitFullscreenElement ? 'Fenstermodus' : 'Vollbild'}</span></button>` : ''}
      </div>
      <div class="pause-obj">${esc(g.mission.state.title || '')}</div>`);
    wrap.querySelectorAll('[data-a]').forEach((b) => b.addEventListener('click', () => g.pauseAction(b.dataset.a)));
    this.syncFullscreen?.();
    this.open('pause', wrap, (e) => {
      if (e.code === 'Escape' || e.code === 'KeyP') { g.pauseAction('resume'); return true; }
      return false;
    });
  }

  chapterLabel() {
    const no = this.game.flags.chapter || 1;
    return `Kapitel ${no} · ${this.game.story.ROADMAP[no - 1][0]}`;
  }

  openSettings(back) {
    const g = this.game, s = g.settings;
    const wrap = this.modal('settings', `
      <div class="panel-head"><div><div class="panel-kicker">Optionen</div><div class="panel-title">Einstellungen</div></div><button class="btn-x">✕</button></div>
      <div class="set-grid">
${SLIDERS.map(([k, name, min, max, step]) => `<label>${name}<input type="range" min="${min}" max="${max}" step="${step}" data-k="${k}"><output></output><button class="set-i" type="button" data-i="${k}" title="Information">i</button></label>`).join('')}
        <div class="set-row">Grafikqualität<div class="seg" data-k="quality"><button data-v="niedrig">Niedrig</button><button data-v="mittel">Mittel</button><button data-v="hoch">Hoch</button></div></div>
        <div class="set-row">FPS-Anzeige<div class="seg seg-fps" data-k="fps"><button data-v="1">Einschalten</button><button data-v="0">Ausschalten</button></div></div>
        <label class="tog"><input type="checkbox" data-k="invertY">Maus-Y umkehren</label>
        <label class="tog"><input type="checkbox" data-k="marker">Zielmarkierung anzeigen</label>
        <label class="tog"><input type="checkbox" data-k="headBob">Kamerabewegung beim Gehen</label>
        <label class="tog"><input type="checkbox" data-k="tts">Funksprüche vorlesen (Sprachausgabe des Browsers)</label>
      </div>
      <div class="panel-foot"><button class="btn set-reset" type="button">Standard-Einstellungen zurücksetzen</button><button class="btn back">Zurück</button></div>`, false);
    const fmt = (k, v) => (k === 'fov' ? v + '°' : k === 'sensitivity' ? (+v).toFixed(2) : Math.round(v * 100) + ' %');
    // „i“ neben jedem Regler öffnet rechts neben dem Fenster ein Infofenster: was der Regler steuert
    const pop = document.createElement('div');
    pop.className = 'set-pop hidden';
    wrap.appendChild(pop);
    let popKey = null;
    const closePop = () => { pop.classList.add('hidden'); popKey = null; wrap.querySelectorAll('.set-i.on').forEach((x) => x.classList.remove('on')); };
    const openPop = (b) => {
      const k = b.dataset.i, name = SLIDERS.find((x) => x[0] === k)?.[1] || '';
      if (popKey === k) { closePop(); return; }
      closePop();
      popKey = k; b.classList.add('on');
      pop.innerHTML = `<div class="sp-h"><b>${name}</b><button class="sp-x" type="button" title="Schließen">✕</button></div><p>${SLIDER_INFO[k]}</p>`;
      pop.querySelector('.sp-x').addEventListener('click', closePop);
      pop.classList.remove('hidden');
      // Rechts neben dem Einstellungsfenster, auf Höhe des Reglers; ist rechts kein Platz, links daneben, sonst unter dem Knopf
      const pr = wrap.querySelector('.panel').getBoundingClientRect(), br = b.getBoundingClientRect();
      const w = Math.min(320, window.innerWidth - 16);
      pop.style.width = w + 'px';
      let left = pr.right + 12, top = br.top - 12;
      if (left + w > window.innerWidth - 8) left = pr.left - 12 - w;
      if (left < 8) { left = Math.max(8, Math.min(window.innerWidth - w - 8, br.right - w)); top = br.bottom + 8; }
      const h = pop.offsetHeight;
      top = Math.max(8, Math.min(window.innerHeight - h - 8, top));
      pop.style.left = left + 'px'; pop.style.top = top + 'px';
    };
    wrap.querySelectorAll('.set-i').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); openPop(b); }));
    $(wrap, '.set-grid').addEventListener('scroll', closePop);
    // Klick irgendwo anders schließt das Infofenster
    wrap.addEventListener('click', (e) => { if (popKey && !pop.contains(e.target) && !e.target.closest('.set-i')) closePop(); });
    const ranges = [...wrap.querySelectorAll('input[type=range]')], checks = [...wrap.querySelectorAll('input[type=checkbox]')];
    const seg = $(wrap, '.seg[data-k=quality]'), segFps = $(wrap, '.seg-fps');
    const segSel = () => {
      seg.querySelectorAll('button').forEach((b) => b.classList.toggle('sel', b.dataset.v === s.quality));
      segFps.querySelectorAll('button').forEach((b) => b.classList.toggle('sel', (b.dataset.v === '1') === !!s.fps));
    };
    // Alle Regler, Häkchen und die Grafikqualität auf den aktuellen Stand bringen
    const fill = () => {
      for (const inp of ranges) { inp.value = s[inp.dataset.k]; inp.nextElementSibling.textContent = fmt(inp.dataset.k, s[inp.dataset.k]); }
      for (const inp of checks) inp.checked = !!s[inp.dataset.k];
      segSel();
    };
    ranges.forEach((inp) => {
      const k = inp.dataset.k, out = inp.nextElementSibling;
      inp.addEventListener('input', () => { s[k] = +inp.value; out.textContent = fmt(k, s[k]); g.applySettings(); });
      // Hörprobe mit langem Nachklang, damit der Hall gleich zu hören ist
      if (k === 'reverb') inp.addEventListener('change', () => g.audio.stinger?.('discovery'));
      if (k === 'voiceVol') inp.addEventListener('change', () => { if (s.voiceVol <= 0) { g.audio.stopSpeech(); return; } g.audio.stopSpeech(); g.audio.speak('So laut spreche ich im Spiel.', { rate: 1 }, 'w', true); });
    });
    checks.forEach((inp) => {
      const k = inp.dataset.k;
      inp.addEventListener('change', () => { s[k] = inp.checked; g.applySettings(); });
    });
    seg.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { s.quality = b.dataset.v; segSel(); g.applySettings(); }));
    segFps.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { s.fps = b.dataset.v === '1'; segSel(); g.applySettings(); }));
    $(wrap, '.set-reset').addEventListener('click', () => {
      Object.assign(s, defaultSettings());
      fill();
      g.applySettings();
      this.notify('Standard-Einstellungen wiederhergestellt.');
    });
    fill();
    $(wrap, '.back').addEventListener('click', () => { this.closePanel(true); back ? back() : this.game.onPanel(false); });
    this.open('settings', wrap, (e) => { if (e.code === 'Escape') { this.closePanel(true); back ? back() : this.game.onPanel(false); return true; } return false; });
    wrap.querySelectorAll('.btn-x').forEach((b) => b.addEventListener('click', () => { this.closePanel(true); back ? back() : this.game.onPanel(false); }));
  }

  openControls(back) {
    const keys = [
      ['Bewegung', [['W A S D', 'Gehen'], ['Maus', 'Umsehen'], ['Umschalt', 'Sprinten (laut)'], ['C (halten)', 'Schleichen (leise)'], ['Leertaste', 'Springen']]],
      ['Aktionen', [['E', 'Interagieren'], ['F', 'Taschenlampe an/aus'], ['Q', 'Lichtimpuls: blendet Kameras, Drohnen und Lebewesen (35 % Akku)'], ['R', 'Scannen (Ziel anvisieren)'], ['H', 'Medizinisches Set benutzen'], ['G', 'Leuchtfackel werfen (lenkt Driftlinge ab)']]],
      ['Menüs', [['Tab / I', 'Inventar, Logbuch, Scans'], ['M', 'Karte'], ['Esc / P', 'Pause']]],
    ];
    const hazards = [
      ['Überall', '', 'Kameras und die Drohne sehen dein Licht und hören deine Schritte.', 'Driftlinge folgen dem Licht.'],
      ['Draußen und Höhlen', '', 'Der Anzug verbraucht Sauerstoff.'],
      ['Pumpenhalle', '1', 'Das Wasser leitet Hochspannung.'],
      ['Unterdeck', '2', 'Ein Rumpfriss drückt Wasser herein: schnell durchlaufen oder abdichten.'],
      ['Wohnmodul', '3', 'Besatzung in Trance: Licht und Lärm locken sie an.', 'Ein Lichtimpuls lässt sie kurz erstarren.'],
      ['Tiefe Höhlen', '5', 'Der Anzug braucht mehr Sauerstoff.', 'Im Kanal drückt die Strömung im Takt zurück: in den Nischen abwarten.'],
      ['Echos', '6', 'Lichtgestalten hören jedes Geräusch: leise gehen.', 'Ein Lichtimpuls zerreißt sie.'],
      ['Labor Null', '7', 'Lasergitter schalten im Takt: nur in den Pausen hindurch.', 'Abbilder hören dich, folgen jedem Alarm und erstarren im Lichtimpuls.'],
      ['Bohrstollen', '8', 'Das Wasser steigt: Steht es über dem Kopf, atmest du aus dem Anzug.'],
      ['Graben', '9', 'Der Anzug kühlt aus: Schwarze Raucher wärmen, aber nur aus sicherem Abstand.', 'Die Sole im Solesee ist kälter als null Grad.'],
      ['Hohlraum', '10', 'Herzknoten senden alle 7,3 Sekunden Druckwellen.', 'Vor jeder Welle Fels zwischen dich und die Quelle bringen.'],
      ['Der Grund', '12', 'Erinnerungen zeigen sich nur im Dunkeln.', 'Zu lange ohne Licht vergisst du dich selbst: rechtzeitig die Lampe einschalten.'],
    ];
    const wrap = this.modal('controls', `
      <div class="panel-head"><div><div class="panel-kicker">Hilfe</div><div class="panel-title">Steuerung</div></div><button class="btn-x">✕</button></div>
      <div class="ctl-body">
        ${keys.map(([h, rows]) => `<h3 class="ctl-h">${esc(h)}</h3><div class="ctl-grid">${rows.map(([k, v]) => `<div class="ck"><kbd>${esc(k)}</kbd></div><div class="cv">${esc(v)}</div>`).join('')}</div>`).join('')}
        <h3 class="ctl-h">Gefahren nach Bereich</h3>
        <div class="hz-list">${hazards.map(([area, ch, ...tips]) => `<div class="hz"><div class="hz-a">${esc(area)}${ch ? `<small>Kapitel ${ch}</small>` : ''}</div><ul>${tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>`).join('')}</div>
      </div>
      <div class="panel-foot"><button class="btn back">Zurück</button></div>`, false);
    const goBack = () => { this.closePanel(true); back ? back() : this.game.onPanel(false); };
    $(wrap, '.back').addEventListener('click', goBack);
    wrap.querySelectorAll('.btn-x').forEach((b) => b.addEventListener('click', goBack));
    this.open('controls', wrap, (e) => { if (e.code === 'Escape') { goBack(); return true; } return false; });
  }

  /** „Spiel beenden“: schließt den Tab, wo der Browser es erlaubt; sonst ein Abschlussbildschirm. */
  quitGame() {
    try { this.game.audio.ctx?.suspend?.(); } catch (e) { /* egal */ }
    try { window.close(); } catch (e) { /* blockiert */ }
    setTimeout(() => {
      if (window.closed) return;
      const wrap = this.modal('quit', `
        <div class="quit-t">Spiel beendet</div>
        <div class="quit-s">Dein Browser lässt diesen Tab nicht vom Spiel aus schließen. Du kannst ihn jetzt selbst schließen (Strg + W).</div>
        <div class="menu"><button data-a="back" class="primary">Zurück zum Hauptmenü</button></div>`, false);
      $(wrap, '[data-a="back"]').addEventListener('click', () => { this.closePanel(true); try { this.game.audio.ctx?.resume?.(); } catch (e) { /* egal */ } });
      this.open('quit', wrap, (e) => e.code === 'Escape');
    }, 250);
  }

  openAbout(back) {
    const wrap = this.modal('about', `
      <div class="panel-head"><div><div class="panel-kicker">ABYSSAL: THE LOST SIGNAL</div><div class="panel-title">Über das Spiel</div></div><button class="btn-x">✕</button></div>
      <div class="about-text">
        <p>2041. Die Tiefseestation Nereid-9 im Nordatlantik schweigt seit neunzehn Tagen. Als Expeditionstechnikerin Dr. Sera Voss tauchst du hinab, um herauszufinden, was geschehen ist.</p>
        <p>Spielbar: Kapitel 1 · <b>The Silent Station</b>, Kapitel 2 · <b>Beneath the Surface</b>, Kapitel 3 · <b>Lost Personnel</b>, Kapitel 4 · <b>The Energy Core</b>, Kapitel 5 · <b>The Deep Caverns</b>, Kapitel 6 · <b>Unknown Signal</b>, Kapitel 7 · <b>The Experiment</b>, Kapitel 8 · <b>No Return</b>, Kapitel 9 · <b>Below Zero</b>, Kapitel 10 · <b>The Origin</b>, Kapitel 11 · <b>The Last Decision</b> und Kapitel 12 · <b>Abyssal</b>. Deine Entscheidungen ab Kapitel 2 prägen eine Tendenz, die zu einem von drei Enden führt: <b>The Truth</b>, <b>Containment</b> oder <b>The Awakening</b>.</p>
        <p>Alle Grafiken entstehen beim Laden aus einfachen Formen. Musik, Funkverkehr und Geräusche werden live im Browser erzeugt, ohne Aufnahmen.</p>
      </div>
      <div class="panel-foot"><button class="btn back">Zurück</button></div>`, false);
    const goBack = () => { this.closePanel(true); back ? back() : this.game.onPanel(false); };
    $(wrap, '.back').addEventListener('click', goBack);
    wrap.querySelectorAll('.btn-x').forEach((b) => b.addEventListener('click', goBack));
    this.open('about', wrap, (e) => { if (e.code === 'Escape') { goBack(); return true; } return false; });
  }

  /* ------------------------------------------------------------ Rätsel */
  puzzle(kind, opts) {
    const fn = { keypad: openKeypad, circuit: openCircuit, ballast: openBallast, power: openPower, radio: openRadio, rods: openRods, resonance: openResonance, spectrum: openSpectrum, nutrient: openNutrient, valves: openValves, heat: openHeat, rings: openRings, cipher: openCipher }[kind] || openSignal;
    const holder = document.createElement('div');
    let ctl = null;
    const close = () => this.closePanel();
    ctl = fn(holder, { ...opts, audio: this.game.audio, onClose: () => { if (this.panel && this.panel.el === holder) close(); } });
    if (this.game.easy) this.addPuzzleTips(holder, puzzleTips(kind, opts));
    this.open(kind, holder, (e) => ctl.key(e), () => ctl.close());
  }

  /** Leicht: Tipps im Rätsel, einzeln aufdeckbar; der letzte ist die Lösung. */
  addPuzzleTips(holder, tips) {
    const p = holder.querySelector('.panel');
    if (!p || !tips?.length) return;
    const box = document.createElement('div');
    box.className = 'pz-tips';
    box.innerHTML = `<div class="pzt-h"><b>Tipps</b><span>Leicht</span></div><ol class="pzt-l"></ol><button class="pzt-b" type="button"></button>`;
    const list = box.querySelector('.pzt-l'), btn = box.querySelector('.pzt-b');
    let shown = 0;
    const label = () => {
      const last = shown === tips.length - 1 && tips.length > 1;
      btn.textContent = shown >= tips.length ? 'Alle Tipps aufgedeckt' : `${last ? 'Lösung zeigen' : 'Tipp zeigen'} (${shown + 1}/${tips.length})`;
      btn.disabled = shown >= tips.length;
    };
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (shown >= tips.length) return;
      const li = document.createElement('li');
      const tip = tips[shown];
      if (typeof tip === 'string') li.textContent = tip;
      else {
        li.textContent = tip.text;
        const pic = tip.pic ? tipPicture(tip.pic) : '';
        if (pic) { const d = document.createElement('div'); d.className = 'pzt-pic'; d.innerHTML = pic; li.appendChild(d); }
      }
      if (shown === tips.length - 1 && tips.length > 1) li.className = 'sol';
      list.appendChild(li);
      shown++;
      label();
      btn.blur();
      // Der blaue Tipp-Kasten soll immer ganz zu sehen sein (bei Platzmangel scrollt das Fenster dorthin)
      requestAnimationFrame(() => box.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
    });
    label();
    p.appendChild(box);
  }

  /* ------------------------------------------------------------ Tod & Ende */
  showDeath(cause) {
    const g = this.game;
    const wrap = this.modal('death', `
      <div class="dt-t">SIGNAL VERLOREN</div>
      <div class="dt-c">${esc(cause)}</div>
      <div class="menu"><button data-a="retry" class="primary">Vom letzten Speicherpunkt</button><button data-a="menu">Hauptmenü</button></div>`);
    wrap.querySelectorAll('[data-a]').forEach((b) => b.addEventListener('click', () => g.deathAction(b.dataset.a)));
    this.open('death', wrap, (e) => { if (e.code === 'Enter' || e.code === 'Space') { g.deathAction('retry'); return true; } return e.code === 'Escape'; });
  }

  showEnd(stats) {
    if (stats.final) { this.showFinalEnd(stats); return; }
    const g = this.game, nx = stats.next;
    const decs = (stats.decisions || []).map((d) => `<div><span>${esc(d.title)}</span><b>${esc(d.label)}</b><em>${esc(d.tend)}</em></div>`).join('');
    const tend = stats.tendency ? `<div class="end-tend">Tendenz: <b>${esc(stats.tendency.name)}</b>${stats.tendency.id !== 'mixed' ? ` · führt zum Ende „${esc(stats.tendency.ending)}“` : ''}</div>` : '';
    const wrap = this.modal('end', `
      <div class="end-k">Kapitel ${stats.no} abgeschlossen · ${esc(stats.title)}</div>
      <div class="end-t">${esc(stats.headline)}</div>
      <div class="end-s">
        <div><b>${esc(stats.time)}</b><span>Spielzeit</span></div>
        <div><b>${stats.logs}</b><span>Logs gefunden</span></div>
        <div><b>${stats.scans}</b><span>Scans</span></div>
        <div><b>${stats.deaths}</b><span>Signal verloren</span></div>
      </div>
      ${decs ? `<div class="end-d">${decs}</div>` : ''}${tend}
      <div class="end-n">Nächstes Kapitel: <b>${esc(nx.title)}</b>${nx.playable ? '' : ' · in Entwicklung'}</div>
      <div class="menu">${nx.playable ? `<button data-a="next" class="primary">Weiter: Kapitel ${nx.no}</button>` : ''}<button data-a="menu"${nx.playable ? '' : ' class="primary"'}>Zum Hauptmenü</button><button data-a="explore">Station weiter erkunden</button></div>`);
    wrap.querySelectorAll('[data-a]').forEach((b) => b.addEventListener('click', () => g.endAction(b.dataset.a)));
    this.open('end', wrap, (e) => e.code === 'Escape');
  }

  /** Abschluss des letzten Kapitels: das erreichte Ende, Seras Weg und alle Entscheidungen. */
  showFinalEnd(stats) {
    const g = this.game, E = stats.final;
    const decs = (stats.decisions || []).map((d) => `<div><span>${esc(d.title)}</span><b>${esc(d.label)}</b><em>${esc(d.tend)}</em></div>`).join('');
    const tend = stats.tendency ? `<div class="end-tend">Tendenz: <b>${esc(stats.tendency.name)}</b></div>` : '';
    const wrap = this.modal('end', `
      <div class="end-k">Kapitel ${stats.no} abgeschlossen · ${esc(stats.title)} · Ende der Geschichte</div>
      <div class="end-e end-${esc(E.id)}">Ende: ${esc(E.title)}</div>
      <div class="end-t">${esc(E.headline)}</div>
      <div class="end-f">${esc(E.fate)}</div>
      <div class="end-s">
        <div><b>${esc(stats.time)}</b><span>Spielzeit</span></div>
        <div><b>${stats.logs}</b><span>Logs gefunden</span></div>
        <div><b>${stats.scans}</b><span>Scans</span></div>
        <div><b>${stats.deaths}</b><span>Signal verloren</span></div>
      </div>
      ${tend}${decs ? `<div class="end-d end-all">${decs}</div>` : ''}
      <div class="end-n">Danke fürs Spielen. Andere Entscheidungen führen zu den anderen Enden.</div>
      <div class="menu"><button data-a="menu" class="primary">Zum Hauptmenü</button><button data-a="explore">Am Grund bleiben</button></div>`);
    wrap.querySelectorAll('[data-a]').forEach((b) => b.addEventListener('click', () => g.endAction(b.dataset.a)));
    this.open('end', wrap, (e) => e.code === 'Escape');
  }

  /* ------------------------------------------------------------ Kapitel & Entscheidungen */
  openChapters(roadmap, chapters, onPick) {
    const wrap = this.modal('chapters', `
      <div class="panel-head"><div><div class="panel-kicker">ABYSSAL: THE LOST SIGNAL</div><div class="panel-title">Kapitel wählen</div></div><button class="btn-x">✕</button></div>
      <div class="ch-list">${roadmap.map(([t, d], i) => {
        const c = chapters[i] || {}, ok = c.playable;
        const lab = !ok ? (c.lockText || 'in Entwicklung') : c.done ? '✓ Abgeschlossen' : 'Spielen';
        return `<button class="ch-item${ok ? '' : ' locked'}${c.done ? ' done' : ''}" data-i="${i}" ${ok ? '' : 'disabled'}><span class="ch-no">${String(i + 1).padStart(2, '0')}</span><span class="ch-t">${esc(t)}<small>${esc(d)}</small></span><span class="ch-s">${esc(lab)}</span></button>`;
      }).join('')}</div>
      <div class="panel-foot">${esc(chapters.note || 'Direkt gestartete Kapitel beginnen mit dem Stand nach dem vorigen Kapitel')} · Esc schließt</div>`);
    wrap.querySelectorAll('.ch-item:not(.locked)').forEach((b) => b.addEventListener('click', () => { this.closePanel(true); onPick(+b.dataset.i + 1); }));
    this.open('chapters', wrap, (e) => {
      const m = /^Digit([1-9])$/.exec(e.code);
      if (m && chapters[+m[1] - 1]?.playable) { this.closePanel(true); onPick(+m[1]); return true; }
      return false;
    });
  }

  openDecision(def, onPick) {
    const wrap = this.modal('decision', `
      <div class="panel-head"><div><div class="panel-kicker">Entscheidung</div><div class="panel-title">${esc(def.title)}</div></div><button class="btn-x" title="Später entscheiden (Esc)">✕</button></div>
      <div class="dec-text">${esc(def.text)}</div>
      <div class="dec-opts">${def.options.map((o, i) => `<button class="dec-opt dec-${o.id}" data-id="${o.id}"><b>${i + 1}</b><span>${esc(o.label)}<small>${esc(o.desc)}</small></span></button>`).join('')}</div>
      <div class="panel-foot">1–3 oder Klick wählt · Die Entscheidung ist endgültig · Esc: später entscheiden</div>`);
    const pick = (id) => { this.closePanel(); onPick(id); };
    wrap.querySelectorAll('.dec-opt').forEach((b) => b.addEventListener('click', () => pick(b.dataset.id)));
    this.open('decision', wrap, (e) => {
      const m = /^(Digit|Numpad)([1-3])$/.exec(e.code);
      if (m) { pick(def.options[+m[2] - 1].id); return true; }
      return false;
    });
  }

  /* ------------------------------------------------------------ Touch */
  setupTouch() {
    const input = this.game.input;
    const t = this.el.touch, stick = $(t, '.stick'), knob = $(t, '.knob');
    let stickId = null, lookId = null, sx = 0, sy = 0, lx = 0, ly = 0;
    const enable = () => {
      if (this.touch) return;
      this.touch = true;
      document.body.classList.add('is-touch');
      this.el.touch.classList.toggle('hidden', !this.hudOn);
    };
    if (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches) enable();
    window.addEventListener('touchstart', enable, { passive: true, once: true });
    stick.addEventListener('pointerdown', (e) => {
      stickId = e.pointerId; sx = e.clientX; sy = e.clientY;
      stick.setPointerCapture(e.pointerId);
    });
    stick.addEventListener('pointermove', (e) => {
      if (e.pointerId !== stickId) return;
      const dx = e.clientX - sx, dy = e.clientY - sy, d = Math.hypot(dx, dy), m = 48;
      const k = d > m ? m / d : 1;
      knob.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
      input.move.x = (dx * k) / m;
      input.move.z = (-dy * k) / m;
    });
    const endStick = (e) => {
      if (e.pointerId !== stickId) return;
      stickId = null;
      knob.style.transform = '';
      input.move.x = 0; input.move.z = 0;
    };
    stick.addEventListener('pointerup', endStick);
    stick.addEventListener('pointercancel', endStick);
    // Umsehen: rechte Bildschirmhälfte
    const canvas = this.game.canvas;
    canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch') return;
      lookId = e.pointerId; lx = e.clientX; ly = e.clientY;
    });
    window.addEventListener('pointermove', (e) => {
      if (e.pointerId !== lookId) return;
      input.dx += (e.clientX - lx) * 1.6;
      input.dy += (e.clientY - ly) * 1.6;
      lx = e.clientX; ly = e.clientY;
    });
    window.addEventListener('pointerup', (e) => { if (e.pointerId === lookId) lookId = null; });
    t.querySelectorAll('.tbtns button').forEach((b) => {
      const code = b.dataset.k, hold = !!b.dataset.hold;
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (hold) { const on = !input.down(code); input.virtualDown(code, on); b.classList.toggle('on', on); } else { input.virtualDown(code, true); }
      });
      if (!hold) b.addEventListener('pointerup', () => input.virtualDown(code, false));
    });
  }
}

installAccountUI(UI);
