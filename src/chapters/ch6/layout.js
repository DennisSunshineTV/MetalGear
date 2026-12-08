// Kapitel 6 · Unknown Signal – Funkkuppel über der Station (Ebene 6, +7 m), Mastlift im Kontrollraum, Versuchsraum und Echos.
import * as THREE from 'three';
import { Grid, T, isInteriorType } from '../../world/grid.js';
import * as P from '../../world/props.js';

export const DOME_Y = 7;

const up = { dome: true };
export const ZONES6 = [
  { id: 'uLand', name: 'Funkkuppel · Mastplattform', style: 'ind', floor: 'grate', h: 4, ...up },
  { id: 'uCorr', name: 'Steiggang', style: 'std', h: 4, ...up, env: 'domeCorr' },
  { id: 'uDome', name: 'Funkkuppel', style: 'std', h: 9, ...up, env: 'dome' },
  { id: 'uHydro', name: 'Hydrophonraum', style: 'lab', floor: 'lab', h: 4, ...up },
  { id: 'uRelay', name: 'Relaiskammer', style: 'ind', h: 4, ...up, env: 'relay' },
];

/** Mastlift: gleiche Zellen im Kontrollraum (Ebene 0) und auf der Mastplattform der Funkkuppel (Ebene 6). */
export const MAST = { x: 74, z: 70, x0: 72, x1: 76, z0: 68, z1: 72, panel: { x: 72.45, z: 71.55 } };
export const DOME = { x: 74, z: 38 };
export const NX7 = { x: 74, z: 35.5 };
export const K7 = { x: 30.5, z: 62.5 };
export const RELAY_CODE = '4197';
export const MAP_VIEW6 = [48, 24, 100, 78];

/** Spektralanalyse: Zielstellung der drei Regler (0 bis 9). */
export const SPECTRUM = {
  target: [6, 2, 3], names: ['Mittenfrequenz', 'Bandbreite', 'Trägerphase'], units: ['kHz', 'Hz', '°'],
  message: 'MERIDIAN · KANAL 9 · KENNUNG E. HALE\nSera, hier Hale. Varga hat Phase vier angeordnet.\nNX-7 aus der Funkkuppel, mit voller Leistung.\nDirektive in der Relaiskammer der Kuppel, Code 4197.\nTrau keiner Stimme, die du kennst.',
};

/** Echos: Lichtgestalten aus dem Signal. Ebene 0 (Station) und Ebene 6 (Funkkuppel). */
export const ECHOES = [
  { id: 'e_lab', floor: 0, x: 50, z: 77.5, r: 3, path: [[43, 77.5], [59, 77.5]], name: 'Okafor' },
  { id: 'e_lab2', floor: 0, x: 30, z: 78, r: 4, female: true, name: 'Ferreira' },
  { id: 'e_signal', floor: 0, x: 34.5, z: 91.5, r: 1.5, weak: true, name: 'Lindqvist' },
  { id: 'e_atrium', floor: 0, x: 72, z: 84, r: 4, weak: true, name: 'Mbeki' },
  { id: 'e_dome1', floor: 6, x: 67, z: 33, r: 3, female: true, name: 'Castell' },
  { id: 'e_dome2', floor: 6, x: 81, z: 43, r: 2, path: [[80, 31], [81.5, 45]], name: 'Brandt' },
  { id: 'e_corr', floor: 6, x: 73.5, z: 57, r: 1, weak: true, path: [[73.5, 52.5], [73.5, 63]], name: 'Larsen' },
];

/** Zellen des Mastlifts im Kontrollraum setzen (nach den Räumen von Ebene 0 aufrufen). */
export function addMast(g0) {
  for (let z = MAST.z0; z < MAST.z1; z++) for (let x = MAST.x0; x < MAST.x1; x++) g0.set(x, z, T.LIFT);
}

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

