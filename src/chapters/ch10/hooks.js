// Kapitel 10 · Ablauf: Schlundgrund, Druckwelle der Herzknoten, Halle der Stimmen, Hannes Lager am Fuß von Bohrung 12,
// Ringtor, der Ursprung, Entscheidungen und Finale.
import * as THREE from 'three';
import { ORIGIN_Y, NODES10, START10 } from './layout.js';
import { INTRO_CARDS } from './story.js';
import { CH1_DONE, CH2_DONE } from '../ch2/hooks.js';
import { CH3_DONE } from '../ch3/hooks.js';
import { CH4_DONE } from '../ch4/hooks.js';
import { CH5_DONE, resetFlares } from '../ch5/hooks.js';
import { CH6_DONE } from '../ch6/hooks.js';
import { CH7_DONE } from '../ch7/hooks.js';
import { CH8_DONE } from '../ch8/hooks.js';
import { CH9_DONE } from '../ch9/hooks.js';
import './entities.js';

const once = (g, flag, dlg) => { if (!g.flags[flag]) { g.flags[flag] = true; g.dialogue(dlg); return true; } return false; };
const ch = (g) => g.flags.chapter || 1;
const idle = (g) => !g.dq.length && !g.cur;

/** Takt des Ursprungs (wie das Signal und die Druckschwankung im Graben). */
export const PULSE10 = 7.3;
/** Vorwarnung vor der Welle in Sekunden. */
const WARN = 1.8;

/** Flag-Stand nach Kapitel 10 (für Direktstarts späterer Kapitel). */
export const CH10_DONE = {
  ch10Done: true, pulseTaught: true, ringOpen10: true,
  trig_veinsEnter: true, trig_voicesEnter: true, trig_passEnter: true, trig_boreEnter: true, trig_ringEnter: true,
  trig_coreEnter: true, trig_coreInner: true, picked_recorder10: true, picked_med10a: true, picked_med10b: true,
};

/** Stärke der Welle nach der Entscheidung an der Stimmenwand. */
const pulseMod = (f) => (f.dec_voices === 'contain' ? 1.4 : f.dec_voices === 'awake' ? 0.6 : 1);

/** Quellen in Reichweite: Abstand, Deckung (Fels dazwischen oder im Auge des Herzens). */
export function pulseSources(g, x, z, y) {
  const f = g.flags, out = [];
  for (const n of NODES10) {
    if (n.after && !f[n.after]) continue;
    const d = Math.hypot(x - n.x, z - n.z);
    if (d > n.r) continue;
    const ny = g.world.floors[10].ground(n.x, n.z) + 1.2;
    const covered = (n.safe && d < n.safe) || !g.lineOfSight(10, new THREE.Vector3(n.x, ny, n.z), new THREE.Vector3(x, y + 1.2, z));
    out.push({ n, d, covered });
  }
  return out;
}

export function onEvent(g, ev) {
  const f = g.flags;
  if (ch(g) !== 10) return false;
  switch (ev) {
    case 'talkWren': if (idle(g)) g.dialogue('talkWren10'); return true;
    case 'veinsEnter': g.dialogue('veinsEnter'); g.audio.stinger('danger'); g.pulse10 = Math.min(g.pulse10 ?? 0, PULSE10 - 4.5); return true;
    case 'voicesEnter': g.dialogue('voicesEnter'); g.autosave(); return true;
    case 'echoHunt': once(g, 'saidEchoHunt10', 'echoHunt10'); return true;
    case 'echoTouch': once(g, 'saidEchoTouch10', 'echoTouch10'); return true;
    case 'echoFlash': once(g, 'saidEchoFlash10', 'echoFlash10'); return true;
    case 'echoListen': once(g, 'saidEchoListen10', 'echoListen10'); return true;
    case 'voiceWall':
      if (f.dec_voices || !idle(g)) return true;
      g.dialogue('voiceWall');
      g.audio.play('whisper', { vol: 1 });
      g.audio.play('croon', { vol: 0.6, delay: 3 });
      g.ch10Pending = 'voices';
      return true;
    case 'passEnter': g.dialogue('passEnter'); return true;
    case 'boreEnter': g.dialogue('boreEnter'); g.audio.stinger('discovery'); g.autosave(); return true;
    case 'picked_recorder':
      g.audio.play('click', { delay: 0.8 });
      g.dialogue('recorderTaken');
      g.autosave();
      return true;
    case 'ringEnter': g.dialogue('ringEnter'); return true;
    case 'ringPanel':
      if (f.ringOpen10 || !idle(g)) return true;
      if (!g.readSet.has('note_ringNote10') && !g.readSet.has('note_hanneSlate10') && !f.saidRingNoNote) { once(g, 'saidRingNoNote', 'ringNoNote'); }
      g.ui.puzzle('rings', {
        onSolve: () => {
          f.ringOpen10 = true;
          g.audio.play('chime');
          g.audio.play('rumble', { vol: 0.8, delay: 0.6 });
          g.dialogue('ringOpen');
          g.pulse10 = 0;
          g.mission.evaluate();
          g.autosave();
        },
      });
      return true;
    case 'coreEnter': g.dialogue('coreEnter'); g.audio.stinger('discovery'); g.autosave(); return true;
    case 'coreInner': g.dialogue('coreInner'); g.audio.play('gasp', { vol: 0.6, delay: 4 }); g.autosave(); return true;
    case 'origin':
      if (f.dec_origin || !idle(g)) return true;
      g.dialogue('originTouch');
      g.audio.signalPulse(1);
      g.ch10Pending = 'origin';
      return true;
    default: return false;
  }
}

