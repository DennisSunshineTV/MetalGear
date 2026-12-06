// Zellraster einer Ebene (1 Zelle = 1 m): Bauplan, Kollision, Sichtlinien und Distanzfelder.
import { clamp } from '../core/engine.js';

export const T = { EXT: 0, FLOOR: 1, WALL: 2, ROCK: 3, GLASS: 4, CAVE: 5, VOID: 6, DOOR: 7, WATER: 8, LIFT: 9 };

const SOLID = new Uint8Array(16);
SOLID[T.WALL] = SOLID[T.ROCK] = SOLID[T.GLASS] = SOLID[T.VOID] = 1;
const INTERIOR = new Uint8Array(16);
INTERIOR[T.FLOOR] = INTERIOR[T.DOOR] = INTERIOR[T.WATER] = INTERIOR[T.LIFT] = 1;
const WALKABLE = new Uint8Array(16);
WALKABLE[T.EXT] = WALKABLE[T.FLOOR] = WALKABLE[T.CAVE] = WALKABLE[T.DOOR] = WALKABLE[T.WATER] = WALKABLE[T.LIFT] = 1;

export const isSolidType = (t) => SOLID[t] === 1;
export const isInteriorType = (t) => INTERIOR[t] === 1;
export const isWalkableType = (t) => WALKABLE[t] === 1;

export class Grid {
  constructor(w, h, baseY = 0, fill = T.EXT) {
    this.w = w;
    this.h = h;
    this.baseY = baseY;
    this.cells = new Uint8Array(w * h).fill(fill);
    this.zones = new Uint8Array(w * h);
    this.groundFn = null; // (x, z) => y für EXT/CAVE
    this.ceilFn = null; // (x, z) => y für Höhlen
  }
  inside(x, z) { return x >= 0 && z >= 0 && x < this.w && z < this.h; }
  get(x, z) { return this.inside(x, z) ? this.cells[z * this.w + x] : T.VOID; }
  set(x, z, v) { if (this.inside(x, z)) this.cells[z * this.w + x] = v; }
  zoneAt(x, z) { return this.inside(x, z) ? this.zones[z * this.w + x] : 0; }
  setZone(x, z, zone) { if (this.inside(x, z)) this.zones[z * this.w + x] = zone; }
  solid(x, z) { return SOLID[this.get(x, z)] === 1; }
  solidAt(wx, wz) { return this.solid(Math.floor(wx), Math.floor(wz)); }
  typeAt(wx, wz) { return this.get(Math.floor(wx), Math.floor(wz)); }
  zoneAtWorld(wx, wz) { return this.zoneAt(Math.floor(wx), Math.floor(wz)); }

