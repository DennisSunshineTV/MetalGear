// Kapitel 6 · Objekte: Echos (Lichtgestalten aus dem Signal, die auf Schall reagieren) und die gewachsene Probe K-7.
import * as THREE from 'three';
import { clamp, damp, angleDiff, mulberry32 } from '../../core/engine.js';
import { collideCircle } from '../../world/grid.js';
import { Entity, TYPES } from '../../game/entities.js';
import { CrewModel } from '../../game/crew.js';

const ch = (f) => f.chapter || 1;

/* ================================================================ Echo */
/** Eine Lichtgestalt mit dem Gang eines Besatzungsmitglieds. Hört Geräusche, jagt und zerfällt im Lichtimpuls. */
export class Echo extends Entity {
  constructor(game, spec) {
    super(game, spec);
    this.by = this.baseY();
    this.model = new CrewModel({ female: spec.female });
    this.mat = new THREE.MeshBasicMaterial({ color: 0x7ff6ff, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false });
    this.model.group.traverse((m) => { if (m.isMesh) { m.material = this.mat; m.castShadow = false; m.receiveShadow = false; } });
    this.model.group.renderOrder = 5;
    this.addTo(this.model.group);
    this.light = game.pool.add({ x: spec.x, y: this.by + 1.3, z: spec.z, color: 0x7ff6ff, intensity: 0, distance: 5, floor: this.floor, group: 'always', priority: 4 });
    this.rand = mulberry32((spec.x * 31 + spec.z * 17) | 0);
    this.reset();
  }

  get scannable() { return this.model.group.visible ? 'echo' : null; }
  active() {
    const f = this.flags;
    if (ch(f) !== 6 || f.ch6Done || f.dec_reply) return false;
    if (this.spec.weak && f.dec_k7 === 'contain') return false;
    return true;
  }
  passive() { return this.flags.dec_k7 === 'awake'; }

  reset() {
    const s = this.spec;
    this.pos.set(s.x, this.by, s.z);
    this.yaw = s.rot || 0;
    this.state = 'idle';
    this.goneT = 0; this.fade = 0; this.speed = 0; this.huntT = 0; this.lostT = 0; this.whisperT = 2 + this.rand() * 5;
    this.pi = 0;
    this.goal = null; this.waitT = 1 + this.rand() * 2;
    this.model.group.visible = false;
    this.light.intensity = 0;
  }

  /** Wegpunkt beim Umherstreifen: entlang des Weges oder zufällig um den Ursprung. */
  nextGoal() {
    const s = this.spec, grid = this.game.world.floors[this.floor];
    if (s.path) { this.pi = (this.pi + 1) % s.path.length; const [x, z] = s.path[this.pi]; return { x, z }; }
    for (let i = 0; i < 8; i++) {
      const a = this.rand() * Math.PI * 2, d = this.rand() * (s.r || 2);
      const x = s.x + Math.sin(a) * d, z = s.z + Math.cos(a) * d;
      if (!grid.solid(Math.floor(x), Math.floor(z))) return { x, z };
    }
    return { x: s.x, z: s.z };
  }

  moveTo(tx, tz, speed, dt) {
    const dx = tx - this.pos.x, dz = tz - this.pos.z, d = Math.hypot(dx, dz);
    if (d < 0.05) { this.speed = damp(this.speed, 0, 8, dt); return d; }
    this.yaw += clamp(angleDiff(this.yaw, Math.atan2(dx, dz)), -5 * dt, 5 * dt);
    this.speed = damp(this.speed, speed, 4, dt);
    const step = Math.min(d, this.speed * dt);
    const p = { x: this.pos.x + (dx / d) * step, z: this.pos.z + (dz / d) * step };
    collideCircle(this.game.world.floors[this.floor], p, 0.28, this.by, 1.7, this.game.world.colliders[this.floor], null);
    this.pos.x = p.x; this.pos.z = p.z;
    return d;
  }

  hears(p, d) {
    const g = this.game;
    if (p.floor !== this.floor || p.dead || d > 12) return false;
    const range = 1.6 + p.noise * 7.5 + (p.flashlight && d < 5 ? 1.2 : 0);
    if (d > range) return false;
    return g.lineOfSight(this.floor, new THREE.Vector3(this.pos.x, this.by + 1.5, this.pos.z), new THREE.Vector3(p.pos.x, p.pos.y + 1.2, p.pos.z));
  }

  dissolve(t) {
    this.state = 'gone';
    this.goneT = t;
    this.fade = 0;
    this.model.group.visible = false;
    this.light.intensity = 0;
    this.game.audio.play('glitch', { pos: this.pos, vol: 0.9 });
  }

