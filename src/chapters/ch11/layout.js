// Kapitel 11 · The Last Decision – die ARGUS, das Tiefseeschiff des Konsortiums, verankert über dem Graben (Ebene 11).
// Ein Ringgang um Labor, Windenraum und Maschinenraum, außen Zelle, Wachraum, Asservatenkammer, Quartiere, Kabine und Brücke.
import * as THREE from 'three';
import { Grid, T, isInteriorType } from '../../world/grid.js';
import * as P from '../../world/props.js';

export const ARGUS_Y = 20;

const a = { argus: true };
export const ZONES11 = [
  { id: 'aRing', name: 'ARGUS · Ringgang', style: 'std', h: 4, ...a },
  { id: 'aCell', name: 'Arrestzelle', style: 'lab', floor: 'lab', h: 4, ...a, env: 'argusCell' },
  { id: 'aGuard', name: 'Wachraum', style: 'std', h: 4, ...a },
  { id: 'aEvidence', name: 'Asservatenkammer', style: 'ind', h: 4, ...a },
  { id: 'aStore', name: 'Lagerraum', style: 'ind', floor: 'grate', h: 4, ...a },
  { id: 'aDock', name: 'Andockschleuse', style: 'ind', floor: 'grate', h: 4, ...a },
  { id: 'aQuarters', name: 'Mannschaftsquartiere', style: 'office', floor: 'office', h: 4, ...a },
  { id: 'aCabin', name: 'Kabine der Direktorin', style: 'office', floor: 'office', h: 4, ...a, env: 'cabin' },
  { id: 'aMess', name: 'Messe', style: 'std', h: 4, ...a },
  { id: 'aDive', name: 'Tauchkammer', style: 'ind', floor: 'grate', h: 4, ...a },
  { id: 'aLab', name: 'Labor der ARGUS', style: 'lab', floor: 'lab', h: 4, ...a, env: 'argusLab' },
  { id: 'aWinch', name: 'Windenraum', style: 'ind', floor: 'grate', h: 8, ...a, env: 'winch' },
  { id: 'aEngine', name: 'Maschinenraum', style: 'ind', floor: 'grate', h: 6, ...a, env: 'engine' },
  { id: 'aBridge', name: 'Brücke der ARGUS', style: 'std', h: 4, ...a, env: 'bridge' },
];

export const START11 = { x: 55.4, z: 93.0 };
export const CELLDOOR = { x: 55, z: 89.5 };
export const GEAR = { x: 72.5, z: 94.2 };
export const SAMPLE = { x: 62, z: 78 };
export const LABTERM = { x: 59.5, z: 70.55 };
export const POOL = { x: 80, z: 77, x0: 76, x1: 84, z0: 74, z1: 80 };
export const WINCHCTL = { x: 71.0, z: 77 };
export const CARD = { x: 71.6, z: 59.0 };
export const VARGA = { x: 121.2, z: 77 };
export const DETONATOR = { x: 118, z: 68.6 };
export const MAP_VIEW11 = [44, 50, 132, 104];
/** Länge des Windenseils zu Kapitelbeginn und das Ziel der Ladung (Meter unter dem Mondbecken). */
export const CABLE11 = { start: 212, target: 318, rate: 0.22 };

