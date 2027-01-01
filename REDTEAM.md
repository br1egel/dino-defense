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

## Echsenkrieger

Drei unabhängige Prüfer (Bild, Spielgefühl, Technik) in vier Runden. Letzte Noten: 8,5, 8,5 und 6,5 von 10 (Runde 1: 6, 6 und 7). Die Technik zog wegen steifer Beine ab, nach der Korrektur schätzte sie 8,5. Die Funde der letzten Runde wurden behoben und nachgemessen, aber nicht erneut benotet.

**Behoben, schwer:** Brandmunition auf den Schild ließ das Bild fast eine Sekunde stehen (Zuweisung an `const`, Folge einer eigenen Korrektur). Eine Zeile zwischen `if` und `else` nahm zielenden Kriegern die Beinbewegung (ebenso). Abgesprengte Körperteile waren schwarze Löcher (NaN in der Farbe). In den Missionen 1 bis 4 kamen die Krieger zu spät oder nie. Der Schwierigkeitsgrad wirkte nicht auf ihr Verhalten. Krieger liefen über den Seegrund und schossen von dort.

**Behoben, mittel:** Schüsse gingen durch die eigenen Leute, danach blockierte die Sperre zu oft. Geschütze trafen durch den Schild. Feuerflächen addierten sich. Beim Gast sanken Schwimmer unter Wasser. Alle suchten im selben Schritt Deckung (Ruckler bis 46 ms). Das Gewehr lag auf statt an der Schulter. Füße rutschten beim Seitwärtsgehen und steckten beim Ducken im Boden. Getroffene setzten sich, statt zu fallen.

**Sicherheit:** kein `eval`, kein neuer Netzzugriff, `textContent` für alle neuen Texte. Schüsse, Haltung und Schildstand kommen vom Gastgeber als geprüfte Zahlen. Ein Gast kann mit dem Feld `sh` nur melden, dass sein Treffer im Schild landete, das senkt seinen Schaden.

**Bleibt so:** Eine Mine geht durch den Schild. Nach einem Gastgeberwechsel kann der Schildstand um einige Punkte abweichen. Beim schnellen Seitwärtsgehen rutscht der Fuß noch mit 0,3 bis 0,5 m/s. Der Schild eines erfrorenen Trägers bleibt ohne Eis. Ohne Gegenwehr verliert der Generator in Nacht 1 je Lauf sehr unterschiedlich viel.

**Nicht geprüft:** echte Grafikkarte, echtes Handy, Safari und Firefox. Mehr als zwei Spieler. Den Klang hat niemand angehört. Bewegung in Echtzeit, bewertet wurden Einzelbilder und Gelenkwerte. Kämpfe am steilen Hang. Mission 4 mit Boss und Trupp kann für Menschen zu schwer sein, die Zahlen stammen von einem künstlichen Spieler.

**Merken:** Nach jeder Korrektur in `damageDino` einmal wirklich durch `stepGame` schießen, ein Aufbau ohne Fehlermeldung reicht nicht. Eine neue Zeile in einer `if`/`else`-Kette nie ohne Klammer einfügen. Wer eine Haltung ändert, misst danach die Gelenke, nicht nur das Standbild.

## Missionen 7 bis 11

Zwei unabhängige Prüfer mit je zwei Blickwinkeln (Netz und Spiellogik, Leistung und Schlankheit), eine Runde. Jeder Fund wurde am Code nachvollzogen, einen zweiten Gegenprüfer gab es nicht.

**Behoben, schwer:** Wählte der Gastgeber am Handy bei laufender Runde im Raum eine andere Mission, blieb sein Spiel stehen (Zugriff auf Felder der falschen Mission). Am Feuerberg landeten Nachzügler und Wiederaufgestandene unter der Lava. Am Eisgipfel wurden alle Bäume in jedem Durchgang voll ausgearbeitet gezeichnet.

**Behoben, mittel:** Im Duell am Feuerberg tat die Lava nichts, und man kam nicht mehr heraus. Nach einem Gastgeberwechsel blieben Tiere in der Schlucht am Geröll hängen. Die Höhle berechnete Schatten, Sonnenstrahlen, Wolken und Spiegelungen, die niemand sieht. Der Aufbau von Inseln und Höhle dauerte unnötig lang. Wege wurden auch bei freier Sicht berechnet.

**Behoben, gering:** Falsche Flutmeldung nach einem Neustart, unsichtbare Pyramide wurde mitgezeichnet, toter Code.

**Sicherheit:** kein `eval`, kein neuer Netzzugriff, kein neues `innerHTML`. Der Stand eines Levels kommt vom Gastgeber und wird in `okLv` gegen die bekannten Felder geprüft (nur endliche Zahlen, kurze Texte, gleiche Listenlänge).

**Bleibt so:** Einen Teil der Felsstufen am Eisgipfel kann man mit Sprüngen abkürzen. Die Wegkarte für Tiere kennt Bombenkrater nicht.