  fill(x0, z0, x1, z1, v, zone = null) {
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
      this.set(x, z, v);
      if (zone !== null) this.setZone(x, z, zone);
    }
  }
  /** Raum mit Innenfläche x0..x1/z0..z1; Wände werden nur auf leeren Zellen gesetzt (außer force). */
  room(x0, z0, x1, z1, zone, type = T.FLOOR, force = false) {
    for (let z = z0 - 1; z <= z1 + 1; z++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const border = x < x0 || x > x1 || z < z0 || z > z1;
        if (border) {
          const t = this.get(x, z);
          if (force || t === T.EXT || t === T.VOID) this.set(x, z, T.WALL);
        } else {
          this.set(x, z, type);
          this.setZone(x, z, zone);
        }
      }
    }
  }

  /** Bodenhöhe an Weltposition. */
  ground(wx, wz) {
    const t = this.typeAt(wx, wz);
    if ((t === T.EXT || t === T.CAVE) && this.groundFn) return this.groundFn(wx, wz);
    return this.baseY;
  }

  /** 2D-Strahl (DDA). Liefert Anteil t∈[0,1] bis zur ersten festen Zelle. */
  raycast(x0, z0, x1, z1) {
    const dx = x1 - x0, dz = z1 - z0;
    let cx = Math.floor(x0), cz = Math.floor(z0);
    const ex = Math.floor(x1), ez = Math.floor(z1);
    const stepX = dx > 0 ? 1 : -1, stepZ = dz > 0 ? 1 : -1;
    const tdx = dx !== 0 ? Math.abs(1 / dx) : Infinity;
    const tdz = dz !== 0 ? Math.abs(1 / dz) : Infinity;
    let tmx = dx !== 0 ? (stepX > 0 ? cx + 1 - x0 : x0 - cx) * tdx : Infinity;
    let tmz = dz !== 0 ? (stepZ > 0 ? cz + 1 - z0 : z0 - cz) * tdz : Infinity;
    let t = 0;
    for (let i = 0; i < 600; i++) {
      if (this.solid(cx, cz)) return t;
      if (cx === ex && cz === ez) return 1;
      if (tmx < tmz) { t = tmx; tmx += tdx; cx += stepX; } else { t = tmz; tmz += tdz; cz += stepZ; }
      if (t >= 1) return 1;
    }
    return 1;
  }

  /** Distanzfeld (Chebyshev-BFS) zu Zellen, für die pred(t) gilt. */
  distanceField(pred, maxD = 40) {
    const w = this.w, h = this.h;
    const d = new Float32Array(w * h).fill(maxD);
    const q = new Int32Array(w * h);
    let head = 0, tail = 0;
    for (let i = 0; i < w * h; i++) if (pred(this.cells[i])) { d[i] = 0; q[tail++] = i; }
    while (head < tail) {
      const i = q[head++];
      const x = i % w, z = (i / w) | 0, nd = d[i] + 1;
      if (nd >= maxD) continue;
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, nz = z + dz;
        if (nx < 0 || nz < 0 || nx >= w || nz >= h) continue;
        const j = nz * w + nx;
        if (d[j] > nd) { d[j] = nd; q[tail++] = j; }
      }
    }
    return d;
  }

  /** Breitensuche von Zelle a zu Zelle b über begehbare Zellen (für Drohnen). */
  path(ax, az, bx, bz, maxNodes = 4000) {
    const w = this.w;
    if (!this.inside(ax, az) || !this.inside(bx, bz) || this.solid(bx, bz)) return null;
    const start = az * w + ax, goal = bz * w + bx;
    const prev = new Map([[start, -1]]);
    const q = [start];
    let head = 0;
    while (head < q.length && head < maxNodes) {
      const i = q[head++];
      if (i === goal) break;
      const x = i % w, z = (i / w) | 0;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, nz = z + dz;
        if (this.solid(nx, nz)) continue;
        const j = nz * w + nx;
        if (!prev.has(j)) { prev.set(j, i); q.push(j); }
      }
    }
    if (!prev.has(goal)) return null;
    const out = [];
    for (let i = goal; i !== -1; i = prev.get(i)) out.push([i % w + 0.5, ((i / w) | 0) + 0.5]);
    return out.reverse();
  }
}

/* ------------------------------------------------------------ Kollision */
function pushOutBox(p, r, x0, z0, x1, z1) {
  const cx = clamp(p.x, x0, x1), cz = clamp(p.z, z0, z1);
  const dx = p.x - cx, dz = p.z - cz;
  const d2 = dx * dx + dz * dz;
  if (d2 >= r * r) return false;
  if (d2 > 1e-9) {
    const d = Math.sqrt(d2), k = (r - d) / d;
    p.x += dx * k; p.z += dz * k;
  } else {
    const l = p.x - x0, rr = x1 - p.x, t = p.z - z0, b = z1 - p.z;
    const m = Math.min(l, rr, t, b);
    if (m === l) p.x = x0 - r; else if (m === rr) p.x = x1 + r; else if (m === t) p.z = z0 - r; else p.z = z1 + r;
  }
  return true;
}

/**
 * Schiebt einen Kreis (Spielfigur, Drohne …) aus Wänden, Hindernisboxen und Kreisen heraus.
 * boxes: {x0,x1,y0,y1,z0,z1,on}; circles: {x,z,r,y0,y1}
 */
