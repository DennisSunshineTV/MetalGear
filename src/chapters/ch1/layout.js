// Kapitel 1 · Aufbau von Nereid-9: Raster aller Ebenen (Station, Höhlen, Unterdeck, Wohnmodul, Kernebene, Tiefe Höhlen, Funkkuppel, Labor Null, Bohrstollen, Graben, Ursprung, ARGUS, Grund), Geometrie, Requisiten und Objekt-Spezifikationen.
import * as THREE from 'three';
import { Grid, T, isInteriorType } from '../../world/grid.js';
import { Batcher, buildStructure, buildCaves, buildTerrain, buildWater, makeBoulderGeos, scatterBoulders } from '../../world/builder.js';
import * as P from '../../world/props.js';
import { smoothstep, clamp, mulberry32 } from '../../core/engine.js';
import { UNDER_Y, ZONES2, SHAFT, buildFloor2, populate2 } from '../ch2/layout.js';
import { HAB_Y, ZONES3, buildFloor3, populate3, populateDeck3, addTube } from '../ch3/layout.js';
import { CORE_Y, ZONES4, buildFloor4, populate4, populateEnergy4, addCoreShaft } from '../ch4/layout.js';
import { DEEP_Y, ZONES5, CAGE, buildFloor5, populate5, populateDeep1, carveDeepShaft1, cageFlat } from '../ch5/layout.js';
import { DOME_Y, ZONES6, buildFloor6, populate6, populateStation6, addMast } from '../ch6/layout.js';
import { LAB_Y, ZONES7, buildFloor7, populate7, populateStation7, addShaft0 } from '../ch7/layout.js';
import { STOLLEN_Y, ZONES8, buildFloor8, populate8, populateStation8, addExit8, capsuleCable } from '../ch8/layout.js';
import { TRENCH_Y, ZONES9, buildFloor9, populate9, populateStation9, addHut9 } from '../ch9/layout.js';
import { ORIGIN_Y, ZONES10, buildFloor10, populate10 } from '../ch10/layout.js';
import { ARGUS_Y, ZONES11, buildFloor11, populate11 } from '../ch11/layout.js';
import { ABYSS_Y, ZONES12, buildFloor12, populate12 } from '../ch12/layout.js';

export const W = 170, H = 150, CAVE_Y = -18;

export const ZONES = [
  { id: 'ext', name: 'Meeresgrund vor Nereid-9', h: 0, wet: true, ext: true, music: 'deep' },
  { id: 'airlock', name: 'Hauptschleuse', style: 'std', h: 4 },
  { id: 'atrium', name: 'Hauptgebäude · Empfang', style: 'std', h: 6 },
  { id: 'security', name: 'Sicherheitszentrale', style: 'std', h: 4 },
  { id: 'offices', name: 'Forschungsbüros', style: 'office', floor: 'office', h: 4 },
  { id: 'officeA', name: 'Gemeinschaftsbüro', style: 'office', floor: 'office', h: 4 },
  { id: 'officeB', name: 'Büro der Stationsleitung', style: 'office', floor: 'office', h: 4 },
  { id: 'officeC', name: 'Büro Dr. Ferreira', style: 'office', floor: 'office', h: 4 },
  { id: 'officeD', name: 'Aufenthaltsraum', style: 'office', floor: 'office', h: 4 },
  { id: 'storage', name: 'Wartungslager', style: 'ind', h: 4 },
  { id: 'control', name: 'Zentraler Kontrollraum', style: 'std', h: 5 },
  { id: 'labCorr', name: 'Sektor B · Laborkorridor', style: 'lab', floor: 'lab', h: 4 },
  { id: 'lab', name: 'Wissenschaftliches Labor', style: 'lab', floor: 'lab', h: 5 },
  { id: 'quarantine', name: 'Versuchsraum', style: 'lab', floor: 'lab', h: 5 },
  { id: 'samples', name: 'Probenlager', style: 'lab', floor: 'lab', h: 4 },
  { id: 'signal', name: 'Signalanalyse', style: 'lab', floor: 'lab', h: 4 },
  { id: 'energyCorr', name: 'Sektor C · Versorgungskorridor', style: 'ind', h: 4 },
  { id: 'energy', name: 'Energieanlage', style: 'ind', floor: 'grate', h: 7 },
  { id: 'booth', name: 'Leitstand', style: 'ind', h: 4 },
  { id: 'pump', name: 'Pumpenhalle', style: 'ind', floor: 'grate', h: 6, flooded: true },
  { id: 'outpost', name: 'Bohrposten T', style: 'outpost', h: 4, wet: true },
  { id: 'caves', name: 'Unterwasserhöhlen', h: 0, wet: true, cave: true },
  { id: 'resonance', name: 'Resonanzhöhle', h: 0, wet: true, cave: true },
  ...ZONES2,
  ...ZONES3,
  ...ZONES4,
  ...ZONES5,
  ...ZONES6,
  ...ZONES7,
  ...ZONES8,
  ...ZONES9,
  ...ZONES10,
  ...ZONES11,
  ...ZONES12,
];
export const Z = Object.fromEntries(ZONES.map((z, i) => [z.id, i]));

export const START = { x: 80, z: 131.5, yaw: 0 };
export const LIFT = { x: 144, z: 59, x0: 142, x1: 146, z0: 57, z1: 61 };
export const RESONANCE = { x: 66, z: 40 };
export const FLOOR_Y = [0, CAVE_Y, UNDER_Y, HAB_Y, CORE_Y, DEEP_Y, DOME_Y, LAB_Y, STOLLEN_Y, TRENCH_Y, ORIGIN_Y, ARGUS_Y, ABYSS_Y];

/* ------------------------------------------------------------ Raster */
function doorCells(g, id, x0, z0, x1, z1, o = {}) {
  g.set(x0, z0, T.DOOR); g.set(x1, z1, T.DOOR);
  const alongX = z0 === z1;
  const sides = alongX ? [[x0, z0 - 1], [x0, z0 + 1]] : [[x0 - 1, z0], [x0 + 1, z0]];
  let zone = null, best = 99;
  for (const [sx, sz] of sides) {
    if (!isInteriorType(g.get(sx, sz))) continue;
    const zi = g.zoneAt(sx, sz);
    if (ZONES[zi].h < best) { best = ZONES[zi].h; zone = zi; }
  }
  if (zone === null) zone = g.zoneAt(...sides[0]);
  g.setZone(x0, z0, zone); g.setZone(x1, z1, zone);
  return { type: 'door', id, cells: [[x0, z0], [x1, z1]], alongX, zone, ...o };
}

