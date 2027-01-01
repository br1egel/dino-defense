#!/usr/bin/env bash
# Aktualisieren auf dem Server: neuen Stand holen, bauen, starten, auf "healthy" warten.
#   ./scripts/deploy.sh               # --ohne-pull baut den Stand, der gerade da ist
# Laufende Runden brechen dabei kurz ab; die Browser verbinden sich von selbst wieder.
set -euo pipefail
cd "$(dirname "$0")/.."
[ -f .env ] || { echo "Die .env fehlt. Erst einrichten: ./scripts/setup.sh"; exit 1; }

if [ "${1:-}" != "--ohne-pull" ]; then
  echo "==> Neuen Stand holen"
  git pull --ff-only
fi

# .dockerignore schließt .git aus, daher wird der Commit hier gelesen.
BUILD_COMMIT="$(git describe --always --dirty --abbrev=8 2>/dev/null || true)"
BUILD_TIME="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
export BUILD_COMMIT BUILD_TIME
echo "    ${BUILD_COMMIT:-unbekannt} um ${BUILD_TIME}"

compose() { if grep -qE '^TRAEFIK_ENABLE=false' .env; then docker compose --profile caddy "$@"; else docker compose "$@"; fi; }

state() { docker inspect --format '{{.State.Health.Status}}' turokkrieger 2>/dev/null || echo unknown; }
wait_healthy() { for _ in $(seq 1 30); do [ "$(state)" = "healthy" ] && return 0; sleep 2; done; return 1; }

# Als Rückweg gilt nur ein Stand, der gerade nachweislich läuft.
BACK=false
if [ "$(state)" = "healthy" ]; then
  IMAGE="$(docker inspect --format '{{.Image}}' turokkrieger)"
  docker tag "$IMAGE" turokkrieger:running
  # "previous" ist für den Rückweg von Hand. Ein zweiter Lauf mit demselben Commit darf ihn nicht überschreiben.
  RUNNING="$(docker inspect --format '{{range .Config.Env}}{{println .}}{{end}}' turokkrieger | sed -n 's/^BUILD_COMMIT=//p')"
  if [ -z "$RUNNING" ] || [ "$RUNNING" != "$BUILD_COMMIT" ]; then docker tag "$IMAGE" turokkrieger:previous; fi
  BACK=true
fi

echo "==> Bauen"
compose build --pull   # mit frischem Grundimage; scheitert der Bau, läuft der bisherige Stand einfach weiter

echo "==> Starten und auf den Gesundheitscheck warten"
if ! compose up -d --no-build || ! wait_healthy; then
  echo "!!! Der neue Stand läuft nicht (Stand: $(state)). Protokoll:" >&2
  docker compose logs --tail=40 app >&2 || true
  if $BACK; then
    echo "==> Zurück auf den vorigen Stand" >&2
    docker tag turokkrieger:running turokkrieger:latest
    compose up -d --no-build || true
    if wait_healthy; then echo "Der vorige Stand läuft wieder." >&2; else echo "Auch der vorige Stand läuft nicht." >&2; fi
  fi
  exit 1
fi
# Git ersetzt die Datei, der laufende Caddy sieht dann noch die alte
if grep -qE '^TRAEFIK_ENABLE=false' .env && ! compose exec -T caddy cat /etc/caddy/Caddyfile 2>/dev/null | cmp -s - Caddyfile; then
  echo "==> Caddyfile geändert, Caddy neu starten"
  compose up -d --no-build --no-deps --force-recreate caddy
fi
# Nur eigene, nicht mehr benutzte Images entfernen
docker image prune -f --filter label=app=turokkrieger >/dev/null
echo "Läuft: https://$(sed -n 's/^DOMAIN=//p' .env)"
