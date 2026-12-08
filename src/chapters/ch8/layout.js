// Kapitel 8 · No Return – Bohrstollen 12 unter Labor Null (Ebene 8, −40 m) und der Notausstieg auf dem Meeresgrund (Ebene 0).
import * as THREE from 'three';
import { Grid, T, isInteriorType } from '../../world/grid.js';
import { makeWaterNormal } from '../../world/builder.js';
import * as P from '../../world/props.js';

export const STOLLEN_Y = -40;

const b12 = { b12: true };
export const ZONES8 = [
  { id: 'nExit', name: 'Notausstieg 12 · geflutet', style: 'ind', floor: 'grate', h: 4, wet: true },
  { id: 'bCanal', name: 'Kühlkanal K-2', style: 'ind', floor: 'grate', h: 3, ...b12, env: 'canal8' },
  { id: 'bGallery', name: 'Bohrstollen 12', style: 'outpost', floor: 'grate', h: 5, ...b12 },
  { id: 'bDrill', name: 'Bohrkopf · Bohrung 12', style: 'outpost', floor: 'grate', h: 6, ...b12, env: 'drill' },
  { id: 'bPump', name: 'Pumpenstation', style: 'ind', floor: 'grate', h: 4, ...b12 },
  { id: 'bComm', name: 'Fernmeldenische', style: 'ind', h: 4, ...b12 },
  { id: 'bCamp', name: 'Bohrcamp · Halcyon 2029', style: 'outpost', h: 4, ...b12, env: 'camp' },
  { id: 'bRiser', name: 'Notaufstieg', style: 'ind', floor: 'grate', h: 4, ...b12 },
];

/** Notaufstieg: gleiche Liftzellen im Bohrstollen (Ebene 8) und im Notausstieg auf dem Meeresgrund (Ebene 0). */
export const RISER = { x: 105.5, z: 124.5, x0: 104, x1: 107, z0: 123, z1: 126, panel: { x: 106.55, z: 123.45 } };
export const START8 = { x: 94, z: 109.6 };
export const PUMPS = { x: 117, z: 124.5 };
export const PHONE = { x: 84, z: 140 };
export const SHAFT12 = { x: 66.5, z: 134 };
export const CAPSULE = { x: 80, z: 136 };
export const MAP_VIEW8 = [56, 102, 124, 146];
/** Wasserspiegel im Stollen (Meter über dem Boden): Start, untergetaucht ab, Maximum; Anstieg und Abpumpen pro Sekunde. */
export const WATER8 = { start: 0.12, under: 1.5, max: 2.4, rise: 0.013, drain: 0.07, low: 0.06 };
/** Ventilmatrix der Pumpenstation: 3 × 3 Ventile, Drehen schaltet das Ventil und seine Nachbarn um. 1 = offen. */
export const VALVES = { start: [1, 0, 0, 0, 1, 0, 0, 0, 0], names: ['Zulauf Nord', 'Stollen Mitte', 'Zulauf Ost', 'Kanal West', 'Hauptleitung', 'Kanal Ost', 'Sumpf West', 'Steigrohr', 'Sumpf Ost'] };

