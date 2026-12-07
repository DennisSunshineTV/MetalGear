// Spielsteuerung: Zustände, Schleife, Energie, Sauerstoff, Entdeckung, Dialoge, Scannen, Speichern und Finale.
import * as THREE from 'three';
import { Noise, Input, GameRenderer, Storage, loadSettings, saveSettings, clamp, damp, smoothstep } from '../core/engine.js';
import { createMaterialLibrary } from '../core/textures.js';
import { AudioEngine } from '../core/audio.js';
import { MarineSnow, LightPool } from '../world/builder.js';
import { T, isInteriorType, segmentHitsBox } from '../world/grid.js';
import * as story from '../chapters/index.js';
import { Missions, CHAPTERS, allLogIds, chapterScans } from '../chapters/index.js';
import { buildWorld, ZONES, START, CAVE_Y, W, H } from '../chapters/ch1/layout.js';
import { UNDER_Y } from '../chapters/ch2/layout.js';
import * as ch2 from '../chapters/ch2/hooks.js';
import { HAB_Y } from '../chapters/ch3/layout.js';
import * as ch3 from '../chapters/ch3/hooks.js';
import { CORE_Y, REACTOR, CORE } from '../chapters/ch4/layout.js';
import * as ch4 from '../chapters/ch4/hooks.js';
import { Player, CameraRig } from './player.js';
import { createEntities } from './entities.js';
import './crew.js';
import { UI } from '../ui/ui.js';

const SAVE_KEY = 'abyssal.save.v1';
const AUTO_KEY = 'abyssal.auto.v1';
const PULSE = 7.3;

const ENV = {
  ext: { fog: 0x05222c, dens: 0.04, sky: 0x2f7686, gnd: 0x061215, hemi: 0.85, snow: 0.7 },
  cave: { fog: 0x03171a, dens: 0.03, sky: 0x1d6062, gnd: 0x040b0c, hemi: 0.5, snow: 0.5 },
  wetIn: { fog: 0x06222a, dens: 0.032, sky: 0x2a5862, gnd: 0x060c0e, hemi: 0.55, snow: 0.5 },
  dry: { fog: 0x070b0e, dens: 0.013, sky: 0x2f4650, gnd: 0x07090b, hemi: 0.42, snow: 0.07 },
  dryLit: { fog: 0x0a1014, dens: 0.009, sky: 0x4a6470, gnd: 0x0b0e10, hemi: 0.65, snow: 0.05 },
  deck: { fog: 0x05090b, dens: 0.018, sky: 0x1e3640, gnd: 0x050708, hemi: 0.3, snow: 0.08 },
  pool: { fog: 0x072028, dens: 0.018, sky: 0x3a7480, gnd: 0x081012, hemi: 0.75, snow: 0.18 },
  hab: { fog: 0x05080a, dens: 0.02, sky: 0x1a2a30, gnd: 0x050607, hemi: 0.24, snow: 0.05 },
  habLit: { fog: 0x0b0f11, dens: 0.01, sky: 0x506670, gnd: 0x0d0d0d, hemi: 0.62, snow: 0.04 },
  cold: { fog: 0x0c1820, dens: 0.034, sky: 0x5a8aa0, gnd: 0x0a1014, hemi: 0.5, snow: 0.3 },
  core: { fog: 0x0b0807, dens: 0.017, sky: 0x5a4038, gnd: 0x0a0707, hemi: 0.5, snow: 0.05 },
  coreDark: { fog: 0x050607, dens: 0.02, sky: 0x2a2e32, gnd: 0x050505, hemi: 0.3, snow: 0.04 },
  coreRoom: { fog: 0x061214, dens: 0.016, sky: 0x2f7a7c, gnd: 0x061010, hemi: 0.6, snow: 0.14 },
  steam: { fog: 0x1a1e20, dens: 0.04, sky: 0x66767c, gnd: 0x0c0e0f, hemi: 0.6, snow: 0.35 },
  shelter: { fog: 0x0d0b09, dens: 0.012, sky: 0x6a5a48, gnd: 0x0c0a08, hemi: 0.55, snow: 0.03 },
};

const DEATH = {
  drone: 'Der Elektroschocker der Sicherheitsdrohne hat dich außer Gefecht gesetzt.',
  shock: 'Hochspannung. Ein Lichtbogen hat dich getroffen.',
  driftling: 'Die Nesselfäden der Driftlinge haben dich gelähmt.',
  o2: 'Dein Sauerstoff ist aufgebraucht.',
  pressure: 'Der Wasserstrahl aus dem Rumpfriss hat dich niedergerissen. Bei über 300 bar hält kein Anzug lange stand.',
  trance: 'Die Besatzung hat dich überwältigt. In ihren Augen war nichts mehr von ihnen selbst.',
  steam: 'Heißdampf aus dem Kühlkreislauf. Bei über zweihundert Grad hält kein Anzug lange stand.',
  radiation: 'Die Strahlung am Kern war zu stark. Dein Dosimeter hat bis zuletzt gewarnt.',
};

function packBits(arr) {
  const out = new Uint8Array(Math.ceil(arr.length / 8));
  for (let i = 0; i < arr.length; i++) if (arr[i]) out[i >> 3] |= 1 << (i & 7);
  let s = '';
  for (let i = 0; i < out.length; i++) s += String.fromCharCode(out[i]);
  return btoa(s);
}
function unpackBits(str, len) {
  const arr = new Uint8Array(len);
  try {
    const s = atob(str);
    for (let i = 0; i < len; i++) if (s.charCodeAt(i >> 3) & (1 << (i & 7))) arr[i] = 1;
  } catch (e) { /* leer */ }
  return arr;
}

export class Game {
  constructor(canvas, uiRoot) {
    this.canvas = canvas;
    this.story = story;
    this.settings = loadSettings();
    this.input = new Input(canvas);
    this.audio = new AudioEngine();
    this.renderer = new GameRenderer(canvas);
    this.renderer.setQuality(this.settings.quality);
    this.ui = new UI(this, uiRoot);
    this.state = 'loading';
    this.flags = {};
    this.inventory = new Map();
    this.logs = [];
    this.scans = [];
    this.readSet = new Set();
    this.time = 0;
    this.playTime = 0;
    this.deaths = 0;
    this.dq = [];
    this.cur = null;
    this.curT = 0;
    this.gapT = 0;
    this.timers = [];
    this.detection = 0;
    this.detectHold = 0;
    this.alerted = false;
    this.alarmT = 0;
    this.damageFx = 0;
    this.flashV = 0;
    this.flashCd = 0;
    this.scanT = 0;
    this.scanTarget = null;
    this.zoneCand = -1;
    this.zoneT = 0;
    this.zoneCur = -1;
    this.lastBanner = '';
    this.exploreT = 0;
    this.evalT = 0;
    this.lastPulseN = -1;
    this.genSeq = [];
    this.wrongCodes = 0;
    this.expectUnlock = false;
    this.lowO2T = 0;
    this.lastDamage = -99;
    this.inFinale = false;
    this.finaleT = 0;
    this.loops = [];
    this.env = { fog: new THREE.Color(ENV.ext.fog), dens: ENV.ext.dens, sky: new THREE.Color(ENV.ext.sky), gnd: new THREE.Color(ENV.ext.gnd), hemi: ENV.ext.hemi, snow: ENV.ext.snow, wet: 1 };
    this.input.onLockChange = (locked) => {
      if (!locked && this.state === 'play' && !this.expectUnlock && !this.inFinale) this.pause();
      if (!locked) this.expectUnlock = false;
    };
    this.input.onLockFail = (drag) => {
      if (drag) this.ui.notify('Mausfang nicht verfügbar: Halte die linke Maustaste gedrückt und ziehe, um dich umzusehen.', 'warn');
    };
    canvas.addEventListener('click', () => { this.audio.init(); if (this.state === 'play') this.requestLock(); });
    window.addEventListener('pointerdown', () => this.audio.init(), { capture: true });
  }