function buildFloor0(noise) {
  const g = new Grid(W, H, 0, T.EXT);
  const R = (x0, z0, x1, z1, zone, type = T.FLOOR, force = false) => g.room(x0, z0, x1, z1, Z[zone], type, force);
  R(77, 96, 82, 101, 'airlock');
  R(64, 74, 95, 94, 'atrium');
  R(50, 84, 62, 94, 'security');
  R(97, 86, 116, 88, 'offices');
  R(97, 80, 102, 84, 'officeA');
  R(104, 80, 109, 84, 'officeB');
  R(111, 80, 116, 84, 'officeC');
  R(97, 90, 106, 94, 'officeD');
  R(108, 90, 116, 94, 'storage');
  R(70, 56, 89, 72, 'control');
  R(40, 76, 62, 78, 'labCorr');
  R(22, 70, 38, 86, 'lab');
  R(22, 58, 38, 68, 'quarantine');
  R(22, 88, 29, 95, 'samples');
  R(31, 88, 38, 95, 'signal');
  R(97, 74, 119, 76, 'energyCorr');
  R(121, 56, 146, 82, 'energy');
  R(121, 56, 127, 61, 'booth', T.FLOOR, true);
  R(121, 84, 146, 96, 'pump', T.WATER);
  for (let z = LIFT.z0; z < LIFT.z1; z++) for (let x = LIFT.x0; x < LIFT.x1; x++) g.set(x, z, T.LIFT);
  // Wartungsschacht zum Unterdeck (Kapitel 2)
  for (let z = SHAFT.z0; z < SHAFT.z1; z++) for (let x = SHAFT.x0; x < SHAFT.x1; x++) g.set(x, z, T.LIFT);
  // Kernschacht zur Kernebene (Kapitel 4)
  addCoreShaft(g);
  // Mastlift zur Funkkuppel (Kapitel 6)
  addMast(g);

  const doors = [
    doorCells(g, 'airlockOuter', 79, 102, 80, 102, { lock: 'airlock' }),
    doorCells(g, 'airlockInner', 79, 95, 80, 95, { lock: 'airlock' }),
    doorCells(g, 'security', 63, 88, 63, 89, { lock: 'code', code: '1704', label: 'Sicherheitszentrale' }),
    doorCells(g, 'offices', 96, 87, 96, 88),
    doorCells(g, 'officeA', 99, 85, 100, 85),
    doorCells(g, 'officeB', 106, 85, 107, 85),
    doorCells(g, 'officeC', 113, 85, 114, 85, { lock: 'jammed' }),
    doorCells(g, 'officeD', 101, 89, 102, 89),
    doorCells(g, 'storage', 111, 89, 112, 89),
    doorCells(g, 'control', 79, 73, 80, 73, { lock: 'power' }),
    doorCells(g, 'labCorr', 63, 76, 63, 77, { lock: 'keycardB' }),
    doorCells(g, 'samples', 25, 87, 26, 87),
    doorCells(g, 'signal', 34, 87, 35, 87),
    doorCells(g, 'quarantine', 30, 69, 31, 69, { lock: 'sealed', unseal: 'quarantineOpen' }),
    doorCells(g, 'energyCorr', 96, 74, 96, 75),
    doorCells(g, 'energy', 120, 74, 120, 75, { lock: 'jammed' }),
    doorCells(g, 'pump', 133, 83, 134, 83),
    doorCells(g, 'booth', 125, 62, 126, 62),
  ];
  // Schacht 0 hinter der Sicherheitszentrale (Kapitel 7)
  doors.push(addShaft0(g, ZONES, Z));
  doors.push(addExit8(g, ZONES, Z));
  doors.push(addHut9(g, ZONES, Z));
  // offener Durchgang Laborkorridor -> Labor
  g.set(39, 76, T.FLOOR); g.set(39, 77, T.FLOOR); g.setZone(39, 76, Z.labCorr); g.setZone(39, 77, Z.labCorr);

  // Fenster
  for (let x = 66; x <= 73; x++) g.set(x, 95, T.GLASS);
  for (let x = 86; x <= 93; x++) g.set(x, 95, T.GLASS);
  for (let x = 74; x <= 85; x++) g.set(x, 55, T.GLASS);
  for (let x = 23; x <= 28; x++) g.set(x, 69, T.GLASS);
  for (let x = 33; x <= 37; x++) g.set(x, 69, T.GLASS);
  for (let x = 121; x <= 123; x++) g.set(x, 62, T.GLASS);
  for (let z = 57; z <= 60; z++) g.set(128, z, T.GLASS);
  for (let z = 73; z <= 83; z++) g.set(21, z, T.GLASS);

  // Außenbereich formen
  const inside = (x, z) => {
    const n = noise.fbm2(x * 0.08, z * 0.08, 3) * 0.5 + 0.5;
    const m = noise.fbm2(x * 0.05 + 50, z * 0.05, 2) * 0.5 + 0.5;
    return x > 14 + n * 6 && x < 155 - n * 6 && z > 95 && z < 144 - m * 5;
  };
  const OUT = 200;
  for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) {
    if (g.get(x, z) === T.EXT && !inside(x, z)) g.set(x, z, OUT);
  }
  g.fill(40, 96, 48, 96, T.ROCK);
  g.fill(118, 95, 119, 96, T.ROCK);
  const blob = (cx, cz, r) => {
    for (let z = Math.floor(cz - r - 2); z <= cz + r + 2; z++) for (let x = Math.floor(cx - r - 2); x <= cx + r + 2; x++) {
      const d = Math.hypot(x + 0.5 - cx, z + 0.5 - cz);
      if (d < r * (1 + noise.n2(x * 0.4, z * 0.4) * 0.3) && g.get(x, z) === T.EXT) g.set(x, z, T.ROCK);
    }
  };
  blob(45, 127, 3.2); blob(113, 135, 2.6); blob(131, 113, 3); blob(33, 108, 2.4); blob(97, 123, 1.6); blob(62, 136, 2.2); blob(145, 128, 3);
  // Randfelsen
  for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) {
    if (g.get(x, z) !== OUT) continue;
    let near = false;
    for (let dz = -1; dz <= 1 && !near; dz++) for (let dx = -1; dx <= 1; dx++) if (g.get(x + dx, z + dz) === T.EXT) { near = true; break; }
    g.set(x, z, near ? T.ROCK : T.VOID);
  }
  // Flutfüllung vom Start aus
  const seen = new Uint8Array(W * H);
  const q = [Math.floor(START.z) * W + Math.floor(START.x)];
  seen[q[0]] = 1;
  while (q.length) {
    const i = q.pop(), x = i % W, z = (i / W) | 0;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, nz = z + dz, j = nz * W + nx;
      if (!g.inside(nx, nz) || seen[j] || g.get(nx, nz) !== T.EXT) continue;
      seen[j] = 1; q.push(j);
    }
  }
  for (let i = 0; i < W * H; i++) if (g.cells[i] === T.EXT && !seen[i]) g.cells[i] = T.VOID;
  return { g, doors };
}

function buildFloor1(noise) {
  const g = new Grid(W, H, CAVE_Y, T.VOID);
  g.room(132, 54, 146, 66, Z.outpost);
  for (let z = LIFT.z0; z < LIFT.z1; z++) for (let x = LIFT.x0; x < LIFT.x1; x++) g.set(x, z, T.LIFT);
  const carve = (x, z) => {
    if (g.get(x, z) !== T.VOID) return;
    g.set(x, z, T.CAVE);
    g.setZone(x, z, Math.hypot(x + 0.5 - RESONANCE.x, z + 0.5 - RESONANCE.z) < 14.5 ? Z.resonance : Z.caves);
  };
  const circle = (cx, cz, r) => {
    for (let z = Math.floor(cz - r * 1.4); z <= cz + r * 1.4; z++) for (let x = Math.floor(cx - r * 1.4); x <= cx + r * 1.4; x++) {
      const d = Math.hypot(x + 0.5 - cx, z + 0.5 - cz);
      if (d < r * (1 + noise.n2(x * 0.22, z * 0.22) * 0.28)) carve(x, z);
    }
  };
  const capsule = (ax, az, bx, bz, r) => {
    const len = Math.hypot(bx - ax, bz - az);
    for (let t = 0; t <= len; t += 0.5) circle(ax + ((bx - ax) * t) / len, az + ((bz - az) * t) / len, r);
  };
  capsule(130, 61, 119, 58, 2.3);
  circle(112, 57, 6.5);
  capsule(108, 61, 100.5, 67.5, 2.0);
  circle(100, 70.5, 3.2);
  capsule(107, 53, 98, 50.5, 2.3);
  circle(92, 50, 8);
  capsule(94, 56, 96.5, 60, 1.8);
  circle(96.5, 61, 3.2);
  capsule(86, 47, 78, 44, 2.4);
  circle(66, 40, 13);
  capsule(56, 33, 47, 27, 2.0);
  // Kapitel 5: Gang hinter dem Kristallvorhang zum Förderschacht
  carveDeepShaft1(circle, capsule);
  const doors = [doorCells(g, 'outpostCave', 131, 60, 131, 61)];
  return { g, doors };
}