export function buildFloor6(W, H, Z, zones) {
  const g = new Grid(W, H, DOME_Y, T.VOID);
  const R = (x0, z0, x1, z1, zone) => g.room(x0, z0, x1, z1, Z[zone]);
  R(70, 66, 77, 73, 'uLand');
  R(73, 50, 74, 65, 'uCorr');
  R(63, 28, 85, 48, 'uDome');
  R(87, 33, 94, 41, 'uHydro');
  R(54, 33, 61, 41, 'uRelay');
  for (let z = MAST.z0; z < MAST.z1; z++) for (let x = MAST.x0; x < MAST.x1; x++) g.set(x, z, T.LIFT);
  const d = (...a) => doorCells(g, zones, ...a);
  const doors = [
    d('u_dome', 73, 49, 74, 49),
    d('u_hydro', 86, 36, 86, 37),
    d('u_relay', 62, 36, 62, 37, { lock: 'code', code: RELAY_CODE, label: 'Relaiskammer' }),
  ];
  // Glas: die Kuppel nach außen, der Steiggang als gläserne Röhre
  const glass = (x, z) => { if (g.get(x, z) === T.WALL) g.set(x, z, T.GLASS); };
  for (let x = 63; x <= 85; x++) glass(x, 27);
  for (let z = 28; z <= 48; z++) if (z < 32 || z > 42) { glass(62, z); glass(86, z); }
  for (let x = 63; x <= 85; x++) if (x < 71 || x > 76) glass(x, 49);
  for (let z = 51; z <= 64; z++) { glass(72, z); glass(75, z); }
  return { g, doors };
}

/* ------------------------------------------------------------ Ebene 0: Mastlift, Versuchsraum, Stationsleitung */
export function populateStation6(c, specs) {
  const M = c.M, H2 = Math.PI / 2;
  // Mastlift im Kontrollraum (Gegenstück zum Wartungsschacht)
  for (const [x, z] of [[72.1, 68.1], [75.9, 68.1], [75.9, 71.9]]) P.pipeV(c, x, z, 0, 5, 0.1, M.paintYellow);
  c.box(M.hazard, 74, 0.012, 67.95, 4, 0.02, 0.12, 0, false);
  c.box(M.hazard, 76.05, 0.012, 70, 0.12, 0.02, 4, 0, false);
  P.sign(c, 70.05, 4.3, 69.6, H2, ['MASTLIFT', 'Funkkuppel · +7 m'], { sw: 1.7, sh: 0.55 });
  specs.push({
    type: 'lift', id: 'mast', floor: 0, floors: [0, 6], x: MAST.x, z: MAST.z, rect: [MAST.x0, MAST.z0, MAST.x1, MAST.z1], panel: MAST.panel,
    need: 'mastOpen', prompts: ['Mastlift: hinauf zur Funkkuppel', 'Mastlift: hinunter zum Kontrollraum'],
    names: ['Mastlift · Zentraler Kontrollraum', 'Funkkuppel · +7 m'], lockedPrompt: 'Mastlift untersuchen', silentLock: (f) => (f.chapter || 1) >= 6, lockEvent: 'mastLocked',
    locked: 'Der Mastlift zur Funkkuppel ist gesperrt. Freigabe nur durch die Stationsleitung.',
  });
  c.scan('mast', MAST.x, 1.6, MAST.z, 10, { minCh: 6 });
  // Probe K-7 im Versuchsraum, gewachsen
  specs.push({ type: 'k7', id: 'k7', floor: 0, x: K7.x, z: K7.z });
  c.scan('k7grown', K7.x, 1.8, K7.z + 1.6, 8, { minCh: 6 });
  specs.push({ type: 'trigger', id: 'k7Enter', floor: 0, rect: [22, 58, 39, 68.9], once: true, event: 'k7Enter', minCh: 6 });
  // Lindqvists Kuppelkarte liegt neben der Probe
  specs.push({ type: 'pickup', id: 'domecard', item: 'domecard', floor: 0, x: 27.6, y: 0.02, z: 64.6, minCh: 6 });
  specs.push({ type: 'trigger', id: 'labEcho', floor: 0, rect: [40, 75.5, 63, 79.5], once: true, event: 'labEcho', minCh: 6 });
  specs.push({ type: 'trigger', id: 'signalEnter', floor: 0, rect: [31, 88, 39, 96], once: true, event: 'signalEnter', minCh: 6 });
  for (const e of ECHOES) if (e.floor === 0) specs.push({ type: 'echo', ...e });
  c.scan('echo', 50, 1.4, 77.5, 10, { minCh: 6, maxCh: 6 });
}

