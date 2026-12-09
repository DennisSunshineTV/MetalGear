// Kapitel 3 · Lost Personnel – Funk, Terminals, Notizen, Scans, Gegenstände und Entscheidungen im Wohnmodul Thetis.

export const CHAPTER = { no: 3, title: 'Lost Personnel', next: 'The Energy Core' };

export const SPEAKERS = {
  WREN: { name: 'Tomas Wren · Datentechniker', cls: 'npc', pitch: 0.95, rate: 1.05, voice: 'm2' },
  OKAFOR: { name: 'Peter Okafor', cls: 'npc', pitch: 0.7, rate: 0.85, voice: 'm3' },
};

export const INTRO_CARDS = [
  'Kapitel 3 · Lost Personnel',
  'Vierunddreißig Kontakte stiegen aus der Tiefe auf und verschwanden vom Sonar.',
  'Am Morgen liegt die Nereus wieder im Mondbecken.',
  'Ihre Luke steht offen.',
];

/** Die fünf Besatzungsmitglieder im Wohnmodul (Reihenfolge = Anzeige). */
export const CREW = {
  okafor: { name: 'Peter Okafor', role: 'Wartungstechniker', where: 'Messe' },
  larsen: { name: 'Anni Larsen', role: 'Ingenieurin Lebenserhaltung', where: 'Krankenstation' },
  mbeki: { name: 'Sena Mbeki', role: 'Biologin, Hydroponik', where: 'Freizeitraum' },
  brandt: { name: 'Kai Brandt', role: 'Berufstaucher', where: 'Hauptgang' },
  castell: { name: 'Dr. Inés Castell', role: 'Stationsärztin', where: 'Kojenring' },
};

