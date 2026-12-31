#!/usr/bin/env bash
#
# Ersteinrichtung auf dem Server: .env anlegen, Umgebung erkennen, starten.
#
#   ./scripts/setup.sh                       # fragt nach der Domain
#   ./scripts/setup.sh dino.meine-domain.de # Domain direkt
#   ./scripts/setup.sh --pruefen             # nur anzeigen, was erkannt wird
#
# Eine vorhandene .env bleibt unverändert.
set -euo pipefail
cd "$(dirname "$0")/.."

DRY=false
DOMAIN_ARG=""
for arg in "$@"; do
  case "$arg" in
    --pruefen|--dry-run) DRY=true ;;
    -h|--help) sed -n '2,9p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    -*) echo "Unbekannte Option: $arg" >&2; exit 1 ;;
    *) DOMAIN_ARG="$arg" ;;
  esac
done
red()   { printf '\033[31m%s\033[0m\n' "$*"; }
green() { printf '\033[32m%s\033[0m\n' "$*"; }
step()  { printf '\n\033[1m==> %s\033[0m\n' "$*"; }

step "Voraussetzungen"
command -v docker >/dev/null 2>&1 || { red "Fehlt: docker"; exit 1; }
docker compose version >/dev/null 2>&1 || { red "'docker compose' (v2) fehlt."; exit 1; }
docker info >/dev/null 2>&1 || { red "Docker antwortet nicht (läuft der Dienst, darf dieser Benutzer?)."; exit 1; }
green "docker und docker compose sind da"

step "Reverse Proxy erkennen"
TRAEFIK_ENABLE=false; TRAEFIK_NETWORK=turoknet; TRAEFIK_NETWORK_EXTERNAL=false
TRAEFIK_ENTRYPOINT=websecure; TRAEFIK_CERTRESOLVER=letsencrypt
TRAEFIK_CONTAINER="$(docker ps --format '{{.Names}} {{.Image}}' | awk '/traefik/ {print $1; exit}')"
if [ -n "$TRAEFIK_CONTAINER" ]; then
  TRAEFIK_ENABLE=true
  NET="$(docker inspect -f '{{range $k, $v := .NetworkSettings.Networks}}{{$k}} {{end}}' "$TRAEFIK_CONTAINER" | awk '{print $1}')"
  # Im Host-Netz erreicht Traefik jedes Docker-Netz direkt, das Spiel bleibt dann im eigenen.
  if [ -n "$NET" ] && [ "$NET" != "host" ]; then TRAEFIK_NETWORK="$NET"; TRAEFIK_NETWORK_EXTERNAL=true; fi
  ARGS="$(docker inspect -f '{{range .Args}}{{println .}}{{end}}' "$TRAEFIK_CONTAINER")"
  EP="$(printf '%s\n' "$ARGS" | sed -n 's/^--entry[pP]oints\.\([^.]*\)\.address=.*:443.*/\1/p' | head -n 1)"
  CR="$(printf '%s\n' "$ARGS" | sed -n 's/^--certificates[rR]esolvers\.\([^.]*\)\..*/\1/p' | head -n 1)"
  [ -n "$EP" ] && TRAEFIK_ENTRYPOINT="$EP"
  [ -n "$CR" ] && TRAEFIK_CERTRESOLVER="$CR"
  green "Traefik gefunden ($TRAEFIK_CONTAINER, Netz $TRAEFIK_NETWORK, Einstieg $TRAEFIK_ENTRYPOINT, Zertifikate $TRAEFIK_CERTRESOLVER)"
else
  green "Kein Traefik, Caddy wird mitgestartet und holt das Zertifikat"
  if (ss -ltnH 2>/dev/null || true) | awk '{print $4}' | grep -qE '[:.](80|443)$'; then
    red "Achtung: Port 80 oder 443 ist schon belegt. Caddy kann dann nicht starten, bitte zuerst klären, was dort läuft."
  fi
fi

step "Lokaler Port"
port_used() { (ss -ltnH 2>/dev/null || netstat -ltn 2>/dev/null) | awk '{print $4}' | grep -qE "[:.]$1\$"; }
APP_LOCAL_PORT=3000
while port_used "$APP_LOCAL_PORT"; do APP_LOCAL_PORT=$((APP_LOCAL_PORT + 100)); done
green "127.0.0.1:$APP_LOCAL_PORT"
$DRY && exit 0

step ".env"
if [ -f .env ]; then
  green ".env ist schon da und bleibt unverändert"
else
  DOMAIN="$DOMAIN_ARG"
  if [ -z "$DOMAIN" ]; then read -r -p "Domain (z. B. dino.meine-domain.de): " DOMAIN; fi
  DOMAIN="${DOMAIN#https://}"; DOMAIN="${DOMAIN%/}"
  [[ "$DOMAIN" =~ ^[A-Za-z0-9.-]+\.[A-Za-z]{2,}$ ]] || { red "Das ist keine Domain: '$DOMAIN'"; exit 1; }
  sed -e "s|^DOMAIN=.*|DOMAIN=$DOMAIN|" \
      -e "s|^TRAEFIK_ENABLE=.*|TRAEFIK_ENABLE=$TRAEFIK_ENABLE|" \
      -e "s|^TRAEFIK_NETWORK=.*|TRAEFIK_NETWORK=$TRAEFIK_NETWORK|" \
      -e "s|^TRAEFIK_NETWORK_EXTERNAL=.*|TRAEFIK_NETWORK_EXTERNAL=$TRAEFIK_NETWORK_EXTERNAL|" \
      -e "s|^TRAEFIK_ENTRYPOINT=.*|TRAEFIK_ENTRYPOINT=$TRAEFIK_ENTRYPOINT|" \
      -e "s|^TRAEFIK_CERTRESOLVER=.*|TRAEFIK_CERTRESOLVER=$TRAEFIK_CERTRESOLVER|" \
      -e "s|^APP_LOCAL_PORT=.*|APP_LOCAL_PORT=$APP_LOCAL_PORT|" \
      .env.production.example > .env
  chmod 600 .env
  green ".env angelegt"
fi
exec ./scripts/deploy.sh --ohne-pull
