// Kapitel 8 · No Return – Funk, Terminals, Notizen, Scans und Entscheidungen rund um Bohrstollen 12, Vargas Direktleitung und die Kapsel.

export const CHAPTER = { no: 8, title: 'No Return', next: 'Below Zero' };

export const SPEAKERS = {};

export const INTRO_CARDS = [
  'Kapitel 8 · No Return',
  'Der Kühlkanal endet nicht im Meer.',
  'Er endet in einem Stollen, den das Konsortium vor zehn Jahren aufgegeben hat.',
  'Und oben hat jemand beschlossen, dass niemand mehr zurückkommt.',
];

export const DIALOGUES = {
  ch8start: [
    ['SERA', 'Ich bin … durchgerutscht. Der Kanal war steiler, als er aussah.'],
    ['SERA', 'Über mir rauscht es. Schacht 0 läuft voll, und das Wasser sucht sich seinen Weg nach unten. Durch denselben Kanal wie ich.'],
    ['SERA', 'Kein Funk. Vierzig Meter Fels zwischen mir und allem anderen.'],
  ],
  ch8mirror: [['SERA', 'Nasse Fußabdrücke auf dem Gitter. Barfuß, meine Schuhgröße. Sie ist vor mir hier durchgegangen.']],
  stollenEnter: [
    ['SERA', 'Ein Bohrstollen. Schienen, Stahlbögen, Lampen, die noch am Netz hängen. Auf dem Schild: Halcyon-Erkundung 2029.'],
    ['SERA', 'Halcyon. Das war die Fahrt meiner Mutter.'],
  ],
  floodStart: [
    ['SYS', 'Warnung: Wassereinbruch. Pegel steigt.'],
    ['SERA', 'Das Wasser aus Schacht 0 kommt durch den Kanal nach. Wenn der Stollen vollläuft, bleibt mir nur die Luft im Anzug.'],
    ['SERA', 'Ein Notaufstieg, sagt das Schild. Und eine Pumpenstation am Ostende.'],
  ],
  waterKnee: [['SERA', 'Es steht mir schon bis zu den Knien. Es steigt schneller, als ich dachte.']],
  waterUnder: [['SYS', 'Anzug geflutet. Atemvorrat aktiv.'], ['SERA', 'Über meinem Kopf. Ich muss die Pumpen anwerfen, bevor mir die Luft ausgeht.']],
  riserDoor: [['SERA', 'Das Druckschott zum Notaufstieg. Es öffnet nicht, solange auf meiner Seite Wasser steht. Ich muss den Stollen leer pumpen.']],
  riserDoorWait: [['SERA', 'Der Druck gleicht sich aus, aber das Schott bleibt rot. Verriegelt von außen. Über irgendeine Leitung.']],
  riserDoorDrain: [['SERA', 'Der Pegel sinkt. Noch ein paar Augenblicke, dann gibt das Schott nach.']],
  pumpEnter: [['SERA', 'Zwei Lenzpumpen, Baujahr 2029, und eine Ventilmatrix. Wenn die Ventile richtig stehen, saugen sie den Stollen leer.']],
  pumpsOn: [
    ['SYS', 'Lenzpumpen laufen. Pegel sinkt.'],
    ['SERA', 'Sie ziehen. Gott sei Dank, sie ziehen.'],
  ],
  phoneRing: [['SERA', 'Ein Klingeln. Aus der Fernmeldenische. Hier unten, nach zehn Jahren, klingelt ein Telefon.']],
  phoneEarly: [['SERA', 'Eine Direktleitung nach Bergen. Kein Freizeichen. Jemand am anderen Ende entscheidet, wann sie lebt.']],
  vargaCall: [
    ['VARGA', 'Dr. Voss. Die Lenzpumpen von Stollen zwölf melden sich nach zehn Jahren zurück. Ich hätte wissen müssen, dass Sie den Kanal finden.'],
    ['SERA', 'Sie haben mich hergeholt. Sie haben meinen Namen an eine Zelle geschrieben.'],
    ['VARGA', 'Ihr Name stand dort, bevor ich ihn geschrieben habe. Das Signal hat ihn geschickt. Ich habe nur zugehört.'],
    ['VARGA', 'Das Druckschott zum Notaufstieg hängt an dieser Leitung. Erzählen Sie mir, was Sie in Labor Null gesehen haben, und ich öffne es.'],
    ['SERA', 'Und wenn nicht?'],
    ['VARGA', 'Dann öffne ich es trotzdem. Ich bin nicht Ihr Feind, Dr. Voss. Oben wartet nur niemand mehr auf Sie.'],
  ],
  dec8l_truth: [
    ['SERA', 'Sie wollen wissen, was ich gesehen habe? Hier.'],
    ['SERA', 'Akte zweiunddreißig. Die Sitzungsprotokolle. Kellers Notizen. Über Ihre eigene Leitung, an jedes Terminal in Bergen und an die Meridian.'],
    ['VARGA', '… Das war unklug, Dr. Voss. Aber es war ehrlich. Das Schott ist frei.'],
  ],
  dec8l_contain: [
    ['SERA', 'Nein. Von mir hören Sie nichts mehr.'],
    ['SERA', 'Ich reiße die Glasfaser aus der Wand. Das Display erlischt, und das Schott fällt auf Notentriegelung zurück.'],
  ],
  dec8l_awake: [
    ['SERA', 'Sie haben zwölf Jahre zugehört. Dann hören Sie jetzt richtig zu.'],
    ['SERA', 'Ich schalte die Leitung auf das Mikrofon am Bohrkopf. Direkt über Bohrung zwölf.'],
    ['VARGA', '… Das ist … das ist ihre Stimme. Hanne?'],
    ['VARGA', 'Das Schott ist frei. Gehen Sie, Voss. Bitte gehen Sie.'],
  ],
  lineAfterT: [['SERA', 'Die Leitung ist still. Irgendwo in Bergen liest jetzt jemand meine Akte.']],
  lineAfterC: [['SERA', 'Nur noch ein Stück Glasfaser, das aus der Wand hängt.']],
  lineAfterA: [['SERA', 'Aus dem Hörer kommt nur noch Summen. Sieben Töne, immer wieder.']],
  riserOpen: [['SERA', 'Das Schott springt auf Grün. Der Druck ist ausgeglichen, der Notaufstieg ist offen.']],
  riserEnter: [['SERA', 'Ein Steigschacht mit Fahrkorb. Oben ist der Meeresgrund. Und irgendwo da draußen meine Kapsel.']],
  drillEnter: [
    ['SERA', 'Der Bohrkopf. Er steht still, seit zehn Jahren. Und vor ihm im Boden ein Deckel, verschweißt.'],
    ['SERA', 'Bohrung zwölf. Darunter pulsiert es. Sieben Sekunden, Pause, sieben Sekunden.'],
  ],
  helmetFound: [['SERA', 'Ein gelber Helm. Innen eingeritzt: H. VOSS. … Mama.']],
  hanneRead: [
    ['SERA', 'Sie hat meinen Namen gesagt. Hier unten, vor zwölf Jahren. Darum kennt es ihn.'],
    ['SERA', 'Und dann ist sie hinabgestiegen. Durch Bohrung zwölf. Den Karabiner hat sie selbst geöffnet.'],
  ],
  campLogRead: [['SERA', 'Sieben Mal klopft es am Deckel. Wie die sieben Töne. Sie haben es nie aufgehört zu hören.']],
  abbild8First: [['SERA', 'Eines der Abbilder aus der Halle. Das Wasser hat es mitgerissen. Es treibt nicht, es geht. Ohne Luft, ohne Eile.']],
  abbild8Hunt: [['SERA', 'Es hört mich, sogar durch das Wasser. Lichtimpuls!']],
  shaft0Flooded: [['SERA', 'Schacht 0 ist voll Wasser. Hinter dieser Tür geht es nicht mehr nach unten. Nicht für mich.']],
  talkWren8: [['WREN', 'Sera, ich halte die Station, so gut es geht. Varga hat fast alles abgeschaltet. Geh zur Kapsel.']],
  exitOut: [
    ['SERA', 'Draußen. Meeresgrund, südöstlich der Station. Die Kapsel liegt keine dreißig Meter von hier.'],
    ['HALE', 'Sera? Sera! Ich habe dich auf dem Transponder. Ich bin über der Station, die Winde ist klar. Steig ein, und ich hole dich hoch.'],
    ['SERA', 'Hale. Bist das wirklich du?'],
    ['HALE', 'Kanal neun, Filter an. Prüf die Kennung, wenn du mir nicht traust. Aber beeil dich: Auf dem Sonar kreist etwas Großes.'],
  ],
  exitWren: [['WREN', 'Sera, du lebst! Ich sehe dich auf der Außenkamera. Geh. Ich finde einen anderen Weg nach oben, versprochen.']],
  capRide1: [['HALE', 'Kapsel verriegelt. Winde läuft. Zwanzig Meter … vierzig …']],
  capRide2: [['HALE', 'Sechzig Meter. Sera, das Sonar … der Kontakt dreht. Er kommt direkt auf das Seil zu.']],
  capRide3: [['SERA', 'Hale, zieh! Zieh!']],
  capCrash: [
    ['SERA', '…'],
    ['SERA', 'Das Seil ist gerissen. Die Kapsel ist zurückgefallen, auf den Grund. Ich lebe. Irgendwie lebe ich.'],
    ['HALE', 'Sera! Das Seil ist weg. Durchtrennt, oder durchgebissen, ich weiß es nicht. Ich habe keine zweite Kapsel an Bord.'],
    ['SERA', 'Da oben. Der Schatten. Er zieht nach Norden, zum Graben hinunter.'],
  ],
  capsuleDead: [['SERA', 'Die Kapsel ist tot. Kein Seil, keine Energie. Ich muss entscheiden, was jetzt geschieht.']],
  dec8a_truth: [
    ['SERA', 'Hale, ich schicke dir die Notboje. Alles ist darauf: Labor Null, Akte zweiunddreißig, Bohrung zwölf.'],
    ['HALE', 'Ich sehe sie aufsteigen. Ich hole sie raus. Sera … ich komme wieder. Mit einem neuen Seil.'],
  ],
  dec8a_contain: [
    ['SERA', 'Hale, dreh ab. Sofort. Was das Seil durchtrennt hat, findet auch dein Schiff.'],
    ['HALE', 'Ich lasse dich nicht …'],
    ['SERA', 'Das ist keine Bitte. Fahr.'],
    ['HALE', '… Verstanden. Die Meridian dreht ab.'],
  ],
  dec8a_awake: [
    ['SERA', 'Hale, es ist nicht zufällig über das Seil geschwommen. Es hat mich zurückgeholt.'],
    ['SERA', 'Es zieht zum Graben. Dorthin, wo sie verschwunden ist. Ich folge ihm.'],
    ['HALE', 'Sera, nein …'],
  ],
  finale8: [['SERA', 'Die Kapsel liegt still im Sand. Über mir das Licht der Meridian. Unter mir der Graben.']],
  finale8t: [['HALE', 'Boje geborgen. Es ist alles drauf, Sera. Alles. Ich bringe es nach Bergen, an Varga vorbei.']],
  finale8c: [['SERA', 'Die Meridian dreht ab. Ich habe sie weggeschickt. Jetzt bin ich wirklich allein hier unten.']],
  finale8a: [['SERA', 'Der Schatten wartet am Rand des Grabens. Er dreht sich um, als wollte er sehen, ob ich komme.']],
  finale8v: [['VARGA', 'Dr. Voss. Sie haben die Wahl getroffen, die Ihre Mutter getroffen hat. Ich hoffe, Sie finden mehr als sie.']],
  finale8w: [['WREN', 'Ich habe alles gehört, Sera. Ich bleibe in der Station. Wenn du nach unten gehst, gehe ich mit dir. Über Funk, so weit er reicht.']],
  finale8end: [['SERA', 'Es gibt keinen Weg zurück nach oben. Nur einen nach unten.']],
};

