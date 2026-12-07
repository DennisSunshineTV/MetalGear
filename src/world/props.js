// Requisiten-Fabrik: Möbel, Technik, Außenanlagen und Höhlenobjekte aus einfachen Grundkörpern.
import * as THREE from 'three';
import { boxAt, makeBeam } from './builder.js';
import { makeSignTexture, makeTextTexture } from '../core/textures.js';
import { mulberry32 } from '../core/engine.js';

const G = {
  box: new THREE.BoxGeometry(1, 1, 1),
  cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 18),
  cyl8: new THREE.CylinderGeometry(0.5, 0.5, 1, 8),
  cyl6: new THREE.CylinderGeometry(0.5, 0.5, 1, 6),
  cone: new THREE.ConeGeometry(0.5, 1, 10),
  sphere: new THREE.SphereGeometry(0.5, 18, 12),
  hemi: new THREE.SphereGeometry(0.5, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2),
  torus: new THREE.TorusGeometry(0.5, 0.06, 8, 28),
};
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3();

let screenMats = null;
function decoScreens(M) {
  if (screenMats) return screenMats;
  const mk = (draw) => {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 160;
    const g = c.getContext('2d');
    g.fillStyle = '#02080a'; g.fillRect(0, 0, 256, 160);
    draw(g);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 1.1, roughness: 0.62 });
  };
  const r = mulberry32(4);
  screenMats = {
    ui: mk((g) => {
      g.fillStyle = '#3de6d6';
      for (let i = 0; i < 9; i++) { g.globalAlpha = 0.5 + r() * 0.5; g.fillRect(14, 14 + i * 15, 40 + r() * 120, 6); }
      g.globalAlpha = 1; g.strokeStyle = '#3de6d6'; g.strokeRect(180, 16, 60, 60);
      g.fillRect(186, 60 - 30 * r(), 10, 30); g.fillRect(202, 60 - 30 * r(), 10, 30); g.fillRect(218, 60 - 30 * r(), 10, 30);
    }),
    wave: mk((g) => {
      g.strokeStyle = '#59f2ff'; g.lineWidth = 2; g.beginPath();
      for (let x = 0; x < 256; x++) { const y = 80 + Math.sin(x * 0.11) * 22 * Math.sin(x * 0.013) + Math.sin(x * 0.53) * 6; x ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke(); g.fillStyle = '#59f2ff'; g.font = '14px monospace'; g.fillText('7.30 s', 12, 22);
    }),
    warn: mk((g) => {
      g.fillStyle = '#ff4836'; g.font = 'bold 26px sans-serif'; g.fillText('WARNUNG', 60, 70);
      g.font = '14px monospace'; g.fillText('SYSTEMFEHLER 0x7F3', 60, 100);
    }),
    off: M.screenOff,
  };
  return screenMats;
}

export class PropCtx {
  constructor(o) {
    Object.assign(this, o);
    this.y0 = o.baseY || 0;
    this.r = mulberry32(o.seed || 21);
    this.screens = decoScreens(o.M);
  }
  L(x, z, rot, lx, lz) { const c = Math.cos(rot), s = Math.sin(rot); return [x + lx * c + lz * s, z - lx * s + lz * c]; }
  geo(geometry, mat, x, y, z, sx = 1, sy = 1, sz = 1, ry = 0, rx = 0, rz = 0, shadow = true) {
    _e.set(rx, ry, rz, 'YXZ');
    _q.setFromEuler(_e);
    _m.compose(_p.set(x, y, z), _q, _s.set(sx, sy, sz));
    this.batcher.addGeo(geometry, _m, mat, shadow);
  }
  box(mat, x, y, z, sx, sy, sz, ry = 0, shadow = true) { boxAt(this.batcher, mat, x, y, z, sx, sy, sz, ry, shadow); }
  /** Box in Prop-Koordinaten (lx, ly, lz relativ zu x, y0, z mit Drehung rot). */
  lbox(mat, x, z, rot, lx, ly, lz, sx, sy, sz, shadow = true) {
    const [wx, wz] = this.L(x, z, rot, lx, lz);
    this.box(mat, wx, this.y0 + ly, wz, sx, sy, sz, rot, shadow);
  }
  lgeo(geometry, mat, x, z, rot, lx, ly, lz, sx, sy, sz, rx = 0, rz = 0, shadow = true) {
    const [wx, wz] = this.L(x, z, rot, lx, lz);
    this.geo(geometry, mat, wx, this.y0 + ly, wz, sx, sy, sz, rot, rx, rz, shadow);
  }
  collide(cx, cz, w, d, rot, h, o = {}) {
    const q = Math.abs(Math.sin(rot)) > 0.7;
    const hw = (q ? d : w) / 2, hd = (q ? w : d) / 2;
    const b = { x0: cx - hw, x1: cx + hw, z0: cz - hd, z1: cz + hd, y0: this.y0 + (o.y0 || 0), y1: this.y0 + h, on: true, walk: o.walk };
    this.colliders.push(b);
    if (o.blocks || h >= 1.5) this.blockers.push(b);
    return b;
  }
  circle(x, z, r, h = 3, y0 = 0) { const c = { x, z, r, y0: this.y0 + y0, y1: this.y0 + h }; this.circles.push(c); return c; }
  light(o) { return this.pool.add({ floor: this.floor, ...o }); }
  add(obj) { this.parent.add(obj); return obj; }
  scan(id, x, y, z, range = 12, extra = {}) { this.scans.push({ id, pos: new THREE.Vector3(x, y, z), floor: this.floor, range, ...extra }); }
}

/* ======================================================= Innenraum */
export function desk(c, x, z, rot = 0, o = {}) {
  const w = o.w || 1.6, d = o.d || 0.8, M = c.M;
  c.lbox(o.mat || M.metalLight, x, z, rot, 0, 0.74, 0, w, 0.05, d);
  c.lbox(M.metalDark, x, z, rot, -w / 2 + 0.06, 0.37, 0, 0.06, 0.72, d - 0.08);
  c.lbox(M.metalDark, x, z, rot, w / 2 - 0.06, 0.37, 0, 0.06, 0.72, d - 0.08);
  c.lbox(M.metalDark, x, z, rot, 0, 0.5, -d / 2 + 0.05, w - 0.1, 0.4, 0.03);
  if (o.monitor !== false) {
    const sm = c.screens[o.screen || 'ui'];
    c.lbox(M.metalDark, x, z, rot, 0, 0.9, -d / 2 + 0.2, 0.06, 0.25, 0.06);
    c.lbox(M.metalDark, x, z, rot, 0, 1.08, -d / 2 + 0.2, 0.62, 0.4, 0.04);
    c.lbox(sm, x, z, rot, 0, 1.08, -d / 2 + 0.225, 0.56, 0.34, 0.01, false);
    c.lbox(M.metalDark, x, z, rot, 0.1, 0.775, 0.05, 0.42, 0.02, 0.15);
  }
  if (o.clutter) {
    for (let i = 0; i < 3; i++) c.lbox(M.paintWhite, x, z, rot, (c.r() - 0.5) * w * 0.7, 0.77, (c.r() - 0.3) * d * 0.5, 0.21, 0.005, 0.29, false);
  }
  c.collide(x, z, w, d, rot, 0.8);
}

