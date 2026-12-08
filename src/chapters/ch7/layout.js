// Kapitel 7 · The Experiment – Labor Null unter der Station (Ebene 7, −34 m), Schacht 0 hinter der Sicherheitszentrale.
import * as THREE from 'three';
import { Grid, T, isInteriorType } from '../../world/grid.js';
import * as P from '../../world/props.js';

export const LAB_Y = -34;

const lab = { lab0: true };
export const ZONES7 = [
  { id: 's0', name: 'Schacht 0', style: 'ind', floor: 'grate', h: 4 },
  { id: 'lShaft', name: 'Labor Null · Schachtfuß', style: 'ind', floor: 'grate', h: 4, ...lab },
  { id: 'lDecon', name: 'Dekontamination', style: 'lab', floor: 'lab', h: 4, ...lab, env: 'decon' },
  { id: 'lHall', name: 'Probandenflur', style: 'lab', floor: 'lab', h: 4, ...lab },
  { id: 'lCell', name: 'Probandenzelle', style: 'lab', floor: 'lab', h: 4, ...lab, env: 'cell' },
  { id: 'lArchive', name: 'Archiv · Projekt SPIEGEL', style: 'office', floor: 'office', h: 4, ...lab },
  { id: 'lControl', name: 'Leitstand Labor Null', style: 'std', h: 4, ...lab },
  { id: 'lSynth', name: 'Synthesehalle', style: 'lab', floor: 'lab', h: 8, ...lab, env: 'synth' },
];

/** Schacht 0: gleiche Zellen hinter der Sicherheitszentrale (Ebene 0) und am Schachtfuß von Labor Null (Ebene 7). */
export const SHAFT0 = { x: 44, z: 90, x0: 42, x1: 46, z0: 88, z1: 92, panel: { x: 42.45, z: 91.55 } };
export const TANK = { x: 86, z: 106 };
export const HATCH = { x: 93.5, z: 117 };
export const KELLER = { x: 54.5, z: 101.6 };
export const MAP_VIEW7 = [24, 80, 102, 124];
/** Probandenzellen am Südrand des Flurs: Nummer, Name, x-Anfang. Zelle 32 ist offen. */
export const CELLS = [
  { no: 7, name: 'P. OKAFOR', x0: 31 },
  { no: 12, name: 'J. FERREIRA', x0: 35 },
  { no: 19, name: 'M. LINDQVIST', x0: 39 },
  { no: 24, name: 'A. LARSEN', x0: 43 },
  { no: 28, name: 'D. MBEKI', x0: 47 },
  { no: 32, name: 'S. VOSS', x0: 51, open: true },
];

/** Nährlösung im Tank: Behälter (Fassungsvermögen), Startfüllung, Ziel für den Tank. */
export const NUTRIENT = { caps: [8, 5, 3], start: [8, 0, 0], goal: 4, names: ['Tank', 'Puffer A', 'Puffer B'] };

/** Lasergitter der Dekontamination (quer zum Gang) und Abbilder in Flur und Halle. */
export const LASERS = [
  { id: 'L1', z: 98.5, phase: 0 },
  { id: 'L2', z: 101.0, phase: 1.5 },
  { id: 'L3', z: 103.5, phase: 3.0 },
];
export const ABBILDER = [
  { id: 'a_hall', x: 50, z: 108.6, r: 1, path: [[34, 108.6], [68, 108.6]], show: 'p32Seen' },
  { id: 'a_synth1', x: 80, z: 99, r: 3, path: [[79, 98], [93, 98], [93, 102]] },
  { id: 'a_synth2', x: 92, z: 116, r: 3, path: [[93, 116], [79, 116], [79, 112]] },
  { id: 'a_synth3', x: 78, z: 107, r: 2, female: true },
];

