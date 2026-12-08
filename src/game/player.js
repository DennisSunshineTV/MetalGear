// Dr. Sera Voss: prozedural animiertes Modell, Steuerung, Taschenlampe und Third-Person-Kamera.
import * as THREE from 'three';
import { clamp, damp, angleDiff, lerp, smoothstep } from '../core/engine.js';
import { collideCircle, groundUnder, segmentBoxT, segmentCircleT, T } from '../world/grid.js';
import { makeBeam } from '../world/builder.js';

/* ================================================================ Modell */
const GEO = {
  sphere: new THREE.SphereGeometry(1, 20, 14),
  box: new THREE.BoxGeometry(1, 1, 1),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 14),
};

export class SeraModel {
  constructor(M) {
    const suit = new THREE.MeshStandardMaterial({ color: 0x323b42, roughness: 0.72, metalness: 0.25 });
    const suitLight = new THREE.MeshStandardMaterial({ color: 0x7d8a91, roughness: 0.55, metalness: 0.4 });
    const accent = new THREE.MeshStandardMaterial({ color: 0xd2562c, roughness: 0.55, metalness: 0.2 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x15191c, roughness: 0.8, metalness: 0.3 });
    const visor = new THREE.MeshStandardMaterial({ color: 0x061418, roughness: 0.08, metalness: 0.95, emissive: 0x0b3a40, emissiveIntensity: 0.6 });
    const glow = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x3ee8da, emissiveIntensity: 2.2 });
    this.glowMat = glow;
    this.mats = [suit, suitLight, accent, dark, visor, glow];
    const mesh = (geo, mat, sx, sy, sz, x = 0, y = 0, z = 0, parent = null) => {
      const m = new THREE.Mesh(geo, mat);
      m.scale.set(sx, sy, sz);
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      if (parent) parent.add(m);
      return m;
    };
    const capsule = (r, len, mat) => new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(0.01, len - 2 * r), 4, 12), mat);

    this.group = new THREE.Group();
    this.body = new THREE.Group();
    this.group.add(this.body);
    this.hipY = 0.95;
    this.hips = new THREE.Group();
    this.hips.position.y = this.hipY;
    this.body.add(this.hips);
    // Becken
    const pelvis = capsule(0.13, 0.42, suit);
    pelvis.rotation.z = Math.PI / 2;
    pelvis.castShadow = true;
    this.hips.add(pelvis);
    mesh(GEO.box, dark, 0.36, 0.06, 0.24, 0, 0.07, 0, this.hips); // Gürtel
    mesh(GEO.box, accent, 0.08, 0.05, 0.03, 0.1, 0.07, 0.12, this.hips);

    // Beine
    const leg = (side) => {
      const hip = new THREE.Group();
      hip.position.set(0.1 * side, -0.02, 0);
      this.hips.add(hip);
      const up = capsule(0.085, 0.46, suit);
      up.position.y = -0.23;
      up.castShadow = true;
      hip.add(up);
      mesh(GEO.box, suitLight, 0.12, 0.1, 0.05, 0, -0.42, 0.07, hip); // Knieschutz
      const knee = new THREE.Group();
      knee.position.y = -0.46;
      hip.add(knee);
      const low = capsule(0.072, 0.43, suit);
      low.position.y = -0.2;
      low.castShadow = true;
      knee.add(low);
      mesh(GEO.cyl, dark, 0.085, 0.16, 0.085, 0, -0.33, 0, knee); // Stiefelschaft
      const foot = mesh(GEO.box, dark, 0.13, 0.08, 0.27, 0, -0.44, 0.045, knee);
      foot.userData.foot = true;
      return { hip, knee };
    };
    this.legL = leg(1);
    this.legR = leg(-1);

    // Oberkörper
    this.spine = new THREE.Group();
    this.spine.position.y = 0.05;
    this.hips.add(this.spine);
    const chest = capsule(0.17, 0.5, suit);
    chest.scale.set(1.12, 1, 0.78);
    chest.position.y = 0.3;
    chest.castShadow = true;
    this.spine.add(chest);
    mesh(GEO.box, suitLight, 0.3, 0.2, 0.06, 0, 0.36, 0.12, this.spine); // Brustplatte
    mesh(GEO.box, glow, 0.16, 0.018, 0.01, 0, 0.32, 0.153, this.spine); // Statusleiste
    mesh(GEO.box, accent, 0.05, 0.05, 0.01, -0.09, 0.42, 0.153, this.spine);
    // Rucksack mit Sauerstoff
    mesh(GEO.box, suitLight, 0.3, 0.42, 0.14, 0, 0.32, -0.17, this.spine);
    for (const x of [-0.075, 0.075]) {
      mesh(GEO.cyl, accent, 0.058, 0.4, 0.058, x, 0.33, -0.27, this.spine);
      mesh(GEO.cyl, dark, 0.03, 0.05, 0.03, x, 0.55, -0.27, this.spine);
    }
    mesh(GEO.box, glow, 0.02, 0.24, 0.01, 0, 0.32, -0.243, this.spine);
    // Kragenring
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.035, 8, 20), dark);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.55;
    collar.castShadow = true;
    this.spine.add(collar);

    // Kopf mit Helm
    this.neck = new THREE.Group();
    this.neck.position.y = 0.56;
    this.spine.add(this.neck);
    const helmet = mesh(GEO.sphere, suitLight, 0.155, 0.165, 0.16, 0, 0.13, -0.005, this.neck);
    helmet.castShadow = true;
    const v = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12, -Math.PI * 0.42, Math.PI * 0.84, Math.PI * 0.28, Math.PI * 0.36), visor);
    v.scale.set(0.163, 0.17, 0.168);
    v.position.set(0, 0.13, 0.0);
    this.neck.add(v);
    mesh(GEO.box, accent, 0.02, 0.06, 0.16, 0.152, 0.17, -0.01, this.neck);
    // Helmlampe (rechts)
    this.lamp = mesh(GEO.box, dark, 0.05, 0.05, 0.09, -0.16, 0.2, 0.06, this.neck);
    this.lampGlass = mesh(GEO.box, new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xe6f8ff, emissiveIntensity: 3 }), 0.035, 0.035, 0.01, -0.16, 0.2, 0.108, this.neck);
    this.lampGlass.castShadow = false;
    this.lampMat = this.lampGlass.material;

    // Arme
    const arm = (side) => {
      const sh = new THREE.Group();
      sh.position.set(0.215 * side, 0.47, 0);
      this.spine.add(sh);
      mesh(GEO.sphere, accent, 0.085, 0.07, 0.085, 0, 0.0, 0, sh); // Schulterpolster
      const up = capsule(0.062, 0.3, suit);
      up.position.y = -0.15;
      up.castShadow = true;
      sh.add(up);
      const el = new THREE.Group();
      el.position.y = -0.3;
      sh.add(el);
      const low = capsule(0.055, 0.27, suit);
      low.position.y = -0.13;
      low.castShadow = true;
      el.add(low);
      mesh(GEO.cyl, accent, 0.062, 0.08, 0.062, 0, -0.17, 0, el); // Unterarmband
      mesh(GEO.sphere, dark, 0.055, 0.065, 0.045, 0, -0.29, 0.005, el); // Handschuh
      return { sh, el };
    };
    this.armL = arm(1);
    this.armR = arm(-1);
    // Handgerät (Scanner) an der linken Hand
    this.scanner = mesh(GEO.box, dark, 0.05, 0.09, 0.12, 0, -0.32, 0.06, this.armL.el);
    this.scannerGlow = mesh(GEO.box, glow, 0.04, 0.005, 0.08, 0, -0.274, 0.06, this.armL.el);

    this.phase = 0;
    this.lastStep = 0;
    this.blend = { move: 0, run: 0, air: 0, crouch: 0, reach: 0, scan: 0, wet: 0 };
    this.hurtT = 0;
    this.deadT = 0;
    this.t = 0;
    this.onStep = null;
  }

  /** s: { speed, sprint, sneak, air, wet, reach, scan, dead, headYaw, headPitch } */
  animate(dt, s) {
    const b = this.blend, k = (lam) => 1 - Math.exp(-lam * dt);
    this.t += dt;
    const speed = s.speed;
    b.move += (clamp(speed / 2.6, 0, 1) - b.move) * k(8);
    b.run += ((s.sprint && speed > 3.5 ? 1 : 0) - b.run) * k(6);
    b.air += ((s.air ? 1 : 0) - b.air) * k(10);
    b.crouch += ((s.sneak ? 1 : 0) - b.crouch) * k(8);
    b.reach += ((s.reach ? 1 : 0) - b.reach) * k(9);
    b.scan += ((s.scan ? 1 : 0) - b.scan) * k(9);
    b.wet += ((s.wet ? 1 : 0) - b.wet) * k(3);
    this.hurtT = Math.max(0, this.hurtT - dt * 3);
    this.deadT = s.dead ? Math.min(1, this.deadT + dt * 1.3) : 0;

    const cycle = lerp(1.45, 2.5, b.run) * (1 - b.crouch * 0.3);
    if (!s.air) this.phase += dt * (speed / cycle) * Math.PI * 2;
    const ph = this.phase;
    const stepIdx = Math.floor((ph - Math.PI / 2) / Math.PI);
    if (stepIdx !== this.lastStep) {
      this.lastStep = stepIdx;
      if (speed > 0.6 && !s.air && this.onStep) this.onStep(b.run > 0.5 ? 'run' : b.crouch > 0.5 ? 'sneak' : 'walk');
    }
    const mv = b.move * (1 - b.air);
    const legAmp = lerp(0.42, 0.75, b.run) * (1 - b.crouch * 0.25);
    const kneeAmp = lerp(0.65, 1.25, b.run);
    const sinp = Math.sin(ph), cosp = Math.cos(ph);
    // Beine
    const legPose = (L, p, sideK) => {
      const sp = Math.sin(p), cp = Math.cos(p);
      let hip = -sp * legAmp * mv;
      let knee = (0.06 + Math.max(0, cp) * kneeAmp) * mv + 0.04;
      hip -= b.crouch * 0.55;
      knee += b.crouch * 0.95;
      // Sprung
      hip = lerp(hip, sideK > 0 ? -0.75 : -0.15, b.air);
      knee = lerp(knee, sideK > 0 ? 1.15 : 0.55, b.air);
      L.hip.rotation.x = hip;
      L.knee.rotation.x = knee;
      L.hip.rotation.z = 0.03 * sideK;
    };
    legPose(this.legL, ph, 1);
    legPose(this.legR, ph + Math.PI, -1);
    // Arme
    const armAmp = lerp(0.35, 0.85, b.run) * mv;
    const wetOut = b.wet * 0.18;
    const armPose = (A, sign, side) => {
      let shx = sign * sinp * armAmp + b.crouch * -0.25;
      let shz = (0.1 + wetOut + b.air * 0.45) * side;
      let el = -(0.22 + b.run * 0.95 + b.crouch * 0.3);
      shx = lerp(shx, -0.55, b.air);
      // Atmen im Stand
      shx += Math.sin(this.t * 1.7 + side) * 0.025 * (1 - mv);
      A.sh.rotation.x = shx;
      A.sh.rotation.z = shz;
      A.el.rotation.x = el;
    };
    armPose(this.armL, 1, 1);
    armPose(this.armR, -1, -1);
    // Interaktion: rechter Arm greift nach vorn
    if (b.reach > 0.01) {
      this.armR.sh.rotation.x = lerp(this.armR.sh.rotation.x, -1.3, b.reach);
      this.armR.sh.rotation.z = lerp(this.armR.sh.rotation.z, -0.05, b.reach);
      this.armR.el.rotation.x = lerp(this.armR.el.rotation.x, -0.25, b.reach);
    }
    // Scannen: linker Arm hebt das Gerät
    if (b.scan > 0.01) {
      this.armL.sh.rotation.x = lerp(this.armL.sh.rotation.x, -1.15, b.scan);
      this.armL.sh.rotation.z = lerp(this.armL.sh.rotation.z, -0.25, b.scan);
      this.armL.el.rotation.x = lerp(this.armL.el.rotation.x, -1.0, b.scan);
    }
    this.scannerGlow.material = this.glowMat;
    // Rumpf
    const lean = 0.04 * mv + 0.2 * b.run * mv + b.crouch * 0.32 - this.hurtT * 0.45 + b.air * 0.1;
    this.spine.rotation.x = lean + Math.sin(this.t * 1.7) * 0.012 * (1 - mv);
    this.spine.rotation.y = sinp * 0.12 * mv;
    this.spine.rotation.z = Math.sin(ph) * 0.02 * mv;
    const bob = (Math.abs(cosp) - 0.6) * 0.055 * mv * (1 + b.run * 0.6);
    this.hips.position.y = this.hipY + bob - b.crouch * 0.2 + b.air * 0.05;
    this.hips.rotation.y = -sinp * 0.08 * mv;
    // Kopf
    this.neck.rotation.y = clamp(s.headYaw || 0, -0.75, 0.75) - this.spine.rotation.y;
    this.neck.rotation.x = clamp(-(s.headPitch || 0) * 0.55, -0.45, 0.5) - lean * 0.5;
    // Tod
    if (this.deadT > 0) {
      const e = smoothstep(0, 1, this.deadT);
      this.body.rotation.x = -1.42 * e;
      this.body.position.y = 0.1 * e;
      this.legL.knee.rotation.x = lerp(this.legL.knee.rotation.x, 0.25, e);
      this.legR.knee.rotation.x = lerp(this.legR.knee.rotation.x, 0.5, e);
      this.armL.sh.rotation.z = lerp(this.armL.sh.rotation.z, 1.1, e);
      this.armR.sh.rotation.z = lerp(this.armR.sh.rotation.z, -1.0, e);
      this.neck.rotation.x = lerp(this.neck.rotation.x, -0.2, e);
    } else {
      this.body.rotation.x = 0;
      this.body.position.y = 0;
    }
  }

  hurt() { this.hurtT = 1; }

  setVisible(v) { this.body.visible = v; }
}

