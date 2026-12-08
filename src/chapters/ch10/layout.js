// Kapitel 10 · The Origin – der warme Hohlraum unter dem Schlund (Ebene 10, −138 m): Schlundgrund, Adern, Halle der Stimmen,
// Fuß von Bohrung 12 mit Hannes Lager, Ringtor und der Ursprung.
import * as THREE from 'three';
import { Grid, T } from '../../world/grid.js';
import * as P from '../../world/props.js';
import { smoothstep } from '../../core/engine.js';

export const ORIGIN_Y = -138;

const hollow = { h: 0, wet: true, cave: true, deep: true, o10: true };
export const ZONES10 = [
  { id: 'oLand', name: 'Schlundgrund', ...hollow, env: 'hollow' },
  { id: 'oVeins', name: 'Die Adern', ...hollow, env: 'veins' },
  { id: 'oVoices', name: 'Halle der Stimmen', ...hollow, env: 'voices' },
  { id: 'oPass', name: 'Der lange Gang', ...hollow, env: 'hollow' },
  { id: 'oBore', name: 'Fuß von Bohrung 12', ...hollow, env: 'bore' },
  { id: 'oRing', name: 'Das Ringtor', ...hollow, env: 'ringgate' },
  { id: 'oCore', name: 'Der Ursprung', ...hollow, env: 'origin' },
];

/** Landeplatz unter dem Schlund (genau unter dem Trichter von Ebene 9). */
export const LAND10 = { x: 102, z: 16 };
export const START10 = { x: 101.5, z: 19.5 };
/** Die Adern: Halle mit Herzknoten, die im Takt des Ursprungs Druckwellen aussenden. */
export const VEINS = { a: [100, 24], b: [92, 50] };
export const VOICES = { x: 88, z: 70, r: 10.5 };
/** Stimmenwand an der Ostseite der Halle. */
export const WALL10 = { x: 96.4, z: 70.5 };
export const BORE = { x: 66.5, z: 130 };
/** Bohrung 12 kommt hier aus der Decke (gleiche Lage wie der Schacht im Stollen, Ebene 8). */
export const BORE_HOLE = { x: 66.5, z: 134 };
export const RECORDER = { x: 63.2, z: 129.6 };
export const RINGHALL = { x: 45, z: 118, r: 7 };
/** Ringtor: Durchgang nach Norden, die Membran spannt sich im Ring. */
export const GATE10 = { x: 44, z: 106, x0: 42, x1: 46, z0: 96, z1: 112 };
export const RINGPANEL = { x: 44, z: 108.9 };
/** Herz des Ursprungs. */
export const HEART = { x: 44, z: 84, r: 2.6, safe: 4.4 };
export const SUIT = { x: 44, z: 87.2 };
export const MAP_VIEW10 = [26, 4, 118, 142];

/** Quellen der Druckwelle: Herzknoten in den Adern, das Herz im Ursprung. */
export const NODES10 = [
  { id: 'n1', x: 98.6, z: 30.5, r: 8.5, dmg: 12, after: 'trig_veinsEnter' },
  { id: 'n2', x: 94.2, z: 43.5, r: 8.5, dmg: 12, after: 'trig_veinsEnter' },
  { id: 'heart', x: HEART.x, z: HEART.z, r: 16, dmg: 18, safe: HEART.safe, after: 'ringOpen10' },
];
/** Säulen (Mittelpunkte, je 2 × 2 Zellen Fels) als Deckung vor der Druckwelle. */
export const PILLARS10 = [
  [101.0, 28.5], [95.15, 31.9], [98.1, 38.1], [92.2, 41.5], [95.1, 47.6],
  [47.7, 93.3], [40.3, 93.3], [44, 90.5], [49.5, 87.5], [38.5, 87.5], [54.0, 83.7], [34.0, 83.7], [48.7, 78.8], [39.3, 78.8],
];
/** Halcyon-Kennungen der Echos in der Halle der Stimmen. */
export const ECHOES10 = [
  { id: 'e10a', x: 84, z: 66, r: 4, name: 'Halvorsen' },
  { id: 'e10b', x: 92, z: 74, r: 3, female: true, name: 'Aune', path: [[86, 76.5], [95, 72.5]] },
  { id: 'e10c', x: 82, z: 71, r: 2.5, weak: true, name: 'Moreau' },
];

