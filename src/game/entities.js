// Spielobjekte: Türen, Terminals, Notizen, Gegenstände, Schleuse, Kameras, Drohne, Driftlinge, Gefahren, Lift.
import * as THREE from 'three';
import { clamp, damp, angleDiff, lerp, smoothstep, TAU } from '../core/engine.js';
import { segmentHitsBox, T } from '../world/grid.js';
import { makeBeam, beamMaterial } from '../world/builder.js';
import { makeSignTexture } from '../core/textures.js';

const GB = new THREE.BoxGeometry(1, 1, 1);
const GS = new THREE.SphereGeometry(1, 18, 12);
const GC = new THREE.CylinderGeometry(1, 1, 1, 16);

function mesh(geo, mat, sx, sy, sz, x = 0, y = 0, z = 0, parent = null, shadow = true) {
  const m = new THREE.Mesh(geo, mat);
  m.scale.set(sx, sy, sz);
  m.position.set(x, y, z);
  m.castShadow = shadow;
  m.receiveShadow = true;
  if (parent) parent.add(m);
  return m;
}
const emissive = (color, k = 2) => new THREE.MeshStandardMaterial({ color: 0x000000, emissive: color, emissiveIntensity: k });

/* ================================================================ Basis */
export class Entity {
  constructor(game, spec) {
    this.game = game;
    this.spec = spec;
    this.id = spec.id;
    this.floor = spec.floor || 0;
    this.pos = new THREE.Vector3(spec.x || 0, spec.y || 0, spec.z || 0);
    this.interactive = false;
    this.radius = 1.7;
  }
  get g() { return this.game; }
  get flags() { return this.game.flags; }
  update() {}
  prompt() { return null; }
  interact() {}
  /** Fokuspunkt für die Interaktion (Weltkoordinaten). */
  focus() { return this.pos; }
  addTo(obj) { this.game.world.groups[this.floor].add(obj); return obj; }
  baseY() { return this.game.world.floors[this.floor]?.baseY ?? 0; }
  /** Ist das Objekt auf dieser Ebene aktiv bzw. bedienbar? */
  on(floor) { return this.floor === floor; }
}

/* ================================================================ Tür */
export class Door extends Entity {
  constructor(game, spec) {
    super(game, spec);
    const [[x0, z0], [x1, z1]] = spec.cells;
    this.alongX = spec.alongX;
    const by = this.baseY();
    const zone = game.world.zones[spec.zone];
    this.h = Math.min(zone.h || 4, 2.8);
    const roomH = zone.h || 4;
    const cx = (Math.min(x0, x1) + Math.max(x0, x1) + 1) / 2;
    const cz = (Math.min(z0, z1) + Math.max(z0, z1) + 1) / 2;
    this.pos.set(cx, by + 1.3, cz);
    this.lock = spec.lock || null;
    this.open = 0;
    this.want = false;
    this.forced = null; // 'open' | 'closed' (Schleuse)
    this.closeTimer = 0;
    this.repairT = 0;
    this.radius = 2.2;
    this.interactive = true;

    const M = game.M;
    const grp = new THREE.Group();
    grp.position.set(cx, by, cz);
    if (!this.alongX) grp.rotation.y = Math.PI / 2;
    this.group = grp;
    // Sturz über der Tür
    if (roomH > this.h) mesh(GB, M.hull, 2.0, roomH - this.h, 1.0, 0, this.h + (roomH - this.h) / 2, 0, grp);
    mesh(GB, M.metalDark, 2.1, 0.22, 1.02, 0, this.h + 0.11, 0, grp);
    for (const s of [-1, 1]) mesh(GB, M.metalDark, 0.12, this.h, 1.02, s * 1.0, this.h / 2, 0, grp);
    mesh(GB, M.metalDark, 2.0, 0.04, 1.0, 0, 0.02, 0, grp, false);
    // Statuslichter auf beiden Seiten
    this.statusMat = emissive(0xff3030, 2.4);
    for (const s of [-1, 1]) mesh(GB, this.statusMat, 0.9, 0.05, 0.02, 0, this.h + 0.11, s * 0.52, grp, false);
    // Flügel
    const panelMat = spec.lock === 'sealed' ? this.sealedMat(M) : M.metal;
    this.panels = [];
    for (const s of [-1, 1]) {
      const p = new THREE.Group();
      p.position.x = s * 0.5;
      mesh(GB, panelMat, 1.0, this.h, 0.12, 0, this.h / 2, 0, p);
      mesh(GB, M.metalDark, 0.04, this.h - 0.2, 0.14, -s * 0.48, this.h / 2, 0, p);
      mesh(GB, M.paintYellow, 0.9, 0.08, 0.13, 0, 1.05, 0, p, false);
      mesh(GB, M.glassDark, 0.3, 0.6, 0.13, -s * 0.18, 1.85, 0, p, false);
      grp.add(p);
      p.userData.side = s;
      this.panels.push(p);
    }
    // Tastenfeld für Code-Türen
    if (spec.lock === 'code' || spec.lock === 'keycardB') {
      for (const s of [-1, 1]) {
        mesh(GB, M.metalDark, 0.22, 0.32, 0.06, 1.25, 1.35, s * 0.53, grp);
        mesh(GB, spec.lock === 'code' ? M.ledAmber : M.ledBlue, 0.14, 0.05, 0.02, 1.25, 1.45, s * 0.565, grp, false);
      }
    }
    this.addTo(grp);
    // Kollision & Sicht
    const half = 1.0, th = 0.2;
    this.box = this.alongX
      ? { x0: cx - half, x1: cx + half, z0: cz - th, z1: cz + th, y0: by, y1: by + this.h, on: true, door: true, walk: false }
      : { x0: cx - th, x1: cx + th, z0: cz - half, z1: cz + half, y0: by, y1: by + this.h, on: true, door: true, walk: false };
    game.world.colliders[this.floor].push(this.box);
    game.world.blockers[this.floor].push(this.box);
  }

  reset() {
    this.open = 0; this.want = false; this.forced = null; this.closeTimer = 0; this.repairT = 0;
    for (const pn of this.panels) pn.position.x = pn.userData.side * 0.5;
    this.box.on = true;
  }

  sealedMat(M) {
    const tex = makeSignTexture(['QUARANTÄNE', 'ZUTRITT VERBOTEN'], { w: 256, h: 512, bg: '#2a2410', fg: '#ffd23a', sizes: [40, 22] });
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, metalness: 0.3 });
  }

  unlocked() {
    const f = this.flags, l = this.lock;
    if (!l) return true;
    if (f['door_' + this.id]) return true;
    if (l === 'power') return !!f.mainPower;
    if (l === 'keycardB') return this.game.hasItem('keycardB');
    if (l === 'pressure') return !!f.deckPressure;
    if (l === 'hab' || l === 'story') return !!f[this.spec.flag];
    return false;
  }

  state() {
    if (this.lock === 'airlock') return this.forced === 'open' ? 'open' : 'locked';
    if (this.lock === 'sealed') return this.spec.unseal && this.flags[this.spec.unseal] ? 'open' : 'sealed';
    if (this.unlocked()) return 'open';
    if (this.lock === 'jammed') return 'jammed';
    return 'locked';
  }

  update(dt) {
    const p = this.game.player;
    const near = p.floor === this.floor && Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z) < 2.6;
    const st = this.state();
    if (this.forced) this.want = this.forced === 'open';
    else if (st === 'open') {
      if (near) { this.want = true; this.closeTimer = 1.2; }
      else { this.closeTimer -= dt; if (this.closeTimer <= 0) this.want = false; }
    } else this.want = false;
    // Karte automatisch nutzen
    if (near && this.lock === 'keycardB' && st === 'open' && !this.flags['door_' + this.id]) {
      this.flags['door_' + this.id] = true;
      this.game.audio.play('granted', { pos: this.pos });
      this.game.ui.notify('Zugangskarte Stufe B akzeptiert.');
    }
    const prev = this.open;
    this.open = clamp(this.open + (this.want ? dt : -dt) * 1.9, 0, 1);
    if (prev === 0 && this.open > 0) this.game.audio.play('door_open', { pos: this.pos, vol: 0.8 });
    if (prev === 1 && this.open < 1) this.game.audio.play('door_close', { pos: this.pos, vol: 0.7 });
    const e = smoothstep(0, 1, this.open);
    for (const pn of this.panels) pn.position.x = pn.userData.side * (0.5 + e * 0.92);
    this.box.on = this.open < 0.85;
    const col = st === 'open' ? 0x3dff8a : st === 'jammed' ? 0xffa640 : st === 'sealed' ? 0xffd23a : 0xff3030;
    this.statusMat.emissive.setHex(col);
    this.statusMat.emissiveIntensity = st === 'open' ? 1.2 : 1.8;
    if (this.repairT > 0) {
      this.repairT -= dt;
      this.panels.forEach((pn) => { pn.position.x += Math.sin(this.repairT * 60) * 0.01; });
      if (this.repairT <= 0) {
        this.flags['door_' + this.id] = true;
        this.game.audio.play('clunk', { pos: this.pos });
        this.game.ui.notify('Tür repariert.');
        this.game.mission.evaluate();
        this.game.autosave();
      }
    }
  }

  prompt() {
    const st = this.state();
    if (this.open > 0.6 || this.repairT > 0) return null;
    if (this.lock === 'airlock') return null;
    if (st === 'open') return null;
    if (st === 'sealed') return 'Versiegelte Tür untersuchen';
    if (st === 'jammed') return this.game.hasItem('repairtool') ? 'Tür mit Werkzeug reparieren' : 'Tür untersuchen';
    if (this.lock === 'code') return 'Tastenfeld benutzen';
    if (this.lock === 'keycardB') return 'Kartenleser untersuchen';
    if (this.lock === 'power') return 'Tür untersuchen';
    if (this.lock === 'pressure') return 'Druckschott untersuchen';
    if (this.lock === 'hab') return 'Tür untersuchen';
    if (this.lock === 'story') return (this.spec.label || 'Tor') + ' untersuchen';
    return null;
  }

  interact() {
    const g = this.game, st = this.state();
    if (st === 'sealed') { g.ui.notify('Versiegelt. Hier kommst du nicht hinein.'); g.audio.play('locked', { pos: this.pos }); return; }
    if (st === 'jammed') {
      if (g.hasItem('repairtool')) {
        this.repairT = 1.6;
        g.player.reachT = 1.6;
        g.audio.play('zap', { pos: this.pos, vol: 0.5 });
        g.audio.play('clunk', { pos: this.pos, delay: 0.6 });
        g.ui.notify('Reparaturwerkzeug wird angesetzt …');
      } else {
        g.audio.play('locked', { pos: this.pos });
        g.ui.notify('Die Tür klemmt. Mit einem Werkzeug ließe sie sich öffnen.');
        if (this.id === 'energy') { g.flags.triedEnergyDoor = true; g.mission.evaluate(); }
      }
      return;
    }
    if (this.lock === 'code') {
      g.openKeypad(this);
      return;
    }
    if (this.lock === 'keycardB') {
      g.audio.play('denied', { pos: this.pos });
      g.ui.notify('Zugang verweigert. Zugangskarte Stufe B erforderlich.');
      return;
    }
    if (this.lock === 'power') {
      g.audio.play('locked', { pos: this.pos });
      g.ui.notify('Verriegelt. Keine Hauptenergie.');
    }
    if (this.lock === 'pressure') {
      g.audio.play('locked', { pos: this.pos });
      g.ui.notify('Druckdifferenz 2,4 bar. Das Schott bleibt geschlossen, bis der Druck ausgeglichen ist.');
      g.onEvent('pressureDoor');
    }
    if (this.lock === 'hab' || this.lock === 'story') {
      g.audio.play('locked', { pos: this.pos });
      g.ui.notify(this.spec.lockText || 'Verriegelt.');
      if (this.spec.lockEvent) g.onEvent(this.spec.lockEvent);
    }
  }

  codeSolved() {
    this.flags['door_' + this.id] = true;
    this.game.audio.play('granted', { pos: this.pos });
    this.game.mission.evaluate();
    this.game.autosave();
  }
}

