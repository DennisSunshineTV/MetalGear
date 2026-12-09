// Admin · Lösungen: Für jedes Kapitel, wie Codes, Rätsel und Questgegenstände gelöst werden, mit Lösungsbildern
// (Leitungsrätsel, Signal, Ventile, Ballast), berechnet aus denselben Daten wie die Rätsel im Spiel.
import { circuitPlan, heatPlan, signalPlan } from './puzzles.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/**
 * Einträge je Kapitel: k = 'code' | 'puzzle' | 'item' | 'step'; sol = die Lösung in einer Zeile;
 * steps = Ablauf; pic = Lösungsbild.
 */
export const SOLUTIONS = {
  1: [
    { k: 'item', n: 'Hauptschleuse ohne Strom', where: 'Außenbereich', sol: 'Energiezelle in den Notstromverteiler, dann die Schleuse zyklieren', steps: ['Energiezelle beim Versorgungsschlitten im Westen holen.', 'An der Ostseite der Schleuse in den Notstromverteiler einsetzen (E).', 'In die Schleuse gehen und an der Steuerung zyklieren (E).'] },
    { k: 'code', n: 'Sicherheitszentrale', where: 'Empfang · Tastenfeld', code: '1704', steps: ['Castells Nachricht im Terminal der Forschungsbüros: Der Code ist der Tag der Inbetriebnahme.', 'Gedenktafel im Empfang: „In Betrieb genommen am 17.04.2038“.', 'Dahinter liegt die Zugangskarte Stufe B fürs Labor (Fragment 01).'] },
    { k: 'item', n: 'Tür zur Energieanlage klemmt', where: 'Werkzeugausgabe', sol: 'Reparaturwerkzeug holen und die Tür reparieren (E)' },
    { k: 'step', n: 'Hilfsgenerator', where: 'Generatorraum · Notstart-Checkliste', sol: 'Kühlmittelpumpe K2 → Leistungsschalter → Generator anfahren', steps: ['Falsche Reihenfolge: Überlast und automatischer Reset.', 'Danach Fragment 02 an der Leitstand-Konsole lesen.'] },
    { k: 'puzzle', n: 'Verteilerkasten', where: 'Pumpenhalle', sol: 'Leitung von links (Hilfsgenerator) zu Beleuchtung, Lastenlift und Kontrollraum schließen', pic: 'circuit', steps: ['Zahl im Feld = so oft anklicken (jeder Klick dreht 90° im Uhrzeigersinn).', 'Grau markierte Felder sind egal.', 'Achtung: Das Wasser in der Halle leitet Hochspannung.'] },
    { k: 'item', n: 'Feldstation ohne Strom', where: 'Bohrposten T · Resonanzhöhle', sol: 'Ersatz-Energiezelle aus dem Bohrposten in die Feldstation setzen, dann Fragment 03 laden' },
    { k: 'puzzle', n: 'Signal rekonstruieren', where: 'Kontrollraum · Datenkern', sol: 'Fragment 01 bleibt auf 4 · Fragment 02 auf 14 (8× ▶) · Fragment 03 auf 32 (23× ▶)', pic: 'signal', steps: ['Die Abstände zwischen den Impulsen müssen 2, 3, 5, 7, 11, 13 ergeben (Primzahlen).'] },
  ],
  2: [
    { k: 'item', n: 'Undichter Ostgang', where: 'Unterdeck · Lager', sol: 'Dichtmasse aus dem Lager holen, den Rumpfriss abdichten (E) – oder schnell durchlaufen' },
    { k: 'puzzle', n: 'Ballastkontrolle', where: 'Unterdeck · Ost', sol: 'Ventil A 2× ▶ · Ventil B 3× ▶ · Ventil C 1× ▶', pic: 'ballast', steps: ['Ziel: alle drei Tanks auf 5.', 'R setzt die Ventile zurück.'] },
    { k: 'code', n: 'Datenarchiv', where: 'Unterdeck · Terminal', code: '4128', steps: ['Wren hat sich die PIN auf der Zeichnung in seiner Koje notiert.'] },
    { k: 'step', n: 'Weiter zu Kapitel 3', where: 'Mondbecken', sol: 'Archiv und Biofilm entscheiden, dann durch das Druckschott im Südgang und an der Dockkontrolle das Sonar starten' },
  ],
  3: [
    { k: 'item', n: 'Ersatzbatterie', where: 'Wohnmodul · Kühlraum', sol: 'Bringt +3 kW in der Notstromverteilung (8 → 11 kW)' },
    { k: 'puzzle', n: 'Notstromverteilung', where: 'Technikschacht', sol: 'Beleuchtung aus · Krankenstation an · Türen an (8 kW)', pic: 'power', steps: ['Lüftung (3 kW) läuft immer.', 'Ohne Batterie später: Funkraum + Türen statt Krankenstation.', 'Mit Ersatzbatterie (11 kW): Krankenstation, Türen und Funkraum gleichzeitig.'] },
    { k: 'puzzle', n: 'Peilanlage', where: 'Funkraum', sol: 'Antenne A 255° · B 265° · C 165°', steps: ['Jeder Schritt dreht 5°.', 'Die Peilstrahlen kreuzen sich im Rettungskapsel-Hangar: Dort will Wren fliehen.'] },
    { k: 'step', n: 'Besatzung', where: 'ganzes Wohnmodul', sol: 'Licht und Lärm locken sie an, der Lichtimpuls (Q) lässt sie erstarren', steps: ['Der Signaturtracker zeigt sie rechts im Bild.'] },
  ],
  4: [
    { k: 'item', n: 'Dosimeter', where: 'Spind am Kernschacht', sol: 'Zeigt die Strahlung, bei 100 % stirbt Sera' },
    { k: 'puzzle', n: 'Kühlkreislauf', where: 'Pumpensteuerung · Südwand', sol: 'V1 auf · V2 zu · V3 auf · V4 zu, dann Pumpen anfahren', pic: 'coolant', steps: ['Leitung B ist undicht: deshalb V2 zu und die Umgehung V3 auf.', 'Alle vier Ventile stehen am Anfang falsch: jedes einmal umlegen.'] },
    { k: 'puzzle', n: 'Steuerstäbe', where: 'Kernebene · Stabantrieb Nord', sol: 'A 3 · B 2 · C 1 · D 2 · E 4', pic: 'rods', steps: ['Ein Stab bremst seinen Sektor um 2 und jeden Nachbarn um 1.', 'Stab C klemmt auf Stufe 1.'] },
    { k: 'step', n: 'Relais und Reaktor', where: 'Relaiskammer · Kernkammer', sol: 'Zwei Entscheidungen, beide richtig: Sie prägen nur die Tendenz zum Ende' },
  ],
  5: [
    { k: 'item', n: 'Leuchtfackeln', where: 'Bohrposten (2) · Lager der Expedition (3)', sol: 'G wirft eine Fackel: Driftlinge folgen dem Licht' },
    { k: 'item', n: 'Adeyemis Plakette', where: 'An der Formation in der Resonanzhöhle', sol: 'Ruft den Förderkorb; während er kommt, eine Fackel werfen' },
    { k: 'step', n: 'Kanal', where: 'Osten vom Quallengarten', sol: 'Die Strömung drückt im Takt zurück: in den Nischen warten, in der Pause weiter' },
    { k: 'puzzle', n: 'Kristallorgel', where: 'Membran im Kristallwald', sol: 'A C D A E D C', pic: 'song', steps: ['Runde 1: 3 Töne, Runde 2: 5 Töne, Runde 3: alle 7.'] },
    { k: 'step', n: 'Kathedrale', where: 'hinter der Membran', sol: 'Castells Zündpult lesen und über die Pforte entscheiden; Sauerstoff an der Ostwand' },
  ],
  6: [
    { k: 'puzzle', n: 'Spektralanalysator', where: 'Signallabor', sol: 'Mittenfrequenz 6 · Bandbreite 2 · Trägerphase 3', pic: 'spectrum', steps: ['Danach steht Hales Nachricht im Logbuch, mit dem Code der Relaiskammer.'] },
    { k: 'item', n: 'Kuppelkarte M. Lindqvist', where: 'Versuchsraum (Quarantäne)', sol: 'Öffnet den Mastlift zur Funkkuppel' },
    { k: 'code', n: 'Relaiskammer', where: 'Funkkuppel', code: '4197', steps: ['Steht in Hales entschlüsselter Nachricht (Kanal 9).'] },
    { k: 'step', n: 'Echos', where: 'ganze Etage', sol: 'Sie hören dich: leise gehen (C), der Lichtimpuls (Q) zerreißt sie' },
  ],
  7: [
    { k: 'step', n: 'Schacht 0', where: 'Sicherheitszentrale · Westwand', sol: 'Tür in der Westwand untersuchen, mit dem Lift hinunter nach Labor Null' },
    { k: 'step', n: 'Lasergitter und Kameras', where: 'Dekontamination', sol: 'In der Pause des Takts durchgehen · Kameras mit Q blenden' },
    { k: 'item', n: 'Kellers Karte', where: 'Keller', sol: 'Öffnet das Archiv: dort Akte 32 lesen' },
    { k: 'puzzle', n: 'Pumpensteuerung', where: 'Synthesehalle', sol: '1→2 · 2→3 · 3→1 · 2→3 · 1→2 · 2→3 · 3→1', pic: 'nutrient', steps: ['Ziel: genau 4 im Tank (Behälter fassen 8, 5 und 3).', 'Eine Pumpe läuft, bis die Quelle leer oder das Ziel voll ist.'] },
  ],
  8: [
    { k: 'puzzle', n: 'Ventilmatrix', where: 'Pumpenstation · Stollen 12', sol: 'Handräder 2, 4 und 9 je einmal drehen', pic: 'valves', steps: ['Jedes Handrad schaltet sein Ventil und die direkten Nachbarn um.', 'Steht das Wasser über dem Kopf, atmest du aus dem Anzug.'] },
    { k: 'step', n: 'Ausstieg', where: 'Kommunikationsraum → Steigrohr', sol: 'Ans Telefon gehen (Varga), warten bis der Stollen leer ist, dann Druckschott, Fahrkorb und Rettungskapsel' },
  ],
  9: [
    { k: 'item', n: 'Akku der Kapsel', where: 'Gestrandete Rettungskapsel', sol: 'Zum Windenhaus der Halcyon im Westen bringen und die Winde versorgen' },
    { k: 'step', n: 'Graben', where: 'Leitseil', sol: 'Schwarze Raucher wärmen nur aus sicherem Abstand; der Solesee kühlt stark aus' },
    { k: 'puzzle', n: 'Wärmetauscher', where: 'Modul der Halcyon', sol: 'Vom Schlot (links, Zeile 2) zum Tauscher (rechts, Zeile 3) verbinden', pic: 'heat', steps: ['Zahl im Feld = so oft anklicken (Linksklick dreht im Uhrzeigersinn, Rechtsklick zurück).', 'Grau markierte Felder sind egal.'] },
    { k: 'step', n: 'Hannes Lager', where: 'Lagerkonsole', sol: 'Bojenleitung schalten, entscheiden, dann durch die Schleuse zum Schlund' },
  ],
  10: [
    { k: 'step', n: 'Herzknoten', where: 'Venen des Ursprungs', sol: 'Alle 7,3 Sekunden eine Welle: vorher eine Felssäule zwischen dich und den Knoten bringen' },
    { k: 'item', n: 'Hannes Rekorder', where: 'Am Fuß von Bohrung 12', sol: 'Daneben liegt ihre Schreibtafel mit der Erklärung des Ringtors' },
    { k: 'puzzle', n: 'Ringtor', where: 'Das Ringtor', sol: 'Druckpunkt I 3× · Druckpunkt III 2×', pic: 'rings', steps: ['Jeder Druckpunkt dreht zwei Ringe um ein Achtel; Rechtsklick dreht zurück.', 'I dreht außen + Mitte, II Mitte + innen, III außen + innen.'] },
  ],
  11: [
    { k: 'item', n: 'Ausrüstung', where: 'Asservatenkammer', sol: 'Drohnen sehen Licht: Lampe aus (F), geduckt gehen (C)' },
    { k: 'code', n: 'Kabine der Direktorin', where: 'ARGUS · Kabine der Direktorin', code: '2029', steps: ['Der Zettel auf dem Tisch im Mannschaftsquartier verrät ihn.', 'Darin liegt Vargas Zugangskarte für das Brückenschott.'] },
    { k: 'puzzle', n: 'Sperre der Winde', where: 'Windenraum', sol: 'A C D A', pic: 'cipher', steps: ['● richtiger Ton an der richtigen Stelle · ○ richtiger Ton an einer anderen Stelle.', 'Vargas Logbuch in ihrer Kabine verrät, worauf die Sperre hört: auf Hannes Lied.'] },
    { k: 'step', n: 'Brücke', where: 'Osten', sol: 'Mit Varga sprechen, dann am Zündpult entscheiden' },
  ],
  12: [
    { k: 'step', n: 'Erinnerungsräume', where: 'Halle der Erinnerung', sol: 'Lampe aus (F): der Splitter erscheint. Berühren, dann rechtzeitig die Lampe wieder einschalten' },
    { k: 'puzzle', n: 'Die Schwelle', where: 'Membran am Ende der Halle', sol: 'Hannes Schlaflied: A C D A E D C', pic: 'song' },
    { k: 'step', n: 'Abschied', where: 'unter der Schwelle', sol: 'Zu Hanne gehen, mit ihr sprechen und die letzte Entscheidung treffen' },
  ],
};