/* ================================================================ Spielfigur */
export class Player {
  constructor(game) {
    this.game = game;
    this.model = new SeraModel(game.M);
    game.scene.add(this.model.group);
    this.pos = new THREE.Vector3();
    this.vel = new THREE.Vector3();
    this.yaw = 0;
    this.floor = 0;
    this.radius = 0.32;
    this.height = 1.75;
    this.onGround = true;
    this.health = 100;
    this.o2 = 100;
    this.battery = 100;
    this.flashlight = true;
    this.stun = 0;
    this.dead = false;
    this.noise = 0;
    this.speed = 0;
    this.sprinting = false;
    this.sneaking = false;
    this.surface = 'sand';
    this.wet = true;
    this.inWater = false;
    this.reachT = 0;
    this.scanT = 0;
    this.airTime = 0;
    this.lightLevel = 0;
    this.lampPos = new THREE.Vector3();

    // Taschenlampe
    const spot = new THREE.SpotLight(0xe6f6ff, 0, 30, 0.43, 0.55, 1.35);
    spot.shadow.mapSize.set(1024, 1024);
    spot.shadow.bias = -0.00015;
    spot.shadow.normalBias = 0.03;
    spot.shadow.camera.near = 0.25;
    spot.shadow.camera.far = 30;
    this.spot = spot;
    this.spotTarget = new THREE.Object3D();
    spot.target = this.spotTarget;
    game.scene.add(spot, this.spotTarget);
    this.beam = makeBeam(13, 3.0, 0xd6f4ff, 0.06);
    this.lampK = 1; // Dämpfung bei nahen Flächen
    game.scene.add(this.beam);
    this.model.onStep = (kind) => this.step(kind);
  }

