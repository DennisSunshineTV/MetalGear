// Kapitel 4 · Objekte: Dampfaustritte, Ventilräder, ansprechbare Figuren (Adeyemi, Wren) und die Besatzung am Reaktor.
import * as THREE from 'three';
import { damp, angleDiff, TAU } from '../../core/engine.js';
import { Entity, TYPES } from '../../game/entities.js';
import { Crew, CrewModel } from '../../game/crew.js';
import { VALVES } from './layout.js';
import { valveOpen } from './mission.js';

const GB = new THREE.BoxGeometry(1, 1, 1);
const GC = new THREE.CylinderGeometry(1, 1, 1, 14);
const part = (geo, mat, sx, sy, sz, x, y, z, parent, shadow = true) => {
  const m = new THREE.Mesh(geo, mat);
  m.scale.set(sx, sy, sz); m.position.set(x, y, z);
  m.castShadow = shadow; m.receiveShadow = true;
  parent.add(m);
  return m;
};

/* ================================================================ Dampfaustritt */
const PERIOD = 4.8;

export class SteamVent extends Entity {
  constructor(game, spec) {
    super(game, spec);
    const M = game.M, by = this.baseY();
    this.by = by;
    this.pos.set(spec.x, by + 0.4, spec.z);
    this.phase = spec.phase || 0;
    this.radius = 1.45;
    this.hitN = -1; this.warnN = -1; this.fireN = -1;
    const grp = new THREE.Group();
    grp.position.set(spec.x, by, spec.z);
    part(GB, M.metalDark, 1.0, 0.08, 1.0, 0, 0.04, 0, grp);
    part(GB, M.hazard, 1.1, 0.02, 0.12, 0, 0.012, 0.58, grp, false);
    part(GB, M.hazard, 1.1, 0.02, 0.12, 0, 0.012, -0.58, grp, false);
    for (let i = -2; i <= 2; i++) part(GB, M.rubber, 0.9, 0.09, 0.06, 0, 0.05, i * 0.17, grp, false);
    this.plume = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.22, 4.4, 18, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xe6eef0, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
    this.plume.position.y = 2.25;
    grp.add(this.plume);
    const n = 80;
    this.drops = Array.from({ length: n }, () => ({ t: Math.random(), a: Math.random() * TAU, s: 0.5 + Math.random() * 0.5 }));
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    this.points = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xf2f6f7, size: 0.16, transparent: true, opacity: 0, depthWrite: false }));
    this.points.frustumCulled = false;
    this.addTo(grp);
    this.addTo(this.points);
    this.light = game.pool.add({ x: spec.x, y: by + 1.2, z: spec.z, color: 0xffe2c8, intensity: 0, distance: 5, floor: this.floor, group: 'always', priority: 2 });
  }
  active() { return !this.flags.coolantOn; }
  reset() { this.hitN = -1; this.plume.material.opacity = 0; this.points.material.opacity = 0; this.light.intensity = 0; }
  update(dt, t) {
    const g = this.game, p = g.player;
    if (!this.active()) { this.plume.visible = false; this.points.visible = false; this.light.intensity = 0; return; }
    this.plume.visible = true; this.points.visible = true;
    const cyc = (t + this.phase) / PERIOD, n = Math.floor(cyc), f = cyc - n;
    const warn = f > 0.55 && f < 0.72, fire = f >= 0.72 && f < 0.97;
    const d = Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z);
    const near = p.floor === this.floor && d < 16;
    if (warn && this.warnN !== n && near) { this.warnN = n; g.audio.play('creak', { pos: this.pos, vol: 0.7 }); }
    if (fire && this.fireN !== n) { this.fireN = n; if (near) g.audio.play('airlock', { pos: this.pos, vol: 0.75 }); }
    const k = fire ? Math.min(1, (f - 0.72) * 14) * (1 - Math.max(0, f - 0.9) * 12) : warn ? 0.12 : 0;
    this.plume.material.opacity = 0.32 * k;
    this.plume.scale.set(1 + Math.sin(t * 29) * 0.05, 0.3 + k * 0.7, 1 + Math.cos(t * 23) * 0.05);
    this.plume.position.y = 0.3 + 2.0 * (0.3 + k * 0.7);
    this.points.material.opacity = 0.75 * Math.max(k, warn ? 0.3 : 0);
    this.light.intensity = 2.2 * k;
    if (near && (warn || fire)) {
      const a = this.points.geometry.attributes.position, sp = fire ? 4.2 : 0.9;
      for (let i = 0; i < this.drops.length; i++) {
        const q = this.drops[i];
        q.t += dt * (0.9 + q.s) * (fire ? 1.4 : 0.6);
        if (q.t > 1) { q.t -= 1; q.a = Math.random() * TAU; }
        const r = 0.15 + q.t * 0.8 * q.s;
        a.setXYZ(i, this.pos.x + Math.cos(q.a) * r, this.by + 0.1 + q.t * sp, this.pos.z + Math.sin(q.a) * r);
      }
      a.needsUpdate = true;
    }
    if (fire && f > 0.75 && this.hitN !== n && !p.dead && g.state === 'play' && !g.inFinale && p.floor === this.floor && d < this.radius) {
      this.hitN = n;
      const dir = new THREE.Vector3(p.pos.x - this.pos.x, 0, p.pos.z - this.pos.z);
      if (dir.lengthSq() < 1e-4) dir.set(1, 0, 0);
      g.damage(22, 'steam', dir.normalize());
      g.flashFx(0.2);
      g.onEvent('steamHurt');
    }
  }
}

