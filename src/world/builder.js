// Baut aus den Rastern die Geometrie: Station, Höhlen, Meeresboden, Felsen, Partikel und den Licht-Pool.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { T, isInteriorType, isSolidType } from './grid.js';
import { mulberry32, clamp, lerp } from '../core/engine.js';

/* ================================================================ Batcher */
const nonIndexedCache = new WeakMap();
function nonIndexed(geo) {
  if (!geo.index) return geo;
  let g = nonIndexedCache.get(geo);
  if (!g) { g = geo.toNonIndexed(); nonIndexedCache.set(geo, g); }
  return g;
}

export class Batcher {
  constructor(chunk = 40) {
    this.buckets = new Map();
    this.chunk = chunk;
    this._v = new THREE.Vector3();
    this._m3 = new THREE.Matrix3();
  }
  bucket(mat, x, z, shadow = false) {
    const cx = Math.floor(x / this.chunk), cz = Math.floor(z / this.chunk);
    const key = `${mat.uuid}|${shadow ? 1 : 0}|${cx},${cz}`;
    let b = this.buckets.get(key);
    if (!b) { b = { mat, shadow, pos: [], nor: [], uv: [] }; this.buckets.set(key, b); }
    return b;
  }
  /** Senkrechtes Viereck: p0 = linke untere Ecke (aus Sicht des Betrachters), r = Rechtsvektor. */
  wall(mat, px, pz, rx, rz, w, y0, y1, uS = 0.25, vS = 0.25, vBase = 0) {
    if (y1 - y0 < 0.001) return;
    const b = this.bucket(mat, px + rx * w * 0.5, pz + rz * w * 0.5);
    const nx = -rz, nz = rx;
    const qx = px + rx * w, qz = pz + rz * w;
    const u0 = (px * rx + pz * rz) * uS, u1 = u0 + w * uS;
    const v0 = (y0 - vBase) * vS, v1 = (y1 - vBase) * vS;
    b.pos.push(px, y0, pz, qx, y0, qz, qx, y1, qz, px, y0, pz, qx, y1, qz, px, y1, pz);
    for (let i = 0; i < 6; i++) b.nor.push(nx, 0, nz);
    b.uv.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1);
  }
  /** Waagrechtes Viereck (Boden nach oben / Decke nach unten). */
  flat(mat, x0, z0, x1, z1, y, up = true, uS = 0.25) {
    const b = this.bucket(mat, (x0 + x1) / 2, (z0 + z1) / 2);
    const ny = up ? 1 : -1;
    const A = [x0, y, z0], B = [x0, y, z1], C = [x1, y, z1], D = [x1, y, z0];
    const tris = up ? [A, B, C, A, C, D] : [A, C, B, A, D, C];
    for (const p of tris) {
      b.pos.push(p[0], p[1], p[2]);
      b.nor.push(0, ny, 0);
      b.uv.push(p[0] * uS, -p[2] * uS);
    }
  }
  addGeo(geo, matrix, mat, shadow = false) {
    const g = nonIndexed(geo);
    const pos = g.attributes.position, nor = g.attributes.normal, uv = g.attributes.uv;
    const b = this.bucket(mat, matrix.elements[12], matrix.elements[14], shadow);
    const nm = this._m3.getNormalMatrix(matrix), v = this._v;
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(matrix);
      b.pos.push(v.x, v.y, v.z);
      v.fromBufferAttribute(nor, i).applyMatrix3(nm).normalize();
      b.nor.push(v.x, v.y, v.z);
      if (uv) b.uv.push(uv.getX(i), uv.getY(i)); else b.uv.push(0, 0);
    }
  }
  build(parent) {
    for (const b of this.buckets.values()) {
      if (!b.pos.length) continue;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(b.nor, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2));
      geo.computeBoundingSphere();
      const mesh = new THREE.Mesh(geo, b.mat);
      mesh.castShadow = b.shadow;
      mesh.receiveShadow = true;
      mesh.matrixAutoUpdate = false;
      mesh.updateMatrix();
      parent.add(mesh);
    }
    this.buckets.clear();
  }
}

/* ================================================================ Station */
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];

