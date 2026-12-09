// Schwierigkeitsgrad „Leicht“: Tipps zum aktuellen Ziel, eine blaue Markierung zu Questgegenständen und Hinweisen
// (Codes, Notizen) sowie gestufte Tipps in jedem Rätsel. „Mittel“ ist das Spiel ohne diese Hilfen,
// „Schwer“ zeigt zusätzlich keine Zielmarkierung (weder im Bild noch im Kompass noch auf der Karte).

export const DIFFICULTIES = {
  easy: {
    name: 'Leicht',
    info: 'Für alle, die vor allem die Geschichte erleben wollen. Unter dem Ziel steht immer ein Tipp, was als Nächstes zu tun ist. Eine blaue Markierung zeigt den Weg zu Questgegenständen, Codes und Hinweisen. In jedem Rätsel kannst du Tipps aufdecken, bis hin zur Lösung. Kreaturen richten 20 % weniger Schaden an.',
  },
  normal: {
    name: 'Mittel',
    info: 'Der normale Schwierigkeitsgrad. Nur die gelbe Zielmarkierung zeigt, wohin es geht. Codes, Gegenstände und Rätsel löst du selbst, ohne Tipps.',
  },
  hard: {
    name: 'Schwer',
    info: 'Für Entdecker. Es gibt keine gelbe und keine blaue Markierung, der Kompass zeigt kein Ziel und die Karte auch nicht. Wohin es geht, findest du allein heraus: aus Notizen, Funksprüchen und dem, was du siehst.',
  },
};

/** Ziel einer blauen Markierung: Gegenstand (Pickup), Notiz/Objekt (Entity-ID) oder fester Punkt. */
const item = (it, floor) => ({ item: it, floor, kind: 'Gegenstand' });
const pick = (id) => ({ id, kind: 'Gegenstand' });
const clue = (id) => ({ id, kind: 'Hinweis' });
const at = (x, z, floor, kind = 'Hinweis') => ({ x, z, floor, kind });
const ent = (id, type, kind) => ({ id, type, kind });

/** Kapitel 3: Zahl der gefundenen Besatzungsmitglieder und das nächste noch nicht gefundene. */
function crew3(c) {
  const p = c.g.player, ids = ['okafor', 'larsen', 'mbeki', 'brandt', 'castell'];
  const list = (c.g.crew || []).filter((e) => ids.includes(e.id) && !e.spec?.wren);
  let next = null, bd = Infinity, n = 0;
  for (const e of list) {
    if (c.f['found_' + e.id]) { n++; continue; }
    const d = Math.hypot(e.pos.x - p.pos.x, e.pos.z - p.pos.z);
    if (d < bd) { bd = d; next = e; }
  }
  return { n, next };
}

/**
 * Regeln je Kapitel, in Spielreihenfolge: Die erste zutreffende Regel liefert Tipp und (optional) blaues Ziel.
 * c = { g, f, has, read, title }
 */