  /* ================================================================ Aufbau */
  async init() {
    const step = (p, t) => { this.ui.loading(p, t); return new Promise((r) => setTimeout(r, 30)); };
    await step(0.05, 'Materialien werden erzeugt …');
    const { M, env } = createMaterialLibrary(this.renderer.renderer);
    M.lampDeck = M.lampMain.clone();
    M.lampHab = M.lampMain.clone();
    M.lampCore = M.lampMain.clone();
    this.M = M;
    const scene = new THREE.Scene();
    scene.environment = env;
    scene.environmentIntensity = 0.45;
    scene.background = this.env.fog.clone();
    scene.fog = new THREE.FogExp2(this.env.fog.clone(), this.env.dens);
    this.scene = scene;
    this.camera = new THREE.PerspectiveCamera(this.settings.fov, window.innerWidth / Math.max(1, window.innerHeight), 0.08, 260);
    this.renderer.onResize = (w, h) => { this.camera.aspect = w / Math.max(1, h); this.camera.updateProjectionMatrix(); };
    this.renderer.resize();
    this.pool = new LightPool(scene, 10);
    this.pool.gate = (a) => this.lightGate(a);
    await step(0.25, 'Station wird errichtet …');
    this.world = buildWorld({ scene, M, pool: this.pool, noise: new Noise(1337), onProgress: (p, t) => this.ui.loading(0.25 + p * 0.55, t) });
    await step(0.82, 'Systeme werden gestartet …');
    this.hemi = new THREE.HemisphereLight(this.env.sky, this.env.gnd, this.env.hemi);
    scene.add(this.hemi);
    this.snow = new MarineSnow(3600, 34);
    scene.add(this.snow.points);
    this.player = new Player(this);
    this.rig = new CameraRig(this.camera);
    this.mission = new Missions(this);
    this.entities = createEntities(this, this.world.specs);
    this.byId = new Map(this.entities.filter((e) => e.id).map((e) => [e.id, e]));
    this.drone = this.entities.find((e) => e.scannable === 'drone');
    this.airlock = this.byId.get('airlock');
    this.leviathan = this.entities.find((e) => e.scannable === 'leviathan');
    this.explored = this.world.floors.map(() => new Uint8Array(W * H));
    ch2.attach(this);
    ch3.attach(this);
    ch4.attach(this);
    this.flashAnchor = this.pool.add({ x: 0, y: -999, z: 0, color: 0xeaffff, intensity: 0, distance: 14, group: 'always', priority: 50, bothFloors: true });
    this.applySettings(true);
    this.resetState();
    this.placeStart();
    this.updatePowerVisuals();
    await step(0.92, 'Shader werden vorbereitet …');
    try { this.renderer.renderer.compile(scene, this.camera); } catch (e) { /* optional */ }
    await step(1, 'Bereit.');
    this.last = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }

  /** Nach dem Laden: Titel zeigen oder Hot-Reload-Stand wiederherstellen. */
  boot(hot) {
    this.ui.loaded();
    if (hot && hot.save) {
      this.apply(hot.save);
      this.state = 'play';
      this.ui.setHud(true);
      this.pause();
      return;
    }
    this.toTitle();
  }

  hotState() {
    const inGame = ['play', 'ui', 'paused', 'cutscene'].includes(this.state) && !this.player?.dead;
    return { save: inGame ? this.snapshot() : null };
  }

  resetState() {
    this.flags = {};
    this.inventory = new Map([['scanner', 1], ['datadrive', 1]]);
    this.logs = [];
    this.scans = [];
    this.readSet = new Set();
    this.playTime = 0;
    this.deaths = 0;
    this.dq = [];
    this.cur = null;
    this.timers = [];
    this.detection = 0;
    this.alerted = false;
    this.genSeq = [];
    this.inFinale = false;
    this.podLaunchT = null;
    this.ch3FinaleT = null;
    this.trackerState = null;
    this.dose = 0; this.radRate = 0; this.dosState = null; this.pullT = 0; this.relayT = 0; this.ch4FinaleT = null;
    this.explored = this.world.floors.map(() => new Uint8Array(W * H));
    const p = this.player;
    p.health = 100; p.o2 = 100; p.battery = 100; p.flashlight = true; p.dead = false; p.stun = 0;
    p.model.deadT = 0;
    for (const e of this.entities) e.reset?.();
    this.mission.lastTitle = null;
  }

  placeStart() {
    const y = this.world.terrain(START.x, START.z);
    this.player.place(START.x, y, START.z, Math.PI, 0);
    this.rig.yaw = START.yaw;
    this.rig.pitch = -0.08;
    this.setFloor(0);
  }

  setFloor(f) {
    this.player.floor = f;
    this.world.groups.forEach((gr, i) => { gr.visible = i === f; });
    for (const e of this.entities) if (e.sound) e.sound.set(e.floor === f ? (e.soundVol ?? 0.6) : 0);
    this.refreshLoops();
    if (this.M) this.updatePowerVisuals();
  }

  /** Lautstärke der Raumklänge: nur auf der aktuellen Ebene und wenn ihre Bedingung erfüllt ist. */
  refreshLoops() {
    const f = this.player?.floor ?? 0;
    for (const l of this.loops) l.h.set(l.floor === f && (!l.gate || l.gate()) ? l.vol : 0);
  }

  makeLoops() {
    if (this.loopsMade || !this.audio.ctx) return;
    this.loopsMade = true;
    const add = (name, pos, floor, vol, gate = null) => { const h = this.audio.loop(name, pos, this.player.floor === floor && (!gate || gate()) ? vol : 0); if (h) this.loops.push({ h, floor, vol, gate }); };
    add('vent', new THREE.Vector3(124, 1, 125), 0, 0.9);
    add('water', new THREE.Vector3(133, 0.6, 90), 0, 0.8);
    add('formation', new THREE.Vector3(64, CAVE_Y + 2, 38.5), 1, 0.9);
    add('hum', new THREE.Vector3(134, 3, 67), 0, 0.5);
    add('water', new THREE.Vector3(87, UNDER_Y - 0.5, 102), 2, 0.7);
    add('hum', new THREE.Vector3(127, UNDER_Y + 2, 62), 2, 0.35);
    add('water', new THREE.Vector3(82, HAB_Y + 0.5, 103), 3, 0.6);
    add('vent', new THREE.Vector3(99, HAB_Y + 3.5, 95), 3, 0.45);
    add('hum', new THREE.Vector3(82, HAB_Y + 2, 107), 3, 0.4);
    const f = () => this.flags, c4 = () => (f().chapter || 1) === 4;
    add('alarm', new THREE.Vector3(REACTOR.x, 5, REACTOR.z), 0, 0.3, () => c4() && !f().dec_relay);
    add('hum', new THREE.Vector3(CORE.x, CORE_Y + 2, CORE.z), 4, 0.8, () => f().dec_core !== 'truth' && f().dec_core !== 'contain');
    add('alarm', new THREE.Vector3(120, CORE_Y + 3, 53), 4, 0.22, () => c4() && !f().dec_relay);
    add('vent', new THREE.Vector3(120.5, CORE_Y + 2, 86), 4, 0.8, () => !f().coolantOn);
    add('generator', new THREE.Vector3(120.5, CORE_Y + 1, 88), 4, 0.45, () => !!f().coolantOn && f().dec_core !== 'contain');
    add('formation', new THREE.Vector3(114.5, CORE_Y - 1, 70), 4, 0.6, () => f().dec_core !== 'contain');
  }

  /* ================================================================ Abfragen */
  entityById(id) { return this.byId.get(id); }
  hasItem(id) { return (this.inventory.get(id) || 0) > 0; }
  itemCount(id) { return this.inventory.get(id) || 0; }
  itemName(id) { return story.ITEMS[id]?.name || id; }
  addItem(id) { this.inventory.set(id, this.itemCount(id) + 1); }
  removeItem(id) { const n = this.itemCount(id) - 1; if (n > 0) this.inventory.set(id, n); else this.inventory.delete(id); }
  inRect(p, x0, z0, x1, z1) { return p.x > x0 && p.x < x1 && p.z > z0 && p.z < z1; }
  isRead(id) { return this.readSet.has(id); }

