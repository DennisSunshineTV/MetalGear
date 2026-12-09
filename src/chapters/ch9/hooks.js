// Kapitel 9 · Ablauf: Kapselakku, Windenhaus, Abstieg in den Graben, Kälte und Wärmequellen, Tiefenlager, Bojenleitung, Schlund und Finale.
import * as THREE from 'three';
import { smoothstep } from '../../core/engine.js';
import { TRENCH_Y, VENTS9, PIT, CAPSULE9, inLake, onSteg } from './layout.js';
import { INTRO_CARDS } from './story.js';
import { CH1_DONE, CH2_DONE } from '../ch2/hooks.js';
import { CH3_DONE } from '../ch3/hooks.js';
import { CH4_DONE } from '../ch4/hooks.js';
import { CH5_DONE, resetFlares } from '../ch5/hooks.js';
import { CH6_DONE } from '../ch6/hooks.js';
import { CH7_DONE } from '../ch7/hooks.js';
import { CH8_DONE } from '../ch8/hooks.js';
import './entities.js';

const once = (g, flag, dlg) => { if (!g.flags[flag]) { g.flags[flag] = true; g.dialogue(dlg); return true; } return false; };
const ch = (g) => g.flags.chapter || 1;
const idle = (g) => !g.dq.length && !g.cur;

/** Flag-Stand nach Kapitel 9 (für Direktstarts späterer Kapitel). */
export const CH9_DONE = {
  capCell: true, sledReady: true, heatOn: true, buoyCalled: true, gateOpen9: true, ch9Done: true, warmth9: 100,
  trig_hutEnter: true, trig_landing9: true, trig_trenchCold: true, trig_ventsEnter: true, trig_lakeEnter: true,
  trig_moduleOut: true, trig_moduleEnter: true, trig_schlundEnter: true,
  picked_flares9: true, picked_med9a: true, picked_med9b: true,
};

/** Der Wächter kreist im Schlund und sinkt dabei tiefer (gegen den Uhrzeigersinn von oben). */
const CIRCLE = (u) => {
  const a = u * Math.PI * 2 * 1.4 + 0.5;
  return new THREE.Vector3(PIT.x + Math.sin(a) * 5.5, TRENCH_Y + 7 - u * 14, PIT.z + Math.cos(a) * 5.5);
};
/** Überflug über den Solesee. */
const PASS = (u) => new THREE.Vector3(44 + u * 52, TRENCH_Y + 8.5 + Math.sin(u * 3) * 1.2, 44 + u * 38);

/** Körperwärme in Prozent (100 = warm, 0 = Unterkühlung). */
export function warmth(g) {
  if (g.warmth9 == null) g.warmth9 = Math.max(60, g.flags.warmth9 ?? 100);
  return g.warmth9;
}

/** Wärmebilanz an Seras Position: Rate pro Sekunde, Wassertemperatur, zu nah am Schlot. */
export function coldAt(g, x, z) {
  const f = g.flags, zone = g.zoneAt(9, x, z);
  let rate = -(zone.cold ?? 0.5), water = zone.id === 'gSchlund' ? 21 : 1.4, hot = false;
  if (zone.id === 'gModule') { rate = f.heatOn ? 7 : -0.3; water = f.heatOn ? 24 : 2; }
  if (inLake(x, z)) {
    if (onSteg(x, z)) { rate = f.heatOn ? 1.5 : -2.2; water = f.heatOn ? 6 : -1.2; } else { rate = -6.5; water = -1.9; }
  }
  for (const [vx, vz] of VENTS9) {
    const d = Math.hypot(x - vx, z - vz);
    if (d > 6) continue;
    const k = 1 - smoothstep(1.6, 6, d);
    rate += 12 * k;
    water = Math.max(water, 1.4 + k * 60);
    if (d < 1.75) hot = true;
  }
  return { rate, water, hot };
}

