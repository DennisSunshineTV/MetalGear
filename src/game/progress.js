// Spielfortschritt in Prozent: je Kapitel nach erreichtem Missionsabschnitt, gesamt als Mittel aller zwölf Kapitel.
// 100 % gesamt heißt: alle Kapitel abgeschlossen, das Spiel ist durchgespielt.

/** Die Missionsabschnitte jedes Kapitels in Spielreihenfolge (Titel wie in chN/mission.js). */
export const STEPS = {
  1: ['Erreiche die Hauptschleuse von Nereid-9', 'Versorge die Schleuse mit Energie', 'Betritt die Station durch die Schleuse', 'Untersuche das Terminal am Empfang', 'Finde die drei Datenfragmente', 'Bring die Fragmente zum Kontrollterminal'],
  2: ['Steig durch den Wartungsschacht ins Unterdeck', 'Untersuche das Unterdeck', 'Geh zum Mondbecken'],
  3: ['Die Nereus ist zurück', 'Folge den Spuren ins Wohnmodul', 'Halte Wren auf', 'Finde die Besatzung', 'Reaktorwarnung'],
  4: ['Folge der Besatzung zur Energieanlage', 'Der Reaktor läuft wieder', 'Hinab zur Kernebene', 'Die Stimme im Schutzraum', 'Kühlung wiederherstellen', 'Steuerstäbe einfahren', 'Der Fernzugriff', 'Leitung K', 'Der Reaktor schweigt'],
  5: ['Den Spuren folgen', 'Hinter der Formation', 'Der Förderkorb', 'Hinab in die Tiefe', 'Das Lager der Expedition', 'Der Quallengarten', 'Gegen die Strömung', 'Die Luftglocke', 'Der Kristallwald', 'Die Membran', 'Die Kathedrale', 'Der Chor', 'Die Pforte'],
  6: ['Stimmen auf allen Kanälen', 'Die Signalanalyse', 'Der Versuchsraum', 'Die Funkkuppel', 'Die Relaiskammer', 'Die Antwort'],
  7: ['Die Glasfaser', 'Schacht 0', 'Labor Null', 'Die Akte', 'Dr. Keller', 'Die Synthesehalle', 'Synthese 32'],
  8: ['Der Kühlkanal', 'Wassereinbruch', 'Die Direktleitung', 'Der Notaufstieg', 'Die Kapsel', 'Kein Rückweg'],
  9: ['Der Abstieg', 'Die Grabensohle', 'Das Tiefenlager', 'Der Schlund'],
  10: ['Der Schlundgrund', 'Die Adern', 'Die Halle der Stimmen', 'Bohrung 12', 'Das Ringtor', 'Der Ursprung'],
  11: ['Die Zelle', 'Die Ausrüstung', 'Vargas Plan', 'Vargas Karte', 'Die Winde', 'Die Brücke', 'Die letzte Entscheidung'],
  12: ['Der Abgrund', 'Die Erinnerungen', 'Die Schwelle', 'Das Älteste', 'Der Abschied'],
};
export const CHAPTER_COUNT = 12;

/** Flag, das ein abgeschlossenes Kapitel markiert. */
const doneFlag = (no) => (no === 1 ? 'signalSolved' : `ch${no}Done`);
export const chapterDone = (flags, no) => !!flags[doneFlag(no)] || (flags.chapter || 1) > no;

/** Merkt sich im Spiel den erreichten Abschnitt des aktiven Kapitels (flags.prog<N>, 0–1). */
export function recordStep(flags, title) {
  const no = flags.chapter || 1, steps = STEPS[no];
  if (!steps || !title) return;
  let v;
  if (chapterDone(flags, no)) v = 1;
  else {
    const i = steps.findIndex((s) => title === s || title.startsWith(s));
    if (i < 0) return;
    v = i / steps.length;
  }
  if (v > (flags['prog' + no] || 0)) flags['prog' + no] = v;
}

/** Fortschritt aus den Flags eines Spielstands: { chapters: [12 × 0–100], total: 0–100 }. */
export function progressOf(flags = {}) {
  const chapters = [];
  for (let no = 1; no <= CHAPTER_COUNT; no++) {
    chapters.push(chapterDone(flags, no) ? 100 : Math.floor(Math.min(0.99, flags['prog' + no] || 0) * 100));
  }
  return { chapters, total: totalOf(chapters) };
}

/** Gesamt: Mittel aller Kapitel; 100 % nur, wenn wirklich alle abgeschlossen sind. */
export function totalOf(chapters) {
  const all = chapters.every((c) => c >= 100);
  const avg = chapters.reduce((a, c) => a + c, 0) / CHAPTER_COUNT;
  return all ? 100 : Math.min(99, Math.floor(avg));
}

/** Bester Stand je Kapitel über mehrere Fortschritte (z. B. alle Spielstände einer Datei). */
export function bestOf(list) {
  const chapters = Array(CHAPTER_COUNT).fill(0);
  for (const p of list) if (p) p.chapters.forEach((c, i) => { if (c > chapters[i]) chapters[i] = c; });
  return { chapters, total: totalOf(chapters) };
}