export const TERMINALS = {
  pumpctl: {
    title: 'Lenzanlage · Stollen 12',
    entries: [
      { id: 'log_pump8', log: true, label: 'Wartungshinweis', text: 'LENZANLAGE STOLLEN 12 · LETZTER LAUF 2031\n\nPumpe 1 ............ bereit\nPumpe 2 ............ bereit\nVentilmatrix ....... 9 Ventile, gekoppelt\n\nWARTUNG: Jedes Handrad schaltet sein eigenes Ventil UND die direkt angrenzenden um: oben, unten, links, rechts. Diagonal nicht.\n\nErst wenn alle neun Ventile offen stehen, bauen die Pumpen Saugdruck auf.' },
      { id: 'act_valves', label: 'Ventilmatrix', text: () => '', action: { id: 'valves', label: 'Ventile stellen', flag: 'pumpsOn', done: 'Pumpen laufen' } },
    ],
  },
  linectl: {
    title: 'Direktleitung · Leitstelle Bergen',
    entries: [
      { id: 'log_line8', log: true, label: 'Leitungsbuch', text: 'DIREKTLEITUNG STOLLEN 12 → LEITSTELLE BERGEN\n\nGlasfaser, verlegt 2029 parallel zur Bohrleitung.\nNach der Versiegelung 2031 nicht zurückgebaut.\n\nFernschaltbar durch die Leitstelle:\n  Lenzanlage Stollen 12\n  Druckschott Notaufstieg\n  Mikrofon Bohrkopf (Dauerbetrieb)\n\nMikrofon Bohrkopf: Mitschnitt seit 2031 ohne Unterbrechung.\nEmpfänger: I. Varga, persönlich.' },
      { id: 'act_answer', label: 'Leitstelle Bergen', text: () => '', action: { id: 'answerVarga', label: 'Abheben', flag: 'dec_line', done: 'Aufgelegt' } },
    ],
  },
};

