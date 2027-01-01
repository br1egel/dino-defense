// Spielserver: liefert die Dateien des Spiels aus und reicht Nachrichten zwischen Mitspielern weiter.
// Das Spiel selbst rechnet im Browser des Gastgebers. Es gibt keine Datenbank und keine Konten;
// Räume leben nur im Speicher und verschwinden, sobald niemand mehr darin ist.
//
// Browser -> Server: zuerst {v, name, code, again}, danach Listen von [ziel, art, ...werte]
//   ziel 0 = alle anderen, -1 = Gastgeber, sonst Nummer des Mitspielers
// Server -> Browser: Listen von [absender, art, ...werte], Absender 0 ist der Server
"use strict";
const http = require("node:http"), fs = require("node:fs"), path = require("node:path"), zlib = require("node:zlib"), crypto = require("node:crypto");
const { WebSocketServer } = require("ws");

const PROTO = 1;
const num = (v, d, lo, hi) => { const n = Number(v); return Number.isFinite(n) && v !== "" && v !== undefined ? Math.min(hi, Math.max(lo, Math.floor(n))) : d; };
// Was nur der Gastgeber sagen darf (Welt, Tiere, Schaden an Mitspielern)
const HOST_ONLY = new Set(["mis", "s", "l", "dh", "die", "cut", "wd", "ep", "ss", "mx", "hu", "pg", "cg", "sd", "bn", "rw", "done", "end", "md", "win", "idle", "f", "crown"]);
// Stände, die der nächste ohnehin ersetzt: bekommt ein langsamer Empfänger nicht nachgeliefert
const STATES = new Set(["s", "l", "p"]), BACKLOG = 64 * 1024, TOO_SLOW = 1e6;
const HOST_SILENT = 8000, IDLE_ROOM = 30 * 60e3, ROOMS_PER_IP = 6, REMEMBER = 10 * 60e3;
// Was Gäste auslösen, darf einen langsamen Empfänger nie so weit stauen, dass er als zu langsam gilt und hinausfliegt
const GUEST_BACKLOG = 256 * 1024, HOST_BUDGET = [2e6, 200], GUEST_BUDGET = [6e5, 60]; // Vorrat in Byte, Byte je Millisekunde
const MISSES = 20, MISS_TIME = 60e3; // so viele falsche Raumcodes je Anschluss und Minute
// Ein Anschluss hat bei IPv6 ein ganzes /64-Netz: Nur die ersten vier Gruppen zählen
const subnet = ip => {
  const v4 = /^(?:::ffff:)?(\d+\.\d+\.\d+\.\d+)$/i.exec(ip); if (v4) return v4[1]; if (!ip.includes(":")) return ip;
  const [a, b] = ip.toLowerCase().split("%")[0].split("::"), head = a ? a.split(":") : [], tail = b ? b.split(":") : [];
  const all = b === undefined ? head : [...head, ...Array(Math.max(0, 8 - head.length - tail.length)).fill("0"), ...tail];
  return all.slice(0, 4).map(g => g.replace(/^0+(?=.)/, "")).join(":") + "::/64";
};
// Nur Zahlen, kurze Texte und flache Listen kommen weiter. Alles andere könnte den Server oder einen Browser lahmlegen.
const sane = (v, depth) => {
  if (typeof v === "number") return Math.abs(v) <= 1e7; if (typeof v === "string") return v.length <= 300; if (v === null || typeof v === "boolean") return true;
  if (depth > 6) return false; for (const k in v) if (k.length > 20 || !sane(v[k], depth + 1)) return false; return true;
};
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // ohne I, O, 0, 1
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".md": "text/plain; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".glb": "model/gltf-binary" };

function loadFiles(root) {
  const files = new Map();
  const add = (url, file) => {
    const raw = fs.readFileSync(file), ext = path.extname(file);
    const gz = /\.(html|js|md)$/.test(ext) ? zlib.gzipSync(raw, { level: 6 }) : null;
    files.set(url, { raw, gz, type: TYPES[ext] || "application/octet-stream", etag: '"' + crypto.createHash("sha256").update(raw).digest("base64url").slice(0, 22) + '"' });
  };
  add("/", path.join(root, "index.html")); files.set("/index.html", files.get("/"));
  const dir = path.join(root, "assets");
  if (fs.existsSync(dir)) for (const n of fs.readdirSync(dir)) if (TYPES[path.extname(n)]) add("/assets/" + n, path.join(dir, n));
  return files;
}

