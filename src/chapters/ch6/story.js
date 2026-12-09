// Kapitel 6 · Unknown Signal – Funk, Terminals, Notizen, Scans, Gegenstände und Entscheidungen rund um das Signal, den Versuchsraum und die Funkkuppel.

export const CHAPTER = { no: 6, title: 'Unknown Signal', next: 'The Experiment' };

export const SPEAKERS = {
  ECHO: { name: 'Unbekanntes Signal', cls: 'echo', pitch: 0.9, rate: 0.88 },
  EHALE: { name: 'Hale · Meridian (?)', cls: 'echo', pitch: 0.72, rate: 0.92, voice: 'm' }, // Hales Stimme als Echo
};

export const INTRO_CARDS = [
  'Kapitel 6 · Unknown Signal',
  'Sechs Stunden nach der Pforte.',
  'Die Station empfängt etwas. Auf allen Kanälen.',
  'Es benutzt Stimmen, die es kennt.',
];

export const DIALOGUES = {
  ch6start: [
    ['SERA', 'Zurück im Kontrollraum. Jeder Lautsprecher der Station rauscht. Und im Rauschen … Stimmen.'],
    ['ECHO', '»Sera … es ist warm hier.« Okafors Stimme. Aber Okafor ist in der Kathedrale.'],
    ['EHALE', 'Sera, hier Hale. Die Meridian liegt über der Station. Komm zur Hauptschleuse, wir holen dich.'],
    ['SERA', 'Hale? … Das Kontrollterminal zeigt jede Sendung. Ich will wissen, woher das kommt.'],
  ],
  ch6wren: [['WREN', 'Das bin nicht ich, Sera, falls du mich auch hörst. Es hat meine Stimme seit einer Stunde. Ich sitze hier und höre mir selbst zu.']],
  ch6alone: [['SERA', 'Niemand antwortet auf meine Rufe. Nur das Signal, und es antwortet mit ihren Stimmen.']],
  incomingRead: [
    ['SERA', 'Dreiundvierzig Sendungen in sechs Stunden. Alle mit Kennungen der Besatzung, alle aus dem Fels.'],
    ['SERA', 'Bis auf eine. Meridian, Kennung E. Hale, 04:12 Uhr. Prüfsumme fehlerhaft, der Träger ist überlagert.'],
    ['SERA', 'Ferreiras Signalanalyse kann den Träger trennen. Sektor B, am Ende des Labors.'],
  ],
  talkWren6: [['WREN', 'Wenn du in die Signalanalyse willst: Die Echos im Labortrakt reagieren auf Geräusche. Geh leise. Und dein Lichtimpuls zerreißt sie.']],
  labEcho: [
    ['SERA', 'Da steht jemand im Korridor. Durchsichtig, aus Licht. Es flackert im Takt.'],
    ['ECHO', '»Wir haben es gefunden, Sera.«'],
    ['SERA', 'Es hat Okafors Gang. Es sucht nach etwas. Nach Geräuschen. Leise jetzt.'],
  ],
  echoHunt: [['SERA', 'Es hat mich gehört! Ein Lichtimpuls, Q!']],
  echoTouch: [['SERA', 'Kalt … es ging durch mich hindurch. Der Anzug spielt verrückt.']],
  echoFlash: [['SERA', 'Der Lichtimpuls zerreißt es. Aber es kommt wieder, ich höre es schon.']],
  echoListen: [['ECHO', '»… die Membran … sieben Töne … Sera …« Es wiederholt nur, was die Besatzung gesagt hat. Wie ein Tonband.']],
  signalEnter: [['SERA', 'Ferreiras Signalanalyse. Der Spektralanalysator läuft noch, wie an dem Tag, als sie gegangen ist.']],
  spectrumHint: [['SERA', 'Drei Regler: Mittenfrequenz, Bandbreite, Trägerphase. Ich muss Hales Sendung aus dem Signal herausschneiden.']],
  spectrumSolved: [
    ['HALE', 'Sera, hier Hale. Wenn du das hörst, hast du meine Nachricht aus dem Rauschen geholt. Gut.'],
    ['HALE', 'Ich bin mit der Meridian zurück. Gegen den Befehl. Varga hat Phase vier angeordnet.'],
    ['HALE', 'Sie wollen NX-7 noch einmal senden. Aus der Funkkuppel der Station, mit voller Leistung. Diesmal nicht als Frage.'],
    ['HALE', 'Die Direktive liegt in der Relaiskammer der Kuppel. Code 4-1-9-7. Und Sera: Trau keiner Stimme, die du kennst. Auch meiner nicht, wenn sie nicht durch diesen Filter kommt.'],
    ['SERA', 'Die Stimme an der Schleuse war nicht Hale. Es wollte mich hinauslocken.'],
    ['NEREID', 'Versuchsraum: Siegel aufgehoben. Freigabe aus der Signalanalyse.'],
  ],
  quarantineOpen: [['SERA', 'Das Siegel des Versuchsraums ist auf. Die Analyse hat es freigeschaltet. Lindqvist hat es so eingerichtet.']],
  k7Enter: [
    ['SERA', 'Der Versuchsraum. Probe K-7 ist aus ihrem Sockel gewachsen. Kristall bis zur Decke.'],
    ['SERA', 'Und auf dem Boden liegt eine Zugangskarte. Lindqvist, Stationsleitung. Kuppelfreigabe.'],
  ],
  k7Look: [
    ['SERA', 'Jeder Impuls läuft durch die Kristalle hier hinein. Das ist der Mund, durch den es in der Station spricht.'],
    ['SERA', 'Ich kann es nicht einfach hierlassen. Und nicht einfach anfassen.'],
  ],
  dec6k_truth: [
    ['SERA', 'Ich nehme eine Probe mit. Ein Stück davon, versiegelt im Datenspeicherfach. Beweis für das, was hier geschehen ist.'],
    ['NEREID', 'Probenbehälter verriegelt. Aktivität: konstant.'],
  ],
  dec6k_contain: [
    ['SERA', 'Kältesystem des Versuchsraums: maximale Leistung. Flüssiger Stickstoff auf den Kristall.'],
    ['SERA', 'Es zerspringt. Die Lautsprecher im Labor verstummen. Nicht alle, aber viele.'],
  ],
  dec6k_awake: [
    ['SERA', 'Ich lege die Hand auf den Kristall. Er ist warm.'],
    ['SERA', 'Die Stimmen sind keine Fallen. Es sind Erinnerungen. Alles, was die Besatzung je in der Nähe des Felses gesagt hat. Es zeigt sie mir.'],
  ],
  mastLocked: [['SERA', 'Der Mastlift zur Funkkuppel. Ohne Kuppelfreigabe rührt er sich nicht. Lindqvist hatte eine Karte.']],
  mastK7: [['SERA', 'Die Karte passt. Aber K-7 spricht durch jeden Lautsprecher der Station. Erst entscheide ich, was mit der Probe geschieht.']],
  mastOpen: [['NEREID', 'Kuppelfreigabe M. Lindqvist. Mastlift bereit.']],
  domeArrive: [
    ['SERA', 'Die Funkkuppel. Glas nach allen Seiten, und draußen nur Schwärze.'],
    ['SERA', 'Und in der Mitte der Sender. NX-7. Die Ringe leuchten, als warte er auf etwas.'],
  ],
  corrEnter: [['SERA', 'Ein Steiggang aus Glas. Sieben Meter über dem Dach der Station, und das Wasser drückt auf jede Scheibe.']],
  shadowPass: [['SERA', 'Da draußen … etwas zieht an der Kuppel vorbei. Lang. Viel zu lang. Lichtpunkte entlang der Flanke.']],
  hydroEnter: [['SERA', 'Die Hydrophone. Die Station hört hier hinaus ins offene Wasser.']],
  hydroRead: [['SERA', 'Die Kontakte kreisen um die Station, seit die Pforte offen ist. Enger mit jeder Runde.']],
  relayEnter: [['SERA', 'Die Relaiskammer. Noch ein Raum, der in keinem Plan steht. Das Konsortium hat überall Ohren.']],
  phase4Read: [
    ['SERA', 'Phase vier. Sie wollen NX-7 mit voller Leistung senden, als Einladung. Damit es heraufkommt.'],
    ['SERA', 'Die Freigabe für den Sender liegt beim Pult davor. Und gleich danach schickt das Relais automatisch, in einer Stunde.'],
  ],
  nx7Hint: [['SERA', 'Das Pult am Sender. Hier entscheidet sich, was die Station antwortet. Wenn überhaupt.']],
  dec6r_truth: [
    ['SERA', 'Kein NX-7. Ich sende alles, was ich habe. Jede Direktive, jedes Protokoll, jede Stimme. Auf allen Frequenzen, an jeden, der zuhört.'],
    ['NEREID', 'Breitbandsendung läuft. Empfänger: unbestimmt.'],
  ],
  dec6r_contain: [
    ['SERA', 'Überlast auf die Sendestufen. Niemand wird NX-7 je wieder von hier aus senden.'],
    ['SERA', 'Auch nicht ich. Und auch keinen Hilferuf.'],
  ],
  dec6r_awake: [
    ['SERA', 'Keine Sequenz. Keine Direktive. Ich antworte selbst.'],
    ['SERA', 'A, C, D, A, E, D, C. Und dann meinen Namen. Sera Voss.'],
  ],
  finale6: [['SERA', 'Stille auf allen Kanälen. Zum ersten Mal seit sechs Stunden.']],
  finale6t: [['HALE', 'Sera, wir empfangen deine Sendung. Alles. Die halbe Welt empfängt sie. Varga kann das nicht mehr begraben.']],
  finale6c: [['SERA', 'Der Sender brennt aus. Die Ringe erlöschen einer nach dem anderen. Was immer da draußen kreist, hat jetzt niemanden mehr, der es ruft.']],
  finale6a: [['ECHO', '»Sera Voss.« Meine eigene Stimme. Aus dem Fels, aus jedem Lautsprecher. Es hat geantwortet.']],
  finale6k: [['SERA', 'Die Probe im Fach summt. Im selben Takt wie der Sender.']],
  finale6w: [['WREN', 'Sera, das Ding draußen hat angehalten. Direkt über dem Kontrollraum.']],
  finale6end: [['SERA', 'Es hat nicht nur unsere Stimmen gelernt. Es kennt meinen Namen.']],
};