export function onEvent(g, ev) {
  const f = g.flags;
  if (ch(g) !== 9) return false;
  switch (ev) {
    case 'talkWren': if (idle(g)) g.dialogue('talkWren9'); return true;
    case 'shaft0Door': if (idle(g)) g.dialogue('shaft0Flooded'); return true;
    case 'capsule':
      if (f.capCell) return true;
      f.capCell = true;
      g.addItem('capcell');
      g.audio.play('clunk', { vol: 0.9 });
      g.audio.play('pickup', { delay: 0.4 });
      g.ui.notify('Kapselakku geborgen.', 'item');
      g.dialogue('capCell');
      g.mission.evaluate();
      g.autosave();
      return true;
    case 'hutEnter':
      g.dialogue('hutEnter');
      if (!f.capCell) g.dialogue('hutNoCell');
      return true;
    case 'sledLocked': if (idle(g)) g.dialogue(g.hasItem('capcell') ? 'sledPanel' : 'sledDead'); return true;
    case 'landing9':
      g.warmth9 = 100;
      g.dialogue('landing9');
      g.audio.stinger('discovery');
      g.autosave();
      return true;
    case 'trenchCold': g.dialogue('trenchCold'); return true;
    case 'ventsEnter': g.dialogue('ventsEnter'); return true;
    case 'lakeEnter':
      g.dialogue('lakeEnter');
      g.after(8, () => {
        if (g.player.floor !== 9) return;
        if (g.lev9 && !g.lev9.active) { g.lev9.dur = 18; g.lev9.start(PASS); }
        g.after(4, () => g.dialogue('lakeShadow'));
      });
      return true;
    case 'moduleOut': g.dialogue('moduleSeen'); return true;
    case 'moduleEnter': g.dialogue('moduleEnter'); g.audio.stinger('discovery'); g.autosave(); return true;
    case 'gateDoor9': if (idle(g)) g.dialogue(!f.heatOn ? 'gateNoHeat' : 'gateWait'); return true;
    case 'schlundEnter':
      g.dialogue('schlundEnter');
      g.audio.stinger('discovery');
      g.after(5, () => { startCircle(g); g.after(5, () => g.dialogue('schlundShadow')); });
      g.autosave();
      return true;
    case 'rim':
      if (f.dec_schlund || !idle(g)) return true;
      g.openDecision('schlund');
      return true;
    default: return false;
  }
}

function startCircle(g) {
  const lev = g.lev9;
  if (!lev || lev.active || g.player.floor !== 9) return;
  lev.dur = 30;
  lev.start(CIRCLE);
}

/* ---------------------------------------------------------------- Wärmetauscher */
function heatPipes(g) {
  const f = g.flags;
  g.ui.puzzle('heat', {
    onSolve: () => {
      f.heatOn = true;
      g.audio.play('powerup');
      g.audio.play('clank', { vol: 0.8, delay: 0.7 });
      g.audio.play('bubble', { vol: 0.7, delay: 1.2 });
      g.dialogue('heatOn');
      g.mission.evaluate();
      g.autosave();
    },
  });
}

/* ---------------------------------------------------------------- Terminals */
export function readEntry() {}

export function noteRead(g, id) {
  if (ch(g) !== 9) return;
  if (id === 'hanneJournal9') { if (once(g, 'saidJournal9', 'journalRead')) g.audio.stinger('discovery'); }
  if (id === 'hannePhoto9') once(g, 'saidPhoto9', 'photoRead');
}