export const TERMINAL_EXTRA = {};

export const NOTES = {
  hanneRec: { title: 'Tauchrekorder H. Voss', log: true, text: 'TAUCHREKORDER · HALCYON · TAUCHGANG 14 · 2029\nTranskript der letzten Aufzeichnung\n\n„Hanne Voss, Tauchgang vierzehn. Stollen zwölf, am Bohrkopf. Die Bohrung ist bei 212 Metern durchgebrochen. Darunter ist kein Fels. Darunter ist ein Hohlraum, und er ist warm.\n\nDas Signal ist hier unten keine Frequenz mehr. Es ist eine Stimme. Es wiederholt, was ich sage. Erst die Töne, dann die Wörter.\n\nIch habe Sera gesagt. Einfach nur ihren Namen, weil ich an sie gedacht habe. Und es hat ihn wiederholt. Ganz deutlich.\n\nIch steige ab. Nur zehn Meter. Ich will sehen, was es ist.\n\nWenn jemand das findet: Sagt meiner Tochter …“\n\n[Aufzeichnung endet · Restsauerstoff 41 min]' },
  campLog: { title: 'Schichtbuch der Bohrmannschaft', log: true, text: 'SCHICHTBUCH · BOHRSTOLLEN 12 · HALCYON\n\n14.03.2029  Maulwurf II bei 180 m. Gestein ungewöhnlich warm.\n02.04.2029  Durchbruch bei 212 m. Hohlraum. Dr. Voss steigt mit Sonde ab.\n02.04.2029  Dr. Voss nicht zurück. Seil intakt, Karabiner geöffnet. Von innen.\n09.04.2029  Konsortium übernimmt. Bohrmannschaft wird ausgetauscht.\n2031        Bohrung 12 versiegelt. Anordnung I. Varga.\n            Stollen wird aufgegeben.\n\nRandnotiz, andere Handschrift:\n»Nachts klopft es am Deckel. Sieben Mal. Immer sieben Mal.«' },
};