export function chair(c, x, z, rot = 0, tipped = false) {
  const M = c.M;
  if (tipped) {
    c.lgeo(G.box, M.fabric, x, z, rot, 0, 0.25, 0, 0.5, 0.5, 0.08, Math.PI / 2.3, 0);
    c.lgeo(G.cyl8, M.metalDark, x, z, rot, 0, 0.12, 0.3, 0.06, 0.6, 0.06, Math.PI / 2, 0);
    return;
  }
  c.lbox(M.fabric, x, z, rot, 0, 0.48, 0, 0.5, 0.08, 0.5);
  c.lbox(M.fabric, x, z, rot, 0, 0.8, -0.23, 0.48, 0.6, 0.06);
  c.lgeo(G.cyl8, M.metalDark, x, z, rot, 0, 0.24, 0, 0.06, 0.48, 0.06);
  c.lbox(M.metalDark, x, z, rot, 0, 0.03, 0, 0.55, 0.04, 0.08);
  c.lbox(M.metalDark, x, z, rot, 0, 0.03, 0, 0.08, 0.04, 0.55);
}

export function console_(c, x, z, rot = 0, o = {}) {
  const M = c.M, w = o.w || 1.6;
  c.lbox(M.metalDark, x, z, rot, 0, 0.45, 0, w, 0.9, 0.7);
  c.lgeo(G.box, M.metal, x, z, rot, 0, 0.98, 0.08, w, 0.06, 0.62, -0.45, 0);
  c.lgeo(G.box, c.screens[o.screen || 'ui'], x, z, rot, 0, 1.0, 0.06, w * 0.8, 0.02, 0.4, -0.45, 0, false);
  for (let i = 0; i < 6; i++) {
    c.lbox(i % 3 === 0 ? M.ledRed : i % 3 === 1 ? M.ledGreen : M.ledBlue, x, z, rot, -w / 2 + 0.2 + i * 0.12, 0.86, 0.36, 0.05, 0.03, 0.02, false);
  }
  if (o.upright !== false) {
    c.lbox(M.metalDark, x, z, rot, 0, 1.45, -0.28, w * 0.9, 0.85, 0.08);
    c.lbox(c.screens[o.screen2 || 'wave'], x, z, rot, 0, 1.45, -0.235, w * 0.8, 0.7, 0.01, false);
  }
  c.collide(x, z, w, 0.75, rot, 1.0);
}

export function crate(c, x, z, rot = 0, o = {}) {
  const M = c.M, w = o.w || 1.1, h = o.h || 1.0, d = o.d || 1.1, y = o.y || 0;
  const mat = o.mat || M.paintBlue;
  c.lbox(mat, x, z, rot, 0, y + h / 2, 0, w, h, d);
  c.lbox(M.metalDark, x, z, rot, 0, y + 0.06, 0, w + 0.04, 0.12, d + 0.04);
  c.lbox(M.metalDark, x, z, rot, 0, y + h - 0.06, 0, w + 0.04, 0.12, d + 0.04);
  if (o.stripe !== false) c.lbox(M.hazard, x, z, rot, 0, y + h * 0.55, d / 2 + 0.005, w * 0.9, 0.14, 0.01, false);
  if (o.collide !== false) c.collide(x, z, w, d, rot, y + h, { blocks: y + h >= 1.4 });
}

export function locker(c, x, z, rot = 0, o = {}) {
  const M = c.M, n = o.n || 1;
  for (let i = 0; i < n; i++) {
    const lx = (i - (n - 1) / 2) * 0.62;
    c.lbox(o.mat || M.paintBlue, x, z, rot, lx, 1.0, 0, 0.6, 2.0, 0.5);
    for (let k = 0; k < 4; k++) c.lbox(M.metalDark, x, z, rot, lx, 1.6 + k * 0.06, 0.255, 0.3, 0.02, 0.01, false);
    c.lbox(M.metalLight, x, z, rot, lx + 0.2, 1.0, 0.26, 0.03, 0.15, 0.02, false);
  }
  c.collide(x, z, 0.62 * n, 0.5, rot, 2.0, { blocks: true });
}

export function shelf(c, x, z, rot = 0, o = {}) {
  const M = c.M, w = o.w || 2, h = o.h || 2.2, d = 0.5;
  for (const sx of [-w / 2, w / 2]) for (const sz of [-d / 2, d / 2]) c.lbox(M.metalDark, x, z, rot, sx, h / 2, sz, 0.05, h, 0.05);
  for (let i = 0; i < 4; i++) {
    const y = 0.25 + i * (h - 0.3) / 3;
    c.lbox(M.metal, x, z, rot, 0, y, 0, w, 0.04, d);
    let px = -w / 2 + 0.15;
    while (px < w / 2 - 0.25) {
      const bw = 0.15 + c.r() * 0.35, bh = 0.12 + c.r() * 0.3;
      if (c.r() > 0.25) {
        const kind = o.jars ? (c.r() > 0.5 ? c.M.specimen : M.glassDark) : [M.paintWhite, M.paintBlue, M.metalLight, M.rust][Math.floor(c.r() * 4)];
        if (o.jars) c.lgeo(G.cyl8, kind, x, z, rot, px + bw / 2, y + 0.02 + bh / 2, 0, bw * 0.7, bh, bw * 0.7, 0, 0, false);
        else c.lbox(kind, x, z, rot, px + bw / 2, y + 0.02 + bh / 2, (c.r() - 0.5) * 0.15, bw, bh, 0.3 + c.r() * 0.12, false);
      }
      px += bw + 0.04;
    }
  }
  c.collide(x, z, w, d, rot, h, { blocks: true });
}

export function tank(c, x, z, o = {}) {
  const M = c.M, r = o.r || 0.55, h = o.h || 2.4;
  c.geo(G.cyl, M.metalDark, x, c.y0 + 0.2, z, r * 2.3, 0.4, r * 2.3);
  c.geo(G.cyl, M.specimen, x, c.y0 + 0.4 + h / 2, z, r * 2, h, r * 2, 0, 0, 0, false);
  c.geo(G.cyl, M.metalDark, x, c.y0 + 0.5 + h, z, r * 2.3, 0.3, r * 2.3);
  for (let i = 0; i < 3; i++) c.geo(G.torus, M.metal, x, c.y0 + 0.6 + i * h / 2.4, z, r * 2.05, r * 2.05, r * 2.05, 0, Math.PI / 2);
  // Präparat
  c.geo(G.sphere, M.rubber, x, c.y0 + 0.4 + h * 0.55, z, r * 0.8, r * 1.4, r * 0.7, c.r() * 6, 0.3, 0.2, false);
  c.light({ x, y: c.y0 + 1.6, z, color: o.color || 0x34e0c9, intensity: o.k || 3.5, distance: 5, group: o.group || 'always' });
  c.circle(x, z, r * 1.15, h + 0.6);
}

