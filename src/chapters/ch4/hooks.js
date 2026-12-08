// Kapitel 4 · Ablauf: Besatzung am Reaktor, Kernschacht, Strahlung, Kühlung, Steuerstäbe, Relais, Leitung K, Start und Finale.
import { CORE_Y, VALVES, RODS } from './layout.js';
import { INTRO_CARDS } from './story.js';
import { valveOpen } from './mission.js';
import { CH1_DONE, CH2_DONE } from '../ch2/hooks.js';
import { CH3_DONE } from '../ch3/hooks.js';
import './entities.js';

/** Stand nach Kapitel 4 (ohne Entscheidungen), falls Kapitel 5 direkt gestartet wird. */
export const CH4_DONE = {
  coreShaftOpen: true, coreVisited: true, metAdeyemi: true, coolantOn: true, rodsSet: true, rodsPulled: true, relayOpen: true, ch4Done: true,
  picked_dosimeter: true, saidRingAlert: true, saidCoolRead: true, saidRelayRead: true, saidCoreRead: true,
  trig_ringSeen: true, trig_coreArrive: true, trig_coreEnter: true, trig_coolEnter: true, trig_rodsEnter: true, trig_relayEnter: true, trig_shelterEnter: true,
};

const once = (g, flag, dlg) => { if (!g.flags[flag]) { g.flags[flag] = true; g.dialogue(dlg); return true; } return false; };
const ch = (g) => g.flags.chapter || 1;

export function onEvent(g, ev) {
  const f = g.flags;
  switch (ev) {
    case 'coreShaftLocked':
      if (ch(g) >= 4) once(g, 'saidCoreShaftLocked', 'coreShaftLocked'); else once(g, 'saidCoreShaft1', 'coreShaftLocked1');
      return true;
    case 'ringSeen':
      g.dialogue('ringSeen');
      if (f.wrenJoined) g.dialogue('ringSeenWren');
      g.audio.stinger('danger');
      g.autosave();
      return true;
    case 'ringAlert': if (once(g, 'saidRingAlert', 'ringAlert')) g.after(4, () => once(g, 'saidRingHint', 'ringHint')); return true;
    case 'coreArrive':
      f.coreVisited = true;
      g.dialogue('coreArrive');
      g.audio.stinger('discovery');
      g.after(6, () => { if (!f.metAdeyemi) { g.audio.play('radio_on'); g.dialogue('adeyemiCall'); } });
      g.autosave();
      return true;
    case 'shelterEnter': return true;
    case 'coolEnter': if (!f.coolantOn) g.dialogue('coolEnter'); return true;
    case 'rodsEnter': if (!f.rodsSet) g.dialogue('rodsEnter'); return true;
    case 'relayEnter': g.dialogue('relayEnter'); g.autosave(); return true;
    case 'coreEnter': g.dialogue('coreEnter'); g.audio.stinger('discovery'); g.autosave(); return true;
    case 'steamHurt': once(g, 'saidSteamHurt', 'steamHurt'); return true;
    case 'talkAdeyemi': talkAdeyemi(g); return true;
    case 'talkWren': if (!g.dq.length && !g.cur) g.dialogue('talkWren'); return true;
    default: return false;
  }
}

function talkAdeyemi(g) {
  const f = g.flags;
  if (!f.metAdeyemi) {
    f.metAdeyemi = true;
    g.dialogue('talkAdeyemi');
    g.after(14, () => {
      g.addItem('corecard');
      g.audio.play('pickup');
      g.ui.notify('Kernkarte Adeyemi erhalten.', 'item');
    });
    g.mission.evaluate();
    g.autosave();
    return;
  }
  if (g.dq.length || g.cur) return;
  g.dialogue(!f.coolantOn ? 'talkAdeyemiCool' : !f.rodsSet ? 'talkAdeyemiRods' : !f.dec_relay ? 'talkAdeyemiRelay' : !f.dec_core ? 'talkAdeyemiCore' : 'talkAdeyemiDone');
}

export function readEntry(g, en) {
  if (en.onRead === 'boothRead' && !g.flags.coreShaftOpen) once(g, 'saidBoothRead', 'boothRead');
  if (en.onRead === 'coolRead') once(g, 'saidCoolRead', 'coolRead');
  if (en.onRead === 'relayRead') once(g, 'saidRelayRead', 'relayRead');
  if (en.onRead === 'coreRead') once(g, 'saidCoreRead', 'coreRead');
}

export function noteRead() {}