export const SCANS = {
  canal8: { name: 'Kühlkanal K-2', text: 'Ablaufkanal der Synthesehalle mit steilem Gefälle. Das Gitter am Einlauf ist von unten aufgebogen. Wasser aus Schacht 0 läuft nach.' },
  stollen: { name: 'Bohrstollen 12', text: 'Erkundungsstollen der Halcyon-Fahrt von 2029, 46 Meter lang, vom Konsortium 2031 aufgegeben. Bögen und Schienen sind korrodiert, die Lampen hängen noch am Netz der Station.' },
  maulwurf: { name: 'Bohrkopf Maulwurf II', text: 'Tunnelbohrmaschine mit Rollenmeißeln. Der Bohrkopf steht seit zehn Jahren still. Auf den Meißeln: Ablagerungen von organischem Kristall.' },
  bohrung12: { name: 'Bohrung 12', text: 'Ein senkrechter Schacht, 212 Meter tief, Deckel verschweißt. Darunter misst der Scanner Wärme und eine Druckschwankung im Takt von 7,3 Sekunden.' },
  hanneHelmet: { name: 'Taucherhelm', text: 'Ein Helm der Halcyon-Expedition, Bauart 2027. Innen eingeritzt: H. VOSS. Das Visier wurde von innen geöffnet.' },
  pumps8: { name: 'Lenzpumpen', text: 'Zwei Kreiselpumpen für das Sickerwasser des Stollens, je 90 Kubikmeter pro Stunde. Gesteuert über eine Matrix aus neun gekoppelten Ventilen.' },
  fiber8: { name: 'Direktleitung', text: 'Eine Glasfaser direkt zur Leitstelle Bergen, an keine Station angeschlossen. Sie überträgt seit 2031 ein Mikrofon am Bohrkopf.' },
  camp8: { name: 'Bohrcamp', text: 'Zwei Kojen, ein Schreibtisch, Kaffeebecher mit eingetrockneten Resten. Die Mannschaft ist 2029 überstürzt abgezogen worden.' },
  exit8: { name: 'Notausstieg 12', text: 'Eine geflutete Ausstiegskammer am Meeresgrund, mit Fahrkorb zum Bohrstollen. Auf keiner Karte der Station verzeichnet.' },
};

