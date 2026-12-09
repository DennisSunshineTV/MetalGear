// Kapitel 7 · The Experiment – Funk, Terminals, Notizen, Scans, Gegenstände und Entscheidungen rund um Labor Null und Projekt SPIEGEL.

export const CHAPTER = { no: 7, title: 'The Experiment', next: 'No Return' };

export const SPEAKERS = {
  KELLER: { name: 'Dr. Konrad Keller · Konsortium', cls: 'npc', pitch: 0.8, rate: 0.96, voice: 'm4' },
  MIRROR: { name: 'Sera (?)', cls: 'echo', pitch: 1.1, rate: 0.84 },
  VARGA: { name: 'Dr. I. Varga · Leitstelle Bergen', cls: 'sys', pitch: 0.95, rate: 1.0, voice: 'w3' },
};

export const INTRO_CARDS = [
  'Kapitel 7 · The Experiment',
  'Relais 1 hat eine eigene Glasfaser.',
  'Sie führt nicht nach oben. Sie führt nach unten.',
  'Unter der Station liegt ein Labor, das in keinem Plan steht.',
];

export const DIALOGUES = {
  ch7start: [
    ['SERA', 'Zurück im Kontrollraum. Draußen ist es still geworden. Zu still, nach allem, was die Kuppel gesendet hat.'],
    ['SERA', 'Relais 1 hatte eine eigene Leitung. Wohin auch immer das Konsortium seine Befehle schickt: Ich will sehen, wo sie ankommen.'],
    ['SERA', 'Das Kontrollterminal kann die Trasse prüfen.'],
  ],
  ch7wren: [['WREN', 'Sera, das Ding draußen ist weg. Einfach weg. Und seitdem misst die Station Strom auf einer Leitung, die es offiziell nicht gibt. Unter der Sicherheitszentrale.']],
  ch7alone: [['SERA', 'Niemand antwortet. Aber die Station zieht Strom auf einer Leitung, die in keinem Plan steht.']],
  fiberRead: [
    ['SERA', 'Die Glasfaser läuft von der Kuppel durch den Kontrollraum in die Sicherheitszentrale. Und dann senkrecht nach unten. Vierunddreißig Meter.'],
    ['SERA', 'Endpunkt: Labor Null. Hinter der Westwand der Sicherheitszentrale.'],
  ],
  secEnter7: [['SERA', 'Die Westwand. Da ist eine Tür, die ich für eine Wartungsklappe gehalten habe. Mit einem Scanner, aber ohne Kartenleser.']],
  shaft0Door: [
    ['NEREID', 'Biometrie erkannt. Voss, Sera. Probandin 32.'],
    ['NEREID', 'Willkommen in Labor Null. Ihre Zelle ist vorbereitet.'],
    ['SERA', 'Probandin … zweiunddreißig?'],
  ],
  shaft0Early: [['SERA', 'Ein biometrischer Scanner. Er leuchtet kurz auf, als würde er mich erkennen. Erst will ich wissen, wohin diese Leitung führt.']],
  shaft0Enter: [['SERA', 'Ein Schacht. Konsortiumslogo, Glasfaser, ein Lift. Und niemand auf der Station hat ihn je erwähnt.']],
  lab0Arrive: [
    ['SERA', 'Labor Null. Weiß gestrichen, sauber, klimatisiert. Als wäre gestern noch jemand hier gewesen.'],
    ['SERA', 'Hinter der Schleuse summt etwas. Ein Lasergitter. Die Dekontamination ist noch scharf.'],
  ],
  deconEnter: [['SERA', 'Drei Gitter, und sie schalten im Takt. Nur in den Pausen hindurch, sonst schneiden sie mir den Anzug auf.']],
  laserHit: [['SERA', 'Verdammt! Der Laser hat den Anzug angeschmort. Und irgendwo läuft jetzt ein Alarm.']],
  hallEnter: [
    ['SERA', 'Ein langer Flur. Zellen auf der einen Seite, Glasfronten, Liegen. Wie eine Klinik.'],
    ['SERA', 'Kameras an der Decke. Wenn sie mich sehen, weiß jeder in diesem Labor, dass ich hier bin.'],
  ],
  cellsLook: [['SERA', 'Okafor. Ferreira. Lindqvist. Auf jedem Schild ein Name, den ich aus der Kathedrale kenne.']],
  cell32: [
    ['SERA', 'Zelle zweiunddreißig. Mein Name auf dem Schild. Frische Laken. Ein Anzug in meiner Größe im Spind.'],
    ['SERA', 'Sie haben mich erwartet. Lange bevor ich hier unten war.'],
  ],
  ferreiraWarnRead: [['SERA', 'Ferreira wusste es. Sie hat es hier für mich hinterlegt, bevor sie gegangen ist.']],
  controlLooking: [['SERA', 'Im Leitstand sitzt jemand. Ein Mann im Laborkittel, mit Kopfhörern. Er starrt auf die Monitore.']],
  kellerDoor: [
    ['KELLER', 'Wer ist da? … Nein. Drehen Sie sich zur Kamera.'],
    ['KELLER', 'Voss. Sie sind tatsächlich gekommen. Warten Sie, ich öffne.'],
  ],
  talkKeller: [
    ['KELLER', 'Konrad Keller. Projektbiologe. Ich bin seit sechs Tagen hier unten eingeschlossen. Seit Bergen Phase drei ausgerufen hat.'],
    ['SERA', 'Was ist das hier? Warum steht mein Name auf einer Zelle?'],
    ['KELLER', 'Diese Kopfhörer löschen das Signal aus. Ich nehme sie nicht ab. Das sollten Sie auch nicht, wenn Sie lange hierbleiben.'],
    ['KELLER', 'Ihre Frage beantwortet das Archiv besser als ich. Hier, meine Karte. Lesen Sie Ihre Akte. Dann reden wir.'],
  ],
  talkKellerWait: [['KELLER', 'Das Archiv, Voss. Akte zweiunddreißig. Ich erkläre Ihnen nichts, was Sie nicht selbst gelesen haben.']],
  talkKellerTell: [
    ['SERA', 'Sie haben die Besatzung jede Nacht hier heruntergebracht. Betäubt. Und sie haben sich an nichts erinnert.'],
    ['KELLER', 'Exposition unter Sedierung. Zwei Stunden pro Nacht, ein Jahr lang. Wir wollten wissen, was es aus einem Menschen lernt.'],
    ['KELLER', 'Es hat gelernt. Es hat uns Synthesen geschickt, durch Bohrung zwölf. Abbilder. Erst Klumpen, dann Hände, dann Gesichter.'],
    ['KELLER', 'Und dann, an Tag 427, hat es nach jemandem gefragt, der nie hier war. Nach Ihnen.'],
    ['SERA', 'Und Sie haben mich geholt.'],
    ['KELLER', 'Varga hat Sie geholt. Ich habe nur unterschrieben. Was jetzt, Voss?'],
  ],
  p32Read: [
    ['SERA', 'Meine Mutter. Halcyon, 2029. Sie hat das Signal gefunden, und dann ist sie nicht wieder aufgetaucht.'],
    ['SERA', 'Es hat ihren Namen gelernt. Zwölf Jahre lang. Und jetzt fragt es nach mir.'],
  ],
  talkWren7: [['WREN', 'Die Leitung unter der Sicherheitszentrale zieht immer noch Strom. Einundvierzig Kilowatt. Da unten läuft etwas, Sera.']],
  abbildListen: [['SERA', 'Sie bleiben stehen und wenden mir ihre leeren Gesichter zu. Als würden sie auf etwas warten.']],
  kellerAfterT: [['KELLER', 'Bringen Sie die Aufnahme nach oben, Voss. Irgendwie. Sonst war das hier alles umsonst.']],
  kellerAfterC: [['KELLER', 'Lassen Sie mich. Ich habe es verdient.']],
  kellerAfterA: [['KELLER', 'Es summt. Ganz leise, die ganze Zeit. Ich verstehe jetzt, warum Lindqvist gelächelt hat.']],
  abbildFirst: [['SERA', 'Da … da kommt jemand aus der Halle. Gebückt, glänzend. Es hat kein Gesicht. Noch nicht.']],
  abbildHunt: [['SERA', 'Es hat mich gehört! Ein Lichtimpuls hält es auf, wenigstens kurz.']],
  abbildFlash: [['SERA', 'Es erstarrt im Licht. Wie die Besatzung im Wohnmodul. Weiter, bevor es sich erholt.']],
  abbildTouch: [['SERA', 'Kalt und hart wie Kristall. Es hat versucht, mein Gesicht zu berühren.']],
  alarm7: [['SERA', 'Der Alarm! Wenn hier unten noch etwas wach ist, weiß es jetzt, wo ich bin.']],
  synthDoor: [['SERA', 'Das Hallentor. Freigabe nur aus dem Leitstand. Keller hat den Schlüssel.']],
  synthOpen: [['NEREID', 'Synthesehalle entriegelt.']],
  synthEnter: [
    ['SERA', 'Eine Halle voller Glas. In jedem Behälter etwas, das versucht hat, ein Mensch zu sein.'],
    ['SERA', 'Und in der Mitte der große Tank. Dort drin schwebt jemand.'],
  ],
  tankLook: [
    ['SERA', 'Das bin … das bin ich. Mein Gesicht. Meine Hände. Nur die Haut glänzt wie Perlmutt.'],
    ['SERA', 'Synthese zweiunddreißig. Stabil seit Tag 430. Sie haben mich gezüchtet, bevor ich hier war.'],
  ],
  nutrientHint: [['SERA', 'Die Nährlösung muss auf genau vier Einheiten herunter. Dann liegt der Kopf frei, und ich kann entscheiden, was mit ihr geschieht.']],
  nutrientSolved: [
    ['NEREID', 'Tank: vier Einheiten. Atemreflex Synthese 32: vorhanden.'],
    ['SERA', 'Sie atmet. Sie hat die Augen geöffnet. Sie sieht mich an.'],
    ['MIRROR', '»Sera.« … Meine Stimme. Etwas tiefer, etwas langsamer. »Sie hat dich gesucht.«'],
  ],
  dec7k_truth: [
    ['SERA', 'Sie werden aussagen, Keller. Auf Band, mit Namen, mit Daten. Alles, was hier geschehen ist.'],
    ['KELLER', 'Mein Name ist Konrad Keller. Ich bin Projektbiologe des Konsortiums. Ich habe einunddreißig Menschen ohne ihr Wissen …'],
    ['KELLER', 'Es ist aufgezeichnet. Ich gebe Ihnen die Halle frei.'],
  ],
  dec7k_contain: [
    ['SERA', 'Sie bleiben hier. Ich verriegele den Leitstand von außen und kappe Ihre Leitung nach Bergen.'],
    ['KELLER', 'Das ist … gerecht. Die Freigabe für die Halle liegt auf Ihrer Karte. Gehen Sie.'],
  ],
  dec7k_awake: [
    ['SERA', 'Nehmen Sie die Kopfhörer ab, Keller. Hören Sie es sich an. Einmal, nach allem, was Sie ihm angetan haben.'],
    ['KELLER', '…'],
    ['KELLER', 'Es ist nicht wütend. Es … es ist nicht einmal überrascht. Es sagt, es hat uns die ganze Zeit zugehört. Die Halle ist offen.'],
  ],
  dec7m_truth: [
    ['SERA', 'Ich versiegele den Tank. Kälte, volle Lösung, alle Messwerte auf den Datenspeicher. Sie ist der Beweis für alles.'],
    ['NEREID', 'Tank versiegelt. Synthese 32: Ruhezustand.'],
  ],
  dec7m_contain: [
    ['SERA', 'Fixierlösung in den Tank. Es tut mir leid. Du bist nicht ich, und du darfst niemandem gehören.'],
    ['SERA', 'Sie sieht mich an, bis die Lösung trüb wird.'],
  ],
  dec7m_awake: [
    ['SERA', 'Ich öffne den Tank.'],
    ['MIRROR', '»Danke.« Sie steigt heraus, nass und zitternd. Sie hat meine Narbe am Kinn.'],
  ],
  finale7: [['NEREID', 'Achtung. Eingehende Verbindung. Leitstelle Bergen, Priorität eins.']],
  finale7v: [
    ['VARGA', 'Dr. Voss. Ich nehme an, Sie haben Ihre Akte gelesen. Dann wissen Sie, dass Sie nie zur Rettung hier waren.'],
    ['VARGA', 'Phase fünf ist eingeleitet. Schacht 0 wird geflutet. Ihr Rückweg ist abgeschnitten. Wir holen, was übrig ist, wenn es so weit ist.'],
  ],
  finale7t: [['SERA', 'Die Aussage, die Daten, der versiegelte Tank. Wenn ich das hier überlebe, kann sie nichts mehr davon begraben.']],
  finale7c: [['SERA', 'Der Tank ist trüb. Keller ist eingeschlossen. Und ich bin es jetzt auch.']],
  finale7a: [['MIRROR', '»Nicht nach oben, Sera. Nach unten. Sie wartet.«']],
  finale7k: [['KELLER', 'Voss! Der Schacht läuft voll. Es gibt einen zweiten Weg, durch den Kühlkanal der Halle. Ich weiß nicht, wohin er führt.']],
  finale7w: [['WREN', 'Sera, Schacht 0 ist auf meinen Monitoren rot. Ich bekomme dich da nicht mehr raus. Hörst du mich?']],
  finale7end: [['SERA', 'Ich war nie ihre Rettung. Ich war ihr Experiment. Und es hat nach mir gefragt.']],
};