export function pipe(c, x0, z0, x1, z1, y, r = 0.15, mat) {
  const M = c.M, dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz);
  const rot = Math.atan2(dx, dz);
  c.geo(G.cyl, mat || M.metal, (x0 + x1) / 2, c.y0 + y, (z0 + z1) / 2, r * 2, len, r * 2, rot, Math.PI / 2, 0);
  for (let t = 1; t < len; t += 2.5) {
    c.geo(G.cyl, M.metalDark, x0 + (dx * t) / len, c.y0 + y, z0 + (dz * t) / len, r * 2.6, 0.12, r * 2.6, rot, Math.PI / 2, 0);
  }
}

export function pipeV(c, x, z, y0, y1, r = 0.14, mat) {
  c.geo(G.cyl, mat || c.M.metal, x, c.y0 + (y0 + y1) / 2, z, r * 2, y1 - y0, r * 2);
  c.geo(G.cyl, c.M.metalDark, x, c.y0 + y0 + 0.4, z, r * 2.6, 0.12, r * 2.6);
}

export function column(c, x, z, r = 0.45, h = 6, o = {}) {
  const M = c.M;
  c.geo(G.cyl, o.mat || M.metal, x, c.y0 + h / 2, z, r * 2, h, r * 2);
  c.geo(G.cyl, M.metalDark, x, c.y0 + 0.2, z, r * 2.5, 0.4, r * 2.5);
  c.geo(G.cyl, M.metalDark, x, c.y0 + h - 0.2, z, r * 2.5, 0.4, r * 2.5);
  if (o.strip !== false) c.geo(G.cyl, M.lampTeal, x, c.y0 + 1.5, z, r * 2.08, 0.06, r * 2.08, 0, 0, 0, false);
  c.circle(x, z, r * 1.15, h);
}

export function bench(c, x, z, rot = 0) {
  const M = c.M;
  c.lbox(M.metalLight, x, z, rot, 0, 0.45, 0, 1.8, 0.06, 0.45);
  c.lbox(M.metalDark, x, z, rot, -0.75, 0.22, 0, 0.08, 0.44, 0.4);
  c.lbox(M.metalDark, x, z, rot, 0.75, 0.22, 0, 0.08, 0.44, 0.4);
  c.collide(x, z, 1.8, 0.45, rot, 0.5, { walk: true });
}

export function planter(c, x, z) {
  const M = c.M;
  c.box(M.metalDark, x, c.y0 + 0.4, z, 0.9, 0.8, 0.9);
  c.box(M.rust, x, c.y0 + 0.81, z, 0.8, 0.02, 0.8);
  for (let i = 0; i < 5; i++) {
    c.geo(G.cyl6, M.wood, x + (c.r() - 0.5) * 0.4, c.y0 + 1.2, z + (c.r() - 0.5) * 0.4, 0.04, 0.8 + c.r() * 0.5, 0.04, c.r() * 6, (c.r() - 0.5) * 0.7, (c.r() - 0.5) * 0.7);
  }
  c.collide(x, z, 0.9, 0.9, 0, 0.8);
}

export function ceilingLamp(c, x, z, h, group = 'main', o = {}) {
  const M = c.M, y = c.y0 + h;
  c.box(M.metalDark, x, y - 0.06, z, o.w || 1.6, 0.1, 0.35, o.rot || 0, false);
  const lampMat = { aux: M.lampAux, deck: M.lampDeck, hab: M.lampHab, core: M.lampCore }[group] || M.lampMain;
  c.box(lampMat, x, y - 0.12, z, (o.w || 1.6) - 0.15, 0.03, 0.25, o.rot || 0, false);
  return c.light({ x, y: y - 0.5, z, color: o.color || 0xdff2ff, intensity: o.k || 9, distance: o.dist || 11, group, flicker: o.flicker || 0 });
}

export function emergencyLamp(c, x, y, z, rot = 0, o = {}) {
  const M = c.M;
  const [wx, wz] = c.L(x, z, rot, 0, 0.08);
  c.box(M.metalDark, wx, c.y0 + y, wz, 0.35, 0.2, 0.16, rot, false);
  c.box(M.lampEmerg, wx, c.y0 + y, wz, 0.28, 0.13, 0.17, rot, false);
  const [lx, lz] = c.L(x, z, rot, 0, 0.6);
  return c.light({ x: lx, y: c.y0 + y - 0.2, z: lz, color: 0xff3a24, intensity: o.k || 3.2, distance: o.dist || 8, group: 'emerg', flicker: o.flicker || 0.15 });
}

export function sign(c, x, y, z, rot, lines, o = {}) {
  const tex = makeSignTexture(lines, o);
  const w = o.sw || 2.4, h = o.sh || 0.6;
  const mat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: o.k || 1.4, roughness: 0.4 });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  const [wx, wz] = c.L(x, z, rot, 0, 0.03);
  mesh.position.set(wx, c.y0 + y, wz);
  mesh.rotation.y = rot;
  c.add(mesh);
  c.box(c.M.metalDark, x, c.y0 + y, z, w + 0.08, h + 0.08, 0.04, rot, false);
  return mesh;
}

export function wallText(c, x, y, z, rot, text, o = {}) {
  const tex = makeTextTexture(text, o);
  const mat = new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.6, metalness: 0.2, color: o.tint || 0xffffff, emissive: o.emissive || 0x000000, emissiveMap: o.emissive ? tex : null, emissiveIntensity: o.k || 0 });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(o.w || 10, (o.w || 10) / 4), mat);
  mesh.position.set(x, c.y0 + y, z);
  mesh.rotation.y = rot;
  c.add(mesh);
  return mesh;
}

export function serverRack(c, x, z, rot = 0) {
  const M = c.M;
  c.lbox(M.metalDark, x, z, rot, 0, 1.0, 0, 0.7, 2.0, 0.9);
  const leds = [M.ledGreen, M.ledBlue, M.ledAmber, M.ledGreen];
  for (let i = 0; i < 12; i++) {
    c.lbox(M.rubber, x, z, rot, 0, 0.25 + i * 0.14, 0.455, 0.6, 0.1, 0.01, false);
    c.lbox(leds[i % 4], x, z, rot, -0.22 + (i % 3) * 0.05, 0.25 + i * 0.14, 0.462, 0.025, 0.025, 0.01, false);
  }
  c.collide(x, z, 0.7, 0.9, rot, 2.0, { blocks: true });
}

