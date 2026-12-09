// Kapitel 2 · Beneath the Surface – Funk, Terminals, Notizen, Scans, Gegenstände und Entscheidungen.

export const CHAPTER = { no: 2, title: 'Beneath the Surface', next: 'Lost Personnel' };

export const SPEAKERS = {
  NEREID: { name: 'NEREID · Stationssystem', cls: 'sys', pitch: 0.7, rate: 0.92, voice: 'pc' }, // Computerstimme
};

export const INTRO_CARDS = [
  'Kapitel 2 · Beneath the Surface',
  'Das Signal hat geantwortet. Die Verbindung zur Meridian ist abgerissen.',
  'Unter dem Kontrollraum hat sich ein Wartungsschacht geöffnet.',
  'Niemand an Bord hätte ihn öffnen können.',
];

const pad = (a, b) => `${a} ${'.'.repeat(Math.max(2, 22 - a.length))} ${b}`;

export const DIALOGUES = {
  ch2start: [
    ['SYS', 'Funkverbindung zur Meridian: kein Träger.'],
    ['SERA', 'Hale? … Nichts. Nur das Signal.'],
    ['SERA', 'Der Schacht neben der Säule ist offen. Den hat vorhin niemand entriegelt. Ich jedenfalls nicht.'],
  ],
  shaftLocked: [['SERA', 'Verriegelt. Als würde die Station noch entscheiden, ob sie mich hineinlässt.']],
  deckArrive: [
    ['NEREID', 'Unterdeck. Versorgung getrennt. Druckausgleich ausstehend.'],
    ['SERA', 'Die Station spricht. Mit einer Stimme, die ich nicht kenne.'],
    ['SERA', 'Wenn die Besatzung irgendwo ist, dann hier unten. Quartiere, Archiv, das Mondbecken.'],
  ],
  pressureDoor: [
    ['NEREID', 'Druckschott Mondbecken gesperrt. Differenz zwei Komma vier bar.'],
    ['SERA', 'Ohne Druckausgleich reißt mir das Schott die Tür aus der Hand. Die Ballastkontrolle liegt im Osten.'],
  ],
  breachNear: [
    ['SERA', 'Da vorne pfeift es. Ein Riss im Rumpf, das Wasser drückt mit voller Tiefe herein.'],
    ['SERA', 'Entweder renne ich durch, oder ich finde etwas, um das Leck abzudichten.'],
  ],
  breachHurt: [['SYS', 'Warnung: Druckschaden am Anzug.']],
  breachSealed: [['SERA', 'Dicht. Das hält, zumindest eine Weile.']],
  ballastEnter: [['SERA', 'Ballastkontrolle. Drei Tanks, drei Ventile. Wenn ich sie ins Gleichgewicht bringe, gleicht sich der Druck im ganzen Deck aus.']],
  pressureFixed: [
    ['NEREID', 'Druckausgleich abgeschlossen. Unterdeck-Versorgung aktiv.'],
    ['SERA', 'Licht. Und das Schott zum Mondbecken ist frei.'],
  ],
  crewEnter: [['SERA', 'Die Kojen sind gemacht. Als wären alle nur kurz rausgegangen.']],
  mila: [['SERA', 'Milas Fische. Wren hat seinen Code danach gewählt … das ist die PIN fürs Archiv.']],
  archiveOpen: [['NEREID', 'Zugriff Datenarchiv. Benutzerkennung: Wren, T.']],
  nx7: [
    ['SERA', 'NX-7 war kein Zufall. Die Meridian sollte das Signal anpingen, sobald es stark genug ist.'],
    ['SERA', 'Hale wusste es. Sie haben mich geschickt, um nachzusehen, ob es funktioniert hat.'],
  ],
  dec1_truth: [['SERA', 'Offene Frequenz, alles raus. Wer immer zuhört, soll wissen, was hier passiert ist.'], ['NEREID', 'Übertragung läuft. Empfänger unbekannt.']],
  dec1_contain: [['SERA', 'Löschen. Wenn NX-7 nicht mehr existiert, kann es niemand ein zweites Mal senden.'], ['NEREID', 'Löschung bestätigt. Projekt NX-7 gesperrt.']],
  dec1_awake: [['SERA', 'Ich behalte es. Niemand sonst bekommt diese Daten, bevor ich weiß, was dort unten antwortet.'], ['SERA', '…'], ['NEREID', 'Danke, Sera.']],
  hydroEnter: [
    ['SERA', 'Die Hydroponik. Das Leuchten … das ist derselbe Belag wie in der Energieanlage.'],
    ['SERA', 'Er wächst entlang der Leitungen. Vom Mondbecken bis hierher.'],
  ],
  hydroRead: [['SERA', 'Der Biofilm pulsiert im Takt des Signals. Sieben Komma drei Sekunden. Er hört zu.']],
  dec2_truth: [['SERA', 'Proben. Messreihen. Wenn das hier jemals verstanden werden soll, braucht es Belege.']],
  dec2_contain: [['SERA', 'Hitzezyklus. Es tut mir leid … aber das hier darf nicht weiterwachsen.'], ['NEREID', 'Sterilisation abgeschlossen.']],
  dec2_awake: [['SERA', 'Ich lasse es wachsen. Und ich mache das Licht aus. Mal sehen, wohin es mich führt.']],
  needDecisions: [['SERA', 'Noch nicht. Ich muss erst wissen, was im Archiv steht und was in der Hydroponik wächst.']],
  moonpool: [
    ['SERA', 'Das Mondbecken. Offenes Wasser, dreitausend Meter tief.'],
    ['SERA', 'Dock 1 ist leer. Die Nereus ist weg.'],
  ],
  finale2: [
    ['NEREID', 'Sonar aktiv. Kontakte: vierunddreißig.'],
    ['SERA', 'Vierunddreißig … das sind alle. Die ganze Besatzung.'],
    ['NEREID', 'Kontakte bewegen sich. Richtung: aufwärts.'],
    ['SERA', 'Sie sind nicht verschwunden. Sie waren die ganze Zeit dort unten.'],
    ['SERA', 'Und jetzt kommen sie zurück.'],
  ],
};