export const TERMINALS = {
  archive7: {
    title: 'Archiv · Projekt SPIEGEL',
    entries: [
      { id: 'log_spiegel', log: true, label: 'Projekt SPIEGEL · Übersicht', text: 'KONSORTIUM · ABTEILUNG TIEFSEE\nPROJEKT SPIEGEL · INTERN\n\nZiel: Die Quelle lernt durch Nachahmung. Wir geben ihr Menschen zum Nachahmen.\n\nPhase 2 (ab Tag 396): Exposition der Stationsbesatzung unter Sedierung, Labor Null, 22:00 bis 05:00.\nErinnerung pharmakologisch unterdrückt. Die Besatzung wird nicht informiert.\n\nErgebnis: Ab Tag 401 sendet die Quelle Strukturen durch Bohrung 12 zurück.\nWir nennen sie Synthesen. Sie wachsen in Nährlösung.\n\nSynthesen 1 bis 31: Nachbildungen der Probanden. Instabil.\nSynthese 32: siehe Akte 32.' },
      { id: 'log_sessions', log: true, label: 'Sitzungsprotokoll Tag 418', text: 'SITZUNGSPROTOKOLL · TAG 418 · 22:00 BIS 05:00\n\nProbanden anwesend: 31\nSedierung: Propofol/Midazolam, Standard\nResonator: Probe K-7, Abstand 4 m\n\n00:40  P-12 Ferreira summt unter Sedierung. Sieben Töne.\n01:15  Alle Probanden summen. Synchron.\n02:02  P-19 Lindqvist öffnet die Augen. Sedierung ohne Wirkung.\n02:03  Lindqvist: »Ich weiß, was ihr macht.«\n02:10  Nachdosierung. Sitzung fortgesetzt.\n\nGez. K. Keller' },
      { id: 'log_p32', log: true, onRead: 'p32Read', label: 'Akte 32 · S. Voss', text: 'PROBANDIN 32 · VERTRAULICH\n\nName: Dr. Sera Voss, Expeditionstechnikerin, Bergen\nStatus: nicht exponiert\n\nAnlass: Ab Tag 427 enthält jede Antwort der Quelle dieselbe Zeichenfolge.\n        VOSS · SERA\n\nHintergrund: Mutter Dr. Hanne Voss, Meeresgeologin.\n        Erkundungsfahrt HALCYON, 2029. Entdeckerin des Signals.\n        An der Fundstelle verschollen, Tauchgang 14.\n\nSynthese 32: Nachbildung S. Voss nach Personalakte, Stimme und Bildmaterial. Stabil seit Tag 430.\n\nMaßnahme Phase 4: Voss wird als Technikerin auf die Meridian versetzt. Sie wird nicht informiert.\n\nAngeordnet: Dr. I. Varga' },
    ],
  },
  lab0ctl: {
    title: 'Leitstand · Labor Null',
    entries: [
      { id: 'log_phase3lab', log: true, label: 'Bergen: Phase 3', text: 'LEITSTELLE BERGEN AN LABOR NULL · TAG 438\n\nPhase 3 eingeleitet. Sterilisierung der Station über den Reaktor.\nLabor Null wird von außen versiegelt.\nPersonal vor Ort: Evakuierung nicht vorgesehen.\n\nDr. Keller: Löschen Sie die Synthesereihe vor der Versiegelung.\n\nAntwort Keller, Tag 438: Abgelehnt.' },
      { id: 'log_kellerDiary', log: true, label: 'Keller: Notizen', text: 'Tag 441.\n\nIch habe die Kopfhörer seit drei Tagen nicht abgenommen. Wenn der Akku leer wird, ersetze ich ihn im Dunkeln, mit geschlossenen Augen. Es hilft nichts. Ich höre es trotzdem.\n\nIn der Halle gehen sie umher. Synthese 9, 14, 22. Sie suchen nach Gesichtern.\n\nNur 32 bleibt ruhig in ihrem Tank. Sie wartet.\n\nAuf wen, weiß ich inzwischen.' },
    ],
  },
  tankctl: {
    title: 'Tanksteuerung · Synthese 32',
    entries: [
      { id: 'log_synth', log: true, label: 'Synthesereihe', text: 'SYNTHESEREIHE · ZUSTAND\n\n 1 bis 8    zerfallen\n 9, 14, 22  mobil, ohne Behälter (siehe Notiz Keller)\n10 bis 31   konserviert, Behälter A bis H\n32          STABIL · Tank 1 · Nährlösung 8 Einheiten\n\nBesonderheit 32: Atemreflex, REM-Phasen, Reaktion auf Stimme S. Voss (Aufnahme Meridian, Tag 441).\n\nNotiz: Sie träumt.' },
      { id: 'act_nutrient', label: 'Nährlösung umpumpen', text: () => '', action: { id: 'nutrient', label: 'Pumpen starten', flag: 'nutrientSolved', done: 'Abgesenkt' } },
      { id: 'act_mirror', label: 'Synthese 32: Entscheidung', text: () => '', action: { id: 'decideMirror', label: 'Entscheiden', flag: 'dec_mirror', done: 'Entschieden' } },
    ],
  },
};

