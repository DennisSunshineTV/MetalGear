// Kapitel 5 · Objekte: Kristallwände (Vorhang, Membran), Strömung im Kanal, Kristallorgel und die Besatzung in der Tiefe.
import * as THREE from 'three';
import { mulberry32 } from '../../core/engine.js';
import { Entity, TYPES } from '../../game/entities.js';
import { Crew } from '../../game/crew.js';
import { PFORTE } from './layout.js';

const PULSE = 7.3;
const H2 = Math.PI / 2;

/* ================================================================ Kristallwand */
/** Wand aus Kristallplatten zwischen a und b. Offen ab Kapitel spec.minCh oder sobald flags[spec.flag] gesetzt ist. */
export class CrystalWall extends Entity {
  constructor(game, spec) {
    super(game, spec);
    const [ax, az] = spec.a, [bx, bz] = spec.b, r = mulberry32(spec.membrane ? 91 : 17);
    const dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz);
    this.mat = new THREE.MeshStandardMaterial({
      color: 0x0a0f22, emissive: spec.hue || 0x6ff4ff, emissiveIntensity: 0.7, roughness: 0.25, metalness: 0.2,
      transparent: true, opacity: spec.membrane ? 0.85 : 0.72, flatShading: true, side: THREE.DoubleSide,
    });
    this.wall = new THREE.Group();
    this.shards = new THREE.Group();
    this.slabs = [];
    const n = Math.ceil(len / (spec.membrane ? 0.7 : 0.55));
    const rot = Math.atan2(-dz, dx);
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = ax + dx * t, z = az + dz * t;
      const y = game.floorAt(this.floor, x, z), cy = game.ceilingAt(this.floor, x, z);
      const h = Math.max(1.5, Math.min(spec.h || 4, cy - y + 0.4)) * (spec.membrane ? 1 : 0.72 + r() * 0.35);
      const m = new THREE.Mesh(new THREE.BoxGeometry(spec.membrane ? 0.82 : 0.5 + r() * 0.35, h, spec.membrane ? 0.12 : 0.08 + r() * 0.12), this.mat);
      m.position.set(x, y + h / 2 - 0.15, z);
      m.rotation.set((r() - 0.5) * (spec.membrane ? 0.04 : 0.25), rot + (r() - 0.5) * (spec.membrane ? 0.05 : 0.5), (r() - 0.5) * (spec.membrane ? 0.04 : 0.2));
      m.userData.base = m.position.clone();
      this.wall.add(m);
      this.slabs.push(m);
    }
    for (let i = 0; i < (spec.membrane ? 26 : 18); i++) {
      const t = r(), x = ax + dx * t + (r() - 0.5) * 2.2, z = az + dz * t + (r() - 0.5) * 2.2;
      const s = new THREE.Mesh(new THREE.TetrahedronGeometry(0.12 + r() * 0.22, 0), this.mat);
      s.position.set(x, game.floorAt(this.floor, x, z) + 0.06, z);
      s.rotation.set(r() * 3, r() * 3, r() * 3);
      this.shards.add(s);
    }
    this.addTo(this.wall);
    this.addTo(this.shards);
    // Kollision: Kreise entlang der Wand
    this.circles = [];
    const by = this.baseY();
    for (let s = 0; s <= len; s += 0.45) {
      const c = { x: ax + (dx * s) / len, z: az + (dz * s) / len, r: 0.42, y0: by - 8, y1: by + 30 };
      this.circles.push({ c, x: c.x, z: c.z });
      game.world.circles[this.floor].push(c);
    }
    this.light = game.pool.add({ x: (ax + bx) / 2, y: by + 1.6, z: (az + bz) / 2, color: spec.hue || 0x6ff4ff, intensity: 0, distance: 7, floor: this.floor, group: 'always', priority: 3 });
    this.breakT = -1;
    this.reset();
  }
  isOpen() {
    const f = this.flags, s = this.spec;
    if (s.minCh) return (f.chapter || 1) >= s.minCh;
    return !!f[s.flag];
  }
  setBlocking(on) {
    for (const k of this.circles) { k.c.x = on ? k.x : -999; k.c.z = on ? k.z : -999; }
  }
  reset() {
    this.open = this.isOpen();
    this.breakT = -1;
    this.wall.visible = !this.open;
    this.shards.visible = this.open;
    for (const m of this.slabs) { m.position.copy(m.userData.base); m.scale.set(1, 1, 1); }
    this.setBlocking(!this.open);
  }
  update(dt, t, pulse) {
    if (!this.open && this.isOpen()) {
      // Zerspringen
      this.open = true;
      this.breakT = 0;
      this.shards.visible = true;
      this.setBlocking(false);
      this.game.audio.play('shatter', { pos: this.light.pos });
      this.game.rig.shake(0.3);
    }
    if (this.breakT >= 0) {
      this.breakT += dt;
      const k = Math.min(1, this.breakT / 1.2);
      this.slabs.forEach((m, i) => {
        const fall = k * k * (1.5 + (i % 3) * 0.6);
        m.position.y = m.userData.base.y - fall;
        m.scale.setScalar(Math.max(0.01, 1 - k));
        m.rotation.x += dt * (i % 2 ? 2 : -2);
      });
      this.mat.emissiveIntensity = 2.5 * (1 - k);
      this.light.intensity = 9 * (1 - k);
      if (k >= 1) { this.breakT = -1; this.wall.visible = false; this.light.intensity = 0; }
      return;
    }
    if (!this.open) {
      this.mat.emissiveIntensity = (this.spec.membrane ? 0.6 : 0.4) + pulse * (this.spec.membrane ? 1.8 : 0.8);
      this.light.intensity = this.spec.membrane ? 1.5 + pulse * 5 : 0.6 + pulse * 2;
    } else {
      this.mat.emissiveIntensity = 0.3 + pulse * 0.4;
      this.light.intensity = 0;
    }
  }
}

