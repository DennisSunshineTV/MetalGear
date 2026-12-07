// Kapitel 4 · The Energy Core – Kernebene unter der Energieanlage (Ebene 4, −26 m) und Ergänzungen in der Energieanlage (Ebene 0).
import * as THREE from 'three';
import { Grid, T, isInteriorType } from '../../world/grid.js';
import * as P from '../../world/props.js';

export const CORE_Y = -26;

export const ZONES4 = [
  { id: 'kShaft', name: 'Kernebene · Schachtsohle', style: 'ind', floor: 'grate', h: 6, core: true, rad: 0 },
  { id: 'kRing', name: 'Kernebene · Ringgang', style: 'ind', h: 4, core: true, rad: 0.15 },
  { id: 'kCore', name: 'Kernkammer', style: 'ind', floor: 'grate', h: 9, core: true, rad: 2.4, env: 'coreRoom' },
  { id: 'kCool', name: 'Kühlmittelhalle', style: 'ind', floor: 'grate', h: 7, core: true, rad: 1.0, env: 'steam' },
  { id: 'kRods', name: 'Steuerstabantrieb', style: 'lab', floor: 'lab', h: 6, core: true, rad: 0.8 },
  { id: 'kRelay', name: 'Relaisraum (nicht verzeichnet)', style: 'std', h: 4, core: true, rad: 0.3 },
  { id: 'kShelter', name: 'Schutzraum', style: 'std', h: 4, core: true, rad: 0, env: 'shelter' },
];

/** Kernschacht: gleiche Zellen in der Energieanlage (Ebene 0) und auf der Schachtsohle (Ebene 4). */
export const CORE_SHAFT = { x: 142, z: 65, x0: 140, x1: 144, z0: 63, z1: 67 };
export const REACTOR = { x: 134, z: 67 };
export const CORE = { x: 120, z: 65 };
export const MAP_VIEW4 = [94, 36, 150, 96];

/** Ventile im Kühlkreislauf: Lage, Bedeutung, Ausgangs- und Sollstellung (true = offen). */
export const VALVES = [
  { id: 'v1', n: 'V1', name: 'Zulauf Ring A', x: 109.4, z: 82.6, rot: Math.PI / 2, start: false, want: true },
  { id: 'v2', n: 'V2', name: 'Zulauf Ring B (Leitung B)', x: 131.6, z: 82.6, rot: -Math.PI / 2, start: true, want: false },
  { id: 'v3', n: 'V3', name: 'Umgehung Ring B', x: 109.4, z: 90.2, rot: Math.PI / 2, start: false, want: true },
  { id: 'v4', n: 'V4', name: 'Ablass Tank', x: 131.6, z: 90.2, rot: -Math.PI / 2, start: true, want: false },
];

/** Steuerstäbe: Grundfluss je Sektor, Stab C klemmt auf Stufe 1. Lösung: 3 · 2 · 1 · 2 · 4. */
export const RODS = { base: [15, 13, 10, 12, 18], fixed: { 2: 1 }, max: 4, band: [3, 5], names: ['A', 'B', 'C', 'D', 'E'] };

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

/** Kernschacht-Zellen in der Energieanlage setzen (vor dem Bau von Ebene 0 aufrufen). */
export function addCoreShaft(g0) {
  for (let z = CORE_SHAFT.z0; z < CORE_SHAFT.z1; z++) for (let x = CORE_SHAFT.x0; x < CORE_SHAFT.x1; x++) g0.set(x, z, T.LIFT);
}

