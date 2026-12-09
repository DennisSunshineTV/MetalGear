// Kapitel 3: Besatzungsmitglieder in Trance (prozedurale Figuren mit Wachgang und Verfolgung) und das Tauchboot Nereus.
import * as THREE from 'three';
import { clamp, damp, angleDiff, lerp } from '../core/engine.js';
import { collideCircle } from '../world/grid.js';
import { Entity, TYPES } from './entities.js';
import { CREW } from '../chapters/ch3/story.js';

const GEO = {
  sphere: new THREE.SphereGeometry(1, 16, 12),
  box: new THREE.BoxGeometry(1, 1, 1),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 12),
};
const capsule = (r, len, mat) => {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(0.01, len - 2 * r), 4, 10), mat);
  m.castShadow = true; m.receiveShadow = true;
  return m;
};
function part(geo, mat, sx, sy, sz, x, y, z, parent) {
  const m = new THREE.Mesh(geo, mat);
  m.scale.set(sx, sy, sz); m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  parent.add(m);
  return m;
}

/* ================================================================ Figur */
export class CrewModel {
  constructor(o = {}) {
    const suit = new THREE.MeshStandardMaterial({ color: o.suit ?? 0x4a5560, roughness: 0.82, metalness: 0.08 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x17191b, roughness: 0.85, metalness: 0.1 });
    const skin = new THREE.MeshStandardMaterial({ color: o.skin ?? 0xc8a088, roughness: 0.68 });
    const hair = new THREE.MeshStandardMaterial({ color: o.hair ?? 0x2a2420, roughness: 0.92 });
    this.eyeMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: o.lucid ? 0x223038 : 0x3ee8da, emissiveIntensity: o.lucid ? 0.6 : 2.4 });
    this.lucid = !!o.lucid;
    this.group = new THREE.Group();
    this.body = new THREE.Group();
    this.group.add(this.body);
    this.hipY = 0.93;
    this.hips = new THREE.Group();
    this.hips.position.y = this.hipY;
    this.body.add(this.hips);
    const pelvis = capsule(0.13, 0.4, suit);
    pelvis.rotation.z = Math.PI / 2;
    this.hips.add(pelvis);
    part(GEO.box, dark, 0.34, 0.05, 0.23, 0, 0.07, 0, this.hips);
    const leg = (side) => {
      const hip = new THREE.Group();
      hip.position.set(0.1 * side, -0.02, 0);
      this.hips.add(hip);
      const up = capsule(0.08, 0.46, suit);
      up.position.y = -0.23;
      hip.add(up);
      const knee = new THREE.Group();
      knee.position.y = -0.46;
      hip.add(knee);
      const low = capsule(0.068, 0.42, suit);
      low.position.y = -0.2;
      knee.add(low);
      part(GEO.box, dark, 0.11, 0.07, 0.25, 0, -0.43, 0.045, knee);
      return { hip, knee };
    };
    this.legL = leg(1);
    this.legR = leg(-1);
    this.spine = new THREE.Group();
    this.spine.position.y = 0.05;
    this.hips.add(this.spine);
    const chest = capsule(0.165, 0.5, suit);
    chest.scale.set(o.female ? 1.02 : 1.12, 1, 0.74);
    chest.position.y = 0.3;
    this.spine.add(chest);
    part(GEO.box, dark, 0.05, 0.05, 0.01, 0.09, 0.42, 0.125, this.spine); // Namensschild
    if (o.coat) part(GEO.box, o.coat, 0.36, 0.62, 0.27, 0, 0.18, 0, this.spine);
    this.neck = new THREE.Group();
    this.neck.position.y = 0.56;
    this.spine.add(this.neck);
    part(GEO.cyl, skin, 0.055, 0.1, 0.055, 0, 0.02, 0, this.neck);
    this.head = new THREE.Group();
    this.head.position.y = 0.15;
    this.neck.add(this.head);
    part(GEO.sphere, skin, 0.105, 0.125, 0.115, 0, 0, 0.01, this.head);
    // Haare: Kappe, bei langen Haaren mit Zopf
    const cap = part(GEO.sphere, hair, 0.112, 0.1, 0.12, 0, 0.045, -0.012, this.head);
    cap.scale.set(0.113, 0.098, 0.122);
    if (o.female) part(GEO.box, hair, 0.16, 0.2, 0.06, 0, -0.06, -0.09, this.head);
    for (const s of [-1, 1]) part(GEO.sphere, this.eyeMat, 0.017, 0.011, 0.01, s * 0.038, 0.012, 0.112, this.head);
    part(GEO.box, skin, 0.02, 0.035, 0.03, 0, -0.02, 0.12, this.head); // Nase
    const arm = (side) => {
      const sh = new THREE.Group();
      sh.position.set(0.2 * side, 0.46, 0);
      this.spine.add(sh);
      const up = capsule(0.058, 0.3, suit);
      up.position.y = -0.15;
      sh.add(up);
      const el = new THREE.Group();
      el.position.y = -0.3;
      sh.add(el);
      const low = capsule(0.05, 0.27, suit);
      low.position.y = -0.13;
      el.add(low);
      part(GEO.sphere, skin, 0.045, 0.06, 0.035, 0, -0.29, 0.005, el);
      return { sh, el };
    };
    this.armL = arm(1);
    this.armR = arm(-1);
    this.group.traverse((m) => { if (m.isMesh) m.castShadow = true; });
    this.phase = Math.random() * 6;
    this.t = Math.random() * 10;
    this.blend = { move: 0, sit: 0, reach: 0, stun: 0, slump: 0, talk: 0 };
  }

  /** s: { speed, sit, reach, stun, slump, talk, headYaw, headPitch, glow } */
  animate(dt, s) {
    const b = this.blend, k = (lam) => 1 - Math.exp(-lam * dt);
    this.t += dt;
    b.move += (clamp(s.speed / 1.6, 0, 1) - b.move) * k(6);
    for (const key of ['sit', 'reach', 'stun', 'slump', 'talk']) b[key] += ((s[key] ? 1 : 0) - b[key]) * k(key === 'sit' ? 2.5 : 5);
    this.phase += dt * (s.speed / 1.25) * Math.PI * 2;
    const ph = this.phase, mv = b.move, sp = Math.sin(ph);
    const sway = Math.sin(this.t * 0.9) * 0.03;
    // Beine: steifer Gang
    const legPose = (L, p) => {
      const sn = Math.sin(p), cs = Math.cos(p);
      let hip = -sn * 0.36 * mv, knee = (0.05 + Math.max(0, cs) * 0.6) * mv + 0.03;
      hip = lerp(hip, -1.52, b.sit); knee = lerp(knee, 1.5, b.sit);
      // Zusammengesunken auf dem Boden sitzen: Oberschenkel fast waagerecht, Unterschenkel nur leicht abgesenkt,
      // damit Füße und Waden auf dem Boden liegen statt darin zu stecken
      hip = lerp(hip, -1.45, b.slump * (1 - b.sit)); knee = lerp(knee, 0.12, b.slump * (1 - b.sit));
      L.hip.rotation.x = hip; L.knee.rotation.x = knee;
    };
    legPose(this.legL, ph);
    legPose(this.legR, ph + Math.PI);
    // Arme: hängen schwer, greifen bei Verfolgung nach vorn
    const armPose = (A, side) => {
      let shx = side * sp * 0.12 * mv + sway * 0.5, shz = 0.06 * side, el = -0.12;
      shx = lerp(shx, -1.35 + Math.sin(this.t * 5 + side) * 0.08, b.reach);
      el = lerp(el, -0.15, b.reach);
      shx = lerp(shx, -2.3, b.stun); shz = lerp(shz, -0.35 * side, b.stun); el = lerp(el, -1.9, b.stun);
      shx = lerp(shx, -0.55, b.sit * (1 - b.slump)); el = lerp(el, -1.0, b.sit * (1 - b.slump));
      shx = lerp(shx, -0.3 + Math.sin(this.t * 3 + side * 2) * 0.35, b.talk);
      el = lerp(el, -1.2 + Math.sin(this.t * 4 + side) * 0.3, b.talk);
      A.sh.rotation.x = shx; A.sh.rotation.z = shz; A.el.rotation.x = el;
    };
    armPose(this.armL, 1);
    armPose(this.armR, -1);
    // Rumpf, Kopf
    const lean = 0.08 + 0.18 * b.reach - 0.05 * b.sit + 0.55 * b.slump + 0.25 * b.stun;
    this.spine.rotation.x = lean + sway * 0.4;
    this.spine.rotation.z = Math.sin(ph) * 0.03 * mv;
    let hy = this.hipY + (Math.abs(Math.cos(ph)) - 0.6) * 0.04 * mv;
    hy = lerp(hy, 0.53, b.sit);
    hy = lerp(hy, 0.17, b.slump * (1 - b.sit));
    this.hips.position.y = hy;
    this.neck.rotation.y = clamp(s.headYaw || 0, -1.0, 1.0);
    this.neck.rotation.x = clamp(s.headPitch || 0, -0.5, 0.6) + 0.5 * b.slump + 0.3 * b.stun;
    this.neck.rotation.z = this.lucid ? 0 : 0.18 * (1 - b.reach) + sway;
    const glow = s.glow ?? 1;
    this.eyeMat.emissiveIntensity = this.lucid ? 0.5 : glow * (1.4 + (s.pulse || 0) * 3);
  }
}