/* ================================================================ Strömung */
/** Kanal, der im Takt des Signals Wasser zurückdrückt. In den Nischen ist man geschützt. */
export class Current extends Entity {
  constructor(game, spec) {
    super(game, spec);
    const [ax, az] = spec.a, [bx, bz] = spec.b;
    this.len = Math.hypot(bx - ax, bz - az);
    this.dir = new THREE.Vector3((ax - bx) / this.len, 0, (az - bz) / this.len);
    this.pos.set((ax + bx) / 2, this.baseY() + 1.2, (az + bz) / 2);
    const n = 180;
    this.pts = Array.from({ length: n }, () => ({ t: Math.random(), o: (Math.random() - 0.5) * 2.4, h: 0.3 + Math.random() * 2.4 }));
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    this.points = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xbfeee8, size: 0.07, transparent: true, opacity: 0.35, depthWrite: false }));
    this.points.frustumCulled = false;
    this.addTo(this.points);
    this.warned = false;
  }
  strength() { const d = this.flags.dec_core; return d === 'awake' ? 6.6 : d === 'contain' ? 5.3 : 6.0; }
  /** Stärke des Sogs (0 bis 1) zum Zeitpunkt t. */
  surge(t) {
    const ph = t % PULSE;
    if (ph >= 3.0) return 0;
    return Math.min(1, ph / 0.35) * (ph > 2.4 ? (3.0 - ph) / 0.6 : 1);
  }
  inNiche(x, z) { return this.spec.niches.some(([nx, nz]) => Math.hypot(x - nx, z - nz) < 1.35); }
  update(dt) {
    const g = this.game, p = g.player, f = this.flags, t = g.time;
    const k = this.surge(t), ph = t % PULSE;
    const near = p.floor === this.floor && p.pos.distanceTo(this.pos) < 22;
    // Vorwarnung: Gurgeln vor dem nächsten Impuls
    if (ph > PULSE - 0.9) {
      if (!this.warned && near) { this.warned = true; g.audio.play('bubble', { pos: p.pos, vol: 0.9 }); g.audio.play('rumble', { vol: 0.25 }); }
    } else this.warned = false;
    // Schwebeteilchen ziehen mit der Strömung
    const [ax, az] = this.spec.a, [bx, bz] = this.spec.b;
    const a = this.points.geometry.attributes.position, nx = -this.dir.z, nz = this.dir.x;
    const speed = (0.35 + k * this.strength()) / this.len;
    const grid = g.world.floors[this.floor];
    for (let i = 0; i < this.pts.length; i++) {
      const q = this.pts[i];
      q.t -= dt * speed * (0.7 + (i % 5) * 0.12);
      if (q.t < 0) { q.t += 1; q.o = (Math.random() - 0.5) * 2.4; }
      const x = ax + (bx - ax) * q.t + nx * q.o, z = az + (bz - az) * q.t + nz * q.o;
      a.setXYZ(i, x, grid.ground(x, z) + q.h, z);
    }
    a.needsUpdate = true;
    this.points.material.opacity = 0.25 + k * 0.5;
    this.points.material.size = 0.06 + k * 0.05;
    // Sog auf Sera
    if (p.floor !== this.floor || p.dead || g.state !== 'play' || g.inFinale) return;
    const inCanal = g.zoneAt(this.floor, p.pos.x, p.pos.z).id === 'dCanal';
    if (inCanal && !f.trig_canalEnter) { f.trig_canalEnter = true; g.onEvent('canalEnter'); }
    if (!inCanal || k <= 0 || this.inNiche(p.pos.x, p.pos.z)) return;
    const s = this.strength() * k;
    p.flowX = this.dir.x * s;
    p.flowZ = this.dir.z * s;
    if (!f.saidCanalPush && k > 0.8) { f.saidCanalPush = true; g.onEvent('canalPush'); }
  }
}