const pillarCells = ([cx, cz]) => [Math.floor(cx) - 1, Math.floor(cz) - 1];

/* ------------------------------------------------------------ Raster Ebene 10 */
export function buildFloor10(W, H, Z, noise) {
  const g = new Grid(W, H, ORIGIN_Y, T.VOID);
  const Y = ORIGIN_Y;
  const carve = (x, z, zone) => {
    if (x < 1 || z < 1 || x >= W - 1 || z >= H - 1 || g.get(x, z) !== T.VOID) return;
    g.set(x, z, T.CAVE);
    g.setZone(x, z, Z[zone]);
  };
  const circle = (cx, cz, r, zone, rough = 0.24) => {
    for (let z = Math.floor(cz - r * 1.4); z <= cz + r * 1.4; z++) for (let x = Math.floor(cx - r * 1.4); x <= cx + r * 1.4; x++) {
      const d = Math.hypot(x + 0.5 - cx, z + 0.5 - cz);
      if (d < r * (1 + noise.n2(x * 0.21 - 60, z * 0.21 + 90) * rough)) carve(x, z, zone);
    }
  };
  const capsule = (ax, az, bx, bz, r, zone, rough) => {
    const len = Math.hypot(bx - ax, bz - az);
    for (let t = 0; t <= len; t += 0.5) circle(ax + ((bx - ax) * t) / len, az + ((bz - az) * t) / len, r, zone, rough);
  };
  // Kammern zuerst, damit ihre Zonen Vorrang haben
  circle(LAND10.x, LAND10.z, 6.5, 'oLand', 0.14);
  circle(HEART.x, HEART.z, 13, 'oCore', 0.12);
  circle(VOICES.x, VOICES.z, VOICES.r, 'oVoices', 0.16);
  circle(BORE.x, BORE.z, 5.5, 'oBore', 0.14);
  circle(RINGHALL.x, RINGHALL.z, RINGHALL.r, 'oRing', 0.14);
  // Ringtor: gerader Durchgang, genau vier Zellen breit (die Membran schließt ihn ganz)
  for (let z = GATE10.z0; z < GATE10.z1; z++) for (let x = GATE10.x0; x < GATE10.x1; x++) carve(x, z, z < GATE10.z ? 'oCore' : 'oRing');
  // Verbindungen
  capsule(VEINS.a[0], VEINS.a[1], VEINS.b[0], VEINS.b[1], 4.6, 'oVeins', 0.18);
  capsule(92, 50, 89, 60, 2.8, 'oVeins');
  capsule(85, 79, 70, 124, 2.6, 'oPass');
  capsule(61, 127, 51, 121, 2.4, 'oPass');
  // Säulen
  for (const p of PILLARS10) {
    const [x0, z0] = pillarCells(p);
    for (let z = z0; z < z0 + 2; z++) for (let x = x0; x < x0 + 2; x++) g.set(x, z, T.VOID);
  }

  const flats = [
    [START10.x, START10.z, 2.5, 4.5], [WALL10.x - 1.5, WALL10.z, 1.5, 3], [BORE.x, BORE.z, 5, 7], [RINGPANEL.x, RINGPANEL.z, 2.5, 4.5], [RINGHALL.x, RINGHALL.z, 5.6, 7.2], [80.6, 66, 1.5, 3],
    [GATE10.x, GATE10.z, 2.5, 4], [HEART.x, HEART.z, 5, 8],
  ];
  const base = (x, z) => {
    let k = 1;
    for (const [fx, fz, r0, r1] of flats) k = Math.min(k, smoothstep(r0, r1, Math.hypot(x - fx, z - fz)));
    return Y + k * (noise.fbm2(x * 0.09 - 31, z * 0.09 + 44, 3) * 1.0 + 0.25);
  };
  g.groundFn = base;
  const dw = sampler(g.distanceField((t) => t === T.VOID || t === T.ROCK || t === T.WALL, 14), W, H, 14);
  g.ceilFn = (x, z) => {
    const d = dw(x, z);
    const core = smoothstep(15, 4, Math.hypot(x - HEART.x, z - HEART.z)) * 16;
    const shaft = smoothstep(7, 2, Math.hypot(x - LAND10.x, z - LAND10.z + 2)) * 22;
    const voices = smoothstep(12, 4, Math.hypot(x - VOICES.x, z - VOICES.z)) * 6;
    const bore = smoothstep(6, 1.2, Math.hypot(x - BORE_HOLE.x, z - BORE_HOLE.z)) * 18;
    const ring = smoothstep(8, 2, Math.hypot(x - RINGHALL.x, z - RINGHALL.z)) * 3;
    return base(x, z) + 4.4 + Math.min(d, 9) * 0.8 + noise.fbm2(x * 0.12 - 5, z * 0.12 + 17, 3) * 1.4 + core + shaft + voices + bore + ring;
  };
  return { g };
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

const H2 = Math.PI / 2;

/* ------------------------------------------------------------ Ebene 10: der Hohlraum */
export function populate10(c, specs, boulders) {
  const M = c.M, Y = ORIGIN_Y, F = 10, PI = Math.PI, r = c.r;
  const fy = (x, z) => c.groundY(x, z);
  const trig = (id, rect, event = id) => specs.push({ type: 'trigger', id, floor: F, rect, once: true, event });
  const spot = (id, x, z, prompt, event, extra = {}) => specs.push({ type: 'spot10', id, floor: F, x, z, prompt, event, ...extra });
  const handles = { nodes: [], waves: [] };
  const vein = new THREE.MeshStandardMaterial({ color: 0x1a0a14, emissive: 0xff4a8a, emissiveIntensity: 0.6, roughness: 0.45, metalness: 0.1, flatShading: true });
  const strand = new THREE.MeshStandardMaterial({ color: 0x120a18, emissive: 0x5a32a8, emissiveIntensity: 0.1, roughness: 0.5, metalness: 0.15, flatShading: true });
  handles.veinMat = vein;
  handles.strandMat = strand;

  /* Schlundgrund: Licht von oben, der Weg nach Süden */
  c.light({ x: LAND10.x, y: Y + 14, z: LAND10.z - 2, color: 0x8a7aff, intensity: 5, distance: 24, group: 'always' });
  c.light({ x: START10.x, y: Y + 2.5, z: START10.z + 3, color: 0xffb080, intensity: 2.4, distance: 10, group: 'always' });
  for (const [x, z] of [[97.5, 12.5], [106.5, 19.5], [104, 11]]) P.crystals(c, x, fy(x, z), z, { n: 5, mat: M.bioTeal, k: 1.4, dist: 5 });
  // Halcyon-Seil aus dem Schlund (Hannes Sicherung, ab hier gerissen)
  c.geo(new THREE.CylinderGeometry(0.016, 0.016, 18, 5), M.paintYellow, LAND10.x - 1.6, Y + 10, LAND10.z - 3.3, 1, 1, 1, 0, 0.05, 0.02, false);
  c.geo(new THREE.CylinderGeometry(0.016, 0.016, 2.4, 5), M.paintYellow, LAND10.x - 1.2, fy(LAND10.x - 1, LAND10.z - 3) + 0.05, LAND10.z - 3, 1, 1, 1, 0.8, H2, 0, false);
  c.scan('land10', LAND10.x, Y + 6, LAND10.z - 1, 14);
  trig('veinsEnter', [93, 23, 106, 30]);

  /* Die Adern: Herzknoten, rote Leitbahnen an den Wänden, Säulen */
  for (const n of NODES10.filter((n) => n.id !== 'heart')) {
    const y = fy(n.x, n.z);
    const mat = new THREE.MeshStandardMaterial({ color: 0x1a0610, emissive: 0xff3a7a, emissiveIntensity: 1.2, roughness: 0.4, flatShading: true });
    c.geo(new THREE.IcosahedronGeometry(0.8, 1), mat, n.x, y + 0.5, n.z, 1, 0.75, 1, 0, 0, 0, false);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * PI * 2 + 0.3, l = 1.6 + r() * 1.4;
      c.geo(new THREE.CylinderGeometry(0.05, 0.16, l, 5), vein, n.x + Math.sin(a) * l * 0.45, y + 0.12, n.z + Math.cos(a) * l * 0.45, 1, 1, 1, a, H2, 0, false);
    }
    c.circle(n.x, n.z, 0.85, 1.4);
    const light = c.light({ x: n.x, y: y + 1.2, z: n.z, color: 0xff4a8a, intensity: 2, distance: 9, group: 'always', priority: 12 });
    handles.nodes.push({ id: n.id, mat, light });
    wave(c, handles, n.id, n.x, y + 0.6, n.z, n.r, 0xff6aa0);
  }
  const g = c.grid;
  for (const p of PILLARS10.slice(0, 5)) {
    const y = fy(p[0], p[1]);
    for (let i = 0; i < 3; i++) {
      const a = r() * PI * 2;
      c.geo(new THREE.CylinderGeometry(0.06, 0.1, 3 + r() * 3, 5), vein, p[0] + Math.sin(a) * 1.08, y + 1.6, p[1] + Math.cos(a) * 1.08, 1, 1, 1, a, 0.1, 0, false);
    }
  }
  c.scan('node10', NODES10[0].x, fy(NODES10[0].x, NODES10[0].z) + 0.6, NODES10[0].z, 10);
  c.scan('pillar10', PILLARS10[1][0], fy(PILLARS10[1][0], PILLARS10[1][1]) + 1.5, PILLARS10[1][1], 8);
  specs.push({ type: 'pickup', id: 'med10a', item: 'medkit', floor: F, x: 97.6, y: fy(97.6, 49.6) + 0.05, z: 49.6 });
  trig('voicesEnter', [80, 59, 97, 64]);

  /* Halle der Stimmen: Membranen an den Wänden, die Stimmenwand im Osten */
  const memb = new THREE.MeshStandardMaterial({ color: 0x06191c, emissive: 0x3ad8cc, emissiveIntensity: 0.15, roughness: 0.3, transparent: true, opacity: 0.38, side: THREE.DoubleSide, depthWrite: false });
  handles.membMat = memb;
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * PI * 2, d = VOICES.r - 0.6;
    const x = VOICES.x + Math.sin(a) * d, z = VOICES.z + Math.cos(a) * d;
    if (g.get(Math.floor(x), Math.floor(z)) !== T.CAVE) continue;
    const h = 1.4 + r() * 2.2;
    c.geo(new THREE.PlaneGeometry(0.8, h), memb, x, fy(x, z) + 0.6 + h / 2, z, 1, 1, 1, a + PI, 0, 0, false);
  }
  // Stimmenwand: große Membran mit Adern, davor Hannes Halcyon-Mikrofon
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x041416, emissive: 0x5ff0e4, emissiveIntensity: 0.3, roughness: 0.2, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false });
  handles.wallMat = wallMat;
  for (let k = -2; k <= 2; k++) {
    const z = WALL10.z + k * 1.05, h = 3.6 - Math.abs(k) * 0.5;
    c.geo(new THREE.PlaneGeometry(1.0, h), wallMat, WALL10.x + 0.9 + Math.abs(k) * 0.15, fy(WALL10.x, z) + 0.4 + h / 2, z, 1, 1, 1, -H2 + k * 0.12, 0, 0, false);
  }
  c.light({ x: WALL10.x, y: fy(WALL10.x, WALL10.z) + 1.8, z: WALL10.z, color: 0x6ffff0, intensity: 2.6, distance: 9, group: 'always' });
  c.light({ x: VOICES.x, y: Y + 5, z: VOICES.z, color: 0x3aa8a0, intensity: 2.2, distance: 16, group: 'always' });
  c.geo(new THREE.CylinderGeometry(0.025, 0.025, 1.3, 6), M.metalDark, WALL10.x - 0.8, fy(WALL10.x - 0.8, WALL10.z - 1.4) + 0.65, WALL10.z - 1.4);
  c.geo(new THREE.SphereGeometry(0.09, 8, 6), M.paintYellow, WALL10.x - 0.8, fy(WALL10.x - 0.8, WALL10.z - 1.4) + 1.35, WALL10.z - 1.4);
  spot('voiceWall', WALL10.x, WALL10.z, 'Der Stimmenwand zuhören', 'voiceWall', { show: 'trig_voicesEnter', hide: 'dec_voices', h: 1.5 });
  for (const e of ECHOES10) specs.push({ type: 'echo10', floor: F, ...e });
  c.scan('voices10', WALL10.x + 0.6, fy(WALL10.x, WALL10.z) + 1.8, WALL10.z, 10);
  specs.push({ type: 'o2', id: 'o2voices10', floor: F, x: 80.6, z: 66, rot: H2 });
  P.o2station(c, 80.6, 66, H2);
  trig('passEnter', [78, 84, 86, 92]);

  /* Fuß von Bohrung 12: Verrohrung aus der Decke, Hannes Lager */
  const top = c.ceilY(BORE_HOLE.x, BORE_HOLE.z);
  const casingH = top - (Y + 3.2);
  c.geo(new THREE.CylinderGeometry(0.75, 0.75, casingH, 16, 1, true), M.rust, BORE_HOLE.x, Y + 3.2 + casingH / 2, BORE_HOLE.z, 1, 1, 1);
  c.geo(new THREE.TorusGeometry(0.75, 0.08, 6, 16), M.metalDark, BORE_HOLE.x, Y + 3.2, BORE_HOLE.z, 1, 1, 1, 0, H2, 0, false);
  c.geo(new THREE.CylinderGeometry(0.016, 0.016, 3.4, 5), M.paintYellow, BORE_HOLE.x + 0.3, Y + 1.6, BORE_HOLE.z - 0.2, 1, 1, 1, 0, 0.12, 0, false);
  c.light({ x: BORE_HOLE.x, y: Y + 2.6, z: BORE_HOLE.z - 0.5, color: 0xffc890, intensity: 3.2, distance: 10, group: 'always', flicker: 0.2 });
  // Lager: Plane, Kiste, Lampe, Schreibtafel
  c.box(M.fabric, RECORDER.x - 0.6, fy(RECORDER.x - 0.6, RECORDER.z + 0.3) + 0.03, RECORDER.z + 0.3, 1.9, 0.05, 1.3, 0.3, false);
  P.crate(c, RECORDER.x + 0.2, RECORDER.z - 0.1, 0.25, { h: 0.5, w: 0.7, d: 0.5, mat: M.paintOrange });
  specs.push({ type: 'pickup', id: 'recorder10', item: 'recorder', floor: F, x: RECORDER.x + 0.2, y: fy(RECORDER.x, RECORDER.z) + 0.52, z: RECORDER.z - 0.1 });
  specs.push({ type: 'note', id: 'hanneSlate10', floor: F, x: RECORDER.x - 1.1, y: 0.62, z: RECORDER.z + 0.5, rot: 0.4, paper: true, label: 'Schreibtafel lesen' });
  P.crate(c, RECORDER.x - 1.1, RECORDER.z + 0.5, 0.5, { h: 0.55, w: 0.6, d: 0.5 });
  specs.push({ type: 'note', id: 'diveLog10', floor: F, x: 69.4, y: 0.95, z: 127.2, rot: -0.6, paper: false, label: 'Tauchcomputer ablesen' });
  c.geo(new THREE.CylinderGeometry(0.12, 0.12, 0.9, 8), M.metalDark, 69.4, fy(69.4, 127.2) + 0.45, 127.2);
  c.light({ x: RECORDER.x, y: fy(RECORDER.x, RECORDER.z) + 1.4, z: RECORDER.z + 1, color: 0xffd8a0, intensity: 4, distance: 9, group: 'always' });
  c.geo(new THREE.CylinderGeometry(0.07, 0.08, 0.2, 10), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffc870, emissiveIntensity: 2.4 }), RECORDER.x - 1.0, fy(RECORDER.x, RECORDER.z) + 0.68, RECORDER.z + 0.85, 1, 1, 1, 0, 0, 0, false);
  specs.push({ type: 'o2', id: 'o2bore10', floor: F, x: 70.6, z: 131.6, rot: -H2 });
  P.o2station(c, 70.6, 131.6, -H2);
  c.scan('bore10', BORE_HOLE.x, Y + 3.6, BORE_HOLE.z, 10);
  trig('boreEnter', [61, 124, 72, 136]);

  /* Das Ringtor */
  const ringMat = new THREE.MeshStandardMaterial({ color: 0x14121e, emissive: 0x7a6cff, emissiveIntensity: 0.5, roughness: 0.35, metalness: 0.3, flatShading: true });
  handles.ringMat = ringMat;
  const gy = fy(GATE10.x, GATE10.z);
  for (const [rad, tube] of [[3.1, 0.38], [2.55, 0.16], [2.25, 0.1]]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(rad, tube, 8, 40), ringMat);
    ring.position.set(GATE10.x, gy + 2.2, GATE10.z);
    c.add(ring);
    handles.rings = handles.rings || [];
    handles.rings.push(ring);
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * PI * 2;
    c.geo(new THREE.OctahedronGeometry(0.16, 0), ringMat, GATE10.x + Math.cos(a) * 3.1, gy + 2.2 + Math.sin(a) * 3.1, GATE10.z + 0.42, 1, 1, 1, 0, 0, 0, false);
  }
  specs.push({ type: 'crystalwall', floor: F, a: [GATE10.x0 - 0.4, GATE10.z], b: [GATE10.x1 + 0.4, GATE10.z], flag: 'ringOpen10', membrane: true, hue: 0x9a6cff, h: 4.5 });
  spot('ringPanel', RINGPANEL.x, RINGPANEL.z, 'Die Ringe berühren', 'ringPanel', { hide: 'ringOpen10', h: 1.3 });
  c.light({ x: GATE10.x, y: gy + 3, z: GATE10.z + 2, color: 0x8a7aff, intensity: 3, distance: 10, group: 'always' });
  specs.push({ type: 'note', id: 'ringNote10', floor: F, x: 42.2, y: 0.62, z: 114.6, rot: 0.6, paper: true, label: 'Hannes Skizze lesen' });
  P.crate(c, 42.2, 114.6, 0.6, { h: 0.55, w: 0.6, d: 0.5, mat: M.paintOrange });
  specs.push({ type: 'o2', id: 'o2ring10', floor: F, x: 50.2, z: 118, rot: -H2 });
  P.o2station(c, 50.2, 118, -H2);
  specs.push({ type: 'pickup', id: 'med10b', item: 'medkit', floor: F, x: 39.2, y: fy(39.2, 120.5) + 0.05, z: 120.5 });
  c.scan('ring10', GATE10.x, gy + 2.2, GATE10.z + 0.6, 9);
  trig('ringEnter', [38, 111, 53, 125]);

  /* Der Ursprung: das Herz, Wurzeln, Hannes Anzug */
  const heartMat = new THREE.MeshStandardMaterial({ color: 0x1a0c22, emissive: 0x9a5ae0, emissiveIntensity: 0.8, roughness: 0.3, metalness: 0.1, flatShading: true });
  handles.heartMat = heartMat;
  const hy = fy(HEART.x, HEART.z), htop = c.ceilY(HEART.x, HEART.z);
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * PI * 2 + r() * 0.3, d = 2.0 + r() * 0.6, h = htop - hy + 1;
    c.geo(new THREE.CylinderGeometry(0.12 + r() * 0.1, 0.3 + r() * 0.18, h, 6), strand, HEART.x + Math.sin(a) * d, hy + h / 2 - 0.4, HEART.z + Math.cos(a) * d, 1, 1, 1, a, (r() - 0.5) * 0.18, (r() - 0.5) * 0.18, false);
  }
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.7, 2), heartMat);
  core.position.set(HEART.x, hy + 4.5, HEART.z);
  c.add(core);
  // Lichtsäule vom Boden bis zur Decke
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xb07aff, transparent: true, opacity: 0.1, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  handles.beamMat = beamMat;
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.3, htop - hy + 2, 20, 1, true), beamMat);
  beam.position.set(HEART.x, hy + (htop - hy) / 2, HEART.z);
  beam.renderOrder = 6;
  c.add(beam);
  handles.heartCore = core;
  c.circle(HEART.x, HEART.z, HEART.r, 40, -2);
  handles.nodes.push({ id: 'heart', mat: heartMat, light: c.light({ x: HEART.x, y: hy + 4, z: HEART.z, color: 0xb07aff, intensity: 8, distance: 30, group: 'always', priority: 20 }) });
  wave(c, handles, 'heart', HEART.x, hy + 1.2, HEART.z, NODES10[2].r, 0xc89aff);
  // Wurzeln an den Säulen
  for (const p of PILLARS10.slice(5)) {
    const y = fy(p[0], p[1]);
    for (let i = 0; i < 4; i++) {
      const a = r() * PI * 2, h = c.ceilY(p[0], p[1]) - y + 0.5;
      c.geo(new THREE.CylinderGeometry(0.12, 0.3, h, 5), strand, p[0] + Math.sin(a) * 0.95, y + h / 2 - 0.3, p[1] + Math.cos(a) * 0.95, 1, 1, 1, a, 0.06, 0, false);
    }
  }
  // Leuchtende Fäden vom Herz zur Decke
  for (let i = 0; i < 40; i++) {
    const a = r() * PI * 2, d = 3 + r() * 9, x = HEART.x + Math.sin(a) * d, z = HEART.z + Math.cos(a) * d;
    if (g.get(Math.floor(x), Math.floor(z)) !== T.CAVE) continue;
    const y0 = fy(x, z), y1 = c.ceilY(x, z), h = y1 - y0;
    c.geo(new THREE.CylinderGeometry(0.02, 0.02, h, 4), strand, x, y0 + h / 2, z, 1, 1, 1, 0, 0, 0, false);
  }
  // Hannes Anzug, leer, in die Fäden eingewachsen
  const sy = fy(SUIT.x, SUIT.z);
  const suit = new THREE.MeshStandardMaterial({ color: 0x5a5a50, roughness: 0.8, metalness: 0.1 });
  c.geo(new THREE.BoxGeometry(0.55, 0.7, 0.32), suit, SUIT.x, sy + 1.05, SUIT.z - 0.25, 1, 1, 1, 0, -0.25, 0);
  c.geo(new THREE.BoxGeometry(0.42, 0.55, 0.22), M.paintYellow, SUIT.x, sy + 1.1, SUIT.z - 0.55, 1, 1, 1, 0, -0.25, 0);
  c.geo(new THREE.SphereGeometry(0.22, 12, 10), suit, SUIT.x, sy + 1.6, SUIT.z - 0.12);
  c.geo(new THREE.SphereGeometry(0.17, 12, 8, 0, PI), new THREE.MeshStandardMaterial({ color: 0x050608, roughness: 0.05, metalness: 0.9 }), SUIT.x, sy + 1.6, SUIT.z + 0.03, 1, 1, 1, 0, 0, 0, false);
  for (const s of [-1, 1]) {
    c.geo(new THREE.CylinderGeometry(0.08, 0.07, 0.65, 6), suit, SUIT.x + s * 0.36, sy + 0.85, SUIT.z - 0.15, 1, 1, 1, 0, 0.1, s * 0.15);
    c.geo(new THREE.CylinderGeometry(0.09, 0.08, 0.7, 6), suit, SUIT.x + s * 0.14, sy + 0.4, SUIT.z + 0.15, 1, 1, 1, 0, H2 * 0.9, 0);
  }
  c.geo(new THREE.BoxGeometry(0.3, 0.06, 0.04), M.paintOrange, SUIT.x, sy + 1.25, SUIT.z - 0.08, 1, 1, 1, 0, -0.25, 0, false);
  c.light({ x: SUIT.x, y: sy + 1.9, z: SUIT.z + 0.9, color: 0xd8c8ff, intensity: 1.6, distance: 4.5, group: 'always' });
  spot('origin', SUIT.x, SUIT.z + 0.6, 'Die Hand an das Leuchten legen', 'origin', { show: 'trig_coreInner', hide: 'dec_origin', h: 1.3, r: 3 });
  c.scan('heart10', HEART.x, hy + 4.5, HEART.z, 16);
  c.scan('suit10', SUIT.x, sy + 1.2, SUIT.z, 5);
  trig('coreEnter', [40, 95, 48, 100]);
  specs.push({ type: 'trigger', id: 'coreInner', floor: F, rect: [HEART.x - 3.2, HEART.z + 2.2, HEART.x + 3.2, HEART.z + 4.6], once: true, event: 'coreInner' });

  /* Höhlenschmuck */
  for (let i = 0; i < 520; i++) {
    const x = 28 + r() * 88, z = 4 + r() * 136;
    if (g.get(Math.floor(x), Math.floor(z)) !== T.CAVE) continue;
    if (Math.hypot(x - HEART.x, z - HEART.z) < 9 || Math.hypot(x - START10.x, z - START10.z) < 3.5 || Math.hypot(x - BORE.x, z - BORE.z) < 4.5) continue;
    if (Math.abs(x - GATE10.x) < 4 && z > GATE10.z0 - 1 && z < GATE10.z1 + 2) continue;
    if (Math.hypot(x - WALL10.x, z - WALL10.z) < 3 || NODES10.some((n) => n.id !== 'heart' && Math.hypot(x - n.x, z - n.z) < 2.5)) continue;
    if (r() < 0.5) P.stalactite(c, x, c.ceilY(x, z) + 0.3, z, 0.8 + r() * 3);
    else if (r() < 0.4) boulders.push({ x, y: fy(x, z) - 0.1, z, s: 0.2 + r() * 0.45, rot: r() * 6, k: Math.floor(r() * 6) });
    else if (r() < 0.25) P.crystals(c, x, fy(x, z), z, { n: 3, mat: M.bioTeal, k: 0.8, dist: 4 });
  }
  for (let z = 1; z < g.h - 1; z++) for (let x = 1; x < g.w - 1; x++) {
    if (g.get(x, z) !== T.CAVE) continue;
    if (Math.abs(x + 0.5 - GATE10.x) < 3 && z > GATE10.z0 - 1 && z < GATE10.z1 + 1) continue;
    let wall = false;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (g.get(x + dx, z + dz) === T.VOID) wall = true;
    if (!wall || r() > 0.18) continue;
    if (PILLARS10.some((p) => Math.hypot(x + 0.5 - p[0], z + 0.5 - p[1]) < 2.4)) continue;
    const s = 0.6 + r() * 1.2;
    boulders.push({ x: x + 0.5, y: fy(x + 0.5, z + 0.5) - s * 0.3, z: z + 0.5, s, rot: r() * 6, k: Math.floor(r() * 6) });
  }
  return handles;
}

/** Druckwelle: durchsichtige Kugelschale, die beim Puls von der Quelle aus wächst. */
function wave(c, handles, id, x, y, z, r, color) {
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 16), mat);
  m.position.set(x, y, z);
  m.visible = false;
  m.renderOrder = 6;
  c.add(m);
  handles.waves.push({ id, mesh: m, mat, r, t: -1 });
}