export function railing(c, x0, z0, x1, z1, h = 1.05) {
  const M = c.M, dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz), rot = Math.atan2(dx, dz);
  c.geo(G.cyl8, M.paintYellow, (x0 + x1) / 2, c.y0 + h, (z0 + z1) / 2, 0.06, len, 0.06, rot, Math.PI / 2, 0);
  c.geo(G.cyl8, M.paintYellow, (x0 + x1) / 2, c.y0 + h * 0.5, (z0 + z1) / 2, 0.05, len, 0.05, rot, Math.PI / 2, 0);
  for (let t = 0; t <= len + 0.01; t += Math.max(1, len / Math.ceil(len / 1.5))) {
    c.geo(G.cyl8, M.paintYellow, x0 + (dx * t) / len, c.y0 + h / 2, z0 + (dz * t) / len, 0.06, h, 0.06);
  }
  const b = { x0: Math.min(x0, x1) - 0.08, x1: Math.max(x0, x1) + 0.08, z0: Math.min(z0, z1) - 0.08, z1: Math.max(z0, z1) + 0.08, y0: c.y0, y1: c.y0 + h, on: true };
  c.colliders.push(b);
}

export function papers(c, x, z, n = 6, spread = 1.5) {
  for (let i = 0; i < n; i++) {
    c.geo(G.box, c.M.paintWhite, x + (c.r() - 0.5) * spread, c.y0 + 0.006 + i * 0.001, z + (c.r() - 0.5) * spread, 0.21, 0.004, 0.297, c.r() * 6, 0, 0, false);
  }
}

export function bed(c, x, z, rot = 0) {
  const M = c.M;
  c.lbox(M.metalDark, x, z, rot, 0, 0.25, 0, 0.95, 0.5, 2.0);
  c.lbox(M.fabric, x, z, rot, 0, 0.55, 0.05, 0.9, 0.12, 1.85);
  c.lbox(M.paintWhite, x, z, rot, 0, 0.66, -0.75, 0.6, 0.1, 0.35);
  c.collide(x, z, 0.95, 2.0, rot, 0.62);
}

export function sofa(c, x, z, rot = 0) {
  const M = c.M;
  c.lbox(M.fabric, x, z, rot, 0, 0.25, 0, 2.0, 0.5, 0.85);
  c.lbox(M.fabric, x, z, rot, 0, 0.65, -0.35, 2.0, 0.6, 0.18);
  c.lbox(M.fabric, x, z, rot, -0.95, 0.45, 0, 0.14, 0.4, 0.85);
  c.lbox(M.fabric, x, z, rot, 0.95, 0.45, 0, 0.14, 0.4, 0.85);
  c.collide(x, z, 2.0, 0.85, rot, 0.55, { walk: true });
}

export function vending(c, x, z, rot = 0) {
  const M = c.M;
  c.lbox(M.paintBlue, x, z, rot, 0, 1.0, 0, 1.0, 2.0, 0.8);
  c.lbox(M.glassDark, x, z, rot, -0.12, 1.2, 0.405, 0.65, 1.2, 0.01, false);
  c.lbox(M.lampTeal, x, z, rot, 0.36, 1.5, 0.41, 0.12, 0.5, 0.01, false);
  c.collide(x, z, 1, 0.8, rot, 2, { blocks: true });
}

export function coffee(c, x, z, rot = 0) {
  const M = c.M;
  c.lbox(M.metalDark, x, z, rot, 0, 0.45, 0, 1.4, 0.9, 0.6);
  c.lbox(M.metalLight, x, z, rot, 0, 0.92, 0, 1.4, 0.04, 0.6);
  c.lbox(M.metal, x, z, rot, -0.3, 1.2, -0.05, 0.35, 0.5, 0.35);
  c.lbox(M.ledRed, x, z, rot, -0.3, 1.32, 0.13, 0.04, 0.04, 0.01, false);
  c.collide(x, z, 1.4, 0.6, rot, 0.95);
}

export function whiteboard(c, x, y, z, rot, lines) {
  const cvs = document.createElement('canvas');
  cvs.width = 512; cvs.height = 256;
  const g = cvs.getContext('2d');
  g.fillStyle = '#d8dcd9'; g.fillRect(0, 0, 512, 256);
  g.strokeStyle = '#2a3a8a'; g.fillStyle = '#25317a'; g.lineWidth = 3;
  g.font = 'italic 30px "Segoe Print", "Comic Sans MS", cursive';
  lines.forEach((t, i) => g.fillText(t, 26, 52 + i * 44));
  g.beginPath();
  for (let i = 0; i < 512; i += 4) g.lineTo(i, 228 + Math.sin(i * 0.09) * 10);
  g.stroke();
  const tex = new THREE.CanvasTexture(cvs);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.1), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 }));
  const [wx, wz] = c.L(x, z, rot, 0, 0.03);
  mesh.position.set(wx, c.y0 + y, wz);
  mesh.rotation.y = rot;
  c.add(mesh);
  c.box(c.M.metalLight, x, c.y0 + y, z, 2.3, 1.2, 0.04, rot, false);
}

