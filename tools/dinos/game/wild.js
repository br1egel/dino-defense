// ============================================================================
// 18c. WILDLIFE: 10 Parasaurolophus and 11 Stegosaurus live in herds (stepGiant), 12 crocodile and 13 plesiosaur in the water.
//      What sets the species apart is in WILD, next to the models. Moods of the water animals: SWIM GRAZE (basking, fishing) STALK WARN LUNGE BITE FLEE
// ============================================================================
const wade = (x, z) => WATER_Y - getHeight(x, z), HUNTERS = new Set([0, 1, 2, 5, 6]), SKY = ["NORDEN", "NORDOSTEN", "OSTEN", "SÜDOSTEN", "SÜDEN", "SÜDWESTEN", "WESTEN", "NORDWESTEN"];
const skyDir = (dx, dz) => SKY[((Math.round(Math.atan2(dx, -dz) / 0.7854) % 8) + 8) % 8];
// Parasaurolophus keep watch: hunters nearby make the whole herd call and run. The call gives the hunters away for ten seconds.
function paraWatch(d) {
  const P = NET.hunted(d), g = groupOf(d), e = Math.hypot(P.x - d.x, P.z - d.z);
  if (e < (d.young ? 9 : 6.5) && (NET.on || state === "PLAYING")) { for (const p of g.all) if (alive(p) && Math.hypot(p.x - d.x, p.z - d.z) < 9) scare(p, P, 2 + Math.random()); return; }
  let foe = null, best = runTime - (g.callT || -99) < 16 ? 11 : 27; for (const o of dinos) if (alive(o) && HUNTERS.has(o.kind)) { const l = Math.hypot(o.x - d.x, o.z - d.z); if (l < best) { best = l; foe = o; } }
  if (foe) alarm(d, foe);
}
function alarm(d, foe) {
  const g = groupOf(d); for (const p of g.all) if (alive(p) && p.mood !== "FLEE") scare(p, foe, 4 + Math.random() * 2);
  if (runTime - (g.callT || -99) < 16) return; g.callT = runTime; call(d, 10);
  for (const o of dinos) if (alive(o) && o.kind < 8 && Math.hypot(o.x - d.x, o.z - d.z) < 55) { o.spotT = runTime + 10; }
}
// A Stegosaurus turns its tail towards an intruder and strikes with it. Returns heading, speed and turn rate for stepGiant
function stegoFight(d, h, foe, gap, px, pz, P0, dist) {
  const S = d.scale, x = px / gap, z = pz / gap, on = NET.on || state === "PLAYING", back = -(x * Math.sin(d.yaw) + z * Math.cos(d.yaw)), set = (m, t) => { d.mood = m; d.moodT = t; };
  if (d.mood === "WARN") {
    if (d.moodT <= 0) {
      if (gap < 2.7 * S && (back > 0.2 || d.moodT < -0.8)) { if (!(d.angry > 0) && !d.foe) { d.angry = 6; d.selfDef = !h || runTime - h.warnT > 25; d.selfT = d.selfDef ? runTime + 9 : 0; } set("SWEEP", 1.35); d.did = false; d.atkAnim = 1; SFX.from(d).stomp(dist); }
      else if (d.angry > 0 || d.foe) { if (gap > 2.7 * S) set("CLOSE", 7); }
      else if (gap > 2.7 * S) { d.mood = "GRAZE"; d.warnCD = 4; }
    }
    return [-x, -z, 0, 1.9];
  }
  if (d.mood === "SWEEP") { if (!d.did && d.moodT < 0.78) { d.did = true; sweepHit(d); } if (d.moodT <= 0) set("REST", 0.9 + Math.random() * 0.5); return [-x, -z, 0, 0.5]; }
  if (d.mood === "CLOSE") {
    const rush = d.angry > 0 && d.moodT > 1.0;   // the shoulder hits whoever only walks backwards, then the tail follows
    if (gap < (rush ? 0.95 * S + 0.6 : 2.0 * S)) { if (rush && back < -0.6 && on && P0.y < d.y + S) { NET.hurt(P0, 24, d.x, d.z, 0.2, x * 11, z * 11, 4); if (P0 === player) addShake(0.6); SFX.from(d).thud(true); NET.sound(d, "stomp"); } set("WARN", 0.45); } else if (d.moodT <= 0) set("REST", 1); return [x, z, rush ? 11.4 : 3.7, 1.5];   // a short rush, then it tires
  }
  if (d.moodT <= 0) { // REST
    if (on && gap < 2.9 * S) set("WARN", 0.4); else if (on && (d.angry > 0 && d.hunt || d.foe) && gap < 30) set("CLOSE", 7);
    else { d.mood = "GRAZE"; d.angry = 0; d.foe = null; d.selfDef = false; d.warnCD = 5; }
  }
  return [-x, -z, 0, 1.6];
}
// The tail of the Stegosaurus: everything in the half circle behind the hips
function sweepHit(d) {
  const S = d.scale, fx = Math.sin(d.yaw), fz = Math.cos(d.yaw), hx = d.x - fx * 0.4 * S, hz = d.z - fz * 0.4 * S;
  const inside = (o, r) => { const x = o.x - hx, z = o.z - hz, l = Math.hypot(x, z) || 1; return l < 1.95 * S + r && Math.abs(o.y - d.y) < 1.6 * S && (x * fx + z * fz) / l < 0.25 ? [x / l, z / l] : null; };
  SFX.from(d).stomp(Math.hypot(player.x - d.x, player.z - d.z)); NET.sound(d, "stomp"); footDust(hx - fx * 1.2 * S, hz - fz * 1.2 * S, 1.4);
  for (const p of [player, ...(NET.on ? NET.mates() : [])]) { if (p.down || (p === player && !NET.on && state !== "PLAYING")) continue; const u = inside(p, 0.4); if (u) { NET.hurt(p, d.foe ? 16 : 46, d.x, d.z, d.foe ? 0 : 0.3, u[0] * 15 + fz * 6, u[1] * 15 - fx * 6, 6.5); if (p === player) addShake(0.9); } }
  for (const o of dinos) if (o !== d && alive(o) && o.kind !== 3 && (o.kind < 8 || o === d.foe)) { const u = inside(o, o.kind === 2 ? 1.4 : 0.5); if (u) beastHit(o, o.kind === 2 ? 75 : 190, u[0] * 15, u[1] * 15, d); }
  for (const q of deployables) if (q.active && q.type !== 2) { const u = inside(q, 0.9); if (u) { q.hp -= 260; spawnBurst(q.x, q.y + 1, q.z, 12, "spark", 7); } }
  for (const b of ruinBlocks) if (b.alive && !b.falling && inside(b, 0.5)) hitRuinBlock(b, 120, d.x, d.z);
}
// Animals without a skeleton (computed stand-ins) strike with the springs of tail and neck. Runs for hosts and guests, before the pose is worked out
function strikePose(d, dt) {
  if (d.atkAnim > (d.atkWas || 0) + 0.3) d.strikeT = 0; d.atkWas = d.atkAnim; if (d.strikeT === undefined || d.strikeT > 1.8 || getDinoMeshAndProps(d).mesh.skin) return;
  const t = d.strikeT += dt, k = (a, b) => smoothstep(a, b, t); if (d.kind === 11) d.pose[3] = 0.85 * k(0, 0.35) - 1.75 * k(0.42, 0.68) + 0.9 * k(0.85, 1.3); else d.pose[0] = -0.3 * k(0, 0.5) + 1.2 * k(0.72, 1.0) - 0.9 * k(1.15, 1.7);
}
// A guest works out the slope under a big animal by itself
function slope(d, dt) {
  const S = d.scale, nx = Math.sin(d.yaw), nz = Math.cos(d.yaw), at = (a, b) => getHeight(d.x + (nz * a + nx * b) * S, d.z + (-nx * a + nz * b) * S), on = d.y < getHeight(d.x, d.z) + 0.5 ? 1 : 0, k = 1 - Math.exp(-dt * 5), T = d.tilt || (d.tilt = [0, 0]);
  T[0] = lerp(T[0], clamp(Math.atan2(at(0, -0.5) - at(0, 0.5), S), -0.45, 0.45) * on, k); T[1] = lerp(T[1], clamp(Math.atan2(at(0.24, 0) - at(-0.24, 0), 0.48 * S), -0.3, 0.3) * 0.7 * on, k);
}
// What everybody has to hear about: worked out from the state of the animals, so guests see it as well
function wildNews(d) {
  if (d.kind < 8) { if (d.spotT > runTime && !d.spotWas && Math.hypot(player.x - d.x, player.z - d.z) < 85) { let n = d; for (const o of dinos) if (alive(o) && o.spotT > runTime && Math.hypot(o.x - player.x, o.z - player.z) < Math.hypot(n.x - player.x, n.z - player.z)) n = o; herdMsg(`WARNRUF! JÄGER IM ${skyDir(n.x - player.x, n.z - player.z)}: 10 S LANG +20 % SCHADEN`, 8); } d.spotWas = d.spotT > runTime; return; }
  if (d.kind < 12) return; const on = d.angry > 1.1 && d.mood !== "FLEE", hot = on && Math.hypot(player.x - d.x, player.z - d.z) < 17 && (d.kind === 12 ? player.y < WATER_Y + 2.5 : wade(player.x, player.z) > 0.9 && player.y < WATER_Y + 0.6);
  if (hot && !d.hotWas && !(d.newsT > runTime)) { d.newsT = runTime + 8; herdMsg(d.kind === 12 ? "KROKODIL! WEG VOM UFER!" : "MEERESSAURIER! RAUS AUS DEM WASSER!", -1); } d.hotWas = hot;
}
// ---- water ----
// Water all the way from one place to another
function swimWay(x, z, X, Z, min) { const n = Math.ceil(Math.hypot(X - x, Z - z) / 1.6); for (let i = 1; i <= n; i++) if (wade(x + (X - x) * i / n, z + (Z - z) * i / n) < min) return false; return true; }
const dryNear = (x, z, r) => { for (let i = 0; i < 10; i++) { const a = i * 0.628; if (wade(x + Math.cos(a) * r, z + Math.sin(a) * r) < 0) return true; } return false; };
// Animals that arrive late must not pop up in the view of the player
function seenNow(x, z) { const dx = x - player.x, dz = z - player.z, l = Math.hypot(dx, dz) || 1; return runTime > 1 && (dx * Math.sin(player.yaw) - dz * Math.cos(player.yaw)) / l > 0.6; }
function placeWater(kind, n) {
  const croc = kind === 12, S = [], W = croc ? 0.75 : 1.7;
  for (let x = -80; x <= 80; x += 4) for (let z = -80; z <= 80; z += 4) if (wade(x, z) > W && Math.hypot(x, z) < 82 && Math.hypot(x - player.x, z - player.z) > (croc ? 20 : 24) && (!seenNow(x, z) && (croc ? dryNear(x, z, 7) : [0, 1, 2, 3, 4, 5].filter(i => wade(x + Math.cos(i * 1.05) * 7, z + Math.sin(i * 1.05) * 7) > 1.25).length > 3))) S.push([x, z]);
  for (let i = 0; i < n; i++) {
    const L = S.filter(s => !dinos.some(o => o.kind >= 12 && Math.hypot(o.x - s[0], o.z - s[1]) < 20)); if (!L.length) return;
    const goals = [player, ...artifacts], way = s => Math.min(...goals.map(g => Math.hypot(g.x - s[0], g.z - s[1]))); if (croc && i === 0) L.sort((a, b) => way(a) - way(b)).splice(Math.ceil(L.length * 0.2));   // the first one lives close to the way of the player
    const s = L[Math.floor(Math.random() * L.length)]; spawnDino(kind, s[0], s[1]); const d = dinos[dinos.length - 1];
    d.y = WATER_Y - WILD[kind].float * d.scale; d.mood = "SWIM"; d.moodT = 0; d.home = s; d.yaw = Math.random() * 6.28; d.biteCD = 3;
  }
}
// How much dry ground lies on the way: a crocodile never goes far from the water
function dryWay(d, o) { const l = Math.hypot(o.x - d.x, o.z - d.z), n = Math.ceil(l / 0.8); let dry = 0; for (let i = 1; i <= n; i++) if (wade(d.x + (o.x - d.x) * i / n, d.z + (o.z - d.z) * i / n) < 0.1) dry += l / n; return dry; }
function waterPrey(d) {
  const croc = d.kind === 12, on = NET.on || state === "PLAYING"; let out = null, best = croc ? (d.angry > 0 ? 20 : 15) : (d.angry > 0 ? 26 : 17);
  if (on) for (const p of [player, ...(NET.on ? NET.mates() : [])]) { const l = Math.hypot(p.x - d.x, p.z - d.z); if (p.down || l > best || p.y > WATER_Y + 2.2) continue; if (croc ? dryWay(d, p) < 5 : wade(p.x, p.z) > 0.9 && p.y < WATER_Y + 0.5) { best = l; out = p; } }
  if (croc && !out) for (const o of dinos) if (alive(o) && (o.kind === 0 || o.kind === 4 || o.kind === 5 || o.kind === 10 || (o.young && o.kind === 8)) && o.y < WATER_Y + 1.5) { const l = Math.hypot(o.x - d.x, o.z - d.z); if (l < best && dryWay(d, o) < 4) { best = l; out = o; } }
  return out;
}
const playerish = o => !!o && (o === player || !!o.mate);
// Hit by a player: crocodiles turn on whoever stands close enough, otherwise they slip away; the plesiosaur dives first
function wakeWater(d, dmg, o) {
  if (d.hp <= 0) return; const by = NET.hunted(d), l = Math.hypot(by.x - d.x, by.z - d.z); d.angry = Math.max(d.angry || 0, 12);
  if (d.mood === "LUNGE" || d.mood === "BITE" || d.mood === "WARN") return;
  if (d.kind === 12 && l < 9 && !o.env && dryWay(d, by) < 5) { d.prey = by; d.biteCD = 0; return; }
  if (d.mood !== "FLEE") { d.mood = "FLEE"; d.from = by; d.moodT = 3.5 + Math.random() * 2; d.goal = null; call(d, d.kind); if (wade(d.x, d.z) > 0.6) { waterBlast(d.x, d.z, 0.5); NET.sound(d, "splash", 0); } }
}
function swimGoal(d, near, far, from) {
  const min = WILD[d.kind].deep; let out = null, bs = -1e9;
  for (let i = 0; i < 26; i++) { const a = Math.random() * 6.28, r = near + Math.random() * (far - near), x = d.x + Math.cos(a) * r, z = d.z + Math.sin(a) * r; if (Math.hypot(x, z) > 84 || wade(x, z) < min + 0.15 || !swimWay(d.x, d.z, x, z, min)) continue; const v = (from ? Math.hypot(x - from.x, z - from.z) : 0) + Math.random() * 4 + Math.min(2.5, wade(x, z)); if (v > bs) { bs = v; out = [x, z]; } }
  return out;
}
// A flat piece of bank to lie in the sun
function baskSpot(d) { for (let i = 0; i < 24; i++) { const a = Math.random() * 6.28, r = 4 + Math.random() * 11, x = d.x + Math.cos(a) * r, z = d.z + Math.sin(a) * r, w = wade(x, z), u = Math.cos(a), v = Math.sin(a); if (w < 0.12 && w > -0.75 && Math.abs(wade(x + u * 1.5, z + v * 1.5) - wade(x - u * 1.5, z - v * 1.5)) < 1.3 && Math.hypot(x, z) < 84 && swimWay(d.x, d.z, x - u * 3.2, z - v * 3.2, 0.25) && !trees.some(t => t.alive && Math.hypot(t.x - x, t.z - z) < 3) && !boulders.some(b => b.alive && Math.hypot(b.x - x, b.z - z) < 3)) return [x, z]; } return null; }
function stepWater(d, dt, slow) {
  if (!d.mood || d.mood === "WALK") { d.mood = "SWIM"; d.goal = null; }   // taken over from another host
  const B = WILD[d.kind], S = d.scale, croc = d.kind === 12, ear = Math.hypot(player.x - d.x, player.z - d.z), D = wade(d.x, d.z), afloat = D > B.float * S, set = (m, t) => { d.mood = m; d.moodT = t; d.did = false; };
  d.moodT = (d.moodT || 0) - dt; d.biteCD = Math.max(0, (d.biteCD || 0) - dt); d.angry = Math.max(0, (d.angry || 0) - dt); d.eyeT = (d.eyeT || 0) - dt; if (D > 0.5) d.burnT = 0; if (d.shockT > 0) slow *= 0.4;
  const Q = d.push || (d.push = [0, 0]), lv = d.lv || [0, 0]; Q[0] = clamp(Q[0] + (d.vx - lv[0]) * 0.6, -12, 12); Q[1] = clamp(Q[1] + (d.vz - lv[1]) * 0.6, -12, 12);
  if (d.eyeT <= 0) { d.eyeT = 0.3; if (d.mood !== "FLEE" && d.mood !== "LUNGE" && d.mood !== "BITE") d.prey = d.biteCD > 0 ? null : waterPrey(d); }
  const o = d.prey && (playerish(d.prey) || alive(d.prey)) ? d.prey : null, px = o ? o.x - d.x : 0, pz = o ? o.z - d.z : 0, gap = Math.hypot(px, pz) || 1, fx = Math.sin(d.yaw), fz = Math.cos(d.yaw);
  let wx = fx, wz = fz, want = 0, turn = croc ? 1.5 : 1.0, sink = 0, land = false, acc = 2.2; const to = (x, z) => { const l = Math.hypot(x, z) || 1; wx = x / l; wz = z / l; return l; };
  if (o && (d.mood === "SWIM" || d.mood === "GRAZE")) { if (croc && d.mood === "GRAZE" && gap > 8.5) { if (gap < 12 && playerish(o)) { set("FLEE", 4); d.from = o; d.goal = null; } } else { set("STALK", 9); if (playerish(o)) { d.selfT = runTime + 20; if (!croc) { d.angry = Math.max(d.angry, 4); call(d, 13); } } } }
  if (d.mood === "SWIM") {
    if (!d.goal && d.moodT <= 0) { const b = croc && Math.random() < 0.45 ? baskSpot(d) : null; d.goal = b || swimGoal(d, 6, croc ? 18 : 26); d.bask = !!b; d.moodT = 22; if (!d.goal) d.moodT = 3; }
    if (d.goal) { land = d.bask; const l = to(d.goal[0] - d.x, d.goal[1] - d.z); want = croc ? 1.1 : 2.1; if (l < (d.bask ? 1 : 2) || d.moodT <= 0) { const k = d.bask || (!croc && Math.random() < 0.55); d.goal = null; set(k && l < 3 ? "GRAZE" : "SWIM", d.bask ? 18 + Math.random() * 22 : 4 + Math.random() * 8); } }
  } else if (d.mood === "GRAZE") { land = true; if (d.moodT <= 0) { set("SWIM", 0); d.goal = swimGoal(d, 5, 16); d.bask = false; d.moodT = 20; } }
  else if (d.mood === "STALK") {
    if (!o || d.moodT <= 0) { set("SWIM", 1); d.goal = null; if (o) { d.biteCD = 4; d.prey = null; } }
    else { to(px, pz); want = croc ? 2.0 : 4.0; sink = croc ? 0.045 * S : 0; if (playerish(o)) { d.selfT = runTime + 20; d.angry = Math.max(d.angry, croc ? 1 : 2); }
      if (croc ? gap < 7.2 : gap < 2.5 * S) { const face = (px * fx + pz * fz) / gap; if (face > 0.7) { if (croc) { set("WARN", 0.75); call(d, 12); addWaterRipple(d.x + fx * S, d.z + fz * S, 0.9); if (playerish(o)) { d.angry = 6; } } else { set("BITE", 1.95); d.atkAnim = 1; d.angry = 6; } } else want = croc ? 0 : 0.8; } }
  } else if (d.mood === "WARN") { if (o) to(px, pz); turn = 2.2; land = true; if (d.moodT <= 0) { if (o && gap < 10) { set("LUNGE", 1.0); d.atkAnim = 1; if (D > 0.3) { waterBlast(d.x + fx * S, d.z + fz * S, 0.8); SFX.from(d).splash(ear, true); NET.sound(d, "splash", 1); } } else { set("SWIM", 0); d.goal = null; } } }
  else if (d.mood === "LUNGE") {
    land = true; acc = 34; turn = 0.9; want = d.moodT > 0.35 ? 10.5 : 0; if (o && !d.did) to(px, pz);
    if (o && !d.did && d.moodT < 0.86) { const hx = d.x + fx * 1.35 * S - o.x, hz = d.z + fz * 1.35 * S - o.z; if (Math.hypot(hx, hz) < 1.35 + (playerish(o) ? 0 : 0.3 * o.scale) && Math.abs(o.y - d.y) < 1.9) { d.did = true; if (playerish(o)) { NET.hurt(o, 36, d.x, d.z, 0.3, -fx * 5, -fz * 5, 3); if (o === player) addShake(0.8); } else beastHit(o, o.kind === 10 ? 170 : 230, -fx * 4, -fz * 4, d); } }
    if (d.moodT <= 0) { set("FLEE", 5); d.from = o || { x: d.x + fx * 4, z: d.z + fz * 4 }; d.goal = d.prey = null; d.biteCD = d.angry > 6 ? 5 : 8; }
  } else if (d.mood === "BITE") {   // the neck rears up, then strikes
    if (o && d.moodT > 1.4) to(px, pz); turn = d.moodT > 1.4 ? 1.6 : 0.02; want = d.moodT > 1.4 ? 1.2 : 0.2;   // the last half second it no longer aims: swim aside
    if (!d.did && d.moodT < 0.95) { d.did = true; const ahead = px * fx + pz * fz; if (o && ahead > 0 && ahead < 2.6 * S && Math.abs(px * fz - pz * fx) < 1.2 && Math.abs(o.y - WATER_Y) < 2) { NET.hurt(o, 30, d.x, d.z, 0.2, fx * 9, fz * 9, 4); if (o === player) addShake(0.6); } waterBlast(d.x + fx * 2.1 * S, d.z + fz * 2.1 * S, 0.45); SFX.from(d).splash(ear, false); NET.sound(d, "splash", 2); }
    if (d.moodT <= 0) { set("SWIM", 1.5); d.goal = d.prey = null; d.biteCD = 3.2; }
  } else { // FLEE: back into deep water
    const F = d.from || player; land = croc && D < B.deep; sink = afloat ? (croc ? 0.12 : 0.55) * S : 0; if (!d.goal) d.goal = D < B.deep ? wetWay(d) : swimGoal(d, 9, 24, F); acc = 6;
    if (d.goal) { if (to(d.goal[0] - d.x, d.goal[1] - d.z) < 1.8) d.goal = null; want = croc ? 4.6 : 5.0; turn = 2.0; } if (d.moodT <= 0 && D >= B.deep) { set("SWIM", 2); d.goal = null; }
  }
  // stay in the water: the first free heading next to the wanted one
  let yaw = Math.atan2(wx, wz);
  if (!land && want > 0) for (const a of [0, 0.45, -0.45, 0.9, -0.9, 1.5, -1.5, 2.3, -2.3, 3.1]) { const x = Math.sin(yaw + a), z = Math.cos(yaw + a); if (wade(d.x + x * 1.1 * S, d.z + z * 1.1 * S) > B.deep && wade(d.x + x * 2 * S, d.z + z * 2 * S) > B.deep * 0.8) { if (Math.abs(a) > 1) want *= 0.6; yaw += a; break; } }
  const df = ((yaw - d.yaw + Math.PI) % 6.283185 + 6.283185) % 6.283185 - Math.PI; d.turnV = lerp(d.turnV || 0, clamp(df * 2.4, -turn, turn) * slow, 1 - Math.exp(-dt * 5)); d.yaw += d.turnV * dt;
  const goal = want * slow * (d.mood === "LUNGE" ? 1 : clamp(1.25 - Math.abs(df) / 1.4, 0.15, 1)); d.v = (d.v || 0) + clamp(goal - (d.v || 0), -Math.max(acc, 7) * dt, acc * dt);
  const nx = Math.sin(d.yaw), nz = Math.cos(d.yaw); d.vx = nx * d.v; d.vz = nz * d.v; let X = d.x + (d.vx + Q[0]) * dt, Z = d.z + (d.vz + Q[1]) * dt; d.lv = [d.vx, d.vz]; const damp = Math.exp(-dt * 2.6); Q[0] *= damp; Q[1] *= damp;
  if ((!land && wade(X, Z) < B.deep && wade(X, Z) < D) || (croc && wade(X, Z) < -1.9 && wade(X, Z) < D)) { X = d.x; Z = d.z; d.v *= 0.7; if (!land && D >= B.deep) d.goal = null; } d.x = X; d.z = Z;
  resolveWorldColliders(d, 0.3 * S, false); if (d.mood !== "LUNGE" || d.did) giantPosts(d);
  // afloat, or belly on the ground
  const at = (a, b) => getHeight(d.x + (nz * a + nx * b) * S, d.z + (-nx * a + nz * b) * S), hf = at(0, 0.5), hb = at(0, -0.6), g = Math.max((hf + hb) / 2, getHeight(d.x, d.z)), fl = WATER_Y - B.float * S - sink + Math.sin(time * 1.3 + d.id) * 0.02 * S, ground = clamp((g - fl) / 0.3 + 0.5, 0, 1), k = 1 - Math.exp(-dt * 5);
  d.y = lerp(d.y, Math.max(g, fl), 1 - Math.exp(-dt * (sink > 0.2 * S ? 1.8 : 7))); const T = d.tilt || (d.tilt = [0, 0]); T[0] = lerp(T[0], clamp(Math.atan2(hb - hf, 1.1 * S), -0.5, 0.5) * ground, k); T[1] = lerp(T[1], clamp(Math.atan2(at(0.25, 0) - at(-0.25, 0), 0.5 * S), -0.35, 0.35) * ground, k);
  const sp = d.v; d.speed = clamp(sp / (S * 1.5), 0, 1.2); d.phase += dt * 6.28 * sp / (S * 0.8); d.wakeT = (d.wakeT || 0) - dt * (0.4 + sp);
  if (D > 0.2 && d.wakeT <= 0) { d.wakeT = 1.3; const r = croc ? 0.9 : 0.5; if (sp > 0.5) { const f = croc && d.mood === "STALK" ? 0.3 : clamp(sp * 0.25, 0.5, 1.1); addWaterRipple(d.x + nx * r * S, d.z + nz * r * S, f, true); addWaterRipple(d.x - nx * 0.9 * S, d.z - nz * 0.9 * S, f * 0.7, true); } }
  if (d.roarCD <= 0) { d.roarCD = 14 + Math.random() * 22; if (ear < 60 && d.mood !== "STALK" && Math.random() < 0.5) { d.roarNow = 1; SFX.from(d).roar(ear, d.kind); NET.sound(d, "roar", d.kind); } }
}
// The shortest way from the bank into the water
function wetWay(d) { let out = null, bs = -1e9; for (let i = 0; i < 40; i++) { const a = i * 0.785 + Math.floor(i / 8) * 0.3, r = 3 + Math.floor(i / 8) * 3, x = d.x + Math.cos(a) * r, z = d.z + Math.sin(a) * r, v = Math.min(1.5, wade(x, z)) * 4 - r * 0.6; if (v > bs) { bs = v; out = [x, z]; } } return out; }

