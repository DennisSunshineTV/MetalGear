// Kapitel 9 · Below Zero – Funk, Terminals, Notizen, Scans und Entscheidungen rund um das Windenhaus, den Graben, Hannes Tiefenlager und den Schlund.

export const CHAPTER = { no: 9, title: 'Below Zero', next: 'The Origin' };

export const SPEAKERS = {
  HANNE: { name: 'Dr. Hanne Voss · Aufnahme 2029', cls: 'npc', pitch: 1.05, rate: 0.94, voice: 'w4' },
};

export const INTRO_CARDS = [
  'Kapitel 9 · Below Zero',
  'Das Seil ist gerissen. Die Meridian ist nur noch ein Licht weit über dir.',
  'Am Westrand des Meeresgrunds hat die Halcyon vor zwölf Jahren eine Winde stehen lassen.',
  'Sie führt hinab in den Graben. Dorthin, wo das Wasser kälter ist als null Grad.',
];

export const DIALOGUES = {
  ch9start: [
    ['SERA', 'Die Kapsel ist tot. Kein Seil, kein Antrieb. Aber ihr Akku lebt noch.'],
    ['SERA', 'Im Schichtbuch stand etwas von einem Windenhaus am Westrand. Von dort ist die Halcyon in den Graben gefahren.'],
  ],
  ch9startT: [
    ['HALE', 'Sera, die Boje ist an Bord. Ich bleibe über der Station, bis Bergen antwortet. Was hast du vor?'],
    ['SERA', 'Hinunter. Ich melde mich, wenn ich kann.'],
  ],
  ch9startC: [['SERA', 'Die Meridian ist fort. Ich habe sie selbst fortgeschickt. Jetzt antwortet niemand mehr.']],
  ch9startA: [
    ['HALE', '… Sera? Ich bin noch hier. Ich konnte nicht abdrehen.'],
    ['SERA', 'Dann sieh mir zu, Hale. Und ruf nicht nach mir.'],
  ],
  ch9wren: [['WREN', 'Ich sehe dich auf der Außenkamera, Sera. Wenn du in den Graben fährst, verliere ich dich.']],
  capCell: [['SERA', 'Der Akku der Kapsel. Achtundvierzig Volt, halb voll. Für eine Winde sollte das reichen.']],
  hutEnter: [['SERA', 'Das Windenhaus. Ein Schlitten an einem Stahlseil, und darunter ein Schacht ins Dunkle.']],
  hutNoCell: [['SERA', 'Das Akkufach der Winde ist leer. Die Kapsel hat einen Akku, der passen müsste.']],
  sledDead: [['SERA', 'Der Schlitten hat keinen Strom. Die Winde braucht einen Akku.']],
  sledPanel: [['SERA', 'Der Akku muss in die Winde, nicht in den Schlitten. Das Pult steht an der Nordwand.']],
  sledReady: [
    ['SYS', 'Winde T-2 bereit. Schlitten wird gehalten.'],
    ['SERA', 'Sie läuft. Zwölf Jahre im Salzwasser, und sie läuft.'],
  ],
  landing9: [
    ['SYS', 'Wassertemperatur: plus 1,4 Grad.'],
    ['SERA', 'Der Graben. Es ist so still, dass ich meinen eigenen Atem höre.'],
    ['SERA', 'Ein Leitseil mit gelben Marken. Die Halcyon hat sich hier unten einen Weg gelegt.'],
  ],
  trenchCold: [
    ['SYS', 'Anzugheizung: Leistung reicht nicht aus. Körperkern sinkt.'],
    ['SERA', 'Die Heizung kommt gegen das Wasser nicht an. Ich muss in Bewegung bleiben. Und Wärme finden.'],
  ],
  cold40: [['SERA', 'Meine Finger werden taub. Ich brauche Wärme. Sofort.']],
  cold15: [['SYS', 'Unterkühlung. Körperkern kritisch.']],
  ventsEnter: [
    ['SERA', 'Schwarze Raucher. Dreihundert Grad heißes Wasser aus dem Boden, und rundherum Leben.'],
    ['SERA', 'Nah genug, dass es mich wärmt. Nicht so nah, dass es mich verbrüht.'],
  ],
  ventsHot: [['SYS', 'Warnung: Wassertemperatur über achtzig Grad.']],
  lakeEnter: [
    ['SERA', 'Ein See. Hier unten, unter Wasser, liegt ein See.'],
    ['SERA', 'Sole. So salzig, dass sie unter null Grad nicht gefriert. Und so schwer, dass sie sich nicht mit dem Meer mischt.'],
    ['SERA', 'Ein Steg führt hinüber. Bloß nicht hineinfallen.'],
  ],
  lakeShadow: [['SERA', 'Über mir. Der Schatten. Er zieht über den See, ohne sich um mich zu kümmern.']],
  brineIn: [
    ['SYS', 'Warnung: Umgebungstemperatur minus 1,9 Grad.'],
    ['SERA', 'Sie beißt durch den Anzug. Raus hier!'],
  ],
  moduleSeen: [['SERA', 'Ein Wohnmodul, halb im Sediment. Tiefenlager T-3. Hier hat sie gewohnt, bevor sie in die Bohrung gestiegen ist.']],
  moduleEnter: [
    ['SERA', 'Kalt. Alles ist aus. Aber es ist ihr Lager. Ihre Koje, ihr Becher, ihre Handschrift an der Wand.'],
    ['SERA', 'Der Wärmetauscher hängt an den Schloten. Wenn ich ihn in Gang bringe, wird es hier warm.'],
  ],
  heatOn: [
    ['SYS', 'Wärmetauscher läuft. Vorlauf 61 Grad.'],
    ['SERA', 'Es wird warm. Die Radiatoren glühen, die Konsole fährt hoch.'],
    ['SERA', 'Und draußen auf dem Steg glimmt die Heizleitung.'],
  ],
  gateNoHeat: [['SERA', 'Die Schleuse hat keinen Druck. Ihre Hydraulik hängt am Wärmetauscher.']],
  gateWait: [['SERA', 'Druck ist da, aber die Riegel warten auf eine Freigabe. Die kommt von der Lagerkonsole.']],
  journalRead: [['SERA', 'Der Schlund und die Bohrung führen in denselben Hohlraum. Sie ist von oben gegangen. Ich gehe von unten.']],
  photoRead: [['SERA', '… Das bin ich. Sie hatte mich hier unten an der Wand.']],
  buoyCallT: [
    ['SYS', 'Bojenleitung aktiv. Gegenstelle antwortet.'],
    ['HALE', 'Sera? Eine Halcyon-Kennung aus dem Graben … das bist du! Ich bin über der Station. Bergen hat jedes Wort gelesen.'],
    ['SERA', 'Hale. Ich bin im Lager meiner Mutter. Sie hat hier unten alles aufgeschrieben.'],
  ],
  buoyCallA: [
    ['SYS', 'Bojenleitung aktiv. Gegenstelle antwortet.'],
    ['HALE', 'Sera? Ich habe nicht abgedreht. Ich konnte es nicht.'],
    ['SERA', 'Ich weiß. Ich bin im Lager meiner Mutter, Hale. Sie hat hier unten alles aufgeschrieben.'],
  ],
  buoyCallW: [
    ['SYS', 'Bojenleitung aktiv. Gegenstelle antwortet.'],
    ['WREN', 'Sera? Die Leitung läuft über die Station, ich höre dich! Die Meridian ist fort, aber ich bin noch da.'],
  ],
  buoyCallN: [
    ['SYS', 'Bojenleitung aktiv. Keine Gegenstelle.'],
    ['SERA', 'Nur Rauschen. Die Meridian ist fort. Ich habe sie selbst fortgeschickt.'],
  ],
  buoyWren: [['WREN', 'Ich höre mit, Sera. Die Leitung läuft über die Station.']],
  buoyEnd: [['SERA', 'Auf den Speichern liegt alles, was sie gefunden hat. Ich muss entscheiden, was damit geschieht.']],
  dec9h_truth: [
    ['SERA', 'Ich schicke alles nach oben. Ihre Messungen, ihr Tagebuch, die Karte zum Schlund.'],
    ['SYS', 'Übertragung läuft. 2,4 Gigabyte.'],
    ['SERA', 'Wer nach mir kommt, muss nicht im Dunkeln suchen.'],
  ],
  dec9h_contain: [
    ['SERA', 'Niemand soll ihr folgen. Und mir auch nicht.'],
    ['SYS', 'Speicher gelöscht. Bojenleitung getrennt.'],
  ],
  dec9h_awake: [
    ['SERA', 'Ich lege ihre Stimme auf den Unterwasserlautsprecher.'],
    ['HANNE', 'Hanne Voss, Tiefenlager drei. Wenn du mich hörst: Ich komme. Ich komme hinunter zu dir.'],
    ['SERA', 'Draußen antwortet etwas. Tief und langsam. Sieben Mal.'],
  ],
  gateOpen9: [['SYS', 'Schlundschleuse: Hydraulikdruck aufgebaut. Riegel frei.']],
  schlundEnter: [
    ['SERA', 'Der Schlund.'],
    ['SERA', 'Ein Trichter im Grabenboden, so breit wie die Station. Aus ihm steigt warmes Wasser. Einundzwanzig Grad, sagt der Anzug.'],
    ['SERA', 'Hier hat sie aufgehört zu frieren.'],
  ],
  schlundShadow: [['SERA', 'Er ist hier. Der Wächter, so hat sie ihn genannt. Er kreist im Schlund, gegen den Uhrzeigersinn, wie in ihrem Tagebuch.']],
  rimEarly: [['SERA', 'Noch nicht. Ich will sehen, was er tut.']],
  dec9s_truth: [
    ['SERA', 'Ich setze den Transponder der Halcyon an den Rand. Er sendet ab jetzt, Tag und Nacht: Hier ist es.'],
    ['SERA', 'Wer nach mir kommt, muss nicht suchen.'],
  ],
  dec9s_contain: [
    ['SERA', 'Die Sprengkapseln der Halcyon. Vier Stück, an der Schleuse des Lagers.'],
    ['SYS', 'Zündung in drei, zwei …'],
    ['SERA', 'Der Gang ist zu. Für jeden, der nach mir kommt, endet der Weg dort.'],
  ],
  dec9s_awake: [
    ['SERA', 'Ich mache das Licht aus.'],
    ['SERA', 'Er kommt näher. Er ist nicht kalt. Er wartet, bis ich mich an ihm festhalte.'],
  ],
  finale9: [['SERA', 'Ich steige hinab. Das Wasser wird wärmer, mit jedem Meter.']],
  finale9t: [['SERA', 'Über mir blinkt der Transponder. Ein Licht für die, die nach mir kommen.']],
  finale9c: [['SERA', 'Hinter mir ist der Gang verschüttet. Vor mir ist nur noch der Schlund.']],
  finale9a: [['SERA', 'Im Dunkeln sehe ich ihn endlich. Hunderte Lichter an seinem Leib, und sie pulsieren im Takt.']],
  finale9h: [
    ['ECHO', 'Sera.'],
    ['SERA', 'Das war ihre Stimme. Nicht die Aufnahme. Ihre Stimme.'],
  ],
  finale9w: [['WREN', 'Sera, die Leitung bricht ab … Ich bleibe hier. Ich warte.']],
  finale9end: [['SERA', 'Unter null Grad liegt etwas, das warm ist. Und es hat gewartet.']],
  talkWren9: [['WREN', 'Geh, Sera. Ich halte die Station.']],
};

