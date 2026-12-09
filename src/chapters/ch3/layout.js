// Kapitel 3 · Lost Personnel – Wohnmodul Thetis (Ebene 3) und die Transferröhre am Mondbecken.
import * as THREE from 'three';
import { Grid, T, isInteriorType } from '../../world/grid.js';
import * as P from '../../world/props.js';

export const HAB_Y = -12;

export const ZONES3 = [
  { id: 'tdock', name: 'Wohnmodul · Transferstation', style: 'ind', floor: 'grate', h: 4, hab: true },
  { id: 'hcorr', name: 'Wohnmodul · Hauptgang', style: 'std', h: 4, hab: true },
  { id: 'mess', name: 'Messe', style: 'office', floor: 'office', h: 4, hab: true },
  { id: 'med', name: 'Krankenstation', style: 'lab', floor: 'lab', h: 4, hab: true },
  { id: 'quarters', name: 'Kojenring', style: 'office', floor: 'office', h: 4, hab: true },
  { id: 'wrenCabin', name: 'Kabine Wren', style: 'office', floor: 'office', h: 4, hab: true },
  { id: 'rec', name: 'Freizeitraum', style: 'office', floor: 'office', h: 4, hab: true },
  { id: 'radio', name: 'Funkraum', style: 'std', h: 4, hab: true },
  { id: 'cold', name: 'Kühlraum', style: 'lab', floor: 'lab', h: 4, hab: true, cold: true },
  { id: 'tech', name: 'Technikschacht (geflutet)', style: 'ind', floor: 'grate', h: 5, hab: true, flooded: true },
  { id: 'pods', name: 'Rettungskapsel-Hangar', style: 'ind', floor: 'grate', h: 7, hab: true },
];

/** Transferröhre: gleiche Zellen im Mondbecken (Ebene 2) und in der Transferstation (Ebene 3). */
export const TUBE = { x: 99, z: 102, x0: 97, x1: 101, z0: 100, z1: 104 };
export const MAP_VIEW3 = [52, 74, 142, 124];
export const CREW_IDS = ['okafor', 'larsen', 'mbeki', 'brandt', 'castell'];
export const PODS_AT = { x: 65, z: 111 };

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

/** Transferkapsel-Zellen im Mondbecken setzen (vor dem Bau von Ebene 2 aufrufen). */
export function addTube(g2) {
  for (let z = TUBE.z0; z < TUBE.z1; z++) for (let x = TUBE.x0; x < TUBE.x1; x++) g2.set(x, z, T.LIFT);
}

export function buildFloor3(W, H, Z, zones) {
  const g = new Grid(W, H, HAB_Y, T.VOID);
  const R = (x0, z0, x1, z1, zone, type = T.FLOOR) => g.room(x0, z0, x1, z1, Z[zone], type);
  R(94, 98, 103, 106, 'tdock');
  R(74, 94, 125, 96, 'hcorr');
  R(74, 80, 88, 92, 'mess');
  R(90, 82, 102, 92, 'med');
  R(104, 82, 118, 92, 'quarters');
  R(120, 84, 125, 91, 'wrenCabin');
  R(60, 92, 72, 102, 'rec');
  R(127, 93, 135, 101, 'radio');
  R(106, 98, 116, 106, 'cold');
  R(76, 98, 88, 108, 'tech', T.WATER);
  R(58, 104, 72, 118, 'pods');
  for (let z = TUBE.z0; z < TUBE.z1; z++) for (let x = TUBE.x0; x < TUBE.x1; x++) g.set(x, z, T.LIFT);
  const d = (...a) => doorCells(g, zones, ...a);
  const doors = [
    d('h_tdock', 98, 97, 99, 97),
    d('h_mess', 80, 93, 81, 93),
    d('h_med', 95, 93, 96, 93),
    d('h_quarters', 110, 93, 111, 93),
    d('h_wren', 119, 88, 119, 89, { lock: 'hab', flag: 'habDoors', lockText: 'Verriegelt. Die Türen im Kojenring hängen an der Notstromverteilung.' }),
    d('h_rec', 73, 94, 73, 95),
    d('h_radio', 126, 94, 126, 95),
    d('h_cold', 110, 97, 111, 97),
    d('h_tech', 81, 97, 82, 97),
    d('h_pods', 65, 103, 66, 103, { lock: 'story', flag: 'podsOpen', label: 'Hangar', lockText: 'Hangar verriegelt. Startsequenz läuft, Zugang nur mit Freigabe.' }),
  ];
  // Fenster zur Tiefsee
  for (let z = 94; z <= 100; z++) g.set(59, z, T.GLASS);
  for (let x = 77; x <= 85; x++) g.set(x, 79, T.GLASS);
  for (let z = 95; z <= 99; z++) g.set(136, z, T.GLASS);
  for (let x = 61; x <= 69; x++) g.set(x, 119, T.GLASS);
  return { g, doors };
}

