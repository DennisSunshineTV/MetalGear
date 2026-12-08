// Kapitel 11 · The Last Decision – Texte, Notizen, Terminals, Scans und Entscheidungen an Bord der ARGUS.

export const CHAPTER = { no: 11, title: 'The Last Decision', next: 'Abyssal' };

export const SPEAKERS = {};

export const INTRO_CARDS = [
  'Kapitel 11 · The Last Decision',
  'Ein warmer Strom hat dich durch den Schlund nach oben getragen. Im Graben haben dich Taucher gefunden.',
  'Du erwachst an Bord der ARGUS, dem Tiefseeschiff des Konsortiums. Es liegt über dem Graben vor Anker.',
  'Varga ist selbst gekommen. Sie will den Schlund für immer verschließen.',
];


export const DIALOGUES = {
  ch11start: [
    ['SYS', 'Anzug wieder aktiv. Umgebung trocken, ein bar. Standort unbekannt.'],
    ['SERA', 'Weiße Wände, eine Glasfront. Und draußen das Zeichen des Konsortiums.'],
    ['SERA', 'Sie haben mir alles abgenommen. Nur der Anzug und die Lampe sind noch da.'],
  ],
  ch11startT: [['SERA', 'Das Letzte, woran ich mich erinnere, ist meine eigene Stimme. Ich habe ihm meinen Namen gesagt, und es hat ihn wiederholt.']],
  ch11startC: [['SERA', 'Ich habe ihm nichts gegeben. Und trotzdem hat es mich gehen lassen. Warum?']],
  ch11startA: [['SERA', 'Ich habe noch den Takt im Kopf. Sieben Komma drei Sekunden. Als hätte ich etwas von dort unten mitgenommen.']],
  ch11wren: [
    ['WREN', 'Sera? Sera, hörst du mich? Endlich!'],
    ['WREN', 'Du bist auf der ARGUS, dem Schiff des Konsortiums. Es liegt über dem Graben vor Anker. Taucher haben dich vor drei Stunden aus dem Wasser geholt.'],
    ['WREN', 'Ich sitze in der Station und bin über den Andocktunnel in ihrem Netz. Die Besatzung ist rübergekommen, um Nereid-9 zu räumen. An Bord sind nur noch Wachdrohnen. Und Varga.'],
    ['WREN', 'Ich kann deine Zellentür öffnen. Geh an die Tür, wenn du so weit bist.'],
  ],
  cellDoor: [
    ['SERA', 'Wren, die Tür.'],
    ['WREN', 'Moment … Im Ringgang kreisen zwei Drohnen, immer im Uhrzeigersinn um den Mittelblock. Ihre Lichtkegel sind ihre Augen.'],
    ['WREN', 'Lampe aus, geduckt gehen, und hinter Kisten oder in den Räumen warten, bis sie vorbei sind. Ein Lichtimpuls blendet sie für ein paar Sekunden.'],
    ['WREN', 'Jetzt. Die Tür ist offen. Deine Sachen liegen in der Asservatenkammer, zwei Türen weiter östlich.'],
  ],
  ringEnter11: [['SERA', 'Ein Ringgang. Kalte Luft aus den Lüftern, und irgendwo summt eine Drohne.']],
  evidenceEnter: [
    ['SERA', 'Die Asservatenkammer. Da hinten auf der Kiste liegt meine Tasche.'],
    ['SERA', 'Und unter der Decke eine Kamera. Wenn sie mich sieht, weiß das ganze Schiff Bescheid.'],
  ],
  gearBack: [['SERA', 'Meine Tasche. Med-Sets, Fackeln, das Werkzeug. Alles noch da.']],
  gearRecorder: [['SERA', 'Und Hannes Diktiergerät. Sie haben es nicht einmal abgehört.']],
  gearWren: [['WREN', 'Gut. Hör zu: Varga hat etwas aus dem Graben mitgebracht. Es ist im Labor im Westen. Die Sensoren dort zeigen Werte, die es nicht geben dürfte.']],
  alarm11: [['VARGA', 'Dr. Voss. Sie hätten liegen bleiben sollen. Die Drohnen sind nicht für Gespräche gebaut.']],
  guardRead: [['SERA', 'Eine Runde dauert hundert Sekunden. Und ein Lichtimpuls legt sie lahm. Gut zu wissen.']],
  labEnter11: [
    ['SERA', 'Ein Labor. Kühl und steril. In der Mitte ein Glaszylinder.'],
    ['SERA', 'Darin schwimmt ein Faden. Er leuchtet im selben Violett wie das Herz dort unten, und er schlägt im selben Takt.'],
  ],
  planRead: [
    ['SERA', 'Eine Ladung. Eintausendzweihundert Kilo, durch das Mondbecken abgesenkt bis in den Schlund.'],
    ['SERA', 'Sie will den Hohlraum zum Einsturz bringen. Den Ursprung. Und alles, was er aufbewahrt.'],
    ['WREN', 'Die Winde läuft schon, Sera. Das Seil wird länger, ich sehe es im Netz.'],
  ],
  sampleTouch: [
    ['SERA', 'Ich lege die Hand ans Glas.'],
    ['SERA', 'Der Faden dreht sich zu mir. Er weiß, wer ich bin.'],
    ['ECHO', 'Sera.'],
  ],
  dec11s_truth: [
    ['SERA', 'Ich nehme die Probe mit. Ein Beweis, den niemand wegerklären kann.'],
    ['SYS', 'Probe G-1 gesichert. Behälter versiegelt.'],
  ],
  dec11s_contain: [
    ['SERA', 'Sterilisation, höchste Stufe.'],
    ['SERA', 'Der Faden krümmt sich im Licht und zerfällt. Es tut mir leid.'],
  ],
  dec11s_awake: [
    ['SERA', 'Die Probenschleuse führt direkt ins Meer. Ich öffne sie.'],
    ['SERA', 'Der Faden gleitet hinaus ins Dunkel. Nach unten, zurück. Er wird den Weg finden.'],
  ],
  afterSample: [
    ['WREN', 'Sera, Varga sitzt auf der Brücke. Das Schott öffnet sich nur mit ihrer Karte.'],
    ['WREN', 'Laut Netz wurde die Karte zuletzt in ihrer Kabine benutzt. Nordgang, die Tür mit dem Tastenfeld.'],
  ],
  crewRead: [['SERA', 'Das Jahr der Halcyon. Das Jahr, in dem meine Mutter verschwunden ist.']],
  cabinEnter: [['SERA', 'Ihre Kabine. Ordentlich und fast leer. Nur ein Foto an der Wand.']],
  vargaLogRead: [['SERA', 'Die Winde ist mit der Melodie gesperrt. Mit den ersten vier Tönen. Ich habe sie im Labor gelesen.']],
  vargaLogNoTones: [['SERA', 'Die ersten vier Töne der Melodie. Im Labor stand die Tonfolge der Probe.']],
  photoRead: [['SERA', 'Varga und meine Mutter, zusammen, lachend, auf der Halcyon. Ich wusste nicht, dass sie Freundinnen waren.']],
  cardTaken: [
    ['SERA', 'Vargas Karte. Damit komme ich auf die Brücke.'],
    ['WREN', 'Bevor du hochgehst: die Winde. Im Windenraum lässt sie sich sperren. Dann kann Varga die Ladung nicht weiter absenken, egal was sie auf der Brücke tut.'],
  ],
  winchEnter: [
    ['SERA', 'Das Mondbecken. Offenes Wasser mitten im Schiff, und ein Seil, das immer weiter nach unten läuft.'],
    ['SERA', 'Irgendwo dort unten hängt die Ladung. Über dem Schlund. Über ihr.'],
  ],
  winchNoLog: [['SERA', 'Ein Tonschloss. Vier Töne aus sechs. Varga hat es selbst eingerichtet. Vielleicht steht in ihrer Kabine, welche.']],
  winchLocked: [
    ['SYS', 'Winde gesperrt. Seillänge eingefroren.'],
    ['SERA', 'Sie hängt fest. Hundert Meter über dem Schlund.'],
    ['VARGA', 'Dr. Voss. Das war ihre Melodie, nicht wahr? Natürlich kennen Sie die.'],
    ['VARGA', 'Ich rufe die Drohnen zurück. Kommen Sie auf die Brücke. Wir sollten reden.'],
  ],
  bridgeLocked: [['SERA', 'Das Brückenschott. Ohne Vargas Karte komme ich hier nicht durch.']],
  dockLocked: [['WREN', 'Die Andockschleuse lasse ich zu, Sera. Auf der anderen Seite stehen dreißig Leute vom Konsortium.']],
  bridgeEnter: [
    ['SERA', 'Die Brücke. Ein Fenster ins Dunkel, und ganz hinten die Lichter von Nereid-9.'],
    ['SERA', 'Und Varga. Sie dreht sich nicht einmal um.'],
  ],
  bridgeEarly: [['VARGA', 'Die Winde läuft noch, Dr. Voss. Solange sie läuft, haben wir nichts zu besprechen.']],
  vargaTalk: [
    ['VARGA', 'Dr. Voss. Hanne hat genauso dagestanden. Mit genau diesem Blick.'],
    ['SERA', 'Sie waren ihre Freundin.'],
    ['VARGA', 'Zwanzig Jahre lang. Ich habe die Halcyon bezahlt. Ich habe sie hinuntergelassen. Und seit zwölf Jahren ruft mich dieses Ding mit ihrer Stimme an.'],
    ['VARGA', 'Jede Nacht. Leitstelle Bergen, Kanal neun. Ilona, komm herunter. Ilona, es ist so warm hier.'],
    ['VARGA', 'Die Station, Labor Null, Projekt SPIEGEL. Alles, um zu verstehen, was es will. Jetzt weiß ich es. Es will mehr. Mehr Stimmen. Mehr von uns.'],
  ],
  vargaLineT: [['VARGA', 'Sie haben in Stollen zwölf alles über meine eigene Leitung geschickt. Bergen hat jedes Wort gelesen. Seitdem bin ich nur noch auf dem Papier Direktorin.']],
  vargaLineC: [['VARGA', 'Sie haben in Stollen zwölf meine Leitung gekappt. Seitdem war ich blind. Deshalb bin ich selbst gekommen.']],
  vargaLineA: [['VARGA', 'Sie haben mir in Stollen zwölf das Signal in die Leitung gelegt. Ihre Stimme, direkt in mein Ohr. Danach habe ich drei Tage nicht geschlafen.']],
  vargaRecorder: [
    ['SERA', 'Hören Sie sich das an. Ihre letzte Aufnahme.'],
    ['HANNE', 'Ich weiß, dass das nicht Sera ist. Aber es fragt mit ihrer Stimme. Und ich kann nicht anders, als zu antworten.'],
    ['VARGA', '… Sie wusste es also. Sie wusste es und ist trotzdem gegangen.'],
  ],
  vargaEnd: [
    ['VARGA', 'Das Zündpult hinter Ihnen. Die Ladung hängt über dem Schlund, an der Winde, die Sie gesperrt haben.'],
    ['VARGA', 'Ich habe zwölf Jahre lang entschieden. Ich kann es nicht mehr. Entscheiden Sie, Dr. Voss. Sie sind ihre Tochter.'],
  ],
  vargaAgain: [['VARGA', 'Das Zündpult, Dr. Voss. Ich warte.']],
  detonatorTouch: [
    ['SERA', 'Drei Schalter. Senden. Zünden. Seil kappen.'],
    ['SERA', 'Wren hört mit. Varga sieht mich an. Und tief unter uns schlägt es, alle sieben Komma drei Sekunden.'],
  ],
  dec11f_truth: [
    ['SERA', 'Ich entschärfe die Ladung. Und dann schicke ich alles nach oben.'],
    ['SYS', 'Satellitenboje gestartet. Übertragung läuft: Stimmenaufzeichnungen, Laborakten, Sonardaten, Projekt SPIEGEL.'],
    ['WREN', 'Bergen empfängt. Und nicht nur Bergen. Sera, das geht an jede Station, die zuhört.'],
  ],
  dec11f_contain: [
    ['SERA', 'Ich gebe die Winde frei.'],
    ['SYS', 'Winde frei. Ladung sinkt. Zündung bei 318 Metern.'],
    ['VARGA', 'Danke.'],
  ],
  dec11f_awake: [
    ['SERA', 'Ich entschärfe die Ladung und kappe das Seil. Sie fällt harmlos auf den Grund des Grabens.'],
    ['SERA', 'Und dann gehe ich hinunter. Durch die Taucherschleuse.'],
    ['VARGA', 'Wie sie. Genau wie sie.'],
  ],
  finale11: [['SERA', 'Es ist entschieden.']],
  finale11t: [
    ['VARGA', 'Dann werden alle kommen. Regierungen, Konzerne, Neugierige. Es wird nie wieder still sein dort unten.'],
    ['SERA', 'Ja. Aber diesmal wissen sie, was sie finden. Und wem es gehört.'],
    ['SERA', 'Unter uns schlägt es weiter. Und zum ersten Mal klingt es, als würde es zuhören.'],
  ],
  finale11c: [
    ['SYS', 'Zündung.'],
    ['SERA', 'Ein Stoß geht durch das Schiff, tief aus dem Graben. Dann noch einer, schwächer.'],
    ['SERA', 'Und dann nichts mehr. Kein Takt. Zum ersten Mal seit zwölf Jahren ist das Meer still.'],
    ['SERA', 'Leb wohl, Mama.'],
    ['WREN', 'Sera … da ist noch etwas. Ganz leise, unter dem Graben. Ein einzelner Ton.'],
  ],
  finale11a: [
    ['SERA', 'Die Taucherschleuse öffnet sich unter mir. Das Wasser ist kalt, und darunter wird es warm.'],
    ['WREN', 'Sera, ich verliere dich gleich … Komm wieder. Bitte.'],
    ['URSPRUNG', 'Sera.'],
    ['SERA', 'Ich komme.'],
  ],
  finale11s: [['SERA', 'Irgendwo unter uns sinkt ein leuchtender Faden zurück nach Hause.']],
  talkWren11: [['WREN', 'Ich bin hier, Sera. Ich sehe, was das Netz der ARGUS sieht.']],
};

