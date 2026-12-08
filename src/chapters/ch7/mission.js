// Kapitel 7 · Missionslogik: Glasfaser, Schacht 0, Labor Null, Akte 32, Dr. Keller, Synthesehalle und Synthese 32; Zielmarkierung über Ebenen.
import { SHAFT0, TANK, KELLER, NUTRIENT } from './layout.js';
import { DECISIONS } from './story.js';
import { LIFT } from '../ch1/layout.js';
import { SHAFT } from '../ch2/layout.js';
import { TUBE } from '../ch3/layout.js';
import { CORE_SHAFT } from '../ch4/layout.js';
import { CAGE } from '../ch5/layout.js';
import { MAST } from '../ch6/layout.js';

const mk = (x, z, floor = 0, y = 1.4) => ({ x, y, z, floor });
const AT = {
  control: mk(80, 61.4),
  secDoor: mk(64.2, 89),
  shaftDoor: mk(50.2, 85),
  shaft0: mk(SHAFT0.panel.x, SHAFT0.panel.z),
  shaft7: mk(SHAFT0.panel.x, SHAFT0.panel.z, 7),
  decon: mk(45, 105.2, 7),
  controlDoor: mk(56, 107.2, 7),
  keller: mk(KELLER.x, KELLER.z, 7, 1.5),
  archiveDoor: mk(36, 107.2, 7),
  archive: mk(32.4, 101.5, 7, 1.2),
  synthDoor: mk(73.2, 109, 7),
  tank: mk(TANK.x, TANK.z + 1.6, 7, 1.6),
  tankCtl: mk(TANK.x, 111.8, 7, 1.2),
};

export class Mission7 {
  constructor(game) {
    this.game = game;
    this.state = { title: '', tasks: [], marker: null };
    this.lastTitle = null;
  }

  evaluate() {
    const g = this.game, f = g.flags;
    let title = '', tasks = [], marker = null;

    if (!g.isRead('log_fiber')) {
      title = 'Die Glasfaser';
      tasks = [{ t: 'Trasse von Relais 1 am Kontrollterminal prüfen', done: false }];
      marker = AT.control;
    } else if (!f.shaft0Open) {
      title = 'Schacht 0';
      tasks = [
        { t: 'Zur Sicherheitszentrale', done: !!f.trig_secEnter7 },
        { t: 'Die Tür in der Westwand untersuchen', done: false },
      ];
      marker = f.trig_secEnter7 ? AT.shaftDoor : AT.secDoor;
    } else if (!f.trig_lab0Arrive) {
      title = 'Schacht 0';
      tasks = [{ t: 'Mit dem Lift hinunter nach Labor Null', done: false }];
      marker = AT.shaft0;
    } else if (!f.metKeller) {
      title = 'Labor Null';
      tasks = [
        { t: 'Durch die Dekontamination (Gitter im Takt)', done: !!f.trig_hallEnter },
        { t: 'Den Leitstand finden', done: !!f.kellerOpen },
        { t: 'Kameras sehen dich. Q: Lichtimpuls blendet sie', done: false, muted: true },
      ];
      marker = !f.trig_hallEnter ? AT.decon : f.kellerOpen ? AT.keller : AT.controlDoor;
    } else if (!g.isRead('log_p32')) {
      title = 'Die Akte';
      tasks = [
        { t: 'Kellers Karte', done: !!f.kellerCard },
        { t: 'Im Archiv Akte 32 lesen', done: false },
        { t: 'Zelle 32 im Probandenflur', done: !!f.trig_cell32, muted: true },
      ];
      marker = !f.kellerCard ? AT.keller : f.trig_archiveEnter ? AT.archive : AT.archiveDoor;
    } else if (!f.dec_keller) {
      title = 'Dr. Keller';
      tasks = [{ t: 'Zurück zu Keller: über ihn entscheiden', done: false }];
      marker = AT.keller;
    } else if (!f.trig_synthEnter) {
      title = 'Die Synthesehalle';
      tasks = [
        { t: 'Hallentor entriegelt', done: !!f.synthOpen },
        { t: 'Die Synthesehalle betreten', done: false },
        { t: 'Abbilder hören dich. Lichtimpuls lässt sie erstarren', done: false, muted: true },
      ];
      marker = AT.synthDoor;
    } else if (!f.nutrientSolved) {
      title = 'Synthese 32';
      tasks = [
        { t: 'Den Tank untersuchen', done: !!f.saidTankLook },
        { t: `Nährlösung auf genau ${NUTRIENT.goal} Einheiten absenken`, done: false },
      ];
      marker = f.saidTankLook ? AT.tankCtl : AT.tank;
    } else if (!f.dec_mirror) {
      title = 'Synthese 32';
      tasks = [{ t: 'Über Synthese 32 entscheiden', done: false }];
      marker = AT.tankCtl;
    } else {
      title = f.ch7Done ? 'Es hat nach mir gefragt.' : 'Synthese 32';
      tasks = [{ t: 'Synthese 32: ' + (DECISIONS.mirror.options.find((o) => o.id === f.dec_mirror)?.label || ''), done: true }];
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
    if (from === 7) return AT.shaft7;
    if (from === 6) return mk(MAST.panel.x, MAST.panel.z, 6);
    if (from === 0) return to === 7 ? AT.shaft0 : mk(LIFT.x, LIFT.z, 0);
    if (from === 1) return mk(LIFT.x, LIFT.z, 1);
    if (from === 5) return mk(CAGE.panel.x, CAGE.panel.z, 5);
    if (from === 2) return mk(SHAFT.x, SHAFT.z, 2);
    if (from === 3) return mk(TUBE.x + 1.55, TUBE.z + 1.55, 3);
    if (from === 4) return mk(CORE_SHAFT.x, CORE_SHAFT.z, 4);
    return null;
  }

  dynamicText(id) {
    const g = this.game, f = g.flags;
    if (id === 'act_nutrient') {
      if (f.nutrientSolved) return `TANK 1 · ${NUTRIENT.goal} EINHEITEN\n\nKopf frei, Körper in Lösung.\nAtemreflex Synthese 32: vorhanden.`;
      return `TANK 1 · NÄHRLÖSUNG ${NUTRIENT.start[0]} EINHEITEN\nPuffer A: ${NUTRIENT.caps[1]} Einheiten Fassung · Puffer B: ${NUTRIENT.caps[2]} Einheiten Fassung\n\nZiel: genau ${NUTRIENT.goal} Einheiten im Tank. Kein Abfluss.\n\n[Pumpen starten] öffnet die Pumpensteuerung.`;
    }
    if (id === 'act_mirror') {
      const d = f.dec_mirror;
      if (d) return `Entscheidung getroffen: ${DECISIONS.mirror.options.find((o) => o.id === d)?.label}.`;
      if (!f.nutrientSolved) return 'SYNTHESE 32 · RUHEZUSTAND\n\nNährlösung: 8 Einheiten. Kein Zugriff, solange der Tank voll ist.';
      return 'SYNTHESE 32 · WACH\nAtmung spontan · Puls 49 · Blick fixiert auf Besucherin\n\n[Entscheiden] öffnet die Auswahl.';
    }
    return '';
  }

  actionEnabled(actionId) {
    const f = this.game.flags;
    if (actionId === 'nutrient') return !!f.trig_synthEnter && !f.nutrientSolved;
    if (actionId === 'decideMirror') return !!f.nutrientSolved && !f.dec_mirror;
    return true;
  }
}
