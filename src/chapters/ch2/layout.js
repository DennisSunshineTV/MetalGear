// Kapitel 2 · Beneath the Surface – Unterdeck von Nereid-9 (Ebene 2, 8 m unter der Station): Raster, Requisiten, Objekte.
import * as THREE from 'three';
import { Grid, T, isInteriorType } from '../../world/grid.js';
import * as P from '../../world/props.js';

export const UNDER_Y = -8;

export const ZONES2 = [
  { id: 'shaftHall', name: 'Unterdeck · Schachtvorraum', style: 'ind', floor: 'grate', h: 5, deck: true },
  { id: 'westCorr', name: 'Unterdeck · Westgang', style: 'std', h: 4, deck: true },
  { id: 'eastCorr', name: 'Unterdeck · Ostgang', style: 'ind', h: 4, deck: true },
  { id: 'southCorr', name: 'Unterdeck · Südgang', style: 'ind', h: 4, deck: true },
  { id: 'crew', name: 'Mannschaftsquartiere', style: 'office', floor: 'office', h: 4, deck: true },
  { id: 'archive', name: 'Datenarchiv', style: 'std', h: 4, deck: true },
  { id: 'hydro', name: 'Hydroponik', style: 'lab', floor: 'tile', h: 5, deck: true },
  { id: 'store2', name: 'Lager Unterdeck', style: 'ind', h: 4, deck: true },
  { id: 'ballast', name: 'Ballastkontrolle', style: 'ind', floor: 'grate', h: 6, deck: true },
  { id: 'moonpool', name: 'Mondbecken', style: 'ind', floor: 'grate', h: 8, deck: true },
];

/** Schacht unter dem Kontrollraum (gleiche Lage auf Ebene 0 und 2). */
export const SHAFT = { x: 87, z: 70, x0: 85, x1: 89, z0: 68, z1: 72 };
export const POOL = { x0: 80, z0: 97, x1: 93, z1: 106 };
export const BREACH = [103.5, 67, 111.5, 70];
export const MAP_VIEW2 = [46, 46, 142, 118];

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

/** Raster der Ebene 2. Z: Zonen-Index nach id, zones: gesamte Zonenliste. */
export function buildFloor2(W, H, Z, zones) {
  const g = new Grid(W, H, UNDER_Y, T.VOID);
  const R = (x0, z0, x1, z1, zone, type = T.FLOOR) => g.room(x0, z0, x1, z1, Z[zone], type);
  R(82, 62, 91, 74, 'shaftHall');
  R(58, 67, 80, 69, 'westCorr');
  R(93, 67, 118, 69, 'eastCorr');
  R(85, 76, 88, 88, 'southCorr');
  R(56, 52, 70, 65, 'crew');
  R(72, 55, 80, 65, 'archive');
  R(54, 71, 72, 86, 'hydro');
  R(96, 71, 104, 76, 'store2');
  R(120, 58, 134, 78, 'ballast');
  R(72, 90, 101, 112, 'moonpool');
  for (let z = SHAFT.z0; z < SHAFT.z1; z++) for (let x = SHAFT.x0; x < SHAFT.x1; x++) g.set(x, z, T.LIFT);
  // Becken: offenes Wasser nach unten (nicht begehbar, ohne Boden)
  for (let z = POOL.z0; z <= POOL.z1; z++) for (let x = POOL.x0; x <= POOL.x1; x++) g.set(x, z, T.VOID);

  const d = (...a) => doorCells(g, zones, ...a);
  const doors = [
    d('deckWest', 81, 67, 81, 68),
    d('deckEast', 92, 67, 92, 68),
    d('deckSouth', 86, 75, 87, 75),
    d('moonpool', 86, 89, 87, 89, { lock: 'pressure', label: 'Druckschott Mondbecken' }),
    d('crew', 62, 66, 63, 66),
    d('archive', 75, 66, 76, 66),
    d('hydro', 62, 70, 63, 70),
    d('store2', 99, 70, 100, 70),
    d('ballast', 119, 67, 119, 68),
  ];
  // Sichtfenster vom Ostgang in die Ballastkontrolle
  for (let z = 72; z <= 76; z++) g.set(119, z, T.GLASS);
  return { g, doors };
}

