// Kapitel 9 · Missionslogik: Kapselakku, Windenhaus, Abstieg, Grabensohle, Tiefenlager, Bojenleitung und Schlund; Zielmarkierung über Ebenen.
import { SLED, WINCH, CAPSULE9, STEG, HEAT9, CONSOLE9, RIM } from './layout.js';
import { DECISIONS } from './story.js';
import { LIFT } from '../ch1/layout.js';
import { SHAFT } from '../ch2/layout.js';
import { TUBE } from '../ch3/layout.js';
import { CORE_SHAFT } from '../ch4/layout.js';
import { CAGE } from '../ch5/layout.js';
import { MAST } from '../ch6/layout.js';
import { SHAFT0 } from '../ch7/layout.js';
import { RISER } from '../ch8/layout.js';

const mk = (x, z, floor = 0, y = 1.4) => ({ x, y, z, floor });
const AT = {
  capsule: mk(CAPSULE9.x, CAPSULE9.z - 2.2, 0, 1.6),
  hutDoor: mk(29.5, 123.5, 0),
  winch: mk(WINCH.x, WINCH.z + 0.6, 0, 1.2),
  sled0: mk(SLED.panel.x, SLED.panel.z, 0),
  sled9: mk(SLED.panel.x, SLED.panel.z, 9),
  vents: mk(37, 94.5, 9),
  stegA: mk(STEG.a[0], STEG.a[1], 9),
  modDoor: mk(89.9, 46.2, 9),
  heat: mk(HEAT9.x - 0.6, HEAT9.z, 9, 1.2),
  console: mk(CONSOLE9.x + 1.7, CONSOLE9.z + 0.6, 9, 1.2),
  gate: mk(96, 37.6, 9),
  schlund: mk(98, 24, 9),
  rim: mk(RIM.x, RIM.z, 9, 1.2),
};

export class Mission9 {
  constructor(game) {
    this.game = game;
    this.state = { title: '', tasks: [], marker: null };
    this.lastTitle = null;
  }

  evaluate() {
    const g = this.game, f = g.flags, p = g.player;
    let title = '', tasks = [], marker = null;

    if (!f.sledReady) {
      title = 'Der Abstieg';
      tasks = [
        { t: 'Den Akku aus der Kapsel bergen', done: !!f.capCell },
        { t: 'Zum Windenhaus der Halcyon im Westen', done: !!f.trig_hutEnter },
        { t: 'Die Winde mit Strom versorgen', done: false },
      ];
      marker = !f.capCell ? AT.capsule : f.trig_hutEnter ? AT.winch : AT.hutDoor;
    } else if (!f.trig_landing9) {
      title = 'Der Abstieg';
      tasks = [{ t: 'Mit dem Tiefenschlitten in den Graben', done: false }];
      marker = AT.sled0;
    } else if (!f.trig_moduleEnter) {
      title = 'Die Grabensohle';
      tasks = [
        { t: 'Dem Leitseil der Halcyon folgen', done: false },
        { t: 'Schlote wärmen, die Sole kühlt aus', done: false, muted: true },
      ];
      marker = !f.trig_ventsEnter ? AT.vents : !f.trig_lakeEnter ? AT.stegA : AT.modDoor;
    } else if (!f.heatOn) {
      title = 'Das Tiefenlager';
      tasks = [{ t: 'Den Wärmetauscher in Gang bringen', done: false }];
      marker = AT.heat;
    } else if (!f.dec_hanne) {
      title = 'Das Tiefenlager';
      tasks = [
        { t: 'Das Lager ist warm', done: true },
        { t: 'An der Lagerkonsole die Bojenleitung schalten', done: !!f.buoyCalled },
      ];
      marker = AT.console;
    } else if (!f.trig_schlundEnter) {
      title = 'Der Schlund';
      tasks = [{ t: f.gateOpen9 ? 'Durch die Schleuse nach Norden' : 'Die Schleuse taut auf …', done: false }];
      marker = f.gateOpen9 ? AT.schlund : AT.gate;
    } else if (!f.dec_schlund) {
      title = 'Der Schlund';
      tasks = [{ t: 'An den Rand des Schlunds treten', done: false }];
      marker = AT.rim;
    } else {
      title = f.ch9Done ? 'Darunter ist es warm.' : 'Der Schlund';
      tasks = [{ t: DECISIONS.schlund.options.find((o) => o.id === f.dec_schlund)?.label || '', done: true }];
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
    if (from === 9) return AT.sled9;
    if (from === 0) return to === 9 ? AT.sled0 : mk(LIFT.x, LIFT.z, 0);
    if (from === 8) return mk(RISER.panel.x, RISER.panel.z, 8);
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
    if (id === 'act_sled') {
      if (f.sledReady) return 'WINDE BEREIT\n\nAkku 48 V eingesetzt (Kapselakku, 52 %).\nSchlitten T-2 wird gehalten.';
      if (g.hasItem('capcell')) return 'AKKUFACH LEER\n\nIm Inventar: Kapselakku, 48 V, 52 %.\n\n[Akku einsetzen] versorgt die Winde.';
      return 'AKKUFACH LEER\n\nKein passender Akku vorhanden.\nJeder 48-V-Tauchakku passt.';
    }
    if (id === 'act_heat') {
      if (f.heatOn) return 'WÄRMETAUSCHER · BETRIEB\n\nVorlauf 61 °C.\nLager, Heizsteg und Schleusenhydraulik werden versorgt.';
      return 'WÄRMETAUSCHER · STÖRUNG\n\nVerteilerplatte: 5 × 4 Drehkupplungen\nDurchgang Zulauf → Tauscher: unterbrochen\n\n[Kupplungen drehen] öffnet die Verteilerplatte.';
    }
    if (id === 'act_buoy') {
      const d = f.dec_hanne;
      if (d) return `Entschieden: ${DECISIONS.hanne.options.find((o) => o.id === d)?.label}.`;
      if (!f.heatOn) return 'LEITUNG OHNE STROM\n\nDie Bojenleitung hängt am Wärmetauscher des Lagers.';
      return 'BOJENLEITUNG\n\nGlasfaser zur Oberflächenboje der Halcyon, verlegt 2029.\nSpeicher: 2,4 GB (Messungen, Tagebuch, Sonar, Aufnahmen)\n\n[Leitung schalten] verbindet mit der Oberfläche.';
    }
    return '';
  }

  actionEnabled(actionId) {
    const g = this.game, f = g.flags;
    if (actionId === 'sledPower') return !f.sledReady && g.hasItem('capcell');
    if (actionId === 'heatPipes') return !!f.trig_moduleEnter && !f.heatOn;
    if (actionId === 'buoyLine') return !!f.heatOn && !f.dec_hanne;
    return true;
  }
}
