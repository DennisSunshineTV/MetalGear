# ABYSSAL: THE LOST SIGNAL

**Kapitel 1 · The Silent Station**, **Kapitel 2 · Beneath the Surface**, **Kapitel 3 · Lost Personnel**,
**Kapitel 4 · The Energy Core**, **Kapitel 5 · The Deep Caverns**, **Kapitel 6 · Unknown Signal**,
**Kapitel 7 · The Experiment**, **Kapitel 8 · No Return**, **Kapitel 9 · Below Zero**, **Kapitel 10 · The Origin**,
**Kapitel 11 · The Last Decision** und **Kapitel 12 · Abyssal.** Die Geschichte ist vollständig, mit drei Enden.
Ein 3D-Action-Adventure in der Tiefsee, das direkt im Browser läuft.

2041. Die Forschungsstation Nereid-9 im Nordatlantik schweigt seit neunzehn Tagen. Als Expeditionstechnikerin
Dr. Sera Voss tauchst du hinab, gehst durch die verlassene Station und sicherst drei Datenfragmente, die erklären, was dort
geschehen ist. In Kapitel 2 steigst du durch einen Wartungsschacht ins Unterdeck und findest heraus, wohin die Besatzung
verschwunden ist. In Kapitel 3 fährst du mit der Transferröhre ins Wohnmodul Thetis und suchst die Besatzung.
In Kapitel 4 läuft der Reaktor plötzlich wieder, und du steigst durch den Kernschacht zur Kernebene hinab.
In Kapitel 5 folgst du den Spuren der Besatzung hinter die Formation und fährst mit dem Förderkorb der Expedition in
die Tiefen Höhlen, 44 m unter der Station.
In Kapitel 6 spricht das Signal mit den Stimmen der Besatzung. Du trennst echte Funksprüche von nachgeahmten und
steigst mit dem Mastlift in die Funkkuppel über der Station, wo der Sender NX-7 auf seine Freigabe wartet.
In Kapitel 7 folgst du der Glasfaser des Konsortiums nach Labor Null, 34 m unter der Station, und erfährst,
was Projekt SPIEGEL mit der Besatzung gemacht hat und warum dein eigener Name auf einer der Zellen steht.
In Kapitel 8 rutschst du durch den Kühlkanal in den aufgegebenen Bohrstollen 12, 40 m unter der Station. Das Wasser
steigt, die Lenzpumpen müssen anlaufen, und am Ende wartet die Kapsel auf dem Meeresgrund. Doch der Rückweg nach oben
wird abgeschnitten.
In Kapitel 9 holst du den Akku aus der gestrandeten Kapsel, setzt die alte Winde der Halcyon in Gang und fährst mit dem
Tiefenschlitten in den Graben, 96 m unter der Station. Dort ist es eiskalt, und du findest das Lager deiner Mutter.
Am Ende stehst du am Rand des Schlunds, aus dem das Signal kommt.
In Kapitel 10 steigst du in den Schlund hinab, 138 m unter der Station. Leuchtende Adern führen durch die Höhlen,
in einer Halle sprechen die Stimmen der Vermissten, und am Fuß von Bohrung 12 liegt das letzte Lager deiner Mutter.
Hinter dem Ringtor schlägt der Ursprung des Signals. Er ist kein Sender, sondern ein Gedächtnis.
In Kapitel 11 wachst du in einer Zelle an Bord der ARGUS auf, dem Schiff des Konsortiums über dem Graben. Wachdrohnen
patrouillieren im Ringgang, Dr. Ilona Varga holt mit der Winde einen Sprengsatz zum Schlund hinab. Du holst deine
Ausrüstung zurück, sperrst die Winde mit den Tönen deiner Mutter und triffst auf der Brücke die letzte Entscheidung.
In Kapitel 12 sinkst du unter den Ursprung, 186 m unter den Meeresgrund. In der Halle der Erinnerung hat etwas sehr
Altes Räume aus fremden Erinnerungen nachgebaut, die sich nur im Dunkeln zeigen. Hinter der Schwelle, die nur auf ein
Lied hört, wartet deine Mutter. Deine Tendenz aus allen Entscheidungen bestimmt eines von drei Enden:
**The Truth**, **Containment** oder **The Awakening**.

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
| G | Leuchtfackel werfen (lenkt Driftlinge ab, ab Kapitel 5) |
| Tab / I | Inventar, Logbuch, Scans |
| M | Karte |
| Esc / P | Pause |

