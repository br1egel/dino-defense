# Sounds

`sounds.js` enthält die fertig geschnittenen und gemischten Klänge des Spiels. Sie bestehen aus zwei Quellen, meist übereinandergelegt.

## 1. Aufnahmen, Lizenz [CC0](https://creativecommons.org/publicdomain/zero/1.0/)

| Quelle | Wofür |
|---|---|
| [Free Firearm Sound Library](https://github.com/buddingmonkey/freefirearmssfxlibrary) (Ben Jaszczak u. a.) | Schüsse, Pumpe, Magazine, Verschluss |
| [Kenney](https://kenney.nl) (Impact Sounds) | Schritte, Aufschläge, Metall |
| [OpenGameArt](https://opengameart.org), CC0-Beiträge: medieval-sound-effects-weapon-textures, t-rex-calls, small-dino-raspy-calls, vulture-imitation, animal-or-beast-sounds, bear-growls, gorilla-sounds, camel-groan, silent-beast-growls4, growl, big-scary-troll-sounds, bat-screeches, cc0-deep-monster-roar, chunky-explosion, explosions-4, muffled-distant-explosion, battle-at-sea, cannon-hit, cannon-hit-wall, cave-in, 25-cc0-bang-firework-sfx, 100-cc0-sfx-2, rocket-launch, thruster_space_ship, flare-ignition, steam-release-sounds, 35-wooden-crackshitsdestructions, 8-wet-squish-slurp-impacts, deep-bone-crackbreak-sfx, ice-breakingshattering, ocean-splash, rain-long-thunder, mild-wind-background-noise, park-ambiences, amb-morning-sounds, ambient-bird-sounds, electricity-game-sound-pack, doomsday-laser-cannon, 150-combat-sound-effects, shotgun-reload-sound-effects, various-sound-effects | Tiere, Bogen, Explosionen, Natur |
| [Freesound](https://freesound.org) (CC0) über [game-sfx](https://github.com/ChrisWu132/game-sfx) | Motor der Minigun |

Danke an alle, die ihre Aufnahmen freigegeben haben.

## 2. Erzeugte Klänge

Mit [ElevenLabs](https://elevenlabs.io) (Text to Sound Effects) im bezahlten Tarif erzeugt, unter anderem Teile der Saurierstimmen, Explosionen und Dschungelgeräusche. **Dieser Anteil ist nicht CC0.** Er darf laut den [Bedingungen](https://elevenlabs.io/sound-effects-terms) als Teil dieses Spiels benutzt und verbreitet werden, aber nicht einzeln oder als Klangsammlung. Bitte die Klänge deshalb nicht aus `sounds.js` herauslösen und weitergeben.

## 3. Rufe der Tierwelt

`sounds-tiere.js` (Parasaurolophus, Stegosaurus, Krokodil, Plesiosaurier) baut `tools/dinos/toene.py` aus berechneten Stimmen. Beim Stegosaurus, Krokodil und Plesiosaurier liegen Klänge aus `sounds.js` (`big`, `rexGrowl`) darunter, dafür gelten dieselben Bedingungen wie oben.

## 4. Klänge der Axt

`sounds-axt.js` baut `tools/schliff/axt.py` vollständig aus berechneten Schwingungen und Rauschen, ohne fremde Aufnahmen.

Ohne `sounds.js` läuft das Spiel mit seinem eingebauten Synthesizer.
