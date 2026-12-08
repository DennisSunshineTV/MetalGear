// Kapitel 5 · The Deep Caverns – Tiefe Höhlen unter dem Bohrposten (Ebene 5, −44 m) und der Förderschacht hinter der Resonanzhöhle (Ebene 1).
import * as THREE from 'three';
import { Grid, T } from '../../world/grid.js';
import * as P from '../../world/props.js';
import { smoothstep } from '../../core/engine.js';

export const DEEP_Y = -44;

const cave = { h: 0, wet: true, cave: true, deep: true };
export const ZONES5 = [
  { id: 'dCamp', name: 'Tiefe Höhlen · Lager der Expedition', ...cave, env: 'deepCamp' },
  { id: 'dTunnel', name: 'Tiefe Höhlen', ...cave, o2: 1.6 },
  { id: 'dGarden', name: 'Quallengarten', ...cave, env: 'garden', o2: 1.6 },
  { id: 'dSide', name: 'Messstelle Ferreira', ...cave, o2: 1.6 },
  { id: 'dCanal', name: 'Strömungskanal', ...cave, env: 'canal', o2: 2.2 },
  { id: 'dPool', name: 'Luftglocke · Becken', ...cave, env: 'air' },
  { id: 'dAir', name: 'Luftglocke', ...cave, wet: false, env: 'air' },
  { id: 'dForest', name: 'Kristallwald', ...cave, env: 'forest', o2: 1.6 },
  { id: 'dGate', name: 'Kristallmembran', ...cave, env: 'forest', o2: 1.6 },
  { id: 'dHall', name: 'Die Kathedrale', ...cave, env: 'hall', o2: 1.6 },
];

/** Förderkorb der Expedition: verbindet Resonanzhöhle (Ebene 1) und Tiefe Höhlen (Ebene 5) an derselben Stelle. */
export const CAGE = { x: 76.5, z: 12.5, x0: 74.5, x1: 78.5, z0: 10.5, z1: 14.5, panel: { x: 74.05, z: 12.5 } };
/** Kristallvorhang im Gang zum Förderschacht (Ebene 1); bis Kapitel 4 geschlossen. */
export const CURTAIN = { a: [69.55, 20.79], b: [74.85, 23.61] };
/** Kristallmembran vor der Kathedrale (Ebene 5). */
export const MEMBRANE = { a: [114.81, 94.45], b: [120.73, 93.43] };
export const CANAL = { a: [70, 42.5], b: [95.5, 53], niches: [[79.2, 43.8], [83.0, 50.34], [90.3, 48.36]] };
export const AIR = { x: 98.5, z: 55.5 };
export const GARDEN = { x: 64, z: 40 };
export const FOREST = { x: 114, z: 76 };
export const RESON = { x: 115.4, z: 89.5 };
export const HALL = { x: 120, z: 113 };
export const PFORTE = { x: 120, z: 115 };
export const CHARGES = { x: 113.2, z: 107.5 };
export const BADGE = { x: 66.9, z: 35.4 };
export const MAP_VIEW5 = [36, 2, 140, 130];
/** Die sieben Töne, die die Besatzung summt (Indizes in TONES): A C D A E D C. */
export const SONG = [0, 1, 2, 0, 3, 2, 1];
export const TONES = [57, 60, 62, 64];
export const TONE_NAMES = ['A', 'C', 'D', 'E'];

/** Wachgänge im Kristallwald. */
export const PATHS = {
  brandt: [[108.5, 72], [119.5, 71], [120, 80], [108.5, 80.5]],
  castell: [[112.5, 69.5], [115.5, 83]],
};

function sampler(field, w, h, maxD) {
  return (x, z) => {
    const fx = x - 0.5, fz = z - 0.5;
    const x0 = Math.floor(fx), z0 = Math.floor(fz), tx = fx - x0, tz = fz - z0;
    const at = (xi, zi) => (xi < 0 || zi < 0 || xi >= w || zi >= h ? maxD : field[zi * w + xi]);
    const a = at(x0, z0), b = at(x0 + 1, z0), c = at(x0, z0 + 1), d = at(x0 + 1, z0 + 1);
    return (a * (1 - tx) + b * tx) * (1 - tz) + (c * (1 - tx) + d * tx) * tz;
  };
}

