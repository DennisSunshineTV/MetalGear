// Prozedurale Texturen (Canvas) und die Materialbibliothek. Keine externen Bilddateien nötig.
import * as THREE from 'three';
import { mulberry32 } from './engine.js';

const S = 512; // Texturgröße
const PPM = 128; // Pixel pro Meter bei Wand-/Bodentexturen (4 m pro Kachel)

function makeCanvas(w, h = w) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

/* --------------------------------------------- kachelbares Wertrauschen */
function tileNoise(seed) {
  const r = mulberry32(seed);
  const v = new Float32Array(256 * 256);
  for (let i = 0; i < v.length; i++) v[i] = r();
  return (x, y, P) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi;
    const x0 = ((xi % P) + P) % P, y0 = ((yi % P) + P) % P;
    const x1 = (x0 + 1) % P, y1 = (y0 + 1) % P;
    const u = xf * xf * (3 - 2 * xf), w = yf * yf * (3 - 2 * yf);
    const a = v[y0 * 256 + x0], b = v[y0 * 256 + x1], c = v[y1 * 256 + x0], d = v[y1 * 256 + x1];
    return a + (b - a) * u + (c - a) * w + (a - b - c + d) * u * w;
  };
}
const NZ = tileNoise(1337);
function fbm(x, y, base = 4, oct = 4) {
  let s = 0, a = 0.5, n = 0, f = base;
  for (let i = 0; i < oct; i++) {
    s += NZ(x * f + i * 31, y * f + i * 17, f) * a;
    n += a; a *= 0.5; f *= 2;
  }
  return s / n;
}

/* --------------------------------------------- Pixel-Operationen */
function pixelPass(c, fn) {
  const ctx = c.getContext('2d');
  const img = ctx.getImageData(0, 0, c.width, c.height);
  const d = img.data, w = c.width, h = c.height;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      fn(d, i, x / w, y / h, x, y);
    }
  }
  ctx.putImageData(img, 0, 0);
}