const SECTOR = [51, 57, 126, 98];
/** Wachdrohnen der ARGUS: zwei kreisen im Ringgang (gleiche Richtung, halbe Runde versetzt), eine im Windenraum. */
export const SENTRIES11 = [
  { id: 'argusA', path: [[53.5, 67.5], [111, 67.5], [111, 87], [53.5, 87]] },
  { id: 'argusB', path: [[111, 87], [53.5, 87], [53.5, 67.5], [111, 67.5]] },
  { id: 'argusC', path: [[73, 72.6], [87, 72.6], [87, 81.6], [73, 81.6]], hy: 3.1 },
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

export function buildFloor11(W, H, Z, zones) {
  const g = new Grid(W, H, ARGUS_Y, T.VOID);
  const R = (x0, z0, x1, z1, zone) => g.room(x0, z0, x1, z1, Z[zone]);
  // Ringgang
  R(52, 66, 112, 68, 'aRing');
  R(52, 86, 112, 88, 'aRing');
  R(52, 66, 54, 88, 'aRing');
  R(110, 66, 112, 88, 'aRing');
  // Innenblock
  R(56, 70, 68, 84, 'aLab');
  R(70, 70, 90, 84, 'aWinch');
  R(92, 70, 108, 84, 'aEngine');
  // Norden
  R(52, 58, 64, 64, 'aQuarters');
  R(66, 58, 74, 64, 'aCabin');
  R(76, 58, 94, 64, 'aMess');
  R(96, 58, 112, 64, 'aDive');
  // Süden
  R(52, 90, 56, 96, 'aCell');
  R(58, 90, 66, 96, 'aGuard');
  R(68, 90, 76, 96, 'aEvidence');
  R(78, 90, 96, 96, 'aStore');
  R(98, 90, 112, 96, 'aDock');
  // Brücke im Osten
  R(114, 68, 124, 86, 'aBridge');
  const d = (...args) => doorCells(g, zones, ...args);
  const doors = [
    d('a_cell', 54, 89, 55, 89, { lock: 'story', flag: 'cellOpen11', label: 'Zellentür', lockText: 'Von außen verriegelt. Kein Griff, kein Tastenfeld auf dieser Seite.', lockEvent: 'cellDoor' }),
    d('a_guard', 61, 89, 62, 89),
    d('a_evidence', 72, 89, 73, 89),
    d('a_store', 86, 89, 87, 89),
    d('a_dock', 104, 89, 105, 89, { lock: 'story', flag: 'dockOpen11', label: 'Andockschleuse', lockText: 'Andockschleuse zur Nereid-9. Von der Brücke aus versiegelt.', lockEvent: 'dockDoor' }),
    d('a_quarters', 58, 65, 59, 65),
    d('a_cabin', 70, 65, 71, 65, { lock: 'code', code: '2029', label: 'Kabine der Direktorin', hint: 'Die Mannschaft wird wissen, welchen Code die Direktorin benutzt. Die Quartiere liegen gleich nebenan.' }),
    d('a_mess', 84, 65, 85, 65),
    d('a_dive', 104, 65, 105, 65),
    d('a_lab', 55, 76, 55, 77),
    d('a_winchN', 79, 69, 80, 69),
    d('a_winchS', 79, 85, 80, 85),
    d('a_engine', 109, 76, 109, 77),
    d('a_bridge', 113, 76, 113, 77, { lock: 'story', flag: 'picked_vargaCard11', label: 'Brückenschott', lockText: 'Kartenleser der Direktion. Ohne Vargas Karte bleibt das Schott zu.', lockEvent: 'bridgeDoor' }),
  ];
  const glass = (x, z) => { if (g.get(x, z) === T.WALL) g.set(x, z, T.GLASS); };
  // Zellenfront, Laborfenster zum Westgang, Fenster des Windenraums zum Nordgang, Panoramafenster der Brücke
  for (const x of [52, 53, 56]) glass(x, 89);
  for (const z of [72, 73, 80, 81, 82]) glass(55, z);
  for (const x of [72, 73, 74, 75, 84, 85, 86, 87]) glass(x, 69);
  for (let z = 71; z <= 83; z++) glass(125, z);
  return { g, doors };
}

/* ------------------------------------------------------------ Ebene 11: die ARGUS */
export function populate11(c, specs) {
  const M = c.M, Y = ARGUS_Y, F = 11, PI = Math.PI, H2 = PI / 2;
  const handles = { depth: null, pool: null };
  const term = (id, x, z, rot, story, extra = {}) => specs.push({ type: 'terminal', id, floor: F, x, z, rot, kind: 'console', story, w: 1.6, ...extra });
  const trig = (id, rect, event = id) => specs.push({ type: 'trigger', id, floor: F, rect, once: true, event, minCh: 11 });
  const note = (id, x, y, z, rot, label, extra = {}) => specs.push({ type: 'note', id, floor: F, x, y, z, rot, paper: true, label, ...extra });
  const spot = (id, x, z, prompt, event, o = {}) => specs.push({ type: 'spot11', id, floor: F, x, z, prompt, event, ...o });
  const lamp = (x, z, h = 4, o = {}) => P.ceilingLamp(c, x, z, h, 'argus', { k: 6, dist: 9, color: 0xe6f0ff, ...o });
  const konsortium = { fg: '#e8e8e8', bg: '#1a1d22' };
  const white = new THREE.MeshStandardMaterial({ color: 0xd6dbe0, roughness: 0.5, metalness: 0.15 });
  const navy = new THREE.MeshStandardMaterial({ color: 0x1c2733, roughness: 0.6, metalness: 0.3 });

  /** Rote Rundumleuchte, die bei Alarm angeht. */
  const alarmMat = new THREE.MeshStandardMaterial({ color: 0x220404, emissive: 0xff2a1a, emissiveIntensity: 0, roughness: 0.4 });
  handles.alarmMat = alarmMat;
  const beacon = (x, z, h = 3.75) => {
    c.geo(new THREE.CylinderGeometry(0.12, 0.14, 0.18, 10), alarmMat, x, Y + h, z, 1, 1, 1, 0, 0, 0, false);
    c.light({ x, y: Y + h - 0.4, z, color: 0xff2414, intensity: 4.5, distance: 9, group: 'argusRed' });
  };

  /* Ringgang */
  for (let x = 58; x <= 108; x += 10) { lamp(x, 67, 4); lamp(x, 87, 4); }
  for (const z of [72, 82]) { lamp(53, z, 4, { rot: H2 }); lamp(111, z, 4, { rot: H2 }); }
  P.cableTray(c, 52.4, 66.4, 112.6, 66.4, 3.75);
  P.cableTray(c, 52.4, 88.6, 112.6, 88.6, 3.75);
  for (const [x, z] of [[53, 67], [111, 67], [111, 87], [53, 87], [82, 67], [82, 87]]) beacon(x, z);
  P.sign(c, 52.05, 2.8, 77, H2, ['ARGUS · KONSORTIUM', 'Tiefseeversorger · Heimathafen Bergen'], { sw: 2.6, sh: 0.6, ...konsortium });
  P.sign(c, 112.95, 2.8, 73, -H2, ['BRÜCKE'], { sw: 1.4, sh: 0.4, sizes: [30], ...konsortium });
  P.sign(c, 73, 3.2, 88.95, PI, ['ASSERVATE'], { sw: 1.4, sh: 0.35, sizes: [28] });
  P.sign(c, 62, 3.2, 88.95, PI, ['WACHE'], { sw: 1.1, sh: 0.35, sizes: [28] });
  P.sign(c, 71, 3.2, 65.05, 0, ['DIREKTION'], { sw: 1.4, sh: 0.35, sizes: [28] });
  P.sign(c, 59, 3.2, 65.05, 0, ['QUARTIERE'], { sw: 1.4, sh: 0.35, sizes: [28] });
  P.sign(c, 54.95, 3.2, 77, -H2, ['LABOR'], { sw: 1.2, sh: 0.35, sizes: [28] });
  P.sign(c, 80, 3.3, 68.95, PI, ['WINDE · MONDBECKEN'], { sw: 2.2, sh: 0.38, sizes: [26] });
  // Deckung im Gang: gestapelte Kisten und Spinde (hoch genug, um die Sicht zu brechen)
  const stack = (x, z, rot = 0) => { P.crate(c, x, z, rot, { h: 0.9, mat: navy }); P.crate(c, x, z, rot + 0.1, { y: 0.9, h: 0.8, w: 0.9, d: 0.9, mat: M.paintBlue, stripe: false, collide: false }); c.collide(x, z, 1.1, 1.1, rot, 1.7, { blocks: true }); };
  stack(66.2, 86.6); stack(95.8, 88.3); stack(90.5, 66.6); stack(62.2, 67.4); stack(53.6, 80.5, H2); stack(111.4, 71.2, H2); stack(110.6, 82.6, H2);
  P.locker(c, 76.5, 88.7, PI, { n: 2, mat: white });
  P.locker(c, 100.5, 66.25, 0, { n: 2, mat: white });
  P.emergencyLamp(c, 52.05, 3.1, 87, H2, { k: 1.8 });
  P.emergencyLamp(c, 112.95, 3.1, 67, -H2, { k: 1.8 });
  trig('ringEnter11', [52, 85.6, 60, 89]);

  /* Arrestzelle */
  P.bed(c, 54.2, 95.6, 0);
  c.box(white, 52.6, Y + 0.45, 91.0, 0.9, 0.9, 0.7, 0);
  c.collide(52.6, 91.0, 0.9, 0.7, 0, 0.9);
  P.sign(c, 54.5, 3.1, 96.95, PI, ['ZELLE 2', 'Gewahrsam · Konsortium'], { sw: 1.8, sh: 0.5, ...konsortium });
  c.light({ x: 54.5, y: Y + 3.5, z: 93.5, color: 0xf2f6ff, intensity: 2.6, distance: 6, group: 'argus' });
  c.scan('cell11', 54.5, Y + 1.4, 92, 6);

  /* Wachraum */
  P.monitorWall(c, 62, 2.3, 96.95, PI, 6, 1.8);
  P.desk(c, 62, 94.8, PI, { w: 2.2, clutter: true });
  P.chair(c, 61.5, 93.8, 0.3);
  P.locker(c, 66.7, 92, -H2, { n: 2, mat: navy });
  P.coffee(c, 58.6, 90.8, 0);
  lamp(62, 93, 4, { k: 5 });
  note('guardLog11', 62.6, 0.8, 94.6, 0.3, 'Wachbuch lesen');
  specs.push({ type: 'pickup', id: 'med11a', item: 'medkit', floor: F, x: 58.6, y: Y + 0.95, z: 95.6, minCh: 11 });
  P.crate(c, 58.6, 95.6, 0.2, { h: 0.9, w: 0.8, d: 0.8, mat: white });
  c.scan('monitors11', 62, Y + 2.3, 96.6, 7);

  /* Asservatenkammer */
  for (const z of [91.5, 94.5]) { P.shelf(c, 68.4, z, H2, { w: 2.2 }); P.shelf(c, 76.7, z, -H2, { w: 2.2 }); }
  P.crate(c, GEAR.x, GEAR.z, 0, { h: 0.9, w: 1.4, d: 0.9, mat: white, stripe: false });
  specs.push({ type: 'pickup', id: 'gear11', item: 'gearbag', floor: F, x: GEAR.x, y: Y + 0.95, z: GEAR.z, minCh: 11 });
  lamp(72, 93, 4, { k: 5, color: 0xfff4e0 });
  specs.push({ type: 'camera', id: 'A11cam1', floor: F, x: 68.6, y: Y + 3.4, z: 90.3, yaw: 0.85, sweep: 0.5, period: 8, off: 'winchLocked11' });
  trig('evidenceEnter', [68, 90, 77, 97]);

  /* Lagerraum */
  for (let x = 79.5; x < 96; x += 3.2) P.crate(c, x, 95.6, (x * 7) % 1 * 0.3, { h: 1.6, mat: x % 2 > 1 ? navy : M.paintBlue });
  P.shelf(c, 87, 90.4, 0, { w: 3 });
  P.shelf(c, 92, 90.4, 0, { w: 3 });
  specs.push({ type: 'pickup', id: 'flare11', item: 'flare', floor: F, x: 82.5, y: Y + 0.95, z: 92.6, count: 2, minCh: 11 });
  P.crate(c, 82.5, 92.6, 0.3, { h: 0.9, w: 0.9, d: 0.9 });
  lamp(87, 93, 4, { k: 4 });

  /* Andockschleuse */
  P.sign(c, 104.5, 3.2, 96.95, PI, ['ANDOCKRING', 'Tunnel zur Nereid-9 · 40 m'], { sw: 2.4, sh: 0.55, ...konsortium });
  c.geo(new THREE.TorusGeometry(1.6, 0.18, 10, 32), M.metalDark, 104.5, Y + 1.9, 96.8, 1, 1, 1, 0, 0, 0, false);
  for (const x of [99.5, 109.5]) P.locker(c, x, 96.6, PI, { n: 2, mat: white });
  lamp(104.5, 93, 4, { k: 4 });

  /* Mannschaftsquartiere */
  for (const x of [53.6, 56.4, 59.2]) { P.bed(c, x, 63.6, PI); P.locker(c, x, 58.3, 0, { n: 1, mat: navy }); }
  P.sofa(c, 62.8, 61.5, -H2);
  P.desk(c, 61.2, 58.6, 0, { w: 1.4, monitor: false });
  note('crewNote11', 61.0, 0.8, 58.7, -0.2, 'Zettel auf dem Tisch lesen');
  lamp(58, 61, 4, { k: 4.5, color: 0xfff0dc });

  /* Kabine der Direktorin */
  P.desk(c, CARD.x + 0.4, 58.7, 0, { w: 1.8, clutter: true });
  P.chair(c, CARD.x + 0.4, 59.7, PI);
  specs.push({ type: 'pickup', id: 'vargaCard11', item: 'argusCard', floor: F, x: CARD.x, y: Y + 0.8, z: CARD.z, minCh: 11 });
  note('vargaLog11', 72.6, 0.8, 58.9, 0.4, 'Persönliches Logbuch lesen');
  note('vargaPhoto11', 66.06, 1.7, 61.5, H2, 'Foto an der Wand ansehen');
  P.bed(c, 73.3, 63.6, PI);
  P.shelf(c, 66.3, 63.0, H2, { w: 1.8 });
  lamp(70, 61, 4, { k: 4, color: 0xffe4c4 });
  c.light({ x: CARD.x + 0.4, y: Y + 1.4, z: 59.2, color: 0xffd8a8, intensity: 1.6, distance: 3.5, group: 'argus' });
  trig('cabinEnter', [66, 58, 75, 65]);
  c.scan('cabin11', 70.5, Y + 1.2, 59.5, 6);

  /* Messe */
  for (const x of [79.5, 84.5, 89.5]) {
    c.box(M.metalLight, x, Y + 0.74, 61, 2.4, 0.05, 1.0, 0); c.box(M.metalDark, x, Y + 0.37, 61, 0.12, 0.74, 0.6, 0);
    c.collide(x, 61, 2.4, 1.0, 0, 0.8);
    P.bench(c, x, 59.9, 0); P.bench(c, x, 62.1, 0);
  }
  P.vending(c, 93.4, 58.6, 0); P.coffee(c, 77, 58.6, 0);
  P.whiteboard(c, 85, 2.0, 58.06, 0, ['TIEFENRUHE · ABLAUF', '1  Probe G-1 bergen  ✓', '2  Station räumen  ✓', '3  TR-1 absenken', '4  Freigabe: Direktion']);
  lamp(80, 61, 4, { k: 4 }); lamp(90, 61, 4, { k: 4 });
  c.scan('board11', 85, Y + 2.0, 58.2, 8);

  /* Tauchkammer */
  for (const x of [97.5, 99.5, 101.5]) P.locker(c, x, 58.3, 0, { n: 1, mat: M.paintYellow });
  for (const x of [107, 109, 111]) P.tank(c, x, 63.4, { r: 0.35, h: 1.8, k: 1.2, color: 0xffd8a0 });
  c.geo(new THREE.CylinderGeometry(1.1, 1.1, 0.1, 24), M.metalDark, 104.5, Y + 0.05, 61, 1, 1, 1, 0, 0, 0, false);
  c.geo(new THREE.CylinderGeometry(0.95, 0.95, 0.02, 24), new THREE.MeshStandardMaterial({ color: 0x041820, emissive: 0x0a4a5a, emissiveIntensity: 0.6, roughness: 0.1 }), 104.5, Y + 0.11, 61, 1, 1, 1, 0, 0, 0, false);
  c.collide(104.5, 61, 2.2, 2.2, 0, 1.5, { blocks: false });
  P.sign(c, 104.5, 3.0, 58.05, 0, ['TAUCHERSCHLEUSE', 'Ausstieg 3.180 m · nur mit Freigabe'], { sw: 2.6, sh: 0.55, ...konsortium });
  lamp(104.5, 61, 4, { k: 4 });
  specs.push({ type: 'pickup', id: 'med11b', item: 'medkit', floor: F, x: 111, y: Y + 0.95, z: 59.4, minCh: 11 });
  P.crate(c, 111, 59.4, 0.1, { h: 0.9, w: 0.8, d: 0.8, mat: white });

  /* Labor */
  handles.sample = buildSample(c, SAMPLE.x, SAMPLE.z, Y);
  term('tiefenruhe11', LABTERM.x, LABTERM.z, 0, 'tiefenruhe11', { brand: 'ARGUS' });
  P.shelf(c, 68.7, 72, -H2, { w: 2, jars: true });
  P.shelf(c, 68.7, 75, -H2, { w: 2, jars: true });
  P.desk(c, 64.5, 83.4, PI, { w: 2, clutter: true, screen: 'wave' });
  P.serverRack(c, 57, 83.6, 0);
  P.sign(c, 62, 3.0, 84.95, PI, ['PROBENSCHLEUSE', 'direkt ins Meer · 312 bar'], { sw: 2.2, sh: 0.5, ...konsortium });
  c.geo(new THREE.CylinderGeometry(0.55, 0.55, 0.2, 20), M.metalDark, 62, Y + 1.4, 84.85, 1, 1, 1, 0, H2, 0, false);
  lamp(60, 74, 4, { k: 5, color: 0xeaf8ff }); lamp(65, 80, 4, { k: 4, color: 0xeaf8ff });
  specs.push({ type: 'camera', id: 'A11cam2', floor: F, x: 68.6, y: Y + 3.4, z: 70.35, yaw: -0.72, sweep: 0.42, period: 9, off: 'winchLocked11' });
  spot('sample', SAMPLE.x, SAMPLE.z, 'Die Probe untersuchen', 'sample', { r: 2.6, h: 1.4, hide: 'dec_sample' });
  trig('labEnter11', [56, 70, 69, 85]);
  c.scan('sample11', SAMPLE.x, Y + 1.5, SAMPLE.z, 7);

  /* Windenraum mit Mondbecken */
  handles.pool = buildPool(c, Y);
  P.console_(c, WINCHCTL.x, WINCHCTL.z, H2, { w: 1.8, screen2: 'warn' });
  spot('winchCtl', WINCHCTL.x, WINCHCTL.z, 'Windensteuerung benutzen', 'winchCtl', { r: 2.3, h: 1.3, hide: 'winchLocked11' });
  handles.depth = depthBoard(c, 70.06, 3.0, 77, H2);
  for (const x of [72, 88]) for (const z of [72, 82]) lamp(x, z, 8, { k: 9, dist: 12, color: 0xdfe8f0 });
  c.light({ x: POOL.x, y: Y + 0.6, z: POOL.z, color: 0x2a9ab8, intensity: 3.5, distance: 9, group: 'argus' });
  P.generator(c, 88.5, 72.2, PI);
  P.pipe(c, 70.2, 71, 90.8, 71, 6.8, 0.18, M.paintYellow);
  P.sign(c, 80, 6.0, 70.05, 0, ['TR-1 · TIEFENLADUNG', 'Absenkung über Mondbecken · Freigabe Direktion'], { sw: 3.6, sh: 0.7, fg: '#ffd8d0', bg: '#2a1010' });
  trig('winchEnter', [70, 70, 91, 85]);
  c.scan('pool11', POOL.x, Y + 0.4, POOL.z, 10, { open: true });
  c.scan('charge11', POOL.x, Y + 5, POOL.z, 10, { open: true });

  /* Maschinenraum */
  P.generator(c, 97, 73.5, 0); P.generator(c, 103, 73.5, 0);
  P.pump(c, 97.5, 81); P.pump(c, 102.5, 81);
  P.pipe(c, 92.2, 78, 108.8, 78, 5.2, 0.2, M.metal);
  P.pipeV(c, 106.5, 83.2, 0, 6, 0.2, M.paintYellow);
  for (const x of [96, 104]) lamp(x, 77.5, 6, { k: 7, dist: 11, color: 0xfff0d8 });
  P.emergencyLamp(c, 108.95, 3.2, 72, -H2, { k: 2 });
  c.scan('engine11', 100, Y + 1.5, 73.5, 9);

  /* Brücke */
  P.console_(c, DETONATOR.x, DETONATOR.z, 0, { w: 2.0, screen: 'warn', screen2: 'warn' });
  spot('detonator', DETONATOR.x, DETONATOR.z, 'Am Zündpult entscheiden', 'detonator', { r: 2.4, h: 1.3, show: 'vargaTalk11', hide: 'dec_future' });
  P.console_(c, 124.5, 74, -H2, { w: 1.8 });
  P.console_(c, 124.5, 80, -H2, { w: 1.8, screen2: 'ui' });
  P.monitorWall(c, 118.5, 2.4, 86.95, PI, 7, 1.6);
  P.chair(c, 123.4, 74, H2); P.chair(c, 123.4, 80, H2);
  for (const z of [72, 82]) lamp(118, z, 4, { k: 5.5, color: 0xdfe8ff });
  lamp(121.5, 77, 4, { k: 4, dist: 7, color: 0xf0e4d0 });
  c.light({ x: 124, y: Y + 2.2, z: 77, color: 0x2f6a8a, intensity: 5, distance: 12, group: 'argus' });
  P.sign(c, 113.05, 3.2, 71, H2, ['BRÜCKE · ARGUS'], { sw: 1.8, sh: 0.4, sizes: [28], ...konsortium });
  specs.push({
    type: 'npc', id: 'varga11', floor: F, x: VARGA.x, z: VARGA.z, rot: -H2, minCh: 11, speaker: 'VARGA', talk: 'talkVarga', scan: 'varga11',
    suit: 0x1c2430, skin: 0xe0c2a8, hair: 0x9a9690, female: true, prompt: 'Mit Varga sprechen',
  });
  specs.push({ type: 'camera', id: 'A11cam3', floor: F, x: 110.3, y: Y + 3.4, z: 88.6, yaw: 2.87, sweep: 0.3, period: 9, off: 'winchLocked11' });
  trig('bridgeEnter', [114, 68, 125, 87]);
  // Draußen: die Lichter der Station in der Ferne und das Ankerseil
  const glow = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffe6b0, emissiveIntensity: 2.2 });
  for (let i = 0; i < 14; i++) c.box(glow, 150 + (i % 7) * 2.2, Y - 8 + Math.floor(i / 7) * 1.4, 70 + i * 1.3, 0.5, 0.25, 0.25, 0, false);
  c.geo(new THREE.CylinderGeometry(0.08, 0.08, 60, 6), M.metalDark, 136, Y - 10, 77, 1, 1, 1, 0, 0, 0.5, false);
  c.scan('station11', 128, Y + 2, 77, 30, { glass: true });

  for (const s of SENTRIES11) specs.push({ type: 'drone', floor: F, chapter: 11, sector: SECTOR, scan: 'sentry11', cause: 'argus', color: 0xcfe0ff, dmg: 30, offFlag: 'winchLocked11', ...s });
  return handles;
}