export const TERMINALS = {
  nx7: {
    title: 'Sender NX-7 · Funkkuppel',
    entries: [
      { id: 'log_nx7tx', log: true, label: 'Sendeprotokoll', text: 'SENDER NX-7 · SENDEPROTOKOLL\n\nTag 396   Sequenz NX-7, Testsendung, 2 % Leistung\nTag 419   Sequenz NX-7, über Meridian, 40 % Leistung\nTag 444   PHASE-4 vorbereitet\n          Leistung: 100 %\n          Freigabe: Relais 1 (automatisch, T+60 min)\n\nNotiz Lindqvist, Tag 418: Die Kuppel antwortet niemandem außer der Leitstelle Bergen. So steht es im Vertrag. So steht es nirgendwo sonst.' },
      { id: 'act_reply', label: 'Antwort: Entscheidung', text: () => '', action: { id: 'decideReply', label: 'Entscheiden', flag: 'dec_reply', done: 'Entschieden' } },
    ],
  },
  hydro: {
    title: 'Hydrophonraum · Unterwasserortung',
    entries: [
      { id: 'log_hydro', log: true, onRead: 'hydroRead', label: 'Kontakte, letzte 6 Stunden', text: 'HYDROPHONE H1 bis H6 · KONTAKTE\n\n00:14  Großkontakt, 340 m, kreisend\n01:02  Großkontakt, 210 m, kreisend\n02:47  Großkontakt, 120 m, kreisend\n04:12  Meridian, Oberfläche, stationär\n05:30  Großkontakt, 60 m, kreisend\n\nLänge des Großkontakts: 31 bis 34 m\nGeschwindigkeit: synchron zum Signal (7,3 s je Flossenschlag)' },
      { id: 'log_ferreiraEcho', log: true, label: 'Ferreira: Das Echo', text: 'Tag 416.\n\nWenn ich hier oben über die Hydrophone spreche, kommt es zurück. Eine Sekunde später. Mit meiner Stimme.\n\nLindqvist sagt, das sei ein Echo vom Fels. Es ist kein Echo. Es antwortet mit Worten, die ich nicht gesagt habe.\n\nHeute sagte es: »Ich höre dich, Joana.«\n\nIch habe ihm meinen Vornamen nie gesagt.' },
    ],
  },
  relay6: {
    title: 'Relais 1 · Konsortium',
    entries: [
      { id: 'log_phase4', log: true, onRead: 'phase4Read', label: 'Direktive PHASE-4', text: 'KONSORTIUM · ABTEILUNG TIEFSEE\nDIREKTIVE PHASE-4 · STRENG VERTRAULICH\n\nBewertung Phase 3: Sterilisierung gescheitert.\nDer Standort ist in Kontakt. Die Quelle lernt.\n\nMaßnahme: Sequenz NX-7 mit voller Leistung aus der Funkkuppel Nereid-9 senden.\nZiel ist nicht mehr Kontakt, sondern Annäherung.\nWir laden es ein, heraufzukommen.\n\nPersonal vor Ort: nicht zu berücksichtigen.\n\nAngeordnet: Dr. I. Varga, Leitstelle Bergen\nAusführung: automatisch über Relais 1' },
      { id: 'log_relay1', log: true, label: 'Abhörprotokoll Relais 1', text: 'RELAIS 1 · MITSCHNITT\n\nTag 444  02:20  Sendung an Station, Stimme: P. Okafor   Quelle: Fels\nTag 444  03:41  Sendung an Station, Stimme: T. Wren     Quelle: Fels\nTag 444  04:12  Sendung an Station, Kennung E. Hale  Quelle: Meridian\nTag 444  04:13  Sendung an Station, Kennung E. Hale  Quelle: Fels\n\nZwei Sendungen mit derselben Kennung, eine Minute auseinander.\nNur eine kam von der Meridian.' },
    ],
  },
};

