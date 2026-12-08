// Kapitel 7 · Ablauf: Glasfaser, biometrische Tür, Labor Null, Dr. Keller, Akte 32, Synthesehalle, Synthese 32, Start und Finale.
import { NUTRIENT } from './layout.js';
import { INTRO_CARDS } from './story.js';
import { CH1_DONE, CH2_DONE } from '../ch2/hooks.js';
import { CH3_DONE } from '../ch3/hooks.js';
import { CH4_DONE } from '../ch4/hooks.js';
import { CH5_DONE, resetFlares } from '../ch5/hooks.js';
import { CH6_DONE } from '../ch6/hooks.js';
import './entities.js';

const once = (g, flag, dlg) => { if (!g.flags[flag]) { g.flags[flag] = true; g.dialogue(dlg); return true; } return false; };
const ch = (g) => g.flags.chapter || 1;
const idle = (g) => !g.dq.length && !g.cur;

/** Flag-Stand nach Kapitel 7 (für Direktstarts späterer Kapitel). */
export const CH7_DONE = {
  shaft0Open: true, lab0Visited: true, metKeller: true, kellerCard: true, kellerOpen: true, p32Seen: true, synthOpen: true, synthVisited: true,
  nutrientSolved: true, ch7Done: true, saidFiber: true, saidP32: true, saidTankLook: true, saidKellerTell: true,
  trig_shaft0Enter: true, trig_secEnter7: true, trig_lab0Arrive: true, trig_deconEnter: true, trig_hallEnter: true, trig_cell32: true,
  trig_archiveEnter: true, trig_controlEnter: true, trig_synthEnter: true, picked_med7: true,
};

export function onEvent(g, ev) {
  const f = g.flags;
  if (ch(g) !== 7) return false;
  switch (ev) {
    case 'talkWren': if (idle(g)) g.dialogue('talkWren7'); return true;
    case 'secEnter7': if (g.isRead('log_fiber')) g.dialogue('secEnter7'); else f.trig_secEnter7 = false; return true;
    case 'shaft0Door': shaft0Door(g); return true;
    case 'shaft0Enter': g.dialogue('shaft0Enter'); return true;
    case 'lab0Arrive':
      f.lab0Visited = true;
      g.dialogue('lab0Arrive');
      g.audio.stinger('discovery');
      g.autosave();
      return true;
    case 'deconEnter': g.dialogue('deconEnter'); return true;
    case 'laserHit':
      once(g, 'saidLaserHit', 'laserHit');
      raiseAlarm(g);
      return true;
    case 'hallEnter':
      g.dialogue('hallEnter');
      g.after(7, () => once(g, 'saidCellsLook', 'cellsLook'));
      g.autosave();
      return true;
    case 'cell32': g.dialogue('cell32'); g.audio.stinger('discovery'); g.autosave(); return true;
    case 'controlEnter': return true;
    case 'kellerDoor':
      if (f.kellerOpen || f.dec_keller === 'contain') return true;
      f.kellerOpen = true;
      g.dialogue('kellerDoor');
      g.audio.play('granted', { delay: 3.5 });
      g.mission.evaluate();
      return true;
    case 'talkKeller': talkKeller(g); return true;
    case 'abbildFirst': once(g, 'saidAbbildFirst', 'abbildFirst'); return true;
    case 'abbildHunt': once(g, 'saidAbbildHunt', 'abbildHunt'); return true;
    case 'abbildFlash': once(g, 'saidAbbildFlash', 'abbildFlash'); return true;
    case 'abbildTouch': once(g, 'saidAbbildTouch', 'abbildTouch'); return true;
    case 'abbildListen': once(g, 'saidAbbildListen', 'abbildListen'); return true;
    case 'synthDoor': if (idle(g)) g.dialogue('synthDoor'); return true;
    case 'synthEnter':
      f.synthVisited = true;
      g.dialogue('synthEnter');
      g.audio.stinger('danger');
      g.autosave();
      return true;
    case 'tank':
      if (f.dec_mirror) return true;
      if (!f.saidTankLook) { once(g, 'saidTankLook', 'tankLook'); g.after(1, () => g.mission.evaluate()); return true; }
      if (!f.nutrientSolved) { if (idle(g)) g.dialogue('nutrientHint'); return true; }
      if (idle(g)) g.openDecision('mirror');
      return true;
    default: return false;
  }
}

/* ---------------------------------------------------------------- Biometrische Tür */
function shaft0Door(g) {
  const f = g.flags;
  if (f.shaft0Open) return;
  if (!g.isRead('log_fiber')) { if (idle(g)) g.dialogue('shaft0Early'); return; }
  f.shaft0Open = true;
  g.player.reachT = 0.6;
  g.audio.play('granted', { delay: 0.3 });
  g.audio.play('glitch', { delay: 1.0, vol: 0.6 });
  g.dialogue('shaft0Door');
  g.audio.stinger('discovery');
  g.mission.evaluate();
  g.autosave();
}