export function buildFloor4(W, H, Z, zones) {
  const g = new Grid(W, H, CORE_Y, T.VOID);
  const R = (x0, z0, x1, z1, zone, type = T.FLOOR) => g.room(x0, z0, x1, z1, Z[zone], type);
  R(134, 60, 146, 69, 'kShaft');
  R(108, 52, 132, 54, 'kRing');
  R(108, 76, 132, 78, 'kRing');
  R(108, 55, 110, 75, 'kRing');
  R(130, 55, 132, 75, 'kRing');
  R(112, 56, 128, 74, 'kCore');
  R(108, 80, 132, 92, 'kCool');
  R(108, 40, 124, 50, 'kRods');
  R(126, 42, 134, 50, 'kRelay');
  R(98, 60, 106, 70, 'kShelter');
  for (let z = CORE_SHAFT.z0; z < CORE_SHAFT.z1; z++) for (let x = CORE_SHAFT.x0; x < CORE_SHAFT.x1; x++) g.set(x, z, T.LIFT);
  // Schacht für Leitung K: offen nach unten, nicht begehbar
  for (let z = 68; z <= 71; z++) for (let x = 113; x <= 115; x++) g.set(x, z, T.VOID);
  const d = (...a) => doorCells(g, zones, ...a);
  const doors = [
    d('k_shaft', 133, 64, 133, 65),
    d('k_shelter', 107, 64, 107, 65),
    d('k_cool', 120, 79, 121, 79, { lock: 'story', flag: 'metAdeyemi', label: 'Kühlmittelhalle', lockText: 'Kühlmittelhalle verriegelt. Zutritt nur mit Kernkarte.' }),
    d('k_rods', 116, 51, 117, 51, { lock: 'story', flag: 'coolantOn', label: 'Schott', lockText: 'Interlock: Der Stabantrieb bleibt gesperrt, solange der Kühlmitteldruck fehlt.' }),
    d('k_relay', 129, 51, 130, 51, { lock: 'story', flag: 'relayOpen', label: 'Tür', lockText: 'Keine Beschriftung, kein Tastenfeld. Die Tür ist von innen verriegelt.' }),
    d('k_core', 120, 75, 121, 75, { lock: 'story', flag: 'dec_relay', label: 'Strahlenschutztor', lockText: 'Strahlenschutztor gesperrt: Reaktorlast über Grenzwert.' }),
  ];
  // Fenster in die Kernkammer
  for (const z of [59, 60, 61, 62, 68, 69, 70, 71]) { g.set(111, z, T.GLASS); g.set(129, z, T.GLASS); }
  for (const x of [115, 116, 117, 123, 124, 125]) g.set(x, 55, T.GLASS);
  return { g, doors };
}