/** Requisiten der Transferstation im Mondbecken (Ebene 2) und das Tauchboot. */
export function populateDeck3(c, specs) {
  const M = c.M, Y = c.y0, PI = Math.PI;
  for (const [x, z] of [[97.1, 100.1], [100.9, 100.1], [97.1, 103.9]]) P.pipeV(c, x, z, 0, 4, 0.1, M.paintYellow);
  c.box(M.hazard, 99, Y + 0.012, 99.95, 4, 0.02, 0.12, 0, false);
  c.box(M.hazard, 96.95, Y + 0.012, 102, 0.12, 0.02, 4, 0, false);
  c.box(M.metalDark, 99, Y + 3.9, 102, 4.2, 0.25, 4.2, 0, false);
  P.pipe(c, 101.6, 99, 101.6, 105, 3.2, 0.35, M.paintBlue);
  P.sign(c, 101.95, 4.4, 102, -PI / 2, ['TRANSFERRÖHRE', 'Wohnmodul Thetis'], { sw: 2.2, sh: 0.6 });
  specs.push({ type: 'lift', id: 'tube', floor: 2, floors: [2, 3], x: TUBE.x, z: TUBE.z, rect: [TUBE.x0, TUBE.z0, TUBE.x1, TUBE.z1], panel: { x: 100.55, z: 103.55 }, need: 'tubeOpen', prompts: ['Transferkapsel: zum Wohnmodul', 'Transferkapsel: zurück zum Mondbecken'], names: ['Transferröhre · Mondbecken, Dock 1', 'Transferröhre · Wohnmodul Thetis, −12 m'], locked: 'Die Transferkapsel reagiert nicht. Die Röhre ist geflutet.', lockedPrompt: 'Transferkapsel untersuchen', lockEvent: 'tubeLocked' });
  specs.push({ type: 'nereus', id: 'nereus', floor: 2, x: 87, y: Y - 0.5, z: 102, focus: { x: 88.3, y: Y + 1.0, z: 96.85 } });
}