/* ================================================================ Gegenstand */
const ITEM_LOOK = {
  energycell(M) {
    const g = new THREE.Group();
    mesh(GC, M.metalDark, 0.12, 0.34, 0.12, 0, 0.17, 0, g);
    mesh(GC, emissive(0x3ee8da, 2.6), 0.125, 0.18, 0.125, 0, 0.17, 0, g, false);
    mesh(GC, M.paintYellow, 0.06, 0.04, 0.06, 0, 0.36, 0, g);
    return g;
  },
  keycardB(M) {
    const g = new THREE.Group();
    const m = mesh(GB, M.paintWhite, 0.2, 0.012, 0.13, 0, 0.01, 0, g);
    m.rotation.y = 0.4;
    const s = mesh(GB, emissive(0x3aa8ff, 2), 0.18, 0.004, 0.03, 0, 0.018, 0.02, g, false);
    s.rotation.y = 0.4;
    return g;
  },
  medkit(M) {
    const g = new THREE.Group();
    mesh(GB, new THREE.MeshStandardMaterial({ color: 0xe8eeee, roughness: 0.45 }), 0.42, 0.16, 0.3, 0, 0.08, 0, g);
    const green = new THREE.MeshStandardMaterial({ color: 0x1fa65a, emissive: 0x0f6a34, emissiveIntensity: 0.6, roughness: 0.5 });
    mesh(GB, green, 0.16, 0.012, 0.05, 0, 0.165, 0, g, false);
    mesh(GB, green, 0.05, 0.012, 0.16, 0, 0.165, 0, g, false);
    mesh(GB, M.metalDark, 0.12, 0.03, 0.03, 0, 0.17, -0.12, g);
    return g;
  },
  recorder(M) {
    const g = new THREE.Group();
    mesh(GB, M.paintYellow, 0.09, 0.16, 0.035, 0, 0.08, 0, g);
    mesh(GB, M.metalDark, 0.06, 0.05, 0.004, 0, 0.12, 0.02, g, false);
    mesh(GC, emissive(0xff3a2a, 2.2), 0.012, 0.006, 0.012, 0.025, 0.05, 0.02, g, false);
    return g;
  },
  sealant(M) {
    const g = new THREE.Group();
    mesh(GC, M.paintOrange, 0.07, 0.3, 0.07, 0, 0.15, 0, g);
    mesh(GC, M.metalLight, 0.025, 0.1, 0.025, 0, 0.35, 0, g);
    mesh(GB, M.hazard, 0.15, 0.05, 0.15, 0, 0.1, 0, g, false);
    return g;
  },
  battery(M) {
    const g = new THREE.Group();
    mesh(GB, M.metalDark, 0.34, 0.26, 0.22, 0, 0.13, 0, g);
    mesh(GB, M.paintYellow, 0.345, 0.05, 0.225, 0, 0.2, 0, g, false);
    mesh(GB, emissive(0x3dff8a, 2.2), 0.08, 0.03, 0.01, 0.08, 0.12, 0.112, g, false);
    for (const s of [-1, 1]) mesh(GC, M.metalLight, 0.025, 0.05, 0.025, s * 0.09, 0.285, 0, g);
    return g;
  },
  repairtool(M) {
    const g = new THREE.Group();
    mesh(GB, M.paintOrange, 0.12, 0.1, 0.38, 0, 0.05, 0, g);
    mesh(GC, M.metalLight, 0.025, 0.25, 0.025, 0, 0.05, 0.3, g).rotation.x = Math.PI / 2;
    mesh(GB, M.rubber, 0.1, 0.13, 0.14, 0, 0.06, -0.12, g);
    return g;
  },
  dosimeter(M) {
    const g = new THREE.Group();
    mesh(GB, M.paintYellow, 0.14, 0.22, 0.06, 0, 0.11, 0, g);
    mesh(GB, emissive(0x7dff5a, 2.2), 0.09, 0.06, 0.005, 0, 0.15, 0.032, g, false);
    mesh(GB, M.metalDark, 0.08, 0.03, 0.065, 0, 0.235, 0, g);
    mesh(GB, M.rubber, 0.03, 0.03, 0.01, 0, 0.06, 0.032, g);
    return g;
  },
  flare(M) {
    const g = new THREE.Group();
    for (const [x, r] of [[-0.06, 0.2], [0.06, -0.15]]) {
      const c = mesh(GC, new THREE.MeshStandardMaterial({ color: 0xd8261c, roughness: 0.55 }), 0.035, 0.3, 0.035, x, 0.035, 0, g);
      c.rotation.set(Math.PI / 2, 0, r);
      const cap = mesh(GC, emissive(0xff5a3a, 1.6), 0.037, 0.05, 0.037, x + Math.sin(r) * 0.15, 0.035, 0.15, g, false);
      cap.rotation.set(Math.PI / 2, 0, r);
    }
    return g;
  },
  badge(M) {
    const g = new THREE.Group();
    mesh(GB, M.metalLight, 0.11, 0.01, 0.07, 0, 0.01, 0, g).rotation.y = 0.5;
    mesh(GB, emissive(0x6ff4ff, 1.4), 0.08, 0.004, 0.015, 0, 0.017, 0, g, false).rotation.y = 0.5;
    mesh(GC, M.metalDark, 0.004, 0.12, 0.004, 0.06, 0.012, -0.08, g).rotation.x = Math.PI / 2;
    return g;
  },
  gearbag(M) {
    const g = new THREE.Group();
    mesh(GB, new THREE.MeshStandardMaterial({ color: 0x2a3a48, roughness: 0.8 }), 0.62, 0.3, 0.36, 0, 0.15, 0, g);
    mesh(GB, M.paintYellow, 0.64, 0.05, 0.37, 0, 0.22, 0, g, false);
    mesh(GB, M.metalDark, 0.3, 0.04, 0.06, 0, 0.32, 0, g);
    return g;
  },
  argusCard(M) {
    const g = new THREE.Group();
    const m = mesh(GB, new THREE.MeshStandardMaterial({ color: 0x1c2430, roughness: 0.4, metalness: 0.4 }), 0.2, 0.012, 0.13, 0, 0.01, 0, g);
    m.rotation.y = 0.5;
    const s = mesh(GB, emissive(0xffc04a, 2), 0.18, 0.004, 0.03, 0, 0.018, 0.02, g, false);
    s.rotation.y = 0.5;
    return g;
  },
  corecard(M) {
    const g = new THREE.Group();
    const m = mesh(GB, M.paintOrange, 0.2, 0.012, 0.13, 0, 0.01, 0, g);
    m.rotation.y = -0.3;
    const s = mesh(GB, emissive(0xff7a3a, 2), 0.18, 0.004, 0.03, 0, 0.018, 0.02, g, false);
    s.rotation.y = -0.3;
    return g;
  },
};

export class Pickup extends Entity {
  constructor(game, spec) {
    super(game, spec);
    this.item = spec.item;
    this.interactive = true;
    this.radius = 1.6;
    const look = ITEM_LOOK[spec.item] || ITEM_LOOK.energycell;
    this.mesh = look(game.M);
    this.mesh.position.copy(this.pos);
    this.addTo(this.mesh);
    this.light = null;
    this.makeLight();
    this.t = Math.random() * 6;
  }
  makeLight() {
    this.light = this.game.pool.add({ x: this.pos.x, y: this.pos.y + 0.5, z: this.pos.z, color: this.item === 'medkit' ? 0x9cffc4 : 0x46f0e0, intensity: 1.2, distance: 3.5, floor: this.floor, group: 'always' });
  }
  reset() {
    if (this.taken() || (this.spec.minCh && (this.flags.chapter || 1) < this.spec.minCh)) { this.remove(); return; }
    this.mesh.visible = true;
    this.interactive = true;
    if (!this.light) this.makeLight();
  }
  taken() { return !!this.flags['picked_' + this.id]; }
  remove() {
    this.mesh.visible = false;
    this.interactive = false;
    if (this.light) { this.game.pool.remove(this.light); this.light = null; }
  }
  update(dt) {
    if (!this.interactive) return;
    this.t += dt;
    this.mesh.rotation.y = this.t * 0.6;
    this.light.intensity = 0.8 + Math.sin(this.t * 3) * 0.4;
  }
  focus() { return this.pos; }
  prompt() { return 'Aufnehmen: ' + this.game.itemName(this.item); }
  interact() {
    const g = this.game;
    this.flags['picked_' + this.id] = true;
    const n = this.spec.count || 1;
    for (let i = 0; i < n; i++) g.addItem(this.item);
    g.player.reachT = 0.5;
    g.audio.play('pickup');
    g.ui.notify(g.itemName(this.item) + (n > 1 ? ' (' + n + ')' : '') + ' aufgenommen.', 'item');
    this.remove();
    if (this.item === 'keycardB') g.dialogue('keycard');
    if (this.item === 'repairtool') g.dialogue('repairTool');
    g.onEvent('picked_' + this.item);
    g.mission.evaluate();
  }
}