export const DIALOGUES = {
  ch3start: [
    ['NEREID', 'Dock 1 belegt. Tauchboot Nereus. Rückkehr ohne Anmeldung.'],
    ['SERA', 'Sie ist zurück. Und von der Besatzung keine Spur.'],
    ['SERA', 'Erst das Boot. Wenn jemand weiß, wohin sie gegangen sind, dann der Bordrechner.'],
  ],
  nereusFirst: [
    ['SERA', 'Leer. Nasse Sitze, nasse Fußspuren. Sechs Plätze, alle benutzt.'],
    ['SERA', 'Am Kommandopult hängt ein Signaturtracker. Fünf Zugangssignaturen, ganz in der Nähe.'],
    ['NEREID', 'Transferröhre Thetis: Lenzvorgang abgeschlossen.'],
    ['SERA', 'Das Wohnmodul. Die Spuren führen zur Transferröhre an der Ostseite.'],
  ],
  tubeLocked: [['SERA', 'Die Röhre ist geflutet. Vielleicht kann der Bordrechner der Nereus sie lenzen.']],
  habArrive: [
    ['NEREID', 'Wohnmodul Thetis. Notstrom. Lebenserhaltung eingeschränkt.'],
    ['SERA', 'Warm hier. Und ich höre etwas … jemand summt.'],
    ['SERA', 'Der Tracker schlägt aus. Je schneller er piept, desto näher bin ich.'],
  ],
  messEnter: [
    ['SERA', 'Okafor? Peter Okafor?'],
    ['SERA', 'Er sitzt einfach da, die Augen offen. Und er summt dieselben sieben Töne, über die er sich beschwert hat.'],
  ],
  quartersEnter: [['SERA', 'Da läuft jemand zwischen den Kojen auf und ab. Langsam. Gleichmäßig. Ich sollte leise sein.']],
  recEnter: [['SERA', 'Hinter dem Freizeitraum liegt der Rettungskapsel-Hangar. Verriegelt.']],
  crew_okafor: [
    ['SERA', 'Puls achtunddreißig, Atmung flach, die Pupillen reagieren nicht. Aber er lebt.'],
    ['SERA', 'In seiner Iris leuchtet es. Derselbe Farbton wie der Biofilm.'],
  ],
  crew_larsen: [
    ['SERA', 'Larsen starrt auf die Monitorwand, als würde sie etwas lesen.'],
    ['SERA', 'Sie bewegt die Lippen. Sieben Silben, dann eine Pause. Immer wieder.'],
  ],
  crew_mbeki: [
    ['SERA', 'Mbeki steht am Fenster. Draußen ist nichts als Dunkelheit.'],
    ['SERA', 'Ihre Hand liegt flach auf dem Glas. Das Glas ist warm.'],
  ],
  crew_brandt: [
    ['SERA', 'Brandt, der Taucher. Seine Stiefel sind noch nass vom Salzwasser.'],
    ['SERA', 'Er läuft den Gang ab wie eine Wache. Hin und zurück.'],
  ],
  crew_castell: [
    ['SERA', 'Doktor Castell, die Stationsärztin. Sie trägt noch ihren Kittel.'],
    ['SERA', 'Sie zählt beim Gehen. Bis sieben. Dann von vorn.'],
  ],
  walkerAlert: [['SERA', 'Verdammt, bemerkt! Abstand halten!']],
  walkerHint: [['SERA', 'Licht und Lärm ziehen sie an. Lampe aus, leise schleichen. Und wenn es eng wird: ein Lichtimpuls.']],
  crewThree: [['SERA', 'Drei Blutproben, dieselben Symptome. Die Krankenstation kann sie analysieren.']],
  allFound: [
    ['SERA', 'Fünf von fünf. Alle am Leben, alle in derselben Trance.'],
    ['SERA', 'Nur Wren fehlt. Seine Signatur zeigt der Tracker nicht an.'],
  ],
  techEnter: [['SERA', 'Der Technikschacht steht unter Wasser. Hier sitzt die Notstromverteilung des Moduls.']],
  needBattery: [['SERA', 'Acht Kilowatt reichen nicht für alles. Laut Lagerliste gibt es im Kühlraum eine Ersatzbatterie.']],
  powerOn: [
    ['NEREID', 'Notstromverteilung Thetis geändert.'],
    ['SERA', 'Strom gibt es nur für das Nötigste. Ich muss mir gut überlegen, was ich brauche.'],
  ],
  batteryIn: [['SERA', 'Ersatzbatterie sitzt. Drei Kilowatt mehr.']],
  coldEnter: [['SERA', 'Der Kühlraum. Minus vier Grad. Zwischen den Kälteanzügen hat jemand geschlafen.']],
  medRead: [
    ['SERA', 'Mikrofäden im Blut. Dasselbe Material wie der Biofilm. Es hat sich an ihre Nervenbahnen geheftet.'],
    ['SERA', 'Ihre Hirnströme laufen im Gleichtakt. Sieben Komma drei Sekunden. Sie sind verbunden, miteinander und mit dem Signal.'],
  ],
  needMore: [['SERA', 'Dafür brauche ich mehr Befunde. Mindestens drei Blutproben.']],
  wrenDiary: [
    ['SERA', 'Wren lebt. Er hat sich neunzehn Tage lang im Kühlraum versteckt.'],
    ['SERA', 'Und er will nach oben. Zu Mila. Mit einer Rettungskapsel.'],
  ],
  radioSolved: [
    ['NEREID', 'Peilung abgeschlossen. Persönlicher Notsender Wren, Rettungskapsel-Hangar.'],
    ['SERA', 'Er ist im Hangar. Und auf der Frequenz der Meridian liegt eine Aufzeichnung.'],
  ],
  haleRec: [
    ['HALE', 'Sera, falls du das hörst: Die Meridian zieht sich zurück. Befehl des Konsortiums.'],
    ['HALE', 'Phase drei ist eingeleitet. Fällt die Bewertung negativ aus, wird Nereid-9 aus der Ferne versenkt. Über den Reaktor.'],
    ['HALE', 'Ich habe versucht, es aufzuhalten. … Es tut mir leid.'],
    ['SERA', 'Aufgezeichnet vor elf Stunden. Hale wusste es. Und hat mich trotzdem hier unten gelassen.'],
  ],
  podsOpen: [
    ['NEREID', 'Rettungskapsel-Hangar: Startsequenz Kapsel drei läuft.'],
    ['SERA', 'Wren startet die Kapsel. Ich muss zu ihm, bevor er ins Leere aufsteigt.'],
  ],
  podsEnter: [
    ['WREN', 'Stehen bleiben! … Sie sind keine von denen. Ihre Augen leuchten nicht.'],
    ['SERA', 'Sera Voss, von der Meridian. Tomas Wren?'],
    ['WREN', 'Mila hat morgen Geburtstag. Ich habe es ihr versprochen. Ich gehe nach oben.'],
  ],
  dec3c_truth: [
    ['SERA', 'Adrenalin, volle Dosis. Peter, hören Sie mich?'],
    ['OKAFOR', 'Es … hat gefragt. Und wir haben geantwortet. Alle zugleich.'],
    ['OKAFOR', 'Es will nicht uns. Es will das, was die Station antreibt.'],
    ['SERA', 'Den Reaktor?'],
    ['OKAFOR', 'Sieben … Komma … drei …'],
  ],
  dec3c_contain: [
    ['SERA', 'Narkosegas über die Lüftung. Schlaft. Dann tut ihr wenigstens niemandem weh.'],
    ['NEREID', 'Sedierung Wohnmodul abgeschlossen.'],
  ],
  dec3c_awake: [
    ['SERA', 'Ich lasse sie. Und ich höre zu.'],
    ['SERA', 'Sieben Töne … das ist keine Melodie. Das ist eine Adresse.'],
  ],
  dec3w_truth: [
    ['SERA', 'Die Meridian ist weg, Tomas. Oben wartet niemand. Die Kapsel treibt wochenlang.'],
    ['WREN', '…'],
    ['WREN', 'Dann bleibe ich. Aber Sie bringen mich hier raus. Zu ihr.'],
    ['SERA', 'Versprochen.'],
  ],
  dec3w_contain: [
    ['SERA', 'Startsperre. Keine Kapsel verlässt die Station, solange wir nicht wissen, was da draußen ist.'],
    ['WREN', 'Das können Sie nicht machen! Sie haben kein Recht …!'],
    ['NEREID', 'Startsequenz abgebrochen. Hangar gesperrt.'],
  ],
  dec3w_awake: [
    ['SERA', 'Gehen Sie, Tomas. Grüßen Sie Mila von mir.'],
    ['WREN', 'Danke. … Passen Sie auf sich auf, Sera.'],
    ['NEREID', 'Kapsel drei: Start.'],
  ],
  finale3: [
    ['NEREID', 'Warnung. Reaktorlast steigt. Einhundertachtzig Prozent.'],
    ['SERA', 'Der Reaktor … Phase drei. Hale hat es angekündigt.'],
    ['NEREID', 'Reaktorlast dreihundertvierzig Prozent.'],
  ],
  finale3s: [['SERA', 'Die Besatzung … trotz der Narkose stehen sie auf. Alle.']],
  finale3w: [['SERA', 'Die Besatzung steht auf. Alle. Sie gehen zur Transferröhre.']],
  finale3end: [
    ['SERA', 'Sie gehen zur Energieanlage.'],
    ['SERA', 'Wer immer den Reaktor hochfährt: Sie wollen dorthin, wo die Energie ist.'],
  ],
};