export function monitorWall(c, x, y, z, rot, w = 6, h = 2.2) {
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: /* glsl */ `
      uniform float uTime; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
      void main(){
        vec2 g = vec2(5.0, 3.0); vec2 cell = floor(vUv * g); vec2 l = fract(vUv * g);
        float border = step(0.04, l.x) * step(l.x, 0.96) * step(0.06, l.y) * step(l.y, 0.94);
        float id = h(cell);
        float stat = h(floor(l * vec2(160.0, 90.0)) + floor(uTime * 24.0) + id * 13.0);
        vec3 col = vec3(stat) * 0.35;
        if (id > 0.55) {
          float scene = smoothstep(0.2, 0.0, abs(l.y - 0.35 - 0.1 * sin(l.x * 6.0 + id * 9.0))) * 0.4;
          col = mix(vec3(0.02, 0.09, 0.1), vec3(0.2, 0.75, 0.7), scene + stat * 0.15);
        }
        if (id > 0.88) col = vec3(0.6, 0.05, 0.04) * (0.6 + 0.4 * step(0.5, fract(uTime * 0.8 + id)));
        col *= 0.85 + 0.15 * sin(l.y * 300.0 + uTime * 10.0);
        gl_FragColor = vec4(col * border * 1.3, 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  const [wx, wz] = c.L(x, z, rot, 0, 0.06);
  mesh.position.set(wx, c.y0 + y, wz);
  mesh.rotation.y = rot;
  c.add(mesh);
  c.box(c.M.metalDark, x, c.y0 + y, z, w + 0.2, h + 0.2, 0.1, rot, false);
  c.anim.push((t) => { mat.uniforms.uTime.value = t; });
  c.light({ x: wx + Math.sin(rot) * 1.2, y: c.y0 + y, z: wz + Math.cos(rot) * 1.2, color: 0x5fd6e0, intensity: 2.2, distance: 6, group: 'always', flicker: 0.4 });
}

export function hologram(c, x, z, rooms) {
  const grp = new THREE.Group();
  grp.position.set(x, c.y0, z);
  const M = c.M;
  c.geo(G.cyl, M.metalDark, x, c.y0 + 0.45, z, 2.6, 0.9, 2.6);
  c.geo(G.cyl, M.lampTeal, x, c.y0 + 0.91, z, 2.2, 0.02, 2.2, 0, 0, 0, false);
  c.circle(x, z, 1.35, 0.95);
  const mat = new THREE.LineBasicMaterial({ color: 0x46f0e0, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false });
  const model = new THREE.Group();
  const s = 1 / 48;
  let cx = 0, cz = 0, n = 0;
  for (const r of rooms) { cx += (r[0] + r[2] + 1) / 2; cz += (r[1] + r[3] + 1) / 2; n++; }
  cx /= n; cz /= n;
  for (const r of rooms) {
    const w = r[2] - r[0] + 1, d = r[3] - r[1] + 1, h = r[4] || 4;
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w * s, h * s * 2, d * s)), mat);
    e.position.set(((r[0] + r[2] + 1) / 2 - cx) * s, h * s, ((r[1] + r[3] + 1) / 2 - cz) * s);
    model.add(e);
  }
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.2, 48), new THREE.MeshBasicMaterial({ color: 0x46f0e0, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.95;
  grp.add(ring);
  model.position.y = 1.5;
  model.scale.setScalar(1.2);
  grp.add(model);
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff4a3a }));
  beacon.visible = false;
  model.add(beacon);
  c.add(grp);
  c.light({ x, y: c.y0 + 2, z, color: 0x46f0e0, intensity: 3, distance: 7, group: 'always', flicker: 0.2 });
  c.anim.push((t) => {
    model.rotation.y = t * 0.15;
    mat.opacity = 0.55 + 0.25 * Math.sin(t * 3.1) * Math.sin(t * 7.3);
  });
  return { model, beacon, s, cx, cz };
}

export function pedestalSample(c, x, z) {
  const M = c.M;
  c.geo(G.cyl6, M.metalDark, x, c.y0 + 0.5, z, 1.0, 1.0, 1.0);
  const mat = new THREE.MeshStandardMaterial({ color: 0x0a1416, emissive: 0x3ff2ff, emissiveIntensity: 1.5, roughness: 0.3, metalness: 0.2, flatShading: true });
  const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 0), mat);
  rock.position.set(x, c.y0 + 1.35, z);
  c.add(rock);
  const a = c.light({ x, y: c.y0 + 1.8, z, color: 0x3ff2ff, intensity: 5, distance: 7, group: 'always' });
  c.anim.push((t, pulse) => { rock.rotation.y = t * 0.3; rock.position.y = c.y0 + 1.35 + Math.sin(t) * 0.04; mat.emissiveIntensity = 0.6 + pulse * 3; a.intensity = 2 + pulse * 6; });
}

/* ======================================================= Energie */
export function reactor(c, x, z) {
  const M = c.M;
  c.geo(G.cyl, M.metalDark, x, c.y0 + 0.3, z, 7, 0.6, 7);
  c.geo(G.cyl, M.hazard, x, c.y0 + 0.62, z, 6.2, 0.04, 6.2, 0, 0, 0, false);
  c.geo(G.cyl, M.metal, x, c.y0 + 3.4, z, 4.4, 5.6, 4.4);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    c.geo(G.box, M.metalDark, x + Math.sin(a) * 2.25, c.y0 + 3.4, z + Math.cos(a) * 2.25, 0.25, 5.6, 0.35, a);
  }
  for (let k = 0; k < 4; k++) c.geo(G.torus, M.metalDark, x, c.y0 + 1.4 + k * 1.4, z, 4.9, 4.9, 4.9, 0, Math.PI / 2);
  c.geo(G.cyl, M.metalDark, x, c.y0 + 6.5, z, 3.2, 0.8, 3.2);
  c.geo(G.box, c.M.ledRed, x, c.y0 + 2.2, z + 2.27, 0.5, 0.12, 0.05, 0, 0, 0, false);
  c.circle(x, z, 3.5, 7);
}

export function generator(c, x, z, rot = 0) {
  const M = c.M;
  c.lbox(M.metalDark, x, z, rot, 0, 0.3, 0, 6.4, 0.6, 2.8);
  c.lgeo(G.cyl, M.paintBlue, x, z, rot, -0.6, 1.7, 0, 2.6, 4.2, 2.6, 0, Math.PI / 2);
  c.lgeo(G.cyl, M.metal, x, z, rot, 2.3, 1.7, 0, 2.0, 1.0, 2.0, 0, Math.PI / 2);
  for (let k = 0; k < 5; k++) c.lgeo(G.torus, M.metalDark, x, z, rot, -2.4 + k * 0.9, 1.7, 0, 2.7, 2.7, 2.7, 0, 0);
  const rotor = new THREE.Group();
  const [rx, rz] = c.L(x, z, rot, 2.85, 0);
  rotor.position.set(rx, c.y0 + 1.7, rz);
  rotor.rotation.y = rot;
  const hub = new THREE.Mesh(G.cyl, M.metalLight);
  hub.scale.set(0.4, 0.15, 0.4);
  hub.rotation.z = Math.PI / 2;
  rotor.add(hub);
  const blades = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const b = new THREE.Mesh(G.box, M.metalLight);
    b.scale.set(0.05, 0.8, 0.18);
    b.position.set(0.05, 0.42, 0);
    const holder = new THREE.Group();
    holder.rotation.x = (i / 6) * Math.PI * 2;
    holder.add(b);
    blades.add(holder);
  }
  rotor.add(blades);
  c.add(rotor);
  c.collide(x, z, 6.4, 2.8, rot, 3.0, { blocks: true });
  return blades;
}

export function pump(c, x, z, o = {}) {
  const M = c.M, r = o.r || 0.9, h = o.h || 3;
  c.geo(G.cyl, M.metalDark, x, c.y0 + 0.2, z, r * 2.5, 0.4, r * 2.5);
  c.geo(G.cyl, o.mat || M.paintBlue, x, c.y0 + 0.4 + h / 2, z, r * 2, h, r * 2);
  c.geo(G.cyl, M.metal, x, c.y0 + 0.6 + h, z, r * 1.4, 0.5, r * 1.4);
  c.geo(G.box, M.metalDark, x, c.y0 + 1.3 + h, z, r * 0.9, 0.9, r * 1.3);
  c.geo(G.torus, M.metalDark, x, c.y0 + 0.9, z, r * 2.1, r * 2.1, r * 2.1, 0, Math.PI / 2);
  c.circle(x, z, r * 1.2, h + 1);
}

export function cableTray(c, x0, z0, x1, z1, y) {
  const M = c.M, dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz), rot = Math.atan2(dx, dz);
  c.geo(G.box, M.metalDark, (x0 + x1) / 2, c.y0 + y, (z0 + z1) / 2, 0.5, 0.06, len, rot, 0, 0, false);
  for (let i = 0; i < 3; i++) {
    c.geo(G.cyl8, i === 1 ? M.paintOrange : M.rubber, (x0 + x1) / 2 + Math.cos(rot) * (i - 1) * 0.13, c.y0 + y + 0.07, (z0 + z1) / 2 - Math.sin(rot) * (i - 1) * 0.13, 0.08, len, 0.08, rot, Math.PI / 2, 0, false);
  }
}

export function switchStation(c, x, z, rot, label) {
  const M = c.M;
  c.lbox(M.metalDark, x, z, rot, 0, 0.6, 0, 0.9, 1.2, 0.5);
  c.lbox(M.metal, x, z, rot, 0, 1.25, 0, 0.95, 0.1, 0.55);
  const [sx, sz] = c.L(x, z, rot, 0, 0.3);
  sign(c, sx, 1.5, sz, rot, [label], { sw: 0.9, sh: 0.22, sizes: [40], w: 384, h: 96, fg: '#ffd27a' });
  const lever = new THREE.Group();
  const [lx, lz] = c.L(x, z, rot, 0, 0.27);
  lever.position.set(lx, c.y0 + 0.9, lz);
  lever.rotation.y = rot;
  const arm = new THREE.Mesh(G.box, M.metalLight);
  arm.scale.set(0.07, 0.45, 0.07);
  arm.position.y = 0.2;
  const knob = new THREE.Mesh(G.sphere, M.paintOrange);
  knob.scale.setScalar(0.12);
  knob.position.y = 0.44;
  const pivot = new THREE.Group();
  pivot.add(arm, knob);
  pivot.rotation.x = 0.7;
  lever.add(pivot);
  const lamp = new THREE.Mesh(G.box, M.ledRed);
  lamp.scale.set(0.1, 0.1, 0.02);
  lamp.position.set(0.3, 0.35, 0.0);
  lever.add(lamp);
  c.add(lever);
  c.collide(x, z, 0.9, 0.5, rot, 1.3);
  return { pivot, lamp };
}

/* ======================================================= Außenbereich */
export function beacon(c, x, y, z) {
  const M = c.M;
  c.geo(G.cyl8, M.metalDark, x, y + 0.8, z, 0.12, 1.6, 0.12);
  c.geo(G.cyl8, M.metalDark, x, y + 0.05, z, 0.5, 0.1, 0.5);
  const bulb = new THREE.Mesh(G.sphere, new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x4ff7ea, emissiveIntensity: 3 }));
  bulb.scale.setScalar(0.16);
  bulb.position.set(x, y + 1.68, z);
  c.add(bulb);
  const a = c.light({ x, y: y + 1.8, z, color: 0x4ff7ea, intensity: 4, distance: 7, group: 'always' });
  const seed = c.r() * 3;
  c.anim.push((t) => {
    const on = (t * 0.8 + seed) % 2 < 0.25 ? 1 : 0.12;
    bulb.material.emissiveIntensity = on * 3.5;
    a.intensity = 1 + on * 5;
  });
  c.circle(x, z, 0.3, 2);
}

export function floodlight(c, x, y, z, rot, o = {}) {
  const M = c.M;
  const [hx, hz] = c.L(x, z, rot, 0, 0.35);
  c.box(M.metalDark, hx, y, hz, 0.7, 0.45, 0.5, rot);
  c.box(M.lampExt, ...c.L(x, z, rot, 0, 0.61).flatMap((v, i) => (i === 0 ? [v, y] : [v])), 0.55, 0.32, 0.02, rot, false);
  const beam = makeBeam(o.len || 14, o.rad || 4.5, 0xbfe9ff, o.k || 0.13);
  const [bx, bz] = c.L(x, z, rot, 0, 0.62);
  beam.position.set(bx, y, bz);
  const [tx, tz] = c.L(x, z, rot, 0, 8);
  beam.lookAt(tx, y - (o.drop ?? 5), tz);
  c.add(beam);
  const [ax, az] = c.L(x, z, rot, 0, 4);
  const a = c.light({ x: ax, y: y - 1.5, z: az, color: 0xcfeeff, intensity: o.lk || 14, distance: 16, group: o.group || 'always', flicker: o.flicker || 0 });
  if (o.flicker) {
    c.anim.push(() => { beam.material.uniforms.uIntensity.value = (o.k || 0.13) * Math.min(1, a.eff / (o.lk || 14) + 0.1); });
  }
  return beam;
}

export function capsule(c, x, y, z) {
  const M = c.M;
  c.geo(G.sphere, M.paintWhite, x, y + 2.0, z, 3.2, 3.0, 3.2);
  c.geo(G.torus, M.metalDark, x, y + 2.0, z, 3.3, 3.3, 3.3, 0, Math.PI / 2);
  c.geo(G.cyl, M.paintOrange, x, y + 3.55, z, 1.2, 0.3, 1.2);
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + 0.6;
    c.geo(G.cyl8, M.metalDark, x + Math.sin(a) * 1.5, y + 0.6, z + Math.cos(a) * 1.5, 0.14, 1.4, 0.14, 0, Math.sin(a) * 0.4, -Math.cos(a) * 0.4);
    c.geo(G.cyl8, M.metalDark, x + Math.sin(a) * 1.85, y + 0.06, z + Math.cos(a) * 1.85, 0.6, 0.12, 0.6);
  }
  for (let i = 0; i < 3; i++) {
    const a = -0.5 + i * 0.5;
    c.geo(G.sphere, M.lampExt, x + Math.sin(a) * 1.55, y + 2.3, z - Math.cos(a) * 1.55, 0.35, 0.35, 0.12, a, 0, 0, false);
  }
  c.geo(G.cyl8, M.metalDark, x, y + 32, z, 0.08, 56, 0.08, 0, 0, 0, false);
  c.light({ x, y: y + 4.2, z: z - 2.6, color: 0xd8f4ff, intensity: 18, distance: 14, group: 'always' });
  c.circle(x, z, 1.8, 4);
  c.scan('capsule', x, y + 2, z, 14);
}

export function wreck(c, x, y, z, rot) {
  const M = c.M;
  c.lgeo(G.cyl, M.paintYellow, x, z, rot, 0, 0.9 + y, -2.2, 2.1, 4.4, 2.1, Math.PI / 2 - 0.12, 0.1);
  c.lgeo(G.hemi, M.paintYellow, x, z, rot, 0, 1.15 + y, -4.4, 2.1, 2.1, 2.1, -Math.PI / 2 - 0.1, 0);
  c.lgeo(G.cyl, M.rust, x, z, rot, 0.4, 0.7 + y, 2.4, 2.0, 3.2, 2.0, Math.PI / 2 + 0.2, -0.25);
  c.lgeo(G.box, M.metalDark, x, z, rot, 0, 1.9 + y, -1.8, 0.3, 0.9, 1.6, 0.1, 0);
  c.lgeo(G.box, M.paintOrange, x, z, rot, 1.2, 0.25 + y, 0.5, 0.42, 0.5, 0.3, 0, 0.4);
  for (let i = 0; i < 5; i++) {
    c.lgeo(G.box, i % 2 ? M.paintBlue : M.metal, x, z, rot, -2 + c.r() * 4, 0.3 + y, 1 + c.r() * 4, 0.7, 0.6, 0.9, 0, (c.r() - 0.5) * 0.4);
  }
  const [bx, bz] = c.L(x, z, rot, 1.2, 0.5);
  c.scan('blackbox', bx, y + 0.3, bz, 6);
  const [wx, wz] = c.L(x, z, rot, 0, -1);
  c.scan('wreck', wx, y + 1.2, wz, 16);
  for (const lz of [-3.5, -1.2, 1.2, 3.2]) { const [cx, cz] = c.L(x, z, rot, 0, lz); c.circle(cx, cz, 1.2, 3); }
  c.light({ x: wx, y: y + 2.4, z: wz, color: 0xff7a3a, intensity: 3, distance: 6, group: 'always', flicker: 0.6 });
}

export function antenna(c, x, y, z) {
  const M = c.M;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    c.geo(G.cyl8, M.metal, x + Math.sin(a) * 0.5, y + 7, z + Math.cos(a) * 0.5, 0.1, 14, 0.1);
  }
  for (let k = 0; k < 14; k++) c.geo(G.torus, M.metalDark, x, y + 1 + k, z, 1.15, 1.15, 1.15, 0, Math.PI / 2);
  c.geo(G.box, M.metalDark, x + 0.6, y + 12, z, 1.4, 0.8, 0.1, 0.4, 0.3, 0);
  const red = new THREE.Mesh(G.sphere, c.M.ledRed);
  red.scale.setScalar(0.2);
  red.position.set(x, y + 14.2, z);
  c.add(red);
  c.anim.push((t) => { red.visible = t % 1.6 < 0.3; });
  c.circle(x, z, 0.8, 14);
  c.scan('antenna', x, y + 6, z, 16);
}

export function vent(c, x, y, z) {
  const M = c.M;
  for (let i = 0; i < 4; i++) {
    c.geo(G.cyl8, M.rockDark, x + (c.r() - 0.5) * 0.4, y + 0.6 + i * 1.0, z + (c.r() - 0.5) * 0.4, 1.6 - i * 0.3, 1.2, 1.6 - i * 0.3, c.r() * 3);
  }
  c.geo(G.sphere, c.M.ledAmber, x, y + 4.0, z, 0.5, 0.25, 0.5, 0, 0, 0, false);
  c.light({ x, y: y + 4.6, z, color: 0xff8a40, intensity: 4, distance: 8, group: 'always', flicker: 0.3 });
  // Röhrenwürmer
  for (let i = 0; i < 26; i++) {
    const a = c.r() * Math.PI * 2, d = 1.2 + c.r() * 2.5, h = 0.4 + c.r() * 0.9;
    const px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d;
    c.geo(G.cyl8, M.paintWhite, px, y + h / 2, pz, 0.07, h, 0.07, 0, (c.r() - 0.5) * 0.3, (c.r() - 0.5) * 0.3);
    c.geo(G.sphere, M.paintOrange, px, y + h, pz, 0.12, 0.16, 0.12, 0, 0, 0, false);
  }
  c.circle(x, z, 1.0, 5);
  c.scan('vent', x, y + 2, z, 14);
  // aufsteigende Schwebeteilchen
  const n = 140, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { pos[i * 3] = (c.r() - 0.5) * 0.8; pos[i * 3 + 1] = c.r() * 6; pos[i * 3 + 2] = (c.r() - 0.5) * 0.8; }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0x9a8e80, size: 0.25, transparent: true, opacity: 0.35, depthWrite: false }));
  pts.position.set(x, y + 4, z);
  c.add(pts);
  c.anim.push((t, _p, dt) => {
    const a = geo.attributes.position;
    for (let i = 0; i < n; i++) {
      let yy = a.getY(i) + dt * (0.8 + (i % 5) * 0.2);
      if (yy > 6) yy = 0;
      a.setY(i, yy);
      a.setX(i, a.getX(i) * 0.999 + Math.sin(t + i) * 0.002 * yy);
    }
    a.needsUpdate = true;
  });
}

export function sponge(c, x, y, z, s = 1) {
  const pts = [];
  for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push(new THREE.Vector2(0.12 + Math.sin(t * 2.6) * 0.22 + t * 0.12, t)); }
  const geo = new THREE.LatheGeometry(pts, 12);
  const mat = new THREE.MeshStandardMaterial({ color: 0xc8d8d2, emissive: 0x3a6a70, emissiveIntensity: 0.25, transparent: true, opacity: 0.75, side: THREE.DoubleSide, roughness: 0.6 });
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.scale.set(s, s * (1.4 + c.r()), s);
  c.add(m);
}

export function seaPen(c, x, y, z) {
  c.geo(G.cyl6, c.M.paintOrange, x, y + 0.4, z, 0.04, 0.8, 0.04);
  c.geo(G.sphere, c.M.bioBlue, x, y + 0.95, z, 0.12, 0.5, 0.05, c.r() * 6, 0, 0, false);
}

export function pipeline(c, pts, y0, r = 0.45) {
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay, az] = pts[i], [bx, by, bz] = pts[i + 1];
    const dx = bx - ax, dy = by - ay, dz = bz - az, len = Math.hypot(dx, dy, dz);
    const rot = Math.atan2(dx, dz), pitch = Math.atan2(Math.hypot(dx, dz), dy);
    c.geo(G.cyl, c.M.rust, (ax + bx) / 2, y0 + (ay + by) / 2, (az + bz) / 2, r * 2, len, r * 2, rot, pitch, 0);
    c.geo(G.cyl, c.M.metalDark, ax, y0 + ay, az, r * 2.5, 0.25, r * 2.5, rot, pitch, 0);
  }
}

/* ======================================================= Höhle */
export function crystals(c, x, y, z, o = {}) {
  const mat = o.mat || c.M.bioTeal;
  const n = o.n || 5;
  for (let i = 0; i < n; i++) {
    const h = 0.4 + c.r() * (o.h || 1.4);
    c.geo(G.cyl6, mat, x + (c.r() - 0.5) * 0.8, y + h * 0.4, z + (c.r() - 0.5) * 0.8, 0.12 + c.r() * 0.12, h, 0.12 + c.r() * 0.12, c.r() * 3, (c.r() - 0.5) * 0.8, (c.r() - 0.5) * 0.8, false);
  }
  if (o.light !== false) c.light({ x, y: y + 0.8, z, color: o.color || 0x2ef0d0, intensity: o.k || 3, distance: o.dist || 6, group: 'always' });
}

export function bioStalks(c, x, y, z, n = 6) {
  for (let i = 0; i < n; i++) {
    const px = x + (c.r() - 0.5) * 1.6, pz = z + (c.r() - 0.5) * 1.6, h = 0.3 + c.r() * 0.8;
    c.geo(G.cyl6, c.M.rubber, px, y + h / 2, pz, 0.04, h, 0.04);
    c.geo(G.sphere, i % 3 ? c.M.bioGreen : c.M.bioTeal, px, y + h, pz, 0.1, 0.1, 0.1, 0, 0, 0, false);
  }
  c.light({ x, y: y + 0.7, z, color: 0x6cff9a, intensity: 1.6, distance: 4.5, group: 'always' });
}

export function stalactite(c, x, y, z, h) {
  c.geo(G.cone, c.M.rockDark, x, y - h / 2, z, 0.5 + h * 0.15, h, 0.5 + h * 0.15, c.r() * 3, Math.PI, 0, false);
}

export function formation(c, x, z, y) {
  const M = c.M;
  const mat = new THREE.MeshStandardMaterial({ color: 0x061215, emissive: 0x2fd8f0, emissiveIntensity: 0.6, roughness: 0.55, metalness: 0.3, flatShading: true });
  const veins = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x6ff4ff, emissiveIntensity: 1.2 });
  const grp = new THREE.Group();
  grp.position.set(x, y, z);
  const r = c.r;
  for (let i = 0; i < 9; i++) {
    const h = i === 0 ? 9 : 2.5 + r() * 5;
    const rad = i === 0 ? 1.1 : 0.35 + r() * 0.5;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.25, rad, h, 5, 1), i % 3 === 0 ? veins : mat);
    const a = r() * Math.PI * 2, d = i === 0 ? 0 : 1 + r() * 2.2;
    m.position.set(Math.sin(a) * d, h / 2 - 0.3, Math.cos(a) * d);
    m.rotation.set((r() - 0.5) * 0.5, r() * 3, (r() - 0.5) * 0.5);
    grp.add(m);
  }
  const base = new THREE.Mesh(new THREE.IcosahedronGeometry(2.6, 1), M.rockDark);
  base.scale.set(1.3, 0.45, 1.3);
  grp.add(base);
  c.add(grp);
  const a = c.light({ x, y: y + 4, z, color: 0x55f5ff, intensity: 30, distance: 26, group: 'always', priority: 30 });
  c.anim.push((t, pulse) => {
    mat.emissiveIntensity = 0.32 + pulse * 0.9;
    veins.emissiveIntensity = 0.85 + pulse * 1.6;
    a.intensity = 9 + pulse * 20;
    grp.rotation.y = Math.sin(t * 0.05) * 0.05;
  });
  c.circle(x, z, 3.2, 10);
  c.scan('formation', x, y + 3, z, 22);
  return grp;
}

export function helmet(c, x, y, z) {
  const M = c.M;
  c.geo(G.sphere, M.paintWhite, x, y + 0.18, z, 0.34, 0.36, 0.34, 0.4, 1.2, 0.3);
  c.geo(G.sphere, M.glassDark, x + 0.08, y + 0.2, z + 0.1, 0.28, 0.2, 0.18, 0.4, 1.2, 0.3, false);
  c.scan('helmet', x, y + 0.2, z, 6);
}

export function rubble(c, x, y, z, boulders) {
  for (let i = 0; i < 7; i++) {
    boulders.push({ x: x + (c.r() - 0.5) * 3, y: y + 0.3 + c.r() * 1.5, z: z + (c.r() - 0.5) * 3, s: 0.6 + c.r() * 0.9, rot: c.r() * 6, k: i });
  }
  c.circle(x, z, 2.2, 4);
}

export function o2station(c, x, z, rot) {
  const M = c.M;
  c.lbox(M.paintWhite, x, z, rot, 0, 1.2, 0, 0.8, 1.6, 0.35);
  c.lgeo(G.cyl, M.paintBlue, x, z, rot, -0.2, 1.2, 0.05, 0.22, 1.2, 0.22);
  c.lgeo(G.cyl, M.paintBlue, x, z, rot, 0.2, 1.2, 0.05, 0.22, 1.2, 0.22);
  c.lbox(M.lampTeal, x, z, rot, 0, 1.85, 0.18, 0.5, 0.08, 0.01, false);
  c.collide(x, z, 0.8, 0.35, rot, 2);
  const [lx, lz] = c.L(x, z, rot, 0, 0.8);
  c.light({ x: lx, y: c.y0 + 2, z: lz, color: 0x46e6d8, intensity: 3, distance: 5, group: 'always' });
}

export function fieldStation(c, x, z, rot) {
  const M = c.M;
  for (let i = 0; i < 3; i++) {
    const a = rot + i * 2.09;
    c.geo(G.cyl8, M.metalDark, x + Math.sin(a) * 0.4, c.groundY(x, z) + 0.6, z + Math.cos(a) * 0.4, 0.05, 1.3, 0.05, a, 0.35, 0);
  }
  const y = c.groundY(x, z);
  c.lbox(M.metalDark, x, z, rot, 0, y - c.y0 + 1.25, 0, 0.9, 0.6, 0.12);
  const scr = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x3ee8da, emissiveIntensity: 0, roughness: 0.62 });
  const s = new THREE.Mesh(G.box, scr);
  const [sx, sz] = c.L(x, z, rot, 0, 0.065);
  s.position.set(sx, y + 1.25, sz);
  s.rotation.y = rot;
  s.scale.set(0.78, 0.48, 0.01);
  c.add(s);
  c.circle(x, z, 0.6, 1.6);
  return scr;
}

export function drillCores(c, x, z, rot) {
  const M = c.M;
  c.lbox(M.metalDark, x, z, rot, 0, 0.5, 0, 2.0, 1.0, 0.6);
  for (let i = 0; i < 6; i++) c.lgeo(G.cyl8, i % 2 ? M.rockDark : M.bioTeal, x, z, rot, -0.8 + i * 0.32, 1.05, 0, 0.18, 0.9, 0.18, 0, Math.PI / 2, false);
  c.collide(x, z, 2.0, 0.6, rot, 1.1);
}