/* ================================================================ Terminal */
function terminalScreen(title, powered, brand = 'NEREID-9') {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 160;
  const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const draw = (t, on, highlight) => {
    g.fillStyle = '#020809'; g.fillRect(0, 0, 256, 160);
    if (!on) { tex.needsUpdate = true; return; }
    g.fillStyle = highlight ? '#7ffff2' : '#3de6d6';
    g.font = 'bold 15px monospace';
    g.fillText(brand, 14, 26);
    g.font = '12px monospace';
    g.fillText(title.slice(0, 30), 14, 46);
    g.globalAlpha = 0.6;
    for (let i = 0; i < 5; i++) g.fillRect(14, 62 + i * 14, 60 + ((i * 53 + 17) % 140), 5);
    g.globalAlpha = 1;
    if (Math.floor(t * 2) % 2) g.fillRect(14, 136, 10, 12);
    g.strokeStyle = '#3de6d6'; g.strokeRect(4, 4, 248, 152);
    tex.needsUpdate = true;
  };
  draw(0, powered, false);
  return { tex, draw };
}

export class Terminal extends Entity {
  constructor(game, spec) {
    super(game, spec);
    this.interactive = true;
    this.radius = 1.9;
    const M = game.M, by = this.baseY();
    const def = game.story.TERMINALS[spec.story];
    this.def = def;
    this.rot = spec.rot || 0;
    const grp = new THREE.Group();
    grp.position.set(spec.x, by, spec.z);
    grp.rotation.y = this.rot;
    this.group = grp;
    this.screen = terminalScreen(def.title, this.powered(), spec.brand);
    this.screenMat = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: this.screen.tex, emissiveIntensity: 1.3, roughness: 0.62 });
    if (spec.kind === 'console') {
      const w = spec.w || 1.6;
      mesh(GB, M.metalDark, w, 0.9, 0.7, 0, 0.45, 0, grp);
      const top = mesh(GB, M.metal, w, 0.06, 0.62, 0, 0.98, 0.08, grp);
      top.rotation.x = -0.45;
      const kb = mesh(GB, game.propScreens?.ui || M.screenOff, w * 0.5, 0.02, 0.3, 0, 1.0, 0.12, grp, false);
      kb.rotation.x = -0.45;
      mesh(GB, M.metalDark, w * 0.9, 0.85, 0.08, 0, 1.45, -0.28, grp);
      mesh(GB, this.screenMat, w * 0.8, 0.7, 0.01, 0, 1.45, -0.235, grp, false);
      for (let i = 0; i < 6; i++) mesh(GB, i % 3 === 0 ? M.ledRed : i % 3 === 1 ? M.ledGreen : M.ledBlue, 0.05, 0.03, 0.02, -w / 2 + 0.2 + i * 0.12, 0.86, 0.36, grp, false);
      const [cx, cz] = [spec.x, spec.z];
      const q = Math.abs(Math.sin(this.rot)) > 0.7;
      const hw = (q ? 0.75 : w) / 2, hd = (q ? w : 0.75) / 2;
      const b = { x0: cx - hw, x1: cx + hw, z0: cz - hd, z1: cz + hd, y0: by, y1: by + 1.9, on: true, walk: false };
      game.world.colliders[this.floor].push(b);
      game.world.blockers[this.floor].push(b);
      this.focusPt = new THREE.Vector3(spec.x + Math.sin(this.rot) * 0.2, by + 1.3, spec.z + Math.cos(this.rot) * 0.2);
    } else {
      const y = spec.y ?? 0.77;
      mesh(GB, M.metalDark, 0.07, 0.22, 0.07, 0, y + 0.11, -0.2, grp);
      mesh(GB, M.metalDark, 0.64, 0.42, 0.04, 0, y + 0.36, -0.2, grp);
      mesh(GB, this.screenMat, 0.58, 0.36, 0.01, 0, y + 0.36, -0.175, grp, false);
      mesh(GB, M.metalDark, 0.44, 0.02, 0.15, 0, y + 0.012, 0.05, grp);
      this.focusPt = new THREE.Vector3(spec.x, by + y + 0.35, spec.z);
    }
    this.addTo(grp);
    this.t = Math.random() * 3;
    this.wasPowered = this.powered();
    this.light = game.pool.add({ x: this.focusPt.x + Math.sin(this.rot) * 0.5, y: this.focusPt.y + 0.1, z: this.focusPt.z + Math.cos(this.rot) * 0.5, color: 0x46e6dc, intensity: 1.4, distance: 3.2, floor: this.floor, group: 'always' });
    this.light.dyn = () => (this.powered() ? 1 : 0);
  }
  powered() {
    const pw = this.def.power || this.spec.power;
    if (pw === 'aux') return !!this.flags.auxPower;
    if (pw === 'deck') return !!this.flags.deckPower;
    if (pw) return !!this.flags[pw];
    if (this.spec.story === 'field') return !!this.flags.fieldPowered;
    return true;
  }
  focus() { return this.focusPt; }
  update(dt) {
    this.t += dt;
    const p = this.game.player;
    if (p.floor !== this.floor) return;
    const d = Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z);
    if (d > 16) return;
    const on = this.powered();
    if (Math.floor(this.t * 2) !== Math.floor((this.t - dt) * 2) || on !== this.wasPowered) {
      this.screen.draw(this.t, on, d < 2.2);
      this.wasPowered = on;
    }
  }
  codeLocked() { return !!this.spec.code && !this.flags['term_' + this.id]; }
  prompt() {
    if (!this.powered()) return 'Terminal untersuchen';
    return this.codeLocked() ? 'Terminal entsperren (PIN)' : 'Terminal benutzen';
  }
  interact() {
    const g = this.game;
    if (!this.powered()) {
      const pw = this.def.power || this.spec.power;
      g.audio.play('locked', { pos: this.pos });
      g.ui.notify(pw === 'aux' ? 'Keine Energie. Der Leitstand hängt am Hilfsgenerator.' : pw === 'deck' ? 'Keine Energie. Das Unterdeck ist vom Netz getrennt.' : pw ? 'Keine Energie. Dieser Verbraucher ist in der Notstromverteilung abgeschaltet.' : 'Keine Energie.');
      return;
    }
    g.player.reachT = 0.4;
    if (this.codeLocked()) { g.openKeypad(this); return; }
    g.openTerminal(this.spec.story, this);
  }
  codeSolved() {
    const g = this.game;
    this.flags['term_' + this.id] = true;
    g.audio.play('granted', { pos: this.pos });
    g.onEvent('unlock_' + this.id);
    g.autosave();
    g.openTerminal(this.spec.story, this);
  }
}

/* ================================================================ Notiz */
export class Note extends Entity {
  constructor(game, spec) {
    super(game, spec);
    this.interactive = true;
    this.radius = 1.7;
    const by = this.baseY();
    this.pos.set(spec.x, by + spec.y, spec.z);
    if (spec.paper) {
      const tex = paperTexture();
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.32), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, side: THREE.DoubleSide }));
      if (spec.y < 1.2) {
        m.rotation.x = -Math.PI / 2;
        m.rotation.z = (spec.rot || 0) + 0.3;
        m.position.set(spec.x, by + spec.y + 0.004, spec.z);
      } else {
        m.rotation.y = spec.rot || 0;
        m.position.set(spec.x + Math.sin(spec.rot || 0) * 0.01, by + spec.y, spec.z + Math.cos(spec.rot || 0) * 0.01);
      }
      m.receiveShadow = true;
      this.addTo(m);
    }
  }
  prompt() { return this.spec.label || 'Lesen'; }
  interact() {
    this.game.player.reachT = 0.4;
    this.game.openNote(this.id, this.spec);
  }
}
let paperTex = null;
function paperTexture() {
  if (paperTex) return paperTex;
  const c = document.createElement('canvas');
  c.width = 96; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#d9dcd2'; g.fillRect(0, 0, 96, 128);
  g.fillStyle = '#3a4048';
  for (let i = 0; i < 12; i++) g.fillRect(10, 14 + i * 9, 40 + ((i * 37) % 36), 2);
  paperTex = new THREE.CanvasTexture(c);
  paperTex.colorSpace = THREE.SRGBColorSpace;
  return paperTex;
}

/* ================================================================ Notstromverteiler */
export class Junction extends Entity {
  constructor(game, spec) {
    super(game, spec);
    this.interactive = true;
    this.radius = 1.8;
    const M = game.M;
    const grp = new THREE.Group();
    grp.position.copy(this.pos);
    this.led = emissive(0xff3030, 2.5);
    mesh(GB, M.metalDark, 0.04, 0.35, 0.22, 0.01, 0.05, 0, grp);
    mesh(GB, this.led, 0.02, 0.06, 0.06, 0.03, 0.35, 0.22, grp, false);
    this.cell = new THREE.Group();
    mesh(GC, M.metalDark, 0.07, 0.25, 0.07, 0, 0, 0, this.cell);
    mesh(GC, emissive(0x3ee8da, 2.6), 0.075, 0.12, 0.075, 0, 0, 0, this.cell, false);
    this.cell.rotation.x = Math.PI / 2;
    this.cell.rotation.z = Math.PI / 2;
    this.cell.position.set(0.06, 0.05, 0);
    grp.add(this.cell);
    this.addTo(grp);
    this.focusPt = this.pos.clone().add(new THREE.Vector3(0.3, 0, 0));
  }
  focus() { return this.focusPt; }
  update() {
    const on = !!this.flags.airlockPowered;
    this.cell.visible = on;
    this.led.emissive.setHex(on ? 0x3dff8a : 0xff3030);
  }
  prompt() { return this.flags.airlockPowered ? null : 'Notstromverteiler untersuchen'; }
  interact() {
    const g = this.game, f = this.flags;
    if (f.airlockPowered) return;
    if (g.hasItem('energycell')) {
      g.removeItem('energycell');
      f.airlockPowered = true;
      f.airlockNear = true;
      g.player.reachT = 0.7;
      g.audio.play('powerup', { pos: this.pos });
      g.ui.notify('Energiezelle eingesetzt.', 'item');
      g.dialogue('airlockPowered');
      g.mission.evaluate();
      g.autosave();
    } else {
      g.audio.play('locked', { pos: this.pos });
      g.ui.notify('Keine Spannung. Eine Energiezelle würde in den Schacht passen.');
      if (!f.airlockNear) f.airlockNear = true;
      if (!f.saidAirlockDead) { f.saidAirlockDead = true; g.dialogue('airlockDead'); }
      g.mission.evaluate();
    }
  }
}

