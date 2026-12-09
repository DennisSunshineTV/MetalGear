// Kapitel 5 · The Deep Caverns – Funk, Terminals, Notizen, Scans, Gegenstände und Entscheidungen in den Tiefen Höhlen.

export const CHAPTER = { no: 5, title: 'The Deep Caverns', next: 'Unknown Signal' };

export const SPEAKERS = {
  OHARA: { name: 'Dr. Naomi Ohara · Meeresbiologin', cls: 'npc', pitch: 1.25, rate: 0.92, voice: 'w2' },
};

export const INTRO_CARDS = [
  'Kapitel 5 · The Deep Caverns',
  'Fünf Zugangssignaturen fuhren hinunter zum Bohrposten T. Keine kam zurück.',
  'Unter der Station liegt ein Höhlensystem, das in keinem Bauplan steht.',
  'Und darunter liegt ein zweites.',
];

export const DIALOGUES = {
  ch5start: [
    ['SERA', 'Bohrposten T. Der Lift steht unten, die Spinde sind offen. Sie waren hier und sind weitergegangen.'],
    ['SERA', 'Ihre Spuren führen in die Höhle. Zur Formation.'],
  ],
  ch5adeyemi: [
    ['ADEYEMI', 'Voss, hören Sie mich? Wenn sie zur Formation gehen, finden Sie dort meine Plakette.'],
    ['ADEYEMI', 'Castell und ich haben an Tag 419 einen Förderkorb hinter der Formation abgelassen. Die Steuerung erkennt meine Plakette. Nur meine.'],
  ],
  ch5adeyemiC: [['ADEYEMI', 'Der Kern ist geflutet, und hier unten ist es still geworden. Zu still. Seien Sie vorsichtig, Voss.']],
  ch5adeyemiA: [['ADEYEMI', 'Seit Leitung K offen ist, leuchtet der Fels. Ich sehe es durch die Abschirmung. Was immer da unten ist, es ist wach.']],
  ch5wren: [['WREN', 'Ich bin noch im Kontrollraum, Sera. Die Sensoren am Bohrposten zeigen Bewegung in der Höhle. Driftlinge, viele.']],
  ch5pod: [['SERA', 'Kein Funk aus Kapsel drei. Wren ist da oben auf sich gestellt. Und ich hier unten.']],
  flareHint: [['SERA', 'Leuchtfackeln aus der Kiste. Driftlinge folgen jedem Licht. Mit G werfe ich eine, und sie folgen ihr statt mir.']],
  resonance5: [
    ['SERA', 'Die Formation. Sie pulsiert schneller als beim ersten Mal.'],
    ['SERA', 'Und dahinten im Norden … der Kristallvorhang. Er ist zerbrochen.'],
  ],
  badgeFound: [
    ['SERA', 'Eine Zugangsplakette. Y. Adeyemi, Chefingenieur. Die Naht ist ausgerissen.'],
    ['SERA', 'Er hat sie hier gelassen, damit niemand ihn damit findet. Jetzt brauche ich sie.'],
  ],
  curtainSeen: [
    ['SERA', 'Sie haben den Vorhang mit bloßen Händen zerschlagen. Die Splitter sind voller Blut.'],
    ['SERA', 'Dahinter ein Schacht. Ein Förderkorb, gelb lackiert. Expeditionsausrüstung.'],
  ],
  cageLocked: [['SERA', 'Die Steuerung will eine Freigabe. Adeyemis Plakette liegt an der Formation.']],
  cageCall: [
    ['NEREID', 'Freigabe Y. Adeyemi. Förderkorb wird gerufen. Fahrzeit: dreißig Sekunden.'],
    ['SERA', 'Die Warnleuchte … sie leuchtet die ganze Höhle aus. Und alles hier unten liebt Licht.'],
  ],
  cageSwarm: [['SERA', 'Driftlinge! Sie kommen auf die Leuchte zu. Eine Fackel, weg vom Schacht.']],
  cageReady: [['SERA', 'Der Korb ist oben. Hinunter.']],
  deepArrive: [
    ['SERA', 'Vierundvierzig Meter unter der Station. Das Wasser ist kälter, und der Anzug braucht mehr Luft.'],
    ['SERA', 'Ein Lager. Kisten, ein Notizbuch, eine Sauerstoffstation. Castell war hier.'],
  ],
  deepO2: [['SERA', 'Hier unten verbraucht der Anzug fast doppelt so viel Sauerstoff. Ich muss jede Gelegenheit nutzen, nachzufüllen.']],
  campRead: [['SERA', 'Castell hat den Weg markiert. Durch den Quallengarten, gegen die Strömung, zur Luftglocke.']],
  gardenEnter: [
    ['SERA', 'Ein Garten. Hunderte leuchtende Stängel, und dazwischen Driftlinge. Sie treiben im Takt.'],
    ['SERA', 'Lampe aus. Und wenn sie mir zu nahe kommen: eine Fackel.'],
  ],
  canalEnter: [
    ['SERA', 'Ein Kanal. Das Wasser zieht im Takt des Signals. Bei jedem Impuls drückt es mich zurück.'],
    ['SERA', 'In den Nischen mit den gelben Ringen bin ich geschützt. Zwischen den Impulsen weiter.'],
  ],
  canalPush: [['SERA', 'Der Sog! Festhalten, in eine Nische!']],
  airEnter: [
    ['SERA', 'Luft. Eine Glocke unter der Decke, voller Atemgas. Ich kann den Helm entlüften.'],
    ['SERA', 'Und da sitzt jemand.'],
  ],
  talkOhara: [
    ['OHARA', 'Sie sind keine von uns. Ihr Anzug ist neu. Kommen Sie von der Meridian?'],
    ['SERA', 'Sera Voss. Expeditionstechnikerin. Sie sind Dr. Ohara.'],
    ['OHARA', 'Naomi. Ich bin seit neunzehn Tagen hier. Die Driftlinge bringen mir Luft. Sie sondern Sauerstoff ab, wenn sie im Takt schwimmen.'],
    ['OHARA', 'Ich bin zurückgekommen, als die anderen gegangen sind. Ich höre es noch. Aber leiser. Hier drin ist es leiser.'],
    ['SERA', 'Wohin sind sie gegangen?'],
    ['OHARA', 'In die Kathedrale. Hinter dem Kristallwald. Alle, die fehlen. Sie stehen im Kreis und singen.'],
    ['OHARA', 'Die Membran davor öffnet sich nur für ihr Lied. Sieben Töne. Sie summen sie seit Tag 419.'],
  ],
  talkOharaAgain: [['OHARA', 'Ich weiß nicht, ob ich zurück will. Oder ob ich es noch kann. Entscheiden Sie, Sera. Ich kann es nicht mehr.']],
  talkOharaT: [['OHARA', 'Ich fahre hinauf. Wenn ich oben bin, rufe ich Sie über den Bohrposten.']],
  talkOharaC: [['SERA', 'Sie schläft. Ruhig, zum ersten Mal seit neunzehn Tagen.']],
  talkOharaA: [
    ['OHARA', 'Hören Sie hin: A, C, D, A, E, D, C. Sieben Töne, immer dieselben.'],
    ['OHARA', 'Die Membran spielt sie Ihnen vor. Spielen Sie sie zurück, und sie lässt Sie hindurch.'],
  ],
  dec5o_truth: [
    ['SERA', 'Ich bringe Sie zum Förderkorb, Naomi. Oben gibt es Luft, ohne dass jemand sie Ihnen bringen muss.'],
    ['OHARA', 'Nehmen Sie meine Aufzeichnungen. Alles, was ich über sie weiß. Und über das, was sie anbeten.'],
  ],
  dec5o_contain: [
    ['SERA', 'Es tut mir leid. Sie müssen schlafen, bis jemand Sie holen kann.'],
    ['OHARA', 'Es ist gut. Dann höre ich es nicht mehr …'],
  ],
  dec5o_awake: [
    ['SERA', 'Bleiben Sie, Naomi. Und bringen Sie mir bei, wie man ihnen zuhört.'],
    ['OHARA', 'Endlich fragt jemand. Hören Sie: Es ist kein Lied. Es ist eine Antwort.'],
  ],
  oharaDone: [['SERA', 'Weiter nach Süden. Durch den Kristallwald zur Membran.']],
  forestEnter: [
    ['SERA', 'Kristallsäulen, so hoch wie Bäume. Und zwischen ihnen gehen zwei.'],
    ['SERA', 'Brandt und Castell. Sie halten Wache. Leise, und raus aus ihrem Blickfeld.'],
  ],
  deepAlert: [['SERA', 'Sie haben mich bemerkt! Hinter die Säulen!']],
  deepHint: [['SERA', 'Ein Lichtimpuls hält sie auf. Dann sofort aus ihrer Sicht.']],
  gateEnter: [
    ['SERA', 'Eine Wand aus Kristall. Violett, und sie schwingt. Dahinter höre ich Stimmen.'],
    ['SERA', 'Die Expedition hat davor eine Kristallorgel aufgebaut. Vier Röhren.'],
  ],
  gateHint: [['SERA', 'Die Membran spielt mir Töne vor. Das sind ihre Töne. Das Summen der Besatzung.']],
  membraneOpen: [
    ['SERA', 'Sie zerspringt. Als hätte sie nur darauf gewartet, dass jemand richtig fragt.'],
  ],
  membraneFail: [['SERA', 'Falsch. Sie spielt es noch einmal. Hör genau hin.']],
  hallEnter: [
    ['SERA', 'Eine Kathedrale. So hoch, dass meine Lampe die Decke nicht erreicht.'],
    ['SERA', 'Und in der Mitte stehen sie. Zwölf … nein, mehr. Im Kreis, die Arme erhoben. Sie singen.'],
    ['SERA', 'Ferreira ist unter ihnen. Lindqvist. Okafor, Larsen, Mbeki.'],
  ],
  hallLineK: [['SERA', 'Leitung K. Sie kommt aus der Decke und endet in der Pforte. Hierhin hat die Station ihre Energie geschickt.']],
  hallLineKC: [['SERA', 'Leitung K endet hier. Tot und kalt, seit ich den Kern geflutet habe. Und trotzdem singen sie.']],
  hallLineKA: [['SERA', 'Leitung K glüht. Die ganze Leistung des Reaktors fließt hier hinein. Die Pforte leuchtet wie ein Herz.']],
  chargesRead: [
    ['SERA', 'Castell hat Sprengladungen an die Pforte gesetzt. An Tag 419, kurz bevor es sie geholt hat.'],
    ['SERA', 'Der Zünder ist noch scharf.'],
  ],
  choir_c_ferreira: [['SERA', 'Ferreira. Sie lächelt, und ihre Lippen bewegen sich. Die sieben Töne, immer wieder.']],
  choir_c_okafor: [['SERA', 'Okafor. Seine Handflächen sind verbunden. Jemand hat sich um ihn gekümmert.']],
  choir_c_okaforT: [
    ['OKAFOR', 'Sera … es ist warm hier. Wir haben es gefunden.'],
    ['SERA', 'Was gefunden, Peter?'],
    ['OKAFOR', 'Den Grund, warum wir hier sind.'],
  ],
  choir_c_lindqvist: [['SERA', 'Lindqvist. Seine letzte Notiz endete um 03:13 Uhr. Jetzt weiß ich, wohin er gegangen ist.']],
  choir_c_larsen: [['SERA', 'Larsen. Ihre Finger tippen den Takt auf ihren Oberschenkel.']],
  choir_c_mbeki: [['SERA', 'Mbeki. Er weint und lächelt zugleich.']],
  choirSilent: [['SERA', 'Keine Reaktion. Sie sehen durch mich hindurch, auf die Pforte.']],
  dec5g_truth: [
    ['SERA', 'Ich entschärfe die Ladungen. Und ich halte fest, was hier geschieht. Jedes Bild, jeden Ton.'],
    ['NEREID', 'Datenspeicher: Aufzeichnung läuft.'],
  ],
  dec5g_contain: [
    ['SERA', 'Castell wollte das hier versiegeln. Ich bringe zu Ende, was sie angefangen hat.'],
    ['SERA', 'Zündung.'],
  ],
  dec5g_awake: [
    ['SERA', 'A, C, D, A, E, D, C. Ich summe mit.'],
    ['SERA', 'Sie drehen sich zu mir um. Alle zugleich.'],
  ],
  finale5: [['SERA', 'Der Chor verstummt. Einen Herzschlag lang ist nur das Signal zu hören.']],
  finale5t: [['SERA', 'Sie gehen in die Pforte, einer nach dem anderen. Ich habe alles aufgezeichnet. Und ich werde ihnen folgen.']],
  finale5c: [['SERA', 'Die Pforte ist eingestürzt. Sie liegen am Boden, aber sie atmen. Das Signal … es wird nicht schwächer. Es verändert sich.']],
  finale5a: [['SERA', 'Die Pforte öffnet sich wie ein Auge. Sie gehen hindurch, und ich höre, wie es antwortet. Mit meiner Stimme.']],
  finale5o: [['OHARA', 'Sera? Ich bin am Bohrposten. Die Driftlinge … sie sind alle gleichzeitig verschwunden. Wie auf ein Zeichen.']],
  finale5w: [['WREN', 'Sera, die Antenne der Station empfängt etwas Neues. Kein Takt mehr. Es klingt wie Sprache.']],
  finale5end: [['SERA', 'Es sendet nicht mehr nur. Es fragt. Und ich glaube, es fragt nach mir.']],
};