/* ================================================================ Besatzungsmitglied */
const WALK = 0.85, CHASE = 1.95;

export class Crew extends Entity {
  constructor(game, spec) {
    super(game, spec);
    const by = this.baseY();
    this.by = by;
    this.home = { x: spec.x, z: spec.z, rot: spec.rot || 0 };
    this.pos.set(spec.x, by, spec.z);
    this.yaw = this.home.rot;
    const coat = spec.id === 'castell' || spec.coat ? new THREE.MeshStandardMaterial({ color: 0xe6ebee, roughness: 0.75 }) : null;
    this.model = new CrewModel({ suit: spec.suit, skin: spec.skin, hair: spec.hair, female: spec.female, lucid: spec.wren, coat });
    this.addTo(this.model.group);
    this.interactive = true;
    this.radius = 1.85;
    this.walker = !!spec.path;
    this.bounds = spec.bounds || null;
    this.circ = { x: spec.x, z: spec.z, r: 0.3, y0: by, y1: by + 1.8 };
    game.world.circles[this.floor].push(this.circ);
    this.focusPt = new THREE.Vector3();
    this.reset();
  }

  get scannable() { return this.spec.wren || !this.model.group.visible ? null : 'crew'; }
  /** Ab Kapitel 4 hat die Besatzung das Wohnmodul verlassen (Wren bleibt nur, wenn der Hangar gesperrt ist). */
  isGone() { const f = this.flags; return (f.chapter || 1) >= 4 && !(this.spec.wren && f.dec_wren === 'contain'); }
  on(floor) { return floor === this.floor && !this.gone; }
  lit() { return !!this.flags.habLight; }
  get name() { return CREW[this.id]?.name || this.spec.name; }
  mode() { return this.flags.dec_crew || null; }