/* ================================================================ Ventilrad */
export class Valve extends Entity {
  constructor(game, spec) {
    super(game, spec);
    const M = game.M, by = this.baseY();
    this.def = VALVES.find((v) => v.id === spec.id);
    this.interactive = true;
    this.radius = 1.9;
    this.turnT = 0;
    const rot = spec.rot || 0;
    const fx = Math.sin(rot), fz = Math.cos(rot);
    const grp = new THREE.Group();
    grp.position.set(spec.x, by + 1.25, spec.z);
    grp.rotation.y = rot;
    part(GC, M.paintBlue, 0.12, 0.12, 0.3, 0, 0, 0.12, grp).rotation.x = Math.PI / 2;
    this.wheel = new THREE.Group();
    this.wheel.position.z = 0.3;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 8, 28), M.paintOrange);
    rim.castShadow = true;
    this.wheel.add(rim);
    for (let i = 0; i < 3; i++) part(GB, M.metalLight, 0.6, 0.04, 0.03, 0, 0, 0, this.wheel).rotation.z = (i * Math.PI) / 3;
    part(GC, M.metalDark, 0.07, 0.07, 0.08, 0, 0, 0, this.wheel).rotation.x = Math.PI / 2;
    grp.add(this.wheel);
    this.led = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xff3030, emissiveIntensity: 2.4 });
    part(GB, this.led, 0.1, 0.06, 0.06, 0, 0.42, 0.1, grp, false);
    this.addTo(grp);
    this.focusPt = new THREE.Vector3(spec.x + fx * 0.3, by + 1.25, spec.z + fz * 0.3);
    this.pos.copy(this.focusPt);
    this.sync();
  }
  isOpen() { return valveOpen(this.flags, this.def); }
  sync() { this.led.emissive.setHex(this.isOpen() ? 0x3dff8a : 0xff3030); }
  reset() { this.turnT = 0; this.sync(); }
  focus() { return this.focusPt; }
  prompt() {
    if (this.flags.coolantOn || this.turnT > 0) return null;
    return `${this.def.n} ${this.isOpen() ? 'schließen' : 'öffnen'} · ${this.def.name}`;
  }
  interact() {
    const g = this.game;
    if (this.flags.coolantOn || this.turnT > 0) return;
    this.turnT = 1.1;
    this.dir = this.isOpen() ? 1 : -1;
    g.player.reachT = 1.1;
    g.audio.play('creak', { pos: this.pos, vol: 0.8 });
  }
  update(dt) {
    if (this.turnT <= 0) return;
    this.turnT -= dt;
    this.wheel.rotation.z += dt * 6 * this.dir;
    if (this.turnT <= 0) {
      const g = this.game, open = !this.isOpen();
      this.flags['valve_' + this.id] = open;
      this.sync();
      g.audio.play('clunk', { pos: this.pos });
      g.ui.notify(`${this.def.n} ${this.def.name}: ${open ? 'offen' : 'geschlossen'}.`);
      g.mission.evaluate();
    }
  }
}