const RULES = {
  1: [
    [(c) => !c.f.enteredStation && !c.f.airlockNear && !c.f.airlockPowered, 'Folge der gelben Markierung zur Hauptschleuse. Draußen verbraucht der Anzug Sauerstoff, also nicht trödeln.'],
    [(c) => !c.f.enteredStation && !c.f.airlockPowered && !c.has('energycell'), 'Die Schleuse hat keinen Strom. Hol die Energiezelle beim Versorgungsschlitten im Westen.', item('energycell', 0)],
    [(c) => !c.f.enteredStation && !c.f.airlockPowered, 'Setz die Energiezelle in den Notstromverteiler an der Ostseite der Schleuse ein (E).'],
    [(c) => !c.f.enteredStation, 'Geh in die Schleuse und zykliere sie an der Steuerung (E).'],
    [(c) => !c.f.readInfo, 'Das Terminal am Empfang zeigt dir, wo die drei Datenfragmente liegen.', at(80, 89.4, 0, 'Terminal')],
    // Fragment 01: Labor (Sicherheitszentrale → Zugangskarte → Labor)
    [(c) => c.frags < 3 && !c.f.frag1 && !c.has('keycardB') && !c.f.door_labCorr && !c.f.door_security && !c.f.codeHint, 'Fürs Labor brauchst du die Zugangskarte aus der Sicherheitszentrale. Deren Code steht in Castells Nachricht am Terminal der Forschungsbüros.', at(101.4, 80.65, 0, 'Terminal')],
    [(c) => c.frags < 3 && !c.f.frag1 && !c.has('keycardB') && !c.f.door_labCorr && !c.f.door_security && !c.read('plaque'), 'Der Code ist der Tag, an dem die Station in Betrieb ging. Er steht auf der Gedenktafel im Empfang.', clue('plaque')],
    [(c) => c.frags < 3 && !c.f.frag1 && !c.has('keycardB') && !c.f.door_labCorr && !c.f.door_security, 'Code der Sicherheitszentrale: 1704 (17. April, der Tag der Inbetriebnahme).', at(64.4, 88.9, 0, 'Code')],
    [(c) => c.frags < 3 && !c.f.frag1 && !c.has('keycardB') && !c.f.door_labCorr, 'Nimm die Zugangskarte B aus der Sicherheitszentrale.', item('keycardB', 0)],
    [(c) => c.frags < 3 && !c.f.frag1, 'Mit der Zugangskarte ins Labor: Fragment 01 an der Signalanalyse herunterladen.', at(35, 93.1, 0, 'Terminal')],
    // Fragment 02: Energieanlage
    [(c) => c.frags < 3 && !c.f.door_energy && !c.has('repairtool'), 'Die Tür zur Energieanlage klemmt. Das Reparaturwerkzeug liegt in der Werkzeugausgabe.', item('repairtool', 0)],
    [(c) => c.frags < 3 && !c.f.door_energy, 'Repariere die klemmende Tür zur Energieanlage mit dem Werkzeug (E).', at(118.9, 75.5, 0, 'Tür')],
    [(c) => c.frags < 3 && !c.f.auxPower && !c.read('checklist'), 'Die Checkliste im Generatorraum nennt die Reihenfolge der Schalter für den Hilfsgenerator.', clue('checklist')],
    [(c) => c.frags < 3 && !c.f.auxPower, (c) => ['Erster Schalter: Kühlmittelpumpe K2 umlegen (E).', 'Zweiter Schalter: Leistungsschalter schließen (E).', 'Dritter Schalter: Generator anfahren (E).'][Math.min(2, c.g.genSeq?.length || 0)],
      (c) => [at(127.6, 81.2, 0, 'Schalter 1'), at(131.2, 81.2, 0, 'Schalter 2'), at(139, 78.9, 0, 'Schalter 3')][Math.min(2, c.g.genSeq?.length || 0)]],
    [(c) => c.frags < 3 && !c.f.frag2, 'Lies Fragment 02 an der Leitstand-Konsole der Energieanlage.', at(124, 57.9, 0, 'Terminal')],
    [(c) => c.frags < 3 && !c.f.mainPower, 'Pumpenhalle: Im Verteilerkasten die Leitungen drehen, bis alle drei Verbraucher Strom haben. Das Wasser dort leitet Hochspannung.', at(142, 95.5, 0, 'Rätsel')],
    // Fragment 03: Bohrposten T
    [(c) => c.frags < 3 && !c.f.cavesVisited, 'Fahr mit dem Lastenlift hinunter zum Bohrposten T.', at(144, 59, 0, 'Lift')],
    [(c) => c.frags < 3 && !c.f.fieldPowered && !c.has('energycell'), 'Die Feldstation braucht Strom: Hol die Ersatz-Energiezelle im Bohrposten.', item('energycell', 1)],
    [(c) => c.frags < 3 && !c.f.fieldPowered, 'Bring die Energiezelle zur Feldstation in der Resonanzhöhle.', at(75.4, 47.5, 1, 'Feldstation')],
    [(c) => c.frags < 3, 'Lade Fragment 03 an der Feldstation herunter.', at(75.4, 47.5, 1, 'Feldstation')],
    [(c) => !c.f.signalSolved, 'Im Kontrollraum die drei Fragmente auf der Zeitachse anordnen. Die Abstände der Impulse folgen den Primzahlen 2, 3, 5, 7, 11 …', at(80, 62.9, 0, 'Terminal')],
  ],
  2: [
    [(c) => !c.f.deckVisited, 'Der Wartungsschacht liegt neben der Säule im Kontrollraum. Mit E hinabsteigen.'],
    [(c) => !c.f.deckPressure && !c.f.breachSealed && !c.f.ballastVisited && !c.has('sealant'), 'Der Ostgang zur Ballastkontrolle ist undicht. Mit Dichtmasse aus dem Lager dichtest du den Riss ab, sonst schnell durchlaufen.', item('sealant', 2)],
    [(c) => !c.f.deckPressure && !c.f.breachSealed && !c.f.ballastVisited, 'Dichte den Rumpfriss im Ostgang mit der Dichtmasse ab (E), dann weiter zur Ballastkontrolle.', at(107.5, 68, 2, 'Riss')],
    [(c) => !c.f.deckPressure && !c.read('ballastManual'), 'Lies das Handbuch in der Ballastkontrolle, dann stell die Tanks ein.', clue('ballastManual')],
    [(c) => !c.f.deckPressure, 'Ballastkontrolle: Bring alle drei Tanks auf 5. Pumpe immer vom vollsten in den leersten Tank.', at(127.6, 75.6, 2, 'Rätsel')],
    [(c) => !c.f.dec_archive && !c.f.term_archive && !(c.f.mila || c.read('mila') || c.g.isRead?.('log_wrenCode')), 'Das Datenarchiv braucht eine PIN. Wren hat sie sich notiert: Sieh dir die Zeichnung in seiner Koje an.', clue('mila')],
    [(c) => !c.f.dec_archive && !c.f.term_archive, 'PIN des Datenarchivs: 4128.', at(76, 58.4, 2, 'Code')],
    [(c) => !c.f.dec_archive, 'Lies das Archiv und entscheide, was mit den Daten geschieht.', at(76, 58.4, 2, 'Terminal')],
    [(c) => !c.f.dec_biofilm, 'In der Hydroponik herausfinden, woher der Biofilm kommt, und entscheiden.', at(66, 84.6, 2, 'Terminal')],
    [(c) => !c.f.ch2Done, 'Durch das Druckschott im Südgang zum Mondbecken. An der Dockkontrolle das Sonar starten.'],
  ],
  3: [
    [(c) => !c.f.nereusChecked, 'Untersuche die Nereus im Mondbecken. Dort findest du den Signaturtracker.'],
    [(c) => !c.f.habVisited, 'Die Transferröhre zum Wohnmodul beginnt an der Ostseite des Mondbeckens.'],
    [(c) => c.f.podsOpen && !c.f.dec_wren, 'Schnell: Wren will mit einer Kapsel fliehen. Lauf zum Hangar hinter dem Freizeitraum und sprich mit ihm.'],
    [(c) => !c.f.dec_wren && !c.f.habPowerSet && !c.f.habBattery && !c.has('battery') && !c.f.picked_battery, 'Im Technikschacht den Notstrom verteilen. Die Ersatzbatterie aus dem Kühlraum bringt 3 kW mehr.', pick('battery')],
    [(c) => !c.f.dec_wren && !c.f.habPowerSet, 'Notstrom: Beleuchtung aus, Krankenstation und Türen an. Mit der Ersatzbatterie reicht es zusätzlich für den Funkraum.', at(82, 106.9, 3, 'Rätsel')],
    [(c) => !c.f.dec_wren && c.has('battery') && !c.f.habBattery, 'Setz die Ersatzbatterie in der Notstromverteilung im Technikschacht ein.', at(82, 106.9, 3, 'Verteiler')],
    // Besatzung: Blau führt nacheinander zum nächsten noch nicht gefundenen Mitglied, ab drei Proben zur Krankenstation
    [(c) => !c.f.dec_wren && c.f.habMed && !c.f.dec_crew && crew3(c).n >= 3, 'Drei Blutproben reichen: In der Krankenstation die Proben am Analysegerät auswerten und über die Behandlung entscheiden.', at(93, 83.5, 3, 'Krankenstation')],
    [(c) => !c.f.dec_wren && !!crew3(c).next, (c) => `Besatzung aufspüren (${crew3(c).n} / 5): Blau zeigt auf das nächste Mitglied. Leise nähern und mit E die Vitalwerte prüfen (Blutprobe). Licht und Lärm locken sie an, ein Lichtimpuls (Q) lässt sie erstarren.`,
      (c) => { const e = crew3(c).next; return at(e.pos.x, e.pos.z, e.floor ?? 3, 'Besatzung'); }],
    [(c) => !c.f.dec_wren, 'Danach Krankenstation, Kabine Wren und Funkraum. Blau zeigt dir, wohin.'],
  ],
  4: [
    [(c) => !c.f.coreShaftOpen && !c.f.trig_ringSeen, 'Folge der Besatzung in Sektor C zur Energieanlage und halte Abstand.'],
    [(c) => !c.f.coreShaftOpen, 'Im Leitstand den Reaktorstatus lesen und den Kernschacht entriegeln.'],
    [(c) => !c.f.trig_coreArrive, 'Der Kernschacht liegt an der Ostseite der Energieanlage.'],
    [(c) => !c.f.metAdeyemi && !c.has('dosimeter'), 'Nimm das Dosimeter aus dem Spind am Schacht. Es zeigt die Strahlung an, bei 100 % stirbst du.', item('dosimeter')],
    [(c) => !c.f.metAdeyemi, 'Adeyemi wartet im Schutzraum auf der Westseite des Rings.'],
    [(c) => !c.f.coolantOn, 'Lies das Schema an der Pumpensteuerung, stell jedes Ventil so ein wie dort gezeigt und fahr dann die Pumpen an.'],
    [(c) => !c.f.rodsSet, 'Stabantrieb im Norden: Stäbe A 3 · B 2 · C 1 · D 2 · E 4 einfahren.'],
    [(c) => !c.f.dec_relay, 'Öffne die Relaiskammer und entscheide über den Fernzugriff.'],
    [(c) => !c.f.dec_core, 'In der Kernkammer das Einspeiseprotokoll lesen, dann über den Reaktor entscheiden.'],
  ],
  5: [
    [(c) => !c.f.cageReady && !c.f.trig_deepArrive && !c.f.trig_resonance5 && !c.f.picked_flares1, 'Nimm die Leuchtfackeln im Bohrposten mit (G wirft eine). Dann durch die Höhle zur Resonanzhöhle.', pick('flares1')],
    [(c) => !c.f.cageReady && !c.f.trig_deepArrive && !c.f.trig_resonance5, 'Folge den Spuren durch die Höhle zur Resonanzhöhle.'],
    [(c) => !c.f.cageReady && !c.f.trig_deepArrive && !(c.has('badge') || c.f.cageCalled), 'An der Formation liegt Adeyemis Plakette. Mit ihr rufst du später den Förderkorb.', item('badge')],
    [(c) => !c.f.cageReady && !c.f.trig_deepArrive && !c.f.trig_curtainSeen, 'Folge den Spuren durch den zerbrochenen Vorhang.'],
    [(c) => !c.f.cageReady && !c.f.trig_deepArrive, 'Ruf den Förderkorb mit der Plakette. Bis er oben ist, locken die Warnleuchten Driftlinge an: Eine Fackel (G) lenkt sie ab.'],
    [(c) => !c.f.trig_deepArrive, 'Steig in den Förderkorb und fahr hinunter.'],
    [(c) => !c.f.trig_gardenEnter && !c.g.isRead('note_castellCamp'), 'Lies Castells Notizbuch im Lager der Expedition.', clue('castellCamp')],
    [(c) => !c.f.trig_gardenEnter && !c.f.picked_flares5, 'In der Kiste im Lager liegen weitere Leuchtfackeln.', pick('flares5')],
    [(c) => !c.f.trig_gardenEnter, 'Geh nach Süden in den Quallengarten.'],
    [(c) => !c.f.trig_canalEnter, 'Driftlinge folgen dem Licht: Fackel wegwerfen (G) oder Lampe aus (F). Der Kanal liegt im Osten.'],
    [(c) => !c.f.trig_airEnter, 'Im Kanal drückt die Strömung im Takt zurück: In den Nischen warten, dann weiter.'],
    [(c) => !c.f.dec_ohara, 'Sprich in der Luftglocke mit Dr. Ohara.'],
    [(c) => !c.f.trig_gateEnter, 'Durch den Kristallwald nach Süden zur Membran.'],
    [(c) => !c.f.membraneOpen, 'Kristallorgel: Spiel das Lied der Besatzung nach: A C D A E D C.'],
    [(c) => !c.f.trig_hallEnter, 'Durch die zerbrochene Membran in die Kathedrale.'],
    [(c) => !c.f.dec_gate, 'Lies Castells Zündpult und entscheide über die Pforte. Sauerstoff gibt es an der Ostwand.'],
  ],
  6: [
    [(c) => !c.g.isRead('log_incoming'), 'Lies am Kontrollterminal das Eingangsprotokoll.'],
    [(c) => !c.f.spectrumSolved, 'Im Signallabor den Spektralanalysator auf 6 · 2 · 3 stellen. Echos hören dich: leise gehen, ein Lichtimpuls (Q) zerreißt sie.'],
    [(c) => !c.f.trig_k7Enter, 'Betritt den Versuchsraum durch die Quarantänetür.'],
    [(c) => !(c.has('domecard') || c.f.mastOpen), 'Nimm Lindqvists Kuppelkarte im Versuchsraum. Sie öffnet den Mastlift.', item('domecard', 0)],
    [(c) => !c.f.dec_k7, 'Entscheide über Probe K-7.'],
    [(c) => !c.f.trig_domeArrive, 'Fahr mit dem Mastlift hinauf zur Funkkuppel.'],
    [(c) => !c.g.isRead('log_phase4'), 'Code der Relaiskammer: 4197 (aus Hales Nachricht). Lies dort die Direktive.'],
    [(c) => !c.f.dec_reply, 'Entscheide am Pult von NX-7, was die Station antwortet.'],
  ],
  7: [
    [(c) => !c.g.isRead('log_fiber'), 'Prüfe am Kontrollterminal die Trasse von Relais 1.'],
    [(c) => !c.f.shaft0Open, 'In der Sicherheitszentrale die Tür in der Westwand untersuchen.'],
    [(c) => !c.f.trig_lab0Arrive, 'Fahr mit dem Lift in Schacht 0 hinunter nach Labor Null.'],
    [(c) => !c.f.metKeller, 'Lasergitter schalten im Takt: in der Pause durchgehen. Kameras blendest du mit Q.'],
    [(c) => !c.g.isRead('log_p32') && !c.f.kellerCard, 'Sprich mit Keller, er gibt dir seine Karte fürs Archiv.'],
    [(c) => !c.g.isRead('log_p32'), 'Lies im Archiv Akte 32.'],
    [(c) => !c.f.dec_keller, 'Geh zurück zu Keller und entscheide über ihn.'],
    [(c) => !c.f.trig_synthEnter, 'Zur Synthesehalle. Abbilder hören dich und erstarren im Lichtimpuls (Q).'],
    [(c) => !c.f.nutrientSolved, 'Pumpensteuerung, Tank auf genau 4: pumpe 1→2, 2→3, 3→1, 2→3, 1→2, 2→3, 3→1.'],
    [(c) => !c.f.dec_mirror, 'Entscheide über Synthese 32.'],
  ],
  8: [
    [(c) => !c.f.trig_stollenEnter, 'Folge dem Kühlkanal nach unten.'],
    [(c) => !c.f.pumpsOn, 'In der Pumpenstation alle neun Ventile öffnen: Handräder 2, 4 und 9 drehen. Steht das Wasser über dem Kopf, atmest du aus dem Anzug.'],
    [(c) => !c.f.dec_line, 'Varga ruft an: Geh im Kommunikationsraum ans Telefon.'],
    [(c) => !c.f.riserOpen, 'Warte, bis der Stollen leergepumpt ist.'],
    [(c) => !c.f.trig_exitOut, 'Durch das Druckschott und mit dem Fahrkorb zum Meeresgrund.'],
    [(c) => !c.f.capsuleBoarded, 'Steig in die Rettungskapsel.'],
    [(c) => !c.f.dec_ascent, 'Entscheide, wie es weitergeht.'],
  ],
  9: [
    [(c) => !c.f.sledReady && !c.f.capCell, 'Hol den Akku aus der gestrandeten Kapsel.'],
    [(c) => !c.f.sledReady, 'Bring den Akku zum Windenhaus der Halcyon im Westen und versorg die Winde damit.'],
    [(c) => !c.f.trig_landing9, 'Fahr mit dem Tiefenschlitten in den Graben.'],
    [(c) => !c.f.trig_moduleEnter, 'Folge dem Leitseil. Schwarze Raucher wärmen, aber nur aus sicherem Abstand; der Solesee kühlt stark aus.'],
    [(c) => !c.f.heatOn, 'Wärmetauscher: Dreh immer die Kupplung, an der das orange Wasser endet, bis es vom Schlot (links) zum Tauscher (rechts) fließt.'],
    [(c) => !c.f.dec_hanne, 'An der Lagerkonsole die Bojenleitung schalten und über Hannes Lager entscheiden.'],
    [(c) => !c.f.trig_schlundEnter, 'Öffne die Schleuse und geh zum Schlund.'],
    [(c) => !c.f.dec_schlund, 'Tritt an den Rand des Schlunds.'],
  ],
  10: [
    [(c) => !c.f.trig_veinsEnter, 'Folge dem warmen Strom nach Süden.'],
    [(c) => !c.f.trig_voicesEnter, 'Herzknoten senden alle 7,3 Sekunden eine Welle: Vorher eine Felssäule zwischen dich und den Knoten bringen.'],
    [(c) => !c.f.dec_voices, 'Geh leise zur Stimmenwand im Osten und hör zu.'],
    [(c) => !c.f.picked_recorder10, 'Am Fuß von Bohrung 12 liegt Hannes Rekorder.', pick('recorder10')],
    [(c) => !c.f.ringOpen10 && !c.read('hanneSlate10'), 'Hannes Schreibtafel neben ihrem Lager erklärt das Ringtor.', clue('hanneSlate10')],
    [(c) => !c.f.ringOpen10, 'Ringtor: Druckpunkt I dreimal und Druckpunkt III zweimal drücken.'],
    [(c) => !c.f.trig_coreInner, 'Zum Herzen des Ursprungs. Hinter den Wurzeln vor den Wellen Deckung suchen.'],
    [(c) => !c.f.dec_origin, 'Leg die Hand an das Leuchten.'],
  ],
  11: [
    [(c) => !c.f.cellOpen11, 'Geh an die Zellentür und warte, bis Wren öffnet.'],
    [(c) => !c.f.picked_gear11, 'Deine Ausrüstung liegt in der Asservatenkammer. Drohnen sehen Licht: Lampe aus (F), geduckt gehen (C).', pick('gear11')],
    [(c) => !c.f.dec_sample, 'Im Labor im Westen die Probe ansehen und entscheiden.'],
    [(c) => !c.f.picked_vargaCard11 && !c.f.door_a_cabin && !c.read('crewNote11'), 'Den Code der Kabine kennt die Mannschaft: Lies den Zettel auf dem Tisch im Mannschaftsquartier.', clue('crewNote11')],
    [(c) => !c.f.picked_vargaCard11 && !c.f.door_a_cabin, 'Code der Kabine der Direktorin: 2029.'],
    [(c) => !c.f.picked_vargaCard11, 'Nimm Vargas Zugangskarte in ihrer Kabine.', pick('vargaCard11')],
    [(c) => !c.f.winchLocked11 && !c.read('vargaLog11'), 'Vargas Logbuch in ihrer Kabine verrät, worauf die Sperre der Winde hört.', clue('vargaLog11')],
    [(c) => !c.f.winchLocked11, 'Sperre der Winde: die vier Töne A C D A.'],
    [(c) => !c.f.vargaTalk11, 'Geh auf die Brücke im Osten und sprich mit Varga.'],
    [(c) => !c.f.dec_future, 'Entscheide am Zündpult.'],
  ],
  12: [
    [(c) => !c.f.trig_hallEnter12, 'Folge dem Gang nach Osten in die Halle der Erinnerung.'],
    [(c) => c.title === 'Die Erinnerungen', 'Schalte im Erinnerungsraum die Lampe aus (F): Dann erscheint der Splitter. Berühr ihn und schalte die Lampe rechtzeitig wieder ein, sonst vergisst du dich.'],
    [(c) => !c.f.songOpen12, 'An der Schwelle Hannes Schlaflied spielen: A C D A E D C.'],
    [(c) => !c.f.hanneTalk12, 'Steig durch die Schwelle hinab und geh zu Hanne.'],
    [(c) => !c.f.dec_farewell, 'Sprich mit Hanne und triff deine Entscheidung.'],
  ],
};

