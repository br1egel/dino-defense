# Durchsichten

## Große Dinos und Herden

Drei unabhängige Prüfer (Bild, Spielgefühl, Technik) in vier Runden. Bewertung am Ende: 8, 8 und 9 von 10.

**Behoben:** Umwelt- und Fremdschaden wurde dem Spieler angelastet. Feuer schaltete einen Angriff ab. Notwehr zählte als Jagd. Sprengschaden summierte sich nicht. Nach dem Wechsel von Niedrig auf Hoch fehlten die Modelle. Der erste Schuss ruckelte. Blutlachen schwebten am Hang.

**Sicherheit:** kein neues `innerHTML`, `eval` oder Netzzugriff. Die Modelle kommen als eigene Dateien aus `assets/`.

**Bleibt so:** Das Vorderbein des Brachiosaurus biegt sich beim Gehen noch etwas weich. Dauerfeuer durch einen Raptor hindurch kann die Herde reizen.

**Nicht geprüft:** Bildrate auf echter Grafikkarte, Handy, Safari und Firefox, Zusammenspiel mit dem Mehrspieler-Zweig.

## Mehr Tierwelt

Drei unabhängige Prüfer (Bild, Spielgefühl, Technik) in vier Runden. Letzte Noten: 8,5, 8 und 8,5 von 10, danach wurden die Funde der letzten Runde noch behoben, aber nicht erneut benotet.

**Behoben, schwer:** Krokodile griffen Mitspieler nie an. Tiere standen nach einem Gastgeberwechsel doppelt da. Vorn waren die Kiefer des Krokodils zugewachsen. Die Explosion eines Artefakts und davon gefällte Bäume galten als Angriff auf die Herde. Der Gastgeber bekam Punkte für Bisse an Mitspielern.

**Behoben, mittel:** Wassertiere griffen nach Beschuss ohne Warnung an. Rückwärtslaufen machte den Stegosaurus harmlos. In Mission 2 standen die Herden abseits. Gäste hörten und sahen Angriffe nicht. Tiere erschienen im Blickfeld, wenn Modelle spät luden.

**Sicherheit:** kein neues `innerHTML`, `eval` oder Netzzugriff. Der Gast nimmt als neuen Klangnamen nur `splash` an.

**Bleibt so:** In Mission 2 ist der Stegosaurus nur in etwa jeder fünften Partie vom Weg aus zu sehen, weil dort fast alles Wasser ist. Wer schon aus 10 m Abstand mit Dauerfeuer zurückweicht, besiegt ihn meist ohne Treffer.

**Nicht geprüft:** Bildrate auf echter Grafikkarte, Handy, Safari und Firefox. Die Rufe hat noch kein Mensch angehört. Gastgeberwechsel nur auf Niedrig.

**Merken:** Nach jeder Änderung an einem Maul das offene und das geschlossene Maul ansehen. Eine Sperre erst setzen, wenn die Meldung wirklich gezeigt wurde.

## Festung

Drei unabhängige Prüfer (Bild, Spielgefühl, Technik) in vier Runden. Letzte Noten: 8, 8 und 8,5 von 10 (Runde 1: 6,5, 5,5 und 7). Die Funde der letzten Runde wurden danach behoben und nachgemessen, aber nicht erneut benotet.

**Behoben, schwer:** Die Wegsuche verwarf durch Rundung Zellen, Dinos übersahen offene Treppen. Köpfe ragten durch geschlossene Tore. Auf dem Handy reagierten Bauteilauswahl und Nachtknopf nicht. 20 Stachelfelder hielten jeden Angriff allein auf. Gekaufte Upgrades machten die Burg überflüssig. Wer später beitrat, sah andere Krater als der Gastgeber. Eine Niederlage in Nacht 5 warf auf Nacht 1 zurück, jetzt geht es am letzten Morgen weiter.

**Behoben, mittel:** Turrets schossen durch Wände. Kleine Tiere bissen Spieler auf der Mauerkrone. Der Schwanz des Stegosaurus traf durch Stahl. Stampfer und Brüllen des T-Rex gingen voll durch Mauern. Feuer ließ Holz unberührt. Compys rutschten bei 20 Bildern je Sekunde durch Stahl. Das Tor schwebte am Hang.

