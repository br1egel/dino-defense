# Bilder aus den Artworks

Alle Skripte lesen die Blätter aus dem Zweig `artwork/blaetter` (Ordner `artwork/blaetter`) und schreiben nach `assets/`.

| Skript | Blätter | Ergebnis |
| --- | --- | --- |
| `tools/bilder/build.py` | M01 bis M08, W, K-I | Menübilder, Symbole |
| `tools/bilder/fx.py`, `fx_js.py` | L09 bis L19, K-I | `bilder.js`, Eintrag `fx`: 64 Felder mit Feuer, Rauch, Spuren, Blitz, Wasser, Mündungsfeuer |
| `tools/bilder/himmel.py` | L05 | `bilder.js`, Eintrag `himmel` |
| `tools/natur/build.py` | N05, N08, N10, N14 bis N16, N18, G08, G10, G13, G14, O | `natur.js`, `natur-klein.js`: 127 ausgeschnittene Dinge mit Körper |
| `tools/geraete/build.py` | F13, F14, F15, G07 | `geraete.js`, `geraete-klein.js`: Bergungsraupe, Funkmast, Drohne, Brutnest |

Aufruf: `python3 tools/natur/build.py <Ordner der Blätter> assets`. Fehlt eine der Dateien, zeigt das Spiel das alte Modell.
Im Spiel stehen die Gegenstücke in `index.html`: `naturWorld` (was wo liegt), `geraetMesh` (Körper), `addMark` (Spuren), `picFx` (Bildpartikel).