export const TERMINALS = {
  crewTerm: {
    title: 'Mannschaftsquartiere · Gemeinschaftsrechner',
    power: 'deck',
    entries: [
      { id: 'log_okafor', log: true, label: 'Okafor: Ich schlafe nicht mehr', text: 'Von: P. Okafor\nAn: Mannschaft\n\nWer von euch summt nachts? Immer dieselben sieben Töne, dann eine Pause.\n\nIch habe heute Nacht die Uhr danebengelegt. Sieben Komma drei Sekunden. Wer das für einen Witz hält: Es ist keiner mehr.' },
      { id: 'log_brandt', log: true, label: 'Brandt: Tauchgang 3', text: 'Von: K. Brandt\nAn: Stationsleitung\nBetreff: Tauchgang 3 abgebrochen\n\nUnter dem Mondbecken ist das Wasser wärmer, als es sein dürfte. Die Nereus hat auf 3.400 Metern ein Echo empfangen, das unsere eigene Sonarkennung zurückgesendet hat.\n\nNicht reflektiert. Zurückgesendet. Mit Verzögerung.' },
      { id: 'log_wrenCode', log: true, label: 'Wren: Erinnerung an mich selbst', text: 'Notiz für mich, weil ich es sonst wieder vergesse:\n\nArchiv-PIN = Milas Fische, von links nach rechts gezählt.\n\nUnd ja, Castell, ich weiß, dass man so keine PIN wählt.' },
    ],
  },
  archive: {
    title: 'Datenarchiv · Kernspeicher',
    entries: [
      { id: 'info_roster', label: 'Zugangssignaturen der Besatzung', text: () => '' },
      { id: 'log_nx7', log: true, onRead: 'nx7', label: 'Projekt NX-7 (vertraulich)', text: 'PROJEKT NX-7 · THALASSA KONSORTIUM · VERTRAULICH\n\nZiel: Kontaktaufnahme mit der Quelle unter Formation K.\n\nPhase 1: Station Nereid-9 zeichnet das Signal auf (abgeschlossen).\nPhase 2: Versorgungsschiff Meridian sendet Antwortsequenz NX-7, sobald die Signalstärke den Schwellwert überschreitet.\nPhase 3: Bewertung der Reaktion vor Ort.\n\nBesatzung der Station wird über Phase 2 nicht informiert.\n\nFreigabe: Einsatzleitung Meridian (D. Hale).' },
      { id: 'log_lindqvistLast', log: true, label: 'Lindqvist: Letzter Eintrag', text: 'Tag 419.\n\nDie Meridian hat gesendet. Ohne Rückfrage, ohne Warnung. Ferreira hat es zuerst gehört: Die Formation hat die Sequenz nicht einfach empfangen. Sie hat sie gelernt.\n\nUm 03:12 Uhr sind alle Zugangssignaturen gleichzeitig aus dem Stationsnetz verschwunden. Um 03:13 Uhr sind sie wieder aufgetaucht. Unter der Station.\n\nIch gehe hinunter. Wenn das hier jemand liest: Schickt niemanden hinterher.' },
      { id: 'act_archive', label: 'Archivzugriff: Was geschieht mit den Daten?', text: () => '', action: { id: 'decide1', label: 'Entscheiden', flag: 'dec_archive', done: 'Entschieden' } },
    ],
  },
  hydroCtl: {
    title: 'Hydroponik · Steuerung',
    power: 'deck',
    entries: [
      { id: 'info_hydro', onRead: 'hydroRead', label: 'Wachstumsdaten', text: () => '' },
      { id: 'log_mbeki', log: true, label: 'Mbeki: Pflanzenprotokoll', text: 'Von: S. Mbeki\n\nDie Tomaten tragen wieder. Die Salatreihe drei ist eingegangen, dafür wächst seit Dienstag etwas Leuchtendes in den Nährlösungsrohren.\n\nIch habe es nicht weggekratzt. Es ist schön. Und es reagiert, wenn ich mit ihm rede.\n\nIch weiß, wie das klingt.' },
      { id: 'act_hydro', label: 'Biofilm: Maßnahme festlegen', text: () => '', action: { id: 'decide2', label: 'Entscheiden', flag: 'dec_biofilm', done: 'Entschieden' } },
    ],
  },
  ballastCtl: {
    title: 'Ballastkontrolle · Druckregelung',
    entries: [
      { id: 'info_ballast', label: 'Druckstatus Unterdeck', text: () => '', action: { id: 'ballast', label: 'Druckausgleich starten', flag: 'deckPressure', done: 'Ausgeglichen' } },
    ],
  },
  dock: {
    title: 'Mondbecken · Dockkontrolle',
    power: 'deck',
    entries: [
      { id: 'log_dock', log: true, label: 'Dockprotokoll Nereus', text: 'DOCK 1 · TAUCHBOOT NEREUS\n\nTag 419, 03:20 Uhr: Abkopplung ohne Freigabe.\nBesatzung an Bord laut Sitzsensoren: 6.\nZugangssignaturen im Boot laut Netz: 34.\n\nTag 419, 03:41 Uhr: Kontakt verloren, Tiefe 3.380 m, Kurs Formation K.' },
      { id: 'act_sonar', label: 'Sonar: Umgebung abtasten', text: () => '', action: { id: 'sonar', label: 'Sonar starten', flag: 'ch2Done', done: 'Sonar aktiv' } },
    ],
  },
};