export const TERMINALS = {
  tiefenruhe11: {
    title: 'Laborrechner · ARGUS',
    entries: [
      { id: 'log_tiefenruhe', log: true, label: 'Projekt TIEFENRUHE', text: 'PROJEKT TIEFENRUHE · KONSORTIUM · STRENG VERTRAULICH\n\nZiel ............. dauerhafter Verschluss des Schlunds (Graben vor Nereid-9)\nMittel ........... Tiefenladung TR-1, 1.200 kg\nAbsenkung ........ Winde der ARGUS, über das Mondbecken\nZündtiefe ........ 318 m Seil (Schlund, 41 m unter der Grabensohle)\nErwartung ........ Einsturz des Hohlraums. Ende des Signals.\n\nVorher: Probe G-1 bergen. Station räumen. Zeugen sichern.\n\nFreigabe: Dr. I. Varga, Direktion' },
      { id: 'log_sample', log: true, label: 'Probe G-1', text: 'PROBE G-1 · GEBORGEN AM RAND DES SCHLUNDS\n\nFaden, organisch, 41 cm, Eigenleuchten bei 410 nm.\nKontraktion alle 7,3 s, auch ohne Verbindung zum Ursprung.\n\nTaktanalyse (Hydrofon), wiederholt sich ohne Ende:\n   A – C – D – A – E – D – C\n\nAnmerkung Dr. Varga: Nicht abspielen. Nicht antworten.' },
    ],
  },
};
export const TERMINAL_EXTRA = {};