/** Glaszylinder mit der Probe G-1: ein leuchtender Faden aus dem Ursprung. */
function buildSample(c, x, z, Y) {
  const M = c.M;
  c.geo(new THREE.CylinderGeometry(0.75, 0.85, 0.5, 24), M.metalDark, x, Y + 0.25, z);
  c.geo(new THREE.CylinderGeometry(0.75, 0.75, 0.3, 24), M.metalDark, x, Y + 2.55, z);
  const glassMat = new THREE.MeshStandardMaterial({ color: 0xa8d0e0, transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.2, depthWrite: false });
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.9, 28, 1, true), glassMat);
  glass.position.set(x, Y + 1.45, z);
  glass.renderOrder = 6;
  c.add(glass);
  const fluidMat = new THREE.MeshStandardMaterial({ color: 0x0c0a1c, emissive: 0x3a2a7a, emissiveIntensity: 0.35, transparent: true, opacity: 0.35, roughness: 0.2, depthWrite: false });
  const fluid = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 1.8, 28), fluidMat);
  fluid.position.set(x, Y + 1.42, z);
  fluid.renderOrder = 5;
  c.add(fluid);
  const fibreMat = new THREE.MeshStandardMaterial({ color: 0x180c26, emissive: 0xb07aff, emissiveIntensity: 0.9, roughness: 0.4 });
  const fibre = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const pts = [];
    for (let k = 0; k <= 8; k++) pts.push(new THREE.Vector3(Math.sin(a + k * 0.7) * 0.16, -0.75 + k * 0.19, Math.cos(a + k * 0.7) * 0.16));
    fibre.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.025, 5), fibreMat));
  }
  fibre.position.set(x, Y + 1.45, z);
  c.add(fibre);
  c.circle(x, z, 0.9, 2.8);
  const light = c.light({ x, y: Y + 1.6, z: z + 0.9, color: 0xa878ff, intensity: 2.4, distance: 6, group: 'always', priority: 8 });
  return { fibre, fibreMat, fluidMat, light };
}

