// Kapitel 11 · Ablauf: Zelle, Ausrüstung, Wachdrohnen, Probe G-1, Vargas Kabine, Windensperre, Brücke,
// die letzte Entscheidung und Finale.
import { ARGUS_Y, START11, CABLE11 } from './layout.js';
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
import './entities.js';

const once = (g, flag, dlg) => { if (!g.flags[flag]) { g.flags[flag] = true; g.dialogue(dlg); return true; } return false; };
const ch = (g) => g.flags.chapter || 1;
const idle = (g) => !g.dq.length && !g.cur;
/** Diese Gegenstände bleiben Sera in der Zelle; alles andere liegt in der Asservatenkammer. */
const KEEP = new Set(['scanner', 'datadrive']);

/** Flag-Stand nach Kapitel 11 (für Direktstarts späterer Kapitel). */
export const CH11_DONE = {
  ch11Done: true, cellOpen11: true, cellAsked11: true, winchLocked11: true, vargaTalk11: true, door_a_cabin: true,
  trig_ringEnter11: true, trig_evidenceEnter: true, trig_labEnter11: true, trig_cabinEnter: true, trig_winchEnter: true, trig_bridgeEnter: true,
  picked_gear11: true, picked_vargaCard11: true, picked_med11a: true, picked_med11b: true, picked_flare11: true,
};

/** Wachdrohnen der ARGUS (für Alarm und Musik). */
export function sentries(g) {
  if (!g.sentries11) g.sentries11 = g.entities.filter((e) => e.spec.type === 'drone' && e.spec.chapter === 11);
  return g.sentries11;
}
/** Jagt gerade eine Wachdrohne Sera? */
export function sentryChase(g) {
  return g.player.floor === 11 && sentries(g).some((d) => !d.off() && d.state === 'chase');
}
/** Alarm: die Drohnen in der Nähe kommen zum Ort, an dem Sera gesehen wurde. */
export function sentryAlarm(g, at) {
  if (g.player.floor !== 11) return;
  for (const d of sentries(g)) if (!d.off() && d.pos.distanceTo(at) < 45) d.alarm(at);
}

export function onEvent(g, ev) {
  const f = g.flags;
  if (ch(g) !== 11) return false;
  switch (ev) {
    case 'talkWren': if (idle(g)) g.dialogue('talkWren11'); return true;
    case 'cellDoor':
      if (f.cellOpen11 || f.cellAsked11) return true;
      f.cellAsked11 = true;
      g.dialogue('cellDoor');
      g.ch11OpenCell = true;
      g.mission.evaluate();
      return true;
    case 'ringEnter11': g.dialogue('ringEnter11'); return true;
    case 'evidenceEnter': g.dialogue('evidenceEnter'); return true;
    case 'picked_gearbag': {
      const stash = f.stash11 || {};
      g.removeItem('gearbag');
      for (const [id, n] of Object.entries(stash)) g.inventory.set(id, g.itemCount(id) + n);
      f.stash11 = {};
      g.audio.play('click', { delay: 0.4 });
      g.dialogue('gearBack');
      if (stash.recorder) g.dialogue('gearRecorder');
      g.dialogue('gearWren');
      g.autosave();
      return true;
    }
    case 'labEnter11': g.dialogue('labEnter11'); g.audio.signalPulse(0.6); g.autosave(); return true;
    case 'sample':
      if (f.dec_sample || !idle(g)) return true;
      g.dialogue('sampleTouch');
      g.audio.signalPulse(0.9);
      g.ch11Pending = 'sample';
      return true;
    case 'cabinEnter': g.dialogue('cabinEnter'); g.autosave(); return true;
    case 'picked_argusCard': g.dialogue('cardTaken'); g.autosave(); return true;
    case 'winchEnter': g.dialogue('winchEnter'); g.autosave(); return true;
    case 'winchCtl':
      if (f.winchLocked11 || !idle(g)) return true;
      if (!g.readSet.has('note_vargaLog11')) once(g, 'saidWinchNoLog', 'winchNoLog');
      g.ui.puzzle('cipher', { onSolve: () => lockWinch(g) });
      return true;
    case 'bridgeDoor': once(g, 'saidBridgeLocked', 'bridgeLocked'); return true;
    case 'dockDoor': once(g, 'saidDockLocked', 'dockLocked'); return true;
    case 'bridgeEnter': g.dialogue('bridgeEnter'); g.autosave(); return true;
    case 'talkVarga':
      if (!idle(g)) return true;
      if (!f.winchLocked11) { g.dialogue('bridgeEarly'); return true; }
      if (f.vargaTalk11) { if (!f.dec_future) g.dialogue('vargaAgain'); return true; }
      f.vargaTalk11 = true;
      g.dialogue('vargaTalk');
      if (f.dec_line) g.dialogue({ truth: 'vargaLineT', contain: 'vargaLineC', awake: 'vargaLineA' }[f.dec_line]);
      if (g.hasItem('recorder')) g.dialogue('vargaRecorder');
      g.dialogue('vargaEnd');
      g.mission.evaluate();
      g.autosave();
      return true;
    case 'detonator':
      if (f.dec_future || !idle(g) || !f.vargaTalk11) return true;
      g.dialogue('detonatorTouch');
      g.audio.signalPulse(1);
      g.ch11Pending = 'future';
      return true;
    default: return false;
  }
}

