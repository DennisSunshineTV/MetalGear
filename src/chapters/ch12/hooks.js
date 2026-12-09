// Kapitel 12 · Ablauf: der Abgrund, die Halle der Erinnerung (Erinnerungen nur im Dunkeln, Vergessen im Dunkeln),
// das Lied an der Schwelle, Hanne vor dem Ältesten, der Abschied, Finale und die drei Enden.
import { START12, FRAGS12 } from './layout.js';
import { INTRO_CARDS } from './story.js';
import { CH1_DONE, CH2_DONE } from '../ch2/hooks.js';
import { CH3_DONE } from '../ch3/hooks.js';
import { CH4_DONE } from '../ch4/hooks.js';
import { CH5_DONE, resetFlares } from '../ch5/hooks.js';
import { CH6_DONE } from '../ch6/hooks.js';
import { CH7_DONE } from '../ch7/hooks.js';
import { CH8_DONE } from '../ch8/hooks.js';
import { CH9_DONE } from '../ch9/hooks.js';
import { CH10_DONE } from '../ch10/hooks.js';
import { CH11_DONE } from '../ch11/hooks.js';
import { SONG, TONES, TONE_NAMES } from '../ch5/layout.js';
import './entities.js';

const once = (g, flag, dlg) => { if (!g.flags[flag]) { g.flags[flag] = true; g.dialogue(dlg); return true; } return false; };
const ch = (g) => g.flags.chapter || 1;
const idle = (g) => !g.dq.length && !g.cur;
/** Hat Sera Funk über das Glockenkabel? (Nicht, wenn sie in Kapitel 11 ohne Seil hinabgeschwommen ist.) */
export const hasRadio = (f) => f.dec_future !== 'awake';
/** Gefundene Erinnerungen (0–3). */
export const fragCount = (f) => Object.values(FRAGS12).filter((s) => f[s.flag]).length;

/** Vergessen im Dunkeln: Abnahme pro Sekunde (in den Erinnerungen, sonst), Erholung mit Lampe. */
const DRAIN_MEM = 3.2, DRAIN = 1.5, REGAIN = 11;

export function onEvent(g, ev) {
  const f = g.flags;
  if (ch(g) !== 12) return false;
  switch (ev) {
    case 'talkWren':
    case 'callWren':
      if (idle(g)) g.dialogue(hasRadio(f) ? 'talkWren12' : 'talkWren12A');
      return true;
    case 'pathEnter12': g.dialogue('pathEnter12'); g.audio.play('croon', { vol: 0.35, delay: 1.5 }); return true;
    case 'hallEnter12':
      g.dialogue('hallEnter12');
      if (hasRadio(f)) g.dialogue('hallWren');
      g.audio.stinger('discovery');
      g.autosave();
      return true;
    case 'halcyonEnter12': case 'homeEnter12': case 'controlEnter12':
      once(g, 'saidFirstRoom12', 'firstRoom12');
      g.dialogue(ev);
      g.autosave();
      return true;
    case 'fragHalcyon': case 'fragHome': case 'fragControl': touchMemory(g, ev); return true;
    case 'gateEnter12': g.dialogue('gateEnter12'); g.autosave(); return true;
    case 'song':
      if (f.songOpen12 || !idle(g)) return true;
      if (fragCount(f) < 3) { g.dialogue('songEarly'); return true; }
      if (!f.saidSongTouch12) { f.saidSongTouch12 = true; g.dialogue('songTouch'); g.ch12Song = true; return true; }
      openSong(g);
      return true;
    case 'echoHunt': once(g, 'saidEchoHunt12', 'echoHunt12'); return true;
    case 'echoTouch': once(g, 'saidEchoTouch12', 'echoTouch12'); return true;
    case 'echoFlash': once(g, 'saidEchoFlash12', 'echoFlash12'); return true;
    case 'echoListen': once(g, 'saidEchoListen12', 'echoListen12'); return true;
    case 'deepEnter12':
      g.dialogue('deepEnter12');
      g.audio.stinger('discovery');
      g.audio.play('whale', { vol: 0.6, delay: 3 });
      g.autosave();
      return true;
    case 'talkHanne':
      if (!idle(g) || f.dec_farewell) return true;
      if (!f.songOpen12) { g.dialogue('hanneEarly'); return true; }
      if (f.hanneTalk12) { g.dialogue('hanneAgain'); g.ch12Pending = 'farewell'; return true; }
      f.hanneTalk12 = true;
      g.dialogue('hanneTalk');
      g.dialogue({ truth: 'hanneOriginT', contain: 'hanneOriginC', awake: 'hanneOriginA' }[f.dec_origin] || 'hanneOriginT');
      g.dialogue({ truth: 'hanneFutureT', contain: 'hanneFutureC', awake: 'hanneFutureA' }[f.dec_future] || 'hanneFutureT');
      g.dialogue('hanneAsk');
      g.audio.play('croon', { vol: 0.4, delay: 2 });
      g.ch12Pending = 'farewell';
      g.mission.evaluate();
      g.autosave();
      return true;
    default: return false;
  }
}