export const TERMINALS = {
  buoy: {
    title: 'Messboje Ferreira · Tiefe Höhlen',
    entries: [
      { id: 'log_ferreiraBuoy', log: true, label: 'Messreihe 22', text: 'MESSBOJE F-2 · TIEFE HÖHLEN\n\nTag 401  Signalquelle unterhalb von Formation K bestätigt.\n         Die Formation an der Station ist nur ein Ausläufer.\nTag 409  Hohlraum südlich gefunden, mindestens 40 m hoch.\n         Akustik außergewöhnlich. Wir nennen ihn die Kathedrale.\nTag 415  Signal reagiert auf Gesang. Reproduzierbar.\n         Sieben Töne. Es antwortet mit denselben sieben.\nTag 419  Sequenz NX-7 von der Meridian empfangen.\n         Ab 03:12 Uhr: 31 Zugangssignaturen in der Kathedrale.' },
      { id: 'log_ferreiraPrivate', log: true, label: 'Ferreira: Privat', text: 'Ich habe das Konsortium gewarnt. Zweimal.\n\nEs lernt nicht nur. Es ahmt nach. Erst das Licht, dann den Takt, dann unsere Stimmen.\n\nWenn es lernt, wie wir klingen, was lernt es dann als Nächstes?\n\nVarga hat geantwortet: „Genau das wollen wir herausfinden.“' },
    ],
  },
  charges: {
    title: 'Zündpult · Castell',
    entries: [
      { id: 'log_castellCharges', log: true, onRead: 'chargesRead', label: 'Ladungsplan', text: 'ZÜNDPULT · SPRENGLADUNGEN PFORTE\n\nLadung 1 bis 4 ......... gesetzt, verbunden\nZünder .................. SCHARF\nVerzögerung ............. 20 s\n\nGesetzt: Tag 419, 02:55 Uhr, M. Castell\nZiel: Einsturz der Pforte, Verschluss des Zugangs zu Bohrung 12 und Formation K\n\nNotiz: Adeyemi zieht die Besatzung zurück. Ich zünde, sobald alle draußen sind.' },
      { id: 'log_castellLast', log: true, label: 'Castell: 03:11 Uhr', text: 'Sie kommen. Alle. Sie gehen an mir vorbei, als wäre ich nicht da.\n\nAdeyemi schreit irgendwo hinter mir. Ich habe den Zünder in der Hand.\n\nIch kann nicht. Sie stehen direkt an der Pforte. Ferreira. Lindqvist. Alle.\n\nIch höre es jetzt auch. Es ist so\n\n[Eintrag endet]' },
      { id: 'act_gate', label: 'Pforte: Entscheidung', text: () => '', action: { id: 'decideGate', label: 'Entscheiden', flag: 'dec_gate', done: 'Entschieden' } },
    ],
  },
};