export function terminalAction(g, action) {
  const f = g.flags;
  if (action.id === 'sledPower') {
    if (!g.mission.actionEnabled('sledPower')) return true;
    g.ui.closePanel();
    g.removeItem('capcell');
    f.sledReady = true;
    g.audio.play('clunk', { vol: 0.9 });
    g.audio.play('powerup', { delay: 0.6 });
    g.dialogue('sledReady');
    g.mission.evaluate();
    g.autosave();
    return true;
  }
  if (action.id === 'heatPipes') {
    if (!g.mission.actionEnabled('heatPipes')) return true;
    g.ui.closePanel(true);
    heatPipes(g);
    return true;
  }
  if (action.id === 'buoyLine') {
    if (!g.mission.actionEnabled('buoyLine')) return true;
    g.ui.closePanel();
    if (!f.buoyCalled) {
      f.buoyCalled = true;
      g.audio.play('radio_on', { vol: 0.9 });
      const asc = f.dec_ascent;
      if (asc === 'contain') g.dialogue(f.wrenJoined ? 'buoyCallW' : 'buoyCallN');
      else {
        g.dialogue(asc === 'awake' ? 'buoyCallA' : 'buoyCallT');
        if (f.wrenJoined) g.dialogue('buoyWren');
      }
      g.dialogue('buoyEnd');
    }
    g.ch9Pending = 'hanne';
    g.mission.evaluate();
    return true;
  }
  return false;
}

/** Wendet eine Entscheidung an (key: hanne | schlund, opt: truth | contain | awake). */
export function decide(g, key, opt) {
  const f = g.flags;
  if (f['dec_' + key]) return;
  f['dec_' + key] = opt;
  f['tend_' + opt] = (f['tend_' + opt] || 0) + 1;
  g.dialogue(`dec9${key === 'hanne' ? 'h' : 's'}_${opt}`);
  g.audio.play('granted');
  if (key === 'hanne') {
    if (opt === 'truth') { g.ui.notify('Halcyon-Daten über die Bojenleitung gesendet.', 'item'); g.audio.play('radio_on', { delay: 0.6 }); }
    if (opt === 'contain') { g.audio.play('shock', { vol: 0.5, delay: 1.4 }); g.audio.play('radio_off', { delay: 1.6 }); }
    if (opt === 'awake') { g.audio.signalPulse(1); g.audio.play('croon', { vol: 0.8, delay: 4 }); g.audio.play('whale', { vol: 1, delay: 8 }); }
    g.gateT = 7;
  } else {
    if (opt === 'truth') { g.ui.notify('Transponder am Schlund aktiv.', 'item'); g.audio.play('beep', { freq: 1200, delay: 0.5 }); }
    if (opt === 'contain') {
      g.after(4.5, () => {
        g.audio.play('rumble', { vol: 1.3 });
        g.audio.play('land', { vol: 1.2, delay: 0.2 });
        g.rig.shake(1.0);
        g.flashFx(0.3);
      });
    }
    if (opt === 'awake') {
      g.after(1.5, () => { g.player.flashlight = false; g.audio.play('click', { bus: 'action' }); });
      g.audio.play('whale', { vol: 1.1, delay: 4 });
      g.audio.signalPulse(1);
    }
    g.ch9FinaleT = 10;
  }
  g.mission.evaluate();
  g.autosave();
}