Auf Touchgeräten gibt es einen virtuellen Stick links und Tasten rechts. Wischen auf der rechten Bildschirmhälfte dreht die Kamera.

Das Spiel speichert automatisch an Kontrollpunkten. Über das Pausenmenü („Spiel speichern“) gibt es fünf eigene
Speicherplätze; „Spielstand laden“ gibt es im Pausenmenü und im Hauptmenü.

## Konten, Spielstände, Geschichte

- **Spielen nur mit Konto:** Ohne Login führen „Neues Spiel“ und „Kapitel wählen“ zum Hinweis „Du musst dir erst einen
  Account erstellen um das Spiel spielen zu können.“; „Fortsetzen“, „Spielstand laden“ und „Fortschritt“ erscheinen erst nach
  dem Einloggen. Abmelden im laufenden Spiel speichert automatisch und führt ins Hauptmenü.
- **Kapitel wählen:** Kapitel 1 ist immer frei, jedes weitere erst, wenn das vorige abgeschlossen ist (bester Stand der
  eigenen Datei). Der Sysadmin kann alle Kapitel wählen.
- **Konto:** Oben rechts (Hauptmenü und Pause) „Registrieren“ und „Einloggen“. Benutzername 8–16 Zeichen aus Buchstaben
  und Ziffern (nicht nur Ziffern), dazu E-Mail-Adresse und Passwort (mindestens 8 Zeichen, nur als PBKDF2-Hash gespeichert).
  Einloggen geht mit Benutzername oder E-Mail.
- **Eigene Spielstand-Datei:** Jedes Konto bekommt eine eigene Datei (`abyssal.file.v1.u.<name>`) mit fünf Plätzen und dem
  automatischen Speicherstand; ohne Konto gibt es eine gemeinsame Gast-Datei. Konten und Dateien liegen im Speicher des
  Browsers (localStorage), nicht auf einem Server: Sie gelten pro Browser und Gerät.
- **Rollen:** Spieler, Admin, Sysadmin. Das Konto „DennisSunshineTV“ ist immer Sysadmin. Admin-Bereich (Knopf „Admin“):
  Spiel (unverwundbar, Auffüllen, Teleport zum Ziel, Karte aufdecken, Gegenstände, Kapitel starten), Story (Entscheidungen
  und Tendenz setzen, jedes Ende ansehen), Benutzer (sperren, löschen; Rollen vergibt nur der Sysadmin), Spielstände
  (alle Dateien ansehen, laden, Plätze leeren), Lösungen (je Kapitel 1–12 alle Codes, Questgegenstände und Rätsel mit
  Lösungsbildern: Verteilerkasten, Signal, Ballast, Wärmetauscher, Ventilmatrix …). Weil alles im Browser liegt, ist das
  kein Schutz gegen Manipulation.
- **Schwierigkeitsgrad:** „Neues Spiel“ und jedes Kapitel aus „Kapitel wählen“ fragen nach Leicht, Mittel oder Schwer; mit
  der Maus über einer Stufe steht ihre Beschreibung darunter. **Leicht:** unter dem Ziel ein Tipp zum nächsten Schritt, eine
  blaue Markierung (Bild, Kompass, Karte) zu Questgegenständen und Hinweisen wie Codes und Notizen, und in jedem Rätsel
  aufdeckbare Tipps bis zur Lösung (alle 12 Kapitel). **Mittel:** der bisherige Stand, nur die gelbe Zielmarkierung.
  **Schwer:** keine gelbe und keine blaue Markierung, kein Ziel im Kompass und auf der Karte. Die Stufe steht im Spielstand.