/** Zusätzliche Einträge an Terminals früherer Kapitel (erst ab Kapitel 5 sichtbar). */
export const TERMINAL_EXTRA = {
  outpost: [
    { id: 'log_cage', minCh: 5, log: true, label: 'Förderkorb · Fahrtenbuch', text: 'FÖRDERKORB EXPEDITION · FAHRTENBUCH\n\nTag 401  Ab   F. Ferreira, N. Ohara\nTag 409  Ab   F. Ferreira, N. Ohara, S. Lindqvist\nTag 419  Ab   M. Castell, Y. Adeyemi (Sprengmittel)\nTag 419  Ab   ohne Freigabe, 27 Personen\nTag 419  Auf  Y. Adeyemi, M. Castell (bewusstlos)\nTag 438  Ab   ohne Freigabe, 5 Personen\n\nHinweis: Rückruf nur mit Freigabe der Expeditionsleitung oder Y. Adeyemi.' },
  ],
};

export const NOTES = {
  castellCamp: { title: 'Notizbuch Castell', log: true, text: 'Tag 419, 01:40.\n\nAdeyemi und ich sind unten. Die Sauerstoffstation läuft, Fackeln liegen bereit.\n\nWeg zur Kathedrale: durch den Quallengarten nach Süden, dann der Kanal nach Osten. Die Strömung kommt mit jedem Impuls. In den Nischen festhalten, in den Pausen weiter.\n\nOhara ist in der Luftglocke. Sie will nicht mitkommen.\n\nDahinter der Kristallwald, dann die Membran. Ferreira hat eine Orgel gebaut, um sie zu öffnen.\n\nWenn das hier jemand liest: Ich habe nicht gezündet. Es tut mir leid.' },
  oharaSlate: { title: 'Tafel in der Luftglocke', log: true, text: 'Mit Kreide auf eine Kunststofftafel geschrieben, Striche für jeden Tag. Neunzehn.\n\nDarunter:\n\nDRIFTLINGE: O₂ bei Taktschwimmen. Licht = Nahrung?\nCHOR: 31. Ferreira vorn.\nLIED: A C D A E D C\nSie singen nicht für es. Sie singen MIT ihm.' },
};