export function buildStructure(grid, zones, M, batcher, { roof = true } = {}) {
  const W = grid.w, H = grid.h, by = grid.baseY;
  const top = new Float32Array(W * H);
  const zh = (x, z) => zones[grid.zoneAt(x, z)].h;
  for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) {
    const t = grid.get(x, z);
    if (t === T.WALL || t === T.GLASS) {
      let m = 0;
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        if (isInteriorType(grid.get(x + dx, z + dz))) m = Math.max(m, zh(x + dx, z + dz));
      }
      top[z * W + x] = by + (m > 0 ? m : 4) + 0.6;
    } else if (isInteriorType(t)) top[z * W + x] = by + zh(x, z) + 0.6;
  }
  const topAt = (x, z) => (grid.inside(x, z) ? top[z * W + x] : by);
  const floorMat = (zone) => M['floor_' + (zone.floor || 'std')] || M.floor_std;

  for (let z = 0; z < H; z++) {
    for (let x = 0; x < W; x++) {
      const t = grid.get(x, z);
      if (isInteriorType(t)) {
        const zone = zones[grid.zoneAt(x, z)];
        const h = zone.h;
        batcher.flat(t === T.WATER ? M.floor_grate : floorMat(zone), x, z, x + 1, z + 1, by, true);
        batcher.flat(M.ceiling, x, z, x + 1, z + 1, by + h, false);
        batcher.flat(M.roof, x, z, x + 1, z + 1, by + h + 0.6, true, 0.125);
        for (const [dx, dz] of DIRS) {
          const nx = x + dx, nz = z + dz, nt = grid.get(nx, nz);
          if (!isInteriorType(nt)) continue;
          const nzone = zones[grid.zoneAt(nx, nz)];
          if (nzone.h <= h) continue;
          // Stirnwand über der niedrigen Zelle, Innenseite (Blick vom hohen Raum)
          const cx = x + 0.5 + dx * 0.5, cz = z + 0.5 + dz * 0.5;
          // Innenseite: Normale zeigt in den hohen Raum
          const rx = dz, rz = -dx;
          batcher.wall(M['wall_' + nzone.style + '_up'], cx - rx * 0.5, cz - rz * 0.5, rx, rz, 1, by + h, by + nzone.h, 0.25, 0.25, by + 4);
          if (roof) {
            // Außenhaut über dem niedrigen Dach – zeigt zur niedrigen Zelle
            const mrx = -dz, mrz = dx;
            batcher.wall(M.hull, cx - mrx * 0.5, cz - mrz * 0.5, mrx, mrz, 1, by + h + 0.6, by + nzone.h + 0.6, 0.125, 0.125, 0);
          }
        }
      } else if (t === T.WALL) {
        const myTop = topAt(x, z);
        for (const [dx, dz] of DIRS) {
          const nx = x + dx, nz = z + dz, nt = grid.get(nx, nz);
          const rx = dz, rz = -dx; // Normale zeigt zum Nachbarn
          const cx = x + 0.5 + dx * 0.5, cz = z + 0.5 + dz * 0.5;
          const px = cx - rx * 0.5, pz = cz - rz * 0.5;
          if (isInteriorType(nt)) {
            const zone = zones[grid.zoneAt(nx, nz)];
            const style = zone.style || 'std';
            batcher.wall(M['wall_' + style], px, pz, rx, rz, 1, by, by + Math.min(zone.h, 4), 0.25, 0.25, by);
            if (zone.h > 4) batcher.wall(M['wall_' + style + '_up'], px, pz, rx, rz, 1, by + 4, by + zone.h, 0.25, 0.25, by + 4);
            if (roof && myTop > by + zone.h + 0.6) batcher.wall(M.hull, px, pz, rx, rz, 1, by + zone.h + 0.6, myTop, 0.125, 0.125);
          } else if (nt === T.WALL || nt === T.GLASS) {
            const nTop = topAt(nx, nz);
            if (roof && nTop < myTop) batcher.wall(M.hull, px, pz, rx, rz, 1, nTop, myTop, 0.125, 0.125);
          } else {
            batcher.wall(M.hull, px, pz, rx, rz, 1, by - 0.6, myTop, 0.125, 0.125);
          }
        }
        batcher.flat(M.roof, x, z, x + 1, z + 1, myTop, true, 0.125);
      } else if (t === T.GLASS) {
        buildWindowCell(grid, x, z, topAt(x, z), M, batcher);
      }
    }
  }
}