/** Tonschloss gelöst: Winde gesperrt, Varga ruft Drohnen und Kameras zurück. */
function lockWinch(g) {
  const f = g.flags;
  f.winchLocked11 = true;
  g.audio.play('clunk', { vol: 0.9 });
  g.audio.play('switch', { delay: 0.5 });
  g.dialogue('winchLocked');
  g.detection = 0;
  g.alerted = false;
  if (g.alarmLoop) { g.alarmLoop.stop(); g.alarmLoop = null; }
  for (const d of sentries(g)) d.reset();
  g.mission.evaluate();
  g.autosave();
}

export function readEntry(g, en) {
  if (ch(g) !== 11) return;
  if (en.id === 'log_tiefenruhe') once(g, 'saidPlan11', 'planRead');
}

export function noteRead(g, id) {
  if (ch(g) !== 11) return;
  if (id === 'guardLog11') once(g, 'saidGuard11', 'guardRead');
  if (id === 'crewNote11') once(g, 'saidCrew11', 'crewRead');
  if (id === 'vargaLog11') once(g, 'saidVargaLog11', g.readSet.has('log_sample') ? 'vargaLogRead' : 'vargaLogNoTones');
  if (id === 'vargaPhoto11') once(g, 'saidPhoto11', 'photoRead');
}

export function terminalAction() { return false; }

/** Wendet eine Entscheidung an (key: sample | future, opt: truth | contain | awake). */
export function decide(g, key, opt) {
  const f = g.flags;
  if (f['dec_' + key]) return;
  f['dec_' + key] = opt;
  f['tend_' + opt] = (f['tend_' + opt] || 0) + 1;
  g.dialogue(`dec11${key === 'sample' ? 's' : 'f'}_${opt}`);
  g.audio.play('granted');
  if (key === 'sample') {
    if (opt === 'truth') { g.addItem('sample'); g.ui.notify('Probe G-1 aufgenommen.', 'item'); }
    if (opt === 'contain') { g.audio.play('zap', { vol: 0.8, delay: 0.8 }); g.flashFx(0.35); }
    if (opt === 'awake') { g.audio.play('bubble', { vol: 0.9, delay: 1 }); g.audio.play('whale', { vol: 0.7, delay: 3 }); }
    g.dialogue('afterSample');
  } else {
    if (opt === 'truth') { g.audio.play('radio_on', { vol: 0.9, delay: 1.5 }); g.audio.play('beep', { freq: 900, delay: 2.4 }); }
    if (opt === 'contain') { g.audio.play('clunk', { vol: 1, delay: 1 }); g.audio.play('creak', { vol: 0.8, delay: 1.8 }); }
    if (opt === 'awake') { g.audio.play('zap', { vol: 0.7, delay: 1.2 }); g.audio.play('clunk', { vol: 0.9, delay: 2 }); }
    g.ch11FinaleT = 5;
  }
  g.mission.evaluate();
  g.autosave();
}