export function collideCircle(grid, p, r, feetY, height, boxes, circles, step = 0.45) {
  let hit = false;
  for (let iter = 0; iter < 2; iter++) {
    const minX = Math.floor(p.x - r), maxX = Math.floor(p.x + r);
    const minZ = Math.floor(p.z - r), maxZ = Math.floor(p.z + r);
    for (let z = minZ; z <= maxZ; z++) for (let x = minX; x <= maxX; x++) {
      if (grid.solid(x, z) && pushOutBox(p, r, x, z, x + 1, z + 1)) hit = true;
    }
    if (boxes) for (const b of boxes) {
      if (b.on === false) continue;
      if (b.y1 <= feetY + step || b.y0 >= feetY + height) continue;
      if (p.x + r < b.x0 || p.x - r > b.x1 || p.z + r < b.z0 || p.z - r > b.z1) continue;
      if (pushOutBox(p, r, b.x0, b.z0, b.x1, b.z1)) hit = true;
    }
    if (circles) for (const c of circles) {
      if (c.y1 !== undefined && (c.y1 <= feetY + step || c.y0 >= feetY + height)) continue;
      const dx = p.x - c.x, dz = p.z - c.z, rr = r + c.r;
      const d2 = dx * dx + dz * dz;
      if (d2 < rr * rr && d2 > 1e-9) {
        const d = Math.sqrt(d2), k = (rr - d) / d;
        p.x += dx * k; p.z += dz * k; hit = true;
      }
    }
  }
  return hit;
}

/** Höchste begehbare Fläche unter dem Kreis (Boden oder niedrige Box). */
export function groundUnder(grid, p, r, feetY, boxes, step = 0.45) {
  let g = grid.ground(p.x, p.z);
  if (boxes) for (const b of boxes) {
    if (b.on === false || b.walk === false) continue;
    if (b.y1 > feetY + step) continue;
    const rr = r * 0.6;
    if (p.x + rr < b.x0 || p.x - rr > b.x1 || p.z + rr < b.z0 || p.z - rr > b.z1) continue;
    if (b.y1 > g) g = b.y1;
  }
  return g;
}

/** Eintrittsparameter t∈[0,1] der Strecke a→b (2D) in eine Box (mit Rand pad); 1 ohne Treffer oder wenn a innen liegt. */
export function segmentBoxT(ax, az, bx, bz, b, pad = 0) {
  const x0 = b.x0 - pad, x1 = b.x1 + pad, z0 = b.z0 - pad, z1 = b.z1 + pad;
  if (ax > x0 && ax < x1 && az > z0 && az < z1) return 1;
  const dx = bx - ax, dz = bz - az;
  let t0 = 0, t1 = 1;
  if (Math.abs(dx) < 1e-9) { if (ax < x0 || ax > x1) return 1; } else {
    let ta = (x0 - ax) / dx, tb = (x1 - ax) / dx;
    if (ta > tb) { const s = ta; ta = tb; tb = s; }
    if (ta > t0) t0 = ta;
    if (tb < t1) t1 = tb;
  }
  if (Math.abs(dz) < 1e-9) { if (az < z0 || az > z1) return 1; } else {
    let ta = (z0 - az) / dz, tb = (z1 - az) / dz;
    if (ta > tb) { const s = ta; ta = tb; tb = s; }
    if (ta > t0) t0 = ta;
    if (tb < t1) t1 = tb;
  }
  return t0 <= t1 ? t0 : 1;
}

/** Eintrittsparameter t∈[0,1] der Strecke a→b (2D) in einen Kreis; 1 ohne Treffer oder wenn a innen liegt. */
export function segmentCircleT(ax, az, bx, bz, cx, cz, r) {
  const fx = ax - cx, fz = az - cz;
  const c = fx * fx + fz * fz - r * r;
  if (c <= 0) return 1;
  const dx = bx - ax, dz = bz - az;
  const a = dx * dx + dz * dz;
  if (a < 1e-12) return 1;
  const b = 2 * (fx * dx + fz * dz);
  const disc = b * b - 4 * a * c;
  if (disc < 0) return 1;
  const t = (-b - Math.sqrt(disc)) / (2 * a);
  return t >= 0 && t <= 1 ? t : 1;
}

/** Schneidet die Strecke a→b (2D) eine Box? */
export function segmentHitsBox(ax, az, bx, bz, b) {
  let t0 = 0, t1 = 1;
  const dx = bx - ax, dz = bz - az;
  const check = (p, q) => {
    if (p === 0) return q >= 0;
    const t = q / p;
    if (p < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; }
    return true;
  };
  return check(-dx, ax - b.x0) && check(dx, b.x1 - ax) && check(-dz, az - b.z0) && check(dz, b.z1 - az) && t0 <= t1;
}