export function readEntry() {}

export function noteRead(g, id) {
  if (ch(g) !== 10) return;
  if (id === 'hanneSlate10') once(g, 'saidSlate10', 'slateRead');
  if (id === 'diveLog10') once(g, 'saidDive10', 'diveRead');
}

export function terminalAction() { return false; }

/** Wendet eine Entscheidung an (key: voices | origin, opt: truth | contain | awake). */
export function decide(g, key, opt) {
  const f = g.flags;
  if (f['dec_' + key]) return;
  f['dec_' + key] = opt;
  f['tend_' + opt] = (f['tend_' + opt] || 0) + 1;
  g.dialogue(`dec10${key === 'voices' ? 'v' : 'o'}_${opt}`);
  g.audio.play('granted');
  if (key === 'voices') {
    if (opt === 'truth') { g.ui.notify('Stimmen aufgezeichnet: 214 Kanäle.', 'item'); g.audio.play('beep', { freq: 900, delay: 0.4 }); }
    if (opt === 'contain') {
      if (g.hasItem('flare')) g.removeItem('flare');
      g.audio.play('flare');
      g.audio.play('glitch', { vol: 1, delay: 1.2 });
      g.flashFx(0.4);
    }
    if (opt === 'awake') { g.audio.play('whisper', { vol: 1, delay: 2 }); g.audio.signalPulse(0.6); }
  } else {
    if (opt === 'truth') g.audio.play('croon', { vol: 0.8, delay: 3 });
    if (opt === 'contain') { g.audio.play('glitch', { vol: 1, delay: 2.5 }); g.rig.shake(0.4); }
    if (opt === 'awake') { g.audio.play('whale', { vol: 1, delay: 3 }); g.flashFx(0.3); }
    g.ch10FinaleT = 6;
  }
  g.mission.evaluate();
  g.autosave();
}

/* ---------------------------------------------------------------- Ablauf */
/** Pro Frame: Druckwelle, Anzeige, verzögerte Entscheidung, Finale. */
export function tick(g, dt) {
  const f = g.flags, p = g.player;
  g.pulseState = null;
  if (ch(g) !== 10) return;
  const live = g.state === 'play' && !g.inFinale;
  if (live) g.pulse10 = (g.pulse10 ?? 0) + dt;
  const t = g.pulse10 ?? 0;
  if (p.floor === 10 && !p.dead && !g.inFinale) {
    const src = pulseSources(g, p.pos.x, p.pos.z, p.pos.y);
    if (src.length) {
      const open = src.some((s) => !s.covered);
      g.pulseState = { left: Math.max(0, PULSE10 - t), open, warn: t > PULSE10 - WARN, heart: src.some((s) => s.n.id === 'heart') };
      if (live && t > PULSE10 - WARN && !g.pulseWarned) { g.pulseWarned = true; g.audio.play('heartbeat', { vol: 0.9 }); }
    }
  }
  if (t >= PULSE10) {
    g.pulse10 = t - PULSE10;
    g.pulseWarned = false;
    firePulse(g);
  }
  if (live && g.ch10Pending && idle(g)) { const k = g.ch10Pending; g.ch10Pending = null; if (!f['dec_' + k]) g.openDecision(k); }
  if (f.dec_origin && !f.ch10Done && live) {
    g.ch10FinaleT = (g.ch10FinaleT ?? 6) - dt;
    if (g.ch10FinaleT <= 0 && idle(g)) startFinale(g);
  }
}

