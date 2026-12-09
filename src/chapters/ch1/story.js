// Kapitel 1 · The Silent Station – sämtliche Texte: Funk, Terminals, Notizen, Scans, Gegenstände.

export const CHAPTER = { no: 1, title: 'The Silent Station', next: 'Beneath the Surface' };

export const SPEAKERS = {
  HALE: { name: 'Hale · Meridian', cls: 'hale', pitch: 0.75, rate: 1.0, voice: 'm' }, // eigene Männerstimme
  SERA: { name: 'Sera', cls: 'sera', pitch: 1.15, rate: 1.05 },
  SYS: { name: 'Anzug', cls: 'sys', pitch: 1, rate: 1.1 },
};

export const INTRO_CARDS = [
  'Nordatlantik, 2041.',
  '3.214 Meter unter dem Meeresspiegel liegt die Forschungsstation Nereid-9.',
  'Vor neunzehn Tagen brach jeder Kontakt ab.',
  'Gestern empfing das Versorgungsschiff Meridian ein letztes Signal.',
  'Es schien auf etwas zu antworten.',
];

export const DIALOGUES = {
  intro: [
    ['HALE', 'Kapsel ist unten. Sera, hörst du mich?'],
    ['SERA', 'Laut und deutlich. Sicht unter zehn Meter. Ich sehe die Lichter der Station.'],
    ['HALE', 'Nereid-9 antwortet auf keinen Ruf. Geh zur Hauptschleuse, nördlich von dir.'],
    ['HALE', 'Und behalte deinen Sauerstoff im Auge. Draußen hält der Anzug nicht ewig.'],
  ],
  leviathan: [
    ['SERA', 'Hale … da draußen war etwas. Groß. Sehr groß.'],
    ['HALE', 'Unsere Sonare zeigen nichts. Bleib in Bewegung.'],
  ],
  airlockDead: [
    ['SERA', 'Die Schleuse hat keinen Strom. Nicht einmal Notstrom.'],
    ['HALE', 'Westlich von dir liegt ein Versorgungsschlitten. Die hatten Ersatzzellen an Bord.'],
    ['HALE', 'Der Notstromverteiler sitzt an der Ostseite der Schleuse.'],
  ],
  airlockPowered: [['SERA', 'Verteiler hat Spannung. Die Schleuse fährt hoch.']],
  inside: [
    ['SERA', 'Ich bin drin. Notbeleuchtung, sonst nichts. Keine Spur von der Besatzung.'],
    ['HALE', 'Wir brauchen die Stationsdaten, Sera. Alles andere ist zweitrangig.'],
    ['SERA', 'Zweitrangig? Hier unten haben vierunddreißig Menschen gelebt.'],
    ['HALE', '… Finde die Daten. Dann finden wir auch die Besatzung. Am Empfang steht ein Terminal.'],
  ],
  infoRead: [
    ['SERA', 'Der Datenkern ist zerfallen. Drei Fragmente: Labor, Energieanlage und das Personalsystem.'],
    ['HALE', 'Dann holst du sie dir. Eines nach dem anderen.'],
  ],
  codeHint: [['SERA', 'Der Tag, an dem die Station in Betrieb ging … Das steht bestimmt irgendwo im Empfang.']],
  camerasRead: [
    ['SERA', 'Jemand hat die Laborkameras manipuliert. Von innen. Mit den Konten der gesamten Besatzung.'],
    ['HALE', 'Ein Systemfehler, mehr nicht.'],
    ['SERA', 'Ein Fehler, der sich mit vierunddreißig Passwörtern anmeldet?'],
  ],
  keycard: [['SERA', 'Zugangskarte Stufe B. Damit komme ich ins Labor.']],
  labCorr: [
    ['HALE', 'Bewegung auf deinen Sensoren. Was ist das?'],
    ['SERA', 'Eine Sicherheitsdrohne. Sie patrouilliert noch.'],
    ['HALE', 'Lass dich nicht sehen. Lampe aus, langsam gehen. Und wenn es eng wird: Deine Lampe hat einen Überlastmodus.'],
    ['SYS', 'Lichtimpuls [Q] blendet Kameras, Drohnen und Lebewesen kurz. Kostet 35 % Akku.'],
  ],
  spotted: [['HALE', 'Sie hat dich entdeckt! Raus aus ihrer Sichtlinie!']],
  frag1: [
    ['SERA', 'Fragment 01 gesichert. Das Signal kam aus dem Gestein. Nicht aus einem Gerät, aus dem Fels selbst.'],
    ['HALE', '… Gut. Weiter.'],
    ['SERA', 'Du klingst nicht überrascht, Hale.'],
  ],
  quarantine: [
    ['SERA', 'Der Versuchsraum ist versiegelt. Da drin leuchtet etwas, in einem gleichmäßigen Takt.'],
    ['SERA', 'Sieben Komma drei Sekunden. Ich höre es auch.'],
  ],
  directive: [
    ['SERA', 'Hale. Eine Direktive von der Oberfläche: Signaldaten vor Personal. Freigegeben von E. H.'],
    ['SERA', 'Elias Hale.'],
    ['HALE', 'Das ist Konsortiumssprache, Sera. Konzentrier dich auf deine Mission.'],
  ],
  repairTool: [['SERA', 'Ein Reparaturwerkzeug. Damit bekomme ich blockierte Türen auf.']],
  energyEnter: [
    ['SERA', 'Energieanlage. Stockdunkel. Die Leitungen sehen … geschmolzen aus.'],
    ['HALE', 'Wenn du den Hilfsgenerator anwirfst, bekommen wir vielleicht wieder Telemetrie.'],
  ],
  genFail: [['SERA', 'Falsche Reihenfolge. Das System hat sich zurückgesetzt.']],
  genStart: [
    ['SERA', 'Hilfsgenerator läuft. Der Leitstand fährt hoch.'],
    ['SERA', 'Und die beschädigten Leitungen in der Pumpenhalle schlagen Funken. Die Halle steht unter Wasser.'],
    ['HALE', 'Wasser und Hochspannung. Pass auf, wohin du trittst.'],
  ],
  frag2: [
    ['SERA', 'Fragment 02. Der Reaktor ist nicht ausgefallen. Chefingenieur Adeyemi hat ihn von Hand abgeschaltet.'],
    ['HALE', 'Warum sollte er das tun?'],
    ['SERA', 'Er schreibt: „Es nimmt, was wir erzeugen.“'],
  ],
  power: [
    ['HALE', 'Wir empfangen wieder Telemetrie! Hauptbeleuchtung, Lastenlift … der zentrale Kontrollraum ist entriegelt.'],
    ['SERA', 'Das Personalsystem hängt am Bohrposten T. Unter der Station. Ich nehme den Lift in der Energieanlage.'],
  ],
  caves: [
    ['SERA', 'Bohrposten T. Alles geflutet. Unter der Station liegt ein Höhlensystem, das in keinem Bauplan steht.'],
    ['HALE', 'Sei vorsichtig da unten.'],
  ],
  driftling: [
    ['SERA', 'Hier unten lebt etwas. Es schwebt auf mich zu … es folgt meinem Licht.'],
    ['SYS', 'Taschenlampe [F] ausschalten, um Driftlinge nicht anzulocken.'],
  ],
  resonance: [
    ['SERA', 'Hale … ich sehe die Quelle. Eine Formation. Sie pulsiert.'],
    ['HALE', 'Bleib auf Abstand und hol das Fragment.'],
  ],
  frag3: [
    ['SERA', 'Fragment 03 … Hale, die Zugangssignaturen der Besatzung sind aktiv. Alle vierunddreißig.'],
    ['SERA', 'Sie bewegen sich durch das interne Netzwerk. Knoten für Knoten.'],
    ['HALE', 'Das ist unmöglich.'],
    ['SERA', 'Dann erklär mir, was ich hier sehe.'],
  ],
  allFrags: [['HALE', 'Bring die Fragmente zum Kontrollterminal im zentralen Kontrollraum. Wir müssen wissen, was das Signal ist.']],
  controlRoom: [['SERA', 'Zentraler Kontrollraum. Hier kann ich die Fragmente zusammenführen.']],
  finale: [
    ['SYS', 'Signal rekonstruiert. Wiedergabe läuft.'],
    ['SERA', 'Es spielt sich selbst ab … Hale, hörst du das?'],
    ['HALE', 'Sera, unsere Sonare … da unten bewegt sich etwas. Etwas Großes.'],
    ['SERA', 'Das Signal antwortet nicht mir. Es antwortet auf ein Muster, das schon gesendet wurde.'],
    ['SERA', 'Sonarsequenz NX-7. Von der Meridian, Hale. Von euch.'],
    ['HALE', 'Sera, hör zu, du musst—'],
    ['SYS', 'Verbindung unterbrochen.'],
  ],
  lowO2: [['SYS', 'Sauerstoff niedrig.']],
};