// Bow wave and wake for the water shader. Taken from the shown movement, so guests see it too.
const wakeA = new Float32Array(16), wakeB = new Float32Array(16);
let wakeTime = 0;
function fillWakes(camX, camZ) {
  const dt = clamp(time - wakeTime, 0, 0.2), L = []; wakeTime = time; wakeA.fill(0);
  for (const d of dinos) {
    if (d.kind < 12) continue;
    const p = d.wakeP || (d.wakeP = [d.x, d.z, 0]);
    if (dt > 0) { const v = Math.hypot(d.x - p[0], d.z - p[1]) / dt; d.wakeV = v; const v0 = p[6] && v > 0.5 && p[2] > 0.25 ? 0 : alive(d) && v < 12 && wade(d.x, d.z) > 0.3 ? clamp((v - 0.3) * 0.5, 0, 1) : 0; p[2] = lerp(p[2], v0, 1 - Math.exp(-dt * (v0 > p[2] ? 2.5 : p[6] && v > 0.5 ? 4 : 0.7))); let t = d.yaw - (p[3] ?? d.yaw); t -= Math.round(t / 6.28318) * 6.28318; p[3] = d.yaw; if (v > 0.5) p[4] = lerp(p[4] || 0, clamp(t / dt / v * d.scale, -0.45, 0.45), 1 - Math.exp(-dt * 3)); p[0] = d.x; p[1] = d.z; }
    // an animal that stops and turns leaves its old wake where it lies; a new one starts when that has faded
    if (d.wakeV > 0.5 ? !p[6] || p[2] < 0.25 : !p[5]) { p[5] = [d.x, d.z, d.yaw]; p[6] = false; } else if (d.wakeV <= 0.5) p[6] = true;
    if (p[2] > 0.02) L.push([Math.hypot(d.x - camX, d.z - camZ), d, p[2], p[4] || 0, p[5]]);
  }
  L.sort((a, b) => a[0] - b[0]);
  for (let i = 0; i < Math.min(4, L.length); i++) { const d = L[i][1], q = L[i][4]; wakeA.set([q[0], q[1], Math.sin(q[2]), Math.cos(q[2])], i * 4); wakeB.set([L[i][2], d.scale, d.kind === 12 ? 1.5 : 0.75, L[i][3]], i * 4); }
  for (let i = L.length; i < 4; i++) wakeB[i * 4] = 0;
}

// Every animal keeps its own shade; made from its number, so all players see the same one
const hueOf = d => d.hue || (d.hue = [0, 1, 2].map(i => 0.88 + 0.22 * (Math.abs(Math.sin(d.id * 12.9898 + i * 78.233) * 43758.5453) % 1)));
