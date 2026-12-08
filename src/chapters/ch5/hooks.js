// Kapitel 5 · Ablauf: Plakette, Förderkorb, Leuchtfackeln, Tiefe Höhlen, Ohara, Kristallorgel, Pforte, Start und Finale.
import * as THREE from 'three';
import { CAGE, SONG, TONES, TONE_NAMES, PFORTE } from './layout.js';
import { INTRO_CARDS } from './story.js';
import { CAVE_Y } from '../ch1/layout.js';
import { CH1_DONE, CH2_DONE } from '../ch2/hooks.js';
import { CH3_DONE } from '../ch3/hooks.js';
import { CH4_DONE } from '../ch4/hooks.js';
import './entities.js';

const once = (g, flag, dlg) => { if (!g.flags[flag]) { g.flags[flag] = true; g.dialogue(dlg); return true; } return false; };
const ch = (g) => g.flags.chapter || 1;
const CAGE_TIME = 30, BLAST_TIME = 20, FLARE_BURN = 30;

/** Stand nach Kapitel 5 (für den Kapitelstart aus dem Menü). */
export const CH5_DONE = {
  cageCalled: true, cageReady: true, deepVisited: true, metOhara: true, membraneOpen: true, ch5Done: true,
  picked_badge: true, picked_flares1: true, picked_flares5: true, saidFlareHint: true, saidDeepO2: true, saidCampRead: true, saidGateHint: true,
  trig_resonance5: true, trig_curtainSeen: true, trig_deepArrive: true, trig_gardenEnter: true, trig_canalEnter: true, trig_airEnter: true,
  trig_forestEnter: true, trig_gateEnter: true, trig_hallEnter: true,
};

export function onEvent(g, ev) {
  const f = g.flags;
  switch (ev) {
    case 'resonance5': g.dialogue('resonance5'); g.audio.stinger('discovery'); g.autosave(); return true;
    case 'curtainSeen': g.dialogue('curtainSeen'); g.autosave(); return true;
    case 'picked_badge': g.dialogue('badgeFound'); g.autosave(); return true;
    case 'picked_flare': once(g, 'saidFlareHint', 'flareHint'); return true;
    case 'cageCall': cageCall(g); return true;
    case 'deepArrive':
      f.deepVisited = true;
      g.dialogue('deepArrive');
      g.audio.stinger('discovery');
      g.after(14, () => once(g, 'saidDeepO2', 'deepO2'));
      g.autosave();
      return true;
    case 'gardenEnter': g.dialogue('gardenEnter'); g.autosave(); return true;
    case 'canalEnter': g.dialogue('canalEnter'); g.autosave(); return true;
    case 'canalPush': g.dialogue('canalPush'); return true;
    case 'airEnter': g.dialogue('airEnter'); g.audio.stinger('discovery'); g.autosave(); return true;
    case 'talkOhara': talkOhara(g); return true;
    case 'forestEnter': g.dialogue('forestEnter'); g.autosave(); return true;
    case 'deepAlert': if (once(g, 'saidDeepAlert', 'deepAlert')) g.after(4, () => once(g, 'saidDeepHint', 'deepHint')); return true;
    case 'gateEnter': g.dialogue('gateEnter'); g.autosave(); return true;
    case 'organ': organ(g); return true;
    case 'hallEnter':
      g.dialogue('hallEnter');
      g.audio.stinger('discovery');
      g.after(9, () => g.dialogue(f.dec_core === 'contain' ? 'hallLineKC' : f.dec_core === 'awake' ? 'hallLineKA' : 'hallLineK'));
      g.autosave();
      return true;
    default: return false;
  }
}

/* ---------------------------------------------------------------- Förderkorb */
function cageCall(g) {
  const f = g.flags;
  if (f.cageReady) return;
  if (f.cageCalled) { g.ui.notify('Der Förderkorb ist unterwegs.'); return; }
  if (!g.hasItem('badge')) {
    g.audio.play('locked');
    g.ui.notify('Die Steuerung des Förderkorbs verlangt eine Freigabe.');
    once(g, 'saidCageLocked', 'cageLocked');
    return;
  }
  f.cageCalled = true;
  g.cageT = CAGE_TIME;
  g.player.reachT = 0.6;
  g.audio.play('granted');
  g.audio.play('lift', { delay: 0.6 });
  g.dialogue('cageCall');
  g.after(7, () => { if (!f.cageReady) g.dialogue('cageSwarm'); });
  g.mission.evaluate();
  g.autosave();
}