  reset() {
    const h = this.home;
    this.pos.set(h.x, this.by, h.z);
    this.yaw = h.rot;
    this.state = this.walker ? 'walk' : 'idle';
    this.pi = 1; this.dir = 1;
    this.alertT = 0; this.stunT = 0; this.cool = 0; this.lostT = 0; this.holdT = 0; this.humT = 1 + Math.random() * 6;
    this.route = null;
    this.speed = 0;
    this.gone = this.isGone();
    this.model.group.visible = !this.gone && !(this.spec.wren && this.flags.dec_wren === 'awake');
    this.sync(0);
    if (this.gone) { this.circ.x = -999; this.circ.z = -999; }
  }

  onDecision(key, opt) {
    if (key === 'crew' && opt === 'contain' && !this.spec.wren) { this.state = this.walker ? 'slump' : this.state; this.speed = 0; }
    if (key === 'crew' && this.walker && opt !== 'contain' && (this.state === 'chase' || this.state === 'alert')) this.state = 'walk';
    if (key === 'wren' && this.spec.wren && opt === 'awake') this.game.after(1.6, () => { this.model.group.visible = false; });
  }

  onFinale() {
    if (this.spec.wren || this.gone) return;
    // Alle stehen auf und gehen zur Transferröhre
    const grid = this.game.world.floors[this.floor];
    const path = grid.path(Math.floor(this.pos.x), Math.floor(this.pos.z), 99, 101, 9000);
    this.route = path ? path.slice(1) : null;
    this.state = 'rise';
    this.riseT = 0;
  }

