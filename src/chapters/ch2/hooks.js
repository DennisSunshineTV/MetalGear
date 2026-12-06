// Kapitel 2 · Ablauf: Ereignisse, Terminalaktionen, Entscheidungen und ihre Folgen, Effekte im Unterdeck, Start und Finale.
import { UNDER_Y } from './layout.js';
import { DECISIONS, TENDENCIES, INTRO_CARDS } from './story.js';

/** Stand nach Kapitel 1, falls Kapitel 2 direkt aus dem Kapitelmenü gestartet wird. */
export const CH1_DONE = {
  airlockNear: true, airlockPowered: true, airlockDry: true, enteredStation: true, readInfo: true, codeHint: true,
  readDirective: true, camerasRead: true, camB1Off: true, door_security: true, door_labCorr: true, door_energy: true,
  triedEnergyDoor: true, auxPower: true, mainPower: true, cavesVisited: true, fieldPowered: true,
  frag1: true, frag2: true, frag3: true, signalSolved: true, mapAll: true, saidAirlockDead: true,
  picked_keycardB: true, picked_tool: true, picked_cell1: true, picked_cell2: true,
  trig_leviathan: true, trig_airlockNear: true, trig_controlRoom: true, trig_labCorr: true, trig_quarantine: true,
  trig_energyEnter: true, trig_caves: true, trig_driftling: true, trig_resonance: true,
};

/** Stand nach Kapitel 2 (ohne Entscheidungen), falls Kapitel 3 direkt gestartet wird. */
export const CH2_DONE = {
  shaftOpen: true, deckVisited: true, ballastVisited: true, deckPressure: true, deckPower: true, moonpoolVisited: true,
  term_archive: true, mila: true, read_note_mila: true, saidShaftLocked: true, saidPressureDoor: true, saidNx7: true,
  saidHydroRead: true, ch2Done: true,
  trig_deckArrive: true, trig_crewEnter: true, trig_hydroEnter: true, trig_breachNear: true, trig_ballastEnter: true,
  trig_pressureDoorNear: true, trig_moonpoolEnter: true,
};

const once = (g, flag, dlg) => { if (!g.flags[flag]) { g.flags[flag] = true; g.dialogue(dlg); return true; } return false; };

export function onEvent(g, ev) {
  const f = g.flags;
  switch (ev) {
    case 'deckArrive':
      f.deckVisited = true;
      g.dialogue('deckArrive');
      g.audio.stinger('discovery');
      g.autosave();
      return true;
    case 'crewEnter': g.dialogue('crewEnter'); return true;
    case 'hydroEnter': g.dialogue('hydroEnter'); return true;
    case 'breachNear': if (!f.breachSealed) g.dialogue('breachNear'); return true;
    case 'ballastEnter': f.ballastVisited = true; g.dialogue('ballastEnter'); g.autosave(); return true;
    case 'pressureDoorNear': if (!f.deckPressure) once(g, 'saidPressureDoor', 'pressureDoor'); return true;
    case 'pressureDoor': once(g, 'saidPressureDoor', 'pressureDoor'); return true;
    case 'moonpoolEnter':
      f.moonpoolVisited = true;
      g.dialogue('moonpool');
      g.audio.stinger('discovery');
      g.autosave();
      return true;
    case 'shaftLocked': once(g, 'saidShaftLocked', 'shaftLocked'); return true;
    case 'unlock_archive': g.dialogue('archiveOpen'); return true;
    case 'breachHurt': once(g, 'saidBreachHurt', 'breachHurt'); return true;
    default: return false;
  }
}

export function readEntry(g, en) {
  if (en.onRead === 'nx7') once(g, 'saidNx7', 'nx7');
  if (en.onRead === 'hydroRead') once(g, 'saidHydroRead', 'hydroRead');
}

export function noteRead(g, id) {
  if (id === 'mila') once(g, 'mila', 'mila');
}

export function terminalAction(g, action) {
  const m = g.mission;
  switch (action.id) {
    case 'decide1':
    case 'decide2':
      if (!m.actionEnabled(action.id)) return true;
      g.ui.closePanel(true);
      g.openDecision(action.id === 'decide1' ? 'archive' : 'biofilm');
      return true;
    case 'ballast':
      if (!m.actionEnabled('ballast')) return true;
      g.ui.closePanel(true);
      g.ui.puzzle('ballast', { start: m.m2.ballastStart(), onSolve: () => pressureFixed(g) });
      return true;
    case 'sonar':
      if (!m.actionEnabled('sonar')) return true;
      g.ui.closePanel();
      startFinale(g);
      return true;
    default: return false;
  }
}