  zoneAt(floor, x, z) { return ZONES[this.world.floors[floor].zoneAtWorld(x, z)] || ZONES[0]; }
  isInterior(floor, x, z) { return isInteriorType(this.world.floors[floor].typeAt(x, z)); }
  floorAt(floor, x, z) { return this.world.floors[floor].ground(x, z); }
  ceilingAt(floor, x, z) {
    const g = this.world.floors[floor], t = g.typeAt(x, z);
    if (t === T.CAVE) return g.ceilFn(x, z) - 0.25;
    if (isInteriorType(t)) return g.baseY + (ZONES[g.zoneAtWorld(x, z)]?.h || 4);
    if (floor === 1) return g.baseY + 4;
    if (floor === 2) return g.baseY + 8;
    if (floor === 3) return g.baseY + 7;
    if (floor === 4) return g.baseY + 6;
    return 400;
  }
  surfaceAt(floor, x, z) {
    const g = this.world.floors[floor], t = g.typeAt(x, z);
    if (t === T.WATER) return 'water';
    if (t === T.EXT) return 'sand';
    if (t === T.CAVE) return 'rock';
    const zone = this.zoneAt(floor, x, z);
    if (zone.floor === 'grate' || t === T.LIFT) return 'grate';
    if (zone.floor === 'lab') return 'tile';
    if (zone.floor === 'office') return 'soft';
    return 'metal';
  }
  isWet() {
    const p = this.player;
    const zone = this.zoneAt(p.floor, p.pos.x, p.pos.z);
    if (zone.wet) return true;
    return p.floor === 0 && this.airlock && this.airlock.isWetAt(p.pos);
  }

  /** Sichtlinie (Wände, Glas, geschlossene Türen, hohe Möbel). glassClear: true = durch Glas, 'open' = über offenes Wasser. */
  lineOfSight(floor, a, b, glassClear = false) {
    const g = this.world.floors[floor];
    if (glassClear) {
      const open = glassClear === 'open';
      const dx = b.x - a.x, dz = b.z - a.z, len = Math.hypot(dx, dz), n = Math.ceil(len / 0.25);
      for (let i = 1; i < n; i++) {
        const t = g.typeAt(a.x + (dx * i) / n, a.z + (dz * i) / n);
        if (t === T.WALL || t === T.ROCK || (t === T.VOID && !open) || (t === T.GLASS && open)) return false;
      }
    } else if (g.raycast(a.x, a.z, b.x, b.z) < 0.999) return false;
    for (const bx of this.world.blockers[floor]) {
      if (bx.on === false) continue;
      const lo = Math.min(a.y, b.y), hi = Math.max(a.y, b.y);
      if (bx.y1 < lo - 0.1 || bx.y0 > hi + 0.1) continue;
      if (segmentHitsBox(a.x, a.z, b.x, b.z, bx)) {
        // Endpunkte innerhalb der Box ignorieren (z. B. Kamera an der Wand)
        const inA = a.x >= bx.x0 && a.x <= bx.x1 && a.z >= bx.z0 && a.z <= bx.z1;
        const inB = b.x >= bx.x0 && b.x <= bx.x1 && b.z >= bx.z0 && b.z <= bx.z1;
        if (!inA && !inB) return false;
      }
    }
    return true;
  }

  /* ================================================================ Energie & Licht */
  lightGate(a) {
    const f = this.flags;
    let k = 1;
    if (a.group === 'main') k = f.mainPower ? 1 : 0.12;
    else if (a.group === 'aux') k = f.auxPower || f.mainPower ? 1 : 0;
    else if (a.group === 'deck') k = f.deckPower ? 1 : 0.1;
    else if (a.group === 'hab') k = f.habLight ? 1 : 0.07;
    else if (a.group === 'core') k = this.coreLit() ? (f.dec_relay || (f.chapter || 1) < 4 ? 1 : 0.7 + 0.3 * Math.abs(Math.sin(this.time * 2.2 + a.seed))) : 0.12;
    else if (a.group === 'emerg') k = (a.floor === 2 ? f.deckPower : a.floor === 3 ? f.habLight : a.floor === 4 ? this.coreLit() : f.mainPower) ? 0.3 : 1;
    if (this.inFinale && a.floor === this.player.floor) k *= 0.55 + 0.45 * Math.abs(Math.sin(this.time * 13 + a.seed));
    return k;
  }

  /** Kernebene beleuchtet, solange der Reaktor nicht abgeschaltet ist. */
  coreLit() { const d = this.flags.dec_core; return d !== 'truth' && d !== 'contain'; }

  updatePowerVisuals() {
    const f = this.flags, M = this.M;
    M.lampMain.emissiveIntensity = f.mainPower ? 2.8 : 0.22;
    M.lampAux.emissiveIntensity = f.auxPower || f.mainPower ? 2.6 : 0.0;
    M.lampDeck.emissiveIntensity = f.deckPower ? 2.8 : 0.18;
    M.lampHab.emissiveIntensity = f.habLight ? 2.6 : 0.15;
    M.lampCore.emissiveIntensity = this.coreLit() ? 2.6 : 0.15;
    // Wände, Decken und Notlichter gehören zur Ebene, auf der Sera gerade ist
    const fl = this.player?.floor;
    const lit = fl === 2 ? f.deckPower : fl === 3 ? f.habLight : fl === 4 ? this.coreLit() : f.mainPower;
    M.lampEmerg.emissiveIntensity = lit ? 0.7 : 2.2;
    M.ceiling.emissiveIntensity = lit ? 0.75 : 0.0;
    for (const k of ['std', 'lab', 'office', 'ind']) M['wall_' + k].emissiveIntensity = lit ? 1.1 : 0.4;
  }

