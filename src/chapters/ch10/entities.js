// Kapitel 10 · Objekte: Echos der Halcyon in der Halle der Stimmen und Stellen zum Benutzen (Stimmenwand, Ringe, Herz).
import * as THREE from 'three';
import { Entity, TYPES } from '../../game/entities.js';
import { Echo } from '../ch6/entities.js';

const ch = (f) => f.chapter || 1;

/** Lichtgestalt aus der Stimmenwand. Verhalten wie in der Funkkuppel; die Entscheidung an der Wand ändert es. */
export class Echo10 extends Echo {
  active() {
    const f = this.flags;
    if (ch(f) !== 10 || f.ch10Done) return false;
    if (f.dec_voices === 'contain') return false;
    return true;
  }
  passive() { return this.flags.dec_voices === 'awake'; }
}

/** Eine Stelle, an der Sera etwas tut: Aufforderung, Ereignis, sichtbar ab Flag show, verschwindet mit Flag hide. */
export class Spot10 extends Entity {
  constructor(game, spec) {
    super(game, spec);
    this.interactive = true;
    this.radius = spec.r || 2.6;
    const y = game.world.floors[this.floor].ground(spec.x, spec.z);
    this.focusPt = new THREE.Vector3(spec.x, y + (spec.h ?? 1.2), spec.z);
    this.pos.copy(this.focusPt);
  }
  focus() { return this.focusPt; }
  prompt() {
    const f = this.flags, s = this.spec;
    if (ch(f) !== 10 || f.ch10Done) return null;
    if (s.show && !f[s.show]) return null;
    if (s.hide && f[s.hide]) return null;
    return s.prompt;
  }
  interact() { this.game.player.reachT = 0.4; this.game.onEvent(this.spec.event); }
}

TYPES.echo10 = Echo10;
TYPES.spot10 = Spot10;