export const TERMINALS = {
  winch9: {
    title: 'Tiefenwinde T-2 · Halcyon',
    entries: [
      { id: 'log_winch9', log: true, label: 'Betriebsanzeige', text: 'TIEFENWINDE T-2 · HALCYON-ERKUNDUNG\n\nSeil ............ 104 m, Stahl, geprüft 2029\nSchlitten ........ T-2, zwei Personen\nAkkufach ......... LEER\n\nHINWEIS: Akku 48 V einsetzen. Die Winde fährt den Schlitten kontrolliert zur Grabensohle und hält ihn dort.\nRückfahrt über das Bedienpult am Schlitten.' },
      { id: 'act_sled', label: 'Akkufach', text: () => '', action: { id: 'sledPower', label: 'Akku einsetzen', flag: 'sledReady', done: 'Schlitten bereit' } },
    ],
  },
  heat9: {
    title: 'Wärmetauscher · Tiefenlager T-3',
    entries: [
      { id: 'log_heat9', log: true, label: 'Störungsanzeige', text: 'WÄRMETAUSCHER T-3\n\nZulauf ........... Schlot 3 (Schlotfeld), 340 °C\nTauscher ......... Lager, Heizsteg Solesee, Schleusenhydraulik\n\nSTÖRUNG: Leitung unterbrochen.\nDie Drehkupplungen der Verteilerplatte sind verstellt (Beben 2031?).\n\nKupplungen so drehen, dass vom Zulauf bis zum Tauscher ein durchgehender Weg entsteht.' },
      { id: 'act_heat', label: 'Verteilerplatte', text: () => '', action: { id: 'heatPipes', label: 'Kupplungen drehen', flag: 'heatOn', done: 'Wärme fließt' } },
    ],
  },
  halcyon9: {
    title: 'Lagerkonsole · Tiefenlager T-3',
    entries: [
      { id: 'log_halcyon9', log: true, label: 'Lagerprotokoll', text: 'TIEFENLAGER T-3 · LAGERPROTOKOLL\n\nBesetzt: 14.02. – 01.04.2029\nBesatzung: Dr. H. Voss, J. Halvorsen\nTauchgänge vom Lager aus: 13\n\n01.04.2029  Lager geräumt, Wärmetauscher im Dauerbetrieb.\n            Dr. Voss: Abstieg durch Bohrung 12 (Stollen).\n2031        Beben. Wärmetauscher ausgefallen.\n            Keine Wartung angeordnet.' },
      { id: 'log_sonar9', log: true, label: 'Sonarbild Schlund', text: 'SONAR · SCHLUND · AUSWERTUNG H. VOSS\n\nTrichter: 41 m tief, Öffnung 9 m\nDarunter: Hohlraum, Ausdehnung über 300 m\nWassertemperatur im Hohlraum: 21 °C\nDruckschwankung: 7,3 s, gleichmäßig\n\nKontakt: groß, langsam, kreisend.\nKennung: »Wächter« (H. V.)\nVerhalten: begleitend, nie angreifend.' },
      { id: 'act_buoy', label: 'Bojenleitung', text: () => '', action: { id: 'buoyLine', label: 'Leitung schalten', flag: 'dec_hanne', done: 'Erledigt' } },
    ],
  },
};

