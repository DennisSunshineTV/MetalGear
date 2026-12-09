// Kapitel 12 · Abyssal – Texte, Notizen, Scans, die letzte Entscheidung und die drei Enden.

export const CHAPTER = { no: 12, title: 'Abyssal', next: null };

export const SPEAKERS = {
  HANNE12: { name: 'Hanne Voss', cls: 'echo', pitch: 1.08, rate: 0.9, voice: 'w4' },
  KIND: { name: 'Sera · sieben Jahre', cls: 'echo', pitch: 1.6, rate: 1.05 },
  ILONA: { name: 'Ilona Varga · Halcyon 2029', cls: 'echo', pitch: 0.98, rate: 1.0, voice: 'w3' },
  HALVORSEN: { name: 'Halvorsen · Nereid-9', cls: 'echo', pitch: 0.82, rate: 0.95, voice: 'm2' },
};

export const INTRO_CARDS = [
  'Kapitel 12 · Abyssal',
  'Unter dem Ursprung reicht der Graben weiter hinab, als je ein Sonar gemessen hat.',
  'Dort unten bewahrt etwas auf, was es nicht vergessen will.',
  'Und dort singt jemand.',
];

export const DIALOGUES = {
  ch12start: [
    ['SYS', 'Tiefe: 186 Meter unter dem Meeresgrund. Wassertemperatur: 9 Grad.'],
    ['SERA', 'Kälter als am Ursprung. Und dunkler. Das Leuchten der Fäden reicht nicht bis hier herunter.'],
  ],
  ch12startT: [
    ['SERA', 'Die Boje sendet noch. In ein paar Tagen wimmelt es über dem Graben von Schiffen.'],
    ['SERA', 'Bevor sie kommen, wollte ich es selbst sehen. Das bin ich ihr schuldig.'],
    ['WREN', 'Ich habe dich am Glockenkabel, Sera. Funk geht, solange das Kabel hält. Sag mir, was du siehst.'],
  ],
  ch12startC: [
    ['SERA', 'Die Ladung hat den Schlund verschüttet. Aber darunter ist der Boden aufgerissen. Es gibt noch einen Weg nach unten.'],
    ['SERA', 'Und den einzelnen Ton, den Wren gehört hat, höre ich jetzt auch. Er kommt von hier.'],
    ['WREN', 'Ich habe dich am Glockenkabel, Sera. Ich will wissen, was da unten noch ist. Und ich will dich zurück.'],
  ],
  ch12startA: [
    ['SERA', 'Der warme Strom hat mich am Ursprung vorbeigetragen. Tiefer. Immer tiefer.'],
    ['SERA', 'Kein Funk, kein Seil. Nur ich und der Takt, und der ist hier unten langsamer.'],
  ],
  ch12goal: [['SERA', 'Ein Gang nach Osten. Die Fäden an den Wänden zeigen alle in dieselbe Richtung.']],
  pathEnter12: [['SERA', 'Ich höre etwas. Ganz leise. Eine Melodie, immer wieder dieselben sieben Töne.']],
  hallEnter12: [
    ['SERA', 'Eine Halle. In der Mitte eine Säule aus Fäden, die bis an die Decke reicht.'],
    ['SERA', 'Und rundherum Türen. Echte Türen, aus Stahl und Holz. Hier unten.'],
    ['SERA', 'Lichtgestalten. Wie in der Halle der Stimmen. Aber sie wirken verloren, als wüssten sie nicht mehr, wer sie sind. Leise sein.'],
  ],
  hallWren: [['WREN', 'Sera, dein Signal wird schwächer. Die Fäden schlucken den Funk. Ich bleibe dran, so lange es geht.']],
  firstRoom12: [
    ['SERA', 'Hier drin ist es trocken. Das kann nicht sein.'],
    ['SERA', 'Er hat diese Räume nachgebaut. Aus Erinnerungen. Wand für Wand.'],
    ['SERA', 'Aber im Licht meiner Lampe sieht alles leer aus, wie eine Kulisse. Vielleicht muss ich sie ausmachen.'],
  ],
  darkFirst12: [['SERA', 'Da. Jetzt sehe ich es. Die Erinnerung zeigt sich nur im Dunkeln.']],
  forgetLearn12: [['SERA', 'Je länger ich im Dunkeln bin, desto mehr verschwimmt. Meine eigenen Erinnerungen werden leiser. Die Lampe holt sie zurück.']],
  forget40: [['SERA', 'Mir wird kalt im Kopf. Ich weiß nicht mehr, wie Wrens Stimme klingt. Ich brauche Licht.']],
  forget15: [['SERA', 'Wer … nein. Ich bin Sera. Sera Voss. Licht. Jetzt.']],
  halcyonEnter12: [['SERA', 'Das Deck der Halcyon. Ich kenne es von dem Foto in Vargas Kabine.']],
  homeEnter12: [['SERA', 'Das ist … mein Zimmer. In Bergen. Das Fenster zum Hafen. Ich war sieben.']],
  controlEnter12: [['SERA', 'Der Kontrollraum von Nereid-9. Aber nicht so, wie ich ihn gefunden habe. Hier brennt noch Licht.']],
  fragHalcyon: [
    ['SERA', 'Ich berühre das Licht, und das Deck füllt sich mit Stimmen.'],
    ['ILONA', 'Hanne, das ist Rauschen. Seit drei Tagen hören wir nichts als Rauschen.'],
    ['HANNE12', 'Es ist kein Rauschen. Es hat einen Takt. Hör doch hin.'],
    ['HANNE12', 'Warte, das Telefon. Das ist Sera. Sie will mir ihr Lied vorsingen, bevor sie schläft.'],
    ['KIND', 'A, C, D, A … Mama, hörst du zu?'],
    ['HANNE12', 'Ich halte dich ans Hydrofon, mein Herz. Dann hört das Meer auch zu.'],
    ['ILONA', '… Hanne. Das Sonar. Da unten antwortet etwas.'],
    ['SERA', 'Dieselben Töne. Aus der Tiefe. Zum allerersten Mal.'],
  ],
  fragHome: [
    ['SERA', 'Das Licht über dem Bett wird warm, und irgendwo klingelt ein Telefon.'],
    ['KIND', 'Mama? Wann kommst du nach Hause?'],
    ['HANNE12', 'Bald, mein Herz. Wir haben etwas gefunden. Etwas, das singen kann wie du.'],
    ['KIND', 'Singst du mir das Lied? Das mit den Sternen?'],
    ['HANNE12', 'Mach die Augen zu. A … C … D …'],
    ['SERA', 'Das Lied. Sie hat es jeden Abend gesungen. Ich hatte es vergessen. Ganz und gar.'],
    ['SERA', 'A, C, D, A, E, D, C. Das ist kein Signal. Das ist ihr Schlaflied.'],
  ],
  fragControl: [
    ['SERA', 'Die Pulte leuchten auf. Es ist Nacht auf Nereid-9, Monate bevor ich kam.'],
    ['HALVORSEN', 'Kontrollraum an alle. Hört ihr das? Auf dem Hydrofon. Sieben Töne.'],
    ['ECHO', 'Lindqvist hier. Das klingt wie … ein Kinderlied.'],
    ['HALVORSEN', 'Dann singen wir es zurück. Wenn es antwortet, haben wir den Beweis für Bergen.'],
    ['SERA', 'Sie haben ihm geantwortet. Einer nach dem anderen. Und es hat jede Stimme behalten.'],
  ],
  fragLeft2: [['SERA', 'Ein Splitter aus Licht bleibt in meiner Hand. Warm. Hinter den anderen Türen warten noch zwei.']],
  fragLeft1: [['SERA', 'Noch eine Tür. Noch eine Erinnerung.']],
  fragAll12: [
    ['SERA', 'Drei Erinnerungen. Die Halcyon, mein Zimmer, die Station. Alle drei beginnen mit demselben Lied.'],
    ['SERA', 'Im Osten der Halle wird ein Licht heller. Als hätte es auf mich gewartet.'],
  ],
  fragWren: [['WREN', 'Sera … das Lied. Ich habe es all die Zeit für ein Signal gehalten. Es ist ein Schlaflied?']],
  gateEnter12: [['SERA', 'Ein Bogen aus Licht, dahinter eine Membran. Sie zittert, wenn ich summe.']],
  songEarly: [['SERA', 'Die Membran wartet auf etwas. Ich weiß noch nicht, worauf. Erst die Erinnerungen hinter den Türen.']],
  songTouch: [['SERA', 'Sie spielt mir die Töne vor. Ich soll sie zurücksingen. So wie damals.']],
  songOpen: [
    ['SYS', 'Akustische Resonanz. Die Membran öffnet sich.'],
    ['SERA', 'Ich habe es gesungen. Zum ersten Mal seit zwanzig Jahren.'],
    ['URSPRUNG', 'Sera.'],
  ],
  echoHunt12: [['SERA', 'Es hat mich gehört! Lichtimpuls!']],
  echoTouch12: [['SERA', 'Kalte Hände … Es wollte wissen, wer ich bin.']],
  echoFlash12: [['SERA', 'Zerstoben. Sie kommen wieder. Sie haben ja sonst nichts.']],
  echoListen12: [['SERA', 'Er steht nur da. Als wollte er sich an etwas erinnern.']],
  deepEnter12: [
    ['SERA', 'Eine Höhle, so groß wie eine Kathedrale. Und darin liegt etwas.'],
    ['SERA', 'Ein Körper. Halb im Fels, halb im Wasser. Er atmet. Langsam, alle neunzehn Sekunden.'],
    ['SERA', 'Und davor steht jemand.'],
  ],
  hanneTalk: [
    ['HANNE12', 'Sera.'],
    ['SERA', 'Mama.'],
    ['HANNE12', 'Du bist groß geworden. Du hast meine Hände.'],
    ['SERA', 'Bist du das wirklich?'],
    ['HANNE12', 'So viel von mir, wie er bewahren konnte. Er ist alt, Sera. Älter als das Meer über ihm. Und er vergisst.'],
    ['HANNE12', 'Jeder Schlag kostet ihn etwas. Ein Bild, eine Stimme, einen Gedanken. Deshalb sammelt er. Nicht aus Hunger. Aus Angst.'],
    ['SERA', 'Und das Signal? Zwölf Jahre lang?'],
    ['HANNE12', 'Das war ich. Ich habe ihm unser Lied beigebracht. Ich konnte nicht mehr nach oben. Aber ein Lied kann es.'],
    ['HANNE12', 'Und weißt du, warum er es so gut kann? Weil du es ihm zuerst vorgesungen hast. Am Telefon, auf der Halcyon.'],
    ['SERA', 'Das Erste, was er je von uns gehört hat …'],
    ['HANNE12', '… war ein Kind, das ein Schlaflied singt. Deshalb ruft er dich. Du warst die Erste.'],
    ['SERA', 'Deshalb stand mein Name auf der Zelle in Labor Null. Varga wusste es.'],
    ['HANNE12', 'Ilona hat es immer gewusst. Sie hat sich nur nie getraut, ihm zu antworten.'],
  ],
  hanneOriginT: [['HANNE12', 'Du hast ihm oben am Herzen deinen Namen gesagt. Er hat ihn sich gemerkt. Er sagt ihn jetzt öfter als meinen.']],
  hanneOriginC: [['HANNE12', 'Du hast ihm oben am Herzen nichts gegeben. Er hat es respektiert. Er trifft nicht oft jemanden, der nein sagt.']],
  hanneOriginA: [['HANNE12', 'Du hast ihn in deine Erinnerung gelassen. Ich habe dich darin gesehen. Den Hafen. Die viel zu große Jacke.']],
  hanneFutureT: [['HANNE12', 'Bald kommen sie alle, sagst du. Das ist gut. Er soll nicht mehr allein erinnern.']],
  hanneFutureC: [['HANNE12', 'Die Ladung hat ihn verletzt. Er hat sich hierher zurückgezogen, ganz nach unten. Ich bin dir nicht böse. Er auch nicht.']],
  hanneFutureA: [['HANNE12', 'Du bist geschwommen, ohne Seil. Wie ich damals. Das hätte ich dir nie gewünscht. Und doch bin ich froh.']],
  hanneAsk: [['HANNE12', 'Jetzt muss ich dich etwas fragen, bevor er auch mich vergisst. Was wird aus mir, Sera? Aus dem, was von mir übrig ist?']],
  hanneAgain: [['HANNE12', 'Ich bin hier. Entscheide in Ruhe, mein Herz.']],
  hanneEarly: [['SERA', 'Sie dreht sich nicht um. Noch nicht.']],
  dec12_truth: [
    ['SERA', 'Ich nehme dich mit. Deine Stimme, dein Lied, alles. Oben sollen alle hören, was er bewahrt. Und wer du warst.'],
    ['HANNE12', 'Dann sing es ihnen vor. So wie mir.'],
    ['SYS', 'Aufzeichnung läuft. Speicher: Hanne Voss, vollständig.'],
  ],
  dec12_contain: [
    ['SERA', 'Ich lasse dich gehen. Dich und ihn. Er soll schlafen dürfen, ohne Angst. Und ohne uns.'],
    ['HANNE12', 'Danke. Das ist das Schwerste, was man einem Menschen sagen kann. Und das Liebste.'],
  ],
  dec12_awake: [
    ['SERA', 'Ich bleibe. Er soll nicht mehr vergessen. Wir erinnern ihn gemeinsam, du und ich.'],
    ['HANNE12', 'Mein mutiges Kind. Mach die Lampe aus. Hier unten sieht man mit dem Herzen.'],
  ],
  finale12: [['SERA', 'Das Älteste hebt sich ein wenig, wie ein Brustkorb beim Einatmen. Und dann singt es.']],
  finale12t: [
    ['HANNE12', 'A … C … D … A …'],
    ['SERA', 'Ich singe mit. Laut, ins Mikrofon meines Anzugs, damit es oben jeder hört.'],
    ['SERA', 'Ihre Gestalt wird blasser, aber ihre Stimme bleibt. In meinem Anzug, in der Aufnahme, in mir.'],
  ],
  finale12c: [
    ['HANNE12', 'Schlaf jetzt.'],
    ['SERA', 'Das Leuchten in ihren Händen wird schwächer. Dann in den Fäden. Dann im ganzen Körper.'],
    ['SERA', 'Der Takt wird langsamer. Neunzehn Sekunden. Dreißig. Eine Minute. Dann nur noch Stille.'],
    ['SERA', 'Leb wohl, Mama.'],
  ],
  finale12a: [
    ['SERA', 'Ich lege die Lampe auf den Boden und mache sie aus.'],
    ['SERA', 'Es ist nicht dunkel. Überall sind Lichter, Erinnerungen, Stimmen. Und ihre Hand an meinem Kopf.'],
    ['URSPRUNG', 'Sera. Hanne. Sera.'],
    ['SERA', 'Er hört auf zu vergessen.'],
  ],
  finale12wren: [['WREN', 'Sera? Ich höre dich. Ich höre euch beide. Komm nach Hause.']],
  finale12wrenA: [['WREN', 'Sera? Die Glocke kommt leer hoch … Sera!']],
  finale12end: [['SERA', 'Ganz unten, am Grund von allem, war kein Ungeheuer. Nur ein Lied, das niemand vergessen wollte.']],
  talkWren12: [['WREN', 'Ich bin am Kabel, Sera. Ich höre jeden Atemzug.']],
  talkWren12A: [['SERA', 'Kein Funk hier unten. Nur das Lied.']],
};

