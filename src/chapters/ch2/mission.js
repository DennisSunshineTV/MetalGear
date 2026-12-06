// Kapitel 2 · Missionslogik: Ziele im Unterdeck, Zielmarkierung und dynamische Terminaltexte.
import { SHAFT, POOL } from './layout.js';
import { DECISIONS } from './story.js';

const mk = (x, z, floor = 2, y = 1.4) => ({ x, y, z, floor });
const START = [0, 6, 4, 3];

export class Mission2 {
  constructor(game) {
    this.game = game;
    this.state = { title: '', tasks: [], marker: null };
    this.lastTitle = null;
  }

  decided(id) { return !!this.game.flags['dec_' + id]; }

  evaluate() {
    const g = this.game, f = g.flags, has = (i) => g.hasItem(i);
    let title = '', tasks = [], marker = null;
    const cand = [];

    if (!f.deckVisited) {
      title = 'Steig durch den Wartungsschacht ins Unterdeck';
      tasks = [{ t: 'Schacht neben der Säule im Kontrollraum', done: false }];
      marker = mk(SHAFT.x, SHAFT.z, 0);
    } else if (!(f.deckPressure && this.decided('archive') && this.decided('biofilm'))) {
      title = 'Untersuche das Unterdeck';
      // Druck
      if (f.deckPressure) tasks.push({ t: 'Druckausgleich hergestellt', done: true });
      else if (!f.breachSealed && !f.ballastVisited) {
        tasks.push({ t: has('sealant') ? 'Dichte den Rumpfriss im Ostgang ab (oder lauf schnell durch)' : 'Ballastkontrolle im Osten: Der Ostgang ist undicht', done: false });
        cand.push(has('sealant') ? mk(107.5, 68) : mk(126, 74));
      } else {
        tasks.push({ t: 'Stelle in der Ballastkontrolle den Druckausgleich her', done: false });
        cand.push(mk(127.6, 75.6));
      }
      // Archiv
      if (this.decided('archive')) tasks.push({ t: 'Datenarchiv ausgewertet', done: true });
      else if (!f.term_archive) {
        tasks.push({ t: f.mila || f.read_note_mila || g.isRead('log_wrenCode') ? 'Datenarchiv: PIN aus Milas Zeichnung (von links nach rechts)' : 'Das Datenarchiv ist gesperrt: Finde die PIN (Mannschaftsquartiere?)', done: false });
        cand.push(f.read_note_mila ? mk(76, 58.4) : mk(57.2, 60.6));
      } else {
        tasks.push({ t: 'Lies das Archiv und entscheide, was mit den Daten geschieht', done: false });
        cand.push(mk(76, 58.4));
      }
      // Hydroponik
      if (this.decided('biofilm')) tasks.push({ t: 'Biofilm: Entscheidung getroffen', done: true });
      else if (!f.deckPower) tasks.push({ t: 'Hydroponik: Steuerung ohne Strom (erst Druckausgleich)', done: false, muted: true });
      else {
        tasks.push({ t: 'Hydroponik: Woher kommt der Biofilm?', done: false });
        cand.push(mk(66, 84.6));
      }
      marker = this.closest(cand);
    } else if (!f.ch2Done) {
      title = 'Geh zum Mondbecken';
      tasks = [{ t: 'Südgang, durch das Druckschott', done: f.moonpoolVisited }, { t: 'Starte das Sonar an der Dockkontrolle', done: false }];
      marker = f.moonpoolVisited ? mk(86.6, 93.6) : mk(87, 88);
    } else {
      title = 'Sie kommen zurück.';
    }

    const p = g.player;
    if (marker && p && marker.floor !== p.floor) {
      // Andere Ebene: zum Wartungsschacht leiten, aus den Höhlen zuerst zum Lastenlift
      marker = p.floor === 1 ? { x: 144, y: 1.4, z: 59, floor: 1 } : mk(SHAFT.x, SHAFT.z, p.floor);
    }
    this.state = { title, tasks, marker };
    if (title !== this.lastTitle) {
      if (this.lastTitle !== null && g.ui) g.ui.objectiveToast(title);
      this.lastTitle = title;
    }
    return this.state;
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

  /** Ballast-Ausgangswerte (Sollwert 5). */
  ballastStart() { return START.slice(1); }

  dynamicText(id) {
    const g = this.game, f = g.flags;
    const row = (a, b) => `${a} ${'.'.repeat(Math.max(2, 24 - a.length))} ${b}`;
    if (id === 'info_roster') {
      const names = ['Lindqvist', 'Ferreira', 'Castell', 'Adeyemi', 'Ohara', 'Wren', 'Okafor', 'Brandt', 'Mbeki', 'Larsen'];
      return ['ZUGANGSSIGNATUREN · LIVE', '', ...names.map((n, i) => row(n, `aktiv · Tiefe ${3380 + ((i * 37) % 90)} m`)), '', '… und 24 weitere. Alle aktiv. Alle unterhalb der Station.', '', 'Letzte Bewegung: vor 7,3 Sekunden.'].join('\n');
    }
    if (id === 'act_archive') {
      const d = f.dec_archive;
      if (!g.isRead('log_nx7')) return 'Lies zuerst den Eintrag „Projekt NX-7“.';
      return d ? `Entscheidung getroffen: ${DECISIONS.archive.options.find((o) => o.id === d)?.label}.` : 'Das Archiv wartet auf deine Anweisung.\n\n[Entscheiden] öffnet die Auswahl.';
    }
    if (id === 'info_hydro') {
      const d = f.dec_biofilm;
      return ['HYDROPONIK · STATUS', '', row('Nährlösung', 'kontaminiert'), row('Bewuchs (Biofilm)', d === 'contain' ? '0 % (sterilisiert)' : d === 'awake' ? '61 %, wachsend' : '38 %, wachsend'), row('Pulsfrequenz', '7,3 s'), row('Wachstumsrichtung', 'Mondbecken → Station'), '', 'Leitfähigkeit des Belags steigt mit jedem Puls.'].join('\n');
    }
    if (id === 'act_hydro') {
      const d = f.dec_biofilm;
      return d ? `Maßnahme festgelegt: ${DECISIONS.biofilm.options.find((o) => o.id === d)?.label}.` : 'Wähle eine Maßnahme für den Biofilm.\n\n[Entscheiden] öffnet die Auswahl.';
    }
    if (id === 'info_ballast') {
      return ['DRUCKREGELUNG · UNTERDECK', '', row('Druckdifferenz Mondbecken', f.deckPressure ? '0,0 bar' : '2,4 bar'), row('Ballast T1/T2/T3', f.deckPressure ? '5 / 5 / 5' : START.slice(1).join(' / ')), row('Sollwert', '5 / 5 / 5'), row('Versorgung Unterdeck', f.deckPressure ? 'AKTIV' : 'GETRENNT'), '', f.deckPressure ? 'Druckausgleich abgeschlossen.' : 'Ventile manuell verstellt. Ausgleich erforderlich.'].join('\n');
    }
    if (id === 'act_sonar') {
      if (!(f.deckPressure && f.dec_archive && f.dec_biofilm)) return 'Sonar gesperrt: Systeme des Unterdecks nicht vollständig geprüft.';
      return f.ch2Done ? 'Kontakte: 34. Richtung: aufwärts.' : 'Sonar bereit.';
    }
    return '';
  }

  actionEnabled(actionId) {
    const f = this.game.flags;
    if (actionId === 'decide1') return this.game.isRead('log_nx7') && !f.dec_archive;
    if (actionId === 'decide2') return !f.dec_biofilm;
    if (actionId === 'ballast') return !f.deckPressure;
    if (actionId === 'sonar') return !!(f.deckPressure && f.dec_archive && f.dec_biofilm && !f.ch2Done);
    return true;
  }
}

export { POOL };
