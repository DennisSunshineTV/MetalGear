// Kern: Mathe-Helfer, Rauschen, Speicher, Einstellungen, Eingabe und Renderer mit Post-Processing.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

/* ------------------------------------------------------------------ Mathe */
export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, lambda, dt) => lerp(a, b, 1 - Math.exp(-lambda * dt));
export function smoothstep(a, b, v) {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}
export function angleDiff(a, b) {
  let d = (b - a) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
}
export function mulberry32(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* --------------------------------------------------------------- Rauschen */
export class Noise {
  constructor(seed = 1) {
    const r = mulberry32(seed);
    const perm = Array.from({ length: 256 }, (_, i) => i);
    for (let i = 255; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [perm[i], perm[j]] = [perm[j], perm[i]];
    }
    this.p = new Uint16Array(512);
    for (let i = 0; i < 512; i++) this.p[i] = perm[i & 255];
    this.v = new Float32Array(256);
    for (let i = 0; i < 256; i++) this.v[i] = r() * 2 - 1;
  }
  n2(x, z) {
    const xi = Math.floor(x), zi = Math.floor(z);
    const xf = x - xi, zf = z - zi;
    const u = xf * xf * (3 - 2 * xf), w = zf * zf * (3 - 2 * zf);
    const p = this.p, v = this.v, X = xi & 255, Z = zi & 255;
    const a = v[p[p[X] + Z]], b = v[p[p[X + 1] + Z]];
    const c = v[p[p[X] + Z + 1]], d = v[p[p[X + 1] + Z + 1]];
    return lerp(lerp(a, b, u), lerp(c, d, u), w);
  }
  n3(x, y, z) {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
    const xf = x - xi, yf = y - yi, zf = z - zi;
    const u = xf * xf * (3 - 2 * xf), w = yf * yf * (3 - 2 * yf), q = zf * zf * (3 - 2 * zf);
    const p = this.p, v = this.v, X = xi & 255, Y = yi & 255, Z = zi & 255;
    const A = p[X] + Y, B = p[X + 1] + Y;
    const AA = p[A] + Z, AB = p[A + 1] + Z, BA = p[B] + Z, BB = p[B + 1] + Z;
    return lerp(
      lerp(lerp(v[p[AA]], v[p[BA]], u), lerp(v[p[AB]], v[p[BB]], u), w),
      lerp(lerp(v[p[AA + 1]], v[p[BA + 1]], u), lerp(v[p[AB + 1]], v[p[BB + 1]], u), w),
      q,
    );
  }
  fbm2(x, z, oct = 4) {
    let s = 0, a = 0.5, f = 1, n = 0;
    for (let i = 0; i < oct; i++) {
      s += this.n2(x * f + i * 17.3, z * f - i * 9.1) * a;
      n += a; a *= 0.5; f *= 2.03;
    }
    return s / n;
  }
  fbm3(x, y, z, oct = 3) {
    let s = 0, a = 0.5, f = 1, n = 0;
    for (let i = 0; i < oct; i++) {
      s += this.n3(x * f + i * 11.7, y * f, z * f - i * 5.3) * a;
      n += a; a *= 0.5; f *= 2.07;
    }
    return s / n;
  }
}

/* ----------------------------------------------------------------- Speicher */
// localStorage kann im Sandbox-Frame fehlen: dann bleibt der Speicher für diese Sitzung im RAM.
export const Storage = {
  mem: {},
  get(key) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw != null) return JSON.parse(raw);
    } catch (e) { /* nicht verfügbar */ }
    return key in this.mem ? this.mem[key] : null;
  },
  set(key, value) {
    this.mem[key] = value;
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* nicht verfügbar */ }
  },
  remove(key) {
    delete this.mem[key];
    try { window.localStorage.removeItem(key); } catch (e) { /* nicht verfügbar */ }
  },
};

/** Standard-Einstellungen (Einstellungen → „Standard-Einstellungen zurücksetzen“). */
export const DEFAULT_SETTINGS = {
  sensitivity: 1,
  invertY: false,
  fov: 70,
  master: 0.8,
  music: 0.5,
  sfx: 0.65,
  actions: 0.8,
  ambient: 0.5,
  voiceVol: 0.5,
  reverb: 0.5,
  quality: 'mittel',
  marker: true,
  tts: true,
  headBob: true,
  fps: false,
};
/** Standardwerte für dieses Gerät (Touch-Geräte starten mit niedriger Grafikqualität). */
export function defaultSettings() {
  const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  return { ...DEFAULT_SETTINGS, quality: coarse ? 'niedrig' : DEFAULT_SETTINGS.quality };
}
export function loadSettings() {
  return { ...defaultSettings(), ...(Storage.get('abyssal.settings') || {}) };
}
export function saveSettings(s) { Storage.set('abyssal.settings', s); }