/* ---------------------------------------------------------------- Ablauf */
/** Pro Frame: Körperwärme, Schlote, Schleuse, Wächter, verzögerte Entscheidung, Finale. */
export function tick(g, dt) {
  const f = g.flags, p = g.player;
  g.thermoState = null;
  if (ch(g) !== 9) return;
  const live = g.state === 'play' && !g.inFinale;
  if (p.floor === 9 && !p.dead) {
    const { rate, water, hot } = coldAt(g, p.pos.x, p.pos.z);
    let w = warmth(g);
    if (live) {
      w = Math.max(0, Math.min(100, w + rate * dt));
      g.warmth9 = w;
      if (w < 40) once(g, 'saidCold40', 'cold40');
      if (w > 75) f.saidCold40 = false;
      if (w < 15) {
        once(g, 'saidCold15', 'cold15');
        g.coldBeepT = (g.coldBeepT || 0) - dt;
        if (g.coldBeepT <= 0) { g.coldBeepT = 2.2; g.audio.play('o2warn'); }
      } else if (w > 50) f.saidCold15 = false;
      if (w <= 0) {
        p.health -= dt * 6;
        g.damageFx = Math.max(g.damageFx, 0.4);
        if (p.health <= 0) g.die('cold');
      }
      if (hot) {
        g.hotT = (g.hotT || 0) - dt;
        if (g.hotT <= 0) { g.hotT = 0.9; once(g, 'saidHot9', 'ventsHot'); g.damage(7, 'steam'); }
      }
      if (inLake(p.pos.x, p.pos.z) && !onSteg(p.pos.x, p.pos.z)) once(g, 'saidBrine9', 'brineIn');
    }
    g.thermoState = { warmth: w, core: 37 - (100 - w) * 0.075, water, rate };
    g.warmSaveT = (g.warmSaveT || 0) - dt;
    if (g.warmSaveT <= 0) { g.warmSaveT = 1; f.warmth9 = Math.round(w * 10) / 10; }
  }
  // Der Wächter kreist weiter, solange Sera im Schlund ist
  if (live && p.floor === 9 && f.trig_schlundEnter && g.zoneAt(9, p.pos.x, p.pos.z).id === 'gSchlund') startCircle(g);
  // Schleuse taut nach der Entscheidung an der Konsole
  if (f.dec_hanne && f.heatOn && !f.gateOpen9) {
    g.gateT = (g.gateT ?? 4) - dt;
    if (g.gateT <= 0) {
      f.gateOpen9 = true;
      g.audio.play('clunk', { pos: new THREE.Vector3(95.5, TRENCH_Y + 1.4, 37.5) });
      g.audio.play('granted', { delay: 0.4 });
      if (p.floor === 9) g.dialogue('gateOpen9');
      g.mission.evaluate();
      g.autosave();
    }
  }
  if (live && g.ch9Pending && idle(g)) { const k = g.ch9Pending; g.ch9Pending = null; if (!f['dec_' + k]) g.openDecision(k); }
  if (f.dec_schlund && !f.ch9Done && live) {
    g.ch9FinaleT = (g.ch9FinaleT ?? 8) - dt;
    if (g.ch9FinaleT <= 0 && idle(g)) startFinale(g);
  }
}

/** Effekte: Heizsteg, Radiatoren, Sole, Glut im Schlund, Transponder. */
export function attach(g) {
  const h = g.world.ch9;
  g.lev9 = g.byId.get('lev9');
  if (!h) return;
  g.world.anim.push((t, pulse, dt) => {
    const f = g.flags, heat = !!f.heatOn;
    h.stegMat.emissiveIntensity = heat ? 1.6 + Math.sin(t * 2) * 0.3 : 0;
    for (const l of h.heatLights) l.intensity = heat ? 2.6 : 0;
    h.radMat.emissiveIntensity = heat ? 0.9 + Math.sin(t * 1.3) * 0.15 : 0;
    h.modLamp.intensity = heat ? 4 : 0;
    const n = h.brineMat.normalMap;
    if (n && dt) { n.offset.x += dt * 0.006; n.offset.y -= dt * 0.004; }
    h.pitGlow.emissiveIntensity = 1.0 + pulse * 1.6;
    h.pitLight.intensity = 7 + pulse * 9;
    h.ribMat.emissiveIntensity = 0.12 + pulse * 0.4;
    h.ropeTag.emissiveIntensity = 1.2 + Math.sin(t * 2) * 0.3;
    const tr = h.transponder, on = f.dec_schlund === 'truth';
    tr.bulb.visible = on;
    const blink = on && t % 1.6 < 0.25;
    tr.mat.emissiveIntensity = blink ? 3.5 : 0.3;
    tr.light.intensity = on ? (blink ? 5 : 0.6) : 0;
  });
}