  /* ================================================================ Schleife */
  loop(now) {
    requestAnimationFrame((t) => this.loop(t));
    const dt = Math.min(0.05, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    this.time += dt;
    try {
      this.update(dt);
      this.render(dt);
    } catch (e) {
      console.error(e);
    }
    this.input.endFrame();
  }

  render() {
    const fx = this.renderer.fx.uniforms;
    fx.uWet.value = this.env.wet;
    fx.uDamage.value = this.damageFx;
    fx.uFlash.value = this.flashV;
    fx.uLowO2.value = this.player.o2 < 25 && this.isWet() ? 1 - this.player.o2 / 25 : 0;
    this.renderer.render(this.scene, this.camera, this.time);
  }

  update(dt) {
    const st = this.state;
    const pulsePhase = this.time % PULSE;
    const pulse = Math.pow(Math.max(0, 1 - pulsePhase / 1.4), 2);
    this.pulse = pulse;
    if (st === 'loading') return;
    if (this.audio.ctx && !this.loopsMade) this.makeLoops();
    if (st === 'title') { this.updateTitle(dt, pulse); return; }
    const sim = st === 'play' || st === 'cutscene';
    if (sim) this.simulate(dt, pulse);
    else {
      // Pause/Panels: Welt ruht, Kamera bleibt stehen
      this.rig.update(0, this.player, this, this.settings);
    }
    this.updateDialogue(sim ? dt : (st === 'ui' ? dt : 0));
    this.damageFx = Math.max(0, this.damageFx - dt * 1.4);
    this.flashV = Math.max(0, this.flashV - dt * 2.2);
    this.updateEnv(dt);
    this.pool.update(dt, this.camera.position, this.player.floor, this.time);
    this.snow.update(this.time, this.camera.position);
    this.audio.update(dt, { pos: this.camera.position, fwd: this.rig.fwd }, this.audioEnv(), this.time);
    if (this.ui.hudOn) this.ui.updateHud(this.hudState());
  }

  updateTitle(dt, pulse) {
    const a = Math.sin(this.time * 0.045) * 0.75;
    const pos = new THREE.Vector3(80 + Math.sin(a) * 27, 7.5 + Math.sin(this.time * 0.1) * 0.8, 102 + Math.cos(a) * 27);
    this.rig.override = { pos, look: new THREE.Vector3(80, 3.2, 97) };
    this.rig.update(dt, this.player, this, this.settings);
    for (const fn of this.world.anim) fn(this.time, pulse, dt);
    this.envTarget = ENV.ext;
    this.updateEnv(dt);
    this.pool.update(dt, pos, 0, this.time);
    this.snow.update(this.time, this.camera.position);
    this.player.updateLight(dt, this.camera, this.rig.fwd, true, this.renderer.quality, this.time);
    this.player.spot.intensity = 0;
    this.player.beam.visible = false;
    this.audio.update(dt, { pos: this.camera.position, fwd: this.rig.fwd }, { wet: 1, inside: 0, power: 0, cave: false }, this.time);
    this.audio.setMood('menu');
  }

  simulate(dt, pulse) {
    const inp = this.input, p = this.player, s = this.settings;
    const cut = this.state === 'cutscene';
    if (this.state === 'play' && !cut) this.playTime += dt;
    // Blick
    if (inp.locked || inp.dragMode || this.ui.touch) this.rig.look(inp.dx, inp.dy, s);
    const wet = this.isWet();
    // Tasten
    const frozen = cut || this.inFinale || p.dead;
    if (!frozen && this.state === 'play') this.hotkeys(dt);
    let ix = 0, iz = 0;
    if (inp.down('KeyW') || inp.down('ArrowUp')) iz += 1;
    if (inp.down('KeyS') || inp.down('ArrowDown')) iz -= 1;
    if (inp.down('KeyA') || inp.down('ArrowLeft')) ix -= 1;
    if (inp.down('KeyD') || inp.down('ArrowRight')) ix += 1;
    ix += inp.move.x; iz += inp.move.z;
    p.update(dt, {
      ix, iz, sprint: inp.down('ShiftLeft') || inp.down('ShiftRight'), sneak: inp.down('KeyC'),
      jump: inp.pressed('Space') && !frozen, camYaw: this.rig.yaw, frozen, wet,
    });
    // Objekte
    const t = this.time;
    for (const e of this.entities) {
      if (!e.on(p.floor) && !(e.spec && e.spec.type === 'trigger')) continue;
      e.update(dt, t, pulse);
    }
    for (const fn of this.world.anim) fn(t, pulse, dt);
    this.water(dt);
    this.vitals(dt, wet);
    this.detectionTick(dt);
    this.runTimers(dt);
    ch3.tick(this, dt);
    ch4.tick(this, dt);
    this.zoneTick(dt);
    this.signalTick(pulse);
    this.exploreT -= dt;
    if (this.exploreT <= 0) { this.exploreT = 0.3; this.reveal(); }
    this.evalT -= dt;
    if (this.evalT <= 0) { this.evalT = 0.5; this.mission.evaluate(); this.refreshLoops(); }
    this.scanTick(dt);
    if (this.inFinale) this.finaleTick(dt);
    // Kamera & Licht
    this.rig.update(dt, p, this, s);
    p.updateLight(dt, this.camera, this.rig.fwd, wet, this.renderer.quality, t);
    this.flashCd = Math.max(0, this.flashCd - dt);
    this.flashAnchor.intensity = Math.max(0, this.flashAnchor.intensity - dt * 160);
  }

  water(dt) {
    if (this.world.water) {
      const n = this.world.water.normalMap;
      if (n) { n.offset.x += dt * 0.02; n.offset.y += dt * 0.013; }
    }
  }

  hotkeys() {
    const inp = this.input, p = this.player;
    if (inp.pressed('Escape') || inp.pressed('KeyP')) { this.pause(); return; }
    if (inp.pressed('Tab') || inp.pressed('KeyI')) { this.ui.openInventory('items'); return; }
    if (inp.pressed('KeyM')) { this.ui.openInventory('map'); return; }
    if (inp.pressed('KeyF')) {
      if (p.battery <= 1 && !p.flashlight) this.ui.notify('Akku leer.', 'warn');
      else { p.flashlight = !p.flashlight; this.audio.play('click'); }
    }
    if (inp.pressed('KeyQ')) this.flashPulse();
    if (inp.pressed('KeyH')) this.useMedkit();
    if (inp.pressed('KeyR')) this.startScan();
    if (inp.pressed('KeyE')) {
      const tgt = this.pickInteractable();
      if (tgt) tgt.interact();
    }
  }

  /* ================================================================ Interaktion */
  pickInteractable() {
    const p = this.player, fwd = this.rig.fwd;
    const fl = Math.hypot(fwd.x, fwd.z) || 1;
    let best = null, bestScore = Infinity;
    for (const e of this.entities) {
      if (!e.interactive || !e.on(p.floor)) continue;
      const f = e.focus();
      const d = e.distanceTo ? e.distanceTo(p.pos) : Math.hypot(f.x - p.pos.x, f.z - p.pos.z);
      if (d > e.radius) continue;
      if (Math.abs(f.y - (p.pos.y + 1.0)) > 1.9) continue;
      const pr = e.prompt();
      if (!pr) continue;
      const dx = f.x - p.pos.x, dz = f.z - p.pos.z, dl = Math.hypot(dx, dz) || 1;
      const dot = (dx * fwd.x + dz * fwd.z) / (dl * fl);
      if (d > 0.8 && dot < 0.15) continue;
      if (d > 0.9 && this.world.floors[p.floor].raycast(p.pos.x, p.pos.z, f.x, f.z) < 0.97) continue;
      const score = d - dot * 0.9;
      if (score < bestScore) { bestScore = score; best = e; }
    }
    return best;
  }

  /* ================================================================ Scannen */
  scanTargets() {
    const out = [];
    const chap = this.flags.chapter || 1;
    for (const s of this.world.scans) if ((!s.minCh || chap >= s.minCh) && (!s.maxCh || chap <= s.maxCh)) out.push({ id: s.id, pos: s.pos, floor: s.floor, range: s.range, glass: s.glass, open: s.open });
    for (const e of this.entities) {
      if (!e.scannable) continue;
      if (e.scannable === 'leviathan' && !e.active) continue;
      const pos = e.focusPt && e.spec.type === 'crew' ? e.focusPt : e.pos;
      out.push({ id: e.scannable, pos, floor: e.floor, range: e.scannable === 'leviathan' ? 70 : 14, glass: e.scannable === 'leviathan', open: !!e.scanOpen });
    }
    return out;
  }

  aimedScan() {
    const p = this.player, cam = this.camera.position, fwd = this.rig.fwd;
    let best = null, bestA = Infinity;
    for (const s of this.scanTargets()) {
      if (s.floor !== p.floor || this.scans.includes(s.id)) continue;
      const d = s.pos.distanceTo(p.pos);
      if (d > s.range) continue;
      const v = s.pos.clone().sub(cam);
      const dist = v.length();
      const ang = Math.acos(clamp(v.normalize().dot(fwd), -1, 1));
      const tol = Math.max(0.07, Math.atan2(1.3, dist));
      if (ang > tol) continue;
      const from = new THREE.Vector3(p.pos.x, p.pos.y + 1.4, p.pos.z);
      if (!this.lineOfSight(p.floor, from, s.pos, s.glass ? true : s.open ? 'open' : false)) continue;
      if (ang < bestA) { bestA = ang; best = s; }
    }
    return best;
  }

  startScan() {
    if (this.scanT > 0) return;
    const tgt = this.aimedScan();
    this.player.scanT = 1.2;
    if (!tgt) {
      this.audio.play('beep', { freq: 600 });
      this.ui.notify('Kein unbekanntes Objekt im Fokus.');
      return;
    }
    this.scanTarget = tgt;
    this.scanT = 1.1;
    this.audio.play('scan');
  }

  scanTick(dt) {
    if (this.scanT <= 0) return;
    this.player.scanT = 0.3;
    const tgt = this.scanTarget;
    const still = tgt && this.aimedScan()?.id === tgt.id;
    if (!still) { this.scanT = 0; this.scanTarget = null; this.ui.notify('Scan abgebrochen: Ziel verloren.'); return; }
    this.scanT -= dt;
    if (this.scanT <= 0) {
      this.scans.push(tgt.id);
      const info = story.SCANS[tgt.id];
      this.audio.play('scan_done');
      this.ui.notify(`${info.name}: ${info.text}`, 'scan');
      this.scanTarget = null;
    }
  }

  /* ================================================================ Lichtimpuls & Medizin */
  flashPulse() {
    const p = this.player;
    if (this.flashCd > 0) return;
    if (p.battery < 35) { this.ui.notify('Akku zu schwach für einen Lichtimpuls.', 'warn'); this.audio.play('denied'); return; }
    p.battery -= 35;
    this.flashCd = 1.2;
    this.flashV = 0.85;
    this.audio.play('flash');
    this.flashAnchor.pos.copy(p.lampPos);
    this.flashAnchor.floor = p.floor;
    this.flashAnchor.intensity = 60;
    for (const e of this.entities) if (e.onFlash && e.floor === p.floor) e.onFlash(p.lampPos);
    if (this.alerted) { this.detection = Math.min(this.detection, 0.6); }
  }

  flashFx(v) { this.flashV = Math.max(this.flashV, v); }

  useMedkit() {
    const p = this.player;
    if (!this.hasItem('medkit')) { this.ui.notify('Kein medizinisches Set vorhanden.'); return; }
    if (p.health >= 100) { this.ui.notify('Du bist unverletzt.'); return; }
    this.removeItem('medkit');
    p.health = Math.min(100, p.health + 50);
    this.audio.play('pickup');
    this.ui.notify('Medizinisches Set angewendet: +50 Vitalität.', 'item');
  }

  /* ================================================================ Schaden & Vitalwerte */
  damage(amount, cause, dir) {
    const p = this.player;
    if (p.dead || this.state !== 'play' || this.inFinale) return;
    p.health -= amount;
    this.lastDamage = this.time;
    this.damageFx = Math.min(1, this.damageFx + 0.7);
    this.rig.shake(0.55);
    p.model.hurt();
    this.audio.play('hurt');
    if (dir) { p.vel.x += dir.x * 6; p.vel.z += dir.z * 6; }
    p.stun = Math.max(p.stun, 0.45);
    if (p.health <= 0) this.die(cause);
  }

  die(cause) {
    const p = this.player;
    p.health = 0;
    p.dead = true;
    this.deaths++;
    this.audio.play('heartbeat', { vol: 1.2 });
    this.audio.setDanger(0);
    this.after(2.4, () => {
      this.state = 'dead';
      this.expectUnlock = this.input.locked;
      this.input.exitLock();
      this.ui.showDeath(DEATH[cause] || 'Das Signal ist abgerissen.');
    });
  }

  vitals(dt, wet) {
    const p = this.player;
    if (p.dead) return;
    if (wet) {
      p.o2 = Math.max(0, p.o2 - dt * 0.33);
      if (p.o2 < 25) {
        this.lowO2T -= dt;
        if (this.lowO2T <= 0) {
          this.lowO2T = 2.4;
          this.audio.play('o2warn');
          if (!this.flags.saidLowO2) { this.flags.saidLowO2 = true; this.dialogue('lowO2'); }
        }
      }
      if (p.o2 <= 0) {
        p.health -= dt * 7;
        this.damageFx = Math.max(this.damageFx, 0.35);
        if (p.health <= 0) this.die('o2');
      }
    } else {
      p.o2 = Math.min(100, p.o2 + dt * 14);
      if (p.o2 > 60) this.flags.saidLowO2 = false;
    }
    if (this.time - this.lastDamage > 10 && p.health < 60 && p.o2 > 0) p.health = Math.min(60, p.health + dt * 1.2);
    if (p.health < 30) {
      this.heartT = (this.heartT || 0) - dt;
      if (this.heartT <= 0) { this.heartT = 1.1; this.audio.play('heartbeat', { vol: 0.8 }); }
    }
  }

  /* ================================================================ Entdeckung */
  detect(source, amount) {
    if (this.player.dead || this.inFinale) return;
    this.detection = Math.min(1.25, this.detection + amount);
    this.detectHold = 0.5;
    if (this.detection >= 1) this.alert(this.player.pos, source);
  }

  alert(at, source) {
    if (this.drone) this.drone.alarm(at);
    this.alarmT = 7;
    if (!this.alerted) {
      this.alerted = true;
      this.audio.stinger('danger');
      if (source && source.scannable === 'camera') {
        this.alarmLoop = this.alarmLoop || this.audio.loop('alarm', null, 0.5);
        this.ui.notify('Alarm! Die Kamera hat dich erfasst.', 'warn');
      }
      if (!this.flags.saidSpotted) { this.flags.saidSpotted = true; this.dialogue('spotted'); }
    }
  }

  detectionTick(dt) {
    this.detectHold -= dt;
    if (this.detectHold <= 0) this.detection = Math.max(0, this.detection - dt * 0.3);
    if (this.alerted) {
      this.alarmT -= dt;
      const chasing = this.drone && this.drone.state === 'chase';
      if (this.alarmT <= 0 && !chasing) {
        this.alerted = false;
        if (this.alarmLoop) { this.alarmLoop.stop(); this.alarmLoop = null; }
      }
    }
    const chase = this.drone && this.drone.state === 'chase' && this.player.floor === 0;
    this.audio.setDanger(this.alerted || chase || this.crewChase ? 0.9 : this.detection > 0.2 ? this.detection * 0.6 : 0);
  }

  /* ================================================================ Dialoge & Zeitgeber */
  dialogue(key) {
    const lines = story.DIALOGUES[key];
    if (!lines) return;
    for (const [who, text] of lines) this.dq.push({ who, text });
  }

  updateDialogue(dt) {
    if (this.cur) {
      this.curT -= dt;
      if (this.curT <= 0) {
        if (this.cur.who === 'HALE') this.audio.play('radio_off');
        this.cur = null;
        this.ui.subtitle(null);
        this.gapT = 0.35;
      }
      return;
    }
    if (this.gapT > 0) { this.gapT -= dt; return; }
    // Bei offenem Fenster (Terminal, Rätsel, Inventar) warten neue Funksprüche, bis es geschlossen ist
    if (!this.dq.length || dt === 0 || this.state === 'ui') return;
    this.cur = this.dq.shift();
    const sp = story.SPEAKERS[this.cur.who];
    this.curT = clamp(1.4 + this.cur.text.length * 0.058, 2.6, 9.5);
    this.ui.subtitle(sp, this.cur.text);
    if (this.cur.who === 'HALE') this.audio.play('radio_on');
    if (this.cur.who === 'SYS') this.audio.play('beep', { freq: 1500 });
    this.audio.speak(this.cur.text, sp);
  }

  after(sec, fn) { this.timers.push({ t: sec, fn }); }
  runTimers(dt) {
    for (let i = this.timers.length - 1; i >= 0; i--) {
      const tm = this.timers[i];
      tm.t -= dt;
      if (tm.t <= 0) { this.timers.splice(i, 1); tm.fn(); }
    }
  }

  /* ================================================================ Zonen & Umgebung */
  zoneTick(dt) {
    const p = this.player;
    const zi = this.world.floors[p.floor].zoneAtWorld(p.pos.x, p.pos.z);
    const key = p.floor * 100 + zi;
    if (key !== this.zoneCand) { this.zoneCand = key; this.zoneT = 0; }
    this.zoneT += dt;
    if (this.zoneT > 0.6 && key !== this.zoneCur) {
      this.zoneCur = key;
      const zone = ZONES[zi];
      if (zone && zone.name !== this.lastBanner) {
        this.lastBanner = zone.name;
        this.ui.zoneBanner(zone.name);
      }
    }
    const zone = this.zoneAt(p.floor, p.pos.x, p.pos.z);
    const wet = this.isWet();
    let target;
    if (zone.cave) target = ENV.cave;
    else if (zone.ext) target = ENV.ext;
    else if (wet) target = ENV.wetIn;
    else if (zone.deck) target = zone.id === 'moonpool' ? ENV.pool : this.flags.deckPower ? ENV.dryLit : ENV.deck;
    else if (zone.hab) target = zone.cold ? ENV.cold : this.flags.habLight ? ENV.habLit : ENV.hab;
    else if (zone.core) target = zone.env === 'steam' && this.flags.coolantOn ? ENV.core : ENV[zone.env] || (this.coreLit() ? ENV.core : ENV.coreDark);
    else target = this.flags.mainPower ? ENV.dryLit : ENV.dry;
    this.envTarget = target;
    // Musik
    let mood = zone.cave ? 'cave' : zone.ext || zone.id === 'moonpool' ? 'deep' : 'explore';
    if (this.inFinale) mood = 'finale';
    else if (this.alerted || this.crewChase || (this.drone && this.drone.state === 'chase' && p.floor === 0)) mood = 'tension';
    this.audio.setMood(mood);
  }

  updateEnv(dt) {
    const t = this.envTarget || ENV.ext, e = this.env, k = 1 - Math.exp(-2.2 * dt);
    e.fog.lerp(new THREE.Color(t.fog), k);
    e.sky.lerp(new THREE.Color(t.sky), k);
    e.gnd.lerp(new THREE.Color(t.gnd), k);
    e.dens += (t.dens - e.dens) * k;
    e.hemi += (t.hemi - e.hemi) * k;
    e.snow += (t.snow - e.snow) * k;
    const wetT = this.state === 'title' ? 1 : this.isWet() ? 1 : 0;
    e.wet += (wetT - e.wet) * k;
    this.scene.fog.color.copy(e.fog);
    this.scene.fog.density = e.dens;
    this.scene.background.copy(e.fog);
    this.hemi.color.copy(e.sky);
    this.hemi.groundColor.copy(e.gnd);
    this.hemi.intensity = e.hemi;
    const q = this.renderer.quality;
    this.snow.material.uniforms.uOpacity.value = e.snow;
    this.snow.points.geometry.setDrawRange(0, Math.floor(3600 * Math.min(1, (q.particles || 1) / 1.4)));
  }

  audioEnv() {
    const p = this.player, zone = this.zoneAt(p.floor, p.pos.x, p.pos.z);
    return { wet: this.isWet(), inside: !zone.ext && !zone.cave, power: this.flags.mainPower ? 2 : this.flags.auxPower ? 1 : 0, cave: !!zone.cave, zone: zone.id };
  }

  signalTick() {
    const n = Math.floor(this.time / PULSE);
    if (n === this.lastPulseN) return;
    this.lastPulseN = n;
    const p = this.player;
    let s = 0.1;
    if (p.floor === 0) s += Math.max(0, 1 - Math.hypot(p.pos.x - 30.5, p.pos.z - 62.5) / 18) * 0.5;
    if (p.floor === 1) s += Math.max(0, 1 - Math.hypot(p.pos.x - 64, p.pos.z - 38.5) / 32) * 0.9;
    if (p.floor === 2) s += Math.max(0, 1 - Math.hypot(p.pos.x - 87, p.pos.z - 102) / 34) * 0.7 + (this.flags.dec_archive === 'awake' ? 0.15 : 0);
    if (p.floor === 3) s += 0.3 + (this.flags.dec_crew === 'awake' ? 0.25 : 0);
    if (p.floor === 4) s += Math.max(0, 1 - Math.hypot(p.pos.x - 114.5, p.pos.z - 70) / 30) * 0.6 + (this.flags.dec_core === 'awake' ? 0.3 : this.flags.dec_core === 'contain' ? -0.1 : 0);
    if (this.inFinale) s = 1;
    this.audio.signalPulse(s);
  }

  reveal() {
    const p = this.player, ex = this.explored[p.floor];
    const r = this.zoneAt(p.floor, p.pos.x, p.pos.z).ext ? 11 : 8;
    const cx = Math.floor(p.pos.x), cz = Math.floor(p.pos.z);
    for (let z = cz - r; z <= cz + r; z++) for (let x = cx - r; x <= cx + r; x++) {
      if (x < 0 || z < 0 || x >= W || z >= H) continue;
      if ((x - cx) ** 2 + (z - cz) ** 2 > r * r) continue;
      ex[z * W + x] = 1;
    }
  }

  revealStation() {
    const g = this.world.floors[0], ex = this.explored[0];
    for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) {
      const t = g.get(x, z);
      if (t !== T.EXT && t !== T.ROCK && t !== T.VOID && z < 100) ex[z * W + x] = 1;
    }
  }

