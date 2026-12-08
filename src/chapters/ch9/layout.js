// Kapitel 9 · Below Zero – Windenhaus der Halcyon am Westrand (Ebene 0) und der Graben mit Schlotfeld, Solesee, Tiefenlager und Schlund (Ebene 9, −96 m).
import * as THREE from 'three';
import { Grid, T, isInteriorType } from '../../world/grid.js';
import { makeWaterNormal } from '../../world/builder.js';
import * as P from '../../world/props.js';
import { smoothstep } from '../../core/engine.js';

export const TRENCH_Y = -96;

const trench = { h: 0, wet: true, cave: true, deep: true, g9: true };
export const ZONES9 = [
  { id: 'hut9', name: 'Windenhaus der Halcyon', style: 'outpost', floor: 'grate', h: 5, wet: true },
  { id: 'gLand', name: 'Graben · Landeplatz', ...trench, env: 'trench', cold: 0.45 },
  { id: 'gTrench', name: 'Der Graben', ...trench, env: 'trench', cold: 0.6, o2: 1.3 },
  { id: 'gVents', name: 'Schlotfeld', ...trench, env: 'vents9', cold: 0.6, o2: 1.3 },
  { id: 'gBrine', name: 'Solesee', ...trench, env: 'brine', cold: 0.9, o2: 1.3 },
  { id: 'gModule', name: 'Tiefenlager Halcyon', style: 'outpost', floor: 'grate', h: 3.4, wet: true, g9: true },
  { id: 'gGate', name: 'Schlundgang', ...trench, env: 'trench', cold: 0.3 },
  { id: 'gSchlund', name: 'Der Schlund', ...trench, env: 'schlund', cold: -1.4 },
];

/** Tiefenschlitten: gleiche Fläche im Windenhaus (Ebene 0) und auf der Grabensohle (Ebene 9). */
export const SLED = { x: 24.5, z: 124.5, x0: 23, x1: 26, z0: 123, z1: 126, panel: { x: 22.5, z: 124.5 } };
export const WINCH = { x: 27, z: 121.7 };
export const CAPSULE9 = { x: 80, z: 136 };
/** Schwarze Raucher im Schlotfeld: wärmen in der Nähe, verbrühen aus nächster Nähe. */
export const VENTS9 = [[37.5, 83], [43.2, 88.6], [40.4, 91.6], [34.6, 89.2]];
/** Solesee: Senke voller Salzlauge unter null Grad, der Heizsteg führt quer hindurch. */
export const LAKE = { x: 67, z: 62, r: 9 };
export const STEG = { a: [58.2, 70.1], b: [75.8, 53.9] };
export const MODULE = { x0: 88, z0: 38, x1: 97, z1: 44 };
export const HEAT9 = { x: 97.3, z: 41 };
export const CONSOLE9 = { x: 89.6, z: 38.6 };
export const PIT = { x: 102, z: 13, r: 4.5 };
export const RIM = { x: 99.7, z: 19 };
export const MAP_VIEW9 = [12, 2, 118, 134];

/** Leitseil der Halcyon: vom Landeplatz bis zum Tiefenlager. */
const ROPE = [[26.5, 120.5], [28.5, 112], [31.5, 102], [36.5, 95], [46, 82.5], [55.5, 72.5], [STEG.a[0], STEG.a[1]], [STEG.b[0], STEG.b[1]], [80.5, 50], [86.5, 48.2]];

/** Abstand zum Heizsteg (Strecke a–b) und Anteil entlang des Stegs. */
export function stegDist(x, z) {
  const [ax, az] = STEG.a, [bx, bz] = STEG.b;
  const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz;
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2));
  return Math.hypot(x - (ax + dx * t), z - (az + dz * t));
}
/** Liegt der Punkt in der Sole (innerhalb des Sees)? */
export const inLake = (x, z) => Math.hypot(x - LAKE.x, z - LAKE.z) < LAKE.r - 0.4;
export const onSteg = (x, z) => stegDist(x, z) < 0.85;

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

/** Ebene 0: Windenhaus der Halcyon am Westrand des Meeresgrunds. Liefert die Tür. */
export function addHut9(g0, zones, Z) {
  g0.room(22, 121, 28, 127, Z.hut9);
  for (let z = SLED.z0; z < SLED.z1; z++) for (let x = SLED.x0; x < SLED.x1; x++) g0.set(x, z, T.LIFT);
  return doorCells(g0, zones, 'hut9', 29, 123, 29, 124);
}