/** Ebene 1: Gang von der Resonanzhöhle zum Förderschacht (circle/capsule aus buildFloor1). */
export function carveDeepShaft1(circle, capsule) {
  circle(CAGE.x, CAGE.z, 4.6);
  capsule(67.5, 31, 75.5, 16, 1.9);
}

/** Ebene 1: Bodenebnung rund um den Förderkorb (Faktor 0 = genau Ebenenhöhe). */
export const cageFlat = (x, z) => smoothstep(2.9, 5, Math.hypot(x - CAGE.x, z - CAGE.z));

/* ------------------------------------------------------------ Raster Ebene 5 */
export function buildFloor5(W, H, Z, noise) {
  const g = new Grid(W, H, DEEP_Y, T.VOID);
  const carve = (x, z, zone) => {
    if (g.get(x, z) !== T.VOID) return;
    g.set(x, z, T.CAVE);
    g.setZone(x, z, Z[zone]);
  };
  const circle = (cx, cz, r, zone, rough = 0.28) => {
    for (let z = Math.floor(cz - r * 1.4); z <= cz + r * 1.4; z++) for (let x = Math.floor(cx - r * 1.4); x <= cx + r * 1.4; x++) {
      const d = Math.hypot(x + 0.5 - cx, z + 0.5 - cz);
      if (d < r * (1 + noise.n2(x * 0.22 + 50, z * 0.22) * rough)) carve(x, z, zone);
    }
  };
  const capsule = (ax, az, bx, bz, r, zone) => {
    const len = Math.hypot(bx - ax, bz - az);
    for (let t = 0; t <= len; t += 0.5) circle(ax + ((bx - ax) * t) / len, az + ((bz - az) * t) / len, r, zone);
  };
  // Kammern zuerst, damit ihre Zonen Vorrang haben
  circle(CAGE.x, CAGE.z + 1, 6.2, 'dCamp');
  circle(GARDEN.x, GARDEN.z, 11, 'dGarden');
  circle(44.5, 54.5, 3.4, 'dSide');
  circle(AIR.x, AIR.z, 3.4, 'dAir', 0.1);
  circle(AIR.x, AIR.z, 5.6, 'dPool');
  circle(FOREST.x, FOREST.z, 10.5, 'dForest');
  circle(117, 89.5, 3.2, 'dGate');
  circle(HALL.x, HALL.z, 13.5, 'dHall');
  // Verbindungen
  capsule(75.5, 17, 66, 33, 2.1, 'dTunnel');
  capsule(59, 43, 46, 53, 1.6, 'dTunnel');
  capsule(CANAL.a[0], CANAL.a[1], CANAL.b[0], CANAL.b[1], 1.5, 'dCanal');
  for (const [x, z] of CANAL.niches) circle(x, z, 1.4, 'dCanal', 0.12);
  capsule(101, 57.5, 110, 71, 1.9, 'dTunnel');
  capsule(115.5, 83, 117, 89.5, 1.8, 'dGate');
  capsule(117, 89.5, 119.5, 104, 1.8, 'dGate');

  const flats = [[CAGE.x, CAGE.z + 2, 5, 7], [AIR.x, AIR.z, 3.6, 5.8], [117, 89.5, 2.3, 3.6], [44.5, 54.5, 2.2, 3.4], [HALL.x, HALL.z, 9.6, 12]];
  const ground = (x, z) => {
    let k = 1;
    for (const [fx, fz, r0, r1] of flats) k = Math.min(k, smoothstep(r0, r1, Math.hypot(x - fx, z - fz)));
    return DEEP_Y + k * (noise.fbm2(x * 0.09 + 31, z * 0.09 - 7, 3) * 0.9 + 0.2);
  };
  const dw = sampler(g.distanceField((t) => t === T.VOID || t === T.ROCK, 14), W, H, 14);
  const ceil = (x, z) => {
    const d = dw(x, z);
    const hall = smoothstep(16, 5, Math.hypot(x - HALL.x, z - HALL.z)) * 10;
    const garden = smoothstep(12, 4, Math.hypot(x - GARDEN.x, z - GARDEN.z)) * 4;
    const air = smoothstep(6.5, 2, Math.hypot(x - AIR.x, z - AIR.z)) * 2.5;
    const forest = smoothstep(11, 4, Math.hypot(x - FOREST.x, z - FOREST.z)) * 3;
    return ground(x, z) + 3.2 + Math.min(d, 9) * 0.55 + noise.fbm2(x * 0.13 + 19, z * 0.13, 3) * 1.4 + hall + garden + air + forest;
  };
  g.groundFn = ground;
  g.ceilFn = ceil;
  return { g, doors: [] };
}