**Nicht geprüft:** echte Grafikkarte und echtes Handy, also auch die Bildrate. Safari, Firefox und WebGL1. Mehr als zwei Spieler und ein echter Gastgeberwechsel in den neuen Leveln (nur im Code). Festungsbau dort. Den Klang hat niemand angehört. Die Schwierigkeit stammt aus Läufen mit einem künstlichen Spieler.

**Merken:** Was zu einer Mission gehört, prüft Mission und Welt gemeinsam, beide können kurz auseinanderlaufen. Wo sich der Boden im Lauf der Zeit verändert, muss jeder Einstieg (Nachzügler, Aufstehen, Wiederverbindung) die Stelle prüfen.

## Reiten und fliegen

Drei unabhängige Prüfer (Bild, Spielgefühl, Technik) in vier Runden. Letzte Noten: 8, 8 und 8,5 von 10 (Runde 1: 6, 3 und 8). Die beiden Pflichtpunkte der letzten Runde wurden behoben und nachgemessen, aber nicht erneut benotet.

**Behoben, schwer:** Neun von zwölf Waffen brachen beim Schießen ab, weil eine neue Funktion denselben Namen trug wie die Flugbahn der Geschosse. In der Luft war man fast unverwundbar. Beine rutschten, Flügel schlugen beim Landen durch den Boden. Schüsse gingen durch die sichtbaren Flügel und den Kopf der wilden Flugsaurier (jetzt 99 bis 100 % Treffer auf jeden Körperteil).

**Behoben, mittel:** Tierwechsel heilte sofort. Signalfeuer, Funkmast, Lavakönig und Wiederbeleben zählten aus der Höhe. Ein Sprung aus 30 m kostete nichts. Der Triceratops versank an Brückenkanten, stand schief am Hang und war langsamer als der Spieler zu Fuß. Der Rex fiel fast allein durch Rammen. Rammen und Hornstoß gingen durch Festungsmauern. Tote Flugsaurier lagen mit starr abstehenden Flügeln da.

**Sicherheit:** kein `eval`, kein neuer Netzzugriff. Stand und Haltung der Tiere anderer Spieler kommen als geprüfte Zahlen (`rd`), Riesenzahlen, falsche Arten und zu kurze Nachrichten wurden über die echte Verbindung ausprobiert.

**Bleibt so:** Die Haut des stehenden Flugsauriers fällt breit. An sehr steilen Hängen hängt ein Fuß in der Luft. Beim Tausch der Tiere verschwindet das alte bei Mitspielern sofort. Fliegen ist nach dem ersten Abschluss auch in den Missionen 7, 8, 10 und 11 erlaubt und macht sie leichter. Der erste Ruf kann am Handy einige Sekunden laden.

**Nicht geprüft:** echte Grafikkarte, echtes Handy, echter Controller, Safari und Firefox. Mehr als drei Spieler. Einfrieren des Reiters im Sattel. Den Klang hat niemand angehört. Bewegung in Echtzeit, bewertet wurden Einzelbilder und Gelenkwerte. Die Ausgewogenheit stammt aus Läufen mit einem künstlichen Spieler.

**Merken:** Vor einem neuen Funktionsnamen im Spiel danach suchen. `multiplayer/pruefen.js` bricht jetzt bei doppelten Namen ab. Ein Kommentar am Zeilenende verschluckt, was ein Skript dahinter einfügt. Wer einen Körper austauscht, muss auch Treffer und Sturz am neuen Körper messen.

## Missionen 12 bis 14

Zwei unabhängige Prüfer (Netz und Spiellogik, Leistung und Schlankheit), eine Runde. Jeder Fund wurde am Code nachvollzogen, einen zweiten Gegenprüfer gab es nicht.

**Behoben, schwer:** Stand ein Mitspieler beim Neustart noch am alten Ausgang, war die neue Runde sofort gewonnen, beliebig oft und mit voller Belohnung. Nach einem Gastgeberwechsel bekamen misstrauische Tiere ungültige Richtungen und verschwanden. Wer auf dem Triceratops in die Wolken fiel oder zum Kontrollpunkt zurückkam, wurde sofort wieder hinuntergezogen (selbst gefunden).

**Behoben, mittel:** Der Triceratops lief durch geschlossene Tore. Nach einem Gastgeberwechsel standen Gruppen still. Eine erfundene Position eines Mitspielers beendete die Mission sofort, der Fortschritt wächst jetzt höchstens so schnell, wie jemand laufen kann. Jede Explosion suchte für jeden Punkt am Boden den ganzen Weg ab, diese Werte werden jetzt gemerkt.

**Behoben, gering:** Der T-Rex kündigte Verstärkung an, die nie kam. Das Radar schnitt für jedes Tier einzeln zu. Die Anzeige arbeitete auch in alten Missionen. Toter Code.

**Sicherheit:** kein `eval`, kein neuer Netzzugriff, kein neues `innerHTML`. Zustand und Abschnitt der Tiere werden beim Lesen auf gültige Werte begrenzt.