/** Position eines Ziels in der Welt, oder null (Gegenstand schon genommen, Objekt fehlt). */
function resolve(g, to) {
  if (!to) return null;
  if (to.x != null) return { x: to.x, z: to.z, floor: to.floor ?? 0 };
  if (to.item) {
    const p = g.player;
    let best = null, bd = Infinity;
    for (const e of g.entities) {
      if (e.item !== to.item || !e.interactive || (to.floor != null && e.floor !== to.floor)) continue;
      const d = (e.floor === p.floor ? 0 : 1e5) + Math.hypot(e.pos.x - p.pos.x, e.pos.z - p.pos.z);
      if (d < bd) { bd = d; best = e; }
    }
    return best ? { x: best.pos.x, z: best.pos.z, floor: best.floor } : null;
  }
  const e = to.type ? g.entities.find((x) => x.id === to.id && x.spec?.type === to.type) : g.entityById(to.id);
  if (!e) return null;
  if (e.taken && (e.taken() || !e.interactive)) return null;
  return { x: e.pos.x, z: e.pos.z, floor: e.floor };
}

/** Tipp und blaues Ziel für den aktuellen Spielstand (nur im Schwierigkeitsgrad „Leicht“ genutzt). */
export function helpState(g) {
  const f = g.flags, ch = f.chapter || 1, rules = RULES[ch];
  if (!rules) return null;
  const c = {
    g, f, title: g.mission.state.title || '',
    has: (i) => g.hasItem(i),
    read: (id) => !!f['read_note_' + id] || !!g.isRead?.('note_' + id),
    frags: ch === 1 ? g.mission.m1?.fragments?.() ?? 3 : 3,
  };
  for (const [when, tipR, toR] of rules) {
    let ok = false;
    try { ok = when(c); } catch (e) { ok = false; }
    if (!ok) continue;
    // Tipp und Ziel dürfen vom Spielstand abhängen (z. B. nächster Schalter einer Reihenfolge)
    const tip = typeof tipR === 'function' ? tipR(c) : tipR;
    const to = typeof toR === 'function' ? toR(c) : toR;
    const pos = resolve(g, to);
    // Ohne eigenes Ziel (oder wenn es schon erledigt ist) zeigt Blau auf das aktuelle Missionsziel,
    // damit die Hilfe nie verschwindet.
    const m = g.mission.state.marker;
    const fallback = m ? { x: m.x, z: m.z, floor: m.floor ?? 0, kind: 'Ziel' } : null;
    return { tip, target: pos ? { ...pos, kind: to.kind } : fallback, fallback };
  }
  const m = g.mission.state.marker;
  return m ? { tip: null, target: { x: m.x, z: m.z, floor: m.floor ?? 0, kind: 'Ziel' } } : null;
}

