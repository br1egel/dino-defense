# Betrieb auf dem eigenen Server

Repo auf den Server klonen, dort bauen, Traefik oder Caddy davor. Gebraucht werden Git, Docker mit `docker compose` (v2) und eine Domain. Es gibt keine Datenbank und keine Geheimnisse. In der `.env` stehen nur Domain und Einstellungen.

## Erstinstallation

1. **Domain:** A-Record, z. B. `dino.deine-domain.de`, auf die IP des Servers.
2. **Klonen und einrichten:** Das Repo ist öffentlich, es braucht keinen Schlüssel.
   ```bash
   git clone https://github.com/Mitchel85/dino-defense.git /docker/dino-defense
   cd /docker/dino-defense
   ./scripts/setup.sh --pruefen             # zeigt nur, was erkannt wird
   ./scripts/setup.sh dino.deine-domain.de  # legt .env an, baut und startet
   ```
   Für einen anderen Zweig oder einen Fork: `git clone -b <zweig> <adresse> /docker/dino-defense`.

`setup.sh` erkennt einen laufenden Traefik samt Netz, Einstieg und Zertifikatsname. Ohne Traefik startet Caddy mit und holt das Zertifikat selbst. Eine vorhandene `.env` bleibt unverändert. Container und Image heißen weiterhin `turokkrieger`.

## Aktualisieren

```bash
./scripts/deploy.sh
```

Holt den neuen Stand, baut, startet und wartet, bis der Dienst gesund ist. Laufende Runden brechen kurz ab, die Browser verbinden sich von selbst wieder. Startet der neue Stand nicht, holt das Skript den vorigen zurück.

**Von Hand zurück auf den vorigen Stand:** `docker tag turokkrieger:previous turokkrieger:latest && docker compose up -d --no-build` (mit Caddy zusätzlich `--profile caddy`).

## Nachsehen

```bash
docker compose ps
docker compose logs --tail=100 app
curl -s http://127.0.0.1:3000/api/health   # Port steht als APP_LOCAL_PORT in der .env
```

## Einstellungen (`.env`)

| Name | Vorgabe | Bedeutung |
|---|---|---|
| `DOMAIN` | | Adresse des Spiels |
| `MAX_PLAYERS` | 4 | Spieler je Raum, 2 bis 6 |
| `MAX_ROOMS` | 50 | Räume gleichzeitig |
| `MAX_PER_IP` | 12 | Verbindungen je Internetanschluss |
| `ALLOWED_ORIGINS` | leer | weitere Adressen, von denen aus gespielt werden darf, mit Komma getrennt |

## Was auf dem Server läuft

Nur ein kleiner Node-Prozess. Er liefert die Spieldateien aus und reicht Nachrichten zwischen den Browsern eines Raums weiter. Dinos, Physik und Grafik rechnet der Browser, die Welt der des Gastgebers. Räume liegen nur im Speicher und verschwinden, wenn alle weg sind.

Der Container läuft ohne Root, mit schreibgeschütztem Dateisystem und ohne besondere Rechte, und ist von außen nur über den Reverse Proxy erreichbar.
