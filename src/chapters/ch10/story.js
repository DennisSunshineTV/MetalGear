// Kapitel 10 · The Origin – Texte, Notizen, Scans und Entscheidungen im Hohlraum unter dem Schlund.

export const CHAPTER = { no: 10, title: 'The Origin', next: 'The Last Decision' };

export const SPEAKERS = {
  URSPRUNG: { name: 'Der Ursprung', cls: 'echo', pitch: 0.7, rate: 0.82 },
};

export const INTRO_CARDS = [
  'Kapitel 10 · The Origin',
  'Unter dem Schlund liegt ein Hohlraum, größer als die Station.',
  'Das Wasser ist warm. Etwas atmet darin, alle 7,3 Sekunden.',
  'Hier ist deine Mutter vor zwölf Jahren angekommen.',
];

export const DIALOGUES = {
  ch10start: [
    ['SERA', 'Grund. Ich bin unten.'],
    ['SYS', 'Wassertemperatur: 21 Grad. Tiefe: 138 Meter unter dem Meeresgrund.'],
    ['SERA', 'Warm wie ein Sommersee. Und es riecht nach nichts. Das ist das Unheimlichste daran.'],
  ],
  ch10startT: [['SERA', 'Ganz oben, wo der Schlund beginnt, blinkt der Transponder. Ein winziger Stern. Mehr Verbindung habe ich nicht.']],
  ch10startC: [['SERA', 'Über mir ist der Gang verschüttet. Niemand kommt nach. Ich auch nicht mehr hinauf.']],
  ch10startA: [['SERA', 'Er hat mich bis hierher getragen und ist im Dunkeln verschwunden. Meine Lampe brennt wieder. Ich weiß nicht, ob ich sie angemacht habe.']],
  ch10startH: [['SERA', 'Sie hat meinen Namen gesagt, dort oben. Wenn sie hier unten ist, finde ich sie.']],
  veinsEnter: [
    ['SERA', 'Die Wände sind von roten Adern durchzogen. Sie pochen.'],
    ['SERA', 'Sieben Komma drei Sekunden. Derselbe Takt wie das Signal. Wie die Druckschwankung auf Hannes Sonar.'],
  ],
  pulseFirst: [
    ['SYS', 'Druckwelle. 2,4 bar über Umgebung.'],
    ['SERA', 'Das ging durch mich hindurch wie ein Schlag in die Brust. Die Knoten dort, die senden das aus.'],
    ['SERA', 'Beim nächsten Mal will ich Fels zwischen mir und ihnen haben. Hinter die Säulen.'],
  ],
  pulseHit: [['SERA', 'Zu spät! Ich muss hinter die Säulen, bevor es wieder pocht.']],
  pulseCover: [['SERA', 'Der Fels fängt es ab. Gut. Im Takt bleiben.']],
  voicesEnter: [
    ['SERA', 'Eine Halle voller Membranen. Sie zittern, wenn ich spreche.'],
    ['SERA', 'Und da sind Gestalten. Lichtgestalten, wie in der Funkkuppel. Halcyon-Anzüge.'],
    ['SERA', 'Leise. Ganz leise.'],
  ],
  echoHunt10: [['SERA', 'Es hat mich gehört! Lichtimpuls, jetzt!']],
  echoTouch10: [['SERA', 'Es greift durch mich durch … Es weiß, wie sich ein Anzug von innen anfühlt.']],
  echoFlash10: [['SERA', 'Zerstoben. Aber hier unten kommen sie schneller zurück.']],
  echoListen10: [['SERA', 'Er steht nur da und hört zu. Wie Halvorsen auf den Fotos, mit verschränkten Armen.']],
  voiceWall: [
    ['SERA', 'Die große Membran. Sie spricht.'],
    ['ECHO', '… Nereid-9, Kontrollraum, Statusbericht für Bergen …'],
    ['ECHO', '… Lindqvist hier, ich höre es auch, Doktor, sieben Töne …'],
    ['HANNE', '… Hanne Voss, Tauchgang vierzehn. Ich bin unten …'],
    ['ECHO', 'Mama?'],
    ['SERA', 'Das … das war ich. Mit sieben. Am Telefon.'],
    ['SERA', 'Es hat alles aufbewahrt. Jede Stimme, die je hier unten angekommen ist.'],
  ],
  dec10v_truth: [
    ['SERA', 'Ich zeichne alles auf. Jede Stimme, mit Zeitstempel.'],
    ['SYS', 'Aufzeichnung läuft. Kanäle: 214.'],
    ['SERA', 'Wenn das hier vorbei ist, soll niemand sagen können, es hätte das nicht gegeben.'],
  ],
  dec10v_contain: [
    ['SERA', 'Eine Fackel. Mitten in die Membran.'],
    ['SERA', 'Sie schreit nicht. Sie verstummt nur, Stück für Stück. Die Gestalten sind fort.'],
    ['SERA', 'Und irgendwo im Fels pocht es jetzt härter.'],
  ],
  dec10v_awake: [
    ['SERA', 'Hier ist Sera. Ich bin nicht mehr sieben. Ich bin gekommen, um euch zu hören.'],
    ['ECHO', 'Sera.'],
    ['SERA', 'Die Gestalten bleiben stehen. Und der Takt in den Wänden wird ruhiger.'],
  ],
  passEnter: [['SERA', 'Ein langer Gang nach Süden. Am Boden Kratzspuren von Stiefeln. Alt, voller Sediment.']],
  boreEnter: [
    ['SERA', 'Ein Stahlrohr kommt aus der Decke. Verrohrung, Durchmesser anderthalb Meter.'],
    ['SERA', 'Bohrung 12. Hier ist sie herausgekommen, ganz unten. Und hier hat sie gewohnt.'],
  ],
  recorderTaken: [
    ['SERA', 'Ihr Diktiergerät. Die letzte Aufnahme ist vom 3. April 2029.'],
    ['HANNE', 'Ich höre sie wieder. Seras Stimme. Sie fragt, wann ich nach Hause komme.'],
    ['HANNE', 'Ich weiß, dass das nicht Sera ist. Sera ist in Bergen und schläft. Es hat ihre Stimme aus meinem Telefon gelernt.'],
    ['HANNE', 'Aber es fragt mit ihrer Stimme. Und ich kann nicht anders, als zu antworten.'],
    ['SERA', '… Sie wusste es. Sie wusste, dass es nicht ich war. Und ist trotzdem gegangen.'],
  ],
  slateRead: [['SERA', 'Sie hat das Ringtor geöffnet. Drei Ringe, jeder Druckpunkt dreht zwei davon.']],
  diveRead: [['SERA', 'Tauchgang vierzehn hat nie geendet. Ihr Computer zählt einfach weiter.']],
  ringEnter: [
    ['SERA', 'Ein Ring aus Stein, so groß wie ein Tor. Nicht gemeißelt. Gewachsen.'],
    ['SERA', 'Dahinter spannt sich eine Membran. Und dahinter leuchtet es.'],
  ],
  ringNoNote: [['SERA', 'Drei Ringe und drei Stellen, an denen der Stein warm ist. Hanne hat hier etwas hinterlassen, eine Skizze vielleicht.']],
  ringOpen: [
    ['SYS', 'Druckabfall vor dem Ring.'],
    ['SERA', 'Die Membran reißt auf. Der Weg ist frei.'],
    ['SERA', 'Und das Pochen ist lauter geworden. Als hätte jemand eine Tür zu einem Herzen aufgemacht.'],
  ],
  coreEnter: [
    ['SERA', 'Da ist es.'],
    ['SERA', 'Kein Sender, keine Maschine. Ein Herz aus Fäden, so hoch wie die Halle. Es leuchtet, wenn es schlägt.'],
    ['SERA', 'Und sein Schlag ist hier stärker als in den Adern. Die Wurzeln geben Deckung.'],
  ],
  coreInner: [
    ['SERA', 'Ganz nah am Herzen geht die Welle über mich hinweg. Wie im Auge eines Sturms.'],
    ['SERA', 'Ein Halcyon-Anzug. In die Fäden eingewachsen.'],
    ['SERA', 'Er ist leer.'],
  ],
  originTouch: [
    ['SERA', 'Ich lege die Hand an das Leuchten.'],
    ['URSPRUNG', 'Wer bist du?'],
    ['SERA', 'Das ist ihre Stimme. Aber es ist nicht sie, die fragt.'],
  ],
  dec10o_truth: [
    ['SERA', 'Ich bin Sera Voss. Ich komme von Nereid-9. Ich bin hier, weil du nach mir gerufen hast.'],
    ['URSPRUNG', 'Sera Voss. Nereid-9. Gerufen.'],
    ['SERA', 'Es wiederholt jedes Wort. Als würde es lernen, wie man eine Antwort gibt.'],
  ],
  dec10o_contain: [
    ['SERA', 'Ich sage nichts.'],
    ['URSPRUNG', 'Wer bist du? … Wer bist du?'],
    ['SERA', 'Es fragt in allen Stimmen, die es hat. Ich nehme die Hand weg. Es bekommt nichts von mir, was es sich nicht schon genommen hat.'],
  ],
  dec10o_awake: [
    ['SERA', 'Ich lasse es hinein. In meine Erinnerung, so wie in ihre.'],
    ['SERA', 'Der Hafen in Bergen. Eine viel zu große Jacke. Ihre Hand an meinem Kopf.'],
    ['URSPRUNG', 'Sera. Mein Kind.'],
  ],
  finale10: [
    ['SERA', 'Das Herz leuchtet auf, heller als je zuvor. Und dann sehe ich es.'],
    ['SERA', 'Es ist kein Sender. Es ist ein Gedächtnis. Alles, was je hier unten angekommen ist, bewahrt es auf. Jeden Ton, jede Stimme, jeden Gedanken.'],
  ],
  finale10t: [['SERA', 'Und es will verstanden werden. Deshalb hat es gerufen. Mit den Stimmen, die es hatte.']],
  finale10c: [['SERA', 'Es greift nach mir, und ich lasse es nicht. Es ist hungrig. Nicht nach Fleisch. Nach Erinnerung.']],
  finale10a: [['SERA', 'Ich sehe, was es gesehen hat. Hanne, die zu ihm hinabsteigt, mit offenen Augen. Sie hat keine Angst.']],
  finale10v: [['ECHO', 'Hier ist Sera. Ich bin gekommen, um euch zu hören.']],
  finale10end: [
    ['SERA', 'Meine Mutter ist nicht gestorben. Sie ist hier. In ihm.'],
    ['SERA', 'Und es wartet darauf, was ich als Nächstes tue.'],
  ],
  talkWren10: [['SERA', 'Kein Funk hier unten. Nur das Pochen.']],
};