/* ================================================================ Schleuse */
export class Airlock extends Entity {
  constructor(game, spec) {
    super(game, spec);
    this.chamber = spec.chamber; // x0,z0,x1,z1
    this.state = game.flags.airlockDry ? 'dry' : 'wet';
    this.cycleT = 0;
    this.target = null;
    this.water = this.state === 'wet' ? 1 : 0;
    const M = game.M;
    // Wasserkörper in der Kammer
    const [x0, z0, x1, z1] = this.chamber;
    const wm = new THREE.MeshStandardMaterial({ color: 0x0c3a44, transparent: true, opacity: 0.38, roughness: 0.1, metalness: 0.2, depthWrite: false, side: THREE.DoubleSide });
    this.waterMesh = mesh(GB, wm, x1 - x0 - 0.02, 1, z1 - z0 - 1.02, (x0 + x1) / 2, 0.5, (z0 + z1) / 2 - 0.0, null, false);
    this.waterMesh.renderOrder = 5;
    this.addTo(this.waterMesh);
    // Bedienfelder
    this.panels = [];
    for (const [key, p, rot] of [['outer', spec.outerPanel, 0], ['inner', spec.innerPanel, Math.PI / 2]]) {
      const grp = new THREE.Group();
      grp.position.set(p.x, p.y, p.z);
      grp.rotation.y = rot;
      const led = emissive(0xff3030, 2.5);
      mesh(GB, M.metalDark, 0.36, 0.5, 0.06, 0, 0, 0, grp);
      mesh(GB, led, 0.24, 0.12, 0.02, 0, 0.12, 0.04, grp, false);
      mesh(GB, M.paintYellow, 0.12, 0.12, 0.03, 0, -0.1, 0.04, grp, false);
      this.addTo(grp);
      this.panels.push({ key, pos: new THREE.Vector3(p.x + Math.sin(rot) * 0.15, p.y, p.z + Math.cos(rot) * 0.15), led });
    }
    this.interactive = true;
  }
  doors() {
    const outer = this.game.entityById('airlockOuter'), inner = this.game.entityById('airlockInner');
    return { outer, inner };
  }
  inChamber(p) {
    const [x0, z0, x1, z1] = this.chamber;
    return p.x > x0 && p.x < x1 && p.z > z0 + 0.5 && p.z < z1 - 0.5;
  }
  isWetAt(p) {
    const [x0, z0, x1, z1] = this.chamber;
    return this.water > 0.5 && p.x > x0 && p.x < x1 && p.z > z0 && p.z < z1 + 1;
  }
  reset() {
    this.state = this.flags.airlockDry ? 'dry' : 'wet';
    this.water = this.state === 'wet' ? 1 : 0;
    this.cycleT = 0;
    this.target = null;
  }
  nearest(p) {
    let best = null, bd = 1.7;
    for (const pn of this.panels) {
      const d = Math.hypot(p.x - pn.pos.x, p.z - pn.pos.z);
      if (d < bd) { bd = d; best = pn; }
    }
    return best;
  }
  focus() {
    const pn = this.nearest(this.game.player.pos);
    return pn ? pn.pos : this.pos.set(80, 1.5, 99);
  }
  distanceTo(p) {
    const pn = this.nearest(p);
    if (pn) return Math.hypot(p.x - pn.pos.x, p.z - pn.pos.z);
    // Innentür vom Empfang aus anfordern
    const inner = this.doors().inner;
    if (inner && this.state === 'wet' && !this.cycleT) return Math.hypot(p.x - inner.pos.x, p.z - inner.pos.z) + 0.2;
    return 99;
  }
  update(dt) {
    const { outer, inner } = this.doors();
    if (!outer || !inner) return;
    const f = this.flags;
    if (this.cycleT > 0) {
      this.cycleT -= dt;
      const total = 5.2, k = clamp(1 - (this.cycleT - 0.6) / (total - 1.6), 0, 1);
      this.water = this.target === 'dry' ? 1 - k : k;
      outer.forced = 'closed';
      inner.forced = 'closed';
      if (this.cycleT <= 0) {
        this.state = this.target;
        this.cycleT = 0;
        f.airlockDry = this.state === 'dry';
        if (this.state === 'dry' && !f.enteredStation) {
          f.enteredStation = true;
          this.game.onEnteredStation();
        }
      }
    } else {
      outer.forced = f.airlockPowered && this.state === 'wet' ? 'open' : 'closed';
      inner.forced = this.state === 'dry' ? 'open' : 'closed';
    }
    this.waterMesh.visible = this.water > 0.01;
    const h = 4 * this.water;
    this.waterMesh.scale.y = Math.max(0.01, h);
    this.waterMesh.position.y = h / 2;
    for (const pn of this.panels) pn.led.emissive.setHex(!f.airlockPowered ? 0xff3030 : this.cycleT > 0 ? 0xffa640 : 0x3dff8a);
  }
  prompt() {
    const p = this.game.player.pos, f = this.flags;
    if (this.cycleT > 0) return null;
    const pn = this.nearest(p);
    if (!pn) return this.state === 'wet' && f.enteredStation ? 'Schleuse anfordern' : null;
    if (!f.airlockPowered) return 'Schleusensteuerung untersuchen';
    if (pn.key === 'inner') return 'Schleuse zyklieren';
    return this.state === 'dry' ? 'Schleuse fluten' : null;
  }
  interact() {
    const g = this.game, f = this.flags;
    if (!f.airlockPowered) {
      g.audio.play('locked', { pos: this.pos });
      g.ui.notify('Keine Energie. Die Schleuse ist tot.');
      if (!f.saidAirlockDead) { f.saidAirlockDead = true; f.airlockNear = true; g.dialogue('airlockDead'); g.mission.evaluate(); }
      return;
    }
    if (this.cycleT > 0) return;
    const p = g.player.pos;
    const inside = this.inChamber(p);
    let target;
    if (inside) target = this.state === 'wet' ? 'dry' : 'wet';
    else target = this.state === 'wet' ? 'dry' : 'wet';
    this.target = target;
    this.cycleT = 5.2;
    g.player.reachT = 0.5;
    g.audio.play('airlock', { pos: new THREE.Vector3(80, 1.5, 98.5) });
    g.ui.notify(target === 'dry' ? 'Schleuse wird gelenzt …' : 'Schleuse wird geflutet …');
  }
}

/* ================================================================ Kamera */
export class SecurityCamera extends Entity {
  constructor(game, spec) {
    super(game, spec);
    const M = game.M;
    this.baseYaw = spec.yaw;
    this.sweep = spec.sweep || 0.5;
    this.period = spec.period || 8;
    this.yaw = spec.yaw;
    this.pitch = -0.55;
    this.range = 9.5;
    this.half = 0.42;
    this.blind = 0;
    this.alarmCool = 0;
    this.seeing = 0;
    const grp = new THREE.Group();
    grp.position.copy(this.pos);
    this.group = grp;
    // Halterung zur Wand
    const back = new THREE.Vector3(-Math.sin(spec.yaw), 0, -Math.cos(spec.yaw));
    const arm = mesh(GB, M.metalDark, 0.08, 0.08, 0.45, back.x * 0.22, 0.12, back.z * 0.22, grp);
    arm.rotation.y = spec.yaw;
    mesh(GB, M.metalDark, 0.3, 0.06, 0.3, back.x * 0.42, 0.14, back.z * 0.42, grp);
    this.head = new THREE.Group();
    grp.add(this.head);
    mesh(GB, M.paintWhite, 0.2, 0.18, 0.42, 0, 0, 0, this.head);
    mesh(GB, M.metalDark, 0.22, 0.04, 0.46, 0, 0.11, 0.02, this.head);
    mesh(GC, M.metalDark, 0.06, 0.08, 0.06, 0, 0, 0.24, this.head).rotation.x = Math.PI / 2;
    this.lensMat = emissive(0xff3a2a, 3);
    mesh(GS, this.lensMat, 0.04, 0.04, 0.02, 0, 0, 0.28, this.head, false);
    this.ledMat = emissive(0xff3030, 2);
    mesh(GB, this.ledMat, 0.03, 0.03, 0.01, 0.07, 0.05, 0.212, this.head, false);
    this.cone = makeBeam(this.range, Math.tan(this.half) * this.range, 0xff5a3a, 0.05);
    this.cone.position.set(0, 0, 0.28);
    this.head.add(this.cone);
    this.addTo(grp);
    this.scannable = 'camera';
  }
  disabled() { return this.spec.off && this.flags[this.spec.off]; }
  reset() { this.blind = 0; this.alarmCool = 0; }
  update(dt, t) {
    const g = this.game, p = g.player;
    const off = this.disabled();
    this.blind = Math.max(0, this.blind - dt);
    this.alarmCool = Math.max(0, this.alarmCool - dt);
    if (!off) this.yaw = this.baseYaw + Math.sin((t / this.period) * TAU) * this.sweep;
    this.head.rotation.set(-this.pitch, this.yaw, 0, 'YXZ');
    const active = !off && this.blind <= 0;
    this.cone.visible = active;
    this.lensMat.emissiveIntensity = off ? 0 : this.blind > 0 ? 0.3 + Math.random() * 0.5 : 3;
    this.ledMat.emissive.setHex(off ? 0x202020 : this.blind > 0 ? 0xffa640 : 0xff3030);
    this.seeing = 0;
    if (!active || p.floor !== this.floor || p.dead) return;
    const target = new THREE.Vector3(p.pos.x, p.pos.y + 1.1, p.pos.z);
    const d = target.distanceTo(this.pos);
    if (d > this.range) return;
    const fwd = new THREE.Vector3(Math.sin(this.yaw) * Math.cos(this.pitch), Math.sin(this.pitch), Math.cos(this.yaw) * Math.cos(this.pitch));
    const dir = target.clone().sub(this.pos).normalize();
    const ang = Math.acos(clamp(fwd.dot(dir), -1, 1));
    if (ang > this.half + 0.05) return;
    if (!g.lineOfSight(this.floor, this.pos, target)) return;
    const k = (1.3 - d / this.range) * (p.flashlight ? 1.35 : 1) * (p.sneaking ? 0.7 : 1);
    this.seeing = k;
    g.detect(this, dt * k * 1.4, p.pos);
  }
  onFlash(from) {
    if (this.disabled()) return;
    const d = this.pos.distanceTo(from);
    if (d < 12) this.blind = 6;
  }
}

