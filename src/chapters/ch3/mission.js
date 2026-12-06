// Kapitel 3 · Missionslogik: Ziele im Wohnmodul, Zielmarkierung über Ebenen hinweg und dynamische Terminaltexte.
import { CREW_IDS, TUBE } from './layout.js';
import { CREW, DECISIONS } from './story.js';

const mk = (x, z, floor = 3, y = 1.4) => ({ x, y, z, floor });
const AT = {
  nereus: mk(88.3, 96.4, 2),
  tube2: mk(100.55, 103.55, 2),
  tube3: mk(100.55, 103.55, 3),
  power: mk(82, 106.9),
  med: mk(93, 83.5),
  radio: mk(130.5, 94.5),
  cabin: mk(121.4, 85.4),
  cold: mk(115.4, 102.4),
  podsDoor: mk(65.5, 103.5),
  wren: mk(68.6, 112.4),
};

/** Notstrom: Kapazität und Verbraucher (kW). */
export const POWER = {
  base: 8, battery: 3,
  items: [
    { id: 'vent', name: 'Lebenserhaltung · Lüftung', kw: 3, fixed: true, desc: 'Darf nicht abgeschaltet werden' },
    { id: 'habLight', name: 'Beleuchtung', kw: 4, desc: 'Deckenlicht im ganzen Wohnmodul' },
    { id: 'habMed', name: 'Krankenstation', kw: 3, desc: 'Analysegerät für Blutproben' },
    { id: 'habDoors', name: 'Türen Kojenring', kw: 2, desc: 'Kabinentüren, darunter Kabine Wren' },
    { id: 'habRadio', name: 'Funkraum', kw: 3, desc: 'Peilanlage und Notfrequenz' },
  ],
};

export class Mission3 {
  constructor(game) {
    this.game = game;
    this.state = { title: '', tasks: [], marker: null };
    this.lastTitle = null;
  }

  found() { const f = this.game.flags; return CREW_IDS.filter((id) => f['found_' + id]).length; }
  capacity() { return POWER.base + (this.game.flags.habBattery ? POWER.battery : 0); }

