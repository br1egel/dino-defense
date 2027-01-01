// ============================================================================
// MULTIPLAYER (co-op, or everybody against everybody). One browser, the "host", runs dinosaurs, waves and the world.
// Everybody runs their own movement and weapons and tells the host what they hit.
// The server (server/index.js) only passes messages on.
//   own    this client's own weapons are acting (guest: hits go to the host)
//   ghost  a teammate's effect is being replayed: looks only, no damage
//   apply  a guest carries out what the host decided
//   quiet  effects inside an explosion that is already being sent as a whole
// ============================================================================
const NET = (() => {
  const TITLE = document.title, PROTO = 1, NAME_KEY = "turokrieger_mp_name", COLORS = ["#7ef9d0", "#ffb74d", "#8ab4ff", "#ff8fc7", "#d4f26a", "#ffffff"];
  const RGB = COLORS.map(c => [1, 3, 5].map(i => Math.pow(parseInt(c.slice(i, i + 2), 16) / 255, 2.2)));
  const FRAGS = 10, RESPAWN_T = 4, PVP = 0.3; // versus: kills to win, seconds out, weapon damage against people
  const SHIELD_T = 5, NUKE_R = 34; // seconds a menu protects; reach of the bomb against people
  const REVIVE_T = 3, SELF_T = 30, REVIVE_R = 2.8, r2 = v => Math.round(v * 100) / 100, r3 = v => Math.round(v * 1000) / 1000;
  const N = { on: false, host: false, guest: false, live: false, own: true, ghost: false, apply: false, quiet: 0, src: 0, diff: null, pid: 0, code: "", mode: "koop", vs: false, raw: false, frags: 0, mid: 0, mulNow: 0, flaming: false, players: new Map(), defs: [] };
  let key = "", heard = 0, tFlush = 0, tNeed = 0, tSave = 0, menuT = 0, helpT = 0, myMis = -1, warned = false, past = new Map(), roomInfo = [0, "NORMAL"];
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), nowS = () => performance.now() / 1000;
  const inMenu = () => state !== "PLAYING" || TOUCH.orientPaused || TOUCH.tutOpen;
  let ws = null, out = [], hostPid = 0, nextId = 1, tP = 0, tS = 0, tL = 0, retry = 0, retryTimer = 0, safeT = 0, reviveT = 0, worker = null, tele = "", wantStart = false, epoch = 0;
  const send = ev => { if (N.on && out.length < 3000) out.push(ev); };
  const toHost = (...a) => send([-1, ...a]), toAll = (...a) => send([0, ...a]);
  const setRole = () => { N.host = N.on && N.pid === hostPid; N.guest = N.on && !N.host; document.body.classList.toggle("mp-on", N.on); document.body.classList.toggle("mp-guest", N.guest); $("mpPauseCode").textContent = N.code; $("mpPauseOut").value = ""; $("mpPauseOut").classList.add("hidden"); $("btnPauseStart").textContent = N.on ? "Raum verlassen" : "Startmenü"; };
  const mates = () => [...N.players.values()].filter(p => p.seen);
  const withFlags = (f, fn) => { const k = Object.keys(f), old = k.map(q => N[q]); Object.assign(N, f); try { fn(); } finally { k.forEach((q, i) => { N[q] = old[i]; }); } };

  // ---- gates used by the game code -------------------------------------------------------------
  // 0: ignore, 1: apply here, 2: my hit, the host decides
  N.gate = () => !N.on ? 1 : N.ghost ? 0 : N.apply || N.host ? 1 : N.own ? 2 : 0;
  // effect that everybody should see; false = the host's copy will arrive
  N.fx = (t, ...a) => { if (!N.on || N.ghost || N.apply || N.quiet) return true; if (N.guest && !N.own) return false; if (t === "fz") a.push(N.own ? 1 : 0); toAll(t, ...a.map(v => typeof v === "number" ? r2(v) : v)); return true; };
  // hit on tree, boulder, ruin, bridge or artifact
  N.wHit = (o, dmg, fx, fz, ig) => {
    if (!N.on) return true; if (N.ghost) return false; if (N.apply || N.host) return true;
    if (N.own && o.nk) { toHost("wh", o.nk, o.ni, r2(dmg), r2(fx || 0), r2(fz || 0), ig ? 1 : 0); if (o.nk === "a") hitTimer = 0.15; }
    return false;
  };
  N.wTell = (o, burn, dmg, fx, fz) => { if (N.host && o.nk) toAll("wd", o.nk, o.ni, burn ? 1 : 0, r2(dmg || 0), r2(fx || 0), r2(fz || 0)); };
  const LISTS = () => ({ t: trees, j: jTrees, b: boulders, r: ruinBlocks, s: bridgeSlabs, a: artifacts });
  N.index = () => { const L = LISTS(); for (const k in L) L[k].forEach((o, i) => { o.nk = k; o.ni = i; }); };
  const hitWorld = (k, o, dmg, fx, fz, ig) => { if (k === "t" || k === "j") hitTree(o, dmg, fx, fz, ig); else if (k === "b") hitBoulder(o, dmg); else if (k === "r") hitRuinBlock(o, dmg, fx, fz); else if (k === "s") hitBridgeSlab(o, dmg, fx, fz); else damageArtifact(o, dmg); };

  const packOpts = o => { const q = {}; for (const k of ["ky", "frost", "shock", "burn"]) if (o[k]) q[k] = r2(o[k]); for (const k of ["arrow", "fromExplode", "vaporize", "burnTick", "px", "pf", "ap", "ember", "sh"]) if (o[k]) q[k] = 1; if (o.dir) q.dir = o.dir.map(r3); return q; };
  const hitArgs = (d, dmg, head, kx, kz, x, y, z, o) => [d.id, r2(dmg), head ? 1 : 0, r2(kx), r2(kz), r2(x - d.x), r2(y - d.y), r2(z - d.z), packOpts(o)];
  const aimDir = (x, y, z) => { const a = x - player.x, b = y - player.y - 1.7, c = z - player.z, l = Math.hypot(a, b, c) || 1; return [a / l, b / l, c / l]; };
  N.sendHit = (d, dmg, head, kx, kz, x, y, z, o) => {
    const q = Object.assign({}, o); if (!q.dir && !q.fromExplode && Math.hypot(kx, kz) >= 0.01) q.dir = aimDir(x, y, z);
    if (!q.frost && !q.noPerk && PROG.upg.pCry > 0) q.pf = 1;
    q.px = PROG.upg.pExp > 0 && !q.noPerk && !q.fromExplode && Math.random() < 0.42;
    if (d.kind === 15 && d.shHp > 0 && !q.fromExplode && shieldTakes(d, kx, kz, x, y, z, q)) q.sh = 1;
    toHost("hd", ...hitArgs(d, dmg, head, kx, kz, x, y, z, q));
  };
  N.tellHit = (d, dmg, head, kx, kz, x, y, z, o) => { if (N.host && !o.burnTick && d.hp > 0 && N.players.size) { const q = Object.assign({}, o); if (!q.dir && !q.fromExplode && !N.src && Math.hypot(kx, kz) >= 0.01) q.dir = aimDir(x, y, z); toAll("dh", N.src, ...hitArgs(d, dmg, head, kx, kz, x, y, z, q)); } };
  N.tellDeath = (d, dmg, head, kx, kz, x, y, z, o) => { const p = N.src ? N.players.get(N.src) : null; if (p) p.kills++; else if (N.own) N.kills = (N.kills || 0) + 1; if (N.host) { const a = hitArgs(d, dmg, head, kx, kz, x, y, z, o); a[8].share = r2(preyShare(d, o)); toAll("die", N.src, ...a); } };
  N.cut = (d, q, x, z) => { if (N.host) toAll("cut", d.id, q, r2(x), r2(z)); };
  N.nid = () => nextId++;

  // ---- versus -----------------------------------------------------------------------------------
  // everything the player's own weapons can hit: animals, and in versus the other players too
  N.foes = () => N.vs && N.live && N.own && !N.ghost && !N.apply && !N.src ? dinos.concat(mates().filter(p => !p.down)) : dinos;
  N.rayMate = (p, x, y, z, dir, maxT) => {
    let bt = maxT, head = false, any = false; const B = p.man && manReady() ? manBalls(p.man) : null;
    if (B) { for (const [bx, by, bz, r, h] of B) { const t = raySphere(x, y, z, dir[0], dir[1], dir[2], bx, by, bz, r); if (t > 0 && t < bt) { bt = t; head = !!h; any = true; } } return any ? { t: bt, head } : null; }
    for (const [h, r] of [[1.74, 0.17], [1.42, 0.27], [1.08, 0.25], [0.7, 0.2], [0.3, 0.2]]) { const t = raySphere(x, y, z, dir[0], dir[1], dir[2], p.x, p.y + h, p.z, r); if (t > 0 && t < bt) { bt = t; head = r === 0.17; any = true; } }
    return any ? { t: bt, head } : null;
  };
  N.hitMate = (p, dmg, head, x, y, z) => { if (dmg > 5000) return; p.owed = (p.owed || 0) + dmg * PVP * (player.wep === 7 ? 0.7 : 1) * (head ? 1.4 : 1); hitTimer = 0.16; spawnBurst(x, y, z, 4, "blood", 3); SFX.from({ x, z }).hit(head); };
  // the bomb in versus: deadly close by, weaker with distance and behind cover, and it does not spare its owner
  N.nukeMates = (x, z) => {
    if (!N.vs || !N.live || !N.own || N.ghost || N.src) return; const y = getHeight(x, z) + 2.5;
    const hit = p => { const dx = p.x - x, dy = p.y + 1.2 - y, dz = p.z - z, l = Math.hypot(dx, dy, dz) || 1, f = clamp((NUKE_R - Math.hypot(dx, dz)) / 22, 0, 1), open = raycastWorldProps(x, y, z, [dx / l, dy / l, dz / l], l, null, false, false) > l - 0.6 && raycastGround(x, y, z, [dx / l, dy / l, dz / l], l)[3] > l - 0.8; return 150 * f * (open || l < 9 ? 1 : 0.4); };
    for (const p of mates()) if (!p.down) { const d = hit(p); if (d > 0) { p.owed = (p.owed || 0) + d; hitTimer = 0.16; } }
    if (!player.down) { const d = hit(player); if (d > 0) { lastBy = -1; lastByT = 1; withFlags({ raw: true }, () => hurtPlayer(d * player.maxHp / 100, x, z, 0)); } }
  };
  // black holes and fire of others: the one standing in it feels it
  const feelZones = dt => {
    if (!N.vs || player.down) return;
    for (const b of blackHoles) if (b.by) { const dx = b.x - player.x, dz = b.z - player.z, l = Math.hypot(dx, dz) || 1; if (l < 18) { const f = (1 - l / 18) * 34 * dt; player.vx += dx / l * f; player.vz += dz / l * f; if (l < 7) zoneHurt(b, 30 * dt); } }
    for (const f of fireZones) if (f.by && Math.hypot(f.x - player.x, f.z - player.z) < f.r && player.y < f.y + 1.6) zoneHurt(f, 14 * dt);
  };
  const zoneHurt = (o, d) => { o.sum = (o.sum || 0) + d; if (o.sum >= 6) { const p = N.players.get(o.by); if (p) wound(p, o.sum); o.sum = 0; } };
  let lastBy = 0, lastByT = 0;
  const wound = (p, dmg) => { if (!N.vs || !N.live || !(dmg > 0)) return; lastBy = p.pid; lastByT = 6; withFlags({ raw: true }, () => hurtPlayer(Math.min(200, dmg) * player.maxHp / 100, p.x, p.z, 0)); };
  const nameOf = pid => pid === N.pid ? "Du" : (N.players.get(pid) || { name: "?" }).name;
  const board = () => [[N.pid, N.frags], ...[...N.players.values()].map(p => [p.pid, p.frags || 0])].sort((a, b) => b[1] - a[1]);
  N.score = () => `Bis ${FRAGS}: ` + board().map(([p, f]) => `${nameOf(p)} ${f}`).join(" • ");
  const frag = (by, who) => {
    if (!N.live) return; if (by < 0) { if (who === N.pid) N.frags = Math.max(0, N.frags - 1); else if (N.players.has(who)) { const p = N.players.get(who); p.frags = Math.max(0, p.frags - 1); } showMsg(who === N.pid ? "Das war deine eigene Bombe: ein Punkt weniger" : `${nameOf(who)} hat sich selbst erwischt`, 2.4); updateHUD(); N.dirty(); return; }
    if (by === N.pid) N.frags++; else if (N.players.has(by)) N.players.get(by).frags = (N.players.get(by).frags || 0) + 1;
    showMsg(by === N.pid ? `${nameOf(who).toUpperCase()} ERWISCHT!` : by ? `${nameOf(by)} hat ${who === N.pid ? "dich" : nameOf(who)} erwischt` : who === N.pid ? "Die Dinos haben dich erwischt" : `${nameOf(who)} wurde von Dinos erwischt`, 2.2); updateHUD();
    if (N.host) { const [p, f] = board()[0]; N.dirty(); if (f >= FRAGS) { toAll("win", p); finish(p); } }
  };
  function finish(pid) {
    if (!N.live) return; N.live = false; if (document.pointerLockElement === canvas && document.exitPointerLock) document.exitPointerLock();
    $("endTitle").textContent = pid === N.pid ? "DU HAST GEWONNEN!" : `${nameOf(pid)} GEWINNT!`; $("endSub").textContent = board().map(([p, f], i) => `${i + 1}. ${nameOf(p)}: ${f}`).join("\n"); document.body.classList.add("mp-board"); $("btnEndless").classList.add("hidden");
    $("stWave").textContent = String(wave); $("stKills").textContent = String(N.frags); $("stScore").textContent = String(score); $("stTime").textContent = `${Math.floor(runTime / 60)}:${String(Math.floor(runTime % 60)).padStart(2, "0")}`; setScreen("LOSE");
  }
  // a dry place as far from the others as a few tries give
  const goSpawn = turn => { const S0 = BIOMES[curBiomeIdx].start || [0, 0], wide = BIOMES[curBiomeIdx].lv ? 78 : 38; let bx = S0[0], bz = S0[1], bd = -1; for (let i = 0; i < 40; i++) { const a = turn === undefined ? Math.random() * 6.28 : turn + (i % 2 ? -1 : 1) * i * 0.02, r = turn === undefined ? 12 + Math.random() * wide : 44 - i * 0.6, x = Math.cos(a) * r, z = Math.sin(a) * r; if (getHeight(x, z) < WATER_Y + 0.3 || !levelOpen(x, z) || boulders.some(b => b.alive && Math.hypot(b.x - x, b.z - z) < 3.5) || ruinBlocks.some(b => b.alive && Math.hypot(b.x - x, b.z - z) < 2.5)) continue; const d = Math.min(60, ...mates().map(p => Math.hypot(p.x - x, p.z - z)), ...dinos.filter(q => q.state !== "DEAD").map(q => 2 * Math.hypot(q.x - x, q.z - z))); if (d > bd) { bd = d; bx = x; bz = z; } if (turn !== undefined) break; }
    player.x = bx; player.z = bz; player.y = getHeight(bx, bz); player.vx = player.vy = player.vz = 0; player.yaw = Math.atan2(-bx, bz); };
  // a name tag must not give away somebody behind a rock or a hill
  const inSight = p => { if (p.losAt > time) return p.los; p.losAt = time + 0.2; const y = aimEye(), dx = p.x - player.x, dy = p.y + 1.6 - y, dz = p.z - player.z, l = Math.hypot(dx, dy, dz) || 1, dir = [dx / l, dy / l, dz / l]; return p.los = l < 70 && raycastWorldProps(player.x, y, player.z, dir, l, null, false, false) > l - 0.6 && raycastGround(player.x, y, player.z, dir, l)[3] > l - 0.6; };

  // ---- players ---------------------------------------------------------------------------------
  const targets = () => { const a = []; if (!player.down && !N.shielded()) a.push(player); for (const p of mates()) if (!p.down && !p.shield) a.push(p); if (!a.length) { a.push(player); for (const p of mates()) if (!p.down) a.push(p); } return a; };
  N.pick = d => { if (!N.on) return player; let b = player, bd = 1e9; for (const p of targets()) { const q = Math.hypot(p.x - d.x, p.z - d.z) * (d.tgtP === (p.pid || 0) ? 0.8 : 1); if (q < bd) { bd = q; b = p; } } d.tgtP = b.pid || 0; return b; };
  // a menu protects for a few seconds only, otherwise it would be the best armour
  N.exposed = () => N.on && N.live && inMenu() && menuT > SHIELD_T;
  N.shielded = () => N.on && inMenu() && !N.exposed();
  // a new host knows the giants only as single animals: put them back into herds
  const adoptHerds = () => { herds = []; for (const kind of [8, 9, 10, 11]) { const all = dinos.filter(d => d.kind === kind && d.state !== "DEAD"); if (!all.length) continue; const x = all.reduce((n, d) => n + d.x, 0) / all.length, z = all.reduce((n, d) => n + d.z, 0) / all.length;
    for (const d of all) { d.herd = herds.length; d.slot = [d.x - x, d.z - z]; d.eat = null; d.mood = "GRAZE"; } herds.push({ kind, x, z, t: 8, walk: false, all, warnT: -99, sumT: -99, hitSum: 0, guilty: false }); } };
  // herds: who fired the shot that is being worked out, and whom an animal goes for
  N.mates = mates;
  N.rgb = RGB; N.men = () => { if (!N.on || !N.live || !manReady()) return []; const a = []; for (const p of N.players.values()) if (p.seen && p.man) a.push(p.man); return a; };
  N.mounts = () => N.on && N.live ? mates().filter(p => p.mt).map(p => p.mt) : [];
  const mateMount = (m, dt) => { const n = m.n, k = Math.hypot(n.x - m.x, n.z - m.z) > 14 ? 1 : 1 - Math.exp(-dt * 13), ox = m.x, oz = m.z; for (const q of ["x", "y", "z", "pit", "roll"]) m[q] += (n[q] - m[q]) * k; const y0 = m.yaw; m.yaw += wrap(n.yaw - m.yaw) * k; m.yr = lerp(m.yr, dt > 0 ? -wrap(m.yaw - y0) / dt : 0, Math.min(1, dt * 6)); const h = Math.cos(m.pit) * m.sp; m.vx = Math.sin(m.yaw) * h; m.vz = Math.cos(m.yaw) * h; m.phase += dt * (3 + 6 * Math.max(m.flap, m.hover)); m.atkAnim = Math.max(0, m.atkAnim - dt * 2.5);
    if (m.kind === 8) { m.tilt[0] = -m.pit; m.tilt[1] = m.roll; m.way += Math.hypot(m.x - ox, m.z - oz); if (m.way > (m.sp > 8 ? 1.9 : 1.15)) { m.way = 0; SFX.from(m).hoof(Math.hypot(m.x - player.x, m.z - player.z), m.sp > 8, true); } } stepSkin(m, dt); };
  N.shooter = () => N.players.get(N.src) || player;
  N.hunted = d => { const h = d.angry > 0 && d.hunt; return h && !h.down && (h === player ? !N.shielded() : N.players.get(h.pid) === h && !h.shield) ? h : N.pick(d); };
  N.low = () => [player, ...(N.on ? mates() : [])].some(p => p.hp < p.maxHp * 0.55);
  N.mul = () => N.vs ? 1 : N.mulNow || 1 + PROG.upg.dmg * 0.15;
  N.look = fn => replay(fn);
  N.any = () => { if (!N.on) return player; const t = targets(); return t[Math.floor(Math.random() * t.length)]; };
  N.crew = () => [player, ...(N.on ? mates() : [])];
  N.count = () => 1 + (N.on ? N.players.size : 0);
  N.hurt = (P, dmg, sx, sz, stun, px, pz, vy) => {
    if (P === player) { hurtPlayer(dmg, sx, sz, stun); if (px) player.vx += px; if (pz) player.vz += pz; if (vy) { player.vy = vy; player.onGround = false; } }
    else send([P.pid, "hu", dmg, r2(sx), r2(sz), stun || 0, r2(px || 0), r2(pz || 0), vy || 0]);
  };
  // boss attacks reach everybody nearby
  N.area = (x, z, r, dmg, stun, vy) => { for (const p of [player, ...(N.on ? mates() : [])]) if (!p.down && Math.hypot(p.x - x, p.z - z) < r && (!vy || p.onGround !== false) && !rideHigh(p)) { const k = fortCover(x, getHeight(x, z) + 0.7, z, p.x, p.y + 1, p.z); N.hurt(p, dmg * k, x, z, stun * k, 0, 0, vy && vy * k); } };
  N.toucher = (o, r, need) => { if (!player.down && !rideHigh(player) && Math.hypot(o.x - player.x, o.z - player.z) < r && (!need || player.hp < player.maxHp)) return player; if (N.on) for (const p of mates()) if (!p.down && !rideHigh(p) && Math.hypot(o.x - p.x, o.z - p.z) < r && (!need || p.hp < p.maxHp)) return p; return null; };
  N.give = (p, type) => { send([p.pid, "pg", type]); tL = 9; };
  N.dirty = () => { tL = 9; };
  // more players may build more; the oldest piece of the builder goes first
  N.trim = by => { if (deployables.length > 14 + 6 * (N.count() - 1)) { const n = new Map(); for (const d of deployables) n.set(d.by || 0, (n.get(d.by || 0) || 0) + 1); // a first piece stays, whoever has the most gives one up
    const from = n.get(by) > 1 ? by : [...n].sort((a, b) => b[1] - a[1])[0][0]; deployables.splice(deployables.findIndex(d => (d.by || 0) === from), 1); } };
  N.askBuild = (type, x, z, yaw) => toHost("dp", type, r2(x), r2(z), r3(yaw));
  // returns true when the game over screen should not come (yet)
  N.fall = () => { if (!N.on) return false; if (player.down) return true; player.hp = 0; player.down = true; N.downT = 0; reviveT = 0; player.charging = false; player.ads = false; mouseDown = false; if (N.vs) { const by = lastByT > 0 && (lastBy < 0 || N.players.has(lastBy)) ? lastBy : 0; toAll("fr", by); frag(by, N.pid); tP = 9; return true; } showBanner("DU BIST AM BODEN", "Ein Mitspieler kann dir aufhelfen: 3 Sekunden bei dir stehen", 4); tP = 9; return true; };
  N.safe = () => N.on && (safeT > 0 || player.down);
  const stand = by => { player.down = false; player.hp = Math.round(player.maxHp * (by ? 0.5 : 0.35)); safeT = 2.5; lvSafe(); healFlash = 0.6; SFX.pickup(); showMsg(by ? `${by.name} HAT DIR AUFGEHOLFEN!` : "WIEDER AUF DEN BEINEN!", 2); updateHUD(); tP = 9; };

  // ---- shots -----------------------------------------------------------------------------------
  // whoever shoots gives up the protection after joining or coming back
  const unshield = () => { if (N.vs && !N.ghost && !N.apply) safeT = 0; };
  N.proj = p => { if (N.on) { unshield(); const q = { type: p.type }; for (const k of ["x", "y", "z", "vx", "vy", "vz", "grav", "life", "seed"]) q[k] = r3(p[k] || 0); if (p.tg) q.tg = p.tg; if (p.deep) q.deep = p.deep; for (const k of ["live", "fire", "frost", "imp", "barb"]) if (p[k]) q[k] = 1; toAll("pj", q); } return p; };
  // Everybody computes the same flight; the shooter tells when and where it ends. Splinters and bullets need no word
  N.gone = (p, mode, dir, d) => { if (N.on && p.seed && !p.ghost) toAll("pe", p.seed, r3(p.t), r3(p.x), r3(p.y), r3(p.z), ...(dir || [0, 1, 0]).map(r3), d && d.id ? d.id : 0, mode); };
  N.volley = (w, seed, spread, tight, V) => { if (N.on) { unshield(); toAll("bl", w, seed, spread, tight, ...V); } };
  N.shot = (w, x, y, z) => { if (N.on) unshield(); if (N.on) toAll("sh", w, r2(x), r2(y), r2(z)); };
  const gunPos = p => { if (p.man && p.man.muz && p.man.shown) return p.man.muz.slice(); const c = Math.cos(p.pitch); return [p.x + Math.sin(p.yaw) * 0.85 * c + Math.cos(p.yaw) * 0.2, p.y + (p.down ? 0.5 : 1.42) + Math.sin(p.pitch) * 0.85, p.z - Math.cos(p.yaw) * 0.85 * c + Math.sin(p.yaw) * 0.2]; };
  // switched-on torches of the others, nearest first
  N.lamps = () => !N.on || !N.live ? [] : mates().filter(p => p.lamp).map(p => { const c = Math.cos(p.pitch), m = gunPos(p); return { x: m[0], y: m[1], z: m[2], dx: Math.sin(p.yaw) * c, dy: Math.sin(p.pitch), dz: -Math.cos(p.yaw) * c, dist: Math.hypot(p.x - player.x, p.z - player.z) }; }).sort((a, b) => a.dist - b.dist);
  const flashAt = (m, r, g, b, i) => { Object.assign(muzzleLight, { x: m[0], y: m[1], z: m[2], r, g, b, intensity: i, range: 18 }); };
  function seeShot(p, w, x, y, z) {
    if (w === 13) return nailBurst(x, y, z);
    if (w === 12 && (y || z)) return axStuck(p, x, y, z); if (w === 12) { p.ax = { t: 0, k: clamp(x | 0, 0, 2) }; manRaise(p); return SFX.from({ x: p.x, z: p.z }).axSwing(x > 1); }
    manRaise(p); const m = gunPos(p), S = () => SFX.from({ x: p.x, z: p.z });
    p.fireT = 0.09;
    if (w === 5) { withFlags({ ghost: true }, () => createLightningBolt(m[0], m[1], m[2], x, y, z, 0.26)); S().lightning(); flashAt(m, 0.35, 0.85, 1, 3.6); }
    else if (w === 7) { railBeam(m, x, y, z); S().railgun(); flashAt(m, 0.22, 0.96, 1, 4); }
  }
  function seeVolley(p, w, seed, spread, tight, V) {
    manRaise(p); const m = gunPos(p), S = SFX.from({ x: p.x, z: p.z }); p.fireT = 0.09;
    volley(w, seed, clamp(spread, 0, 0.2), tight ? 1 : 0, V, [m[0] - V[0], m[1] - V[1], m[2] - V[2]], 12, true);
    const T = VOLLEY[w].type; if (T === "pellet" || T === "slug") { S.shotgun(); flashAt(m, 1, 0.78, 0.32, 3.5); } else if (T === "bullet") { S.turretShot(Math.hypot(p.x - player.x, p.z - player.z)); flashAt(m, 1, 0.72, 0.24, 2.4); } else if (T === "needle") { S.needle(); flashAt(m, 0.25, 1, 0.35, 1.4); } else { S.cryoShot(); flashAt(m, 0.35, 0.92, 1, 2.6); }
  }
  function mateFlame(p, dt) {
    const m = gunPos(p), c = Math.cos(p.pitch);
    jetFx(p, m, fuelAim(m, [Math.sin(p.yaw) * c, Math.sin(p.pitch), -Math.cos(p.yaw) * c], 11), dt, CFG.quality === "low" ? 40 : 100);
    flashAt(m, 1, 0.45, 0.08, 2.6);
  }

  // ---- world handover: start of a mission, or joining a running one ------------------------------
  const treeRow = t => t.state === "STANDING" ? [r2(t.x), r2(t.z), r3(t.hScale), r2(t.yaw), r2(t.hp)] : [r2(t.x), r2(t.z), r3(t.hScale), r2(t.yaw), 0, r3(t.fallAx), r3(t.fallAz), r3(t.fallDirX), r3(t.fallDirZ)];
  const packWorld = () => ({
    m: curMissionIdx, id: N.mid, vs: N.vs ? 1 : 0, fr: board(), diff: N.diff || PROG.difficulty, run: r2(runTime), wave, nwt: r2(nextWaveTimer), mod: MODIFIERS.indexOf(curModifier), prog: misProg, kills, score,
    t: trees.map(treeRow), j: jTrees.map(treeRow), b: boulders.map(o => [r2(o.x), r2(o.z), r2(o.sx), r2(o.sy), r2(o.sz), r2(o.yaw), o.alive ? 1 : 0, o.gate ? 1 : o.hp > 1e4 ? 2 : 0]),
    r: ruinBlocks.map(o => [o.colId, r2(o.x), r2(o.y), r2(o.z), r2(o.yaw), o.hp, o.alive ? 1 : 0, r2(o.ang)]), s: bridgeSlabs.map(o => [r2(o.x), r2(o.y), r2(o.z), o.alive ? 1 : 0]),
    lava: lavaFields.map(o => [r2(o.x), r2(o.z), r2(o.r)]), gey: geysers.map(o => [r2(o.x), r2(o.z), r2(o.timer)]), tar: tarPits.map(o => [r2(o.x), r2(o.z), r2(o.r)]),
    sup: supplyCaches.map(o => o.active ? 1 : 0), art: artifacts.map(o => r2(o.hp)), defs: N.defs, ft: fortRows(), fm: fortMat
  });
  function layWorld(W) {
    const G = (x, z) => getHeight(x, z), tree = a => ({ x: a[0], y: G(a[0], a[1]), z: a[1], hScale: a[2], yaw: a[3], hp: a[4], alive: true, state: a.length > 5 ? "FALLEN" : "STANDING", tilt: a.length > 5 ? 1.5 : 0, tiltVel: 0, fallAx: a.length > 5 ? a[5] : 1, fallAz: a[6] || 0, fallDirX: a[7] || 0, fallDirZ: a.length > 5 ? a[8] : 1, burning: false, burnT: 0, hitGround: a.length > 5, crushedSet: null });
    trees = W.t.map(tree); jTrees = W.j.map(tree); treesStanding = [...trees, ...jTrees].filter(t => t.state === "STANDING").length; treesFallen = trees.length + jTrees.length - treesStanding;
    boulders = W.b.map(a => ({ x: a[0], y: G(a[0], a[1]), z: a[1], sx: a[2], sy: a[3], sz: a[4], yaw: a[5], hp: a[7] === 2 ? 1e5 : 110, alive: !!a[6], gate: a[7] === 1 }));
    ruinBlocks = W.r.map(a => ({ colId: a[0], x: a[1], y: a[2], z: a[3], vx: 0, vy: 0, vz: 0, yaw: a[4], ang: a[7], angV: 0, hp: a[5], alive: !!a[6], falling: a[7] !== 0 }));
    bridgeSlabs = W.s.map(a => ({ x: a[0], y: a[1], z: a[2], yaw: 0, vy: 0, ang: 0, angV: 0, hp: 140, alive: !!a[3], falling: false }));
    lavaFields = W.lava.map(a => ({ x: a[0], y: G(a[0], a[1]) + 0.08, z: a[1], r: a[2], tickT: 0 }));
    geysers = W.gey.map(a => ({ x: a[0], y: G(a[0], a[1]), z: a[1], r: 3, timer: a[2], erupting: 0, phase: "IDLE" }));
    tarPits = W.tar.map(a => ({ x: a[0], y: G(a[0], a[1]) + 0.06, z: a[1], r: a[2] }));
    supplyCaches.forEach((o, i) => { o.active = !!W.sup[i]; }); artifacts.forEach((o, i) => { o.hp = W.art[i]; o.alive = o.hp > 0; });
  }
  const okWave = w => clamp(Math.floor(w) || 0, curMissionIdx === FORT_MIS ? 0 : 1, 999);
  // fortress: the whole list after every change of a part, only the damage in between
  const fortRows = () => forts.map(p => [p.id, p.k, p.gx, p.gz, p.o, p.lv, p.tier, r2(p.base), Math.ceil(p.hp)]); let sentVer = -1, tF = 0;
  const okPart = a => Array.isArray(a) && a.length > 8 && a.every(v => typeof v === "number" && isFinite(v)) && !!FORT[a[1]] && a[4] >= 0 && a[4] < 4 && a[5] >= 0 && a[5] < 3 && a[6] >= 0 && a[6] < FORT[a[1]].hp.length;
  function layFort(rows, still) {
    const old = new Map(forts.map(p => [p.id, p])), news = []; forts = rows.filter(okPart).slice(0, 200).map(a => { const o = old.get(a[0]); old.delete(a[0]); if (o && o.k === a[1]) { if (o.tier !== a[6]) { o.tier = a[6]; o.maxHp = FORT[o.k].hp[o.tier]; news.push([o, "up"]); } else if (a[8] > o.hp + 1) news.push([o, "fix"]); o.hp = a[8]; return o; } const p = fortMake(a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7], a[8]); news.push([p, "new"]); return p; });
    fortNid = forts.reduce((m, p) => Math.max(m, p.id + 1), fortNid); fortReindex(); if (!still) { for (const p of old.values()) fortShow(p, "gone"); for (const [p, w] of news) fortShow(p, w); }
  }
  N.askFort = (k, gx, gz, o, lv) => toHost("fb", k, gx, gz, o, lv); N.askWork = (id, what) => toHost("fa", id, what);
  N.pending = null;
  // called by startMission once terrain and world exist
  N.afterWorld = () => { if (N.on && !N.pending) { N.diff = null; N.mid = 1 + Math.floor(Math.random() * 1e6); past.clear(); } N.vs = N.on && (N.pending ? !!N.pending.vs : N.mode === "vs"); N.defs = []; if (N.pending) layWorld(N.pending); N.index(); };
  // called by startMission at its end
  N.started = () => {
    document.body.classList.remove("mp-board"); $("mpPauseTxt").textContent = N.vs ? "Das Spiel läuft weiter, Mitspieler können dich sofort treffen." : "Das Spiel läuft weiter. Nach 5 Sekunden bist du verwundbar.";
    if (!N.on) return; N.live = true; player.down = false; safeT = 3; N.kills = N.frags = 0; for (const p of N.players.values()) { p.kills = p.frags = 0; p.down = false; p.owed = 0; }
    const slot = [N.pid, ...N.players.keys()].sort((a, b) => a - b).indexOf(N.pid); player.x += (slot % 2 ? 1 : -1) * Math.ceil(slot / 2) * 1.7; player.y = getHeight(player.x, player.z);
    if (N.vs) { goSpawn(slot * 6.283 / N.count() + (N.mid % 628) / 100); for (const i of [8, 9]) WEAPONS[i].mag = WEAPONS[i].res = 0; showBanner("GEGENEINANDER", `Wer zuerst ${FRAGS} Mitspieler erwischt, gewinnt. Die Dinos jagen alle, Upgrades zählen hier nicht.`, 4.4); updateHUD(); }
    if (N.host) { toAll("mis", packWorld()); N.dirty(); tS = 9; }
  };
  // what a player keeps when only the connection was gone
  const KEEP = ["x", "y", "z", "vx", "vy", "vz", "yaw", "pitch", "wep", "hp", "down"];
  const me = () => ({ p: KEEP.map(k => player[k]), w: WEAPONS.map(w => [w.mag, w.res]), f: N.frags, k: N.kills || 0, d: N.downT || 0 });
  const beMe = s => { KEEP.forEach((k, i) => { player[k] = s.p[i]; }); s.w.forEach((a, i) => { [WEAPONS[i].mag, WEAPONS[i].res] = a; }); N.frags = s.f; N.kills = s.k; N.downT = s.d; };
  const SEAT = "turokrieger_mp_seat", seat = () => { try { return JSON.parse(sessionStorage.getItem(SEAT)) || {}; } catch (_) { return {}; } };
  const saveSeat = () => { try { sessionStorage.setItem(SEAT, JSON.stringify({ t: Date.now(), code: N.code, key, pid: N.pid, mid: N.mid, me: N.live ? me() : null })); } catch (_) {} };
  // null stands for a number that JSON cannot hold
  const fin = (v, d = 0) => Number.isFinite(v) ? v : d, rows = (L, n) => Array.isArray(L) && L.length <= 3000 && L.every(r => Array.isArray(r) && r.length >= n && r.every(v => v === null || Number.isFinite(v)));
  const okWorld = W => !!MISSIONS[W.m] && Number.isFinite(W.id) && rows(W.t, 5) && rows(W.j, 5) && rows(W.b, 8) && rows(W.r, 8) && rows(W.s, 4) && rows(W.lava, 3) && rows(W.gey, 3) && rows(W.tar, 3) && rows(W.fr, 2) && rows([W.sup, W.art], 0) && Array.isArray(W.defs);
  const okProg = P => { for (const k of ["caches", "artifactsDone", "genTimer", "calm"]) if (P && Number.isFinite(P[k])) misProg[k] = P[k]; for (const k of ["bossKilled", "crown", "again"]) misProg[k] = !!(P && P[k]); };
  const okCount = v => clamp(Math.floor(fin(v)), 0, 1e6);
  function guestStart(W) { if (!okWorld(W)) throw new Error("world not usable"); lobbyMsg("");
    const s = seat(), mine = N.live && N.mid === W.id ? me() : s.code === N.code && s.mid === W.id ? s.me : null, resume = N.live && N.mid === W.id; if (myMis < 0) myMis = curMissionIdx; const hadCrown = !resume || misProg.crown;
    N.mid = W.id; N.diff = Object.hasOwn(DIFFS, W.diff) ? W.diff : "NORMAL"; N.pending = W; try { startMission(W.m); } catch (e) { N.live = false; throw e; } finally { N.pending = null; }
    withFlags({ apply: true }, () => { for (const a of W.defs.slice(0, 500)) if (Array.isArray(a) && rows([a.slice(0, 4)], 4)) deformTerrain(a[0], a[1], clamp(a[2], 0.2, 30), clamp(a[3], 0, 8), 0, Array.isArray(a[4]) ? a[4].filter(q => Array.isArray(q) && q.length === 3 && q.every(Number.isFinite)) : []); });
    wave = okWave(W.wave); runTime = fin(W.run); nextWaveTimer = fin(W.nwt); curModifier = MODIFIERS[W.mod] || MODIFIERS[0]; { okProg(W.prog); if (misProg.crown && !hadCrown && curMissionIdx === 4) { misProg.crown = false; winCrown(); } okLv(W.prog && W.prog.lv, misProg.lv); } fortMat = fin(W.fm); layFort(W.ft || [], true); kills = okCount(W.kills); score = okCount(W.score); for (const [p, f] of W.fr) if (N.players.has(p)) N.players.get(p).frags = f; else if (p === N.pid) N.frags = f;
    if (mine) beMe(mine); else lvSafe();
    if (resume) { updateHUD(); return; }
    if (document.hasFocus()) { setScreen("PLAYING"); if (!GFX.touchUI) lockPointer(); } else { setScreen("PAUSED"); document.title = "Es geht los! " + TITLE; addEventListener("focus", () => { document.title = TITLE; }, { once: true }); }
    updateHUD();
  }
  N.deform = (x, z, r, d, F) => { if (N.on) { N.defs.push([r2(x), r2(z), r2(r), r2(d), ...(F && F.length ? [F.map(q => q.map(r2))] : [])]); if (N.defs.length > 500) N.defs.shift(); } };
  N.pause = () => N.on;
  N.simulating = () => N.on && N.live && (state === "PLAYING" || state === "PAUSED" || state === "BENCH" || state === "DRESS" || state === "SHOP" || state === "GFX" || state === "LOBBY");
  N.ended = (kind) => { if (!N.on) return; if (N.host) toAll(kind); N.live = false; };

  // ---- snapshots ---------------------------------------------------------------------------------
  const TELE = ["", "ROAR", "STOMP", "CALL"];
  function snap() {
    const rows = [], now = nowS(); let tg = 0;
    for (const d of dinos) { if (d.state === "DEAD") continue; if (d.telegraphT > 0) tg = TELE.indexOf(d.telegraphKind);
      // the way really covered: a barricade holds an animal that still wants to run
      const o = d.sent, dt = o ? now - o.t : 0; let vx = d.vx, vz = d.vz; if (dt > 0.02 && dt < 0.6) { vx = (d.x - o.x) / dt; vz = (d.z - o.z) / dt; if (Math.hypot(vx, vz) > 40) { vx = d.vx; vz = d.vz; } } d.sent = { x: d.x, z: d.z, t: now };
      rows.push([d.id, d.kind, r2(d.x), r2(d.y), r2(d.z), r2(d.yaw), r2(vx), r2(vz), Math.ceil(d.hp), d.maxHp, r3(d.scale), (d.burnT > 0 ? 1 : 0) | (d.shockT > 0 ? 2 : 0) | (d.frostT > 0 ? 4 : 0) | (d.diving ? 8 : 0) | (d.cut[1] ? 16 : 0) | (d.cut[2] ? 32 : 0) | (d.cut[3] ? 64 : 0) | (d.cut[4] ? 128 : 0), d.bossPhase, Math.round(d.atkAnim * 10), d.kind > 13 ? warBits(d) : d.kind < 8 ? (d.spotT > runTime ? 1 : 0) | (d.rph || 0) << 1 : (d.angry > 1.1 && d.mood !== "FLEE" ? 64 : 0) | (d.angry > 0 ? 1 : 0) | (d.dazed > 0 ? 2 : 0) | (d.mood === "GRAZE" ? 4 : 0) | (d.eat ? 8 : 0) | (d.young ? 16 : 0) | (d.selfT > runTime ? 32 : 0), postBits(d)]); }
    toAll("s", tg, rows);
  }
  function slow() {
    toAll("l", { fm: fortMat, fh: forts.filter(p => p.hp < p.maxHp).map(p => [p.id, Math.ceil(p.hp)]),
      w: [wave, r2(nextWaveTimer), MODIFIERS.indexOf(curModifier), r2(runTime), kills, score], env: [ENV.weather, ENV.targetWeather, r2(ENV.rainAmt), r3(dayTime)], gt: r2(misProg.genTimer), lp: misProg.lv, gh: generator ? Math.ceil(generator.hp) : 0,
      art: artifacts.map(a => Math.ceil(a.hp)), pk: pickups.filter(p => p.active).map(p => [r2(p.x), r2(p.z), p.type]), dp: deployables.map(d => [d.id || (d.id = nextId++), d.type, r2(d.x), r2(d.z), r2(d.yaw), Math.ceil(d.hp), r2(d.life), r2(d.y)]),
      gy: geysers.map(g => r2(g.phase === "ERUPT" ? 0 : g.timer)), q: spawnQueue.map(q => [r2(q.at), q.kind, q.near || 0, q.far || 0]), k: [[N.pid, N.kills || 0], ...[...N.players.values()].map(p => [p.pid, p.kills || 0])]
    });
  }
  const okKind = k => Number.isInteger(k) && k >= 0 && k < 17;
  function onSnap(tg, list) {
    if (!N.live) return; const by = new Map(dinos.map(d => [d.id, d])), seen = new Set(); tele = TELE[tg] || "";
    for (const a of list) {
      if (seen.size > 250 || !rows([a], 15) || !okKind(a[1]) || !(a[10] > 0.05 && a[10] < 12)) continue;
      let d = by.get(a[0]); seen.add(a[0]);
      if (!d) { spawnDino(a[1], a[2], a[4]); d = dinos[dinos.length - 1]; d.id = a[0]; nextId = Math.max(nextId, a[0] + 1); d.y = a[3]; d.yaw = a[5]; }
      if (d.state === "DEAD") { dinos.splice(dinos.indexOf(d), 1); spawnDino(a[1], a[2], a[4]); d = dinos[dinos.length - 1]; d.id = a[0]; } // the host has the last word
      d.n = { x: a[2], y: a[3], z: a[4], yaw: a[5], vx: a[6], vz: a[7], t: 0 }; d.hp = a[8]; d.maxHp = a[9]; d.scale = a[10]; const f = a[11];
      if (f & 1) d.burnT = Math.max(d.burnT, 0.35); else d.burnT = Math.min(d.burnT, 0.1); if (f & 2) d.shockT = Math.max(d.shockT, 0.25); if (f & 4) d.frostT = Math.max(d.frostT, 0.35); else d.frostT = 0; d.diving = !!(f & 8);
      for (let q = 1; q < 5; q++) if (f & (8 << q)) d.cut[q] = 1;
      d.bossPhase = a[12]; const at = a[13] / 10; if (at > d.atkAnim + 0.25) d.atkAnim = at;
      if (d.kind < 8) { d.spotT = a[14] & 1 ? runTime + 1 : 0; d.rph = a[14] >> 1 & 7; } postRead(d, a[15]);
      if (d.kind > 13) warRead(d, a[14] | 0); else if (d.kind >= 8) { const g = a[14] || 0; d.angry = g & 64 ? 2 : g & 1; d.dazed = g & 2 ? 1 : 0; d.mood = g & 4 ? "GRAZE" : "WALK"; d.eat = !!(g & 8); d.eatW = 0.5; d.young = !!(g & 16); d.selfT = g & 32 ? runTime + 2 : 0; }
    }
    for (let i = dinos.length - 1; i >= 0; i--) if (dinos[i].state !== "DEAD" && !seen.has(dinos[i].id)) dinos.splice(i, 1);
  }
  function onSlow(L) {
    if (!N.live) return; wave = okWave(L.w[0]); nextWaveTimer = fin(L.w[1]); curModifier = MODIFIERS[L.w[2]] || MODIFIERS[0]; runTime = fin(L.w[3], runTime); kills = okCount(L.w[4]); score = okCount(L.w[5]);
    if (L.fm !== undefined) { fortMat = fin(L.fm); const H = new Map(L.fh || []); for (const p of forts) { const h = H.has(p.id) ? fin(H.get(p.id), p.hp) : p.maxHp; if (h < p.hp - 0.5) { if (!(runTime - p.kickT < 0.8)) fortKick(p, p.hp - h); fortShow(p, "hit"); } p.hp = h; } }
    { const [a, b, r] = L.env, W = ["CLEAR", "RAIN", "STORM"]; if (W.includes(a)) ENV.weather = a; if (W.includes(b)) ENV.targetWeather = b; ENV.rainAmt = clamp(fin(r), 0, 1); } ENV.weatherTimer = 65; if (Number.isFinite(L.env[3]) && Math.abs(dayTime - L.env[3]) > 0.004) dayTime = L.env[3];
    misProg.genTimer = fin(L.gt, misProg.genTimer); okLv(L.lp, misProg.lv); if (generator) generator.hp = fin(L.gh, generator.hp); artifacts.forEach((a, i) => { if (a.alive) a.hp = Math.max(1, fin(L.art[i], a.hp)); });
    pickups = L.pk.slice(0, 200).filter(a => rows([a.slice(0, 2)], 2) && typeof a[2] === "string").map(a => ({ x: a[0], y: Math.max(getHeight(a[0], a[1]), WATER_Y) + 0.75, z: a[1], type: a[2], active: true }));
    const old = new Map(deployables.map(d => [d.id, d])); deployables = L.dp.slice(0, 60).filter(a => rows([a], 7) && DEPLOY_DEFS[a[1]]).map(a => Object.assign(old.get(a[0]) || { id: a[0], type: a[1], x: a[2], z: a[3], yaw: a[4], maxHp: depHp(a[1]), fireCD: 0, armedT: 0.6, active: true }, { hp: a[5], life: a[6], y: Number.isFinite(a[7]) ? a[7] : getHeight(a[2], a[3]) }));
    geysers.forEach((g, i) => { if (g.phase !== "ERUPT" && Math.abs(g.timer - L.gy[i]) > 0.4 && Number.isFinite(L.gy[i])) g.timer = L.gy[i]; });
    spawnQueue = L.q.slice(0, 400).filter(a => rows([a], 4) && okKind(a[1])).map(a => ({ at: a[0], kind: a[1], near: a[2], far: a[3] })); for (const [p, k] of L.k) if (p === N.pid) N.kills = k; else if (N.players.has(p)) N.players.get(p).kills = k;
  }
  // a guest moves the animals towards the host's last word
  N.follow = (d, dt) => {
    d.stagger = Math.max(0, d.stagger - dt); const n = d.n; if (!n) return; n.t += dt; const a = Math.min(0.25, n.t), tx = n.x + n.vx * a, tz = n.z + n.vz * a, far = Math.hypot(tx - d.x, tz - d.z) > 9, k = far ? 1 : 1 - Math.exp(-dt * 11);
    d.x += (tx - d.x) * k; d.z += (tz - d.z) * k; d.y += (n.y - d.y) * k; if (d.kind !== 3 && d.kind !== 6 && hunts(d.kind)) { const g = Math.max(getHeight(d.x, d.z), floatY(d)); if (n.y < g + 1) d.y = Math.max(g, templeFloor(d.x, d.z, d.y)); } d.vx = n.vx; d.vz = n.vz;
    d.yaw += wrap(n.yaw - d.yaw) * Math.min(1, 10 * dt);
    const v = Math.hypot(d.vx, d.vz), rex = d.kind === 2; d.atkAnim = Math.max(0, d.atkAnim - dt * 2.5);
    if (d.kind === 3) d.phase += dt * (d.diving ? 12 : 7.5); else { d.speed = Math.min(1.25, v / (rex ? 7.5 : 6.5)); d.phase += dt * (rex ? 1.8 + v * 0.72 : 2.4 + v * 1.4); }
  };
  N.telegraph = () => tele === "ROAR" ? "WARNUNG: T-REX BRÜLLEN-STUN!" : tele === "STOMP" ? "WARNUNG: ERDBEBEN-STAMPFEN!" : tele === "CALL" ? "T-REX RUFT VERSTÄRKUNG!" : "";
  N.sound = (d, name, kind) => { if (N.host) toAll("sd", d.id, name, kind === undefined ? -1 : kind); };
  N.banner = (a, b, t) => { if (N.host) toAll("bn", a, b, t); };

  // ---- incoming ----------------------------------------------------------------------------------
  const dino = id => dinos.find(d => d.id === id && d.state !== "DEAD"), replay = fn => withFlags({ ghost: true, quiet: N.quiet }, fn), obey = fn => withFlags({ apply: true, quiet: N.quiet }, fn);
  // zones a teammate's effect leaves behind remember whose they are
  const theirs = (p, fn) => { const f = new Set(fireZones), b = new Set(blackHoles); N.fireBy = p ? p.pid : 0; try { replay(fn); } finally { N.fireBy = 0; } for (const o of [...fireZones.filter(q => !f.has(q)), ...blackHoles.filter(q => !b.has(q))]) { o.by = p ? p.pid : 0; o.mul = p ? p.mul : 0; } };
  // n number, s text, o object, a list, * anything; a capital N may be left out
  const SHAPE = { lk: "nn", p: "nnnnnnnnnNN", rd: "nnnnnnnnn", pj: "o", pe: "nnnnnnnnnn", bl: "nnnnnnnnnn", sh: "nnnn", ex: "nnnn*N", nk: "nn", df: "nnnnN", fz: "nnnnN", sw: "nnnnnn*", bh: "nnn", or: "nnn", hd: "nnnnnnnno", wh: "snnnnn", dp: "nnnn", fb: "nnnnn", fa: "nn", f: "na", need: "", ph: "n", fr: "n",
    md: "sns", win: "n", mis: "o", s: "na", l: "o", dh: "nnnnnnnnno", die: "nnnnnnnnno", cut: "nnnn", wd: "snnnnn", ep: "nnnnnnnnNN", ss: "nnn", mx: "nnna", hu: "nnnnnnn", pg: "s", cg: "n", sd: "nsn", bn: "ssn", rw: "nnS", done: "", end: "", idle: "", crown: "" };
  const KIND = { n: v => typeof v === "number" && Math.abs(v) < 1e7, s: v => typeof v === "string", o: v => !!v && typeof v === "object" && !Array.isArray(v), a: Array.isArray, "*": () => true };
  const fits = (t, a) => { const s = SHAPE[t]; if (s === undefined) return false; for (let i = 0; i < s.length; i++) { const c = s[i], opt = c === "N" || c === "S"; if (opt && a[i] === undefined) continue; if (!KIND[c.toLowerCase()](a[i])) return false; } return true; };
  const odd = new Set();
  const PROJ = new Set(["arrow", "rocket", "cluster", "nuke", "blackhole", "drill"]), near = v => clamp(v, -400, 400), okProj = q => PROJ.has(q.type) && ["x", "y", "z", "vx", "vy", "vz", "grav", "life", "seed"].every(k => KIND.n(q[k])) && q.life <= 10 && (q.tg === undefined || KIND.n(q.tg)) && (q.deep === undefined || KIND.n(q.deep));
  // only what a shot is made of: anything else would reach the flight code unchecked
  const shotOf = q => { const o = {}; for (const k of ["type", "x", "y", "z", "vx", "vy", "vz", "grav", "life", "seed", "tg", "deep"]) if (q[k] !== undefined) o[k] = q[k]; for (const k of ["live", "fire", "frost", "imp", "barb"]) if (q[k]) o[k] = 1; return o; };
  const hitOpts = o => { const q = packOpts({ ...o, dir: null }); for (const k in q) if (!Number.isFinite(q[k])) delete q[k]; if (Array.isArray(o.dir) && o.dir.length === 3 && o.dir.every(v => Number.isFinite(v) && Math.abs(v) < 2)) q.dir = o.dir; return q; };
  // Nobody may flood the others: every sender has a purse for blasts, for shots and for hits. [size, refill per second]
  const PURSE = { b: [120, 60], s: [150, 70], h: [1500, 400], r: [6, 0.25], f: [2, 0.34], k: [12, 2] }, COST = { lk: ["k", 1], ex: ["b", 1], df: ["b", 1], fz: ["b", 1], sw: ["b", 2], bh: ["b", 15], or: ["b", 15], nk: ["b", 40], pj: ["s", 1], bl: ["s", 1], sh: ["s", 1], hd: ["h", 1], wh: ["h", 1], dp: ["h", 10], fb: ["h", 5], fa: ["h", 5], rw: ["r", 1], fr: ["f", 1] }, purses = new Map();
  const afford = (from, t) => { const c = Object.hasOwn(COST, t) && COST[t]; if (!c) return true; const k = from + c[0], [size, fill] = PURSE[c[0]], now = nowS(); let b = purses.get(k); if (!b) purses.set(k, b = { n: size, t: now }); b.n = Math.min(size, b.n + (now - b.t) * fill); b.t = now; if (b.n < c[1]) return false; b.n -= c[1]; return true; };
  const IN = {
    lk(p, n, ask) { if (!p) return; p.look = lookOk(n) ? n : null; needLook(lookOf(p), figFree); if (ask) send([p.pid, "lk", lookMine == null ? -1 : lookMine, 0]); },
    // the animal a teammate owns: kind (0: none), place, turn, speed, flags 1 air 2 ridden 4 kneels 8 beats 16 dives 32 hangs
    rd(p, kind, x, y, z, yaw, pit, roll, sp, fl) { if (!p) return; if (!RIDE[kind]) { p.mt = null; return; } const n = { x: near(x), y: near(y), z: near(z), yaw: wrap(yaw), pit: clamp(pit, -1.2, 1.2), roll: clamp(roll, -1.2, 1.2) }; if (!p.mt || p.mt.kind !== kind) { needMount(kind); p.mt = makeMount(kind, n.x, n.y, n.z, n.yaw); } const m = p.mt; m.n = n; m.sp = clamp(sp, -3, 40); m.air = kind === 17 && !!(fl & 1); m.ridden = !!(fl & 2); m.kneel = fl & 4 ? 1 : 0; m.flap = fl & 8 ? 1 : 0; m.dive = fl & 16 ? 1 : 0; m.hover = fl & 32 ? 1 : 0; if (fl & 64) m.atkAnim = 1; },
    p(p, x, y, z, yaw, pitch, wep, fl, hp, mx, mul, md) { if (!p) return; p.n = { x: near(x), y: near(y), z: near(z), yaw: wrap(yaw), pitch: clamp(pitch, -1.5, 1.5) }; p.wep = wep; p.md = clamp(md || 0, 0, 4095) | 0; p.mul = clamp(mul || 1, 1, 3); p.shield = !!(fl & 32); p.down = !!(fl & 1); p.menu = !!(fl & 2); p.flame = !!(fl & 4); p.ads = !!(fl & 8); p.lamp = !!(fl & 64); p.crouch = !!(fl & 128); p.load = !!(fl & 512); p.draw = !!(fl & 256); p.onGround = !(fl & 16); p.hp = hp; p.maxHp = mx; if (!p.seen) { p.seen = true; Object.assign(p, p.n); } },
    pj(p, q) { if (!p || !N.live || !okProj(q)) return; projs.push(startShot(Object.assign({ dmg: 0, splash: 0, splashDmg: 0 }, shotOf(q), { ghost: true, from: p.pid }))); const s = SFX.from({ x: q.x, z: q.z }); p.fireT = 0.09; if (q.type === "arrow") s.bowRelease(0.6); else if (q.type === "cluster") s.grenadeLaunch(); else if (q.type === "drill") s.drillGo(); else if (q.type === "blackhole") s.blackHoleLaunch(); else s.rocketLaunch(); },
    pe(p, seed, t, x, y, z, dx, dy, dz, id, mode) { const o = p && projs.find(q => q.ghost && q.from === p.pid && q.seed === seed); if (o) o.end = { t, x: near(x), y: near(y), z: near(z), dir: [dx, dy, dz], d: id ? dinos.find(d => d.id === id) : null, mode }; },
    bl(p, w, seed, spread, tight, ...V) { if (p && N.live && Object.hasOwn(VOLLEY, w) && V.length === 6 && Math.hypot(V[3], V[4], V[5]) < 1500) seeVolley(p, w, seed, spread, tight, V); },
    sh(p, w, x, y, z) { if (p && N.live) seeShot(p, w, x, y, z); },
    ex(p, x, y, z, r, big, n) { if (!N.live) return; r = clamp(r, 0.5, 40); theirs(p, () => explode(x, y, z, r, 0, !!big, clamp(n || 0, -1, 12))); },
    nk(p, x, z) { if (N.live) replay(() => detonateNuke(x, z)); },
    df(p, x, z, r, d, h) { if (!N.live) return; r = clamp(r, 0.2, 30); d = clamp(d, 0, 8); replay(() => deformTerrain(x, z, r, d, clamp(h || 0, 0, 1))); },
    fz(p, x, z, r, d, own) { if (!N.live) return; if (!own) p = null; // lightning and lava belong to nobody
      r = clamp(r, 0.2, 12); d = clamp(d, 0, 20); theirs(p, () => spawnFireZone(x, z, r, d)); },
    sw(p, x, y, z, r, s, f, n) { if (!N.live) return; r = clamp(r, 1, 90); s = clamp(s, 5, 80); f = clamp(f, 0, 40); replay(() => spawnShockwave(x, y, z, r, s, f, n)); },
    bh(p, x, y, z) { if (N.live) theirs(p, () => spawnBlackHole(x, y, z)); },
    or(p, x, y, z) { if (N.live) orbitals.push({ x, y, z, timer: 3, lastSec: 4, ghost: true }); },
    ph(p, dmg) { if (p) wound(p, dmg); }, fr(p, by) { if (p && N.vs && by !== p.pid) frag(by, p.pid); },
    // to the host
    hd(p, id, dmg, head, kx, kz, x, y, z, o) { o = hitOpts(o); const d = N.host && p && dino(id); if (d && dmg >= 0) withFlags({ src: p.pid, own: true }, () => damageDino(d, dmg, !!head, kx, kz, d.x + x, d.y + y, d.z + z, Object.assign({}, o, { noUpgradeMul: true, noPerk: true }))); if (d && o.pf) d.frostT = Math.max(d.frostT, 2.8); },
    wh(p, k, i, dmg, fx, fz, ig) { const o = N.host && (LISTS()[k] || [])[i]; if (o) withFlags({ src: p ? p.pid : 0 }, () => hitWorld(k, o, dmg, fx, fz, !!ig)); },
    dp(p, type, x, z, yaw) { const def = DEPLOY_DEFS[type]; if (!N.host || !def) return; deployables.push({ id: nextId++, type, x, y: Math.max(getHeight(x, z), fortFloor(x, z, (p ? p.y : 0) + 0.4)), z, yaw: wrap(yaw), by: p ? p.pid : 0, mul: p ? p.mul : 1, hp: depHp(type), maxHp: depHp(type), life: def.life, fireCD: 0, armedT: 0.6, active: true }); N.trim(p ? p.pid : 0); N.dirty(); },
    fb(p, k, gx, gz, o, lv) { if (!N.host || !N.live || !p || p.down || !FORT[k] || ![gx, gz, o, lv].every(Number.isInteger) || o < 0 || o > 3 || lv < 0 || lv > 2) return; if (fortAdd(k, gx, gz, o, lv, p)) N.dirty(); },
    fa(p, id, what) { if (!N.host || !N.live || !p || p.down) return; if (what === 2) { fortSkip(); N.dirty(); return; } if (what === 3) { if (generator && Math.hypot(generator.x - p.x, generator.z - p.z) < 7 && fortMend()) N.dirty(); return; } const q = forts.find(f => f.id === id); if (q && Math.hypot(q.x - p.x, q.z - p.z) < 9 && fortWork(q, what === 1 ? 1 : 0)) N.dirty(); },
    need(p) { if (N.host && !N.live && p) { send([p.pid, "idle"]); return; } if (N.host && p) { if (nowS() - (p.fed || -9) < 2) return; p.fed = nowS(); send([p.pid, "mis", packWorld()]); N.dirty(); } },
    // from the host
    md(p, m, i, d) { N.mode = m === "vs" ? "vs" : "koop"; roomInfo = [i, d]; renderLobby(); }, win(p, pid) { if (N.guest) finish(pid); },
    mis(p, W) { if (N.guest) guestStart(W); },
    f(p, mat, rows) { if (N.guest && N.live) { fortMat = mat; layFort(rows); } }, s(p, tg, rows) { if (N.guest) onSnap(tg, rows); }, l(p, L) { if (N.guest) onSlow(L); },
    dh(p, src, id, dmg, head, kx, kz, x, y, z, o) { o = hitOpts(o); const d = N.guest && src !== N.pid && dino(id); if (d) { d.hitFlash = 1; if (d.kind !== 2 && d.kind !== 7) d.stagger = Math.max(d.stagger, dmg > 45 ? 0.24 : 0.08); bodyHit(d, dmg, !!head, kx, kz, d.x + x, d.y + y, d.z + z, o, false); } },
    die(p, src, id, dmg, head, kx, kz, x, y, z, o) { const d = N.guest && dino(id), share = o.share; if (!d) return; o = hitOpts(o); if (Number.isFinite(share)) o.share = clamp(share, 0, 1); d.hp = 0; obey(() => dinoDown(d, dmg, !!head, kx, kz, d.x + x, d.y + y, d.z + z, o, bodyHit(d, dmg, !!head, kx, kz, d.x + x, d.y + y, d.z + z, o, false))); },
    cut(p, id, q, x, z) { const d = N.guest && dino(id); if (d) severPart(d, q, x, 2, z); },
    wd(p, k, i, burn, dmg, fx, fz) { const o = N.guest && (LISTS()[k] || [])[i]; if (o) obey(() => { if (burn) { hitTree(o, 0, fx, fz, true); return; } o.hp = 0; hitWorld(k, o, dmg, fx, fz, false); }); },
    ep(p, x, y, z, sx, sz, vx, vy, vz, t, id) { if (enemyProjs.length > 200) return; if (t) warShot(t, id, x, y, z, vx, vy, vz); else enemyProjs.push({ x, y, z, sx, sz, vx, vy, vz, life: 3.2 }); },
    ss(p, x, y, z) { if (stormStrikes.length < 30) stormStrikes.push({ x, y, z, timer: 1.05 }); },
    mx(p, x, y, z, hits) { mineBlast({ x, y, z }); for (const h of hits) createLightningBolt(x, y + 0.5, z, h[0], h[1], h[2], 0.34); },
    hu(p, dmg, sx, sz, stun, px, pz, vy) { if (!N.live || N.shielded()) return; stun = clamp(stun, 0, 3); px = clamp(px, -30, 30); pz = clamp(pz, -30, 30); vy = clamp(vy, -30, 30); hurtPlayer(dmg, sx, sz, stun); player.vx += px; player.vz += pz; if (vy) { player.vy = vy; player.onGround = false; } },
    pg(p, type) { takePickup(type); }, cg(p, i) { const c = supplyCaches[i]; if (N.guest && c && c.active) takeCache(c); },
    sd(p, id, name, kind) { const d = dinos.find(q => q.id === id), dist = d ? Math.hypot(d.x - player.x, d.z - player.z) : 99; if (d && name === "splash") { const s = (kind > 1 ? 2.1 : kind) * d.scale; waterBlast(d.x + Math.sin(d.yaw) * s, d.z + Math.cos(d.yaw) * s, kind === 1 ? 0.8 : 0.45); SFX.from(d).splash(dist, kind === 1); } else if (d && name === "ram") ramHeard(d, dist); else if (d && name === "hunt") { huntCall(d); d.roarNow = 1; } else if (d && ["roar", "cry", "stomp", "acidSpit", "bite", "warCharge", "warLoad", "warSwing"].includes(name)) { SFX.from(d)[name](dist, kind < 0 ? undefined : kind); if (name === "roar") d.roarNow = 1; if (name === "stomp") { addShake(0.45, dist); spawnBurst(d.x, d.y + 0.2, d.z, 10, "dust", 5.5); } } },
    bn(p, a, b, t) { showBanner(String(a), String(b), t); }, rw(p, a, b, m) { if (!N.guest || !N.live) return; gainRewards(clamp(a, 0, 1500), clamp(b, 0, 1500)); if (m) showMsg(String(m), 3.6); },
    // the round ended while this guest was away
    idle() { if (!N.guest || !N.live) return; N.live = false; player.down = false; setScreen("LOBBY"); lobbyMsg("Die Runde ist inzwischen zu Ende. Der Gastgeber startet die nächste."); },
    crown() { if (N.guest && N.live && curMissionIdx === 4) winCrown(); },
    done() { if (N.guest && N.live) { completeMission(); N.live = false; } }, end() { if (N.guest && N.live) { endGame(false); N.live = false; } }
  };
  const HOST_SAYS = new Set(["mis", "s", "l", "f", "dh", "die", "cut", "wd", "ep", "ss", "mx", "hu", "pg", "cg", "sd", "bn", "rw", "done", "end", "md", "win", "idle", "crown"]);
  const mate = (pid, name, c) => { const [frags, kills] = past.get(pid) || [0, 0]; return { pid, name: String(name).slice(0, 16), col: c % COLORS.length, x: 0, y: 0, z: 0, yaw: 0, pitch: 0, wep: 0, hp: 100, maxHp: 100, mul: 1, kills, phase: 0, seen: false, el: null, mate: true, kind: 0, scale: 1, frags, owed: 0 }; };
  const tellRoom = to => { roomInfo = [curMissionIdx, PROG.difficulty]; send([to, "md", N.mode, ...roomInfo]); };
  const SYS = {
    hello(pid, code, host, list, k) {
      needLook(lookOf({ look: lookMine, col: 0 })); if (N.live) for (const p of N.players.values()) past.set(p.pid, [p.frags, p.kills]); for (const p of N.players.values()) if (p.el) p.el.remove(); key = String(k || ""); warned = false;
      const again = N.live && N.code === code; N.on = true; N.pid = pid; N.code = code; hostPid = host; retry = 0; N.players.clear(); for (const [q, n, c] of list) { if (q === pid) { N.col = c; N.name = n; } else N.players.set(q, mate(q, n, c)); }
      setRole(); if (N.host && !again) roomInfo = [curMissionIdx, PROG.difficulty]; if (N.host) tellRoom(0); N.tellLook(1); lobbyMsg(""); try { history.replaceState(null, "", "?raum=" + code); } catch (_) {}
      if (again && N.host) { toAll("mis", packWorld()); } else if (N.guest) { toHost("need"); if (!N.live) setScreen("LOBBY"); } else { N.live = false; setScreen("LOBBY"); }
      renderLobby();
    },
    in(pid, name, c) { N.players.set(pid, mate(pid, name, c)); if (N.host) tellRoom(pid); if (N.live) showMsg(`${String(name).slice(0, 16)} IST DABEI`, 2); renderLobby(); },
    out(pid) { const p = N.players.get(pid); if (p) { if (N.live) past.set(pid, [p.frags, p.kills]); if (p.el) p.el.remove(); N.players.delete(pid); if (N.live) showMsg(N.vs && !N.players.size ? "DU BIST ALLEIN. WARTE AUF MITSPIELER ODER GEH ÜBER DIE PAUSE ZURÜCK." : `${p.name} HAT DAS SPIEL VERLASSEN`, N.vs && !N.players.size ? 6 : 2.4); } renderLobby(); },
    hb() {},
    host(pid) { const was = N.host; hostPid = pid; setRole(); if (N.guest && (was || !N.live)) { toHost("need"); tNeed = 0; } if (N.host) { nextId += 1000; for (const d of dinos) { delete d.n; d.leaping = false; } adoptHerds(); if (N.live) { showMsg("DU BIST JETZT GASTGEBER", 2.6); tL = 9; } } renderLobby(); },
    err(text) { lobbyMsg(String(text), true); retry = 99; }
  };

  // ---- connection --------------------------------------------------------------------------------
  function connect(code) {
    const name = ($("mpName").value.trim() || "Jäger").slice(0, 16); try { localStorage.setItem(NAME_KEY, name); } catch (_) {}
    lobbyMsg("Verbinde ..."); const s0 = seat(), back = N.on ? { key, pid: N.pid } : code && s0.code === code && Date.now() - s0.t < 6e5 ? { key: s0.key, pid: s0.pid } : {}; if (ws) { ws.onclose = null; ws.close(); }
    const my = ++epoch; let s; try { s = ws = new WebSocket((location.protocol === "https:" ? "wss://" : "ws://") + location.host + "/ws"); } catch (_) { lobbyMsg("Verbindung nicht möglich."); return; }
    heard = nowS(); s.onopen = () => s.send(JSON.stringify({ v: PROTO, name, code: code || "", again: N.on || back.key ? 1 : 0, ...back }));
    s.onmessage = m => { if (my !== epoch) return; heard = nowS(); let b; try { b = JSON.parse(m.data); } catch (_) { return; }
      for (const e of b) { const from = e[0], t = e[1], a = e.slice(2); try { if (from === 0) { if (SYS[t]) SYS[t](...a); } else if (IN[t] && !fits(t, a)) { if (!odd.has(t)) { odd.add(t); console.error("mp: unexpected content in", t); } } else if (IN[t] && (!HOST_SAYS.has(t) || from === hostPid) && afford(from, t)) IN[t](N.players.get(from), ...a); } catch (err) { console.error("mp", t, err); } } };
    s.onclose = () => { if (my !== epoch) return; ws = null; out = []; if (N.on && retry < 30) { retry++; lobbyMsg("Verbindung unterbrochen, neuer Versuch ..."); if (N.live) showMsg("VERBINDUNG UNTERBROCHEN ...", 2); clearTimeout(retryTimer); retryTimer = setTimeout(() => connect(N.code), Math.min(5000, 600 * retry)); } else { const msg = $("mpMsg").textContent, c = N.code; leave(); if (c) $("mpCodeIn").value = c; lobbyMsg(retry < 99 || msg === "Verbinde ..." ? "Der Spielserver ist nicht erreichbar. Versuch es gleich noch einmal." : msg, true); retry = 0; setScreen("LOBBY"); } };
  }
  function leave() {
    DRESS.back = DRESS.back === "PAUSED" ? "START" : DRESS.back;   // the round behind the dressing room is over
    document.body.classList.remove("mp-board"); $("mpJoin").classList.remove("invited"); $("mpLive").style.display = "none"; document.body.classList.remove("mp-menu");
    epoch++; clearTimeout(retryTimer); if (ws) { ws.onclose = null; ws.close(); ws = null; } for (const p of N.players.values()) if (p.el) p.el.remove();
    N.pending = null; purses.clear(); N.players.clear(); fortMine = false; /* the fortress of the room is not the one on the disk */ N.on = N.live = N.vs = false; N.mode = "koop"; N.diff = null; out = []; hostPid = 0; N.code = ""; player.down = false; past.clear(); setRole(); if (myMis >= 0) { curMissionIdx = myMis; myMis = -1; } renderMissionChips(); if (state === "PLAYING" || curMissionIdx === FORT_MIS && state !== "START") setScreen("START"); try { history.replaceState(null, "", location.pathname); } catch (_) {} renderLobby();
  }
  N.leave = () => { if (N.on) leave(); };
  // the chosen figure as one number; ask = 1: tell me yours as well
  N.tellLook = ask => { if (N.on && lookMine != null || N.on && ask) toAll("lk", lookMine == null ? -1 : lookMine, ask ? 1 : 0); };
  // what a figure outside the game holds, for the dressing room
  N.held = (draw, p) => manHeld(draw, p, guns);
  N.looks = () => N.on ? [...N.players.values()] : [];
  // the connection can be dead without the browser noticing (Wi-Fi to mobile): the server is heard every 2 seconds
  function listen() {
    if (!ws) return; const quiet = nowS() - heard;
    if (quiet > 5 && !warned) { warned = true; if (N.live) showMsg("KEINE VERBINDUNG ZUM SERVER ...", 3); }
    if (quiet > 9) { const s = ws; warned = false; heard = nowS(); s.close(); if (s.onclose) s.onclose(); }
  }
  function flush(dt) { tFlush += dt; if (!out.length || tFlush < 0.045) return; tFlush = 0; if (ws && ws.readyState === 1 && ws.bufferedAmount < 2e6) ws.send(JSON.stringify(out)); out = []; }

  // ---- once per frame ----------------------------------------------------------------------------
  N.tick = dt => {
    if (!N.on) return; safeT = Math.max(0, safeT - dt); if (N.flaming) unshield(); lastByT = Math.max(0, lastByT - dt);
    for (const p of N.players.values()) if (p.owed) { send([p.pid, "ph", Math.round(p.owed * 10) / 10]); p.owed = 0; }
    for (const p of N.players.values()) { if (!p.n) continue; const k = Math.hypot(p.n.x - p.x, p.n.z - p.z) > 9 ? 1 : 1 - Math.exp(-dt * 13), ox = p.x, oz = p.z; p.x += (p.n.x - p.x) * k; p.y += (p.n.y - p.y) * k; p.z += (p.n.z - p.z) * k; p.pitch += (p.n.pitch - p.pitch) * k; p.yaw += wrap(p.n.yaw - p.yaw) * k;
      const v = Math.min(14, Math.hypot(p.x - ox, p.z - oz) / Math.max(dt, 0.001)); p.v = lerp(p.v || 0, v, Math.min(1, dt * 10)); p.phase += dt * p.v * 1.35; p.fireT = Math.max(0, (p.fireT || 0) - dt); if (p.flame && N.live) mateFlame(p, dt); if (p.mt) mateMount(p.mt, dt); if (p.seen) stepMan(p, dt); }
    if (N.live && N.vs && player.down) { N.downT += dt; if (N.downT >= RESPAWN_T) { player.down = false; player.hp = player.maxHp; safeT = 2; lastByT = 0; goSpawn(); updateHUD(); tP = 9; } }
    else if (N.live && player.down) {
      N.downT += dt; const by = mates().find(p => !p.down && !p.menu && !rideHigh(p) && Math.hypot(p.x - player.x, p.z - player.z) < REVIVE_R); reviveT = by ? reviveT + dt : Math.max(0, reviveT - dt);
      if (reviveT >= REVIVE_T) stand(by); else if (N.downT >= SELF_T) stand(null);
    }
    if (N.live && N.host && !N.vs && player.down && mates().every(p => p.down)) { endGame(false); }
    tP += dt; tS += dt; tL += dt;
    if (tP >= 0.066) { tP = 0; const fl = (player.down ? 1 : 0) | (inMenu() ? 2 : 0) | (N.shielded() ? 32 : 0) | (N.flaming && state === "PLAYING" && !player.down ? 4 : 0) | (player.ads ? 8 : 0) | (player.onGround ? 0 : 16) | (player.lamp ? 64 : 0) | (player.crouch ? 128 : 0) | (player.reloadTimer > 0 ? 512 : 0) | ((player.wep === 0 || player.wep === 12) && player.charging ? 256 : 0); if (N.live) toAll("p", r2(player.x), r2(player.y), r2(player.z), r3(player.yaw), r3(player.pitch), player.wep, fl, Math.max(0, Math.ceil(player.hp)), player.maxHp, r2(1 + PROG.upg.dmg * 0.15), modCode(player.wep)); if (N.live && (mount || N.hadMt)) { const m = mount; N.hadMt = !!m; if (m) toAll("rd", m.kind, r2(m.x), r2(m.y), r2(m.z), r3(m.yaw), r3(m.kind === 8 ? -m.tilt[0] : m.pit), r3(m.kind === 8 ? m.tilt[1] : m.roll), r2(m.sp), (m.air ? 1 : 0) | (riding ? 2 : 0) | (m.kneel ? 4 : 0) | (m.flap > 0.4 ? 8 : 0) | (m.dive > 0.4 ? 16 : 0) | (m.hover > 0.4 ? 32 : 0) | (m.atkAnim > 0.7 ? 64 : 0)); else toAll("rd", 0, 0, 0, 0, 0, 0, 0, 0, 0); } }
    if (N.host && N.live) { if (tS >= 0.08) { tS = 0; snap(); } if (tL >= 0.5) { tL = 0; slow(); } tF += dt; if (sentVer !== fortVer && tF > 0.12) { tF = 0; sentVer = fortVer; toAll("f", fortMat, fortRows()); } }
    if (N.guest && !N.live && (tNeed += dt) > 4) { tNeed = 0; toHost("need"); } if (N.live && (tSave += dt) > 1) { tSave = 0; saveSeat(); }
    menuT = inMenu() ? menuT + dt * (TOUCH.tutOpen ? 0.2 : 1) : Math.max(0, menuT - dt * 0.25); if (N.live) feelZones(dt); listen(); flush(dt); hud();
  };
  // A hidden tab gets no animation frames. The host must go on, so a worker keeps the beat.
  N.beat = step => { document.addEventListener("visibilitychange", () => { if (document.hidden && N.on && !worker) { try { const u = URL.createObjectURL(new Blob(["setInterval(()=>postMessage(0),50)"], { type: "text/javascript" })); worker = new Worker(u); URL.revokeObjectURL(u); worker.onmessage = () => { if (document.hidden && N.on) step(performance.now()); }; } catch (_) {} } else if (!document.hidden && worker) { worker.terminate(); worker = null; } }); };

  // ---- teammates on screen -------------------------------------------------------------------------
  const suit = [0.17, 0.20, 0.13], skin = [0.36, 0.20, 0.12], dark = [0.05, 0.05, 0.045], strap = [0.20, 0.12, 0.06];
  const bodyMesh = (c, ride) => { const mb = createMeshBuilder(false);
    mb.addEllipsoid(0, 1.30, 0, 0.215, 0.27, 0.135, 12, 16, suit, suit, 0); mb.addEllipsoid(0, 1.02, 0, 0.175, 0.17, 0.125, 10, 14, suit, dark, 0); mb.addTube([0, 1.50, 0], [0, 1.60, -0.01], 0.062, 0.056, 10, skin, skin, 0);
    mb.addEllipsoid(0, 1.70, -0.015, 0.092, 0.122, 0.108, 12, 16, skin, skin, 0); mb.addEllipsoid(0, 1.755, 0.012, 0.105, 0.088, 0.118, 10, 16, dark, dark, 0); mb.addTube([0, 1.735, -0.015], [0, 1.765, -0.015], 0.112, 0.112, 18, c, c, 0);
    mb.addTube([0.02, 1.76, 0.10], [0.05, 1.52, 0.17], 0.022, 0.012, 6, c, c, 0); mb.addTube([-0.17, 1.50, -0.05], [0.15, 1.06, -0.115], 0.024, 0.024, 7, strap, strap, 0); mb.addTube([0, 1.00, 0], [0, 1.06, 0], 0.178, 0.178, 16, strap, strap, 0);
    if (!ride) mb.addBox(0, 1.30, 0.17, 0.13, 0.19, 0.065, strap, 0); mb.addEllipsoid(0.235, 1.46, 0, 0.082, 0.075, 0.085, 8, 10, c, suit, 0); mb.addEllipsoid(-0.235, 1.46, 0, 0.082, 0.075, 0.085, 8, 10, c, suit, 0); return mb.upload(); };
  const armsMesh = (() => { const mb = createMeshBuilder(false); // origin between the shoulders, holding something at (0.12, -0.12, -0.42)
    mb.addTube([0.245, 0, 0], [0.27, -0.22, -0.13], 0.062, 0.050, 9, suit, suit, 0); mb.addTube([0.27, -0.22, -0.13], [0.15, -0.16, -0.38], 0.047, 0.036, 9, skin, skin, 0); mb.addEllipsoid(0.145, -0.155, -0.40, 0.045, 0.050, 0.055, 7, 9, dark, dark, 0);
    mb.addTube([-0.245, 0, 0], [-0.21, -0.20, -0.27], 0.062, 0.050, 9, suit, suit, 0); mb.addTube([-0.21, -0.20, -0.27], [0.06, -0.13, -0.60], 0.047, 0.036, 9, skin, skin, 0); mb.addEllipsoid(0.075, -0.13, -0.62, 0.045, 0.050, 0.055, 7, 9, dark, dark, 0); return mb.upload(); })();
  const armSets = {}, hold = w => {
    if (armSets[w]) return armSets[w]; const bow = w === 0, H = bow ? { l: ["", 0, -0.045, -0.125], r: [0.012, 0.032, 0.40] } : WGUN[w] && WGUN_HANDS[w]; if (!H || !H.l) return { m: armsMesh, p: [0.12, -0.10, -0.42] };
    const up = w === 3, p = bow ? [0.02, 0.04, 0] : up ? [0.215, 0.150, 0] : [0.12, -0.10, 0], tx = p[0] + H.l[1] + 0.245, ty = p[1] + H.l[2]; p[2] = Math.max(-0.42, -Math.sqrt(Math.max(0.05, 0.415 - tx * tx - ty * ty)) - H.l[3]);
    const mb = createMeshBuilder(false), L = 0.335;
    for (const [s, h] of [[1, H.r], [-1, H.l.slice(1)]]) { // shoulder, elbow, hand
      const a = [s * 0.245, 0, 0], b = [p[0] + h[0], p[1] + h[1], p[2] + h[2]], d = b.map((v, i) => v - a[i]), n = Math.min(Math.hypot(...d), L * 2 - 0.004), u = d.map(v => v / Math.hypot(...d)), o = [s * 0.45, -1, 0.1], k = o[0]*u[0] + o[1]*u[1] + o[2]*u[2], q = o.map((v, i) => v - k * u[i]), l = Math.hypot(...q), r = Math.sqrt(L * L - n * n / 4), e = a.map((v, i) => v + u[i] * n / 2 + q[i] / l * r);
      mb.addTube(a, e, 0.062, 0.050, 9, suit, suit, 0); mb.addEllipsoid(...e, 0.051, 0.051, 0.051, 7, 9, suit, skin, 0); mb.addTube(e, b, 0.047, 0.036, 9, skin, skin, 0); mb.addEllipsoid(...b, 0.045, 0.050, 0.055, 7, 9, dark, dark, 0); }
    if (bow) for (const s of [-1, 1]) mb.addTube([p[0], p[1] + s * BOW_TIP_Y * 1.6, p[2] + BOW_TIP_Z * 1.6], [p[0] + H.r[0], p[1] + H.r[1], p[2] + H.r[2]], 0.002, 0.002, 4, skin, skin, 0);
    return armSets[w] = { m: mb.upload(), p, bow, ar: bow && [p[0], p[1] + 0.032, p[2] + H.r[2] - 0.293] };
  };
  const thighMesh = (() => { const mb = createMeshBuilder(false); mb.addTube([0, 0.02, 0], [0, -0.44, 0], 0.092, 0.066, 10, suit, suit, 0); mb.addEllipsoid(0, -0.45, -0.01, 0.070, 0.070, 0.074, 8, 10, dark, dark, 0); return mb.upload(); })();
  const shinMesh = (() => { const mb = createMeshBuilder(false); mb.addTube([0, 0, 0], [0, -0.40, 0.01], 0.064, 0.048, 10, suit, dark, 0); mb.addEllipsoid(0, -0.45, -0.055, 0.058, 0.055, 0.135, 8, 12, dark, dark, 0); return mb.upload(); })();
  const bodies = RGB.map(c => bodyMesh(c.map(v => v * 0.75))), riders = {}, S = M4.create(), A = M4.create(), B = M4.create(), C = M4.create(), T = M4.create();
  const guns = () => [NGUN.bogen || bowMesh, shotgunMesh, minigunBodyMesh, rocketLauncherMesh, flamethrowerMesh, lightningGunMesh, blackHoleGunMesh, railgunMesh, nukeLauncherMesh, orbitalMesh, grenadeLauncherMesh, cryoRifleMesh, axOldMesh(), cryoRifleMesh, grenadeLauncherMesh];
  // the figure itself is drawn with the animals, here only what it holds
  const strings = {}, manHeld = (draw, p, guns) => { const d = p.man; if (!d.shown) return; const h = d.held; if (h.wep !== 0 || !d.nock) return mateGun(draw, h, d.gun, guns()[h.wep] || shotgunMesh);
    draw(NGUN.bogen || bowMesh, d.gun); const n = Math.round(clamp((d.nock[2] - 0.06) / 0.42, 0, 1) * 12), k = 1 / BOW_K, m = strings[n] || (strings[n] = (() => { const mb = createMeshBuilder(false), z = d.nock[2] * k; for (const s of [-1, 1]) mb.addTube([0, s * BOW_TIP_Y, BOW_TIP_Z], [0, BOW_NOCK_Y, z], 0.0013, 0.0013, 4, skin, skin, 0); return mb.upload(); })()); draw(m, d.gun);
    const s = h.md >> 9 & 7, am = arrowOf(NET.vs || !s ? "" : MODS[0][s - 1] && MODS[0][s - 1].id); draw(am, at(C, d.gun, 0, BOW_NOCK_Y, d.nock[2] * k - 0.29, 0)); };
  const at = (o, m, x, y, z, rx) => { M4.trsY(T, x, y, z, 0, 1, 1, 1); M4.mul(o, m, T); if (rx) { M4.rotX(T, rx); M4.mul(o, o, T); } return o; };
  // draw(mesh, matrix) is given by the caller, so the shadow pass can use the same pose
  N.drawMates = draw => { if (!N.on || !N.live) return;
    for (const p of N.players.values()) { if (!p.seen) continue; if (p.man && manReady()) { manHeld(draw, p, guns); continue; } const sit = p.mt && p.mt.ridden && !p.down, mv = sit ? 0 : clamp((p.v || 0) / 7, 0, 1), bob = p.down ? 0 : Math.abs(Math.sin(p.phase)) * 0.05 * mv - 0.02 * mv;
      M4.trsY(A, p.x, p.y + (sit ? 0 : bob), p.z, -p.yaw, 1, 1, 1); if (p.down) { at(A, A.slice(), 0, 0.16, 0.9, -1.45); }
      // in the saddle: without the pack, bent forward with the speed
      if (sit) { at(S, A, 0, 0.98, 0, -0.10 - 0.016 * clamp(p.mt.sp, 0, 14)); at(S, S.slice(), 0, -0.98, 0, 0); draw(riders[p.col] || (riders[p.col] = bodyMesh(RGB[p.col].map(v => v * 0.75), true)), S); } else { S.set(A); draw(bodies[p.col], A); }
      if (sit) for (const s of [-1, 1]) { at(B, A, s * 0.12, 0.96, 0, 0); M4.rotZ(T, s * 0.52); M4.mul(B, B, T); M4.rotX(T, 0.95); M4.mul(B, B, T); draw(thighMesh, B); at(C, B, 0, -0.45, 0, -0.85); draw(shinMesh, C); }
      else for (const s of [-1, 1]) { const sw = p.down ? 0.15 * s : Math.sin(p.phase * 1 + (s > 0 ? 0 : Math.PI)) * 0.75 * mv, kn = p.down ? -0.3 : p.onGround === false ? -0.9 : -(0.12 + Math.max(0, Math.cos(p.phase + (s > 0 ? 0 : Math.PI))) * 1.05) * mv; at(B, A, s * 0.105, 0.96, 0, sw); draw(thighMesh, B); at(C, B, 0, -0.45, 0, kn); draw(shinMesh, C); }
      at(B, S, 0, 1.45, 0, p.down ? -0.8 : p.pitch + (sit ? 0.10 + 0.016 * clamp(p.mt.sp, 0, 14) : 0)); const h = p.down ? null : hold(p.wep); draw(h ? h.m : armsMesh, B); if (h) { at(C, B, ...h.p, 0); if (h.bow) { for (let i = 0; i < 12; i++) C[i] *= 1.6; const s = p.md >> 9 & 7, am = arrowOf(NET.vs || !s ? "" : MODS[0][s - 1] && MODS[0][s - 1].id); draw(am, at(M4.create(), B, ...h.ar, 0)); } mateGun(draw, p, C, guns()[p.wep] || shotgunMesh); } } };
  N.radar = (c, toR, R, scale) => { if (!N.on || N.vs) return; for (const p of mates()) { const [lx, lz] = toR(p.x, p.z); let x = lx * scale, y = lz * scale; const d = Math.hypot(x, y); if (d > 55) { x = x / d * 55; y = y / d * 55; } c.fillStyle = COLORS[p.col]; c.beginPath(); c.moveTo(R + x, R + y - 4.5); c.lineTo(R + x + 4, R + y + 3.5); c.lineTo(R + x - 4, R + y + 3.5); c.closePath(); c.fill(); } };
  function hud() {
    const menu = N.live && inMenu(); document.body.classList.toggle("mp-menu", menu);
    const lost = !ws || ws.readyState !== 1, note = menu || (lost && state !== "PLAYING" && state !== "LOBBY"); $("mpLive").style.display = note ? "block" : "none"; if (note) { const t = lost ? "Verbindung unterbrochen, neuer Versuch ..." : player.down ? "DU BIST AM BODEN" : `Spiel läuft weiter, Leben ${Math.max(0, Math.ceil(player.hp))} von ${player.maxHp}`; if ($("mpLive").textContent !== t) $("mpLive").textContent = t; $("mpLive").classList.toggle("bad", lost || player.down || player.hp < player.maxHp * 0.5); }
    const box = $("mpTags"), show = N.live && state === "PLAYING"; box.style.display = show ? "block" : "none";
    const fallen = show && !N.vs && !player.down && !rideHigh(player) ? mates().find(p => p.down && Math.hypot(p.x - player.x, p.z - player.z) < REVIVE_R) : null; helpT = fallen ? helpT + 1 / Math.max(10, currentFps || 60) : 0;
    $("mpDown").style.display = show && (player.down || fallen) ? "block" : "none"; $("mpDown").classList.toggle("help", !!fallen); if (!show) return;
    if (fallen) { $("mpDownHead").textContent = "STEHEN BLEIBEN"; $("mpDownBar").style.width = Math.min(100, helpT / REVIVE_T * 100) + "%"; $("mpDownTxt").textContent = `${fallen.name} kommt wieder auf die Beine`; }
    if (player.down) $("mpDownHead").textContent = N.vs ? "ERWISCHT" : "AM BODEN";
    if (player.down && N.vs) { $("mpDownBar").style.width = Math.min(100, N.downT / RESPAWN_T * 100) + "%"; $("mpDownTxt").textContent = `Weiter in ${Math.max(0, Math.ceil(RESPAWN_T - N.downT))} s`; }
    else if (player.down) { $("mpDownBar").style.width = (reviveT / REVIVE_T * 100) + "%"; $("mpDownTxt").textContent = reviveT > 0 ? "Dir wird aufgeholfen ..." : `Allein wieder auf in ${Math.max(0, Math.ceil(SELF_T - N.downT))} s`; }
    const W = innerWidth, H = innerHeight, V = viewM, P = projM;
    for (const p of N.players.values()) {
      if (!p.el) { const e = p.el = document.createElement("div"); e.className = "mpTag"; e.innerHTML = "<b></b><i><u></u></i><span></span>"; e.firstChild.textContent = p.name; e.style.color = COLORS[p.col]; box.appendChild(e); }
      const x = p.x, y = p.y + (p.down ? 0.9 : 2.12), z = p.z, vx = V[0]*x + V[4]*y + V[8]*z + V[12], vy = V[1]*x + V[5]*y + V[9]*z + V[13], vz = V[2]*x + V[6]*y + V[10]*z + V[14], d = -vz;
      if (!p.seen || (N.vs && (p.down || !inSight(p)))) { p.el.style.display = "none"; continue; }
      let sx = P[0] * vx / Math.max(0.1, Math.abs(d)), sy = P[5] * vy / Math.max(0.1, Math.abs(d)); const off = d < 0.1 || Math.abs(sx) > 0.94 || Math.abs(sy) > 0.9; if (off && !p.down) { p.el.style.display = "none"; continue; }
      if (off) { if (d < 0) { sx = -sx; sy = -0.8; } const m = Math.max(Math.abs(sx) / 0.9, Math.abs(sy) / 0.75, 1); sx /= m; sy /= m; }
      p.el.style.display = "block"; p.el.style.transform = `translate(-50%,-100%) translate(${((sx * 0.5 + 0.5) * W).toFixed(1)}px,${((0.5 - sy * 0.5) * H).toFixed(1)}px)`; p.el.classList.toggle("down", p.down);
      p.el.children[1].firstChild.style.width = clamp(p.hp / p.maxHp * 100, 0, 100) + "%"; const txt = p.down ? `Am Boden: 3 s danebenstehen (${Math.round(Math.hypot(x - player.x, z - player.z))} m)` : p.menu ? "im Menü" : ""; if (p.el.lastChild.textContent !== txt) p.el.lastChild.textContent = txt;
    }
  }

  // ---- lobby ---------------------------------------------------------------------------------------
  function lobbyMsg(t, bad) { $("mpMsg").textContent = t; $("mpMsg").classList.toggle("bad", !!bad); $("mpLinkOut").classList.add("hidden"); }
  function renderLobby() {
    const on = N.on; $("mpJoin").classList.toggle("hidden", on); $("mpRoom").classList.toggle("hidden", !on); if (!on) return;
    $("mpCode").textContent = N.code; const box = $("mpList"); box.textContent = "";
    const row = (name, c, note) => { const e = document.createElement("div"); e.textContent = name + (note ? "  (" + note + ")" : ""); e.style.color = COLORS[c]; box.appendChild(e); };
    row(N.name || $("mpName").value || "Jäger", N.col || 0, "du"); for (const p of N.players.values()) row(p.name, p.col, p.pid === hostPid ? "Gastgeber" : "");
    $("mpMis").value = String(curMissionIdx); $("mpDiff").value = PROG.difficulty; $("mpMode").value = N.mode; $("mpModeTxt").textContent = N.mode === "vs" ? `Gegeneinander: Jeder gegen jeden, bis jemand ${FRAGS} Mitspieler erwischt hat. Geschütze und Minen treffen nur Dinos.` : "Koop: Gemeinsam gegen die Dinos."; const alone = N.host && N.mode === "vs" && !N.players.size; document.body.classList.toggle("mp-host", N.host && !alone); $("mpStart").disabled = alone; $("mpStart").textContent = N.live ? "Neu starten" : "Spiel starten"; $("mpReturn").classList.toggle("hidden", !N.live); { const m = MISSIONS[roomInfo[0]], d = DIFFS[roomInfo[1]]; $("mpInfo").textContent = !N.host && m && d ? `Mission ${m.title.split(": ")[1]}, ${d.name}` : ""; }
    $("mpWait").textContent = alone ? "Für Gegeneinander braucht es mindestens zwei Spieler." : N.live ? "Das Spiel läuft." : N.host ? "Starte, sobald alle da sind. Nachzügler können auch später dazukommen." : "Der Gastgeber startet das Spiel.";
  }
  N.initUI = () => {
    let nm = ""; try { nm = localStorage.getItem(NAME_KEY) || ""; } catch (_) {} $("mpName").value = nm;
    MISSIONS.forEach((m, i) => { const o = document.createElement("option"); o.value = String(i); o.textContent = `${i + 1}. ${m.title.split(": ")[1]}`; $("mpMis").appendChild(o); }); for (const k in DIFFS) { const o = document.createElement("option"); o.value = k; o.textContent = DIFFS[k].name; $("mpDiff").appendChild(o); }
    const open = () => { setScreen("LOBBY"); renderLobby(); fetch("api/health", { cache: "no-store" }).then(r => r.ok ? r.json() : r.status >= 500 ? { down: true } : null).catch(e => e instanceof SyntaxError || location.protocol === "file:" ? null : { down: true }).then(h => { const ok = !!(h && h.game === "turokkrieger"); $("mpCreate").disabled = $("mpEnter").disabled = !ok; if (!ok) lobbyMsg(h && h.down ? "Der Spielserver antwortet gerade nicht. Versuch es gleich noch einmal." : "Mehrspieler läuft nur auf dem Spielserver. Diese Seite ist die Einzelspieler-Fassung.", true); }); };
    $("btnMp").addEventListener("click", open); $("mpBack").addEventListener("click", () => setScreen("START")); $("mpCreate").addEventListener("click", () => { SFX.unlock(); connect(""); });
    const enter = () => { if ($("mpEnter").disabled) return; const c = $("mpCodeIn").value.trim().toUpperCase(); if (c.length !== 5) { lobbyMsg("Der Raumcode hat 5 Zeichen.", true); return; } SFX.unlock(); connect(c); };
    $("mpEnter").addEventListener("click", enter); for (const id of ["mpCodeIn", "mpName"]) $(id).addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Enter" && $("mpCodeIn").value) enter(); });
    $("mpLeave").addEventListener("click", () => { leave(); lobbyMsg(""); }); $("mpMis").addEventListener("change", e => { if (!N.live) curMissionIdx = Number(e.target.value); if (N.host) tellRoom(0); }); $("mpDiff").addEventListener("change", e => { PROG.difficulty = e.target.value; saveProgress(); renderMissionChips(); if (N.host) tellRoom(0); });
    $("mpMode").addEventListener("change", e => { if (!N.host) return; N.mode = e.target.value; tellRoom(0); renderLobby(); }); for (const e of document.querySelectorAll(".mpToRoom")) e.addEventListener("click", () => { setScreen("LOBBY"); lobbyMsg(""); renderLobby(); });
    $("mpStart").addEventListener("click", () => { if (N.host) startPlayFromUI(Number($("mpMis").value)); });
    const share = (btn, label, box) => { const u = location.origin + location.pathname + "?raum=" + N.code, done = t => { const old = label; btn.textContent = t; setTimeout(() => { btn.textContent = old; }, 1800); };
      if (isTouchDevice && navigator.share) { navigator.share({ title: "DINO DEFENSE", text: "Spiel mit, Raumcode " + N.code, url: u }).catch(() => {}); return; }
      // a permission prompt may never answer, so the link also appears after a moment
      Promise.race([navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject(), new Promise((_, no) => setTimeout(no, 1200))]).then(() => done("Kopiert"), () => { if (box === "mpLinkOut") lobbyMsg("Diesen Link kopieren und verschicken:"); const e = $(box); e.classList.remove("hidden"); e.value = u; e.focus(); e.select(); }); };
    $("mpCopy").addEventListener("click", () => share($("mpCopy"), "Link teilen", "mpLinkOut")); $("mpPauseCopy").addEventListener("click", () => share($("mpPauseCopy"), "Link teilen", "mpPauseOut"));
    $("mpReturn").addEventListener("click", () => { setScreen("PLAYING"); if (!GFX.touchUI) lockPointer(); });
    const c = (urlParams.get("raum") || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 5); if (c) { $("mpCodeIn").value = c; $("mpJoin").classList.add("invited"); open(); }
  };
  N.test = () => ({ mode: N.mode, vs: N.vs, frags: N.frags, on: N.on, host: N.host, live: N.live, pid: N.pid, code: N.code, down: !!player.down, defs: N.defs.length, dinos: dinos.filter(d => d.state !== "DEAD").map(d => [d.id, d.kind, r2(d.x), r2(d.z), Math.ceil(d.hp)]), mates: [...N.players.values()].map(p => ({ pid: p.pid, name: p.name, x: r2(p.x), z: r2(p.z), hp: p.hp, down: !!p.down, flame: !!p.flame, kills: p.kills, frags: p.frags })), trees: trees.length + jTrees.length, treesFallen, pickups: pickups.length, deployables: deployables.length, wave, kills, myKills: N.kills || 0 });
  return N;
})();