/** Eine Welle: Sichtbar an allen aktiven Quellen, Schaden nur ohne Deckung. */
function firePulse(g) {
  const f = g.flags, p = g.player;
  for (const w of g.world.ch10?.waves || []) {
    const n = NODES10.find((x) => x.id === w.id);
    if (n && (!n.after || f[n.after])) w.t = 0;
  }
  if (p.floor !== 10 || p.dead || g.state !== 'play' || g.inFinale) return;
  const src = pulseSources(g, p.pos.x, p.pos.z, p.pos.y);
  if (!src.length) return;
  const near = src.reduce((a, b) => (a.d < b.d ? a : b));
  g.audio.signalPulse(1, new THREE.Vector3(near.n.x, ORIGIN_Y + 1.5, near.n.z));
  g.audio.play('rumble', { vol: 0.6 });
  const hit = src.filter((s) => !s.covered);
  if (!hit.length) { once(g, 'saidPulseCover', 'pulseCover'); return; }
  if (!f.pulseTaught) {
    f.pulseTaught = true;
    g.rig.shake(0.5);
    g.flashFx(0.25);
    g.dialogue('pulseFirst');
    return;
  }
  const s = hit.reduce((a, b) => (a.n.dmg > b.n.dmg ? a : b));
  const dir = new THREE.Vector3(p.pos.x - s.n.x, 0, p.pos.z - s.n.z).normalize();
  g.damage(Math.round(s.n.dmg * pulseMod(f)), 'pulse', dir);
  p.battery = Math.max(0, p.battery - 5);
  g.rig.shake(0.7);
  g.flashFx(0.35);
  once(g, 'saidPulseHit', 'pulseHit');
}

/** Effekte: Herzknoten und Herz schlagen im Takt, Wellen wachsen, Stimmenwand flimmert. */
export function attach(g) {
  const h = g.world.ch10;
  if (!h) return;
  g.world.anim.push((t, pulse, dt) => {
    const f = g.flags, k = ch(g) === 10 && !f.ch10Done ? 1 : 0.5;
    const ph = (g.pulse10 ?? (t % PULSE10)) / PULSE10;
    const beat = Math.pow(Math.max(0, 1 - ph * 5), 2) + Math.max(0, (ph - 0.75) * 0.8);
    const voices = f.dec_voices;
    for (const n of h.nodes) {
      const heart = n.id === 'heart';
      const on = heart ? 1 : f.trig_veinsEnter || ch(g) > 10 ? 1 : 0.5;
      n.mat.emissiveIntensity = (heart ? 0.65 : 0.8) * on + beat * (heart ? 0.75 : 1.6) * k;
      n.light.intensity = (heart ? 4.5 : 1.4) + beat * (heart ? 5 : 3.5) * k;
    }
    h.veinMat.emissiveIntensity = 0.35 + beat * 1.1 * k;
    h.strandMat.emissiveIntensity = 0.08 + beat * 0.35 * k + (f.dec_origin === 'awake' ? 0.2 : 0);
    h.heartCore.rotation.y += (dt || 0) * 0.15;
    h.heartCore.scale.setScalar(1 + beat * 0.12);
    h.beamMat.opacity = 0.06 + beat * 0.14 * k;
    h.membMat.emissiveIntensity = voices === 'contain' ? 0.02 : 0.12 + Math.sin(t * 9) * 0.04 + pulse * 0.12;
    h.wallMat.emissiveIntensity = voices === 'contain' ? 0.03 : 0.28 + Math.sin(t * 13) * 0.08 + Math.sin(t * 3.1) * 0.06;
    h.wallMat.color.setHex(voices === 'contain' ? 0x120a06 : 0x041416);
    h.ringMat.emissiveIntensity = (f.ringOpen10 ? 1.2 : 0.45) + beat * 0.6;
    if (h.rings && dt) { h.rings[1].rotation.z += dt * (f.ringOpen10 ? 0.25 : 0.02); h.rings[2].rotation.z -= dt * (f.ringOpen10 ? 0.4 : 0.03); }
    for (const w of h.waves) {
      if (w.t < 0) { w.mesh.visible = false; continue; }
      w.t += dt || 0;
      const u = w.t / 1.1;
      if (u >= 1) { w.t = -1; w.mesh.visible = false; continue; }
      w.mesh.visible = true;
      w.mesh.scale.setScalar(0.5 + u * w.r);
      w.mat.opacity = 0.12 * (1 - u) * (1 - u);
    }
  });
}