export const SCANS = {
  curtain: { name: 'Kristallvorhang', text: 'Eine Wand aus dünnen Kristallplatten, die einen Gang verschließt. Dahinter misst der Scanner einen Hohlraum und kälteres Wasser.' },
  curtainBroken: { name: 'Zerbrochener Vorhang', text: 'Die Kristallplatten sind von innen nach außen gebrochen, mit bloßen Händen. Blutspuren an den Kanten, fünf verschiedene Profile.' },
  cage: { name: 'Förderkorb', text: 'Expeditionsausrüstung, gelb lackiert, Tragfähigkeit sechs Personen. Die Steuerung ist auf die Freigabe der Expeditionsleitung und Y. Adeyemi programmiert.' },
  camp: { name: 'Lager der Expedition', text: 'Drei Kisten, eine Sauerstoffstation, Leuchtfackeln. Eingerichtet an Tag 419 von M. Castell und Y. Adeyemi. Seitdem unberührt.' },
  garden: { name: 'Quallengarten', text: 'Biolumineszenter Bewuchs auf jeder Fläche. Die Driftlinge hier sind größer als oben und schwimmen synchron. Die Sauerstoffkonzentration im Wasser ist erhöht.' },
  canal: { name: 'Strömungskanal', text: 'Ein natürlicher Kanal, durch den Wasser in die Kathedrale gesaugt und wieder ausgestoßen wird. Rhythmus 7,3 Sekunden. Wie ein Atemzug.' },
  airPocket: { name: 'Luftglocke', text: 'Atembares Gasgemisch unter der Höhlendecke, Sauerstoffanteil 24 Prozent. Es wird ständig erneuert, von den Driftlingen darunter.' },
  ohara: { name: 'Dr. Naomi Ohara', text: 'Puls 58, Körpertemperatur 35,1 °C. Stark unterkühlt, aber klar. Auf ihrer Haut leuchtet ein dünner Film, derselbe wie auf den Driftlingen.' },
  forest: { name: 'Kristallwald', text: 'Kristallsäulen bis neun Meter Höhe. Sie wachsen messbar, etwa einen Millimeter pro Signalimpuls.' },
  membrane: { name: 'Kristallmembran', text: 'Eine einzige Kristallplatte, vier Zentimeter dick, die den Gang vollständig verschließt. Sie schwingt im Takt und gibt dabei Töne ab.' },
  pforte: { name: 'Die Pforte', text: 'Zwei gewaltige Kristallplatten, aneinandergelehnt über einem Riss im Boden. Der Riss reicht tiefer, als der Scanner messen kann. Dort unten liegt Formation K.' },
  choir: { name: 'Der Chor', text: 'Einunddreißig Zugangssignaturen. Puls bei allen identisch, 49 Schläge pro Minute. Sie atmen gleichzeitig.' },
  charges: { name: 'Sprengladungen', text: 'Vier Ladungen an den Kristallplatten der Pforte, verkabelt mit einem Zündpult. Gesetzt von M. Castell. Zünder scharf.' },
  feedLine5: { name: 'Leitung K · Endpunkt', text: 'Hier endet Leitung K. Sie verschwindet nicht im Fels, sondern im Kristall der Pforte. Der Übergang ist nahtlos, als wäre das eine aus dem anderen gewachsen.' },
};

