# Dino Defense 6.4

Dschungel-Dino-Shooter im Browser — Hommage an die 96k-Demo **.kkrieger** und an klassische Dino-Jagd-Shooter.

**▶ Spielen:** https://mitchel85.github.io/dino-defense/. Oder das Repo herunterladen und `index.html` im Browser öffnen, der Ordner `assets/` muss danebenliegen. Eine einzelne Datei mit allem darin baut `node tools/dinos/game/standalone.js dino-defense.html`.

Entstanden aus TUROKRIEGER 5.1 von [Mitchel85](https://github.com/Mitchel85) (MIT), seitdem mit neuer Grafik, Kampfphysik, Klängen, Tierwelt, Mehrspieler und Handysteuerung.

**Kurz:** 14 Missionen, 15 Waffen mit Werkbank, Festungsbau, Reiten und Fliegen, Raptoren, T-Rex, Echsenkrieger und friedliche Herden, wählbare Figur und Kleidung, Koop und Duell bis vier Spieler, spielbar mit Maus, Handy, Controller und Steam Deck.

| Ordner | Inhalt |
|---|---|
| `index.html` | das ganze Spiel |
| `assets/` | Modelle, Texturen, Bilder und Klänge (~121 MB), nur Benötigtes wird geladen |
| `server/`, `multiplayer/` | Spielserver und Netzcode für den Mehrspieler |
| `Dockerfile`, `docker-compose.yml`, `scripts/` | Betrieb auf dem eigenen Server, siehe [DEPLOY.md](DEPLOY.md) |
| `tools/` | Quelltext und Blender-Skripte für Modelle und Umbauten |

Keine Libraries im Browser, im Einzelspieler kommen alle Dateien aus dem eigenen Ordner: Gelände, Partikel, Wetter, Atompilze entstehen im Browser (WebGL 2 / GLSL ES 3.00 mit WebGL1-Fallback). Ab Texturqualität 512 kommen gemalte Materialien aus `assets/textures.js` (~5 MB) dazu, dazu Laub und Böden je nach Landschaft. Handys laden stattdessen `assets/textures-klein.js` (~1,8 MB). Die Klänge liegen in `assets/sounds.js` (~3 MB). Fehlt eine der Dateien, läuft das Spiel mit prozeduralen Texturen und eingebautem Synthesizer weiter.

## Explosionen und große Effekte

- **Atomexplosion:** Lichtblitz, Feuerball, Rauchpilz als echtes Volumen mit Glut in den Falten, Druckwelle, Staubfront am Boden, Glutregen und langsames Verwehen über 30 Sekunden. Die Wolke wird mit einem Drittel (Hoch und Ultra: der Hälfte) der Auflösung gerechnet; mit WebGL1 besteht sie aus Rauchballen
- **Orbital-Schlag:** dünner Zielstrahl mit Ring am Boden, dann ein Plasmastrahl
- **Void:** schwarzes Loch, das Licht krümmt, mit glühender Scheibe und angesaugtem Staub
- **Blitze** verzweigen sich und flackern, vor einem Einschlag sprühen Funken aus dem Boden
- **Rakete und Granate:** Druckwelle bei großen Treffern, hochgeschleuderte Erde, grauer und brauner Rauch; Bodenfeuer mit Flammenzungen und Funken
- Schaden und Reichweite sind unverändert, alle Mitspieler sehen dieselbe Wolke

## Flugbahnen

- **Echter Flug:** Geschosse fallen mit 9,81 m/s², verlieren durch Luftwiderstand Tempo und drehen sich. Pfeil 78 m/s voll gespannt, Schrot 400, Minigun 850, Granate 46, Atomsprengkopf 45. Die Rakete wird ausgestoßen und zündet dann ihren Motor
- **Zielen:** Das Visier kennt die Entfernung und hebt die Waffe an. Der Schuss geht weiter durch den Punkt unter dem Fadenkreuz. Auf laufende Tiere in der Ferne etwas vorhalten
- **Aufprall:** Kugeln prallen an Stein und flach auf Wasser ab. Pfeile stecken in Holz, Erde und Tier, von Stein und Panzer springen sie ab und bleiben liegen. Die Granate springt hoch und streut Bomblets, die weiterhüpfen
- **Mehrspieler:** Alle rechnen dieselbe Bahn in festen Schritten, unabhängig von der Bildrate; der Schütze meldet, wo sie endet

## Klang überarbeitet

- **Waffen:** harter, trockener Schuss mit eigenem Nachhall aus echten Aufnahmen, jeder Schuss etwas anders, Hülsen fallen zu Boden. Schüsse heben sich deutlich vom Rest ab, nahe Explosionen betäuben kurz
- **Dinos:** Raptor, Knurren, Schmerzlaute und Zubeißen neu, jedes Tier hat eine eigene Stimmlage. Jäger sind an Schritten und leisem Knurren zu hören, bevor sie zubeißen
- **Richtung:** Klänge folgen dem Tier und deiner Blickrichtung, am PC mit Kopfhörern auch vorn und hinten unterscheidbar. Hügel dämpfen, zwischen Bäumen und Ruinen hallt es kürzer als im offenen Tal

## Neu in 6.4 (Handy)

- **Steuerung:** kürzerer Joystickweg, der Ring folgt dem Daumen, Sprint durch Schieben über den Ring; Umsehen langsam fein und schnell weit; mit FEUER, SPRUNG und ZIEL lässt sich zugleich weiter zielen
- **Zielhilfe:** bremst am Ziel, zieht nie gegen den Finger und nicht durch Fels; Pfeile halten bei laufenden Dinos vor. Auto-Feuer mit passenden Reichweiten, ohne Raketen und Granaten
- **Anzeige:** nichts verdeckt sich mehr, größere Schrift, Waffenleiste mit den vier zuletzt benutzten Waffen, Waffenrad mit Zeitlupe, einstellbare Tastengröße, Vibration
- **Leistung:** Auflösung passt sich der Bildrate an, 60 Bilder auch auf 120-Hz-Displays, Ladebild beim Start, sparsame Menüs
- **Android:** Vollbild mit Querformat auf Knopfdruck, Zurück-Taste pausiert

## Neue Waffen aus Blender

- **Modelle:** alle Waffen außer dem Bogen neu gebaut, mit Schrauben, Schienen, Schläuchen, Beschriftung und beweglichen Teilen (`assets/weapons.js`, gebaut mit `tools/weapons`). Ohne die Datei oder mit WebGL1 erscheinen berechnete Modelle
- **Material:** Stahl, Lack, Kunststoff, Gummi, Holz und Messing mit Kantenabrieb, Kratzern und Schmutz in den Fugen; Metall spiegelt Himmel, Baumlinie und Boden
- **Hände** greifen Vorderschaft, Haltegriff und Pistolengriff; beim Nachladen wandert das echte Magazin mit der Hand
- **Upgrades** sitzen als kleine Anbauteile an der Waffe

## Große Dinos und Herden

- **Triceratops und Brachiosaurus** aus Blender, mit Skelett und Jungtier (`assets/trike.js`, `assets/brachio.js`, je ~3,2 MB, gebaut mit `tools/dinos`). Mit Texturqualität 128 oder 256, mit WebGL1 oder ohne die Dateien erscheinen berechnete Modelle
- **Friedliche Herden** in jeder Mission: Triceratops weiden, Brachiosaurus fressen aus den Baumkronen und ziehen durchs Wasser. Sie zählen nicht zu den Gegnern einer Welle
- **Triceratops** warnt, wenn du zu nahe kommst, und stürmt dann los. Ein Schritt zur Seite rettet dich, eine Barrikade betäubt ihn. Sein Nackenschild hält Kugeln ab, die Flanke nicht
- **Brachiosaurus** flieht bei Beschuss und zertrampelt Bäume, Raptoren und alles andere im Weg
- **Räuber und Beute:** Raptoren jagen Jungtiere, die Herde wehrt sich. Du kannst Gegner in eine Herde locken
- **Belohnung:** Notwehr zahlt voll, Jagd auf friedliche Tiere kaum. Wer die Herden schont, bekommt am Missionsende 120 ₡ dazu

## Mehr Tierwelt

- **Parasaurolophus** (Herde, friedlich): flieht vor Jägern und warnt mit seinem Ruf. Zehn Sekunden lang sind die Jäger im Radar markiert und nehmen 20 % mehr Schaden
- **Stegosaurus:** dreht dir den Stachelschwanz zu, wenn du zu nahe kommst. Wer ihn reizt, wird angestürmt; zur Seite gehen oder sprinten hilft
- **Krokodil:** lauert am Ufer, faucht kurz und schnappt dann zu. Wer bei der Warnung wegläuft, entkommt
- **Meeressaurier** (Plesiosaurier): greift nur an, wer im tiefen Wasser schwimmt
- Modelle aus Blender (`assets/para.js`, `stego.js`, `croc.js`, `plesio.js`, je rund 3 MB), eigene Rufe in `assets/sounds-tiere.js`, Bugwelle und Kielwasser im Wasser. Mit Texturqualität 128 oder 256 erscheinen einfache Modelle
- Im Mehrspieler sehen, hören und spüren alle dieselben Tiere

## Neuer Raptor aus Blender

- **Modell:** Raptor, Alpha und Compys mit geformtem Körper, rund 47.000 einzelnen Schuppen, Hautfalten, Zähnen und Sichelkralle (`assets/raptor.js`, ~3,7 MB, gebaut mit `tools/raptor`)
- **Bewegung:** Skelett mit 41 Knochen; Laufen ohne rutschende Füße, Ruhe, Biss und Schrei gehen ineinander über
- **Rückfall:** Mit Texturqualität 128 oder 256, mit WebGL1 oder ohne die Datei bleibt der berechnete Raptor; `?raptor=alt` zeigt ihn zum Vergleich

## T-Rex, Ankylosaurus, Stalker und Spitter

- **Modelle:** T-Rex und Ankylosaurus aus Blender (`assets/rex.js`, `assets/anky.js`, je rund 3,5 MB, gebaut mit `tools/dinos`). Stalker und Spitter bauen auf dem neuen Raptor auf: der Stalker ist rund anderthalbmal so groß, der Spitter trägt Kämme auf der Schnauze und eine Halskrause
- **Rückfall:** Auf Niedrig, mit WebGL1 oder ohne die Dateien erscheinen berechnete Modelle

## Angreifer und Nachschub

- **Richtung:** Gegner erscheinen etwa zur Hälfte vorn, zu einem Drittel seitlich und selten hinten, immer außerhalb der Sicht aller Mitspieler
- **Anlauf:** Wer außer Sicht ist, läuft erst um dich herum ins Bild und stürmt dann los. Nur ab und zu schleicht sich einer von hinten an
- **Ankündigung:** Kein Biss, Sprung oder Spucken von außerhalb des Bildes ohne Ruf mindestens 0,9 Sekunden vorher. Orange Pfeile um das Fadenkreuz zeigen, woher ein Jäger kommt
- **T-Rex:** Seine Verstärkung läuft aus dem Wald heran und erscheint nicht mehr neben ihm
- **Lebenspakete:** ab Welle 3 eins, ab Welle 6 zwei mehr, dazu eins bei wenig Leben. Unter 55 % Leben lässt spätestens der vierte besiegte Gegner eins fallen. Auf dem Radar sind sie grüne Kreuze, das nächste bleibt bei wenig Leben am Rand sichtbar

Quelltext in `tools/jagd`, eingebaut mit `node tools/jagd/apply.js <index.html ohne diese Änderung> <Ziel>`.

## Maus, Ton und Gewitter

- **Einstellbar** unter Grafik [G]: Mausempfindlichkeit, Maus beim Zielen, Sichtfeld und Lautstärke
- **Pause:** [P] öffnet und schließt sie, ein Neustart braucht einen zweiten Druck
- **Gegeneinander:** Upgrades und Stufen zählen nicht, der Schutz endet mit dem ersten Schuss, Auto-Feuer löst nicht auf Mitspieler aus
- **Gewitter:** dunkler Himmel und weiches Licht statt harter Sonnenschatten
- **Geysire:** heiße Quellen mit Becken und Dampf. Kurz vor dem Ausbruch brodelt das Wasser, dann schleudert es alles hoch, was darin steht

## Hände am Bogen

- **Haltung:** Die linke Hand umfasst den Griff, die rechte zieht die Sehne mit drei Fingern, Zeigefinger über dem Pfeil, zwei darunter
- **Pfeil:** liegt mittig auf der Sehne und geht durch das Sichtfenster des Bogens
- **Nachlegen:** Hand öffnet sich beim Schuss, holt den nächsten Pfeil und schiebt ihn von hinten ein

## Generator, Bauten und Fundstücke

Generator, Geschütze, Barrikaden, Minen, Drohne, Vorräte, Kisten, Artefakte, Tempelschmuck und Skelette haben ausgearbeitete Modelle mit Lack, Rost, Stahl, Holz, Glas und Stein. Größe, Treffer- und Laufflächen sind gleich geblieben. In der Ferne und auf dem Handy zeichnet das Spiel einfachere Fassungen.

Das Geschütz ist schwächer als vorher: 26 statt 36 m Reichweite, 16 statt 24 Schaden, ein Schuss alle 0,28 statt 0,24 s. Preis (150 ₡), Haltbarkeit (220) und Laufzeit (75 s) sind gleich. Beim Platzieren zeigt ein gestrichelter Kreis am Boden die Reichweite.

Die Modelle liegen in `tools/gegenstaende`. Nach jeder Änderung dort `node tools/gegenstaende/einbauen.js` ausführen, das schreibt sie in die `index.html`.

## Festung bauen

`T` öffnet den Baumodus, in Mission 6 und in allen anderen Missionen, nur nicht im Duell. Klick setzt, `R` dreht, `E` repariert oder baut das angesehene Teil aus, `X` baut es ab, `1` bis `8` wählen. Am Controller: Steuerkreuz ▼. Am Handy: BAU, dann Festung.

- **Teile:** Wand, Schießscharte, Tor, Treppe, Plattform, Stacheln, Klinge, Fackel. Wände und Plattformen gehen auch im zweiten Stock. Aus Holz wird Stein und dann Stahl.
- **Baustoff** geben Bäume, Felsen und Ruinen (`E` halten) und jede überstandene Nacht.
- **Belagerung:** Die Dinos suchen den leichtesten Weg, nehmen offene Tore und Treppen und greifen sonst die schwächste Stelle an. Stalker springen über eine einfache Wand, der T-Rex zerlegt Holz in Sekunden, Feuer frisst Holz.
- **Mission 6:** tags bauen, nachts verteidigen. `Enter` ruft die Nacht früher. Wer eine Nacht verliert, macht am letzten Morgen mit der eigenen Burg weiter.

- **Rammen:** Raptor, Alpha, Pirscher, Compy und T-Rex nehmen Anlauf und werfen sich gegen die Wand, der Ankylosaurus schlägt mit der Keule. Getroffene Wände schwanken, beschädigte stehen schief, zerstörte kippen nach innen oder brechen in Blöcke. Wer direkt dahinter steht, wird verletzt.
- **Speichern:** Allein gespielt wird die Festung tagsüber im Browser gesichert, auch direkt vor der Nacht. Auf dem Startbild geht es bei Mission 6 mit „Weiter vor Nacht N“ weiter, „Festung neu beginnen“ (zweimal drücken) fängt von vorn an. Wer nachts schließt, startet am Tag davor. Koop wird nicht gesichert.

Rammen, Einsturz und Speichern liegen in `tools/ansturm`. `index.html` und `multiplayer/client.js` entstehen aus dem Stand `157859c` mit `node tools/ansturm/apply.js <index.html von 157859c> index.html <client.js von 157859c> multiplayer/client.js`.

Quelltext in `tools/festung`, eingebaut mit `node tools/festung/apply.js <index.html ohne Festung> <Ziel> <client.js ohne Festung> <Ziel>`.

## Waffen umbauen

`U` öffnet die Werkbank, dazu gibt es Knöpfe im Startmenü, in der Pause und beim Upgrade-Händler. Elf Waffen bekommen bis zu vier Teile gleichzeitig: Lauf, Visier, Magazin und Munition. Jedes Teil ist an der Waffe zu sehen, auch bei Mitspielern, und hat einen Vorteil und meist auch einen Preis.

- **Läufe:** zum Beispiel Choke und langer Lauf für die Schrotflinte, Kühlmantel für die Minigun, Breitdüse oder Lanze für den Flammenwerfer
- **Visiere:** Reflexvisier für schnelles Anlegen, Zielfernrohr mit vierfacher Vergrößerung
- **Magazine:** mehr Schuss, dafür längeres Nachladen oder langsameres Anlegen
- **Munition:** Brandpfeil, Jagdspitze, Flintenlaufgeschoss, Brandmunition, Hartkern, Splitterkopf, Hohlladung, Napalm, Frostgranate, Aufschlagzünder, Eisdorn
- **Bezahlt wird** mit denselben Credits wie Upgrades. Gekaufte Teile bleiben und lassen sich jederzeit an- und abbauen. Die Waffe in der Hand muss danach neu geladen werden.
- **Im Duell** ruhen alle Umbauten. Ohne WebGL 2 wirken die Teile, sind aber nicht zu sehen.

Quelltext in `tools/umbau`, eingebaut mit `node tools/umbau/apply.js <index.html ohne Werkbank> <Ziel> <client.js ohne Werkbank> <Ziel>`. Die Modelle baut `python3 tools/umbau/mods.py assets/umbau.js` mit Blender (`bpy`).

## Kriegsaxt, Nadelgewehr, Bohrwerfer

- **Kriegsaxt** (`^`, von Anfang an): Antippen schlägt abwechselnd nach links und rechts, Halten holt zum Wuchtschlag aus. Sie ist lautlos, von hinten tötet der Wuchtschlag ahnungslose Krieger und schlafende Tiere. Sie bleibt in Holz stecken und hinterlässt Kerben, an Stein prallt sie ab. Nur zu Fuß.
- **Nadelgewehr** (`I`, ab Mission 11): Die Nadeln bleiben stecken und leuchten, je mehr, desto heller. Die achte innerhalb von gut zwei Sekunden zündet alle zusammen.
- **Bohrwerfer** (`L`, ab Mission 12): Das Fadenkreuz rastet auf einem Ziel ein, das Geschoss lenkt nach, bohrt sich ein und birst. Jedes geladene Geschoss zählt sofort, Schießen bricht das Laden ab.
- **Umbauteile:** Nadelgewehr mit langem Lauf, Zielfernrohr, großem Magazin und Bündelnadeln (zünden ab fünf), Bohrwerfer mit langen Rohren, Tiefbohrer (ein Ziel) oder Splitterkopf (Gruppen).

Quelltext in `tools/neuwaffen`, Modelle in `tools/weapons/neu.py` (`assets/waffen-neu.js`, 1,8 MB). `index.html` und `multiplayer/client.js` entstehen aus dem Stand `996631c` mit `node tools/neuwaffen/apply.js <index.html von 996631c> index.html <client.js von 996631c> multiplayer/client.js`.

## Munition im Gefecht wechseln

Nachladen lange drücken (`R`, am Controller X, am Handy LADEN): Die Waffe sinkt aus dem Bild, jede halbe Sekunde kommt die nächste Sorte, die du an der Werkbank gekauft hast. Loslassen baut sie ein und lädt neu, Feuern bricht ab und lässt die alte Sorte drin. Kurz drücken lädt wie bisher.

Quelltext in `tools/schliff`, dort auch die Klänge der Axt (`python3 tools/schliff/axt.py` baut `assets/sounds-axt.js`) und die Kerben bei Mitspielern. `index.html` und `multiplayer/client.js` entstehen aus dem Stand `cf07aa6` mit `node tools/schliff/apply.js <index.html von cf07aa6> index.html <client.js von cf07aa6> multiplayer/client.js`.

## Echsenkrieger

Aufrecht gehende Krieger mit Waffen, ab Welle 1 oder 2 in allen Missionen außer der Kristallhöhle und dem Duell und in jeder Nacht der Festungsmission.

- **Schütze** (120 LP): Dreiersalven aus der Deckung. Vor dem Schuss leuchtet die Waffe auf. Er duckt sich, lädt nach, wechselt die Stellung und geht dir in die Flanke.
- **Schildträger** (190 LP, Schild 260): rückt vor und schlägt mit dem Hackmesser. Der Schild hält Schüsse auf, nicht aber Treffer in Beine, Flanke und Rücken, Blitz und Frost. Hartkern geht teilweise durch.
- **Anführer** (420 LP, rotes Banner): wirft Feuertöpfe im hohen Bogen und treibt die anderen an. Fällt er, zögern sie. Er lässt Leben und Munition fallen.
- **Festung:** Schildträger schlagen Wände ein, Schützen und Anführer decken sie dabei. Geschütze treffen zuerst den Schild.
- **Schwierigkeit:** auf LEICHT schießt nur einer zugleich und ungenauer, auf HART drei und mit kürzerer Vorwarnung.

Quelltext in `tools/krieger`, Körper und Bewegungen in `tools/dinos/krieger.py`. `index.html` und `multiplayer/client.js` entstehen aus dem Stand `b49f3f9` mit `node tools/krieger/apply.js <index.html von b49f3f9> index.html <client.js von b49f3f9> multiplayer/client.js`. Die Waffen baut `python3 tools/krieger/gear.py assets/krieger-waffen.js` mit Blender (`bpy`).

## Reiten und fliegen

`H` ruft den Flugsaurier, `J` den Triceratops, `E` steigt auf und ab. Beide kommen gesattelt, warten neben dir, und du kämpfst mit allen Waffen aus dem Sattel. Controller: Steuerkreuz ▲ oder ▼ halten, `X` aufsteigen, `B` absteigen. Handy: BAU, dann Flugsaurier oder Triceratops.

- **Flugsaurier** (380 LP, 9,5 m Spannweite): `W` fliegt, wohin du schaust, `Leertaste` steigt, `Umschalt` fliegt schnell, `C` landet. Er hält sich etwa zwei Minuten in der Luft und erholt sich am Boden. Wer oben bleibt, wird nach 8 Sekunden von wilden Flugsauriern gejagt. `E` in der Höhe landet erst, ein zweites `E` springt ab, und ein tiefer Fall kostet Leben.
- **Triceratops** (1300 LP): `Umschalt` galoppiert und rammt, `Leertaste` stößt mit den Hörnern zu. Raptoren und Schildträger fallen beim ersten Stoß, der T-Rex steckt viel weg. Mauern halten beides auf.
- **Schaden** trifft vor allem das Tier. Unter 35 % warnt es, bei null flieht es und kommt nach 45 Sekunden halb erholt zurück.
- **Grenzen:** Kein Reittier im Duell und in der Kristallhöhle, in den Missionen 12 bis 14 nur der Triceratops. In den Missionen 7, 8, 10 und 11 darfst du erst nach dem ersten Abschluss fliegen. Ziele wie Signalfeuer oder Vorräte zählen nur vom Boden aus.
- **Koop:** Jeder hat sein eigenes Tier, und alle sehen einander reiten.

Auch die wilden Flugsaurier tragen den neuen Körper, sobald er geladen ist.

Quelltext in `tools/reiten`, das Tier in `tools/dinos/flugsaurier.py`. `index.html` und `multiplayer/client.js` entstehen aus dem Stand `258a1df` mit `node tools/reiten/apply.js <index.html von 258a1df> index.html <client.js von 258a1df> multiplayer/client.js`. Den Sattel des Triceratops baut `python3 tools/reiten/sattel.py assets/sattel.js` mit Blender (`bpy`).

## Mitspieler und Spielerfigur

Mitspieler, Reiter und der eigene Schatten haben jetzt einen modellierten Körper mit Gesicht, Kleidung und Ausrüstung.

- **Bewegungen:** gehen, laufen, sprinten, seitwärts, schleichen, springen und landen, reiten, zu Boden gehen und wieder aufstehen. Beim Drehen setzt die Figur die Füße um, im Sprung und nach dem Fall federn die Knie.
- **Waffen:** Alle fünfzehn liegen in den Händen, Gewehre an der Schulter. Man sieht, wohin jemand zielt, ob er nachlädt, wechselt oder den Bogen spannt. Der Rückstoß hängt von der Waffe ab, und wer umfällt, verliert sie aus der Hand.
- **Unterscheiden:** Stirnband, Armbänder und Deckenrolle tragen die Spielerfarbe, dazu hat jede Farbe eigene Haut, Haare, Kleidung und Größe.
- **Duell:** Treffer zählen am sichtbaren Körper samt Armen und Beinen.
- **Laden:** `assets/mensch.js` (2,4 MB) kommt im Mehrspieler sofort, allein erst in einer ruhigen Phase und auf Touch-Geräten gar nicht. Mit Texturqualität 128 oder 256, mit WebGL1 oder ohne die Datei bleibt die einfache Figur.

Quelltext in `tools/figur`, Körper und Bewegungen in `tools/dinos/mensch.py`. `index.html` und `multiplayer/client.js` entstehen aus dem Stand `1d1ff2f` mit `node tools/figur/apply.js <index.html von 1d1ff2f> index.html <client.js von 1d1ff2f> multiplayer/client.js`.

## Figur und Kleidung wählen

Auf dem Startbild, im Mehrspielerraum und im Pausenmenü öffnet **Figur & Kleidung** eine drehbare Vorschau. Die Wahl bleibt im Browser gespeichert und kommt bei allen Mitspielern an.

- **Figur:** Frau oder Mann, mit gleichen Trefferflächen im Duell.
- **Kleidung:** Jagd (Schutzweste und Rückentrage), Wildnis (ärmelloses Leder, Köcher, Krallenkette), Forschung (langes Hemd, Hut, Halstuch, Fernglas), Winter (Pelzkragen, Mantel, Schneebrille, Handschuhe), Wüste (Tuch über den Schultern, leichter Rock), Schatten (Kapuze und Umhang für die Nacht), Schuppen (Rüstung aus Dinoschuppen und Federn). Jede hat eine eigene Frisur, die Werte im Spiel sind gleich.
- **Farben:** sechs Stoffe, fünf Hauttöne, sechs Haarfarben. Stirnband, Gurte und Schärpe behalten die Farbe im Team. Pelz, Schnee, Messing und Federn färben nicht mit.
- **Bewegter Stoff:** Umhang, Rock, Mantel, Schuppen, Zopf und Stirnbandenden schwingen beim Laufen, Anhalten, Springen, Drehen und Reiten nach und wehen im Wind, im Sturm stärker. Trefferflächen ändern sich dadurch nicht.
- **Eigene Hände:** Haut und Ärmel folgen der Wahl.
- **Drehen:** ziehen, wischen, `Q` und `E` oder rechter Stick.
- **Laden:** 14 Modelle zu je etwa 2,5 bis 4 MB, geladen wird nur, was jemand trägt. Was eine Minute niemand trägt, gibt seinen Speicher frei.

Auswahl und Einbau liegen in `tools/gestalt`, die Modelle in `tools/dinos/gestalt.py`, `mensch.py` und `mensch_bau.py`. `index.html`, `multiplayer/client.js` und `multiplayer/ui.html` entstehen aus dem Stand `e16b966` mit `node tools/gestalt/apply.js <index.html von e16b966> index.html <client.js von e16b966> multiplayer/client.js <ui.html von e16b966> multiplayer/ui.html`. Gewicht, Wind und Grenzen je Stoff stehen in `SWAY` in `tools/gestalt/schwung.js`, die Gelenke in `tools/dinos/schwung.py`. Prüfung: `node tools/redteam/figur.js`, `node tools/redteam/stoff.js` und `node tools/redteam/einladung.js`.

## Missionen 7 bis 11

Jede hat eine eigene Landschaft, eigenes Licht und Wetter und ein Ziel, das man anders spielt.

- **Eisgipfel:** Der Weg führt über Felsstufen nach oben. Kälte zieht erst Wärme, dann Leben ab, im Schneesturm und in der Höhe schneller. Brennende Signalfeuer wärmen. Der See ist zugefroren und glatt.
- **Knochenschlucht:** Die Raupe fährt nur, wenn jemand bei ihr ist, und bleibt vor Geröll stehen, das man freischießt. Wer dicht daneben steht, repariert sie. Sandstürme nehmen die Sicht.
- **Kristallhöhle:** Dunkel, nur Kristalle, Pilze und die Taschenlampe leuchten. Nester brüten Compys aus. Orbital-Schläge kommen nicht durch den Fels.
- **Koralleninseln:** Bei Ebbe verbinden Sandbänke die Inseln, bei Flut muss man schwimmen und ist langsam. Die Anzeige zählt bis zum Wechsel.
- **Feuerberg:** Die Lava steigt, wer trödelt, verbrennt. Glühende Brocken fallen vom Himmel. Im Krater wartet der Boss.
- **Orientierung:** Lichtsäulen und Rauten auf dem Radar zeigen die nächsten Ziele. Steile Wände halten Spieler und Tiere auf, die Tiere suchen sich Wege außen herum.

Quelltext in `tools/level`. `index.html` und `multiplayer/client.js` entstehen aus dem Stand `37bafd1` mit `node tools/level/apply.js <index.html von 37bafd1> index.html <client.js von 37bafd1> multiplayer/client.js`. `node tools/level/probe.js` spielt alle fünf Missionen im Browser durch (braucht Playwright).

## Missionen 12 bis 14

Drei lange Wege mit je zehn Abschnitten und rund einem Kilometer Strecke. Zwischen den Abschnitten liegt ein enges Tor mit Stufen, es gibt keine Wellen.

- **Grüne Schlucht:** Stufe um Stufe hinauf durch den Dschungel, in der Mitte schläft ein T-Rex.
- **Echsenlager:** Nachts hinab durch die Lager der Echsenkrieger. Die Taschenlampe verrät dich.
- **Wolkengrat:** Ein schmaler Grat über den Wolken. Wer abstürzt, verliert 25 Leben und steht wieder am letzten sicheren Fleck.
- **Gegner:** Jede Gruppe bleibt in ihrem Abschnitt, streift umher, hält Wache oder schläft. Sie sieht und hört nur ein Stück weit. Bemerkt sie dich, jagt sie, kehrt aber um, wenn du weit genug weg oder neun Sekunden außer Sicht bist.
- **Schleichen:** `Y`, am Handy LEISE, am Controller R3. Geduckt, im Gebüsch, im Dunkeln und bei Regen wirst du schlechter bemerkt, Schüsse und Rennen hört man weit. An fast allen Gruppen kommt man ohne Kampf vorbei, das gibt einen Bonus. Der erste Treffer auf ein ahnungsloses Tier zählt doppelt.
- **Tor:** Solange eine Gruppe jagt, ist das Tor hinter ihrem Abschnitt zu.
- **Kontrollpunkte:** Jedes Tor ist einer. Allein hast du drei Leben, im Koop helft ihr einander auf.
- **Anzeige:** „Zz“ schläft, „?“ hat Verdacht, „!“ hat dich entdeckt. Das Radar zeigt, wohin sie schauen.

Quelltext in `tools/pfad`. `index.html` und `multiplayer/client.js` entstehen aus dem Stand `9a169a5` mit `node tools/pfad/apply.js <index.html von 9a169a5> index.html <client.js von 9a169a5> multiplayer/client.js`. `node tools/pfad/probe.js` spielt alle drei Wege im Browser durch (braucht Playwright).

## Ganze Missionen automatisch durchspielen

`node tools/durchspielen/spielen.js 1-14 NORMAL` spielt die Kampagne am Stück, vom Startbild bis zum Ergebnis. Der Spieler (`tools/durchspielen/bot.js`) hat nur, was ein Mensch auch hat: Laufen, Zielen mit begrenztem Tempo und kleinem Fehler, die Waffen der Mission und selbst verdiente Credits. Einzelne Missionen gehen mit `7` oder `2,9`, die Schwierigkeit mit `EASY` oder `HARD`, Zwischenstände mit `LOUD=1`. `node tools/durchspielen/koop.js 1-14` lässt zwei solche Spieler über den echten Spielserver zusammen spielen (vorher `cd server && npm ci`). Beides braucht Playwright.

## Controller und Steam Deck

Controller anschließen und eine Taste drücken, die Hinweise im Bild wechseln von selbst (Xbox, PlayStation, Steam Deck).

| Taste (Steam Deck / Xbox) | Im Spiel | Beim Bauen |
|---|---|---|
| Linker Stick, L3 / LS | laufen, Sprint an und aus | |
| Rechter Stick | umsehen | |
| R2 / RT, L2 / LT | feuern, zielen | R2 platziert |
| R1 / RB | nächste Waffe, halten: Ring mit allen 15 (rechter Stick wählt, loslassen nimmt) | |
| L1 / LB | bauen | nächstes: Turret, Barrikade, Mine, aus |
| A, B | springen, – | platzieren, abbrechen |
| X, Y | nachladen, letzte Waffe | |
| Steuerkreuz ◀ ▶ | Waffen blättern, leere werden übersprungen | |
| Steuerkreuz ▲ | Taschenlampe | |
| R3 / RS | schleichen (Missionen 12 bis 14) | |
| View, Menü | Upgrades, Pause | |

In Menüs: Steuerkreuz oder linker Stick, A wählt, B geht zurück, rechter Stick blättert. Name und Raumcode gehen über eine eigene Bildschirmtastatur. Tempo, Zielhilfe, Vibration und umgekehrtes Hoch/Runter stehen unter Grafik im Abschnitt Controller.

**Steam Deck einrichten:** im Desktopmodus `node tools/dinos/game/standalone.js turokkrieger.html` (oder die fertige Datei) neben `tools/steamdeck/einrichten.sh` legen und `bash einrichten.sh` ausführen. Das Skript installiert Chrome, gibt ihm Zugriff auf den Controller und legt das Spiel in die Steam-Bibliothek. Danach im Spielmodus die Vorlage „Gamepad mit Maus-Trackpad“ wählen. Das Deck wird erkannt und startet auf Mittel, die Auflösung passt sich der Bildrate an. `?deck=1` erzwingt den Deck-Modus, `?deck=0` schaltet ihn ab.

## Mehrspieler

Im Startmenü auf **Mehrspieler**, Raum eröffnen, Link oder Raumcode weitergeben. Bis zu vier Spieler, Nachzügler können jederzeit dazukommen.

- **Koop:** gemeinsam durch die Missionen, mit mehr Dinos je Mitspieler. Wer am Boden liegt, dem hilft ein Mitspieler auf (3 Sekunden danebenstehen). Liegen alle, ist die Mission verloren.
- **Gegeneinander:** jeder gegen jeden, bis jemand zehn Mitspieler erwischt hat. Die Dinos jagen alle.

Der Mehrspieler braucht den kleinen Spielserver aus `server/` (Docker, siehe [DEPLOY.md](DEPLOY.md)). Auf GitHub Pages oder als Datei geöffnet läuft das Spiel als Einzelspieler, ganz im Browser. Zum Ausprobieren am eigenen Rechner: `cd server && npm ci && npm start`, dann `http://localhost:3000`.

## Neu in 6.3 (Zielen und Klang)

- **Zielen:** Alle Waffen treffen den Punkt unter dem Fadenkreuz. Pfeil, Rakete und Granate starten an der Waffe, ihre Flugbahn ist auf den Zielpunkt berechnet. Bogen und Läufe zeigen sichtbar dorthin. Treffer werden an der sichtbaren Form von Tieren, Bäumen und Steinen geprüft, nicht mehr an großen Kugeln.
- **Klang:** 71 Klänge aus echten Aufnahmen und ElevenLabs statt Synthesizer, mit mehreren Varianten, Richtung, Entfernung und Nachhall. Tag, Nacht, Regen und Feuer klingen unterschiedlich.

## Neu in 6.2 (Kampfgefühl)

- **Treffer:** Pfeile stecken sichtbar im Tier und gehen mit; Wunden mit dunklem Kern und Laufspuren genau an der Einschlagstelle; Schwanz, Beine und Kopf können abgetrennt werden
- **Reaktionen:** Zucken, Taumeln, Niederwerfen und Aufstehen; mit verlorenem Bein humpeln die Tiere
- **Körperphysik:** Verlet-Ragdolls mit Kniegelenken, Kollision mit Stämmen, Felsen und Ruinen, Auftrieb im Wasser; Leichen reagieren auf Schüsse
- **Waffen:** neue Hände, federnder Rückstoß, neue Schrotflinte mit Durchladen und Patronen paarweise (Nachladen lässt sich durch Schießen abbrechen), Hülsen, Mündungsfeuer
- **Bogen:** voll gespannt trägt der Pfeil die Sprengladung, schnelle Schüsse bleiben als normaler Pfeil stecken
- **Feuer, Rauch, Wasser:** brennende Bäume mit Glut und verkohlter Rinde, Feuerbälle, die zu Ruß abkühlen, Rauchsäulen, geschlossener Flammenstrahl; Explosionen im Wasser mit einer Fontäne und Schaumfleck statt vieler Wellen

## Neu in 6.1

- **Maus:** Umsehen und Schießen gehen auch dort, wo der Browser die Mausfang-Funktion verweigert (eingebettete Vorschau), und auf Laptops mit Touchscreen
- **Wald auf den Hängen**, mehr Urwaldriesen im Tal, umgestürzte Stämme, Schutt an Ruinen, Steine und Jungpflanzen rund um den Spieler; ferne Bäume nutzen leichte Modelle
- **Gelände** mit doppelt so feinem Netz (1 m); Ruinen, Brücke und Tempel aus einzelnen Steinen
- **Schatten:** 3072² je Kaskade (Ultra 4096²), Reichweite 150 m, ziehende Wolkenschatten
- **Umgebungsverdeckung** in zwei Größen, **Lichtstrahlen** nur dort, wo Schatten sie formt
- **Farben und Laub:** feinere Blätter, wärmere Sonne, natürlichere Grüntöne, Blüten im Unterholz
- Medizinkasten, Munitionskiste und Kanister statt Kugeln

## Neu in 6.0 (Grafik)

- **Gemalte Oberflächen** aus den Artwork-Blättern für Gras, Laub, Ufer, Fels, Rinde und Mauerwerk; vier Bodenschichten, über Höhenkarten verzahnt, in zwei Maßstäben gemischt gegen Kachelmuster
- **Pflanzen** aus Blattkarten mit Alpha-Test: gefiederte Palmwedel, Laubkronen, Farne, Unterholz; Schatten mit Blattumriss
- **Gras:** 11 dünne Halme je Büschel, dichte 60-m-Kachel wandert mit dem Spieler
- **Dinos:** pro Art ein durchgehender Körper aus einem Distanzfeld (Surface Nets), weiche Gelenke, Knie-Animation, Voronoi-Schuppen ohne UV-Nähte
- **Klippen** mit Relief außerhalb des Spielfelds; klarere Luft, neutralere Farben, schmaler Uferschaum

## Grafik

- **Cascaded Shadow Maps (4.1):** 3 Kaskaden (14 m / 46 m / 150 m), je 3072², 16-Tap-PCSS, Sonne 28,6° / Kontrast ~6:1, SSAO-Kontaktschatten — `?debug=shadows` zeigt die Kaskaden
- **Atmosphäre:** God-Rays durch die Shadow-Map, Lens-Flare, plastische Wolken, Mondphasen, Parallax-Occlusion auf Fels und Ruinen, PBR-Texturen (3× 1024², 5× 512²) mit Normal/Roughness, weiches Kaskaden-Blending; nachts Mondschatten
- **Post:** HDR, Bloom (Schwelle 1.22), ACES, God-Rays, Lens-Dirt, Vignette, Filmkorn, CA, CAS-Schärfung, FXAA, SSAO (half-res, bilateral), Motion Blur (`M`), ADS-Depth-of-Field
- **Tag-Nacht-Zyklus** (~9 min) mit 8-Schicht-FBM-Wolken-Raymarch (3 auf Mittel, 1-Tap auf Niedrig), Sonnen-Scatter, Mond + Kratern, Sternenfeld/Milchstraße; Nebel- und Ambient-Farben folgen Tageszeit, Biom und Wetter
- **Wasser:** Planar-Reflexion (Spiegelkamera, half-res), 4-fach-Gerstner-Wellen, Beer-Lambert-Refraktion, Kaustiken, Ufer-/Kamm-Schaum, Ripples & Splash
- **Cook-Torrance-PBR** (GGX/Smith/Schlick + Hemisphere-IBL), Terrain mit Triplanar-Felsblend, Sand/Gras/Schlamm/Asche, Regen-Pfützen
- **Vegetation:** 5 Arten (Palmen, Dschungelbäume mit Brettwurzeln & Lianen, Riesenfarne, blühende Büsche, Schilf) + bis 28.000 Grashalme (20.000 auf Hoch) mit LOD, Wind, Schockwellen-Verformung
- **Partikel** mit Soft-Depth-Fade, Funken, Rauch, Staub, Asche, Säure, Frost; bis 160 Decals (112 auf Hoch; Blut, Brand, Säure) im Ringpuffer
- **Viewmodels:** Hände/Finger, Armschiene, Kimme & Korn, Schienen, Kabel, Reload-Animation, Sway/Bob, Hülsenauswurf, sichtbare 3D-Upgrades, echtes ADS (RMB)
- **8 Landschaften:** Dschungel, Tempel-Ruine, Sumpf/Krater, Eisgipfel, Schlucht, Höhle, Inseln, Vulkan — eigene Höhen, Wasserstände, Farben

## Kampagne

| # | Mission | Ziel |
|---|---|---|
| 1 | Erwachen | 3 Vorratskisten sammeln, 2 Wellen überleben (Dschungel) |
| 2 | Tempel-Ruine | 3 Artefakte zerstören |
| 3 | Gewitter-Generator | Generator 90 s verteidigen (600 HP) |
| 4 | Krater des Königs | 3-Phasen-Alpha-T-Rex vernichten (Sumpf/Krater) |
| 5 | Endlos-Krone | Endlos-Wellen mit rotierenden Modifikatoren |
| 6 | Festung | tagsüber eine Burg bauen, fünf Nächte den Generator verteidigen (900 HP) |
| 7 | Eisgipfel | vier Signalfeuer bis zum Gipfel entzünden, ohne zu erfrieren |
| 8 | Knochenschlucht | eine Bergungsraupe durch das Labyrinth der Schlucht begleiten |
| 9 | Kristallhöhle | fünf Brutnester zerstören, dann in 85 s aus der einstürzenden Höhle |
| 10 | Koralleninseln | bei Ebbe und Flut fünf Funkteile sammeln und einen Notruf senden |
| 11 | Feuerberg | schneller als die Lava zum Krater, dort den Lavakönig besiegen |

Fortschritt: XP, Level, Credits, Upgrade-Menü (`B`) zwischen den Wellen, Deployables `C` Turret / `V` Barrikade / `X` Mine, Schwierigkeitsgrade, Speichern in `localStorage`.

## Waffen (15)

| Taste | Waffe |
|---|---|
| `1` | Tek-Bogen (Haft-Explosivpfeile) |
| `2` | Schrotflinte (12 Pellets) |
| `3` | Minigun (Spin-up, Überhitzung) |
| `4` | Raketenwerfer |
| `5` | Flammenwerfer |
| `6` | Blitz-Kettenwaffe |
| `7` | Schwarzloch-Werfer |
| `8` | Railgun |
| `9` | Nuklear-Werfer |
| `0` | Orbitaler Schlag |
| `-` | Streu-Granatwerfer |
| `=` | Kryo-Plasmagewehr |
| `^` | Kriegsaxt |
| `I` | Nadelgewehr |
| `L` | Bohrwerfer |

## Gegner

Raptor, Alpha-Raptor, Compy-Schwarm, Spitter (Säure), Stalker (Springer), Pteranodon (Sturzflug), Anky (gepanzert, Schwachstelle Kopf), **T-Rex-Boss mit 3 Phasen** (Stampfen, Brüllen/Stun, Minions).

Dazu friedliche Herden aus **Triceratops**, **Brachiosaurus**, **Parasaurolophus** und **Stegosaurus** sowie **Krokodile** und **Meeressaurier** im Wasser (siehe oben).

### Dino-Modelle (5.1)

Neu gesculptet: horizontale Theropoden-Wirbelsäule mit Gegengewichts-Schwanz, S-förmiger Hals, kompakter Kopf mit Ober-/Unterkiefer und Zähnen, kurze Klauenarme, digitigrade Hinterbeine, Sichelkralle beim Raptor. Beine/Schwanz/Kopf bleiben über `aPart` skelettiert animiert (Lauf-Zyklus, Angriff, Schwanzwedeln).

### Spawn-Pacing (5.1)

- Welle 1 beginnt mit **2 Raptoren** aus 72–100 m Entfernung, danach gestaffelter Nachschub (ca. alle 8 s einer mehr), gesamt 3 Raptoren + 1 Alpha + 2 Compys statt 13 Gegnern auf einmal
- Weitere Wellen: kleine Startgruppe (max. 4), Rest über eine Spawn-Queue (`spawnQueue`) zeitversetzt aus 62–100 m
- Weit entfernte Dinos laufen mit **30 % Tempo** an (`farMul`) und beschleunigen erst ab ~20 m auf volle Geschwindigkeit
- Wellenwechsel erst, wenn die Spawn-Queue leer ist

## Physik der Umgebung

- ~113 zerstörbare Bäume (knicken, brennen, erschlagen Dinos), Felsen, Ruinensäulen, brüchige Mauern/Brücken
- Heightmap-Krater mit Normalen-Neuaufbau, glühender Lava-Rest, versengtes Gras
- Schockwellen, bis 340 Trümmerteile (280 auf Hoch) mit Rotation/Abprall, Ragdoll-Dinos, Blut/Gibs
- Lava-Felder, Geysire, Teerfallen, Blitzschlag bei Gewitter; Regen mit Pfützen
- Wind, Feuerausbreitung, Screen-Shake mit Entfernungsabfall, FOV-Kick

## Grafik-Einstellungen (5.0)

- **Start-Overlay:** Presets `Niedrig` / `Mittel` / `Hoch` / `Ultra`, `⚡ Automatisch` (Hardware-Erkennung über Renderer-String, Kerne, RAM, DPI, Touch) und `⚙ GRAFIK` (auch im Pause-Menü)
- **Einzeloptionen:** Renderauflösung 50–100 %, Schatten (Aus/Klein/Groß), SSAO, God-Rays, Wasser-Reflexion, Bloom, Motion-Blur, Grasdichte, Sichtweite, Texturqualität 128/256/512/1024, FPS-Limit 30/60/Aus, Vollbild, Touch-Steuerung, Look-Sensitivität, Auto-Feuer, Ziel-Assistenz
- **Sofort wirksam**, gespeichert in `localStorage`; `?q=low|med|high|ultra` und `#play` überschreiben weiterhin
- **FPS-Wächter:** unter 25 FPS über ~8 s → Hinweis „Grafik zu hoch? [G] für Einstellungen“ (kein Auto-Wechsel am PC, Handys regeln selbst)
- **Niedrig (PC):** 60 % Renderauflösung, keine Shadow-Maps/SSAO/God-Rays/Planar-Wasser/POM/Bloom/FXAA, Texturen 256, 2.000 Halme, 135 m Sichtweite

## Handy (Touch)

- **Erkennung:** automatisch, spätestens bei der ersten Berührung; erzwingbar per `?touch=1`. Kurze Erklärung beim ersten Start
- **Links:** laufen, über den Ring hinaus nach vorn schieben zum Sprinten · **Rechts:** wischen zum Umsehen
- **Tasten:** FEUER, ZIEL, SPRUNG, LADEN, SPEZIAL, LICHT (Taschenlampe), LEISE (schleichen, Missionen 12 bis 14), BAU (Turret/Barrikade/Mine), Pause, Upgrades, Einstellungen; Waffenleiste und Rad mit allen 15 Waffen
- **Einstellbar:** Tempo beim Umsehen, Tastengröße, Auto-Feuer, Ziel-Assistenz, Vibration, Bildrate (Sparsam/Flüssig/Max)
- **Download:** Auch `Niedrig` lädt die großen Tiermodelle, beim ersten Besuch rund 42 MB schon im Startmenü. Mit Texturqualität 256 entfallen sie ab dem nächsten Laden
- **Grafikstufe:** schnelle Handys `Mittel`, andere `Niedrig`; die Auflösung wird laufend an die Bildrate angepasst
- **Hochformat:** Hinweis mit Knopf für Vollbild im Querformat; Pause bei App-Wechsel und Zurück-Taste

## Steuerung

- `WASD` + Maus, Linksklick feuern, `RMB` ADS
- `1`–`9`, `0`, `-`/`N`, `=`/`K`, `^`, `I`, `L` / `Q` / Mausrad — Waffe
- `H` Flugsaurier, `J` Triceratops rufen, `E` auf- und absteigen
- `Y` Schleichen (Missionen 12 bis 14)
- `F` Taschenlampe, `R` Nachladen (lange: andere Munition), `Shift` Sprint, `Leertaste` Sprung
- `B` Upgrades, `U` Werkbank, `T` Festung bauen, `C`/`V`/`X` + `E` Deployables, `G` Grafik, `M` Motion Blur, `O` FPS, `Esc`/`P` Pause

## Tests

- `#play` startet direkt; `?q=low` / `?q=med` / `?q=high` / `?q=ultra`; `?touch=1`, `?deck=1`, `?debug=shadows`
- `window.TK`: `setWeapon(i|name)`, `fire()`, `nuke()`, `spawnWave(n)`, `setMission(m)`, `setWeather('STORM')`, `setTime(0.5)`, `lamp(bool)`, `deploy(type)`, `upgrade(id)`, `setDebugShadow(v)`, `setQualityPreset(p)`, `setGraphics({...})`, `autoDetectGraphics()`, `openGraphics()`, `closeGraphics()`, `setTouch(bool)`, `openStart()`, `state()`
- Studio-/Diagnose-Hooks (5.1): `studio(true)` friert die Simulation ein und blendet HUD/Waffe/Banner aus · `view(x, z, tx, tz, pitch)` setzt die Kamera · `place(kind, x, z, yaw)` setzt einen Dino exakt · `clearDinos()` · `inspectDinos()` · `fastForward(sec)` spult die Simulation vor (Pacing-Tests) · `freeze(on)`

## Quellen und Rechtliches

| Was | Quelle | Lizenz |
|---|---|---|
| Spiel (Grundlage) | TUROKRIEGER 5.1 von [Mitchel85](https://github.com/Mitchel85) | MIT |
| Texturen, Laub und Menübilder | eigene, mit KI erzeugte Artworks, siehe [assets/CREDITS.md](assets/CREDITS.md) | nur als Teil dieses Spiels |
| Körper, Kleidung und Haut der Spielerfigur | [MakeHuman](https://static.makehumancommunity.org) (Data Collection AB, Joel Palmius, Jonas Hauquier), Liste in [assets/CREDITS.md](assets/CREDITS.md) | CC0 |
| Aufgenommene Klänge | Free Firearm Sound Library, Kenney, OpenGameArt, Freesound, Liste in [assets/SOUNDS.md](assets/SOUNDS.md) | CC0 |
| Erzeugte Klänge | [ElevenLabs](https://elevenlabs.io) (Text to Sound Effects) | nur als Teil dieses Spiels, nicht einzeln weitergeben |

Fan-Hommage an das Genre, kein offizielles oder lizenziertes Produkt eines Rechteinhabers. Die Modelle sind für dieses Spiel in Blender gebaut oder im Browser berechnet.

Lizenz: MIT (siehe [LICENSE](LICENSE))
