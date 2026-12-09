// Kapitel 4 · The Energy Core – Funk, Terminals, Notizen, Scans, Gegenstände und Entscheidungen in Energieanlage und Kernebene.

export const CHAPTER = { no: 4, title: 'The Energy Core', next: 'The Deep Caverns' };

export const SPEAKERS = {
  ADEYEMI: { name: 'Yusuf Adeyemi · Chefingenieur', cls: 'npc', pitch: 0.78, rate: 0.95, voice: 'm3' },
};

export const INTRO_CARDS = [
  'Kapitel 4 · The Energy Core',
  'Die Besatzung ging, ohne sich umzusehen. Durch die Transferröhre, über das Unterdeck, den Schacht hinauf.',
  'Sera folgte ihnen bis in den Kontrollraum.',
  'Der Reaktor, den Adeyemi von Hand abgeschaltet hatte, läuft wieder.',
];

export const DIALOGUES = {
  ch4start: [
    ['NEREID', 'Reaktorlast dreihundertvierzig Prozent. Notabschaltung gesperrt. Fernzugriff aktiv.'],
    ['SERA', 'Fernzugriff. Phase drei, genau wie Hale gesagt hat. Sie wollen die Station über den Reaktor versenken.'],
    ['SERA', 'Und die Besatzung ist schon dort. Sektor C, die Energieanlage.'],
  ],
  ch4wren: [
    ['WREN', 'Ich bleibe hier im Kontrollraum, Sera. Von hier sehe ich die Energieanlage auf den Kameras.'],
    ['WREN', 'Sie stehen um den Reaktor. Zwei gehen Runden. Ich melde mich, wenn sich etwas tut.'],
  ],
  ch4pod: [
    ['NEREID', 'Kapsel drei: Oberfläche erreicht. Notsender aktiv. Keine Antwort.'],
    ['SERA', 'Wren ist oben. Allein. Hoffentlich findet ihn jemand.'],
  ],
  ch4hangar: [
    ['NEREID', 'Rettungskapsel-Hangar gesperrt. Ein Insasse.'],
    ['SERA', 'Wren sitzt noch im Hangar. Er wird mir das nicht verzeihen.'],
  ],
  ringSeen: [
    ['SERA', 'Da sind sie. Alle fünf. Sie legen die Hände auf das Reaktorgehäuse, als würden sie sich daran wärmen.'],
    ['SERA', 'Die Keile, mit denen Adeyemi die Steuerstäbe blockiert hat, liegen auf dem Boden. Sie haben sie herausgehebelt.'],
    ['SERA', 'Der Leitstand liegt im Nordwesten. Leise, und raus aus ihrem Blickfeld.'],
  ],
  ringSeenWren: [['WREN', 'Brandt und Castell gehen im Kreis um den Reaktor. Wenn einer vorbeikommt: Lampe aus und warten.']],
  coreShaftLocked: [['SERA', 'Ein Schacht direkt neben dem Reaktor. Verriegelt. Die Freigabe muss vom Leitstand kommen.']],
  coreShaftLocked1: [['SERA', 'Ein zweiter Schacht. Er steht in keinem Plan, den Hale mir gegeben hat.']],
  boothRead: [
    ['SERA', 'Kühlung aus, Steuerstäbe gezogen, Notabschaltung von außen gesperrt. Von hier oben kann ich nichts tun.'],
    ['SERA', 'Unter dem Reaktor gibt es eine Kernebene. Dort lässt sich alles von Hand bedienen.'],
  ],
  coreShaftOpen: [
    ['NEREID', 'Kernschacht entriegelt.'],
    ['SERA', 'Der Schacht liegt auf der Ostseite der Halle. Direkt hinter dem Kreis, den sie laufen.'],
  ],
  coreShaftWren: [['WREN', 'Castell ist gerade auf der Westseite. Jetzt wäre ein guter Moment.']],
  ringAlert: [['SERA', 'Sie haben mich gesehen! Weg vom Reaktor!']],
  ringHint: [['SERA', 'Lichtimpuls, wenn es eng wird. Und dann aus ihrem Blickfeld.']],
  ring_r_okafor: [['SERA', 'Okafor. Seine Handflächen sind verbrannt, und er lässt trotzdem nicht los.']],
  ring_r_okaforT: [
    ['OKAFOR', 'Sera … die Keile. Wir haben sie gezogen. Es ist so kalt da unten.'],
    ['SERA', 'Peter? … Nichts. Er ist wieder fort.'],
  ],
  ring_r_larsen: [['SERA', 'Larsen summt. Ihre Finger tippen auf das Gehäuse, alle sieben Komma drei Sekunden.']],
  ring_r_mbeki: [['SERA', 'Mbeki lächelt. Zum ersten Mal sieht einer von ihnen glücklich aus.']],
  ring_r_brandt: [['SERA', 'Brandt bleibt stehen, sieht durch mich hindurch und geht weiter.']],
  ring_r_castell: [['SERA', 'Castell zählt wieder. Bis sieben. Dann von vorn.']],
  coreArrive: [
    ['NEREID', 'Kernebene. Strahlung erhöht. Aufenthalt begrenzen.'],
    ['SERA', 'Sechsundzwanzig Meter unter der Energieanlage. In keinem Bauplan, den ich gesehen habe.'],
  ],
  adeyemiCall: [
    ['ADEYEMI', 'Wer ist da? … Sie summen nicht. Sie gehören nicht zu ihnen.'],
    ['ADEYEMI', 'Nehmen Sie das Dosimeter aus dem Spind am Schacht. Dann kommen Sie in den Schutzraum, Westseite. Und bleiben Sie nirgends lange stehen.'],
  ],
  dosimeter: [['SERA', 'Ein Dosimeter. Je länger ich in der Nähe des Kerns bin, desto höher die Dosis. Erst außerhalb der Strahlung filtert der Anzug nach.']],
  steamHurt: [['SERA', 'Heiß! Ich muss die Pausen zwischen den Stößen abpassen.']],
  radHalf: [['SYS', 'Strahlendosis fünfzig Prozent.']],
  radCrit: [['SYS', 'Warnung: Strahlendosis kritisch. Verlasse den Strahlungsbereich.']],
  talkAdeyemi: [
    ['ADEYEMI', 'Yusuf Adeyemi. Chefingenieur. Oder das, was davon übrig ist.'],
    ['SERA', 'Sera Voss, von der Meridian. Sie waren auf der Nereus. Der sechste Sitz ohne Zugangssignatur.'],
    ['ADEYEMI', 'Meine Plakette liegt dreihundert Meter tiefer, an der Formation. Ich habe sie mir vom Anzug gerissen und bin mit den anderen aufgestiegen.'],
    ['ADEYEMI', 'Hier unten hält die Abschirmung das Signal ab. Sobald ich den Raum verlasse, höre ich es wieder. Dann bin ich einer von ihnen.'],
    ['ADEYEMI', 'Die Besatzung hat meine Keile gezogen. Und jemand an der Oberfläche hat Kühlung und Notabschaltung gesperrt.'],
    ['ADEYEMI', 'Erst die Kühlung. Die Ventile in der Kühlmittelhalle stehen falsch. Dann die Steuerstäbe, von Hand. Hier, meine Kernkarte.'],
  ],
  talkAdeyemiCool: [['ADEYEMI', 'Die Ventile. Das Schema hängt an der Pumpensteuerung, und meine Notiz liegt im Rechner. Leitung B ist undicht, vergessen Sie das nicht.']],
  talkAdeyemiRods: [['ADEYEMI', 'Jetzt die Stäbe. Ein Stab dämpft seinen eigenen Sektor doppelt so stark wie die beiden daneben. Und Stab C klemmt.']],
  talkAdeyemiRelay: [['ADEYEMI', 'Der Raum hinter dem Stabantrieb ist offen. Was immer dort steht, es zieht unsere Stäbe heraus.']],
  talkAdeyemiCore: [['ADEYEMI', 'Gehen Sie in die Kernkammer. Sehen Sie sich Leitung K an. Dann verstehen Sie, warum ich die Stäbe verkeilt habe.']],
  talkAdeyemiDone: [['ADEYEMI', 'Ich bleibe hier. Solange ich in diesem Raum bin, gehören meine Gedanken mir.']],
  talkWren: [['WREN', 'Ich bleibe am Funk. Wenn die Kameras etwas zeigen, hören Sie von mir.']],
  coolEnter: [
    ['SERA', 'Heißdampf. Die Leitungen sind überhitzt. Die Ventile stehen über die ganze Halle verteilt.'],
    ['SERA', 'Das Schema hängt an der Pumpensteuerung an der Südwand. Erst lesen, dann drehen.'],
  ],
  coolRead: [['SERA', 'Ring A und Ring B brauchen Wasser, aber Leitung B ist gebrochen. Dann muss Ring B über die Umgehung laufen.']],
  pumpsWrong: [
    ['NEREID', 'Druckabfall im Kühlkreislauf. Pumpen abgeschaltet.'],
    ['SERA', 'Falsch. Das Wasser läuft ins Leere. Ich muss die Ventile nach dem Schema stellen.'],
  ],
  coolantOn: [
    ['NEREID', 'Kühlkreislauf K aktiv. Reaktorlast zweihundertfünfzig Prozent.'],
    ['ADEYEMI', 'Ich spüre es bis hierher. Gut gemacht. Jetzt die Stäbe, der Stabantrieb liegt im Norden.'],
  ],
  rodsEnter: [['SERA', 'Der Stabantrieb. Fünf Steuerstäbe für fünf Sektoren. Einer steckt fest, mit einem Keil verklemmt.']],
  rodsSet: [
    ['NEREID', 'Steuerstäbe in Handstellung. Reaktorlast einhundert Prozent.'],
    ['SERA', 'Das sollte reichen.'],
  ],
  rodsPulled: [
    ['NEREID', 'Fernzugriff. Steuerstäbe werden ausgefahren.'],
    ['SERA', 'Nein! Sie ziehen sie wieder heraus!'],
    ['ADEYEMI', 'Das kommt nicht von hier. Hinter dem Stabantrieb gibt es einen Raum, der in keinem Plan steht. Ich habe nie hineingesehen.'],
    ['ADEYEMI', 'Ich entriegle die Tür vom Schutzraum aus. Beeilen Sie sich.'],
  ],
  relayOpen: [['NEREID', 'Tür ohne Kennung: entriegelt.']],
  relayEnter: [
    ['SERA', 'Ein Relaisschrank. Glasfaser nach oben, bis zur Oberfläche. Das Siegel des Konsortiums.'],
    ['SERA', 'Von hier aus haben sie alles gesteuert.'],
  ],
  relayRead: [
    ['SERA', 'Angeordnet von Varga. Hale hat die Gegenzeichnung verweigert.'],
    ['SERA', 'Er hat es wirklich versucht.'],
  ],
  dec4r_truth: [
    ['SERA', 'Ich schneide alles mit. Jeden Befehl, jede Kennung.'],
    ['NEREID', 'Mitschnitt läuft. Ursprung: Konsortium, Leitstelle Bergen. Bediener: I. Varga.'],
    ['SERA', 'Varga. Jetzt habe ich einen Namen. Und den Weg, auf dem ihre Befehle kommen.'],
  ],
  dec4r_contain: [
    ['SERA', 'Schluss damit.'],
    ['NEREID', 'Verbindung zur Oberfläche getrennt.'],
    ['SERA', 'Jetzt kann uns niemand mehr versenken. Und niemand mehr hören.'],
  ],
  dec4r_awake: [
    ['SERA', 'Ihr wolltet eine Antwort. Hier ist sie.'],
    ['NEREID', 'Relais: Fremdsignal auf der Uplink-Frequenz. Takt sieben Komma drei Sekunden.'],
    ['SERA', 'Bis ganz nach oben. Sollen sie zuhören.'],
  ],
  relayDone: [
    ['NEREID', 'Fernzugriff beendet. Steuerstäbe in Handstellung. Reaktorlast einhundert Prozent. Stabil.'],
    ['ADEYEMI', 'Das Strahlenschutztor zur Kernkammer ist frei. Sehen Sie sich Leitung K an.'],
  ],
  coreEnter: [
    ['SERA', 'Die Kernkammer. Der Reaktor reicht bis hier herunter, und aus seinem Fuß führt eine Leitung in den Fels.'],
    ['SERA', 'Sie leuchtet. Wie der Biofilm.'],
  ],
  coreRead: [
    ['SERA', 'Achtunddreißig Prozent der Reaktorleistung. Seit dem ersten Tag. Abgeleitet in Formation K.'],
    ['SERA', 'Die Station hat es nicht zufällig gefunden. Sie wurde gebaut, um es zu füttern.'],
  ],
  dec4c_truth: [
    ['ADEYEMI', 'Abschaltprotokoll drei. Ich lese vor, Sie schalten.'],
    ['NEREID', 'Reaktor kontrolliert abgeschaltet. Versorgung über Batterien. Zweiundsiebzig Stunden.'],
    ['SERA', 'Und alles ist dokumentiert. Jede Zahl, jede Leitung.'],
  ],
  dec4c_contain: [
    ['SERA', 'Flutung des Kerns. Jetzt.'],
    ['NEREID', 'Kern geflutet. Leitung K getrennt. Reaktor dauerhaft abgeschaltet.'],
    ['SERA', 'Kein Tropfen Energie mehr für dich.'],
  ],
  dec4c_awake: [
    ['SERA', 'Du wolltest es. Nimm es.'],
    ['NEREID', 'Leitung K: einhundert Prozent. Stationsversorgung auf Notbetrieb.'],
    ['ADEYEMI', 'Was haben Sie getan … ich höre es wieder. Sogar hier drin.'],
  ],
  finale4: [
    ['NEREID', 'Lastenlift Bohrposten T in Bewegung. Fünf Zugangssignaturen.'],
    ['SERA', 'Die Besatzung. Sie lassen den Reaktor los und fahren hinunter in die Höhlen.'],
  ],
  finale4t: [['ADEYEMI', 'Sie gehen zur Formation. Tiefer als der Bohrposten, dorthin, wo meine Plakette liegt.']],
  finale4c: [['SERA', 'Es hat geschrien, als die Leitung riss. Jetzt gehen sie zu ihm, alle zugleich.']],
  finale4a: [['SERA', 'Unter uns öffnet sich etwas. Ich spüre es in den Füßen.']],
  finale4w: [['WREN', 'Sera, der Lift steht unten am Bohrposten. Sie sind weg. Ich warte hier im Kontrollraum.']],
  finale4end: [['SERA', 'Wenn ich verstehen will, was hier geschieht, muss ich ihnen folgen. Hinunter.']],
};