/* ---------------------------------------------------------------- Ohara */
function talkOhara(g) {
  const f = g.flags;
  if (!f.metOhara) {
    f.metOhara = true;
    g.dialogue('talkOhara');
    g.dialogue('talkOharaAgain');
    g.mission.evaluate();
    g.autosave();
    return;
  }
  if (!f.dec_ohara) { if (!g.cur && !g.dq.length) g.openDecision('ohara'); return; }
  if (g.dq.length || g.cur) return;
  g.dialogue(f.dec_ohara === 'awake' ? 'talkOharaA' : f.dec_ohara === 'contain' ? 'talkOharaC' : 'talkOharaT');
}

/* ---------------------------------------------------------------- Kristallorgel */
function organ(g) {
  const f = g.flags;
  if (f.membraneOpen) return;
  once(g, 'saidGateHint', 'gateHint');
  g.ui.puzzle('resonance', {
    song: SONG, tones: TONES, names: TONE_NAMES, hint: !!f.songHint,
    onSolve: () => {
      f.membraneOpen = true;
      g.audio.stinger('discovery');
      g.after(1.8, () => g.dialogue('membraneOpen'));
      g.mission.evaluate();
      g.autosave();
    },
    onFail: () => { once(g, 'saidMembraneFail', 'membraneFail'); },
  });
}

/* ---------------------------------------------------------------- Leuchtfackeln */
const FLARE_GEO = new THREE.CylinderGeometry(0.035, 0.035, 0.3, 8);
const TIP_GEO = new THREE.SphereGeometry(0.06, 10, 8);

function makeFlares(g) {
  g.flares = [];
  for (let i = 0; i < 4; i++) {
    const grp = new THREE.Group();
    const body = new THREE.Mesh(FLARE_GEO, new THREE.MeshStandardMaterial({ color: 0xd8261c, roughness: 0.55 }));
    body.rotation.z = Math.PI / 2;
    grp.add(body);
    const tipMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xff4a2a, emissiveIntensity: 4 });
    const tip = new THREE.Mesh(TIP_GEO, tipMat);
    tip.position.x = 0.17;
    grp.add(tip);
    const glow = new THREE.Mesh(TIP_GEO, new THREE.MeshBasicMaterial({ color: 0xff5a3a, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }));
    glow.position.x = 0.17;
    glow.scale.setScalar(3);
    grp.add(glow);
    grp.visible = false;
    g.scene.add(grp);
    const light = g.pool.add({ x: 0, y: -999, z: 0, color: 0xff3a24, intensity: 0, distance: 10, floor: 1, group: 'always', priority: 20 });
    g.flares.push({ grp, tipMat, glow, light, pos: new THREE.Vector3(), vel: new THREE.Vector3(), floor: 1, t: -1, spin: 0 });
  }
}

function resetFlares(g) {
  for (const fl of g.flares || []) { fl.t = -1; fl.grp.visible = false; fl.light.intensity = 0; }
  g.lures = [];
}

/** Wirft eine Leuchtfackel in Blickrichtung (Taste G). */
export function throwFlare(g) {
  const p = g.player;
  if (!g.hasItem('flare')) { g.ui.notify('Keine Leuchtfackeln.', 'warn'); return; }
  g.removeItem('flare');
  const fl = g.flares.find((x) => x.t < 0) || g.flares.reduce((a, b) => (a.t > b.t ? a : b));
  const fwd = g.rig.fwd;
  fl.pos.set(p.pos.x + fwd.x * 0.5, p.pos.y + 1.35, p.pos.z + fwd.z * 0.5);
  fl.vel.set(fwd.x * 8, fwd.y * 8 + 2.2, fwd.z * 8);
  fl.floor = p.floor;
  fl.t = 0;
  fl.spin = (Math.random() - 0.5) * 12;
  fl.light.floor = p.floor;
  p.reachT = 0.5;
  g.audio.play('flare', { pos: fl.pos });
}