/** Das Mondbecken: offenes Wasser im Boden, Geländer, Seil der Ladung bis unter die Decke. */
function buildPool(c, Y) {
  const M = c.M, { x0, x1, z0, z1, x, z } = POOL;
  const waterMat = new THREE.MeshStandardMaterial({ color: 0x02121a, emissive: 0x0a5a74, emissiveIntensity: 0.4, roughness: 0.08, metalness: 0.3 });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), waterMat);
  water.rotation.x = -Math.PI / 2;
  water.position.set(x, Y + 0.03, z);
  c.add(water);
  // Rahmen und Geländer
  c.box(M.hazard, x, Y + 0.02, z0 - 0.15, x1 - x0 + 0.6, 0.04, 0.3, 0, false);
  c.box(M.hazard, x, Y + 0.02, z1 + 0.15, x1 - x0 + 0.6, 0.04, 0.3, 0, false);
  c.box(M.hazard, x0 - 0.15, Y + 0.02, z, 0.3, 0.04, z1 - z0, 0, false);
  c.box(M.hazard, x1 + 0.15, Y + 0.02, z, 0.3, 0.04, z1 - z0, 0, false);
  P.railing(c, x0 - 0.3, z0 - 0.3, x1 + 0.3, z0 - 0.3);
  P.railing(c, x0 - 0.3, z1 + 0.3, x1 + 0.3, z1 + 0.3);
  P.railing(c, x0 - 0.3, z0 - 0.3, x0 - 0.3, z1 + 0.3);
  P.railing(c, x1 + 0.3, z0 - 0.3, x1 + 0.3, z1 + 0.3);
  c.colliders.push({ x0: x0 - 0.35, x1: x1 + 0.35, z0: z0 - 0.35, z1: z1 + 0.35, y0: Y, y1: Y + 1.6, on: true, walk: false });
  // Umlenkrolle unter der Decke, Seil in die Tiefe
  c.geo(new THREE.TorusGeometry(0.7, 0.12, 10, 24), M.metal, x, Y + 7.2, z, 1, 1, 1, Math.PI / 2, 0, 0, false);
  c.box(M.metalDark, x, Y + 7.7, z, 3.2, 0.4, 0.5, 0, false);
  const cableMat = new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.5, metalness: 0.6 });
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 7.2, 8), cableMat);
  cable.position.set(x + 0.7, Y + 3.6, z);
  c.add(cable);
  // Marken am Seil zeigen die Bewegung
  const markMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xff5a2a, emissiveIntensity: 1.6 });
  const marks = [];
  for (let i = 0; i < 4; i++) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.12, 8), markMat);
    m.position.set(x + 0.7, Y + 1 + i * 1.8, z);
    c.add(m);
    marks.push(m);
  }
  return { water, waterMat, marks, markMat, x: x + 0.7, y0: Y };
}