/* ------------------------------------------------------------ Gemeinsame Teile */
const H2 = Math.PI / 2;

/** Förderkorb: Rahmen, Kabel zur Decke, Warnleuchte. Liefert die Leuchte. */
function cageFrame(c, y, ceilY) {
  const M = c.M, x0 = CAGE.x0 + 0.1, x1 = CAGE.x1 - 0.1, z0 = CAGE.z0 + 0.1, z1 = CAGE.z1 - 0.1;
  for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) c.geo(new THREE.BoxGeometry(1, 1, 1), M.paintYellow, x, y + 1.35, z, 0.12, 2.7, 0.12);
  c.box(M.paintYellow, CAGE.x, y + 2.7, z0, x1 - x0, 0.12, 0.12, 0, false);
  c.box(M.paintYellow, CAGE.x, y + 2.7, z1, x1 - x0, 0.12, 0.12, 0, false);
  c.box(M.paintYellow, x0, y + 2.7, CAGE.z, 0.12, 0.12, z1 - z0, 0, false);
  c.box(M.paintYellow, x1, y + 2.7, CAGE.z, 0.12, 0.12, z1 - z0, 0, false);
  c.box(M.metalDark, CAGE.x, y + 2.75, CAGE.z, 1.0, 0.25, 1.0, 0, false);
  for (const s of [-1, 1]) c.box(M.metalDark, CAGE.x, y + 1.1, CAGE.z + s * (z1 - z0) / 2, x1 - x0, 0.06, 0.06, 0, false);
  const top = Math.max(y + 3.2, ceilY + 0.5);
  c.geo(new THREE.CylinderGeometry(1, 1, 1, 6), M.metalLight, CAGE.x - 0.15, (y + 2.8 + top) / 2, CAGE.z, 0.03, top - y - 2.8, 0.03);
  c.geo(new THREE.CylinderGeometry(1, 1, 1, 6), M.metalLight, CAGE.x + 0.15, (y + 2.8 + top) / 2, CAGE.z, 0.03, top - y - 2.8, 0.03);
  const lampMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffa640, emissiveIntensity: 0.2 });
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), lampMat);
  lamp.position.set(x0, y + 2.95, z0);
  c.add(lamp);
  const light = c.light({ x: CAGE.x, y: y + 2.4, z: CAGE.z, color: 0xffa640, intensity: 0, distance: 12, group: 'always', priority: 8 });
  return { mat: lampMat, light };
}