**Bleibt so:** Ein manipulierter Mitspieler kann den Fortschritt weiter mit 22 m/s vorantreiben, Bewegungen gelten im ganzen Spiel als vertrauenswürdig. Mitspieler sehen den Bonustext fürs Vorbeischleichen oft nur kurz. In einem Raum gibt es auch allein keine drei Leben. Der Bauplan für Dschungelbäume steht dreimal im Code.

**Nicht geprüft:** echte Grafikkarte, echtes Handy und echter Controller, also auch die Bildrate. Safari, Firefox und WebGL1. Mehr als zwei Spieler. Den Klang hat niemand angehört. Die Schwierigkeit stammt aus Läufen mit einem künstlichen Spieler.

**Merken:** Positionen von Mitspielern überleben einen Neustart, wer daraus Fortschritt ableitet, muss sie begrenzen. Wer den Spieler versetzt, muss sein Reittier mitnehmen. Felder, die nur der Gastgeber anlegt, fehlen nach einem Wechsel.

## Mitspieler und Spielerfigur

Drei unabhängige Prüfer (Bild, Spielgefühl, Technik) in vier Runden. Noten zuerst 7, 6 und 8,5, am Ende 8,5, 8,5 und 9 ohne Pflichtpunkte.

**Behoben, schwer:** Geduckt, beim Landen und beim Hinfallen schwebten die Füße oder fuhren bis 41 cm durch den Boden. Seitwärts und im Sprint rutschten sie mit über 3 m/s. Der erste Schuss nach Ruhe, Wechsel oder Nachladen kam aus der gesenkten Waffe. Schüsse im Duell gingen durch Unterarme und Oberschenkel.

**Behoben, mittel:** Der Kolben lag am Hals statt an der Schulter. Waffen wechselten in einem Bild und lösten sich beim Umfallen in Luft auf. Alle Mitspieler sahen gleich aus. Rückstoß und Landung waren kaum zu sehen. In der Höhle war die Figur ein schwarzer Umriss. Die Datei wurde beim Missionsstart geladen und in den Missionen 12 bis 14 gar nicht.

**Sicherheit:** kein `eval`, kein neuer Netzzugriff. Neu im Netz sind nur zwei Bits (256 Bogen gespannt, 512 Nachladen). Unbekannte Waffennummern und 40.000 zufällige Schritte ergaben keinen Fehler.

**Bleibt so:** Die Füße stehen auf der Höhe unter der Körpermitte, am steilen Hang und auf Stufen passt das nicht genau. Bei 3 und bei 10,5 m/s rutschen sie kurz mit etwa 0,5 m/s. Beim Schuss steil nach unten aus der Hocke liegt die Mündung im Boden. Der Gefallene im Duell liegt auf dem Rucksack, der Kopf hängt frei.

**Nicht geprüft:** echte Grafikkarte, echtes Handy, Safari und Firefox. Mehr als drei Spieler. Mündungsfeuer eines Mitspielers im Bild, Finger aus der Nähe, Wasser. Bewegung in Echtzeit, bewertet wurden Einzelbilder und Gelenkwerte.

**Merken:** Wer die Hüfte senkt, muss die Beine von der Fußstellung her lösen, ein fester Beugewinkel stimmt nur für ein gestrecktes Bein. Ein Kommentar am Zeilenende verschluckt weiter, was dahinter eingefügt wird, diesmal das Speichern einer Datei, und ein stiller Rückfall verdeckte es.

## Gesamtes Spiel gegen aktuelle Spitzentitel

Zwei Reihen mit je drei unabhängigen Kritikern in fünf Runden, bewertet wie bei Metacritic von 0 bis 100, nach jeder Runde wurden die wichtigsten Funde behoben. Ganzes Spiel: 71, 74, 74, 75, 75. Grafik und Bewegungsabläufe: 68, 71, 72, 73, 73. Die Änderungen nach der jeweils letzten Runde hat niemand mehr benotet.

**Behoben, schwer:** Raptorbisse trafen sofort und ohne Ausweichmöglichkeit, ein Rudel biss aus allen Mäulern zugleich. Tiere standen im Feuer. Waffen waren von Anfang an frei. Auf Geräten mit WebGL1 startete das Spiel nicht mehr (`textureGrad` fehlt dort).

**Behoben, mittel:** Haltungen sprangen, wenn ein Treffer in Biss oder Gebrüll fiel, und Krieger ruckten beim Tod. Beim Waffenwechsel war das Bild kurz leer. Leere Werfer entluden ein Geschoss, das nicht da war. Ein Wisch auf dem Touchpad schaltete zwölf Waffen weiter. Die Zielhilfe am Controller zielte fast allein, sie hat jetzt drei Stufen. Nach einer Niederlage auf dem Eisgipfel stand man wieder am Start statt am letzten Feuer. Tannen trugen Laub.

**Bleibt so:** Füße rutschen beim Rex im vollen Lauf um etwa ein Fünftel des Tempos und beim Wenden. Laubkronen wirken aus der Nähe wie Karten. Tasten sind nicht frei belegbar. Die Felslücke in Mission 13, in der das Triceratops hängen blieb, ist inzwischen beseitigt.