/** Zusätzliche Einträge an Terminals früherer Kapitel (erst ab Kapitel 7 sichtbar). */
export const TERMINAL_EXTRA = {
  control: [
    { id: 'log_fiber', minCh: 7, log: true, onRead: 'fiberRead', label: 'Trassenprüfung Relais 1', text: 'TRASSENPRÜFUNG · GLASFASER RELAIS 1\n\nAbschnitt 1   Funkkuppel → Mast ............ in Ordnung\nAbschnitt 2   Mast → Kontrollraum ........... in Ordnung\nAbschnitt 3   Kontrollraum → Sicherheitszentrale\nAbschnitt 4   Schacht 0, senkrecht, 34 m\n\nEndpunkt: LABOR NULL\nEigentümer: Konsortium, Abteilung Tiefsee\nIn den Bauplänen der Station: nicht verzeichnet\n\nLeistungsaufnahme Endpunkt: 41 kW (aktiv)' },
  ],
};

export const NOTES = {
  ferreiraWarn: { title: 'Zettel auf der Liege', log: true, text: 'Handschrift, hastig, mit Kugelschreiber auf die Rückseite eines Sitzungsprotokolls:\n\nSera,\n\nwenn du das liest, haben sie dich auch eingeplant. Ich habe deinen Namen auf der Zelle gesehen und mich erinnert. An alles. Jede Nacht.\n\nDeine Mutter war die Erste, die es gehört hat. Es hat sie nie vergessen.\n\nVertrau Keller nicht ganz. Aber er ist nicht Varga.\n\nJ. F.' },
};