/* ---------------------------------------------------------------- Ablauf */
/** Pro Frame: Zellentür, Seillänge, Alarm, verzögerte Entscheidung, Finale. */
export function tick(g, dt) {
  const f = g.flags, p = g.player;
  if (ch(g) !== 11) return;
  const live = g.state === 'play' && !g.inFinale;
  if (live && g.ch11OpenCell && idle(g)) {
    g.ch11OpenCell = false;
    f.cellOpen11 = true;
    g.audio.play('granted');
    g.ui.notify('Zellentür entriegelt.');
    g.mission.evaluate();
    g.autosave();
  }
  // Das Seil der Ladung läuft, bis die Winde gesperrt ist
  if (live && !f.winchLocked11 && !f.dec_future) f.cable11 = Math.min(CABLE11.target, (f.cable11 ?? CABLE11.start) + dt * CABLE11.rate);
  g.cableT = (g.cableT || 0) - dt;
  if (g.cableT <= 0 && p.floor === 11) {
    g.cableT = 0.5;
    const len = f.dec_future === 'contain' ? CABLE11.target : f.cable11 ?? CABLE11.start;
    g.world.ch11?.depth?.draw(len, !!f.winchLocked11 && f.dec_future !== 'contain', CABLE11.target);
  }
  // Alarm an Bord: Sirene und eine Durchsage von Varga
  if (p.floor === 11 && g.alerted && !f.winchLocked11 && live) {
    if (!g.alarmLoop) g.alarmLoop = g.audio.loop('alarm', null, 0.3);
    if (!f.saidAlarm11) { f.saidAlarm11 = true; g.dialogue('alarm11'); }
  }
  if (live && g.ch11Pending && idle(g)) { const k = g.ch11Pending; g.ch11Pending = null; if (!f['dec_' + k]) g.openDecision(k); }
  if (f.dec_future && !f.ch11Done && live) {
    g.ch11FinaleT = (g.ch11FinaleT ?? 5) - dt;
    if (g.ch11FinaleT <= 0 && idle(g)) startFinale(g);
  }
}

/** Effekte: Rundumleuchten bei Alarm, Probe im Takt, Mondbecken, Seilmarken. */
export function attach(g) {
  const h = g.world.ch11;
  if (!h) return;
  const PULSE = 7.3;
  g.world.anim.push((t, pulse, dt) => {
    const f = g.flags;
    const alarm = g.alerted && g.player.floor === 11 && !f.winchLocked11;
    h.alarmMat.emissiveIntensity = alarm ? 0.8 + Math.abs(Math.sin(t * 4)) * 1.6 : 0;
    const ph = (t % PULSE) / PULSE, beat = Math.pow(Math.max(0, 1 - ph * 5), 2);
    const s = h.sample, gone = f.dec_sample === 'contain' || f.dec_sample === 'awake' || f.dec_sample === 'truth';
    s.fibre.visible = !gone;
    s.fibreMat.emissiveIntensity = 0.5 + beat * 0.9;
    s.fibre.rotation.y += (dt || 0) * 0.3;
    s.fibre.scale.set(1, 1 + beat * 0.08, 1);
    s.fluidMat.emissiveIntensity = gone ? 0.05 : 0.25 + beat * 0.25;
    s.light.intensity = gone ? 0 : 1.6 + beat * 2.2;
    const pool = h.pool;
    pool.waterMat.emissiveIntensity = 0.3 + Math.sin(t * 1.3) * 0.06 + beat * 0.25;
    const run = !f.winchLocked11 && !f.dec_future && ch(g) === 11;
    const drop = f.dec_future === 'contain' ? 1.6 : run ? CABLE11.rate * 1.8 : 0;
    for (const m of pool.marks) {
      m.position.y -= (dt || 0) * drop;
      if (m.position.y < pool.y0 + 0.2) m.position.y += 7.2;
    }
    pool.markMat.emissiveIntensity = f.winchLocked11 && f.dec_future !== 'contain' ? 0.6 : 1.6;
  });
}