  /* ---------------------------------------------------------------- Wahrnehmung */
  sees(p, d) {
    const g = this.game;
    if (p.floor !== this.floor || p.dead || d > 9) return false;
    const eye = new THREE.Vector3(this.pos.x, this.by + 1.6, this.pos.z);
    const chest = new THREE.Vector3(p.pos.x, p.pos.y + 1.2, p.pos.z);
    const toP = Math.atan2(p.pos.x - this.pos.x, p.pos.z - this.pos.z);
    const facing = Math.abs(angleDiff(this.yaw, toP)) < 0.95;
    const heard = p.noise > 0.05 && d < 1.0 + p.noise * 8.5;
    const seen = facing && d < (this.viewD ?? 7) && (p.lightLevel > 0.5 || d < 2.2 || (this.lit() && d < 5));
    let lit = false;
    if (p.lightLevel > 0.5 && d < 9) {
      const fwd = g.rig.fwd, fl = Math.hypot(fwd.x, fwd.z) || 1;
      lit = ((this.pos.x - p.pos.x) * fwd.x + (this.pos.z - p.pos.z) * fwd.z) / (d * fl) > 0.95;
    }
    if (!(heard || seen || lit)) return false;
    return g.lineOfSight(this.floor, eye, chest);
  }

  /* ---------------------------------------------------------------- Bewegung */
  inBounds(x, z) { const b = this.bounds; return !b || (x > b[0] && x < b[2] && z > b[1] && z < b[3]); }

  moveTo(tx, tz, speed, dt, collide = true) {
    const dx = tx - this.pos.x, dz = tz - this.pos.z, d = Math.hypot(dx, dz);
    if (d < 0.05) { this.speed = damp(this.speed, 0, 8, dt); return d; }
    const want = Math.atan2(dx, dz);
    this.yaw += clamp(angleDiff(this.yaw, want), -4 * dt, 4 * dt);
    this.speed = damp(this.speed, speed * (this.speedK ?? 1), 4, dt);
    const step = Math.min(d, this.speed * dt);
    const nx = this.pos.x + (dx / d) * step, nz = this.pos.z + (dz / d) * step;
    if (!collide) { this.pos.x = nx; this.pos.z = nz; return d; }
    const p = { x: nx, z: nz };
    const c = this.circ;
    c.y0 += 99; c.y1 += 99;
    collideCircle(this.game.world.floors[this.floor], p, 0.3, this.by, 1.7, this.game.world.colliders[this.floor], this.game.world.circles[this.floor]);
    c.y0 -= 99; c.y1 -= 99;
    if (this.inBounds(p.x, p.z)) { this.pos.x = p.x; this.pos.z = p.z; }
    return d;
  }