  place(x, y, z, yaw, floor) {
    this.pos.set(x, y, z);
    this.vel.set(0, 0, 0);
    this.yaw = yaw;
    this.floor = floor;
    this.onGround = true;
  }

  grid() { return this.game.world.floors[this.floor]; }

  step(kind) {
    const g = this.game;
    const surf = this.surface;
    g.audio.footstep(surf, { x: this.pos.x, y: this.pos.y + 0.1, z: this.pos.z });
    this.noise = Math.max(this.noise, kind === 'run' ? 1 : kind === 'sneak' ? 0.1 : 0.45);
    if (g.settings.headBob) g.rig.bob(kind === 'run' ? 0.05 : 0.025);
  }

  /** c: { ix, iz, sprint, sneak, jump, camYaw, frozen, wet } */
  update(dt, c) {
    const g = this.game, grid = this.grid(), w = g.world;
    const cell = grid.typeAt(this.pos.x, this.pos.z);
    this.inWater = cell === T.WATER;
    this.wet = c.wet;
    let ix = c.ix, iz = c.iz;
    const len = Math.hypot(ix, iz);
    if (len > 1) { ix /= len; iz /= len; }
    const blocked = this.stun > 0 || this.dead || c.frozen;
    if (blocked) { ix = 0; iz = 0; }
    const moving = Math.hypot(ix, iz) > 0.05;
    this.sneaking = !!c.sneak && !blocked;
    this.sprinting = !!c.sprint && !this.sneaking && moving && !blocked;
    let maxSpd = this.sneaking ? 1.55 : this.sprinting ? 5.8 : 3.2;
    if (this.wet) maxSpd *= 0.82;
    if (this.inWater) maxSpd *= 0.65;
    const sy = Math.sin(c.camYaw), cy = Math.cos(c.camYaw);
    const mx = -sy * iz + cy * ix, mz = -cy * iz - sy * ix;
    // Äußere Strömung (Kapitel 5): wird pro Frame gesetzt und hier verbraucht
    const tvx = mx * maxSpd + (this.flowX || 0), tvz = mz * maxSpd + (this.flowZ || 0);
    this.flowX = 0; this.flowZ = 0;
    const accel = this.onGround ? (this.wet ? 7 : 13) : (this.wet ? 2.2 : 2.8);
    this.vel.x = damp(this.vel.x, tvx, accel, dt);
    this.vel.z = damp(this.vel.z, tvz, accel, dt);
    if (moving) {
      const target = Math.atan2(mx, mz);
      this.yaw += angleDiff(this.yaw, target) * (1 - Math.exp(-11 * dt));
    }
    // Sprung & Schwerkraft
    const grav = this.wet ? 7.2 : 18;
    if (c.jump && this.onGround && !blocked) {
      this.vel.y = this.wet ? 4.3 : 5.3;
      this.onGround = false;
      g.audio.play('step_' + (this.wet ? 'sand' : 'metal'), { pos: this.pos, vol: 0.4 });
    }
    this.vel.y -= grav * dt;
    if (this.wet) this.vel.y = Math.max(this.vel.y, -4.2);
    // Bewegung mit Unterschritten gegen Tunneln
    const steps = Math.max(1, Math.ceil((Math.hypot(this.vel.x, this.vel.z) * dt) / 0.25));
    const sdt = dt / steps;
    for (let i = 0; i < steps; i++) {
      this.pos.x += this.vel.x * sdt;
      this.pos.z += this.vel.z * sdt;
      collideCircle(grid, this.pos, this.radius, this.pos.y, this.height, w.colliders[this.floor], w.circles[this.floor]);
    }
    this.pos.y += this.vel.y * dt;
    const ground = groundUnder(grid, this.pos, this.radius, Math.max(this.pos.y, this.pos.y - this.vel.y * dt), w.colliders[this.floor]);
    const wasGround = this.onGround;
    if (this.pos.y <= ground) {
      if (!wasGround && this.airTime > 0.25) g.audio.play('land', { pos: this.pos, vol: clamp(-this.vel.y / 8, 0.2, 1) });
      this.pos.y = ground;
      this.vel.y = 0;
      this.onGround = true;
    } else if (wasGround && this.vel.y <= 0 && this.pos.y - ground < 0.5) {
      this.pos.y = ground;
      this.vel.y = 0;
      this.onGround = true;
    } else this.onGround = false;
    this.airTime = this.onGround ? 0 : this.airTime + dt;
    // Decke
    const ceil = g.ceilingAt(this.floor, this.pos.x, this.pos.z);
    if (this.pos.y + this.height > ceil) {
      this.pos.y = Math.max(ground, ceil - this.height);
      if (this.vel.y > 0) this.vel.y = 0;
    }
    this.speed = Math.hypot(this.vel.x, this.vel.z);
    this.stun = Math.max(0, this.stun - dt);
    this.noise = Math.max(0, this.noise - dt * 1.6);
    if (this.sprinting && this.speed > 3) this.noise = Math.max(this.noise, 0.8);
    this.surface = g.surfaceAt(this.floor, this.pos.x, this.pos.z);
    this.reachT = Math.max(0, this.reachT - dt);
    this.scanT = Math.max(0, this.scanT - dt);

    // Modell
    const m = this.model;
    m.group.position.copy(this.pos);
    m.group.rotation.y = this.yaw;
    const camYawBody = Math.atan2(-Math.sin(c.camYaw), -Math.cos(c.camYaw));
    m.animate(dt, {
      speed: this.speed, sprint: this.sprinting, sneak: this.sneaking, air: !this.onGround && this.airTime > 0.08,
      wet: this.wet, reach: this.reachT > 0, scan: this.scanT > 0, dead: this.dead,
      headYaw: angleDiff(this.yaw, camYawBody), headPitch: g.rig.pitch,
    });
  }