export const TERMINALS = {};
export const TERMINAL_EXTRA = {};

export const NOTES = {
  halcyonLog12: { title: 'Bordbuch MS Halcyon', log: true, text: 'BORDBUCH · MS HALCYON · ERKUNDUNG NEREID-GRABEN\n\n29.03.2029  Hydrofon H-2 zeichnet ein periodisches Signal auf. Takt 7,3 s. Dr. Varga: Störgeräusch.\n\n01.04.2029  22:14  Privater Satellitenanruf Dr. H. Voss. Die Tochter singt. Dr. Voss hält den Hörer an den Hydrofon-Lautsprecher.\n22:15  ANTWORT aus 312 m Tiefe. Tonfolge identisch: A – C – D – A – E – D – C.\n22:40  Dr. Voss beginnt Tauchgang 14.\n\n03.04.2029  Dr. Varga ordnet Funkstille an. Der Eintrag vom 01.04. ist zu löschen.\n\n(Der Eintrag ist nicht gelöscht. Jemand hat ihn mit Bleistift umrahmt.)' },
  hanneLetter12: { title: 'Brief an Sera', log: true, text: 'Bergen, 27. März 2029\n\nMein Herz,\n\nwenn du das liest, bin ich schon auf der Halcyon. Tante Ilona passt auf mich auf, versprochen.\n\nIch habe dir unser Lied auf den Anrufbeantworter gesungen, falls du nicht einschlafen kannst. Sieben Töne, wie sieben Sterne.\n\nWenn du es singst, höre ich es, egal wo ich bin. Das ist ein Mama-Versprechen.\n\nDeine Mama\n\n(Der Brief ist nie abgeschickt worden. Er liegt so da, wie sie ihn zurückgelassen hat.)' },
  stationLog12: { title: 'Schichtbuch Nereid-9', log: true, text: 'SCHICHTBUCH · KONTROLLRAUM · NEREID-9\n\n14.08.  02:10  Hydrofon meldet eine Tonfolge, sieben Töne. Wiederholt sich. (Halvorsen)\n02:40  Lindqvist meint, es sei ein Kinderlied. Keiner kennt es.\n03:05  Halvorsen ordnet einen Antwortversuch an. Die Schicht singt die Folge über den Unterwasserlautsprecher.\n03:06  Antwort. Diesmal mit Stimmen. Mit UNSEREN Stimmen.\n\n(Darunter, in anderer Handschrift:)\nNicht mehr antworten. Es lernt.' },
};