export const NOTES = {
  guardLog11: { title: 'Wachbuch ARGUS', log: true, text: 'WACHBUCH · ARGUS · DECK 1\n\nWachdrohnen W-1 und W-2: Ringgang, im Uhrzeigersinn, halbe Runde Abstand.\nRundenzeit etwa 100 s.\nW-3: Windenraum, um das Mondbecken.\n\nACHTUNG: Ein starker Lichtimpuls legt die Sensoren für einige Sekunden lahm. Danach suchen sie.\n\nGewahrsam: Dr. S. Voss, Zelle 2. Ausrüstung in die Asservate.\nDas Diktiergerät NICHT abspielen. (Anweisung Direktion)\n\nBesatzung ab 06:00 auf Nereid-9. Räumung.' },
  crewNote11: { title: 'Zettel in den Quartieren', log: true, text: 'Ein Zettel unter einer Kaffeetasse, mit Bleistift:\n\nFür die Neuen: Die Kabine der Direktorin hat seit zwölf Jahren denselben Code. Das Jahr der Halcyon.\nSie ändert ihn nie. Wer sie darauf anspricht, darf gleich mit runter in den Graben.\n\nM.' },
  vargaLog11: { title: 'Logbuch Dr. I. Varga', log: true, text: 'PERSÖNLICHES LOGBUCH · I. VARGA\n\nTag 1  Die Probe G-1 schlägt im Takt. Sie spricht nicht. Noch nicht.\n\nTag 2  Voss lebt. Sie kam mit dem warmen Strom aus dem Schlund herauf. Wie ein Kind, das man vor die Tür legt.\n\nTag 3  TIEFENRUHE läuft. TR-1 hängt am Seil.\nIch habe die Windensperre auf ihre Melodie gestellt. Die ersten vier Töne, sonst nichts.\nNiemand außer mir kennt sie. Niemand außer mir und ihrer Tochter.\n\nWenn es vorbei ist, hört die Stimme auf. Dann kann ich schlafen.' },
  vargaPhoto11: { title: 'Foto in der Kabine', log: true, text: 'Ein gerahmtes Foto. Zwei Frauen in Ölzeug an Deck der Halcyon, 2029, lachend. Die eine hält einen Becher hoch, die andere ein Sonarbild.\n\nIn den Rahmen graviert:\n»H. & I. · Halcyon · bevor wir es gehört haben«' },
};