function doorCells(g, zones, id, x0, z0, x1, z1, o = {}) {
  g.set(x0, z0, T.DOOR); g.set(x1, z1, T.DOOR);
  const alongX = z0 === z1;
  const sides = alongX ? [[x0, z0 - 1], [x0, z0 + 1]] : [[x0 - 1, z0], [x0 + 1, z0]];
  let zone = null, best = 99;
  for (const [sx, sz] of sides) {
    if (!isInteriorType(g.get(sx, sz))) continue;
    const zi = g.zoneAt(sx, sz);
    if (zones[zi].h < best) { best = zones[zi].h; zone = zi; }
  }
  if (zone === null) zone = g.zoneAt(...sides[0]);
  g.setZone(x0, z0, zone); g.setZone(x1, z1, zone);
  return { type: 'door', id, cells: [[x0, z0], [x1, z1]], alongX, zone, ...o };
}

/** Ebene 0: Raum Schacht 0 westlich der Sicherheitszentrale, biometrische Tür, Liftzellen. Liefert die Tür. */
export function addShaft0(g0, zones, Z) {
  g0.room(40, 80, 48, 94, Z.s0);
  for (let z = SHAFT0.z0; z < SHAFT0.z1; z++) for (let x = SHAFT0.x0; x < SHAFT0.x1; x++) g0.set(x, z, T.LIFT);
  return doorCells(g0, zones, 'shaft0', 49, 84, 49, 85, {
    lock: 'story', flag: 'shaft0Open', label: 'Biometrische Tür', lockEvent: 'shaft0Door',
    lockText: 'Ein biometrischer Scanner. Kein Kartenleser, kein Tastenfeld.',
  });
}

export function buildFloor7(W, H, Z, zones) {
  const g = new Grid(W, H, LAB_Y, T.VOID);
  const R = (x0, z0, x1, z1, zone) => g.room(x0, z0, x1, z1, Z[zone]);
  R(40, 84, 48, 94, 'lShaft');
  R(43, 96, 46, 105, 'lDecon');
  R(30, 107, 73, 110, 'lHall');
  for (const c of CELLS) R(c.x0, 112, c.x0 + 2, 116, 'lCell');
  R(31, 99, 40, 105, 'lArchive');
  R(49, 99, 60, 105, 'lControl');
  R(75, 94, 97, 120, 'lSynth');
  for (let z = SHAFT0.z0; z < SHAFT0.z1; z++) for (let x = SHAFT0.x0; x < SHAFT0.x1; x++) g.set(x, z, T.LIFT);
  const d = (...a) => doorCells(g, zones, ...a);
  const doors = [
    d('l_decon', 44, 95, 45, 95),
    d('l_hall', 44, 106, 45, 106),
    d('l_archive', 35, 106, 36, 106, { lock: 'story', flag: 'kellerCard', label: 'Archivtür', lockText: 'Kartenleser des Konsortiums. Rote Karte erforderlich.' }),
    d('l_control', 55, 106, 56, 106, { lock: 'story', flag: 'kellerOpen', label: 'Leitstandtür', lockText: 'Von innen verriegelt. Hinter der Scheibe bewegt sich jemand.', lockEvent: 'kellerDoor' }),
    d('l_synth', 74, 108, 74, 109, { lock: 'story', flag: 'synthOpen', label: 'Hallentor', lockText: 'Verriegelt. Freigabe nur aus dem Leitstand.', lockEvent: 'synthDoor' }),
    d('l_cell32', 51, 111, 52, 111),
  ];
  // Glas: Zellenfronten zum Flur, Fenster des Leitstands
  const glass = (x, z) => { if (g.get(x, z) === T.WALL) g.set(x, z, T.GLASS); };
  for (const c of CELLS) for (let x = c.x0; x <= c.x0 + 2; x++) glass(x, 111);
  for (const x of [50, 51, 52, 53, 58, 59]) glass(x, 106);
  return { g, doors };
}