function heightToNormal(hc, strength = 2) {
  const w = hc.width, h = hc.height;
  const src = hc.getContext('2d').getImageData(0, 0, w, h).data;
  const out = makeCanvas(w, h);
  const ctx = out.getContext('2d');
  const img = ctx.createImageData(w, h);
  const d = img.data;
  const H = (x, y) => src[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (H(x + 1, y) - H(x - 1, y)) * strength;
      const dy = (H(x, y + 1) - H(x, y - 1)) * strength;
      let nx = -dx, ny = dy, nz = 1;
      const l = Math.hypot(nx, ny, nz);
      nx /= l; ny /= l; nz /= l;
      const i = (y * w + x) * 4;
      d[i] = (nx * 0.5 + 0.5) * 255;
      d[i + 1] = (ny * 0.5 + 0.5) * 255;
      d[i + 2] = (nz * 0.5 + 0.5) * 255;
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return out;
}

function grime(c, amount, scale, bottomDark = 0, tint = null) {
  pixelPass(c, (d, i, u, v) => {
    const n = fbm(u, v, scale, 4);
    const n2 = fbm(u + 0.37, v * 0.25, scale * 2, 3);
    let f = 1 - amount + amount * 1.6 * n;
    f *= 1 - bottomDark * Math.pow(v, 6);
    f *= 0.94 + 0.12 * n2;
    d[i] *= f; d[i + 1] *= f; d[i + 2] *= f;
    if (tint) {
      const t = Math.max(0, n2 - 0.55) * tint[3];
      d[i] += (tint[0] - d[i]) * t;
      d[i + 1] += (tint[1] - d[i + 1]) * t;
      d[i + 2] += (tint[2] - d[i + 2]) * t;
    }
  });
}

/* --------------------------------------------- Wandpaneele */
function panelSet(o) {
  const col = makeCanvas(S), hgt = makeCanvas(S), emi = makeCanvas(S);
  const g = col.getContext('2d'), h = hgt.getContext('2d'), e = emi.getContext('2d');
  const Y = (m) => S - m * PPM; // Meter -> Canvas-Y
  g.fillStyle = o.base; g.fillRect(0, 0, S, S);
  h.fillStyle = '#b0b0b0'; h.fillRect(0, 0, S, S);
  e.fillStyle = '#000'; e.fillRect(0, 0, S, S);

  const bands = [
    [0, 0.3, o.baseboard, 0.55],
    [0.3, 1.0, o.lower || o.base, 0.8],
    [1.0, 1.12, o.band, 0.45],
    [1.12, 2.45, o.base, 0.85],
    [2.45, 3.6, o.upper || o.base, 0.85],
    [3.6, 4.0, o.trim, 0.6],
  ];
  const cols = o.cols || 2;
  const pw = S / cols;
  for (const [a, b, color, hv] of bands) {
    const y0 = Y(b), y1 = Y(a);
    for (let cI = 0; cI < cols; cI++) {
      const x0 = cI * pw;
      g.fillStyle = color;
      g.fillRect(x0 + 2, y0 + 2, pw - 4, y1 - y0 - 4);
      h.fillStyle = `rgb(${hv * 255},${hv * 255},${hv * 255})`;
      h.fillRect(x0 + 3, y0 + 3, pw - 6, y1 - y0 - 6);
      // Fase / Lichtkante
      g.fillStyle = 'rgba(255,255,255,0.10)';
      g.fillRect(x0 + 2, y0 + 2, pw - 4, 2);
      g.fillStyle = 'rgba(0,0,0,0.25)';
      g.fillRect(x0 + 2, y1 - 4, pw - 4, 2);
      if (o.rivets && b - a > 0.5) {
        g.fillStyle = 'rgba(20,24,28,0.7)';
        h.fillStyle = '#fff';
        for (const [rx, ry] of [[x0 + 12, y0 + 12], [x0 + pw - 12, y0 + 12], [x0 + 12, y1 - 12], [x0 + pw - 12, y1 - 12]]) {
          g.beginPath(); g.arc(rx, ry, 3.2, 0, 7); g.fill();
          h.beginPath(); h.arc(rx, ry, 3.2, 0, 7); h.fill();
        }
      }
    }
  }
  // Lüftungsgitter
  if (o.vents) {
    const vx = pw * (cols > 2 ? 1 : 0) + pw * 0.2, vy = Y(2.2), vw = pw * 0.6, vh = 0.5 * PPM;
    for (let i = 0; i < 9; i++) {
      const yy = vy + 6 + i * (vh / 9);
      g.fillStyle = 'rgba(5,8,10,0.85)'; g.fillRect(vx, yy, vw, 5);
      h.fillStyle = '#202020'; h.fillRect(vx, yy, vw, 5);
    }
  }
  // Warnstreifen im Sockel
  if (o.hazard) {
    g.save();
    g.beginPath(); g.rect(0, Y(0.3) + 4, S, 0.3 * PPM - 8); g.clip();
    for (let x = -64; x < S + 64; x += 32) {
      g.fillStyle = '#d9a514';
      g.beginPath(); g.moveTo(x, Y(0)); g.lineTo(x + 16, Y(0)); g.lineTo(x + 48, Y(0.3)); g.lineTo(x + 32, Y(0.3)); g.fill();
    }
    g.restore();
  }
  // Leuchtstreifen
  if (o.strip) {
    const sy = Y(1.06) - 3;
    g.fillStyle = o.stripColor || '#bfe'; g.fillRect(0, sy, S, 6);
    e.fillStyle = '#fff'; e.fillRect(0, sy, S, 6);
    e.fillStyle = 'rgba(255,255,255,0.25)'; e.fillRect(0, sy - 3, S, 12);
  }
  // Fugen zwischen Spalten
  for (let cI = 0; cI <= cols; cI++) {
    g.fillStyle = o.seam; g.fillRect(cI * pw - 2, 0, 4, S);
    h.fillStyle = '#000'; h.fillRect(cI * pw - 2, 0, 4, S);
  }
  grime(col, o.grime ?? 0.35, 4, o.bottomDark ?? 0.25, o.tint);
  return { col, nrm: heightToNormal(hgt, 3), emi };
}

/* --------------------------------------------- Boden */
function floorSet(o) {
  const col = makeCanvas(S), hgt = makeCanvas(S);
  const g = col.getContext('2d'), h = hgt.getContext('2d');
  g.fillStyle = o.seam; g.fillRect(0, 0, S, S);
  h.fillStyle = '#000'; h.fillRect(0, 0, S, S);
  const n = o.plates || 4, pw = S / n;
  const r = mulberry32(o.seed || 3);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const x0 = x * pw, y0 = y * pw;
      const shade = 0.92 + r() * 0.12;
      g.fillStyle = o.base; g.globalAlpha = 1; g.fillRect(x0 + 3, y0 + 3, pw - 6, pw - 6);
      g.fillStyle = `rgba(0,0,0,${1 - shade})`; g.fillRect(x0 + 3, y0 + 3, pw - 6, pw - 6);
      h.fillStyle = '#9a9a9a'; h.fillRect(x0 + 4, y0 + 4, pw - 8, pw - 8);
      if (o.tread && (x + y) % 2 === 0) {
        for (let ty = 8; ty < pw - 8; ty += 14) {
          for (let tx = 8 + ((ty / 14) % 2) * 7; tx < pw - 10; tx += 14) {
            const cx = x0 + tx, cy = y0 + ty;
            g.fillStyle = 'rgba(255,255,255,0.08)';
            g.save(); g.translate(cx, cy); g.rotate(((ty / 14) % 2 ? 1 : -1) * 0.7); g.fillRect(-5, -1.5, 10, 3); g.restore();
            h.fillStyle = '#ddd';
            h.save(); h.translate(cx, cy); h.rotate(((ty / 14) % 2 ? 1 : -1) * 0.7); h.fillRect(-5, -1.5, 10, 3); h.restore();
          }
        }
      }
      if (o.screws) {
        g.fillStyle = 'rgba(0,0,0,0.5)'; h.fillStyle = '#fff';
        for (const [sx, sy] of [[10, 10], [pw - 10, 10], [10, pw - 10], [pw - 10, pw - 10]]) {
          g.beginPath(); g.arc(x0 + sx, y0 + sy, 2.6, 0, 7); g.fill();
          h.beginPath(); h.arc(x0 + sx, y0 + sy, 2.6, 0, 7); h.fill();
        }
      }
    }
  }
  if (o.markings) {
    g.fillStyle = 'rgba(220,170,30,0.55)';
    g.fillRect(0, S - 18, S, 8);
  }
  grime(col, o.grime ?? 0.45, 4, 0, o.tint);
  // Abrieb: hellere Flecken
  pixelPass(col, (d, i, u, v) => {
    const w = fbm(u + 0.5, v + 0.2, 8, 3);
    if (w > 0.62) { const k = (w - 0.62) * 0.9; d[i] += 90 * k; d[i + 1] += 95 * k; d[i + 2] += 100 * k; }
  });
  return { col, nrm: heightToNormal(hgt, 2.5) };
}