/* ------------------------------------------------------------------ Eingabe */
const CAPTURED = ['Tab', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyF', 'KeyQ', 'KeyR', 'KeyH', 'KeyM', 'KeyG'];

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.pressedSet = new Set();
    this.dx = 0;
    this.dy = 0;
    this.locked = false;
    this.dragMode = false;
    this.dragging = false;
    this.capturing = false; // true während des Spiels
    this.move = { x: 0, z: 0 }; // virtueller Stick (Touch)
    this.onLockChange = null;

    window.addEventListener('keydown', (e) => {
      if (this.capturing && CAPTURED.includes(e.code)) e.preventDefault();
      if (e.repeat) return;
      this.keys.add(e.code);
      this.pressedSet.add(e.code);
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => { this.keys.clear(); this.dragging = false; });
    this.fails = 0;
    this.lastFail = 0;
    this.onLockFail = null;
    document.addEventListener('pointerlockchange', () => {
      this.locked = document.pointerLockElement === this.canvas;
      if (this.locked) this.fails = 0;
      if (this.onLockChange) this.onLockChange(this.locked);
    });
    document.addEventListener('pointerlockerror', () => {
      this.locked = false;
      this.lockFailed();
    });
    window.addEventListener('mousemove', (e) => {
      if (this.locked || (this.dragMode && this.dragging)) {
        this.dx += e.movementX || 0;
        this.dy += e.movementY || 0;
      }
    });
    canvas.addEventListener('mousedown', (e) => {
      if (this.dragMode) this.dragging = true;
      this.pressedSet.add('Mouse' + e.button);
    });
    window.addEventListener('mouseup', () => { this.dragging = false; });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  down(code) { return this.keys.has(code); }
  pressed(code) { return this.pressedSet.has(code); }
  consume(code) { this.pressedSet.delete(code); }
  virtualDown(code, on) {
    if (on) { if (!this.keys.has(code)) this.pressedSet.add(code); this.keys.add(code); }
    else this.keys.delete(code);
  }
  virtualPress(code) { this.pressedSet.add(code); }
  requestLock() {
    if (this.dragMode || this.locked) return;
    if (!this.canvas.requestPointerLock) { this.dragMode = true; return; }
    try {
      const p = this.canvas.requestPointerLock();
      if (p && typeof p.catch === 'function') p.catch(() => this.lockFailed());
    } catch (e) {
      this.lockFailed();
    }
  }
  /** Ein einzelner Fehlschlag (z. B. direkt nach Esc) ist normal; erst wiederholte schalten auf Ziehen um. */
  lockFailed() {
    const now = performance.now();
    if (now - this.lastFail < 400) return;
    this.lastFail = now;
    this.fails++;
    if (this.fails >= 2) this.dragMode = true;
    if (this.onLockFail) this.onLockFail(this.dragMode);
  }
  exitLock() {
    try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) { /* egal */ }
  }
  clear() { this.keys.clear(); this.pressedSet.clear(); this.dx = 0; this.dy = 0; }
  endFrame() { this.pressedSet.clear(); this.dx = 0; this.dy = 0; }
}