  update(dt, t, pulse) {
    const g = this.game, p = g.player, f = this.flags;
    if (!this.active()) { if (this.model.group.visible) { this.model.group.visible = false; this.light.intensity = 0; } return; }
    if (this.state === 'gone') {
      this.goneT -= dt;
      if (this.goneT <= 0 && Math.hypot(p.pos.x - this.spec.x, p.pos.z - this.spec.z) > 6) {
        this.pos.set(this.spec.x, this.by, this.spec.z);
        this.state = 'idle';
        this.goal = null;
      }
      return;
    }
    this.fade = Math.min(1, this.fade + dt * 0.7);
    const dx = p.pos.x - this.pos.x, dz = p.pos.z - this.pos.z, d = Math.hypot(dx, dz);
    const live = g.state === 'play' && !p.dead && !g.inFinale && p.floor === this.floor;
    let reach = false;
    if (this.passive()) {
      // Nach der Berührung von K-7: Die Echos bleiben stehen und wenden sich Sera zu
      this.speed = damp(this.speed, 0, 6, dt);
      if (live && d < 4) {
        this.yaw += clamp(angleDiff(this.yaw, Math.atan2(dx, dz)), -3 * dt, 3 * dt);
        this.whisperT -= dt;
        if (this.whisperT <= 0) { this.whisperT = 6 + this.rand() * 4; g.audio.play('whisper', { pos: this.pos, vol: 0.7 }); g.onEvent('echoListen'); }
      }
      this.state = 'idle';
    } else if (this.state === 'hunt') {
      reach = true;
      this.huntT += dt;
      this.moveTo(p.pos.x, p.pos.z, this.spec.weak ? 1.5 : 1.85, dt);
      const heard = live && this.hears(p, d);
      this.lostT = heard || d < 3 ? 0 : this.lostT + dt;
      if (!live || this.lostT > 3.5 || d > 14) { this.state = 'idle'; this.goal = null; this.waitT = 1.5; }
      else if (d < 0.75) {
        const dir = new THREE.Vector3(dx, 0, dz).normalize();
        g.damage(this.spec.weak ? 12 : 20, 'echo', dir);
        g.flashFx(0.25);
        g.onEvent('echoTouch');
        this.dissolve(9);
        return;
      }
    } else {
      // Umherstreifen
      if (!this.goal) this.goal = this.nextGoal();
      if (this.waitT > 0) { this.waitT -= dt; this.speed = damp(this.speed, 0, 6, dt); }
      else if (this.moveTo(this.goal.x, this.goal.z, 0.6, dt) < 0.3) { this.goal = null; this.waitT = 1.2 + this.rand() * 2.5; }
      this.whisperT -= dt;
      if (live && this.whisperT <= 0 && d < 10) { this.whisperT = 5 + this.rand() * 6; g.audio.play('whisper', { pos: this.pos, vol: 0.5 }); }
      if (live && this.fade > 0.5 && this.hears(p, d)) {
        this.state = 'hunt';
        this.huntT = 0; this.lostT = 0;
        g.audio.play('whisper', { pos: this.pos, vol: 1 });
        g.onEvent('echoHunt');
      }
    }
    // Darstellung: flackern im Takt, kurze Aussetzer
    const glitch = Math.sin(t * 23 + this.spec.x) > 0.93 ? 0.25 : 1;
    this.mat.opacity = (0.16 + 0.24 * this.fade + pulse * 0.18) * (0.8 + 0.2 * Math.sin(t * 37 + this.spec.z)) * glitch * (this.state === 'hunt' ? 1.3 : 1);
    this.mat.color.setHex(this.state === 'hunt' ? 0xa8f8ff : this.passive() ? 0xc8f0ff : 0x7ff6ff);
    this.model.animate(dt, { speed: this.speed, reach, headYaw: 0, headPitch: 0, glow: 1, pulse });
    const m = this.model.group;
    m.visible = true;
    m.position.set(this.pos.x + (glitch < 1 ? (this.rand() - 0.5) * 0.12 : 0), this.by + 0.04 + Math.sin(t * 1.7 + this.spec.x) * 0.03, this.pos.z);
    m.rotation.y = this.yaw;
    this.light.pos.set(this.pos.x, this.by + 1.3, this.pos.z);
    this.light.intensity = (0.6 + pulse * 1.4) * this.fade * glitch * (this.state === 'hunt' ? 1.6 : 1);
  }

