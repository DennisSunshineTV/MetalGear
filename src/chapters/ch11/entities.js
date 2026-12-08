// Kapitel 11 · Objekte an Bord der ARGUS: Stellen zum Benutzen (Probe, Windensteuerung, Zündpult).
// Die Wachdrohnen sind gewöhnliche Drohnen (TYPES.drone) mit spec.chapter = 11, Varga ist eine Npc-Figur.
import * as THREE from 'three';
import { Entity, TYPES } from '../../game/entities.js';

const ch = (f) => f.chapter || 1;

/** Eine Stelle, an der Sera etwas tut: Aufforderung, Ereignis, sichtbar ab Flag show, verschwindet mit Flag hide. */
export class Spot11 extends Entity {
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
    if (ch(f) !== 11 || f.ch11Done) return null;
    if (s.show && !f[s.show]) return null;
    if (s.hide && f[s.hide]) return null;
    return s.prompt;
  }
  interact() { this.game.player.reachT = 0.4; this.game.onEvent(this.spec.event); }
}

TYPES.spot11 = Spot11;
