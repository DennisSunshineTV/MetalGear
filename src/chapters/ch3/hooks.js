// Kapitel 3 · Ablauf: Nereus, Tracker, Notstrom, Peilung, Entscheidungen, Kapselstart, Start und Finale.
import { HAB_Y, CREW_IDS, MAP_VIEW3, PODS_AT } from './layout.js';
import { INTRO_CARDS } from './story.js';
import { POWER } from './mission.js';
import { UNDER_Y } from '../ch2/layout.js';
import { CH1_DONE, CH2_DONE } from '../ch2/hooks.js';

/** Stand nach Kapitel 3 (ohne Entscheidungen), falls Kapitel 4 direkt gestartet wird. */
export const CH3_DONE = {
  nereusChecked: true, tubeOpen: true, habVisited: true, habPowerSet: true, habMed: true, habDoors: true, habRadio: true, habBattery: true,
  picked_battery: true, found_okafor: true, found_larsen: true, found_mbeki: true, found_brandt: true, found_castell: true,
  read_note_wrenDiary: true, radioSolved: true, podsOpen: true, ch3Done: true, saidCrewThree: true, saidAllFound: true, saidMedRead: true, saidWrenDiary: true,
  trig_habArrive: true, trig_messEnter: true, trig_quartersEnter: true, trig_recEnter: true, trig_medEnter: true, trig_techEnter: true, trig_coldEnter: true, trig_podsEnter: true,
};

const once = (g, flag, dlg) => { if (!g.flags[flag]) { g.flags[flag] = true; g.dialogue(dlg); return true; } return false; };
const found = (f) => CREW_IDS.filter((id) => f['found_' + id]).length;

export function onEvent(g, ev) {
  const f = g.flags;
  switch (ev) {
    case 'nereus': nereus(g); return true;
    case 'tubeLocked': once(g, 'saidTubeLocked', 'tubeLocked'); return true;
    case 'habArrive':
      f.habVisited = true;
      g.dialogue('habArrive');
      g.audio.stinger('discovery');
      g.autosave();
      return true;
    case 'messEnter': if (!f.found_okafor) g.dialogue('messEnter'); return true;
    case 'quartersEnter': if (!f.found_castell && f.dec_crew !== 'contain') g.dialogue('quartersEnter'); return true;
    case 'recEnter': if (!f.podsOpen) g.dialogue('recEnter'); return true;
    case 'medEnter': return true;
    case 'techEnter': g.dialogue('techEnter'); return true;
    case 'coldEnter': g.dialogue('coldEnter'); return true;
    case 'podsEnter': g.dialogue('podsEnter'); g.autosave(); return true;
    case 'crewFound': crewFound(g); return true;
    case 'walkerAlert': if (once(g, 'saidWalkerAlert', 'walkerAlert')) g.after(4, () => once(g, 'saidWalkerHint', 'walkerHint')); return true;
    default: return false;
  }
}

/** Erste Untersuchung der Nereus: Tracker, Bordrechner, Transferröhre wird gelenzt. */
function nereus(g) {
  const f = g.flags;
  g.player.reachT = 0.7;
  if (!f.nereusChecked) {
    f.nereusChecked = true;
    f.tubeOpen = true;
    g.addItem('tracker');
    g.audio.play('pickup');
    g.audio.play('airlock', { vol: 0.5, delay: 1.2 });
    g.ui.notify('Signaturtracker aufgenommen.', 'item');
    g.openNote('nereusLog', { paper: false });
    g.dialogue('nereusFirst');
    g.mission.evaluate();
    g.autosave();
    return;
  }
  g.openNote('nereusLog', { paper: false });
}

function crewFound(g) {
  const f = g.flags, n = found(f);
  g.ui.notify(`Blutprobe genommen (${n} / 5).`, 'item');
  if (n === 3 && !f.dec_crew) g.after(6, () => once(g, 'saidCrewThree', 'crewThree'));
  if (n === 5) g.after(7, () => once(g, 'saidAllFound', 'allFound'));
  g.mission.evaluate();
  g.autosave();
}

export function readEntry(g, en) {
  if (en.onRead === 'medRead' && found(g.flags) >= 3) once(g, 'saidMedRead', 'medRead');
}

export function noteRead(g, id) {
  if (id === 'wrenDiary') { once(g, 'saidWrenDiary', 'wrenDiary'); checkPods(g); }
}

export function terminalAction(g, action) {
  const m = g.mission, f = g.flags;
  switch (action.id) {
    case 'decideCrew':
      if (!m.actionEnabled('decideCrew')) { if (found(f) < 3) g.dialogue('needMore'); return true; }
      g.ui.closePanel(true);
      g.openDecision('crew');
      return true;
    case 'power':
      g.ui.closePanel(true);
      openPower(g);
      return true;
    case 'radio':
      if (!m.actionEnabled('radio')) return true;
      g.ui.closePanel(true);
      g.ui.puzzle('radio', { grid: g.world.floors[3], view: MAP_VIEW3, target: { x: PODS_AT.x, z: PODS_AT.z }, onSolve: () => radioSolved(g) });
      return true;
    default: return false;
  }
}

