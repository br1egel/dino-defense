# Raptor aus Blender

`pip install bpy scikit-image scipy pillow numpy`, dann mit einem Arbeitsordner `W`:

    python sculpt.py W/m.npz 1.0          # Körper formen
    python lowpoly.py W 21000 4096        # Falten, Spielmodell, UVs, Bakes (--tight packt dichter)
    python paint.py W                     # Schuppen, Farbe, Normalen, Rauheit
    python shape.py W                     # Proportionen (Beine, Hals, Brust, Kopf), schreibt game.npz und normal.png
    python export.py W ../../assets 2048  # assets/raptor.js und Normalen für die GLB
    python rig.py W                       # Skelett, Animationen, raptor.blend und raptor.glb

`view.py` und `poses.py` rendern Prüfbilder. Die Bewegungen stehen in `anim.py`
(Lauf, Ruhe, Biss, Schrei, Treffer). Das Spielmodell hat 25.617 Dreiecke und 41 Knochen.
`export.py ... --game` überspringt den Bake für die GLB und schreibt nur `assets/raptor.js` neu.

`game/raptor.js` und `game/raptor.patch.js` sind der Spielcode. Im vollen Build kommt
`eval(f('raptor.patch.js'));` nach `audio.patch.js`; einzeln geht es mit `node game/apply.js <index.html ohne Raptor> <Ziel>`.
Im Spiel zeigt `?raptor=alt` das alte Modell.
