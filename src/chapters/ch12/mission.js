// Kapitel 12 · Missionslogik: Abstieg, drei Erinnerungen im Dunkeln, das Lied an der Schwelle, Hanne und der Abschied.
import { HALL12, FRAGS12, SONG12, HANNE12, ROOMS12 } from './layout.js';
import { DECISIONS } from './story.js';

const mk = (x, z, y = 1.4) => ({ x, y, z, floor: 12 });
const AT = {
  hall: mk(HALL12.x - HALL12.r + 2, HALL12.z, 1.6),
  song: mk(SONG12.x, SONG12.z, 1.4),
  hanne: mk(HANNE12.x, HANNE12.z, 1.6),
};
/** Reihenfolge der Erinnerungen und ihre Türen (Marker zuerst an der Tür, im Raum am Splitter). */
const MEMS = [
  { k: 'halcyon', t: 'Die Erinnerung an die Halcyon', door: mk(56, 48.4, 1.3) },
  { k: 'home', t: 'Die Erinnerung an Seras Zimmer', door: mk(86.4, 88, 1.3) },
  { k: 'control', t: 'Die Erinnerung an den Kontrollraum', door: mk(48, 86.4, 1.3) },
];

export class Mission12 {
  constructor(game) {
    this.game = game;
    this.state = { title: '', tasks: [], marker: null };
    this.lastTitle = null;
  }

  evaluate() {
    const g = this.game, f = g.flags, p = g.player;
    let title = '', tasks = [], marker = null;
    const left = MEMS.filter((m) => !f[FRAGS12[m.k].flag]);

    if (!f.trig_hallEnter12) {
      title = 'Der Abgrund';
      tasks = [{ t: 'Dem Gang nach Osten folgen', done: !!f.trig_pathEnter12 }];
      marker = AT.hall;
    } else if (left.length) {
      title = 'Die Erinnerungen';
      tasks = [
        ...MEMS.map((m) => ({ t: m.t, done: !!f[FRAGS12[m.k].flag] })),
        { t: 'Im Raum die Lampe ausschalten (F), um die Erinnerung zu sehen', done: false, muted: true },
      ];
      const m = left[0], R = ROOMS12[m.k], inside = p && p.floor === 12 && p.pos.x > R.x0 && p.pos.x < R.x1 + 1 && p.pos.z > R.z0 && p.pos.z < R.z1 + 1;
      marker = inside ? mk(FRAGS12[m.k].x, FRAGS12[m.k].z, 1.1) : m.door;
    } else if (!f.songOpen12) {
      title = 'Die Schwelle';
      tasks = [
        { t: 'Zur Schwelle im Osten der Halle', done: !!f.trig_gateEnter12 },
        { t: 'Das Lied anstimmen', done: false },
      ];
      marker = AT.song;
    } else if (!f.hanneTalk12) {
      title = 'Das Älteste';
      tasks = [
        { t: 'Durch die Schwelle hinabsteigen', done: !!f.trig_deepEnter12 },
        { t: 'Zu Hanne gehen', done: false },
      ];
      marker = AT.hanne;
    } else if (!f.dec_farewell) {
      title = 'Der Abschied';
      tasks = [{ t: 'Mit Hanne sprechen und entscheiden', done: false }];
      marker = AT.hanne;
    } else {
      title = f.ch12Done ? 'Das Ende der Tiefe.' : 'Der Abschied';
      tasks = [{ t: DECISIONS.farewell.options.find((o) => o.id === f.dec_farewell)?.label || '', done: true }];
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