/* ------------------------------------------------------------ Ebene 1: Resonanzhöhle und Förderschacht */
export function populateDeep1(c, specs, fy, ceilAt) {
  const F = 1, Y = c.y0;
  specs.push({ type: 'crystalwall', id: 'curtain', floor: F, a: CURTAIN.a, b: CURTAIN.b, minCh: 5, h: 4.2, hue: 0x6ff4ff });
  const cx = (CURTAIN.a[0] + CURTAIN.b[0]) / 2, cz = (CURTAIN.a[1] + CURTAIN.b[1]) / 2;
  c.scan('curtain', cx, fy(cx, cz) + 1.6, cz, 10, { maxCh: 4 });
  c.scan('curtainBroken', cx, fy(cx, cz) + 0.4, cz, 10, { minCh: 5 });
  specs.push({ type: 'trigger', id: 'curtainSeen', floor: F, rect: [66, 17, 78, 28], once: true, event: 'curtainSeen', minCh: 5 });
  specs.push({ type: 'trigger', id: 'resonance5', floor: F, rect: [56, 30, 77, 50], once: true, event: 'resonance5', minCh: 5 });
  // Adeyemis Plakette an der Formation, Leuchtfackeln im Bohrposten
  specs.push({ type: 'pickup', id: 'badge', item: 'badge', floor: F, x: BADGE.x, y: fy(BADGE.x, BADGE.z) + 0.05, z: BADGE.z, minCh: 5 });
  P.crate(c, 141.5, 65.5, 0.1, { h: 0.8, w: 0.9, d: 0.7, mat: c.M.paintOrange });
  specs.push({ type: 'pickup', id: 'flares1', item: 'flare', count: 2, floor: F, x: 141.5, y: Y + 0.82, z: 65.5, minCh: 5 });
  // Förderkorb
  const lamp = cageFrame(c, Y, ceilAt(CAGE.x, CAGE.z));
  specs.push({
    type: 'lift', id: 'cage', floor: F, floors: [1, 5], x: CAGE.x, z: CAGE.z, rect: [CAGE.x0, CAGE.z0, CAGE.x1, CAGE.z1], panel: CAGE.panel,
    need: 'cageReady', prompts: ['Förderkorb: hinab in die Tiefe', 'Förderkorb: hinauf zur Resonanzhöhle'],
    names: ['Resonanzhöhle · Förderschacht, −18 m', 'Tiefe Höhlen · −44 m'],
    lockedPrompt: 'Förderkorb rufen', silentLock: () => true, lockEvent: 'cageCall',
  });
  c.scan('cage', CAGE.x, Y + 1.8, CAGE.z, 10, { minCh: 5 });
  // Haspel der Expedition neben dem Schacht
  c.box(c.M.metalDark, CAGE.x + 3.0, Y + 0.55, CAGE.z - 0.3, 1.2, 1.1, 1.6, 0.2);
  c.geo(new THREE.CylinderGeometry(0.5, 0.5, 1.2, 16), c.M.paintYellow, CAGE.x + 3.0, Y + 1.25, CAGE.z - 0.3, 1, 1, 1, 0.2, 0, H2);
  c.collide(CAGE.x + 3.0, CAGE.z - 0.3, 1.2, 1.6, 0.2, 1.6);
  return { lamp };
}