/* ------------------------------------------------------------ Ebene 0: Schacht 0 */
export function populateStation7(c, specs) {
  const M = c.M, H2 = Math.PI / 2, PI = Math.PI;
  for (const [x, z] of [[42.1, 88.1], [45.9, 88.1], [45.9, 91.9]]) P.pipeV(c, x, z, 0, 4, 0.1, M.paintYellow);
  c.box(M.hazard, SHAFT0.x, 0.012, 87.95, 4, 0.02, 0.12, 0, false);
  P.sign(c, 44, 3.2, 80.05, 0, ['KONSORTIUM', 'Schacht 0 · Abteilung Tiefsee'], { sw: 2.6, sh: 0.6, fg: '#e8e8e8', bg: '#1a1d22' });
  P.sign(c, 48.95, 2.4, 88.5, -H2, ['SCHACHT 0', 'Labor Null · −34 m'], { sw: 1.7, sh: 0.55 });
  P.cableTray(c, 47.5, 81, 47.5, 92, 3.7);
  P.serverRack(c, 40.6, 82, H2); P.serverRack(c, 40.6, 84, H2);
  P.crate(c, 47.4, 93.2, 0.3, { h: 0.8 });
  P.locker(c, 44, 94.65, PI, { n: 2, mat: M.metalDark });
  P.ceilingLamp(c, 44, 84, 4, 'main', { k: 7, color: 0xffd8c0 });
  P.ceilingLamp(c, 44, 92.5, 4, 'main', { k: 5, color: 0xffd8c0, flicker: 0.3 });
  P.emergencyLamp(c, 48.95, 3.2, 92, -H2, { k: 2.2 });
  specs.push({
    type: 'lift', id: 'shaft0', floor: 0, floors: [0, 7], x: SHAFT0.x, z: SHAFT0.z, rect: [SHAFT0.x0, SHAFT0.z0, SHAFT0.x1, SHAFT0.z1], panel: SHAFT0.panel,
    need: 'shaft0Open', prompts: ['Schacht 0: hinunter nach Labor Null', 'Schacht 0: hinauf zur Station'],
    names: ['Schacht 0 · Sicherheitszentrale', 'Labor Null · −34 m'], lockedPrompt: 'Schacht 0 untersuchen', silentLock: () => true,
    locked: 'Gesperrt.',
  });
  c.scan('shaft0', 44, 1.6, 86, 9, { minCh: 7 });
  specs.push({ type: 'trigger', id: 'shaft0Enter', floor: 0, rect: [40, 80, 49, 95], once: true, event: 'shaft0Enter', minCh: 7 });
  specs.push({ type: 'trigger', id: 'secEnter7', floor: 0, rect: [50, 84, 63, 95], once: true, event: 'secEnter7', minCh: 7 });
}