/* ================================================================ Energieanlage (Ebene 0) */
/** Kernschacht, Besatzung am Reaktor, Keile und Alarmglühen. Gibt Griffe für Effekte zurück. */
export function populateEnergy4(c, specs) {
  const M = c.M, PI = Math.PI, H2 = PI / 2, S = CORE_SHAFT;
  const handles = { wedges: new THREE.Group() };
  // Kernschacht neben dem Reaktor
  for (const [x, z] of [[S.x0 + 0.1, S.z0 + 0.1], [S.x1 - 0.1, S.z0 + 0.1], [S.x0 + 0.1, S.z1 - 0.1]]) P.pipeV(c, x, z, 0, 7, 0.1, M.paintYellow);
  c.box(M.hazard, S.x, 0.012, S.z0 - 0.05, 4, 0.02, 0.12, 0, false);
  c.box(M.hazard, S.x0 - 0.05, 0.012, S.z, 0.12, 0.02, 4, 0, false);
  P.sign(c, 146.95, 3.4, 65, -H2, ['KERNSCHACHT', 'Kernebene · −26 m'], { sw: 2.2, sh: 0.7, fg: '#ffd27a' });
  specs.push({
    type: 'lift', id: 'coreShaft', floor: 0, floors: [0, 4], x: S.x, z: S.z, rect: [S.x0, S.z0, S.x1, S.z1], panel: { x: 143.55, z: 66.55 },
    need: 'coreShaftOpen', prompts: ['Kernschacht: hinab zur Kernebene', 'Kernschacht: hinauf zur Energieanlage'],
    names: ['Kernschacht · Energieanlage', 'Kernschacht · Kernebene, −26 m'],
    locked: 'Der Kernschacht ist verriegelt. Die Freigabe kommt vom Leitstand.', lockedPrompt: 'Kernschacht untersuchen', lockEvent: 'coreShaftLocked',
  });
  // Herausgehebelte Keile am Reaktorsockel (erst ab Kapitel 4 sichtbar)
  const wedgeMat = new THREE.MeshStandardMaterial({ color: 0xb8541f, roughness: 0.55, metalness: 0.6 });
  const wedgeGeo = new THREE.BoxGeometry(0.42, 0.14, 0.2);
  for (const [x, z, r] of [[130.4, 69.8, 0.4], [131.1, 70.4, 1.9], [137.2, 64.1, 2.6], [136.4, 71.2, -0.7]]) {
    const m = new THREE.Mesh(wedgeGeo, wedgeMat);
    m.position.set(x, 0.07, z); m.rotation.set(0, r, 0.12);
    m.castShadow = true;
    handles.wedges.add(m);
  }
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.1, 8), M.metalLight);
  bar.position.set(130.9, 0.05, 71.0); bar.rotation.set(PI / 2, 0, 0.6);
  handles.wedges.add(bar);
  c.add(handles.wedges);
  c.scan('wedges', 130.8, 0.2, 70.2, 9, { minCh: 4 });
  c.scan('reactorHot', REACTOR.x, 4.6, REACTOR.z, 16, { minCh: 4 });
  // Glühende Nähte am Reaktorgehäuse
  handles.glowMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xff5a24, emissiveIntensity: 0 });
  for (const y of [1.6, 3.4, 5.2]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.24, 0.05, 6, 48), handles.glowMat);
    ring.rotation.x = PI / 2; ring.position.set(REACTOR.x, y, REACTOR.z);
    c.add(ring);
  }
  handles.light = c.light({ x: REACTOR.x, y: 5.5, z: REACTOR.z, color: 0xff6a30, intensity: 0, distance: 16, group: 'always', priority: 8 });
  // Besatzung am Reaktor: drei stehen mit den Händen am Gehäuse, zwei gehen Runden
  const ring = (id, name, a, o) => {
    const x = REACTOR.x + Math.sin(a) * 4.25, z = REACTOR.z + Math.cos(a) * 4.25;
    specs.push({ type: 'ringcrew', id, name, floor: 0, x, z, rot: a + PI, reach: true, ...o });
  };
  ring('r_okafor', 'P. Okafor', -H2, { suit: 0x55607a, skin: 0x4a2e22, hair: 0x0e0b0a });
  ring('r_larsen', 'A. Larsen', 0.62, { suit: 0x6a5a4a, skin: 0xd9ab92, hair: 0xd8c08a, female: true });
  ring('r_mbeki', 'S. Mbeki', 2.67, { suit: 0x5d6b52, skin: 0x5a3a2a, hair: 0x120d0b, female: true });
  const oct = (k0, dir) => Array.from({ length: 8 }, (_, i) => {
    const a = ((k0 + dir * i) * PI) / 4;
    return [+(REACTOR.x + Math.sin(a) * 6).toFixed(2), +(REACTOR.z + Math.cos(a) * 6).toFixed(2)];
  });
  const bounds = [121.6, 62.4, 146.4, 81.6];
  const p1 = oct(0, 1), p2 = oct(4, 1);
  specs.push({ type: 'ringcrew', id: 'r_brandt', name: 'K. Brandt', floor: 0, x: p1[0][0], z: p1[0][1], rot: H2, path: p1, bounds, suit: 0x47606e, hair: 0x6b4a2a });
  specs.push({ type: 'ringcrew', id: 'r_castell', name: 'Dr. I. Castell', floor: 0, x: p2[0][0], z: p2[0][1], rot: -H2, path: p2, bounds, suit: 0xd8dde0, skin: 0x9a7058, hair: 0x1a1410, female: true, coat: true });
  specs.push({ type: 'trigger', id: 'ringSeen', floor: 0, rect: [121, 62, 130, 80], once: true, event: 'ringSeen', minCh: 4 });
  // Wren wartet im Kontrollraum, wenn er Sera begleitet
  specs.push({ type: 'npc', id: 'wren4', floor: 0, x: 80, z: 62.75, rot: PI, pose: 'sit', show: 'wrenJoined', talk: 'talkWren', prompt: 'Mit Wren sprechen', suit: 0x3d4e58, skin: 0xc79a82, hair: 0x5a3f28 });
  return handles;
}