  /* ================================================================ Ereignisse */
  onEvent(ev) {
    const f = this.flags;
    switch (ev) {
      case 'leviathan':
        this.leviathan?.start();
        this.after(5, () => this.dialogue('leviathan'));
        break;
      case 'airlockNear':
        f.airlockNear = true;
        if (!f.airlockPowered && !f.saidAirlockDead) { f.saidAirlockDead = true; this.dialogue('airlockDead'); }
        break;
      case 'controlRoom': this.dialogue('controlRoom'); break;
      case 'labCorr': this.dialogue('labCorr'); break;
      case 'quarantine': this.dialogue('quarantine'); break;
      case 'energyEnter': this.dialogue('energyEnter'); break;
      case 'caves': f.cavesVisited = true; this.dialogue('caves'); this.autosave(); break;
      case 'driftling': this.dialogue('driftling'); break;
      case 'resonance': this.dialogue('resonance'); this.audio.stinger('discovery'); break;
      default: if (!ch2.onEvent(this, ev) && !ch3.onEvent(this, ev)) ch4.onEvent(this, ev); break;
    }
    this.mission.evaluate();
  }

  onEnteredStation() {
    this.dialogue('inside');
    this.audio.stinger('discovery');
    this.mission.evaluate();
    this.autosave();
  }