export const TERMINALS = {
  messTerm: {
    title: 'Messe · Dienstrechner',
    entries: [
      { id: 'info_crewList', label: 'Belegung Wohnmodul', text: () => '' },
      { id: 'log_castell', log: true, label: 'Castell: Schlafstörungen', text: 'Von: Dr. I. Castell\nAn: Stationsleitung\nBetreff: Gehäufte Schlafstörungen\n\nSeit Tag 402 melden sich täglich Besatzungsmitglieder mit denselben Beschwerden: Einschlafen unmöglich, ein Summen im Ohr, Träume von Wasser.\n\nAuffällig: Die Beschwerden kommen alle 7,3 Sekunden in Wellen. Ich habe niemandem davon erzählt, um keine Panik zu verbreiten.\n\nIch höre es inzwischen selbst.' },
      { id: 'log_larsen', log: true, label: 'Larsen: Wartungsbericht Thetis', text: 'Von: A. Larsen\nBetreff: Wohnmodul Thetis, Wartung Woche 60\n\nTransferröhre: Dichtung an Dock 1 erneuert.\nNotstrom: Verteilung im Technikschacht läuft, aber der Schacht steht wieder knöcheltief unter Wasser.\nKühlraum: Probenkühlung ausgeschaltet, auf Anweisung Ferreira.\n\nUnd an alle: Hört auf, die Fenster im Freizeitraum anzufassen. Ich putze die Abdrücke nicht noch einmal.' },
    ],
  },
  medLab: {
    title: 'Krankenstation · Analysegerät',
    power: 'habMed',
    entries: [
      { id: 'info_blood', onRead: 'medRead', label: 'Blutanalyse der Besatzung', text: () => '' },
      { id: 'log_castellLast', log: true, label: 'Castell: Letzter Eintrag', text: 'Tag 419, 02:58.\n\nOkafor hat mich geweckt. Er stand vor meiner Koje und hat gesummt, mit offenen Augen. Ich habe ihm Blut abgenommen.\n\nUnter dem Mikroskop bewegt es sich. Feine Fäden, die sich nach dem Licht ausrichten, wie der Belag in der Hydroponik.\n\nSie hängen an den Nervenzellen. Sie leiten.\n\n03:09. Ich höre jetzt nicht mehr nur das Summen. Ich höre, was es bedeutet.\n\n03:11.' },
      { id: 'act_crew', label: 'Behandlung festlegen', text: () => '', action: { id: 'decideCrew', label: 'Entscheiden', flag: 'dec_crew', done: 'Entschieden' } },
    ],
  },
  habPower: {
    title: 'Notstromverteilung · Thetis',
    entries: [
      { id: 'info_power', label: 'Lastverteilung', text: () => '', action: { id: 'power', label: 'Verteilung ändern' } },
      { id: 'log_brandtTech', log: true, label: 'Brandt: Wasser im Schacht', text: 'Von: K. Brandt\nAn: A. Larsen\n\nDas Wasser im Technikschacht kommt nicht durch ein Leck. Ich habe jede Naht abgesucht.\n\nEs kommt durch die Kabelkanäle. Von unten. Und es ist warm.\n\nIch tauche morgen mit der Nereus unter das Modul und sehe nach. Sag Castell nichts, die schreibt mich sonst wieder krank.' },
    ],
  },
  radio: {
    title: 'Funkraum · Peilanlage',
    power: 'habRadio',
    entries: [
      { id: 'info_radio', label: 'Empfang', text: () => '', action: { id: 'radio', label: 'Peilung starten', flag: 'radioSolved', done: 'Peilung abgeschlossen' } },
      { id: 'log_radioLog', log: true, label: 'Funkprotokoll Tag 419', text: 'FUNKRAUM THETIS · PROTOKOLL TAG 419\n\n03:02  Meridian sendet Sequenz NX-7 (ohne Ankündigung).\n03:05  Echo von Formation K, Verzögerung 7,3 s.\n03:08  Echo enthält die Sequenz NX-7, ergänzt um 7 Töne.\n03:12  Interne Zugangssignaturen: Ausfall aller Stationen.\n03:13  Signaturen wieder aktiv. Position: unterhalb der Station.\n03:20  Funkraum unbesetzt.' },
    ],
  },
};

