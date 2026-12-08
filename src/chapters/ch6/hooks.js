// Kapitel 6 · Ablauf: Stimmen auf allen Kanälen, Spektralanalyse, Probe K-7, Mastlift, Funkkuppel, Antwort, Start und Finale.
import * as THREE from 'three';
import { DOME_Y, SPECTRUM } from './layout.js';
import { INTRO_CARDS } from './story.js';
import { CH1_DONE, CH2_DONE } from '../ch2/hooks.js';
import { CH3_DONE } from '../ch3/hooks.js';
import { CH4_DONE } from '../ch4/hooks.js';
import { CH5_DONE, resetFlares } from '../ch5/hooks.js';
import './entities.js';

const once = (g, flag, dlg) => { if (!g.flags[flag]) { g.flags[flag] = true; g.dialogue(dlg); return true; } return false; };
const ch = (g) => g.flags.chapter || 1;

/** Flag-Stand nach Kapitel 6 (für Direktstarts späterer Kapitel). */
export const CH6_DONE = {
  spectrumSolved: true, quarantineOpen: true, mastOpen: true, domeVisited: true, shadowSeen: true, ch6Done: true, picked_domecard: true, picked_med6: true,
  saidIncoming: true, saidSpectrumHint: true, saidK7Look: true, saidPhase4: true, saidNx7Hint: true, saidHydroRead: true, door_u_relay: true,
  trig_k7Enter: true, trig_labEcho: true, trig_signalEnter: true, trig_domeArrive: true, trig_corrEnter: true, trig_hydroEnter: true, trig_relayEnter: true,
};

export function onEvent(g, ev) {
  const f = g.flags;
  if (ch(g) !== 6) return false;
  switch (ev) {
    case 'talkWren': if (!g.dq.length && !g.cur) g.dialogue('talkWren6'); return true;
    case 'labEcho': g.dialogue('labEcho'); g.audio.play('whisper', { vol: 0.8 }); g.autosave(); return true;
    case 'echoHunt': once(g, 'saidEchoHunt', 'echoHunt'); return true;
    case 'echoTouch': once(g, 'saidEchoTouch', 'echoTouch'); return true;
    case 'echoFlash': once(g, 'saidEchoFlash', 'echoFlash'); return true;
    case 'echoListen': once(g, 'saidEchoListen', 'echoListen'); return true;
    case 'signalEnter':
      g.dialogue('signalEnter');
      if (g.isRead('log_incoming')) once(g, 'saidSpectrumHint', 'spectrumHint');
      g.autosave();
      return true;
    case 'k7Enter': g.dialogue('k7Enter'); g.audio.stinger('discovery'); g.autosave(); return true;
    case 'k7':
      if (f.dec_k7) return true;
      if (!f.saidK7Look) { once(g, 'saidK7Look', 'k7Look'); return true; }
      if (!g.cur && !g.dq.length) g.openDecision('k7');
      return true;
    case 'mastLocked': mastLocked(g); return true;
    case 'corrEnter': g.dialogue('corrEnter'); return true;
    case 'domeArrive':
      f.domeVisited = true;
      g.dialogue('domeArrive');
      g.audio.stinger('discovery');
      g.after(10, () => { f.shadowSeen = true; g.dialogue('shadowPass'); g.audio.play('whale', { vol: 1 }); });
      g.autosave();
      return true;
    case 'hydroEnter': g.dialogue('hydroEnter'); return true;
    case 'relayEnter': g.dialogue('relayEnter'); g.autosave(); return true;
    default: return false;
  }
}

/* ---------------------------------------------------------------- Mastlift */
function mastLocked(g) {
  const f = g.flags;
  if (f.mastOpen) return;
  if (!g.hasItem('domecard')) {
    g.audio.play('locked');
    g.ui.notify('Kuppelfreigabe erforderlich.');
    if (!g.dq.length && !g.cur) g.dialogue('mastLocked');
    return;
  }
  if (!f.dec_k7) {
    g.audio.play('locked');
    if (!g.dq.length && !g.cur) g.dialogue('mastK7');
    return;
  }
  f.mastOpen = true;
  g.player.reachT = 0.6;
  g.audio.play('granted');
  g.dialogue('mastOpen');
  g.mission.evaluate();
  g.autosave();
}