export const TERMINALS = {
  coolant: {
    title: 'Pumpensteuerung · Kühlkreislauf K',
    entries: [
      { id: 'info_coolant', onRead: 'coolRead', label: 'Schema und Ventilstellung', text: () => '', action: { id: 'pumps', label: 'Pumpen anfahren', flag: 'coolantOn', done: 'Pumpen laufen' } },
      { id: 'log_adeyemiCool', log: true, label: 'Adeyemi: Notiz Kühlkreislauf', text: 'Von: Y. Adeyemi\nAn: Schichtleitung Technik\n\nLeitung B ist seit Tag 300 undicht. Wer Ring B versorgen will, nimmt die Umgehung über V3 und lässt V2 zu.\n\nUnd um Himmels willen: Der Ablass V4 bleibt geschlossen. Sonst pumpen wir den Tank ins Meer und kochen den Kern trocken.\n\nRing A läuft wie immer über V1.' },
    ],
  },
  rods: {
    title: 'Steuerstabantrieb · Handbetrieb',
    entries: [
      { id: 'info_rods', label: 'Stellung der Steuerstäbe', text: () => '', action: { id: 'rods', label: 'Stäbe von Hand fahren', flag: 'rodsSet', done: 'Stäbe in Handstellung' } },
      { id: 'log_wedge', log: true, label: 'Adeyemi: Die Keile', text: 'Tag 419, 04:10.\n\nAlle fünf Stäbe ganz eingefahren und verkeilt. Wenn jemand die Keile zieht, fahren die Stäbe in Grundstellung, und der Reaktor kommt wieder hoch.\n\nStab C klemmt seitdem auf Stufe 1. Mein Keil sitzt zu tief, er geht nicht mehr heraus. Die übrigen Stäbe müssen das ausgleichen.\n\nFaustregel für den Handbetrieb: Ein Stab dämpft den eigenen Sektor doppelt so stark wie die beiden Nachbarsektoren. Die Sektoren liegen im Kreis, A grenzt an E.\n\nZiel: jeder Sektor im grünen Band.' },
    ],
  },
  relay: {
    title: 'Relais 3 · Konsortium',
    entries: [
      { id: 'log_phase3', log: true, onRead: 'relayRead', label: 'Direktive PHASE-3', text: 'KONSORTIUM · ABTEILUNG TIEFSEE\nDIREKTIVE PHASE-3 · STRENG VERTRAULICH\n\nPhase 1  Versorgung .... abgeschlossen (Tag 1 bis 396)\nPhase 2  Kontakt ....... abgeschlossen (Sequenz NX-7, Tag 419)\nPhase 3  Bewertung ..... eingeleitet (Tag 438)\n\nBei negativer Bewertung: Sterilisierung des Standorts durch Überlast des Reaktors. Der Vorfall ist als technischer Unfall zu dokumentieren.\n\nAngeordnet: Dr. I. Varga, Leitstelle Bergen\nGegenzeichnung: E. Hale · VERWEIGERT\nAusführung: automatisch über Relais 3' },
      { id: 'log_relayLog', log: true, label: 'Befehlsprotokoll', text: 'RELAIS 3 · BEFEHLSPROTOKOLL\n\nTag 438  04:40  PHASE-3 aktiv\nTag 438  04:40  Kühlmittelpumpen P1, P2 .... AUS\nTag 438  04:41  Notabschaltung ............. GESPERRT\nTag 438  04:58  Steuerstäbe A, B, D, E ..... AUSFAHREN\n                (Keile vor Ort entfernt, Bediener unbekannt)\nTag 438  05:12  Reaktorlast ................ 340 %\n\nNächster Bewertungszyklus: automatisch.' },
      { id: 'act_relay', label: 'Relais: Entscheidung', text: () => '', action: { id: 'decideRelay', label: 'Entscheiden', flag: 'dec_relay', done: 'Entschieden' } },
    ],
  },
  coreTerm: {
    title: 'Kernkammer · Leitung K',
    entries: [
      { id: 'log_feedLine', log: true, onRead: 'coreRead', label: 'Leitung K · Einspeiseprotokoll', text: 'LEITUNG K · EINSPEISUNG\n\nNennleistung Reaktor ........ 100 %\nAbgabe an die Station ....... 62 %\nAbgabe über Leitung K ....... 38 %\n\nZiel: Bohrung 12, Formation K, 3.380 m\nIn Betrieb seit: Tag 1\nBezeichnung in den Bauplänen: „Erdungsleitung“\n\nSignalstärke Formation K steigt linear mit der Einspeisung.\nKorrelation: 0,998' },
      { id: 'log_adeyemiK', log: true, label: 'Adeyemi: Erdung', text: 'Ich habe Leitung K selbst verlegt, im ersten Jahr. Man sagte mir, es sei eine Erdung. In dreitausend Metern Tiefe, durch massiven Basalt.\n\nIch habe nicht nachgefragt. Das war mein Fehler.\n\nAls Ferreira das Echo fand, ist es nicht erwacht. Es war satt.\n\nTag 419 habe ich den Reaktor abgeschaltet. Seitdem hat es Hunger. Und es weiß, wo das Essen herkommt.' },
      { id: 'act_core', label: 'Leitung K: Entscheidung', text: () => '', action: { id: 'decideCore', label: 'Entscheiden', flag: 'dec_core', done: 'Entschieden' } },
    ],
  },
};

