// Kapitel 8 · Ablauf: Kühlkanal, steigendes Wasser im Bohrstollen, Ventilmatrix, Vargas Anruf, Notaufstieg, Kapsel, Seilriss und Finale.
import * as THREE from 'three';
import { STOLLEN_Y, START8, WATER8, VALVES, CAPSULE, PHONE } from './layout.js';
import { INTRO_CARDS } from './story.js';
import { CH1_DONE, CH2_DONE } from '../ch2/hooks.js';
import { CH3_DONE } from '../ch3/hooks.js';
import { CH4_DONE } from '../ch4/hooks.js';
import { CH5_DONE, resetFlares } from '../ch5/hooks.js';
import { CH6_DONE } from '../ch6/hooks.js';
import { CH7_DONE } from '../ch7/hooks.js';
import './entities.js';

const once = (g, flag, dlg) => { if (!g.flags[flag]) { g.flags[flag] = true; g.dialogue(dlg); return true; } return false; };
const ch = (g) => g.flags.chapter || 1;
const idle = (g) => !g.dq.length && !g.cur;
const wait = (g, s) => new Promise((r) => g.after(s, r));

/** Flag-Stand nach Kapitel 8 (für Direktstarts späterer Kapitel). */
export const CH8_DONE = {
  floodOn: true, pumpsOn: true, vargaCalling: true, vargaAnswered: true, riserOpen: true, capsuleBoarded: true, cableCut: true, ch8Done: true,
  saidRiserDoor: true, saidWaterKnee: true, saidPumpEnter: true, water8: WATER8.low,
  trig_canalStart: true, trig_stollenEnter: true, trig_pumpEnter: true, trig_commEnter: true, trig_riserEnter: true, trig_exitOut: true,
  picked_med8: true, picked_flare8: true,
};

/** Seilbahn des Leviathans: von Osten über die Kapsel, dann nach Norden in den Graben (quadratische Bézierkurve). */
const P0 = new THREE.Vector3(150, 26, 150), P2 = new THREE.Vector3(40, -12, 40);
const P1 = new THREE.Vector3(CAPSULE.x, 21, CAPSULE.z).multiplyScalar(2).sub(P0.clone().add(P2).multiplyScalar(0.5));
const ROUTE = (u) => {
  const a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u;
  return new THREE.Vector3(P0.x * a + P1.x * b + P2.x * c, P0.y * a + P1.y * b + P2.y * c, P0.z * a + P1.z * b + P2.z * c);
};

/** Aktueller Wasserstand im Stollen (Meter über dem Boden). */
export function waterLevel(g) {
  if (g.water8 == null) {
    const f = g.flags;
    // Nach dem Laden: Der Pegel startet höchstens hüfthoch, damit ein Neustart nicht sofort im Ertrinken endet
    g.water8 = f.pumpsOn ? Math.min(f.water8 ?? WATER8.low, 0.6) : f.floodOn ? Math.min(f.water8 ?? WATER8.start, 0.9) : WATER8.start;
  }
  return g.water8;
}

