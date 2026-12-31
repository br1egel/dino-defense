// ============================================================================
// 18b. HERDS: peaceful giants. They graze and wander; Triceratops warn, then charge, Brachiosaurus flee and trample.
//      Other scripts can read d.mood (GRAZE WALK WARN CHARGE REST FLEE), d.angry and d.herd (index in herds).
// ============================================================================
const HERDS = [[[8, 3], [9, 2]], [[9, 2], [8, 3]], [[8, 2]], [[8, 3]], [[8, 3], [9, 1]]];   // per mission: [kind, animals]
let herds = [], herdToken = 0, herdMsgT = -99;
const herdOf = d => herds[d.herd], alive = d => d.state !== "DEAD", herdMsg = (t, gap) => { if (runTime - herdMsgT > gap) { herdMsgT = runTime; showMsg(t, 2.4); } };
function spawnHerds() {
  herds = []; herdMsgT = -99; const token = ++herdToken;
  for (const [kind, n] of HERDS[curMissionIdx]) needGiant(kind, () => { if (token === herdToken) placeHerd(kind, CFG.quality === "low" ? Math.min(2, n) : n); });
}
const herdGround = (kind, x, z) => Math.hypot(x, z) < 84 && getHeight(x, z) > WATER_Y - (kind === 9 ? 1.6 : 0.2) && Math.hypot(x - TEMPLE_X, z - TEMPLE_Z) > 22
  && !lavaFields.some(l => Math.hypot(l.x - x, l.z - z) < l.r + 9) && !tarPits.some(l => Math.hypot(l.x - x, l.z - z) < l.r + 7) && !craters.some(l => Math.hypot(l.x - x, l.z - z) < l.r + 6) && !geysers.some(l => Math.hypot(l.x - x, l.z - z) < 8) && !(generator && Math.hypot(generator.x - x, generator.z - z) < 26);