/** Zusätzliche Einträge an Terminals früherer Kapitel (erst ab Kapitel 4 sichtbar). */
export const TERMINAL_EXTRA = {
  booth: [
    { id: 'info_reactor4', minCh: 4, onRead: 'boothRead', label: 'Reaktorstatus', text: () => '' },
    { id: 'act_coreShaft', minCh: 4, label: 'Kernschacht', text: () => '', action: { id: 'coreShaft', label: 'Kernschacht entriegeln', flag: 'coreShaftOpen', done: 'Entriegelt' } },
    { id: 'log_remote', minCh: 4, log: true, label: 'Fernwartungszugang', text: 'FERNWARTUNG · ZUGANGSPROTOKOLL\n\nTag 1    Fernwartungszugang eingerichtet.\n         Kennung: RELAIS 3. Priorität: über Stationsleitung.\nTag 419  Reaktor von Hand abgeschaltet (Y. Adeyemi).\n         Steuerstäbe mechanisch verkeilt.\nTag 438  Fernbefehl PHASE-3 empfangen.\n         Kühlmittelpumpen: AUS\n         Notabschaltung: GESPERRT\n         Steuerstäbe: Keile vor Ort entfernt, Bediener unbekannt\n         Steuerstäbe: AUSGEFAHREN\n\nBediener vor Ort: 5 Zugangssignaturen.' },
  ],
};

