# Mehrspieler

`index.html` enthält den Mehrspieler schon. Hier liegt der Quelltext dazu:

- `client.js`: Netzcode, Raum, Mitspieler
- `ui.html`, `ui.css`: Raumansicht und Anzeigen
- `anwenden.js`: baut alles in eine Einzelspieler-Fassung ein
- `pruefen.js`: vergleicht, ob `index.html` noch zu diesen Quellen passt (läuft in der CI)

Wird `index.html` aus den Bauquellen neu erzeugt, danach einmal:

```bash
node multiplayer/anwenden.js index.html
```

Das Skript schreibt nur, wenn jede Stelle wie erwartet vorkommt. Änderungen am Netzcode in `client.js` machen und auf eine frische Einzelspieler-Fassung anwenden, nicht direkt in `index.html`.

## Ablauf

Ein Browser ist Gastgeber und rechnet Dinos, Wellen und Welt. Jeder rechnet seine eigene Bewegung und Waffen und meldet Treffer. Geht der Gastgeber, übernimmt ein anderer. Der Server (`server/index.js`) kennt keine Spielregeln. Er achtet nur darauf, dass Nachrichten des Gastgebers auch von ihm kommen.

Damit vertrauen sich die Mitspieler: Wer seinen Browser manipuliert, kann schummeln. Für Runden unter Freunden ist das in Ordnung, für eine öffentliche Rangliste nicht.

## Prüfen

`cd server && npm ci && npm test`. Im Browser zeigt `TK.net()` den Stand der Verbindung.