const unitBox = new THREE.BoxGeometry(1, 1, 1);
const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _s = new THREE.Vector3();
const _p = new THREE.Vector3();
export function boxAt(batcher, mat, cx, cy, cz, sx, sy, sz, rotY = 0, shadow = false) {
  _q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, rotY);
  _m.compose(_p.set(cx, cy, cz), _q, _s.set(sx, sy, sz));
  batcher.addGeo(unitBox, _m, mat, shadow);
}

function buildWindowCell(grid, x, z, top, M, batcher) {
  const by = grid.baseY;
  const alongX = grid.get(x - 1, z) === T.GLASS || grid.get(x + 1, z) === T.GLASS ||
    (grid.get(x - 1, z) === T.WALL && grid.get(x + 1, z) === T.WALL);
  const cx = x + 0.5, cz = z + 0.5;
  boxAt(batcher, M.metalDark, cx, by + 0.45, cz, 1, 0.9, 1);
  boxAt(batcher, M.metalDark, cx, (by + 3.0 + top) / 2, cz, 1, top - by - 3.0, 1);
  const sx = alongX ? 1 : 0.06, sz = alongX ? 0.06 : 1;
  const pane = new THREE.Mesh(unitBox, M.glass);
  pane.position.set(cx, by + 1.95, cz);
  pane.scale.set(sx, 2.1, sz);
  pane.renderOrder = 5;
  batcher.glass = batcher.glass || [];
  batcher.glass.push(pane);
  // Sprosse an der Zellkante
  if (alongX) boxAt(batcher, M.metalDark, x, by + 1.95, cz, 0.1, 2.1, 0.14);
  else boxAt(batcher, M.metalDark, cx, by + 1.95, z, 0.14, 2.1, 0.1);
}

/* ================================================================ Wasser */
export function makeWaterNormal() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const img = g.createImageData(256, 256);
  const r = mulberry32(77);
  const waves = Array.from({ length: 8 }, () => ({ a: r() * Math.PI * 2, f: 1 + Math.floor(r() * 4), p: r() * 6.28 }));
  const hgt = new Float32Array(256 * 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    let h = 0;
    for (const w of waves) {
      const kx = Math.round(Math.cos(w.a) * w.f), ky = Math.round(Math.sin(w.a) * w.f);
      h += Math.sin(((x * kx + y * ky) / 256) * Math.PI * 2 + w.p);
    }
    hgt[y * 256 + x] = h;
  }
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const hx = hgt[y * 256 + ((x + 1) & 255)] - hgt[y * 256 + ((x + 255) & 255)];
    const hy = hgt[((y + 1) & 255) * 256 + x] - hgt[((y + 255) & 255) * 256 + x];
    const n = new THREE.Vector3(-hx * 0.35, hy * 0.35, 1).normalize();
    const i = (y * 256 + x) * 4;
    img.data[i] = (n.x * 0.5 + 0.5) * 255; img.data[i + 1] = (n.y * 0.5 + 0.5) * 255; img.data[i + 2] = (n.z * 0.5 + 0.5) * 255; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

export function buildWater(grid, M, parent) {
  const tex = makeWaterNormal();
  tex.repeat.set(0.25, 0.25);
  const mat = new THREE.MeshStandardMaterial({ color: 0x0b2c33, roughness: 0.08, metalness: 0.4, transparent: true, opacity: 0.72, normalMap: tex, depthWrite: false });
  mat.normalScale.set(0.6, 0.6);
  const b = new Batcher(1000);
  for (let z = 0; z < grid.h; z++) for (let x = 0; x < grid.w; x++) {
    if (grid.get(x, z) === T.WATER) b.flat(mat, x, z, x + 1, z + 1, grid.baseY + 0.45, true, 0.25);
  }
  b.build(parent);
  return mat;
}

