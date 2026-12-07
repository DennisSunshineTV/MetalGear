// Kapitel 4 · Missionslogik: Ziele in Energieanlage und Kernebene, Reaktorlast, Zielmarkierung über Ebenen und Terminaltexte.
import { CORE_SHAFT, VALVES, RODS } from './layout.js';
import { DECISIONS } from './story.js';
import { SHAFT } from '../ch2/layout.js';
import { TUBE } from '../ch3/layout.js';

const mk = (x, z, floor = 4, y = 1.4) => ({ x, y, z, floor });
const AT = {
  energyDoor: mk(119.5, 74.5, 0),
  booth: mk(124, 57.4, 0),
  shaft0: mk(CORE_SHAFT.x, CORE_SHAFT.z, 0),
  shaft4: mk(CORE_SHAFT.x, CORE_SHAFT.z),
  dosimeter: mk(145.8, 63.4),
  adeyemi: mk(99.6, 65),
  coolDoor: mk(120.5, 79.5),
  coolant: mk(117.4, 90.9),
  rods: mk(116.5, 46.9),
  relayDoor: mk(129.5, 51.5),
  relay: mk(131.2, 47.3),
  core: mk(125.9, 65),
};

/** Stellung eines Ventils (true = offen). */
export const valveOpen = (f, v) => (f['valve_' + v.id] ?? v.start);
/** Fluss je Sektor bei Stabtiefen d. */
export const rodFlux = (d) => RODS.base.map((b, i) => b - 2 * d[i] - d[(i + 4) % 5] - d[(i + 1) % 5]);

export class Mission4 {
  constructor(game) {
    this.game = game;
    this.state = { title: '', tasks: [], marker: null };
    this.lastTitle = null;
  }

  /** Reaktorlast in Prozent, abhängig vom Fortschritt. */
  load() {
    const f = this.game.flags;
    if (f.dec_core) return f.dec_core === 'awake' ? 100 : 0;
    if (f.dec_relay) return 100;
    if (f.rodsSet) return f.rodsPulled ? Math.round(150 + (f.loadCreep || 0)) : 100;
    if (f.coolantOn) return 250;
    return 340;
  }

  valvesRight() { const f = this.game.flags; return VALVES.filter((v) => valveOpen(f, v) === v.want).length; }