/* ------------------------------------------------------------ Terminals */
const pad = (label, value, w = 26) => `${label} ${'.'.repeat(Math.max(2, w - label.length))} ${value}`;

export const TERMINALS = {
  info: {
    title: 'Nereid-9 · Stationsinformation',
    entries: [
      { id: 'info_status', label: 'Stationsstatus', text: ['NEREID-9 · STATIONSSTATUS', '', pad('Energie', '11 % (Notstrom)'), pad('Hauptreaktor', 'AUS'), pad('Kommunikation', 'GESTÖRT'), pad('Lebenserhaltung', 'EINGESCHRÄNKT'), pad('Besatzung', '0 / 34 erfasst'), pad('Letzter Eintrag', 'vor 19 Tagen')].join('\n') },
      { id: 'info_core', label: 'Datenkern', onRead: 'readInfo', text: 'WARNUNG: Zentraler Datenkern beschädigt.\n\nDie Stationsaufzeichnungen wurden zur Sicherung in drei lokale Speicher ausgelagert:\n\n  Fragment 01 · Labor (Sektor B, West)\n  Fragment 02 · Energieanlage (Sektor C, Ost)\n  Fragment 03 · Personalsystem (Standort nicht auflösbar)\n\nEine Zusammenführung ist nur am Kontrollterminal im zentralen Kontrollraum möglich.\nZentraler Kontrollraum: VERRIEGELT, Hauptenergie erforderlich.' },
      { id: 'info_plan', label: 'Lageplan', text: 'SEKTOR A · Hauptgebäude\n  Empfang, Sicherheitszentrale (West), Forschungsbüros (Ost)\n\nSEKTOR B · Wissenschaftliches Labor\n  Zugang über den Westkorridor, Zugangskarte Stufe B\n\nSEKTOR C · Energieanlage\n  Zugang über den Ostkorridor\n\nZENTRALER KONTROLLRAUM\n  Nördlich des Empfangs' },
      { id: 'log_director', log: true, label: 'Mitteilung der Stationsleitung', text: 'An die gesamte Besatzung:\n\nAb sofort gilt eine vollständige Kommunikationssperre. Keine Verbindung zur Oberfläche, keine privaten Nachrichten. Das gilt bis auf Weiteres.\n\nIch weiß, dass viele von euch schlecht schlafen. Ich weiß von den Geräuschen. Dr. Ferreira versichert mir, dass sie ungefährlich sind.\n\nWir sind hier unten, um zu verstehen. Genau das tun wir.\n\n— Dr. Mara Lindqvist, Stationsleitung' },
    ],
  },
  officeA: {
    title: 'Gemeinschaftsrechner · Wissenschaft',
    entries: [
      { id: 'log_castellCode', log: true, onRead: 'codeHint', label: 'Castell: Neuer Code', text: 'Von: R. Castell (Sicherheit)\nAn: Alle\nBetreff: Neuer Code Sicherheitszentrale\n\nNach dem Vorfall von letzter Woche habe ich den Code der Sicherheitszentrale geändert.\n\nWer Zugang braucht, kennt ihn: Es ist der Tag, an dem diese Station in Betrieb ging. Tag und Monat, vier Ziffern.\n\nUnd nein, ihr schreibt ihn NICHT auf einen Klebezettel.\n— R. C.' },
      { id: 'log_ferreira14', log: true, label: 'Ferreira: Messreihe 14', text: 'Von: Dr. J. Ferreira\nAn: Dr. M. Lindqvist\nBetreff: Messreihe 14\n\nMara, das Signal hat sich verändert. Es wiederholt nicht mehr nur sein Muster. Es reagiert auf unsere Sonarimpulse.\n\nWir senden, es antwortet. Verzögerung: exakt 7,3 Sekunden. Jedes Mal.\n\nWir müssen die Oberfläche informieren.' },
      { id: 'log_lindqvistRe', log: true, label: 'Lindqvist: AW Messreihe 14', text: 'Von: Dr. M. Lindqvist\nAn: Dr. J. Ferreira\nBetreff: AW: Messreihe 14\n\nNein. Keine Meldung nach oben, bevor wir wissen, womit wir es zu tun haben.\n\nDas Konsortium wünscht das ausdrücklich so. Die Oberfläche ist informiert, Jonas. Mehr, als du denkst.\n— M. L.' },
    ],
  },
  officeB: {
    title: 'Stationsleitung · Dr. M. Lindqvist',
    entries: [
      { id: 'log_lindqvist412', log: true, label: 'Persönliches Logbuch, Tag 412', text: 'Ferreira nennt es „das Echo“. Ich nenne es die wichtigste Entdeckung seit dem Feuer.\n\nDie Besatzung ist unruhig. Castell will die Kommunikationssperre aufheben. Adeyemi redet davon, den Reaktor zu drosseln.\n\nIch werde nicht zulassen, dass ein paar schlaflose Nächte das hier zerstören.' },
      { id: 'log_directive', log: true, onRead: 'readDirective', label: 'Direktive (vertraulich)', text: 'DIREKTIVE · VERTRAULICH · ÜBER RELAIS MERIDIAN\n\nPriorität A: Sicherung sämtlicher Signaldaten.\nPriorität B: Aufrechterhaltung des Betriebs.\nPriorität C: Personal.\n\nSonarsequenz NX-7 wird weiterhin täglich von der Oberfläche gesendet. Antwortmuster protokollieren.\n\nFreigabe: E. H.' },
    ],
  },
  officeD: {
    title: 'Aufenthaltsraum · Gemeinschaftsterminal',
    entries: [
      { id: 'log_wren', log: true, label: 'Nachricht an Mila (nicht gesendet)', text: 'Hallo Mila, hier ist Papa.\n\nDie Post nach oben ist gerade gesperrt, ich weiß nicht, wann du das hier bekommst.\n\nHier unten ist es dunkel, aber wir haben die schönsten Lichter, die du dir vorstellen kannst. Kleine Wesen, die leuchten wie Laternen. Ich zeige sie dir, wenn ich zurück bin.\n\nVersprochen.\n— Papa (Tomasz)' },
      { id: 'info_shift', label: 'Schichtplan', text: 'SCHICHTPLAN · WOCHE 61\n\nFrüh:  Wren, Adeyemi, Okafor, Brandt\nSpät:  Castell, Ohara, Mbeki, Larsen\nNacht: ausgesetzt auf Anordnung der Stationsleitung\n\nHinweis: Tauchgänge zum Bohrposten T sind bis auf Weiteres auf Freiwillige beschränkt.' },
    ],
  },
  security: {
    title: 'Sicherheitszentrale · Hauptkonsole',
    entries: [
      { id: 'sec_cams', label: 'Kameranetz', onRead: 'camerasRead', text: 'KAMERANETZ · SEKTOREN A–C\n\nA-1  Empfang ............... OFFLINE\nB-1  Laborkorridor Ost ..... AKTIV\nB-2  Laborkorridor West .... AKTIV · Firmware extern überschrieben\nB-3  Hauptlabor ............ AKTIV · Firmware extern überschrieben\nC-1  Energieanlage ......... OFFLINE\n\nB-2 und B-3 lassen sich von hier aus nicht steuern.', action: { id: 'disableB1', label: 'Kamera B-1 deaktivieren', flag: 'camB1Off', done: 'Kamera B-1 ist deaktiviert.' } },
      { id: 'sec_drone', label: 'Drohnensteuerung', text: 'SICHERHEITSDROHNE SD-4 „WÄCHTER“\n\nEinsatzgebiet ..... Sektor B (Labor)\nStatus ............ AKTIV, Patrouille\nSteuereinheit ..... Verbindung getrennt\nProgrammierung .... lokal\n\nBewaffnung: Elektroschock (laut Hersteller nicht tödlich)\nErfassung: optisch. Reagiert auf Lichtquellen und Laufgeräusche.' },
      { id: 'log_castell', log: true, label: 'Protokoll Castell, Tag 418', text: 'Jemand hat die Firmware der Laborkameras überschrieben. Das Zugriffsprotokoll zeigt vierunddreißig gleichzeitige Anmeldungen.\n\nVierunddreißig. Das ist die gesamte Besatzung. Mein eigenes Konto ist dabei.\n\nIch habe den Waffenschrank geöffnet. Adeyemi und ich gehen morgen runter zum Bohrposten. Wenn wir nicht zurückkommen: Fahrt den Reaktor nicht wieder hoch.' },
    ],
  },
  labRegister: {
    title: 'Labor · Probenregister',
    entries: [
      { id: 'log_register', log: true, label: 'Probenregister Formation K', text: 'PROBENREGISTER · FORMATION K\n\nK-1 bis K-5 ... Basalt, unauffällig\nK-6 .......... kristalline Einschlüsse, schwach leuchtend\nK-7 .......... ISOLIERT, emittiert periodische EM-Impulse\n               Periode 7,3 s, Masse schwankt um 0,3 %\n               NICHT OHNE FREIGABE BERÜHREN\n\nVersuchsraum seit Tag 409 unter Quarantäne.' },
    ],
  },
  ohara: {
    title: 'Biologie · Dr. L. Ohara',
    entries: [
      { id: 'log_ohara1', log: true, label: 'Driftlinge', text: 'Die Organismen aus den Höhlen unter dem Bohrposten nenne ich Driftlinge. Gallertartig, biolumineszent, bis zu einem Meter Durchmesser.\n\nSie meiden das Licht nicht. Sie suchen es. Jede Lichtquelle zieht sie an, und sie nesseln, was sie berühren.\n\nIch arbeite da unten jetzt im Dunkeln. Ein greller Lichtblitz vertreibt sie für einige Sekunden.' },
      { id: 'log_ohara2', log: true, label: 'Nachtrag', text: 'Die Driftlinge schwimmen im Takt. Sieben Komma drei Sekunden: zusammenziehen, ausdehnen. Wie ein Herzschlag.\n\nWie die Formation.' },
    ],
  },
  frag1: {
    title: 'Signalanalyse · Dr. J. Ferreira',
    entries: [
      { id: 'frag_1', fragment: 1, label: 'Datenfragment 01 · Logbuch', text: 'DATENFRAGMENT 01 · LOGBUCH\n\nTag 397. Bohrung 12 in Formation K.\n\nWir empfangen ein strukturiertes Signal. Es kommt nicht von einem Gerät. Es kommt aus dem Gestein selbst.\n\nPeriodendauer 7,3 Sekunden. Die Abstände zwischen den Impulsen folgen den Primzahlen.\n\nDaran ist nichts natürlich.' },
      { id: 'log_ferreiraNote', log: true, label: 'Notiz', text: 'Jeder Impuls enthält mehr Information als der vorherige. Als würde es lernen, mit uns zu sprechen.\n\nOder als würde es sich an etwas erinnern.' },
    ],
  },
  booth: {
    title: 'Leitstand · Energieanlage',
    power: 'aux',
    entries: [
      { id: 'frag_2', fragment: 2, label: 'Datenfragment 02 · Energie', text: 'DATENFRAGMENT 02 · ENERGIE\n\nProtokoll Chefingenieur Y. Adeyemi, Tag 419.\n\nIch habe den Reaktor heruntergefahren. Von Hand. Die Steuerstäbe sind mechanisch blockiert.\n\nDie Signalstärke steigt mit unserer Leistungsabgabe. Linear. Es nimmt, was wir erzeugen.\n\nDie Hauptleitungen habe ich zum Bohrposten T umgeleitet, damit niemand den Reaktor wieder hochfährt. Wer Licht will, muss den Verteilerkasten in der Pumpenhalle neu schalten.\n\nWenn ihr das lest: Fahrt den Reaktor nicht wieder hoch.' },
      { id: 'info_plant', label: 'Anlagenstatus', text: () => '' },
    ],
  },
  outpost: {
    title: 'Bohrposten T · Terminal',
    entries: [
      { id: 'log_oharaField', log: true, label: 'Ohara: Feldnotiz', text: 'Feldstation in der großen Höhle aufgebaut. Die Formation reagiert auf meine Lampe. Die Driftlinge auch.\n\nDie Feldstation braucht eine frische Energiezelle. Ersatz liegt im Spind hier im Bohrposten.' },
      { id: 'info_personnel', label: 'Personalsystem', text: 'PERSONALSYSTEM · ZUGRIFF VOM BOHRPOSTEN\n\nKeine Verbindung zum Netzwerkknoten.\nDas Personalsystem ist über die Feldstation in der Resonanzhöhle erreichbar.' },
    ],
  },
  field: {
    title: 'Feldstation · Dr. L. Ohara',
    entries: [
      { id: 'frag_3', fragment: 3, label: 'Datenfragment 03 · Personal', text: 'DATENFRAGMENT 03 · PERSONAL\n\nPersonalsystem Nereid-9 · Zugangssignaturen\n\nAktiv .............. 34 von 34\nLetzte Bewegung .... vor 0 Minuten\nStandort ........... nicht auflösbar\n\nDie Signaturen wandern durch das interne Netzwerk, Knoten für Knoten. Sie melden sich an Terminals an, die seit Tagen niemand berührt hat.\n\nAls wären sie noch hier.' },
    ],
  },
  control: {
    title: 'Zentraler Kontrollraum · Kontrollterminal',
    entries: [
      { id: 'ctl_core', label: 'Datenkern', text: () => '', action: { id: 'reconstruct', label: 'Signal rekonstruieren' } },
    ],
  },
};