function grateSet() {
  const col = makeCanvas(S), hgt = makeCanvas(S);
  const g = col.getContext('2d'), h = hgt.getContext('2d');
  g.fillStyle = '#07090a'; g.fillRect(0, 0, S, S);
  h.fillStyle = '#000'; h.fillRect(0, 0, S, S);
  const step = 32;
  for (let i = 0; i < S; i += step) {
    g.fillStyle = '#4b5156'; g.fillRect(i, 0, 7, S); g.fillRect(0, i, S, 5);
    h.fillStyle = '#fff'; h.fillRect(i, 0, 7, S);
    h.fillStyle = '#aaa'; h.fillRect(0, i, S, 5);
  }
  for (let i = 0; i < S; i += 128) {
    g.fillStyle = '#5a6066'; g.fillRect(i, 0, 12, S); g.fillRect(0, i, S, 12);
    h.fillStyle = '#fff'; h.fillRect(i, 0, 12, S); h.fillRect(0, i, S, 12);
  }
  grime(col, 0.5, 4, 0, [80, 60, 40, 0.6]);
  return { col, nrm: heightToNormal(hgt, 3) };
}

function ceilingSet(o) {
  const col = makeCanvas(S), hgt = makeCanvas(S), emi = makeCanvas(S);
  const g = col.getContext('2d'), h = hgt.getContext('2d'), e = emi.getContext('2d');
  g.fillStyle = '#15191c'; g.fillRect(0, 0, S, S);
  h.fillStyle = '#000'; h.fillRect(0, 0, S, S);
  e.fillStyle = '#000'; e.fillRect(0, 0, S, S);
  const pw = S / 4;
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    g.fillStyle = o.base; g.fillRect(x * pw + 3, y * pw + 3, pw - 6, pw - 6);
    h.fillStyle = '#999'; h.fillRect(x * pw + 4, y * pw + 4, pw - 8, pw - 8);
  }
  // Lichtpaneel
  g.fillStyle = '#dfe'; g.fillRect(pw + 14, pw + 40, pw * 2 - 28, pw - 80);
  e.fillStyle = '#fff'; e.fillRect(pw + 14, pw + 40, pw * 2 - 28, pw - 80);
  h.fillStyle = '#555'; h.fillRect(pw + 8, pw + 34, pw * 2 - 16, pw - 68);
  // Lüftung
  for (let i = 0; i < 8; i++) {
    g.fillStyle = '#050607'; g.fillRect(pw * 3 + 20, pw * 3 + 20 + i * 11, pw - 40, 6);
  }
  grime(col, 0.4, 4, 0);
  return { col, nrm: heightToNormal(hgt, 2), emi };
}