export const TERMINALS = {};
export const TERMINAL_EXTRA = {};

export const NOTES = {
  hanneSlate10: { title: 'Schreibtafel H. Voss', log: true, text: 'SCHREIBTAFEL · H. VOSS · HOHLRAUM\n\nTag 1  Unten. 21 Grad. Lager am Fuß der Bohrung. Halvorsen kann mich nicht mehr hören.\n\nTag 2  Im Süden steht ein Ring aus Stein, dahinter eine Membran. Drei warme Stellen am Fuß des Rings: Druckpunkte. Jeder dreht zwei der drei Ringe um eine Achtel.\n  I  = außen + Mitte\n  II = Mitte + innen\n  III = außen + innen\nWenn alle drei Zeichen oben stehen, öffnet er sich.\n\nTag 3  Er ist offen. Dahinter schlägt es.\nIch gehe morgen.' },
  diveLog10: { title: 'Tauchcomputer H. Voss', log: true, text: 'TAUCHCOMPUTER · HALCYON · H. VOSS\n\nTauchgang ........ 14\nBeginn ........... 01.04.2029, 22:40\nMaximaltiefe ..... 138 m unter Grund\nWasser ........... 21 °C\nDauer ............ 105.186 h 18 min (läuft)\n\nLetzte Bewegung: 04.04.2029, 03:51\nRichtung: Ringtor\n\nWARNUNG: Gerät seit 12 Jahren nicht abgelegt.' },
  ringNote10: { title: 'Skizze am Ringtor', log: true, text: 'Ein Blatt aus Hannes Notizbuch, unter einen Stein geklemmt. Drei Kreise ineinander, jeder mit einem Zeichen. Pfeile zu drei warmen Stellen am Fuß des Rings.\n\n»I dreht außen und Mitte.\nII dreht Mitte und innen.\nIII dreht außen und innen.\nAlle Zeichen nach oben.\nKeine Gewalt. Es merkt sich, wer es grob anfasst.«' },
};