**Sicherheit:** kein `eval` und kein Netzzugriff. `innerHTML` nur mit festen Texten und Zahlen aus dem Spiel, nie mit Namen oder Netzdaten. Der Gastgeber prüft Bauwünsche von Gästen selbst (Art, Platz, Abstand, Baustoff) und begrenzt die Zahl der Teile.

**Bleibt so:** Eine Barrikade auf einer Plattform sperrt auch den Boden darunter. Eigene Raketen und Flammen schaden der eigenen Burg. Die Schießscharte ist größer als echte, damit man hindurch zielen kann. Der Spielstand am Morgen gilt nur bis zum Verlassen der Mission und geht bei einem Gastgeberwechsel verloren. Tiere stehen beim Angriff auf Wände recht aufrecht.

**Nicht geprüft:** echte Grafikkarte, echtes Handy, Safari und Firefox, drei oder mehr Spieler zugleich, die schweren Nächte 3 und 4 auf HART. Kein Mensch hat die fünf Nächte am Stück gespielt, die Ausgewogenheit stammt aus wenigen simulierten Läufen. Den Klang hat niemand angehört.

**Merken:** Kosten einer Wegsuche nie in `Float32Array` halten, wenn mit genaueren Zahlen verglichen wird. Bei Fallen zuerst messen, was sie ohne Spieler schaffen.

## Waffen umbauen

Drei unabhängige Prüfer (Bild, Spielgefühl, Technik) in vier Runden. Letzte Noten: 8,5, 8,5 und 8 von 10 (Runde 1: 6, 6 und 7). Die Funde der letzten Runde wurden danach behoben und nachgemessen, aber nicht erneut benotet.

**Behoben, schwer:** Eine eigene Korrektur ließ nach „Weiter vor Nacht“ die ganze Festung verschwinden, weil ein Kommentar den Rest der Zeile verschluckte. Umbauen und Neustart der Nacht vermehrten Munition. Brandmunition tötete mit einem Streifschuss. Fehlte die Modelldatei, fragte das Spiel sie bei jedem Bild neu an. Napalm warf seine eigenen Feuer nach einer Sekunde weg. Ohne WebGL 2 startete das Spiel gar nicht mehr (älterer Fehler). Der zweite Tank steckte unsichtbar im Tisch.

**Behoben, mittel:** Im Duell machte eigenes Feuer gegen das des Gegners immun. Der Mitspieler verwarf aufgefrischte Feuer. Die Rohdaten aller Modelle blieben im Speicher (etwa 35 MB). Nicht gehaltene Waffen blieben nach dem Umbau leer. Mehrere Teile waren zu stark, zu schwach oder zu teuer. Das Zielfernrohr war innen schwarz. Mitspieler hielten lange Waffen mit einer Hand.

**Sicherheit:** kein `eval` und kein neuer Netzzugriff. `innerHTML` nur mit festen Texten und Zahlen aus dem Spiel. Aus dem Spielstand zählen nur Teile, die es gibt und die als gekauft gespeichert sind. Der Umbau eines Mitspielers kommt als eine begrenzte Zahl an und wird nur zum Zeichnen benutzt.

**Bleibt so:** Der Schaden von Teilen im Koop wird wie bei Upgrades beim Schützen gerechnet, wer sein Spiel verändert, kann also schummeln. Wer mit dem Umbau schießt, sieht bei zwei Feuern am selben Ort nur eines.

**Nicht geprüft:** echte Grafikkarte, echtes Handy, echter Controller, Safari und Firefox. Umbau während einer Wiederverbindung oder eines Gastgeberwechsels. Pfeile im Flug und im Ziel nur im Code. Den Klang hat niemand angehört. Die Ausgewogenheit stammt aus Messungen mit einem künstlichen Schützen, nicht aus gespielten Kampagnen.

**Merken:** Ersatztexte nie mit einem Zeilenkommentar enden lassen, wenn danach Code folgt. `tools/umbau/apply.js` bricht jetzt dabei ab. Wer eine Grenze an einer Liste setzt, muss prüfen, was der stärkste Erzeuger dieser Liste damit macht.
