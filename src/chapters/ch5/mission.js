// Kapitel 5 · Missionslogik: Ziele in Resonanzhöhle und Tiefen Höhlen, Zielmarkierung über Ebenen und Terminaltexte.
import { CAGE, AIR, RESON, CHARGES, BADGE, CANAL } from './layout.js';
import { DECISIONS } from './story.js';
import { LIFT } from '../ch1/layout.js';
import { SHAFT } from '../ch2/layout.js';
import { TUBE } from '../ch3/layout.js';
import { CORE_SHAFT } from '../ch4/layout.js';

const mk = (x, z, floor = 5, y = 1.4) => ({ x, y, z, floor });
const AT = {
  formation: mk(66.5, 37.5, 1),
  badge: mk(BADGE.x, BADGE.z, 1, 0.4),
  curtain: mk(72.2, 22.2, 1),
  cage1: mk(CAGE.panel.x, CAGE.panel.z, 1),
  cage5: mk(CAGE.panel.x, CAGE.panel.z),
  camp: mk(79.2, 16.4, 5, 1.2),
  flares: mk(80.2, 14.6, 5, 1),
  garden: mk(66, 33),
  canal: mk(78, 45.8),
  air: mk(AIR.x - 1.3, AIR.z + 0.9),
  forest: mk(110, 71),
  gate: mk(RESON.x + 1, RESON.z, 5, 1.2),
  hall: mk(119.5, 104),
  charges: mk(CHARGES.x, CHARGES.z, 5, 1.2),
};

export class Mission5 {
  constructor(game) {
    this.game = game;
    this.state = { title: '', tasks: [], marker: null };
    this.lastTitle = null;
  }

  evaluate() {
    const g = this.game, f = g.flags;
    let title = '', tasks = [], marker = null;
    const badge = g.hasItem('badge') || !!f.cageCalled;

    if (!f.cageReady && !f.trig_deepArrive) {
      if (!f.trig_resonance5) {
        title = 'Den Spuren folgen';
        tasks = [{ t: 'Durch die Höhle zur Resonanzhöhle', done: false }, { t: 'Leuchtfackeln im Bohrposten', done: !!f.picked_flares1, muted: true }];
        marker = AT.formation;
      } else if (!badge || !f.trig_curtainSeen) {
        title = 'Hinter der Formation';
        tasks = [
          { t: 'Adeyemis Plakette an der Formation', done: badge },
          { t: 'Den Spuren durch den zerbrochenen Vorhang folgen', done: !!f.trig_curtainSeen },
        ];
        marker = !badge ? AT.badge : AT.curtain;
      } else {
        title = 'Der Förderkorb';
        tasks = [
          { t: 'Förderkorb mit der Plakette rufen', done: !!f.cageCalled },
          { t: f.cageCalled ? 'Durchhalten, bis der Korb oben ist' : 'Die Warnleuchte lockt Driftlinge an', done: false, muted: !f.cageCalled },
        ];
        marker = AT.cage1;
      }
    } else if (!f.trig_deepArrive) {
      title = 'Hinab in die Tiefe';
      tasks = [{ t: 'Mit dem Förderkorb hinunterfahren', done: false }];
      marker = AT.cage1;
    } else if (!f.trig_gardenEnter) {
      title = 'Das Lager der Expedition';
      tasks = [
        { t: 'Castells Notizbuch lesen', done: g.isRead('note_castellCamp') },
        { t: 'Leuchtfackeln aus der Kiste', done: !!f.picked_flares5 },
        { t: 'Nach Süden in den Quallengarten', done: false },
      ];
      marker = !g.isRead('note_castellCamp') ? AT.camp : !f.picked_flares5 ? AT.flares : AT.garden;
    } else if (!f.trig_canalEnter) {
      title = 'Der Quallengarten';
      tasks = [{ t: 'Durch den Garten zum Kanal im Osten', done: false }, { t: 'G: Fackel werfen lenkt Driftlinge ab', done: false, muted: true }];
      marker = AT.canal;
    } else if (!f.trig_airEnter) {
      title = 'Gegen die Strömung';
      tasks = [{ t: 'Den Kanal nach Osten durchqueren', done: false }, { t: 'In den Nischen vor dem Sog schützen', done: false, muted: true }];
      marker = AT.air;
    } else if (!f.dec_ohara) {
      title = 'Die Luftglocke';
      tasks = [{ t: 'Mit Dr. Ohara sprechen', done: !!f.metOhara }, { t: 'Über Ohara entscheiden', done: false, muted: !f.metOhara }];
      marker = AT.air;
    } else if (!f.trig_gateEnter) {
      title = 'Der Kristallwald';
      tasks = [{ t: 'Durch den Kristallwald nach Süden', done: false }, { t: 'Brandt und Castell gehen Wache', done: false, muted: true }];
      marker = f.trig_forestEnter ? AT.gate : AT.forest;
    } else if (!f.membraneOpen) {
      title = 'Die Membran';
      tasks = [{ t: 'Kristallorgel: die sieben Töne nachspielen', done: false }];
      marker = AT.gate;
    } else if (!f.trig_hallEnter) {
      title = 'Die Kathedrale';
      tasks = [{ t: 'Durch die zerbrochene Membran', done: true }, { t: 'Die Kathedrale betreten', done: false }];
      marker = AT.hall;
    } else if (!f.dec_gate) {
      title = 'Der Chor';
      tasks = [
        { t: 'Castells Zündpult lesen', done: g.isRead('log_castellCharges') },
        { t: 'Über die Pforte entscheiden', done: false },
        { t: 'Sauerstoff: Station an der Ostwand', done: false, muted: true },
      ];
      marker = AT.charges;
    } else {
      title = f.ch5Done ? 'Sie singen für etwas.' : 'Die Pforte';
      tasks = [{ t: 'Pforte: ' + (DECISIONS.gate.options.find((o) => o.id === f.dec_gate)?.label || ''), done: true }];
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
    if (from === 5) return AT.cage5;
    if (from === 1) return to === 5 ? AT.cage1 : mk(LIFT.x, LIFT.z, 1);
    if (from === 0) return mk(LIFT.x, LIFT.z, 0);
    if (from === 2) return mk(SHAFT.x, SHAFT.z, 2);
    if (from === 3) return mk(TUBE.x + 1.55, TUBE.z + 1.55, 3);
    if (from === 4) return mk(CORE_SHAFT.x, CORE_SHAFT.z, 4);
    return null;
  }

  dynamicText(id) {
    const f = this.game.flags;
    if (id === 'act_gate') {
      const d = f.dec_gate;
      if (d) return `Entscheidung getroffen: ${DECISIONS.gate.options.find((o) => o.id === d)?.label}.`;
      if (!this.game.isRead('log_castellCharges')) return 'Lies zuerst den Ladungsplan.';
      return 'Zünder SCHARF. Verzögerung 20 s.\nVor der Pforte: 31 Zugangssignaturen.\n\n[Entscheiden] öffnet die Auswahl.';
    }
    return '';
  }

  actionEnabled(actionId) {
    const g = this.game, f = g.flags;
    if (actionId === 'decideGate') return g.isRead('log_castellCharges') && !f.dec_gate;
    return true;
  }
}