/** Tafel mit der Seillänge der Ladung (Leinwand, wird im Spiel neu gezeichnet). */
function depthBoard(c, x, y, z, rot) {
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 192;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 1.2, roughness: 0.5 });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.98), mat);
  const [wx, wz] = c.L(x, z, rot, 0, 0.03);
  mesh.position.set(wx, c.y0 + y, wz);
  mesh.rotation.y = rot;
  c.add(mesh);
  c.box(c.M.metalDark, x, c.y0 + y, z, 2.7, 1.08, 0.04, rot, false);
  const draw = (len, locked, target) => {
    const g = cv.getContext('2d');
    g.fillStyle = '#0a0606'; g.fillRect(0, 0, 512, 192);
    g.fillStyle = locked ? '#3dff8a' : '#ff6a4a';
    g.font = 'bold 30px monospace';
    g.fillText('TR-1 · SEILLÄNGE', 24, 48);
    g.font = 'bold 64px monospace';
    g.fillText(len.toFixed(1).replace('.', ',') + ' m', 24, 120);
    g.font = '24px monospace';
    g.fillText(locked ? 'WINDE GESPERRT' : len >= target ? 'ZIEL · WARTET AUF ZÜNDUNG' : 'SINKT · ZIEL ' + target + ' m', 24, 168);
    tex.needsUpdate = true;
  };
  draw(CABLE11.start, false, CABLE11.target);
  return { draw };
}