/* ================================================================ Drohne */
export class Drone extends Entity {
  constructor(game, spec) {
    super(game, spec);
    const M = game.M;
    this.path = spec.path.map(([x, z]) => new THREE.Vector3(x, 0, z));
    this.wp = 1;
    this.by = this.baseY();
    this.hy = spec.hy ?? 2.2;
    this.range = spec.range ?? 8.5;
    this.patrolCol = spec.color ?? 0x46f0e0;
    this.pos.set(this.path[0].x, this.by + this.hy, this.path[0].z);
    this.heading = 0;
    this.state = 'patrol';
    this.alert = 0;
    this.stunT = 0;
    this.cool = 0;
    this.lastSeen = new THREE.Vector3();
    this.lostT = 0;
    this.searchT = 0;
    this.route = null;
    this.routeT = 0;
    this.sector = spec.sector || [21.5, 57, 62.5, 96];
    this.scannable = spec.scan || 'drone';
    const grp = new THREE.Group();
    this.group = grp;
    mesh(GS, M.metalDark, 0.42, 0.22, 0.42, 0, 0, 0, grp);
    mesh(GS, M.paintWhite, 0.36, 0.16, 0.36, 0, 0.08, 0, grp);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.04, 8, 28), M.metal);
    ring.rotation.x = Math.PI / 2;
    ring.castShadow = true;
    grp.add(ring);
    this.rotors = [];
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + Math.PI / 4;
      const r = new THREE.Group();
      r.position.set(Math.sin(a) * 0.5, 0.08, Math.cos(a) * 0.5);
      mesh(GC, M.metalDark, 0.06, 0.08, 0.06, 0, 0, 0, r);
      const blade = mesh(GB, M.metalLight, 0.36, 0.01, 0.05, 0, 0.05, 0, r, false);
      r.userData.blade = blade;
      grp.add(r);
      this.rotors.push(r);
    }
    this.eyeMat = emissive(this.patrolCol, 3);
    mesh(GS, this.eyeMat, 0.09, 0.07, 0.05, 0, -0.04, 0.4, grp, false);
    mesh(GB, M.metalDark, 0.04, 0.2, 0.04, 0.18, -0.24, 0.1, grp);
    mesh(GB, M.metalDark, 0.04, 0.2, 0.04, -0.18, -0.24, 0.1, grp);
    this.cone = makeBeam(this.range, Math.tan(0.5) * this.range, this.patrolCol, 0.06);
    this.cone.position.set(0, -0.04, 0.42);
    this.cone.rotation.x = 0.22;
    grp.add(this.cone);
    this.addTo(grp);
    this.light = game.pool.add({ x: this.pos.x, y: this.pos.y, z: this.pos.z, color: this.patrolCol, intensity: 3, distance: 6, floor: this.floor, group: 'always', priority: 4 });
    this.sound = null;
    this.soundVol = 0.6;
    this.t = 0;
  }
  inSector(p) { const [x0, z0, x1, z1] = this.sector; return p.x > x0 && p.x < x1 && p.z > z0 && p.z < z1; }
  /** Ab Kapitel 6 ist die Drohne der Station abgestürzt; den Laborflügel gehören dann die Echos.
   *  Drohnen mit spec.chapter fliegen nur in diesem Kapitel und bis spec.offFlag gesetzt ist. */
  off() {
    const s = this.spec, c = this.flags.chapter || 1;
    if (s.chapter) return c !== s.chapter || !!(s.offFlag && this.flags[s.offFlag]);
    return c >= 6;
  }
  on(floor) { return floor === this.floor && !this.off(); }
  reset() {
    const off = this.off();
    this.group.visible = !off;
    this.light.intensity = off ? 0 : 3;
    this.soundVol = off ? 0 : 0.6;
    this.sound?.set(off ? 0 : this.soundVol);
    this.pos.set(this.path[0].x, this.by + this.hy, this.path[0].z);
    this.wp = 1; this.state = 'patrol'; this.stunT = 0; this.cool = 0; this.route = null; this.heading = 0; this.lostT = 0;
  }
  update(dt) {
    const g = this.game, p = g.player;
    this.t += dt;
    if (!this.sound && g.audio.ctx) this.sound = g.audio.loop('drone', this.pos, 0.6);
    this.cool = Math.max(0, this.cool - dt);
    let speed = 1.6, target = null;
    if (this.stunT > 0) {
      this.stunT -= dt;
      this.group.rotation.z = Math.sin(this.t * 13) * 0.3;
      this.pos.y = damp(this.pos.y, this.by + 1.2, 3, dt);
      this.eyeMat.emissive.setHex(0xffa640);
      this.eyeMat.emissiveIntensity = Math.random() < 0.3 ? 0.2 : 2;
      this.cone.visible = false;
      this.syncFx(dt);
      return;
    }
    this.group.rotation.z = 0;
    this.cone.visible = true;
    // Sicht
    const sees = this.canSee(p);
    if (sees) {
      const d = Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z);
      const k = (1.4 - d / this.range) * (p.flashlight ? 1.4 : 1) * (p.sneaking ? 0.6 : 1) * (this.state === 'chase' ? 3 : 1);
      g.detect(this, dt * k * 1.2, p.pos);
      this.lastSeen.copy(p.pos);
      this.lostT = 0;
    }
    // Gehör
    // waagerechter Abstand: die Drohne schwebt über Kopfhöhe
    const dist = p.floor === this.floor ? Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z) : 99;
    if (!sees && p.noise > 0.05 && dist < 2 + p.noise * 8 && this.state === 'patrol' && this.inSector(p.pos)) {
      this.state = 'suspicious';
      this.searchT = 4;
      this.lastSeen.copy(p.pos);
      g.audio.play('beep', { pos: this.pos, freq: 900 });
    }
    if (this.state === 'patrol') {
      target = this.path[this.wp];
      if (Math.hypot(target.x - this.pos.x, target.z - this.pos.z) < 0.4) this.wp = (this.wp + 1) % this.path.length;
    } else if (this.state === 'suspicious') {
      target = this.lastSeen;
      speed = 1.9;
      this.searchT -= dt;
      if (this.searchT <= 0) this.returnToPatrol();
    } else if (this.state === 'chase') {
      speed = 3.7;
      if (!sees) this.lostT += dt;
      if (this.lostT > 4 || !this.inSector(p.pos) || p.floor !== this.floor || p.dead) {
        this.state = 'search';
        this.searchT = 4.5;
      }
      target = this.followRoute(dt, sees ? p.pos : this.lastSeen);
      if (sees && dist < 1.7 && this.cool <= 0) this.zap();
    } else if (this.state === 'search') {
      speed = 2.2;
      target = this.followRoute(dt, this.lastSeen);
      this.searchT -= dt;
      if (this.searchT <= 0) this.returnToPatrol();
    } else if (this.state === 'return') {
      const wp = this.path[this.wp];
      target = this.followRoute(dt, wp);
      if (Math.hypot(wp.x - this.pos.x, wp.z - this.pos.z) < 0.6) { this.state = 'patrol'; this.route = null; }
    }
    if (target) this.moveTo(target, speed, dt);
    // Blick schwenkt bei Verdacht
    if (this.state === 'search' || this.state === 'suspicious') this.heading += Math.sin(this.t * 1.6) * dt * 1.2;
    const col = this.state === 'chase' ? 0xff3a2a : this.state === 'patrol' ? this.patrolCol : 0xffa640;
    this.eyeMat.emissive.setHex(col);
    this.eyeMat.emissiveIntensity = 3;
    this.cone.material.uniforms.uColor.value.setHex(col);
    this.light.color.setHex(col);
    this.pos.y = this.by + this.hy + Math.sin(this.t * 2.1) * 0.08;
    this.syncFx(dt);
  }
  syncFx(dt) {
    this.group.position.copy(this.pos);
    this.group.rotation.y = this.heading;
    for (const r of this.rotors) r.rotation.y += dt * (this.stunT > 0 ? 8 : 40);
    this.light.pos.set(this.pos.x, this.pos.y - 0.2, this.pos.z);
    if (this.sound) this.sound.move(this.pos);
  }
  canSee(p) {
    if (p.floor !== this.floor || p.dead) return false;
    const target = new THREE.Vector3(p.pos.x, p.pos.y + 1.0, p.pos.z);
    const d = this.pos.distanceTo(target);
    if (d > this.range) return false;
    const fwd = new THREE.Vector3(Math.sin(this.heading), -0.22, Math.cos(this.heading)).normalize();
    const dir = target.clone().sub(this.pos).normalize();
    const close = d < 1.8;
    if (!close && Math.acos(clamp(fwd.dot(dir), -1, 1)) > 0.55) return false;
    return this.game.lineOfSight(this.floor, this.pos, target);
  }
  alarm(at) {
    if (this.stunT > 0 || this.off()) return;
    if (this.state !== 'chase') this.game.audio.play('drone_alert', { pos: this.pos });
    this.state = 'chase';
    this.lostT = 0;
    this.lastSeen.copy(at);
  }
  returnToPatrol() {
    let best = 0, bd = Infinity;
    this.path.forEach((w, i) => { const d = Math.hypot(w.x - this.pos.x, w.z - this.pos.z); if (d < bd) { bd = d; best = i; } });
    this.wp = best;
    this.state = 'return';
    this.route = null;
    this.routeT = 0;
  }
  followRoute(dt, goal) {
    this.routeT -= dt;
    const grid = this.game.world.floors[this.floor];
    if (!this.route || this.routeT <= 0) {
      this.routeT = 0.5;
      const r = grid.path(Math.floor(this.pos.x), Math.floor(this.pos.z), Math.floor(goal.x), Math.floor(goal.z), 3000);
      this.route = r ? r.slice(1) : null;
    }
    if (this.route && this.route.length) {
      const [x, z] = this.route[0];
      if (Math.hypot(x - this.pos.x, z - this.pos.z) < 0.5) this.route.shift();
      if (this.route.length) return new THREE.Vector3(this.route[0][0], 0, this.route[0][1]);
    }
    return goal;
  }
  moveTo(target, speed, dt) {
    const dx = target.x - this.pos.x, dz = target.z - this.pos.z, d = Math.hypot(dx, dz);
    if (d > 0.05) {
      const want = Math.atan2(dx, dz);
      this.heading += angleDiff(this.heading, want) * (1 - Math.exp(-4 * dt));
      const s = Math.min(d, speed * dt);
      const nx = this.pos.x + (dx / d) * s, nz = this.pos.z + (dz / d) * s;
      // geschlossene Türen und Wände halten die Drohne auf
      for (const b of this.game.world.blockers[this.floor]) {
        if (b.door && b.on !== false && segmentHitsBox(this.pos.x, this.pos.z, nx + (dx / d) * 0.4, nz + (dz / d) * 0.4, b)) return;
      }
      if (this.game.world.floors[this.floor].solidAt(nx, nz)) return;
      this.pos.x = nx;
      this.pos.z = nz;
    }
  }
  zap() {
    const g = this.game, p = g.player;
    this.cool = 2.6;
    g.audio.play('zap', { pos: this.pos });
    const dir = new THREE.Vector3(p.pos.x - this.pos.x, 0, p.pos.z - this.pos.z).normalize();
    g.damage(this.spec.dmg ?? 34, this.spec.cause || 'drone', dir);
    g.flashFx(0.25);
  }
  onFlash(from) {
    if (this.pos.distanceTo(from) < 10) {
      this.stunT = 5;
      this.state = 'search';
      this.searchT = 3;
      this.game.audio.play('zap', { pos: this.pos, vol: 0.5 });
    }
  }
}