export function onEvent(g, ev) {
  const f = g.flags;
  if (ch(g) !== 8) return false;
  switch (ev) {
    case 'talkWren': if (idle(g)) g.dialogue('talkWren8'); return true;
    case 'shaft0Door': if (idle(g)) g.dialogue('shaft0Flooded'); return true;
    case 'canalStart': return true;
    case 'stollenEnter':
      g.dialogue('stollenEnter');
      g.after(6, () => {
        f.floodOn = true;
        g.dialogue('floodStart');
        g.audio.play('rumble', { vol: 0.9 });
        g.audio.play('bubble', { vol: 0.9, delay: 0.5 });
        g.audio.stinger('danger');
        g.mission.evaluate();
        g.autosave();
      });
      return true;
    case 'pumpEnter': if (!f.pumpsOn) once(g, 'saidPumpEnter', 'pumpEnter'); g.mission.evaluate(); return true;
    case 'commEnter': if (!f.vargaCalling) g.after(1, () => idle(g) && g.dialogue('phoneEarly')); return true;
    case 'campEnter': return true;
    case 'drillEnter':
      g.dialogue('drillEnter');
      g.audio.stinger('discovery');
      g.after(9, () => once(g, 'saidHelmet', 'helmetFound'));
      return true;
    case 'riserDoor':
      if (!idle(g)) return true;
      if (!f.pumpsOn) { f.saidRiserDoor = true; g.dialogue('riserDoor'); }
      else if (!f.dec_line) g.dialogue('riserDoorWait');
      else g.dialogue('riserDoorDrain');
      g.mission.evaluate();
      return true;
    case 'riserLocked': return true;
    case 'riserEnter': g.dialogue('riserEnter'); g.autosave(); return true;
    case 'exitOut':
      g.dialogue('exitOut');
      g.audio.play('radio_on', { vol: 0.9 });
      if (f.wrenJoined) g.after(16, () => g.dialogue('exitWren'));
      g.mission.evaluate();
      g.autosave();
      return true;
    case 'abbildFirst': once(g, 'said8AbbildFirst', 'abbild8First'); return true;
    case 'abbildHunt': once(g, 'said8AbbildHunt', 'abbild8Hunt'); return true;
    case 'abbildFlash': once(g, 'said8AbbildFlash', 'abbildFlash'); return true;
    case 'abbildTouch': once(g, 'said8AbbildTouch', 'abbildTouch'); return true;
    case 'abbildListen': once(g, 'said8AbbildListen', 'abbildListen'); return true;
    case 'capsule':
      if (f.dec_ascent) return true;
      if (!f.capsuleBoarded) { if (idle(g)) boardCapsule(g); return true; }
      if (f.cableCut && idle(g)) g.openDecision('ascent');
      return true;
    default: return false;
  }
}

/* ---------------------------------------------------------------- Kapsel: Bergung und Seilriss */
async function boardCapsule(g) {
  const f = g.flags, p = g.player;
  if (g.state !== 'play') return;
  f.capsuleBoarded = true;
  g.state = 'cutscene';
  g.audio.play('door_close', { vol: 0.9 });
  await g.ui.fade(1, 1400);
  g.audio.play('clunk', { vol: 0.9 });
  g.audio.play('lift', { vol: 1, delay: 0.8 });
  g.dialogue('capRide1');
  await wait(g, 6);
  g.dialogue('capRide2');
  g.audio.play('whale', { vol: 1.2 });
  g.audio.play('rumble', { vol: 1, delay: 1.5 });
  await wait(g, 6);
  g.dialogue('capRide3');
  g.audio.play('whale', { vol: 1.4 });
  await wait(g, 2.5);
  f.cableCut = true;
  applyCable(g);
  g.audio.play('clank', { vol: 1.3 });
  g.audio.play('shock', { vol: 0.6, delay: 0.1 });
  g.rig.shake(0.8);
  await wait(g, 2.5);
  g.audio.play('land', { vol: 1.3 });
  g.audio.play('rumble', { vol: 1.2 });
  g.audio.play('hurt', { vol: 0.9, delay: 0.2 });
  g.rig.shake(1.2);
  g.flashFx(0.4);
  p.health = Math.max(14, p.health - 22);
  const x = CAPSULE.x + 0.6, z = CAPSULE.z - 3.4;
  p.place(x, g.world.terrain(x, z), z, -2.0 + Math.PI, 0);
  g.rig.yaw = -2.0; g.rig.pitch = 0.42; g.rig.override = null;
  g.setFloor(0);
  g.leviathan?.start(ROUTE);
  await wait(g, 1.2);
  await g.ui.fade(0, 1800);
  g.state = 'play';
  g.dialogue('capCrash');
  g.ch8Pending = 'ascent';
  g.mission.evaluate();
  g.autosave();
}