export const NOTES = {
  shelterWall: { title: 'Kritzeleien im Schutzraum', log: true, text: 'Mit Filzstift an die Bleiverkleidung geschrieben, immer wieder dieselben Zeilen:\n\nDIE ABSCHIRMUNG HÄLT.\nDIE ABSCHIRMUNG HÄLT.\nDIE ABSCHIRMUNG HÄLT.\n\nDarunter, kleiner:\n„Tag 438. Wieder klar. Plakette abgerissen, an der Formation gelassen. Sie haben mich nicht vermisst. Oder doch, und sie wissen, wo ich bin.“\n\n„Nicht hinausgehen. Nicht zuhören. Nicht hinausgehen.“' },
};

export const SCANS = {
  reactorHot: { name: 'Hauptreaktor unter Last', text: 'Ohne Kühlung, die Stäbe gezogen. Die Nähte des Gehäuses glühen. Auf dem Ruß fünf Handabdrücke, genau dort, wo es am heißesten ist.' },
  wedges: { name: 'Stahlkeile', text: 'Keile aus gehärtetem Stahl, mit einem Brecheisen aus den Stabführungen gehebelt. Vier liegen hier. Der fünfte fehlt.' },
  coreColumn: { name: 'Kernsäule', text: 'Unterer Teil des Fusionsreaktors. Die Leuchtstreifen zeigen die Last. Fünf Steuerstäbe fahren von oben in die Säule.' },
  feedLine: { name: 'Leitung K', text: 'Supraleitende Hochstromleitung, 40 cm stark, ohne Isolationsmarkierung. Sie führt senkrecht in den Fels. Ihr Mantel ist von Biofilm überzogen, der im Takt des Signals leuchtet.' },
  steamVent: { name: 'Dampfaustritt', text: 'Überdruckventil im Kühlkreislauf. Ohne Pumpen staut sich das Kühlwasser und verdampft. Alle paar Sekunden bläst es ab, mit über 200 °C.' },
  rodDrive: { name: 'Steuerstabantrieb', text: 'Fünf hydraulische Antriebe. Am Antrieb von Stab C steckt ein verbogener Stahlkeil quer in der Führung.' },
  relayRack: { name: 'Relaisschrank', text: 'Nicht in der Stationsinventur. Glasfaseranschluss zur Oberfläche, Siegel des Konsortiums. Er hat direkten Zugriff auf Pumpen, Stäbe und Notabschaltung.' },
  adeyemi: { name: 'Yusuf Adeyemi', text: 'Puls 92, Körpertemperatur 36,4 °C. Die Augen klar. An der Schulter seines Anzugs fehlt die Zugangsplakette, die Naht ist aufgerissen.' },
};