/* ------------------------------------------------------------ Ebene 7: Labor Null */
export function populate7(c, specs) {
  const M = c.M, Y = LAB_Y, F = 7, PI = Math.PI, H2 = PI / 2;
  const term = (id, x, z, rot, kind, extra = {}) => specs.push({ type: 'terminal', id, floor: F, x, z, rot, kind, ...extra });
  const trig = (id, rect, event = id) => specs.push({ type: 'trigger', id, floor: F, rect, once: true, event });
  const lamp = (x, z, h, o = {}) => P.ceilingLamp(c, x, z, h, 'main', { k: 7, dist: 10, color: 0xe8f4ff, ...o });
  const handles = {};
  const white = new THREE.MeshStandardMaterial({ color: 0xd8dee2, roughness: 0.45, metalness: 0.1 });

  /* Schachtfuß */
  for (const [x, z] of [[42.1, 88.1], [45.9, 88.1], [45.9, 91.9]]) P.pipeV(c, x, z, 0, 4, 0.1, M.paintYellow);
  c.box(M.hazard, SHAFT0.x, Y + 0.012, 87.95, 4, 0.02, 0.12, 0, false);
  P.sign(c, 44, 3.1, 84.05, 0, ['LABOR NULL', 'Projekt SPIEGEL · Zutritt nur Abteilung Tiefsee'], { sw: 3.2, sh: 0.62, fg: '#e8e8e8', bg: '#1a1d22' });
  P.cableTray(c, 47.5, 85, 47.5, 94, 3.7);
  P.locker(c, 48.6, 86.5, -H2, { n: 3, mat: white });
  P.bench(c, 47.6, 90.5, H2);
  P.crate(c, 40.8, 85, 0.1, { h: 0.7 });
  lamp(44, 86.5, 4, { k: 6 });
  P.emergencyLamp(c, 40.05, 3.1, 92, H2, { k: 2.2 });
  c.scan('lab0', 44, Y + 2.6, 84.4, 10);
  trig('lab0Arrive', [40, 84, 49, 95]);
  specs.push({ type: 'pickup', id: 'med7', item: 'medkit', floor: F, x: 40.8, y: Y + 0.72, z: 85 });

  /* Dekontamination: Düsen, Gitterrahmen, Lasergitter */
  for (const z of [97, 99.8, 102.2, 104.8]) {
    c.box(M.metalDark, 43.08, Y + 2, z, 0.1, 4, 0.18, 0, false);
    c.box(M.metalDark, 46.92, Y + 2, z, 0.1, 4, 0.18, 0, false);
  }
  for (const z of [97.2, 100.4, 103.8]) c.box(M.paintWhite, 45, Y + 3.85, z, 3.6, 0.1, 0.5, 0, false);
  P.sign(c, 45, 3.3, 96.05, 0, ['DEKONTAMINATION', 'Gitter im Takt · nur in den Pausen passieren'], { sw: 3.0, sh: 0.55, fg: '#ffd8d0', bg: '#2a1010' });
  for (const L of LASERS) specs.push({ type: 'laser', id: L.id, floor: F, x0: 43, x1: 47, z: L.z, phase: L.phase });
  c.scan('laser', 45, Y + 1.2, 98.5, 7);
  lamp(45, 100, 4, { k: 4, color: 0xffe0e0 });
  trig('deconEnter', [43, 96, 47, 99]);

  /* Probandenflur */
  for (const x of [34, 44, 54, 64]) lamp(x, 108.5, 4, { k: 6 });
  P.cableTray(c, 30.5, 107.3, 72.5, 107.3, 3.75);
  P.sign(c, 30.05, 2.6, 108.5, H2, ['PROBANDENFLUR', 'Sitzungen 22:00 bis 05:00'], { sw: 2.0, sh: 0.55 });
  P.sign(c, 73.95, 3.0, 109, -H2, ['SYNTHESEHALLE'], { sw: 1.8, sh: 0.4, sizes: [32] });
  P.sign(c, 36, 3.2, 107.05, 0, ['ARCHIV'], { sw: 1.2, sh: 0.35, sizes: [30] });
  P.sign(c, 56, 3.2, 107.05, 0, ['LEITSTAND'], { sw: 1.4, sh: 0.35, sizes: [30] });
  P.bench(c, 62, 107.6, 0);
  P.emergencyLamp(c, 72.95, 3.2, 108, -H2, { k: 2.2 });
  specs.push({ type: 'camera', id: 'L7a', floor: F, x: 38.5, y: Y + 3.4, z: 107.25, yaw: 1.25, sweep: 0.45, period: 7 });
  specs.push({ type: 'camera', id: 'L7b', floor: F, x: 67.5, y: Y + 3.4, z: 107.25, yaw: -1.25, sweep: 0.45, period: 8 });
  trig('hallEnter', [30, 107, 74, 111]);
  c.scan('cells', 41, Y + 1.6, 110.6, 9);

  /* Probandenzellen: Liege, Sensorhaube, Namensschild */
  for (const cell of CELLS) {
    const cx = cell.x0 + 1.5;
    P.bed(c, cx, 114.6, 0);
    c.geo(new THREE.CylinderGeometry(0.42, 0.5, 0.35, 16, 1, true), M.metalLight, cx, Y + 1.2, 113.9, 1, 1, 1, 0, 0, 0, false);
    P.pipeV(c, cx + 1.1, 116.8, 0, 4, 0.05, M.metalDark);
    P.sign(c, cx, 2.9, 110.95, Math.PI, [`PROBAND ${cell.no}`, cell.name], { sw: 1.5, sh: 0.45, fg: cell.open ? '#ffd23a' : '#dfe8ee', bg: '#14181c' });
    c.light({ x: cx, y: Y + 3.4, z: 114, color: cell.open ? 0xffe4b0 : 0x9fc8e8, intensity: cell.open ? 1.8 : 1.2, distance: 5, group: 'always' });
  }
  specs.push({ type: 'note', id: 'ferreiraWarn', floor: F, x: 52.6, y: 0.62, z: 114.2, rot: 0.2, paper: true, label: 'Zettel auf der Liege lesen' });
  P.locker(c, 53.6, 112.4, -H2, { n: 1, mat: white });
  trig('cell32', [51, 112, 54, 117]);
  c.scan('cell32', 52, Y + 1.2, 114.6, 5);

  /* Archiv */
  for (const z of [100, 102, 104]) P.shelf(c, 39.6, z, -H2);
  P.shelf(c, 34, 99.35, 0);
  P.desk(c, 35.5, 103.2, 0, { w: 1.8, clutter: true });
  P.chair(c, 35.5, 104.3, PI);
  P.papers(c, 36, 101.2, 6, 1.6);
  term('archive7', 31.9, 101.5, H2, 'console', { story: 'archive7', w: 1.6 });
  lamp(35.5, 102, 4, { k: 6, color: 0xfff0dc });
  c.scan('archive', 34, Y + 2, 99.6, 7);
  trig('archiveEnter', [31, 99, 41, 106]);

  /* Leitstand (Dr. Keller) */
  P.monitorWall(c, 54.5, 2.3, 99.05, 0, 7, 1.8);
  term('lab0ctl', 59.4, 100.1, 0, 'console', { story: 'lab0ctl', w: 1.8 });
  P.desk(c, 51.6, 103.6, H2, { w: 1.6 });
  P.chair(c, KELLER.x, KELLER.z, 0);
  P.serverRack(c, 49.6, 100.4, H2);
  P.crate(c, 59.6, 104.6, 0.4, { h: 0.6, w: 0.7, d: 0.7 });
  P.papers(c, 51.6, 103.6, 4, 0.8);
  lamp(54.5, 102, 4, { k: 5, color: 0xfff2e0 });
  specs.push({
    type: 'npc', id: 'keller', floor: F, x: KELLER.x, z: KELLER.z, rot: 0, pose: 'sit', minCh: 7, speaker: 'KELLER', talk: 'talkKeller', scan: 'keller',
    suit: 0xd9dde0, skin: 0xd8b49c, hair: 0x8a8a86, prompt: 'Mit Dr. Keller sprechen',
  });
  trig('controlEnter', [49, 99, 61, 106]);

  /* Synthesehalle */
  handles.tank = buildTank(c, TANK.x, TANK.z, Y);
  term('tankctl', TANK.x, 111.3, 0, 'console', { story: 'tankctl', w: 2.2 });
  for (const z of [97, 101, 112, 116]) { P.tank(c, 76.4, z, { r: 0.45, h: 2.2, k: 2.2, color: 0x7ff6ff }); P.tank(c, 95.6, z, { r: 0.45, h: 2.2, k: 2.2, color: 0x7ff6ff }); }
  for (const x of [80, 92]) { P.serverRack(c, x, 94.6, 0); P.serverRack(c, x + 1.2, 94.6, 0); }
  P.console_(c, 80.5, 111.5, 0.3); P.console_(c, 91.5, 111.5, -0.3, { screen2: 'wave' });
  P.pipe(c, 75, 106, TANK.x - 0.2, 106, 5.6, 0.14, M.metal);
  P.pipe(c, 98, 106, TANK.x + 0.2, 106, 5.6, 0.14, M.metal);
  for (const [x, z] of [[80, 100], [92, 100], [80, 113], [92, 113]]) lamp(x, z, 8, { k: 12, dist: 15 });
  P.emergencyLamp(c, 75.05, 3.4, 96, H2, { k: 2.4 }); P.emergencyLamp(c, 96.95, 3.4, 118, -H2, { k: 2.4 });
  P.sign(c, 86, 6.2, 94.05, 0, ['PROJEKT SPIEGEL', 'Synthesereihe 1 bis 32'], { sw: 3.4, sh: 0.7, fg: '#e8e8e8', bg: '#1a1d22' });
  specs.push({ type: 'camera', id: 'L7c', floor: F, x: 96.7, y: Y + 4.2, z: 95.3, yaw: -0.8, sweep: 0.5, period: 9 });
  c.scan('mirror', TANK.x, Y + 2.2, TANK.z, 9);
  c.scan('jars', 76.4, Y + 1.6, 101, 6);
  trig('synthEnter', [75, 94, 98, 121]);

  specs.push({ type: 'mirror', id: 'mirror', floor: F, x: TANK.x, z: TANK.z });
  // Kühlkanal: vergitterte Bodenluke in der Südostecke
  c.box(M.metalDark, HATCH.x, Y + 0.02, HATCH.z, 2.0, 0.04, 2.0, 0, false);
  for (let i = 0; i < 6; i++) c.box(M.metal, HATCH.x - 0.75 + i * 0.3, Y + 0.05, HATCH.z, 0.08, 0.04, 1.8, 0, false);
  c.box(M.hazard, HATCH.x, Y + 0.03, HATCH.z - 1.08, 2.2, 0.02, 0.14, 0, false);
  handles.hatchLight = c.light({ x: HATCH.x, y: Y + 0.4, z: HATCH.z, color: 0x2ad8c8, intensity: 1.5, distance: 5, group: 'always' });
  c.scan('hatch', HATCH.x, Y + 0.3, HATCH.z, 6);
  for (const a of ABBILDER) specs.push({ type: 'abbild', floor: F, ...a });
  return handles;
}