/** Kapitel 9 beginnen: fresh = aus dem Kapitelmenü (Stand nach Kapitel 1 bis 8 wird gesetzt). */
export function start(g, fresh) {
  g.ui.hideTitle();
  if (fresh) {
    g.resetState();
    Object.assign(g.flags, CH1_DONE, CH2_DONE, CH3_DONE, CH4_DONE, CH5_DONE, CH6_DONE, CH7_DONE, CH8_DONE);
    for (const [id, n] of [['keycardB', 1], ['repairtool', 1], ['medkit', 2], ['tracker', 1], ['dosimeter', 1], ['corecard', 1], ['badge', 1], ['flare', 2], ['domecard', 1], ['kellercard', 1]]) g.inventory.set(id, n);
    g.revealStation();
  }
  g.inFinale = false;
  g.dq = []; g.cur = null; g.ui.subtitle(null);
  g.ch9FinaleT = null; g.ch9Pending = null; g.warmth9 = null; g.gateT = null; g.thermoState = null;
  g.ch8FinaleT = null; g.ch8Pending = null; g.water8 = null; g.ringT = 0;
  g.ch7FinaleT = null; g.ch7Pending = null; g.ch6FinaleT = null; g.ch5FinaleT = null; g.blastT = null; g.cageT = null; g.ch4FinaleT = null; g.dose = 0;
  if (g.alarmLoop) { g.alarmLoop.stop(); g.alarmLoop = null; }
  g.alerted = false; g.detection = 0; g.crewChase = false;
  resetFlares(g);
  Object.assign(g.flags, {
    chapter: 9, shaftOpen: true, deckPressure: true, deckPower: true, tubeOpen: true, ch3Done: true, ch4Done: true, ch5Done: true, ch6Done: true, ch7Done: true, ch8Done: true,
    coreShaftOpen: true, cageReady: true, membraneOpen: true, mastOpen: true, quarantineOpen: true, saidSpotted: true, shaft0Open: false,
    riserOpen: true, capsuleBoarded: true, cableCut: true, warmth9: 100,
  });
  g.mission.lastTitle = null;
  const yaw = Math.PI / 2, x = CAPSULE9.x + 0.6, z = CAPSULE9.z - 3.4;
  g.player.place(x, g.world.terrain(x, z), z, yaw + Math.PI, 0);
  g.player.health = Math.max(g.player.health, 70);
  g.player.o2 = 100;
  g.rig.yaw = yaw; g.rig.pitch = -0.1; g.rig.override = null;
  g.setFloor(0);
  for (const e of g.entities) e.reset?.();
  g.updatePowerVisuals();
  g.state = 'intro';
  g.audio.setMood('deep');
  g.ui.showIntro(INTRO_CARDS, () => {
    const f = g.flags;
    g.beginPlay(false);
    g.audio.play('bubble', { vol: 0.6, delay: 0.4 });
    g.dialogue('ch9start');
    g.dialogue(f.dec_ascent === 'contain' ? 'ch9startC' : f.dec_ascent === 'awake' ? 'ch9startA' : 'ch9startT');
    if (f.wrenJoined) g.dialogue('ch9wren');
    g.autosave();
  });
}

export function startFinale(g) {
  const f = g.flags;
  f.ch9Done = true;
  g.inFinale = true;
  g.finaleT = 0;
  g.finaleEnding = false;
  g.mission.evaluate();
  g.audio.stinger('end');
  g.dialogue('finale9');
  g.dialogue(f.dec_schlund === 'contain' ? 'finale9c' : f.dec_schlund === 'awake' ? 'finale9a' : 'finale9t');
  if (f.dec_hanne === 'awake') g.dialogue('finale9h');
  if (f.wrenJoined && f.dec_hanne !== 'contain') g.dialogue('finale9w');
  g.dialogue('finale9end');
  g.after(5, () => { g.audio.play('whale', { vol: 0.9 }); g.audio.play('rumble', { vol: 0.7, delay: 1 }); });
  for (const e of g.entities) e.onFinale?.();
  g.autosave();
}