function herdSpot(kind, x, z, near, far, keep) {
  for (let t = 0; t < 80; t++) {
    let a = Math.random() * 6.28, r = near + Math.random() * (far - near), X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r;
    if (kind === 9 && t < 40) { const q = jTrees[Math.floor(Math.random() * jTrees.length)]; if (!q || !q.alive || Math.hypot(q.x - x, q.z - z) > far + 12) continue; X = q.x + Math.cos(a) * 9; Z = q.z + Math.sin(a) * 9; }   // Brachiosaurus stay near tall trees
    if (herdGround(kind, X, Z) && Math.hypot(X - player.x, Z - player.z) > keep && !herds.some(h => h.kind !== kind && Math.hypot(h.x - X, h.z - Z) < 26)) return [X, Z];
  }
  return null;
}
// Room for one animal: firm ground, no boulder or trunk inside it
const roomAt = (kind, x, z) => { const r = kind === 9 ? 3.2 : 1.9; return herdGround(kind, x, z) && !boulders.some(b => b.alive && Math.hypot(b.x - x, b.z - z) < r + Math.max(b.sx, b.sz)) && ![trees, jTrees].some(l => l.some(t => t.alive && Math.hypot(t.x - x, t.z - z) < r)); };
function placeHerd(kind, n) {
  const at = herdSpot(kind, player.x, player.z, 38, 74, 34); if (!at) return;
  const h = { kind, x: at[0], z: at[1], t: 6 + Math.random() * 10, walk: false, all: [], warnT: -99, sumT: -99, hitSum: 0, guilty: false }, a0 = Math.random() * 6.28, yaw = Math.random() * 6.28; herds.push(h);
  for (let i = 0; i < n; i++) {
    const young = n > 2 && i === n - 1, R = kind === 9 ? 9.5 : young ? 3.3 : 6; let a = a0 + i * 6.28 / n, r = R; for (let t = 0; t < 90 && !roomAt(kind, h.x + Math.cos(a) * r, h.z + Math.sin(a) * r); t++) { a = a0 + (i + Math.random() * 0.9 - 0.45) * 6.28 / n; r = R * (0.8 + Math.random() * (0.6 + t * 0.02)); }
    if (!roomAt(kind, h.x + Math.cos(a) * r, h.z + Math.sin(a) * r)) continue;
    spawnDino(kind, h.x + Math.cos(a) * r, h.z + Math.sin(a) * r);
    const d = dinos[dinos.length - 1]; d.herd = herds.length - 1; d.slot = [Math.cos(a) * r, Math.sin(a) * r]; d.mood = "GRAZE"; d.hue = [0.90 + Math.random() * 0.22, 0.88 + Math.random() * 0.18, 0.84 + Math.random() * 0.2]; d.yaw = yaw + (Math.random() - 0.5) * 1.6; h.all.push(d);
    if (young) { d.young = true; d.scale *= 0.54; d.hp = d.maxHp = Math.round(d.maxHp * 0.3); }
  }
}
// A light hit earns a warning. Whoever shoots on, hits hard or kills turns the herd: grown Triceratops attack, the others run.
// Shooting back at an animal that charged on its own is self-defence and leaves the herd calm.
const loners = new WeakMap(), byPlayer = o => !o.beast && (!o.env || !!o.by);
const groupOf = d => { let g = herdOf(d); if (!g && !(g = loners.get(d))) loners.set(d, g = { all: [d], warnT: -99, sumT: -99, hitSum: 0 }); return g; };
// a hunter in the line of fire: the shot was probably meant for it
const hunterInLine = d => dinos.some(o => { if (!alive(o) || o.kind >= 8) return false; const x = d.x - player.x, z = d.z - player.z, t = clamp(((o.x - player.x) * x + (o.z - player.z) * z) / (x * x + z * z || 1), 0, 1); return Math.hypot(o.x - player.x - x * t, o.z - player.z - z * t) < 4; });
function provoke(d, dmg, o) {
  if (o.beast) return;
  const g = groupOf(d), dead = d.hp <= 0;
  if (!byPlayer(o)) { const at = nearHazard(d); if (dead) { for (const p of g.all) if (alive(p) && p.hp > 0 && !(p.angry > 0)) scare(p, at, 6); } else if (!(d.angry > 0) && !d.foe) scare(d, at, 3 + Math.random() * 2); return; }
  if (dead && (!(d.selfT > runTime) || g.defKills)) { if (!g.killed && !g.guilty) showMsg("HERDENBONUS VERLOREN!", 2.4); g.killed = true; }   // one kill in self-defence is forgiven
  if (d.selfT > runTime) { d.hurt = true; d.selfT = runTime + 6; if (dead) g.defKills = (g.defKills || 0) + 1; return; }
  // splash, burning ground and burning skin are no aimed shots: they frighten first and count only when they add up
  const since = runTime - g.warnT, mishap = !!o.env || !!o.fromExplode, stray = (!o.env && !o.fromExplode && hunterInLine(d)) || g.all.some(p => p.selfT > runTime);
  if (runTime - g.sumT > 25) g.hitSum = 0; if (since > 25 && !mishap) g.warnT = runTime;
  const line = !mishap && hunterInLine(d), most = Math.max(...g.all.map(p => p.maxHp)); g.sumT = runTime; g.hitSum += line ? dmg * 0.5 : dmg;
  if (!dead && !(d.angry > 0) && g.hitSum < most * (mishap ? 0.25 : line ? 0.2 : stray ? 0.14 : 0.08) && (mishap || stray || since > 25 || since < 1.3)) {
    if (mishap) scare(d, nearHazard(d), 3); else if (d.kind === 9 || d.young) scare(d, player, 4); else if (d.mood !== "WARN" && d.mood !== "CHARGE") { warn(d, 1.9); herdMsg("VORSICHT, HERDE! NOCH EIN TREFFER UND SIE GREIFEN AN!", 1.5); }
    return;
  }
  if (!g.guilty) { g.guilty = true; showMsg("HERDE ANGEGRIFFEN: BONUS VERLOREN!", 2.4); }
  const far = Math.hypot(player.x - d.x, player.z - d.z) > 75;
  for (const p of g.all) {
    if (!alive(p) || p.hp <= 0 || Math.hypot(p.x - d.x, p.z - d.z) > 50) continue;
    if (p.kind === 9 || p.young || far) scare(p, player, 8 + Math.random() * 4);
    else { if (!(p.angry > 0)) warn(p, 0.45 + Math.random() * 0.5 + (p === d ? 0 : 0.6)); p.foe = null; p.selfDef = false; p.selfT = 0; p.charges = 0; p.limit = 3; p.angry = dead && d.young ? 25 : 15 + Math.random() * 5; }
  }
}
const call = (d, kind) => { d.roarNow = 1; SFX.from(d).roar(Math.hypot(player.x - d.x, player.z - d.z), kind); };
function scare(d, from, t) { if (d.mood !== "FLEE") { d.mood = "FLEE"; call(d, d.kind); } d.from = from; d.moodT = Math.max(d.moodT || 0, t); }
function warn(d, t) { d.mood = "WARN"; d.moodT = t; call(d, 8); }
// The closest fire, lava or crater, or a point behind the animal
function nearHazard(d) {
  let best = 16, at = { x: d.x - Math.sin(d.yaw) * 5, z: d.z - Math.cos(d.yaw) * 5 };
  for (const l of [lavaFields, fireZones, craters, stormStrikes]) for (const q of l) { const e = Math.hypot(q.x - d.x, q.z - d.z); if (e < best) { best = e; at = q; } } return at;
}
// Damage done by an animal: no hit marker for the player
function beastHit(o, dmg, kx, kz, by) {
  const h = hitTimer, s = hsTimer; damageDino(o, dmg, false, kx, kz, o.x, o.y + 0.9, o.z, { ky: 5, noPerk: true, noUpgradeMul: true, beast: by || {} }); hitTimer = h; hsTimer = s;
  if (o.kind >= 8 && by) { if (alive(o)) scare(o, by, 5); const g = herdOf(o); if (g) for (const p of g.all) if (alive(p) && p.kind === 8 && !p.young && !p.foe && !(p.angry > 0) && Math.hypot(p.x - o.x, p.z - o.z) < 30) { p.foe = by; warn(p, 0.4 + Math.random() * 0.4); } }
}
// Share of the normal reward: nothing for calves, little for peaceful animals, all of it in self-defence.
// When an animal lands the last hit, the damage done by the player counts, and a boss always pays in full
function preyShare(d, o) {
  if (d.young) return 0; const own = Math.min(1, (d.byPlayer || 0) / d.maxHp);
  if (d.kind >= 8) return o.beast ? own * 0.25 : d.selfT > runTime && groupOf(d).defKills === 1 ? 1 : 0.25;
  return !o.beast || d.kind === 2 ? 1 : Math.max(own, herdOf(o.beast) && herdOf(o.beast).guilty ? 0.5 : 0);
}
// A calf close to a small hunter that has lost sight of the player
function calfNear(d) { for (const h of herds) for (const c of h.all) if (c.young && alive(c) && Math.hypot(c.x - d.x, c.z - d.z) < 15) return c; return null; }
// Where to stand so that the snout meets an outer bough of a jungle tree.
// w: 0 neck up, 1 neck forward; snout height and reach of both poses come from tools/dinos/brachio.py
function boughOf(t, S, x, z) {
  let out = null;
  for (let i = 1; i < 9; i++) {
    const L = J_LOBES[i], c = Math.cos(t.yaw), s = Math.sin(t.yaw), dx = (L[0] * c + L[2] * s), dz = (-L[0] * s + L[2] * c), l = Math.hypot(dx, dz), y = t.y + (L[1] - 0.5) * t.hScale;
    let w = 0.5, X = 0, Z = 0, up = 0; for (let k = 0; k < 2; k++) { const r = l + 0.6 + lerp(1.60, 1.96, w) * S; X = t.x + dx / l * r; Z = t.z + dz / l * r; up = (y - Math.max(getHeight(X, Z), WATER_Y - 0.55 * S)) / S; w = clamp((2.39 - up) / 0.55, 0, 1); }
    const far = Math.hypot(X - x, Z - z); if (up > 2.47 || up < 1.78 || !herdGround(9, X, Z) || (out && out.far < far) || jTrees.some(o => o !== t && o.alive && Math.hypot(o.x - X, o.z - Z) < 3)) continue; out = { x: X, z: Z, w, far };
  }
  return out;
}
function stepGiant(d, dt, rawDt, slow, dist) {
  const S = d.scale, big = d.kind === 9, fx = Math.sin(d.yaw), fz = Math.cos(d.yaw), h = herdOf(d);
  if (d.foe && (!alive(d.foe) || Math.hypot(d.foe.x - d.x, d.foe.z - d.z) > 26)) d.foe = null;
  const foe = d.foe || player, px = foe.x - d.x, pz = foe.z - d.z, gap = Math.hypot(px, pz) || 0.001;
  d.mood = d.mood || "GRAZE"; d.moodT = (d.moodT || 0) - dt; d.warnCD = Math.max(0, (d.warnCD || 0) - dt); d.dazed = Math.max(0, (d.dazed || 0) - dt); if (!d.dazed) d.angry = Math.max(0, (d.angry || 0) - dt);
  // black holes and shockwaves changed d.vx and d.vz since the last step: that push lives on for a moment
  const P = d.push || (d.push = [0, 0]), hv = big ? 0.35 : 0.7, lv = d.lv || [0, 0]; P[0] = clamp(P[0] + (d.vx - lv[0]) * hv, -14, 14); P[1] = clamp(P[1] + (d.vz - lv[1]) * hv, -14, 14);
  if (d.shockT > 0) slow *= 0.4;
  let wx = fx, wz = fz, want = 0, turn = big ? 0.42 : 1.2, smash = false;
  const face = () => { wx = px / gap; wz = pz / gap; };
  // hunters nearby: Triceratops go for them, Brachiosaurus only fear the T-Rex
  d.eyeT = (d.eyeT || Math.random()) - dt;
  if (d.eyeT <= 0 && (d.mood === "GRAZE" || d.mood === "WALK")) {
    d.eyeT = 0.5; if (!d.young) for (const o of dinos) if (alive(o) && (o.kind < 3 || o.kind === 6)) { const e = Math.hypot(o.x - d.x, o.z - d.z); if (big ? o.kind === 2 && e < 26 : e < (o.kind === 2 ? 15 : 9)) { if (big) scare(d, o, 7); else if (d.warnCD <= 0) { d.foe = o; warn(d, 0.8); if (dist < 45) herdMsg("TRICERATOPS GREIFT DIE JÄGER AN!", 12); } break; } }
  }
  if (d.mood === "GRAZE" || d.mood === "WALK") {
    if (h && h.all.find(alive) === d) { // the first living animal leads
      if (!(h.groundT > runTime)) { h.groundT = runTime + 2; if (!herdGround(d.kind, h.x, h.z)) { h.walk = false; h.t = 0; } }   // a crater or fire took the spot
      h.t -= dt; if (h.t <= 0) { h.walk = !h.walk; h.t = h.walk ? 40 : (big ? 36 : 14) + Math.random() * 16; if (h.walk) { const to = herdSpot(d.kind, h.x, h.z, 22, 48, 14); if (to) { h.x = to[0]; h.z = to[1]; } else h.walk = false; } }
      if (h.walk && h.t < 37 && h.all.every(o => o.state === "DEAD" || o.mood !== "WALK")) { h.walk = false; h.t = (big ? 36 : 14) + Math.random() * 16; }
    }
    let tx = h ? h.x + d.slot[0] : d.x, tz = h ? h.z + d.slot[1] : d.z;
    // Brachiosaurus browse: each one walks up to a tree of its own and eats from an outer bough
    if (big && h && !h.walk && !d.eat && !(d.seekT > runTime)) { d.seekT = runTime + 6; let best = 38; for (const t of jTrees) if (t.alive && t.state === "STANDING" && Math.hypot(t.x - tx, t.z - tz) < 42 && !h.all.some(o => o !== d && o.eat && Math.hypot(o.eatX - t.x, o.eatZ - t.z) < 18)) { const e = boughOf(t, S, tx, tz); if (e && e.far < best) { best = e.far; d.eat = t; d.eatX = e.x; d.eatZ = e.z; d.eatW = e.w; } } }
    if (d.eat && (h.walk || !d.eat.alive || d.eat.state !== "STANDING")) d.eat = null;
    if (d.eat) { tx = d.eatX; tz = d.eatZ; }
    const dx = tx - d.x, dz = tz - d.z, l = Math.hypot(dx, dz) || 1, far = d.mood === "WALK" ? (d.eat ? 1 : 2.4) : (d.eat ? 3 : 6);
    d.mood = l > far ? "WALK" : "GRAZE"; if (d.eat && d.mood === "GRAZE") { const e = Math.hypot(d.eat.x - d.x, d.eat.z - d.z) || 1; wx = (d.eat.x - d.x) / e; wz = (d.eat.z - d.z) / e; } if (d.mood === "WALK") { wx = dx / l; wz = dz / l; want = (big ? 1.9 : 1.45) * (l > 24 ? 1.7 : 1); }
    if (d.roarCD <= 0) { d.roarCD = 16 + Math.random() * 26; if (dist < 80 && Math.random() < 0.6) { SFX.from(d).roar(dist, d.kind); d.roarNow = 1; } }
    if (!big && !d.young && dist < 12.5 && d.warnCD <= 0 && state === "PLAYING") { warn(d, 1.9); herdMsg("TRICERATOPS WARNT DICH: ABSTAND HALTEN!", 15); }
  } else if (d.mood === "WARN") {
    face(); turn = 2.1;
    if (Math.random() < dt * 4) footDust(d.x + fx * S * 0.6, d.z + fz * S * 0.6, 0.8);
    if (d.moodT <= 0) {
      if (d.angry > 0 || gap < 16) { if (!(d.angry > 0) && !d.foe) { d.angry = 8; d.limit = 1; d.charges = 0; d.selfDef = !h || runTime - h.warnT > 25; d.selfT = d.selfDef ? runTime + 9 : 0; d.hurt = false; } d.charges = (d.charges || 0) + 1; d.mood = "CHARGE"; d.moodT = 3.4; d.hitSet = new Set(); d.stuckT = 0; SFX.from(d).stomp(dist); }
      else { d.mood = "GRAZE"; d.warnCD = 5; d.foe = null; }
    }
  } else if (d.mood === "CHARGE") {
    // aims while it comes closer, then runs straight on, so a step aside saves you
    const ahead = px * fx + pz * fz; if (gap > 7 && ahead > 0) face(); turn = d.v < 3 ? 1.9 : 0.62; want = 8.8; smash = true;
    if (d.moodT <= 0 || ahead < -9 || (d.moodT < 2.4 && ahead < 0 && gap > 9)) { d.mood = "REST"; d.moodT = 1.1 + Math.random() * 0.8; }
  } else if (d.mood === "REST") {
    // out of breath after its charges, or the intruder has left: back to the herd
    const off = h ? Math.hypot(player.x - h.x, player.z - h.z) : 0, done = d.foe || (d.selfDef && d.wasDazed) || d.charges >= (d.limit || 1) || off > (d.limit > 1 ? 60 : 25);
    if (d.angry > 0 && !d.dazed && !done) { face(); turn = 1.7; }
    if (d.moodT <= 0) { if (d.angry > 0 && !done && dist < 60 && state === "PLAYING") { d.mood = "WARN"; d.moodT = 0.5; d.roarNow = Math.random() < 0.5 ? 1 : 0; } else { if (d.selfDef && d.wasDazed && !d.hurt) { gainRewards(25, 0); showMsg("TRICERATOPS BERUHIGT: +25 XP", 2); } d.selfDef = d.wasDazed = false; if (d.hurt) scare(d, player, 5); else d.mood = "GRAZE"; d.hurt = false; d.angry = 0; d.charges = 0; d.foe = null; d.warnCD = 12; if (h && Math.hypot(h.x - d.x, h.z - d.z) > 30) { h.x = d.x; h.z = d.z; } } }
  } else { // FLEE
    const F = d.from || player, l = Math.hypot(d.x - F.x, d.z - F.z) || 1; wx = (d.x - F.x) / l; wz = (d.z - F.z) / l; want = big ? 5.0 : 6.2; turn = big ? 0.6 : 1.8; smash = big;
    if (d.moodT <= 0) { d.mood = "GRAZE"; if (h) { h.x = clamp(d.x, -70, 70); h.z = clamp(d.z, -70, 70); h.walk = false; h.t = 10; } }
  }
  // steering: solid things ahead, other giants, the edge of the valley
  if (want > 0) {
    const ax = d.x + fx * S * 0.9, az = d.z + fz * S * 0.9; let sx = 0, sz = 0; const push = (x, z, r, k) => { const ex = ax - x, ez = az - z, l = Math.hypot(ex, ez); if (l < r && l > 0.01) { const f = (1 - l / r) * k; sx += ex / l * f; sz += ez / l * f; } };
    push(TEMPLE_X, TEMPLE_Z, 17, 5); for (const l of lavaFields) push(l.x, l.z, l.r + 5, 4); for (const l of tarPits) push(l.x, l.z, l.r + 4, 3); for (const l of craters) push(l.x, l.z, l.r + 4, 5); for (const l of fireZones) push(l.x, l.z, l.r + 4, 5); if (d.wall && d.wall.active && d.wallT > runTime) push(d.wall.x, d.wall.z, 7, 6);
    if (!smash) { for (const b of boulders) if (b.alive) push(b.x, b.z, Math.max(b.sx, b.sz) + 0.9 * S, 2.2); for (const arr of [trees, jTrees]) for (const t of arr) if (t.alive && t.state === "STANDING") push(t.x, t.z, 1 + 0.9 * S, 1.8); for (const b of ruinBlocks) if (b.alive) push(b.x, b.z, 1 + 0.8 * S, 1.6); }
    if (d.mood !== "CHARGE") for (const o of dinos) if (o !== d && o.kind >= 8 && o.state !== "DEAD") push(o.x, o.z, (S + o.scale) * 1.05, 1.6);
    const R = Math.hypot(d.x, d.z); if (R > 86) { const k = (R - 86) / 9; sx -= d.x / R * k; sz -= d.z / R * k; }
    const q = d.mood === "CHARGE" ? (d.wallT > runTime ? 0.4 : 0.12) : 0.55; wx += sx * q; wz += sz * q;
  }
  const df = ((Math.atan2(wx, wz) - d.yaw + Math.PI) % 6.283185 + 6.283185) % 6.283185 - Math.PI, rate = clamp(df * 2.6, -turn, turn) * slow;
  d.turnV = lerp(d.turnV || 0, rate, 1 - Math.exp(-dt * 5)); d.yaw += d.turnV * dt;
  const goal = want * slow * (d.mood === "CHARGE" ? 1 : clamp(1.25 - Math.abs(df) / 1.5, 0.12, 1)), acc = goal > (d.v || 0) ? (d.mood === "CHARGE" ? 7.5 : 2.4) : 6; d.v = (d.v || 0) + clamp(goal - (d.v || 0), -acc * dt, acc * dt);
  const nx = Math.sin(d.yaw), nz = Math.cos(d.yaw), ox = d.x, oz = d.z; d.vx = nx * d.v; d.vz = nz * d.v; d.x += (d.vx + P[0]) * dt; d.z += (d.vz + P[1]) * dt; d.lv = [d.vx, d.vz]; const damp = Math.exp(-dt * 2.6); P[0] *= damp; P[1] *= damp;
  // whatever stands in the way of a running giant
  const hitR = (big ? 0.30 : 0.42) * S, run = smash && d.v > 2.5;
  if (d.v > 0.6 && (run || big)) for (const arr of [trees, jTrees]) for (const t of arr) if (t.alive && t.state === "STANDING" && Math.hypot(t.x - d.x, t.z - d.z) < 2.2 * S && trunkGap(d, t.x, t.z) < hitR + 0.45) { t.giant = true; hitTree(t, 400, d.x, d.z, false); d.v *= 0.86; }
  if (run) {
    for (const b of boulders) if (b.alive && trunkGap(d, b.x, b.z) < hitR + Math.max(b.sx, b.sz) * 0.7) { hitBoulder(b, 150); d.v *= 0.6; addShake(0.3, dist); }
    for (const b of ruinBlocks) if (b.alive && !b.falling && b.y < d.y + S && trunkGap(d, b.x, b.z) < hitR + 0.7) hitRuinBlock(b, 150, d.x, d.z);
    for (const q of deployables) if (q.active && q.type !== 2 && !(d.hitSet && d.hitSet.has(q)) && trunkGap(d, q.x, q.z, 0.75, 1.5) < hitR + 1.1) { (d.hitSet || (d.hitSet = new Set())).add(q); q.hp -= big ? 260 : 220; spawnBurst(q.x, q.y + 1, q.z, 10, "spark", 6); if (!big && q.type === 1) { d.v *= 0.25; d.mood = "REST"; d.moodT = d.dazed = 3.5; d.wasDazed = true; d.wall = q; d.wallT = runTime + 14; addShake(0.5, dist); if (dist < 40) showMsg(d.selfDef ? "TRICERATOPS BETÄUBT! LASS ES ZIEHEN: +25 XP" : "TRICERATOPS BETÄUBT! FLANKE UNGESCHÜTZT!", 2.4); P[0] -= nx * 5; P[1] -= nz * 5; } }
    for (const o of dinos) if (o !== d && o.state !== "DEAD" && o.kind !== 3 && o.kind < 8 && !(o.trampT > runTime) && Math.abs(o.x - d.x) < 9 && Math.abs(o.z - d.z) < 9 && trunkGap(d, o.x, o.z, 0.75, big ? 0.75 : 1.5) < hitR + (o.kind === 2 ? 1.6 : 0.6)) { o.trampT = runTime + 1.2; const e = Math.hypot(o.x - d.x, o.z - d.z) || 1; beastHit(o, big ? 260 : 170, (o.x - d.x) / e * 9 + nx * 6, (o.z - d.z) / e * 9 + nz * 6, d); }
  }
  // the player: rammed by the horns, trampled, or simply pushed aside
  const g = trunkGap(d, player.x, player.z, big ? 0.6 : 0.85, big ? 0.6 : 1.55), low = player.y < d.y + S * 0.8;
  if (run && low && g < hitR + 0.45 && !(d.ramT > runTime) && state === "PLAYING") {
    d.ramT = runTime + 3; d.atkAnim = big ? 0 : 1; if (!big) d.moodT = Math.min(d.moodT, 0.9); hurtPlayer(d.foe ? 15 : big ? 30 : 42, d.x, d.z, d.foe ? 0 : 0.35); addShake(0.9); const e = dist || 1; player.vx += nx * 12 + px / e * 5; player.vz += nz * 12 + pz / e * 5; player.vy = Math.max(player.vy, 6); player.onGround = false;
  } else if (low) {
    const posts = big ? [[0.22, 0.45], [-0.22, 0.45], [0.2, -0.44], [-0.2, -0.44]] : [[0, 0.9], [0, 0.4], [0, -0.1], [0, -0.55]], r = (big ? 0.1 : 0.36) * S + 0.35;
    for (const [a, b] of posts) { const ex = player.x - (d.x + (nz * a + nx * b) * S), ez = player.z - (d.z + (-nx * a + nz * b) * S), l = Math.hypot(ex, ez); if (l < r && l > 0.001) { player.x += ex / l * (r - l); player.z += ez / l * (r - l); } }
  }
  resolveWorldColliders(d, (big ? 0.2 : 0.36) * S, false);
  if (d.mood === "CHARGE" && d.v > 4) { if (Math.hypot(d.x - ox, d.z - oz) < d.v * dt * 0.45) d.stuckT += dt; else d.stuckT = 0; if (d.stuckT > 0.15) { d.v = 0; d.mood = "REST"; d.moodT = 2.6; addShake(0.7, dist); spawnBurst(d.x + nx * S * 1.4, d.y + 1, d.z + nz * S * 1.4, 14, "dust", 6); SFX.from(d).thud(true); } }
  // stand on the slope: legs front and back, left and right
  const at = (a, b) => getHeight(d.x + (nz * a + nx * b) * S, d.z + (-nx * a + nz * b) * S), hf = at(0, 0.45), hb = at(0, -0.45), hl = at(0.24, 0), hr = at(-0.24, 0), k = 1 - Math.exp(-dt * 6);
  const T = d.tilt || (d.tilt = [Math.atan2(hb - hf, 0.9 * S), 0]); T[0] = lerp(T[0], clamp(Math.atan2(hb - hf, 0.9 * S), -0.45, 0.45), k); T[1] = lerp(T[1], clamp(Math.atan2(hl - hr, 0.48 * S), -0.3, 0.3) * 0.6, k);
  d.y = lerp(d.y, Math.max((hf + hb) / 2, WATER_Y - (big ? 0.55 : 0.5) * S), 1 - Math.exp(-dt * 12));
  const sp = Math.max(d.v, Math.abs(d.turnV) * S * 0.3); d.speed = clamp(sp / (S * 1.5), 0, 1.2); d.phase += dt * 6.28 * sp / (S * (big ? 0.7 : 0.9));
  d.stompDist += d.v * dt; const stride = big ? 1.5 : (d.v > 4 ? 1.75 : 1.2);
  if (d.stompDist > stride) {
    d.stompDist = 0; const wet = getHeight(d.x, d.z) < WATER_Y, side = d.side = -(d.side || 1), sx = d.x + (nz * side * 0.22 + nx * 0.4) * S, sz = d.z + (-nx * side * 0.22 + nz * 0.4) * S;
    if (big || d.v > 4) { SFX.from(d).stomp(dist); shake = Math.min(2.4, shake + (big ? 0.26 : 0.18) * clamp(1 - dist / 34, 0, 1)); }
    if (wet) addWaterRipple(sx, sz, big ? 1.2 : 0.7); else if (d.v > 4 || big) footDust(sx, sz, (big ? 1.7 : 1.2) * (d.v > 3 ? 1 : 0.6));
    pressGrass(sx, sz, 0.3 * S);
  }
}