**Nicht geprüft:** echte Grafikkarte, also auch die Bildrate, echtes Steam Deck, Handy und Controller. Den Klang hat niemand gehört. Schwierigkeit und Dauer stammen aus Läufen mit einem künstlichen Spieler.

**Merken:** Der Server hält die Seite im Speicher, nach jeder Änderung neu starten. Wer Tiere filmt, prüft zuerst, ob der Ort in einer Teergrube liegt.

## Neue Waffen

Kriegsaxt, Nadelgewehr und Bohrwerfer mit sieben Umbauteilen. Drei unabhängige Prüfer (Bild, Spielgefühl, Technik) in vier Runden. Noten zuerst 6,5, 6 und 6, am Ende 9, 8,5 und 9. Der einzige Pflichtfund der letzten Runde ist behoben, aber nicht erneut benotet.

**Behoben, schwer:** Ein Bohrer in einem abgetrennten Körperteil warf in jedem Schritt eine Ausnahme. Der Unterarm sprang beim Rückhieb in einem Bild um 130 Grad. Der Wuchtschlag traf bei zwei engen Tieren oft den Nachbarn statt das Tier unter dem Fadenkreuz.

**Behoben, mittel:** Axt zu stark, Nadeln und Bohrer zu schwach. Beim Laden des Bohrwerfers steckten Hand und Geschoss in der Rohrwand, ein Abbruch verwarf alles. Das Blatt ging durch Baumstämme. Nadeln im Boden waren unsichtbar. Im Duell flog der Bohrer am Getroffenen vorbei. Beim Reiten holte die Axt aus, ohne zu treffen. Die Waffenleiste verdeckte in kleinen Fenstern andere Anzeigen.

**Sicherheit:** kein `eval`, kein neues `innerHTML`, kein neuer Netzzugriff. Neue Felder im Netz (`tg`, `deep`, Explosion mit -1) werden auf Zahlen geprüft und begrenzt. Zufälliges Laden, Schießen, Wechseln und Schlagen (330 Läufe) erzeugte und verlor keine Munition.

**Bleibt so:** Schnelles Klicken bringt beim Bohrwerfer etwas mehr als Dauerfeuer. Gegen Echsenkrieger ist der Wuchtschlag fast immer besser als der Hieb. Mit WebGL1 oder ohne `assets/waffen-neu.js` erscheinen einfache Modelle.

**Nicht geprüft:** echte Grafikkarte, echtes Handy und echter Controller. Den Klang hat niemand gehört. Schießen vom Reittier in Bewegung, Axt gegen Festungswände, mehr als zwei Spieler, Safari und Firefox.

**Merken:** Ein Winkel, der einer Richtung folgt, braucht den vorigen Wert, sonst springt er, wo die Richtung verschwindet. Wer nach Abstand sortiert, muss das Ziel unter dem Fadenkreuz vorziehen. Was lange dünn ist, sieht der Schütze nur als Punkt.

## Ganzes Spiel: Server, Mehrspieler, Spielstand, Leistung

Vier unabhängige Prüfer (Server und Betrieb, Mehrspieler im Browser, Spiellogik und Spielstand, Leistung und Handy), danach ein fünfter nur für die Korrekturen. Angriffe liefen nur gegen lokale Kopien. Die meisten Funde wurden im Browser oder mit einem nachgebauten Angreifer nachgestellt, der Rest am Code belegt. Was hier steht, hält `tools/redteam/probe.js` und `server/server.test.js` zum großen Teil fest.

**Behoben, schwer:**
- Eine einzige Schussnachricht mit fremden Feldern hielt das Spiel bei allen an. Aus einem Schuss werden nur noch bekannte Felder übernommen, und ein fehlerhafter Schuss wird verworfen.
- Mit tausenden Explosionen in einer Nachricht fror ein Gast den Gastgeber ein und wurde danach selbst Gastgeber. Jeder Absender hat jetzt ein begrenztes Kontingent.
- Ein Gastgeber konnte Credits und Erfahrung eines Gastes dauerhaft löschen oder beliebig auffüllen und ihm die ganze Kampagne als geschafft eintragen, auch ohne laufende Runde.
- R nach einer Niederlage warf Kontrollpunkte und alle überstandenen Festungsnächte weg, bei gehaltener Nachladetaste von allein.

**Behoben, mittel:**
- Server: Zwei Verbindungen konnten dieselbe Spielernummer haben. Gäste konnten den Gastgeber mit Datenmengen aus dem Raum drängen. Ein IPv6-Anschluss konnte alle Räume belegen. Raumcodes ließen sich ungebremst raten (jetzt 20 Fehlversuche je Minute).
- Mehrspieler: Boden ließ sich unbegrenzt anheben, eine kaputte Welt sperrte auch den Einzelspieler, unbekannte Tiere warfen in jedem Bild Fehler, ein Duell ließ sich ohne Schuss gewinnen. Gäste bekamen die Krone aus Mission 5 nie und für Signalfeuer nichts.
- Ein älterer zweiter Tab überschrieb den ganzen Fortschritt.
- In Missionen mit steilen Wänden konnte man sich in eine Grube schießen, aus der es keinen Weg gab. Krater sind dort höchstens 2,5 m tief.
- Die automatische Anpassung am Handy hielt ein langsames Spiel für einen langsamen Bildschirm und half dann nicht mehr.
- Nach dem Wechsel von kleinen zu großen Texturen wurden Raptor, Rex und Ankylosaurus nie geladen.