/* ================================================================ Höhlen */
export function buildCaves(grid, M, noise, parent) {
  const W = grid.w, H = grid.h;
  const cave = (x, z) => grid.get(x, z) === T.CAVE;
  const near = new Uint8Array(W * H);
  for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) {
    if (!cave(x, z)) continue;
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx, nz = z + dz;
      if (grid.inside(nx, nz)) near[nz * W + nx] = 1;
    }
  }
  const fy = (x, z) => grid.groundFn(x, z);
  const cy = (x, z) => grid.ceilFn(x, z);
  const D = (x, y, z, a) => [
    x + noise.n3(x * 0.3, y * 0.3, z * 0.3) * a,
    y + noise.n3(x * 0.3 + 40, y * 0.3, z * 0.3) * a * 0.6,
    z + noise.n3(x * 0.3, y * 0.3 + 80, z * 0.3) * a,
  ];
  const floorP = [], ceilP = [], wallP = [];
  const pushTri = (arr, a, b, c) => arr.push(...a, ...b, ...c);
  for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) {
    if (!near[z * W + x]) continue;
    const A = [x, z], B = [x, z + 1], C = [x + 1, z + 1], Dd = [x + 1, z];
    const f = (p) => { const q = D(p[0], 0, p[1], 0.35); return [q[0], fy(p[0], p[1]), q[2]]; };
    const c = (p) => D(p[0], cy(p[0], p[1]), p[1], 0.9);
    pushTri(floorP, f(A), f(B), f(C)); pushTri(floorP, f(A), f(C), f(Dd));
    pushTri(ceilP, c(A), c(C), c(B)); pushTri(ceilP, c(A), c(Dd), c(C));
  }
  // Wände
  const N = 10;
  for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) {
    if (!cave(x, z)) continue;
    for (const [dx, dz] of DIRS) {
      const nx = x + dx, nz = z + dz;
      if (!isSolidType(grid.get(nx, nz))) continue;
      // Wand auf der Grenze, Normale zeigt in die Höhle (-d)
      const n = [-dx, -dz], rx = n[1], rz = -n[0];
      const cx = x + 0.5 + dx * 0.5, czz = z + 0.5 + dz * 0.5;
      const L = [cx - rx * 0.5, czz - rz * 0.5], R = [cx + rx * 0.5, czz + rz * 0.5];
      const yL0 = fy(L[0], L[1]) - 0.8, yL1 = cy(L[0], L[1]) + 0.8;
      const yR0 = fy(R[0], R[1]) - 0.8, yR1 = cy(R[0], R[1]) + 0.8;
      const vert = (s, k) => {
        const px = lerp(L[0], R[0], s), pz = lerp(L[1], R[1], s);
        const y0 = lerp(yL0, yR0, s), y1 = lerp(yL1, yR1, s);
        return D(px, lerp(y0, y1, k / N), pz, 0.55);
      };
      for (let k = 0; k < N; k++) {
        for (let si = 0; si < 2; si++) {
          const s0 = si * 0.5, s1 = s0 + 0.5;
          const a = vert(s0, k), b = vert(s1, k), c = vert(s1, k + 1), d = vert(s0, k + 1);
          pushTri(wallP, a, b, c); pushTri(wallP, a, c, d);
        }
      }
    }
  }
  const finish = (arr, mat, mode) => {
    let geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
    geo = mergeVertices(geo, 1e-3);
    geo.computeVertexNormals();
    const pos = geo.attributes.position;
    const uv = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      if (mode === 'flat') { uv[i * 2] = x * 0.22; uv[i * 2 + 1] = z * 0.22; } else { uv[i * 2] = (x + z) * 0.22; uv[i * 2 + 1] = y * 0.22; }
    }
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = true;
    mesh.castShadow = mode === 'wall';
    parent.add(mesh);
    return mesh;
  };
  finish(floorP, M.rock, 'flat');
  finish(ceilP, M.rockDark, 'flat');
  finish(wallP, M.rock, 'wall');
}

/* ================================================================ Meeresboden */
export function buildTerrain(heightAt, M, x0, z0, x1, z1, step = 1) {
  const sx = Math.round((x1 - x0) / step), sz = Math.round((z1 - z0) / step);
  const geo = new THREE.PlaneGeometry(x1 - x0, z1 - z0, sx, sz);
  geo.rotateX(-Math.PI / 2);
  geo.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  const col = new Float32Array(pos.count * 3);
  const r = mulberry32(5);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const y = heightAt(x, z);
    pos.setY(i, y);
    uv.setXY(i, x / 6, -z / 6);
    const k = clamp(0.75 + y * 0.06 + (r() - 0.5) * 0.08, 0.35, 1.1);
    col[i * 3] = k * 0.92; col[i * 3 + 1] = k; col[i * 3 + 2] = k * 1.02;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, M.sand);
  mesh.receiveShadow = true;
  return mesh;
}