/* ================================================================ Ansprechbare Figur */
export class Npc extends Entity {
  constructor(game, spec) {
    super(game, spec);
    const by = this.baseY();
    this.by = by;
    this.model = new CrewModel({ suit: spec.suit, skin: spec.skin, hair: spec.hair, female: spec.female, lucid: true });
    this.addTo(this.model.group);
    this.interactive = true;
    this.radius = 2.1;
    this.yaw = spec.rot || 0;
    this.sit = spec.pose === 'sit';
    this.pos.set(spec.x, by + (this.sit ? 1.0 : 1.35), spec.z);
    this.circ = { x: spec.x, z: spec.z, r: 0.35, y0: by, y1: by + 1.8 };
    game.world.circles[this.floor].push(this.circ);
    this.talkT = 0;
    this.headYaw = 0;
    this.reset();
  }
  shown() {
    const f = this.flags, s = this.spec;
    return (f.chapter || 1) >= (s.minCh || 4) && (!s.show || !!f[s.show]) && !(s.hide && f[s.hide]);
  }
  slumped() { return !!(this.spec.slumpFlag && this.flags[this.spec.slumpFlag]); }
  on(floor) { return floor === this.floor && this.shown(); }
  get scannable() { return this.shown() && this.spec.scan ? this.spec.scan : null; }
  reset() {
    const vis = this.shown();
    this.model.group.visible = vis;
    this.circ.x = vis ? this.spec.x : -999;
    this.circ.z = vis ? this.spec.z : -999;
    this.model.group.position.set(this.spec.x, this.by, this.spec.z);
    this.model.group.rotation.y = this.yaw;
  }
  update(dt, t, pulse) {
    const p = this.game.player;
    const d = Math.hypot(p.pos.x - this.spec.x, p.pos.z - this.spec.z);
    this.talkT = Math.max(0, this.talkT - dt);
    const cur = this.game.cur;
    if (cur && cur.who === (this.spec.speaker || (this.id === 'adeyemi' ? 'ADEYEMI' : 'WREN')) && d < 8) this.talkT = 0.4;
    const slump = this.slumped();
    if (slump) this.talkT = 0;
    const want = d < 6 ? angleDiff(this.yaw, Math.atan2(p.pos.x - this.spec.x, p.pos.z - this.spec.z)) : 0;
    this.headYaw = damp(this.headYaw, Math.abs(want) < 1.6 ? want : 0, 2, dt);
    this.model.animate(dt, { speed: 0, sit: this.sit, slump, talk: this.talkT > 0, headYaw: slump ? 0 : this.headYaw, headPitch: this.sit ? 0.1 : 0, glow: 0, pulse });
    this.model.group.position.set(this.spec.x, this.by, this.spec.z);
    this.model.group.rotation.y = this.yaw;
  }
  focus() { return this.pos; }
  prompt() { return this.slumped() ? null : this.spec.prompt || 'Ansprechen'; }
  interact() {
    this.game.player.reachT = 0.4;
    this.talkT = 3;
    this.game.onEvent(this.spec.talk);
  }
}

/* ================================================================ Besatzung am Reaktor */
export class RingCrew extends Crew {
  constructor(game, spec) {
    super(game, spec);
    this.alertEvent = 'ringAlert';
  }
  get name() { return this.spec.name; }
  isGone() { const f = this.flags; return !((f.chapter || 1) === 4 && !f.ch4Done); }
  lit() { return !!this.flags.mainPower; }
  mode() { return this.flags.dec_crew === 'awake' ? 'awake' : null; }
  reset() {
    super.reset();
    const f = this.flags;
    this.speedK = f.dec_crew === 'contain' ? 0.65 : 1;
    this.viewD = f.dec_crew === 'contain' ? 5 : 7;
  }
  onFinale() {}
  prompt() {
    if (this.gone || !this.model.group.visible) return null;
    if (this.state === 'chase' || this.state === 'alert' || this.state === 'stun') return null;
    return 'Ansprechen: ' + this.name;
  }
  interact() {
    const g = this.game, f = this.flags, k = 'ring_' + this.id;
    g.player.reachT = 0.6;
    if (this.walker) { this.holdT = 3; this.speed = 0; }
    if (f[k]) { g.ui.notify(this.name + ' reagiert nicht.'); return; }
    f[k] = true;
    g.audio.play('scan_done');
    g.dialogue(this.id === 'r_okafor' && f.dec_crew === 'truth' ? 'ring_r_okaforT' : k);
  }
}

TYPES.steam = SteamVent;
TYPES.valve = Valve;
TYPES.npc = Npc;
TYPES.ringcrew = RingCrew;