function hullSet() {
  const col = makeCanvas(S), hgt = makeCanvas(S);
  const g = col.getContext('2d'), h = hgt.getContext('2d');
  g.fillStyle = '#1d2226'; g.fillRect(0, 0, S, S);
  h.fillStyle = '#000'; h.fillRect(0, 0, S, S);
  const r = mulberry32(11);
  const rows = 8, ph = S / rows;
  for (let y = 0; y < rows; y++) {
    const off = (y % 2) * 64;
    for (let x = -1; x < 4; x++) {
      const x0 = x * 128 + off;
      const sh = 0.85 + r() * 0.25;
      g.fillStyle = `rgb(${72 * sh},${82 * sh},${88 * sh})`;
      g.fillRect(x0 + 2, y * ph + 2, 124, ph - 4);
      h.fillStyle = '#a0a0a0'; h.fillRect(x0 + 3, y * ph + 3, 122, ph - 6);
      g.fillStyle = 'rgba(15,18,20,0.8)'; h.fillStyle = '#fff';
      for (let k = 0; k < 6; k++) {
        const rx = x0 + 10 + k * 21;
        g.beginPath(); g.arc(rx, y * ph + 8, 2.4, 0, 7); g.fill();
        h.beginPath(); h.arc(rx, y * ph + 8, 2.4, 0, 7); h.fill();
      }
    }
  }
  grime(col, 0.55, 4, 0, [60, 75, 55, 0.9]);
  // Rostschlieren und Sediment
  pixelPass(col, (d, i, u, v) => {
    const streak = fbm(u * 1, v * 0.08, 16, 3);
    if (streak > 0.58) { const k = (streak - 0.58) * 1.6; d[i] = d[i] * (1 - k) + 95 * k; d[i + 1] = d[i + 1] * (1 - k) + 62 * k; d[i + 2] = d[i + 2] * (1 - k) + 40 * k; }
    const spots = fbm(u + 0.3, v + 0.7, 32, 2);
    if (spots > 0.66) { const k = Math.min(1, (spots - 0.66) * 4); d[i] = d[i] * (1 - k) + 120 * k; d[i + 1] = d[i + 1] * (1 - k) + 125 * k; d[i + 2] = d[i + 2] * (1 - k) + 110 * k; }
  });
  return { col, nrm: heightToNormal(hgt, 2.5) };
}