**Behoben, gering:** Bildbegrenzung auf 75, 90, 100, 144 und 165 Hz, gehaltene Tasten klappten Menüs auf und zu, Geschütze waren nach „Weiter vor Nacht“ weg und das Geld auch, beschädigter Spielstand wurde still ersetzt (jetzt Kopie unter `_defekt`), Hinweis bei gesperrtem Speicher, Lautstärkeregler baute alle Bildpuffer neu. `deploy.sh`: Zweiter Lauf überschrieb den guten Rückweg, Caddyfile-Änderungen kamen nicht an, Grundimage wurde nie erneuert.

**Bleibt so:** Wer sein Spiel verändert, kann weiter bei eigener Bewegung und eigenem Schaden schummeln. Ein manipulierter Gastgeber kann Gästen Belohnungen schenken und gestartete Missionen als geschafft melden. Zwei Verbündete können sich im Duell Punkte zuschieben. Nach einem Serverneustart kann ein Spieler bei doppeltem Verbindungsabbruch eine neue Nummer bekommen. In einem Raum gibt es für Geschütze nach einer verlorenen Nacht kein Geld zurück.

**So entschieden:** Auch auf Niedrig lädt das Handy die großen Tiermodelle, beim ersten Besuch 42 MB schon im Startmenü. Janek will das Aussehen behalten, das README sagt es jetzt so.

**Offen, nicht behoben:**
- Der Text aller Modelldateien bleibt im Speicher (57 MB in Chromium), alle Klänge werden auf einmal entpackt (46 MB), Modelle werden ohne Index gezeichnet (3,6-mal so viele Eckpunkte). Nach dem Wechsel von Hoch auf Niedrig bleiben große Texturen bis zum Neuladen.
- Toter Code: `addBoulderShape`, `addFrond`, `warPeer`, `partCap`, `wantStart`, `hiTexSize`, `armRightOpen`, `flashMesh`. Liegt noch, weil parallel an den Waffen gearbeitet wird.

**Braucht Prüfung:** Ob die Domain einen AAAA-Eintrag hat und Docker dort IPv6 kann. Falls nicht, sähen alle IPv6-Besucher wie ein Anschluss aus und teilten sich 12 Verbindungen. Prüfen mit `dig AAAA <domain>`.

**Nicht geprüft:** der laufende Server, echtes Docker, Traefik und Caddy (`deploy.sh` nur gelesen und auf Syntax geprüft), echtes Handy, Steam Deck und Controller, echte Grafikkarte, Safari und Firefox, vier Spieler zugleich, ein ganzes Duell, Gastgeberwechsel spät in einer Mission, ganze Kampagne von Hand, Klang, Blender- und Bauskripte in `tools/`.

**Merken:** Nie ein Objekt aus dem Netz mit `Object.assign` übernehmen, sondern jedes Feld einzeln. Auch der Gastgeber ist ein Fremder, sobald es um den Spielstand eines Gastes geht. `X[name]` nimmt auch `constructor` an, `Object.hasOwn` nicht. Neue Nachrichten des Gastgebers gehören in `HOST_ONLY` am Server und `HOST_SAYS` im Spiel, teure Nachrichten in `COST`.

## Waffen verfeinern

Eigene Klänge der Axt, Munitionswechsel im Gefecht, Kerben und steckende Axt bei Mitspielern. Drei unabhängige Prüfer (Bild, Spielgefühl, Technik) in vier Runden. Noten zuerst 7, 6,5 und 7, am Ende 8,5, 9 und 9. Der einzige Pflichtfund der letzten Runde (Kerben schwebten vor der Holzwand) ist behoben, aber nicht erneut benotet.

**Behoben, schwer:** Beim Laden der Minigun verdeckte der Unterarm zweimal fast das ganze Bild, ein älterer Fehler. Alle Einschläge der Axt kamen 25 ms zu spät.

**Behoben, mittel:** Die Munition wechselte mitten im Blick, jetzt geschieht der Umbau außerhalb des Bildes. Feuer bricht einen versehentlichen Wechsel ab, auch wenn derselbe Tastendruck schon das Laden begonnen hatte. Mit gehaltener Zieltaste blieb das Zielfernrohr ohne Waffe offen. Die Axt des Mitspielers sprang beim Treffer in die Ruhehaltung und steckte in der Luft. Der letzte Hieb gegen einen Baum klang beim Mitspieler nach Stein. Axttreffer an Holz und Stein reichten 2,6 m weit, jetzt 1,9 m. Der Holzeinschlag war kaum lauter als der Schwung.