/* ------------------------------------------------------------ Raster Ebene 9 */
export function buildFloor9(W, H, Z, zones, noise) {
  const g = new Grid(W, H, TRENCH_Y, T.VOID);
  const Y = TRENCH_Y;
  // Erst das Tiefenlager, damit die Höhle seine Wände nicht überschreibt
  g.room(MODULE.x0, MODULE.z0, MODULE.x1, MODULE.z1, Z.gModule);
  const carve = (x, z, zone) => {
    if (g.get(x, z) !== T.VOID) return;
    g.set(x, z, T.CAVE);
    g.setZone(x, z, Z[zone]);
  };
  const circle = (cx, cz, r, zone, rough = 0.26) => {
    for (let z = Math.floor(cz - r * 1.4); z <= cz + r * 1.4; z++) for (let x = Math.floor(cx - r * 1.4); x <= cx + r * 1.4; x++) {
      const d = Math.hypot(x + 0.5 - cx, z + 0.5 - cz);
      if (d < r * (1 + noise.n2(x * 0.21 + 140, z * 0.21 - 30) * rough)) carve(x, z, zone);
    }
  };
  const capsule = (ax, az, bx, bz, r, zone) => {
    const len = Math.hypot(bx - ax, bz - az);
    for (let t = 0; t <= len; t += 0.5) circle(ax + ((bx - ax) * t) / len, az + ((bz - az) * t) / len, r, zone);
  };
  // Kammern zuerst, damit ihre Zonen Vorrang haben
  circle(SLED.x, SLED.z, 6.2, 'gLand', 0.12);
  circle(40, 87, 9, 'gVents');
  capsule(54, 74, 80, 50, 6.6, 'gBrine');
  circle(101, 15, 12.5, 'gSchlund', 0.18);
  // Verbindungen
  capsule(25.5, 119, 30.5, 101, 3.2, 'gTrench');
  capsule(30.5, 101, 36, 94, 3.2, 'gTrench');
  capsule(46, 81, 55, 73, 3.0, 'gTrench');
  capsule(79, 51, 89.5, 47.6, 2.5, 'gTrench');
  capsule(95.5, 35.6, 98, 26, 2.2, 'gGate');
  const doors = [
    doorCells(g, zones, 'm9south', 89, 45, 90, 45),
    doorCells(g, zones, 'm9north', 95, 37, 96, 37, {
      lock: 'story', flag: 'gateOpen9', label: 'Schlundschleuse', lockEvent: 'gateDoor9',
      lockText: 'Die Schleuse nach Norden. Hydraulik ohne Druck, die Riegel sind festgefroren.',
    }),
  ];

  const flats = [[SLED.x, SLED.z, 3.2, 5], [MODULE.x0 + 1.5, MODULE.z1 + 2.5, 1.6, 3.4], [95.5, 35.6, 1.4, 3], [RIM.x, RIM.z, 2, 4]];
  const base = (x, z) => {
    let k = 1;
    for (const [fx, fz, r0, r1] of flats) k = Math.min(k, smoothstep(r0, r1, Math.hypot(x - fx, z - fz)));
    return Y + k * (noise.fbm2(x * 0.08 + 71, z * 0.08 - 13, 3) * 1.1 + 0.3);
  };
  const ground = (x, z) => {
    let y = base(x, z);
    // Solesee: Senke, nur der Steg liegt knapp über der Lauge
    const dl = Math.hypot(x - LAKE.x, z - LAKE.z);
    if (dl < LAKE.r + 2.5) {
      const inn = smoothstep(LAKE.r + 2.5, LAKE.r - 0.5, dl);
      const on = smoothstep(1.05, 0.7, stegDist(x, z));
      const lakeY = Y - 0.8 + (on * 0.92);
      y += (lakeY - y) * inn;
    }
    // Der Schlund: ein Trichter in die Tiefe
    y -= smoothstep(PIT.r + 1.5, PIT.r - 2.5, Math.hypot(x - PIT.x, z - PIT.z)) * 26;
    return y;
  };
  const dw = sampler(g.distanceField((t) => t === T.VOID || t === T.ROCK || t === T.WALL, 14), W, H, 14);
  const ceil = (x, z) => {
    const d = dw(x, z);
    const schlund = smoothstep(15, 4, Math.hypot(x - 101, z - 15)) * 14;
    const lake = smoothstep(14, 5, Math.hypot(x - LAKE.x, z - LAKE.z)) * 4;
    const vents = smoothstep(11, 4, Math.hypot(x - 40, z - 87)) * 5;
    return base(x, z) + 4.6 + Math.min(d, 9) * 0.85 + noise.fbm2(x * 0.12 + 7, z * 0.12 + 3, 3) * 1.6 + schlund + lake + vents;
  };
  g.groundFn = ground;
  g.ceilFn = ceil;
  return { g, doors };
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

/* ------------------------------------------------------------ Gemeinsame Teile */
const H2 = Math.PI / 2;

/** Schlittenrahmen mit Seil nach oben. */
function sledFrame(c, y, top) {
  const M = c.M, x0 = SLED.x0 + 0.1, x1 = SLED.x1 - 0.1, z0 = SLED.z0 + 0.1, z1 = SLED.z1 - 0.1;
  for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) c.geo(new THREE.BoxGeometry(1, 1, 1), M.paintYellow, x, y + 1.2, z, 0.12, 2.4, 0.12);
  for (const zz of [z0, z1]) c.box(M.paintYellow, SLED.x, y + 2.4, zz, x1 - x0, 0.12, 0.12, 0, false);
  for (const xx of [x0, x1]) c.box(M.paintYellow, xx, y + 2.4, SLED.z, 0.12, 0.12, z1 - z0, 0, false);
  for (const s of [-1, 1]) c.box(M.metalDark, SLED.x, y + 1.0, SLED.z + s * (z1 - z0) / 2, x1 - x0, 0.06, 0.06, 0, false);
  c.box(M.metalDark, SLED.x, y + 2.5, SLED.z, 0.9, 0.22, 0.9, 0, false);
  const h = Math.max(1, top - y - 2.6);
  c.geo(new THREE.CylinderGeometry(1, 1, 1, 6), M.metalLight, SLED.x, y + 2.6 + h / 2, SLED.z, 0.035, h, 0.035);
}

