// Kapitel 7 · Objekte: Lasergitter der Dekontamination, Abbilder (entlaufene Synthesen) und Synthese 32 im Tank.
import * as THREE from 'three';
import { clamp, damp, angleDiff, lerp } from '../../core/engine.js';
import { Entity, TYPES } from '../../game/entities.js';
import { CrewModel } from '../../game/crew.js';
import { Echo } from '../ch6/entities.js';
import { TANK, HATCH } from './layout.js';

const ch = (f) => f.chapter || 1;

/* ================================================================ Lasergitter */
/** Fünf Laserlinien quer zum Gang. Sie schalten im Takt; wer im Gitter steht, wird verletzt und löst Alarm aus. */
export class LaserGrid extends Entity {
  static PERIOD = 4.4;
  constructor(game, spec) {
    super(game, spec);
    const by = this.baseY(), s = spec, len = s.x1 - s.x0;
    this.by = by;
    this.pos.set((s.x0 + s.x1) / 2, by + 1, s.z);
    this.grp = new THREE.Group();
    this.mat = new THREE.MeshBasicMaterial({ color: 0xff2a2a, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
    this.beams = [];
    for (let i = 0; i < 5; i++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(len - 0.1, 0.022, 0.022), this.mat);
      b.position.set(this.pos.x, by + 0.3 + i * 0.4, s.z);
      b.renderOrder = 4;
      this.grp.add(b);
      this.beams.push(b);
    }
    const M = game.M;
    for (const x of [s.x0 + 0.07, s.x1 - 0.07]) {
      const e = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.0, 0.22), M.metalDark);
      e.position.set(x, by + 1.1, s.z);
      this.grp.add(e);
    }
    this.ledMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xff2a2a, emissiveIntensity: 2 });
    for (const x of [s.x0 + 0.14, s.x1 - 0.14]) {
      const l = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.8, 0.06), this.ledMat);
      l.position.set(x, by + 1.1, s.z);
      this.grp.add(l);
    }
    this.addTo(this.grp);
    this.light = game.pool.add({ x: this.pos.x, y: by + 1.2, z: s.z, color: 0xff3030, intensity: 0, distance: 4.5, floor: this.floor, group: 'always', priority: 5 });
    this.cool = 0;
    this.wasOn = false;
  }
  get scannable() { return null; }
  disabled() { return ch(this.flags) < 7 || !!this.flags.laserOff; }
  /** 0 … 1 im Zyklus; an in der ersten Hälfte, Warnflackern kurz davor. */
  phaseAt(t) { const P = LaserGrid.PERIOD; return (((t + this.spec.phase) % P) + P) % P / P; }
  isOn(t) { return !this.disabled() && this.phaseAt(t) < 0.5; }
  update(dt, t) {
    const g = this.game, p = g.player;
    this.cool = Math.max(0, this.cool - dt);
    if (this.disabled()) { this.grp.visible = false; this.light.intensity = 0; return; }
    this.grp.visible = true;
    const c = this.phaseAt(t), on = c < 0.5, warn = c > 0.86;
    const flick = warn && Math.sin(t * 60) > 0;
    this.beams.forEach((b) => { b.visible = on || flick; });
    this.mat.opacity = on ? 0.75 + Math.random() * 0.2 : 0.35;
    this.ledMat.emissive.setHex(on ? 0xff2a2a : warn ? 0xffa640 : 0x3dff8a);
    this.light.intensity = on ? 2.2 : 0;
    const near = p.floor === this.floor && Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z) < 9;
    if (on && !this.wasOn && near) g.audio.play('zap', { pos: this.pos, vol: 0.35 });
    if (warn && !this.warned && near) { this.warned = true; g.audio.play('arc_warn', { pos: this.pos, vol: 0.35 }); }
    if (!warn) this.warned = false;
    this.wasOn = on;
    if (!on || this.cool > 0 || p.dead || p.floor !== this.floor || g.state !== 'play') return;
    if (Math.abs(p.pos.z - this.spec.z) < 0.32 && p.pos.x > this.spec.x0 && p.pos.x < this.spec.x1) {
      this.cool = 1.2;
      const dir = new THREE.Vector3(0, 0, p.pos.z >= this.spec.z ? 1 : -1);
      g.audio.play('shock', { pos: p.pos, vol: 0.8 });
      g.flashFx(0.3);
      g.damage(16, 'laser', dir);
      g.onEvent('laserHit');
    }
  }
}