export const SCANS = {
  cell11: { name: 'Arrestzelle', text: 'Eine Gewahrsamszelle des Konsortiums. Die Front ist aus Panzerglas, die Tür lässt sich nur von außen öffnen.' },
  monitors11: { name: 'Wachmonitore', text: 'Die Bilder aller Kameras der ARGUS. Auf einem Schirm ist Zelle 2 zu sehen. Leer.' },
  cabin11: { name: 'Kabine der Direktorin', text: 'Eine Einzelkabine mit Schreibtisch und Koje. Kaum persönliche Dinge. Der Kaffee in der Tasse ist kalt.' },
  board11: { name: 'Ablaufplan TIEFENRUHE', text: 'Eine Tafel in der Messe. Probe bergen, Station räumen, Ladung absenken, Freigabe durch die Direktion. Drei Punkte sind abgehakt.' },
  sample11: { name: 'Probe G-1', text: 'Ein leuchtender Faden in Nährlösung, geborgen am Rand des Schlunds. Er zieht sich im Takt von 7,3 Sekunden zusammen, auch hier oben, getrennt vom Ursprung.' },
  pool11: { name: 'Mondbecken', text: 'Ein offener Schacht im Rumpf der ARGUS. Der Innendruck hält das Wasser auf Deckhöhe. Darunter liegt der Graben.' },
  charge11: { name: 'Seil der Ladung TR-1', text: 'Ein Stahlseil läuft über die Umlenkrolle ins Mondbecken. An seinem Ende, hunderte Meter tiefer, hängt die Tiefenladung TR-1.' },
  engine11: { name: 'Maschinenraum', text: 'Zwei Brennstoffzellen und die Ballastpumpen der ARGUS. Warm und laut, ein guter Ort, um nicht gehört zu werden.' },
  station11: { name: 'Nereid-9', text: 'Die Lichter der Station, vierzig Meter entfernt im Dunkeln. Irgendwo dort sitzt Wren.' },
  sentry11: { name: 'Wachdrohne W-3', text: 'Eine Sicherheitsdrohne des Konsortiums. Der Lichtkegel ist ihr Sensor, der Elektroschocker ist auf Taucher eingestellt. Ein Lichtimpuls legt die Sensoren für einige Sekunden lahm.' },
  varga11: { name: 'Dr. Ilona Varga', text: 'Direktorin der Abteilung Tiefsee des Konsortiums. Sie hat die Halcyon bezahlt, Labor Null gebaut und Projekt SPIEGEL angeordnet. Sie sieht aus, als hätte sie seit Tagen nicht geschlafen.' },
};