/* ------------------------------------------------------------ Ebene 0: Windenhaus */
export function populateStation9(c, specs) {
  const M = c.M;
  sledFrame(c, 0, 5);
  // Seiltrommel und Winde
  c.geo(new THREE.CylinderGeometry(0.9, 0.9, 1.6, 20), M.paintYellow, 27.4, 1.2, 125.6, 1, 1, 1, 0, 0, H2);
  for (const x of [26.5, 28.3]) c.box(M.metalDark, x, 0.75, 125.6, 0.12, 1.5, 1.2);
  c.collide(27.4, 125.6, 2.0, 1.3, 0, 1.9);
  c.box(M.metalDark, 27.4, 0.06, 125.6, 2.2, 0.12, 1.6, 0, false);
  specs.push({ type: 'terminal', id: 'winch9', floor: 0, x: WINCH.x, z: WINCH.z, rot: 0, kind: 'console', story: 'winch9', w: 1.4 });
  P.locker(c, 22.6, 121.9, H2, { n: 1, mat: M.paintOrange });
  P.crate(c, 22.9, 126.5, 0.2, { h: 0.6, w: 0.8, d: 0.6 });
  specs.push({ type: 'note', id: 'sledLog9', floor: 0, x: 22.9, y: 0.62, z: 126.5, rot: 0.3, paper: true, label: 'Schichtzettel lesen' });
  P.sign(c, 25.5, 3.6, 121.05, 0, ['HALCYON · WINDE T-2', 'Tiefenschlitten · Grabensohle −96 m'], { sw: 3.0, sh: 0.58, fg: '#e8d8b8', bg: '#1c1a16' });
  P.emergencyLamp(c, 28.95, 3.2, 125.5, -H2, { k: 2.2 });
  c.light({ x: 25, y: 4, z: 124, color: 0xffd8a8, intensity: 3.5, distance: 8, group: 'always', flicker: 0.15 });
  c.light({ x: 31, y: 2.8, z: 123.5, color: 0xffb070, intensity: 3, distance: 7, group: 'always' });
  // Halcyon-Markierungen vom Lager bis zum Windenhaus
  for (const [x, z] of [[39.5, 125], [52, 131], [66, 131]]) P.beacon(c, x, c.groundY(x, z), z);
  specs.push({
    type: 'lift', id: 'sled', floor: 0, floors: [0, 9], x: SLED.x, z: SLED.z, rect: [SLED.x0, SLED.z0, SLED.x1, SLED.z1], panel: SLED.panel,
    need: 'sledReady', prompts: ['Tiefenschlitten: hinab in den Graben', 'Tiefenschlitten: hinauf zum Windenhaus'],
    names: ['Windenhaus der Halcyon · Meeresgrund', 'Der Graben · −96 m'], lockedPrompt: 'Tiefenschlitten untersuchen', silentLock: () => true,
    lockEvent: 'sledLocked',
  });
  c.scan('hut9', 25.5, 3, 121.3, 8, { minCh: 9 });
  c.scan('sled9', SLED.x, 1.4, SLED.z, 7, { minCh: 9 });
  specs.push({ type: 'trigger', id: 'hutEnter', floor: 0, rect: [21.9, 120.9, 29.1, 127.1], once: true, event: 'hutEnter', minCh: 9 });
}