/* ------------------------------------------------------------ Höhen */
function sampler(field, w, h, maxD) {
  return (x, z) => {
    const fx = x - 0.5, fz = z - 0.5;
    const x0 = Math.floor(fx), z0 = Math.floor(fz), tx = fx - x0, tz = fz - z0;
    const at = (xi, zi) => (xi < 0 || zi < 0 || xi >= w || zi >= h ? maxD : field[zi * w + xi]);
    const a = at(x0, z0), b = at(x0 + 1, z0), c = at(x0, z0 + 1), d = at(x0 + 1, z0 + 1);
    return (a * (1 - tx) + b * tx) * (1 - tz) + (c * (1 - tx) + d * tx) * tz;
  };
}

/* ------------------------------------------------------------ Welt */
export function buildWorld({ scene, M, pool, noise, onProgress }) {
  const { g: g0, doors: doors0 } = buildFloor0(noise);
  const { g: g1, doors: doors1 } = buildFloor1(noise);
  const station = (t) => t === T.WALL || t === T.GLASS || isInteriorType(t);
  const ds = sampler(g0.distanceField(station, 30), W, H, 30);
  const dr = sampler(g0.distanceField((t) => t === T.ROCK || t === T.VOID, 12), W, H, 12);
  const terrain = (x, z) => {
    const flat = smoothstep(1.5, 13, ds(x, z));
    let h = -0.14 + flat * (noise.fbm2(x * 0.035, z * 0.035, 4) * 2.6 + noise.fbm2(x * 0.16, z * 0.16, 2) * 0.35 + 0.4);
    h += (1 - smoothstep(0, 5, dr(x, z))) * 1.4 * flat;
    h -= smoothstep(54, 28, z) * 34;
    if (x < 6 || x > W - 6 || z > H - 4) h += 6;
    return h;
  };
  g0.groundFn = terrain;

  const dw = sampler(g1.distanceField((t) => t === T.VOID || t === T.ROCK || t === T.WALL, 14), W, H, 14);
  const caveFloor = (x, z) => {
    const k = smoothstep(1.5, 6, Math.hypot(x - 130.5, z - 61));
    const bowl = -smoothstep(13, 2, Math.hypot(x - RESONANCE.x, z - RESONANCE.z)) * 1.4;
    return CAVE_Y + k * cageFlat(x, z) * (noise.fbm2(x * 0.09, z * 0.09, 3) * 0.9 + 0.2 + bowl);
  };
  const caveCeil = (x, z) => {
    const d = dw(x, z);
    const big = smoothstep(16, 4, Math.hypot(x - RESONANCE.x, z - RESONANCE.z)) * 6;
    return caveFloor(x, z) + 3.4 + Math.min(d, 9) * 0.55 + noise.fbm2(x * 0.13 + 9, z * 0.13, 3) * 1.4 + big;
  };
  g1.groundFn = caveFloor;
  g1.ceilFn = caveCeil;
  const { g: g2, doors: doors2 } = buildFloor2(W, H, Z, ZONES);
  addTube(g2);
  const { g: g3, doors: doors3 } = buildFloor3(W, H, Z, ZONES);
  const { g: g4, doors: doors4 } = buildFloor4(W, H, Z, ZONES);
  const { g: g5 } = buildFloor5(W, H, Z, noise);
  const { g: g6, doors: doors6 } = buildFloor6(W, H, Z, ZONES);
  const { g: g7, doors: doors7 } = buildFloor7(W, H, Z, ZONES);
  const { g: g8, doors: doors8 } = buildFloor8(W, H, Z, ZONES);
  const { g: g9, doors: doors9 } = buildFloor9(W, H, Z, ZONES, noise);
  const { g: g10 } = buildFloor10(W, H, Z, noise);
  const { g: g11, doors: doors11 } = buildFloor11(W, H, Z, ZONES);
  const { g: g12, doors: doors12 } = buildFloor12(W, H, Z, ZONES, noise);
  onProgress?.(0.45, 'Station wird errichtet …');

  const floors = [g0, g1, g2, g3, g4, g5, g6, g7, g8, g9, g10, g11, g12];
  const groups = floors.map(() => new THREE.Group());
  groups.forEach((gr) => scene.add(gr));
  const colliders = floors.map(() => []), circles = floors.map(() => []), blockers = floors.map(() => []);
  const scans = [], anim = [], specs = [], boulders0 = [], boulders1 = [], boulders5 = [], boulders9 = [], boulders10 = [], boulders12 = [];
  const b0 = new Batcher(40), b1 = new Batcher(40), b2 = new Batcher(40), b3 = new Batcher(40), b4 = new Batcher(40), b5 = new Batcher(40), b6 = new Batcher(40), b7 = new Batcher(40), b8 = new Batcher(40), b9 = new Batcher(40), b10 = new Batcher(40), b11 = new Batcher(40), b12 = new Batcher(40);
  buildStructure(g0, ZONES, M, b0);
  buildStructure(g1, ZONES, M, b1);
  buildStructure(g2, ZONES, M, b2);
  buildStructure(g3, ZONES, M, b3);
  buildStructure(g4, ZONES, M, b4);
  buildStructure(g6, ZONES, M, b6);
  buildStructure(g7, ZONES, M, b7);
  buildStructure(g8, ZONES, M, b8);
  buildStructure(g9, ZONES, M, b9);
  buildStructure(g11, ZONES, M, b11);
  buildStructure(g12, ZONES, M, b12);
  buildCaves(g1, M, noise, groups[1]);
  buildCaves(g5, M, noise, groups[5]);
  buildCaves(g9, M, noise, groups[9]);
  buildCaves(g10, M, noise, groups[10]);
  buildCaves(g12, M, noise, groups[12]);
  const water = buildWater(g0, M, groups[0]);
  const water3 = buildWater(g3, M, groups[3]);
  const terrainMesh = buildTerrain(terrain, M, -40, -10, W + 40, H + 40, 1);
  groups[0].add(terrainMesh);

  const mk = (floor, batcher, seed) => new P.PropCtx({
    batcher, M, pool, colliders: colliders[floor], circles: circles[floor], blockers: blockers[floor],
    parent: groups[floor], floor, baseY: FLOOR_Y[floor], scans, anim, seed,
    groundY: (x, z) => floors[floor].ground(x, z),
  });
  const c0 = mk(0, b0, 11), c1 = mk(1, b1, 23), c2 = mk(2, b2, 37), c3 = mk(3, b3, 53), c4 = mk(4, b4, 71);
  const c5 = Object.assign(mk(5, b5, 97), { grid: g5, ceilY: (x, z) => g5.ceilFn(x, z), Z });
  const c6 = mk(6, b6, 113);
  const c7 = mk(7, b7, 131);
  const c8 = mk(8, b8, 151);
  const c9 = Object.assign(mk(9, b9, 173), { grid: g9, ceilY: (x, z) => g9.ceilFn(x, z), Z });
  const c10 = Object.assign(mk(10, b10, 191), { grid: g10, ceilY: (x, z) => g10.ceilFn(x, z), Z });
  const c11 = mk(11, b11, 211);
  const c12 = Object.assign(mk(12, b12, 233), { grid: g12, ceilY: (x, z) => g12.ceilFn(x, z), Z });
  onProgress?.(0.6, 'Requisiten werden platziert …');
  const hologramRooms = [
    [77, 96, 82, 101, 4], [64, 74, 95, 94, 6], [50, 84, 62, 94, 4], [97, 80, 116, 94, 4], [70, 56, 89, 72, 5],
    [40, 76, 62, 78, 4], [22, 58, 38, 95, 5], [97, 74, 119, 76, 4], [121, 56, 146, 96, 7],
  ];
  populateExterior(c0, specs, boulders0, terrain, g0, noise);
  const holo = populateStation(c0, specs, hologramRooms);
  populateCaves(c1, specs, boulders1, g1, caveFloor, caveCeil, noise);
  const ch2 = populate2(c2, specs);
  populateDeck3(c2, specs);
  const ch3 = populate3(c3, specs);
  ch3.water = water3;
  const ch4e = populateEnergy4(c0, specs);
  const ch4 = populate4(c4, specs);
  const ch5a = populateDeep1(c1, specs, caveFloor, caveCeil);
  const ch5 = populate5(c5, specs, boulders5);
  populateStation6(c0, specs);
  const ch6 = populate6(c6, specs);
  populateStation7(c0, specs);
  const ch7 = populate7(c7, specs);
  populateStation8(c0, specs);
  const ch8 = populate8(c8, specs);
  ch8.cable = capsuleCable(c0, 80, terrain(80, 136), 136);
  populateStation9(c0, specs);
  const ch9 = populate9(c9, specs, boulders9);
  const ch10 = populate10(c10, specs, boulders10);
  const ch11 = populate11(c11, specs);
  const ch12 = populate12(c12, specs, boulders12);
  // Förderkorb und Kristallvorhang frei von Felsbrocken halten
  const clear1 = boulders1.filter((b) => Math.hypot(b.x - CAGE.x, b.z - CAGE.z) > 4.2 && Math.hypot(b.x - 72.2, b.z - 22.2) > 3.4);
  boulders1.length = 0;
  boulders1.push(...clear1);

  for (const d of doors0) specs.push({ ...d, floor: 0 });
  for (const d of doors1) specs.push({ ...d, floor: 1 });
  for (const d of doors2) specs.push({ ...d, floor: 2 });
  for (const d of doors3) specs.push({ ...d, floor: 3 });
  for (const d of doors4) specs.push({ ...d, floor: 4 });
  for (const d of doors6) specs.push({ ...d, floor: 6 });
  for (const d of doors7) specs.push({ ...d, floor: 7 });
  for (const d of doors8) specs.push({ ...d, floor: 8 });
  for (const d of doors9) specs.push({ ...d, floor: 9 });
  for (const d of doors11) specs.push({ ...d, floor: 11 });
  for (const d of doors12) specs.push({ ...d, floor: 12 });

  const geos = makeBoulderGeos(noise, 6);
  scatterBoulders(boulders0, geos, M.rock, groups[0]);
  scatterBoulders(boulders1, geos, M.rock, groups[1]);
  scatterBoulders(boulders5, geos, M.rock, groups[5]);
  scatterBoulders(boulders9, geos, M.rock, groups[9]);
  scatterBoulders(boulders10, geos, M.rock, groups[10]);
  scatterBoulders(boulders12, geos, M.rock, groups[12]);
  for (const [b, grp] of [[b0, groups[0]], [b1, groups[1]], [b2, groups[2]], [b3, groups[3]], [b4, groups[4]], [b5, groups[5]], [b6, groups[6]], [b7, groups[7]], [b8, groups[8]], [b9, groups[9]], [b10, groups[10]], [b11, groups[11]], [b12, groups[12]]]) {
    const glass = b.glass || [];
    b.build(grp);
    glass.forEach((m) => grp.add(m));
  }
  onProgress?.(0.8, 'Lichter werden kalibriert …');

  return {
    floors, zones: ZONES, Z, groups, ch2, ch3, ch4, ch4e, ch5, ch5a, ch6, ch7, ch8, ch9, ch10, ch11, ch12, colliders, circles, blockers, scans, anim, specs,
    water, terrain, caveFloor, caveCeil, holo, start: { ...START, y: terrain(START.x, START.z) },
  };
}