/* ================================================================ Driftling */
export class Driftling extends Entity {
  constructor(game, spec) {
    super(game, spec);
    this.home = new THREE.Vector3(spec.x, spec.y, spec.z);
    this.pos.copy(this.home);
    this.vel = new THREE.Vector3();
    this.wander = Math.random() * TAU;
    this.fleeT = 0;
    this.cool = 0;
    this.t = Math.random() * 10;
    this.scannable = 'driftling';
    const grp = new THREE.Group();
    this.group = grp;
    const hue = Math.random() < 0.5 ? 0x46f0e0 : 0x6c9cff;
    this.mat = new THREE.MeshStandardMaterial({ color: 0x0a2a30, emissive: hue, emissiveIntensity: 1.2, transparent: true, opacity: 0.55, roughness: 0.2, side: THREE.DoubleSide, depthWrite: false });
    this.bell = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 12, 0, TAU, 0, Math.PI * 0.55), this.mat);
    grp.add(this.bell);
    const core = mesh(GS, emissive(hue, 2.5), 0.14, 0.12, 0.14, 0, 0.1, 0, grp, false);
    core.material.transparent = true;
    this.tentacles = [];
    const tm = new THREE.LineBasicMaterial({ color: hue, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false });
    for (let i = 0; i < 9; i++) {
      const pts = new Float32Array(10 * 3);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pts, 3));
      const line = new THREE.Line(geo, tm);
      line.frustumCulled = false;
      grp.add(line);
      this.tentacles.push({ line, a: (i / 9) * TAU, r: 0.28 + (i % 3) * 0.08, len: 1.0 + Math.random() * 0.8 });
    }
    this.addTo(grp);
    this.light = game.pool.add({ x: this.pos.x, y: this.pos.y, z: this.pos.z, color: hue, intensity: 2.2, distance: 5, floor: this.floor, group: 'always', priority: 2 });
    this.bounds = spec.bounds || null;
  }
  /** Biofilm-Entscheidung aus Kapitel 2 (nur Driftlinge der Hydroponik). */
  mode() { return this.spec.home === 'hydro' ? this.flags.dec_biofilm : this.spec.calm ? 'awake' : null; }
  on(floor) { return floor === this.floor && !(this.spec.minCh && (this.flags.chapter || 1) < this.spec.minCh); }
  update(dt, t, pulse) {
    const g = this.game, p = g.player, fl = this.floor;
    const mode = this.mode();
    if (mode === 'contain') {
      if (this.group.visible) { this.group.visible = false; this.light.intensity = 0; this.scannable = null; }
      return;
    }
    const passive = mode === 'awake';
    this.t += dt;
    this.cool = Math.max(0, this.cool - dt);
    this.fleeT = Math.max(0, this.fleeT - dt);
    const chest = new THREE.Vector3(p.pos.x, p.pos.y + 1.2, p.pos.z);
    const d = p.floor === fl ? this.pos.distanceTo(chest) : 99;
    let desired = new THREE.Vector3();
    let speed = 0.6;
    const lure = passive ? null : g.lureFor?.(this.pos, fl);
    const attracted = !passive && !lure && p.floor === fl && !p.dead && ((p.flashlight && p.lightLevel > 0.5 && d < 14) || d < 3.2);
    if (lure && this.fleeT <= 0) {
      // Rotes Licht (Fackel, Warnleuchte) zieht stärker als die Lampe
      desired.subVectors(lure, this.pos);
      const ld = desired.length();
      desired.normalize().multiplyScalar(ld > 1.6 ? 1 : 0.15);
      desired.x += Math.sin(this.t * 1.3 + this.wander) * 0.5;
      desired.z += Math.cos(this.t * 1.1 + this.wander) * 0.5;
      speed = 1.8;
    } else if (this.fleeT > 0 && d < 30) {
      desired.subVectors(this.pos, chest).setY(0).normalize();
      speed = 3.2;
    } else if (attracted && g.lineOfSight(fl, this.pos, chest)) {
      desired.subVectors(chest, this.pos).normalize();
      speed = d < 6 ? 2.1 : 1.4;
    } else {
      this.wander += (Math.random() - 0.5) * dt * 1.5;
      const toHome = new THREE.Vector3().subVectors(this.home, this.pos);
      desired.set(Math.sin(this.wander), 0, Math.cos(this.wander)).multiplyScalar(0.6).addScaledVector(toHome, 0.15);
      if (desired.lengthSq() > 1) desired.normalize();
    }
    // Pulsieren im Takt des Signals
    const squeeze = 1 - pulse * 0.35;
    const thrust = 0.6 + pulse * 1.6;
    this.vel.lerp(desired.multiplyScalar(speed * thrust), 1 - Math.exp(-2 * dt));
    const np = this.pos.clone().addScaledVector(this.vel, dt);
    const grid = g.world.floors[fl], b = this.bounds;
    const blocked = (x, z) => grid.solidAt(x, z) || (b && (x < b[0] || z < b[1] || x > b[2] || z > b[3]));
    if (!blocked(np.x, this.pos.z)) this.pos.x = np.x; else this.vel.x *= -0.5;
    if (!blocked(this.pos.x, np.z)) this.pos.z = np.z; else this.vel.z *= -0.5;
    const fy = g.floorAt(fl, this.pos.x, this.pos.z), cy = g.ceilingAt(fl, this.pos.x, this.pos.z) + 0.25;
    const wantY = lure ? lure.y + 0.4 + Math.sin(this.t * 0.9 + this.wander) * 0.5 : attracted ? chest.y + 0.3 : this.home.y + Math.sin(this.t * 0.4) * 0.5;
    this.pos.y = clamp(damp(this.pos.y + this.vel.y * dt, wantY, 1.2, dt), fy + 0.8, Math.max(fy + 0.9, cy - 0.7));
    // Berührung
    if (!passive && d < 1.15 && this.cool <= 0 && this.fleeT <= 0) {
      this.cool = 2.2;
      g.audio.play('sting', { pos: this.pos });
      const dir = new THREE.Vector3(p.pos.x - this.pos.x, 0, p.pos.z - this.pos.z).normalize();
      g.damage(16, 'driftling', dir);
      this.vel.addScaledVector(dir, -3);
    }
    // Darstellung
    this.group.position.copy(this.pos);
    this.bell.scale.set(squeeze, 0.75 + pulse * 0.35, squeeze);
    this.mat.emissiveIntensity = 0.7 + pulse * 2.4 + (attracted ? 0.4 : 0) + (passive ? 0.8 : 0);
    for (const tn of this.tentacles) {
      const a = tn.line.geometry.attributes.position;
      for (let i = 0; i < 10; i++) {
        const k = i / 9;
        const sway = Math.sin(this.t * 2 + tn.a * 3 + k * 4) * 0.12 * k;
        a.setXYZ(i, Math.sin(tn.a) * tn.r * squeeze * (1 - k * 0.3) + sway - this.vel.x * k * 0.25, -k * tn.len, Math.cos(tn.a) * tn.r * squeeze * (1 - k * 0.3) + sway * 0.6 - this.vel.z * k * 0.25);
      }
      a.needsUpdate = true;
    }
    this.light.pos.copy(this.pos);
    this.light.intensity = 1.2 + pulse * 3.5;
  }
  onFlash(from) {
    if (this.pos.distanceTo(from) < 11) this.fleeT = 6;
  }
  reset() { this.pos.copy(this.home); this.vel.set(0, 0, 0); this.fleeT = 0; this.cool = 0; this.group.visible = true; this.scannable = 'driftling'; }
}

/* ================================================================ Lichtbogen */
export class ArcHazard extends Entity {
  constructor(game, spec) {
    super(game, spec);
    this.phase = spec.phase || 0;
    this.water = !!spec.water;
    this.period = this.water ? 5.2 : 4.4;
    this.radius = this.water ? 3.4 : 2.1;
    this.hitThisCycle = false;
    this.lastCycle = -1;
    const M = game.M;
    const ceilH = this.water ? 6 : 7;
    mesh(GB, M.metalDark, 0.5, 0.35, 0.3, this.pos.x, this.pos.y + 0.15, this.pos.z, game.world.groups[0]);
    mesh(GB, M.hazard, 0.52, 0.06, 0.32, this.pos.x, this.pos.y - 0.02, this.pos.z, game.world.groups[0], false);
    mesh(GC, M.rubber, 0.045, ceilH - this.pos.y - 0.3, 0.045, this.pos.x + 0.12, (ceilH + this.pos.y + 0.3) / 2, this.pos.z, game.world.groups[0]);
    mesh(GC, M.paintOrange, 0.035, ceilH - this.pos.y - 0.3, 0.035, this.pos.x - 0.12, (ceilH + this.pos.y + 0.3) / 2, this.pos.z, game.world.groups[0]);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * 2 * 40), 3));
    this.bolt = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xbff4ff, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.bolt.frustumCulled = false;
    this.bolt.visible = false;
    this.addTo(this.bolt);
    this.light = game.pool.add({ x: this.pos.x, y: this.pos.y - 0.6, z: this.pos.z, color: 0x9fe8ff, intensity: 0, distance: this.water ? 9 : 6, floor: 0, group: 'always', priority: 6 });
    this.warned = -1;
    this.zapped = -1;
  }
  active() {
    const f = this.flags;
    if (!f.auxPower) return false;
    if (this.water) return !f.mainPower;
    return true;
  }
  update(dt, t) {
    const g = this.game, p = g.player;
    if (!this.active()) { this.bolt.visible = false; this.light.intensity = 0; return; }
    const cyc = (t + this.phase) / this.period;
    const n = Math.floor(cyc), f = cyc - n;
    const warn = f > 0.62 && f < 0.82;
    const fire = f >= 0.82 && f < 0.97;
    const near = p.floor === 0 && Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z) < 18;
    if (warn && this.warned !== n && near) { this.warned = n; g.audio.play('arc_warn', { pos: this.pos, vol: 0.9 }); }
    if (fire && this.zapped !== n) {
      this.zapped = n;
      this.hitThisCycle = false;
      if (near) g.audio.play('arc', { pos: this.pos, vol: 0.9 });
    }
    if (fire) {
      this.drawBolt();
      this.light.intensity = 8 + Math.random() * 10;
      if (!this.hitThisCycle && !p.dead && p.floor === 0) {
        const d = Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z);
        const grid = g.world.floors[0];
        const inWater = grid.typeAt(p.pos.x, p.pos.z) === T.WATER;
        if (d < this.radius && (!this.water || inWater)) {
          this.hitThisCycle = true;
          const dir = new THREE.Vector3(p.pos.x - this.pos.x, 0, p.pos.z - this.pos.z).normalize();
          g.damage(this.water ? 30 : 26, 'shock', dir);
          g.audio.play('shock', { pos: p.pos });
          g.flashFx(0.35);
        }
      }
    } else {
      this.bolt.visible = warn && Math.random() < 0.25;
      if (this.bolt.visible) this.drawBolt(0.5);
      this.light.intensity = warn ? Math.random() * 3 : 0;
    }
  }
  drawBolt(scale = 1) {
    const a = this.bolt.geometry.attributes.position;
    let i = 0;
    const floorY = 0.45;
    for (let b = 0; b < 3; b++) {
      const tx = this.pos.x + (Math.random() - 0.5) * this.radius * 1.4 * scale;
      const tz = this.pos.z + (Math.random() - 0.5) * this.radius * 1.4 * scale;
      let px = this.pos.x, py = this.pos.y, pz = this.pos.z;
      const segs = 12;
      for (let s = 1; s <= segs && i < 39; s++) {
        const k = s / segs;
        const nx = lerp(this.pos.x, tx, k) + (Math.random() - 0.5) * 0.5 * (1 - k * 0.5);
        const ny = lerp(this.pos.y, scale < 1 ? this.pos.y - 1 : floorY, k);
        const nz = lerp(this.pos.z, tz, k) + (Math.random() - 0.5) * 0.5 * (1 - k * 0.5);
        a.setXYZ(i * 2, px, py, pz);
        a.setXYZ(i * 2 + 1, nx, ny, nz);
        px = nx; py = ny; pz = nz;
        i++;
      }
    }
    for (; i < 40; i++) { a.setXYZ(i * 2, 0, -100, 0); a.setXYZ(i * 2 + 1, 0, -100, 0); }
    a.needsUpdate = true;
    this.bolt.visible = true;
  }
}