export const NOTES = {
  nereusLog: { title: 'Bordrechner Nereus', log: true, text: 'TAUCHBOOT NEREUS · FAHRTENSCHREIBER\n\nTag 419, 03:20  Abkopplung. Steuerung: manuell.\nTag 419, 03:41  Tiefe 3.380 m. Kontakt Formation K.\n03:41 bis Tag 438, 04:02  keine Aufzeichnung.\nTag 438, 04:02  Aufstieg. Steuerung: manuell.\nTag 438, 04:39  Ankopplung Dock 1.\n\nSitzsensoren beim Aufstieg: 6 belegt.\nZugangssignaturen an Bord: 5.\n\nSignaturtracker: 5 Signaturen im Umkreis von 60 m, Richtung Wohnmodul Thetis. 29 weitere Signaturen außer Reichweite.\n\nTransferröhre Thetis: Lenzbefehl gesendet.' },
  menuBoard: { title: 'Speiseplan Messe', log: true, text: 'SPEISEPLAN · WOCHE 60\n\nMo  Linsen, Brot\nDi  Fischstäbchen (aus der Truhe!)\nMi  Tomatensuppe (Hydroponik, danke Sena!)\nDo  GEBURTSTAG OKAFOR! Kuchen um 19:00, Anwesenheitspflicht.\nFr  Reste\n\nDarunter, mit anderem Stift:\n„Kuchen fällt aus. Keiner hat Hunger. Warum hat keiner mehr Hunger?“' },
  batteryNote: { title: 'Lagerzettel Kühlraum', log: true, text: 'KÜHLRAUM THETIS · BESTAND\n\nKälteanzüge: 9 (einer fehlt?)\nErsatzbatterie Notstrom, 3 kW: 1 Stück, Regal Ost\nProbenkühlung: abgeschaltet seit Tag 420\n\nHandschriftlich, zittrig:\n„Den Anzug habe ich. Wren. Bitte nicht melden.\nHier drin hören sie mich nicht.“' },
  wrenDiary: { title: 'Tagebuch T. Wren', log: true, text: 'Tag 419, nachts. Ich hatte Kopfhörer auf, Milas Sprachnachrichten. Als ich sie abgenommen habe, standen alle im Gang. Alle. Mit offenen Augen. Sie sind zum Mondbecken gegangen, und keiner hat geantwortet.\n\nTag 421. Im Kühlraum hören sie mich nicht. Ich glaube, die Kälte macht sie langsam. Oder das, was in ihnen ist.\n\nTag 430. Brandt läuft seit Tagen den Gang ab. Castell zählt. Ich habe Hunger.\n\nTag 437. Die Meridian sendet nicht mehr. Niemand kommt.\n\nTag 438. Kapsel 3 ist vorgewärmt. Mein Notsender ist an. Wer ihn hört: Ich gehe nach oben.\nMila hat morgen Geburtstag.' },
  milaPhoto: { title: 'Foto an der Kabinenwand', log: true, text: 'Ein ausgedrucktes Foto, mit Klebeband an der Wand befestigt. Ein Mädchen, vielleicht sieben, in einem viel zu großen Taucheranzug. Sie hält eine Zeichnung mit bunten Fischen in die Kamera.\n\nAuf der Rückseite: „Mila, 7 Jahre. Papa kommt bald.“' },
  podManual: { title: 'Notfallkarte Rettungskapsel', log: true, text: 'RETTUNGSKAPSEL TYP R-3\n\nKapazität: 3 Personen\nAufstieg: 3.214 m in ca. 40 Minuten\nAn der Oberfläche: Notsender, Wasser und Rationen für 21 Tage\n\nACHTUNG: Start nur bei freigegebenem Hangar.\nFreigabe durch die Stationsleitung oder den Funkraum.' },
  haleRec: { title: 'Aufzeichnung: Hale, Meridian', log: true, text: 'MERIDIAN · NOTFREQUENZ · AUTOMATISCHE WIEDERHOLUNG\n\n„Sera, falls du das hörst: Die Meridian zieht sich zurück. Befehl des Konsortiums. Ich hatte keine Wahl.\n\nPhase drei ist eingeleitet. Fällt die Bewertung negativ aus, wird Nereid-9 aus der Ferne versenkt. Über den Reaktor. Es wird aussehen wie ein Unfall.\n\nIch habe versucht, es aufzuhalten. Es tut mir leid. Wirklich.“\n\nAufgezeichnet vor 11 Stunden. Wiederholung alle 7,3 Minuten.' },
};