/** Eine Erinnerung im Dunkeln berühren: Splitter, Szene, Zähler. */
function touchMemory(g, ev) {
  const f = g.flags, key = { fragHalcyon: 'halcyon', fragHome: 'home', fragControl: 'control' }[ev], s = FRAGS12[key];
  if (f[s.flag]) return;
  // Laufende Funksprüche weichen der Erinnerung
  g.dq = g.dq.filter((l) => l.who !== 'SERA' && l.who !== 'WREN');
  f[s.flag] = true;
  g.mind12 = Math.min(100, (g.mind12 ?? 100) + 45);
  g.addItem('shard');
  g.ui.notify(`Erinnerungssplitter aufgenommen (${fragCount(f)}/3).`, 'item');
  g.audio.play('chime', { freq: 440, vol: 0.7 });
  g.audio.play('chime', { freq: 523, vol: 0.6, delay: 0.35 });
  g.audio.play('chime', { freq: 587, vol: 0.6, delay: 0.7 });
  g.audio.play('croon', { vol: 0.6, delay: 1.2 });
  g.flashFx(0.25);
  g.dialogue(ev);
  const n = fragCount(f);
  if (n === 3) g.dialogue('fragAll12');
  else g.dialogue(n === 1 ? 'fragLeft2' : 'fragLeft1');
  if (key === 'home' && hasRadio(f)) g.dialogue('fragWren');
  g.mission.evaluate();
  g.autosave();
}

/** Das Lied an der Schwelle: die Membran spielt vor, Sera singt nach. */
function openSong(g) {
  const f = g.flags;
  g.ui.puzzle('resonance', {
    song: SONG, tones: TONES, names: TONE_NAMES, hint: true, hintLabel: 'Hannes Schlaflied',
    title: 'Die Schwelle', sub: 'Membran · Resonanz', instrument: 'Töne',
    info: 'Die Membran spielt dir Töne vor. Singe sie nach, Ton für Ton. Jede Runde wird die Folge länger.',
    done: 'RESONANZ · DIE MEMBRAN ÖFFNET SICH',
    onSolve: () => {
      f.songOpen12 = true;
      g.audio.stinger('discovery');
      g.audio.play('croon', { vol: 0.8, delay: 0.6 });
      g.after(1.6, () => g.dialogue('songOpen'));
      g.mission.evaluate();
      g.autosave();
    },
  });
}

export function readEntry() {}
export function noteRead() {}
export function terminalAction() { return false; }