/** Seil der Kapsel: ganz (bis zur Meridian) oder abgerissen (ein kurzes Stück über der Kapsel). */
function applyCable(g) {
  const c = g.world.ch8?.cable;
  if (!c) return;
  const y = g.world.terrain(CAPSULE.x, CAPSULE.z);
  const cut = !!g.flags.cableCut && ch(g) >= 8;
  c.scale.y = cut ? 7 : 56;
  c.position.y = y + 4 + c.scale.y / 2;
  c.rotation.z = cut ? 0.12 : 0;
}

/* ---------------------------------------------------------------- Ventilmatrix */
function valves(g) {
  const f = g.flags;
  g.ui.puzzle('valves', {
    start: VALVES.start, names: VALVES.names,
    onSolve: () => {
      f.pumpsOn = true;
      g.audio.play('powerup');
      g.audio.play('clank', { vol: 0.8, delay: 0.8 });
      g.dialogue('pumpsOn');
      g.mission.evaluate();
      g.autosave();
      g.after(9, () => {
        f.vargaCalling = true;
        g.dialogue('phoneRing');
        g.mission.evaluate();
      });
    },
  });
}

/* ---------------------------------------------------------------- Terminals */
export function readEntry() {}

export function noteRead(g, id) {
  if (ch(g) !== 8) return;
  if (id === 'hanneRec') { if (once(g, 'saidHanne', 'hanneRead')) g.audio.stinger('discovery'); g.autosave(); }
  if (id === 'campLog') once(g, 'saidCampLog', 'campLogRead');
}

export function terminalAction(g, action) {
  if (action.id === 'valves') {
    if (!g.mission.actionEnabled('valves')) return true;
    g.ui.closePanel(true);
    valves(g);
    return true;
  }
  if (action.id === 'answerVarga') {
    if (!g.mission.actionEnabled('answerVarga')) {
      if (g.flags.dec_line && idle(g)) { g.ui.closePanel(); g.dialogue({ truth: 'lineAfterT', contain: 'lineAfterC', awake: 'lineAfterA' }[g.flags.dec_line]); }
      return true;
    }
    g.ui.closePanel();
    g.flags.vargaAnswered = true;
    g.audio.play('radio_on', { vol: 0.9 });
    g.dialogue('vargaCall');
    g.ch8Pending = 'line';
    g.mission.evaluate();
    return true;
  }
  return false;
}

/** Wendet eine Entscheidung an (key: line | ascent, opt: truth | contain | awake). */
export function decide(g, key, opt) {
  const f = g.flags;
  if (f['dec_' + key]) return;
  f['dec_' + key] = opt;
  f['tend_' + opt] = (f['tend_' + opt] || 0) + 1;
  g.dialogue(`dec8${key === 'line' ? 'l' : 'a'}_${opt}`);
  g.audio.play('granted');
  if (key === 'line') {
    if (opt === 'truth') { g.ui.notify('Akte 32 und Protokolle über die Direktleitung gesendet.', 'item'); g.audio.play('radio_on', { delay: 0.6 }); }
    if (opt === 'contain') { g.audio.play('shock', { vol: 0.6, delay: 1.2 }); g.audio.play('radio_off', { delay: 1.4 }); }
    if (opt === 'awake') { g.audio.signalPulse(1); g.audio.play('croon', { vol: 0.8, delay: 2.5 }); }
  } else {
    if (opt === 'truth') { g.ui.notify('Datenboje gestartet.', 'item'); g.audio.play('bubble', { vol: 1, delay: 0.4 }); g.audio.play('airlock', { vol: 0.6, delay: 0.2 }); }
    if (opt === 'contain') { g.audio.play('radio_off', { delay: 4 }); }
    if (opt === 'awake') { g.audio.play('whale', { vol: 1, delay: 2 }); g.audio.signalPulse(1); }
    g.ch8FinaleT = 9;
  }
  g.mission.evaluate();
  g.autosave();
}