export const ITEMS = {
  gearbag: { name: 'Ausrüstungstasche', icon: 'bag', desc: 'Deine Tasche aus der Asservatenkammer.' },
  argusCard: { name: 'Vargas Zugangskarte', icon: 'card', desc: 'Die Karte der Direktorin. Öffnet das Brückenschott der ARGUS.' },
  sample: { name: 'Probe G-1', icon: 'sample', desc: 'Ein leuchtender Faden aus dem Ursprung in einem versiegelten Behälter. Er schlägt noch.' },
};

export const DECISIONS = {
  sample: {
    title: 'Die Probe',
    text: 'Ein Faden aus dem Ursprung, im Glas des Konsortiums. Er schlägt im Takt und hat deinen Namen gesagt. Was tust du mit ihm?',
    options: [
      { id: 'truth', label: 'Die Probe sichern', desc: 'Du nimmst sie mit, versiegelt. Ein Beweis, den kein Konsortium wegerklären kann.' },
      { id: 'contain', label: 'Die Probe vernichten', desc: 'Sterilisation, höchste Stufe. Was aus dem Ursprung kommt, soll nicht in ihre Hände fallen.' },
      { id: 'awake', label: 'Die Probe freilassen', desc: 'Du öffnest die Probenschleuse. Der Faden kehrt zurück in die Tiefe, zu dem, woraus er gemacht ist.' },
    ],
  },
  future: {
    title: 'Die letzte Entscheidung',
    text: 'Die Ladung hängt über dem Schlund. Unter ihr schlägt der Ursprung, und in ihm ist deine Mutter. Varga legt die Entscheidung in deine Hände.',
    options: [
      { id: 'truth', label: 'Alles senden', desc: 'Du entschärfst die Ladung und schickst alles hinaus: die Stimmen, Hannes Aufnahmen, die Akten, den Ursprung. Die Welt soll es wissen.' },
      { id: 'contain', label: 'Den Schlund versiegeln', desc: 'Du gibst die Winde frei. Die Ladung sinkt in den Schlund und verschließt ihn für immer. Mit allem, was darin ist.' },
      { id: 'awake', label: 'Zurück in die Tiefe', desc: 'Du entschärfst die Ladung, kappst das Seil und gehst selbst hinab. Der Ursprung soll nicht allein sein.' },
    ],
  },
};
