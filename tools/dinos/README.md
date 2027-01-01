# Triceratops und Brachiosaurus

`pip install bpy scikit-image scipy pillow numpy`, dann mit einem Arbeitsordner `W`:

    OUT=../../assets python build.py trike W sculpt,lowpoly,paint,rig,export
    OUT=../../assets python build.py brachio W sculpt,lowpoly,paint,rig,export
    CLIP=run:0.3 VIEW=side python build.py trike W view     # Prüfbild W/view.png

`trike.py` und `brachio.py` beschreiben Form, Farbe, Skelett und Bewegungen, `common.py` enthält das Gemeinsame.
Nach Änderungen an Bewegungen genügt `export`, bei Farben `paint,export`, bei der Form braucht es alle Schritte.

Spielcode in `game/`: `giants.js` (Ersatzmodelle, Laden, toter Hals), `herds.js` (Herden und Regeln), `dinos.patch.js` (Einbau).
Im vollen Build kommt `eval(f('dinos.patch.js'));` nach `raptor.patch.js`; einzeln geht es mit
`node game/apply.js <index.html mit Raptor, ohne Herden> <Ziel>`. `index.html` nicht direkt ändern.

`node game/standalone.js <Ziel>` baut eine einzelne HTML-Datei mit allen Modellen, Texturen und Klängen.

## Parasaurolophus, Stegosaurus, Krokodil, Plesiosaurier

Gebaut wie oben mit `build.py para|stego|croc|plesio`. Die Rufe erzeugt `toene.py` nach `assets/sounds-tiere.js`.

Spielcode in `game/`: `wild-daten.js` (Werte je Art), `wild.js` (Verhalten), `standins.js` (einfache Modelle), `wild.patch.js` (Einbau).
`node game/apply-wild.js <index.html ohne diese Arten> <Ziel>`; Grundlage war der Testbranch bei 406af09.
Änderungen am Netzcode stehen auch in `multiplayer/client.js`; `node multiplayer/pruefen.js` prüft, ob beides zusammenpasst.

## Echsenkrieger

`build.py krieger` baut den gemeinsamen Körper aller drei Arten mit 15 Bewegungen (`krieger.py`). Arme, Beine und Waffenhand setzt eine kleine Gelenkrechnung (`arm`, `leg`, `gun`) auf feste Punkte. Für neue Bewegungen reicht `rig,export`, für neue Farben zuerst `paint`. Spielcode und Einbau liegen in `tools/krieger`.

## Flugsaurier

`TS=3072 OUT=../../assets python build.py flugsaurier W sculpt,lowpoly,paint,rig,export` baut den gesattelten Flugsaurier (`flugsaurier.py`). Der Sattel steht in der Datei hinter den ersten 25400 Dreiecken, die wilden Tiere werden ohne ihn gezeichnet (`WILD_BODY` in `tools/reiten/reiten.js`).

`OUT=../../assets python build.py trike W clips` tauscht nur die Bewegungen in einer fertigen Datei aus.

`python mensch_bau.py W dress,paint,rig` und danach `OUT=../../assets python build.py mensch W export` bauen die Spielerfigur (`mensch.py`), `clips` statt `export` tauscht nur die Bewegungen. Die Grunddaten von MakeHuman (CC0) liest `mhdata.py` aus den entpackten Paketen `anny` 0.6.2 (PyPI) und `ara3d-data` 1.4.0 (npm), Pfade in den Umgebungsvariablen `MH` und `MHC`.

Die vierzehn Spielerfiguren wählt `FIG` aus: `mensch`, `mensch2` bis `mensch7` (Mann) und `frau`, `frau2` bis `frau7` (Frau), die Zahl ist die Kleidung (Jagd, Wildnis, Forschung, Winter, Wüste, Schatten, Schuppen). Die letzten vier stehen in `tracht.py`: Tücher fallen dort in Blender über das, was schon getragen wird, Pelz besteht aus Haarkarten (Rauheit 0 im Bild heißt: hier ist nichts), und alle Haare, Schuppen und Federn einer Figur teilen sich je ein Bild (`SHARE` in `mensch.py`). Beispiel: `FIG=frau2 TS=2048 python mensch_bau.py W dress,paint,rig`, danach `FIG=frau2 OUT=../../assets python build.py mensch W export`. Ausrüstung und Farben sind am Mann geplant, `gestalt.py` biegt den Körper der Frau dafür in seinen Rahmen und wieder zurück.

## Haut aus den gemalten Blättern

T-Rex und Raptor tragen die Haut der Blätter D01 und D02 (Branch `artwork/blaetter`). `blattfarbe.py` legt eine Zeichnung über das Modell:
Punktpaare (Modell -> Bild) für Auge, Maul, Rücken, Knie und so weiter verbiegen sie passend, daraus kommen Farbe und feines Relief.
Die Ausschnitte liegen in `blatt/`, die Punkte stehen in `rex.py` (`BODY`, `CRANIUM`, ...) und `tools/raptor/blatt.py`.
Die Stacheln des Stalkers (D05) baut `stalkerSpines` in `index.html`.

Die übrigen Tiere nutzen `blattkleid.py`: `python blattkleid.py <tier> W` passt den Umriss des Modells an die Seitenansicht des Blatts an (Punktpaare `SIDE` und `KLEID` in der Datei des Tiers), danach baut `build.py <tier> W sculpt,lowpoly,paint,rig,export` wie gewohnt. Alpha, Spucker und Compy teilen sich das Raptormodell und bekommen ihre Haut aus `../raptor/haut.py` nach `assets/haut.js`.