/* ------------------------------------------------------------ Ebene 5: Tiefe Höhlen */
export function populate5(c, specs, boulders) {
  const M = c.M, F = 5, Y = c.y0, r = c.r;
  const fy = (x, z) => c.groundY(x, z);
  const term = (id, x, z, rot, kind, extra = {}) => specs.push({ type: 'terminal', id, floor: F, x, z, rot, kind, ...extra });
  const note = (id, x, y, z, rot, extra = {}) => specs.push({ type: 'note', id, floor: F, x, y, z, rot, paper: true, ...extra });
  const trig = (id, rect, event = id) => specs.push({ type: 'trigger', id, floor: F, rect, once: true, event });
  const handles = {};

  /* Förderkorb und Lager der Expedition */
  handles.cageLamp = cageFrame(c, Y, Y + 9);
  specs.push({ type: 'o2', id: 'o2deep', floor: F, x: 73.3, z: 16.2, rot: H2 });
  P.o2station(c, 73.3, 16.2, H2);
  P.crate(c, 79.2, 16.4, 0.3, { h: 1.0, mat: M.paintOrange });
  P.crate(c, 80.2, 14.6, -0.2, { h: 0.7, w: 0.9, d: 0.8 });
  note('castellCamp', 79.2, 1.02, 16.4, 0.3, { label: 'Notizbuch lesen' });
  specs.push({ type: 'pickup', id: 'flares5', item: 'flare', count: 3, floor: F, x: 80.2, y: Y + 0.72, z: 14.6 });
  specs.push({ type: 'pickup', id: 'med5a', item: 'medkit', floor: F, x: 75.4, y: Y + 0.02, z: 17.2 });
  P.floodlight(c, 79.0, Y + 2.2, 10.8, -0.6, { len: 10, k: 0.08, lk: 16, drop: 2.5 });
  // Laterne auf der Kiste
  const lantern = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffc27a, emissiveIntensity: 2.4 });
  c.geo(new THREE.CylinderGeometry(0.07, 0.08, 0.2, 10), lantern, 80.4, Y + 0.82, 14.4, 1, 1, 1, 0, 0, 0, false);
  c.light({ x: 80.4, y: Y + 1.3, z: 14.4, color: 0xffc27a, intensity: 3.2, distance: 9, group: 'always', flicker: 0.05 });
  c.box(M.metalDark, 79.0, Y + 1.1, 10.8, 0.08, 2.2, 0.08, 0);
  // Kabeltrommel und Seilende
  c.geo(new THREE.CylinderGeometry(0.6, 0.6, 0.5, 16), M.paintYellow, 72.6, Y + 0.6, 12.2, 1, 1, 1, 0, H2, 0);
  c.circle(72.6, 12.2, 0.65, 1.2);
  c.scan('camp', 79.2, Y + 1.2, 16.0, 8);
  trig('deepArrive', [71, 7, 83, 21]);

  /* Quallengarten */
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.3, d = 2.5 + (i % 3) * 2.1;
    const x = GARDEN.x + Math.sin(a) * d, z = GARDEN.z + Math.cos(a) * d;
    specs.push({ type: 'driftling', floor: F, x, z, y: fy(x, z) + 2.2 + (i % 2) * 1.2, bounds: [52, 28, 77, 52] });
  }
  for (const [x, z] of [[67, 32.5], [57, 36], [71, 44.5], [60, 47.5], [64, 40]]) {
    if (x === 64) P.crystals(c, x, fy(x, z), z, { n: 7, h: 2.2, mat: M.bioBlue, color: 0x4a8cff, k: 4.5, dist: 9 });
    else P.bioStalks(c, x, fy(x, z), z, 8);
  }
  for (const [x, z] of [[55, 42], [70, 36.5], [62, 49], [66, 30]]) P.crystals(c, x, fy(x, z), z, { n: 4, mat: M.bioTeal, k: 2.4 });
  c.scan('garden', GARDEN.x, fy(GARDEN.x, GARDEN.z) + 2.5, GARDEN.z, 16);
  trig('gardenEnter', [55, 31, 73, 49]);
  for (const [x, z] of [[70.5, 26.5], [73.2, 23.0]]) specs.push({ type: 'driftling', floor: F, x, z, y: fy(x, z) + 2.0, bounds: [63, 20.5, 78, 34] });

  /* Messstelle Ferreira */
  term('buoy', 44.6, 54.9, 2.4, 'console', { story: 'buoy', w: 1.2 });
  specs.push({ type: 'pickup', id: 'med5b', item: 'medkit', floor: F, x: 43.4, y: Y + 0.02, z: 53.3 });
  P.crystals(c, 46.6, fy(46.6, 56.2), 56.2, { n: 4, mat: M.bioBlue, color: 0x4a8cff, k: 2.6 });

  /* Strömungskanal */
  specs.push({ type: 'current', id: 'canal', floor: F, a: CANAL.a, b: CANAL.b, niches: CANAL.niches });
  const ring = new THREE.TorusGeometry(0.22, 0.035, 8, 18);
  for (const [x, z] of CANAL.niches) {
    c.geo(ring, M.paintYellow, x, fy(x, z) + 1.2, z, 1, 1, 1, Math.atan2(CANAL.b[0] - CANAL.a[0], CANAL.b[1] - CANAL.a[1]), 0, 0, false);
    c.light({ x, y: fy(x, z) + 1.6, z, color: 0x6cff9a, intensity: 1.4, distance: 3.5, group: 'always' });
    P.bioStalks(c, x, fy(x, z), z, 3);
  }
  c.scan('canal', 76, fy(76, 45) + 1.2, 45, 10);

  /* Luftglocke und Dr. Ohara */
  const water = new THREE.Mesh(new THREE.RingGeometry(3.5, 6.2, 56), new THREE.MeshStandardMaterial({ color: 0x0c3a40, emissive: 0x0a3036, emissiveIntensity: 0.5, roughness: 0.15, metalness: 0.2, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }));
  water.rotation.x = -H2;
  water.position.set(AIR.x, Y + 0.16, AIR.z);
  c.add(water);
  handles.water = water;
  boulders.push({ x: 97.2, y: Y + 0.05, z: 56.6, s: 0.45, rot: 1, k: 2 });
  specs.push({ type: 'npc', id: 'ohara', floor: F, x: 97.2, z: 56.4, rot: -2.68, pose: 'sit', talk: 'talkOhara', prompt: 'Mit Dr. Ohara sprechen', scan: 'ohara', speaker: 'OHARA', minCh: 5, hide: 'oharaLeft', slumpFlag: 'oharaAsleep', female: true, suit: 0x4a5a3a, skin: 0x9a7058, hair: 0x101010 });
  note('oharaSlate', 100.2, 0.55, 54.0, -0.6, { label: 'Tafel lesen' });
  P.crate(c, 100.2, 54.0, -0.6, { h: 0.5, w: 0.7, d: 0.5, stripe: false, mat: M.metalDark });
  P.crystals(c, 101.2, Y, 57.6, { n: 5, mat: M.bioTeal, k: 3, dist: 7 });
  for (let i = 0; i < 4; i++) {
    const a = i * 1.7, x = AIR.x + Math.sin(a) * 2.4, z = AIR.z + Math.cos(a) * 2.4;
    specs.push({ type: 'driftling', floor: F, x, z, y: Y + 2.6, bounds: [AIR.x - 3, AIR.z - 3, AIR.x + 3, AIR.z + 3], calm: true });
  }
  c.scan('airPocket', AIR.x, Y + 2.2, AIR.z, 8);
  trig('airEnter', [95.5, 52.5, 102, 59]);

  /* Kristallwald */
  const tall = (x, z, h, mat) => {
    const y = fy(x, z);
    for (let i = 0; i < 4; i++) {
      const hh = i === 0 ? h : h * (0.35 + r() * 0.35);
      c.geo(new THREE.CylinderGeometry(0.12, i === 0 ? 0.55 : 0.28, 1, 6), mat, x + (i ? (r() - 0.5) * 1.1 : 0), y + hh / 2 - 0.2, z + (i ? (r() - 0.5) * 1.1 : 0), 1, hh, 1, r() * 3, (r() - 0.5) * (i ? 0.6 : 0.12), (r() - 0.5) * (i ? 0.6 : 0.12), false);
    }
    c.circle(x, z, 0.8, 8, -2);
    c.light({ x, y: y + h * 0.5, z, color: mat === M.bioBlue ? 0x4a8cff : 0x2ef0d0, intensity: 2, distance: 7, group: 'always' });
  };
  tall(116.5, 75, 6.5, M.bioTeal);
  tall(111, 77.5, 5, M.bioBlue);
  tall(117, 77.8, 4.2, M.bioTeal);
  for (const [x, z] of [[106.5, 75.5], [121.5, 75], [113, 84.5], [110, 68.5]]) P.crystals(c, x, fy(x, z), z, { n: 5, h: 1.8, mat: M.bioTeal, k: 2.2 });
  specs.push({ type: 'deepcrew', id: 'd_brandt', name: 'Brandt', floor: F, x: PATHS.brandt[0][0], z: PATHS.brandt[0][1], path: PATHS.brandt, rot: H2, suit: 0x3a4a52, skin: 0xb08a6e, hair: 0x2a2018 });
  specs.push({ type: 'deepcrew', id: 'd_castell', name: 'Castell', floor: F, x: PATHS.castell[0][0], z: PATHS.castell[0][1], path: PATHS.castell, rot: 0, coat: true, female: true, suit: 0x3d4e58, skin: 0xd9b49a, hair: 0x6a4a2a });
  c.scan('forest', FOREST.x, fy(FOREST.x, FOREST.z) + 3, FOREST.z, 14);
  trig('forestEnter', [106, 67, 122, 85]);

  /* Kristallmembran und Kristallorgel */
  specs.push({ type: 'crystalwall', id: 'membrane', floor: F, a: MEMBRANE.a, b: MEMBRANE.b, flag: 'membraneOpen', h: 4.6, hue: 0x9a7bff, membrane: true });
  specs.push({ type: 'organ', id: 'organ', floor: F, x: RESON.x, z: RESON.z, rot: H2 });
  c.scan('membrane', (MEMBRANE.a[0] + MEMBRANE.b[0]) / 2, Y + 1.8, (MEMBRANE.a[1] + MEMBRANE.b[1]) / 2, 9);
  trig('gateEnter', [113.5, 86, 120.5, 92.5]);

  /* Die Kathedrale */
  const pforte = buildPforte(c);
  handles.pforte = pforte;
  // Leitung K kommt aus der Decke und verschwindet in der Pforte
  handles.feedMat = new THREE.MeshStandardMaterial({ color: 0x0a2a2a, emissive: 0x2ef0d0, emissiveIntensity: 1, roughness: 0.4, metalness: 0.5 });
  const pipeMat = new THREE.MeshStandardMaterial({ color: 0x1a2426, roughness: 0.5, metalness: 0.7 });
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 16, 16), pipeMat);
  pipe.position.set(PFORTE.x + 3.4, Y + 8, PFORTE.z + 1.2);
  c.add(pipe);
  const ringGeo = new THREE.CylinderGeometry(0.445, 0.445, 0.09, 16);
  for (let t = -7.6; t < 7.8; t += 0.75) { const m = new THREE.Mesh(ringGeo, handles.feedMat); m.position.y = t; pipe.add(m); }
  c.circle(PFORTE.x + 3.4, PFORTE.z + 1.2, 0.5, 6);
  c.scan('feedLine5', PFORTE.x + 3.4, Y + 3, PFORTE.z + 1.2, 12);
  // Der Chor: ein Kreis um die Pforte
  const CHOIR = [
    ['c_ferreira', 'Dr. Ferreira', true, 0xd9b49a, 0x2a2018], ['c_okafor', 'Okafor', false, 0x6a4a38, 0x111111], ['c_lindqvist', 'Lindqvist', false, 0xe0c0a8, 0xc8a060],
    ['c_larsen', 'Larsen', true, 0xe6c4a8, 0xd8b878], ['c_4', null, false, 0xb08a6e, 0x2a2018], ['c_mbeki', 'Mbeki', false, 0x5a3a28, 0x0c0c0c],
    ['c_6', null, true, 0xc79a82, 0x3a2a1a], ['c_7', null, false, 0x8a6048, 0x1a1410], ['c_varga', null, false, 0xe0c0a8, 0x7a6a5a],
    ['c_9', null, true, 0x9a7058, 0x101010], ['c_10', null, false, 0xd0a890, 0x5a3f28], ['c_11', null, true, 0xe6c4a8, 0x8a5a30],
  ];
  CHOIR.forEach(([id, name, female, skin, hair], i) => {
    const a = (i / CHOIR.length) * Math.PI * 2;
    const x = PFORTE.x + Math.sin(a) * 5.4, z = PFORTE.z + Math.cos(a) * 5.4;
    specs.push({ type: 'deepcrew', id, name, floor: F, x, z, rot: a + Math.PI, reach: true, choir: true, female, skin, hair, suit: [0x3a4a52, 0x4a5a3a, 0x3d4e58, 0x52463a][i % 4] });
  });
  c.scan('choir', PFORTE.x, Y + 1.6, PFORTE.z - 5.4, 12);
  // Castells Sprengladungen und Zündpult
  for (const a of [0.6, 2.2, 3.9, 5.4]) {
    const x = PFORTE.x + Math.sin(a) * 2.1, z = PFORTE.z + Math.cos(a) * 2.1;
    c.box(M.paintOrange, x, Y + 0.95, z, 0.32, 0.22, 0.18, a, false);
    c.box(M.hazard, x, Y + 1.08, z, 0.34, 0.04, 0.2, a, false);
  }
  term('charges', CHARGES.x, CHARGES.z, 0.737, 'console', { story: 'charges', w: 1.4 });
  P.crate(c, CHARGES.x - 1.4, CHARGES.z - 0.6, 0.4, { h: 0.6, w: 0.8, d: 0.6, mat: M.paintOrange });
  handles.detLamp = c.light({ x: CHARGES.x, y: Y + 1.6, z: CHARGES.z, color: 0xff3020, intensity: 2, distance: 5, group: 'always' });
  c.scan('charges', PFORTE.x + 2.1, Y + 1, PFORTE.z + 0.5, 8);
  specs.push({ type: 'o2', id: 'o2hall', floor: F, x: 126.8, z: 106.8, rot: -0.83 });
  P.o2station(c, 126.8, 106.8, -0.83);
  for (const [x, z] of [[112, 113], [128, 114], [114.5, 121], [126, 121.5], [120, 104.5]]) P.crystals(c, x, fy(x, z), z, { n: 6, h: 2.6, mat: M.bioBlue, color: 0x6a7cff, k: 3.2, dist: 8 });
  trig('hallEnter', [114, 99, 126, 107]);

  /* Höhlenschmuck: Tropfsteine, Brocken an den Wänden */
  const g = c.grid;
  for (let i = 0; i < 420; i++) {
    const x = 38 + r() * 100, z = 4 + r() * 124;
    if (g.get(Math.floor(x), Math.floor(z)) !== T.CAVE) continue;
    if (Math.hypot(x - CAGE.x, z - CAGE.z) < 3.5 || Math.hypot(x - PFORTE.x, z - PFORTE.z) < 7.5 || Math.hypot(x - AIR.x, z - AIR.z) < 4) continue;
    if (r() < 0.6) P.stalactite(c, x, c.ceilY(x, z) + 0.3, z, 0.6 + r() * 2.4);
    else if (r() < 0.4) boulders.push({ x, y: fy(x, z) - 0.1, z, s: 0.2 + r() * 0.5, rot: r() * 6, k: Math.floor(r() * 6) });
  }
  for (let z = 1; z < g.h - 1; z++) for (let x = 1; x < g.w - 1; x++) {
    if (g.get(x, z) !== T.CAVE) continue;
    let wall = false;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (g.get(x + dx, z + dz) === T.VOID) wall = true;
    if (!wall || r() > 0.16) continue;
    if (g.zoneAt(x, z) === c.Z.dCanal) continue;
    const s = 0.5 + r() * 1.1;
    boulders.push({ x: x + 0.5, y: fy(x + 0.5, z + 0.5) - s * 0.3, z: z + 0.5, s, rot: r() * 6, k: Math.floor(r() * 6) });
  }
  return handles;
}