export const SCANS = {
  nereus: { name: 'Tauchboot Nereus', text: 'Forschungstauchboot für sechs Personen, zugelassen bis 4.000 m. Der Rumpf ist mit einer hauchdünnen, leuchtenden Schicht überzogen. Bordrechner aktiv.' },
  crew: { name: 'Besatzungsmitglied in Trance', text: 'Körpertemperatur 34 °C, Puls unter 40. Die Augen leuchten im Takt des Signals. Keine Reaktion auf Ansprache, aber auf Licht und Geräusche.' },
  coldSuits: { name: 'Kälteanzüge', text: 'Isolieranzüge für Arbeiten im Kühlraum. Ein Haken ist leer. Der Boden davor ist zerkratzt, als hätte dort jemand gelegen.' },
  pods: { name: 'Rettungskapseln', text: 'Drei Druckkapseln für je drei Personen. Kapsel 3 ist vorgewärmt, die Startsequenz geladen.' },
  habWindow: { name: 'Panoramafenster', text: 'Dreischichtiges Druckglas. Von außen haften Biofilm-Fäden am Glas. Sie richten sich nach dem Licht im Raum aus.' },
};

export const ITEMS = {
  tracker: { name: 'Signaturtracker', icon: 'tracker', desc: 'Empfängt die Zugangssignaturen der Besatzung. Piept schneller, je näher die nächste Signatur ist.' },
  battery: { name: 'Ersatzbatterie (3 kW)', icon: 'cell', desc: 'Notstrombatterie aus dem Kühlraum. In der Notstromverteilung im Technikschacht einsetzbar.' },
};