function rockSet() {
  const col = makeCanvas(S), hgt = makeCanvas(S);
  const hd = [];
  pixelPass(hgt, (d, i, u, v) => {
    const n = fbm(u, v, 4, 5);
    const ridge = 1 - Math.abs(fbm(u + 0.2, v + 0.6, 8, 3) * 2 - 1);
    const val = Math.min(1, n * 0.75 + Math.pow(ridge, 6) * 0.35);
    d[i] = d[i + 1] = d[i + 2] = val * 255; d[i + 3] = 255;
    hd.push(val);
  });
  let k = 0;
  pixelPass(col, (d, i, u, v) => {
    const val = hd[k++];
    const tint = fbm(u + 0.9, v + 0.1, 2, 3);
    const crack = fbm(u * 2, v * 2, 16, 2);
    let c = 0.25 + val * 0.55;
    if (crack < 0.32) c *= 0.55;
    d[i] = (38 + 30 * tint) * c * 2.2;
    d[i + 1] = (44 + 22 * tint) * c * 2.2;
    d[i + 2] = (50 + 12 * tint) * c * 2.2;
    d[i + 3] = 255;
  });
  return { col, nrm: heightToNormal(hgt, 6) };
}

function sandSet() {
  const col = makeCanvas(S), hgt = makeCanvas(S);
  const hd = [];
  pixelPass(hgt, (d, i, u, v) => {
    const warp = fbm(u, v, 2, 3) * 0.6;
    const ripple = Math.sin((v + warp) * Math.PI * 2 * 9) * 0.5 + 0.5;
    const fine = fbm(u, v, 32, 3);
    const val = ripple * 0.45 + fine * 0.55;
    d[i] = d[i + 1] = d[i + 2] = val * 255; d[i + 3] = 255;
    hd.push(val);
  });
  let k = 0;
  pixelPass(col, (d, i, u, v) => {
    const val = hd[k++];
    const patch = fbm(u + 0.4, v + 0.8, 4, 4);
    const pebble = fbm(u + 0.1, v + 0.3, 64, 2);
    let c = 0.75 + val * 0.3 - (patch < 0.42 ? 0.2 : 0);
    if (pebble > 0.7) c *= 0.6;
    d[i] = 78 * c; d[i + 1] = 86 * c; d[i + 2] = 84 * c; d[i + 3] = 255;
  });
  return { col, nrm: heightToNormal(hgt, 2) };
}

function hazardTex() {
  const c = makeCanvas(256, 64);
  const g = c.getContext('2d');
  g.fillStyle = '#16181a'; g.fillRect(0, 0, 256, 64);
  for (let x = -64; x < 320; x += 48) {
    g.fillStyle = '#e0aa18';
    g.beginPath(); g.moveTo(x, 64); g.lineTo(x + 24, 64); g.lineTo(x + 88, 0); g.lineTo(x + 64, 0); g.fill();
  }
  grime(c, 0.35, 4, 0);
  return c;
}