/** Zusätzliche Einträge an Terminals früherer Kapitel (erst ab Kapitel 6 sichtbar). */
export const TERMINAL_EXTRA = {
  control: [
    { id: 'log_incoming', minCh: 6, log: true, onRead: 'incomingRead', label: 'Eingang · alle Kanäle', text: 'EINGANGSPROTOKOLL · ALLE KANÄLE · LETZTE 6 STUNDEN\n\n00:02  Kanal 1   Kennung P. Okafor    Quelle: Fels\n00:40  Kanal 3   Kennung A. Larsen    Quelle: Fels\n01:15  Kanal 1   Kennung J. Ferreira  Quelle: Fels\n02:51  Kanal 7   Kennung T. Wren      Quelle: Fels\n  …    39 weitere Sendungen, alle Quelle: Fels\n04:12  Kanal 9   Kennung E. Hale      Quelle: Meridian\n                 PRÜFSUMME FEHLERHAFT · Träger überlagert\n04:13  Kanal 9   Kennung E. Hale      Quelle: Fels\n                 »Komm zur Hauptschleuse.«\n\nEmpfehlung: Spektralanalyse (Sektor B, Signalanalyse)' },
  ],
  frag1: [
    { id: 'act_spectrum', minCh: 6, label: 'Spektralanalyse · Kanal 9', text: () => '', action: { id: 'spectrum', label: 'Analysator starten', flag: 'spectrumSolved', done: 'Getrennt' } },
  ],
};