/* ================================================================ Felsen */
export function makeBoulderGeos(noise, count = 6) {
  const out = [];
  for (let k = 0; k < count; k++) {
    let g = new THREE.IcosahedronGeometry(1, 2);
    g.deleteAttribute('normal');
    g.deleteAttribute('uv');
    g = mergeVertices(g, 1e-4);
    const pos = g.attributes.position;
    const uv = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const n = noise.fbm3(x * 1.3 + k * 7, y * 1.3, z * 1.3 - k * 3, 4);
      const ridge = Math.abs(noise.n3(x * 3 + k, y * 3, z * 3)) * 0.12;
      const s = 1 + n * 0.55 - ridge;
      pos.setXYZ(i, x * s * (1 + (k % 3) * 0.15), y * s * (0.65 + (k % 2) * 0.25), z * s);
      uv[i * 2] = (x + z) * 0.8; uv[i * 2 + 1] = y * 0.8;
    }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.computeVertexNormals();
    out.push(g);
  }
  return out;
}

/** Felsen als InstancedMesh je Prototyp. list: {x,y,z,s,sy,rot,k} */
export function scatterBoulders(list, geos, mat, parent, shadow = true) {
  const byK = geos.map(() => []);
  for (const b of list) byK[b.k % geos.length].push(b);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3();
  byK.forEach((items, k) => {
    if (!items.length) return;
    const im = new THREE.InstancedMesh(geos[k], mat, items.length);
    items.forEach((b, i) => {
      e.set(b.rx || 0, b.rot || 0, b.rz || 0);
      q.setFromEuler(e);
      m.compose(p.set(b.x, b.y, b.z), q, s.set(b.s * (b.sx || 1), b.s * (b.sy || 1), b.s * (b.sz || 1)));
      im.setMatrixAt(i, m);
    });
    im.castShadow = shadow;
    im.receiveShadow = true;
    im.computeBoundingSphere();
    parent.add(im);
  });
}