/* ================================================================ Kristallorgel */
export class Organ extends Entity {
  constructor(game, spec) {
    super(game, spec);
    const M = game.M, by = this.baseY(), rot = spec.rot || 0;
    this.interactive = true;
    this.radius = 2.0;
    const grp = new THREE.Group();
    grp.position.set(spec.x, by, spec.z);
    grp.rotation.y = rot;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 0.5), M.metalDark);
    frame.position.y = 0.5;
    grp.add(frame);
    for (const s of [-1, 1]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.5, 0.08), M.metalDark); leg.position.set(s * 0.65, 0.25, 0); grp.add(leg); }
    this.pipes = [];
    [1.25, 1.05, 0.9, 0.78].forEach((h, i) => {
      const mat = new THREE.MeshStandardMaterial({ color: 0x0a0f22, emissive: [0x6ff4ff, 0x7aa8ff, 0x9a7bff, 0xc07bff][i], emissiveIntensity: 0.6, roughness: 0.3, flatShading: true });
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, h, 6), mat);
      m.position.set(-0.5 + i * 0.33, 0.56 + h / 2, 0);
      grp.add(m);
      this.pipes.push(mat);
    });
    const mallet = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.45, 6), M.metalLight);
    mallet.position.set(0.62, 0.6, 0.12);
    mallet.rotation.z = 1.3;
    grp.add(mallet);
    this.addTo(grp);
    this.focusPt = new THREE.Vector3(spec.x + Math.sin(rot) * 0.2, by + 1.1, spec.z + Math.cos(rot) * 0.2);
    game.world.circles[this.floor].push({ x: spec.x, z: spec.z, r: 0.55, y0: by, y1: by + 1.6 });
    this.light = game.pool.add({ x: this.focusPt.x, y: by + 1.6, z: this.focusPt.z, color: 0x9a7bff, intensity: 1.5, distance: 5, floor: this.floor, group: 'always' });
  }
  focus() { return this.focusPt; }
  prompt() { return this.flags.membraneOpen ? null : 'Kristallorgel spielen'; }
  interact() { this.game.player.reachT = 0.5; this.game.onEvent('organ'); }
  update(dt, t, pulse) {
    const open = this.flags.membraneOpen;
    this.pipes.forEach((m, i) => { m.emissiveIntensity = open ? 0.3 : 0.5 + pulse * (0.6 + i * 0.3); });
    this.light.intensity = open ? 0.6 : 1.2 + pulse * 2.5;
  }
}

