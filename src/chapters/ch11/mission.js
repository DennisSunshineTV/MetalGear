// Kapitel 11 · Missionslogik: Zelle, Ausrüstung, Labor, Vargas Kabine, Windensperre, Brücke und die letzte Entscheidung.
import { CELLDOOR, GEAR, SAMPLE, CARD, WINCHCTL, VARGA, DETONATOR } from './layout.js';
import { DECISIONS } from './story.js';

const mk = (x, z, y = 1.4) => ({ x, y, z, floor: 11 });
const AT = {
  cell: mk(CELLDOOR.x, CELLDOOR.z + 0.6, 1.3),
  gear: mk(GEAR.x, GEAR.z, 1.0),
  lab: mk(55.5, 76.9, 1.3),
  sample: mk(SAMPLE.x, SAMPLE.z, 1.5),
  cabinDoor: mk(71, 65.5, 1.3),
  quarters: mk(59, 65.5, 1.3),
  card: mk(CARD.x, CARD.z, 0.9),
  winch: mk(WINCHCTL.x + 0.3, WINCHCTL.z, 1.3),
  bridgeDoor: mk(113.5, 77, 1.3),
  varga: mk(VARGA.x, VARGA.z, 1.6),
  detonator: mk(DETONATOR.x, DETONATOR.z, 1.3),
};

export class Mission11 {
  constructor(game) {
    this.game = game;
    this.state = { title: '', tasks: [], marker: null };
    this.lastTitle = null;
  }

  evaluate() {
    const g = this.game, f = g.flags, p = g.player;
    let title = '', tasks = [], marker = null;

    if (!f.cellOpen11) {
      title = 'Die Zelle';
      tasks = [
        { t: 'An die Zellentür gehen', done: !!f.cellAsked11 },
        { t: 'Warten, bis Wren die Tür öffnet', done: false, muted: !f.cellAsked11 },
      ];
      marker = AT.cell;
    } else if (!f.picked_gear11) {
      title = 'Die Ausrüstung';
      tasks = [
        { t: 'Deine Tasche aus der Asservatenkammer holen', done: false },
        { t: 'Den Drohnen ausweichen: Lampe aus (F), geduckt gehen (C)', done: false, muted: true },
      ];
      marker = AT.gear;
    } else if (!f.dec_sample) {
      title = 'Vargas Plan';
      tasks = [
        { t: 'Das Labor im Westen untersuchen', done: !!f.trig_labEnter11 },
        { t: 'Die Probe ansehen', done: false },
      ];
      marker = f.trig_labEnter11 ? AT.sample : AT.lab;
    } else if (!f.picked_vargaCard11) {
      title = 'Vargas Karte';
      tasks = [
        { t: 'In die Kabine der Direktorin gelangen', done: !!f.door_a_cabin },
        { t: 'Vargas Zugangskarte nehmen', done: false },
      ];
      marker = f.door_a_cabin ? AT.card : g.readSet.has('note_crewNote11') ? AT.cabinDoor : AT.quarters;
    } else if (!f.winchLocked11) {
      title = 'Die Winde';
      tasks = [
        { t: 'Im Windenraum die Winde sperren', done: false },
        { t: 'Die vier Töne der Sperre herausfinden', done: g.readSet.has('note_vargaLog11') && g.readSet.has('log_sample'), muted: true },
      ];
      marker = AT.winch;
    } else if (!f.vargaTalk11) {
      title = 'Die Brücke';
      tasks = [
        { t: 'Auf die Brücke im Osten', done: !!f.trig_bridgeEnter },
        { t: 'Mit Varga sprechen', done: false },
      ];
      marker = f.trig_bridgeEnter ? AT.varga : AT.bridgeDoor;
    } else if (!f.dec_future) {
      title = 'Die letzte Entscheidung';
      tasks = [{ t: 'Am Zündpult entscheiden', done: false }];
      marker = AT.detonator;
    } else {
      title = f.ch11Done ? 'Die Wahl ist getroffen.' : 'Die letzte Entscheidung';
      tasks = [{ t: DECISIONS.future.options.find((o) => o.id === f.dec_future)?.label || '', done: true }];
    }

    if (marker && p && marker.floor !== p.floor) marker = null;
    this.state = { title, tasks, marker };
    if (title !== this.lastTitle) {
      if (this.lastTitle !== null && g.ui) g.ui.objectiveToast(title);
      this.lastTitle = title;
    }
    return this.state;
  }

  dynamicText() { return ''; }
  actionEnabled() { return true; }
}