export const SCANS = {
  abyss12: { name: 'Der Abgrund', text: 'Ein Spalt unter dem Hohlraum des Ursprungs, 186 Meter unter dem Meeresgrund. Das Wasser ist hier wieder kalt, 9 Grad. Kein Sonar hat diese Tiefe je erfasst.' },
  bell12: { name: 'Tauchglocke der ARGUS', text: 'Eine Rettungsglocke des Konsortiums an einem Stahlseil. Über das Seil laufen Funk und Strom. Der Weg zurück nach oben.' },
  pillar12: { name: 'Säule der Erinnerung', text: 'Tausende Fäden, zu einer Säule verdrillt. In jedem schwingt ein anderes Muster. Der Scanner erkennt Bruchstücke von Sprache, Musik und Bildern. Ein Archiv, das sich selbst abspielt.' },
  halcyon12: { name: 'Erinnerung: Halcyon', text: 'Ein Nachbau aus Fels und gewachsenem Gewebe, Wand für Wand dem Deck der Halcyon nachempfunden. Im Licht der Lampe ist er leer. Im Dunkeln nicht.' },
  home12: { name: 'Erinnerung: Kinderzimmer', text: 'Seras Zimmer in Bergen, 2029, so wie Hanne es zuletzt gesehen hat. Der Scanner findet keine Möbel. Nur die Erinnerung daran.' },
  control12: { name: 'Erinnerung: Kontrollraum', text: 'Der Kontrollraum von Nereid-9, wie die Besatzung ihn gesehen hat. Die Uhr an der Wand zeigt 02:10. Die Nacht, in der das Signal die Station erreichte.' },
  gate12: { name: 'Die Schwelle', text: 'Eine Membran in einem Bogen aus mineralisiertem Gewebe. Sie schwingt bei Tönen zwischen 440 und 784 Hertz mit. Genau die Töne des Signals.' },
  eldest12: { name: 'Das Älteste', text: 'Ein Körper, dreißig Meter lang, halb im Fels. Gewebe, Fäden, Knochen aus Kalk. Der Ursprung ist nur ein Ausläufer davon. Puls: alle 19 Sekunden, langsamer werdend.' },
  hanne12: { name: 'Hanne Voss', text: 'Eine Gestalt aus Licht und Fäden. Gesicht, Stimme und Bewegungen stimmen mit den Aufnahmen von Dr. Hanne Voss überein. Keine Körpertemperatur. Aber ein Herzschlag, im Takt des Ältesten.' },
};