/* ---------------------------------------------------------------- Spektralanalyse */
function spectrum(g) {
  const f = g.flags;
  g.ui.puzzle('spectrum', {
    target: SPECTRUM.target, names: SPECTRUM.names, units: SPECTRUM.units, message: SPECTRUM.message,
    onSolve: () => {
      f.spectrumSolved = true;
      f.quarantineOpen = true;
      g.readSet.add('note_haleDecoded');
      if (!g.logs.includes('note_haleDecoded')) g.logs.push('note_haleDecoded');
      g.audio.stinger('discovery');
      g.ui.notify('Hales Nachricht im Logbuch gespeichert. Code Relaiskammer: 4197', 'item');
      g.dialogue('spectrumSolved');
      g.after(1, () => g.audio.play('radio_on'));
      g.mission.evaluate();
      g.autosave();
    },
  });
}

/* ---------------------------------------------------------------- Terminals */
export function readEntry(g, en) {
  if (en.onRead === 'incomingRead' && once(g, 'saidIncoming', 'incomingRead')) g.autosave();
  if (en.onRead === 'hydroRead') once(g, 'saidHydroRead', 'hydroRead');
  if (en.onRead === 'phase4Read' && once(g, 'saidPhase4', 'phase4Read')) { g.after(3, () => once(g, 'saidNx7Hint', 'nx7Hint')); g.autosave(); }
}

export function noteRead() {}

export function terminalAction(g, action) {
  if (action.id === 'spectrum') {
    if (!g.mission.actionEnabled('spectrum')) return true;
    g.ui.closePanel(true);
    spectrum(g);
    return true;
  }
  if (action.id === 'decideReply') {
    if (!g.mission.actionEnabled('decideReply')) return true;
    g.ui.closePanel(true);
    g.openDecision('reply');
    return true;
  }
  return false;
}

/** Wendet eine Entscheidung an (key: k7 | reply, opt: truth | contain | awake). */
export function decide(g, key, opt) {
  const f = g.flags;
  if (f['dec_' + key]) return;
  f['dec_' + key] = opt;
  f['tend_' + opt] = (f['tend_' + opt] || 0) + 1;
  g.dialogue(`dec6${key === 'k7' ? 'k' : 'r'}_${opt}`);
  g.audio.play('granted');
  if (key === 'k7') {
    if (opt === 'truth') { g.addItem('k7sample'); g.ui.notify('Probe K-7 versiegelt und eingepackt.', 'item'); g.audio.play('clank', { delay: 0.5 }); }
    if (opt === 'contain') { g.audio.play('rumble', { vol: 0.6 }); g.audio.play('shatter', { delay: 1.2 }); g.rig.shake(0.3); g.flashFx(0.4); }
    if (opt === 'awake') { g.audio.signalPulse(1); g.audio.play('croon', { vol: 0.9, delay: 0.8 }); g.flashFx(0.5); }
  } else {
    if (opt === 'truth') { g.ui.notify('Breitbandsendung: alle Protokolle, alle Frequenzen.', 'item'); g.audio.play('radio_on', { delay: 0.4 }); }
    if (opt === 'contain') { g.audio.play('zap', { vol: 1, delay: 0.6 }); g.audio.play('shock', { delay: 1.1 }); g.rig.shake(0.4); g.flashFx(0.6); }
    if (opt === 'awake') { g.audio.signalPulse(1); g.audio.play('croon', { vol: 1, delay: 1.2 }); }
    g.ch6FinaleT = 11;
  }
  for (const e of g.entities) e.onDecision?.(key, opt);
  g.mission.evaluate();
  g.autosave();
}

/* ---------------------------------------------------------------- Ablauf */
/** Pro Frame: jagende Echos (Musik, Gefahr) und das verzögerte Finale. */
export function tick(g, dt) {
  const f = g.flags, p = g.player;
  if (ch(g) !== 6) return;
  if ((g.echoes || []).some((e) => e.state === 'hunt' && e.floor === p.floor)) g.crewChase = true;
  const live = g.state === 'play' && !g.inFinale;
  if (f.dec_reply && !f.ch6Done && live) {
    g.ch6FinaleT = (g.ch6FinaleT ?? 10) - dt;
    if (g.ch6FinaleT <= 0 && !g.dq.length && !g.cur) startFinale(g);
  }
}