export const NOTES = {
  plaque: { title: 'Gedenktafel', text: 'NEREID-9\nAtlantische Tiefseeforschung\n\nIn Betrieb genommen am 17.04.2038\n\n„Wir gehen hinunter, um zu verstehen.“' },
  ferreira: { title: 'Handschriftliche Notiz', log: true, text: 'Ich höre es jetzt auch ohne Kopfhörer.\n\nUnter dem Brummen der Lüftung. Im Rauschen der Leitungen. Sieben Komma drei Sekunden. Immer wieder.\n\nGestern habe ich im Schlaf mitgezählt. Mara sagt, ich hätte dabei gelächelt.' },
  tools: { title: 'Werkzeugausgabe', log: true, text: 'AUSGABE REPARATURWERKZEUG\n\nTag 416 · Adeyemi · „Tür zur Energieanlage klemmt schon wieder.“\nTag 419 · Adeyemi · „Bringe es zurück, versprochen.“\n\nWer das Werkzeug nimmt, trägt sich ein!' },
  checklist: { title: 'Notstart-Checkliste', log: true, text: 'NOTSTART HILFSGENERATOR\n\n1. Kühlmittelpumpe K2 starten\n2. Leistungsschalter schließen\n3. Generator anfahren\n\nBei falscher Reihenfolge: Überlast und automatischer Reset.' },
  weapons: { title: 'Waffenschrank', log: true, text: 'WAFFENSCHRANK · SICHERHEIT\n\nInhalt: leer\n\nLetzte Entnahme, Tag 418:\n2 × Betäubungsgewehr · R. Castell\n1 × Signalpistole · Y. Adeyemi' },
  mapboard: { title: 'Lageplan der Station', text: 'Der Lageplan zeigt alle Sektoren der Station.\n\nDeine Karte [M] ist jetzt vollständig.' },
  quarantine: { title: 'Versuchsraum', text: 'QUARANTÄNE · ZUTRITT VERBOTEN\n\nVersiegelt auf Anordnung von Dr. J. Ferreira, Tag 409.\nEntsiegelung nur durch die Stationsleitung.' },
};