/* ---------------------------------------------------------------- Renderer */
const FinalShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uWet: { value: 0 },
    uDamage: { value: 0 },
    uFlash: { value: 0 },
    uLowO2: { value: 0 },
    uFade: { value: 0 },
    uGrain: { value: 0.012 },
    uChroma: { value: 0.012 },
    uRes: { value: new THREE.Vector2(1, 1) },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime, uWet, uDamage, uFlash, uLowO2, uFade, uGrain, uChroma;
    uniform vec2 uRes;
    varying vec2 vUv;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main() {
      vec2 uv = vUv;
      uv += uWet * 0.0018 * vec2(sin(uv.y * 23.0 + uTime * 1.6), cos(uv.x * 19.0 + uTime * 1.2));
      vec2 c = uv - 0.5;
      float r2 = dot(c, c);
      float ca = uChroma * (0.5 + uWet) * r2 * 4.0;
      vec3 col;
      col.r = texture2D(tDiffuse, uv + c * ca).r;
      col.g = texture2D(tDiffuse, uv).g;
      col.b = texture2D(tDiffuse, uv - c * ca).b;
      float vig = 1.0 - smoothstep(0.12, 0.62, r2 * (1.15 + uWet * 0.25));
      col *= mix(0.32, 1.0, vig);
      float edge = smoothstep(0.04, 0.45, r2);
      col = mix(col, col * vec3(1.5, 0.3, 0.25) + vec3(0.05, 0.0, 0.0), clamp(uDamage, 0.0, 1.0) * edge);
      float g = dot(col, vec3(0.299, 0.587, 0.114));
      col = mix(col, vec3(g) * vec3(0.6, 0.85, 1.15), uLowO2 * 0.7 * edge);
      col += uFlash * vec3(0.85, 1.0, 1.0);
      col += (hash(uv * uRes + fract(uTime * 7.13) * 91.0) - 0.5) * uGrain;
      col *= 1.0 - uFade;
      gl_FragColor = vec4(max(col, 0.0), 1.0);
    }
  `,
};

/**
 * Grafikstufen. Die Renderauflösung richtet sich nach dem Bildschirm:
 * res = Anteil der echten Bildschirmauflösung, min = Untergrenze (Hoch rendert
 * auch auf normalen Monitoren mindestens 1,5-fach = Supersampling), max = Obergrenze,
 * budget = höchstens so viele Pixel pro Bild, damit große Monitore flüssig bleiben.
 */
export const QUALITY = {
  niedrig: { res: 0.7, max: 1, budget: 2.2e6, bloom: false, shadows: false, samples: 0, shadowSize: 512, particles: 0.5 },
  mittel: { res: 1, max: 1.5, budget: 4.2e6, bloom: true, shadows: true, samples: 2, shadowSize: 1024, particles: 1 },
  hoch: { res: 1, min: 1.5, max: 2, budget: 7e6, bloom: true, shadows: true, samples: 4, shadowSize: 2048, particles: 1.4 },
};

/** Pixelverhältnis für eine Stufe bei der aktuellen Fenstergröße. */
export function pixelRatioFor(q, w, h) {
  const dpr = window.devicePixelRatio || 1;
  let pr = dpr * q.res;
  if (q.min) pr = Math.max(pr, q.min);
  if (q.max) pr = Math.min(pr, q.max);
  if (q.budget && w * h * pr * pr > q.budget) pr = Math.sqrt(q.budget / (w * h));
  return Math.max(0.5, pr);
}

export class GameRenderer {
  constructor(canvas) {
    const r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.15;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer = r;
    this.quality = QUALITY.mittel;
    this.qualityName = 'mittel';
    this.fx = new ShaderPass(FinalShader);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.75, 0.6, 0.9);
    this.bloomBase = 0.75;
    this.renderPass = new RenderPass(new THREE.Scene(), new THREE.PerspectiveCamera());
    this.output = new OutputPass();
    this.composer = null;
    this.size = new THREE.Vector2(1, 1);
    this.setQuality('mittel');
    window.addEventListener('resize', () => this.resize());
  }

  setQuality(name) {
    this.qualityName = QUALITY[name] ? name : 'mittel';
    this.quality = QUALITY[this.qualityName];
    const r = this.renderer;
    const w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight);
    r.setPixelRatio(pixelRatioFor(this.quality, w, h));
    r.setSize(w, h, false);
    const pr = r.getPixelRatio();
    const target = new THREE.WebGLRenderTarget(Math.floor(w * pr), Math.floor(h * pr), {
      type: THREE.HalfFloatType,
      samples: this.quality.samples,
    });
    if (this.composer) this.composer.dispose();
    this.composer = new EffectComposer(r, target);
    this.composer.addPass(this.renderPass);
    this.bloom.enabled = this.quality.bloom;
    this.composer.addPass(this.bloom);
    this.composer.addPass(this.fx);
    this.composer.addPass(this.output);
    this.resize();
  }

  resize() {
    const w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight);
    const want = pixelRatioFor(this.quality, w, h);
    if (Math.abs(want - this.renderer.getPixelRatio()) > 0.01) {
      this.renderer.setPixelRatio(want);
      this.composer.setPixelRatio(want);
    }
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
    const pr = this.renderer.getPixelRatio();
    this.fx.uniforms.uRes.value.set(w * pr, h * pr);
    this.size.set(w, h);
    if (this.onResize) this.onResize(w, h);
  }

  render(scene, camera, time) {
    this.renderPass.scene = scene;
    this.renderPass.camera = camera;
    this.fx.uniforms.uTime.value = time;
    this.composer.render();
  }
}