- **Speichern und Laden:** Ein belegter Platz wird erst nach der Rückfrage „Möchtest du den Spielstand wirklich
  überschreiben?“ (Ja / Nein) überschrieben; Löschen fragt ebenso. Beim Laden steht der automatische Speicherstand ganz
  oben; jeder Stand zeigt seinen Fortschritt in Prozent, darüber der Gesamtfortschritt der Datei.
- **Fortschritt:** Im Hauptmenü unter „Kapitel wählen“ und im Pausenmenü unter „Spielstand laden“. Je Kapitel zählt der
  erreichte Missionsabschnitt (abgeschlossenes Kapitel = 100 %), gesamt ist das Mittel aller zwölf Kapitel. 100 % heißt:
  Das Spiel ist komplett durchgespielt. Die Datei merkt sich den besten erreichten Stand.
- **Geschichte:** Im Hauptmenü unter „Kapitel wählen“: eine Zusammenfassung je Kapitel und darunter „* Zusammenfassung“,
  die ganze Geschichte in einem Text.
- **Spiel beenden:** Schließt den Tab, wo der Browser das erlaubt; sonst erscheint ein Hinweis, den Tab selbst zu schließen.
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

## Inhalt von Kapitel 5

- **Bereiche:** Der zerbrochene Kristallvorhang hinter der Resonanzhöhle, der Förderschacht der Expedition und die
  Tiefen Höhlen 44 m unter der Station: Lager der Expedition, Quallengarten, Messstelle Ferreira, Strömungskanal,
  Luftglocke, Kristallwald, Kristallmembran und die Kathedrale mit der Pforte.
- **Neues Werkzeug:** Leuchtfackeln (Taste G). Ihr rotes Licht zieht Driftlinge stärker an als die Lampe.
- **Gefahren:** Der gerufene Förderkorb braucht dreißig Sekunden, und seine Warnleuchte lockt Driftlinge an. In der Tiefe
  braucht der Anzug mehr Sauerstoff. Im Kanal drückt die Strömung im Takt des Signals zurück, nur in den Nischen
  ist man geschützt. Im Kristallwald gehen Brandt und Castell Wache.
- **Rätsel:** An der Kristallorgel spielt die Membran Töne vor, die man in drei immer längeren Runden nachspielt.
  Es ist das Lied, das die Besatzung seit Kapitel 3 summt.
- **Entscheidungen:** Was aus Dr. Ohara in der Luftglocke wird und was mit der Pforte geschieht, vor der die vermisste
  Besatzung singt.

## Inhalt von Kapitel 6

- **Bereiche:** Kontrollraum, Laborkorridor und Signalanalyse der Station, der entsiegelte Versuchsraum mit der
  gewachsenen Probe K-7, und die Funkkuppel sieben Meter über dem Dach: Mastplattform, gläserner Steiggang, die
  Kuppel mit dem Sender NX-7, Hydrophonraum und die Relaiskammer des Konsortiums.
- **Gefahren:** Echos, Lichtgestalten mit dem Gang der Besatzung. Sie hören jedes Geräusch und jagen danach,
  eine Berührung schadet. Leise gehen hilft, ein Lichtimpuls (Q) zerreißt sie für eine Weile.
- **Rätsel:** Am Spektralanalysator trennst du mit drei Reglern eine echte Sendung vom Signal. Je näher die
  Einstellung, desto glatter die Wellenform und desto lesbarer die Nachricht.
- **Entscheidungen:** Was mit der Probe K-7 geschieht und was die Station antwortet, bevor das Konsortium NX-7
  mit voller Leistung sendet.

## Inhalt von Kapitel 7