/* ================================================================ Abbild */
/** Eine entlaufene Synthese: Kristallhaut, blind, hört jedes Geräusch. Licht lässt sie erstarren, Alarm lockt sie an. */
export class Abbild extends Echo {
  constructor(game, spec) {
    super(game, spec);
    this.mat = new THREE.MeshStandardMaterial({ color: 0x9fb8c0, emissive: 0x2ad8c8, emissiveIntensity: 0.25, roughness: 0.22, metalness: 0.35, flatShading: true });
    this.model.group.traverse((m) => { if (m.isMesh) { m.material = this.mat; m.castShadow = true; } });
    this.model.group.renderOrder = 0;
    this.light.color.setHex(0x2ad8c8);
  }
  get scannable() { return this.model.group.visible ? 'abbild' : null; }
  active() {
    const f = this.flags, s = this.spec;
    if (ch(f) !== 7 || f.ch7Done) return false;
    if (s.show && !f[s.show]) return false;
    return true;
  }
  passive() { return this.flags.dec_keller === 'awake'; }
  reset() {
    super.reset();
    this.stunT = 0; this.touchCd = 0; this.fade = 1;
  }
  update(dt, t, pulse) {
    const g = this.game, p = g.player, f = this.flags;
    if (!this.active()) { if (this.model.group.visible) { this.model.group.visible = false; this.light.intensity = 0; } return; }
    const dx = p.pos.x - this.pos.x, dz = p.pos.z - this.pos.z, d = Math.hypot(dx, dz);
    const live = g.state === 'play' && !p.dead && !g.inFinale && p.floor === this.floor;
    this.touchCd = Math.max(0, this.touchCd - dt);
    let reach = false;
    if (live && !f.saidAbbildFirst && d < 13 && g.lineOfSight(this.floor, new THREE.Vector3(this.pos.x, this.by + 1.5, this.pos.z), new THREE.Vector3(p.pos.x, p.pos.y + 1.4, p.pos.z))) g.onEvent('abbildFirst');
    if (this.stunT > 0) {
      this.stunT -= dt;
      this.speed = damp(this.speed, 0, 10, dt);
    } else if (this.passive()) {
      this.speed = damp(this.speed, 0, 6, dt);
      this.state = 'idle';
      if (live && d < 4.5) {
        this.yaw += clamp(angleDiff(this.yaw, Math.atan2(dx, dz)), -3 * dt, 3 * dt);
        this.whisperT -= dt;
        if (this.whisperT <= 0) { this.whisperT = 7 + this.rand() * 4; g.audio.play('whisper', { pos: this.pos, vol: 0.6 }); g.onEvent('abbildListen'); }
      }
    } else if (this.state === 'hunt') {
      reach = true;
      this.moveTo(p.pos.x, p.pos.z, this.alarmed ? 1.95 : 1.7, dt);
      const heard = live && (this.hears(p, d) || (g.alerted && d < 26));
      this.lostT = heard || d < 3 ? 0 : this.lostT + dt;
      if (!live || this.lostT > 4 || d > 26) { this.state = 'idle'; this.goal = null; this.waitT = 1.5; this.alarmed = false; }
      else if (d < 0.8 && this.touchCd <= 0) {
        const dir = new THREE.Vector3(dx, 0, dz).normalize();
        g.damage(18, 'abbild', dir);
        g.flashFx(0.2);
        g.audio.play('shatter', { pos: this.pos, vol: 0.4 });
        g.onEvent('abbildTouch');
        this.touchCd = 2.2;
        this.stunT = 1.6;
      }
    } else {
      if (!this.goal) this.goal = this.nextGoal();
      if (this.waitT > 0) { this.waitT -= dt; this.speed = damp(this.speed, 0, 6, dt); }
      else if (this.moveTo(this.goal.x, this.goal.z, 0.55, dt) < 0.3) { this.goal = null; this.waitT = 1.5 + this.rand() * 2.5; }
      this.whisperT -= dt;
      if (live && this.whisperT <= 0 && d < 10) { this.whisperT = 6 + this.rand() * 6; g.audio.play('creak', { pos: this.pos, vol: 0.5 }); }
      const alarm = live && g.alerted && d < 26;
      if (live && (this.hears(p, d) || alarm)) {
        this.state = 'hunt';
        this.alarmed = alarm;
        this.huntT = 0; this.lostT = 0;
        g.audio.play('groan', { pos: this.pos, vol: 0.7 });
        g.onEvent('abbildHunt');
      }
    }
    const stun = this.stunT > 0;
    this.mat.emissiveIntensity = stun ? 0.05 + Math.random() * 0.3 : (this.state === 'hunt' ? 0.6 : 0.25) + pulse * 0.5;
    this.model.animate(dt, { speed: stun ? 0 : this.speed, reach, headYaw: 0, headPitch: stun ? 0.4 : 0.15, glow: 0.4, pulse });
    const m = this.model.group;
    m.visible = true;
    m.position.set(this.pos.x, this.by, this.pos.z);
    m.rotation.y = this.yaw;
    this.light.pos.set(this.pos.x, this.by + 1.3, this.pos.z);
    this.light.intensity = stun ? 0 : 0.4 + pulse * 0.8;
  }
  onFlash(from) {
    if (!this.active() || this.passive()) return;
    if (Math.hypot(from.x - this.pos.x, from.z - this.pos.z) < 10) {
      this.stunT = 6;
      this.state = 'idle';
      this.goal = null;
      this.waitT = 0.5;
      this.game.audio.play('glitch', { pos: this.pos, vol: 0.6 });
      this.game.onEvent('abbildFlash');
    }
  }
}