export const SCANS = {
  land10: { name: 'Schlundgrund', text: 'Der Boden des Hohlraums unter dem Schlund. Aus der Tiefe steigt warmes Wasser auf, 21 Grad. Kein Sediment aus dem Graben: Die Strömung trägt alles nach oben.' },
  node10: { name: 'Herzknoten', text: 'Ein Knoten aus gewachsenem Gewebe in der Wand. Er zieht sich im Takt von 7,3 Sekunden zusammen und schickt eine Druckwelle durch das Wasser. Fels dämpft sie fast ganz.' },
  pillar10: { name: 'Säule', text: 'Eine Felssäule zwischen Boden und Decke. Rote Adern ranken sich darum, aber sie selbst ist massiver Basalt. Gute Deckung vor der Druckwelle.' },
  voices10: { name: 'Stimmenwand', text: 'Eine Membran, so dünn wie eine Seifenblase und drei Meter hoch. Sie schwingt in Mustern, die menschlichen Stimmen entsprechen. Der Scanner zählt über 200 verschiedene Sprecher.' },
  bore10: { name: 'Bohrung 12 · Austritt', text: 'Das untere Ende der Verrohrung von Bohrung 12. Darüber 98 Meter Stahlrohr bis zum Stollen. Ein Seil hängt heraus, Halcyon-Gelb, bis zum Boden.' },
  ring10: { name: 'Ringtor', text: 'Drei ineinanderliegende Ringe aus mineralisiertem Gewebe. Sie lassen sich drehen. In jedem Ring ist ein Zeichen eingewachsen. Die Membran dahinter ist gespannt wie ein Trommelfell.' },
  heart10: { name: 'Der Ursprung', text: 'Ein Gebilde aus Millionen leuchtender Fäden, vom Boden bis zur Decke. Die Signatur deckt sich mit dem Signal, mit den Kristallen der Höhlen und mit der Druckschwankung im Graben. Es lebt. Und es denkt.' },
  suit10: { name: 'Halcyon-Anzug', text: 'Ein Tauchanzug der Halcyon-Erkundung, Typ HX-2. Auf dem Brustschild: H. VOSS. Der Anzug ist von innen geöffnet worden und leer.' },
};