/** Kapitel 11 beginnen: fresh = aus dem Kapitelmenü (Stand nach Kapitel 1 bis 10 wird gesetzt). */
export function start(g, fresh) {
  g.ui.hideTitle();
  if (fresh) {
    g.resetState();
    Object.assign(g.flags, CH1_DONE, CH2_DONE, CH3_DONE, CH4_DONE, CH5_DONE, CH6_DONE, CH7_DONE, CH8_DONE, CH9_DONE, CH10_DONE);
    for (const [id, n] of [['keycardB', 1], ['repairtool', 1], ['medkit', 2], ['tracker', 1], ['dosimeter', 1], ['corecard', 1], ['badge', 1], ['flare', 2], ['domecard', 1], ['kellercard', 1], ['recorder', 1]]) g.inventory.set(id, n);
    g.revealStation();
  }
  g.inFinale = false;
  g.dq = []; g.cur = null; g.ui.subtitle(null);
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
    chapter: 11, shaftOpen: true, deckPressure: true, deckPower: true, tubeOpen: true, mainPower: true,
    ch3Done: true, ch4Done: true, ch5Done: true, ch6Done: true, ch7Done: true, ch8Done: true, ch9Done: true, ch10Done: true,
    coreShaftOpen: true, cageReady: true, membraneOpen: true, mastOpen: true, quarantineOpen: true, saidSpotted: true, shaft0Open: false,
    riserOpen: true, capsuleBoarded: true, cableCut: true, warmth9: 100, ringOpen10: true,
  });
  // Direktstart: Entscheidungen aus Kapitel 9 und 10 vorbelegen, falls sie fehlen
  for (const k of ['hanne', 'schlund', 'voices', 'origin']) if (!f['dec_' + k]) { f['dec_' + k] = 'truth'; f.tend_truth = (f.tend_truth || 0) + 1; }
  // In der Zelle: alles außer Scanner und Datenträger liegt in der Asservatenkammer
  if (!f.picked_gear11) {
    const stash = { ...(f.stash11 || {}) };
    for (const [id, n] of [...g.inventory]) if (!KEEP.has(id)) { stash[id] = (stash[id] || 0) + n; g.inventory.delete(id); }
    f.stash11 = stash;
  }
  if (f.cable11 == null) f.cable11 = CABLE11.start;
  g.sentries11 = null;
  g.mission.lastTitle = null;
  const yaw = 0, x = START11.x, z = START11.z;
  g.player.place(x, ARGUS_Y, z, yaw + Math.PI, 11);
  g.setFloor(11);
  g.player.health = Math.max(g.player.health, 80);
  g.player.o2 = 100;
  g.player.battery = Math.max(g.player.battery, 80);
  g.player.flashlight = true;
  g.rig.yaw = yaw; g.rig.pitch = -0.05; g.rig.override = null;
  for (const e of g.entities) e.reset?.();
  g.updatePowerVisuals();
  g.state = 'intro';
  g.audio.setMood('explore');
  g.ui.showIntro(INTRO_CARDS, () => {
    g.beginPlay(false);
    g.audio.play('heartbeat', { vol: 0.5, delay: 0.3 });
    g.dialogue('ch11start');
    g.dialogue(f.dec_origin === 'contain' ? 'ch11startC' : f.dec_origin === 'awake' ? 'ch11startA' : 'ch11startT');
    g.dialogue('ch11wren');
    g.autosave();
  });
}

export function startFinale(g) {
  const f = g.flags, opt = f.dec_future;
  f.ch11Done = true;
  g.inFinale = true;
  g.finaleT = 0;
  g.finaleEnding = false;
  g.mission.evaluate();
  g.audio.stinger('end');
  g.dialogue('finale11');
  g.dialogue(opt === 'contain' ? 'finale11c' : opt === 'awake' ? 'finale11a' : 'finale11t');
  if (f.dec_sample === 'awake') g.dialogue('finale11s');
  if (opt === 'contain') {
    g.after(4, () => { g.audio.play('rumble', { vol: 1 }); g.rig.shake(0.9); g.flashFx(0.3); });
    g.after(6.5, () => { g.audio.play('rumble', { vol: 0.6 }); g.rig.shake(0.5); });
  } else if (opt === 'awake') {
    g.after(3, () => { g.audio.play('bubble', { vol: 1 }); g.audio.signalPulse(1); });
    g.after(6, () => g.audio.play('whale', { vol: 0.9 }));
  } else {
    g.after(3, () => { g.audio.play('radio_on', { vol: 0.8 }); g.audio.signalPulse(0.8); });
  }
  for (const e of g.entities) e.onFinale?.();
  g.autosave();
}