function openPower(g) {
  const f = g.flags;
  g.ui.puzzle('power', {
    items: POWER.items, base: POWER.base, bonus: POWER.battery,
    state: Object.fromEntries(POWER.items.map((it) => [it.id, !!(it.fixed || f[it.id])])),
    installed: !!f.habBattery,
    hasBattery: () => g.hasItem('battery'),
    onBattery: () => {
      if (!g.hasItem('battery') || f.habBattery) return false;
      g.removeItem('battery');
      f.habBattery = true;
      g.audio.play('clunk');
      g.audio.play('powerup', { delay: 0.3 });
      g.after(0.8, () => once(g, 'saidBatteryIn', 'batteryIn'));
      g.mission.evaluate();
      return true;
    },
    onOverload: () => { if (!f.habBattery && !g.hasItem('battery')) once(g, 'saidNeedBattery', 'needBattery'); },
    onApply: (st) => {
      for (const it of POWER.items) if (!it.fixed) f[it.id] = !!st[it.id];
      const first = !f.habPowerSet;
      f.habPowerSet = true;
      g.audio.play('powerup');
      g.rig.shake(0.15);
      g.updatePowerVisuals();
      if (first) g.after(1.2, () => g.dialogue('powerOn'));
      g.mission.evaluate();
      g.autosave();
    },
  });
}

function radioSolved(g) {
  const f = g.flags;
  f.radioSolved = true;
  g.readSet.add('note_haleRec');
  if (!g.logs.includes('note_haleRec')) g.logs.push('note_haleRec');
  g.audio.stinger('discovery');
  g.audio.play('radio_on', { delay: 2.5 });
  g.dialogue('radioSolved');
  g.dialogue('haleRec');
  g.ui.notify('Aufzeichnung der Meridian im Logbuch gespeichert.', 'item');
  checkPods(g);
  g.mission.evaluate();
  g.autosave();
}

/** Hangar öffnet, sobald Wrens Spur vollständig ist. */
function checkPods(g) {
  const f = g.flags;
  if (f.podsOpen || !(f.radioSolved && f.read_note_wrenDiary && f.dec_crew)) return;
  f.podsOpen = true;
  g.after(3, () => { g.dialogue('podsOpen'); g.audio.play('granted'); });
  g.mission.evaluate();
}

/** Wendet eine Entscheidung an (key: crew | wren, opt: truth | contain | awake). */
export function decide(g, key, opt) {
  const f = g.flags;
  if (f['dec_' + key]) return;
  f['dec_' + key] = opt;
  f['tend_' + opt] = (f['tend_' + opt] || 0) + 1;
  g.dialogue(`dec3${key === 'crew' ? 'c' : 'w'}_${opt}`);
  g.audio.play('granted');
  if (key === 'crew') {
    if (opt === 'truth') { f.okaforAwake = true; g.ui.notify('Adrenalin verabreicht: Peter Okafor.', 'item'); g.audio.play('heartbeat', { vol: 0.9, delay: 0.5 }); }
    if (opt === 'contain') { g.ui.notify('Narkosegas über die Lüftung verteilt.', 'item'); g.audio.play('airlock', { vol: 0.6 }); }
    if (opt === 'awake') { g.ui.notify('Summen der Besatzung aufgezeichnet.', 'item'); g.audio.signalPulse(1); }
    checkPods(g);
  } else {
    if (opt === 'truth') f.wrenJoined = true;
    if (opt === 'contain') { g.audio.play('clunk', { delay: 0.4 }); g.audio.play('denied', { delay: 0.6 }); }
    if (opt === 'awake') g.podLaunchT = 0;
    g.ch3FinaleT = opt === 'awake' ? 14 : 11;
  }
  for (const e of g.entities) e.onDecision?.(key, opt);
  g.mission.evaluate();
  g.autosave();
}