/* ================================================================ Synthese 32 */
/** Die Nachbildung von Sera im Tank der Synthesehalle. Zustand folgt Nährlösung und Entscheidung. */
export class Mirror extends Entity {
  constructor(game, spec) {
    super(game, spec);
    this.by = this.baseY();
    this.tank = game.world.ch7?.tank;
    this.interactive = true;
    this.radius = 2.6;
    this.model = new CrewModel({ female: true, lucid: true, hair: 0xb8c8cc });
    this.skin = new THREE.MeshStandardMaterial({ color: 0xcfdde2, emissive: 0x2ad8c8, emissiveIntensity: 0.15, roughness: 0.25, metalness: 0.25 });
    this.model.group.traverse((m) => { if (m.isMesh && m.material !== this.model.eyeMat) m.material = this.skin; });
    this.addTo(this.model.group);
    this.focusPt = new THREE.Vector3(TANK.x, this.by + 1.6, TANK.z + 1.4);
    this.pos.copy(this.focusPt);
    this.reset();
  }
  get scannable() { return null; }
  shown() { return ch(this.flags) >= 7; }
  reset() {
    this.walkT = 0;
    this.applyState(true);
  }
  focus() { return this.focusPt; }
  /** Füllstand, Farbe der Lösung, Glas und Figur je nach Fortschritt. */
  applyState(snap = false) {
    const f = this.flags, tk = this.tank, d = f.dec_mirror;
    this.model.group.visible = this.shown() && d !== 'contain';
    this.out = d === 'awake';
    if (!tk) return;
    const level = d === 'awake' ? 0 : d === 'truth' || d === 'contain' ? 1 : f.nutrientSolved ? 0.5 : 1;
    this.levelTarget = level;
    if (snap) tk.setLevel(level);
    tk.fluidMat.color.setHex(d === 'contain' ? 0x9a9e98 : d === 'truth' ? 0x9fd8f0 : 0x0a3a3c);
    tk.fluidMat.emissive.setHex(d === 'contain' ? 0x101210 : d === 'truth' ? 0x8ff0ff : 0x2ad8c8);
    tk.fluidMat.opacity = d === 'contain' ? 0.92 : 0.42;
    this.glassUp = d === 'awake' ? -4.5 : 0;
    if (snap) tk.glass.position.y = tk.y0 + tk.h / 2 + this.glassUp;
    this.model.eyeMat.emissive.setHex(f.nutrientSolved ? 0x7ff6ff : 0x223038);
    this.model.eyeMat.emissiveIntensity = f.nutrientSolved ? 2.2 : 0.4;
  }
  onDecision(key) { if (key === 'mirror') this.applyState(); }
  prompt() {
    const f = this.flags;
    if (!this.shown() || ch(f) !== 7 || f.dec_mirror) return null;
    if (f.nutrientSolved) return 'Synthese 32 ansehen';
    return 'Den Tank untersuchen';
  }
  interact() { this.game.player.reachT = 0.5; this.game.onEvent('tank'); }
  update(dt, t, pulse) {
    if (!this.shown()) { this.model.group.visible = false; return; }
    const f = this.flags, tk = this.tank, g = this.game, p = g.player;
    if (!tk) return;
    if (f.nutrientSolved && !f.dec_mirror && this.levelTarget !== 0.5) this.applyState();
    // Füllstand und Glas gleiten zum Ziel
    const lv = tk.level + clamp(this.levelTarget - tk.level, -dt * 0.12, dt * 0.12);
    if (Math.abs(lv - tk.level) > 1e-4) tk.setLevel(lv);
    const gy = tk.y0 + tk.h / 2 + this.glassUp;
    tk.glass.position.y += clamp(gy - tk.glass.position.y, -dt * 1.2, dt * 1.2);
    const d = f.dec_mirror;
    tk.fluidMat.emissiveIntensity = d === 'contain' ? 0.05 : 0.35 + pulse * 0.6;
    tk.light.intensity = d === 'contain' ? 0.6 : d === 'truth' ? 4 : 4 + pulse * 4;
    this.skin.emissiveIntensity = d === 'truth' ? 0.05 : 0.12 + pulse * 0.35;
    const m = this.model.group;
    if (!m.visible) return;
    if (this.out) {
      // Draußen: steht vor dem Tank, sieht Sera an; im Finale geht sie zum Kühlkanal und steigt hinab
      let x = TANK.x, z = TANK.z + 2.3, speed = 0;
      if (f.ch7Done) {
        this.walkT += dt;
        const k = clamp((this.walkT - 3) / 8, 0, 1);
        x = lerp(TANK.x, HATCH.x, k); z = lerp(TANK.z + 2.3, HATCH.z, k);
        speed = k > 0 && k < 1 ? 1.1 : 0;
        if (k >= 1) { m.visible = false; return; }
        this.yaw = Math.atan2(HATCH.x - TANK.x, HATCH.z - TANK.z - 2.3);
      } else {
        const want = Math.atan2(p.pos.x - x, p.pos.z - z);
        this.yaw = (this.yaw ?? 0) + clamp(angleDiff(this.yaw ?? 0, want), -2 * dt, 2 * dt);
      }
      this.model.animate(dt, { speed, headYaw: 0, headPitch: 0.05, glow: 0, pulse, talk: g.cur?.who === 'MIRROR' });
      m.position.set(x, this.by, z);
      m.rotation.y = this.yaw;
      return;
    }
    // Im Tank: schwebend, leicht drehend
    this.model.animate(dt, { speed: 0, headYaw: Math.sin(t * 0.3) * 0.2, headPitch: f.nutrientSolved ? 0 : 0.35, glow: 0, pulse, talk: g.cur?.who === 'MIRROR' });
    m.position.set(TANK.x, tk.y0 + 0.25 + Math.sin(t * 0.6) * 0.06, TANK.z);
    m.rotation.y = Math.sin(t * 0.15) * 0.4;
  }
}

TYPES.laser = LaserGrid;
TYPES.abbild = Abbild;
TYPES.mirror = Mirror;