export const SCANS = {
  shaft0: { name: 'Schacht 0', text: 'Ein senkrechter Schacht, 34 Meter tief, mit eigener Glasfaser und eigener Stromversorgung. In keinem Bauplan der Station verzeichnet.' },
  lab0: { name: 'Labor Null', text: 'Ein abgeschlossener Laborkomplex unter der Station. Luftdruck, Temperatur und Keimzahl wie in einem Operationssaal.' },
  laser: { name: 'Lasergitter', text: 'Ein Dekontaminationsgitter aus Schneidlasern, gekoppelt an den Takt des Signals. Es schaltet in festen Abständen ab.' },
  cells: { name: 'Probandenzellen', text: 'Einzelzellen mit Liege, Sensorhaube und Infusionsanschluss. An jeder Liege Haare und Hautschuppen, zugeordnet zu Mitgliedern der Besatzung.' },
  cell32: { name: 'Zelle 32', text: 'Unbenutzt. Bettwäsche frisch, Anzug Größe M im Spind. Auf dem Infusionsbeutel: Voss, S.' },
  archive: { name: 'Archiv', text: 'Papierakten, handschriftlich ergänzt. Das Konsortium hat hier nichts digital gespeichert, was die Station hätte lesen können.' },
  keller: { name: 'Dr. Konrad Keller', text: 'Puls 104, Schlafmangel, Dehydrierung. Die Kopfhörer löschen aktiv eine Frequenz um 7,3 Sekunden Periode aus.' },
  abbild: { name: 'Abbild', text: 'Eine Synthese ohne Behälter. Hülle aus organischem Kristall, keine Augen, Gehör außergewöhnlich fein. Starkes Licht überlastet ihre Nerven kurzzeitig.' },
  mirror: { name: 'Synthese 32', text: 'Ein menschlicher Körper in Nährlösung. Genetisch nicht verwandt mit irgendetwas auf der Erde. Gesichtsform, Narben und Stimmprofil: identisch mit S. Voss.' },
  hatch: { name: 'Kühlkanal', text: 'Eine vergitterte Bodenluke. Darunter ein Kanal für das Kühlwasser der Halle, schräg nach unten, Richtung Bohrung 12. Das Gitter ist von unten aufgebogen.' },
  jars: { name: 'Synthesen 10 bis 31', text: 'Konservierte Nachbildungen in Behältern. Je höher die Nummer, desto menschlicher die Form. Synthese 31 hat Fingerabdrücke.' },
};