/** Wendet die letzte Entscheidung an (key: farewell, opt: truth | contain | awake). */
export function decide(g, key, opt) {
  const f = g.flags;
  if (f['dec_' + key]) return;
  f['dec_' + key] = opt;
  f['tend_' + opt] = (f['tend_' + opt] || 0) + 1;
  g.dialogue('dec12_' + opt);
  g.audio.play('granted');
  if (opt === 'truth') { g.audio.play('beep', { freq: 900, delay: 0.6 }); g.audio.play('beep', { freq: 1200, delay: 0.9 }); }
  if (opt === 'contain') g.audio.play('croon', { vol: 0.6, delay: 1.5 });
  if (opt === 'awake') { g.audio.play('whisper', { vol: 0.8, delay: 1.5 }); g.audio.signalPulse(0.7); }
  g.ch12FinaleT = 5;
  g.mission.evaluate();
  g.autosave();
}

/** Welches der drei Enden? Nach der Tendenz; bei Gleichstand entscheidet der Abschied. */
export function endingId(f, tendency) {
  if (tendency && tendency.id !== 'mixed') return tendency.id;
  return f.dec_farewell || 'truth';
}

/* ---------------------------------------------------------------- Ablauf */
/** Pro Frame: Dunkelheit und Vergessen, Lied, verzögerte Entscheidung, Finale. */
export function tick(g, dt) {
  const f = g.flags, p = g.player;
  g.mindState = null;
  if (ch(g) !== 12) return;
  const live = g.state === 'play' && !g.inFinale;
  const here = p.floor === 12 && !p.dead;
  // Dunkelheit: weich ein- und ausblenden (für Erinnerungen und Splitter)
  const darkT = here && !p.flashlight ? 1 : 0;
  g.dark12 = (g.dark12 ?? 0) + (darkT - (g.dark12 ?? 0)) * Math.min(1, dt * (darkT ? 1.6 : 4));
  if (here && !f.ch12Done) {
    const zone = g.zoneAt(12, p.pos.x, p.pos.z), mem = !!zone.mem;
    let m = g.mind12 ?? 100;
    if (live) {
      if (!p.flashlight) {
        if (mem) once(g, 'saidDark12', 'darkFirst12');
        // Während eine Erinnerung oder ein Gespräch läuft, hält der Kopf still
        if (idle(g)) m -= dt * (mem ? DRAIN_MEM : DRAIN);
        g.darkT12 = (g.darkT12 || 0) + dt;
        if (g.darkT12 > 6 && f.saidDark12) once(g, 'saidForget12', 'forgetLearn12');
      } else {
        m += dt * REGAIN;
        g.darkT12 = 0;
      }
      m = Math.max(0, Math.min(100, m));
      if (m < 40) once(g, 'saidForget40', 'forget40');
      if (m < 15) once(g, 'saidForget15', 'forget15');
      if (m > 70) { f.saidForget40 = false; f.saidForget15 = false; }
      if (m <= 0) { m = 0; g.die('forget'); if (g.god) m = 100; }
    }
    g.mind12 = m;
    if (m < 99.5 || !p.flashlight) g.mindState = { mind: m, dark: !p.flashlight, mem, rate: p.flashlight ? REGAIN : -(mem ? DRAIN_MEM : DRAIN) };
  }
  if (live && g.ch12Song && idle(g)) { g.ch12Song = false; openSong(g); }
  if (live && g.ch12Pending && idle(g)) { const k = g.ch12Pending; g.ch12Pending = null; if (!f['dec_' + k]) g.openDecision(k); }
  if (f.dec_farewell && !f.ch12Done && live) {
    g.ch12FinaleT = (g.ch12FinaleT ?? 5) - dt;
    if (g.ch12FinaleT <= 0 && idle(g)) startFinale(g);
  }
}