/* ================================================================ Generator-Schalter */
export class Switch extends Entity {
  constructor(game, spec) {
    super(game, spec);
    this.which = spec.which;
    this.parts = spec.parts;
    this.interactive = true;
    this.radius = 1.6;
    this.thrown = false;
    this.anim = 0;
    this.ledOn = emissive(0x3dff8a, 2.5);
    this.ledOff = spec.parts.lamp.material;
    this.focusPt = new THREE.Vector3(spec.x + Math.sin(spec.rot) * 0.3, 1.1, spec.z + Math.cos(spec.rot) * 0.3);
  }
  focus() { return this.focusPt; }
  update(dt) {
    const on = this.thrown || this.flags.auxPower;
    this.anim = damp(this.anim, on ? 1 : 0, 10, dt);
    this.parts.pivot.rotation.x = lerp(0.7, -0.7, this.anim);
    this.parts.lamp.material = on ? this.ledOn : this.ledOff;
  }
  prompt() { return this.flags.auxPower ? null : (this.thrown ? null : 'Schalter umlegen: ' + this.spec.label); }
  reset() { this.thrown = false; }
  interact() { this.game.genSequence(this); }
}

export class GeneratorFx extends Entity {
  constructor(game, spec) {
    super(game, spec);
    this.blades = spec.blades;
    this.spin = 0;
    this.sound = null;
    this.pos.set(spec.x, 1.7, spec.z);
    this.light = game.pool.add({ x: spec.x + 2.2, y: 2.6, z: spec.z - 1.6, color: 0xffd9a0, intensity: 0, distance: 9, floor: 0, group: 'always' });
  }
  update(dt) {
    const on = !!this.flags.auxPower;
    this.spin = damp(this.spin, on ? 1 : 0, 0.8, dt);
    this.blades.rotation.x += dt * this.spin * 26;
    this.light.intensity = this.spin * 4;
    if (on && !this.sound && this.game.audio.ctx) this.sound = this.game.audio.loop('generator', this.pos, 0.0);
    if (this.sound) this.sound.set(this.spin * 0.9);
  }
}

/* ================================================================ Verteilerkasten */
export class Circuit extends Entity {
  constructor(game, spec) {
    super(game, spec);
    this.interactive = true;
    this.radius = 1.7;
    this.led = emissive(0xff3030, 2.5);
    mesh(GB, this.led, 0.3, 0.06, 0.02, spec.x, spec.y + 0.55, spec.z - 0.06, game.world.groups[0], false);
  }
  update() { this.led.emissive.setHex(this.flags.mainPower ? 0x3dff8a : this.flags.auxPower ? 0xffa640 : 0xff3030); }
  prompt() { return this.flags.mainPower ? null : 'Verteilerkasten öffnen'; }
  interact() {
    const g = this.game;
    if (!this.flags.auxPower) {
      g.audio.play('locked', { pos: this.pos });
      g.ui.notify('Keine Spannung auf dem Verteiler. Erst muss der Hilfsgenerator laufen.');
      return;
    }
    g.player.reachT = 0.5;
    g.openCircuit(this);
  }
}

/* ================================================================ Lastenlift */
export class Lift extends Entity {
  constructor(game, spec) {
    super(game, spec);
    this.interactive = true;
    this.radius = 1.7;
    const M = game.M;
    const [x0, z0, x1, z1] = spec.rect;
    this.floors = spec.floors || [0, 1];
    this.leds = [];
    for (const fl of this.floors) {
      const by = game.world.floors[fl].baseY;
      const grp = game.world.groups[fl];
      mesh(GB, M.floor_grate || M.metalDark, x1 - x0 - 0.1, 0.12, z1 - z0 - 0.1, (x0 + x1) / 2, by - 0.055, (z0 + z1) / 2, grp);
      mesh(GB, M.hazard, x1 - x0 - 0.1, 0.13, 0.15, (x0 + x1) / 2, by - 0.05, z0 + 0.1, grp, false);
      // Bedienpult
      const px = spec.panel.x, pz = spec.panel.z;
      mesh(GB, M.metalDark, 0.3, 1.1, 0.3, px, by + 0.55, pz, grp);
      const led = emissive(0xff3030, 2.5);
      mesh(GB, led, 0.18, 0.08, 0.02, px - 0.16, by + 1.0, pz, grp, false).rotation.y = -Math.PI / 2;
      this.leds.push(led);
    }
    this.focusPts = {};
    for (const fl of this.floors) this.focusPts[fl] = new THREE.Vector3(spec.panel.x, game.world.floors[fl].baseY + 1.0, spec.panel.z);
  }
  on(floor) { return this.floors.includes(floor); }
  ready() { return !!this.flags[this.spec.need || 'mainPower']; }
  focus() { return this.focusPts[this.game.player.floor] || this.focusPts[this.floors[0]]; }
  distanceTo(p) { const f = this.focus(); return Math.hypot(p.x - f.x, p.z - f.z); }
  update() { const on = this.ready(); for (const l of this.leds) l.emissive.setHex(on ? 0x3dff8a : 0xff3030); }
  prompt() {
    const i = Math.max(0, this.floors.indexOf(this.game.player.floor));
    if (this.spec.prompts) return this.ready() ? this.spec.prompts[i] : this.spec.lockedPrompt || 'Wartungsschacht untersuchen';
    return i === 0 ? 'Lastenlift: nach unten (Bohrposten T)' : 'Lastenlift: nach oben (Energieanlage)';
  }
  interact() {
    const g = this.game;
    if (!this.ready()) {
      if (!this.spec.silentLock?.(this.flags)) {
        g.audio.play('locked', { pos: this.focus() });
        g.ui.notify(this.spec.locked || 'Keine Energie. Der Lift hängt an der Hauptversorgung.');
      }
      if (this.spec.id === 'shaft') g.onEvent('shaftLocked');
      if (this.spec.lockEvent) g.onEvent(this.spec.lockEvent);
      return;
    }
    g.rideLift(this.spec);
  }
}

/* ================================================================ Sauerstoff */
export class O2Station extends Entity {
  constructor(game, spec) {
    super(game, spec);
    this.interactive = true;
    this.radius = 1.7;
    const by = this.baseY();
    this.focusPt = new THREE.Vector3(spec.x + Math.sin(spec.rot) * 0.3, by + 1.3, spec.z + Math.cos(spec.rot) * 0.3);
  }
  focus() { return this.focusPt; }
  prompt() { return 'Sauerstoff auffüllen'; }
  interact() {
    const g = this.game;
    g.player.o2 = 100;
    g.player.reachT = 0.6;
    g.audio.play('airlock', { vol: 0.25 });
    g.audio.play('granted');
    g.ui.notify('Sauerstoff aufgefüllt.', 'item');
  }
}

/* ================================================================ Feldstation */
export class FieldStation extends Entity {
  constructor(game, spec) {
    super(game, spec);
    this.interactive = true;
    this.radius = 1.9;
    this.screen = spec.screen;
    const by = game.world.caveFloor(spec.x, spec.z);
    this.focusPt = new THREE.Vector3(spec.x, by + 1.25, spec.z);
    this.pos.copy(this.focusPt);
    this.light = game.pool.add({ x: spec.x + Math.sin(spec.rot) * 0.6, y: by + 1.4, z: spec.z + Math.cos(spec.rot) * 0.6, color: 0x46e6dc, intensity: 0, distance: 4, floor: 1, group: 'always' });
  }
  focus() { return this.focusPt; }
  update(dt, t) {
    const on = !!this.flags.fieldPowered;
    this.screen.emissiveIntensity = on ? 1.2 + Math.sin(t * 3) * 0.15 : 0;
    this.light.intensity = on ? 2 : 0;
  }
  prompt() { return this.flags.fieldPowered ? 'Feldstation benutzen' : 'Feldstation untersuchen'; }
  interact() {
    const g = this.game, f = this.flags;
    if (!f.fieldPowered) {
      if (g.hasItem('energycell')) {
        g.removeItem('energycell');
        f.fieldPowered = true;
        g.player.reachT = 0.7;
        g.audio.play('powerup');
        g.ui.notify('Energiezelle eingesetzt. Die Feldstation fährt hoch.', 'item');
        g.mission.evaluate();
        g.autosave();
      } else {
        g.audio.play('locked', { pos: this.pos });
        g.ui.notify('Die Feldstation hat keine Energie. Es fehlt eine Energiezelle.');
      }
      return;
    }
    g.openTerminal('field', this);
  }
}

/* ================================================================ Auslöser */
export class Trigger extends Entity {
  constructor(game, spec) {
    super(game, spec);
    this.rect = spec.rect;
  }
  update() {
    const f = this.flags, key = 'trig_' + this.id;
    if (this.spec.once && f[key]) return;
    if (this.spec.minCh && (f.chapter || 1) < this.spec.minCh) return;
    const p = this.game.player;
    if (p.floor !== this.floor || p.dead) return;
    const [x0, z0, x1, z1] = this.rect;
    if (p.pos.x > x0 && p.pos.x < x1 && p.pos.z > z0 && p.pos.z < z1) {
      f[key] = true;
      this.game.onEvent(this.spec.event);
    }
  }
}