- **Bereiche:** Hinter der Westwand der Sicherheitszentrale öffnet eine biometrische Tür den Schacht 0. Unten liegt
  Labor Null: Schachtfuß, Dekontamination, Probandenflur mit den Zellen der Besatzung, Archiv, Leitstand und die
  acht Meter hohe Synthesehalle mit dem Tank.
- **Gefahren:** Lasergitter in der Dekontamination schalten im Takt; man passiert sie nur in den Pausen. Kameras im
  Flur lösen Alarm aus, ein Lichtimpuls blendet sie. Abbilder, entlaufene Synthesen, hören jedes Geräusch,
  folgen dem Alarm und erstarren kurz im Lichtimpuls.
- **Rätsel:** An der Tanksteuerung wird die Nährlösung zwischen Tank und zwei Puffern umgepumpt, bis genau vier
  Einheiten im Tank sind. Eine Pumpe läuft immer, bis die Quelle leer oder das Ziel voll ist.
- **Entscheidungen:** Was mit Dr. Keller geschieht, dem Projektbiologen, der sich im Leitstand eingeschlossen hat,
  und was aus Synthese 32 wird, die im Tank atmet und dein Gesicht trägt.

## Inhalt von Kapitel 8

- **Bereiche:** Der Kühlkanal unter der Synthesehalle führt in Bohrstollen 12 der Halcyon-Erkundung von 2029:
  Stollen mit Schienen und Stahlbögen, Pumpenstation, Fernmeldenische mit Vargas Direktleitung, das alte Bohrcamp,
  der Bohrkopf Maulwurf II vor der versiegelten Bohrung 12 und der Notaufstieg. Er endet in einer gefluteten
  Ausstiegskammer auf dem Meeresgrund, nicht weit von der Kapsel.
- **Gefahren:** Nach dem Betreten läuft der Stollen voll. Steht das Wasser über Kopfhöhe, atmet Sera aus dem
  Anzug; Sauerstoff gibt es in der Pumpenstation. Mitgespülte Abbilder hören dich auch unter Wasser.
- **Rätsel:** Die Ventilmatrix der Lenzanlage: Jedes der neun Handräder schaltet sein Ventil und die direkt
  angrenzenden um. Erst wenn alle neun offen stehen, laufen die Pumpen.
- **Entscheidungen:** Was du mit Vargas Leitung machst, als sie anruft, und was nach dem Seilriss an der Kapsel
  geschieht: Datenboje, Hale wegschicken oder dem Schatten in den Graben folgen.

## Inhalt von Kapitel 9

- **Bereiche:** Das Windenhaus der Halcyon am Westrand der Station und der Graben darunter: Landeplatz des
  Tiefenschlittens, die Grabensohle mit dem Leitseil der Expedition, ein Schlotfeld mit Schwarzen Rauchern, der Solesee
  mit dem Heizsteg, Hanne Voss' Tiefenlager T-3, der Schlundgang und der Schlund selbst.
- **Gefahren:** Kälte. Im Graben sinkt die Körperwärme, die Anzeige links unten zeigt Kern- und Wassertemperatur.
  Bei null geht die Vitalität verloren. Die Schlote wärmen, verbrühen aber, wenn man zu nah herangeht. Die Sole des
  Sees ist kälter als Eis, nur der beheizte Steg führt sicher hinüber. Über dem See zieht ein Schatten vorbei.
- **Rätsel:** Die Verteilerplatte des Wärmetauschers: Die Kupplungen auf einem 5 × 4-Raster müssen so gedreht werden,
  dass heißes Wasser vom Schlot bis zum Tauscher fließt. Dann werden das Lager und der Steg warm und die Schleuse zum
  Schlund bekommt Druck.
- **Entscheidungen:** Was mit Hannes Lager geschieht, als die Bojenleitung steht (alles nach oben senden, die Speicher
  löschen oder ihre Stimme ins Wasser spielen), und was du am Rand des Schlunds tust.