  onFlash(from) {
    if (!this.active() || this.state === 'gone' || this.passive()) return;
    if (Math.hypot(from.x - this.pos.x, from.z - this.pos.z) < 9) {
      this.dissolve(15);
      this.game.onEvent('echoFlash');
    }
  }
}

/* ================================================================ Probe K-7 */
/** Der gewachsene Kristall im Versuchsraum (ab Kapitel 6). Ort der Entscheidung über die Probe. */
export class K7 extends Entity {
  constructor(game, spec) {
    super(game, spec);
    const by = this.baseY(), r = mulberry32(77);
    this.interactive = true;
    this.radius = 2.4;
    this.mat = new THREE.MeshStandardMaterial({ color: 0x0a1a22, emissive: 0x3ee8da, emissiveIntensity: 0.8, roughness: 0.3, metalness: 0.2, flatShading: true });
    this.grp = new THREE.Group();
    this.grp.position.set(spec.x, by, spec.z);
    this.spikes = [];
    for (let i = 0; i < 22; i++) {
      const a = r() * Math.PI * 2, d = 0.35 + r() * 1.5, h = 0.8 + r() * (i < 6 ? 4 : 2.4);
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.12 + r() * 0.16, h, 5), this.mat);
      m.position.set(Math.sin(a) * d, h / 2 - 0.05, Math.cos(a) * d);
      m.rotation.set((r() - 0.5) * 0.7, r() * 3, (r() - 0.5) * 0.7);
      m.castShadow = true;
      this.grp.add(m);
      this.spikes.push(m);
    }
    // Verästelungen an der Decke
    for (let i = 0; i < 12; i++) {
      const h = 0.6 + r() * 1.6;
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.1 + r() * 0.08, 0.02, h, 5), this.mat);
      const a = r() * Math.PI * 2, d = 0.4 + r() * 2.2;
      m.position.set(Math.sin(a) * d, 5 - h / 2 + 0.05, Math.cos(a) * d);
      m.rotation.set((r() - 0.5) * 0.5, r() * 3, (r() - 0.5) * 0.5);
      this.grp.add(m);
    }
    this.addTo(this.grp);
    this.focusPt = new THREE.Vector3(spec.x, by + 1.3, spec.z + 1.3);
    this.circ = { x: spec.x, z: spec.z, r: 1.15, y0: by, y1: by + 5 };
    game.world.circles[this.floor].push(this.circ);
    this.light = game.pool.add({ x: spec.x, y: by + 2.2, z: spec.z, color: 0x3ee8da, intensity: 0, distance: 10, floor: this.floor, group: 'always', priority: 6 });
    this.reset();
  }
  shown() { return ch(this.flags) >= 6; }
  reset() {
    const on = this.shown();
    this.grp.visible = on;
    this.circ.x = on ? this.spec.x : -999;
    this.circ.z = on ? this.spec.z : -999;
    this.frozen = this.flags.dec_k7 === 'contain';
    this.applyState();
  }
  applyState() {
    const f = this.flags;
    this.frozen = f.dec_k7 === 'contain';
    this.mat.color.setHex(this.frozen ? 0xbcd8e6 : 0x0a1a22);
    this.mat.emissive.setHex(this.frozen ? 0x223038 : f.dec_k7 === 'awake' ? 0x7ff6ff : 0x3ee8da);
    this.mat.roughness = this.frozen ? 0.8 : 0.3;
    this.spikes.forEach((m, i) => { m.visible = !(f.dec_k7 === 'truth' && i === 3); });
  }
  focus() { return this.focusPt; }
  prompt() {
    if (!this.shown() || this.flags.dec_k7 || this.flags.chapter !== 6) return null;
    return 'Probe K-7 untersuchen';
  }
  interact() { this.game.player.reachT = 0.6; this.game.onEvent('k7'); }
  onDecision(key) { if (key === 'k7') this.applyState(); }
  update(dt, t, pulse) {
    if (!this.shown()) { if (this.grp.visible) this.reset(); return; }
    if (!this.grp.visible) this.reset();
    const d = this.flags.dec_k7;
    const k = this.frozen ? 0.05 : d === 'awake' ? 1.6 : 0.6;
    this.mat.emissiveIntensity = this.frozen ? 0.1 : k + pulse * (d === 'awake' ? 3 : 2);
    this.light.intensity = this.frozen ? 0 : (2 + pulse * 7) * (d === 'awake' ? 1.5 : 1);
  }
}

TYPES.echo = Echo;
TYPES.k7 = K7;