/* ================================================================ Leviathan */
export class Leviathan extends Entity {
  constructor(game, spec) {
    super(game, spec);
    this.active = false;
    this.t = 0;
    this.dur = 22;
    const body = new THREE.MeshStandardMaterial({ color: 0x0b1114, roughness: 0.85, metalness: 0.1 });
    const spots = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0x58f6ff, emissiveIntensity: 2.6 });
    this.group = new THREE.Group();
    this.segs = [];
    const n = 18;
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1);
      const r = (1 - Math.pow(Math.abs(k - 0.25) / 0.75, 1.6)) * 2.6 + 0.3;
      const s = new THREE.Group();
      const m = new THREE.Mesh(GS, body);
      m.scale.set(r, r * 0.8, 1.9);
      s.add(m);
      if (i % 2 === 0) for (const side of [-1, 1]) {
        const d = new THREE.Mesh(GS, spots);
        d.scale.setScalar(0.12 + r * 0.03);
        d.position.set(side * r * 0.92, r * 0.1, 0);
        s.add(d);
      }
      if (i === 3 || i === 4) for (const side of [-1, 1]) {
        const fin = new THREE.Mesh(GB, body);
        fin.scale.set(4.5, 0.15, 1.6);
        fin.position.set(side * (r + 2), -0.2, 0);
        fin.rotation.z = side * -0.25;
        s.add(fin);
      }
      this.group.add(s);
      this.segs.push(s);
    }
    this.group.visible = false;
    this.addTo(this.group);
    this.scannable = 'leviathan';
    this.pos.set(-100, -100, -100);
  }
  reset() { this.active = false; this.group.visible = false; this.pos.set(-100, -100, -100); }
  /** route: optionale Bahn u → Vector3 (0 … 1), sonst der Überflug aus Kapitel 1. */
  start(route = null) {
    this.route = route;
    this.active = true;
    this.t = 0;
    this.group.visible = true;
    this.game.audio.play('whale', { vol: 1.2 });
    this.game.audio.play('rumble', { vol: 0.9, delay: 1.5 });
    this.game.audio.play('whale', { vol: 0.9, delay: 6 });
  }
  update(dt) {
    if (!this.active) return;
    this.t += dt;
    const k = this.t / this.dur;
    if (k >= 1) { this.active = false; this.group.visible = false; this.pos.set(-100, -100, -100); return; }
    // Bahn: von Osten nach Westen über der Ebene, in 18–22 m Höhe
    const head = this.route || ((u) => new THREE.Vector3(lerp(170, -20, u), 19 + Math.sin(u * 5) * 1.5, 128 - Math.sin(u * Math.PI) * 14));
    for (let i = 0; i < this.segs.length; i++) {
      const u = k - i * 0.012;
      const p = head(u);
      p.z += Math.sin(this.t * 1.3 - i * 0.5) * 0.9 * (i / this.segs.length);
      p.y += Math.sin(this.t * 0.9 - i * 0.4) * 0.5;
      const q = head(u - 0.005);
      const s = this.segs[i];
      s.position.copy(p);
      s.lookAt(q.x * 2 - p.x, q.y * 2 - p.y, q.z * 2 - p.z);
      s.rotateY(Math.PI);
    }
    this.pos.copy(this.segs[4].position);
    if (this.t > 2 && this.t < 9) this.game.rig.shake(dt * 0.12);
  }
}

/* ================================================================ Rumpfriss: Druckzone */
export class PressureZone extends Entity {
  constructor(game, spec) {
    super(game, spec);
    this.rect = spec.rect;
    this.rate = spec.rate || 16;
    const src = spec.src;
    this.pos.set(src.x, src.y, src.z);
    this.hurtT = 0;
    this.soundVol = 0.9;
    // Strahl: Kegel und Tropfen (einfache Materialien, keine eigenen Shader)
    this.cone = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.6, 14, 1, true), new THREE.MeshBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    this.cone.rotation.x = -Math.PI / 2;
    this.cone.position.set(src.x, src.y, src.z + 1.3);
    this.cone.material.opacity = 0.1;
    const core = new THREE.Mesh(new THREE.ConeGeometry(0.18, 2.2, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0xe6fbff, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    core.position.y = 0.2;
    this.cone.add(core);
    this.addTo(this.cone);
    const n = 90;
    this.drops = Array.from({ length: n }, () => ({ t: Math.random(), a: Math.random() * TAU, s: 0.5 + Math.random() * 0.5 }));
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    this.points = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xcff6ff, size: 0.07, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.points.frustumCulled = false;
    this.addTo(this.points);
    this.light = game.pool.add({ x: src.x, y: src.y, z: src.z + 0.8, color: 0x8fdcff, intensity: 1.6, distance: 6, floor: this.floor, group: 'always', priority: 3 });
  }
  active() { return !this.flags[this.spec.off]; }
  reset() { this.hurtT = 0; this.sync(); }
  sync() {
    const on = this.active();
    this.cone.visible = on; this.points.visible = on;
    this.light.intensity = on ? 1.6 : 0;
    this.soundVol = on ? 0.9 : 0;
    if (this.sound) this.sound.set(this.game.player.floor === this.floor ? this.soundVol : 0);
  }
  update(dt, t) {
    const g = this.game, p = g.player, on = this.active();
    if (!this.sound && on && g.audio.ctx) this.sound = g.audio.loop('water', this.pos, this.soundVol);
    if (this.cone.visible !== on) this.sync();
    if (!on) return;
    const s = this.spec.src, a = this.points.geometry.attributes.position;
    for (let i = 0; i < this.drops.length; i++) {
      const d = this.drops[i];
      d.t += dt * (1.6 + d.s);
      if (d.t > 1) { d.t -= 1; d.a = Math.random() * TAU; }
      const r = d.t * 0.55 * d.s;
      a.setXYZ(i, s.x + Math.cos(d.a) * r, s.y + Math.sin(d.a) * r - d.t * d.t * 0.6, s.z + 0.05 + d.t * 2.8);
    }
    a.needsUpdate = true;
    this.cone.scale.set(1 + Math.sin(t * 31) * 0.06, 1, 1 + Math.cos(t * 27) * 0.06);
    this.light.intensity = 1.3 + Math.random() * 0.6;
    const [x0, z0, x1, z1] = this.rect;
    if (p.dead || g.state !== 'play' || g.inFinale || p.floor !== this.floor) return;
    if (p.pos.x < x0 || p.pos.x > x1 || p.pos.z < z0 || p.pos.z > z1) return;
    // Schaden: am stärksten direkt vor dem Riss
    const near = 1 - clamp(Math.abs(p.pos.x - s.x) / ((x1 - x0) / 2), 0, 1) * 0.5;
    const leak = g.entityById('leak');
    const k = leak && leak.sealT > 0 ? 0.35 : 1;
    p.health -= this.rate * near * k * dt;
    g.lastDamage = g.time;
    g.damageFx = Math.max(g.damageFx, 0.45);
    g.rig.shake(dt * 0.5);
    p.vel.z += dt * 6 * k;
    this.hurtT -= dt;
    if (this.hurtT <= 0) { this.hurtT = 0.8; g.audio.play('hurt', { vol: 0.6 }); g.onEvent('breachHurt'); }
    if (p.health <= 0) g.die('pressure');
  }
}

export class Leak extends Entity {
  constructor(game, spec) {
    super(game, spec);
    this.interactive = true;
    this.radius = 2.0;
    this.sealT = 0;
    this.patch = new THREE.Group();
    const M = game.M, mat = new THREE.MeshStandardMaterial({ color: 0x8a7a5a, roughness: 0.85 });
    for (let i = 0; i < 6; i++) mesh(GS, mat, 0.35 + (i % 3) * 0.12, 0.25, 0.08, spec.x - 1 + i * 0.4, spec.y - 0.6 + (i % 2) * 0.9, spec.z - 0.3, this.patch);
    mesh(GB, M.metalDark, 2.6, 2.0, 0.04, spec.x, spec.y, spec.z - 0.38, this.patch);
    this.addTo(this.patch);
    this.patch.visible = false;
  }
  sealed() { return !!this.flags.breachSealed; }
  reset() { this.sealT = 0; this.patch.visible = this.sealed(); }
  update(dt) {
    if (this.sealT > 0) {
      this.sealT -= dt;
      if (this.sealT <= 0) {
        const g = this.game;
        this.flags.breachSealed = true;
        g.removeItem('sealant');
        this.patch.visible = true;
        g.audio.play('clunk', { pos: this.pos });
        g.dialogue('breachSealed');
        g.mission.evaluate();
        g.autosave();
      }
    }
  }
  prompt() {
    if (this.sealed() || this.sealT > 0) return null;
    return this.game.hasItem('sealant') && this.game.hasItem('repairtool') ? 'Riss mit Dichtmasse abdichten' : 'Rumpfriss untersuchen';
  }
  interact() {
    const g = this.game;
    if (!g.hasItem('sealant')) { g.ui.notify('Ein Riss im Rumpf. Mit Dichtmasse und Reparaturwerkzeug ließe er sich schließen.'); return; }
    if (!g.hasItem('repairtool')) { g.ui.notify('Die Dichtmasse lässt sich nur mit dem Reparaturwerkzeug auftragen.'); return; }
    this.sealT = 1.4;
    g.player.reachT = 1.4;
    g.audio.play('zap', { pos: this.pos, vol: 0.4 });
    g.ui.notify('Dichtmasse wird aufgetragen …');
  }
}

/* ================================================================ Fabrik */
export const TYPES = {
  door: Door, pickup: Pickup, terminal: Terminal, note: Note, junction: Junction, airlock: Airlock,
  camera: SecurityCamera, drone: Drone, driftling: Driftling, arc: ArcHazard, switch: Switch,
  generatorFx: GeneratorFx, circuit: Circuit, lift: Lift, o2: O2Station, fieldstation: FieldStation,
  trigger: Trigger, leviathan: Leviathan, pressure: PressureZone, leak: Leak,
};

export function createEntities(game, specs) {
  const list = [];
  // Türen zuerst (die Schleuse sucht ihre Türen)
  const order = (s) => (s.type === 'door' ? 0 : s.type === 'airlock' ? 2 : 1);
  for (const s of [...specs].sort((a, b) => order(a) - order(b))) {
    const C = TYPES[s.type];
    if (!C) continue;
    try { list.push(new C(game, s)); } catch (e) { console.error('Objekt konnte nicht erstellt werden:', s.type, s.id, e); }
  }
  return list;
}

export { beamMaterial };