/** Kapitel 10 beginnen: fresh = aus dem Kapitelmenü (Stand nach Kapitel 1 bis 9 wird gesetzt). */
export function start(g, fresh) {
  g.ui.hideTitle();
  if (fresh) {
    g.resetState();
    Object.assign(g.flags, CH1_DONE, CH2_DONE, CH3_DONE, CH4_DONE, CH5_DONE, CH6_DONE, CH7_DONE, CH8_DONE, CH9_DONE);
    for (const [id, n] of [['keycardB', 1], ['repairtool', 1], ['medkit', 2], ['tracker', 1], ['dosimeter', 1], ['corecard', 1], ['badge', 1], ['flare', 2], ['domecard', 1], ['kellercard', 1]]) g.inventory.set(id, n);
    g.revealStation();
  }
  g.inFinale = false;
  g.dq = []; g.cur = null; g.ui.subtitle(null);
  g.ch10FinaleT = null; g.ch10Pending = null; g.pulse10 = 0; g.pulseWarned = false; g.pulseState = null;
  g.ch9FinaleT = null; g.ch9Pending = null; g.warmth9 = null; g.gateT = null; g.thermoState = null;
  g.ch8FinaleT = null; g.ch8Pending = null; g.water8 = null; g.ringT = 0;
  g.ch7FinaleT = null; g.ch7Pending = null; g.ch6FinaleT = null; g.ch5FinaleT = null; g.blastT = null; g.cageT = null; g.ch4FinaleT = null; g.dose = 0;
  if (g.alarmLoop) { g.alarmLoop.stop(); g.alarmLoop = null; }
  g.alerted = false; g.detection = 0; g.crewChase = false;
  resetFlares(g);
  Object.assign(g.flags, {
    chapter: 10, shaftOpen: true, deckPressure: true, deckPower: true, tubeOpen: true, ch3Done: true, ch4Done: true, ch5Done: true, ch6Done: true, ch7Done: true, ch8Done: true, ch9Done: true,
    coreShaftOpen: true, cageReady: true, membraneOpen: true, mastOpen: true, quarantineOpen: true, saidSpotted: true, shaft0Open: false,
    riserOpen: true, capsuleBoarded: true, cableCut: true, warmth9: 100,
  });
  // Direktstart: Entscheidungen aus Kapitel 9 vorbelegen, falls sie fehlen
  if (!g.flags.dec_hanne) { g.flags.dec_hanne = 'truth'; g.flags.tend_truth = (g.flags.tend_truth || 0) + 1; }
  if (!g.flags.dec_schlund) g.flags.dec_schlund = 'truth';
  g.mission.lastTitle = null;
  const yaw = Math.PI, x = START10.x, z = START10.z;
  g.player.place(x, g.world.floors[10].ground(x, z), z, yaw + Math.PI, 10);
  g.setFloor(10);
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
    const f = g.flags;
    g.beginPlay(false);
    g.audio.play('bubble', { vol: 0.6, delay: 0.4 });
    g.dialogue('ch10start');
    g.dialogue(f.dec_schlund === 'contain' ? 'ch10startC' : f.dec_schlund === 'awake' ? 'ch10startA' : 'ch10startT');
    if (f.dec_hanne === 'awake') g.dialogue('ch10startH');
    g.autosave();
  });
}

export function startFinale(g) {
  const f = g.flags;
  f.ch10Done = true;
  g.inFinale = true;
  g.finaleT = 0;
  g.finaleEnding = false;
  g.mission.evaluate();
  g.audio.stinger('end');
  g.dialogue('finale10');
  g.dialogue(f.dec_origin === 'contain' ? 'finale10c' : f.dec_origin === 'awake' ? 'finale10a' : 'finale10t');
  if (f.dec_voices === 'awake') g.dialogue('finale10v');
  g.dialogue('finale10end');
  g.after(3, () => { g.audio.signalPulse(1); g.audio.play('whale', { vol: 0.8, delay: 2 }); });
  for (const e of g.entities) e.onFinale?.();
  g.autosave();
}