function createServer(opt = {}) {
  const env = opt.env || process.env;
  const MAX_PLAYERS = num(env.MAX_PLAYERS, 4, 2, 6), MAX_ROOMS = num(env.MAX_ROOMS, 50, 1, 1000), PER_IP = num(env.MAX_PER_IP, 12, 1, 1000);
  const ORIGINS = String(env.ALLOWED_ORIGINS || "").split(",").map(s => s.trim()).filter(Boolean);
  const files = loadFiles(opt.root || env.GAME_DIR || path.join(__dirname, "..")), rooms = new Map(), perIp = new Map(), misses = new Map();
  const build = { commit: env.BUILD_COMMIT || "unknown", time: env.BUILD_TIME || "unknown" };

  const server = http.createServer((req, res) => {
    res.setHeader("X-Content-Type-Options", "nosniff"); res.setHeader("Referrer-Policy", "no-referrer"); res.setHeader("X-Frame-Options", "SAMEORIGIN");
    let p; try { p = decodeURIComponent(new URL(req.url, "http://x").pathname); } catch { res.writeHead(400).end(); return; }
    if (req.method !== "GET" && req.method !== "HEAD") { res.writeHead(405).end(); return; }
    if (p === "/api/health") {
      let players = 0; for (const r of rooms.values()) players += r.players.size;
      res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" }).end(JSON.stringify({ ok: true, game: "turokkrieger", rooms: rooms.size, players, build })); return;
    }
    const f = files.get(p); if (!f) { res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Nicht gefunden"); return; }
    // no-cache = immer kurz nachfragen; unverändert kostet das dank ETag nur eine leere Antwort
    const h = { "Content-Type": f.type, "Cache-Control": "no-cache", ETag: f.etag, Vary: "Accept-Encoding" };
    if (f.type.startsWith("text/html")) h["Content-Security-Policy"] = "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self' data: blob: ws: wss:; worker-src blob:; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'";
    if (req.headers["if-none-match"] === f.etag) { res.writeHead(304, h).end(); return; }
    const gz = f.gz && /\bgzip\b/.test(req.headers["accept-encoding"] || ""), body = gz ? f.gz : f.raw; if (gz) h["Content-Encoding"] = "gzip";
    h["Content-Length"] = body.length; res.writeHead(200, h); res.end(req.method === "HEAD" ? undefined : body);
  });

  const wss = new WebSocketServer({ noServer: true, maxPayload: 512 * 1024, perMessageDeflate: false });
  const ipOf = req => { const f = String(req.headers["x-forwarded-for"] || "").split(",").pop().trim(); return subnet(f || req.socket.remoteAddress || "?"); };
  const missed = ip => { const now = Date.now(), m = misses.get(ip); if (m && now - m.t < MISS_TIME) m.n++; else misses.set(ip, { n: 1, t: now }); };
  server.on("upgrade", (req, sock, head) => {
    const deny = c => { sock.end(`HTTP/1.1 ${c}\r\nConnection: close\r\n\r\n`); sock.destroySoon(); };
    sock.on("error", () => sock.destroy());
    if (String(req.url).split("?")[0] !== "/ws") return deny("404 Not Found");
    let host = ""; try { host = new URL(req.headers.origin).host; } catch { return deny("403 Forbidden"); }
    if (host !== req.headers.host && !ORIGINS.includes(req.headers.origin)) return deny("403 Forbidden");
    const ip = ipOf(req); if ((perIp.get(ip) || 0) >= PER_IP) return deny("429 Too Many Requests");
    const m = misses.get(ip); if (m && m.n >= MISSES && Date.now() - m.t < MISS_TIME) return deny("429 Too Many Requests");
    wss.handleUpgrade(req, sock, head, ws => { perIp.set(ip, (perIp.get(ip) || 0) + 1); ws.on("close", () => { const n = perIp.get(ip) - 1; if (n > 0) perIp.set(ip, n); else perIp.delete(ip); }); ws.ip = ip; wss.emit("connection", ws); });
  });

  const say = (p, ...events) => { if (p.ws.readyState === 1) p.ws.send(JSON.stringify(events)); };
  const newCode = () => { for (;;) { let c = ""; for (let i = 0; i < 5; i++) c += CODE_CHARS[crypto.randomInt(CODE_CHARS.length)]; if (!rooms.has(c)) return c; } };

  function join(ws, m) {
    const text = v => typeof v === "string" ? v : "", fail = t => { ws.send(JSON.stringify([[0, "err", t]])); ws.close(4000, "refused"); return null; };
    if (!m || typeof m !== "object" || m.v !== PROTO) return fail("Das Spiel wurde aktualisiert. Bitte lade die Seite neu.");
    const wish = text(m.name).replace(/[\p{C}\p{Zl}\p{Zp}]/gu, "").trim().slice(0, 16) || "Jäger";
    let code = text(m.code).toUpperCase(), room = rooms.get(code);
    if (code && !/^[A-Z0-9]{5}$/.test(code)) return fail("Diesen Raum gibt es nicht.");
    if (!room) {
      if (code) missed(ws.ip);
      if (code && !m.again) return fail("Diesen Raum gibt es nicht (mehr).");
      if (rooms.size >= MAX_ROOMS || [...rooms.values()].filter(q => q.ip === ws.ip).length >= ROOMS_PER_IP) return fail("Alle Räume sind belegt. Bitte versuch es später noch einmal.");
      code = code || newCode(); room = { code, players: new Map(), gone: new Map(), host: 0, next: 1, ip: ws.ip, live: false, heard: Date.now(), used: Date.now(), again: !!m.again }; rooms.set(code, room);
    }
    room.used = Date.now();
    const list = () => [...room.players.values()].map(o => [o.pid, o.name, o.col]), key = text(m.key);
    // Wer nur kurz weg war, bekommt seinen Platz zurück, auch wenn die alte Verbindung noch offen aussieht
    const old = key && [...room.players.values()].find(o => o.key === key);
    if (old) { const dead = old.ws; old.ws = ws; if (dead.readyState === 1) { dead.send(JSON.stringify([[0, "err", "Du spielst in einem anderen Fenster weiter."]])); dead.close(4001, "replaced"); } setTimeout(() => dead.terminate(), 1500).unref(); if (room.host === old.pid) room.heard = Date.now(); say(old, [0, "hello", old.pid, code, room.host, list(), old.key]); return old; }
    if (room.players.size >= MAX_PLAYERS) return fail("Der Raum ist voll.");
    const was = room.gone.get(key); room.gone.delete(key);
    // Nach einem Serverneustart kennt der Raum niemanden mehr: die alte Nummer gilt, solange sie frei ist
    const claim = !was && room.again && Number.isInteger(m.pid) && m.pid > 0 && m.pid < 1e6 && !room.players.has(m.pid) && ![...room.gone.values()].some(g => g.pid === m.pid) ? m.pid : 0;
    const pid = was ? was.pid : claim || room.next; room.next = Math.max(room.next, pid + 1);
    const names = new Set([...room.players.values()].map(o => o.name)); let name = wish; for (let i = 2; names.has(name); i++) name = wish.slice(0, 13) + " " + i;
    const used = new Set([...room.players.values()].map(p => p.col)); let col = 0; while (used.has(col)) col++;
    const p = { ws, pid, name, col, room, key: crypto.randomBytes(16).toString("base64url"), seen: Date.now(), plays: 0 }; room.players.set(p.pid, p); if (!room.host) room.host = p.pid;
    for (const o of room.players.values()) if (o !== p) say(o, [0, "in", p.pid, name, col]);
    say(p, [0, "hello", p.pid, code, room.host, list(), p.key]);
    return p;
  }
  function newHost(r, pid) { r.host = pid; r.heard = Date.now(); for (const o of r.players.values()) say(o, [0, "host", pid]); }
  function drop(p) {
    const r = p.room; if (r.players.get(p.pid) !== p) return; r.players.delete(p.pid);
    r.gone.set(p.key, { pid: p.pid, t: Date.now() }); if (r.gone.size > 50) r.gone.delete(r.gone.keys().next().value);
    if (!r.players.size) { rooms.delete(r.code); return; }
    for (const o of r.players.values()) say(o, [0, "out", p.pid]);
    if (r.host === p.pid) newHost(r, heir(r));
  }
  // der dienstälteste Spieler, von dem gerade noch etwas kam
  const heir = (r, not) => { const all = [...r.players.values()].filter(o => o.pid !== not).sort((a, b) => a.pid - b.pid), now = Date.now(); return (all.find(o => now - o.plays < 1500) || all.find(o => now - o.seen < 1500) || all.sort((a, b) => b.seen - a.seen)[0]).pid; };
  function relay(p, list) {
    const r = p.room, isHost = r.host === p.pid, box = new Map();
    for (const e of list) {
      if (!Array.isArray(e) || !Number.isInteger(e[0]) || typeof e[1] !== "string" || !sane(e, 0)) continue;
      if (HOST_ONLY.has(e[1]) && !isHost) continue;
      if (isHost) { if (e[1] === "s" || e[1] === "mis") { r.live = true; r.heard = r.used = Date.now(); } else if (e[1] === "done" || e[1] === "end" || e[1] === "win") r.live = false; }
      if (e[1] === "p") p.plays = p.seen;
      const to = e[0]; e[0] = p.pid;
      const put = o => { if (!o || o === p || (!isHost && o.ws.bufferedAmount > GUEST_BACKLOG) || (STATES.has(e[1]) && o.ws.bufferedAmount > BACKLOG)) return; let b = box.get(o); if (!b) box.set(o, b = []); b.push(e); };
      if (to === 0) for (const o of r.players.values()) put(o); else put(r.players.get(to === -1 ? r.host : to));
    }
    const cache = new Map(); // everybody usually gets the same list
    for (const [o, b] of box) {
      if (o.ws.readyState !== 1) continue;
      if (o.ws.bufferedAmount > TOO_SLOW) { o.ws.terminate(); continue; } // too slow to follow
      const k = b.length === list.length ? "all" : null; let s = k && cache.get(k); if (!s) { s = JSON.stringify(b); if (k) cache.set(k, s); } o.ws.send(s);
    }
  }

  wss.on("connection", ws => {
    let p = null, tokens = 600, bytes = HOST_BUDGET[0], last = Date.now(); ws.alive = true;
    const hello = setTimeout(() => { if (!p) ws.terminate(); }, 8000);
    ws.on("pong", () => { ws.alive = true; }); ws.on("error", () => ws.terminate());
    ws.on("close", () => { clearTimeout(hello); if (p && p.ws === ws) drop(p); });
    ws.on("message", (data, bin) => {
      const now = Date.now(), [store, rate] = p && p.room.host !== p.pid ? GUEST_BUDGET : HOST_BUDGET; tokens = Math.min(600, tokens + (now - last) * 0.1); bytes = Math.min(store, bytes + (now - last) * rate) - data.length; last = now; // je Sekunde 100 Nachrichten, mit Vorrat für einen Stau
      if (--tokens < 0 || bytes < 0 || bin) { ws.close(1008, "too much"); return; }
      ws.alive = true; let m; try { m = JSON.parse(data); } catch { ws.close(1007, "bad data"); return; }
      try {
        if (!p) { if (ws.refused) return; p = join(ws, m); ws.refused = !p; return; }
        if (p.ws !== ws) return; p.seen = now; if (Array.isArray(m) && m.length <= 3000) relay(p, m);
      } catch (e) { console.error("message failed:", String(e && e.message).slice(0, 200)); ws.close(1008, "bad data"); }
    });
  });
  const beat = setInterval(() => { for (const ws of wss.clients) { if (!ws.alive) { ws.terminate(); continue; } ws.alive = false; ws.ping(); } }, opt.pingMs || 10000); beat.unref();
  const silent = opt.hostSilentMs || HOST_SILENT;
  const watch = setInterval(() => {
    const now = Date.now(); for (const [ip, m] of misses) if (now - m.t >= MISS_TIME) misses.delete(ip);
    for (const r of rooms.values()) {
      for (const [k, g] of r.gone) if (now - g.t > REMEMBER) r.gone.delete(k);
      if (now - r.used > IDLE_ROOM) { for (const o of [...r.players.values()]) { say(o, [0, "err", "Der Raum wurde geschlossen, weil länger nichts los war."]); o.ws.close(4000, "idle"); } continue; }
      // Ein Handy mit gesperrtem Bildschirm antwortet noch auf Pings, rechnet aber keine Welt mehr
      if (r.live && r.players.size > 1 && now - r.heard > silent) { const next = heir(r, r.host); if (now - r.players.get(next).seen < silent / 2) newHost(r, next); }
      for (const o of r.players.values()) say(o, [0, "hb"]);
    }
  }, Math.min(2000, silent / 2)); watch.unref();
  server.stop = () => new Promise(done => { clearInterval(beat); clearInterval(watch); for (const ws of wss.clients) ws.close(1012, "restart"); setTimeout(() => { for (const ws of wss.clients) ws.terminate(); server.close(done); server.closeAllConnections(); }, 300); });
  return server;
}

module.exports = { createServer, subnet };
if (require.main === module) {
  const server = createServer(), port = num(process.env.PORT, 3000, 1, 65535);
  server.listen(port, () => console.log(`Turokkrieger listens on port ${port}`));
  for (const s of ["SIGTERM", "SIGINT"]) process.on(s, () => server.stop().then(() => process.exit(0)));
}