  /** Abstand von der Helmlampe bis zur ersten Fläche in Richtung dir (Wände, Requisiten, Boden, Decke). */
  aimDistance(dir, max) {
    const g = this.game, p = this.lampPos, f = this.floor;
    const ex = p.x + dir.x * max, ez = p.z + dir.z * max, ey = p.y + dir.y * max;
    const t = g.rig.rayT(g.world.floors[f], g, f, p.x, p.z, ex, ez, Math.min(p.y, ey), Math.max(p.y, ey));
    let d = t * max;
    if (dir.y < -0.01) d = Math.min(d, (p.y - g.floorAt(f, p.x, p.z)) / -dir.y);
    else if (dir.y > 0.01) d = Math.min(d, (g.ceilingAt(f, p.x, p.z) - p.y) / dir.y);
    return Math.max(0.4, d);
  }

  /** Taschenlampe an Helm, zielt auf den Blickpunkt der Kamera. */
  updateLight(dt, camera, fwd, wet, quality, time) {
    const m = this.model;
    m.group.updateMatrixWorld(true);
    m.lampGlass.getWorldPosition(this.lampPos);
    // Akku
    if (this.flashlight) {
      this.battery = Math.max(0, this.battery - dt * 0.3);
      if (this.battery <= 0) { this.flashlight = false; this.game.ui.notify('Akku leer. Die Lampe lädt sich wieder auf.', 'warn'); }
    } else this.battery = Math.min(100, this.battery + dt * 2.6);
    let on = this.flashlight && !this.dead ? 1 : 0;
    if (on && this.battery < 15) on *= (Math.sin(time * 37) * Math.sin(time * 13.1) > 0.55 ? 0.25 : 1);
    this.lightLevel = damp(this.lightLevel, on, 18, dt);
    const aim = camera.position.clone().addScaledVector(fwd, 16);
    this.spot.position.copy(this.lampPos);
    this.spotTarget.position.copy(aim);
    // Helligkeit im Lichtfleck begrenzen: nahe Wände sollen hell, aber nicht weiß überstrahlt sein
    const base = wet ? 70 : 55;
    if (this.lightLevel > 0.01) {
      const dir = aim.clone().sub(this.lampPos).normalize();
      const cap = 6 * Math.pow(this.aimDistance(dir, 14), 1.35);
      this.lampK = damp(this.lampK, Math.min(1, cap / base), 8, dt);
    }
    this.spot.intensity = this.lightLevel * base * this.lampK;
    this.spot.distance = wet ? 26 : 32;
    this.spot.castShadow = quality.shadows;
    if (this.spot.shadow.mapSize.x !== quality.shadowSize) {
      this.spot.shadow.mapSize.set(quality.shadowSize, quality.shadowSize);
      if (this.spot.shadow.map) { this.spot.shadow.map.dispose(); this.spot.shadow.map = null; }
    }
    this.beam.position.copy(this.lampPos);
    this.beam.lookAt(aim);
    this.beam.material.uniforms.uIntensity.value = this.lightLevel * (wet ? 0.075 : 0.018);
    this.beam.visible = this.lightLevel > 0.02;
    m.lampMat.emissiveIntensity = 0.2 + this.lightLevel * 4;
  }
}

