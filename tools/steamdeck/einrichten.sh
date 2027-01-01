#!/usr/bin/env bash
# Richtet TUROKRIEGER auf dem Steam Deck ein (im Desktopmodus starten).
#   bash einrichten.sh                      nimmt turokkrieger.html aus demselben Ordner oder setzt es aus den Teilen zusammen
#   bash einrichten.sh https://mein-server  öffnet stattdessen den eigenen Spielserver (für den Mehrspieler)
set -euo pipefail
APP=com.google.Chrome
ZIEL="$HOME/Games/turokkrieger"
HIER="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ADRESSE="${1:-}"

command -v flatpak >/dev/null || { echo "flatpak fehlt. Dieses Skript ist für SteamOS gedacht."; exit 1; }
mkdir -p "$ZIEL" "$HOME/.local/share/applications"
if [ -n "$ADRESSE" ]; then
  [[ "$ADRESSE" =~ ^https?://[A-Za-z0-9._:/-]+$ ]] || { echo "Das ist keine gültige Adresse: $ADRESSE"; exit 1; }
  SEITE="${ADRESSE%/}/?deck=1"
else
  if [ -f "$HIER/teile.txt" ] && ! [ "$HIER/turokkrieger.html" -nt "$HIER/teile.txt" ]; then   # Lieferung in mehreren ZIP-Dateien
    SUMME=""; FEHLT=0; TEILE=()
    while read -r PRUEF NAME; do
      if [ "$NAME" = turokkrieger.html ]; then SUMME="$PRUEF"; continue; fi
      DATEI="" VORHANDEN=0; NR="${NAME##*teil}"
      while IFS= read -r KANDIDAT; do   # auch wenn eine ZIP in einem eigenen Ordner daneben entpackt wurde
        VORHANDEN=1
        if [ "$(sha256sum < "$KANDIDAT" | cut -d' ' -f1)" = "$PRUEF" ]; then DATEI="$KANDIDAT"; break; fi
      done < <(ls "$HIER/$NAME" 2>/dev/null || true; find "$HIER/.." -maxdepth 3 -name "$NAME" 2>/dev/null)
      if [ -n "$DATEI" ]; then TEILE+=("$DATEI"); continue; fi
      FEHLT=1
      if [ "$VORHANDEN" = 1 ]; then echo "Teil $NR ist beschädigt oder stammt aus einer anderen Lieferung. Bitte turokkrieger-steamdeck-teil$NR.zip neu laden und entpacken."
      else echo "Teil $NR fehlt. Bitte turokkrieger-steamdeck-teil$NR.zip laden und in denselben Ordner entpacken."; fi
    done < "$HIER/teile.txt"
    [ "$FEHLT" = 0 ] || exit 1
    echo "Alle ${#TEILE[@]} Teile sind da, das Spiel wird zusammengesetzt ..."
    cat "${TEILE[@]}" > "$ZIEL/turokkrieger.neu"
    [ "$(sha256sum < "$ZIEL/turokkrieger.neu" | cut -d' ' -f1)" = "$SUMME" ] || { rm -f "$ZIEL/turokkrieger.neu"; echo "Das Zusammensetzen ist fehlgeschlagen. Ist noch genug Platz frei?"; exit 1; }
    mv "$ZIEL/turokkrieger.neu" "$ZIEL/turokkrieger.html"
  elif [ -f "$HIER/turokkrieger.html" ]; then
    [ "$HIER" = "$ZIEL" ] || cp "$HIER/turokkrieger.html" "$ZIEL/turokkrieger.html"
  else
    echo "Es fehlt turokkrieger.html oder teile.txt (aus turokkrieger-steamdeck-teil1.zip) neben diesem Skript."; exit 1
  fi
  SEITE="file://$ZIEL/turokkrieger.html?deck=1"
fi

if ! flatpak info "$APP" >/dev/null 2>&1; then
  echo "Chrome wird installiert ..."
  flatpak remote-add --user --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo
  flatpak install --user -y flathub "$APP"
fi
# Ohne /run/udev sieht Chrome den Controller nicht
flatpak override --user --filesystem=/run/udev:ro --filesystem="$ZIEL":ro "$APP"

# Eigenes Profil: Spielstand bleibt getrennt, und die Schalter gelten auch, wenn Chrome sonst schon läuft
cat > "$ZIEL/start.sh" <<START
#!/usr/bin/env bash
exec flatpak run $APP --user-data-dir="\$HOME/.var/app/$APP/turokkrieger" --kiosk --window-size=1280,800 \\
  --no-first-run --no-default-browser-check --lang=de --disable-features=Translate,TranslateUI --autoplay-policy=no-user-gesture-required "$SEITE"
START
chmod +x "$ZIEL/start.sh"

EINTRAG="$HOME/.local/share/applications/turokkrieger.desktop"
cat > "$EINTRAG" <<DESKTOP
[Desktop Entry]
Type=Application
Name=TUROKRIEGER
Exec="$ZIEL/start.sh"
Icon=applications-games
Categories=Game;
DESKTOP
chmod +x "$EINTRAG"

if command -v steamos-add-to-steam >/dev/null && steamos-add-to-steam "$EINTRAG"; then
  echo "Fertig. TUROKRIEGER steht in der Steam-Bibliothek unter Nicht-Steam."
else
  echo "Fertig. Jetzt im Startmenü unter Spiele TUROKRIEGER suchen, rechts anklicken und \"Zu Steam hinzufügen\" wählen."
fi
echo "Im Spielmodus beim Spiel auf das Controller-Symbol gehen und die Vorlage \"Gamepad mit Maus-Trackpad\" wählen."