/** Gestufte Tipps für die Rätsel (letzter Eintrag = Lösung, wo sie feststeht). */
export const PUZZLE_TIPS = {
  circuit: ['Fang beim Hilfsgenerator links an und folge der Leitung Stück für Stück.', 'Dreh jedes Stück so, dass seine Enden an die Nachbarn anschließen. Ecken führen die Leitung um die Kurve.', 'Alle drei Verbraucher rechts brauchen eine durchgehende Leitung vom Generator.', { text: 'Lösung: So müssen alle Leitungsstücke liegen. Dreh jedes Stück, bis es aussieht wie im Bild.', pic: 'circuit' }],
  signal: ['Die Abstände zwischen den Impulsen folgen den Primzahlen: 2, 3, 5, 7, 11, 13 …', 'Schieb die Fragmente so, dass die Lücken an den Übergängen genau diese Reihe fortsetzen.', { text: 'Lösung: Fragment 1 bleibt, wo es ist. Fragment 2 achtmal nach links (◀), Fragment 3 dreiundzwanzigmal nach rechts (▶).', pic: 'signal' }],
  ballast: ['Ziel: Alle drei Tanks stehen auf 5.', 'Pumpe immer vom vollsten in den leersten Tank.', 'Verrannt? R setzt die Ventile zurück.', 'Lösung: Erst R drücken (Ventile zurücksetzen, Tanks 6 · 4 · 3).\nDann der Reihe nach Ventil A ▶, A ▶, B ▶, B ▶, B ▶, C ▶.\nDanach stehen alle drei Tanks auf 5.'],
  power: ['Die Lüftung bleibt immer an (3 kW). Ohne Ersatzbatterie bleiben 5 kW übrig.', 'Die Beleuchtung (4 kW) brauchst du nicht: ausschalten.', 'Ohne Batterie: Krankenstation + Türen, später Funkraum + Türen. Mit der Ersatzbatterie (11 kW) laufen alle drei zusammen.'],
  radio: ['Dreh eine Antenne nach der anderen, bis ihr Empfangsbalken am höchsten steht.', 'Wo sich die drei Peilstrahlen kreuzen, liegt der Sender: im Rettungskapsel-Hangar.', 'Lösung: Antenne A auf 255°, B auf 265°, C auf 165°.'],
  rods: ['Ein Stab bremst seinen eigenen Sektor um 2 und jeden Nachbarn um 1.', 'Lösung: A 3 · B 2 · C 1 · D 2 · E 4.'],
  resonance: ['Hör genau zu und spiel die Töne in derselben Reihenfolge nach. Jede Runde kommt ein Ton dazu.', 'Das ganze Lied: A C D A E D C.'],
  spectrum: ['Dreh einen Regler nach dem anderen, bis die Kurve am glattesten wird.', 'Lösung: Mittenfrequenz 6 · Bandbreite 2 · Trägerphase 3.'],
  nutrient: ['Eine Pumpe läuft, bis die Quelle leer oder das Ziel voll ist. Die Behälter fassen 8, 5 und 3.', 'Lösung: 1→2, 2→3, 3→1, 2→3, 1→2, 2→3, 3→1.'],
  valves: ['Jedes Handrad schaltet sein Ventil und die direkten Nachbarn oben, unten, links und rechts um.', 'Lösung: Handräder 2, 4 und 9.'],
  heat: ['Folge dem orangen Wasser vom Schlot links.', 'Dreh immer die Kupplung, an der das Orange endet, bis es ins nächste Stück fließt.', 'Rechtsklick dreht eine Kupplung zurück.', { text: 'Lösung: So müssen alle Kupplungen liegen. Dreh jede, bis sie aussieht wie im Bild.', pic: 'heat' }],
  rings: ['Jeder Druckpunkt dreht zwei Ringe um ein Achtel. Rechtsklick dreht zurück.', 'Lösung: Druckpunkt I dreimal, Druckpunkt III zweimal.'],
  cipher: ['● heißt: richtiger Ton an der richtigen Stelle. ○ heißt: richtiger Ton an einer anderen Stelle.', 'Die vier Töne stammen aus Hannes Lied.', 'Lösung: A C D A.'],
};
const KEYPAD_TIPS = {
  1704: ['Gesucht ist der Tag, an dem die Station in Betrieb ging.', 'Er steht auf der Gedenktafel im Empfang.', 'Code: 1704'],
  4128: ['Wren hat sich die PIN notiert.', 'Sieh dir die Zeichnung in Wrens Koje im Unterdeck an.', 'PIN: 4128'],
  4197: ['Der Code steckt in Hales Nachricht aus der Signalanalyse.', 'Code: 4197'],
  2029: ['Die Mannschaft weiß, welchen Code die Direktorin benutzt.', 'Es ist das Jahr, in dem die Halcyon verschwand.', 'Code: 2029'],
};

export function puzzleTips(kind, opts = {}) {
  if (kind === 'keypad') return KEYPAD_TIPS[opts.code] || (opts.code ? [`Code: ${opts.code}`] : null);
  if (kind === 'resonance' && opts.song && opts.names) return [PUZZLE_TIPS.resonance[0], 'Die Folge ist immer dieselbe, sie wird nur länger.', 'Das ganze Lied: ' + opts.song.map((i) => opts.names[i]).join(' ')];
  return PUZZLE_TIPS[kind] || null;
}
