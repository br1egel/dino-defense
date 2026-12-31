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