function pressureFixed(g) {
  const f = g.flags;
  f.deckPressure = true;
  f.deckPower = true;
  g.audio.play('powerup');
  g.audio.stinger('discovery');
  g.rig.shake(0.3);
  g.updatePowerVisuals();
  g.after(1.4, () => g.dialogue('pressureFixed'));
  g.mission.evaluate();
  g.autosave();
}

/** Wendet eine Entscheidung an (key: archive | biofilm, opt: truth | contain | awake). */
export function decide(g, key, opt) {
  const f = g.flags;
  if (f['dec_' + key]) return;
  f['dec_' + key] = opt;
  f['tend_' + opt] = (f['tend_' + opt] || 0) + 1;
  g.dialogue(`dec${key === 'archive' ? 1 : 2}_${opt}`);
  g.audio.play('granted');
  if (key === 'archive') {
    if (opt === 'truth') g.ui.notify('Archiv über die Notfrequenz gesendet.', 'item');
    if (opt === 'contain') g.ui.notify('Projekt NX-7 gelöscht und gesperrt.', 'item');
    if (opt === 'awake') { g.ui.notify('Archivdaten auf deinen Datenspeicher kopiert.', 'item'); g.audio.signalPulse(0.9); }
  } else {
    if (opt === 'truth') { g.addItem('biosample'); g.ui.notify('Biofilmprobe gesichert.', 'item'); g.audio.play('pickup'); }
    if (opt === 'contain') { g.audio.play('zap', { vol: 0.8 }); g.audio.play('rumble', { vol: 0.5, delay: 0.3 }); g.rig.shake(0.25); g.flashFx(0.25); }
    if (opt === 'awake') g.audio.signalPulse(1);
  }
  g.mission.evaluate();
  g.autosave();
}

export function tendency(flags) {
  const ks = Object.keys(TENDENCIES), n = ks.map((k) => flags['tend_' + k] || 0), max = Math.max(...n);
  if (max === 0) return null;
  const top = ks.filter((k, i) => n[i] === max);
  return top.length === 1 ? { id: top[0], ...TENDENCIES[top[0]] } : { id: 'mixed', name: 'Unentschieden', ending: 'offen' };
}

export function decisionSummary(flags) {
  return Object.entries(DECISIONS).filter(([k]) => flags['dec_' + k]).map(([k, d]) => {
    const o = d.options.find((x) => x.id === flags['dec_' + k]);
    return { title: d.title, label: o ? o.label : '', tend: TENDENCIES[flags['dec_' + k]]?.name || '' };
  });
}

/** Animationen im Unterdeck: Biofilm pulsiert im Takt des Signals, das Mondbecken schimmert. */
export function attach(g) {
  const h = g.world.ch2;
  if (!h) return;
  g.world.anim.push((t, pulse) => {
    const f = g.flags, d = f.dec_biofilm;
    const k = d === 'contain' ? 0 : d === 'awake' ? 1.8 : 1;
    for (const m of h.bio) m.emissiveIntensity = k * (0.8 + pulse * 1.7);
    h.bioLights.forEach((a, i) => { a.intensity = k * (i ? 2.2 : 3.2) * (0.65 + pulse * 0.9); });
    if (h.water) {
      h.water.position.y = UNDER_Y - 0.7 + Math.sin(t * 0.7) * 0.025;
      h.water.material.emissiveIntensity = 0.45 + pulse * 0.6 + (f.ch2Done ? 0.6 : 0);
    }
    const surge = g.inFinale && f.chapter === 2 ? 7 + Math.sin(t * 9) * 3 : 0;
    if (h.poolLight) h.poolLight.intensity = 7 + pulse * 7 + surge;
  });
}

/** Kapitel 2 beginnen: fresh = aus dem Kapitelmenü (Stand nach Kapitel 1 wird gesetzt). */
export function start(g, fresh) {
  g.ui.hideTitle();
  if (fresh) {
    g.resetState();
    Object.assign(g.flags, CH1_DONE);
    for (const [id, n] of [['keycardB', 1], ['repairtool', 1], ['medkit', 1]]) g.inventory.set(id, n);
    g.revealStation();
  }
  g.inFinale = false;
  g.dq = []; g.cur = null; g.ui.subtitle(null);
  g.flags.chapter = 2;
  g.flags.shaftOpen = true;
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
    g.beginPlay(false);
    g.dialogue('ch2start');
    g.audio.stinger('discovery');
    g.autosave();
  });
}

export function startFinale(g) {
  const f = g.flags;
  f.ch2Done = true;
  g.inFinale = true;
  g.finaleT = 0;
  g.finaleEnding = false;
  g.mission.evaluate();
  g.audio.stinger('end');
  g.audio.play('rumble', { vol: 1 });
  g.audio.play('whale', { vol: 0.8, delay: 4 });
  g.dialogue('finale2');
  g.autosave();
}