export const TERMINAL_EXTRA = {};

export const NOTES = {
  sledLog9: { title: 'Schichtzettel Windenhaus', log: true, text: 'WINDENHAUS T-2 · SCHICHTZETTEL\n\nSchlitten T-2 fährt an 104 m Seil zur Grabensohle.\nAkku 48 V ausgebaut und in die Station gebracht (Anweisung Konsortium, 2031).\n\nWer hinunter will, braucht einen eigenen Akku. Jeder 48-V-Tauchakku passt, auch die aus den Kapseln.\n\nNotiz, andere Handschrift:\nUnten ist es kälter, als Wasser sein dürfte. Haltet euch an das Leitseil und an die Schlote.' },
  hanneJournal9: { title: 'Tagebuch H. Voss', log: true, text: 'TIEFENLAGER T-3 · TAGEBUCH H. VOSS\n\n02.03.2029  Lager steht. Im Graben plus 1,4 Grad, im Solesee minus 1,9. Die Schlote halten uns am Leben.\n\n09.03.  Der Wächter war wieder da. Er umkreist den Schlund, immer gegen den Uhrzeigersinn. Er greift nicht an. Er begleitet.\n\n16.03.  Sonar: Unter dem Schlund liegt ein Hohlraum, warm, über 20 Grad. Derselbe, den Bohrung 12 von oben treffen soll.\n\n21.03.  Das Signal antwortet auf das Sonar. Sieben Töne. Ich habe sie Sera am Telefon vorgesummt. Sie hat gelacht.\n\n01.04.  Halvorsen will, dass ich von oben gehe, durch die Bohrung. Sicherer, sagt er.\nWenn ich nicht zurückkomme, ist der Schlund der andere Weg.\n\nIch lasse das Lager warm.' },
  hannePhoto9: { title: 'Foto an der Koje', log: true, text: 'Ein Foto, mit Klebeband an die Wand neben der Koje geklebt.\n\nEin Mädchen von sieben Jahren mit Zahnlücke, in einer viel zu großen Taucherjacke, auf einem Steg im Hafen.\n\nAuf der Rückseite, mit Kugelschreiber:\n»Sera, Bergen 2016. Für die langen Schichten.«' },
};