  evaluate() {
    const g = this.game, f = g.flags;
    let title = '', tasks = [], marker = null;
    const load = { t: `Reaktorlast: ${this.load()} %`, done: false, muted: true };

    if (!f.coreShaftOpen) {
      if (!f.trig_ringSeen) {
        title = 'Folge der Besatzung zur Energieanlage';
        tasks = [{ t: 'Sektor C, Energieanlage', done: false }, load];
        marker = AT.energyDoor;
      } else {
        title = 'Der Reaktor läuft wieder';
        tasks = [
          { t: 'Leitstand: Reaktorstatus prüfen', done: g.isRead('info_reactor4') },
          { t: 'Kernschacht entriegeln', done: false },
          { t: 'Halte Abstand zur Besatzung', done: false, muted: true },
          load,
        ];
        marker = AT.booth;
      }
    } else if (!f.trig_coreArrive) {
      title = 'Hinab zur Kernebene';
      tasks = [{ t: 'Kernschacht auf der Ostseite der Energieanlage', done: false }, load];
      marker = AT.shaft0;
    } else if (!f.metAdeyemi) {
      title = 'Die Stimme im Schutzraum';
      tasks = [
        { t: 'Dosimeter aus dem Spind am Schacht', done: g.hasItem('dosimeter') },
        { t: 'Schutzraum auf der Westseite des Rings', done: false },
        load,
      ];
      marker = g.hasItem('dosimeter') ? AT.adeyemi : AT.dosimeter;
    } else if (!f.coolantOn) {
      title = 'Kühlung wiederherstellen';
      const read = g.isRead('info_coolant');
      tasks = [
        { t: 'Kühlmittelhalle: Schema an der Pumpensteuerung lesen', done: read },
        { t: 'Ventile nach dem Schema stellen', done: false },
        { t: 'Pumpen anfahren', done: false },
        load,
      ];
      if (!read || this.valvesRight() === VALVES.length) marker = AT.coolant;
      else marker = this.closest(VALVES.filter((v) => valveOpen(f, v) !== v.want).map((v) => mk(v.x, v.z)));
    } else if (!f.rodsSet) {
      title = 'Steuerstäbe einfahren';
      tasks = [{ t: 'Kühlkreislauf läuft', done: true }, { t: 'Stabantrieb im Norden: Stäbe von Hand fahren', done: false }, load];
      marker = AT.rods;
    } else if (!f.dec_relay) {
      title = 'Der Fernzugriff';
      tasks = [
        { t: 'Steuerstäbe eingefahren', done: true },
        { t: f.relayOpen ? 'Raum hinter dem Stabantrieb untersuchen' : 'Adeyemi entriegelt den Raum hinter dem Stabantrieb …', done: false, muted: !f.relayOpen },
        { t: 'Über das Relais entscheiden', done: false, muted: !f.relayOpen },
        load,
      ];
      marker = f.relayOpen ? (f.trig_relayEnter ? AT.relay : AT.relayDoor) : AT.relayDoor;
    } else if (!f.dec_core) {
      title = 'Leitung K';
      tasks = [
        { t: 'Fernzugriff beendet', done: true },
        { t: 'Kernkammer: Einspeiseprotokoll lesen', done: g.isRead('log_feedLine') },
        { t: 'Über den Reaktor entscheiden', done: false },
        load,
      ];
      marker = AT.core;
    } else {
      title = f.ch4Done ? 'Die Station hat es gefüttert.' : 'Der Reaktor schweigt';
      tasks = [load];
    }

    const p = g.player;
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
    if (from === 4) return AT.shaft4;
    if (from === 3) return mk(TUBE.x + 1.55, TUBE.z + 1.55, 3);
    if (from === 2) return mk(SHAFT.x, SHAFT.z, 2);
    if (from === 1) return mk(144, 59, 1);
    return to === 4 ? AT.shaft0 : null;
  }

  closest(list) {
    const p = this.game.player;
    if (!list.length) return null;
    if (!p) return list[0];
    let best = null, bd = Infinity;
    for (const m of list) {
      const d = m.floor === p.floor ? Math.hypot(m.x - p.pos.x, m.z - p.pos.z) : 999;
      if (d < bd) { bd = d; best = m; }
    }
    return best;
  }

