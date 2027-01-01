// A player made of code. Runs inside the page (eval in its scope) and uses only what a person has: walking, turning at a limited speed,
// aiming with a small error, the weapons of the mission, credits it has earned. It never changes health, position or goals.
(() => {
  const B = window.BOT = { t: 0, yaw: 0, tgt: null, thinkT: 0, log: [], deaths: [], swT: 0, stuckT: 0, sx: 0, sz: 0, side: 1, sideT: 0, evade: 0, seen: 0, harvest: 0, path: null, mode: "", took: 0 };
  const wrap = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; }, hyp = Math.hypot;
  const foe = d => d.state !== "DEAD" && (hunts(d.kind) || d.angry > 0) && !(d.post && d.post.st !== 2), body = d => { const q = getDinoSpheres(d); return [q.bx, q.by, q.bz, q.br]; };
  const clear = (x, y, z, r = 1.3) => { const e = aimEye(), dx = x - player.x, dy = y - e, dz = z - player.z, l = hyp(dx, dy, dz) || 1, D = [dx / l, dy / l, dz / l]; return raycastWorldProps(player.x, e, player.z, D, l, null, false, false) >= l - r && raycastGround(player.x, e, player.z, D, l)[3] >= l - r; };
  const bio = () => BIOMES[curBiomeIdx], mis = () => curMissionIdx;
  // Ways for a person: the animals' grid allows steeper steps than a player can climb. Uphill only where the slope holds; downhill always
  let G = { id: -1 }; const field = (x, z) => {
    if (G.id !== curMissionIdx || G.at !== misProg.lv) { G = { id: curMissionIdx, at: misProg.lv, H: new Float32Array(FL * FL), S: new Float32Array(FL * FL), F: new Map() }; for (let c = 0; c < FL * FL; c++) { const X = lvMid(c % FL), Z = lvMid(Math.floor(c / FL)); G.H[c] = getHeight(X, Z); G.S[c] = lvGrade(X, Z); } }
    const key = lvCell(z) * FL + lvCell(x); let f = G.F.get(key); if (f && runTime - f.t < 5 && runTime >= f.t) return f; if (G.F.size > 20) G.F.clear();
    const D = new Uint16Array(FL * FL).fill(65535), q = [key]; D[key] = 0; for (let i = 0; i < q.length; i++) { const c = q[i], X = c % FL, Z = (c - X) / FL; for (let k = 0; k < 4; k++) { const x2 = X + LV_N[k][0], z2 = Z + LV_N[k][1], e = z2 * FL + x2; if (x2 < 1 || z2 < 1 || x2 > FL - 2 || z2 > FL - 2 || D[e] < 65535 || !walks(e, c)) continue; D[e] = D[c] + 1; q.push(e); } }
    f = { D, t: runTime }; G.F.set(key, f); return f; };
  const walks = (a, b) => { if (!lvDry(b)) return false; const up = G.H[b] - G.H[a]; if (up < 0.15) return up > -7; const st = BIOMES[curBiomeIdx].steep || 1; if (G.S[b] > st * 0.95 || up > 2.2) return false; const mx = (lvMid(a % FL) + lvMid(b % FL)) / 2, mz = (lvMid(Math.floor(a / FL)) + lvMid(Math.floor(b / FL))) / 2; return lvGrade(mx, mz) < st * 0.95; };
  // next point on the way to x, z
  function route(x, z) {
    if (bio().trail) { const T = TRAILS[curBiomeIdx], s = trS(player.x, player.z), p = T.way.at(Math.min(T.way.L, s + 5)); return [p[0], p[1]]; }
    const l = hyp(x - player.x, z - player.z); if (!bio().lv || l < 3.5) return [x, z];
    const f = field(x, z), at = (X, Z) => lvCell(Z) * FL + lvCell(X); let c = at(player.x, player.z); if (f.D[c] === 65535) { let b = null, bd = 1e9; for (let i = -4; i < 5; i++) for (let j = -4; j < 5; j++) { const e = at(player.x + i * 2, player.z + j * 2); if (f.D[e] < 65535 && i * i + j * j < bd) { bd = i * i + j * j; b = e; } } if (b === null) { B.noway = (B.noway || 0) + 1; return null; } return [lvMid(b % FL), lvMid(Math.floor(b / FL))]; }
    let n = 0; while (n++ < 3 && f.D[c] > 0) { const X = c % FL, Z = (c - X) / FL; let best = c; for (let k = 0; k < 8; k++) { const e = (Z + LV_N[k][1]) * FL + X + LV_N[k][0]; if (k > 3 && (f.D[Z * FL + X + LV_N[k][0]] === 65535 || f.D[(Z + LV_N[k][1]) * FL + X] === 65535)) continue; if (f.D[e] < f.D[best] && walks(c, e)) best = e; } if (best === c) break; c = best; }
    return [lvMid(c % FL), lvMid(Math.floor(c / FL))];
  }
  const near = (L, ok = () => true) => { let b = null, bd = 1e9; for (const o of L) { if (!ok(o)) continue; const d = bio().lv ? field(o.x, o.z).D[lvCell(player.z) * FL + lvCell(player.x)] * 2 + hyp(o.x - player.x, o.z - player.z) * 0.1 : hyp(o.x - player.x, o.z - player.z); if (d < bd) { bd = d; b = o; } } return b && bd < 1.2e5 ? b : null; };
  const pick = t => near(pickups, p => p.active && p.type === t);
  const dry = () => { const L = WEAPONS.filter((w, i) => hasWep(i) && i !== 12 && i !== 8 && i !== 9 && i !== 6); return L.filter(w => w.mag + w.res > (w.magMax || 10) * 0.6).length < 2; };
  // where to go: [x, z, distance at which it is reached]
  function goal() {
    const m = mis(), S = misProg.lv || {}, low = NET.on && !bio().trail ? NET.mates().filter(p => p.down && hyp(p.x - player.x, p.z - player.z) < 50).sort((a, b) => hyp(a.x - player.x, a.z - player.z) - hyp(b.x - player.x, b.z - player.z))[0] : null, hp = player.hp / player.maxHp; if (!bio().trail && hp < 0.5) { const p = pick("HP"); if (p && hyp(p.x - player.x, p.z - player.z) < 70) return [p.x, p.z, 0.3, "HEILEN"]; } if (!bio().trail && dry()) { const p = pick("AMMO"); if (p) return [p.x, p.z, 0.3, "MUNITION"]; } if (low) return [low.x, low.z, 1, "AUFHELFEN"];
    if (m === 0) { const c = near(supplyCaches, c => c.active); if (c) return [c.x, c.z, 0.5, "KISTE"]; return null; }
    if (m === 1 || m === 8) { if (m === 8 && S.esc > 0) return [...CAVE.exit, 1, "FLUCHT"]; const a = near(artifacts, a => a.alive); if (a) { B.art = a; return [a.x, a.z, m === 8 ? 9 : 14, "ZIEL"]; } return null; }
    if (m === 2 || m === 5) return [generator.x, generator.z, 7, "GENERATOR"];
    if (m === 6) { if (LVL.cold < 42 && !LVL.warm || LVL.warm && LVL.cold < 90) { const f = near([FROST.camp, ...FROST.fires.filter((f, i) => S.p[i] >= 1)].map(f => ({ x: f[0], z: f[1] }))); if (f) return [f.x, f.z, 4, "WÄRMEN"]; } const f = near(FROST.fires.filter((f, i) => S.p[i] < 1).map(f => ({ x: f[0], z: f[1] }))); return f ? [f.x, f.z, 2.5, "FEUER"] : [FROST.fires[3][0], FROST.fires[3][1], 6, "GIPFEL"]; }
    if (m === 7) { const g = generator, s = CANYON.way.at(S.s - 1); return [g.x - Math.sin(g.yaw) * 4.6, g.z - Math.cos(g.yaw) * 4.6, 1.6, "RAUPE"]; }
    if (m === 9) { const c = near(supplyCaches, c => c.active); if (c) return [c.x, c.z, 0.5, "FUNKTEIL"]; if (!supplyCaches.some(c => c.active)) return [...ISLES.mast, 5, "MAST"]; const P = near(ISLES.land.map(l => ({ x: l[0], z: l[1] }))); return P ? [P.x, P.z, 6, "WARTEN AUF EBBE"] : null; }
    if (m === 10) { if (S.boss || hyp(player.x, player.z) < 24) return [0, 12, 8, "KRATER"]; return [0, 0, 8, "RAMPE"]; }
    if (bio().trail) { const e = TRAILS[curBiomeIdx].way.at(TRAILS[curBiomeIdx].way.L); return [e[0], e[1], 0, "WEG"]; }
    return [0, 0, 30, "MITTE"];
  }
  function choose(d, t, crowd) {
    const ok = i => hasWep(i) && (i === 0 ? WEAPONS[0].res > 0 : WEAPONS[i].mag + WEAPONS[i].res > 0), big = t.kind === 2 || t.kind === 7 || t.kind === 15;
    const L = big ? d > 11 ? [7, 3, 14, 2, 13, 10, 11, 1, 5, 0] : [2, 7, 13, 1, 11, 5, 4, 14, 0] : d > 13 && crowd > 2 ? [10, 3, 2, 13, 11, 5, 0, 1] : d < 11 ? [1, 2, 4, 13, 11, 5, 12] : [2, 13, 11, 5, 7, 0, 1, 14]; return L.find(ok) ?? 12;
  }
  function think() {
    B.foes = dinos.filter(foe).map(d => ({ d, l: hyp(d.x - player.x, d.y - player.y, d.z - player.z) })).sort((a, b) => a.l - b.l);
    B.tgt = null; for (const { d, l } of B.foes.slice(0, 7)) { if (l > 62) break; const b = body(d); if (clear(b[0], b[1], b[2]) || clear(b[0], b[1] + b[3], b[2])) { B.tgt = d; break; } }
    B.obj = null; const m = mis(); if (!B.tgt || B.foes[0].l > 13) { if ((m === 1 || m === 8) && B.art && B.art.alive && hyp(B.art.x - player.x, B.art.z - player.z) < 26 && clear(B.art.x, B.art.y + 2.1, B.art.z, 2)) B.obj = [B.art.x, B.art.y + 2.1, B.art.z, 1];
      if (m === 7 && misProg.lv.stop && misProg.lv.stop[0] === "G") { const g = generator, b = boulders.filter(b => b.alive && hyp(b.x - g.x, b.z - g.z) < 9).sort((a, b) => hyp(a.x - player.x, a.z - player.z) - hyp(b.x - player.x, b.z - player.z))[0]; if (b) B.obj = [b.x, b.y + 0.2, b.z, 0.8]; } }
    if (B.obj && (m === 1 || m === 8)) B.tgt = null; B.goal = goal(); if (!B.tgt && B.foes.length && (!B.goal || ["KRATER", "MITTE", "GIPFEL"].includes(B.goal[3])) && B.foes[0].d.kind !== 3) { const f = B.foes[0].d; B.goal = [f.x, f.z, 5, "JAGD"]; } B.way = B.goal && hyp(B.goal[0] - player.x, B.goal[1] - player.z) > B.goal[2] ? route(B.goal[0], B.goal[1]) : null;
  }
  // Fortress by day: two rings of walls with a gate, paid from the building material, each part set from nearby; then repairs; turrets from credits
  function build(dt) {
    const g = generator; B.bt = (B.bt || 0) - dt; if (B.bt > 0) return; B.bt = 0.45; const cx = fortCell(g.x), cz = fortCell(g.z), R = 3;
    if (nextWaveTimer > 0) { const hurt = forts.find(p => p.hp < p.maxHp - 1 && hyp(p.x - player.x, p.z - player.z) < 9); if (hurt && fortWork(hurt, 0)) { B.built = (B.built || 0) + 1; return; }
      for (let i = -R; i <= R; i++) for (const [gx, gz, o] of [[cx + i, cz - R, 0], [cx + i, cz + R + 1, 0], [cx - R, cz + i, 1], [cx + R + 1, cz + i, 1]]) { const k = i === 0 && gz === cz - R && !o ? 2 : 0; if (fortAdd(k, gx, gz, o, 0, player)) { B.built = (B.built || 0) + 1; return; } }
      const up = forts.find(p => p.k < 3 && hyp(p.x - player.x, p.z - player.z) < 9 && p.tier < 2 && fortUpCost(p) && fortMat > fortUpCost(p) + 60); if (up) { fortWork(up, 0); return; }
      const n = deployables.filter(d => d.type === 0 && d.active).length; if (n < 4 && PROG.credits > 320 && nextWaveTimer < 30) { const a = n * 1.57 + 0.78, was = [player.x, player.z]; B.turret = 1; buildMode = 0; updateBuildPreview(); if (buildPreview.valid) placeDeployable(); buildMode = -1; } }
  }
  B.buy = () => { const order = ["dmg", "hp", "rof", "hp", "dmg", "rel", "rof", "mag", "pDrn", "dmg", "hp", "rof", "pCry", "pExp", "rel", "mag"]; let n = 0; for (let r = 0; r < 4; r++) for (const id of order) if (buyUpgrade(id)) n++; return n; };
  B.step = dt => {
    B.t += dt; B.thinkT -= dt; if (B.thinkT <= 0) { B.thinkT = 0.12; think(); }
    const t = B.tgt && B.tgt.state !== "DEAD" ? B.tgt : null, near1 = B.foes.length ? B.foes[0].l : 99; if (mis() === 5 && !NET.guest) build(dt);
    // ---- feet
    let wx = 0, wz = 0, run = false; if (B.way) { const dx = B.way[0] - player.x, dz = B.way[1] - player.z, l = hyp(dx, dz) || 1; wx = dx / l; wz = dz / l; }
    const urgent = mis() === 10 && !(misProg.lv && misProg.lv.boss) || mis() === 8 && misProg.lv && misProg.lv.esc > 0 || B.goal && B.goal[3] === "HEILEN";
    if (t) { const b = body(t), dx = player.x - b[0], dz = player.z - b[2], l = hyp(dx, dz) || 1, big = t.kind === 2 ? 15 : t.kind === 7 ? 9 : 6.5; B.sideT -= dt; if (B.sideT <= 0) { B.sideT = 1.1 + Math.random() * 1.6; B.side = -B.side; } const push = urgent ? 0.15 : l < big ? 1.15 : 0, str = urgent ? 0.1 : l < 24 ? 0.75 : 0.25, go = urgent ? 1 : l < big + 3 ? 0.15 : bio().trail ? 0 : 0.7; wx = wx * go + dx / l * push - dz / l * str * B.side; wz = wz * go + dz / l * push + dx / l * str * B.side; }
    for (const f of [...tarPits.map(p => [p.x, p.z, p.r + 1.2]), ...lavaFields.map(p => [p.x, p.z, p.r + 1.6]), ...geysers.map(p => [p.x, p.z, 2.6]), ...enemyProjs.filter(p => p.z !== undefined).map(p => [p.x + (p.vx || 0) * 0.3, p.z + (p.vz || 0) * 0.3, 2.2])]) { const dx = player.x - f[0], dz = player.z - f[1], l = hyp(dx, dz) || 1; if (l < f[2]) { const k = 1.6; wx += dx / l * k; wz += dz / l * k; } else if (l < f[2] + 2.5 && dx * wx + dz * wz < 0) { wx += -dz / l * 0.9; wz += dx / l * 0.9; } }
    if (bio().trail) { const T = TRAILS[curBiomeIdx].at(player.x, player.z); if (T.d > T.W - 2.2) { const p = TRAILS[curBiomeIdx].way.at(T.s), dx = p[0] - player.x, dz = p[1] - player.z, l = hyp(dx, dz) || 1; wx = wx * 0.3 + dx / l * 1.5; wz = wz * 0.3 + dz / l * 1.5; } }
    if (bio().lv && (t || B.evade > 0)) { const l = hyp(wx, wz) || 1, X = player.x + wx / l * 2.2, Z = player.z + wz / l * 2.2; if (!bio().trail && (!lvPass(lvCell(player.z) * FL + lvCell(player.x), lvCell(Z) * FL + lvCell(X)) || bio().gulf)) { wx = B.way ? B.way[0] - player.x : -wx; wz = B.way ? B.way[1] - player.z : -wz; } }
    B.stuckT += dt; if (B.stuckT > 1) { const want = hyp(wx, wz) > 0.3; if (want && hyp(player.x - B.sx, player.z - B.sz) < 0.9) { B.evade = 0.9 + Math.random() * 0.6; B.edir = (Math.random() < 0.5 ? 1 : -1) * (0.9 + Math.random()); B.stuck = (B.stuck || 0) + 1; } B.sx = player.x; B.sz = player.z; B.stuckT = 0; }
    keys.Space = false; if (B.evade > 0) { B.evade -= dt; const c = Math.cos(B.edir), s = Math.sin(B.edir), x = wx * c - wz * s; wz = wx * s + wz * c; wx = x; if (!bio().gulf) keys.Space = B.evade > 0.5; }
    const wl = hyp(wx, wz); if (wl > 1) { wx /= wl; wz /= wl; }
    // ---- eyes and hands
    const aim = t ? (() => { const b = body(t), w = player.wep, v = w === 0 ? 74 : w === 3 ? 42 : w === 10 ? 34 : w === 11 ? 55 : 200, l = hyp(b[0] - player.x, b[2] - player.z), tt = l / v, drop = w === 0 || w === 10 ? 4.6 * tt * tt : 0; return [b[0] + (t.vx || 0) * tt, b[1] + drop + (w === 3 || w === 10 ? -b[3] * 0.7 : 0), b[2] + (t.vz || 0) * tt, b[3]]; })() : B.obj;
    let wantY = player.yaw, wantP = 0, rate = 7, l = 1; if (aim) { const dx = aim[0] - player.x, dy = aim[1] - aimEye(), dz = aim[2] - player.z; l = hyp(dx, dz) || 1; wantY = Math.atan2(dx, -dz) + Math.sin(B.t * 2.3) * 0.010 + Math.sin(B.t * 5.1) * 0.006; wantP = Math.atan2(dy, l) + Math.sin(B.t * 3.1) * 0.007; } else if (wl > 0.1) wantY = Math.atan2(wx, -wz);
    const ey = wrap(wantY - player.yaw), ep = wantP - player.pitch; player.yaw += clamp(ey * 11 * dt, -rate * dt, rate * dt); player.pitch = clamp(player.pitch + clamp(ep * 11 * dt, -4 * dt, 4 * dt), -1.35, 1.35);
    const f = Math.sin(player.yaw), q = -Math.cos(player.yaw); PAD.mz = clamp(wx * f + wz * q, -1, 1); PAD.mx = clamp(-wx * q + wz * f, -1, 1); PAD.run = PAD.mz > 0.6 && (!aim || urgent && near1 > 7) && !(bio().trail && B.foes.length);
    // ---- trigger
    B.swT -= dt; let fire = false; if (aim && !(player.reloadTimer > 0)) {
      const crowd = t ? B.foes.filter(o => hyp(o.d.x - t.x, o.d.z - t.z) < 7).length : 0, w = t ? choose(l, t, crowd) : [1, 2, 13, 11, 0].find(i => hasWep(i) && (i ? WEAPONS[i].mag + WEAPONS[i].res > 0 : WEAPONS[0].res > 0)) ?? 12; if (w !== player.wep && B.swT <= 0 && !player.charging) { switchWeapon(w); B.swT = 1.6; }
      fire = Math.abs(ey) < Math.max(0.035, aim[3] * 0.8 / l) && Math.abs(ep) < Math.max(0.05, aim[3] / l); if ((player.wep === 3 || player.wep === 10) && l < 7) fire = false; if (player.wep === 12 && l > 3.2) fire = false; if (player.wep === 1 && l > 24) fire = false; }
    const W = WEAPONS[player.wep]; if (player.wep === 0 || player.wep === 7 || player.wep === 12) { mouseDown = false; if (aim && !player.charging && player.fireCD <= 0) handlePrimaryFireDown(); if (player.charging && (fire && (player.charge > 0.93 || player.wep === 12) || !aim)) handlePrimaryFireUp(); } else { if (fire && !mouseDown) { mouseDown = true; handlePrimaryFireDown(); } else if (!fire && mouseDown) { mouseDown = false; handlePrimaryFireUp(); } }
    if (W.magMax > 0 && W.res > 0 && !(player.reloadTimer > 0) && (W.mag <= 0 || W.mag < W.magMax * 0.5 && near1 > 30)) startReload(); if (t && near1 < 2.6 && meleeCD <= 0 && player.reloadTimer > 0) meleeHit();
  };
  // in a room: the page's own clock drives the game, times as fast; the bot plays along
  B.live = times => { const own = stepGame; render = () => {}; stepGame = dt => { for (let i = 0; i < times && NET.simulating(); i++) { if (state === "PLAYING" && !player.down) B.step(dt); else { PAD.mx = PAD.mz = 0; mouseDown = false; } own(dt); } }; };
  // plays sec seconds; the picture is left out
  B.run = (sec, dt = 1 / 60) => { const T0 = performance.now(); for (let i = 0; i < sec / dt && state === "PLAYING"; i++) { time += dt; updateEnvironment(dt); B.step(dt); stepGame(dt); B.minHp = Math.min(B.minHp ?? 999, player.hp); }
    return { state, mis: mis(), t: Math.round(runTime), hp: Math.round(player.hp), wave, kills, goal: B.goal && B.goal[3], ziel: (() => { try { return MISSIONS[mis()].objLabel(); } catch (e) { return String(e); } })(), pos: [player.x, player.y, player.z].map(v => Math.round(v * 10) / 10), foes: B.foes && B.foes.length, near: B.foes && B.foes[0] ? [B.foes[0].d.kind, Math.round(B.foes[0].l), !!B.tgt] : 0, wep: player.wep, stuck: B.stuck | 0, noway: B.noway | 0, cred: PROG.credits, teile: forts.length, ms: Math.round(performance.now() - T0) }; };
})();
