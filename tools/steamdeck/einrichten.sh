#!/usr/bin/env bash
# Richtet TUROKRIEGER auf dem Steam Deck ein (im Desktopmodus starten).
#   bash einrichten.sh                      nimmt turokkrieger.html aus demselben Ordner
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
  [ -f "$HIER/turokkrieger.html" ] || { echo "turokkrieger.html muss neben diesem Skript liegen."; exit 1; }
  [ "$HIER" = "$ZIEL" ] || cp "$HIER/turokkrieger.html" "$ZIEL/turokkrieger.html"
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
  --no-first-run --no-default-browser-check --autoplay-policy=no-user-gesture-required "$SEITE"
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
