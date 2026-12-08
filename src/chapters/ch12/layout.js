// Kapitel 12 · Abyssal – der Grund unter dem Ursprung (Ebene 12, −186 m): der Abgrund, die Halle der Erinnerung mit drei
// nachgebauten Erinnerungen (Halcyon 2029, Seras Kinderzimmer in Bergen, der Kontrollraum von Nereid-9), die Schwelle
// und das Älteste.
import * as THREE from 'three';
import { Grid, T } from '../../world/grid.js';
import * as P from '../../world/props.js';
import { smoothstep } from '../../core/engine.js';

export const ABYSS_Y = -186;

const abyss = { h: 0, wet: true, cave: true, deep: true, a12: true };
const memory = { deep: true, a12: true, mem: true };
export const ZONES12 = [
  { id: 'xLand', name: 'Der Abgrund', ...abyss, env: 'abyss' },
  { id: 'xPath', name: 'Der Abstieg', ...abyss, env: 'abyss' },
  { id: 'xHall', name: 'Halle der Erinnerung', ...abyss, env: 'memhall' },
  { id: 'xGate', name: 'Die Schwelle', ...abyss, env: 'threshold' },
  { id: 'xDeep', name: 'Das Älteste', ...abyss, env: 'eldest' },
  { id: 'mHalcyon', name: 'Erinnerung · Halcyon, 2029', style: 'outpost', floor: 'grate', h: 3.4, ...memory, env: 'memHalcyon' },
  { id: 'mHome', name: 'Erinnerung · Bergen, Seras Zimmer', style: 'office', floor: 'office', h: 2.8, ...memory, env: 'memHome' },
  { id: 'mControl', name: 'Erinnerung · Nereid-9, Kontrollraum', style: 'std', floor: 'std', h: 3.2, ...memory, env: 'memControl' },
];

/** Landeplatz der Tauchglocke und Startpunkt. */
export const LAND12 = { x: 30, z: 70 };
export const START12 = { x: 32.5, z: 70.5 };
export const BELL12 = { x: 28.2, z: 68.6 };
/** Halle der Erinnerung mit der Säule in der Mitte. */
export const HALL12 = { x: 70, z: 70, r: 14 };
/** Die drei Erinnerungen (Innenmaße, inklusive). */
export const ROOMS12 = {
  halcyon: { x0: 50, z0: 38, x1: 60, z1: 46 },
  home: { x0: 88, z0: 84, x1: 96, z1: 92 },
  control: { x0: 42, z0: 88, x1: 53, z1: 96 },
};
/** Splitter: nur im Dunkeln zu sehen und zu berühren. */
export const FRAGS12 = {
  halcyon: { x: 58.3, z: 40.0, flag: 'frag_halcyon12', event: 'fragHalcyon' },
  home: { x: 93.6, z: 86.4, flag: 'frag_home12', event: 'fragHome' },
  control: { x: 46.0, z: 94.4, flag: 'frag_control12', event: 'fragControl' },
};
/** Die Schwelle: Membran quer im Gang nach Osten, davor die Stelle für das Lied. */
export const GATE12 = { x: 95, z0: 66.4, z1: 73.6 };
export const SONG12 = { x: 92.3, z: 70 };
/** Das Älteste und Hannes Gestalt davor. */
export const ELDEST = { x: 125, z: 70, r: 7 };
export const HANNE12 = { x: 114.6, z: 70 };
export const DEEP12 = { x: 114, z: 70, r: 12 };
export const MAP_VIEW12 = [22, 30, 132, 104];
/** Die Vergessenen: Lichtgestalten in der Halle, die nach Geräuschen greifen. */
export const ECHOES12 = [
  { id: 'e12a', x: 64, z: 64, r: 4, name: 'Halvorsen' },
  { id: 'e12b', x: 76, z: 75, r: 3, female: true, name: 'Aune', path: [[63, 77], [78, 76], [79, 64], [66, 62]] },
  { id: 'e12c', x: 74, z: 64, r: 3, weak: true, name: 'Lindqvist' },
];