/* ------------------------------------------------------------ Ebene 9: Hadal-Graben */
export function populate9(c, specs, boulders) {
  const M = c.M, Y = TRENCH_Y, F = 9, PI = Math.PI, r = c.r;
  const fy = (x, z) => c.groundY(x, z);
  const trig = (id, rect, event = id) => specs.push({ type: 'trigger', id, floor: F, rect, once: true, event });
  const term = (id, x, z, rot, kind, extra = {}) => specs.push({ type: 'terminal', id, floor: F, x, z, rot, kind, ...extra });
  const handles = { heatLights: [], radiators: [] };

  /* Landeplatz: Schlitten, Flutlicht, Ausrüstung */
  sledFrame(c, Y, c.ceilY(SLED.x, SLED.z));
  P.floodlight(c, 28.6, Y + 2.6, 121.6, -2.6, { len: 12, k: 0.09, lk: 14, drop: 2.6 });
  c.box(M.metalDark, 28.6, Y + 1.3, 121.6, 0.08, 2.6, 0.08, 0);
  P.crate(c, 20.6, 121.5, 0.4, { h: 0.8, mat: M.paintOrange });
  specs.push({ type: 'pickup', id: 'flares9', item: 'flare', count: 2, floor: F, x: 20.6, y: Y + 0.82, z: 121.5 });
  specs.push({ type: 'o2', id: 'o2land9', floor: F, x: 20.4, z: 126.4, rot: H2 });
  P.o2station(c, 20.4, 126.4, H2);
  c.scan('trench9', 28.5, Y + 6, 110, 18);
  trig('landing9', [19, 119, 30, 130]);
  trig('trenchCold', [25, 100, 34, 112]);

  /* Leitseil der Halcyon */
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0x3a3020, roughness: 0.9 });
  const tag = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffc23a, emissiveIntensity: 1.6 });
  handles.ropeTag = tag;
  const posts = [];
  for (let i = 0; i < ROPE.length - 1; i++) {
    const [ax, az] = ROPE[i], [bx, bz] = ROPE[i + 1];
    const n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 5));
    for (let k = 0; k < n; k++) posts.push([ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n]);
  }
  posts.push(ROPE[ROPE.length - 1]);
  const pts = posts.map(([x, z]) => [x, fy(x, z) + 1.05, z]);
  pts.forEach(([x, y, z]) => {
    c.geo(new THREE.CylinderGeometry(0.04, 0.05, 1.1, 6), M.metalDark, x, y - 0.52, z);
    c.geo(new THREE.SphereGeometry(0.06, 8, 6), tag, x, y + 0.06, z, 1, 1, 1, 0, 0, 0, false);
  });
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay, az] = pts[i], [bx, by, bz] = pts[i + 1];
    const dx = bx - ax, dy = by - ay, dz = bz - az, len = Math.hypot(dx, dy, dz);
    c.geo(new THREE.CylinderGeometry(0.018, 0.018, 1, 5), ropeMat, (ax + bx) / 2, (ay + by) / 2 - 0.05, (az + bz) / 2, 1, len, 1, Math.atan2(dx, dz), Math.atan2(Math.hypot(dx, dz), dy), 0, false);
  }
  c.scan('rope9', 31.5, fy(31.5, 102) + 1.1, 102, 8);

  /* Schlotfeld: Schwarze Raucher */
  VENTS9.forEach(([x, z], i) => smoker(c, x, fy(x, z), z, 4.5 + (i % 2) * 2.5, i === 0));
  for (const [x, z] of [[46, 85], [33.5, 84], [44.5, 93]]) P.crystals(c, x, fy(x, z), z, { n: 4, mat: M.bioTeal, k: 1.6, dist: 5 });
  for (let i = 0; i < 3; i++) {
    const a = i * 2.1 + 0.4, x = 40 + Math.sin(a) * 5.5, z = 87 + Math.cos(a) * 5.5;
    specs.push({ type: 'driftling', floor: F, x, z, y: fy(x, z) + 2.4, bounds: [31, 78, 49, 96] });
  }
  specs.push({ type: 'pickup', id: 'med9a', item: 'medkit', floor: F, x: 45.2, y: fy(45.2, 84.6) + 0.05, z: 84.6 });
  trig('ventsEnter', [32, 79, 48, 95]);

  /* Solesee und Heizsteg */
  const tex = makeWaterNormal();
  tex.repeat.set(0.18, 0.18);
  const brineMat = new THREE.MeshStandardMaterial({ color: 0x0b2830, emissive: 0x06262c, emissiveIntensity: 0.4, roughness: 0.04, metalness: 0.6, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide, normalMap: tex });
  brineMat.normalScale.set(0.25, 0.25);
  const brine = new THREE.Mesh(new THREE.CircleGeometry(LAKE.r + 0.4, 64), brineMat);
  brine.rotation.x = -H2;
  brine.position.set(LAKE.x, Y - 0.07, LAKE.z);
  brine.renderOrder = 7;
  c.add(brine);
  handles.brineMat = brineMat;
  // Muschelbank am Ufer, typisch für Solebecken
  for (let i = 0; i < 160; i++) {
    const a = r() * PI * 2, d = LAKE.r + 0.2 + r() * 1.2;
    const x = LAKE.x + Math.sin(a) * d, z = LAKE.z + Math.cos(a) * d;
    if (c.grid.get(Math.floor(x), Math.floor(z)) !== T.CAVE || stegDist(x, z) < 1.3) continue;
    c.geo(new THREE.SphereGeometry(0.5, 6, 4), i % 3 ? M.rockDark : M.paintWhite, x, fy(x, z) + 0.05, z, 0.16, 0.08, 0.24, r() * 6, 0, 0, false);
  }
  // Steg: Planken, Pfosten, Heizleitung
  const [ax, az] = STEG.a, [bx, bz] = STEG.b, sl = Math.hypot(bx - ax, bz - az), rot = Math.atan2(bx - ax, bz - az);
  const plank = new THREE.MeshStandardMaterial({ color: 0x4a4038, roughness: 0.85, metalness: 0.3 });
  for (let t = 0; t <= sl; t += 0.55) {
    const x = ax + ((bx - ax) * t) / sl, z = az + ((bz - az) * t) / sl;
    c.box(plank, x, Y + 0.06, z, 1.5, 0.08, 0.42, rot, false);
  }
  const heatMat = new THREE.MeshStandardMaterial({ color: 0x2a1408, emissive: 0xff6a20, emissiveIntensity: 0 });
  handles.stegMat = heatMat;
  for (const s of [-1, 1]) {
    const ox = Math.cos(rot) * 0.72 * s, oz = -Math.sin(rot) * 0.72 * s;
    c.geo(new THREE.CylinderGeometry(0.035, 0.035, 1, 6), heatMat, (ax + bx) / 2 + ox, Y + 0.14, (az + bz) / 2 + oz, 1, sl, 1, rot, H2, 0, false);
    for (let t = 0; t <= sl; t += 3) {
      const x = ax + ((bx - ax) * t) / sl + ox, z = az + ((bz - az) * t) / sl + oz;
      c.geo(new THREE.CylinderGeometry(0.05, 0.05, 1.6, 6), M.metalDark, x, Y - 0.1, z);
    }
  }
  for (let i = 0; i < 4; i++) {
    const t = (i + 0.5) / 4, x = ax + (bx - ax) * t, z = az + (bz - az) * t;
    handles.heatLights.push(c.light({ x, y: Y + 0.8, z, color: 0xff7a30, intensity: 0, distance: 6, group: 'always', priority: 6 }));
  }
  c.light({ x: LAKE.x, y: Y + 3, z: LAKE.z, color: 0x3a9aa8, intensity: 2.2, distance: 16, group: 'always' });
  for (let i = 0; i < 4; i++) {
    const a = i * 1.6 + 0.3, x = LAKE.x + Math.sin(a) * 5, z = LAKE.z + Math.cos(a) * 5;
    specs.push({ type: 'driftling', floor: F, x, z, y: Y + 2.4, bounds: [56, 51, 78, 73] });
  }
  P.sign(c, ax - 0.9, 1.4, az + 1.1, rot + PI, ['HEIZSTEG · HALCYON', 'Sole −1,9 °C · nicht betreten'], { sw: 1.9, sh: 0.5, fg: '#ffd8b0', bg: '#1c1410' });
  c.box(M.metalDark, ax - 0.9, Y + 0.7, az + 1.1, 0.08, 1.4, 0.08, 0);
  c.scan('brine9', LAKE.x + 2, Y + 0.1, LAKE.z - 3, 14, { open: true });
  c.scan('steg9', ax + 1.5, Y + 0.2, az - 1.4, 8);
  specs.push({ type: 'pickup', id: 'med9b', item: 'medkit', floor: F, x: 78.6, y: fy(78.6, 49.2) + 0.05, z: 49.2 });
  trig('lakeEnter', [50, 66, 62, 78]);

  /* Tiefenlager Halcyon */
  const MX = (MODULE.x0 + MODULE.x1 + 1) / 2, MZ = (MODULE.z0 + MODULE.z1 + 1) / 2;
  P.bed(c, 89.0, 41.6, 0);
  P.desk(c, CONSOLE9.x, CONSOLE9.z - 0.1, 0, { w: 1.6, clutter: true });
  term('halcyon9', CONSOLE9.x + 1.7, CONSOLE9.z, 0, 'console', { story: 'halcyon9', w: 1.2 });
  specs.push({ type: 'note', id: 'hanneJournal9', floor: F, x: CONSOLE9.x - 0.3, y: 0.8, z: CONSOLE9.z + 0.1, rot: 0.2, paper: true, label: 'Tagebuch lesen' });
  specs.push({ type: 'note', id: 'hannePhoto9', floor: F, x: 88.3, y: 1.3, z: 43.35, rot: H2, paper: false, label: 'Foto ansehen' });
  c.box(M.paintWhite, 88.06, Y + 1.3, 43.35, 0.02, 0.22, 0.16, 0, false);
  term('heat9', HEAT9.x, HEAT9.z, -H2, 'console', { story: 'heat9', w: 1.4 });
  // Wärmetauscher: Rohre vom Boden in die Wand, Radiatoren an der Wand
  P.pipeV(c, 97.8, 39.2, 0, 3.4, 0.16, M.rust);
  P.pipeV(c, 97.8, 42.8, 0, 3.4, 0.16, M.rust);
  P.pipe(c, 97.8, 39.2, 97.8, 42.8, 2.9, 0.12, M.metal);
  const radMat = new THREE.MeshStandardMaterial({ color: 0x3a2a20, emissive: 0xff5a1a, emissiveIntensity: 0, roughness: 0.6, metalness: 0.5 });
  handles.radMat = radMat;
  for (const [x, z, rr] of [[93.2, 44.75, 0], [93.6, 38.25, PI]]) {
    for (let k = 0; k < 7; k++) c.lbox(radMat, x, z, rr, -0.6 + k * 0.2, 0.6, 0, 0.1, 0.8, 0.12, false);
  }
  P.o2station(c, 96.4, 44.2, PI);
  specs.push({ type: 'o2', id: 'o2mod9', floor: F, x: 96.4, z: 44.2, rot: PI });
  P.sign(c, MX, 2.6, MODULE.z0 + 0.05, 0, ['TIEFENLAGER T-3', 'Halcyon-Erkundung 2029'], { sw: 2.6, sh: 0.55, fg: '#e8d8b8', bg: '#1c1a16' });
  P.sign(c, 96, 2.9, MODULE.z0 + 0.05, 0, ['SCHLUND ↑'], { sw: 1.3, sh: 0.34, sizes: [28], fg: '#ffd23a' });
  handles.modLamp = c.light({ x: MX, y: Y + 3, z: MZ, color: 0xffc890, intensity: 0, distance: 10, group: 'always', priority: 8 });
  c.light({ x: 89.5, y: Y + 2.4, z: 46.5, color: 0xffa860, intensity: 2.2, distance: 6, group: 'always', flicker: 0.3 });
  c.scan('module9', 89.5, Y + 2.4, 47, 10);
  trig('moduleOut', [83, 45.5, 92, 50]);
  trig('moduleEnter', [MODULE.x0 - 0.1, MODULE.z0 - 0.1, MODULE.x1 + 1.1, MODULE.z1 + 0.9]);

  /* Der Schlund */
  const glow = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xff9a4a, emissiveIntensity: 1.4, transparent: true, opacity: 0.85, depthWrite: false });
  const disk = new THREE.Mesh(new THREE.CircleGeometry(PIT.r * 0.9, 40), glow);
  disk.rotation.x = -H2;
  disk.position.set(PIT.x, Y - 22, PIT.z);
  c.add(disk);
  handles.pitGlow = glow;
  handles.pitLight = c.light({ x: PIT.x, y: Y - 6, z: PIT.z, color: 0xff9050, intensity: 10, distance: 26, group: 'always', priority: 20 });
  c.light({ x: PIT.x, y: Y + 6, z: PIT.z, color: 0x7a6cff, intensity: 4, distance: 18, group: 'always' });
  // Rippen am Rand: gewachsen, nicht gebaut
  const rib = new THREE.MeshStandardMaterial({ color: 0x14101a, emissive: 0x4a38b8, emissiveIntensity: 0.2, roughness: 0.5, metalness: 0.2, flatShading: true });
  handles.ribMat = rib;
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * PI * 2 + 0.2, d = PIT.r + 2.4 + (i % 3) * 0.6, x = PIT.x + Math.sin(a) * d, z = PIT.z + Math.cos(a) * d;
    if (c.grid.get(Math.floor(x), Math.floor(z)) !== T.CAVE) continue;
    const h = 3 + (i % 4) * 1.6;
    c.geo(new THREE.CylinderGeometry(0.12, 0.55, h, 5), rib, x, fy(x, z) + h / 2 - 0.3, z, 1, 1, 1, a, -Math.cos(a) * 0.45, Math.sin(a) * 0.45, false);
  }
  // Aufsteigende Wärme
  const n = 220, pp = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const a = r() * PI * 2, d = r() * PIT.r; pp[i * 3] = Math.sin(a) * d; pp[i * 3 + 1] = r() * 30; pp[i * 3 + 2] = Math.cos(a) * d; }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  const pts9 = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xffc89a, size: 0.18, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }));
  pts9.position.set(PIT.x, Y - 22, PIT.z);
  c.add(pts9);
  c.anim.push((t, _p, dt) => {
    const a = pg.attributes.position;
    for (let i = 0; i < n; i++) { let yy = a.getY(i) + (dt || 0) * (1 + (i % 4) * 0.4); if (yy > 30) yy = 0; a.setY(i, yy); }
    a.needsUpdate = true;
  });
  c.circle(PIT.x, PIT.z, PIT.r + 1.3, 60, -40);
  // Hannes Sonde am Rand: Seil, geöffneter Karabiner
  const px = RIM.x + 0.9, pz = RIM.z - 0.3;
  c.geo(new THREE.CylinderGeometry(0.05, 0.05, 1.4, 6), M.metalDark, px, fy(px, pz) + 0.7, pz, 1, 1, 1, 0, 0.2, 0);
  c.geo(new THREE.TorusGeometry(0.09, 0.02, 6, 14), M.paintYellow, px + 0.1, fy(px, pz) + 1.2, pz - 0.2, 1, 1, 1, 0.6, 0, 0, false);
  c.geo(new THREE.CylinderGeometry(0.016, 0.016, 3, 5), M.paintYellow, px + 0.6, fy(px, pz) + 0.05, pz - 1.3, 1, 1, 1, 0.5, H2, 0, false);
  c.scan('hanneProbe9', px, fy(px, pz) + 1, pz, 6);
  c.scan('schlund9', PIT.x, Y - 4, PIT.z, 20, { open: true });
  // Transponder (Entscheidung »Weg markieren«)
  const beaconMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x4ff7ea, emissiveIntensity: 0 });
  c.geo(new THREE.CylinderGeometry(0.1, 0.12, 1.6, 8), M.paintOrange, RIM.x - 1.2, fy(RIM.x - 1.2, RIM.z + 0.4) + 0.8, RIM.z + 0.4);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), beaconMat);
  bulb.position.set(RIM.x - 1.2, fy(RIM.x - 1.2, RIM.z + 0.4) + 1.7, RIM.z + 0.4);
  bulb.visible = false;
  c.add(bulb);
  handles.transponder = { bulb, mat: beaconMat, light: c.light({ x: RIM.x - 1.2, y: fy(RIM.x, RIM.z) + 2, z: RIM.z + 0.4, color: 0x4ff7ea, intensity: 0, distance: 8, group: 'always' }) };
  specs.push({ type: 'rim9', id: 'rim9', floor: F, x: RIM.x, z: RIM.z });
  specs.push({ type: 'leviathan', id: 'lev9', floor: F });
  trig('schlundEnter', [88, 2, 114, 25]);

  /* Höhlenschmuck */
  const g = c.grid;
  for (let i = 0; i < 520; i++) {
    const x = 14 + r() * 104, z = 2 + r() * 132;
    if (g.get(Math.floor(x), Math.floor(z)) !== T.CAVE) continue;
    if (Math.hypot(x - SLED.x, z - SLED.z) < 4 || Math.hypot(x - PIT.x, z - PIT.z) < PIT.r + 3 || Math.hypot(x - LAKE.x, z - LAKE.z) < LAKE.r + 1.5) continue;
    if (stegDist(x, z) < 2 || VENTS9.some(([vx, vz]) => Math.hypot(x - vx, z - vz) < 2.2)) continue;
    if (r() < 0.55) P.stalactite(c, x, c.ceilY(x, z) + 0.3, z, 0.8 + r() * 3);
    else if (r() < 0.45) boulders.push({ x, y: fy(x, z) - 0.1, z, s: 0.2 + r() * 0.5, rot: r() * 6, k: Math.floor(r() * 6) });
  }
  for (let z = 1; z < g.h - 1; z++) for (let x = 1; x < g.w - 1; x++) {
    if (g.get(x, z) !== T.CAVE) continue;
    let wall = false;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (g.get(x + dx, z + dz) === T.VOID) wall = true;
    if (!wall || r() > 0.2) continue;
    const s = 0.6 + r() * 1.3;
    boulders.push({ x: x + 0.5, y: fy(x + 0.5, z + 0.5) - s * 0.3, z: z + 0.5, s, rot: r() * 6, k: Math.floor(r() * 6) });
  }
  return handles;
}