/** Alarm in Labor Null: Sirene und Abbilder, die dem Alarm folgen. */
function raiseAlarm(g) {
  const p = g.player;
  g.alert(p.pos, null);
  g.alarmLoop = g.alarmLoop || g.audio.loop('alarm', null, 0.5);
}

/* ---------------------------------------------------------------- Dr. Keller */
function talkKeller(g) {
  const f = g.flags;
  if (!idle(g)) return;
  if (!f.metKeller) {
    f.metKeller = true;
    g.dialogue('talkKeller');
    g.after(9, () => {
      f.kellerCard = true;
      g.addItem('kellercard');
      g.audio.play('pickup');
      g.ui.notify('Konsortiumskarte K. Keller erhalten.', 'item');
      g.mission.evaluate();
      g.autosave();
    });
    g.mission.evaluate();
    return;
  }
  if (!g.isRead('log_p32')) { g.dialogue('talkKellerWait'); return; }
  if (!f.dec_keller) {
    if (!f.saidKellerTell) { f.saidKellerTell = true; g.dialogue('talkKellerTell'); g.ch7Pending = 'keller'; }
    else g.openDecision('keller');
    return;
  }
  g.dialogue({ truth: 'kellerAfterT', contain: 'kellerAfterC', awake: 'kellerAfterA' }[f.dec_keller]);
}

/* ---------------------------------------------------------------- Nährlösung */
function nutrient(g) {
  const f = g.flags;
  g.ui.puzzle('nutrient', {
    caps: NUTRIENT.caps, start: NUTRIENT.start, goal: NUTRIENT.goal, names: NUTRIENT.names,
    onSolve: () => {
      f.nutrientSolved = true;
      g.audio.play('bubble', { vol: 0.9 });
      g.audio.play('gasp', { delay: 2.2, vol: 0.8 });
      g.dialogue('nutrientSolved');
      g.mission.evaluate();
      g.autosave();
    },
  });
}

/* ---------------------------------------------------------------- Terminals */
export function readEntry(g, en) {
  if (en.onRead === 'fiberRead' && once(g, 'saidFiber', 'fiberRead')) { g.mission.evaluate(); g.autosave(); }
  if (en.onRead === 'p32Read') {
    if (once(g, 'saidP32', 'p32Read')) g.audio.stinger('discovery');
    if (!g.flags.p32Seen) { g.flags.p32Seen = true; g.after(14, () => g.audio.play('groan', { vol: 0.6 })); }
    g.mission.evaluate();
    g.autosave();
  }
}

export function noteRead(g, id) {
  if (id === 'ferreiraWarn' && ch(g) === 7) once(g, 'saidFerreiraWarn', 'ferreiraWarnRead');
}

export function terminalAction(g, action) {
  if (action.id === 'nutrient') {
    if (!g.mission.actionEnabled('nutrient')) return true;
    g.ui.closePanel(true);
    nutrient(g);
    return true;
  }
  if (action.id === 'decideMirror') {
    if (!g.mission.actionEnabled('decideMirror')) return true;
    g.ui.closePanel(true);
    g.openDecision('mirror');
    return true;
  }
  return false;
}

/** Wendet eine Entscheidung an (key: keller | mirror, opt: truth | contain | awake). */
export function decide(g, key, opt) {
  const f = g.flags;
  if (f['dec_' + key]) return;
  f['dec_' + key] = opt;
  f['tend_' + opt] = (f['tend_' + opt] || 0) + 1;
  g.dialogue(`dec7${key === 'keller' ? 'k' : 'm'}_${opt}`);
  g.audio.play('granted');
  if (key === 'keller') {
    f.synthOpen = true;
    if (opt === 'truth') { g.addItem('testimony'); g.ui.notify('Aussage Dr. Keller aufgezeichnet.', 'item'); g.audio.play('radio_on', { delay: 0.6 }); }
    if (opt === 'contain') { g.audio.play('clunk', { delay: 1.5 }); }
    if (opt === 'awake') { g.audio.signalPulse(1); g.audio.play('croon', { vol: 0.7, delay: 2.5 }); }
    g.after(8, () => { g.dialogue('synthOpen'); g.audio.play('clank'); g.mission.evaluate(); });
  } else {
    if (opt === 'truth') { g.ui.notify('Synthese 32: Messdaten im Datenspeicher.', 'item'); g.audio.play('powerup', { delay: 0.5 }); }
    if (opt === 'contain') { g.audio.play('bubble', { vol: 1, delay: 0.4 }); g.audio.play('groan', { delay: 2, vol: 0.6 }); }
    if (opt === 'awake') { g.audio.play('airlock', { vol: 0.7, delay: 0.3 }); g.audio.signalPulse(1); g.audio.play('croon', { vol: 0.9, delay: 3 }); }
    g.ch7FinaleT = 11;
  }
  for (const e of g.entities) e.onDecision?.(key, opt);
  g.mission.evaluate();
  g.autosave();
}