export const ITEMS = {};

export const DECISIONS = {
  line: {
    title: 'Vargas Leitung',
    text: 'Dr. Varga hat dich auf die Meridian gesetzt, ohne dir zu sagen, warum. Jetzt ist sie am Telefon, und ihre Leitung steuert das Schott zum Notaufstieg. Was tust du mit der Leitung?',
    options: [
      { id: 'truth', label: 'Alles durch die Leitung senden', desc: 'Akte 32, die Sitzungsprotokolle, Kellers Notizen: über Vargas eigene Leitung an jedes Terminal in Bergen und an die Meridian.' },
      { id: 'contain', label: 'Die Leitung kappen', desc: 'Du reißt die Glasfaser aus der Wand. Varga sieht und steuert hier unten nichts mehr. Und niemand hört mehr zu.' },
      { id: 'awake', label: 'Das Signal hineinlassen', desc: 'Du schaltest die Leitung auf das Mikrofon über Bohrung 12. Varga soll hören, wem sie zwölf Jahre lang zugehört hat.' },
    ],
  },
  ascent: {
    title: 'Kein Rückweg',
    text: 'Das Seil ist gerissen, die Meridian hat keine zweite Kapsel. Oben wartet Hale. Unten zieht der Schatten zum Graben, dorthin, wo deine Mutter verschwunden ist. Was tust du?',
    options: [
      { id: 'truth', label: 'Die Datenboje starten', desc: 'Die Notboje der Kapsel steigt mit allem, was du gesammelt hast, zur Oberfläche. Wenigstens die Wahrheit kommt nach oben.' },
      { id: 'contain', label: 'Hale wegschicken', desc: 'Du befiehlst Hale abzudrehen, bevor der Schatten die Meridian findet. Niemand kommt mehr herunter. Niemand wird mehr geholt.' },
      { id: 'awake', label: 'Dem Schatten folgen', desc: 'Er ist nicht zufällig über das Seil geschwommen. Er zieht zum Graben, und du folgst ihm.' },
    ],
  },
};