export function terminalAction(g, action, refresh) {
  const m = g.mission, f = g.flags;
  switch (action.id) {
    case 'coreShaft':
      if (!m.actionEnabled('coreShaft')) return true;
      f.coreShaftOpen = true;
      g.audio.play('granted');
      g.audio.play('airlock', { vol: 0.5, delay: 0.8 });
      g.dialogue('coreShaftOpen');
      if (f.wrenJoined) g.dialogue('coreShaftWren');
      refresh?.();
      m.evaluate();
      g.autosave();
      return true;
    case 'pumps':
      if (!m.actionEnabled('pumps')) return true;
      g.ui.closePanel();
      startPumps(g);
      return true;
    case 'rods':
      if (!m.actionEnabled('rods')) return true;
      g.ui.closePanel(true);
      g.ui.puzzle('rods', { ...RODS, onSolve: (d) => rodsSolved(g, d) });
      return true;
    case 'decideRelay':
    case 'decideCore':
      if (!m.actionEnabled(action.id)) return true;
      g.ui.closePanel(true);
      g.openDecision(action.id === 'decideRelay' ? 'relay' : 'core');
      return true;
    default: return false;
  }
}

function startPumps(g) {
  const f = g.flags;
  g.audio.play('powerup');
  if (VALVES.every((v) => valveOpen(f, v) === v.want)) {
    f.coolantOn = true;
    g.audio.play('rumble', { vol: 0.6, delay: 0.4 });
    g.audio.stinger('discovery');
    g.rig.shake(0.3);
    g.after(1.2, () => g.dialogue('coolantOn'));
    g.updatePowerVisuals();
    g.mission.evaluate();
    g.autosave();
    return;
  }
  g.audio.play('airlock', { vol: 0.9, delay: 0.5 });
  g.audio.play('denied', { delay: 1.1 });
  g.rig.shake(0.45);
  g.flashFx(0.15);
  if (!f.saidPumpsWrong) { f.saidPumpsWrong = true; g.dialogue('pumpsWrong'); } else g.ui.notify('Druckabfall. Die Pumpen schalten wieder ab. Prüfe die Ventilstellung.', 'warn');
}

function rodsSolved(g, d) {
  const f = g.flags;
  f.rodsSet = true;
  f.rodsD = d.slice();
  g.pullT = 0;
  g.audio.play('powerup');
  g.rig.shake(0.25);
  g.after(0.8, () => g.dialogue('rodsSet'));
  g.mission.evaluate();
  g.autosave();
}

/** Wendet eine Entscheidung an (key: relay | core, opt: truth | contain | awake). */
export function decide(g, key, opt) {
  const f = g.flags;
  if (f['dec_' + key]) return;
  f['dec_' + key] = opt;
  f['tend_' + opt] = (f['tend_' + opt] || 0) + 1;
  g.dialogue(`dec4${key === 'relay' ? 'r' : 'c'}_${opt}`);
  g.audio.play('granted');
  if (key === 'relay') {
    if (opt === 'truth') { g.ui.notify('Befehlsweg auf dem Datenspeicher gesichert.', 'item'); g.audio.play('scan_done', { delay: 0.6 }); }
    if (opt === 'contain') { g.ui.notify('Relais 3 zerstört.', 'item'); g.audio.play('zap', { vol: 0.9 }); g.audio.play('shock', { delay: 0.2 }); g.rig.shake(0.35); g.flashFx(0.35); }
    if (opt === 'awake') { g.ui.notify('Uplink an das Signal übergeben.', 'item'); g.audio.signalPulse(1); }
    g.dialogue('relayDone');
    g.audio.play('powerup', { delay: 2 });
  } else {
    if (opt === 'truth') { f.adeyemiProtocol = true; g.audio.play('airlock', { vol: 0.5, delay: 2 }); }
    if (opt === 'contain') { g.audio.play('rumble', { vol: 1 }); g.audio.play('bubble', { delay: 0.5 }); g.audio.play('whale', { vol: 0.9, delay: 3 }); g.rig.shake(0.6); g.flashFx(0.3); }
    if (opt === 'awake') { g.audio.signalPulse(1); g.audio.play('rumble', { vol: 0.8, delay: 1 }); g.rig.shake(0.4); }
    g.ch4FinaleT = 12;
  }
  for (const e of g.entities) e.onDecision?.(key, opt);
  g.updatePowerVisuals();
  g.mission.evaluate();
  g.autosave();
}