/* ================================================================ Partikel */
export class MarineSnow {
  constructor(count = 2600, box = 34) {
    const pos = new Float32Array(count * 3), seed = new Float32Array(count);
    const r = mulberry32(99);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = r() * box; pos[i * 3 + 1] = r() * box; pos[i * 3 + 2] = r() * box;
      seed[i] = r();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    this.material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 }, uCam: { value: new THREE.Vector3() }, uBox: { value: box },
        uSize: { value: 0.09 }, uOpacity: { value: 0.6 }, uColor: { value: new THREE.Color(0xa9d6dc) }, uRise: { value: 0 },
      },
      vertexShader: /* glsl */ `
        uniform float uTime, uBox, uSize, uRise; uniform vec3 uCam;
        attribute float aSeed; varying float vFade; varying float vSeed;
        void main() {
          vec3 p = position;
          p += vec3(sin(uTime * 0.11 + aSeed * 37.0) * 0.6, (uRise - 0.07 * (0.4 + aSeed)) * uTime, cos(uTime * 0.09 + aSeed * 23.0) * 0.6);
          p = mod(p - uCam + uBox * 0.5, uBox) - uBox * 0.5 + uCam;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = uSize * (0.4 + aSeed * 1.2) * (520.0 / max(0.5, -mv.z));
          gl_Position = projectionMatrix * mv;
          float d = length(p - uCam);
          vFade = smoothstep(uBox * 0.5, uBox * 0.15, d) * smoothstep(0.3, 1.2, d);
          vSeed = aSeed;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor; uniform float uOpacity; varying float vFade; varying float vSeed;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float a = smoothstep(0.5, 0.05, d) * uOpacity * vFade * (0.5 + vSeed * 0.5);
          gl_FragColor = vec4(uColor * a, a);
        }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    this.points = new THREE.Points(geo, this.material);
    this.points.frustumCulled = false;
    this.points.renderOrder = 10;
  }
  update(time, cam) {
    this.material.uniforms.uTime.value = time;
    this.material.uniforms.uCam.value.copy(cam);
  }
}

/* ================================================================ Lichtkegel */
export function beamMaterial(color, intensity = 0.3) {
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uIntensity: { value: intensity } },
    vertexShader: /* glsl */ `
      varying float vY; varying vec3 vN; varying vec3 vV;
      void main() {
        vY = uv.y;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vV = normalize(-mv.xyz);
        vN = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uIntensity;
      varying float vY; varying vec3 vN; varying vec3 vV;
      void main() {
        // Mit MSAA werden Fragmente auch knapp außerhalb des Dreiecks ausgewertet; vY kann dort negativ werden.
        // pow() mit negativer Basis liefert auf echten GPUs NaN, und Bloom verteilt das über das ganze Bild.
        float edge = pow(clamp(abs(dot(vN, vV)), 0.0, 1.0), 2.0);
        float a = pow(clamp(vY, 0.0, 1.0), 2.2) * edge * uIntensity;
        gl_FragColor = vec4(uColor * a, a);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
}

/** Kegel mit Spitze im Ursprung, öffnet sich entlang +Z (lookAt-tauglich). */
export function makeBeam(length, radius, color, intensity) {
  const g = new THREE.ConeGeometry(radius, length, 24, 1, true);
  g.translate(0, -length / 2, 0);
  g.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(g, beamMaterial(color, intensity));
  mesh.renderOrder = 8;
  mesh.frustumCulled = false;
  return mesh;
}

/* ================================================================ Licht-Pool */
function hash1(n) { return (Math.sin(n * 127.1) * 43758.5453) % 1; }

export class LightPool {
  constructor(scene, size = 10) {
    this.lights = [];
    for (let i = 0; i < size; i++) {
      const l = new THREE.PointLight(0xffffff, 0, 10, 2);
      l.userData.anchor = null;
      scene.add(l);
      this.lights.push(l);
    }
    this.anchors = [];
    this.gate = () => 1;
    this.timer = 0;
  }
  add(a) {
    const anchor = { flicker: 0, floor: 0, group: 'always', seed: Math.random() * 100, eff: 0, dyn: null, ...a };
    anchor.color = new THREE.Color(a.color ?? 0xffffff);
    anchor.pos = new THREE.Vector3(a.x, a.y, a.z);
    this.anchors.push(anchor);
    return anchor;
  }
  remove(a) { const i = this.anchors.indexOf(a); if (i >= 0) this.anchors.splice(i, 1); }
  flick(a, t) {
    if (!a.flicker) return 1;
    const slot = Math.floor(t * 9 + a.seed);
    const r = Math.abs(hash1(slot + a.seed * 3.1));
    const dropout = r > 1 - a.flicker * 0.5 ? 0.08 : 1;
    return dropout * (0.85 + 0.15 * Math.sin(t * 23 + a.seed));
  }
  update(dt, view, floor, time) {
    const sel = [];
    for (const a of this.anchors) {
      if (a.floor !== floor && !a.bothFloors) { a.eff = 0; continue; }
      let eff = a.intensity * this.gate(a) * this.flick(a, time);
      if (a.dyn) eff *= a.dyn(time);
      a.eff = eff;
      if (eff < 0.02) continue;
      const d = a.pos.distanceTo(view);
      if (d > a.distance + 18) continue;
      a.score = d - a.distance * 0.6 - (a.priority || 0);
      sel.push(a);
    }
    sel.sort((p, q) => p.score - q.score);
    const n = Math.min(sel.length, this.lights.length);
    const chosen = new Set(sel.slice(0, n));
    const free = [];
    for (const l of this.lights) {
      if (!l.userData.anchor || !chosen.has(l.userData.anchor)) { l.userData.anchor = null; free.push(l); }
      else chosen.delete(l.userData.anchor);
    }
    for (const a of chosen) {
      const l = free.pop();
      if (!l) break;
      l.userData.anchor = a;
      l.intensity = 0;
    }
    for (const l of this.lights) {
      const a = l.userData.anchor;
      if (!a) { l.intensity = Math.max(0, l.intensity - dt * 60); continue; }
      l.position.copy(a.pos);
      l.color.copy(a.color);
      l.distance = a.distance;
      l.intensity = lerp(l.intensity, a.eff, 1 - Math.exp(-14 * dt));
    }
  }
}
