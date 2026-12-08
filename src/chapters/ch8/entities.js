// Kapitel 8 · Objekte: Abbilder im gefluteten Stollen und die Kapsel am Meeresgrund (Einstieg, gerissenes Seil, in Kapitel 9 der Akku).
import * as THREE from 'three';
import { Entity, TYPES } from '../../game/entities.js';
import { Abbild } from '../ch7/entities.js';

const ch = (f) => f.chapter || 1;

/* ================================================================ Abbild im Stollen */
/** Eine Synthese, die das Wasser aus der Halle in den Stollen gespült hat. Verhalten wie in Labor Null. */
export class Abbild8 extends Abbild {
  active() {
    const f = this.flags, s = this.spec;
    if (ch(f) !== 8 || f.ch8Done) return false;
    if (s.show && !f[s.show]) return false;
    return true;
  }
  passive() { return this.flags.dec_line === 'awake'; }
}

/* ================================================================ Kapsel */
/** Seras Tauchkapsel: Einstieg für die Bergung, nach dem Seilriss Ort der letzten Entscheidung. */
export class Capsule8 extends Entity {
  constructor(game, spec) {
    super(game, spec);
    this.interactive = true;
    this.radius = 3.4;
    const y = game.world.terrain(spec.x, spec.z);
    this.focusPt = new THREE.Vector3(spec.x, y + 1.4, spec.z - 2.2);
    this.pos.copy(this.focusPt);
  }
  get scannable() { return null; }
  focus() { return this.focusPt; }
  prompt() {
    const f = this.flags;
    if (ch(f) === 9) return f.capCell ? null : 'Den Akku aus der Kapsel bergen';
    if (ch(f) !== 8 || !f.trig_exitOut || f.dec_ascent) return null;
    if (!f.capsuleBoarded) return 'In die Kapsel steigen';
    if (f.cableCut) return 'Die Kapsel untersuchen';
    return null;
  }
  interact() { this.game.player.reachT = 0.5; this.game.onEvent('capsule'); }
}

TYPES.abbild8 = Abbild8;
TYPES.capsule8 = Capsule8;