/** Strahlendosis auf der Kernebene: steigt in heißen Zonen, klingt außerhalb ab. */
function radiation(g, dt) {
  const f = g.flags, p = g.player;
  let rate = 0;
  if (p.floor === 4 && !p.dead) {
    const zone = g.zoneAt(4, p.pos.x, p.pos.z);
    let rad = zone.rad || 0;
    if (zone.id === 'kCool' && f.coolantOn) rad *= 0.2;
    if (zone.id === 'kRods' && f.rodsSet) rad *= 0.35;
    rate = rad * (g.mission.m4.load() / 340);
    if (rate < 0.12) rate = 0;
  }
  const dose = g.dose || 0;
  g.dose = rate > 0 ? Math.min(100, dose + rate * dt) : Math.max(0, dose - dt * 1.5);
  g.radRate = rate;
  if (rate > 0 && g.state === 'play') {
    g.geigerT = (g.geigerT ?? 0) - dt;
    if (g.geigerT <= 0) {
      g.geigerT = (0.04 + Math.random() * 0.45) / Math.max(0.35, rate);
      g.audio.play('click', { vol: 0.25 + Math.min(rate, 2.5) * 0.18 });
    }
    if (g.dose >= 50 && !g.saidRad50) { g.saidRad50 = true; g.dialogue('radHalf'); }
    if (g.dose >= 80 && !g.saidRad80) { g.saidRad80 = true; g.dialogue('radCrit'); g.audio.play('o2warn'); }
    if (g.dose > 60) g.damageFx = Math.max(g.damageFx, (g.dose - 60) / 160);
    if (g.dose >= 100 && g.state === 'play' && !g.inFinale) g.die('radiation');
  }
  if (g.dose < 40) { g.saidRad50 = false; g.saidRad80 = false; }
}

/** Pro Frame (Kapitel 4): Verfolgung, Fernzugriff, Strahlung, verzögertes Finale. */
export function tick(g, dt) {
  const f = g.flags, p = g.player;
  g.dosState = null;
  if (ch(g) !== 4) { g.dose = 0; return; }
  if (p.floor === 0 && (g.ringCrew || []).some((e) => e.state === 'chase')) g.crewChase = true;
  const live = g.state === 'play' && !g.inFinale;
  // Nach dem Einfahren zieht der Fernzugriff die Stäbe wieder heraus
  if (f.rodsSet && !f.rodsPulled && live) {
    g.pullT = (g.pullT || 0) + dt;
    if (g.pullT > 5 && !g.cur && !g.dq.length) {
      f.rodsPulled = true;
      g.dialogue('rodsPulled');
      g.audio.play('clank');
      g.audio.play('denied', { delay: 0.5 });
      g.rig.shake(0.3);
      g.mission.evaluate();
      g.autosave();
    }
  }
  if (f.rodsPulled && !f.dec_relay && live) {
    f.loadCreep = Math.min(60, (f.loadCreep || 0) + dt * 0.4);
    if (!f.relayOpen) {
      g.relayT = (g.relayT || 0) + dt;
      if (g.relayT > 16 && !g.cur && !g.dq.length) {
        f.relayOpen = true;
        g.dialogue('relayOpen');
        g.audio.play('granted');
        g.mission.evaluate();
        g.autosave();
      }
    }
  }
  if (live) radiation(g, dt);
  if (p.floor === 4 && g.hasItem('dosimeter')) g.dosState = { dose: g.dose || 0, rate: g.radRate || 0 };
  if (f.dec_core && !f.ch4Done && live) {
    g.ch4FinaleT = (g.ch4FinaleT ?? 10) - dt;
    if (g.ch4FinaleT <= 0 && !g.dq.length && !g.cur) startFinale(g);
  }
}

/** Stabtiefen für die Anzeige in der Kernkammer. */
function rodDepths(f) {
  if (f.dec_core === 'truth' || f.dec_core === 'contain') return [4, 4, 4, 4, 4];
  if (f.rodsSet && (!f.rodsPulled || f.dec_relay)) return f.rodsD || [3, 2, 1, 2, 4];
  return [0, 0, 1, 0, 0];
}