const KIND = { code: 'Code', puzzle: 'Rätsel', item: 'Gegenstand', step: 'Ablauf' };

/* ---------------------------------------------------------------- Lösungsbilder */
const N = 1, E = 2, S = 4, W = 8;
function tilesSvg(plan, color, noClicks = false) {
  const R = plan.sol.length, C = plan.sol[0].length, s = 40, pad = 26, w = C * s + pad * 2, hgt = R * s + 8;
  let o = `<svg class="so-svg" viewBox="0 0 ${w} ${hgt}" width="${w}" height="${hgt}">`;
  const cx = (x) => pad + x * s + s / 2, cy = (y) => 4 + y * s + s / 2;
  o += `<rect x="${pad - 4}" y="${cy(plan.source) - 6}" width="8" height="12" rx="2" fill="${color}"/>`;
  plan.outputs.forEach((p) => { o += `<rect x="${w - pad - 4}" y="${cy(p.row) - 6}" width="8" height="12" rx="2" fill="${color}"/>`; });
  plan.sol.forEach((row, y) => row.forEach((m, x) => {
    const on = plan.on[y][x], col = on ? color : '#38494d';
    o += `<rect x="${pad + x * s + 1}" y="${4 + y * s + 1}" width="${s - 2}" height="${s - 2}" rx="4" fill="${on ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.25)'}" stroke="rgba(120,160,165,0.25)"/>`;
    const X = cx(x), Y = cy(y), L = s / 2;
    if (m & N) o += `<line x1="${X}" y1="${Y}" x2="${X}" y2="${Y - L}" stroke="${col}" stroke-width="5" stroke-linecap="round"/>`;
    if (m & E) o += `<line x1="${X}" y1="${Y}" x2="${X + L}" y2="${Y}" stroke="${col}" stroke-width="5" stroke-linecap="round"/>`;
    if (m & S) o += `<line x1="${X}" y1="${Y}" x2="${X}" y2="${Y + L}" stroke="${col}" stroke-width="5" stroke-linecap="round"/>`;
    if (m & W) o += `<line x1="${X}" y1="${Y}" x2="${X - L}" y2="${Y}" stroke="${col}" stroke-width="5" stroke-linecap="round"/>`;
    const n = plan.clicks[y][x];
    if (on && n && !noClicks) o += `<circle cx="${pad + x * s + s - 9}" cy="${4 + y * s + 9}" r="7.5" fill="#0b1418" stroke="#fff" stroke-width="1"/><text x="${pad + x * s + s - 9}" y="${4 + y * s + 12.5}" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">${n}</text>`;
  }));
  return o + '</svg>';
}
function signalSvg() {
  const p = signalPlan(), u = 9, pad = 10, w = p.span * u + pad * 2, rowH = 22, hgt = p.tracks.length * rowH + 42;
  let o = `<svg class="so-svg" viewBox="0 0 ${w} ${hgt}" width="${w}" height="${hgt}">`;
  for (let i = 0; i <= p.span; i += 4) o += `<line x1="${pad + i * u}" y1="2" x2="${pad + i * u}" y2="${hgt - 18}" stroke="rgba(120,160,165,0.15)"/><text x="${pad + i * u}" y="${hgt - 4}" font-size="9" text-anchor="middle" fill="#7f969c">${i}</text>`;
  const all = [];
  p.tracks.forEach((t, i) => {
    const y = 6 + i * rowH;
    o += `<rect x="${pad}" y="${y}" width="${p.span * u}" height="${rowH - 6}" rx="3" fill="rgba(255,255,255,0.03)"/>`;
    t.pulses.forEach((v) => { all.push(v); o += `<rect x="${pad + v * u - 2}" y="${y + 1}" width="4" height="${rowH - 8}" fill="${t.color}"/>`; });
    o += `<text x="${pad + t.pulses[0] * u + 6}" y="${y + 12}" font-size="9" fill="${t.color}">${i + 1} @ ${p.offs[i]}</text>`;
  });
  all.sort((a, b) => a - b);
  const gy = 6 + p.tracks.length * rowH + 6;
  for (let i = 1; i < all.length; i++) o += `<text x="${pad + ((all[i] + all[i - 1]) / 2) * u}" y="${gy + 4}" font-size="10" font-weight="700" text-anchor="middle" fill="#ffc46b">${all[i] - all[i - 1]}</text>`;
  return o + '</svg>';
}
function valvesPic() {
  const start = [1, 0, 0, 0, 1, 0, 0, 0, 0], press = new Set([1, 3, 8]);
  return `<div class="so-grid3">${start.map((v, i) => `<div class="${press.has(i) ? 'press' : ''}"><b>${i + 1}</b><small>${v ? 'offen' : 'zu'}</small>${press.has(i) ? '<em>drehen</em>' : ''}</div>`).join('')}</div><div class="so-cap">Startzustand · blau = Handrad drehen · danach sind alle neun offen</div>`;
}
const table = (head, rows) => `<table class="so-tab"><tr>${head.map((x) => `<th>${x}</th>`).join('')}</tr>${rows.map((r) => `<tr>${r.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</table>`;
const chips = (list) => `<div class="so-chips">${list.map(([a, b, cls]) => `<span class="${cls || ''}"><small>${a}</small><b>${b}</b></span>`).join('')}</div>`;

/** Lösungsbild für den letzten Rätseltipp im Schwierigkeitsgrad „Leicht“ (ohne Klickzahlen, die vom Start abhängen). */
export function tipPicture(kind) {
  if (kind === 'circuit') return tilesSvg(circuitPlan(), '#5ff7e8', true) + '<div class="so-cap">Links Hilfsgenerator · rechts Beleuchtung, Lastenlift, Kontrollraum</div>';
  if (kind === 'signal') return signalSvg() + '<div class="so-cap">So liegen die drei Fragmente in der Lösung · gelb = Abstände</div>';
  if (kind === 'heat') return tilesSvg(heatPlan(), '#ff9a4a', true) + '<div class="so-cap">Links Schlot · rechts Tauscher</div>';
  return '';
}

const PICS = {
  circuit: () => tilesSvg(circuitPlan(), '#5ff7e8') + '<div class="so-cap">Links Hilfsgenerator · rechts Beleuchtung, Lastenlift, Kontrollraum · Zahl = Klicks</div>',
  heat: () => tilesSvg(heatPlan(), '#ff9a4a') + '<div class="so-cap">Links Schlot 3 · rechts Tauscher · Zahl = Linksklicks</div>',
  signal: () => signalSvg() + '<div class="so-cap">Position der Fragmente auf der Zeitachse · gelb = Abstände</div>',
  ballast: () => table(['Schritt', 'T1', 'T2', 'T3'], [['Start', 6, 4, 3], ['A ▶', 5, 6, 3], ['A ▶', 4, 8, 3], ['B ▶', 4, 7, 4], ['B ▶', 4, 6, 5], ['B ▶', 4, 5, 6], ['C ▶', '<b>5</b>', '<b>5</b>', '<b>5</b>']]),
  power: () => table(['Verbraucher', 'kW', 'ohne Batterie', 'mit Batterie'], [['Lüftung', 3, 'an (fest)', 'an (fest)'], ['Beleuchtung', 4, 'aus', 'aus'], ['Krankenstation', 3, 'an', 'an'], ['Türen Kojenring', 2, 'an', 'an'], ['Funkraum', 3, 'aus (später statt Krankenstation)', 'an'], ['<b>Summe</b>', '', '<b>8 / 8</b>', '<b>11 / 11</b>']]),
  coolant: () => chips([['V1 · Zulauf Ring A', 'AUF', 'ok'], ['V2 · Zulauf Ring B', 'ZU', 'no'], ['V3 · Umgehung Ring B', 'AUF', 'ok'], ['V4 · Ablass Tank', 'ZU', 'no']]),
  rods: () => chips([['Stab A', '3'], ['Stab B', '2'], ['Stab C', '1 (klemmt)'], ['Stab D', '2'], ['Stab E', '4']]),
  spectrum: () => chips([['Mittenfrequenz', '6'], ['Bandbreite', '2'], ['Trägerphase', '3']]),
  song: () => chips(['A', 'C', 'D', 'A', 'E', 'D', 'C'].map((t, i) => [`${i + 1}.`, t])),
  cipher: () => chips(['A', 'C', 'D', 'A'].map((t, i) => [`${i + 1}.`, t])),
  rings: () => table(['Druck', 'außen', 'Mitte', 'innen'], [['Start', 3, 5, 6], ['I ×3', 6, 0, 6], ['III ×2', '<b>0</b>', '<b>0</b>', '<b>0</b>']]) + '<div class="so-cap">Achtel bis zur Kerbe (0 = oben)</div>',
  nutrient: () => table(['Pumpe', 'Tank (8)', 'Puffer A (5)', 'Puffer B (3)'], [['Start', 8, 0, 0], ['1→2', 3, 5, 0], ['2→3', 3, 2, 3], ['3→1', 6, 2, 0], ['2→3', 6, 0, 2], ['1→2', 1, 5, 2], ['2→3', 1, 4, 3], ['3→1', '<b>4</b>', 4, 0]]),
  valves: valvesPic,
};

/** Zeichnet den Reiter: links die Kapitel, rechts die Lösungen des gewählten Kapitels. */
export function renderSolutions(body, roadmap, state) {
  const ch = state.ch || 1;
  const list = roadmap.map(([t], i) => `<button type="button" class="so-ch${i + 1 === ch ? ' sel' : ''}" data-so="${i + 1}"><span>${String(i + 1).padStart(2, '0')}</span>${esc(t)}</button>`).join('');
  const entries = (SOLUTIONS[ch] || []).map((e) => `
    <div class="so-e so-${e.k}">
      <div class="so-h"><span class="so-k">${KIND[e.k]}</span><b>${esc(e.n)}</b><small>${esc(e.where || '')}</small></div>
      ${e.code ? `<div class="so-num">${esc(e.code)}</div>` : ''}
      ${e.sol ? `<div class="so-sol">${esc(e.sol)}</div>` : ''}
      ${e.pic && PICS[e.pic] ? `<div class="so-pic">${PICS[e.pic]()}</div>` : ''}
      ${e.steps?.length ? `<ul class="so-steps">${e.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}
    </div>`).join('');
  body.innerHTML = `<div class="so-wrap"><nav class="so-nav">${list}</nav><div class="so-main"><h3>Kapitel ${ch} · ${esc(roadmap[ch - 1]?.[0] || '')}</h3>${entries}</div></div>`;
}