/* ======================================================= Außenbereich */
function populateExterior(c, specs, boulders, terrain, g, noise) {
  const ty = (x, z) => terrain(x, z);
  const r = mulberry32(8);
  P.capsule(c, 80, ty(80, 136), 136);
  for (const [x, z] of [[78.5, 127], [77, 120], [79, 113.5], [83.5, 106.5]]) P.beacon(c, x, ty(x, z), z);
  P.wreck(c, 52, ty(52, 116), 116, 0.6);
  P.vent(c, 124, ty(124, 125), 125);
  P.antenna(c, 104, ty(104, 101), 101);
  P.pipeline(c, [[126, 0.5, 98.4], [126.5, 0.4, 104], [134, 0.3, 111], [148, 0.0, 118]], 0);
  // Fassade
  P.floodlight(c, 68, 4.6, 96, 0, { drop: 5 });
  P.floodlight(c, 92, 4.6, 96, 0, { drop: 5 });
  P.floodlight(c, 56, 3.8, 96, 0, { drop: 4 });
  P.floodlight(c, 106, 3.8, 96, 0, { drop: 4, flicker: 0.7 });
  P.floodlight(c, 130, 4.4, 98, 0, { drop: 4 });
  P.floodlight(c, 30, 3.8, 97, 0, { drop: 4, flicker: 0.4 });
  P.wallText(c, 80, 5.6, 96.04, 0, 'NEREID-9', { w: 8, tint: 0xd5dde0 });
  // Notstromverteiler an der Schleuse
  c.box(c.M.paintYellow, 84.15, 1.3, 98.6, 0.3, 1.0, 0.8);
  c.box(c.M.hazard, 84.31, 1.85, 98.6, 0.02, 0.14, 0.8, 0, false);
  specs.push({ type: 'junction', id: 'airlockJunction', floor: 0, x: 84.32, y: 1.3, z: 98.6 });
  specs.push({ type: 'pickup', id: 'cell1', item: 'energycell', floor: 0, x: 54.6, y: ty(54.6, 113.8) + 0.05, z: 113.8 });
  // Schleusen-Außenpanel
  c.box(c.M.metalDark, 77.6, 1.5, 103.08, 0.5, 0.7, 0.12);
  specs.push({ type: 'airlock', id: 'airlock', floor: 0, outerPanel: { x: 77.6, y: 1.5, z: 103.2 }, innerPanel: { x: 77.15, y: 1.5, z: 98.6 }, chamber: [77, 96, 83, 102] });
  // Ausrüstung vor der Schleuse
  P.crate(c, 86.5, 105.5, 0.3, { mat: c.M.paintOrange, h: 0.9 });
  P.crate(c, 87.6, 104.2, -0.2, { mat: c.M.paintBlue, h: 0.7, w: 0.8, d: 0.8 });
  P.crate(c, 72.5, 104.8, 0.1, { mat: c.M.metal, h: 1.2 });

  // Fauna und Kleinkram
  let placed = 0;
  for (let i = 0; i < 900 && placed < 150; i++) {
    const x = 16 + r() * 138, z = 97 + r() * 46;
    const t = g.get(Math.floor(x), Math.floor(z));
    if (t !== T.EXT) continue;
    if (Math.abs(x - 80) < 3 && z > 104 && z < 134) continue;
    const y = ty(x, z), k = r();
    if (k < 0.3) P.sponge(c, x, y - 0.05, z, 0.5 + r() * 0.7);
    else if (k < 0.62) P.seaPen(c, x, y, z);
    else boulders.push({ x, y: y - 0.1, z, s: 0.15 + r() * 0.35, rot: r() * 6, k: Math.floor(r() * 6) });
    placed++;
  }
  // Felswände
  for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) {
    const t = g.get(x, z);
    if (t !== T.ROCK) continue;
    if (((x * 7 + z * 13) % 3) !== 0 && r() > 0.25) continue;
    const s = 1.3 + r() * 2.4;
    boulders.push({ x: x + 0.5 + (r() - 0.5), y: ty(x + 0.5, z + 0.5) - s * 0.25, z: z + 0.5 + (r() - 0.5), s, sy: 0.9 + r() * 0.7, rot: r() * 6, k: Math.floor(r() * 6) });
  }
  // Hintergrundfelsen hinter dem Rand
  for (let z = 90; z < H; z += 3) for (let x = 2; x < W - 2; x += 3) {
    const t = g.get(x, z);
    if (t !== T.VOID) continue;
    let near = false;
    for (let dz = -3; dz <= 3 && !near; dz++) for (let dx = -3; dx <= 3; dx++) if (g.get(x + dx, z + dz) === T.ROCK) { near = true; break; }
    if (!near || r() > 0.7) continue;
    const s = 3 + r() * 4;
    boulders.push({ x: x + r() * 2, y: ty(x, z) - s * 0.2, z: z + r() * 2, s, sy: 1 + r() * 1.2, rot: r() * 6, k: Math.floor(r() * 6) });
  }

  specs.push({ type: 'leviathan', id: 'leviathan', floor: 0 });
  specs.push({ type: 'trigger', id: 'leviathan', floor: 0, rect: [20, 104, 150, 117], once: true, event: 'leviathan' });
  specs.push({ type: 'trigger', id: 'airlockNear', floor: 0, rect: [74, 102, 86, 108], once: true, event: 'airlockNear' });
}

