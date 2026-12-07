# ABYSSAL: THE LOST SIGNAL

**Kapitel 1 · The Silent Station**, **Kapitel 2 · Beneath the Surface**, **Kapitel 3 · Lost Personnel** und
**Kapitel 4 · The Energy Core.**
Ein 3D-Action-Adventure in der Tiefsee, das direkt im Browser läuft.

2041. Die Forschungsstation Nereid-9 im Nordatlantik schweigt seit neunzehn Tagen. Als Expeditionstechnikerin
Dr. Sera Voss tauchst du hinab, gehst durch die verlassene Station und sicherst drei Datenfragmente, die erklären, was dort
geschehen ist. In Kapitel 2 steigst du durch einen Wartungsschacht ins Unterdeck und findest heraus, wohin die Besatzung
verschwunden ist. In Kapitel 3 fährst du mit der Transferröhre ins Wohnmodul Thetis und suchst die Besatzung.
In Kapitel 4 läuft der Reaktor plötzlich wieder, und du steigst durch den Kernschacht zur Kernebene hinab.

Jedes Kapitel schließt nahtlos an das vorige an („Weiter: Kapitel …“ auf dem Abschlussbildschirm). Über „Kapitel wählen“
im Hauptmenü lässt sich jedes Kapitel auch direkt starten, dann mit dem Stand nach den vorigen Kapiteln.

## Starten

Voraussetzung ist Node.js 18 oder neuer.

```bash
npm install
npm run dev          # Entwicklungsserver, Adresse steht in der Konsole (meist http://localhost:5173)
npm run build        # Produktions-Build nach dist/
npm run preview      # dist/ lokal ansehen
npm run build:single # dist-single/index.html, eine einzige Datei mit allem Code
```

`dist/` funktioniert auf jedem statischen Hoster, auch in einem Unterordner, weil alle Pfade relativ sind.

## Steuerung

| Taste | Aktion |
|---|---|
| W A S D | Gehen |
| Maus | Umsehen (zuerst ins Bild klicken) |
| Umschalt | Sprinten (laut) |
| C (halten) | Schleichen (leise) |
| Leertaste | Springen |
| E | Interagieren |
| F | Taschenlampe an/aus |
| Q | Lichtimpuls: blendet Kameras, Drohnen und Lebewesen (kostet 35 % Akku) |
| R | Scannen (Ziel anvisieren) |
| H | Medizinisches Set benutzen |
| Tab / I | Inventar, Logbuch, Scans |
| M | Karte |
| Esc / P | Pause |

Auf Touchgeräten gibt es einen virtuellen Stick links und Tasten rechts. Wischen auf der rechten Bildschirmhälfte dreht die Kamera.

Das Spiel speichert automatisch an Kontrollpunkten. Über das Pausenmenü kannst du auch manuell speichern.
Grafikqualität, Lautstärken, Mausempfindlichkeit und Sprachausgabe stellst du unter „Einstellungen“ ein.

## Inhalt von Kapitel 1

- **Bereiche:** Meeresgrund vor der Station, Hauptschleuse, Empfang, Sicherheitszentrale, Forschungsbüros,
  Laborsektor mit Versuchsraum und Probenlager, Energieanlage mit Leitstand, geflutete Pumpenhalle,
  zentraler Kontrollraum, außerdem die Unterwasserhöhlen 18 m unter der Station mit Bohrposten und Resonanzhöhle.
- **Rätsel:** Zugangscode am Tastenfeld, Stromkreis verbinden, Generatoren in der richtigen Reihenfolge starten,
  Signal rekonstruieren. Dazu kommen eine defekte Tür, die repariert werden muss, und eine Schleuse, die erst Strom braucht.
- **Gefahren:** Sicherheitskameras, eine Wachdrohne, Stromüberschläge im Wasser, Driftlinge in den Höhlen,
  knapper Sauerstoff in gefluteten Bereichen.
- **Gegenstände:** Scanner, Datenspeicher, Zugangskarte, Reparaturwerkzeug, Energiezellen, Medizinische Sets.

## Inhalt von Kapitel 2

- **Bereiche:** Unterdeck 8 m unter dem Kontrollraum mit Schachtvorraum, Mannschaftsquartieren, Datenarchiv,
  Hydroponik, Lager, Ballastkontrolle und dem Mondbecken mit Dock 1.
- **Rätsel:** Archiv-PIN aus einer Kinderzeichnung, Druckausgleich an drei Ballasttanks über drei Ventile,
  ein Rumpfriss, den du mit Dichtmasse und Reparaturwerkzeug schließen kannst.
- **Gefahren:** Wasserstrahl aus dem Rumpfriss (schnell durchlaufen oder abdichten), Driftlinge in der Hydroponik,
  dunkle Gänge, solange das Unterdeck keinen Strom hat.
- **Entscheidungen:** Was mit den Daten von Projekt NX-7 geschieht und was mit dem Biofilm passiert. Jede Wahl gehört
  zu einer Tendenz (Wahrheit, Eindämmung oder Erwachen) und hat sofort sichtbare Folgen. Der Abschlussbildschirm zeigt
  deine Tendenz. Sie entscheidet später, auf welches der drei Enden das Spiel zuläuft.