/* ---------------------------------------------------------------- Ablauf */
/** Pro Frame: Wasserstand, Telefon, Druckschott, verzögerte Entscheidung, Finale. */
export function tick(g, dt) {
  const f = g.flags, p = g.player, h = g.world.ch8;
  if (ch(g) !== 8) return;
  const live = g.state === 'play' && !g.inFinale;
  // Wasser: steigt nach dem Einbruch, sinkt, sobald die Pumpen laufen
  let lv = waterLevel(g);
  if (f.pumpsOn) lv = Math.max(WATER8.low, lv - WATER8.drain * dt);
  else if (f.floodOn && g.state === 'play') lv = Math.min(WATER8.max, lv + WATER8.rise * dt);
  g.water8 = lv;
  g.water8SaveT = (g.water8SaveT || 0) - dt;
  if (g.water8SaveT <= 0) { g.water8SaveT = 1; f.water8 = Math.round(lv * 100) / 100; }
  if (h?.water) {
    h.water.position.y = STOLLEN_Y + lv;
    h.water.visible = lv > WATER8.low + 0.02 || !f.pumpsOn;
  }
  if (live && p.floor === 8) {
    if (lv > 0.6) once(g, 'saidWaterKnee', 'waterKnee');
    if (lv > WATER8.under && !f.pumpsOn) once(g, 'saidWaterUnder', 'waterUnder');
    if ((g.abbilder8 || []).some((e) => e.state === 'hunt')) g.crewChase = true;
  }
  // Druckschott: offen, sobald die Pumpen den Stollen geleert haben und Vargas Leitung entschieden ist
  if (f.pumpsOn && f.dec_line && !f.riserOpen && lv < 0.3) {
    f.riserOpen = true;
    g.audio.play('clunk', { pos: new THREE.Vector3(106, STOLLEN_Y + 1.4, 127.5) });
    g.audio.play('granted', { delay: 0.4 });
    if (p.floor === 8) g.dialogue('riserOpen');
    g.mission.evaluate();
    g.autosave();
  }
  // Telefon klingelt, bis Sera abhebt
  if (f.vargaCalling && !f.vargaAnswered && p.floor === 8 && g.state === 'play') {
    g.ringT = (g.ringT || 0) - dt;
    if (g.ringT <= 0) { g.ringT = 2.4; g.audio.play('chime', { pos: new THREE.Vector3(PHONE.x, STOLLEN_Y + 1.4, PHONE.z), vol: 0.9 }); }
  }
  if (live && g.ch8Pending && idle(g)) { const k = g.ch8Pending; g.ch8Pending = null; if (!f['dec_' + k]) g.openDecision(k); }
  if (f.dec_ascent && !f.ch8Done && live) {
    g.ch8FinaleT = (g.ch8FinaleT ?? 8) - dt;
    if (g.ch8FinaleT <= 0 && idle(g)) startFinale(g);
  }
}

/** Untergetaucht, wenn der Pegel im Stollen über Kopfhöhe steht. */
export function isWet(g) {
  const p = g.player;
  if (p.floor !== 8 || ch(g) < 8) return false;
  return waterLevel(g) >= WATER8.under;
}

/** Effekte: Licht über Bohrung 12, Telefonlampe, Wasseroberfläche, Seil. */
export function attach(g) {
  const h = g.world.ch8;
  g.abbilder8 = g.entities.filter((e) => e.spec.type === 'abbild8');
  if (!h) return;
  g.world.anim.push((t, pulse, dt) => {
    const f = g.flags;
    h.shaftLight.intensity = 0.4 + pulse * 2.2 + (f.dec_line === 'awake' ? 0.8 : 0);
    const ringing = f.vargaCalling && !f.vargaAnswered;
    h.phoneLight.intensity = ringing ? (Math.sin(t * 9) > 0 ? 4 : 0.4) : f.vargaAnswered && f.dec_line !== 'contain' ? 0.8 : 0;
    const n = h.waterMat.normalMap;
    if (n && dt) { n.offset.x += dt * 0.03; n.offset.y -= dt * 0.02; }
    applyCable(g);
  });
}

