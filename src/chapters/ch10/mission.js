// Kapitel 10 · Missionslogik: Schlundgrund, Adern, Halle der Stimmen, Fuß von Bohrung 12, Ringtor und Ursprung.
import { VEINS, WALL10, BORE, RECORDER, RINGPANEL, GATE10, SUIT } from './layout.js';
import { DECISIONS } from './story.js';

const mk = (x, z, floor = 10, y = 1.4) => ({ x, y, z, floor });
const AT = {
  veins: mk(VEINS.a[0] - 1, VEINS.a[1] + 1),
  voices: mk(89.5, 60.5),
  wall: mk(WALL10.x, WALL10.z, 10, 1.5),
  pass: mk(84, 80),
  bore: mk(BORE.x + 1, BORE.z - 4),
  recorder: mk(RECORDER.x + 0.2, RECORDER.z - 0.1, 10, 0.8),
  ring: mk(RINGPANEL.x, RINGPANEL.z, 10, 1.3),
  gate: mk(GATE10.x, GATE10.z0 + 0.5),
  origin: mk(SUIT.x, SUIT.z + 0.6, 10, 1.3),
};

export class Mission10 {
  constructor(game) {
    this.game = game;
    this.state = { title: '', tasks: [], marker: null };
    this.lastTitle = null;
  }

  evaluate() {
    const g = this.game, f = g.flags, p = g.player;
    let title = '', tasks = [], marker = null;

    if (!f.trig_veinsEnter) {
      title = 'Der Schlundgrund';
      tasks = [{ t: 'Dem warmen Strom nach Süden folgen', done: false }];
      marker = AT.veins;
    } else if (!f.trig_voicesEnter) {
      title = 'Die Adern';
      tasks = [
        { t: 'Durch die Adern nach Süden', done: false },
        { t: 'Vor jeder Welle Fels zwischen dich und die Knoten bringen', done: false, muted: true },
      ];
      marker = AT.voices;
    } else if (!f.dec_voices) {
      title = 'Die Halle der Stimmen';
      tasks = [
        { t: 'Der Stimmenwand im Osten zuhören', done: false },
        { t: 'Leise bleiben: Die Gestalten hören dich', done: false, muted: true },
      ];
      marker = AT.wall;
    } else if (!f['picked_recorder10']) {
      title = 'Bohrung 12';
      tasks = [
        { t: 'Durch den langen Gang zum Fuß von Bohrung 12', done: !!f.trig_boreEnter },
        { t: 'Hannes Lager untersuchen', done: false },
      ];
      marker = f.trig_boreEnter ? AT.recorder : f.trig_passEnter ? AT.bore : AT.pass;
    } else if (!f.ringOpen10) {
      title = 'Das Ringtor';
      tasks = [
        { t: 'Zum Ringtor im Westen', done: !!f.trig_ringEnter },
        { t: 'Die drei Ringe ausrichten', done: false },
      ];
      marker = AT.ring;
    } else if (!f.trig_coreInner) {
      title = 'Der Ursprung';
      tasks = [
        { t: 'Zum Herzen des Ursprungs', done: false },
        { t: 'Hinter den Wurzeln Deckung vor der Welle suchen', done: false, muted: true },
      ];
      marker = f.trig_coreEnter ? AT.origin : AT.gate;
    } else if (!f.dec_origin) {
      title = 'Der Ursprung';
      tasks = [{ t: 'Die Hand an das Leuchten legen', done: false }];
      marker = AT.origin;
    } else {
      title = f.ch10Done ? 'Er ist ein Gedächtnis.' : 'Der Ursprung';
      tasks = [{ t: DECISIONS.origin.options.find((o) => o.id === f.dec_origin)?.label || '', done: true }];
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
