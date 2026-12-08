// Kapitel 8 · Missionslogik: Kühlkanal, Wassereinbruch, Ventilmatrix, Vargas Leitung, Notaufstieg, Kapsel und Entscheidung; Zielmarkierung über Ebenen.
import { RISER, PUMPS, PHONE, CAPSULE, WATER8, VALVES } from './layout.js';
import { DECISIONS } from './story.js';
import { waterLevel } from './hooks.js';
import { LIFT } from '../ch1/layout.js';
import { SHAFT } from '../ch2/layout.js';
import { TUBE } from '../ch3/layout.js';
import { CORE_SHAFT } from '../ch4/layout.js';
import { CAGE } from '../ch5/layout.js';
import { MAST } from '../ch6/layout.js';
import { SHAFT0 } from '../ch7/layout.js';

const mk = (x, z, floor = 0, y = 1.4) => ({ x, y, z, floor });
const AT = {
  gallery: mk(94, 127.5, 8),
  pumpDoor: mk(114, 127.5, 8),
  pumps: mk(PUMPS.x - 0.6, PUMPS.z, 8, 1.2),
  riserDoor: mk(106, 127.5, 8),
  phone: mk(PHONE.x, PHONE.z - 0.6, 8, 1.2),
  commDoor: mk(84, 134.5, 8),
  riser8: mk(RISER.panel.x, RISER.panel.z, 8),
  riser0: mk(RISER.panel.x, RISER.panel.z, 0),
  exitDoor: mk(106, 127.5, 0),
  capsule: mk(CAPSULE.x, CAPSULE.z - 2.2, 0, 1.6),
};

export class Mission8 {
  constructor(game) {
    this.game = game;
    this.state = { title: '', tasks: [], marker: null };
    this.lastTitle = null;
  }

  evaluate() {
    const g = this.game, f = g.flags, p = g.player;
    let title = '', tasks = [], marker = null;

    if (!f.trig_stollenEnter) {
      title = 'Der Kühlkanal';
      tasks = [{ t: 'Dem Kanal nach unten folgen', done: false }];
      marker = AT.gallery;
    } else if (!f.pumpsOn) {
      const lv = waterLevel(g);
      title = 'Wassereinbruch';
      tasks = [
        { t: 'Einen Weg nach oben finden', done: !!f.saidRiserDoor },
        { t: 'In der Pumpenstation die Ventilmatrix stellen', done: false },
        { t: `Pegel ${lv.toFixed(1).replace('.', ',')} m · Sauerstoff in der Pumpenstation`, done: false, muted: true },
      ];
      marker = f.trig_pumpEnter ? AT.pumps : AT.pumpDoor;
    } else if (!f.dec_line) {
      title = 'Die Direktleitung';
      tasks = [
        { t: 'Lenzpumpen laufen', done: true },
        { t: f.vargaCalling ? 'Den Anruf in der Fernmeldenische annehmen' : 'Abwarten', done: false },
        { t: 'Bohrung 12 am Westende', done: !!f.trig_drillEnter, muted: true },
      ];
      marker = f.vargaCalling ? (f.trig_commEnter ? AT.phone : AT.commDoor) : null;
    } else if (!f.riserOpen) {
      title = 'Der Notaufstieg';
      tasks = [{ t: `Warten, bis der Stollen leer ist (${Math.max(0, waterLevel(g) - WATER8.low).toFixed(1).replace('.', ',')} m)`, done: false }];
      marker = AT.riserDoor;
    } else if (!f.trig_exitOut) {
      title = 'Der Notaufstieg';
      tasks = [
        { t: 'Durch das Druckschott', done: !!f.trig_riserEnter },
        { t: 'Mit dem Fahrkorb zum Meeresgrund', done: p?.floor === 0 },
      ];
      marker = p?.floor === 0 ? AT.exitDoor : AT.riser8;
    } else if (!f.capsuleBoarded) {
      title = 'Die Kapsel';
      tasks = [{ t: 'Zur Kapsel und einsteigen', done: false }];
      marker = AT.capsule;
    } else if (!f.dec_ascent) {
      title = 'Kein Rückweg';
      tasks = [{ t: f.cableCut ? 'Entscheiden, was jetzt geschieht' : 'Bergung läuft', done: false }];
      marker = f.cableCut ? AT.capsule : null;
    } else {
      title = f.ch8Done ? 'Es gibt keinen Rückweg.' : 'Kein Rückweg';
      tasks = [{ t: DECISIONS.ascent.options.find((o) => o.id === f.dec_ascent)?.label || '', done: true }];
    }

    if (marker && p && marker.floor !== p.floor) marker = this.redirect(p.floor, marker.floor);
    this.state = { title, tasks, marker };
    if (title !== this.lastTitle) {
      if (this.lastTitle !== null && g.ui) g.ui.objectiveToast(title);
      this.lastTitle = title;
    }
    return this.state;
  }

  /** Markierung auf einer anderen Ebene: zur passenden Verbindung leiten. */
  redirect(from, to) {
    if (from === 8) return AT.riser8;
    if (from === 0) return to === 8 ? AT.riser0 : mk(LIFT.x, LIFT.z, 0);
    if (from === 7) return mk(SHAFT0.panel.x, SHAFT0.panel.z, 7);
    if (from === 6) return mk(MAST.panel.x, MAST.panel.z, 6);
    if (from === 1) return mk(LIFT.x, LIFT.z, 1);
    if (from === 5) return mk(CAGE.panel.x, CAGE.panel.z, 5);
    if (from === 2) return mk(SHAFT.x, SHAFT.z, 2);
    if (from === 3) return mk(TUBE.x + 1.55, TUBE.z + 1.55, 3);
    if (from === 4) return mk(CORE_SHAFT.x, CORE_SHAFT.z, 4);
    return null;
  }

  dynamicText(id) {
    const g = this.game, f = g.flags;
    if (id === 'act_valves') {
      if (f.pumpsOn) return 'LENZANLAGE · BETRIEB\n\nAlle neun Ventile offen. Pumpe 1 und 2 laufen.\nPegel Stollen 12: sinkend.';
      const open = VALVES.start.filter(Boolean).length;
      return `LENZANLAGE · STILLSTAND\nVentile offen: ${open} von 9 (Grundstellung)\nPegel Stollen 12: ${waterLevel(g).toFixed(2).replace('.', ',')} m, steigend\n\nJedes Handrad schaltet sein Ventil und die direkt angrenzenden um.\n\n[Ventile stellen] öffnet die Matrix.`;
    }
    if (id === 'act_answer') {
      const d = f.dec_line;
      if (d) return `Gespräch beendet: ${DECISIONS.line.options.find((o) => o.id === d)?.label}.`;
      if (!f.vargaCalling) return 'LEITUNG STUMM\n\nKein Freizeichen. Die Gegenstelle hat die Leitung nicht geschaltet.';
      return 'EINGEHENDER ANRUF\nGegenstelle: LEITSTELLE BERGEN · I. VARGA\n\n[Abheben] nimmt das Gespräch an.';
    }
    return '';
  }

  actionEnabled(actionId) {
    const f = this.game.flags;
    if (actionId === 'valves') return !!f.trig_stollenEnter && !f.pumpsOn;
    if (actionId === 'answerVarga') return !!f.vargaCalling && !f.vargaAnswered && !f.dec_line;
    return true;
  }
}