/** Kapitel 8 beginnen: fresh = aus dem Kapitelmenü (Stand nach Kapitel 1 bis 7 wird gesetzt). */
export function start(g, fresh) {
  g.ui.hideTitle();
  if (fresh) {
    g.resetState();
    Object.assign(g.flags, CH1_DONE, CH2_DONE, CH3_DONE, CH4_DONE, CH5_DONE, CH6_DONE, CH7_DONE);
    for (const [id, n] of [['keycardB', 1], ['repairtool', 1], ['medkit', 2], ['tracker', 1], ['dosimeter', 1], ['corecard', 1], ['badge', 1], ['flare', 2], ['domecard', 1], ['kellercard', 1]]) g.inventory.set(id, n);
    g.revealStation();
  }
  g.inFinale = false;
  g.dq = []; g.cur = null; g.ui.subtitle(null);
  g.ch8FinaleT = null; g.ch8Pending = null; g.water8 = null; g.ringT = 0;
  g.ch7FinaleT = null; g.ch7Pending = null; g.ch6FinaleT = null; g.ch5FinaleT = null; g.blastT = null; g.cageT = null; g.ch4FinaleT = null; g.dose = 0;
  if (g.alarmLoop) { g.alarmLoop.stop(); g.alarmLoop = null; }
  g.alerted = false; g.detection = 0;
  resetFlares(g);
  Object.assign(g.flags, {
    chapter: 8, shaftOpen: true, deckPressure: true, deckPower: true, tubeOpen: true, ch3Done: true, ch4Done: true, ch5Done: true, ch6Done: true, ch7Done: true,
    coreShaftOpen: true, cageReady: true, membraneOpen: true, mastOpen: true, quarantineOpen: true, saidSpotted: true, shaft0Open: false, water8: WATER8.start,
  });
  g.mission.lastTitle = null;
  const yaw = Math.PI;
  g.player.place(START8.x, STOLLEN_Y, START8.z, yaw + Math.PI, 8);
  g.player.health = Math.max(g.player.health, 70);
  g.player.o2 = 100;
  g.rig.yaw = yaw; g.rig.pitch = -0.12; g.rig.override = null;
  g.setFloor(8);
  for (const e of g.entities) e.reset?.();
  g.updatePowerVisuals();
  g.state = 'intro';
  g.audio.setMood('explore');
  g.ui.showIntro(INTRO_CARDS, () => {
    const f = g.flags;
    g.beginPlay(false);
    g.audio.play('land', { vol: 0.8 });
    g.audio.play('bubble', { vol: 0.6, delay: 0.4 });
    g.dialogue('ch8start');
    if (f.dec_mirror === 'awake') g.after(12, () => g.dialogue('ch8mirror'));
    g.autosave();
  });
}

export function startFinale(g) {
  const f = g.flags;
  f.ch8Done = true;
  g.inFinale = true;
  g.finaleT = 0;
  g.finaleEnding = false;
  g.mission.evaluate();
  g.audio.stinger('end');
  g.dialogue('finale8');
  g.dialogue(f.dec_ascent === 'contain' ? 'finale8c' : f.dec_ascent === 'awake' ? 'finale8a' : 'finale8t');
  if (f.dec_line !== 'contain') g.dialogue('finale8v');
  if (f.wrenJoined) g.dialogue('finale8w');
  g.dialogue('finale8end');
  g.after(6, () => { g.audio.play('whale', { vol: 0.9 }); g.audio.play('rumble', { vol: 0.8, delay: 1 }); });
  for (const e of g.entities) e.onFinale?.();
  g.autosave();
}