const H2 = Math.PI / 2;

/* ------------------------------------------------------------ Raster Ebene 12 */
export function buildFloor12(W, H, Z, zones, noise) {
  const g = new Grid(W, H, ABYSS_Y, T.VOID);
  const Y = ABYSS_Y;
  // Erst die Erinnerungen, damit die Höhle ihre Wände nicht überschreibt
  const R = ROOMS12;
  g.room(R.halcyon.x0, R.halcyon.z0, R.halcyon.x1, R.halcyon.z1, Z.mHalcyon);
  g.room(R.home.x0, R.home.z0, R.home.x1, R.home.z1, Z.mHome);
  g.room(R.control.x0, R.control.z0, R.control.x1, R.control.z1, Z.mControl);
  const carve = (x, z, zone) => {
    if (x < 1 || z < 1 || x >= W - 1 || z >= H - 1 || g.get(x, z) !== T.VOID) return;
    g.set(x, z, T.CAVE);
    g.setZone(x, z, Z[zone]);
  };
  const circle = (cx, cz, r, zone, rough = 0.2) => {
    for (let z = Math.floor(cz - r * 1.4); z <= cz + r * 1.4; z++) for (let x = Math.floor(cx - r * 1.4); x <= cx + r * 1.4; x++) {
      const d = Math.hypot(x + 0.5 - cx, z + 0.5 - cz);
      if (d < r * (1 + noise.n2(x * 0.2 + 70, z * 0.2 - 40) * rough)) carve(x, z, zone);
    }
  };
  const capsule = (ax, az, bx, bz, r, zone, rough = 0.12) => {
    const len = Math.hypot(bx - ax, bz - az);
    for (let t = 0; t <= len; t += 0.5) circle(ax + ((bx - ax) * t) / len, az + ((bz - az) * t) / len, r, zone, rough);
  };
  // Kammern
  circle(LAND12.x, LAND12.z, 6.5, 'xLand', 0.14);
  circle(HALL12.x, HALL12.z, HALL12.r, 'xHall', 0.1);
  circle(DEEP12.x, DEEP12.z, DEEP12.r, 'xDeep', 0.1);
  // Die Schwelle: gerader Gang, die Membran schließt ihn ganz
  for (let z = 67; z < 73; z++) for (let x = 84; x < 101; x++) carve(x, z, 'xGate');
  // Übergang in die Höhle des Ältesten
  for (let z = 67; z < 73; z++) for (let x = 101; x < 105; x++) carve(x, z, 'xDeep');
  // Verbindungen
  capsule(36, 70, 57, 70, 2.6, 'xPath');
  capsule(56, 49.4, 63, 59, 2.2, 'xHall');
  capsule(85.6, 88, 80, 80, 2.2, 'xHall');
  capsule(48, 85.6, 60, 79, 2.2, 'xHall');
  const doors = [
    doorCells(g, zones, 'm_halcyon', 55, 47, 56, 47, { label: 'Kajütentür' }),
    doorCells(g, zones, 'm_home', 87, 87, 87, 88, { label: 'Kinderzimmertür' }),
    doorCells(g, zones, 'm_control', 47, 87, 48, 87, { label: 'Kontrollraum' }),
  ];
  // Die Säule in der Hallenmitte ist aus Fäden, nicht aus Fels: sie hat nur eine Kollision (populate12)

  const flats = [
    [START12.x, START12.z, 2.5, 4.5], [BELL12.x, BELL12.z, 2, 3.5], [56, 49.6, 1.5, 3.2], [85.4, 88, 1.5, 3.2], [48, 85.4, 1.5, 3.2],
    [HALL12.x, HALL12.z, 3, 5], [SONG12.x, SONG12.z, 3, 5], [GATE12.x, 70, 3, 5], [HANNE12.x, HANNE12.z, 4, 7],
  ];
  const base = (x, z) => {
    let k = 1;
    for (const [fx, fz, r0, r1] of flats) k = Math.min(k, smoothstep(r0, r1, Math.hypot(x - fx, z - fz)));
    return Y + k * (noise.fbm2(x * 0.08 + 13, z * 0.08 - 29, 3) * 0.9 + 0.25);
  };
  g.groundFn = base;
  const dw = sampler(g.distanceField((t) => t === T.VOID || t === T.ROCK || t === T.WALL, 14), W, H, 14);
  g.ceilFn = (x, z) => {
    const d = dw(x, z);
    const land = smoothstep(7, 1.5, Math.hypot(x - BELL12.x, z - BELL12.z)) * 26;
    const hall = smoothstep(15, 3, Math.hypot(x - HALL12.x, z - HALL12.z)) * 9;
    const deep = smoothstep(13, 3, Math.hypot(x - DEEP12.x - 4, z - DEEP12.z)) * 14;
    return base(x, z) + 4.2 + Math.min(d, 9) * 0.7 + noise.fbm2(x * 0.11 + 3, z * 0.11 - 8, 3) * 1.3 + land + hall + deep;
  };
  return { g, doors };
}