export const SCANS = {
  capsule: { name: 'Tauchkapsel Meridian-2', text: 'Deine Kapsel. Einsitzig, Rückkehr nur mit der Bergungswinde der Meridian. Hülle intakt.' },
  wreck: { name: 'Versorgungsschlitten VS-3', text: 'Automatischer Versorgungsschlitten der Station. Die Hülle ist aufgerissen, aber nicht durch Druck: Die Verformung verläuft von innen nach außen.' },
  blackbox: { name: 'Flugschreiber VS-3', text: 'Letzte Aufzeichnung vor 19 Tagen: Navigationsziel geändert auf „Bohrposten T“. Der Befehl kam von der Station, nicht von der Meridian.' },
  vent: { name: 'Hydrothermale Quelle', text: 'Schwarzer Raucher, 362 °C. Die Ausstoßrate pulsiert in einem Takt von 7,3 Sekunden. Geologisch ist das nicht zu erklären.' },
  antenna: { name: 'Sendemast', text: 'Akustischer Relaismast zur Meridian. Sendet noch immer automatisch eine kurze Sonarsequenz, alle sechs Stunden. Kennung NX-7.' },
  leviathan: { name: 'Unbekanntes Objekt', text: 'Scan fehlgeschlagen. Objekt außerhalb der Reichweite. Geschätzte Länge: über 40 Meter.' },
  drone: { name: 'Sicherheitsdrohne SD-4', text: 'Schwebedrohne mit Elektroschocker. Optische Erfassung, reagiert auf Lichtquellen und Laufgeräusche. Ein Lichtimpuls überlastet ihre Sensoren.' },
  camera: { name: 'Sicherheitskamera', text: 'Firmware zuletzt geändert vor 11 Tagen, von 34 Benutzerkonten gleichzeitig.' },
  sample: { name: 'Probe K-7', text: 'Gesteinsprobe aus Formation K. Emittiert elektromagnetische Impulse im 7,3-Sekunden-Takt. Ihre Masse schwankt um 0,3 Prozent.' },
  reactor: { name: 'Hauptreaktor', text: 'Kompakter Fusionsreaktor. Manuell heruntergefahren, Steuerstäbe mechanisch verkeilt. Jemand wollte sichergehen.' },
  biofilm: { name: 'Leuchtender Belag', text: 'Biolumineszenter Biofilm. Wächst entlang der Stromleitungen, als würde er der Energie folgen.' },
  driftling: { name: 'Driftling', text: 'Unbekannte Lebensform, gallertartig und biolumineszent. Wird von Licht angezogen und nesselt bei Berührung. Pulsiert im 7,3-Sekunden-Takt.' },
  formation: { name: 'Die Formation', text: 'Kristalline Struktur unbekannter Zusammensetzung, mindestens neun Meter hoch. Die Quelle des Signals. Der Scanner zeigt Muster, die sich nicht wiederholen.' },
  helmet: { name: 'Druckanzug-Helm', text: 'Kennung: T. WREN. Sauerstoffreserve leer. Keine Spur des Trägers.' },
};