/** Pro Frame (Kapitel 3): Tracker, Kapselstart, verzögertes Finale. */
export function tick(g, dt) {
  const f = g.flags, p = g.player;
  g.trackerState = null;
  g.crewChase = false;
  if ((f.chapter || 1) !== 3) return;
  g.crewChase = p.floor === 3 && (g.crew || []).some((e) => e.state === 'chase');
  if (g.hasItem('tracker') && (p.floor === 3 || p.floor === 2) && !g.inFinale && !p.dead) {
    let best = null, bd = Infinity, left = 0;
    for (const e of g.crew || []) {
      if (e.spec.wren || f['found_' + e.id]) continue;
      left++;
      const d = Math.hypot(e.pos.x - p.pos.x, e.pos.z - p.pos.z) + (p.floor === 3 ? 0 : 18);
      if (d < bd) { bd = d; best = e; }
    }
    if (best) {
      const s = Math.max(0.04, Math.min(1, 1 - bd / 42));
      g.trackerState = { strength: s, dist: Math.round(bd), left };
      g.trkT = (g.trkT ?? 0) - dt;
      if (g.trkT <= 0 && g.state === 'play') {
        g.trkT = 2.3 - s * 2.05;
        g.audio.play('beep', { freq: 820 + s * 760, vol: 0.35 + s * 0.4 });
      }
    } else g.trackerState = { strength: 0, dist: null, left: 0 };
  }
  if (g.podLaunchT != null) g.podLaunchT += dt;
  if (f.dec_wren && !f.ch3Done && !g.inFinale && g.state === 'play') {
    g.ch3FinaleT = (g.ch3FinaleT ?? 10) - dt;
    if (g.ch3FinaleT <= 0 && !g.dq.length && !g.cur) startFinale(g);
  }
}

/** Effekte im Wohnmodul: Wasser im Technikschacht, Hangarlicht, Start von Kapsel 3. */
export function attach(g) {
  const h = g.world.ch3;
  g.crew = g.entities.filter((e) => e.spec.type === 'crew');
  if (!h) return;
  g.world.anim.push((t, pulse, dt = 0) => {
    const f = g.flags;
    if (h.water?.normalMap) { h.water.normalMap.offset.x += dt * 0.015; h.water.normalMap.offset.y -= dt * 0.01; }
    const alarm = f.podsOpen && !f.dec_wren;
    for (const l of h.podLights) l.intensity = alarm ? 4 + Math.abs(Math.sin(t * 3)) * 6 : 5;
    if (h.winMat) h.winMat.emissiveIntensity = 0.8 + pulse * 1.2;
    const pod = h.pods[2];
    if (!pod) return;
    if (f.dec_wren === 'awake') {
      const lt = g.podLaunchT;
      if (lt == null || lt > 9) { pod.visible = false; return; }
      pod.visible = true;
      const k = Math.max(0, lt - 3.2);
      pod.position.y = HAB_Y + (lt < 3.2 ? Math.sin(lt * 40) * 0.01 : k * k * 2.2);
      pod.rotation.y = k * 0.6;
      if (lt > 3.2 && lt - dt <= 3.2) { g.audio.play('rumble', { vol: 0.9 }); g.audio.play('airlock', { vol: 0.8 }); g.rig.shake(0.5); g.flashFx(0.35); }
    } else { pod.visible = true; pod.position.y = HAB_Y; pod.rotation.y = 0; }
  });
}

/** Kapitel 3 beginnen: fresh = aus dem Kapitelmenü (Stand nach Kapitel 1 und 2 wird gesetzt). */
export function start(g, fresh) {
  g.ui.hideTitle();
  if (fresh) {
    g.resetState();
    Object.assign(g.flags, CH1_DONE, CH2_DONE);
    for (const [id, n] of [['keycardB', 1], ['repairtool', 1], ['medkit', 2]]) g.inventory.set(id, n);
    g.revealStation();
  }
  g.inFinale = false;
  g.dq = []; g.cur = null; g.ui.subtitle(null);
  g.podLaunchT = null; g.ch3FinaleT = null;
  Object.assign(g.flags, { chapter: 3, shaftOpen: true, deckPressure: true, deckPower: true });
  g.mission.lastTitle = null;
  const yaw = Math.PI; // Blick nach Süden, über das Becken zur Nereus
  g.player.place(89.6, UNDER_Y, 93.4, yaw + Math.PI, 2);
  g.player.health = Math.max(g.player.health, 80);
  g.player.o2 = 100;
  g.rig.yaw = yaw; g.rig.pitch = -0.16; g.rig.override = null;
  g.setFloor(2);
  for (const e of g.entities) e.reset?.();
  g.updatePowerVisuals();
  g.state = 'intro';
  g.audio.setMood('deep');
  g.ui.showIntro(INTRO_CARDS, () => {
    g.beginPlay(false);
    g.dialogue('ch3start');
    g.audio.stinger('discovery');
    g.autosave();
  });
}

export function startFinale(g) {
  const f = g.flags;
  f.ch3Done = true;
  g.inFinale = true;
  g.finaleT = 0;
  g.finaleEnding = false;
  g.mission.evaluate();
  g.audio.stinger('end');
  g.audio.play('rumble', { vol: 1 });
  g.audio.play('groan', { vol: 0.9, delay: 3 });
  g.dialogue('finale3');
  g.dialogue(f.dec_crew === 'contain' ? 'finale3s' : 'finale3w');
  g.dialogue('finale3end');
  for (const e of g.entities) e.onFinale?.();
  g.autosave();
}