function doorCells(g, zones, id, x0, z0, x1, z1, o = {}) {
  g.set(x0, z0, T.DOOR); g.set(x1, z1, T.DOOR);
  const alongX = z0 === z1;
  const sides = alongX ? [[x0, z0 - 1], [x0, z0 + 1]] : [[x0 - 1, z0], [x0 + 1, z0]];
  let zone = null, best = 99;
  for (const [sx, sz] of sides) {
    const zi = g.zoneAt(sx, sz);
    if (g.get(sx, sz) !== T.FLOOR) continue;
    if (zones[zi].h < best) { best = zones[zi].h; zone = zi; }
  }
  if (zone === null) zone = g.zoneAt(...sides[0]);
  g.setZone(x0, z0, zone); g.setZone(x1, z1, zone);
  return { type: 'door', id, cells: [[x0, z0], [x1, z1]], alongX, zone, ...o };
}

function sampler(field, w, h, maxD) {
  return (x, z) => {
    const fx = x - 0.5, fz = z - 0.5;
    const x0 = Math.floor(fx), z0 = Math.floor(fz), tx = fx - x0, tz = fz - z0;
    const at = (xi, zi) => (xi < 0 || zi < 0 || xi >= w || zi >= h ? maxD : field[zi * w + xi]);
    const a = at(x0, z0), b = at(x0 + 1, z0), c = at(x0, z0 + 1), d = at(x0 + 1, z0 + 1);
    return (a * (1 - tx) + b * tx) * (1 - tz) + (c * (1 - tx) + d * tx) * tz;
  };
}