export const DECISIONS = {
  crew: {
    title: 'Die Besatzung',
    text: 'Mikrofäden des Biofilms haben sich an die Nervenbahnen der Besatzung geheftet. Ihre Gehirne pulsieren im Takt des Signals. Die Krankenstation kann eingreifen. Was tust du?',
    options: [
      { id: 'truth', label: 'Okafor mit Adrenalin wecken', desc: 'Einer soll erzählen, was geschehen ist. Ob er es übersteht, ist ungewiss.' },
      { id: 'contain', label: 'Alle über die Lüftung sedieren', desc: 'Dann sind sie niemandem mehr gefährlich, auch sich selbst nicht.' },
      { id: 'awake', label: 'Sie in Ruhe lassen und zuhören', desc: 'Was sie summen, ist vielleicht eine Botschaft.' },
    ],
  },
  wren: {
    title: 'Tomas Wren',
    text: 'Wren will mit Kapsel 3 zur Oberfläche, zu seiner Tochter. Die Meridian ist fort, oben wartet niemand. Und niemand weiß, ob das Signal ihm folgt.',
    options: [
      { id: 'truth', label: 'Ihm alles sagen und ihn zum Bleiben bewegen', desc: 'Er erfährt die Wahrheit und bleibt an deiner Seite.' },
      { id: 'contain', label: 'Den Hangar sperren', desc: 'Keine Kapsel startet. Auch nicht seine.' },
      { id: 'awake', label: 'Ihn gehen lassen', desc: 'Er hat neunzehn Tage überlebt. Er entscheidet selbst.' },
    ],
  },
};