/* ======================================================= Station */
function populateStation(c, specs, hologramRooms) {
  const M = c.M, PI = Math.PI, H2 = PI / 2;
  const term = (id, x, z, rot, kind, extra = {}) => specs.push({ type: 'terminal', id, floor: 0, x, z, rot, kind, ...extra });
  const note = (id, x, y, z, rot, extra = {}) => specs.push({ type: 'note', id, floor: 0, x, y, z, rot, ...extra });
  const pick = (id, item, x, y, z) => specs.push({ type: 'pickup', id, item, floor: 0, x, y, z });

  /* Schleuse */
  P.ceilingLamp(c, 80, 99, 4, 'airlock', { k: 8, dist: 8 });
  P.emergencyLamp(c, 82.9, 3.2, 97.5, -H2);
  P.locker(c, 82.65, 100.3, -H2, { n: 2, mat: M.paintOrange });
  P.bench(c, 78.0, 101.3, 0);
  P.pipeV(c, 77.3, 96.4, 0, 4, 0.12);
  P.pipeV(c, 82.7, 96.4, 0, 4, 0.12);

  /* Empfang */
  c.box(M.metalDark, 80, 0.55, 88, 6, 1.1, 1.0);
  c.box(M.metalLight, 80, 1.12, 88, 6.2, 0.06, 1.15);
  c.box(M.lampTeal, 80, 0.3, 88.52, 5.6, 0.05, 0.02, 0, false);
  c.box(M.metalDark, 76.5, 0.55, 87, 1.0, 1.1, 2.0);
  c.box(M.metalDark, 83.5, 0.55, 87, 1.0, 1.1, 2.0);
  c.colliders.push({ x0: 77, x1: 83, z0: 87.5, z1: 88.5, y0: 0, y1: 1.15, on: true });
  c.colliders.push({ x0: 76, x1: 77, z0: 86, z1: 88, y0: 0, y1: 1.15, on: true });
  c.colliders.push({ x0: 83, x1: 84, z0: 86, z1: 88, y0: 0, y1: 1.15, on: true });
  term('info', 80, 88.15, 0, 'desk', { story: 'info', y: 1.15 });
  P.chair(c, 78.5, 86.8, PI);
  P.chair(c, 82.2, 86.4, 2.6, true);
  const holo = P.hologram(c, 80, 80.5, hologramRooms);
  for (const [x, z] of [[72, 79], [88, 79], [72, 90], [88, 90]]) P.column(c, x, z, 0.45, 6);
  P.bench(c, 68.5, 84, H2); P.bench(c, 91.5, 84, -H2); P.bench(c, 68.5, 79, H2); P.bench(c, 91.5, 79, -H2);
  for (const [x, z] of [[65.6, 75.6], [94.4, 75.6], [65.6, 93.4], [94.4, 93.4]]) P.planter(c, x, z);
  // Stele mit Gedenktafel
  c.box(M.metalDark, 74.5, 0.6, 92, 1.2, 1.2, 0.5);
  c.geo(new THREE.BoxGeometry(1, 1, 1), M.paintYellow, 74.5, 1.32, 92.05, 1.0, 0.04, 0.55, 0, -0.5, 0);
  c.colliders.push({ x0: 73.9, x1: 75.1, z0: 91.75, z1: 92.25, y0: 0, y1: 1.3, on: true });
  note('plaque', 74.5, 1.3, 92.3, 0, { label: 'Gedenktafel lesen' });
  // Lageplan
  P.sign(c, 86.5, 2.4, 74.0, 0, ['LAGEPLAN', 'Sektor A · B · C · Kontrollraum'], { sw: 2.6, sh: 1.4, w: 512, h: 280, sizes: [64, 30] });
  note('mapboard', 86.5, 2.0, 74.4, 0, { label: 'Lageplan ansehen', flag: 'mapAll' });
  P.sign(c, 80, 3.5, 74.0, 0, ['ZENTRALER KONTROLLRAUM'], { sw: 3.4, sh: 0.5, sizes: [44] });
  P.sign(c, 64.0, 3.3, 77, H2, ['SEKTOR B', 'Wissenschaftliches Labor'], { sw: 2.4, sh: 0.7 });
  P.sign(c, 64.0, 3.3, 89, H2, ['SICHERHEITSZENTRALE'], { sw: 2.6, sh: 0.5, sizes: [40] });
  P.sign(c, 96.0, 3.3, 75, -H2, ['SEKTOR C', 'Energieanlage'], { sw: 2.4, sh: 0.7 });
  P.sign(c, 96.0, 3.3, 88, -H2, ['FORSCHUNGSBÜROS'], { sw: 2.6, sh: 0.5, sizes: [40] });
  for (const [x, z] of [[70, 78], [80, 77], [90, 78], [70, 86], [90, 86], [70, 92], [90, 92], [80, 92.5]]) P.ceilingLamp(c, x, z, 6, 'main', { k: 12, dist: 13 });
  P.emergencyLamp(c, 64.05, 3.2, 83, H2); P.emergencyLamp(c, 95.95, 3.2, 83, -H2);
  P.emergencyLamp(c, 80, 3.2, 74.05, 0, { k: 2.4 }); P.emergencyLamp(c, 76, 3.2, 94.95, PI);
  P.papers(c, 79, 90.5, 8, 2.5);
  P.papers(c, 70, 88, 5, 2);
  P.chair(c, 92.5, 81.5, 1.2, true);

  /* Sicherheitszentrale */
  P.monitorWall(c, 50.0, 2.25, 89.5, H2, 7, 2.4);
  term('security', 53.2, 89.5, H2, 'console', { story: 'security' });
  P.chair(c, 54.6, 89.5, -H2);
  P.desk(c, 58.6, 86.0, 0, { w: 2, clutter: true });
  P.chair(c, 58.6, 87.2, PI);
  pick('keycardB', 'keycardB', 59.3, 0.8, 86.2);
  P.locker(c, 54.5, 94.65, PI, { n: 4 });
  P.locker(c, 62.65, 92.5, -H2, { n: 1, mat: M.metalDark });
  note('weapons', 62.3, 1.3, 92.5, -H2, { label: 'Waffenschrank untersuchen' });
  P.serverRack(c, 61.5, 84.6, PI);
  P.ceilingLamp(c, 56, 87, 4, 'main'); P.ceilingLamp(c, 56, 92, 4, 'main');
  P.emergencyLamp(c, 62.95, 3.0, 86, -H2); P.emergencyLamp(c, 50.05, 3.2, 94, H2);

  /* Forschungsbüros */
  for (const x of [100, 108, 114]) P.ceilingLamp(c, x, 87.5, 4, 'main', { k: 7 });
  P.emergencyLamp(c, 116.95, 3.0, 87.5, -H2);
  P.vending(c, 116.4, 86.9, -H2);
  P.whiteboard(c, 103.5, 1.9, 86.0, 0, ['Teamtreffen: abgesagt', 'Wer hat das Echo zuerst gehört?']);
  // Büro A
  P.desk(c, 98.6, 80.6, 0, { clutter: true }); P.chair(c, 98.6, 81.8, PI);
  P.desk(c, 101.4, 80.6, 0, { monitor: false });
  term('officeA', 101.4, 80.65, 0, 'desk', { story: 'officeA', y: 0.77 });
  P.chair(c, 101.4, 82, PI, false);
  P.shelf(c, 97.3, 83.2, H2, { w: 1.6 });
  P.papers(c, 100, 83, 6, 1.5);
  P.ceilingLamp(c, 99.8, 82.5, 4, 'main', { k: 6 });
  // Büro B (Stationsleitung)
  P.desk(c, 106.8, 81.0, 0, { w: 2.2, monitor: false, mat: M.wood });
  term('officeB', 106.8, 81.0, 0, 'desk', { story: 'officeB', y: 0.77 });
  P.chair(c, 106.8, 82.2, PI);
  P.shelf(c, 104.3, 83.2, H2, { w: 1.6 });
  P.planter(c, 109.3, 83.9);
  P.ceilingLamp(c, 106.8, 82.5, 4, 'main', { k: 6 });
  // Büro C (verklemmt)
  P.bed(c, 115.9, 82.2, 0);
  P.desk(c, 112.5, 80.6, 0, { clutter: true, screen: 'wave' });
  note('ferreira', 112.2, 0.79, 81.0, 0, { label: 'Notiz lesen', paper: true });
  P.whiteboard(c, 111.05, 2.0, 82.8, H2, ['7,3 s', '2 3 5 7 11 13 17 …', 'ES ANTWORTET']);
  P.papers(c, 113.5, 83, 12, 2.5);
  P.chair(c, 113.2, 82.6, 0.7, true);
  pick('med1', 'medkit', 114.3, 0.02, 83.6);
  P.ceilingLamp(c, 113.8, 82.5, 4, 'main', { k: 6, flicker: 0.5 });
  // Büro D (Aufenthaltsraum)
  P.desk(c, 100.5, 92.6, 0, { w: 2.6, d: 1.2, monitor: false, mat: M.wood });
  for (const [x, z, rr] of [[99.6, 93.6, PI], [101.4, 93.6, PI], [99.6, 91.6, 0], [101.6, 91.4, 0.4]]) P.chair(c, x, z, rr);
  P.sofa(c, 104.6, 94.2, PI);
  P.coffee(c, 97.4, 91.6, H2);
  P.desk(c, 104.4, 90.55, 0);
  term('officeD', 104.4, 90.55, 0, 'desk', { story: 'officeD', y: 0.77 });
  P.whiteboard(c, 97.05, 2.0, 93.6, H2, ['TAGE OHNE UNFALL: 0', 'Mila malt Fische für Papa']);
  P.ceilingLamp(c, 101.5, 92, 4, 'main', { k: 7 });
  // Wartungslager
  P.shelf(c, 109.8, 94.6, PI); P.shelf(c, 112.6, 94.6, PI);
  P.crate(c, 108.8, 90.8, 0, { h: 0.8 });
  P.desk(c, 116.3, 92.2, -H2, { monitor: false, w: 1.6, d: 0.7, mat: M.metal });
  pick('tool', 'repairtool', 116.3, 0.8, 92.2);
  note('tools', 116.95, 1.5, 93.6, -H2, { label: 'Ausgabeliste lesen', paper: true });
  pick('med2', 'medkit', 110.5, 0.02, 92.5);
  P.ceilingLamp(c, 112, 92.2, 4, 'main', { k: 7 });
  P.emergencyLamp(c, 108.05, 3, 92, H2);

  /* Zentraler Kontrollraum */
  term('control', 80, 61.4, 0, 'console', { story: 'control', w: 2.0 });
  P.console_(c, 73.6, 63.2, 0.5); P.console_(c, 86.4, 63.2, -0.5);
  P.console_(c, 75.8, 66.6, 0.2, { screen2: 'warn' }); P.console_(c, 84.2, 66.6, -0.2);
  P.chair(c, 80, 62.9, PI); P.chair(c, 74.5, 64.4, PI + 0.5);
  // Zentrale Säule (Radius 1,2 m) mit Lichtringen
  c.geo(new THREE.CylinderGeometry(1, 1, 1, 24), M.metalDark, 80, 2.5, 70.4, 1.2, 5, 1.2);
  for (let k = 0; k < 6; k++) c.geo(new THREE.CylinderGeometry(1, 1, 1, 24), M.lampMain, 80, 0.6 + k * 0.75, 70.4, 1.23, 0.06, 1.23, 0, 0, 0, false);
  c.circle(80, 70.4, 1.25, 5);
  for (const z of [58, 60, 62]) { P.serverRack(c, 70.6, z, H2); P.serverRack(c, 89.4, z, -H2); }
  P.monitorWall(c, 70.0, 2.6, 67.5, H2, 5, 2.2);
  P.monitorWall(c, 90.0, 2.6, 67.5, -H2, 5, 2.2);
  for (const [x, z] of [[75, 59], [85, 59], [75, 68], [85, 68], [80, 64.5]]) P.ceilingLamp(c, x, z, 5, 'main', { k: 9 });
  P.emergencyLamp(c, 70.05, 3.2, 71, H2); P.emergencyLamp(c, 89.95, 3.2, 71, -H2);
  specs.push({ type: 'trigger', id: 'controlRoom', floor: 0, rect: [72, 64, 88, 72], once: true, event: 'controlRoom' });
  // Wartungsschacht (verriegelt bis Kapitel 2)
  for (const [x, z] of [[85.1, 68.1], [88.9, 68.1], [85.1, 71.9]]) P.pipeV(c, x, z, 0, 5, 0.1, M.paintYellow);
  c.box(M.hazard, 87, 0.012, 67.95, 4, 0.02, 0.12, 0, false);
  c.box(M.hazard, 84.95, 0.012, 70, 0.12, 0.02, 4, 0, false);
  P.sign(c, 89.95, 4.3, 69.2, -H2, ['WARTUNGSSCHACHT', 'Unterdeck · −8 m'], { sw: 1.9, sh: 0.55 });

  /* Laborkorridor */
  specs.push({ type: 'camera', id: 'B1', floor: 0, x: 61.0, y: 3.4, z: 76.25, yaw: -1.22, sweep: 0.5, period: 7, off: 'camB1Off' });
  specs.push({ type: 'camera', id: 'B2', floor: 0, x: 48.0, y: 3.4, z: 78.75, yaw: 1.92, sweep: 0.55, period: 8 });
  P.crate(c, 53, 76.6, 0, { w: 1.2, h: 1.6, d: 1.0 });
  P.crate(c, 45.5, 78.35, 0, { w: 1.1, h: 1.5, d: 1.0, mat: M.metal });
  P.crate(c, 57.5, 78.4, 0, { h: 0.9, w: 0.9, d: 0.9 });
  P.pipe(c, 40, 76.3, 63, 76.3, 3.6, 0.15);
  P.pipe(c, 40, 78.7, 63, 78.7, 3.4, 0.12, M.paintBlue);
  for (const x of [44, 52, 60]) P.ceilingLamp(c, x, 77.5, 4, 'main', { k: 7 });
  P.emergencyLamp(c, 47, 3.0, 76.05, 0, { k: 2.6 }); P.emergencyLamp(c, 58, 3.0, 78.95, PI, { k: 2.6 });
  P.sign(c, 40.05, 3.2, 77.5, H2, ['SEKTOR B', 'Labor'], { sw: 1.8, sh: 0.55 });
  specs.push({ type: 'trigger', id: 'labCorr', floor: 0, rect: [54, 76, 62.9, 79], once: true, event: 'labCorr' });

  /* Labor */
  P.desk(c, 29, 76, 0, { w: 6, d: 1.2, monitor: false, mat: M.paintWhite });
  P.desk(c, 29, 81, 0, { w: 6, d: 1.2, mat: M.paintWhite, screen: 'wave' });
  for (let i = 0; i < 5; i++) { c.box(M.metalLight, 27 + i * 1.1, 0.95, 75.9, 0.4, 0.35, 0.4); c.box(i % 2 ? M.specimen : M.glassDark, 27 + i * 1.1, 0.95, 80.9, 0.25, 0.3, 0.25, 0, false); }
  for (const z of [71.5, 81.6, 84.6]) P.tank(c, 36.6, z);
  P.tank(c, 23.4, 71.5, { color: 0x3fd0ff });
  P.desk(c, 26, 70.55, 0, { monitor: false });
  term('labRegister', 26, 70.6, 0, 'desk', { story: 'labRegister', y: 0.77 });
  term('ohara', 22.85, 84.0, H2, 'console', { story: 'ohara' });
  specs.push({ type: 'camera', id: 'B3', floor: 0, x: 38.7, y: 3.8, z: 85.7, yaw: -2.2, sweep: 0.6, period: 9 });
  specs.push({ type: 'drone', id: 'SD4', floor: 0, path: [[60, 77.5], [44, 77.5], [37, 77.5], [34, 73.2], [24.5, 73.2], [24.5, 78.5], [34, 78.5], [34, 84.6], [25.5, 84.6], [25.5, 78.5], [37, 77.5], [44, 77.5]] });
  for (const [x, z] of [[26, 74], [32, 74], [26, 82.5], [32, 82.5]]) P.ceilingLamp(c, x, z, 5, 'main', { k: 9 });
  P.emergencyLamp(c, 22.05, 3.0, 79, H2); P.emergencyLamp(c, 38.95, 3.0, 73, -H2);
  P.papers(c, 31, 84, 7, 2);
  P.chair(c, 33, 79.2, 2.2, true);
  // Versuchsraum (hinter Glas)
  P.pedestalSample(c, 30.5, 62.5);
  c.scan('sample', 30.5, 1.35, 62.5, 16, { glass: true });
  P.chair(c, 27, 64, 1, true); P.chair(c, 34.5, 61, 2.4, true);
  P.shelf(c, 37.6, 60.5, -H2, { jars: true });
  P.papers(c, 29, 65, 10, 3);
  P.emergencyLamp(c, 38.95, 3.4, 64, -H2, { flicker: 0.6 });
  note('quarantine', 31, 1.6, 70.25, 0, { label: 'Warnschild lesen', noLog: true });
  specs.push({ type: 'trigger', id: 'quarantine', floor: 0, rect: [23, 70, 38, 72.2], once: true, event: 'quarantine' });
  // Signalanalyse
  term('frag1', 35, 94.4, PI, 'console', { story: 'frag1', w: 2.2 });
  P.console_(c, 31.7, 91, H2, { upright: true });
  P.chair(c, 35, 93.2, 0.3, false);
  for (const z of [89.2, 94.3]) { c.box(M.metalDark, 38.3, 1.0, z, 0.6, 2.0, 0.6); c.box(M.rubber, 38.0, 1.4, z, 0.02, 0.4, 0.4, 0, false); }
  P.papers(c, 34, 90.5, 6, 1.6);
  P.ceilingLamp(c, 35, 91.5, 4, 'main', { k: 7 });
  P.emergencyLamp(c, 38.95, 3.0, 91.5, -H2);
  // Probenlager
  P.shelf(c, 24, 95.65, PI, { jars: true, w: 2.2 }); P.shelf(c, 27.4, 95.65, PI, { jars: true, w: 2.2 });
  P.shelf(c, 22.35, 91.5, H2, { jars: true, w: 2.4 });
  P.locker(c, 29.65, 91.5, -H2, { n: 2, mat: M.paintWhite });
  pick('med3', 'medkit', 26.5, 0.02, 90.0);
  P.ceilingLamp(c, 26, 91.5, 4, 'main', { k: 6 });
  P.emergencyLamp(c, 29.95, 3.0, 94.5, -H2);

  /* Versorgungskorridor */
  P.pipe(c, 97, 74.35, 120, 74.35, 3.5, 0.2);
  P.pipe(c, 97, 76.7, 120, 76.7, 0.35, 0.16, M.paintBlue);
  P.cableTray(c, 97, 75.5, 120, 75.5, 3.75);
  for (const [x, f] of [[102, 0], [110, 0.6], [117, 0]]) P.ceilingLamp(c, x, 75.5, 4, 'main', { k: 7, flicker: f });
  P.emergencyLamp(c, 106, 3.0, 74.05, 0); P.emergencyLamp(c, 118, 3.0, 76.95, PI);
  P.sign(c, 119.95, 3.25, 75, -H2, ['SEKTOR C', 'Energieanlage'], { sw: 1.8, sh: 0.55, fg: '#ffd27a' });
  P.crate(c, 112, 76.4, 0.2, { h: 0.7, w: 0.8, d: 0.8, mat: M.paintOrange });

  /* Energieanlage */
  P.reactor(c, 134, 67);
  c.scan('reactor', 134, 3, 67, 16, { maxCh: 3 });
  const blades = P.generator(c, 139, 76.5, 0);
  P.pump(c, 125, 77.4, { r: 1.0, h: 2.6, mat: M.paintYellow });
  const sw = (id, which, x, z, rot, label) => specs.push({ type: 'switch', id, which, floor: 0, x, z, rot, label, parts: P.switchStation(c, x, z, rot, label) });
  sw('swPump', 0, 127.6, 82.3, PI, 'Kühlmittelpumpe K2');
  sw('swBreaker', 1, 131.2, 82.3, PI, 'Leistungsschalter');
  sw('swGen', 2, 139, 80.0, PI, 'Generator');
  specs.push({ type: 'generatorFx', id: 'genfx', floor: 0, blades, x: 139, z: 76.5 });
  // Leitstand
  P.desk(c, 124, 56.6, 0, { w: 2.4, monitor: false });
  term('booth', 124, 56.62, 0, 'desk', { story: 'booth', y: 0.77, power: 'aux' });
  P.chair(c, 124, 57.9, PI);
  P.shelf(c, 121.35, 59.8, H2, { w: 1.4 });
  note('checklist', 126.6, 1.6, 56.06, 0, { label: 'Checkliste lesen', paper: true });
  P.ceilingLamp(c, 124.5, 59, 4, 'aux', { k: 7 });
  P.emergencyLamp(c, 121.05, 3, 57, H2, { k: 1.6, flicker: 0.5 });
  // Lift
  for (const [x, z] of [[142.1, 57.1], [145.9, 57.1], [142.1, 60.9], [145.9, 60.9]]) P.pipeV(c, x, z, 0, 7, 0.1, M.paintYellow);
  c.box(M.hazard, 144, 0.012, 61.05, 4, 0.02, 0.12, 0, false);
  c.box(M.hazard, 141.95, 0.012, 59, 0.12, 0.02, 4, 0, false);
  specs.push({ type: 'lift', id: 'lift', floor: 0, x: LIFT.x, z: LIFT.z, rect: [LIFT.x0, LIFT.z0, LIFT.x1, LIFT.z1], panel: { x: 145.55, z: 60.5 } });
  P.sign(c, 146.95, 3.4, 59, -H2, ['LASTENLIFT', 'Bohrposten T · −18 m'], { sw: 2.2, sh: 0.7 });
  // Atmosphäre
  P.cableTray(c, 121, 70, 147, 70, 6.6);
  P.cableTray(c, 130, 56, 130, 83, 6.4);
  P.pipe(c, 121, 82.5, 147, 82.5, 5.5, 0.3, M.paintBlue);
  P.pipe(c, 146.5, 56, 146.5, 83, 4.6, 0.25);
  for (const [x, z] of [[122.5, 66], [122.5, 69.5], [145.5, 74], [128, 81.8]]) P.crate(c, x, z, 0, { h: 1.0 + (x % 2) * 0.5 });
  for (const [x, z] of [[126, 64], [134, 59.5], [141, 64], [128, 74], [135, 73.5], [143, 80]]) P.ceilingLamp(c, x, z, 7, 'aux', { k: 16, dist: 15 });
  for (let i = 0; i < 9; i++) c.geo(new THREE.SphereGeometry(0.5, 10, 8), M.bioTeal, 146.9, 1 + Math.sin(i) * 0.6 + i * 0.3, 66 + i * 1.1, 0.12, 0.3 + (i % 3) * 0.15, 0.4 + (i % 2) * 0.3, 0, 0, 0, false);
  c.light({ x: 146, y: 2.5, z: 70, color: 0x2ef0d0, intensity: 2.2, distance: 6, group: 'always' });
  c.scan('biofilm', 146.6, 2.2, 70, 10);
  specs.push({ type: 'arc', id: 'arcA', floor: 0, x: 128.5, y: 3.2, z: 70.2, phase: 0.3 });
  specs.push({ type: 'arc', id: 'arcB', floor: 0, x: 143.5, y: 3.0, z: 71.5, phase: 1.7 });
  specs.push({ type: 'trigger', id: 'energyEnter', floor: 0, rect: [121, 71, 126, 79], once: true, event: 'energyEnter' });
  P.sign(c, 133.5, 3.3, 82.95, PI, ['PUMPENHALLE', 'Achtung: Hochspannung'], { sw: 2.4, sh: 0.7, fg: '#ffd27a' });

  /* Pumpenhalle */
  for (const [x, z] of [[125, 87.5], [125, 93], [130.5, 87.5], [130.5, 93]]) P.pump(c, x, z, { r: 1.0, h: 3.2 });
  P.pipe(c, 121, 90.2, 133, 90.2, 4.6, 0.3);
  P.pipe(c, 121, 96.4, 147, 96.4, 3.6, 0.25, M.paintBlue);
  c.box(M.metalDark, 142, 1.4, 96.85, 1.4, 1.6, 0.3);
  c.box(M.hazard, 142, 2.3, 96.7, 1.4, 0.12, 0.02, 0, false);
  specs.push({ type: 'circuit', id: 'circuit', floor: 0, x: 142, y: 1.4, z: 96.6 });
  for (const [id, x, z, ph] of [['arcC', 136.5, 88.5, 0], ['arcD', 140.5, 91.6, 1.1], ['arcE', 137.5, 94.6, 2.3], ['arcF', 144.2, 88.2, 0.6]]) {
    specs.push({ type: 'arc', id, floor: 0, x, y: 4.2, z, phase: ph, water: true });
  }
  for (const [x, z] of [[128, 90], [138, 90], [143, 94.5]]) P.ceilingLamp(c, x, z, 6, 'aux', { k: 11, dist: 12 });
  P.emergencyLamp(c, 146.95, 3.0, 85.5, -H2, { flicker: 0.4 });
  return holo;
}