export const ITEMS = {
  kellercard: { name: 'Konsortiumskarte K. Keller', icon: 'card', desc: 'Rote Zugangskarte der Abteilung Tiefsee. Öffnet das Archiv in Labor Null.' },
  testimony: { name: 'Aussage Dr. Keller', icon: 'drive', desc: 'Aufgezeichnetes Geständnis des Projektbiologen, mit Namen, Daten und Anordnungen.' },
};

export const DECISIONS = {
  keller: {
    title: 'Dr. Keller',
    text: 'Konrad Keller hat ein Jahr lang Menschen betäubt und dem Signal ausgesetzt. Er hat sich geweigert, die Synthesen zu löschen, und Bergen hat ihn dafür eingeschlossen. Was geschieht mit ihm?',
    options: [
      { id: 'truth', label: 'Seine Aussage aufzeichnen', desc: 'Keller gesteht vor dem Datenspeicher, mit Namen und Anordnungen. Ein Beweis, den Varga nicht wegdiskutieren kann.' },
      { id: 'contain', label: 'Ihn im Leitstand einschließen', desc: 'Du verriegelst den Leitstand von außen und kappst seine Leitung nach Bergen. Er kann niemanden mehr warnen. Und niemandem mehr helfen.' },
      { id: 'awake', label: 'Ihm die Kopfhörer abnehmen', desc: 'Er soll hören, was er ein Jahr lang anderen angetan hat. Vielleicht sagt es ihm etwas, das er dir nicht sagen kann.' },
    ],
  },
  mirror: {
    title: 'Synthese 32',
    text: 'Im Tank atmet eine Nachbildung von dir. Das Signal hat sie geformt, das Konsortium hat sie aufgezogen. Sie hat die Augen geöffnet und deinen Namen gesagt. Was geschieht mit ihr?',
    options: [
      { id: 'truth', label: 'Den Tank versiegeln', desc: 'Sie schläft weiter, gekühlt und vermessen. Der Beweis für Projekt SPIEGEL, für jeden, der ihn sehen will.' },
      { id: 'contain', label: 'Die Synthese auflösen', desc: 'Fixierlösung in den Tank. Niemand wird sie benutzen, auch das Signal nicht.' },
      { id: 'awake', label: 'Den Tank öffnen', desc: 'Du lässt sie heraus. Was immer sie ist, sie soll selbst entscheiden.' },
    ],
  },
};