export const NOTES = {
  haleDecoded: { title: 'Kanal 9 · Hale (entschlüsselt)', log: true, text: 'MERIDIAN · KANAL 9 · 04:12 UHR · KENNUNG E. HALE\n\nSera, hier Hale. Ich bin mit der Meridian zurück, gegen den Befehl.\n\nVarga hat Phase vier angeordnet: NX-7 aus der Funkkuppel der Station, mit voller Leistung.\n\nDie Direktive liegt in der Relaiskammer der Kuppel. Code 4197.\n\nTrau keiner Stimme, die du kennst. Auch meiner nicht, wenn sie nicht durch diesen Filter kommt.' },
};

export const SCANS = {
  echo: { name: 'Echo', text: 'Eine Lichtgestalt ohne Masse, Temperatur zwei Grad unter Umgebung. Sie flackert im Takt des Signals und hört auf Schall. Ein starker Lichtimpuls zerreißt ihr Muster.' },
  mast: { name: 'Mastlift', text: 'Ein Lift zur Funkkuppel, sieben Meter über dem Dach der Station. Freigabe nur mit Kuppelkarte der Stationsleitung.' },
  k7grown: { name: 'Probe K-7', text: 'Die Probe ist auf das Vierzigfache ihrer Größe gewachsen. Ihre Kristalle sind mit jedem Lautsprecher der Station in Resonanz.' },
  nx7: { name: 'Sender NX-7', text: 'Ein Langwellensender mit sieben Sendestufen. Nennleistung 2,4 Megawatt. Gebaut, um durch drei Kilometer Wasser und Fels zu senden.' },
  dome: { name: 'Funkkuppel', text: 'Eine Kuppel aus Druckglas auf dem Dach der Station. Außen tastet das Sonar einen Großkontakt ab, 34 Meter lang, kreisend.' },
  hydrophones: { name: 'Hydrophone', text: 'Sechs Unterwassermikrofone rund um die Station. Sie zeichnen alles auf, was sich im Umkreis von zwei Kilometern bewegt.' },
  relay6: { name: 'Relais 1', text: 'Ein Relais des Konsortiums mit eigener Glasfaser zur Oberfläche. Es kann den Sender ohne Bediener auslösen.' },
};