function updateFlares(g, dt) {
  const p = g.player;
  for (const fl of g.flares || []) {
    if (fl.t < 0) continue;
    fl.t += dt;
    if (fl.t > FLARE_BURN) { fl.t = -1; fl.grp.visible = false; fl.light.intensity = 0; continue; }
    const grid = g.world.floors[fl.floor];
    const wet = g.zoneAt(fl.floor, fl.pos.x, fl.pos.z).wet;
    fl.vel.y -= (wet ? 4 : 9.8) * dt;
    if (wet) fl.vel.multiplyScalar(Math.exp(-1.4 * dt));
    const nx = fl.pos.x + fl.vel.x * dt, nz = fl.pos.z + fl.vel.z * dt;
    if (grid.solidAt(nx, fl.pos.z)) fl.vel.x *= -0.35; else fl.pos.x = nx;
    if (grid.solidAt(fl.pos.x, nz)) fl.vel.z *= -0.35; else fl.pos.z = nz;
    fl.pos.y += fl.vel.y * dt;
    const gy = g.floorAt(fl.floor, fl.pos.x, fl.pos.z) + 0.05, cy = g.ceilingAt(fl.floor, fl.pos.x, fl.pos.z) - 0.15;
    if (fl.pos.y > cy) { fl.pos.y = cy; fl.vel.y = Math.min(0, fl.vel.y); }
    if (fl.pos.y <= gy) {
      fl.pos.y = gy;
      if (fl.vel.y < -1.5) fl.vel.y *= -0.25; else fl.vel.y = 0;
      fl.vel.x *= Math.exp(-6 * dt); fl.vel.z *= Math.exp(-6 * dt);
      fl.spin *= Math.exp(-6 * dt);
    }
    fl.grp.position.copy(fl.pos);
    fl.grp.rotation.y += fl.spin * dt;
    fl.grp.visible = fl.floor === p.floor;
    const end = Math.min(1, (FLARE_BURN - fl.t) / 3);
    const flick = 0.8 + 0.2 * Math.sin(fl.t * 31) * Math.sin(fl.t * 17);
    fl.tipMat.emissiveIntensity = 4 * flick * end;
    fl.glow.material.opacity = 0.35 * flick * end;
    fl.glow.scale.setScalar(2.6 + Math.sin(fl.t * 23) * 0.4);
    fl.light.pos.set(fl.pos.x, fl.pos.y + 0.35, fl.pos.z);
    fl.light.intensity = 6 * flick * end * Math.min(1, fl.t * 3);
    fl.light.distance = 11;
  }
}

/** Köder für Driftlinge: brennende Fackeln und die Warnleuchte des gerufenen Förderkorbs. */
function updateLures(g) {
  const f = g.flags, out = [];
  for (const fl of g.flares || []) if (fl.t >= 0 && fl.t < FLARE_BURN - 1) out.push({ pos: fl.pos.clone().setY(fl.pos.y + 0.4), floor: fl.floor, range: 15 });
  if (f.cageCalled && !f.cageReady) out.push({ pos: new THREE.Vector3(CAGE.x, CAVE_Y + 2.9, CAGE.z), floor: 1, range: 34 });
  g.lures = out;
}

/* ---------------------------------------------------------------- Entscheidungen */
export function readEntry(g, en) {
  if (en.onRead === 'chargesRead') once(g, 'saidChargesRead', 'chargesRead');
}

export function noteRead(g, id) {
  if (id === 'castellCamp') once(g, 'saidCampRead', 'campRead');
}

export function terminalAction(g, action) {
  if (action.id !== 'decideGate') return false;
  if (!g.mission.actionEnabled('decideGate')) return true;
  g.ui.closePanel(true);
  g.openDecision('gate');
  return true;
}

/** Wendet eine Entscheidung an (key: ohara | gate, opt: truth | contain | awake). */
export function decide(g, key, opt) {
  const f = g.flags;
  if (f['dec_' + key]) return;
  f['dec_' + key] = opt;
  f['tend_' + opt] = (f['tend_' + opt] || 0) + 1;
  g.dialogue(`dec5${key === 'ohara' ? 'o' : 'g'}_${opt}`);
  g.audio.play('granted');
  if (key === 'ohara') {
    const npc = g.entityById('ohara');
    if (opt === 'truth') {
      f.oharaData = true;
      g.ui.notify('Oharas Aufzeichnungen auf dem Datenspeicher gesichert.', 'item');
      g.audio.play('scan_done', { delay: 0.6 });
      g.after(9, () => { g.ui.fade(1, 500).then(() => { f.oharaLeft = true; npc?.reset(); g.ui.fade(0, 700); }); });
    }
    if (opt === 'contain') { f.oharaAsleep = true; g.audio.play('click', { delay: 1.2 }); }
    if (opt === 'awake') { f.songHint = true; g.dialogue('talkOharaA'); g.ui.notify('Oharas Lied: A · C · D · A · E · D · C', 'item'); }
    g.dialogue('oharaDone');
  } else {
    if (opt === 'truth') { g.ui.notify('Ladungen entschärft. Aufzeichnung läuft.', 'item'); g.audio.play('clank', { delay: 0.8 }); g.ch5FinaleT = 12; }
    if (opt === 'contain') { g.blastT = BLAST_TIME; g.blastBeep = 0; g.ui.notify('Zündung in 20 Sekunden. Raus aus dem Kreis!', 'warn'); g.audio.play('alarm', { vol: 0.5 }); g.ch5FinaleT = BLAST_TIME + 7; }
    if (opt === 'awake') { g.audio.signalPulse(1); g.audio.play('croon', { vol: 1, delay: 1 }); g.rig.shake(0.3); g.ch5FinaleT = 12; }
  }
  for (const e of g.entities) e.onDecision?.(key, opt);
  g.mission.evaluate();
  g.autosave();
}

