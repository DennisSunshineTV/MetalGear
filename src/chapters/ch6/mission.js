// Kapitel 6 · Missionslogik: Kontrollraum, Signalanalyse, Versuchsraum, Mastlift und Funkkuppel; Zielmarkierung über Ebenen und Terminaltexte.
import { MAST, NX7, K7, SPECTRUM } from './layout.js';
import { DECISIONS } from './story.js';
import { LIFT } from '../ch1/layout.js';
import { SHAFT } from '../ch2/layout.js';
import { TUBE } from '../ch3/layout.js';
import { CORE_SHAFT } from '../ch4/layout.js';
import { CAGE } from '../ch5/layout.js';

const mk = (x, z, floor = 0, y = 1.4) => ({ x, y, z, floor });
const AT = {
  control: mk(80, 61.4),
  labDoor: mk(63.5, 77),
  signal: mk(35, 94.4),
  k7: mk(K7.x, K7.z + 2, 0, 1.2),
  card: mk(27.6, 64.6, 0, 0.3),
  quarantineDoor: mk(31, 70.5),
  mast0: mk(MAST.panel.x, MAST.panel.z),
  mast6: mk(MAST.panel.x, MAST.panel.z, 6),
  dome: mk(74, 46, 6),
  relayDoor: mk(63.5, 37, 6),
  relay: mk(55.4, 37, 6, 1.2),
  nx7: mk(NX7.x, 38.4, 6, 1.2),
};

export class Mission6 {
  constructor(game) {
    this.game = game;
    this.state = { title: '', tasks: [], marker: null };
    this.lastTitle = null;
  }

  evaluate() {
    const g = this.game, f = g.flags;
    let title = '', tasks = [], marker = null;
    const card = g.hasItem('domecard') || !!f.mastOpen;

    if (!g.isRead('log_incoming')) {
      title = 'Stimmen auf allen Kanälen';
      tasks = [{ t: 'Eingangsprotokoll am Kontrollterminal lesen', done: false }];
      marker = AT.control;
    } else if (!f.spectrumSolved) {
      title = 'Die Signalanalyse';
      tasks = [
        { t: 'Durch den Laborkorridor zur Signalanalyse', done: !!f.trig_signalEnter },
        { t: 'Hales Sendung mit dem Spektralanalysator trennen', done: false },
        { t: 'Echos hören jedes Geräusch. Q: Lichtimpuls', done: false, muted: true },
      ];
      marker = f.trig_signalEnter ? AT.signal : f.trig_labEcho ? AT.signal : AT.labDoor;
    } else if (!f.dec_k7 || !card) {
      title = 'Der Versuchsraum';
      tasks = [
        { t: 'Den Versuchsraum betreten', done: !!f.trig_k7Enter },
        { t: 'Über Probe K-7 entscheiden', done: !!f.dec_k7 },
        { t: 'Lindqvists Kuppelkarte', done: card },
      ];
      marker = !f.trig_k7Enter ? AT.quarantineDoor : !card ? AT.card : AT.k7;
    } else if (!f.trig_domeArrive) {
      title = 'Die Funkkuppel';
      tasks = [{ t: 'Mit dem Mastlift hinauf zur Funkkuppel', done: false }];
      marker = AT.mast0;
    } else if (!g.isRead('log_phase4')) {
      title = 'Die Relaiskammer';
      tasks = [
        { t: 'Relaiskammer öffnen (Code aus Hales Nachricht)', done: !!f.door_u_relay },
        { t: 'Die Direktive des Konsortiums lesen', done: false },
        { t: 'Hydrophonraum im Osten', done: g.isRead('log_hydro'), muted: true },
      ];
      marker = f.door_u_relay ? AT.relay : AT.relayDoor;
    } else if (!f.dec_reply) {
      title = 'Die Antwort';
      tasks = [{ t: 'Am Pult von NX-7 über die Antwort entscheiden', done: false }];
      marker = AT.nx7;
    } else {
      title = f.ch6Done ? 'Es kennt meinen Namen.' : 'Die Antwort';
      tasks = [{ t: 'Antwort: ' + (DECISIONS.reply.options.find((o) => o.id === f.dec_reply)?.label || ''), done: true }];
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
    if (from === 6) return AT.mast6;
    if (from === 0) return to === 6 ? AT.mast0 : mk(LIFT.x, LIFT.z, 0);
    if (from === 1) return mk(LIFT.x, LIFT.z, 1);
    if (from === 5) return mk(CAGE.panel.x, CAGE.panel.z, 5);
    if (from === 2) return mk(SHAFT.x, SHAFT.z, 2);
    if (from === 3) return mk(TUBE.x + 1.55, TUBE.z + 1.55, 3);
    if (from === 4) return mk(CORE_SHAFT.x, CORE_SHAFT.z, 4);
    return null;
  }

  dynamicText(id) {
    const g = this.game, f = g.flags;
    if (id === 'act_spectrum') {
      if (f.spectrumSolved) return 'KANAL 9 · GETRENNT\n\nTräger: Meridian, Kennung E. Hale, 04:12 Uhr.\nNachricht im Logbuch gespeichert.\n\nCode Relaiskammer: 4197';
      if (!g.isRead('log_incoming')) return 'Kein Auftrag. Kanal wählen im Kontrollraum.';
      return `KANAL 9 · ZWEI TRÄGER ÜBERLAGERT\n\nRegler: ${SPECTRUM.names.join(' · ')}\nZiel: Sendung der Meridian vom Signal trennen.\n\n[Analysator starten] öffnet den Spektralanalysator.`;
    }
    if (id === 'act_reply') {
      const d = f.dec_reply;
      if (d) return `Entscheidung getroffen: ${DECISIONS.reply.options.find((o) => o.id === d)?.label}.`;
      if (!g.isRead('log_phase4')) return 'SENDER NX-7 · BEREIT\n\nFreigabe ausstehend: Relais 1.\nDie Direktive liegt in der Relaiskammer.';
      return 'SENDER NX-7 · PHASE-4 VORBEREITET\nLeistung 100 % · automatische Freigabe in 58 min.\n\nGroßkontakt außen: 40 m, kreisend.\n\n[Entscheiden] öffnet die Auswahl.';
    }
    return '';
  }

  actionEnabled(actionId) {
    const g = this.game, f = g.flags;
    if (actionId === 'spectrum') return g.isRead('log_incoming') && !f.spectrumSolved;
    if (actionId === 'decideReply') return g.isRead('log_phase4') && !f.dec_reply;
    return true;
  }
}