  /* ---------------------------------------------------------------- Terminals & Notizen */
  openTerminal(key, ent) {
    const def = story.TERMINALS[key];
    if (!def) return;
    this.ui.openTerminal(def, {
      onRead: (en) => this.readEntry(en),
      onAction: (action, refresh) => this.terminalAction(action, refresh),
    });
    void ent;
  }

  readEntry(en) {
    const f = this.flags;
    this.readSet.add(en.id);
    if (en.log && !this.logs.includes(en.id)) this.logs.push(en.id);
    const once = (flag, dlg) => { if (!f[flag]) { f[flag] = true; this.dialogue(dlg); } };
    if (en.onRead === 'readInfo') once('readInfo', 'infoRead');
    if (en.onRead === 'codeHint') once('codeHint', 'codeHint');
    if (en.onRead === 'readDirective') once('readDirective', 'directive');
    if (en.onRead === 'camerasRead') once('camerasRead', 'camerasRead');
    ch2.readEntry(this, en);
    ch3.readEntry(this, en);
    ch4.readEntry(this, en);
    if (en.fragment) {
      const k = 'frag' + en.fragment;
      if (!f[k]) {
        f[k] = true;
        this.dialogue(k);
        this.audio.stinger('discovery');
        this.ui.notify(`Datenfragment 0${en.fragment} gesichert (${this.mission.fragments()}/3).`, 'item');
        if (this.mission.fragments() === 3) this.dialogue('allFrags');
        this.autosave();
      }
    }
    this.mission.evaluate();
  }

  terminalAction(action, refresh) {
    const f = this.flags;
    if (ch2.terminalAction(this, action, refresh)) return;
    if (ch3.terminalAction(this, action, refresh)) return;
    if (ch4.terminalAction(this, action, refresh)) return;
    if (action.id === 'disableB1') {
      f.camB1Off = true;
      this.audio.play('granted');
      this.ui.notify('Kamera B-1 deaktiviert.');
      refresh();
      return;
    }
    if (action.id === 'reconstruct') {
      if (!this.mission.actionEnabled('reconstruct')) return;
      this.ui.closePanel(true);
      this.ui.puzzle('signal', { onSolve: () => this.startFinale() });
    }
  }

  openNote(id, spec) {
    const n = story.NOTES[id];
    if (!n) return;
    const f = this.flags;
    this.readSet.add('note_' + id);
    f['read_note_' + id] = true;
    if (n.log && !spec.noLog && !this.logs.includes('note_' + id)) this.logs.push('note_' + id);
    if (spec.flag && !f[spec.flag]) { f[spec.flag] = true; if (spec.flag === 'mapAll') this.revealStation(); }
    this.ui.openNote(n.title, n.text, !!spec.paper);
    ch2.noteRead(this, id);
    ch3.noteRead(this, id);
    ch4.noteRead(this, id);
    this.mission.evaluate();
  }

  openKeypad(door) {
    this.ui.puzzle('keypad', {
      title: 'Tastenfeld · ' + (door.spec.label || door.spec.codeLabel || 'Tür'),
      code: door.spec.code,
      onSolve: () => door.codeSolved(),
      onWrong: () => {
        this.wrongCodes++;
        if (this.wrongCodes === 2 && door.spec.type === 'door' && !this.flags.codeHint) this.ui.notify('Vielleicht erwähnt jemand den Code in den Forschungsbüros.');
        if (this.wrongCodes >= 2 && door.spec.type === 'terminal' && !this.flags.mila) this.ui.notify('Wren hat sich die PIN irgendwo notiert. Die Quartiere liegen gleich nebenan.');
      },
    });
  }

  openCircuit() { this.ui.puzzle('circuit', { onSolve: () => this.restorePower() }); }

  genSequence(sw) {
    const f = this.flags;
    if (f.auxPower || sw.thrown) return;
    sw.thrown = true;
    this.player.reachT = 0.6;
    this.audio.play('switch', { pos: sw.pos });
    if (sw.which === this.genSeq.length) {
      this.genSeq.push(sw.which);
      if (this.genSeq.length === 3) {
        f.auxPower = true;
        this.audio.play('powerup');
        this.updatePowerVisuals();
        this.after(1.5, () => this.dialogue('genStart'));
        this.mission.evaluate();
        this.autosave();
      }
    } else {
      this.audio.play('zap', { pos: sw.pos });
      this.audio.play('denied');
      this.rig.shake(0.35);
      this.ui.notify('Überlast! Das System setzt sich zurück.', 'warn');
      this.after(1.3, () => { this.genSeq = []; for (const e of this.entities) if (e.which !== undefined) e.thrown = false; });
      if (!f.saidGenFail) { f.saidGenFail = true; this.dialogue('genFail'); }
    }
  }