/* ================================================================ Besatzung in der Tiefe */
/** Wachen im Kristallwald (mit Weg) und der Chor in der Kathedrale (ohne Weg). Nur in Kapitel 5. */
export class DeepCrew extends Crew {
  constructor(game, spec) {
    super(game, spec);
    this.alertEvent = 'deepAlert';
    this.radius = 2.1;
  }
  get name() { return this.spec.name || 'Besatzungsmitglied'; }
  isGone() { return (this.flags.chapter || 1) !== 5; }
  lit() { return false; }
  mode() { return this.flags.dec_crew === 'awake' ? 'awake' : null; }
  reset() {
    super.reset();
    const f = this.flags;
    this.speedK = f.dec_crew === 'contain' ? 0.7 : 1;
    this.viewD = f.dec_crew === 'contain' ? 5 : 7;
    this.fin = null;
    this.vanished = false;
    if (!this.gone && f.ch5Done) {
      if (f.dec_gate === 'contain') { this.fin = 'down'; this.state = 'idle'; }
      else this.vanish();
    }
  }
  vanish() {
    this.vanished = true;
    this.model.group.visible = false;
    this.circ.x = -999; this.circ.z = -999;
  }
  onDecision() {}
  onFinale() {
    if (this.gone || this.vanished) return;
    const opt = this.flags.dec_gate;
    this.fin = opt === 'contain' ? 'fall' : 'walk';
    this.finT = this.spec.choir ? Math.random() * 4 : 2 + Math.random() * 2;
    this.state = 'idle';
  }
  sync(dt) {
    this.by = this.game.floorAt(this.floor, this.pos.x, this.pos.z);
    this.circ.y0 = this.by; this.circ.y1 = this.by + 1.8;
    super.sync(dt);
  }
  update(dt, t, pulse) {
    if (this.vanished) return;
    if (this.fin) {
      this.finT = (this.finT || 0) - dt;
      let speed = 0, slump = false;
      if (this.fin === 'walk' && this.finT <= 0) {
        const d = this.moveTo(PFORTE.x, PFORTE.z, 0.75, dt, false);
        speed = this.speed;
        if (d < 2.3) { this.vanish(); return; }
      } else if (this.fin === 'fall' || this.fin === 'down') {
        slump = this.fin === 'down' || this.finT <= 0;
        if (slump) this.fin = 'down';
      }
      this.model.animate(dt, { speed, sit: false, reach: this.fin === 'walk' && this.finT > 0, slump, headYaw: 0, headPitch: 0, glow: slump ? 0.2 : 1.8, pulse });
      this.sync(dt);
      return;
    }
    super.update(dt, t, pulse);
  }
  prompt() {
    if (this.gone || this.vanished || this.fin || !this.model.group.visible) return null;
    if (this.walker || !this.spec.name) return null;
    return 'Ansprechen: ' + this.name;
  }
  interact() {
    const g = this.game, f = this.flags, k = 'choir_' + this.id;
    g.player.reachT = 0.6;
    if (f[k]) { g.dialogue('choirSilent'); return; }
    f[k] = true;
    g.audio.play('scan_done');
    g.dialogue(this.id === 'c_okafor' && f.dec_crew === 'truth' ? 'choir_c_okaforT' : k);
  }
}

TYPES.crystalwall = CrystalWall;
TYPES.current = Current;
TYPES.organ = Organ;
TYPES.deepcrew = DeepCrew;

export { H2 };