/* --------------------------------------------- Schilder & Bildschirme */
export function makeSignTexture(lines, o = {}) {
  const w = o.w || 512, h = o.h || 128;
  const c = makeCanvas(w, h);
  const g = c.getContext('2d');
  g.fillStyle = o.bg || '#0b1418'; g.fillRect(0, 0, w, h);
  if (o.border !== false) {
    g.strokeStyle = o.fg || '#58f0e2'; g.lineWidth = 4; g.globalAlpha = 0.7;
    g.strokeRect(6, 6, w - 12, h - 12); g.globalAlpha = 1;
  }
  g.fillStyle = o.fg || '#58f0e2';
  g.textBaseline = 'middle';
  g.textAlign = o.align || 'center';
  const x = o.align === 'left' ? 28 : w / 2;
  const sizes = o.sizes || [h * 0.42, h * 0.2];
  let y = lines.length === 1 ? h / 2 : h * 0.38;
  // Platz innerhalb des Rahmens: Text wird verkleinert, bis er hineinpasst
  const room = w - (o.border === false ? 24 : 44) - (o.align === 'left' ? 16 : 0);
  lines.forEach((t, i) => {
    let size = sizes[Math.min(i, sizes.length - 1)];
    const font = (s) => `${i === 0 ? 700 : 500} ${s}px Oxanium, "Barlow", "Segoe UI", sans-serif`;
    g.font = font(size);
    const tw = g.measureText(t).width;
    if (tw > room) { size = Math.max(8, Math.floor(size * room / tw)); g.font = font(size); }
    g.fillText(t, x, y);
    y += sizes[Math.min(i, sizes.length - 1)] * 0.62 + sizes[Math.min(i + 1, sizes.length - 1)] * 0.62;
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function makeTextTexture(text, o = {}) {
  const w = o.w || 1024, h = o.h || 256;
  const c = makeCanvas(w, h);
  const g = c.getContext('2d');
  g.clearRect(0, 0, w, h);
  g.font = `${o.weight || 800} ${o.size || 170}px Oxanium, "Barlow", "Segoe UI", sans-serif`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = o.color || '#d7dde0';
  g.fillText(text, w / 2, h / 2 + 6);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* --------------------------------------------- Umgebungs-Map */
function makeEnvironment(renderer) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05090c);
  const box = new THREE.Mesh(new THREE.BoxGeometry(20, 10, 20), new THREE.MeshBasicMaterial({ color: 0x0c151a, side: THREE.BackSide }));
  scene.add(box);
  const strip = (x, y, z, w, h, d, color, k) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k) }));
    m.position.set(x, y, z);
    scene.add(m);
  };
  strip(0, 4.8, 0, 6, 0.1, 2, 0xcfe9f0, 2.2);
  strip(-9.8, 1, 0, 0.1, 0.15, 16, 0x3ee6d8, 3);
  strip(9.8, 1, 0, 0.1, 0.15, 16, 0x3ee6d8, 3);
  strip(0, 2.5, -9.8, 8, 2, 0.1, 0x16323b, 1.6);
  strip(0, -4.9, 0, 18, 0.1, 18, 0x111a1f, 1);
  const pm = new THREE.PMREMGenerator(renderer);
  const env = pm.fromScene(scene, 0.03).texture;
  pm.dispose();
  return env;
}