export const NOTES = {
  mila: { title: 'Kinderzeichnung', log: true, text: 'Eine Zeichnung mit Wachsmalstiften, mit Klebeband an der Koje befestigt.\n\nVon links nach rechts:\nvier rote Fische,\nein gelber Fisch,\nzwei blaue Fische,\nacht winzige silberne Fische.\n\nDarunter in Kinderschrift: „FÜR PAPA, DAMIT ES DA UNTEN NICHT SO DUNKEL IST.“' },
  crewRoster: { title: 'Kojenplan Unterdeck', log: true, text: 'KOJENPLAN · UNTERDECK\n\nKoje 1  Okafor\nKoje 2  Brandt\nKoje 3  Wren\nKoje 4  Larsen\nKoje 5  Mbeki\nKoje 6  frei (Gast)\n\nDie übrigen Besatzungsmitglieder schlafen im Oberdeck.' },
  sealantList: { title: 'Materialliste Hydroponik', log: true, text: 'Dichtmasse (Rumpf, Schnellhärtung): 1 Kartusche im Regal.\n\nAuftragen nur mit Reparaturwerkzeug!\nHärtet unter Wasserdruck in 20 Sekunden.\n\nRest für den Riss im Ostgang aufheben, Brandt.' },
  storeNote: { title: 'Notiz am Regal', log: true, text: 'Wer den letzten Kaffee nimmt, kocht neuen.\n\nP.S.: Der Riss im Ostgang wird größer. Ich laufe da nur noch schnell durch. Nicht stehen bleiben.' },
  ballastManual: { title: 'Handbuch Ballastregelung', log: true, text: 'DRUCKAUSGLEICH UNTERDECK\n\nAlle drei Ballasttanks müssen auf Sollwert 5 stehen.\n\nVentil A: pumpt aus T1 doppelt in T2.\nVentil B: verschiebt aus T2 in T3.\nVentil C: gleicht T3 und T1 aus.\n\nJedes Ventil lässt sich vorwärts und rückwärts drehen.' },
};