  patrol(dt) {
    const path = this.spec.path, tgt = path[this.pi];
    const d = this.moveTo(tgt[0], tgt[1], WALK, dt);
    if (d < 0.25) {
      if (path.length > 2) this.pi = (this.pi + 1) % path.length;
      else { if (this.pi === path.length - 1) this.dir = -1; else if (this.pi === 0) this.dir = 1; this.pi += this.dir; }
      this.holdT = 1.2 + Math.random() * 1.5;
    }
  }

  nearestPathIndex() {
    let bi = 0, bd = Infinity;
    this.spec.path.forEach(([x, z], i) => { const d = Math.hypot(x - this.pos.x, z - this.pos.z); if (d < bd) { bd = d; bi = i; } });
    return bi;
  }

  /* ---------------------------------------------------------------- Ablauf */
  update(dt, t, pulse) {
    const g = this.game, p = g.player, f = this.flags;
    const mode = this.mode();
    const d = Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z);
    this.cool = Math.max(0, this.cool - dt);
    const sedated = mode === 'contain' && !this.spec.wren && !g.inFinale;
    let reach = false, stun = false, talk = false;

    if (this.state === 'rise') {
      this.riseT += dt;
      if (this.riseT > 1.6 && this.route && this.route.length) {
        const [tx, tz] = this.route[0];
        if (this.moveTo(tx, tz, 0.8, dt, false) < 0.3) this.route.shift();
      } else this.speed = damp(this.speed, 0, 6, dt);
    } else if (sedated) {
      this.speed = 0;
    } else if (this.walker) {
      const passive = mode === 'awake';
      this.holdT = Math.max(0, this.holdT - dt);
      if (this.state === 'stun') {
        this.stunT -= dt; stun = true; this.speed = damp(this.speed, 0, 8, dt);
        if (this.stunT <= 0) { this.state = 'walk'; this.pi = this.nearestPathIndex(); }
      } else if (this.state === 'alert') {
        this.alertT -= dt; this.speed = damp(this.speed, 0, 8, dt);
        this.yaw += clamp(angleDiff(this.yaw, Math.atan2(p.pos.x - this.pos.x, p.pos.z - this.pos.z)), -5 * dt, 5 * dt);
        reach = true;
        if (this.alertT <= 0) this.state = 'chase';
      } else if (this.state === 'chase') {
        reach = true;
        const visible = !p.dead && p.floor === this.floor && this.inBounds(p.pos.x, p.pos.z) && g.lineOfSight(this.floor, new THREE.Vector3(this.pos.x, this.by + 1.6, this.pos.z), new THREE.Vector3(p.pos.x, p.pos.y + 1.2, p.pos.z));
        this.lostT = visible ? 0 : this.lostT + dt;
        if (this.lostT > 3 || d > 14 || p.dead) { this.state = 'walk'; this.pi = this.nearestPathIndex(); }
        else if (this.cool > 0.9) this.speed = damp(this.speed, 0, 8, dt);
        else this.moveTo(p.pos.x, p.pos.z, CHASE, dt);
        if (d < 0.95 && this.cool <= 0 && !p.dead && g.state === 'play') {
          this.cool = 1.8;
          const dir = new THREE.Vector3(p.pos.x - this.pos.x, 0, p.pos.z - this.pos.z).normalize();
          g.audio.play('gasp', { pos: this.pos, vol: 0.9 });
          g.damage(18, 'trance', dir);
        }
      } else {
        if (this.holdT > 0) this.speed = damp(this.speed, 0, 6, dt); else this.patrol(dt);
        if (!passive && g.state === 'play' && this.holdT <= 0.01 && this.sees(p, d)) {
          this.state = 'alert'; this.alertT = 0.85;
          g.audio.play('gasp', { pos: this.pos });
          g.onEvent(this.alertEvent || 'walkerAlert');
        }
      }
    } else {
      this.speed = 0;
      reach = !!this.spec.reach && !this.spec.wren;
      if (this.spec.wren) {
        talk = f.podsOpen && !f.dec_wren && d < 5;
        const want = d < 6 && p.floor === this.floor ? Math.atan2(p.pos.x - this.pos.x, p.pos.z - this.pos.z) : this.home.rot;
        this.yaw += clamp(angleDiff(this.yaw, want), -2 * dt, 2 * dt);
      }
    }