/* --------------------------------------------- Bibliothek */
export function createMaterialLibrary(renderer) {
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const tex = (canvas, srgb = true, rep = 1) => {
    const t = new THREE.CanvasTexture(canvas);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = aniso;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.repeat.set(rep, rep);
    return t;
  };
  const upper = (t) => {
    const c = t.clone();
    c.repeat.set(1, 0.6);
    c.offset.set(0, 0.29);
    c.needsUpdate = true;
    return c;
  };

  const P = {
    std: panelSet({ base: '#56616b', lower: '#4b555e', baseboard: '#2b3136', band: '#272d31', upper: '#5b6670', trim: '#2f363b', seam: '#14181b', rivets: true, vents: true, strip: true, stripColor: '#c8fff7', cols: 2 }),
    lab: panelSet({ base: '#aeb8bd', lower: '#9ba6ac', baseboard: '#4d575d', band: '#3c464c', upper: '#b8c2c6', trim: '#6c767c', seam: '#59636a', rivets: false, vents: true, strip: true, stripColor: '#e6fffb', cols: 4, grime: 0.22, bottomDark: 0.15 }),
    office: panelSet({ base: '#7b766c', lower: '#5a554d', baseboard: '#2f2c28', band: '#3a3631', upper: '#847f74', trim: '#4a463f', seam: '#26231f', rivets: false, vents: false, strip: true, stripColor: '#fff3df', cols: 2, grime: 0.28 }),
    ind: panelSet({ base: '#3d4449', lower: '#353b40', baseboard: '#202427', band: '#1d2124', upper: '#424a50', trim: '#24292c', seam: '#0b0d0e', rivets: true, vents: true, hazard: true, strip: true, stripColor: '#bff', cols: 2, grime: 0.5, bottomDark: 0.35, tint: [90, 60, 35, 0.8] }),
    outpost: panelSet({ base: '#3e4740', lower: '#343c36', baseboard: '#1e2320', band: '#1b1f1c', upper: '#434c45', trim: '#232825', seam: '#0c0e0c', rivets: true, vents: false, strip: false, cols: 2, grime: 0.6, bottomDark: 0.4, tint: [100, 70, 40, 1] }),
  };
  const F = {
    std: floorSet({ base: '#3f474e', seam: '#101315', tread: true, screws: true, seed: 5 }),
    lab: floorSet({ base: '#8e989d', seam: '#4a5257', plates: 8, tread: false, screws: false, grime: 0.25, seed: 9 }),
    office: floorSet({ base: '#3d3a36', seam: '#1a1816', plates: 4, tread: false, screws: false, grime: 0.3, seed: 12 }),
  };
  const G = grateSet();
  const C = ceilingSet({ base: '#2a3034' });
  const H = hullSet();
  const R = rockSet();
  const SA = sandSet();

  const env = makeEnvironment(renderer);

  const std = (o) => new THREE.MeshStandardMaterial(o);
  const M = {};
  const wallMat = (key, set, color, emissive, rough = 0.55, metal = 0.55) => {
    const map = tex(set.col), normalMap = tex(set.nrm, false), emissiveMap = tex(set.emi, false);
    M['wall_' + key] = std({ map, normalMap, emissiveMap, emissive, emissiveIntensity: 0.4, roughness: rough, metalness: metal, color });
    M['wall_' + key + '_up'] = std({ map: upper(map), normalMap: upper(normalMap), roughness: rough, metalness: metal, color });
  };
  wallMat('std', P.std, 0xffffff, 0x63f2e6);
  wallMat('lab', P.lab, 0xffffff, 0x9ff6ff, 0.55, 0.35);
  wallMat('office', P.office, 0xffffff, 0xfff0d8, 0.6, 0.3);
  wallMat('ind', P.ind, 0xffffff, 0x63f2e6, 0.6, 0.6);
  wallMat('outpost', P.outpost, 0xffffff, 0x000000, 0.7, 0.5);

  M.floor_std = std({ map: tex(F.std.col), normalMap: tex(F.std.nrm, false), roughness: 0.5, metalness: 0.65 });
  M.floor_lab = std({ map: tex(F.lab.col), normalMap: tex(F.lab.nrm, false), roughness: 0.45, metalness: 0.3 });
  M.floor_office = std({ map: tex(F.office.col), normalMap: tex(F.office.nrm, false), roughness: 0.75, metalness: 0.2 });
  M.floor_grate = std({ map: tex(G.col), normalMap: tex(G.nrm, false), roughness: 0.55, metalness: 0.75 });
  M.ceiling = std({ map: tex(C.col), normalMap: tex(C.nrm, false), emissiveMap: tex(C.emi, false), emissive: 0xdff8ff, emissiveIntensity: 0.0, roughness: 0.7, metalness: 0.4 });
  M.hull = std({ map: tex(H.col), normalMap: tex(H.nrm, false), roughness: 0.82, metalness: 0.45 });
  M.roof = std({ map: tex(H.col), normalMap: tex(H.nrm, false), roughness: 0.9, metalness: 0.35, color: 0x9aa4a8 });
  M.rock = std({ map: tex(R.col), normalMap: tex(R.nrm, false), roughness: 0.95, metalness: 0.05, color: 0xb8c4c8 });
  M.rockDark = std({ map: tex(R.col), normalMap: tex(R.nrm, false), roughness: 0.95, metalness: 0.05, color: 0x6f7b80 });
  M.sand = std({ map: tex(SA.col), normalMap: tex(SA.nrm, false), roughness: 1, metalness: 0, vertexColors: true });
  M.sand.normalScale.set(0.8, 0.8);
  const hz = tex(hazardTex());
  M.hazard = std({ map: hz, roughness: 0.6, metalness: 0.3 });

  M.metalDark = std({ color: 0x2a3036, roughness: 0.56, metalness: 0.85 });
  M.metal = std({ color: 0x6b757d, roughness: 0.5, metalness: 0.9 });
  M.metalLight = std({ color: 0xa9b3b8, roughness: 0.46, metalness: 0.85 });
  M.paintWhite = std({ color: 0xc9d0d3, roughness: 0.45, metalness: 0.15 });
  M.paintBlue = std({ color: 0x23495a, roughness: 0.5, metalness: 0.3 });
  M.paintOrange = std({ color: 0xd2562c, roughness: 0.5, metalness: 0.25 });
  M.paintYellow = std({ color: 0xc89a18, roughness: 0.55, metalness: 0.25 });
  M.rubber = std({ color: 0x15181a, roughness: 0.9, metalness: 0.0 });
  M.fabric = std({ color: 0x2a3a44, roughness: 0.95, metalness: 0.0 });
  M.wood = std({ color: 0x5a4636, roughness: 0.7, metalness: 0.0 });
  M.rust = std({ color: 0x5a3c2a, roughness: 0.9, metalness: 0.4 });
  M.screenOff = std({ color: 0x050809, roughness: 0.38, metalness: 0.5 });
  M.glass = new THREE.MeshPhysicalMaterial({ color: 0x9fd8e0, transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.1, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.5 });
  M.glassDark = new THREE.MeshPhysicalMaterial({ color: 0x3a6b75, transparent: true, opacity: 0.28, roughness: 0.1, metalness: 0.2, depthWrite: false, side: THREE.DoubleSide });

  const emissive = (color, k) => new THREE.MeshStandardMaterial({ color: 0x050505, emissive: color, emissiveIntensity: k, roughness: 0.5, metalness: 0 });
  M.lampMain = emissive(0xdff6ff, 0.05);
  M.lampEmerg = emissive(0xff3a24, 2.2);
  M.lampAux = emissive(0xffe6c4, 0.0);
  M.lampTeal = emissive(0x3ee8da, 2.0);
  M.lampExt = emissive(0xd8f4ff, 3.0);
  M.ledGreen = emissive(0x3dff8a, 2.5);
  M.ledRed = emissive(0xff3030, 2.5);
  M.ledBlue = emissive(0x3aa8ff, 2.5);
  M.ledAmber = emissive(0xffa640, 2.2);
  M.bioTeal = emissive(0x2ef0d0, 1.5);
  M.bioGreen = emissive(0x6cff9a, 1.3);
  M.bioBlue = emissive(0x4a8cff, 1.4);
  M.specimen = new THREE.MeshStandardMaterial({ color: 0x0d3a3a, emissive: 0x29d9c4, emissiveIntensity: 1.2, transparent: true, opacity: 0.55, roughness: 0.1, metalness: 0 });

  return { M, env };
}