export const ITEMS = {
  shard: { name: 'Erinnerungssplitter', icon: 'shard', desc: 'Ein Splitter aus Licht aus einer der nachgebauten Erinnerungen. Er ist warm und summt leise sieben Töne.' },
};

export const DECISIONS = {
  farewell: {
    title: 'Der Abschied',
    text: 'Deine Mutter steht vor dir, so wie das Älteste sie bewahrt hat: nicht mehr ganz sie, und doch mehr als eine Erinnerung. Unter euch schlägt es, langsam und vergesslich. Was wird aus ihr?',
    options: [
      { id: 'truth', label: 'Sie mit nach oben nehmen', desc: 'Du zeichnest ihre Stimme auf, ihr Lied, alles, was sie dir sagen will. Oben sollen alle hören, was hier unten bewahrt wird.' },
      { id: 'contain', label: 'Sie gehen lassen', desc: 'Du verabschiedest dich und lässt sie und das Älteste schlafen. Was hier unten ist, bleibt hier unten.' },
      { id: 'awake', label: 'Bei ihr bleiben', desc: 'Du legst die Lampe ab und gehst zu ihr. Das Älteste soll nicht mehr vergessen. Ihr erinnert es gemeinsam.' },
    ],
  },
};

/** Die drei Enden: Schicksal der Welt (nach der Tendenz). */
export const ENDINGS = {
  truth: {
    title: 'The Truth', headline: 'Die Welt hört zu.',
    cards: [
      'Drei Monate später liegt alles offen. Die Aufnahmen aus der Tiefe laufen in Hörsälen, in Gerichtssälen, in den Nachrichten auf der ganzen Welt.',
      'Das Konsortium muss Projekt SPIEGEL vor einem Untersuchungsausschuss erklären. Dr. Ilona Varga sagt als Erste aus und verschweigt nichts.',
      'Der Graben vor Nereid-9 wird Schutzgebiet. Wer hinab will, muss zuerst zuhören.',
    ],
  },
  contain: {
    title: 'Containment', headline: 'Das Meer schweigt.',
    cards: [
      'Nereid-9 wird stillgelegt und versiegelt. Offiziell war es ein Unfall. Offiziell hat es nie ein Signal gegeben.',
      'Die wenigen, die es wissen, schweigen. Wren löscht die letzten Kopien selbst und behält nur eine Datei: sieben Töne.',
      'Über dem Graben ist das Meer still. So still, wie es nie hätte sein sollen. Und so still, wie es jetzt sein muss.',
    ],
  },
  awake: {
    title: 'The Awakening', headline: 'Es erinnert sich.',
    cards: [
      'Eine Woche später hören Hydrofone im ganzen Nordatlantik dieselben sieben Töne. Dann im Pazifik. Dann überall.',
      'Wale ändern ihre Lieder. Fischer erzählen von Lichtern unter dem Kiel, die mit ihnen ziehen.',
      'Das Älteste ist wach. Es vergisst nicht mehr. Und es beginnt, sich an uns zu erinnern.',
    ],
  },
};

/** Seras eigener Weg (nach der Entscheidung „Der Abschied“). */
export const FATES = {
  truth: 'Sera kehrt nach oben zurück. In ihrem Anzug ist Hannes Stimme aufgezeichnet, ihr Lied, ihre letzte Bitte. Sie spielt die Aufnahme jeden Abend, bis sie sie auswendig kann.',
  contain: 'Sera kehrt allein nach oben zurück. Sie hat nichts mitgenommen als die Erinnerung an eine Hand an ihrem Kopf. Manchmal, nachts, summt sie sieben Töne. Ganz leise.',
  awake: 'Sera kehrt nicht zurück. Wren hört weiter jede Nacht auf Kanal neun. Und manchmal, zwischen den sieben Tönen, sagt eine Stimme, die er kennt: „Mir geht es gut. Hier unten ist es warm.“',
};