/* ------------------------------------------------------------ Ebene 12: der Grund */
export function populate12(c, specs, boulders) {
  const M = c.M, Y = ABYSS_Y, F = 12, PI = Math.PI, r = c.r;
  const fy = (x, z) => c.groundY(x, z);
  const trig = (id, rect, event = id) => specs.push({ type: 'trigger', id, floor: F, rect, once: true, event });
  const spot = (id, x, z, prompt, event, extra = {}) => specs.push({ type: 'spot12', id, floor: F, x, z, prompt, event, ...extra });
  const note = (id, x, y, z, rot, label, paper = true) => specs.push({ type: 'note', id, floor: F, x, y, z, rot, paper, label });
  const handles = { memLights: [], shards: {}, ghost: [] };

  // Erinnerungsmaterial: nur im Dunkeln sichtbar (Deckkraft über hooks.attach)
  const ghostWarm = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffcf8a, emissiveIntensity: 0.9, transparent: true, opacity: 0.04, depthWrite: false, roughness: 0.6 });
  const ghostCold = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x9ad8ff, emissiveIntensity: 0.9, transparent: true, opacity: 0.04, depthWrite: false, roughness: 0.6 });
  handles.ghost.push(ghostWarm, ghostCold);
  const gbox = (mat, x, y, z, sx, sy, sz, ry = 0) => c.box(mat, x, Y + y, z, sx, sy, sz, ry, false);
  const gcyl = (mat, x, y, z, rad, h, rx = 0, rz = 0, ry = 0) => c.geo(new THREE.CylinderGeometry(rad, rad, h, 12), mat, x, Y + y, z, 1, 1, 1, ry, rx, rz, false);
  const thread = new THREE.MeshStandardMaterial({ color: 0x0e0a16, emissive: 0x8a6aff, emissiveIntensity: 0.35, roughness: 0.5, flatShading: true });
  handles.threadMat = thread;

  /* Der Abgrund: Landeplatz, Tauchglocke der ARGUS */
  c.light({ x: LAND12.x, y: Y + 16, z: LAND12.z, color: 0x7a8ad0, intensity: 4, distance: 26, group: 'always' });
  c.light({ x: START12.x + 1.5, y: Y + 2.2, z: START12.z, color: 0xffb080, intensity: 1.6, distance: 8, group: 'always' });
  const bell = new THREE.Group();
  const bellMat = new THREE.MeshStandardMaterial({ color: 0xb8c0c4, roughness: 0.5, metalness: 0.7 });
  const by = fy(BELL12.x, BELL12.z);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.25, 20, 12, 0, PI * 2, 0, PI / 2), bellMat);
  dome.position.set(BELL12.x, by + 1.1, BELL12.z);
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.35, 1.1, 20, 1, true), bellMat);
  skirt.position.set(BELL12.x, by + 0.55, BELL12.z);
  const port = new THREE.Mesh(new THREE.CircleGeometry(0.28, 16), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffd8a0, emissiveIntensity: 1.6 }));
  port.position.set(BELL12.x + 0.95, by + 1.5, BELL12.z + 0.75);
  port.rotation.y = 0.9;
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 30, 5), M.metalDark);
  rope.position.set(BELL12.x, by + 2.35 + 15, BELL12.z);
  bell.add(dome, skirt, port, rope);
  for (const m of [dome, skirt]) { m.castShadow = true; m.receiveShadow = true; }
  c.add(bell);
  handles.bell = bell;
  handles.bellCircle = c.circle(BELL12.x, BELL12.z, 1.4, 2.4);
  handles.bellLight = c.light({ x: BELL12.x + 1.2, y: by + 1.6, z: BELL12.z + 1, color: 0xffd0a0, intensity: 2.4, distance: 7, group: 'always' });
  for (const [x, z] of [[26, 74], [34.5, 65.5], [25, 66]]) P.crystals(c, x, fy(x, z), z, { n: 5, mat: M.bioBlue, k: 1.2, dist: 5, color: 0x4a8cff });
  c.scan('abyss12', LAND12.x + 2, Y + 4, LAND12.z, 14);
  c.scan('bell12', BELL12.x, by + 1.2, BELL12.z, 7);
  spot('callWren', BELL12.x + 1.5, BELL12.z + 0.6, 'Wren über das Glockenkabel rufen', 'callWren', { hide: 'noBell12', h: 1.2, r: 2 });
  specs.push({ type: 'o2', id: 'o2land12', floor: F, x: 33.6, z: 74.6, rot: PI });
  P.o2station(c, 33.6, 74.6, PI);
  trig('pathEnter12', [38, 66, 50, 74]);

  /* Der Abstieg: Fäden an den Wänden, die nach Osten zeigen */
  for (let i = 0; i < 14; i++) {
    const x = 38 + i * 1.4, z = 70 + (i % 2 ? 2.2 : -2.2) + (r() - 0.5) * 0.6;
    c.geo(new THREE.CylinderGeometry(0.03, 0.07, 1.6 + r() * 1.6, 5), thread, x, fy(x, z) + 0.9, z, 1, 1, 1, r() * 3, H2 * 0.85, (r() - 0.5) * 0.4, false);
  }
  for (const [x, z] of [[44, 67.6], [52, 72.6]]) P.crystals(c, x, fy(x, z), z, { n: 4, mat: M.bioBlue, k: 1, dist: 5, color: 0x4a8cff });

  /* Halle der Erinnerung: die Säule aus Fäden in der Mitte */
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0x120c1c, emissive: 0xb08aff, emissiveIntensity: 0.4, roughness: 0.4, flatShading: true });
  handles.pillarMat = pillarMat;
  const ph = c.ceilY(HALL12.x, HALL12.z) - Y;
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * PI * 2;
    c.geo(new THREE.CylinderGeometry(0.12, 0.22, ph + 1, 6), pillarMat, HALL12.x + Math.sin(a) * 0.65, Y + ph / 2, HALL12.z + Math.cos(a) * 0.65, 1, 1, 1, a, Math.sin(a * 3) * 0.08, Math.cos(a * 2) * 0.08, false);
  }
  c.circle(HALL12.x, HALL12.z, 1.25, 8);
  c.light({ x: HALL12.x, y: Y + 3.5, z: HALL12.z, color: 0xb08aff, intensity: 3, distance: 14, group: 'always' });
  c.light({ x: HALL12.x, y: Y + 9, z: HALL12.z, color: 0x5a4a9a, intensity: 3, distance: 22, group: 'always' });
  c.scan('pillar12', HALL12.x, Y + 2, HALL12.z, 10);
  for (const [x, z] of [[60, 62], [80, 64], [61, 79], [79, 77], [70, 58.5], [70, 82]]) P.crystals(c, x, fy(x, z), z, { n: 5, mat: M.bioBlue, k: 1.1, dist: 6, color: 0x6a7aff });
  for (let i = 0; i < 40; i++) {
    const a = r() * PI * 2, d = 4 + r() * 9;
    const x = HALL12.x + Math.sin(a) * d, z = HALL12.z + Math.cos(a) * d;
    if (c.grid.get(Math.floor(x), Math.floor(z)) !== T.CAVE) continue;
    if (r() < 0.5) boulders.push({ x, y: fy(x, z) - 0.1, z, s: 0.2 + r() * 0.4, rot: r() * 6, k: Math.floor(r() * 6) });
    else c.geo(new THREE.CylinderGeometry(0.02, 0.05, 0.6 + r(), 4), thread, x, fy(x, z) + 0.3, z, 1, 1, 1, r() * 3, (r() - 0.5) * 0.5, (r() - 0.5) * 0.5, false);
  }
  for (const e of ECHOES12) specs.push({ type: 'echo12', floor: F, ...e });
  specs.push({ type: 'o2', id: 'o2hall12', floor: F, x: 57.6, z: 74.2, rot: H2 });
  P.o2station(c, 57.6, 74.2, H2);
  specs.push({ type: 'pickup', id: 'med12a', item: 'medkit', floor: F, x: 66.5, y: fy(66.5, 82.5) + 0.05, z: 82.5 });
  trig('hallEnter12', [58, 63, 64, 77]);

  /* Erinnerung 1: Deck der Halcyon, April 2029 */
  const RH = ROOMS12.halcyon, hx = (RH.x0 + RH.x1 + 1) / 2;
  P.sign(c, hx, 2.6, RH.z0 + 0.05, 0, ['MS HALCYON', 'Erkundung 2029'], { sw: 2.4, sh: 0.55, fg: '#e8d8b8', bg: '#1c1a16' });
  P.crate(c, 51.4, 45.2, 0.2, { h: 0.6, w: 0.8, d: 0.6, mat: M.paintOrange });
  note('halcyonLog12', 51.4, 0.62, 45.2, 0.3, 'Bordbuch der Halcyon lesen');
  P.crate(c, 52.6, 45.4, -0.2, { h: 0.5, w: 0.7, d: 0.5 });
  // Erinnerung: Reling, Winde, Hydrofonpult, zwei Klappstühle, das Satellitentelefon
  for (let x = RH.x0 + 0.4; x <= RH.x1 + 0.6; x += 1.6) gbox(ghostWarm, x, 0.55, RH.z0 + 0.35, 0.06, 1.1, 0.06);
  gbox(ghostWarm, hx, 1.08, RH.z0 + 0.35, RH.x1 - RH.x0 + 1, 0.06, 0.06);
  gbox(ghostWarm, hx, 0.6, RH.z0 + 0.35, RH.x1 - RH.x0 + 1, 0.04, 0.04);
  gcyl(ghostWarm, 52.6, 0.7, 41.6, 0.55, 1.4, 0, H2);
  gbox(ghostWarm, 52.6, 0.3, 41.6, 1.8, 0.6, 1.1);
  gbox(ghostWarm, 58.3, 0.5, 39.6, 1.4, 1.0, 0.7);
  gbox(ghostWarm, 58.3, 1.25, 39.35, 1.2, 0.5, 0.06, 0);
  gbox(ghostWarm, 58.0, 1.06, 39.8, 0.14, 0.06, 0.26);
  for (const [x, z, ry] of [[56.4, 42.2, 0.4], [59.0, 42.6, -0.5]]) { gbox(ghostWarm, x, 0.45, z, 0.45, 0.05, 0.45, ry); gbox(ghostWarm, x, 0.7, z + 0.2, 0.45, 0.5, 0.05, ry); }
  gcyl(ghostWarm, 54.8, 1.9, 39.4, 0.02, 3.8);
  handles.memLights.push(c.light({ x: 56, y: Y + 2.6, z: 42, color: 0xffc890, intensity: 0, distance: 10, group: 'always' }));
  c.light({ x: 52, y: Y + 2.8, z: 44.5, color: 0xffd8a8, intensity: 0.8, distance: 6, group: 'always' });
  spot('fragHalcyon', FRAGS12.halcyon.x, FRAGS12.halcyon.z, 'Die Erinnerung berühren', 'fragHalcyon', { dark: true, hide: FRAGS12.halcyon.flag, h: 1.1, r: 2.6 });
  c.scan('halcyon12', hx, Y + 1.6, 42, 8);
  trig('halcyonEnter12', [RH.x0, RH.z0, RH.x1 + 1, RH.z1 + 1]);

  /* Erinnerung 2: Seras Zimmer in Bergen */
  const RB = ROOMS12.home;
  P.desk(c, 95.3, 91.2, PI);
  note('hanneLetter12', 95.3, 0.78, 91.0, 0.2, 'Brief auf dem Schreibtisch lesen');
  P.chair(c, 95.0, 90.0, 0);
  c.light({ x: 95.3, y: Y + 1.3, z: 91.2, color: 0xffd8a8, intensity: 0.9, distance: 5, group: 'always' });
  // Erinnerung: Bett mit Spielzeugwal, Fenster mit Hafenlichtern, Regal, Nachttischlampe, Telefon
  gbox(ghostWarm, 94.6, 0.25, 85.6, 2.0, 0.5, 1.0);
  gbox(ghostWarm, 95.4, 0.55, 85.6, 0.45, 0.12, 0.8);
  c.geo(new THREE.SphereGeometry(0.22, 12, 8), ghostWarm, 94.0, Y + 0.68, 85.8, 1.6, 0.8, 1, 0.3, 0, 0, false);
  gbox(ghostWarm, RB.x1 + 0.92, 1.5, 88.0, 0.05, 1.2, 1.8);
  gbox(ghostWarm, RB.x1 + 0.9, 1.5, 88.0, 0.04, 1.2, 0.04);
  gbox(ghostWarm, RB.x1 + 0.9, 1.5, 88.0, 0.04, 0.04, 1.8);
  for (let i = 0; i < 5; i++) gbox(ghostWarm, RB.x1 + 0.94, 1.1 + (i % 2) * 0.35, 87.3 + i * 0.35, 0.02, 0.06, 0.06);
  gbox(ghostWarm, 89.0, 0.9, RB.z1 + 0.7, 1.6, 1.8, 0.4);
  gbox(ghostWarm, 92.8, 0.3, 84.6, 0.5, 0.6, 0.5);
  gcyl(ghostWarm, 92.8, 0.75, 84.6, 0.12, 0.3);
  gbox(ghostWarm, 92.7, 0.64, 84.75, 0.18, 0.05, 0.1);
  handles.memLights.push(c.light({ x: 93, y: Y + 1.9, z: 87, color: 0xffd0a0, intensity: 0, distance: 9, group: 'always' }));
  spot('fragHome', FRAGS12.home.x, FRAGS12.home.z, 'Die Erinnerung berühren', 'fragHome', { dark: true, hide: FRAGS12.home.flag, h: 0.8, r: 2.6 });
  c.scan('home12', 92, Y + 1.4, 88, 8);
  trig('homeEnter12', [RB.x0, RB.z0, RB.x1 + 1, RB.z1 + 1]);

  /* Erinnerung 3: der Kontrollraum von Nereid-9, die Nacht des ersten Signals */
  const RC = ROOMS12.control;
  P.desk(c, 51.8, 89.4, -H2);
  note('stationLog12', 51.8, 0.78, 89.6, -0.3, 'Schichtbuch lesen');
  specs.push({ type: 'pickup', id: 'med12b', item: 'medkit', floor: F, x: 43.2, y: fy(43.2, 89.2) + 0.05, z: 89.2 });
  c.light({ x: 51.8, y: Y + 1.6, z: 89.6, color: 0xcfe8ff, intensity: 0.8, distance: 5, group: 'always' });
  // Erinnerung: drei Pulte an der Südwand, ein großer Schirm, Stühle
  for (const x of [44.2, 47.4, 50.6]) {
    gbox(ghostCold, x, 0.45, RC.z1 + 0.35, 2.2, 0.9, 0.7);
    gbox(ghostCold, x, 1.25, RC.z1 + 0.6, 1.8, 0.7, 0.05);
    gbox(ghostCold, x, 0.45, RC.z1 - 0.7, 0.5, 0.05, 0.5);
    gbox(ghostCold, x, 0.75, RC.z1 - 0.95, 0.5, 0.5, 0.05);
  }
  gbox(ghostCold, RC.x0 + 0.06, 1.8, 92, 0.05, 1.5, 4.5);
  for (let i = 0; i < 9; i++) gbox(ghostCold, RC.x0 + 0.1, 1.8 + Math.sin(i * 1.7) * 0.4, 90.2 + i * 0.45, 0.02, 0.05 + Math.abs(Math.sin(i)) * 0.5, 0.06);
  handles.memLights.push(c.light({ x: 47.5, y: Y + 2.4, z: 93, color: 0xa8d8ff, intensity: 0, distance: 10, group: 'always' }));
  spot('fragControl', FRAGS12.control.x, FRAGS12.control.z, 'Die Erinnerung berühren', 'fragControl', { dark: true, hide: FRAGS12.control.flag, h: 1.1, r: 2.6 });
  c.scan('control12', 47.5, Y + 1.6, 92, 8);
  trig('controlEnter12', [RC.x0, RC.z0, RC.x1 + 1, RC.z1 + 1]);

  // Splitter: Lichtkristalle über den Stellen (eigene Meshes, damit sie verschwinden können)
  for (const [k, s] of Object.entries(FRAGS12)) {
    const mat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: k === 'control' ? 0xbfe8ff : 0xffe0b0, emissiveIntensity: 2, transparent: true, opacity: 0.1, depthWrite: false });
    const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), mat);
    const y0 = fy(s.x, s.z) + (k === 'home' ? 0.95 : 1.25);
    m.position.set(s.x, y0, s.z);
    c.add(m);
    handles.shards[k] = { mesh: m, mat, y0, flag: s.flag };
  }

  /* Die Schwelle: eine Membran aus Licht, die auf das Lied wartet */
  const gy = fy(GATE12.x, 70);
  const archMat = new THREE.MeshStandardMaterial({ color: 0x18120e, emissive: 0xffb060, emissiveIntensity: 0.35, roughness: 0.4, flatShading: true });
  handles.archMat = archMat;
  const arch = new THREE.Mesh(new THREE.TorusGeometry(3.9, 0.36, 8, 40, PI), archMat);
  arch.position.set(GATE12.x - 0.15, gy - 0.3, 70);
  arch.rotation.y = H2;
  c.add(arch);
  specs.push({ type: 'crystalwall', floor: F, a: [GATE12.x, GATE12.z0], b: [GATE12.x, GATE12.z1], flag: 'songOpen12', membrane: true, hue: 0xffb870, h: 3.3 });
  spot('song', SONG12.x, SONG12.z, 'Das Lied anstimmen', 'song', { hide: 'songOpen12', h: 1.4, r: 2.6 });
  c.light({ x: GATE12.x - 1.5, y: gy + 2.6, z: 70, color: 0xffb870, intensity: 2.6, distance: 10, group: 'always' });
  for (const [x, z] of [[89, 67.6], [89, 72.4]]) P.crystals(c, x, fy(x, z), z, { n: 4, mat: M.bioTeal, k: 0.8, dist: 4 });
  specs.push({ type: 'o2', id: 'o2gate12', floor: F, x: 86.6, z: 72.6, rot: PI });
  P.o2station(c, 86.6, 72.6, PI);
  c.scan('gate12', GATE12.x, gy + 1.8, 70, 9);
  trig('gateEnter12', [84, 67, 91, 73]);

  /* Das Älteste: ein schlafender Körper, halb im Fels, und Hanne */
  const eldMat = new THREE.MeshStandardMaterial({ color: 0x120e16, emissive: 0x4a2a9a, emissiveIntensity: 0.08, roughness: 0.7, metalness: 0.05, flatShading: true });
  handles.eldestMat = eldMat;
  const ey = fy(ELDEST.x - 5, ELDEST.z);
  const body = new THREE.Mesh(new THREE.IcosahedronGeometry(ELDEST.r, 3), eldMat);
  body.scale.set(1, 0.62, 1.35);
  body.position.set(ELDEST.x, ey + 1.2, ELDEST.z);
  c.add(body);
  handles.eldest = body;
  for (let i = 0; i < 7; i++) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(5.4 + i * 0.3, 0.16, 6, 30, PI * 0.9), eldMat);
    rib.position.set(ELDEST.x - 1.5, ey + 0.4, ELDEST.z - 7.5 + i * 2.5);
    rib.rotation.set(0, 0, PI * 0.05);
    c.add(rib);
  }
  c.circle(ELDEST.x, ELDEST.z, 6.6, 10);
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * PI - H2, d = 6.6 + r() * 2;
    const x = ELDEST.x - Math.cos(a) * d, z = ELDEST.z + Math.sin(a) * d * 1.3;
    c.geo(new THREE.CylinderGeometry(0.04, 0.12, 2 + r() * 3, 5), thread, x, fy(x, z) + 0.8, z, 1, 1, 1, r() * 3, (r() - 0.5) * 1.6, (r() - 0.5) * 1.6, false);
  }
  handles.eldestLight = c.light({ x: ELDEST.x - 6, y: ey + 3, z: ELDEST.z, color: 0x7a5aff, intensity: 2, distance: 16, group: 'always' });
  c.light({ x: DEEP12.x - 4, y: Y + 7, z: DEEP12.z, color: 0x3a3a7a, intensity: 2.2, distance: 20, group: 'always' });
  specs.push({ type: 'hanne12', id: 'hanne12', floor: F, x: HANNE12.x, z: HANNE12.z, rot: -H2 });
  c.scan('eldest12', ELDEST.x - 5, ey + 2, ELDEST.z, 14);
  trig('deepEnter12', [101, 62, 108, 78]);

  return handles;
}