    // Summen
    this.humT -= dt;
    if (this.humT <= 0) {
      this.humT = 7.3 * (1 + Math.floor(Math.random() * 3));
      if (!this.spec.wren && !sedated && !(this.id === 'okafor' && f.okaforAwake) && d < 16) g.audio.play('croon', { pos: this.pos, vol: 0.7, pitch: this.spec.female ? 2 : 1 });
    }
    // Kopf folgt Sera, wenn sie nah ist
    let headYaw = 0, headPitch = 0;
    if (d < 6 && !sedated && this.state !== 'rise') {
      headYaw = angleDiff(this.yaw, Math.atan2(p.pos.x - this.pos.x, p.pos.z - this.pos.z));
      headPitch = this.spec.pose === 'sit' ? -0.15 : 0;
    }
    this.headYaw = damp(this.headYaw || 0, Math.abs(headYaw) < 1.6 ? headYaw : 0, 1.5, dt);
    const sit = this.spec.pose === 'sit' && this.state !== 'rise';
    const okaforAwake = this.id === 'okafor' && f.okaforAwake && !g.inFinale;
    this.model.lucid = this.spec.wren || okaforAwake;
    this.model.animate(dt, {
      speed: this.speed, sit, reach, stun, talk,
      slump: sedated || (okaforAwake && Math.sin(t * 0.3) > 0.6), headYaw: this.headYaw, headPitch,
      glow: sedated ? 0.25 : mode === 'awake' ? 1.6 : 1, pulse,
    });
    this.sync(dt);
  }

  sync() {
    const m = this.model.group;
    m.position.set(this.pos.x, this.by, this.pos.z);
    m.rotation.y = this.yaw;
    this.circ.x = this.pos.x; this.circ.z = this.pos.z;
    this.focusPt.set(this.pos.x, this.by + (this.spec.pose === 'sit' ? 1.0 : 1.3), this.pos.z);
  }

  onFlash(from) {
    if (!this.walker || this.mode() === 'contain' || this.state === 'rise') return;
    if (Math.hypot(from.x - this.pos.x, from.z - this.pos.z) < 10) { this.state = 'stun'; this.stunT = 6; this.game.audio.play('gasp', { pos: this.pos, vol: 0.8 }); }
  }

  focus() { return this.focusPt; }

  prompt() {
    const f = this.flags;
    if (!this.model.group.visible || this.state === 'rise') return null;
    if (this.spec.wren) return f.podsOpen && !f.dec_wren && f.trig_podsEnter ? 'Mit Wren sprechen' : null;
    if (f['found_' + this.id]) return null;
    if (this.state === 'chase' || this.state === 'alert') return null;
    return 'Vitalwerte prüfen: ' + this.name;
  }

  interact() {
    const g = this.game, f = this.flags;
    if (this.spec.wren) { g.openDecision('wren'); return; }
    if (f['found_' + this.id]) return;
    f['found_' + this.id] = true;
    g.player.reachT = 0.9;
    g.audio.play('scan_done');
    if (this.walker) { this.holdT = 3; this.speed = 0; }
    g.dialogue('crew_' + this.id);
    g.onEvent('crewFound');
  }
}