/* ---------------------------------------------------------------- Ablauf */
/** Pro Frame: jagende Abbilder, Alarmhinweis, verzögerte Entscheidung, Leitstand verriegeln, Finale. */
export function tick(g, dt) {
  const f = g.flags, p = g.player;
  if (ch(g) !== 7) return;
  if ((g.abbilder || []).some((e) => e.state === 'hunt' && e.floor === p.floor)) g.crewChase = true;
  const live = g.state === 'play' && !g.inFinale;
  if (live && g.alerted && p.floor === 7) once(g, 'saidAlarm7', 'alarm7');
  if (live && g.ch7Pending && idle(g)) { const k = g.ch7Pending; g.ch7Pending = null; if (!f['dec_' + k]) g.openDecision(k); }
  // Eingeschlossen: Der Leitstand verriegelt, sobald Sera ihn verlassen hat
  if (f.dec_keller === 'contain' && f.kellerOpen && p.floor === 7 && p.pos.z > 107) f.kellerOpen = false;
  if (f.dec_mirror && !f.ch7Done && live) {
    g.ch7FinaleT = (g.ch7FinaleT ?? 10) - dt;
    if (g.ch7FinaleT <= 0 && idle(g)) startFinale(g);
  }
}

/** Effekte: Licht am Kühlkanal. */
export function attach(g) {
  const h = g.world.ch7;
  g.abbilder = g.entities.filter((e) => e.spec.type === 'abbild');
  if (!h) return;
  g.world.anim.push((t, pulse) => {
    const f = g.flags;
    h.hatchLight.intensity = (ch(g) >= 7 ? 1 : 0.3) * (0.8 + pulse * 2.2) * (f.ch7Done ? 2 : 1);
  });
}

/** Kapitel 7 beginnen: fresh = aus dem Kapitelmenü (Stand nach Kapitel 1 bis 6 wird gesetzt). */
export function start(g, fresh) {
  g.ui.hideTitle();
  if (fresh) {
    g.resetState();
    Object.assign(g.flags, CH1_DONE, CH2_DONE, CH3_DONE, CH4_DONE, CH5_DONE, CH6_DONE);
    for (const [id, n] of [['keycardB', 1], ['repairtool', 1], ['medkit', 2], ['tracker', 1], ['dosimeter', 1], ['corecard', 1], ['badge', 1], ['flare', 2], ['domecard', 1]]) g.inventory.set(id, n);
    g.revealStation();
  }
  g.inFinale = false;
  g.dq = []; g.cur = null; g.ui.subtitle(null);
  g.ch7FinaleT = null; g.ch7Pending = null; g.ch6FinaleT = null; g.ch5FinaleT = null; g.blastT = null; g.cageT = null; g.ch4FinaleT = null; g.dose = 0;
  resetFlares(g);
  Object.assign(g.flags, {
    chapter: 7, shaftOpen: true, deckPressure: true, deckPower: true, tubeOpen: true, ch3Done: true, ch4Done: true, ch5Done: true, ch6Done: true,
    coreShaftOpen: true, cageReady: true, membraneOpen: true, mastOpen: true, quarantineOpen: true, saidSpotted: true,
  });
  g.mission.lastTitle = null;
  const yaw = 0, x = 77.5, z = 65.4;
  g.player.place(x, 0, z, yaw + Math.PI, 0);
  g.player.health = Math.max(g.player.health, 80);
  g.player.o2 = 100;
  g.rig.yaw = yaw; g.rig.pitch = -0.08; g.rig.override = null;
  g.setFloor(0);
  for (const e of g.entities) e.reset?.();
  g.updatePowerVisuals();
  g.state = 'intro';
  g.audio.setMood('explore');
  g.ui.showIntro(INTRO_CARDS, () => {
    const f = g.flags;
    g.beginPlay(false);
    g.audio.play('radio_on');
    g.dialogue('ch7start');
    g.after(10, () => g.dialogue(f.wrenJoined ? 'ch7wren' : 'ch7alone'));
    g.autosave();
  });
}

export function startFinale(g) {
  const f = g.flags;
  f.ch7Done = true;
  g.inFinale = true;
  g.finaleT = 0;
  g.finaleEnding = false;
  g.mission.evaluate();
  g.audio.stinger('end');
  g.audio.play('radio_on', { vol: 1 });
  g.dialogue('finale7');
  g.dialogue('finale7v');
  g.dialogue(f.dec_mirror === 'contain' ? 'finale7c' : f.dec_mirror === 'awake' ? 'finale7a' : 'finale7t');
  g.dialogue('finale7k');
  if (f.wrenJoined) g.dialogue('finale7w');
  g.dialogue('finale7end');
  g.after(9, () => { g.audio.play('rumble', { vol: 1 }); g.audio.play('bubble', { vol: 0.8, delay: 0.6 }); g.rig.shake(0.4); });
  for (const e of g.entities) e.onFinale?.();
  g.autosave();
}