export const ITEMS = {
  recorder: { name: 'Hannes Diktiergerät', icon: 'recorder', desc: 'Ein wasserdichtes Diktiergerät der Halcyon. Die letzte Aufnahme ist vom 3. April 2029.' },
};

export const DECISIONS = {
  voices: {
    title: 'Die Stimmenwand',
    text: 'Die Membran bewahrt jede Stimme auf, die je hier unten angekommen ist: die Besatzung, deine Mutter, du selbst als Kind. Die Lichtgestalten in der Halle sind aus ihr gemacht. Was tust du?',
    options: [
      { id: 'truth', label: 'Alle Stimmen aufzeichnen', desc: 'Du nimmst jede Stimme mit Zeitstempel auf. Niemand soll später sagen können, es hätte das nicht gegeben.' },
      { id: 'contain', label: 'Die Membran verbrennen', desc: 'Eine Leuchtfackel mitten hinein. Die Lichtgestalten verschwinden. Aber das Herz im Fels wird es spüren.' },
      { id: 'awake', label: 'Den Stimmen antworten', desc: 'Du sprichst zu ihnen, mit deiner eigenen Stimme. Vielleicht hören sie dann auf, dich zu jagen.' },
    ],
  },
  origin: {
    title: 'Die Frage des Ursprungs',
    text: 'Der Ursprung spricht mit der Stimme deiner Mutter. Er stellt eine einzige Frage: »Wer bist du?«',
    options: [
      { id: 'truth', label: 'Die Wahrheit sagen', desc: 'Du nennst deinen Namen, die Station, warum du gekommen bist. Alles, was es von dir wissen will, sagst du offen.' },
      { id: 'contain', label: 'Schweigen', desc: 'Du gibst ihm nichts. Kein Wort, keinen Namen. Was es von dir weiß, hat es sich genommen. Mehr nicht.' },
      { id: 'awake', label: 'Es in deine Erinnerung lassen', desc: 'Du lässt das Leuchten in deine Erinnerung sehen, so wie es in die deiner Mutter gesehen hat.' },
    ],
  },
};