function blast(g) {
  const f = g.flags, p = g.player;
  g.blastT = null;
  f.gateBlown = true;
  g.audio.play('shatter', { vol: 1 });
  g.audio.play('rumble', { vol: 1 });
  g.audio.play('rumble', { vol: 0.8, delay: 0.7 });
  g.rig.shake(p.floor === 5 ? 1.1 : 0.2);
  if (p.floor === 5) g.flashFx(0.8);
  if (p.floor === 5 && Math.hypot(p.pos.x - PFORTE.x, p.pos.z - PFORTE.z) < 6) g.damage(30, 'blast', new THREE.Vector3(p.pos.x - PFORTE.x, 0, p.pos.z - PFORTE.z).normalize());
  g.refreshLoops();
}

/* ---------------------------------------------------------------- Ablauf */
/** Pro Frame: Fackeln, Köder, Förderkorb, Zünder und verzögertes Finale. */
export function tick(g, dt) {
  const f = g.flags, p = g.player;
  updateFlares(g, dt);
  updateLures(g);
  if (ch(g) !== 5) return;
  if (p.floor === 5 && (g.deepCrew || []).some((e) => e.state === 'chase')) g.crewChase = true;
  const live = g.state === 'play' && !g.inFinale;
  if (f.cageCalled && !f.cageReady && live) {
    g.cageT = (g.cageT ?? CAGE_TIME) - dt;
    if (g.cageT <= 0) {
      f.cageReady = true;
      g.audio.play('clank');
      g.audio.play('granted', { delay: 0.4 });
      g.dialogue('cageReady');
      g.mission.evaluate();
      g.autosave();
    }
  }
  if (g.blastT != null && g.state === 'play') {
    g.blastT -= dt;
    g.blastBeep = (g.blastBeep || 0) - dt;
    if (g.blastBeep <= 0) { g.blastBeep = g.blastT < 5 ? 0.35 : 1; g.audio.play('beep', { freq: g.blastT < 5 ? 1800 : 1200 }); }
    if (g.blastT <= 0) blast(g);
  }
  if (f.dec_gate && !f.ch5Done && live && g.blastT == null) {
    g.ch5FinaleT = (g.ch5FinaleT ?? 10) - dt;
    if (g.ch5FinaleT <= 0 && !g.dq.length && !g.cur) startFinale(g);
  }
}