/** Die Pforte: Kristallbogen über einem leuchtenden Riss. Zwei Zustände: stehend und eingestürzt. */
function buildPforte(c) {
  const M = c.M, Y = c.y0, r = c.r;
  const crystal = new THREE.MeshStandardMaterial({ color: 0x0a0f22, emissive: 0x7a6cff, emissiveIntensity: 0.6, roughness: 0.4, metalness: 0.3, flatShading: true });
  const crack = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xb8a8ff, emissiveIntensity: 2.2 });
  const arch = new THREE.Group();
  arch.position.set(PFORTE.x, Y, PFORTE.z);
  for (const s of [-1, 1]) {
    const slab = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 1.2, 9, 5), crystal);
    slab.position.set(s * 1.9, 4.1, 0);
    slab.rotation.z = s * 0.24;
    arch.add(slab);
  }
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + r(), d = 2.4 + r() * 1.2, h = 1.5 + r() * 3.2;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.32, h, 5), i % 3 ? crystal : crack);
    m.position.set(Math.sin(a) * d, h / 2 - 0.1, Math.cos(a) * d);
    m.rotation.set((r() - 0.5) * 0.5, r() * 3, (r() - 0.5) * 0.5);
    arch.add(m);
  }
  const rift = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 3.6), crack);
  rift.position.set(0, 0.03, 0);
  arch.add(rift);
  const depth = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.6, 3.2), new THREE.MeshBasicMaterial({ color: 0x0c0820 }));
  depth.position.set(0, -0.78, 0);
  arch.add(depth);
  c.add(arch);
  // Eingestürzt (nur sichtbar nach der Sprengung)
  const fallen = new THREE.Group();
  fallen.position.set(PFORTE.x, Y, PFORTE.z);
  for (let i = 0; i < 14; i++) {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.5 + r() * 0.8, 0), i % 4 ? M.rockDark : crystal);
    m.position.set((r() - 0.5) * 4.2, 0.3 + r() * 1.2, (r() - 0.5) * 4.2);
    m.rotation.set(r() * 3, r() * 3, r() * 3);
    fallen.add(m);
  }
  fallen.visible = false;
  c.add(fallen);
  c.circle(PFORTE.x, PFORTE.z, 2.4, 9, -2);
  const light = c.light({ x: PFORTE.x, y: Y + 3, z: PFORTE.z, color: 0x8a7cff, intensity: 14, distance: 22, group: 'always', priority: 25 });
  c.scan('pforte', PFORTE.x, Y + 3.5, PFORTE.z, 16);
  return { arch, fallen, crystal, crack, light };
}