/* ======================================================= Höhlen */
function populateCaves(c, specs, boulders, g, caveFloor, caveCeil, noise) {
  const M = c.M, PI = Math.PI, H2 = PI / 2, r = c.r;
  const fy = (x, z) => caveFloor(x, z);
  // Bohrposten
  specs.push({ type: 'o2', id: 'o2out', floor: 1, x: 139.5, z: 54.2, rot: 0 });
  P.o2station(c, 139.5, 54.2, 0);
  P.locker(c, 132.3, 64.0, H2, { n: 3, mat: M.paintOrange });
  P.crate(c, 133.6, 65.9, 0, { h: 0.8, w: 0.9, d: 0.8 });
  specs.push({ type: 'pickup', id: 'cell2', item: 'energycell', floor: 1, x: 133.6, y: CAVE_Y + 0.82, z: 65.9 });
  P.desk(c, 146.4, 63, -H2, { monitor: false });
  specs.push({ type: 'terminal', id: 'outpost', floor: 1, x: 146.42, z: 63, rot: -H2, kind: 'desk', story: 'outpost', y: 0.77 });
  P.drillCores(c, 136, 56.0, 0);
  P.crate(c, 133, 55.6, 0.2, { h: 1.2 });
  P.bench(c, 138.5, 66.3, 0);
  for (const [x, z] of [[137, 58], [137, 64], [143, 64]]) P.ceilingLamp(c, x, z, 4, 'main', { k: 7 });
  P.emergencyLamp(c, 131.05, 3.0, 57, H2);
  for (const [x, z] of [[142.1, 57.1], [145.9, 57.1], [142.1, 60.9], [145.9, 60.9]]) P.pipeV(c, x, z, 0, 4, 0.1, M.paintYellow);
  P.sign(c, 132.05, 3.0, 62.5, H2, ['HÖHLE', 'Zugang Feldstation'], { sw: 1.8, sh: 0.55, fg: '#ffd27a' });
  specs.push({ type: 'trigger', id: 'caves', floor: 1, rect: [133, 55, 147, 66], once: true, event: 'caves' });

  // Höhlen: Kristalle, Leuchtstängel, Tropfsteine
  const spots = [[115, 53], [109, 61], [102, 66.5], [97, 70], [104, 52], [92, 44], [86, 52], [97, 56], [97, 63], [83, 46], [70, 50], [58, 34], [74, 32], [60, 46], [54, 31], [76, 41], [124, 59]];
  spots.forEach(([x, z], i) => {
    if (g.get(Math.floor(x), Math.floor(z)) !== T.CAVE) return;
    if (i % 2) P.crystals(c, x, fy(x, z), z, { n: 4 + (i % 4), mat: i % 3 ? M.bioTeal : M.bioBlue, color: i % 3 ? 0x2ef0d0 : 0x4a8cff, k: 3.5 });
    else P.bioStalks(c, x, fy(x, z), z, 7);
  });
  for (let i = 0; i < 260; i++) {
    const x = 45 + r() * 90, z = 25 + r() * 50;
    if (g.get(Math.floor(x), Math.floor(z)) !== T.CAVE) continue;
    const cy = caveCeil(x, z);
    if (r() < 0.55) P.stalactite(c, x, cy + 0.3, z, 0.6 + r() * 2.2);
    else if (r() < 0.5) boulders.push({ x, y: fy(x, z) - 0.1, z, s: 0.2 + r() * 0.5, rot: r() * 6, k: Math.floor(r() * 6) });
  }
  // Felsbrocken entlang der Wände
  for (let z = 1; z < H - 1; z++) for (let x = 1; x < W - 1; x++) {
    if (g.get(x, z) !== T.CAVE) continue;
    let wall = false;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (g.get(x + dx, z + dz) === T.VOID) wall = true;
    if (!wall || r() > 0.18) continue;
    const s = 0.5 + r() * 1.1;
    boulders.push({ x: x + 0.5, y: fy(x + 0.5, z + 0.5) - s * 0.3, z: z + 0.5, s, rot: r() * 6, k: Math.floor(r() * 6) });
  }
  // Alkoven mit Helm
  P.helmet(c, 99.2, fy(99.2, 69.6), 69.6);
  specs.push({ type: 'pickup', id: 'med4', item: 'medkit', floor: 1, x: 100.6, y: fy(100.6, 71.2) + 0.02, z: 71.2 });
  // verschütteter Tunnel
  P.rubble(c, 48.5, fy(48.5, 28.5), 28.5, boulders);
  // Formation & Feldstation
  P.formation(c, 64, 38.5, fy(64, 38.5));
  const scr = P.fieldStation(c, 74.6, 47.2, 1.25);
  specs.push({ type: 'fieldstation', id: 'field', floor: 1, x: 74.6, z: 47.2, rot: 1.25, screen: scr });
  specs.push({ type: 'trigger', id: 'driftling', floor: 1, rect: [104, 50, 120, 64], once: true, event: 'driftling' });
  specs.push({ type: 'trigger', id: 'resonance', floor: 1, rect: [56, 30, 77, 50], once: true, event: 'resonance' });
  for (const [x, z] of [[113, 55], [110, 60.5], [91, 46], [96, 53.5], [88, 53], [59, 45], [72, 33], [70, 44]]) {
    specs.push({ type: 'driftling', floor: 1, x, z, y: fy(x, z) + 2.2 });
  }
  void noise; void clamp;
}
