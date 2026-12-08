// Kapitel 12 · Objekte am Grund: Stellen zum Benutzen (Splitter nur im Dunkeln, die Schwelle), die Vergessenen in der
// Halle der Erinnerung und Hannes Gestalt vor dem Ältesten.
import * as THREE from 'three';
import { Entity, TYPES } from '../../game/entities.js';
import { Echo } from '../ch6/entities.js';
import { CrewModel } from '../../game/crew.js';

const ch = (f) => f.chapter || 1;

/** Eine Stelle, an der Sera etwas tut. spec.dark: nur mit ausgeschalteter Lampe sichtbar und benutzbar. */
export class Spot12 extends Entity {
  constructor(game, spec) {
    super(game, spec);
    this.interactive = true;
    this.radius = spec.r || 2.4;
    const y = game.world.floors[this.floor].ground(spec.x, spec.z);
    this.focusPt = new THREE.Vector3(spec.x, y + (spec.h ?? 1.2), spec.z);
    this.pos.copy(this.focusPt);
  }
  focus() { return this.focusPt; }
  prompt() {
    const f = this.flags, s = this.spec;
    if (ch(f) !== 12 || f.ch12Done) return null;
    if (s.show && !f[s.show]) return null;
    if (s.hide && f[s.hide]) return null;
    if (s.dark && this.game.player.flashlight) return null;
    return s.prompt;
  }
  interact() { this.game.player.reachT = 0.4; this.game.onEvent(this.spec.event); }
}

/** Die Vergessenen: Lichtgestalten, die nach Geräuschen greifen. Wer in Kapitel 10 den Stimmen geantwortet hat, wird nur angesehen. */
export class Echo12 extends Echo {
  active() {
    const f = this.flags;
    return ch(f) === 12 && !f.ch12Done;
  }
  passive() { return this.flags.dec_voices === 'awake'; }
  /** Der Hallenboden ist uneben: die Gestalten folgen dem Fels. */
  update(dt, t, pulse) {
    this.by = this.game.floorAt(this.floor, this.pos.x, this.pos.z);
    super.update(dt, t, pulse);
  }
}

/** Hanne: eine Gestalt aus warmem Licht vor dem Ältesten. Erscheint, wenn die Schwelle offen ist. */
export class Hanne12 extends Entity {
  constructor(game, spec) {
    super(game, spec);
    this.interactive = true;
    this.radius = 2.8;
    this.by = game.world.floors[this.floor].ground(spec.x, spec.z);
    this.model = new CrewModel({ female: true });
    this.mat = new THREE.MeshBasicMaterial({ color: 0xffd8a0, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false });
    this.model.group.traverse((m) => { if (m.isMesh) { m.material = this.mat; m.castShadow = false; m.receiveShadow = false; } });
    this.model.group.renderOrder = 5;
    this.addTo(this.model.group);
    this.light = game.pool.add({ x: spec.x, y: this.by + 1.4, z: spec.z, color: 0xffc890, intensity: 0, distance: 7, floor: this.floor, group: 'always', priority: 6 });
    this.focusPt = new THREE.Vector3(spec.x, this.by + 1.5, spec.z);
    this.pos.copy(this.focusPt);
    this.reset();
  }
  reset() { this.fade = 0; this.out = 0; this.model.group.visible = false; this.light.intensity = 0; this.yaw = this.spec.rot || 0; }
  shown() { const f = this.flags; return ch(f) === 12 && !!f.songOpen12; }
  focus() { return this.focusPt; }
  get scannable() { return this.model.group.visible ? 'hanne12' : null; }
  prompt() {
    const f = this.flags;
    if (!this.shown() || f.ch12Done || this.fade < 0.5) return null;
    if (f.dec_farewell) return null;
    return f.hanneTalk12 ? 'Mit Hanne sprechen' : 'Zu Hanne gehen';
  }
  interact() { this.game.player.reachT = 0.6; this.game.onEvent('talkHanne'); }
  update(dt, t, pulse) {
    const g = this.game, f = this.flags, p = g.player;
    if (!this.shown()) { if (this.model.group.visible) this.reset(); return; }
    this.fade = Math.min(1, this.fade + dt * 0.4);
    // Nach „Sie gehen lassen“ verblasst sie im Finale, nach „Mit nach oben“ wird sie durchscheinend
    const goal = f.ch12Done ? (f.dec_farewell === 'contain' ? 0 : f.dec_farewell === 'truth' ? 0.45 : 1) : 1;
    this.out += (goal - this.out) * Math.min(1, dt * (f.ch12Done ? 0.25 : 2));
    const k = this.fade * (f.ch12Done ? this.out : 1);
    const dx = p.pos.x - this.spec.x, dz = p.pos.z - this.spec.z, d = Math.hypot(dx, dz);
    if (f.trig_deepEnter12 && d < 12) this.yaw += Math.max(-dt * 1.5, Math.min(dt * 1.5, angle(this.yaw, Math.atan2(dx, dz))));
    this.mat.opacity = (0.22 + 0.22 * k + pulse * 0.06) * (0.92 + 0.08 * Math.sin(t * 9)) * k + 0.001;
    this.model.animate(dt, { speed: 0, reach: !!f.hanneTalk12 && !f.dec_farewell && d < 3, headYaw: 0, headPitch: 0, glow: 1, pulse });
    const m = this.model.group;
    m.visible = k > 0.01;
    m.position.set(this.spec.x, this.by + 0.05 + Math.sin(t * 0.9) * 0.04, this.spec.z);
    m.rotation.y = this.yaw;
    this.light.intensity = (1.6 + pulse * 0.8) * k;
  }
}

function angle(a, b) { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; }

TYPES.spot12 = Spot12;
TYPES.echo12 = Echo12;
TYPES.hanne12 = Hanne12;