  restorePower() {
    const f = this.flags;
    f.mainPower = true;
    this.audio.play('powerup');
    this.audio.stinger('discovery');
    this.updatePowerVisuals();
    this.rig.shake(0.3);
    this.after(2.2, () => this.dialogue('power'));
    this.mission.evaluate();
    this.autosave();
  }

  async rideLift(spec) {
    if (this.state !== 'play') return;
    const floors = spec.floors || [0, 1];
    const p = this.player, i = floors.indexOf(p.floor), to = floors[i === 0 ? 1 : 0];
    this.state = 'cutscene';
    this.audio.play('lift');
    await this.ui.fade(1, 900);
    const y = this.world.floors[to].baseY;
    p.place(spec.x, y, spec.z, p.yaw, to);
    this.setFloor(to);
    this.ui.notify(spec.names ? spec.names[floors.indexOf(to)] : to === 1 ? 'Lastenlift · Bohrposten T, −18 m' : 'Lastenlift · Energieanlage');
    await new Promise((r) => setTimeout(r, 2600));
    this.reveal();
    await this.ui.fade(0, 1000);
    this.state = 'play';
    this.mission.evaluate();
  }

  /* ================================================================ Finale */
  startFinale() {
    const f = this.flags;
    f.signalSolved = true;
    this.inFinale = true;
    this.finaleT = 0;
    this.finaleEnding = false;
    this.mission.evaluate();
    this.audio.stinger('end');
    this.audio.play('rumble', { vol: 1 });
    this.dialogue('finale');
    const holo = this.world.holo;
    if (holo) holo.beacon.visible = true;
    this.autosave();
  }

  finaleTick(dt) {
    this.finaleT += dt;
    this.rig.shake(dt * 0.18 * Math.min(1, this.finaleT / 10));
    if (Math.random() < dt * 0.25) this.audio.play('groan', { vol: 0.8 });
    if (!this.finaleEnding && this.finaleT > 6 && !this.dq.length && !this.cur) {
      this.finaleEnding = true;
      this.audio.play('radio_off', { vol: 1.2 });
      this.audio.stinger('end');
      this.ui.fade(1, 2800).then(() => {
        this.state = 'end';
        this.inFinale = false;
        this.expectUnlock = this.input.locked;
        this.input.exitLock();
        this.ui.fade(0, 1200);
        this.endChapter();
      });
    }
  }

  /** Abschlussbildschirm des aktiven Kapitels. */
  endChapter() {
    const no = this.flags.chapter || 1, ch = CHAPTERS[no - 1];
    const mins = Math.floor(this.playTime / 60), secs = Math.floor(this.playTime % 60);
    const logIds = allLogIds(no), scanIds = chapterScans(no);
    const next = CHAPTERS[no];
    this.ui.showEnd({
      no, title: ch.title, headline: ['Das Signal antwortet.', 'Sie kommen zurück.', 'Der Reaktor ruft sie.', 'Die Station hat es gefüttert.'][no - 1] || '',
      time: `${mins}:${String(secs).padStart(2, '0')} min`,
      logs: `${this.logs.filter((id) => logIds.includes(id)).length} / ${logIds.length}`,
      scans: `${this.scans.filter((id) => scanIds.includes(id)).length} / ${scanIds.length}`,
      deaths: this.deaths,
      decisions: no >= 2 ? story.decisionSummary(this.flags, no) : [],
      tendency: no >= 2 ? story.tendency(this.flags) : null,
      next: next ? { no: no + 1, title: next.title, playable: !!next.playable } : { no: no + 1, title: ch.next, playable: false },
    });
  }

  openDecision(key) {
    const d = story.DECISIONS[key];
    if (!d) return;
    this.ui.openDecision(d, (opt) => this.decide(key, opt));
  }

  decide(key, opt) {
    const d = story.DECISIONS[key];
    if (!d) return;
    ({ 2: ch2, 3: ch3, 4: ch4 })[d.chapter].decide(this, key, opt);
  }

  startChapter(no, fresh) {
    this.audio.init();
    if (no === 1) { this.newGame(); return; }
    if (no === 3) { ch3.start(this, fresh); return; }
    if (no === 4) { ch4.start(this, fresh); return; }
    ch2.start(this, fresh);
  }

  /* ================================================================ Zustände */
  titleAction(a) {
    this.audio.init();
    if (a === 'new') this.newGame();
    else if (a === 'continue') this.continueGame();
    else if (a === 'settings') this.ui.openSettings(() => {});
    else if (a === 'controls') this.ui.openControls(() => {});
    else if (a === 'about') this.ui.openAbout(() => {});
    else if (a === 'chapters') this.ui.openChapters(story.ROADMAP, CHAPTERS, (no) => this.startChapter(no, true));
  }

  toTitle() {
    this.state = 'title';
    this.inFinale = false;
    this.ui.setHud(false);
    this.ui.subtitle(null);
    this.dq = [];
    this.cur = null;
    if (this.alarmLoop) { this.alarmLoop.stop(); this.alarmLoop = null; }
    this.resetState();
    this.placeStart();
    this.updatePowerVisuals();
    this.ui.showTitle(!!this.latestSave());
    this.ui.fade(0, 400);
  }

  newGame() {
    this.ui.hideTitle();
    this.resetState();
    this.placeStart();
    this.updatePowerVisuals();
    this.state = 'intro';
    this.audio.setMood('deep');
    this.ui.showIntro(story.INTRO_CARDS, () => this.beginPlay(true));
  }

  continueGame() {
    const s = this.latestSave();
    if (!s) { this.newGame(); return; }
    this.ui.hideTitle();
    this.apply(s);
    this.beginPlay(false);
  }

  beginPlay(fresh) {
    this.rig.override = null;
    this.state = 'play';
    this.ui.setHud(true);
    this.input.clear();
    this.zoneCur = -1;
    this.lastBanner = '';
    if (fresh) {
      this.dialogue('intro');
      this.autosave();
    }
    this.mission.evaluate();
    this.ui.fade(0, 900);
    this.requestLock();
  }

  requestLock() {
    const act = navigator.userActivation;
    if (act && !act.isActive) return;
    this.input.requestLock();
  }

  pause() {
    if (this.state !== 'play') return;
    this.state = 'paused';
    this.audio.setVolumes({ master: this.settings.master * 0.5 });
    this.ui.openPause();
  }

  onPanel(open) {
    if (open) {
      if (this.state === 'play') {
        this.state = 'ui';
        this.expectUnlock = this.input.locked;
        this.input.exitLock();
      } else if (this.state === 'paused') {
        this.expectUnlock = this.input.locked;
        this.input.exitLock();
      }
    } else if (this.state === 'ui' || this.state === 'paused') {
      this.state = 'play';
      this.audio.setVolumes({ master: this.settings.master });
      this.input.clear();
      this.requestLock();
    }
  }

  pauseAction(a) {
    if (a === 'resume') { this.ui.closePanel(); return; }
    if (a === 'save') { this.saveManual(); this.ui.notify('Spiel gespeichert.'); return; }
    if (a === 'load') {
      const s = this.latestSave();
      if (!s) { this.ui.notify('Kein Spielstand vorhanden.'); return; }
      this.apply(s);
      this.ui.closePanel();
      this.ui.notify('Spielstand geladen.');
      return;
    }
    if (a === 'settings') { this.ui.openSettings(() => this.ui.openPause()); return; }
    if (a === 'controls') { this.ui.openControls(() => this.ui.openPause()); return; }
    if (a === 'menu') {
      this.autosave();
      this.ui.closePanel(true);
      this.audio.setVolumes({ master: this.settings.master });
      this.toTitle();
    }
  }

  deathAction(a) {
    this.ui.closePanel(true);
    if (a === 'retry') {
      const d = this.deaths;
      const cp = this.checkpoint || Storage.get(AUTO_KEY);
      if (cp) this.apply(cp); else { this.resetState(); this.placeStart(); }
      this.deaths = d;
      this.state = 'play';
      this.input.clear();
      this.ui.fade(0, 600);
      this.requestLock();
    } else this.toTitle();
  }

  endAction(a) {
    this.ui.closePanel(true);
    if (a === 'menu') { this.toTitle(); return; }
    if (a === 'next') { this.startChapter((this.flags.chapter || 1) + 1, false); return; }
    this.state = 'play';
    this.input.clear();
    this.requestLock();
  }