export const SCANS = {
  hut9: { name: 'Windenhaus der Halcyon', text: 'Ein Windenhaus der Erkundung von 2029 am Westrand des Meeresgrunds. Die Winde lässt einen Tiefenschlitten 96 Meter in den Graben hinab.' },
  sled9: { name: 'Tiefenschlitten T-2', text: 'Ein offener Schlitten für zwei Personen an einem Stahlseil. Das Akkufach der Winde wurde 2031 geleert.' },
  trench9: { name: 'Der Graben', text: 'Ein Spalt im Meeresboden, 96 Meter unter dem Grund. Wassertemperatur 1,4 Grad. Die Anzugheizung ist für diese Kälte nicht ausgelegt.' },
  rope9: { name: 'Leitseil', text: 'Ein Führungsseil der Halcyon mit Reflektormarken alle fünf Meter. Es verbindet den Landeplatz mit dem Tiefenlager.' },
  smoker9: { name: 'Schwarzer Raucher', text: 'Ein hydrothermaler Schlot. Das Wasser schießt mit über 300 Grad heraus und färbt sich durch Sulfide schwarz. Röhrenwürmer leben von seiner Wärme.' },
  brine9: { name: 'Solesee', text: 'Ein Becken aus Salzlauge am Grabenboden, achtmal salziger als das Meer. Sie ist zu schwer, um sich zu vermischen, und bleibt bei minus 1,9 Grad flüssig.' },
  steg9: { name: 'Heizsteg', text: 'Ein Gittersteg der Halcyon quer über den Solesee. An beiden Seiten läuft eine Heizleitung mit, gespeist vom Wärmetauscher des Tiefenlagers.' },
  module9: { name: 'Tiefenlager T-3', text: 'Ein Wohnmodul der Halcyon für zwei Personen, beheizt über einen Wärmetauscher an den Schloten. Seit zwölf Jahren kalt.' },
  schlund9: { name: 'Der Schlund', text: 'Ein Trichter im Grabenboden, über 40 Meter tief. Darunter misst der Scanner einen Hohlraum mit 21 Grad warmem Wasser und eine Druckschwankung im Takt von 7,3 Sekunden.' },
  hanneProbe9: { name: 'Sicherungspunkt', text: 'Ein Sicherungspunkt der Halcyon am Rand des Schlunds. Ein Seil hängt hinab, der Karabiner ist offen. Auf der Halterung: H. V., 28.03.2029.' },
};