/** Effekte: Erinnerungen im Dunkeln, Splitter, Säule und Schwelle im Takt, das Älteste atmet. */
export function attach(g) {
  const h = g.world.ch12;
  if (!h) return;
  const BREATH = 19;
  g.world.anim.push((t, pulse, dt) => {
    const f = g.flags, d = g.dark12 ?? 0, on12 = ch(g) === 12;
    // Erinnerungen: im Lampenlicht kaum zu sehen, im Dunkeln warm und deutlich
    const ghost = 0.008 + d * d * 0.5 * (0.92 + 0.08 * Math.sin(t * 2.3));
    for (const m of h.ghost) m.opacity = ghost;
    for (const l of h.memLights) l.intensity = d * 1.7;
    for (const s of Object.values(h.shards)) {
      const got = !!f[s.flag];
      s.mesh.visible = !got;
      if (got) continue;
      s.mat.opacity = 0.08 + d * 0.92;
      s.mesh.position.y = s.y0 + Math.sin(t * 1.6 + s.y0) * 0.06;
      s.mesh.rotation.y += (dt || 0) * 0.9;
    }
    h.threadMat.emissiveIntensity = 0.3 + pulse * 0.4 + d * 0.25;
    h.pillarMat.emissiveIntensity = 0.35 + pulse * 0.6 + fragCount(f) * 0.15;
    h.archMat.emissiveIntensity = f.songOpen12 ? 1.1 : 0.3 + fragCount(f) * 0.2 + pulse * 0.4;
    // Das Älteste atmet alle neunzehn Sekunden; nach dem Abschied schläft es oder erwacht
    const ph = (t % BREATH) / BREATH, breath = Math.sin(ph * Math.PI * 2) * 0.5 + 0.5;
    const fin = on12 && f.ch12Done ? f.dec_farewell : null;
    const glow = fin === 'contain' ? Math.max(0, 1 - (g.finaleT || 0) / 14) : fin === 'awake' ? 2.4 : fin === 'truth' ? 1.4 : 1;
    h.eldestMat.emissiveIntensity = (0.05 + breath * 0.11) * glow;
    h.eldest.scale.set(1, 0.62 + breath * 0.025, 1.35 + breath * 0.02);
    h.eldestLight.intensity = (0.9 + breath * 1.1) * glow;
    h.bell.visible = hasRadio(f) || !on12;
    h.bellLight.intensity = h.bell.visible ? 2.2 + Math.sin(t * 1.1) * 0.2 : 0;
  });
}