**Behoben, gering:** Falsche Anzeige nach einem Abbruch, rote Patronen bei blauer Munition, weiße Fläche am Nadelmagazin, abgeschnittene Namen am Handy, Ausnahme beim Missionsstart mitten im Wechsel.

**Sicherheit:** kein `eval`, kein neues `innerHTML`, keine neue Nachricht im Netz. Die Meldung `sh` trägt bei der Axt jetzt den Ort des Einschlags, Stein mit 1000 in der Höhe. Sie wird auf 4 m um den Mitspieler begrenzt, es bleiben höchstens zwölf Kerben. Über 400 zufällige Folgen aus Halten, Loslassen, Abbruch und Zustandswechsel erzeugten und verloren keine Munition.

**Bleibt so:** Bei angebrochenem Magazin beginnt langes Drücken mit dem Laden, damit ein kurzer Druck sofort wirkt, deshalb ist der Ladeklang zweimal zu hören. Tore bekommen keine Kerben, sie würden beim Öffnen in der Luft stehen. Ausgeworfene Hülsen sind immer rot. Mitspieler mit einer älteren Fassung sehen bei der Axt nur den Schwung.

**Nicht geprüft:** echte Grafikkarte, echtes Handy und echter Controller. Den Klang hat niemand gehört, er ist nur gemessen. Mehr als zwei Spieler, Wechsel des Gastgebers mitten im Munitionswechsel, Glas bei Nacht und in der Höhle, Safari und Firefox.

**Merken:** MP3 nie durch eine Pipe schreiben, sonst fehlt der Vorlauf im Kopf und jeder Klang kommt zu spät. Treffer kommen vom Kollisionskasten, nicht von der sichtbaren Oberfläche. Nach einer Drehung der Hand immer den ganzen Ablauf ansehen, nicht nur Anfang und Ende.

## Tiere gegen Mauern

Anlauf und Rammen, schwankende und fallende Wände, gespeicherter Festungsstand. Drei unabhängige Prüfer (Bild, Spielgefühl, Technik) in vier Runden. Noten zuerst 6,5, 6 und 7, am Ende 8,5, 8,5 und 9. Der einzige Pflichtfund der letzten Runde (erster Keulenschlag traf Luft) ist behoben, aber nicht erneut benotet.

**Behoben, schwer:** Wer ein Koop-Spiel der Festung verließ, überschrieb damit seinen eigenen Stand. Von innen war das Rammen kleiner Saurier weder zu sehen noch zu hören. Der Ankylosaurus beschädigte die Wand, bevor sein Schwanz zuschlug.

**Behoben, mittel:** Gutschrift für Geräte ließ sich nach einem Absturz, mit zwei Fenstern und bei vollem Speicher vervielfachen. Teile aus den letzten Sekunden vor der Nacht gingen verloren. Nach dem Laden war der Generator repariert. Ein neuer Gastgeber konnte Tiere in der Rammhaltung übernehmen. Die eigene abgerissene Wand verletzte den Spieler. Steinwände trafen weiter, als sie reichten. Umgekippte Wände verschwanden am Hang im Boden. Der T-Rex riss Holz in 1,2 s ein. Mission 6 stürzte ohne WebGL2 ab, ein älterer Fehler.

**Behoben, gering:** Der Ruf zum Anlauf blieb nach einem Neustart lange aus, das Fundament klappte beim Kippen aus dem Boden, von vielen stürzenden Wänden waren nur zwölf zu sehen.

**Sicherheit:** kein `eval`, kein neues `innerHTML`. Neu im Netz: Feld 14 der Tierzeile trägt bei Arten unter 8 in Bit 1 bis 3 die Rammphase, die Meldung `sd` kennt `ram` und `cry`. Fremde Phasenwerte ändern nur die Haltung. Der gespeicherte Stand gilt als fremd: jede Zahl wird beim Lesen auf Art und Grenzen geprüft, 13 kaputte Fassungen erzeugten keinen Fehler.

**Bleibt so:** Wer seinen eigenen Browserspeicher ändert, kann sich eine Festung schenken, wie bisher beim übrigen Spielstand. Auf „low“ verdrängen sich die Steinblöcke mehrerer Wände. Scheitert das Speichern beim Laden und klappt später, verfällt die Gutschrift. Die Keule des Ankylosaurus endet etwa einen halben Meter vor dem Holz, die Zehen des T-Rex sinken beim Taumeln leicht ein.

**Nicht geprüft:** echte Grafikkarte, echtes Handy mit Bedienknöpfen, Klang mit Ohren, Nächte 4 und 5 von Hand, Stegosaurus an der Wand, mehr als zwei Spieler, Gastgeberwechsel mitten in einem echten Anlauf, Safari und Firefox.

**Merken:** Abstände immer an der Haut des Modells und an der Lage der Wand aus dem Spiel messen, nicht an Gelenken und angenommenen Orten. Ein eigener Prüfer hatte sich so um 1,25 m vertan. Beim Verlassen eines Raums erst das Speichern sperren, dann die Rolle ändern. Erst schreiben, dann auszahlen.