export const ITEMS = {
  scanner: { name: 'Scanner', icon: 'scanner', desc: 'Untersucht unbekannte Objekte und Lebewesen. Ziel anvisieren und [R] drücken.' },
  datadrive: { name: 'Datenspeicher', icon: 'drive', desc: 'Sichert geborgene Datenfragmente für das Kontrollterminal.' },
  medkit: { name: 'Medizinisches Set', icon: 'medkit', desc: 'Behandelt Verletzungen: +50 Vitalität. Taste [H].', usable: true },
  energycell: { name: 'Energiezelle', icon: 'cell', desc: 'Tragbare Hochleistungszelle. Versorgt einzelne Geräte mit Strom.' },
  keycardB: { name: 'Zugangskarte · Stufe B', icon: 'card', desc: 'Öffnet Türen im Laborsektor.' },
  repairtool: { name: 'Reparaturwerkzeug', icon: 'tool', desc: 'Hydraulisches Multiwerkzeug. Öffnet blockierte Türen und repariert Mechanik.' },
};

/** Alle Einträge, die als Log in der Datenbank zählen. */
export function allLogIds() {
  const ids = [];
  for (const t of Object.values(TERMINALS)) for (const e of t.entries) if (e.log) ids.push(e.id);
  for (const [k, n] of Object.entries(NOTES)) if (n.log) ids.push('note_' + k);
  return ids;
}

export function findLog(id) {
  if (id.startsWith('note_')) {
    const n = NOTES[id.slice(5)];
    return n ? { title: n.title, text: n.text } : null;
  }
  for (const t of Object.values(TERMINALS)) for (const e of t.entries) if (e.id === id) return { title: e.label, text: typeof e.text === 'function' ? '' : e.text };
  return null;
}