/** Abbilder, die mit dem Wasser aus der Synthesehalle in den Stollen gespült wurden. */
export const ABBILDER8 = [
  { id: 'a8_gal', x: 104, z: 131, r: 1, path: [[80, 131], [116, 131]], show: 'floodOn' },
  { id: 'a8_drill', x: 68, z: 134, r: 2.5, show: 'floodOn', female: true },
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

const liftCells = (g) => { for (let z = RISER.z0; z < RISER.z1; z++) for (let x = RISER.x0; x < RISER.x1; x++) g.set(x, z, T.LIFT); };

/** Ebene 0: geflutete Ausstiegskammer auf dem Meeresgrund südöstlich der Station. Liefert die Tür. */
export function addExit8(g0, zones, Z) {
  g0.room(104, 122, 108, 126, Z.nExit);
  liftCells(g0);
  return doorCells(g0, zones, 'exit8', 105, 127, 106, 127);
}

export function buildFloor8(W, H, Z, zones) {
  const g = new Grid(W, H, STOLLEN_Y, T.VOID);
  const R = (x0, z0, x1, z1, zone) => g.room(x0, z0, x1, z1, Z[zone]);
  R(62, 126, 72, 136, 'bDrill');
  R(73, 128, 118, 133, 'bGallery');
  R(92, 108, 95, 126, 'bCanal');
  R(110, 120, 117, 126, 'bPump');
  R(80, 135, 87, 140, 'bComm');
  R(95, 135, 102, 140, 'bCamp');
  R(104, 122, 108, 126, 'bRiser');
  // Der Kanal mündet offen in den Stollen
  for (let x = 92; x <= 95; x++) { g.set(x, 127, T.FLOOR); g.setZone(x, 127, Z.bCanal); }
  liftCells(g);
  const d = (...a) => doorCells(g, zones, ...a);
  const doors = [
    d('b_pump', 113, 127, 114, 127),
    d('b_comm', 83, 134, 84, 134),
    d('b_camp', 98, 134, 99, 134),
    d('b_riser', 105, 127, 106, 127, {
      lock: 'story', flag: 'riserOpen', label: 'Druckschott', lockEvent: 'riserDoor',
      lockText: 'Druckschott zum Notaufstieg. Auf dieser Seite steht Wasser, dahinter ist es trocken: Es öffnet nicht gegen den Druck.',
    }),
  ];
  return { g, doors };
}

/* ------------------------------------------------------------ Ebene 0: Notausstieg */
export function populateStation8(c, specs) {
  const M = c.M, H2 = Math.PI / 2;
  for (const [x, z] of [[104.2, 122.2], [108.8, 122.2]]) P.pipeV(c, x, z, 0, 4, 0.1, M.paintYellow);
  c.box(M.hazard, RISER.x, 0.012, 122.95, 3, 0.02, 0.12, 0, false);
  P.sign(c, 106.5, 3.1, 122.05, 0, ['NOTAUSSTIEG 12', 'Bohrstollen · −40 m'], { sw: 2.4, sh: 0.55, fg: '#ffd23a', bg: '#1a1d22' });
  P.emergencyLamp(c, 104.05, 3.0, 125, H2, { k: 2.6 });
  c.light({ x: 106, y: 2.6, z: 128.8, color: 0xffb070, intensity: 3, distance: 7, group: 'always' });
  specs.push({
    type: 'lift', id: 'riser', floor: 0, floors: [0, 8], x: RISER.x, z: RISER.z, rect: [RISER.x0, RISER.z0, RISER.x1, RISER.z1], panel: RISER.panel,
    need: 'riserOpen', prompts: ['Notaufstieg: hinunter zum Bohrstollen', 'Notaufstieg: hinauf zum Meeresgrund'],
    names: ['Notausstieg 12 · Meeresgrund', 'Bohrstollen 12 · −40 m'], lockedPrompt: 'Notaufstieg untersuchen', silentLock: () => true,
    locked: 'Gesperrt.', lockEvent: 'riserLocked',
  });
  c.scan('exit8', 106, 2, 128.2, 9, { minCh: 8 });
  specs.push({ type: 'trigger', id: 'exitOut', floor: 0, rect: [100, 128.2, 112, 134], once: true, event: 'exitOut', minCh: 8 });
  specs.push({ type: 'capsule8', id: 'capsule8', floor: 0, x: CAPSULE.x, z: CAPSULE.z });
}

/* ------------------------------------------------------------ Ebene 8: Bohrstollen 12 */
export function populate8(c, specs) {
  const M = c.M, Y = STOLLEN_Y, F = 8, PI = Math.PI, H2 = PI / 2;
  const term = (id, x, z, rot, kind, extra = {}) => specs.push({ type: 'terminal', id, floor: F, x, z, rot, kind, ...extra });
  const trig = (id, rect, event = id) => specs.push({ type: 'trigger', id, floor: F, rect, once: true, event });
  const lamp = (x, z, h, o = {}) => P.ceilingLamp(c, x, z, h, 'always', { k: 5, dist: 10, color: 0xffd8a8, ...o });
  const handles = {};
  const steel = new THREE.MeshStandardMaterial({ color: 0x5a5148, roughness: 0.8, metalness: 0.5 });

  /* Kühlkanal: schräger Einlauf von Labor Null, Rohre, Gitterboden */
  c.box(M.metalDark, 94, Y + 2.6, 108.6, 3.6, 0.2, 1.6, 0, false);
  for (const z of [108.4, 108.9]) c.box(M.metal, 94, Y + 2.48, z, 3.4, 0.06, 0.08, 0, false);
  P.pipe(c, 92.3, 108, 92.3, 127, 2.5, 0.16, M.rust);
  P.pipe(c, 95.7, 108, 95.7, 127, 0.4, 0.12, M.metal);
  P.sign(c, 94, 2.0, 108.05, 0, ['KÜHLKANAL K-2', 'Ablauf Synthesehalle → Stollen 12'], { sw: 2.6, sh: 0.5 });
  P.emergencyLamp(c, 92.05, 2.4, 114, H2, { k: 2.2 });
  P.emergencyLamp(c, 95.95, 2.4, 122, -H2, { k: 2.2 });
  c.scan('canal8', 94, Y + 2.4, 108.8, 8);
  trig('canalStart', [91, 107, 97, 113]);

  /* Stollen: Bögen, Schienen, Kabel, Lampen */
  for (let x = 75; x <= 117; x += 4) {
    c.box(steel, x, Y + 2.4, 128.15, 0.3, 4.8, 0.3, 0, true);
    c.box(steel, x, Y + 2.4, 133.85, 0.3, 4.8, 0.3, 0, true);
    c.box(steel, x, Y + 4.85, 131, 0.3, 0.3, 6, 0, false);
  }
  for (const z of [130.2, 131.8]) c.box(M.rust, 96, Y + 0.06, z, 46, 0.08, 0.1, 0, false);
  for (let x = 74; x < 118; x += 1.2) c.box(M.wood, x, Y + 0.03, 131, 0.25, 0.05, 2.2, 0, false);
  P.cableTray(c, 73.5, 128.4, 118.5, 128.4, 4.2);
  for (const x of [79, 89, 101, 111]) lamp(x, 131, 5, { k: 4.5, flicker: x === 89 ? 0.4 : 0 });
  P.emergencyLamp(c, 118.95, 3, 131, -H2, { k: 2.4 });
  P.sign(c, 100.5, 3.8, 128.05, 0, ['BOHRSTOLLEN 12', 'Halcyon-Erkundung 2029 · Konsortium'], { sw: 3.2, sh: 0.62, fg: '#e8d8b8', bg: '#1c1a16' });
  P.sign(c, 106, 3.4, 128.05, 0, ['NOTAUFSTIEG ↑'], { sw: 1.6, sh: 0.38, sizes: [30], fg: '#ffd23a' });
  P.sign(c, 114, 3.4, 128.05, 0, ['PUMPEN'], { sw: 1.2, sh: 0.36, sizes: [30] });
  P.sign(c, 84, 3.4, 133.95, PI, ['FERNMELDUNG'], { sw: 1.6, sh: 0.36, sizes: [30] });
  P.sign(c, 99, 3.4, 133.95, PI, ['BOHRCAMP'], { sw: 1.4, sh: 0.36, sizes: [30] });
  // Lore mit Bohrkernen, Fässer
  c.box(M.rust, 88, Y + 0.55, 131, 1.6, 0.7, 1.1, 0, true);
  for (const s of [-1, 1]) for (const t of [-0.5, 0.5]) c.geo(new THREE.CylinderGeometry(0.18, 0.18, 0.12, 10), M.metalDark, 88 + t, Y + 0.18, 131 + s * 0.56, 1, 1, 1, 0, H2, 0, false);
  c.circle(88, 131, 0.9, 1.2);
  P.drillCores(c, 110, 133.4, 0);
  for (const [x, z] of [[76.3, 133.2], [77.1, 133.4], [117.6, 128.6]]) { c.geo(new THREE.CylinderGeometry(0.3, 0.3, 0.9, 12), M.paintOrange, x, Y + 0.45, z); c.circle(x, z, 0.32, 1); }
  specs.push({ type: 'pickup', id: 'flare8', item: 'flare', floor: F, x: 117.6, y: Y + 0.95, z: 128.6 });
  trig('stollenEnter', [73, 128, 119, 134]);
  c.scan('stollen', 100.5, Y + 3.8, 128.2, 12);

  /* Bohrkopf »Maulwurf II« und Bohrung 12 */
  const drill = new THREE.MeshStandardMaterial({ color: 0x8a6a2a, roughness: 0.6, metalness: 0.6 });
  c.geo(new THREE.CylinderGeometry(2.0, 2.0, 7, 24), drill, 68.5, Y + 2.3, 129.4, 1, 1, 1, 0, 0, H2);
  c.geo(new THREE.CylinderGeometry(2.3, 2.3, 0.5, 24), M.metalDark, 64.8, Y + 2.3, 129.4, 1, 1, 1, 0, 0, H2);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * PI * 2;
    c.geo(new THREE.ConeGeometry(0.22, 0.6, 6), M.metal, 64.3, Y + 2.3 + Math.sin(a) * 1.7, 129.4 + Math.cos(a) * 1.7, 1, 1, 1, 0, 0, H2);
  }
  c.box(M.metalDark, 71.4, Y + 0.5, 129.4, 2.2, 1.0, 3.0, 0, true);
  c.box(M.hazard, 68.5, Y + 4.32, 129.4, 6.6, 0.05, 0.3, 0, false);
  for (const x of [65.5, 68.5, 71.5]) c.circle(x, 129.4, 2.0, 4.5);
  P.sign(c, 72.95, 4.2, 135.5, -H2, ['MAULWURF II'], { sw: 1.6, sh: 0.4, sizes: [32], fg: '#ffd23a' });
  // Bohrung 12: verschweißter Deckel im Boden, darunter pulsiert es
  c.geo(new THREE.CylinderGeometry(1.6, 1.7, 0.16, 28), M.metalDark, SHAFT12.x, Y + 0.08, SHAFT12.z);
  for (let i = 0; i < 4; i++) c.box(M.metal, SHAFT12.x, Y + 0.18, SHAFT12.z - 1.05 + i * 0.7, 2.9, 0.06, 0.12, 0, false);
  c.geo(new THREE.TorusGeometry(1.62, 0.07, 8, 32), M.hazard, SHAFT12.x, Y + 0.17, SHAFT12.z, 1, 1, 1, 0, H2, 0, false);
  P.sign(c, 62.05, 2.4, 134, H2, ['BOHRUNG 12', 'VERSIEGELT · 2031'], { sw: 2.2, sh: 0.55, fg: '#ffd8d0', bg: '#2a1010' });
  handles.shaftLight = c.light({ x: SHAFT12.x, y: Y + 0.6, z: SHAFT12.z, color: 0x2ad8c8, intensity: 2, distance: 6, group: 'always' });
  // Hanne Voss: Helm und Tauchrekorder neben dem Deckel
  c.geo(new THREE.SphereGeometry(0.5, 16, 12), M.paintYellow, 63.9, Y + 0.18, 131.9, 0.34 * 2, 0.36 * 2, 0.34 * 2, 0.4, 1.2, 0.3);
  c.geo(new THREE.SphereGeometry(0.5, 16, 12), M.glassDark, 64.05, Y + 0.2, 132.05, 0.28 * 2, 0.2 * 2, 0.18 * 2, 0.4, 1.2, 0.3, false);
  specs.push({ type: 'note', id: 'hanneRec', floor: F, x: 64.7, y: 0.08, z: 132.6, rot: 0.6, paper: false, label: 'Tauchrekorder ansehen' });
  c.scan('maulwurf', 66, Y + 2.6, 129.4, 10);
  c.scan('bohrung12', SHAFT12.x, Y + 0.3, SHAFT12.z, 7);
  c.scan('hanneHelmet', 63.9, Y + 0.3, 131.9, 5);
  lamp(67, 134, 6, { k: 3.5, flicker: 0.25 });
  trig('drillEnter', [62, 126, 72.6, 137]);

  /* Pumpenstation */
  P.pump(c, 111.6, 121.6, { r: 0.8, h: 2.4 });
  P.pump(c, 115.8, 121.6, { r: 0.8, h: 2.4, mat: M.paintOrange });
  P.pipe(c, 111.6, 120.3, 115.8, 120.3, 3.4, 0.18, M.metal);
  P.pipe(c, 110.2, 124, 117.8, 124, 3.6, 0.12, M.rust);
  for (const [x, z] of [[110.2, 120.4], [117.8, 120.4]]) P.pipeV(c, x, z, 0, 4, 0.14, M.paintBlue);
  for (let i = 0; i < 3; i++) c.geo(new THREE.TorusGeometry(0.3, 0.05, 8, 20), M.paintYellow, 110.12, Y + 1.2 + i * 0.5, 122.4 + i * 0.6, 1, 1, 1, H2);
  term('pumpctl', PUMPS.x, PUMPS.z, -H2, 'console', { story: 'pumpctl', w: 1.8 });
  specs.push({ type: 'o2', id: 'o2b12', floor: F, x: 110.3, z: 125.6, rot: H2 });
  P.o2station(c, 110.3, 125.6, H2);
  lamp(114, 123.5, 4, { k: 5, color: 0xe8f0ff });
  P.sign(c, 113.7, 2.3, 120.05, 0, ['PUMPENSTATION', 'Lenzanlage Stollen 12'], { sw: 2.0, sh: 0.5 });
  trig('pumpEnter', [109.5, 119.5, 118.5, 127.2]);
  c.scan('pumps8', 111.6, Y + 1.6, 121.6, 7);

  /* Fernmeldenische: Vargas Direktleitung */
  c.box(M.metalDark, PHONE.x, Y + 1.0, 140.78, 2.2, 2.0, 0.4, 0, true);
  c.geo(new THREE.CylinderGeometry(0.05, 0.05, 4, 6), M.paintOrange, 80.4, Y + 2, 140.6);
  P.cableTray(c, 80.4, 135.4, 80.4, 140.6, 3.6);
  term('linectl', PHONE.x, PHONE.z, PI, 'console', { story: 'linectl', w: 1.6 });
  handles.phoneLight = c.light({ x: PHONE.x, y: Y + 2.2, z: 139.2, color: 0xff6a3a, intensity: 0, distance: 6, group: 'always', priority: 8 });
  P.sign(c, PHONE.x, 3.1, 140.95, PI, ['LEITSTELLE BERGEN', 'Direktleitung · nur Abt. Tiefsee'], { sw: 2.4, sh: 0.5, fg: '#e8e8e8', bg: '#1a1d22' });
  P.locker(c, 87.6, 136.2, -H2, { n: 1 });
  lamp(84, 137.5, 4, { k: 3.5, color: 0xfff0dc });
  trig('commEnter', [79.5, 134.5, 88.5, 141]);
  c.scan('fiber8', 80.4, Y + 2.6, 140.5, 6);

  /* Bohrcamp 2029 */
  P.bed(c, 96.4, 138.4, H2); P.bed(c, 101.6, 138.4, -H2);
  P.desk(c, 99, 139.9, PI, { w: 1.6, clutter: true });
  P.chair(c, 99, 138.8, 0);
  P.papers(c, 99, 139.9, 4, 0.8);
  P.locker(c, 102.6, 135.7, -H2, { n: 2 });
  P.crate(c, 95.6, 135.8, 0.2, { h: 0.7 });
  lamp(99, 137.5, 4, { k: 3.5, color: 0xffe0b0, flicker: 0.2 });
  P.sign(c, 99, 3.0, 140.95, PI, ['HALCYON', 'Bohrmannschaft 2029 – 2031'], { sw: 2.4, sh: 0.5, fg: '#e8d8b8', bg: '#1c1a16' });
  specs.push({ type: 'note', id: 'campLog', floor: F, x: 99.3, y: 0.8, z: 139.8, rot: PI + 0.2, paper: true, label: 'Schichtbuch lesen' });
  specs.push({ type: 'pickup', id: 'med8', item: 'medkit', floor: F, x: 95.6, y: Y + 0.72, z: 135.8 });
  trig('campEnter', [94.5, 134.5, 103.5, 141]);
  c.scan('camp8', 96.4, Y + 0.8, 138.4, 6);

  /* Notaufstieg (trocken hinter dem Druckschott) */
  for (const [x, z] of [[104.2, 122.2], [108.8, 122.2]]) P.pipeV(c, x, z, 0, 4, 0.1, M.paintYellow);
  c.box(M.hazard, RISER.x, Y + 0.012, 122.95, 3, 0.02, 0.12, 0, false);
  P.sign(c, 106.5, 3.1, 122.05, 0, ['NOTAUFSTIEG', 'Meeresgrund · Ausstieg 12'], { sw: 2.4, sh: 0.55, fg: '#ffd23a', bg: '#1a1d22' });
  lamp(106.5, 125, 4, { k: 4, color: 0xffe8c8 });
  trig('riserEnter', [103.5, 121.5, 109.5, 126.9]);

  for (const a of ABBILDER8) specs.push({ type: 'abbild8', floor: F, ...a });

  /* Wasserspiegel: eine Fläche über dem ganzen Stollen, ihre Höhe folgt dem Pegel */
  const tex = makeWaterNormal();
  tex.repeat.set(0.25, 0.25);
  const waterMat = new THREE.MeshStandardMaterial({ color: 0x0d2e30, roughness: 0.1, metalness: 0.35, transparent: true, opacity: 0.66, depthWrite: false, side: THREE.DoubleSide, normalMap: tex });
  waterMat.normalScale.set(0.5, 0.5);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(64, 42), waterMat);
  water.rotation.x = -H2;
  water.position.set(90, Y + WATER8.start, 124);
  water.renderOrder = 7;
  c.add(water);
  handles.water = water;
  handles.waterMat = waterMat;
  return handles;
}

/** Das Seil der Kapsel als eigenes Objekt, damit es im Finale reißen kann. */
export function capsuleCable(c, x, y, z) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1, 6), c.M.metalDark);
  m.position.set(x, y + 32, z);
  m.scale.y = 56;
  c.add(m);
  return m;
}
