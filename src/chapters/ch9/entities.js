// Kapitel 9 · Objekte: der Rand des Schlunds (Ort der letzten Entscheidung).
import * as THREE from 'three';
import { Entity, TYPES } from '../../game/entities.js';

const ch = (f) => f.chapter || 1;

/** Rand des Schlunds: hier fällt die Entscheidung, wie Sera hinabsteigt. */
export class Rim9 extends Entity {
  constructor(game, spec) {
    super(game, spec);
    this.interactive = true;
    this.radius = 3.2;
    const y = game.world.floors[this.floor].ground(spec.x, spec.z);
    this.focusPt = new THREE.Vector3(spec.x, y + 1.2, spec.z);
    this.pos.copy(this.focusPt);
  }
  focus() { return this.focusPt; }
  prompt() {
    const f = this.flags;
    if (ch(f) !== 9 || !f.trig_schlundEnter || f.dec_schlund) return null;
    return 'An den Rand des Schlunds treten';
  }
  interact() { this.game.player.reachT = 0.4; this.game.onEvent('rim'); }
}

TYPES.rim9 = Rim9;