/** Kapitel 12 beginnen: fresh = aus dem Kapitelmenü (Stand nach Kapitel 1 bis 11 wird gesetzt). */
export function start(g, fresh) {
  g.ui.hideTitle();
  if (fresh) {
    g.resetState();
    Object.assign(g.flags, CH1_DONE, CH2_DONE, CH3_DONE, CH4_DONE, CH5_DONE, CH6_DONE, CH7_DONE, CH8_DONE, CH9_DONE, CH10_DONE, CH11_DONE);
    for (const [id, n] of [['keycardB', 1], ['repairtool', 1], ['medkit', 2], ['tracker', 1], ['dosimeter', 1], ['corecard', 1], ['badge', 1], ['flare', 2], ['domecard', 1], ['kellercard', 1], ['recorder', 1]]) g.inventory.set(id, n);
    g.revealStation();
  }
  g.inFinale = false;
  g.dq = []; g.cur = null; g.ui.subtitle(null);
  g.ch12FinaleT = null; g.ch12Pending = null; g.ch12Song = false; g.mind12 = 100; g.mindState = null; g.dark12 = 0; g.darkT12 = 0;
  g.ch11FinaleT = null; g.ch11Pending = null; g.ch11OpenCell = false; g.cableT = 0;
  g.ch10FinaleT = null; g.ch10Pending = null; g.pulse10 = 0; g.pulseWarned = false; g.pulseState = null;
  g.ch9FinaleT = null; g.ch9Pending = null; g.warmth9 = null; g.gateT = null; g.thermoState = null;
  g.ch8FinaleT = null; g.ch8Pending = null; g.water8 = null; g.ringT = 0;
  g.ch7FinaleT = null; g.ch7Pending = null; g.ch6FinaleT = null; g.ch5FinaleT = null; g.blastT = null; g.cageT = null; g.ch4FinaleT = null; g.dose = 0;
  if (g.alarmLoop) { g.alarmLoop.stop(); g.alarmLoop = null; }
  g.alerted = false; g.detection = 0; g.crewChase = false;
  resetFlares(g);
  const f = g.flags;
  Object.assign(f, {
    chapter: 12, shaftOpen: true, deckPressure: true, deckPower: true, tubeOpen: true, mainPower: true,
    ch3Done: true, ch4Done: true, ch5Done: true, ch6Done: true, ch7Done: true, ch8Done: true, ch9Done: true, ch10Done: true, ch11Done: true,
    coreShaftOpen: true, cageReady: true, membraneOpen: true, mastOpen: true, quarantineOpen: true, saidSpotted: true, shaft0Open: false,
    riserOpen: true, capsuleBoarded: true, cableCut: true, warmth9: 100, ringOpen10: true, winchLocked11: true,
  });
  // Direktstart: Entscheidungen aus Kapitel 9 bis 11 vorbelegen, falls sie fehlen
  for (const k of ['hanne', 'schlund', 'voices', 'origin', 'sample', 'future']) if (!f['dec_' + k]) { f['dec_' + k] = 'truth'; f.tend_truth = (f.tend_truth || 0) + 1; }
  if (f.stash11) { for (const [id, n] of Object.entries(f.stash11)) g.inventory.set(id, g.itemCount(id) + n); f.stash11 = {}; }
  g.removeItem('gearbag');
  // Ohne Seil gibt es keine Glocke und keinen Funk
  const bellScan = g.world.scans.find((s) => s.id === 'bell12');
  if (bellScan) bellScan.floor = hasRadio(f) ? 12 : -1;
  f.noBell12 = !hasRadio(f);
  g.mission.lastTitle = null;
  const yaw = -Math.PI / 2, x = START12.x, z = START12.z;
  g.player.place(x, g.world.floors[12].ground(x, z), z, yaw + Math.PI, 12);
  g.setFloor(12);
  g.player.health = Math.max(g.player.health, 80);
  g.player.o2 = 100;
  g.player.battery = Math.max(g.player.battery, 80);
  g.player.flashlight = true;
  g.rig.yaw = yaw; g.rig.pitch = -0.05; g.rig.override = null;
  for (const e of g.entities) e.reset?.();
  g.updatePowerVisuals();
  g.state = 'intro';
  g.audio.setMood('deep');
  g.ui.showIntro(INTRO_CARDS, () => {
    g.beginPlay(false);
    g.audio.play('bubble', { vol: 0.6, delay: 0.3 });
    if (hasRadio(f)) g.audio.play('clunk', { vol: 0.5, delay: 0.8 });
    g.dialogue('ch12start');
    g.dialogue(f.dec_future === 'contain' ? 'ch12startC' : f.dec_future === 'awake' ? 'ch12startA' : 'ch12startT');
    g.dialogue('ch12goal');
    g.autosave();
  });
}

export function startFinale(g) {
  const f = g.flags, opt = f.dec_farewell;
  f.ch12Done = true;
  g.inFinale = true;
  g.finaleT = 0;
  g.finaleEnding = false;
  g.mindState = null;
  g.mission.evaluate();
  g.audio.stinger('end');
  g.dialogue('finale12');
  g.dialogue(opt === 'contain' ? 'finale12c' : opt === 'awake' ? 'finale12a' : 'finale12t');
  if (opt === 'awake') g.dialogue('finale12wrenA');
  else if (hasRadio(f)) g.dialogue('finale12wren');
  g.dialogue('finale12end');
  g.after(2, () => { g.audio.play('croon', { vol: 0.9 }); g.audio.signalPulse(1); });
  if (opt === 'awake') {
    g.after(5, () => { g.player.flashlight = false; g.audio.play('click', { bus: 'action' }); });
    g.after(8, () => { g.audio.play('whale', { vol: 1 }); g.flashFx(0.3); });
  } else if (opt === 'contain') {
    g.after(9, () => g.audio.play('whale', { vol: 0.5 }));
  } else {
    g.after(4, () => { g.audio.play('beep', { freq: 900 }); g.audio.play('radio_on', { vol: 0.7, delay: 0.4 }); });
  }
  for (const e of g.entities) e.onFinale?.();
  g.autosave();
}