/* ================================================================ Kamera */
export class CameraRig {
  constructor(camera) {
    this.cam = camera;
    this.yaw = 0;
    this.pitch = -0.1;
    this.dist = 3.2;
    this.curDist = 3.2;
    this.shoulder = 0.5;
    this.trauma = 0;
    this.pivotY = 1.58;
    this.fwd = new THREE.Vector3(0, 0, -1);
    this.right = new THREE.Vector3(1, 0, 0);
    this.bobV = 0;
    this.bobT = 0;
    this.fovKick = 0;
    this.override = null; // { pos, look } für Kamerafahrten
  }

  look(dx, dy, s) {
    const k = 0.0022 * (s.sensitivity || 1);
    this.yaw -= dx * k;
    this.pitch -= dy * k * (s.invertY ? -1 : 1);
    this.pitch = clamp(this.pitch, -1.15, 0.95);
  }

  shake(v) { this.trauma = Math.min(1, this.trauma + v); }
  bob(v) { this.bobV = v; this.bobT = 0; }

  update(dt, player, game, s) {
    const cam = this.cam;
    const cp = Math.cos(this.pitch);
    this.fwd.set(-Math.sin(this.yaw) * cp, Math.sin(this.pitch), -Math.cos(this.yaw) * cp);
    this.right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    const targetFov = (s.fov || 70) + (player.sprinting && player.speed > 4 ? 6 : 0) + this.fovKick;
    if (Math.abs(cam.fov - targetFov) > 0.05) {
      cam.fov = damp(cam.fov, targetFov, 5, dt);
      cam.updateProjectionMatrix();
    }
    if (this.override) {
      cam.position.copy(this.override.pos);
      cam.lookAt(this.override.look);
      return;
    }
    const grid = game.world.floors[player.floor];
    const pivotTarget = player.sneaking ? 1.32 : player.dead ? 0.7 : 1.58;
    this.pivotY = damp(this.pivotY, pivotTarget, 8, dt);
    const pivot = new THREE.Vector3(player.pos.x, player.pos.y + this.pivotY, player.pos.z);
    // Schulter-Versatz, an Wänden begrenzt
    const sh = this.shoulder;
    let shT = this.rayT(grid, game, player.floor, pivot.x, pivot.z, pivot.x + this.right.x * (sh + 0.25), pivot.z + this.right.z * (sh + 0.25), pivot.y - 0.2, pivot.y + 0.2);
    const shEff = Math.max(0, shT * (sh + 0.25) - 0.25);
    const base = pivot.clone().addScaledVector(this.right, shEff);
    // Zone bestimmt Abstand
    const interior = game.isInterior(player.floor, player.pos.x, player.pos.z);
    const want = player.dead ? 3.6 : interior ? 2.9 : 3.4;
    this.dist = damp(this.dist, want, 3, dt);
    const back = this.dist + 0.3;
    const ex = base.x - this.fwd.x * back, ez = base.z - this.fwd.z * back;
    const ey = base.y - this.fwd.y * back;
    const t = this.rayT(grid, game, player.floor, base.x, base.z, ex, ez, Math.min(base.y, ey) - 0.15, Math.max(base.y, ey) + 0.15);
    const horiz = Math.hypot(this.fwd.x, this.fwd.z) || 1e-3;
    let allowed = this.dist;
    if (t < 1) allowed = Math.max(0.35, (t * back * horiz - 0.3) / horiz);
    allowed = Math.min(allowed, this.dist);
    if (allowed < this.curDist) this.curDist = allowed;
    else this.curDist = damp(this.curDist, allowed, 3.5, dt);
    const pos = base.clone().addScaledVector(this.fwd, -this.curDist);
    // Boden & Decke
    const lo = game.floorAt(player.floor, pos.x, pos.z) + 0.3;
    const hi = game.ceilingAt(player.floor, pos.x, pos.z) - 0.3;
    if (pos.y > hi) pos.y = hi;
    if (pos.y < lo) pos.y = lo;
    // Kopfbewegung
    this.bobT += dt;
    if (this.bobV > 0) pos.y -= Math.sin(Math.min(1, this.bobT * 7) * Math.PI) * this.bobV * 0.5;
    // Erschütterung
    this.trauma = Math.max(0, this.trauma - dt * 0.9);
    const tr = this.trauma * this.trauma;
    const tt = performance.now() * 0.001;
    pos.x += (Math.sin(tt * 41.3) + Math.sin(tt * 23.1)) * 0.12 * tr;
    pos.y += (Math.sin(tt * 37.7) + Math.sin(tt * 19.9)) * 0.12 * tr;
    cam.position.copy(pos);
    const lookAt = pos.clone().add(this.fwd);
    cam.lookAt(lookAt);
    if (tr > 0) cam.rotation.z += Math.sin(tt * 29.3) * 0.03 * tr;
    player.model.setVisible(this.curDist > 0.75 || player.dead);
  }

  /** Anteil t∈[0,1] der Strecke a→b bis zum ersten Hindernis: Wände, Türen, hohe Requisiten und Säulen im Höhenbereich ylo…yhi. */
  rayT(grid, game, floor, ax, az, bx, bz, ylo = -1e9, yhi = 1e9) {
    let t = grid.raycast(ax, az, bx, bz);
    const w = game.world;
    for (const b of w.blockers[floor]) {
      if (b.on === false) continue;
      if (!b.door && (b.y1 < ylo || b.y0 > yhi)) continue;
      const bt = segmentBoxT(ax, az, bx, bz, b, 0.08);
      if (bt < t) t = bt;
    }
    const cs = w.circles[floor];
    if (cs) for (const c of cs) {
      if (c.r < 0.35 || c.y1 < ylo || c.y0 > yhi) continue;
      const ct = segmentCircleT(ax, az, bx, bz, c.x, c.z, c.r + 0.08);
      if (ct < t) t = ct;
    }
    return t;
  }
}