## Figur und Kleidung wählen

Weibliche Figur, drei Kleidungen für beide Figuren, Auswahl mit Vorschau. Drei unabhängige Prüfer (Bild, Spielgefühl, Technik) in vier Runden. Noten zuerst 6, 7 und 7, am Ende 8,5, 8,5 und 9, ohne Pflichtfund in der letzten Runde. Die kleinen Änderungen danach (Haar, Brauen, Schultergewichte, Rückweg nach Verbindungsende) hat kein Prüfer mehr gesehen.

**Behoben, schwer:** Einladungslinks (`?raum=`) ließen das Spiel seit `05ea6ff` nicht mehr starten, weil die Lobby vor ihren Daten aufging. Test: `tools/redteam/einladung.js`.

**Behoben, mittel:** Schnelles Klicken überschritt die Begrenzung für `lk`, Mitspieler behielten die falsche Figur. Anprobierte Figuren blieben im Speicher, bei allen sechs rund 330 MB. Fehlte ein Modell der Frau, erschien der Mann. Ohne WebGL2 färbte die Hautwahl auch Waffen. Am Haarband der Forscherin hing ein langer Keil. Auf kleinen Handys lagen Knöpfe unter dem Rand.

**Behoben, gering:** Wer die Auswahl ohne Klick schloss, hatte nichts gespeichert. Der Ausgleich der Körpergröße im Duell stimmte, aber Fußspitzen waren bei beiden nicht zu treffen. Wer ständig Kleidung wechselte, ließ sie bei anderen jedes Mal neu laden.

**Sicherheit:** kein `eval`, kein neues fremdes `innerHTML`. Neue Meldung `lk` mit einer Zahl und einer Rückfrage, geprüft auf ganze Zahl im gültigen Bereich, sonst gilt das alte Aussehen nach Teamfarbe. Begrenzt auf zwei je Sekunde mit Vorrat zwölf. Die Zahl im Browserspeicher gilt als fremd, Test: `tools/redteam/figur.js`.

**Bleibt so:** Das erste Laden einer Kleidung hält das Bild bis etwa 0,2 s an. Auf 12 m und weiter ist die Teamfarbe schwach, dort hilft das Namensschild. Bei 640 mal 360 muss man in der Auswahl rollen. Nach 5 s in der Auswahl ist man im Mehrspieler verwundbar, wie in der Pause.

**Nicht geprüft:** echte Grafikkarte, echtes Handy und echter Controller, Safari und Firefox, vier echte Mitspieler, Gastgeberwechsel mit drei Spielern, Flugsaurier mit der Frau, eigener Schatten nach einem Wechsel, Zielen mit gewählter Haut.

**Merken:** Runde Abschlüsse aus `tube` richten sich nach dem Radius, also erst in echter Größe bauen und dann verzerren. Nach jedem Bau die längste Kante je Bauteil prüfen. Eine Farbe im Shader nie allein am Materialwert festmachen, andere Waffen benutzen denselben. Was Speicher freigibt, braucht eine Wartezeit.

## Neue Kleidung: Winter, Wüste, Schatten, Schuppen

Drei unabhängige Prüfer (Bild, Spielgefühl, Technik) in vier Runden. Noten: 6, 6,5 und 8, dann 7,5, 7,5 und 8, dann 8, 8 und 9. In der vierten Runde 8, 5 und 6 wegen eines Fehlers, der erst mit der dritten Korrektur hineinkam. Mit der Behebung nennen die Prüfer 8,5, 8,5 und 9. Diese Behebung ist nachgemessen und angesehen, aber nicht erneut benotet.

**Behoben, schwer:** Beim Umziehen brach das Zeichnen ab, bis die neue Kleidung geladen war, auch bei allen Mitspielern (Runde 4, eigener Fehler aus Runde 3). `node tools/redteam/figur.js` liefert die Datei nun verspätet aus und hält das fest. Knöpfe im Handymenü lagen außerhalb des Bildes.

**Behoben, mittel:** Der Rock ging beim Reiten durch Schenkel und Sattel. Im Wüstentuch stand am Rücken ein Loch. Der Kragen riss im Lauf zu Zacken, die Brosche bog sich wie Gummi. Die Stofffarbe färbte Pelz und Schnee. Der Schnee sah aus wie Kuhfell. Innenseiten von Schuppen und Rock leuchteten hellgrau. Mitspieler standen ohne Kleidung da, solange die neue lud. Speicher der getragenen Kleidung konnte frei werden.

**Sicherheit:** kein neues `innerHTML` mit fremden Daten, kein `eval`, kein neuer Netzzugriff. Die Wahl eines Mitspielers kommt als eine Zahl an, alles außerhalb von 0 bis 3239 wird verworfen. Ein älterer Stand des Spiels zeigt die neuen Kleidungen als Figur in Teamfarbe.