export const ITEMS = {
  domecard: { name: 'Kuppelkarte M. Lindqvist', icon: 'card', desc: 'Zugangskarte der Stationsleitung. Gibt den Mastlift zur Funkkuppel frei.' },
  k7sample: { name: 'Probe K-7 (versiegelt)', icon: 'sample', desc: 'Ein Splitter der gewachsenen Probe in einem Probenbehälter. Er summt im Takt des Signals.' },
};

export const DECISIONS = {
  k7: {
    title: 'Probe K-7',
    text: 'Die Probe aus Bohrung 12 ist durch den Versuchsraum gewachsen. Durch sie spricht das Signal in der Station: jede Stimme, jedes Echo. Was geschieht mit ihr?',
    options: [
      { id: 'truth', label: 'Eine Probe sichern', desc: 'Ein versiegelter Splitter als Beweis für das Experiment des Konsortiums. Der Rest bleibt, wie er ist.' },
      { id: 'contain', label: 'Den Kristall vereisen', desc: 'Das Kältesystem zerstört die Probe. Viele Echos verstummen. Was die Station gehört hat, ist verloren.' },
      { id: 'awake', label: 'Die Hand auflegen', desc: 'Du lässt es dir zeigen, was es gelernt hat. Die Echos sehen dich danach anders.' },
    ],
  },
  reply: {
    title: 'Die Antwort',
    text: 'In einer Stunde sendet Relais 1 die Sequenz NX-7 mit voller Leistung, als Einladung. Draußen kreist etwas um die Kuppel. Was antwortet die Station?',
    options: [
      { id: 'truth', label: 'Alles senden, an alle', desc: 'Statt NX-7 gehen alle Direktiven und Protokolle auf allen Frequenzen hinaus. Das Konsortium kann nichts mehr verbergen.' },
      { id: 'contain', label: 'NX-7 zerstören', desc: 'Du brennst die Sendestufen durch. Niemand ruft es je wieder von hier. Auch kein Hilferuf verlässt die Station.' },
      { id: 'awake', label: 'Selbst antworten', desc: 'Keine Sequenz, keine Direktive. Du sendest die sieben Töne und deinen Namen.' },
    ],
  },
};