/** Effekte: Sendestufen von NX-7, Relaisleuchte, der Schatten vor der Kuppel. */
export function attach(g) {
  const h = g.world.ch6;
  g.echoes = g.entities.filter((e) => e.spec.type === 'echo');
  if (!h) return;
  const v = new THREE.Vector3();
  g.world.anim.push((t, pulse) => {
    const f = g.flags, d = f.dec_reply, c6 = ch(g) === 6;
    const dead = d === 'contain';
    h.txMat.emissiveIntensity = dead ? 0.02 : d === 'awake' ? 2.4 + pulse * 4 : d === 'truth' ? 2.2 : (c6 ? 1.2 : 0.5) + pulse * 2.2;
    h.txMat.emissive.setHex(d === 'truth' ? 0xfff0c0 : 0x6ff4ff);
    h.txLight.intensity = dead ? 0 : (d === 'awake' ? 8 : 4) * (0.6 + pulse * 0.7);
    h.relayLight.intensity = c6 && !d ? 1.2 + Math.abs(Math.sin(t * 2.2)) * 2 : 0.4;
    // Der Schatten zieht nur in Kapitel 6 an der Kuppel vorbei, erst nach der Ankunft
    const s = h.shadow;
    s.visible = c6 && !!f.shadowSeen;
    if (!s.visible) { h.shadowLight.intensity = 0; return; }
    let x, z, vx, vz;
    if (f.ch6Done && d !== 'contain') {
      // Finale: Es hält vor dem Nordfenster an
      x = 74; z = 19.5; vx = -1; vz = 0;
    } else {
      const k = t * 0.07, a = Math.PI + Math.sin(k) * 1.55, da = Math.cos(k) * 1.55 * 0.07;
      x = 74 + Math.sin(a) * 26; z = 37 + Math.cos(a) * 17;
      vx = Math.cos(a) * 26 * da; vz = -Math.sin(a) * 17 * da;
    }
    v.set(x, DOME_Y + 4.5 + Math.sin(t * 0.4) * 1.2, z);
    s.position.lerp(v, s.userData.placed ? 0.03 : 1);
    s.userData.placed = true;
    const want = Math.atan2(vz, -vx);
    s.rotation.y += Math.atan2(Math.sin(want - s.rotation.y), Math.cos(want - s.rotation.y)) * 0.03;
    s.rotation.z = Math.sin(t * 0.9) * 0.05;
    h.shadowGlow.emissiveIntensity = 1.5 + pulse * 4;
    h.shadowLight.pos.set(s.position.x, s.position.y + 3.5, s.position.z);
    h.shadowLight.intensity = 5 + pulse * 6;
  });
}

/** Kapitel 6 beginnen: fresh = aus dem Kapitelmenü (Stand nach Kapitel 1 bis 5 wird gesetzt). */
export function start(g, fresh) {
  g.ui.hideTitle();
  if (fresh) {
    g.resetState();
    Object.assign(g.flags, CH1_DONE, CH2_DONE, CH3_DONE, CH4_DONE, CH5_DONE);
    for (const [id, n] of [['keycardB', 1], ['repairtool', 1], ['medkit', 2], ['tracker', 1], ['dosimeter', 1], ['corecard', 1], ['badge', 1], ['flare', 2]]) g.inventory.set(id, n);
    g.revealStation();
  }
  g.inFinale = false;
  g.dq = []; g.cur = null; g.ui.subtitle(null);
  g.ch6FinaleT = null; g.ch5FinaleT = null; g.blastT = null; g.cageT = null; g.ch4FinaleT = null; g.dose = 0;
  resetFlares(g);
  Object.assign(g.flags, { chapter: 6, shaftOpen: true, deckPressure: true, deckPower: true, tubeOpen: true, ch3Done: true, ch4Done: true, ch5Done: true, coreShaftOpen: true, cageReady: true, membraneOpen: true });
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
    g.dialogue('ch6start');
    g.after(9, () => g.dialogue(f.wrenJoined ? 'ch6wren' : 'ch6alone'));
    g.audio.stinger('danger');
    g.autosave();
  });
}

export function startFinale(g) {
  const f = g.flags;
  f.ch6Done = true;
  g.inFinale = true;
  g.finaleT = 0;
  g.finaleEnding = false;
  g.mission.evaluate();
  g.audio.stinger('end');
  g.audio.play('whale', { vol: 1 });
  g.dialogue('finale6');
  g.dialogue(f.dec_reply === 'contain' ? 'finale6c' : f.dec_reply === 'awake' ? 'finale6a' : 'finale6t');
  if (f.dec_k7 === 'truth') g.dialogue('finale6k');
  if (f.wrenJoined) g.dialogue('finale6w');
  g.dialogue('finale6end');
  for (const e of g.entities) e.onFinale?.();
  g.autosave();
}