export const SCANS = {
  archiveCore: { name: 'Kernspeicher', text: 'Redundanter Datenspeicher, eigene Stromversorgung. Letzter Schreibzugriff vor 17 Tagen. Danach nur noch Lesezugriffe, alle 7,3 Sekunden.' },
  biofilm2: { name: 'Biofilm-Wurzelnetz', text: 'Dichtes Geflecht aus leuchtenden Fäden. Leitet schwache elektrische Impulse. Wachstumsrichtung: zum Mondbecken hin.' },
  breach: { name: 'Rumpfriss', text: 'Haarriss in der Außenhülle, 3.200 m Wassertiefe. Austretender Strahl mit über 300 bar. Abdichtbar mit Schnelldichtmasse.' },
  ballastTanks: { name: 'Ballasttanks', text: 'Drei Druckbehälter zur Trimmung des Unterdecks. Ventile manuell verstellt, kein Fehlerprotokoll.' },
  moonpool: { name: 'Mondbecken', text: 'Offene Wasserfläche zum Meer. Wassertemperatur 11 °C, sieben Grad über der Umgebung. Von unten fällt schwaches Licht herein.' },
};

export const ITEMS = {
  sealant: { name: 'Rumpfdichtmasse', icon: 'cell', desc: 'Schnell härtende Dichtmasse. Mit dem Reparaturwerkzeug auf Lecks auftragen.' },
  biosample: { name: 'Biofilmprobe', icon: 'drive', desc: 'Versiegelte Probe des leuchtenden Biofilms. Pulsiert schwach im Takt des Signals.' },
};

/** Entscheidungen: drei Optionen je Entscheidung, jeweils einer Tendenz zugeordnet. */
export const DECISIONS = {
  archive: {
    title: 'Projekt NX-7',
    text: 'Das Archiv beweist: Die Meridian hat das Signal absichtlich angesprochen, und Hale hat die Besatzung im Dunkeln gelassen. Was tust du mit den Daten?',
    options: [
      { id: 'truth', label: 'Alles über die offene Notfrequenz senden', desc: 'Jeder, der zuhört, erfährt, was hier geschehen ist.' },
      { id: 'contain', label: 'Projekt NX-7 löschen und sperren', desc: 'Niemand kann die Sequenz je wieder senden.' },
      { id: 'awake', label: 'Die Daten für dich behalten', desc: 'Erst verstehen, dann entscheiden. Das Signal folgt dir.' },
    ],
  },
  biofilm: {
    title: 'Der Biofilm',
    text: 'Der leuchtende Belag wächst vom Mondbecken durch die Station und pulsiert im Takt des Signals. Was tust du?',
    options: [
      { id: 'truth', label: 'Proben nehmen und dokumentieren', desc: 'Belege sichern, damit es eines Tages jemand versteht.' },
      { id: 'contain', label: 'Hitzezyklus starten, Biofilm vernichten', desc: 'Die Ausbreitung stoppen, um jeden Preis.' },
      { id: 'awake', label: 'Wachsen lassen und das Licht dimmen', desc: 'Sehen, wohin es führt.' },
    ],
  },
};

export const TENDENCIES = {
  truth: { name: 'Wahrheit', ending: 'The Truth' },
  contain: { name: 'Eindämmung', ending: 'Containment' },
  awake: { name: 'Erwachen', ending: 'The Awakening' },
};

export const ROADMAP = [
  ['The Silent Station', 'Ankunft auf Nereid-9'],
  ['Beneath the Surface', 'Erforschung der unteren Bereiche'],
  ['Lost Personnel', 'Suche nach der verschwundenen Besatzung'],
  ['The Energy Core', 'Geheimnis der Energieanlage'],
  ['The Deep Caverns', 'Entdeckung der Unterwasserhöhlen'],
  ['Unknown Signal', 'Untersuchung des Signals'],
  ['The Experiment', 'Wahrheit über das Forschungsprojekt'],
  ['No Return', 'Der Rückweg wird abgeschnitten'],
  ['Below Zero', 'Reise in die tiefsten Bereiche'],
  ['The Origin', 'Entdeckung der Signalquelle'],
  ['The Last Decision', 'Entscheidung über die Zukunft'],
  ['Abyssal', 'Das endgültige Geheimnis'],
];

export { pad };