/* ================================================================ Kernebene (Ebene 4) */
export function populate4(c, specs) {
  const M = c.M, PI = Math.PI, H2 = PI / 2, Y = CORE_Y, F = 4;
  const term = (id, x, z, rot, kind, extra = {}) => specs.push({ type: 'terminal', id, floor: F, x, z, rot, kind, ...extra });
  const note = (id, x, y, z, rot, extra = {}) => specs.push({ type: 'note', id, floor: F, x, y, z, rot, ...extra });
  const trig = (id, rect, event = id) => specs.push({ type: 'trigger', id, floor: F, rect, once: true, event });
  const lamp = (x, z, h, o = {}) => P.ceilingLamp(c, x, z, h, 'core', { k: 8, dist: 11, ...o });
  const handles = { rods: [] };

  /* Schachtsohle */
  const S = CORE_SHAFT;
  for (const [x, z] of [[S.x0 + 0.1, S.z0 + 0.1], [S.x1 - 0.1, S.z0 + 0.1], [S.x0 + 0.1, S.z1 - 0.1]]) P.pipeV(c, x, z, 0, 6, 0.1, M.paintYellow);
  c.box(M.hazard, S.x, Y + 0.012, S.z1 + 0.05, 4, 0.02, 0.12, 0, false);
  c.box(M.hazard, S.x0 - 0.05, Y + 0.012, S.z, 0.12, 0.02, 4, 0, false);
  P.sign(c, 134.05, 3.6, 67.6, H2, ['KERNEBENE · −26 m', 'Zutritt nur mit Dosimeter'], { sw: 2.4, sh: 0.6, fg: '#ffd27a' });
  P.locker(c, 146.65, 61.2, -H2, { n: 2, mat: M.paintOrange });
  P.crate(c, 145.8, 63.4, 0, { h: 0.9, w: 0.8, d: 0.8 });
  specs.push({ type: 'pickup', id: 'dosimeter', item: 'dosimeter', floor: F, x: 145.8, y: Y + 0.92, z: 63.4 });
  P.crate(c, 136, 61.2, 0.3, { h: 1.2 });
  P.pipe(c, 134, 60.6, 146.5, 60.6, 5.2, 0.25, M.paintBlue);
  P.cableTray(c, 134, 68.4, 146.5, 68.4, 5.6);
  lamp(137.5, 62.5, 6, { k: 9 }); lamp(137.5, 67.5, 6, { k: 7, flicker: 0.4 });
  P.emergencyLamp(c, 146.95, 3.2, 67.5, -H2, { k: 2.6 });
  trig('coreArrive', [134, 60, 147, 70]);

  /* Ringgang */
  P.pipe(c, 108, 52.35, 132.9, 52.35, 3.5, 0.18);
  P.pipe(c, 108, 78.65, 132.9, 78.65, 3.5, 0.18, M.paintBlue);
  P.pipe(c, 108.35, 52, 108.35, 79, 3.3, 0.16, M.paintBlue);
  P.pipe(c, 132.65, 52, 132.65, 79, 3.3, 0.16);
  for (const [x, z] of [[112, 53], [120, 53], [128, 53], [112, 77], [120, 77], [128, 77]]) lamp(x, z, 4, { k: 6, flicker: x === 128 && z === 77 ? 0.5 : 0 });
  for (const [x, z] of [[109, 60], [109, 70], [131, 60], [131, 70]]) lamp(x, z, 4, { k: 6, w: 1.2, rot: H2 });
  P.emergencyLamp(c, 120, 3.0, 52.05, 0, { k: 2.2 }); P.emergencyLamp(c, 120, 3.0, 78.95, PI, { k: 2.2 });
  P.sign(c, 116.5, 3.1, 52.05, 0, ['STABANTRIEB'], { sw: 1.8, sh: 0.4, sizes: [36] });
  P.sign(c, 120.5, 3.1, 76.05, 0, ['KERNKAMMER'], { sw: 1.8, sh: 0.4, sizes: [36], fg: '#ffd27a' });
  P.sign(c, 120.5, 3.1, 78.95, PI, ['KÜHLMITTELHALLE'], { sw: 2.2, sh: 0.4, sizes: [32] });
  P.sign(c, 108.05, 3.1, 64.5, H2, ['SCHUTZRAUM'], { sw: 1.7, sh: 0.4, sizes: [36] });
  P.sign(c, 132.95, 3.1, 64.5, -H2, ['SCHACHT'], { sw: 1.4, sh: 0.4, sizes: [36] });
  for (const [x, z] of [[131.4, 56.4], [109.4, 74.6], [124.6, 77.4]]) P.crate(c, x, z, 0.2, { h: 0.8, w: 0.8, d: 0.8, mat: M.paintOrange });

  /* Kernkammer */
  const cx = CORE.x, cz = CORE.z;
  handles.coreMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x5ff7e8, emissiveIntensity: 2 });
  c.geo(new THREE.CylinderGeometry(1, 1, 1, 32), M.metalDark, cx, Y + 3, cz, 2.4, 6, 2.4);
  c.geo(new THREE.CylinderGeometry(1, 1, 1, 32), M.metal, cx, Y + 6.1, cz, 2.6, 0.3, 2.6);
  c.geo(new THREE.CylinderGeometry(1, 1, 1, 32), M.metalDark, cx, Y + 0.3, cz, 3.0, 0.6, 3.0);
  for (let k = 0; k < 5; k++) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.07, 8, 48), handles.coreMat);
    r.rotation.x = PI / 2; r.position.set(cx, Y + 1.0 + k * 1.1, cz);
    c.add(r);
  }
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * PI * 2;
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.6, 0.05), handles.coreMat);
    strip.position.set(cx + Math.sin(a) * 2.42, Y + 3.2, cz + Math.cos(a) * 2.42);
    strip.rotation.y = a;
    c.add(strip);
  }
  c.circle(cx, cz, 2.75, 9);
  // Stabantriebe über der Säule; die Stäbe fahren sichtbar ein und aus
  const rodMat = new THREE.MeshStandardMaterial({ color: 0xb8c2c6, roughness: 0.35, metalness: 0.9 });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * PI * 2 + 0.3;
    const x = cx + Math.sin(a) * 1.35, z = cz + Math.cos(a) * 1.35;
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 4.2, 12), rodMat);
    rod.position.set(x, Y + 10, z);
    c.add(rod);
    handles.rods.push(rod);
    c.geo(new THREE.CylinderGeometry(1, 1, 1, 12), M.metalDark, x, Y + 8.6, z, 0.34, 0.8, 0.34);
  }
  c.geo(new THREE.CylinderGeometry(1, 1, 1, 32), M.metalDark, cx, Y + 8.85, cz, 2.2, 0.3, 2.2);
  // Leitung K: vom Säulenfuß in den offenen Schacht
  handles.feedMat = new THREE.MeshStandardMaterial({ color: 0x0a2a2a, emissive: 0x2ef0d0, emissiveIntensity: 1, roughness: 0.4, metalness: 0.5 });
  // Dunkles Rohr, durch das in Abständen leuchtende Ringe schimmern
  const pipeMat = new THREE.MeshStandardMaterial({ color: 0x1a2426, roughness: 0.5, metalness: 0.7 });
  const ringGeo = new THREE.CylinderGeometry(0.445, 0.445, 0.09, 16);
  const rings = (m, len) => { for (let t = -len / 2 + 0.35; t < len / 2 - 0.2; t += 0.75) { const r = new THREE.Mesh(ringGeo, handles.feedMat); r.position.y = t; m.add(r); } };
  const feed = (x0, z0, x1, z1) => {
    const len = Math.hypot(x1 - x0, z1 - z0);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, len, 16), pipeMat);
    m.position.set((x0 + x1) / 2, Y + 0.55, (z0 + z1) / 2);
    m.rotation.set(PI / 2, Math.atan2(x1 - x0, z1 - z0), 0, 'YXZ');
    m.castShadow = true;
    rings(m, len);
    c.add(m);
  };
  feed(cx - 2.2, cz + 1.4, 117.2, 68.4);
  feed(117.2, 68.4, 114.6, 69.8);
  const down = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 6, 16), pipeMat);
  down.position.set(114.4, Y - 2.4, 69.9);
  rings(down, 6);
  c.add(down);
  for (const [x, z] of [[117.2, 68.4], [114.6, 69.8]]) c.geo(new THREE.SphereGeometry(1, 16, 10), M.metalDark, x, Y + 0.55, z, 0.55, 0.55, 0.55);
  c.collide(116, 68.9, 4.4, 1.2, 0.5, 1.0);
  // Schachtauskleidung und Glimmen in der Tiefe
  const pit = { x0: 113, x1: 116, z0: 68, z1: 72 };
  c.box(M.metalDark, (pit.x0 + pit.x1) / 2, Y - 3, pit.z0 + 0.02, pit.x1 - pit.x0, 6, 0.04, 0, false);
  c.box(M.metalDark, (pit.x0 + pit.x1) / 2, Y - 3, pit.z1 - 0.02, pit.x1 - pit.x0, 6, 0.04, 0, false);
  c.box(M.metalDark, pit.x0 + 0.02, Y - 3, (pit.z0 + pit.z1) / 2, 0.04, 6, pit.z1 - pit.z0, 0, false);
  c.box(M.metalDark, pit.x1 - 0.02, Y - 3, (pit.z0 + pit.z1) / 2, 0.04, 6, pit.z1 - pit.z0, 0, false);
  c.box(M.bioTeal, (pit.x0 + pit.x1) / 2, Y - 5.9, (pit.z0 + pit.z1) / 2, pit.x1 - pit.x0, 0.05, pit.z1 - pit.z0, 0, false);
  for (let i = 0; i < 7; i++) c.geo(new THREE.SphereGeometry(1, 10, 8), M.bioTeal, pit.x0 + 0.3 + (i * 0.47) % 2.4, Y - 0.4 - (i % 4) * 0.9, i % 2 ? pit.z0 + 0.08 : pit.z1 - 0.08, 0.25, 0.18 + (i % 3) * 0.1, 0.06, 0, 0, 0, false);
  c.light({ x: 114.5, y: Y - 1.5, z: 70, color: 0x2ef0d0, intensity: 5, distance: 8, group: 'always' });
  P.railing(c, 112.9, 67.8, 116.1, 67.8);
  P.railing(c, 116.1, 67.8, 116.1, 72.1);
  c.box(M.hazard, 114.5, Y + 0.012, 67.75, 3.2, 0.02, 0.12, 0, false);
  // Rundgang, Leitstand Kern
  for (const [x0, z0, x1, z1] of [[112.6, 56.6, 112.6, 66.4], [127.4, 56.6, 127.4, 73.4]]) P.cableTray(c, x0, z0, x1, z1, 7.8);
  P.console_(c, 126.6, 61.2, -H2);
  term('coreTerm', 126.6, 65, -H2, 'console', { story: 'coreTerm', w: 2.0 });
  for (const [x, z] of [[114, 59], [126, 59], [126, 71], [118, 72.5]]) lamp(x, z, 9, { k: 12, dist: 14 });
  handles.coreLight = c.light({ x: cx, y: Y + 3.5, z: cz + 3.2, color: 0x5ff7e8, intensity: 6, distance: 16, group: 'always', priority: 9 });
  P.emergencyLamp(c, 112.05, 3.4, 64, H2, { k: 2.4 });
  P.sign(c, 120.5, 5.6, 56.05, 0, ['REAKTORKERN · NEREID-9', 'Nennleistung 410 MW'], { sw: 3.2, sh: 0.8 });
  c.scan('coreColumn', cx, Y + 3, cz, 16);
  c.scan('feedLine', 114.6, Y + 0.6, 69.8, 10);
  trig('coreEnter', [112, 56, 129, 75]);

  /* Kühlmittelhalle */
  P.pump(c, 113.5, 88.4, { r: 1.0, h: 3.4, mat: M.paintBlue });
  P.pump(c, 127.5, 88.4, { r: 1.0, h: 3.4, mat: M.paintBlue });
  c.geo(new THREE.CylinderGeometry(1, 1, 1, 24), M.paintWhite, 120.5, Y + 2.6, 91.4, 1.3, 5.2, 0.9);
  c.collide(120.5, 91.4, 2.7, 1.9, 0, 5.2);
  term('coolant', 117.4, 91.55, PI, 'console', { story: 'coolant', w: 1.8 });
  P.sign(c, 120.5, 5.9, 92.95, PI, ['KÜHLKREISLAUF K', 'Tank · Pumpen P1/P2 · Ringe A/B'], { sw: 3.2, sh: 0.8 });
  P.pipe(c, 108.4, 81.2, 132.6, 81.2, 5.4, 0.3, M.paintBlue);
  P.pipe(c, 108.4, 91.6, 132.6, 91.6, 5.9, 0.25);
  for (const v of VALVES) {
    P.pipeV(c, v.x, v.z, 0, 5.4, 0.16, M.paintBlue);
    const [sx, sz] = c.L(v.x, v.z, v.rot, 0, -0.45);
    P.sign(c, sx, 2.3, sz, v.rot, [`${v.n} · ${v.name}`], { sw: 1.3, sh: 0.24, sizes: [28], w: 512, h: 96, fg: '#ffd27a' });
    specs.push({ type: 'valve', id: v.id, floor: F, x: v.x, z: v.z, rot: v.rot, label: v.n });
  }
  for (const [i, x, z, ph] of [[1, 115.6, 82.6, 0], [2, 125.4, 82.6, 1.3], [3, 111.6, 85.9, 2.2], [4, 129.4, 85.9, 0.6], [5, 120.5, 85.6, 2.9], [6, 115.4, 89.2, 1.8], [7, 124.2, 89.6, 3.5]]) {
    specs.push({ type: 'steam', id: 'steam' + i, floor: F, x, z, phase: ph });
  }
  for (const [x, z] of [[113, 83.5], [128, 83.5], [113, 89.5], [128, 89.5]]) lamp(x, z, 7, { k: 9, dist: 12, flicker: x > 120 && z > 85 ? 0.4 : 0 });
  P.emergencyLamp(c, 108.05, 3.2, 86, H2, { k: 2.4 });
  c.scan('steamVent', 120.5, Y + 0.3, 85.6, 9);
  trig('coolEnter', [108, 80, 133, 93]);

  /* Steuerstabantrieb */
  handles.wedgeC = null;
  for (let i = 0; i < 5; i++) {
    const x = 110.5 + i * 3;
    c.box(M.metalDark, x, Y + 1.3, 41.6, 1.6, 2.6, 1.0);
    c.geo(new THREE.CylinderGeometry(1, 1, 1, 18), M.paintYellow, x, Y + 3.2, 41.6, 0.5, 1.3, 0.5);
    P.pipeV(c, x, 41.6, 3.8, 6, 0.18);
    c.box(i === 2 ? M.ledRed : M.ledGreen, x - 0.5, Y + 2.2, 42.12, 0.12, 0.06, 0.02, 0, false);
    P.sign(c, x, 2.85, 42.13, 0, [`STAB ${'ABCDE'[i]}`], { sw: 0.9, sh: 0.26, sizes: [44], w: 384, h: 96 });
  }
  c.colliders.push({ x0: 109.5, x1: 123.5, z0: 41, z1: 42.2, y0: Y, y1: Y + 3.8, on: true });
  c.box(M.paintOrange, 116.75, Y + 1.15, 42.2, 0.32, 0.16, 0.4, 0.3);
  term('rods', 116.5, 46.2, 0, 'console', { story: 'rods', w: 2.0 });
  P.shelf(c, 108.4, 47, H2, { w: 2 });
  P.locker(c, 124.65, 48, -H2, { n: 2 });
  lamp(112, 45, 6, { k: 8 }); lamp(121, 45, 6, { k: 8 });
  P.emergencyLamp(c, 124.95, 3.2, 44, -H2, { k: 2.2 });
  c.scan('rodDrive', 116.5, Y + 1.6, 42.2, 9);
  trig('rodsEnter', [108, 40, 125, 51]);

  /* Relaisraum */
  c.box(M.metalDark, 130, Y + 1.3, 42.6, 3.2, 2.6, 1.1);
  c.colliders.push({ x0: 128.3, x1: 131.7, z0: 42, z1: 43.2, y0: Y, y1: Y + 2.6, on: true });
  handles.relayMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xff3030, emissiveIntensity: 2.4 });
  for (let r = 0; r < 4; r++) for (let k = 0; k < 9; k++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.02), handles.relayMat);
    m.position.set(128.7 + k * 0.32, Y + 0.8 + r * 0.42, 43.16);
    c.add(m);
  }
  P.pipeV(c, 131.3, 42.6, 2.6, 4, 0.08, M.paintOrange);
  for (const z of [44.5, 46.5, 48.5]) P.serverRack(c, 126.6, z, H2);
  term('relay', 131.2, 46.6, 0, 'console', { story: 'relay', w: 1.8 });
  P.sign(c, 130, 3.2, 42.05, 0, ['KONSORTIUM', 'Abteilung Tiefsee · Relais 3'], { sw: 2.6, sh: 0.6, fg: '#e8e8e8', bg: '#1a1d22' });
  handles.relayLight = c.light({ x: 130, y: Y + 2.4, z: 44.6, color: 0xff3030, intensity: 3, distance: 7, group: 'always' });
  lamp(130.5, 47.5, 4, { k: 5 });
  c.scan('relayRack', 130, Y + 1.3, 43.2, 9);
  trig('relayEnter', [126, 42, 135, 51]);

  /* Schutzraum */
  P.bed(c, 101.6, 61.4, 0);
  P.bench(c, 99.0, 65, H2);
  P.crate(c, 99, 69, 0.2, { h: 0.7, w: 0.8, d: 0.8 });
  P.crate(c, 104.8, 69.1, -0.1, { h: 1.0 });
  P.papers(c, 102.5, 66.5, 9, 2.2);
  c.box(M.metalDark, 98.12, Y + 1.6, 63, 0.12, 0.5, 0.35, 0);
  c.box(M.ledGreen, 98.2, Y + 1.72, 63, 0.02, 0.06, 0.1, 0, false);
  note('shelterWall', 98.06, 1.7, 67.2, H2, { label: 'Kritzeleien lesen', paper: true });
  specs.push({ type: 'npc', id: 'adeyemi', floor: F, x: 99.2, z: 65, rot: H2, pose: 'sit', talk: 'talkAdeyemi', prompt: 'Mit Adeyemi sprechen', scan: 'adeyemi', suit: 0x8a6a3a, skin: 0x5a3a28, hair: 0x15100c });
  lamp(102, 65, 4, { k: 5, color: 0xffd8a8 });
  trig('shelterEnter', [98, 60, 107, 71]);

  return handles;
}