## Inhalt von Kapitel 12

- **Bereiche:** Der Grund unter dem Ursprung, 186 m unter dem Meeresgrund: der Abgrund mit der Tauchglocke der ARGUS,
  der Abstieg, die Halle der Erinnerung mit der Säule aus Fäden und drei nachgebauten Erinnerungen (das Deck der
  Halcyon 2029, Seras Kinderzimmer in Bergen, der Kontrollraum von Nereid-9 in der Nacht des ersten Signals), die
  Schwelle und die Höhle des Ältesten.
- **Gefahren:** Erinnerungen zeigen sich nur bei ausgeschalteter Lampe. Doch im Dunkeln verblasst Seras eigene
  Erinnerung, in den nachgebauten Räumen besonders schnell: Die Anzeige links unten zeigt, wie viel noch bleibt,
  die Lampe holt es zurück. In der Halle wandern die Vergessenen, Lichtgestalten, die nach Geräuschen greifen.
- **Rätsel:** Drei Splitter aus Licht in den Erinnerungen, die man nur im Dunkeln berühren kann, und das Lied an der
  Schwelle: Die Membran spielt Töne vor, Sera singt sie nach, Runde für Runde länger.
- **Entscheidung und Enden:** Der Abschied von Hanne (sie mit nach oben nehmen, sie gehen lassen oder bei ihr
  bleiben) bestimmt Seras eigenen Weg. Welches der drei Enden folgt, entscheidet die Tendenz aus allen Entscheidungen
  seit Kapitel 2; bei Gleichstand gibt der Abschied den Ausschlag.

## Inhalt von Kapitel 11

- **Bereiche:** Die ARGUS, das Schiff des Konsortiums über dem Graben: Arrestzelle, Wachraum, Asservatenkammer,
  Lager, Quartiere, Vargas Kabine, Messe und Taucherraum rund um einen Ringgang. In der Mitte liegen das Labor mit der Probe G-1, der
  Windenraum mit dem Moonpool und der Maschinenraum, im Osten die Brücke.
- **Gefahren:** Wachdrohnen kreisen auf festen Routen durch den Ringgang und den Windenraum, Kameras überwachen
  Asservatenkammer, Labor und Brückengang. Wer gesehen wird, löst Alarm aus: Die Drohnen in der Nähe jagen dich und
  schießen. Lampe aus, geduckt gehen und hinter Kistenstapeln bleiben hilft, ein Lichtimpuls (Q) blendet sie kurz.
- **Rätsel:** Das Tonschloss der Winde. Vier von sechs Tönen in der richtigen Reihenfolge, nach jedem Versuch zeigt
  die Anzeige, wie viele Töne stimmen. Vargas Logbuch und die Probe im Labor verraten die Folge. Dazu der Code der
  Kabinentür, auf den ein Zettel in den Quartieren hinweist.
- **Entscheidungen:** Was mit der Probe G-1 geschieht (sichern, vernichten oder freilassen) und die letzte
  Entscheidung am Zündpult (alles senden, den Schlund versiegeln oder zurück in die Tiefe).

## Inhalt von Kapitel 10

- **Bereiche:** Der Schlund, 138 m unter der Station: der Schlundgrund unter dem Seil, die Adern mit ihren
  pulsierenden Knoten, die Halle der Stimmen, der lange Gang, der Fuß von Bohrung 12 mit Hannes letztem Lager, das
  Ringtor und der Ursprung selbst.
- **Gefahren:** Der Puls des Ursprungs. In festen Abständen läuft eine Druckwelle von den Knoten aus. Wer dann in
  ihrer Sichtlinie steht, nimmt Schaden und verliert Akku. Hinter den Felssäulen ist man sicher, die Anzeige links
  unten zählt bis zur nächsten Welle und zeigt, ob man in Deckung steht. In der Halle der Stimmen wandern Abbilder
  der Besatzung.