/** Schwarzer Raucher: Schlot mit dunkler Fahne, Glut am Fuß, Röhrenwürmer. */
function smoker(c, x, y, z, h, scan) {
  const M = c.M, r = c.r;
  const n = 5;
  for (let i = 0; i < n; i++) {
    const k = i / n, rad = 0.9 - k * 0.55;
    c.geo(new THREE.CylinderGeometry(rad * 0.8, rad, h / n + 0.1, 7), M.rockDark, x + (r() - 0.5) * 0.25, y + (h / n) * (i + 0.5), z + (r() - 0.5) * 0.25, 1, 1, 1, r() * 3);
  }
  const ember = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xff6a20, emissiveIntensity: 2.2 });
  c.geo(new THREE.TorusGeometry(0.85, 0.12, 6, 18), ember, x, y + 0.15, z, 1, 1, 1, 0, H2, 0, false);
  c.geo(new THREE.SphereGeometry(0.22, 8, 6), ember, x, y + h + 0.05, z, 1, 0.5, 1, 0, 0, 0, false);
  c.light({ x, y: y + 1, z, color: 0xff7030, intensity: 4.5, distance: 8, group: 'always', flicker: 0.25 });
  for (let i = 0; i < 18; i++) {
    const a = r() * Math.PI * 2, d = 1.1 + r() * 1.8, hh = 0.3 + r() * 0.8;
    const px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d;
    c.geo(new THREE.CylinderGeometry(0.035, 0.035, 1, 6), M.paintWhite, px, y + hh / 2, pz, 1, hh, 1, 0, (r() - 0.5) * 0.3, (r() - 0.5) * 0.3);
    c.geo(new THREE.SphereGeometry(0.06, 6, 4), M.paintOrange, px, y + hh, pz, 1, 1.3, 1, 0, 0, 0, false);
  }
  c.circle(x, z, 0.95, h + 1);
  if (scan) c.scan('smoker9', x, y + h * 0.6, z, 12);
  // dunkle Fahne
  const cnt = 110, pos = new Float32Array(cnt * 3);
  for (let i = 0; i < cnt; i++) { pos[i * 3] = (r() - 0.5) * 0.5; pos[i * 3 + 1] = r() * 9; pos[i * 3 + 2] = (r() - 0.5) * 0.5; }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0x0a0806, size: 0.55, transparent: true, opacity: 0.55, depthWrite: false }));
  pts.position.set(x, y + h, z);
  c.add(pts);
  c.anim.push((t, _p, dt) => {
    const a = geo.attributes.position;
    for (let i = 0; i < cnt; i++) {
      let yy = a.getY(i) + (dt || 0) * (1.4 + (i % 5) * 0.3);
      if (yy > 9) yy = 0;
      a.setY(i, yy);
      a.setX(i, a.getX(i) * 0.998 + Math.sin(t * 0.7 + i) * 0.003 * yy);
    }
    a.needsUpdate = true;
  });
}
