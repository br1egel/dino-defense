# syntax=docker/dockerfile:1
# Ohne Datenbank und ohne Build der Oberfläche:
# Das Spiel ist eine fertige index.html mit einem Ordner assets/.
ARG NODE_IMAGE=node:22-slim

# ---------- Stufe 1: Abhängigkeiten ----------
FROM ${NODE_IMAGE} AS deps
WORKDIR /app/server
COPY server/package.json server/package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# ---------- Stufe 2: laufen ----------
FROM ${NODE_IMAGE} AS runtime
LABEL app=turokkrieger
WORKDIR /app
ENV NODE_ENV=production GAME_DIR=/app/game PORT=3000
COPY --from=deps /app/server/node_modules ./server/node_modules
COPY server/package.json server/index.js ./server/
COPY index.html ./game/
COPY assets ./game/assets

# Ganz unten: Ein neuer Commit soll nicht alles davor neu bauen.
ARG BUILD_COMMIT=""
ARG BUILD_TIME=""
ENV BUILD_COMMIT=${BUILD_COMMIT} BUILD_TIME=${BUILD_TIME}

USER node
EXPOSE 3000
# In der Startphase alle 2 Sekunden: Traefik leitet erst weiter, wenn der Container gesund ist
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --start-interval=2s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/api/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"]
CMD ["node", "server/index.js"]
