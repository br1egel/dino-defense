# Waffen

Alle Waffen außer dem Bogen. `pip install bpy numpy pillow`, dann:

    python build.py ../../assets/weapons.js                # alle, rund 6 Minuten
    python build.py ../../assets/weapons.js cryo,railgun   # nur einzelne, der Rest kommt aus dem Zwischenspeicher /tmp/weapons (oder W=...)

- `kit.py`: Bauteile (Drehteile, Schienen, Schrauben, Schläuche, Visiere, Griffe, Beschriftung), Abwicklung und Backen von Verdeckung, Fugenschmutz und Kantenabrieb
- `guns.py`: die Waffen, Maße in Metern in Spielachsen (x rechts, y oben, Mündung nach -z)
- `game/weapon.glsl`: Materialien und Licht, `game/weapons.js`: Laden, Zeichnen und Hände
- `game_patch.py`: baut beides in eine `index.html` ohne die neuen Waffen ein

Mündungspunkte (`VMW`) und Visierhöhen (`placeGun`) stehen im Spiel fest. Die Modelle richten sich danach, damit alle Waffen weiter auf das Fadenkreuz treffen.
Bewegliche Gruppen: `mag`, `load`, `barrels`, `pump`, `bolt`, `drum`, `rotor`; gekaufte Teile: `u_dmg`, `u_mag`, `u_rof`.
Fehlt `assets/weapons.js` oder läuft das Spiel mit WebGL1, bleiben die berechneten Waffen aktiv. `?waffen=alt` zeigt sie zum Vergleich.

`neu.py` baut Kriegsaxt, Nadelgewehr, Bohrwerfer und ihre Geschosse nach `assets/waffen-neu.js`: `python neu.py ../../assets/waffen-neu.js` (Zwischenspeicher `/tmp/weapons-neu`). Der Bohrwerfer hat drei Ladegruppen: `load`, `load2`, `load3`. Eingebaut werden sie mit `tools/neuwaffen/apply.js`.
# Waffen

- `build.py` baut `assets/weapons.js`, `neu.py` baut `assets/waffen-neu.js` (Axt, Bogen, Nadelgewehr, Bohrwerfer). Werden nur einzelne Teile neu gebaut, müssen die anderen noch in `/tmp/weapons-neu` liegen.
- `schnitt.py` schneidet ein Teil aus einer Zeichnung: Umriss, gewölbte Dicke und Farbe kommen vom Blatt. Genutzt von `bogen.py` und `../krieger/gear.py`.
- `python ../krieger/gear.py ../../assets/krieger-waffen.js [Teil,...]` baut Waffen und Rüstung der Echsenkrieger.

Die Bilder der Menüs baut `../bilder/build.py <Blätter> ../../assets`, Feuer und Rauch `../bilder/fx.py`.