**Bleibt so:** Schatten fällt am Tag mehr auf als in der Nacht. Streifschüsse nur durch Stoff zählen nicht als Treffer und zeigen nichts. Eine neue Kleidung hält das Bild beim ersten Mal etwa 0,2 s an. Die Ein-Datei-Fassung mit allen 14 Figuren ist gut 100 MB groß.

**Nicht geprüft:** echte Grafikkarte, echtes Handy, Safari und Firefox, Qualität HOCH, ein ganzes Duell mit den neuen Kleidungen, Reiten in einer echten Mehrspielerrunde. Reiten und Fliegen nur auf Standbildern.

**Merken:** In einer Kette aus `&&` ist der letzte Wert das Ergebnis, ein Vergleich am Ende liefert `true` statt des Objekts. Nachladen immer mit künstlich langsamer Datei prüfen. Stoffgewichte über den Ort glätten, Metall bekommt für alle Punkte dieselben. Auch nach der letzten Korrektur noch einmal prüfen lassen.

## Stoff bewegt sich

Drei unabhängige Prüfer (Bild, Spielgefühl, Technik) in vier Runden. Noten: 6,5, 7 und 8, dann 7,5, 8,5 und 9, dann 8, 8,5 und 9, zuletzt 8,5, 9 und 9 ohne Pflichtfund. Danach kamen nur noch stärkeres Flattern im Sturm und etwas weniger Wind auf dem Triceratops dazu, das hat niemand mehr benotet.

**Behoben, schwer:** Der Umhang stand im Lauf wie ein Brett am Anschlag. Gehobene Schenkel steckten in Rock und Mantel. Eine Gürteltasche stach durch den Umhang.

**Behoben, mittel:** Beim schnellen Umdrehen sprang der Stoff in einem Bild. Beim Seitwechsel blähte sich der Umhang zum Sack. Der Schuppenrock klappte waagerecht auf. Dünner Stoff warf gezackte Schatten auf sich selbst. Auf dem Triceratops steckte der Umhang im Sattelbügel. Ein ungültiger Wert hätte den Stoff dauerhaft zerstört.

**Sicherheit:** Der Stoff wird auf jedem Gerät selbst gerechnet, über das Netz kommt nichts Neues. Kein `innerHTML`, kein `eval`.

**Bleibt so:** Der Stoff kennt Körper und Schenkel, aber nicht Waffe, Sattel und Wände. Bei 20 Bildern je Sekunde weicht er im Sprint bis 10 cm von 60 Bildern ab. Der Stoff zählt im Duell nicht als Treffer.

**Nicht geprüft:** echte Grafikkarte, echtes Handy, Safari und Firefox, Qualität HOCH, Stegosaurus, ein ganzes Duell. Bewegung nur als Bildfolge und in Zahlen, nicht als flüssiger Film.

**Merken:** Wind auf Stoff wirkt nur quer zur Fläche, sonst klebt alles am Anschlag. Grenzen als Feder bauen, nicht als Kante. Vor dem Körper in zwei Richtungen sperren (nach vorn und zur Seite), eine Ebene reicht nicht.

## Schlussprüfung der Browser-Version

Alle 14 Missionen wurden von einem automatischen Spieler ganz durchgespielt, vom Start bis zum Ergebnis: die Kampagne am Stück auf Leicht, Normal und Schwer, dazu alle Missionen zu zweit über den echten Spielserver.

**Behoben, schwer:** Auf Geräten ohne WebGL2 startete das Spiel seit den neuen Stoffmustern nicht mehr (Shaderfehler bei `sampler2DArray`). Dort gelten jetzt wieder die gerechneten Stoffe. Der Fehler fiel nur auf, weil der Start mit abgeschaltetem WebGL2 eigens geprüft wurde.

**Behoben, mittel:** In den langen Wegen standen Felsen so eng, dass das Triceratops dazwischen hängen blieb. Von zwei Felsen mit weniger als 3,2 m Lücke bleibt dort jetzt nur einer. Der Reittest besteht 9 von 9 Läufen, vorher fiel er in bis zu 3 von 8 durch.

**Behoben, gering:** Fiel der Generator, stand auf dem Endbild „Gestorben an der Umgebung“. Jetzt steht dort, was verloren ging und was hilft, auch für Bergungsraupe und Höhle. In schmalen Fenstern lag die Leiste in der Mitte unter dem linken Feld.

**Gemessen:** Gegenüber dem Stand vor den neuen Modellen (`b218b72`) am Telefonprofil gleich viele Dreiecke, 187 statt 161 MB Texturen, 58 statt 50 MB Daten bis zur ersten Mission. Auf Mittel am Rechner 335 statt 246 Zeichenaufrufe und 403 statt 275 MB Texturen. Über alle 14 Missionen hintereinander wächst der Speicher nicht weiter.

**Bleibt so:** Der automatische Spieler zielt besser als ein Mensch und kennt den Weg. Er zeigt, dass jede Mission zu schaffen ist, nicht wie schwer sie sich anfühlt.

**Nicht geprüft:** Bildrate auf echten Geräten, echtes Handy, Steam Deck und Controller, Safari und Firefox, Klang mit Ohren.