## Inhalt von Kapitel 3

- **Bereiche:** Das Tauchboot Nereus im Mondbecken, die Transferröhre und das Wohnmodul Thetis 12 m unter der Station:
  Hauptgang, Messe, Krankenstation, Kojenring mit Kabine Wren, Freizeitraum, Funkraum, Kühlraum,
  gefluteter Technikschacht und der Rettungskapsel-Hangar.
- **Neues Werkzeug:** Der Signaturtracker zeigt, wie viele Signaturen noch fehlen und wie nah die nächste ist.
  Je schneller er piept, desto näher bist du.
- **Die Besatzung:** Fünf Vermisste in Trance. Drei verharren reglos, zwei gehen ihre Runden durch das Modul und
  greifen an, wenn sie dich bemerken. Licht und Lärm verraten dich, der Lichtimpuls betäubt kurz.
  Von jedem brauchst du eine Blutprobe.
- **Rätsel:** Notstrom auf fünf Verbraucher verteilen, ohne die Sicherung auszulösen (eine Ersatzbatterie im Kühlraum
  schafft Reserve), und mit drei Rumpfantennen einen Notsender anpeilen.
- **Entscheidungen:** Wie die Besatzung behandelt wird und ob Tomas Wren mit der Rettungskapsel aufsteigen darf.

## Inhalt von Kapitel 4

- **Bereiche:** Die Reaktorhalle der Energieanlage, wo die Besatzung den Reaktor umringt, und die Kernebene 26 m unter
  der Station: Kernschacht, Ringgang, Kernkammer mit der offenen Grube, Kühlmittelhalle, Stabantrieb, Relaisraum
  und der Schutzraum des Chefingenieurs.
- **Neues Werkzeug:** Das Dosimeter misst die Strahlendosis. Nahe am Kern steigt sie schnell, außerhalb klingt sie ab.
  Bei voller Dosis ist das Spiel verloren.
- **Gefahren:** Die Besatzung am Reaktor bemerkt dich bei Licht und Lärm. In der Kühlmittelhalle schießt im Takt Heißdampf
  aus den Bodengittern, bis der Kreislauf wieder läuft.
- **Rätsel:** Vier Ventile nach dem Schema der Pumpensteuerung stellen und fünf Steuerstäbe so fahren, dass der
  Neutronenfluss in jedem Sektor im grünen Band liegt. Ein Stab bremst den eigenen Sektor stark und die Nachbarn schwach,
  einer ist verkeilt.
- **Entscheidungen:** Was mit dem Fernzugriff „Phase drei“ geschieht und was aus dem Reaktor und Leitung K wird.

Geplant sind 12 Kapitel und drei mögliche Enden.

## Technik

- [Three.js](https://threejs.org) 0.170 mit Bloom und einem eigenen Nachbearbeitungs-Shader, gebaut mit Vite.
- Alle Modelle, Texturen und Räume entstehen beim Laden aus Code. Es gibt keine Bild- oder Modelldateien.
- Musik, Geräusche und Funkverkehr werden live mit der Web Audio API erzeugt, es gibt keine Aufnahmen.
  Die Sprachausgabe nutzt die Stimmen des Browsers und lässt sich abschalten.

### Ordnerstruktur

```
src/
  main.js               Einstieg, Fehleranzeige
  core/                 Renderer und Eingabe (engine), Klangsynthese (audio), Texturen
  world/                Raster-Welt (grid), Geometrie (builder), Requisiten (props)
  game/                 Spielablauf (game), Spielerin und Kamera (player), Türen, Gegner, Rätselobjekte (entities),
                        Besatzung und Tauchboot (crew)
  ui/                   HUD, Menüs, Terminals, Karte (ui) und die Rätselfenster (puzzles)
  chapters/index.js     führt die Texte aller Kapitel zusammen und wählt die Missionslogik des aktiven Kapitels
  chapters/ch1/         Kapitel 1: Grundriss aller Ebenen (layout), Missionsziele (mission), alle Texte (story)
  chapters/ch2/         Kapitel 2: Unterdeck (layout), Ziele (mission), Texte und Entscheidungen (story),
                        Ablauf, Folgen der Entscheidungen, Start und Finale (hooks)
  chapters/ch3/         Kapitel 3: Wohnmodul und Transferröhre (layout), Ziele (mission), Texte und
                        Entscheidungen (story), Tracker, Strom, Peilung, Start und Finale (hooks)
  chapters/ch4/         Kapitel 4: Kernebene und Reaktorhalle (layout), Ziele und Reaktorlast (mission), Texte und
                        Entscheidungen (story), Dampf, Ventile, Figuren, Besatzung am Reaktor (entities),
                        Strahlung, Pumpen, Steuerstäbe, Start und Finale (hooks)
scripts/inline-build.mjs  baut die Einzeldatei-Version
```

Ein neues Kapitel bekommt einen eigenen Ordner unter `src/chapters/`. Alle Kapitel teilen sich eine Welt:
Neue Bereiche kommen als weitere Ebene hinzu (das Unterdeck ist Ebene 2, das Wohnmodul Ebene 3, die Kernebene Ebene 4), damit Spielstand, Inventar und
Entscheidungen ohne Umweg erhalten bleiben.