/** Der Tank in der Mitte der Synthesehalle: Glaszylinder, Nährlösung (Füllstand), Sockel und Deckel. */
function buildTank(c, x, z, Y) {
  const M = c.M;
  const r = 1.35, h = 4.4, y0 = Y + 0.6;
  c.geo(new THREE.CylinderGeometry(r + 0.35, r + 0.5, 0.6, 28), M.metalDark, x, Y + 0.3, z);
  c.geo(new THREE.CylinderGeometry(r + 0.3, r + 0.3, 0.5, 28), M.metalDark, x, y0 + h + 0.25, z);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    c.geo(new THREE.CylinderGeometry(0.06, 0.06, h, 6), M.metal, x + Math.sin(a) * (r + 0.05), y0 + h / 2, z + Math.cos(a) * (r + 0.05));
  }
  c.geo(new THREE.CylinderGeometry(0.2, 0.2, 8 - h - 1.1, 8), M.metal, x, y0 + h + 0.5 + (8 - h - 1.1) / 2 - 0.25, z);
  c.circle(x, z, r + 0.45, 6);
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x9fd8e0, transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.2, depthWrite: false });
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 32, 1, true), glassMat);
  glass.position.set(x, y0 + h / 2, z);
  glass.renderOrder = 6;
  c.add(glass);
  const fluidMat = new THREE.MeshStandardMaterial({ color: 0x0a3a3c, emissive: 0x2ad8c8, emissiveIntensity: 0.6, transparent: true, opacity: 0.42, roughness: 0.2, depthWrite: false });
  const fluid = new THREE.Mesh(new THREE.CylinderGeometry(r - 0.05, r - 0.05, 1, 32), fluidMat);
  fluid.renderOrder = 5;
  c.add(fluid);
  const light = c.light({ x, y: Y + 2.6, z: z + 1.8, color: 0x2ad8c8, intensity: 6, distance: 14, group: 'always', priority: 10 });
  const tank = { x, z, r, h, y0, glass, glassMat, fluid, fluidMat, light, level: 1 };
  tank.setLevel = (k) => {
    tank.level = k;
    const fh = Math.max(0.02, h * 0.96 * k);
    fluid.scale.y = fh;
    fluid.position.set(x, y0 + fh / 2, z);
    fluid.visible = k > 0.005;
  };
  tank.setLevel(1);
  return tank;
}