/** Effekte: Warnleuchten am Förderkorb, Pforte, Leitung K, Zündpult, Wasser der Luftglocke. */
export function attach(g) {
  const h = g.world.ch5, h1 = g.world.ch5a;
  makeFlares(g);
  g.lures = [];
  g.deepCrew = g.entities.filter((e) => e.spec.type === 'deepcrew');
  if (!h || !h1) return;
  g.world.anim.push((t, pulse) => {
    const f = g.flags;
    const calling = f.cageCalled && !f.cageReady;
    const blink = Math.sin(t * 7) > 0;
    for (const L of [h1.lamp, h.cageLamp]) {
      L.mat.emissive.setHex(f.cageReady ? 0x6cff9a : 0xffa640);
      L.mat.emissiveIntensity = calling ? (blink ? 4 : 0.3) : f.cageReady ? 1.8 : 0.2;
      L.light.color.setHex(f.cageReady ? 0x6cff9a : 0xffa640);
      L.light.intensity = calling ? (blink ? 9 : 1.5) : f.cageReady ? 1.6 : 0;
    }
    const P = h.pforte, blown = !!f.gateBlown, awake = f.dec_gate === 'awake';
    P.arch.visible = !blown;
    P.fallen.visible = blown;
    P.crystal.emissiveIntensity = blown ? 0.15 : (awake ? 1.3 : 0.55) + pulse * (awake ? 2.2 : 1.1);
    P.crack.emissiveIntensity = blown ? 0.25 : (awake ? 4.2 : 2) * (0.6 + pulse * 0.8);
    P.light.intensity = blown ? 1.5 : (awake ? 22 : 13) * (0.6 + pulse * 0.6);
    h.feedMat.emissiveIntensity = (f.dec_core === 'contain' ? 0.02 : f.dec_core === 'awake' ? 3.2 : 1) * (0.55 + pulse * 1.6);
    h.detLamp.intensity = f.dec_gate === 'truth' || blown ? 0 : g.blastT != null ? (Math.sin(t * 14) > 0 ? 6 : 0.4) : 1.2 + 1.2 * Math.abs(Math.sin(t * 2.5));
    h.water.material.emissiveIntensity = 0.4 + pulse * 0.5;
    h.water.position.y = h.water.userData.y0 ?? (h.water.userData.y0 = h.water.position.y);
    h.water.position.y += Math.sin(t * 0.8) * 0.03;
  });
}

/** Kapitel 5 beginnen: fresh = aus dem Kapitelmenü (Stand nach Kapitel 1 bis 4 wird gesetzt). */
export function start(g, fresh) {
  g.ui.hideTitle();
  if (fresh) {
    g.resetState();
    Object.assign(g.flags, CH1_DONE, CH2_DONE, CH3_DONE, CH4_DONE);
    for (const [id, n] of [['keycardB', 1], ['repairtool', 1], ['medkit', 2], ['tracker', 1], ['dosimeter', 1], ['corecard', 1]]) g.inventory.set(id, n);
    g.revealStation();
  }
  g.inFinale = false;
  g.dq = []; g.cur = null; g.ui.subtitle(null);
  g.ch5FinaleT = null; g.blastT = null; g.cageT = null; g.ch4FinaleT = null; g.dose = 0;
  resetFlares(g);
  Object.assign(g.flags, { chapter: 5, shaftOpen: true, deckPressure: true, deckPower: true, tubeOpen: true, ch3Done: true, ch4Done: true, coreShaftOpen: true });
  g.mission.lastTitle = null;
  const yaw = Math.PI / 2, x = 141.5, z = 59.5;
  g.player.place(x, g.floorAt(1, x, z), z, yaw + Math.PI, 1);
  g.player.health = Math.max(g.player.health, 80);
  g.player.o2 = 100;
  g.rig.yaw = yaw; g.rig.pitch = -0.1; g.rig.override = null;
  g.setFloor(1);
  for (const e of g.entities) e.reset?.();
  g.updatePowerVisuals();
  g.state = 'intro';
  g.audio.setMood('deep');
  g.ui.showIntro(INTRO_CARDS, () => {
    const f = g.flags;
    g.beginPlay(false);
    g.dialogue('ch5start');
    g.after(7, () => {
      g.audio.play('radio_on');
      g.dialogue('ch5adeyemi');
      if (f.dec_core === 'contain') g.dialogue('ch5adeyemiC');
      if (f.dec_core === 'awake') g.dialogue('ch5adeyemiA');
      if (f.wrenJoined) g.dialogue('ch5wren');
      else if (f.dec_wren === 'awake') g.dialogue('ch5pod');
    });
    g.audio.stinger('danger');
    g.autosave();
  });
}

export function startFinale(g) {
  const f = g.flags;
  f.ch5Done = true;
  g.inFinale = true;
  g.finaleT = 0;
  g.finaleEnding = false;
  g.mission.evaluate();
  g.audio.stinger('end');
  g.audio.play('rumble', { vol: 0.8 });
  g.dialogue('finale5');
  g.dialogue(f.dec_gate === 'contain' ? 'finale5c' : f.dec_gate === 'awake' ? 'finale5a' : 'finale5t');
  if (f.dec_ohara === 'truth') g.dialogue('finale5o');
  if (f.wrenJoined) g.dialogue('finale5w');
  g.dialogue('finale5end');
  for (const e of g.entities) e.onFinale?.();
  g.autosave();
}

export { resetFlares };