export const ITEMS = {
  dosimeter: { name: 'Dosimeter', icon: 'dosimeter', desc: 'Misst die Strahlendosis. Die Anzeige erscheint, sobald du in einem Strahlungsbereich bist.' },
  corecard: { name: 'Kernkarte Adeyemi', icon: 'card', desc: 'Zugangskarte des Chefingenieurs. Öffnet die Kühlmittelhalle auf der Kernebene.' },
};

export const DECISIONS = {
  relay: {
    title: 'Phase drei',
    text: 'Relais 3 empfängt die Befehle des Konsortiums über eine Glasfaser zur Oberfläche. Es zieht die Steuerstäbe, sobald du sie einfährst. Solange es arbeitet, kann jemand dort oben die Station jederzeit versenken.',
    options: [
      { id: 'truth', label: 'Den Befehlsweg mitschneiden und zurückverfolgen', desc: 'Du erfährst, wer den Befehl gegeben hat. Danach blockierst du den Zugriff.' },
      { id: 'contain', label: 'Das Relais zerstören', desc: 'Niemand kann die Station mehr fernsteuern. Aber auch niemand mehr erreichen.' },
      { id: 'awake', label: 'Dem Signal die Leitung überlassen', desc: 'Die Glasfaser führt bis zur Oberfläche. Soll es selbst antworten.' },
    ],
  },
  core: {
    title: 'Leitung K',
    text: 'Seit dem ersten Tag fließt mehr als ein Drittel der Reaktorleistung über Leitung K in den Fels, direkt in Formation K. Nereid-9 war nie nur eine Forschungsstation. Sie hat es gefüttert. Was geschieht mit dem Reaktor?',
    options: [
      { id: 'truth', label: 'Kontrolliert herunterfahren und alles dokumentieren', desc: 'Adeyemis Abschaltprotokoll. Die Station läuft auf Batterien, die Belege bleiben erhalten.' },
      { id: 'contain', label: 'Den Kern fluten', desc: 'Der Reaktor ist für immer tot, Leitung K auch. Was dort unten wartet, bekommt nichts mehr.' },
      { id: 'awake', label: 'Leitung K ganz öffnen', desc: 'Die volle Leistung fließt in die Formation. Was sie damit tut, entscheidet sie selbst.' },
    ],
  },
};