/** Effekte: Glühen am Reaktor, Keile, Kernsäule, Stäbe, Leitung K, Relais. */
export function attach(g) {
  const e4 = g.world.ch4e, h = g.world.ch4;
  g.ringCrew = g.entities.filter((e) => e.spec.type === 'ringcrew');
  g.world.anim.push((t, pulse, dt = 0) => {
    const f = g.flags, c = ch(g), load = c >= 4 ? g.mission.m4.load() : 0;
    if (e4) {
      e4.wedges.visible = c >= 4;
      const hot = c === 4 && !f.dec_relay ? Math.max(0, (load - 100) / 240) : 0;
      e4.glowMat.emissiveIntensity = hot * (1.6 + Math.sin(t * 4) * 0.6 + pulse);
      e4.light.intensity = hot > 0 ? 1.5 + hot * (4 + Math.sin(t * 4) * 1.5) : 0;
    }
    if (!h) return;
    const off = f.dec_core === 'truth' || f.dec_core === 'contain';
    const k = c < 4 ? 0.6 : off ? 0.06 : 0.45 + load / 110;
    h.coreMat.emissive.setHex(load > 160 ? 0xff7a3a : 0x5ff7e8);
    h.coreMat.emissiveIntensity = k * (0.85 + pulse * 0.7);
    h.coreLight.intensity = off ? 0.3 : k * 4.2;
    h.coreLight.color.setHex(load > 160 ? 0xff8a4a : 0x5ff7e8);
    h.feedMat.emissiveIntensity = (f.dec_core === 'contain' ? 0.02 : f.dec_core === 'awake' ? 3.2 : 1) * (0.55 + pulse * 1.6);
    const d = rodDepths(f);
    h.rods.forEach((r, i) => {
      const want = CORE_Y + 8.3 + (4 - d[i]) * 0.5;
      r.position.y += (want - r.position.y) * Math.min(1, dt * 1.2);
    });
    const r = f.dec_relay;
    h.relayMat.emissive.setHex(r === 'awake' ? 0x2ef0d0 : r === 'truth' ? 0xffa640 : 0xff3030);
    h.relayMat.emissiveIntensity = r === 'contain' ? 0 : 2.4 * (0.55 + 0.45 * Math.abs(Math.sin(t * (r ? 1.2 : 5))));
    h.relayLight.intensity = r === 'contain' ? 0 : 2.6;
    h.relayLight.color.setHex(r === 'awake' ? 0x2ef0d0 : r === 'truth' ? 0xffa640 : 0xff3030);
  });
}

/** Kapitel 4 beginnen: fresh = aus dem Kapitelmenü (Stand nach Kapitel 1 bis 3 wird gesetzt). */
export function start(g, fresh) {
  g.ui.hideTitle();
  if (fresh) {
    g.resetState();
    Object.assign(g.flags, CH1_DONE, CH2_DONE, CH3_DONE);
    for (const [id, n] of [['keycardB', 1], ['repairtool', 1], ['medkit', 2], ['tracker', 1]]) g.inventory.set(id, n);
    g.revealStation();
  }
  g.inFinale = false;
  g.dq = []; g.cur = null; g.ui.subtitle(null);
  g.pullT = 0; g.relayT = 0; g.ch4FinaleT = null; g.dose = 0;
  Object.assign(g.flags, { chapter: 4, shaftOpen: true, deckPressure: true, deckPower: true, tubeOpen: true, ch3Done: true });
  g.mission.lastTitle = null;
  const yaw = -2.28;
  g.player.place(82.6, 0, 66.2, yaw + Math.PI, 0);
  g.player.health = Math.max(g.player.health, 80);
  g.player.o2 = 100;
  g.rig.yaw = yaw; g.rig.pitch = -0.12; g.rig.override = null;
  g.setFloor(0);
  for (const e of g.entities) e.reset?.();
  g.updatePowerVisuals();
  g.state = 'intro';
  g.audio.setMood('deep');
  g.ui.showIntro(INTRO_CARDS, () => {
    const f = g.flags;
    g.beginPlay(false);
    g.dialogue('ch4start');
    if (f.wrenJoined) g.dialogue('ch4wren');
    else if (f.dec_wren === 'awake') g.dialogue('ch4pod');
    else if (f.dec_wren === 'contain') g.dialogue('ch4hangar');
    g.audio.stinger('danger');
    g.autosave();
  });
}

export function startFinale(g) {
  const f = g.flags;
  f.ch4Done = true;
  g.inFinale = true;
  g.finaleT = 0;
  g.finaleEnding = false;
  g.mission.evaluate();
  g.audio.stinger('end');
  g.audio.play('rumble', { vol: 1 });
  g.audio.play('lift', { delay: 2.5 });
  g.dialogue('finale4');
  g.dialogue(f.dec_core === 'contain' ? 'finale4c' : f.dec_core === 'awake' ? 'finale4a' : 'finale4t');
  if (f.wrenJoined) g.dialogue('finale4w');
  g.dialogue('finale4end');
  for (const e of g.entities) e.onFinale?.();
  g.autosave();
}
