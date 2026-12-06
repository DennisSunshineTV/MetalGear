// Kapitel 1 · Missionslogik: aktuelles Ziel, Teilaufgaben, Zielmarkierung und dynamische Terminaltexte.
import { LIFT } from './layout.js';

const mk = (x, z, floor = 0, y = 1.4) => ({ x, y, z, floor });

export class Mission {
  constructor(game) {
    this.game = game;
    this.state = { title: '', tasks: [], marker: null };
    this.lastTitle = null;
  }

  fragments() {
    const f = this.game.flags;
    return (f.frag1 ? 1 : 0) + (f.frag2 ? 1 : 0) + (f.frag3 ? 1 : 0);
  }

  evaluate() {
    const g = this.game, f = g.flags, has = (i) => g.hasItem(i);
    let title = '', tasks = [], marker = null;
    const n = this.fragments();

    if (!f.enteredStation) {
      if (!f.airlockNear && !f.airlockPowered) {
        title = 'Erreiche die Hauptschleuse von Nereid-9';
        marker = mk(80, 104);
      } else if (!f.airlockPowered) {
        title = 'Versorge die Schleuse mit Energie';
        const cell = has('energycell');
        tasks = [
          { t: 'Finde eine Energiezelle beim Versorgungsschlitten (West)', done: cell },
          { t: 'Setze sie in den Notstromverteiler an der Ostseite ein', done: false },
        ];
        marker = cell ? mk(85.0, 98.6) : mk(54.6, 113.8, 0, 0.6);
      } else {
        title = 'Betritt die Station durch die Schleuse';
        tasks = [{ t: 'In der Schleuse: Schleuse zyklieren', done: false }];
        marker = g.player && g.inRect(g.player.pos, 77, 96, 83, 102) ? mk(78.3, 98.6) : mk(79.9, 103.6);
      }
    } else if (!f.readInfo) {
      title = 'Untersuche das Terminal am Empfang';
      marker = mk(80, 89.4);
    } else if (n < 3) {
      title = `Finde die drei Datenfragmente (${n}/3)`;
      const cand = [];
      // Labor
      if (f.frag1) tasks.push({ t: 'Fragment 01 · Labor gesichert', done: true });
      else if (!has('keycardB') && !f.door_labCorr) {
        if (!f.door_security) {
          let m;
          if (!f.codeHint) m = mk(95.4, 87.9);
          else if (!f['read_note_plaque']) m = mk(74.5, 92.9);
          else m = mk(64.4, 88.9);
          tasks.push({ t: f.codeHint ? 'Code der Sicherheitszentrale: Wann ging die Station in Betrieb?' : 'Finde den Code der Sicherheitszentrale (Forschungsbüros?)', done: false });
          cand.push(m);
        } else {
          tasks.push({ t: 'Nimm die Zugangskarte aus der Sicherheitszentrale', done: false });
          cand.push(mk(59.3, 86.2, 0, 1));
        }
      } else {
        tasks.push({ t: 'Lade Fragment 01 im Labor herunter (Signalanalyse)', done: false });
        cand.push(mk(35, 93.1));
      }
      // Energie
      if (f.frag2 && f.mainPower) tasks.push({ t: 'Fragment 02 · Energieanlage gesichert', done: true });
      else if (!f.door_energy) {
        if (!has('repairtool')) {
          tasks.push({ t: 'Die Tür zur Energieanlage klemmt: Finde ein Werkzeug', done: false });
          cand.push(f.triedEnergyDoor ? mk(111.9, 88.6) : mk(118.9, 75.5));
        } else {
          tasks.push({ t: 'Repariere die Tür zur Energieanlage', done: false });
          cand.push(mk(118.9, 75.5));
        }
      } else if (!f.auxPower) {
        tasks.push({ t: 'Starte den Hilfsgenerator in der richtigen Reihenfolge', done: false });
        cand.push(f['read_note_checklist'] ? mk(127.6, 81.2) : mk(125.6, 58.6));
      } else if (!f.frag2) {
        tasks.push({ t: 'Lies Fragment 02 an der Leitstand-Konsole', done: false });
        cand.push(mk(124, 57.9));
      } else {
        tasks.push({ t: 'Schalte den Verteilerkasten in der Pumpenhalle neu', done: false });
        cand.push(mk(142, 95.5));
      }
      // Personal
      if (f.frag3) tasks.push({ t: 'Fragment 03 · Personalsystem gesichert', done: true });
      else if (!f.mainPower) tasks.push({ t: f.frag2 ? 'Personalsystem: Bohrposten T (Hauptenergie nötig)' : 'Fragment 03 · Standort unbekannt', done: false, muted: true });
      else if (!f.cavesVisited) {
        tasks.push({ t: 'Fahre mit dem Lastenlift zum Bohrposten T', done: false });
        cand.push(mk(LIFT.x, LIFT.z));
      } else if (!f.fieldPowered) {
        if (!has('energycell')) {
          tasks.push({ t: 'Hol die Ersatz-Energiezelle aus dem Bohrposten', done: false });
          cand.push(mk(133.6, 65.9, 1, 1));
        } else {
          tasks.push({ t: 'Bring die Energiezelle zur Feldstation in der Resonanzhöhle', done: false });
          cand.push(mk(75.4, 47.5, 1));
        }
      } else {
        tasks.push({ t: 'Lade Fragment 03 an der Feldstation herunter', done: false });
        cand.push(mk(75.4, 47.5, 1));
      }
      marker = this.closest(cand);
    } else if (!f.signalSolved) {
      title = 'Bring die Fragmente zum Kontrollterminal';
      tasks = [{ t: 'Zentraler Kontrollraum, nördlich des Empfangs', done: false }];
      marker = mk(80, 62.9);
    } else {
      title = 'Das Signal antwortet.';
    }

    if (marker && g.player && marker.floor !== g.player.floor) marker = mk(LIFT.x, LIFT.z, g.player.floor);
    this.state = { title, tasks, marker, n };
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
      const sameFloor = m.floor === p.floor;
      const d = sameFloor ? Math.hypot(m.x - p.pos.x, m.z - p.pos.z) : Math.hypot(LIFT.x - p.pos.x, LIFT.z - p.pos.z) + 60;
      if (d < bd) { bd = d; best = m; }
    }
    return best;
  }

  dynamicText(id) {
    const f = this.game.flags;
    if (id === 'info_plant') {
      const row = (a, b) => `${a} ${'.'.repeat(Math.max(2, 20 - a.length))} ${b}`;
      return ['ANLAGENSTATUS · SEKTOR C', '',
        row('Hilfsgenerator', f.auxPower ? 'LÄUFT' : 'AUS'),
        row('Hauptreaktor', 'AUS (manuell)'),
        row('Verteilung', f.mainPower ? 'OK' : 'FEHLER · Pumpenhalle'),
        row('Lastenlift', f.mainPower ? 'BEREIT' : 'KEINE ENERGIE'),
        row('Kontrollraum', f.mainPower ? 'ENTRIEGELT' : 'KEINE ENERGIE')].join('\n');
    }
    if (id === 'ctl_core') {
      const st = (k) => (f[k] ? 'GESICHERT' : 'FEHLT');
      const n = this.fragments();
      return ['KONTROLLTERMINAL · DATENKERN', '',
        `Fragment 01 · Logbuch ...... ${st('frag1')}`,
        `Fragment 02 · Energie ...... ${st('frag2')}`,
        `Fragment 03 · Personal ..... ${st('frag3')}`, '',
        n === 3 ? 'Alle Fragmente vorhanden. Das Signal kann rekonstruiert werden.' : `Zusammenführung nicht möglich (${n}/3).`].join('\n');
    }
    return '';
  }

  actionEnabled(actionId) {
    if (actionId === 'reconstruct') return this.fragments() === 3 && !this.game.flags.signalSolved;
    return true;
  }
}