- **Rätsel:** Das Ringtor. Drei Ringe müssen auf ihre Marke gedreht werden, jeder Hebel bewegt zwei Ringe zugleich.
  Hannes Schiefertafel am Lager verrät, welche Ringe zusammenhängen.
- **Entscheidungen:** Was mit den Stimmen in der Membran geschieht (aufzeichnen, verbrennen oder antworten) und
  was du dem Ursprung auf seine Frage sagst (die Wahrheit, Schweigen oder ihn in deine Erinnerung lassen).

Alle 12 Kapitel sind spielbar, mit drei möglichen Enden.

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
  chapters/ch5/         Kapitel 5: Tiefe Höhlen und Förderschacht (layout), Ziele (mission), Texte und Entscheidungen
                        (story), Kristallwände, Strömung, Orgel, Besatzung in der Tiefe (entities), Förderkorb,
                        Leuchtfackeln, Zünder, Start und Finale (hooks)
  chapters/ch6/         Kapitel 6: Funkkuppel, Mastlift und Versuchsraum (layout), Ziele (mission), Texte und
                        Entscheidungen (story), Echos und Probe K-7 (entities), Spektralanalyse, Mastlift, Schatten
                        vor der Kuppel, Start und Finale (hooks)
  chapters/ch7/         Kapitel 7: Labor Null und Schacht 0 (layout), Ziele (mission), Texte und Entscheidungen
                        (story), Lasergitter, Abbilder und Synthese 32 (entities), biometrische Tür, Dr. Keller,
                        Pumpenrätsel, Alarm, Start und Finale (hooks)
  chapters/ch8/         Kapitel 8: Bohrstollen 12 und Notausstieg (layout), Ziele (mission), Texte und
                        Entscheidungen (story), Abbilder im Stollen und Kapsel (entities), Wasserstand,
                        Ventilmatrix, Vargas Anruf, Seilriss, Start und Finale (hooks)
  chapters/ch9/         Kapitel 9: Windenhaus und Graben (layout), Ziele (mission), Texte und Entscheidungen (story),
                        Rand des Schlunds (entities), Körperwärme, Wärmetauscher, Bojenleitung, Start und Finale (hooks)
  chapters/ch10/        Kapitel 10: Schlund und Ursprung (layout), Ziele (mission), Texte und Entscheidungen (story),
                        Abbilder und Wandstellen (entities), Puls und Deckung, Ringtor, Start und Finale (hooks)
  chapters/ch11/        Kapitel 11: Schiff ARGUS (layout), Ziele (mission), Texte und Entscheidungen (story),
                        Wandstellen (entities), Wachdrohnen und Alarm, Ausrüstung, Winde und Tonschloss, Varga,
                        Start und Finale (hooks)
  chapters/ch12/        Kapitel 12: der Grund und die Halle der Erinnerung (layout), Ziele (mission), Texte,
                        Entscheidung und die drei Enden (story), Stellen im Dunkeln, Vergessene und Hanne (entities),
                        Dunkelheit und Vergessen, Splitter, Lied, Abschied, Finale (hooks)
scripts/inline-build.mjs  baut die Einzeldatei-Version
```

Ein neues Kapitel bekommt einen eigenen Ordner unter `src/chapters/`. Alle Kapitel teilen sich eine Welt:
Neue Bereiche kommen als weitere Ebene hinzu (das Unterdeck ist Ebene 2, das Wohnmodul Ebene 3, die Kernebene Ebene 4, die Tiefen Höhlen Ebene 5, die Funkkuppel Ebene 6, Labor Null Ebene 7, Bohrstollen 12 Ebene 8, der Graben Ebene 9, der Ursprung Ebene 10, die ARGUS Ebene 11, der Grund Ebene 12), damit Spielstand, Inventar und
Entscheidungen ohne Umweg erhalten bleiben.