export const ITEMS = {
  capcell: { name: 'Kapselakku', icon: 'cell', desc: 'Der 48-V-Akku aus Seras Tauchkapsel, halb geladen. Passt in die Winde der Halcyon.' },
};

export const DECISIONS = {
  hanne: {
    title: 'Hannes Lager',
    text: 'Die Bojenleitung des Tiefenlagers reicht bis an die Oberfläche. Auf den Speichern liegt alles, was deine Mutter hier unten gefunden hat: ihre Messungen, ihr Tagebuch, die Karte zum Schlund. Was geschieht damit?',
    options: [
      { id: 'truth', label: 'Alles nach oben senden', desc: 'Messungen, Tagebuch, Sonarbilder: über die Bojenleitung an die Oberfläche. Wer nach dir kommt, weiß, was hier unten ist.' },
      { id: 'contain', label: 'Die Speicher löschen', desc: 'Du löschst alles und trennst die Leitung. Niemand soll den Weg finden, den deine Mutter gegangen ist. Auch nicht nach dir.' },
      { id: 'awake', label: 'Ihre Stimme ins Wasser spielen', desc: 'Du legst Hannes letzte Aufnahme auf den Unterwasserlautsprecher des Lagers. Wenn es ihre Stimme kennt, soll es sie noch einmal hören.' },
    ],
  },
  schlund: {
    title: 'Der Schlund',
    text: 'Unter dir öffnet sich der Schlund. Warmes Wasser steigt aus der Tiefe, und der Schatten kreist darin. Irgendwo dort unten ist deine Mutter verschwunden. Wie gehst du hinab?',
    options: [
      { id: 'truth', label: 'Den Weg markieren', desc: 'Ein Transponder der Halcyon am Rand sendet ab jetzt die Position des Schlunds. Wer nach dir kommt, muss nicht suchen.' },
      { id: 'contain', label: 'Den Zugang hinter dir sprengen', desc: 'Mit den Sprengkapseln der Halcyon verschüttest du die Schleuse des Lagers. Für jeden, der nach dir kommt, endet der Weg dort.' },
      { id: 'awake', label: 'Das Licht löschen', desc: 'Du schaltest die Lampe aus und lässt dich vom Schatten führen. Hinab, wohin auch sie gegangen ist.' },
    ],
  },
};