/* ------------------------------------------------------------ Ebene 6: Funkkuppel */
export function populate6(c, specs) {
  const M = c.M, Y = DOME_Y, F = 6, PI = Math.PI, H2 = PI / 2;
  const term = (id, x, z, rot, kind, extra = {}) => specs.push({ type: 'terminal', id, floor: F, x, z, rot, kind, ...extra });
  const trig = (id, rect, event = id) => specs.push({ type: 'trigger', id, floor: F, rect, once: true, event });
  const lamp = (x, z, h, o = {}) => P.ceilingLamp(c, x, z, h, 'main', { k: 7, dist: 10, ...o });
  const handles = {};

  /* Mastplattform und Steiggang */
  for (const [x, z] of [[72.1, 68.1], [75.9, 68.1], [75.9, 71.9]]) P.pipeV(c, x, z, 0, 4, 0.1, M.paintYellow);
  c.box(M.hazard, 74, Y + 0.012, 67.95, 4, 0.02, 0.12, 0, false);
  P.sign(c, 71.2, 3.0, 66.05, 0, ['FUNKKUPPEL', 'Sender NX-7'], { sw: 1.6, sh: 0.5 });
  P.locker(c, 76.6, 72.6, -H2, { n: 2 });
  P.crate(c, 70.8, 66.8, 0.2, { h: 0.7, w: 0.8, d: 0.8 });
  lamp(74, 70, 4); lamp(73.5, 58, 4, { k: 5 }); lamp(73.5, 52, 4, { k: 5, flicker: 0.4 });
  P.emergencyLamp(c, 76.95, 3.0, 67, -H2, { k: 2.2 });
  P.cableTray(c, 73.5, 50, 73.5, 66, 3.75);
  trig('domeArrive', [63, 40, 86, 48.9]);
  trig('corrEnter', [72, 50, 76, 64]);

  /* Funkkuppel: Sender NX-7 in der Mitte */
  handles.txMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x6ff4ff, emissiveIntensity: 1.6 });
  c.geo(new THREE.CylinderGeometry(1.4, 1.6, 1.2, 24), M.metalDark, NX7.x, Y + 0.6, NX7.z);
  c.geo(new THREE.CylinderGeometry(0.35, 0.45, 7, 12), M.metalLight, NX7.x, Y + 4.6, NX7.z);
  for (let k = 0; k < 7; k++) c.geo(new THREE.TorusGeometry(0.62, 0.05, 8, 32), handles.txMat, NX7.x, Y + 1.7 + k * 0.85, NX7.z, 1, 1, 1, 0, H2, 0, false);
  const dish = new THREE.Mesh(new THREE.SphereGeometry(2.2, 24, 10, 0, PI * 2, 0, 0.9), M.metalLight);
  dish.rotation.x = PI;
  dish.position.set(NX7.x, Y + 8.4, NX7.z);
  c.add(dish);
  c.circle(NX7.x, NX7.z, 1.6, 9);
  term('nx7', NX7.x, 38.4, 0, 'console', { story: 'nx7', w: 2.0 });
  c.scan('nx7', NX7.x, Y + 3, NX7.z, 14);
  c.scan('dome', 74, Y + 5, 28.6, 18);
  handles.txLight = c.light({ x: NX7.x, y: Y + 4, z: NX7.z + 1.5, color: 0x6ff4ff, intensity: 5, distance: 16, group: 'always', priority: 10 });
  // Ringsum Pulte, Racks und Rippen der Kuppel
  P.console_(c, 66.5, 44.6, 0.4); P.console_(c, 81.5, 44.6, -0.4, { screen2: 'wave' });
  for (const z of [29.5, 31.5]) { P.serverRack(c, 63.6, z, H2); P.serverRack(c, 84.4, z, -H2); }
  for (const z of [43, 45]) P.serverRack(c, 63.6, z, H2);
  P.crate(c, 83.6, 46.8, 0.2, { h: 0.8 });
  for (let i = 0; i <= 6; i++) c.box(M.metalDark, 63.5 + i * 3.5, Y + 8.85, 38, 0.18, 0.2, 21, 0, false);
  for (const [x, z] of [[68, 33], [80, 33], [68, 43], [80, 43]]) lamp(x, z, 9, { k: 16, dist: 18 });
  P.emergencyLamp(c, 63.05, 3.4, 30, H2, { k: 2.4 }); P.emergencyLamp(c, 85.95, 3.4, 46, -H2, { k: 2.4 });
  P.sign(c, 63.05, 3.35, 37, H2, ['RELAISKAMMER'], { sw: 1.8, sh: 0.4, sizes: [32] });
  P.sign(c, 85.95, 3.35, 37, -H2, ['HYDROPHONE'], { sw: 1.6, sh: 0.4, sizes: [34] });

  /* Der Schatten vor dem Glas */
  const shadow = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: 0x020506, emissive: 0x020c0e, emissiveIntensity: 1, roughness: 0.9, fog: false });
  const glow = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x3ee8da, emissiveIntensity: 3, fog: false });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(2.6, 26, 8, 16), skin);
  body.rotation.z = H2;
  shadow.add(body);
  for (let i = 0; i < 14; i++) {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.34, 8, 6), glow);
    dot.position.set(-13 + i * 2, 1.6 + Math.sin(i) * 0.6, (i % 2 ? 1 : -1) * 2.2);
    shadow.add(dot);
  }
  const fin = new THREE.Mesh(new THREE.ConeGeometry(2, 7, 6), skin);
  fin.position.set(17, 0, 0); fin.rotation.z = -H2; fin.scale.set(1, 1, 0.3);
  shadow.add(fin);
  shadow.visible = false;
  c.add(shadow);
  handles.shadow = shadow;
  handles.shadowGlow = glow;
  handles.shadowLight = c.light({ x: 74, y: -999, z: 20, color: 0x3ee8da, intensity: 0, distance: 16, group: 'always', priority: 12 });

  /* Hydrophonraum */
  for (const x of [90.5, 92.2]) P.serverRack(c, x, 41.4, PI);
  term('hydro', 94.4, 37, -H2, 'console', { story: 'hydro', w: 1.6 });
  P.monitorWall(c, 91, 2.3, 33.05, 0, 3, 1.4);
  P.chair(c, 93.2, 37.4, H2);
  specs.push({ type: 'pickup', id: 'med6', item: 'medkit', floor: F, x: 88.2, y: Y + 0.02, z: 40.8 });
  c.scan('hydrophones', 91, Y + 2.3, 33.2, 8);
  lamp(90.5, 37, 4, { k: 6 });
  trig('hydroEnter', [87, 33, 95, 42]);

  /* Relaiskammer (Konsortium) */
  term('relay6', 55.0, 37, H2, 'console', { story: 'relay6', w: 1.8 });
  P.monitorWall(c, 54.05, 2.4, 37, H2, 3, 1.5);
  for (const z of [34, 40]) P.serverRack(c, 60.4, z, -H2);
  P.sign(c, 57.5, 3.2, 33.05, 0, ['KONSORTIUM', 'Relais 1 · Zugang beschränkt'], { sw: 2.6, sh: 0.6, fg: '#e8e8e8', bg: '#1a1d22' });
  handles.relayLight = c.light({ x: 57.5, y: Y + 2.4, z: 37, color: 0xff3030, intensity: 2.4, distance: 8, group: 'always' });
  c.scan('relay6', 54.6, Y + 2.2, 37, 8);
  lamp(57.5, 39, 4, { k: 5 });
  trig('relayEnter', [54, 33, 62, 42]);

  for (const e of ECHOES) if (e.floor === 6) specs.push({ type: 'echo', ...e });
  return handles;
}