/* ================================================================ Tauchboot Nereus */
export class Nereus extends Entity {
  constructor(game, spec) {
    super(game, spec);
    const M = game.M, by = this.baseY();
    this.interactive = true;
    this.radius = 1.9;
    this.scanOpen = true;
    this.pos.set(spec.x, by + 0.4, spec.z - 1.5);
    this.focusPt = new THREE.Vector3(spec.focus.x, spec.focus.y, spec.focus.z);
    const grp = new THREE.Group();
    grp.position.set(spec.x, spec.y, spec.z);
    this.grp = grp;
    const hull = new THREE.MeshStandardMaterial({ color: 0xdfe3e2, roughness: 0.42, metalness: 0.3 });
    const orange = new THREE.MeshStandardMaterial({ color: 0xe0661e, roughness: 0.5, metalness: 0.2 });
    const glass = new THREE.MeshStandardMaterial({ color: 0x041214, roughness: 0.05, metalness: 0.9, emissive: 0x0c4a4c, emissiveIntensity: 0.8 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(1.1, 4.8, 8, 24), hull);
    body.rotation.x = Math.PI / 2;
    body.castShadow = true;
    grp.add(body);
    // Farbband, Turm, offene Luke
    part(GEO.cyl, orange, 1.115, 0.5, 1.115, 0, 0, 0, grp).rotation.x = Math.PI / 2;
    part(GEO.box, hull, 1.0, 1.0, 2.2, 0, 1.15, -0.4, grp);
    part(GEO.box, orange, 1.02, 0.18, 2.22, 0, 1.55, -0.4, grp);
    part(GEO.cyl, M.metalDark, 0.36, 0.12, 0.36, 0, 1.7, -0.6, grp);
    const lid = new THREE.Group();
    lid.position.set(0, 1.76, -0.96);
    part(GEO.cyl, M.metalDark, 0.36, 0.06, 0.36, 0, 0, 0.36, lid);
    lid.rotation.x = -1.9;
    grp.add(lid);
    // Kuppel vorn (Richtung Norden), Scheinwerfer, Antrieb hinten
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.8, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), glass);
    dome.rotation.x = -Math.PI / 2;
    dome.position.z = -3.1;
    grp.add(dome);
    this.lampMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xe8fbff, emissiveIntensity: 2.6 });
    for (const s of [-1, 1]) part(GEO.box, this.lampMat, 0.16, 0.16, 0.05, s * 0.62, -0.35, -3.25, grp);
    for (const s of [-1, 1]) {
      part(GEO.cyl, M.metalDark, 0.22, 0.5, 0.22, s * 0.75, 0, 3.4, grp).rotation.x = Math.PI / 2;
      part(GEO.box, orange, 0.06, 0.9, 0.7, 0, s * 0.75, 3.35, grp);
    }
    // Leuchtender Belag auf dem Rumpf
    this.sheen = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x2ef0d0, emissiveIntensity: 0.6, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending });
    const film = new THREE.Mesh(new THREE.CapsuleGeometry(1.13, 4.8, 8, 24), this.sheen);
    film.rotation.x = Math.PI / 2;
    film.scale.set(1, 1, 0.98);
    grp.add(film);
    this.addTo(grp);
    this.light = game.pool.add({ x: spec.x, y: by + 0.8, z: spec.z - 3.6, color: 0xbff6ff, intensity: 0, distance: 9, floor: this.floor, group: 'always' });
    this.t = 0;
    this.reset();
  }
  shown() { return (this.flags.chapter || 1) >= 3; }
  get scannable() { return this.shown() ? 'nereus' : null; }
  on(floor) { return floor === this.floor && this.shown(); }
  reset() { this.grp.visible = this.shown(); this.light.intensity = this.shown() ? 3 : 0; }
  focus() { return this.focusPt; }
  update(dt, t, pulse) {
    this.t += dt;
    this.grp.visible = true;
    this.grp.position.y = this.spec.y + Math.sin(this.t * 0.6) * 0.04;
    this.grp.rotation.z = Math.sin(this.t * 0.45) * 0.012;
    this.sheen.emissiveIntensity = 0.35 + pulse * 1.6;
    this.light.intensity = 2.6 + pulse * 1.5;
  }
  prompt() { return this.flags.nereusChecked ? 'Bordrechner der Nereus lesen' : 'Tauchboot Nereus untersuchen'; }
  interact() { this.game.onEvent('nereus'); }
}

TYPES.crew = Crew;
TYPES.nereus = Nereus;