  applySettings(initial = false) {
    const s = this.settings;
    if (!initial) saveSettings(s);
    if (s.quality !== this.renderer.qualityName) this.renderer.setQuality(s.quality);
    this.audio.setVolumes({ master: this.state === 'paused' ? s.master * 0.5 : s.master, music: s.music, sfx: s.sfx });
    this.audio.tts = !!s.tts;
    if (!s.tts) this.audio.stopSpeech();
  }

  /* ================================================================ Speichern */
  snapshot() {
    const p = this.player;
    return {
      v: 2, t: Date.now(),
      flags: { ...this.flags },
      inv: Object.fromEntries(this.inventory),
      logs: [...this.logs], scans: [...this.scans], read: [...this.readSet],
      p: { x: p.pos.x, y: p.pos.y, z: p.pos.z, yaw: p.yaw, floor: p.floor, health: p.health, o2: p.o2, battery: p.battery, flashlight: p.flashlight },
      cam: { yaw: this.rig.yaw, pitch: this.rig.pitch },
      ex: this.explored.map(packBits),
      playTime: this.playTime, deaths: this.deaths,
    };
  }

  apply(s) {
    this.resetState();
    this.flags = { ...(s.flags || {}) };
    this.inventory = new Map(Object.entries(s.inv || {}).map(([k, v]) => [k, +v]));
    this.logs = [...(s.logs || [])];
    this.scans = [...(s.scans || [])];
    this.readSet = new Set(s.read || []);
    this.playTime = s.playTime || 0;
    this.deaths = s.deaths || 0;
    if (s.ex) this.explored = this.world.floors.map((_, i) => (s.ex[i] ? unpackBits(s.ex[i], W * H) : new Uint8Array(W * H)));
    const p = this.player, q = s.p || {};
    p.place(q.x ?? START.x, q.y ?? 0, q.z ?? START.z, q.yaw ?? Math.PI, q.floor ?? 0);
    p.health = Math.max(35, q.health ?? 100);
    p.o2 = Math.max(40, q.o2 ?? 100);
    p.battery = q.battery ?? 100;
    p.flashlight = q.flashlight ?? true;
    p.dead = false;
    p.model.deadT = 0;
    this.rig.yaw = s.cam?.yaw ?? 0;
    this.rig.pitch = s.cam?.pitch ?? -0.1;
    this.rig.override = null;
    this.setFloor(p.floor);
    for (const e of this.entities) e.reset?.();
    if (this.flags.mapAll) this.revealStation();
    this.updatePowerVisuals();
    this.inFinale = false;
    this.mission.lastTitle = null;
    this.mission.evaluate();
    this.zoneCur = -1;
    this.lastBanner = '';
    this.checkpoint = s;
  }

  autosave() {
    if (this.player.dead) return;
    const s = this.snapshot();
    this.checkpoint = s;
    Storage.set(AUTO_KEY, s);
  }

  saveManual() {
    const s = this.snapshot();
    Storage.set(SAVE_KEY, s);
    this.checkpoint = s;
  }

  latestSave() {
    const a = Storage.get(AUTO_KEY), b = Storage.get(SAVE_KEY);
    if (a && b) return (a.t || 0) >= (b.t || 0) ? a : b;
    return a || b || null;
  }

  /* ================================================================ HUD */
  hudState() {
    const p = this.player, cam = this.camera;
    const m = this.mission.state;
    let marker = null, bearing = null;
    if (m.marker && this.settings.marker && m.marker.floor === p.floor && this.state === 'play') {
      const mk = m.marker;
      const wy = this.floorAt(p.floor, mk.x, mk.z) + (mk.y ?? 1.4);
      const v = new THREE.Vector3(mk.x, wy, mk.z);
      const dist = Math.hypot(mk.x - p.pos.x, mk.z - p.pos.z);
      bearing = Math.atan2(mk.x - p.pos.x, -(mk.z - p.pos.z));
      if (dist > 2.2) {
        const rel = v.clone().sub(cam.position);
        const behind = rel.dot(this.rig.fwd) < 0;
        const ndc = v.clone().project(cam);
        const w = window.innerWidth, h = window.innerHeight;
        let x = (ndc.x * 0.5 + 0.5) * w, y = (-ndc.y * 0.5 + 0.5) * h;
        // Randbereich frei von Kompass (oben) und Statusleisten (unten)
        const mx = 60, top = 72, bottom = 128;
        let edge = behind || x < mx || x > w - mx || y < top || y > h - bottom;
        let angle = 0;
        if (edge) {
          const cx = w / 2, cy = (top + h - bottom) / 2;
          let dx = x - cx, dy = y - cy;
          if (behind) { dx = -dx; dy = -dy; if (Math.abs(dy) < 1 && Math.abs(dx) < 1) dy = h; }
          angle = Math.atan2(dy, dx);
          const sx = (w / 2 - mx) / Math.max(1e-3, Math.abs(Math.cos(angle)));
          const sy = ((h - bottom - top) / 2) / Math.max(1e-3, Math.abs(Math.sin(angle)));
          const r = Math.min(sx, sy);
          x = cx + Math.cos(angle) * r;
          y = cy + Math.sin(angle) * r;
        }
        marker = { x, y, dist: Math.round(dist), edge, angle };
      }
    } else if (m.marker && m.marker.floor === p.floor) {
      bearing = Math.atan2(m.marker.x - p.pos.x, -(m.marker.z - p.pos.z));
    }
    let prompt = null, scanPrompt = null;
    if (this.state === 'play' && !p.dead && !this.inFinale) {
      const tgt = this.pickInteractable();
      if (tgt) prompt = tgt.prompt();
      if (this.scanT <= 0) {
        this.hudScanT = (this.hudScanT || 0) - 1;
        if (this.hudScanT <= 0) { this.hudScanT = 6; this.cachedScan = this.aimedScan(); }
        if (this.cachedScan) scanPrompt = 'Unbekanntes Objekt scannen';
      }
    }
    return {
      health: p.health, o2: p.o2, battery: p.battery, wet: this.isWet(), flashlight: p.flashlight, flashCd: this.flashCd,
      medkits: this.itemCount('medkit'), mission: m, heading: -this.rig.yaw, markerBearing: bearing, marker,
      prompt, scanPrompt, scanProgress: this.scanT > 0 ? 1 - this.scanT / 1.1 : 0,
      detection: this.detection, alerted: this.alerted, tracker: this.state === 'play' ? this.trackerState : null, dosimeter: this.state === 'play' ? this.dosState : null,
      needLock: this.state === 'play' && !this.input.locked && !this.input.dragMode && !this.ui.touch && !this.inFinale,
    };
  }

  /* ================================================================ Debug */
  debugApi() {
    const g = this;
    return {
      game: g,
      tp(x, z, floor = g.player.floor, yaw) {
        g.setFloor(floor);
        const y = g.floorAt(floor, x, z);
        g.player.place(x, y, z, g.player.yaw, floor);
        if (yaw !== undefined) g.rig.yaw = yaw;
      },
      give(id, n = 1) { for (let i = 0; i < n; i++) g.addItem(id); },
      flag(k, v = true) { g.flags[k] = v; g.updatePowerVisuals(); g.mission.evaluate(); },
      power() { g.flags.auxPower = true; g.flags.mainPower = true; g.updatePowerVisuals(); g.mission.evaluate(); },
      look(yaw, pitch = -0.1) { g.rig.yaw = yaw; g.rig.pitch = pitch; },
      start() { g.ui.hideTitle(); g.resetState(); g.placeStart(); g.beginPlay(true); },
      chapter2(fresh = true) { g.startChapter(2, fresh); g.ui.introKey?.({ code: 'Escape' }); },
      chapter3(fresh = true) { g.startChapter(3, fresh); g.ui.introKey?.({ code: 'Escape' }); },
      chapter4(fresh = true) { g.startChapter(4, fresh); g.ui.introKey?.({ code: 'Escape' }); },
      decide(key, opt) { g.decide(key, opt); },
      state: () => g.state,
      /** Simuliert sec Sekunden ohne zu rendern (für langsame Testumgebungen). */
      advance(sec = 1, step = 1 / 30) {
        for (let t = 0; t < sec; t += step) { g.time += step; g.update(step); g.input.endFrame(); }
      },
    };
  }
}