/** Requisiten, Lichter und Objekt-Spezifikationen der Ebene 2. Gibt Griffe für Effekte zurück. */
export function populate2(c, specs) {
  const M = c.M, PI = Math.PI, H2 = PI / 2, Y = UNDER_Y;
  const F = 2;
  const term = (id, x, z, rot, kind, extra = {}) => specs.push({ type: 'terminal', id, floor: F, x, z, rot, kind, ...extra });
  const note = (id, x, y, z, rot, extra = {}) => specs.push({ type: 'note', id, floor: F, x, y, z, rot, ...extra });
  const pick = (id, item, x, y, z) => specs.push({ type: 'pickup', id, item, floor: F, x, y: Y + y, z });
  const trig = (id, rect, event = id) => specs.push({ type: 'trigger', id, floor: F, rect, once: true, event });
  const deckLamp = (x, z, h, o = {}) => P.ceilingLamp(c, x, z, h, 'deck', { k: 8, dist: 11, ...o });
  const handles = { bio: [], bioLights: [], steam: [] };

  /* Schachtvorraum */
  for (const [x, z] of [[85.1, 68.1], [88.9, 68.1], [85.1, 71.9], [88.9, 71.9]]) P.pipeV(c, x, z, 0, 5, 0.1, M.paintYellow);
  c.box(M.hazard, 87, Y + 0.012, 72.05, 4, 0.02, 0.12, 0, false);
  c.box(M.hazard, 87, Y + 0.012, 67.95, 4, 0.02, 0.12, 0, false);
  P.sign(c, 82.05, 3.4, 70, H2, ['UNTERDECK', 'Ebene −1 · Versorgung'], { sw: 2.4, sh: 0.7 });
  P.sign(c, 86.5, 3.3, 74.95, PI, ['MONDBECKEN ↓', 'Druckschott Süd'], { sw: 2.2, sh: 0.7, fg: '#ffd27a' });
  P.cableTray(c, 82, 64, 92, 64, 4.6);
  P.pipe(c, 82, 62.4, 92, 62.4, 4.2, 0.2, M.paintBlue);
  P.crate(c, 83.2, 63.4, 0.2, { h: 1.1 }); P.crate(c, 84.4, 63.1, -0.3, { h: 0.7, w: 0.8, d: 0.8, mat: M.paintOrange });
  P.locker(c, 91.65, 63.5, -H2, { n: 3, mat: M.metalDark });
  P.crate(c, 90.6, 73.6, 0.1, { h: 0.9, mat: M.metal });
  deckLamp(86.5, 65, 5); deckLamp(86.5, 73.5, 5, { k: 6 });
  P.emergencyLamp(c, 82.05, 3.4, 65, H2, { k: 2.6 }); P.emergencyLamp(c, 91.95, 3.4, 72, -H2, { k: 2.6 });
  specs.push({ type: 'lift', id: 'shaft', floor: 0, floors: [0, 2], x: SHAFT.x, z: SHAFT.z, rect: [SHAFT.x0, SHAFT.z0, SHAFT.x1, SHAFT.z1], panel: { x: 88.55, z: 71.55 }, need: 'shaftOpen', prompts: ['Wartungsschacht: hinunter zum Unterdeck', 'Wartungsschacht: hinauf zum Kontrollraum'], names: ['Wartungsschacht · Zentraler Kontrollraum', 'Wartungsschacht · Unterdeck, −8 m'], locked: 'Der Wartungsschacht ist verriegelt.' });
  trig('deckArrive', [82, 62, 92, 75]);

  /* Westgang */
  P.pipe(c, 58, 66.35, 81, 66.35, 3.5, 0.16);
  P.cableTray(c, 58, 68, 81, 68, 3.75);
  for (const x of [62, 70, 78]) deckLamp(x, 68, 4, { k: 6 });
  P.emergencyLamp(c, 66, 3.0, 69.95, PI); P.emergencyLamp(c, 74, 3.0, 66.05, 0);
  P.sign(c, 64.6, 3.25, 66.05, 0, ['MANNSCHAFT'], { sw: 1.8, sh: 0.4, sizes: [36] });
  P.sign(c, 77.6, 3.25, 66.05, 0, ['DATENARCHIV'], { sw: 1.8, sh: 0.4, sizes: [36] });
  P.sign(c, 64.6, 3.25, 69.95, PI, ['HYDROPONIK'], { sw: 1.8, sh: 0.4, sizes: [36] });
  P.crate(c, 58.8, 68.9, 0.2, { h: 0.8 });

  /* Mannschaftsquartiere */
  for (const [x, z, r] of [[57.2, 53.6, 0], [57.2, 57.6, 0], [57.2, 61.6, 0], [69.3, 53.6, PI], [69.3, 57.6, PI], [69.3, 61.6, PI]]) P.bed(c, x, z, r + H2);
  P.locker(c, 63, 52.35, 0, { n: 4 });
  P.locker(c, 66.6, 52.35, 0, { n: 2, mat: M.paintOrange });
  P.desk(c, 63.2, 60.2, 0, { w: 2.2, monitor: false, mat: M.wood });
  term('crewTerm', 63.2, 60.25, 0, 'desk', { story: 'crewTerm', y: 0.77 });
  P.chair(c, 63.2, 61.5, PI); P.chair(c, 61.6, 58.6, 1.1, true);
  P.papers(c, 62, 63, 9, 2.5);
  P.whiteboard(c, 60.5, 1.9, 52.06, 0, ['KOJE 3: WREN', 'Funkstille ist kein Grund', 'für schlechte Laune!']);
  note('mila', 56.06, 1.5, 60.6, H2, { label: 'Zeichnung ansehen', paper: true });
  note('crewRoster', 70.94, 1.5, 59.6, -H2, { label: 'Kojenplan lesen', paper: true });
  pick('med5', 'medkit', 68.4, 0.02, 64.4);
  P.coffee(c, 56.6, 64.6, H2);
  deckLamp(60, 56, 4, { k: 6 }); deckLamp(66, 61, 4, { k: 6, flicker: 0.4 });
  P.emergencyLamp(c, 70.95, 3.0, 55, -H2, { k: 2.2 });
  trig('crewEnter', [56, 52, 71, 64]);

  /* Datenarchiv */
  for (const z of [56.2, 58.2, 60.2]) { P.serverRack(c, 72.6, z, H2); P.serverRack(c, 79.4, z, -H2); }
  P.monitorWall(c, 76, 2.4, 55.0, 0, 4, 1.8);
  term('archive', 76, 57.4, 0, 'console', { story: 'archive', w: 2.0, code: '4128', codeLabel: 'Datenarchiv' });
  P.chair(c, 76, 58.8, PI);
  P.papers(c, 76, 63, 6, 2);
  deckLamp(76, 59, 4, { k: 6 }); deckLamp(76, 63.5, 4, { k: 5 });
  P.emergencyLamp(c, 80.95, 3.0, 63, -H2, { k: 2.2 });
  c.scan('archiveCore', 76, Y + 1.6, 55.4, 10);

  /* Hydroponik */
  for (let i = 0; i < 4; i++) {
    const z = 73.5 + i * 3.4;
    for (const x of [57, 60.5, 64]) P.planter(c, x, z);
  }
  for (const z of [74, 78, 82]) P.tank(c, 71.2, z, { color: 0x2ef0d0 });
  P.console_(c, 68, 85.5, PI, { screen2: 'warn' });
  term('hydroCtl', 66, 85.6, PI, 'console', { story: 'hydroCtl', w: 1.8 });
  // Lagernische mit Dichtmasse
  P.shelf(c, 54.4, 84.4, H2, { w: 2 });
  pick('sealant', 'sealant', 54.8, 1.05, 85.6);
  note('sealantList', 54.06, 1.5, 82.2, H2, { label: 'Materialliste lesen', paper: true, noLog: false });
  // Biofilm-Bewuchs
  const bio = new THREE.MeshStandardMaterial({ color: 0x0a2a28, emissive: 0x2ef0d0, emissiveIntensity: 1.6, roughness: 0.5 });
  handles.bio.push(bio);
  const bmat = bio;
  // Bewuchs als flache Polster an Westwand, Boden und Decke
  const blob = new THREE.SphereGeometry(0.5, 12, 8);
  for (let i = 0; i < 36; i++) {
    const kind = i % 3, s = 0.45 + (i % 4) * 0.22;
    const x = 54.8 + (i * 7.31) % 17.4, z = 71.6 + (i * 4.17) % 14.8;
    if (kind === 0) c.geo(blob, bmat, 54.02, Y + 0.3 + (i % 6) * 0.72, 71.7 + (i * 1.73) % 14.6, 0.1, s, s * 1.4, 0, 0, 0, false);
    else if (kind === 1) c.geo(blob, bmat, x, Y + 0.015, z, s * 1.5, 0.05, s * 1.1, i, 0, 0, false);
    else c.geo(blob, bmat, x, Y + 4.985, z, s * 1.7, 0.05, s * 1.2, i, 0, 0, false);
  }
  // Ranken entlang der Kabeltrasse zum Mondbecken
  for (let i = 0; i < 9; i++) c.geo(blob, bmat, 55 + i * 2.1, Y + 4.5, 79 + Math.sin(i) * 0.15, 0.9, 0.08, 0.22, 0, 0, 0, false);
  for (const [x, z] of [[58.5, 75], [62, 80], [66.5, 76.5], [59, 84]]) P.bioStalks(c, x, Y, z, 6);
  P.cableTray(c, 54, 79, 73, 79, 4.6);
  for (const [x, z] of [[58, 76], [66, 76], [62, 83]]) deckLamp(x, z, 5, { k: 7 });
  handles.bioLights.push(c.light({ x: 60, y: Y + 1.5, z: 78, color: 0x2ef0d0, intensity: 3.2, distance: 12, group: 'always' }));
  handles.bioLights.push(c.light({ x: 68, y: Y + 1.2, z: 83, color: 0x2ef0d0, intensity: 2.2, distance: 9, group: 'always' }));
  c.scan('biofilm2', 62, Y + 0.8, 80, 12);
  for (const [x, z] of [[59, 77.5], [66, 80.5], [61.5, 84]]) specs.push({ type: 'driftling', floor: F, x, z, y: Y + 2.4, home: 'hydro', bounds: [54.6, 71.6, 72.4, 86.4] });
  trig('hydroEnter', [54, 71, 73, 76]);

  /* Lager Unterdeck */
  P.shelf(c, 97, 76.6, PI, { w: 1.8 }); P.shelf(c, 100, 76.6, PI, { w: 1.8 });
  P.crate(c, 103.2, 72, 0.3, { h: 0.9 }); P.crate(c, 103.4, 74.6, 0, { h: 1.3, mat: M.paintOrange });
  pick('med6', 'medkit', 98.5, 0.02, 72.6);
  note('storeNote', 104.94, 1.5, 73.5, -H2, { label: 'Notiz lesen', paper: true });
  deckLamp(100, 73.5, 4, { k: 6 });

  /* Ostgang mit Rumpfriss */
  P.pipe(c, 93, 66.35, 119, 66.35, 3.5, 0.2);
  P.pipe(c, 93, 69.65, 119, 69.65, 0.35, 0.16, M.paintBlue);
  P.cableTray(c, 93, 68, 119, 68, 3.75);
  for (const [x, f] of [[96, 0], [101, 0.3], [114, 0.6]]) deckLamp(x, 68, 4, { k: 6, flicker: f });
  P.emergencyLamp(c, 107.5, 3.0, 69.95, PI, { k: 3.2, flicker: 0.5 });
  P.sign(c, 102.6, 3.2, 66.05, 0, ['ACHTUNG', 'Rumpfriss · Druckgefahr'], { sw: 2.0, sh: 0.6, fg: '#ffd27a' });
  P.sign(c, 118.95, 3.25, 68, -H2, ['BALLASTKONTROLLE'], { sw: 2.0, sh: 0.4, sizes: [32] });
  // Riss in der Wand (dunkle Platten, verbogene Streben)
  c.box(M.metalDark, 107.5, Y + 1.8, 66.92, 3.0, 2.4, 0.08, 0, false);
  for (let i = 0; i < 5; i++) c.box(M.rust, 106.2 + i * 0.65, Y + 1.0 + (i % 2) * 1.2, 66.96, 0.08, 1.4, 0.08, 0.3 * (i - 2), false);
  specs.push({ type: 'pressure', id: 'breach', floor: F, rect: BREACH, rate: 16, off: 'breachSealed', src: { x: 107.5, y: Y + 1.7, z: 67.0 } });
  specs.push({ type: 'leak', id: 'leak', floor: F, x: 107.5, y: Y + 1.6, z: 67.35 });
  c.scan('breach', 107.5, Y + 1.7, 67.1, 9);
  trig('breachNear', [94, 67, 101, 70]);

  /* Ballastkontrolle */
  for (const [x, z] of [[124, 61.5], [129, 61.5], [133, 61.5]]) P.pump(c, x, z, { r: 1.3, h: 4.6, mat: M.paintBlue });
  for (const z of [66, 70]) P.pipe(c, 120, z, 135, z, 4.8, 0.3);
  P.pipeV(c, 127, 66, 0, 6, 0.2); P.pipeV(c, 131, 70, 0, 6, 0.2);
  P.console_(c, 130.6, 76.6, PI);
  term('ballastCtl', 127.6, 76.65, PI, 'console', { story: 'ballastCtl', w: 2.2 });
  note('ballastManual', 134.94, 1.5, 73, -H2, { label: 'Handbuch lesen', paper: true });
  P.sign(c, 127, 4.6, 57.05, 0, ['BALLAST T1 · T2 · T3'], { sw: 3.2, sh: 0.5, sizes: [40] });
  for (const [x, z] of [[124, 66], [130, 66], [124, 73], [130, 73]]) deckLamp(x, z, 6, { k: 9, dist: 13 });
  P.emergencyLamp(c, 120.05, 3.4, 61, H2); P.emergencyLamp(c, 134.95, 3.4, 69, -H2);
  c.scan('ballastTanks', 129, Y + 2.5, 61.5, 12);
  trig('ballastEnter', [120, 58, 135, 79]);

  /* Südgang */
  P.pipe(c, 85.4, 76, 85.4, 89, 3.5, 0.14);
  P.cableTray(c, 87.6, 76, 87.6, 89, 3.75);
  deckLamp(86.5, 80, 4, { k: 5, rot: H2 }); deckLamp(86.5, 86, 4, { k: 5, rot: H2 });
  P.emergencyLamp(c, 88.95, 3.0, 83, -H2, { k: 2.6 });
  P.sign(c, 86.5, 3.3, 88.95, PI, ['DRUCKSCHOTT', 'Mondbecken · Dock 1'], { sw: 2.2, sh: 0.7, fg: '#ffd27a' });
  trig('pressureDoorNear', [85, 84, 89, 89]);

  /* Mondbecken */
  const pw = POOL.x1 - POOL.x0 + 1, pd = POOL.z1 - POOL.z0 + 1, pcx = POOL.x0 + pw / 2, pcz = POOL.z0 + pd / 2;
  // Beckenwände nach unten und Rand
  c.box(M.metalDark, pcx, Y - 3, POOL.z0 - 0.05, pw, 6, 0.1, 0, false);
  c.box(M.metalDark, pcx, Y - 3, POOL.z1 + 1.05, pw, 6, 0.1, 0, false);
  c.box(M.metalDark, POOL.x0 - 0.05, Y - 3, pcz, 0.1, 6, pd, 0, false);
  c.box(M.metalDark, POOL.x1 + 1.05, Y - 3, pcz, 0.1, 6, pd, 0, false);
  c.box(M.hazard, pcx, Y + 0.02, POOL.z0 - 0.2, pw + 0.4, 0.04, 0.3, 0, false);
  c.box(M.hazard, pcx, Y + 0.02, POOL.z1 + 1.2, pw + 0.4, 0.04, 0.3, 0, false);
  P.railing(c, POOL.x0 - 0.3, POOL.z0 - 0.3, POOL.x1 + 1.3, POOL.z0 - 0.3);
  P.railing(c, POOL.x0 - 0.3, POOL.z1 + 1.3, POOL.x1 + 1.3, POOL.z1 + 1.3);
  P.railing(c, POOL.x0 - 0.3, POOL.z0 - 0.3, POOL.x0 - 0.3, POOL.z1 + 1.3);
  P.railing(c, POOL.x1 + 1.3, POOL.z0 - 0.3, POOL.x1 + 1.3, POOL.z1 + 1.3);
  // Decke über dem Becken (das Raster hat dort keine)
  c.box(M.metalDark, pcx, Y + 8.05, pcz, pw, 0.1, pd, 0, false);
  // Wasser
  const waterMat = new THREE.MeshStandardMaterial({ color: 0x06343c, emissive: 0x0b5a58, emissiveIntensity: 0.55, roughness: 0.12, metalness: 0.35, transparent: true, opacity: 0.86 });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(pw, pd, 1, 1), waterMat);
  water.rotation.x = -PI / 2; water.position.set(pcx, Y - 0.7, pcz);
  c.add(water);
  handles.water = water;
  handles.poolLight = c.light({ x: pcx, y: Y + 0.6, z: pcz, color: 0x2ef0d0, intensity: 6, distance: 22, group: 'always', priority: 8 });
  // Dockkran und leere Halteklammern
  c.box(M.paintYellow, pcx, Y + 6.6, pcz, 0.5, 0.5, pd + 3, 0);
  c.box(M.paintYellow, pcx, Y + 3.3, POOL.z0 - 1.6, 0.5, 6.6, 0.5);
  c.box(M.metal, pcx, Y + 5.2, pcz, 0.12, 2.8, 0.12, 0, false);
  for (const s of [-1, 1]) c.box(M.metalDark, pcx + s * 2.2, Y - 0.2, pcz, 0.4, 0.5, 5, 0, false);
  P.console_(c, 84.4, 94.4, PI);
  term('dock', 86.6, 94.45, PI, 'console', { story: 'dock', w: 2.0, power: 'deck' });
  P.sign(c, 86.5, 5.4, 90.05, 0, ['MONDBECKEN · DOCK 1', 'Tauchboot NEREUS'], { sw: 3.4, sh: 0.9, sizes: [46, 30] });
  for (const [x, z] of [[76, 93], [97, 93], [76, 109], [97, 109]]) P.crate(c, x, z, (x + z) % 1.2, { h: 1.1, mat: (x > 90 ? M.paintOrange : M.metal) });
  P.locker(c, 72.35, 100, H2, { n: 4, mat: M.paintOrange });
  for (const [x, z] of [[78, 95], [95, 95], [78, 108], [95, 108], [86.5, 92.5], [86.5, 110]]) deckLamp(x, z, 8, { k: 20, dist: 20 });
  P.emergencyLamp(c, 72.05, 3.6, 95, H2); P.emergencyLamp(c, 101.95, 3.6, 105, -H2);
  c.scan('moonpool', pcx, Y - 0.5, pcz, 16, { open: true });
  trig('moonpoolEnter', [72, 90, 102, 96]);

  return handles;
}