  dynamicText(id) {
    const g = this.game, f = g.flags;
    const row = (a, b) => `${a} ${'.'.repeat(Math.max(2, 28 - a.length))} ${b}`;
    const load = this.load();
    if (id === 'info_reactor4') {
      return ['REAKTOR NEREID-9 · STATUS', '', row('Reaktorlast', `${load} %`), row('Kühlmittelpumpen', f.coolantOn ? 'EIN (vor Ort)' : 'AUS (Fernbefehl)'),
        row('Steuerstäbe', f.dec_relay ? 'Handstellung' : f.rodsSet && !f.rodsPulled ? 'Handstellung' : 'AUSGEFAHREN (Fernbefehl)'), row('Notabschaltung', f.dec_relay ? 'frei' : 'GESPERRT (Fernbefehl)'),
        row('Fernzugriff', f.dec_relay ? 'beendet' : 'AKTIV · Relais 3'), '', row('Kernschacht', f.coreShaftOpen ? 'entriegelt' : 'verriegelt'), '',
        f.coreShaftOpen ? 'Handbedienung nur auf der Kernebene.' : 'Von hier aus ist keine Handbedienung möglich.\nKernebene über den Kernschacht erreichbar.'].join('\n');
    }
    if (id === 'act_coreShaft') return f.coreShaftOpen ? 'Kernschacht entriegelt. Zugang auf der Ostseite der Halle.' : 'Der Kernschacht führt zur Kernebene, 26 m unter der Energieanlage.\n\n[Kernschacht entriegeln] gibt den Schacht frei.';
    if (id === 'info_coolant') {
      const st = (v) => (valveOpen(f, v) ? 'OFFEN' : 'zu');
      const W = 44, seg = (l, r, end) => l + '═'.repeat(Math.max(1, W - l.length - r.length)) + r + end;
      return ['KÜHLKREISLAUF K · SCHEMA', '',
        seg(' TANK ══P1/P2══╦══[V1]', ' Ring A ══', '╗'),
        '      ║        ║'.padEnd(W) + '╠══ KERN',
        seg('      ║        ╠══[V2]══╳', ' Ring B ══', '╣'),
        '      ║        ║        ╳ Bruch Leitung B'.padEnd(W) + '║',
        seg('      ║        ╚══[V3]══ Umgehung', ' Ring B ══', '╝'),
        '      ╚══[V4]══ Ablass ══ Meer',
        '',
        ...VALVES.map((v) => row(`${v.n} ${v.name}`, st(v))), '',
        row('Pumpen P1/P2', f.coolantOn ? 'LAUFEN' : 'aus'),
        row('Kerntemperatur', f.coolantOn ? '412 °C' : '1.180 °C, steigend'), '',
        f.coolantOn ? 'Kreislauf geschlossen.' : 'Bedingung: Ring A und Ring B versorgt, kein Fluss durch den Bruch, Tank geschlossen.'].join('\n');
    }
    if (id === 'info_rods') {
      const d = f.rodsSet && (!f.rodsPulled || f.dec_relay) ? f.rodsD || [3, 2, 1, 2, 4] : [0, 0, 1, 0, 0];
      const fl = rodFlux(d);
      return ['STEUERSTÄBE · HANDBETRIEB', '', ...RODS.names.map((n, i) => row(`Stab ${n}`, `Stufe ${d[i]} / ${RODS.max}${RODS.fixed[i] != null ? ' (verkeilt)' : ''}  · Fluss ${fl[i]}`)), '',
        row('Grünes Band je Sektor', `${RODS.band[0]} bis ${RODS.band[1]}`), row('Reaktorlast', `${load} %`), '',
        f.coolantOn ? (f.rodsSet ? 'Handstellung gespeichert.' : '[Stäbe von Hand fahren] öffnet die Steuerung.') : 'Interlock: kein Kühlmitteldruck.'].join('\n');
    }
    if (id === 'act_relay') {
      const d = f.dec_relay;
      if (d) return `Entscheidung getroffen: ${DECISIONS.relay.options.find((o) => o.id === d)?.label}.`;
      if (!g.isRead('log_phase3')) return 'Lies zuerst die Direktive PHASE-3.';
      return 'Relais 3 zieht die Steuerstäbe weiter heraus.\nReaktorlast: ' + load + ' %, steigend.\n\n[Entscheiden] öffnet die Auswahl.';
    }
    if (id === 'act_core') {
      const d = f.dec_core;
      if (d) return `Entscheidung getroffen: ${DECISIONS.core.options.find((o) => o.id === d)?.label}.`;
      if (!g.isRead('log_feedLine')) return 'Lies zuerst das Einspeiseprotokoll von Leitung K.';
      return 'Reaktorlast 100 %. Leitung K nimmt 38 % davon auf.\n\n[Entscheiden] öffnet die Auswahl.';
    }
    return '';
  }

  actionEnabled(actionId) {
    const g = this.game, f = g.flags;
    if (actionId === 'coreShaft') return !f.coreShaftOpen;
    if (actionId === 'pumps') return !f.coolantOn;
    if (actionId === 'rods') return !!f.coolantOn && !f.rodsSet;
    if (actionId === 'decideRelay') return g.isRead('log_phase3') && !f.dec_relay;
    if (actionId === 'decideCore') return g.isRead('log_feedLine') && !f.dec_core;
    return true;
  }
}