/** Requisiten, Lichter und Objekte des Wohnmoduls. Gibt Griffe für Effekte zurück. */
export function populate3(c, specs) {
  const M = c.M, PI = Math.PI, H2 = PI / 2, Y = HAB_Y, F = 3;
  const term = (id, x, z, rot, kind, extra = {}) => specs.push({ type: 'terminal', id, floor: F, x, z, rot, kind, ...extra });
  const note = (id, x, y, z, rot, extra = {}) => specs.push({ type: 'note', id, floor: F, x, y, z, rot, ...extra });
  const pick = (id, item, x, y, z) => specs.push({ type: 'pickup', id, item, floor: F, x, y: Y + y, z });
  const trig = (id, rect, event = id) => specs.push({ type: 'trigger', id, floor: F, rect, once: true, event });
  const crew = (id, name, x, z, rot, o = {}) => specs.push({ type: 'crew', id, name, floor: F, x, z, rot, ...o });
  const lamp = (x, z, h, o = {}) => P.ceilingLamp(c, x, z, h, 'hab', { k: 7, dist: 10, ...o });
  const handles = { pods: [], podLights: [] };

  /* Transferstation */
  for (const [x, z] of [[97.1, 100.1], [100.9, 100.1], [97.1, 103.9]]) P.pipeV(c, x, z, 0, 4, 0.1, M.paintYellow);
  c.box(M.hazard, 99, Y + 0.012, 104.05, 4, 0.02, 0.12, 0, false);
  P.sign(c, 99, 3.2, 98.05, 0, ['WOHNMODUL THETIS', 'Transferröhre · Dock 1'], { sw: 2.6, sh: 0.7 });
  P.crate(c, 95, 105.5, 0.2, { h: 0.9 }); P.crate(c, 102.6, 99.2, -0.1, { h: 1.2, mat: M.paintOrange });
  P.locker(c, 103.65, 104, -H2, { n: 2 });
  lamp(99, 99.5, 4); P.emergencyLamp(c, 94.05, 3.0, 102, H2, { k: 2.4 });
  trig('habArrive', [94, 98, 104, 107]);

  /* Hauptgang */
  P.pipe(c, 74, 94.3, 126, 94.3, 3.5, 0.16);
  P.cableTray(c, 74, 95.5, 126, 95.5, 3.75);
  for (const x of [78, 88, 98, 108, 118]) lamp(x, 95.5, 4, { k: 6, flicker: x === 108 ? 0.5 : 0 });
  for (const x of [84, 104, 122]) P.emergencyLamp(c, x, 3.0, 96.95, PI, { k: 2.4 });
  P.sign(c, 80.5, 3.25, 94.05, 0, ['MESSE'], { sw: 1.4, sh: 0.4, sizes: [36] });
  P.sign(c, 95.5, 3.25, 94.05, 0, ['KRANKENSTATION'], { sw: 2.0, sh: 0.4, sizes: [32] });
  P.sign(c, 110.5, 3.25, 94.05, 0, ['KOJENRING'], { sw: 1.6, sh: 0.4, sizes: [36] });
  P.sign(c, 81.5, 3.25, 96.95, PI, ['TECHNIK'], { sw: 1.4, sh: 0.4, sizes: [36], fg: '#ffd27a' });
  P.sign(c, 110.5, 3.25, 96.95, PI, ['KÜHLRAUM'], { sw: 1.6, sh: 0.4, sizes: [36] });
  P.sign(c, 125.95, 3.25, 95, -H2, ['FUNKRAUM'], { sw: 1.5, sh: 0.4, sizes: [36] });
  P.sign(c, 74.05, 3.25, 95, H2, ['FREIZEIT · HANGAR'], { sw: 2.0, sh: 0.4, sizes: [32] });
  P.crate(c, 124.5, 96.4, 0.3, { h: 0.7, w: 0.8, d: 0.8 });
  crew('brandt', 'K. Brandt', 77, 95, H2, { path: [[76.5, 95], [123.5, 95]], bounds: [74.4, 94.4, 125.6, 96.6], suit: 0x47606e, hair: 0x6b4a2a });

  /* Messe */
  for (const [x, z] of [[77.5, 84], [84.5, 84], [77.5, 89], [84.5, 89]]) {
    P.desk(c, x, z, 0, { w: 2.6, d: 1.2, monitor: false, mat: M.wood });
    for (const [dx, dz, r] of [[-0.7, 0.95, PI], [0.7, 0.95, PI], [-0.7, -0.95, 0], [0.7, -0.95, 0]]) if (!(x === 84.5 && z === 89 && dz > 0 && dx < 0)) P.chair(c, x + dx, z + dz, r);
  }
  P.chair(c, 83.4, 90.6, 2.4, true);
  P.vending(c, 87.4, 81.2, -H2); P.coffee(c, 74.6, 81.5, H2);
  P.whiteboard(c, 80.5, 1.9, 92.94, PI, ['SPEISEPLAN · TAG 419', 'Geburtstagskuchen für Okafor!']);
  note('menuBoard', 78.2, 1.5, 92.94, PI, { label: 'Speiseplan lesen', paper: true });
  P.desk(c, 87.2, 87.5, -H2, { w: 1.4, monitor: false });
  term('messTerm', 87.25, 87.5, -H2, 'desk', { story: 'messTerm', y: 0.77 });
  P.papers(c, 80, 86.5, 6, 2);
  lamp(78, 84, 4, { k: 6 }); lamp(84, 89, 4, { k: 6 });
  P.emergencyLamp(c, 73.95 + 0.1, 3.0, 86, H2, { k: 2.2 });
  crew('okafor', 'P. Okafor', 77.5 + 0.7, 89.95, PI, { pose: 'sit', suit: 0x55607a, skin: 0x4a2e22, hair: 0x0e0b0a });
  trig('messEnter', [74, 80, 89, 92.9]);

  /* Krankenstation */
  for (const z of [84.5, 87.5, 90.5]) P.bed(c, 101.3, z, -H2);
  P.console_(c, 95.5, 82.7, 0, { screen2: 'wave' });
  term('medLab', 93, 82.7, 0, 'console', { story: 'medLab', w: 1.8 });
  P.shelf(c, 90.4, 87, H2, { jars: true, w: 2 });
  P.tank(c, 91, 91.2, { color: 0x9ff0ff, k: 2 });
  P.monitorWall(c, 98.5, 2.2, 82.0, 0, 2.2, 1.2);
  lamp(94, 86, 4, { k: 7 }); lamp(99, 89, 4, { k: 6 });
  P.emergencyLamp(c, 102.95, 3.0, 84, -H2, { k: 2.2 });
  crew('larsen', 'A. Larsen', 98.5, 83.4, PI, { suit: 0x6a5a4a, skin: 0xd9ab92, hair: 0xd8c08a, female: true });
  pick('med7', 'medkit', 90.8, 1.05, 86.4);
  trig('medEnter', [90, 82, 103, 92.9]);

  /* Kojenring */
  for (const x of [105.5, 109, 112.5, 116]) { P.bed(c, x, 82.9, 0); P.bed(c, x, 91.2, PI); }
  for (const x of [107.2, 110.8, 114.3]) { c.box(M.metalDark, x, Y + 1.2, 83.2, 0.06, 2.4, 2.4, 0); c.box(M.metalDark, x, Y + 1.2, 90.9, 0.06, 2.4, 2.4, 0); }
  P.locker(c, 117.65, 87, -H2, { n: 3, mat: M.paintOrange });
  P.papers(c, 111, 87, 7, 3);
  lamp(108, 87, 4, { k: 6 }); lamp(115, 87, 4, { k: 6, flicker: 0.3 });
  P.emergencyLamp(c, 103.95 + 0.1, 3.0, 87, H2, { k: 2.2 });
  P.sign(c, 118.95, 3.0, 88.5, -H2, ['KABINE WREN'], { sw: 1.6, sh: 0.4, sizes: [32] });
  crew('castell', 'Dr. I. Castell', 106, 86.9, H2, { path: [[106, 86.9], [116.3, 86.9], [116.3, 88.3], [106, 88.3]], bounds: [104.4, 84.5, 116.9, 89.6], suit: 0xd8dde0, skin: 0x9a7058, hair: 0x1a1410, female: true });
  trig('quartersEnter', [104, 82, 119, 92.9]);

  /* Kabine Wren */
  P.bed(c, 124.9, 85.6, 0);
  P.desk(c, 121.6, 84.6, 0, { w: 1.6, monitor: false, mat: M.wood });
  note('wrenDiary', 121.4, 0.79, 84.8, 0, { label: 'Tagebuch lesen', paper: true });
  // An der Westwand neben der Tür (die Tür liegt bei z 88–90, dort würde das Foto bei offener Tür schweben)
  note('milaPhoto', 120.06, 1.6, 91.0, H2, { label: 'Foto ansehen', paper: true });
  P.whiteboard(c, 123, 1.9, 91.94, PI, ['3 · 4 · 1 · 2 · 8', 'damit es da unten nicht so dunkel ist']);
  P.locker(c, 125.65, 90.4, -H2, { n: 1 });
  P.chair(c, 121.6, 85.8, PI);
  lamp(122.8, 88, 4, { k: 5 });

  /* Freizeitraum */
  P.sofa(c, 66, 96.2, 0); P.sofa(c, 66, 100.6, PI);
  P.monitorWall(c, 72.95, 2.2, 98.5, -H2, 3.2, 1.8);
  P.planter(c, 71.4, 92.6); P.planter(c, 60.6, 101.4);
  P.bench(c, 62.5, 92.7, 0);
  lamp(66, 95, 4, { k: 6 }); lamp(66, 100, 4, { k: 6 });
  P.emergencyLamp(c, 66, 3.0, 91.95 + 0.1, 0, { k: 2.2 });
  crew('mbeki', 'S. Mbeki', 60.9, 97.2, -H2, { suit: 0x5d6b52, skin: 0x5a3a2a, hair: 0x120d0b, female: true });
  c.scan('habWindow', 59.2, Y + 1.8, 97, 9, { glass: true });
  P.sign(c, 65.5, 3.0, 102.95, PI, ['RETTUNGSKAPSELN'], { sw: 2.0, sh: 0.4, sizes: [32], fg: '#ffd27a' });
  trig('recEnter', [60, 92, 73, 103]);

  /* Funkraum */
  P.console_(c, 133.5, 93.7, 0);
  term('radio', 130.5, 93.7, 0, 'console', { story: 'radio', w: 2.0 });
  for (const z of [97.5, 99.5]) P.serverRack(c, 127.6, z, H2);
  P.desk(c, 132.5, 100.4, PI, { w: 1.8, clutter: true });
  P.chair(c, 130.5, 95, PI);
  lamp(131, 97, 4, { k: 6 });
  P.emergencyLamp(c, 135.95, 3.2, 100.5, -H2, { k: 2.2 });

  /* Kühlraum */
  for (let i = 0; i < 9; i++) {
    const x = 107 + i * 1.1;
    c.box(M.metal, x, Y + 2.25, 98.4, 0.04, 0.04, 0.4, 0, false);
    c.box(M.paintOrange, x, Y + 1.45, 98.5, 0.5, 1.4, 0.3, 0);
    c.box(M.metalDark, x, Y + 2.05, 98.5, 0.28, 0.28, 0.28, 0);
  }
  P.shelf(c, 115.6, 103, -H2, { w: 2.2 }); P.shelf(c, 106.4, 104, H2, { w: 2 });
  pick('battery', 'battery', 115.4, 1.05, 102.4);
  note('batteryNote', 116.94, 1.5, 100.6, -H2, { label: 'Lagerzettel lesen', paper: true });
  for (let i = 0; i < 14; i++) c.box(M.paintWhite, 106.2 + (i * 3.7) % 10.4, Y + 0.02, 99 + (i * 2.3) % 7.8, 0.6 + (i % 3) * 0.3, 0.03, 0.5, i, false);
  lamp(111, 102, 4, { k: 7, color: 0xcfe8ff });
  c.light({ x: 111, y: Y + 1.2, z: 104, color: 0x9fd8ff, intensity: 1.6, distance: 7, group: 'always' });
  c.scan('coldSuits', 111, Y + 1.5, 98.6, 9);
  trig('coldEnter', [106, 98, 117, 107]);

  /* Technikschacht */
  for (const [x, z] of [[78, 100], [86, 100], [78, 106]]) P.pump(c, x, z, { r: 0.8, h: 2.6, mat: M.paintBlue });
  P.pipe(c, 76, 102.5, 89, 102.5, 4.2, 0.3);
  P.pipeV(c, 84, 107, 0, 5, 0.18);
  c.box(M.metalDark, 82, Y + 0.25, 107.3, 3.2, 0.5, 1.4);
  c.colliders.push({ x0: 80.4, x1: 83.6, z0: 106.6, z1: 108, y0: Y, y1: Y + 0.5, on: true, walk: true });
  term('habPower', 82, 107.65, PI, 'console', { story: 'habPower', w: 1.8, y0: 0.5 });
  P.sign(c, 82, 3.4, 108.95, PI, ['NOTSTROMVERTEILUNG', 'Wohnmodul Thetis'], { sw: 2.4, sh: 0.6, fg: '#ffd27a' });
  P.emergencyLamp(c, 76.05, 3.2, 104, H2, { k: 3, flicker: 0.4 }); P.emergencyLamp(c, 88.95, 3.2, 100, -H2, { k: 2.6 });
  lamp(82, 103, 5, { k: 6 });
  trig('techEnter', [76, 98, 89, 109]);

  /* Rettungskapsel-Hangar */
  const podMat = new THREE.MeshStandardMaterial({ color: 0xd8641c, roughness: 0.5, metalness: 0.3 });
  const winMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x5ff7e8, emissiveIntensity: 1.2 });
  const holeMat = new THREE.MeshBasicMaterial({ color: 0x010203 });
  const ringGeo = new THREE.TorusGeometry(1.5, 0.09, 8, 32);
  handles.winMat = winMat;
  for (const [i, x] of [[0, 61], [1, 65], [2, 69]]) {
    const g = new THREE.Group();
    g.position.set(x, Y, 116);
    const body = new THREE.Mesh(new THREE.SphereGeometry(1.25, 24, 16), podMat);
    body.scale.set(1, 1.15, 1); body.position.y = 1.5; body.castShadow = true; g.add(body);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.27, 0.07, 8, 32), M.metalDark);
    ring.rotation.x = PI / 2; ring.position.y = 1.5; g.add(ring);
    const win = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8), winMat);
    win.scale.set(1, 1, 0.3); win.position.set(0, 1.9, -1.2); g.add(win);
    const hatch = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.2, 0.1), M.metalDark);
    hatch.position.set(0, 1.3, -1.28); g.add(hatch);
    c.add(g);
    handles.pods.push(g);
    c.box(M.metalDark, x, Y + 0.15, 116, 3, 0.3, 3, 0);
    c.box(M.hazard, x, Y + 0.31, 114.3, 3, 0.02, 0.15, 0, false);
    P.sign(c, x, 4.6, 118.95, PI, [`KAPSEL ${i + 1}`], { sw: 1.4, sh: 0.4, sizes: [36] });
    c.circle(x, 116, 1.35, 3);
    // Startschacht in der Decke
    const hole = new THREE.Mesh(new THREE.CircleGeometry(1.45, 32), holeMat);
    hole.rotation.x = PI / 2; hole.position.set(x, Y + 6.97, 116);
    c.add(hole);
    c.geo(ringGeo, M.paintYellow, x, Y + 6.93, 116, 1, 1, 1, 0, PI / 2, 0, false);
  }
  P.console_(c, 59.4, 108, H2);
  note('podManual', 58.06, 1.5, 106, H2, { label: 'Notfallkarte lesen', paper: true });
  P.railing(c, 59, 113.6, 71.5, 113.6);
  for (const [x, z] of [[62, 108], [69, 108]]) handles.podLights.push(c.light({ x, y: Y + 6.2, z, color: 0xffb070, intensity: 6, distance: 13, group: 'always', flicker: 0.1 }));
  c.light({ x: 69, y: Y + 3, z: 115, color: 0x5ff7e8, intensity: 3, distance: 7, group: 'always' });
  P.emergencyLamp(c, 72.95, 3.6, 110, -H2, { k: 2.6 });
  c.scan('pods', 69, Y + 1.6, 116, 12);
  crew('wren', 'T. Wren', 68.6, 112.4, 0, { wren: true, suit: 0x3d4e58, skin: 0xc79a82, hair: 0x5a3f28 });
  trig('podsEnter', [58, 104, 73, 119]);

  return handles;
}