  evaluate() {
    const g = this.game, f = g.flags, has = (i) => g.hasItem(i);
    let title = '', tasks = [], marker = null;
    const cand = [];
    const n = this.found();

    if (!f.nereusChecked) {
      title = 'Die Nereus ist zurück';
      tasks = [{ t: 'Untersuche das Tauchboot im Mondbecken', done: false }];
      marker = AT.nereus;
    } else if (!f.habVisited) {
      title = 'Folge den Spuren ins Wohnmodul';
      tasks = [{ t: 'Signaturtracker geborgen', done: true }, { t: 'Transferröhre an der Ostseite des Mondbeckens', done: false }];
      marker = AT.tube2;
    } else if (f.podsOpen && !f.dec_wren) {
      title = 'Halte Wren auf';
      tasks = [
        { t: 'Rettungskapsel-Hangar hinter dem Freizeitraum', done: !!f.trig_podsEnter },
        { t: 'Sprich mit Wren, bevor die Kapsel startet', done: false },
      ];
      marker = f.trig_podsEnter ? AT.wren : AT.podsDoor;
    } else if (!f.dec_wren) {
      title = 'Finde die Besatzung';
      tasks.push({ t: `Besatzung mit dem Tracker aufspüren: ${n} / 5`, done: n >= 5 });
      // Notstrom
      if (!f.habPowerSet) { tasks.push({ t: 'Notstrom im Technikschacht verteilen', done: false }); cand.push(AT.power); }
      // Krankenstation
      if (f.dec_crew) tasks.push({ t: 'Behandlung der Besatzung festgelegt', done: true });
      else if (n < 3) tasks.push({ t: `Krankenstation: mindestens drei Blutproben nötig (${n} / 3)`, done: false, muted: true });
      else if (!f.habMed) { tasks.push({ t: 'Krankenstation ohne Strom: Notstrom umverteilen', done: false }); cand.push(AT.power); }
      else { tasks.push({ t: 'Krankenstation: Blutproben analysieren', done: false }); cand.push(AT.med); }
      // Kabine Wren
      if (f.read_note_wrenDiary) tasks.push({ t: 'Kabine Wren durchsucht', done: true });
      else if (!f.habDoors) {
        tasks.push({ t: 'Kabine Wren (Kojenring): Tür ohne Strom', done: false, muted: !f.habPowerSet });
        if (f.habPowerSet) cand.push(AT.power);
      } else { tasks.push({ t: 'Durchsuche Kabine Wren im Kojenring', done: false }); cand.push(AT.cabin); }
      // Funkraum
      if (f.radioSolved) tasks.push({ t: 'Notsender geortet: Rettungskapsel-Hangar', done: true });
      else if (!f.habRadio) {
        tasks.push({ t: 'Funkraum: Peilanlage ohne Strom', done: false, muted: !f.habPowerSet });
        if (f.habPowerSet) cand.push(AT.power);
      } else { tasks.push({ t: 'Funkraum: Notsender anpeilen', done: false }); cand.push(AT.radio); }
      // Ersatzbatterie
      if (has('battery') && !f.habBattery) { tasks.push({ t: 'Ersatzbatterie in der Notstromverteilung einsetzen', done: false }); cand.push(AT.power); }
      else if (f.habPowerSet && !f.habBattery && !f.picked_battery) tasks.push({ t: 'Optional: Ersatzbatterie aus dem Kühlraum', done: false, muted: true });
      marker = this.closest(cand);
    } else {
      title = f.ch3Done ? 'Der Reaktor erwacht.' : 'Reaktorwarnung';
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
    if (from === 1) return { x: 144, y: 1.4, z: 59, floor: 1 };
    if (from === 0) return { x: 87, y: 1.4, z: 70, floor: 0 };
    if (from === 3) return AT.tube3;
    return to === 3 ? AT.tube2 : null;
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

  powerUsed(st = this.game.flags) {
    return POWER.items.reduce((s, it) => s + (it.fixed || st[it.id] ? it.kw : 0), 0);
  }

  dynamicText(id) {
    const g = this.game, f = g.flags;
    const row = (a, b) => `${a} ${'.'.repeat(Math.max(2, 26 - a.length))} ${b}`;
    const n = this.found();
    if (id === 'info_crewList') {
      const lines = CREW_IDS.map((k) => row(CREW[k].name, f['found_' + k] ? 'gefunden · Trance' : 'Signatur aktiv'));
      return ['WOHNMODUL THETIS · BELEGUNG', '', ...lines, row('Tomas Wren', f.radioSolved ? 'Notsender · Hangar' : 'keine Signatur'), '', 'Übrige Besatzung: Oberdeck und Unterdeck.', 'Letzte Aktualisierung: vor 19 Tagen.'].join('\n');
    }
    if (id === 'info_blood') {
      if (n < 3) return `BLUTANALYSE\n\nProben: ${n} von mindestens 3.\n\nZu wenige Proben für eine Vergleichsanalyse. Prüfe die Vitalwerte weiterer Besatzungsmitglieder.`;
      const rows = CREW_IDS.filter((k) => f['found_' + k]).map((k) => row(CREW[k].name, 'Fremdmaterial 4,1 %'));
      return ['BLUTANALYSE · VERGLEICH', '', ...rows, '', row('Fremdmaterial', 'Mikrofilamente, leitfähig'), row('Ursprung', 'identisch mit Biofilm Hydroponik'), row('Anlagerung', 'Nervenzellen, Rückenmark'), row('EEG-Rhythmus', '7,3 s, alle Proben synchron'), '', 'Bewertung: Die Proben sind nicht unabhängig voneinander.', 'Sie verhalten sich wie Teile eines einzigen Systems.'].join('\n');
    }
    if (id === 'act_crew') {
      const d = f.dec_crew;
      if (d) return `Behandlung festgelegt: ${DECISIONS.crew.options.find((o) => o.id === d)?.label}.`;
      if (n < 3 || !g.isRead('info_blood')) return 'Werte zuerst die Blutanalyse aus (mindestens drei Proben).';
      return 'Die Krankenstation kann Adrenalin verabreichen oder Narkosegas über die Lüftung verteilen.\n\n[Entscheiden] öffnet die Auswahl.';
    }
    if (id === 'info_power') {
      const cap = this.capacity(), used = this.powerUsed();
      const lines = POWER.items.map((it) => row(`${it.name} (${it.kw} kW)`, it.fixed || f[it.id] ? 'EIN' : 'aus'));
      return ['NOTSTROMVERTEILUNG · THETIS', '', ...lines, '', row('Last', `${used} / ${cap} kW`), row('Ersatzbatterie', f.habBattery ? 'eingesetzt (+3 kW)' : g.hasItem('battery') ? 'bereit zum Einsetzen' : 'Fach leer'), '', '[Verteilung ändern] öffnet die Schalttafel.'].join('\n');
    }
    if (id === 'info_radio') {
      return ['FUNKRAUM · EMPFANG', '', row('Meridian, Notfrequenz', f.radioSolved ? 'Aufzeichnung empfangen' : 'Träger schwach, verschlüsselt'), row('Persönlicher Notsender', 'T. WREN · aktiv'), row('Position', f.radioSolved ? 'Rettungskapsel-Hangar' : 'unbekannt, Peilung nötig'), '', f.radioSolved ? 'Peilung abgeschlossen.' : 'Drei Rumpfantennen. Richte alle auf den stärksten Empfang aus.'].join('\n');
    }
    return '';
  }

  actionEnabled(actionId) {
    const g = this.game, f = g.flags;
    if (actionId === 'decideCrew') return this.found() >= 3 && g.isRead('info_blood') && !f.dec_crew;
    if (actionId === 'power') return true;
    if (actionId === 'radio') return !f.radioSolved;
    return true;
  }
}

export { TUBE };