export const ITEMS = {
  flare: { name: 'Leuchtfackel', icon: 'flare', desc: 'Mit G werfen. Brennt eine halbe Minute. Driftlinge folgen ihrem Licht statt deinem.' },
  badge: { name: 'Plakette Y. Adeyemi', icon: 'badge', desc: 'Zugangsplakette des Chefingenieurs. Die Steuerung des Förderkorbs erkennt sie.' },
};

export const DECISIONS = {
  ohara: {
    title: 'Dr. Ohara',
    text: 'Naomi Ohara lebt seit neunzehn Tagen in der Luftglocke. Die Driftlinge halten ihre Luft frisch, und sie hört das Signal deutlicher als jeder andere. Sie kann nicht mehr entscheiden, ob sie gehen will. Was wird aus ihr?',
    options: [
      { id: 'truth', label: 'Ohara zum Förderkorb bringen', desc: 'Sie fährt hinauf zum Bohrposten, mit allem, was sie aufgezeichnet hat. Ihre Daten gehen an dich.' },
      { id: 'contain', label: 'Ohara sedieren', desc: 'Ein Beruhigungsmittel aus ihrer Ausrüstung, und sie schläft sicher in der Luftglocke. Sie hört nichts mehr. Und sie verrät nichts mehr.' },
      { id: 'awake', label: 'Bei ihr bleiben und zuhören', desc: 'Sie bleibt, wo sie ist. Sie bringt dir das Lied bei, das die Besatzung summt.' },
    ],
  },
  gate: {
    title: 'Die Pforte',
    text: 'Castell hat Sprengladungen an die Pforte gesetzt, kurz bevor der Chor sie holte. Der Zünder ist scharf. Hinter der Pforte führt ein Riss in die Tiefe, zu Formation K. Einunddreißig Menschen stehen davor und singen. Was geschieht mit der Pforte?',
    options: [
      { id: 'truth', label: 'Entschärfen und alles aufzeichnen', desc: 'Der Weg bleibt offen. Du hältst fest, was hier geschieht, und folgst ihnen.' },
      { id: 'contain', label: 'Die Ladungen zünden', desc: 'Die Pforte stürzt ein. Der Chor bleibt auf dieser Seite, und was dahinter liegt, ist versiegelt. Vorerst.' },
      { id: 'awake', label: 'Mitsingen', desc: 'Du summst die sieben Töne mit. Die Pforte öffnet sich ganz, und der Chor geht hindurch.' },
    ],
  },
};
