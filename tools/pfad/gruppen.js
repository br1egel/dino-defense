// PFAD-GRUPPEN-ANFANG (source: tools/pfad/gruppen.js)
// ============================================================================
// 18d. MISSIONS 12 TO 14: long trails. Groups of enemies keep to their area, see and hear only so far, and can be passed unnoticed
//      misProg.lv: cp reached area, lives left, up which groups have been placed (bits), al which have raised the alarm (bits)
//      d.post: a area, m mode, st 0 calm 1 wary 2 hunting 3 on the way back, g how sure it is (1 = found), hx/hz home
// ============================================================================
const TR = { crew: [], gate: [] };
const trReset = () => { Object.assign(TR, { crew: [], look: 0, rec: 0, cp: 0, safe: null, safeT: 0, st: 0, g: 0, quiet: 0, good: "", gate: [], told: -9, front: 0 }); trSneak(false); };
const trOn = () => lvOn() && !!BIOMES[curBiomeIdx].trail, trS = (x, z) => TRAILS[curBiomeIdx].way.near(x, z).s;
const POST_SEE = { 0: 24, 1: 27, 2: 30, 3: 27, 4: 15, 5: 24, 6: 27, 7: 17, 14: 28, 15: 25, 16: 30 }, POST_EYE = { 2: 3.6, 3: 0.4, 7: 1.0 }, POST_TOP = { 1: 2.7, 2: 5.8, 3: 1.4, 4: 1.0, 7: 2.3 };
const LOUD = [8, 44, 44, 58, 24, 34, 40, 50, 80, 58, 36, 14];   // by weapon: how far a shot can be heard, in metres
const trPosts = i => (POSTS[curBiomeIdx] || [])[i];
// Fires burn where warriors stand guard; the same on every screen
function trFires() { const T = TRAILS[curBiomeIdx]; if (!T) return []; return T.fires || (T.fires = T.areas.flatMap((a, i) => { const p = trPosts(i); if (!p || p[0] !== "guard" && !(BIOMES[curBiomeIdx].dark && p[0] === "sleep")) return []; return [postSpot(i, 0, 2.4)]; })); }
// The place of a group: on one side of its area, so that the other side stays open. u along the way, v further out
function postSpot(i, u, v) { const T = TRAILS[curBiomeIdx], a = T.areas[i], [x, z, w] = T.way.at(a.s + u), k = (i & 1 ? 1 : -1) * (a.r * 0.60 + v); return [x + Math.cos(w) * k, z - Math.sin(w) * k]; }
function trPut(i) { const T = TRAILS[curBiomeIdx], s = T.gates[i] + (i ? 3 : 5), p = T.way.at(s), q = T.way.at(s + 5); player.x = p[0]; player.z = p[1]; player.y = getHeight(p[0], p[1]); player.vx = player.vy = player.vz = 0; player.yaw = Math.atan2(q[0] - p[0], -(q[1] - p[1])); TR.safe = [p[0], p[1]]; trSeat(); }
// The animal under the rider comes along, or the saddle would pull them straight back
function trSeat() { if (riding) { const m = mount; m.x = player.x; m.z = player.z; m.y = getHeight(m.x, m.z); m.yaw = Math.PI - player.yaw; m.sp = m.vx = m.vz = 0; m.lwx = undefined; } }

// ---- what an enemy notices ---------------------------------------------------------------------------
function trCrew() {
  const b = BIOMES[curBiomeIdx], wet = ENV.rainAmt > 0.1 ? 1 : 0, F = trFires();
  TR.crew = runTime < TR.quiet ? [] : NET.crew().filter(p => !p.down).map(p => {
    const v = p === player ? Math.hypot(player.vx, player.vz) : p.v || 0, low = !!p.crouch, near = r => o => Math.hypot(o.x - p.x, o.z - p.z) < r * o.s + 0.5, brush = low && (bushes.some(near(1.0)) || ferns.some(near(0.9))), lit = !b.dark ? 1 : F.some(f => Math.hypot(f[0] - p.x, f[1] - p.z) < 10) ? 1.05 : 0.68;
    const ride = p === player && typeof riding !== "undefined" && riding && mount.sp > 9;
    return { p, s: trS(p.x, p.z), brush, eye: (low ? 0.46 : 1) * (v < 0.6 ? 0.85 : v > 10 ? 1.25 : 1) * (brush ? 0.42 : 1) * (b.dark && p.lamp ? 1.5 : lit) * (wet ? 0.85 : 1), ear: (ride ? 30 : v < 0.6 ? 0 : low ? 2.2 : v > 10 ? 17 : v > 6.5 ? 9.5 : 5) * (wet ? 0.6 : 1) };
  });
}
function postSense(d, dt) {
  const o = d.post, R = POST_SEE[d.kind] || 24, hunt = o.st === 2, own = hunt ? trS(d.x, d.z) : o.s; let up = 0;
  for (const c of TR.crew) {
    if (Math.abs(c.s - own) > 58) continue; const p = c.p, l = Math.hypot(p.x - d.x, p.z - d.z), a = Math.abs(_wrap((Math.atan2(p.x - d.x, p.z - d.z) - d.yaw) % 6.2832)), far = R * (hunt ? 1.6 : o.st === 1 ? 1.15 : 1) * (hunt ? 1 : c.eye) * (hunt || a < 0.95 ? 1 : a < 1.75 ? 0.5 : 0.12);
    if (!d.nap && l < Math.max(far, 1.8) && warSees(d, p, d.x, d.z, (POST_EYE[d.kind] || 1.4) / (d.kind === 2 ? 1 : d.scale || 1))) { up = Math.max(up, 0.45 + 2.6 * (1 - l / Math.max(far, 1.8))); o.px = p.x; o.pz = p.z; if (hunt) o.seen = runTime; }
    const ear = c.ear * (d.nap ? 0.62 : 1); if (l < ear) { up = Math.max(up, 0.35 + 0.9 * (1 - l / ear)); o.px = p.x; o.pz = p.z; }
  }
  if (hunt) return; o.g = clamp(o.g + (up > 0 ? up : o.st === 1 ? -0.16 : -0.3) * dt, 0, 1);
  if (o.g >= 1) postAlarm(d); else if (o.g > 0.38 && o.st !== 1) postState(d, 1);
}
function postState(d, st) { const o = d.post; if (o.st !== st) o.chg = runTime; o.st = st; o.t = 0; o.go = null; d.nap = st === 0 && o.m === "sleep"; if (d.kind > 13 && st !== 2) { d.wm = null; d.cov = null; d.wf = 0; d.aimP = 0; } }
// One calls, the whole group hunts
function postAlarm(d) {
  const S = misProg.lv, a = d.post.a, told = dinos.some(o => o.post && o.post.a === a && o.post.st === 2 && o.state !== "DEAD"); S.al |= 1 << a;
  for (const o of dinos) if (o.post && o.post.a === a && o.state !== "DEAD" && (o === d || Math.hypot(o.x - d.x, o.z - d.z) < 45)) { if (o.post.st !== 2) { postState(o, 2); o.roarCD = 1 + Math.random() * 3; o.specialCD = Math.max(o.specialCD, 1.2); o.atkCD = Math.max(o.atkCD, 0.7); } o.post.g = 1; o.post.seen = runTime; }
  if (!told) { d.roarNow = 1; huntCall(d); NET.sound(d, "hunt", d.kind); }
}
// Shots and blasts: near ones give the shooter away, far ones make them look
function trNoise(x, z, r) {
  if (NET.guest || !trOn() || runTime < TR.quiet) return; const s = trS(x, z); if (ENV.rainAmt > 0.1) r *= 0.75;
  for (const d of dinos) { const o = d.post; if (!o || o.st === 2 || d.state === "DEAD") continue; const l = Math.hypot(d.x - x, d.z - z) / (d.nap ? 0.8 : 1); if (l > r || Math.abs(o.s - s) > r * 1.3) continue; o.px = x; o.pz = z; if (l < r * 0.5) postAlarm(d); else { o.g = Math.max(o.g, 0.72); if (o.st !== 1) postState(d, 1); } }
}
// While a group hunts, the gate behind its area is shut: beat it, or get out of its sight. Every screen sees this for itself
const trShut = i => i > 0 && dinos.some(d => d.post && d.post.a === i - 1 && d.post.st === 2 && d.state !== "DEAD");
function trGates(dt) {
  const T = TRAILS[curBiomeIdx]; for (let i = 1; i < T.gates.length; i++) { const shut = trShut(i), k = TR.gate[i] || 0; TR.gate[i] = clamp(k + (shut ? 2.2 : -1.1) * dt, 0, 1); if (shut && k === 0) { const [x, z] = T.way.at(T.gates[i]); SFX.from({ x, y: getHeight(x, z), z }).stomp(Math.hypot(x - player.x, z - player.z)); } }
  const P = riding ? mount : player, r = riding ? 2.4 : 1.0, s = trS(P.x, P.z); for (let i = 1; i < T.gates.length; i++) if (TR.gate[i] > 0.35 && Math.abs(s - T.gates[i]) < r) {
    const [, , a] = T.way.at(T.gates[i]), k = (s < T.gates[i] ? -1 : 1) * (r + 0.02 - Math.abs(s - T.gates[i])), v = P.vx * Math.sin(a) + P.vz * Math.cos(a); P.x += Math.sin(a) * k; P.z += Math.cos(a) * k; if (v * k < 0) { P.vx -= Math.sin(a) * v; P.vz -= Math.cos(a) * v; if (riding) P.sp = 0; }
    if (!(runTime - TR.told < 9 && TR.told <= runTime)) { TR.told = runTime; showMsg("DAS TOR IST ZU: BESIEGE SIE ODER TAUCH UNTER", 3); } }
}
// ---- what an enemy does while it does not hunt --------------------------------------------------------
function postHome(d) { const o = d.post, a = TRAILS[curBiomeIdx].areas[o.a]; o.s = a.s; o.m = (trPosts(o.a) || ["roam"])[0]; const p = postSpot(o.a, 0, 0), q = d.id * 2.4, calm = o.st === 0 && d.kind !== 3 && o.m !== "patrol"; o.hx = calm ? d.x : p[0] + Math.cos(q) * 2.4; o.hz = calm ? d.z : p[1] + Math.sin(q) * 2.4; o.px = d.x; o.pz = d.z; o.t = 0; o.yaw = d.yaw; o.hp = d.hp; o.g = o.g || 0; o.seen = runTime; }   // after a change of host
function postGo(d, dt, x, z, spd, face) {
  if (d.kind > 13) return warMove(d, dt, x, z, spd, face, null, true);
  const dx = x - d.x, dz = z - d.z, l = Math.hypot(dx, dz) || 1e-3; let ux = dx / l, uz = dz / l;
  if (d.kind === 3) {   // glides in circles over its place
    const h = Math.max(getHeight(x, z), WATER_Y) + 9.5, k = clamp((l - 9) / 5, -1, 1), s = d.flankSign, wx = ux * k - uz * s, wz = uz * k + ux * s, q = Math.hypot(wx, wz) || 1; d.vx += (wx / q * 6.5 - d.vx) * Math.min(1, 2 * dt); d.vz += (wz / q * 6.5 - d.vz) * Math.min(1, 2 * dt); d.vy += ((h - d.y) * 1.2 - d.vy) * Math.min(1, 2 * dt); d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; d.phase += dt * 5; d.diving = false; d.diveT = Math.max(d.diveT, 1.2); d.yaw += _wrap((Math.atan2(d.vx, d.vz) - d.yaw) % 6.2832) * Math.min(1, 4 * dt); return l;
  }
  const r = spd > 0 ? levelRoute(d, x, z) : null; if (r) { ux = r[0]; uz = r[1]; } let sx = 0, sz = 0; if (spd > 0) for (const o of dinos) if (o !== d && o.state !== "DEAD" && o.kind !== 3) { const X = d.x - o.x, Z = d.z - o.z, q = Math.hypot(X, Z), m = o.kind === 2 || d.kind === 2 ? 5 : 2.2; if (q < m && q > 0.01) { sx += X / q * (m - q) * 2; sz += Z / q * (m - q) * 2; } }
  const v = spd * Math.min(1, l / 1.2), k = Math.min(1, 5 * dt); d.vx += (ux * v + sx - d.vx) * k; d.vz += (uz * v + sz - d.vz) * k; if (Math.hypot(d.vx, d.vz) > 0.05) { d.x += d.vx * dt; d.z += d.vz * dt; resolveWorldColliders(d, d.kind === 2 ? 2.1 : d.kind === 7 ? 1.2 : 0.6 * d.scale, false); }
  const g = getHeight(d.x, d.z); d.y = d.y > g + 0.4 ? Math.max(g, d.y - 12 * dt) : g; const c = Math.hypot(d.vx, d.vz), want = face !== null && face !== undefined ? face : c > 0.4 ? Math.atan2(d.vx, d.vz) : d.yaw; d.yaw += clamp(_wrap((want - d.yaw) % 6.2832) * Math.min(1, 4 * dt), -2.4 * dt, 2.4 * dt);
  d.speed = Math.min(1.25, c / (d.kind === 2 ? 7.5 : 6.5)); d.phase += dt * (d.kind === 2 ? 1.8 + c * 0.72 : 2.4 + c * 1.4); return l;
}
// Host only. True: it minds its own business. False: it hunts, as animals do everywhere else
function postStep(d, dt) {
  const o = d.post; if (!o || !trOn() || d.leaping) return false; if (o.hx === undefined) postHome(d); if (d.hp < o.hp - 0.5) postAlarm(d); o.hp = d.hp; const home = Math.hypot(d.x - o.hx, d.z - o.hz);
  if (!(o.look > runTime)) { const q = 0.15 + Math.random() * 0.05; o.look = runTime + q; postSense(d, q); }
  if (o.st === 2) {
    const near = Math.min(99, ...TR.crew.map(c => Math.hypot(c.p.x - d.x, c.p.z - d.z))); if (d.telegraphT > 0 || !(home > (near < 9 ? 54 : 36) || runTime - o.seen > 9 || !TR.crew.length)) { if (d.kind === 3) d.altTarget = 12 + (d.id % 5) + Math.max(0, NET.pick(d).y - Math.max(getHeight(d.x, d.z), WATER_Y)); return false; }
    postState(d, 3); o.g = 0.3; d.diving = false;
  }
  d.arc = false; d.roarCD = Math.max(d.roarCD, 2); d.ready = false; if (d.stagger > 0 || d.shockT > 0) { postGo(d, dt, d.x, d.z, 0, null); return true; } o.t += dt;
  if (o.st === 1) {   // looks, then goes to see, but not far from home
    if (o.g <= 0.02) { postState(d, 3); return true; } const f = Math.atan2(o.px - d.x, o.pz - d.z), l = Math.hypot(o.px - d.x, o.pz - d.z), go = o.t > 1.3 && l > 3 && home < 15; postGo(d, dt, go || d.kind === 3 ? o.px : d.x, go || d.kind === 3 ? o.pz : d.z, go ? 2.3 : 0, go ? null : f); return true;
  }
  if (o.st === 3) { if (home < 3 || d.kind === 3 && home < 14) { postState(d, 0); if (d.nap) d.yaw = o.yaw; } else postGo(d, dt, o.hx, o.hz, d.kind === 2 ? 5 : 4.6, null); return true; }
  if (d.nap) { d.vx = d.vz = 0; d.speed = 0; d.y = getHeight(d.x, d.z); d.phase += dt * 0.5; return true; }
  if (d.kind === 3) { postGo(d, dt, o.hx, o.hz, 6, null); return true; }
  if (o.m === "guard") { postGo(d, dt, o.hx, o.hz, home > 0.8 ? 1.8 : 0, home > 1.2 ? null : o.yaw + Math.sin(runTime * 0.42 + d.id * 1.7) * 0.85); return true; }
  if (o.m === "patrol") {   // up and down the area in single file
    const T = TRAILS[curBiomeIdx], a = T.areas[o.a], L = a.l * 0.7; if (!o.go || o.wait === undefined) { o.dir = o.dir || 1; o.wait = 0; } if (o.wait > 0) { o.wait -= dt; postGo(d, dt, d.x, d.z, 0, o.look0 + Math.sin(o.wait * 1.6) * 0.8); return true; }
    if (!o.go || o.t > 1) { o.t = 0; const s = T.at(d.x, d.z).s; if ((s - a.s) * o.dir > L) { o.dir *= -1; o.wait = 2.2 + (d.id % 3) * 0.4; o.look0 = d.yaw; } const p = T.way.at(s + o.dir * 6), k = (d.id % 3 - 1) * 1.4 + (o.a & 1 ? 1 : -1) * a.r * 0.35 * Math.exp(-Math.pow((s - a.s) / a.l, 4)); o.go = [p[0] + Math.cos(p[2]) * k, p[1] - Math.sin(p[2]) * k]; } postGo(d, dt, ...o.go, d.kind > 13 ? 2.1 : 2.5, null); return true;
  }
  if (!o.go) { if (o.t > 2.5 + (d.id % 5)) { for (let i = 0; i < 8 && !o.go; i++) { const a = Math.random() * 6.28, r = 2 + Math.random() * TRAILS[curBiomeIdx].areas[o.a].r * 0.36, x = o.hx + Math.cos(a) * r, z = o.hz + Math.sin(a) * r; if (levelOpen(x, z)) o.go = [x, z]; } o.t = 0; } postGo(d, dt, d.x, d.z, 0, null); }
  else if (postGo(d, dt, ...o.go, d.kind === 2 ? 2.4 : 1.9, null) < 1.3 || o.t > 9) { o.go = null; o.t = 0; } return true;
}
function postSpawn(i) {
  const T = TRAILS[curBiomeIdx], a = T.areas[i], [m, ...L] = trPosts(i), n = NET.count(), big = m === "sleep"; for (let k = 1; k < n; k++) L.push(L[L.length - k] === 2 ? 0 : L[L.length - k]); if (((NET.on && NET.diff) || PROG.difficulty) === "EASY" && L.length > 2) L.pop();
  L.forEach((k, j) => { const lane = m === "patrol" ? -a.r * 0.25 : 0, c = postSpot(i, m === "patrol" ? -j * 3.2 : 0, lane); let x = c[0], z = c[1]; for (let t = 0; t < 40; t++) { const q = j * 2.4 + t * 0.9, r = (m === "patrol" ? 0 : j || m === "guard" ? 2.6 + Math.sqrt(j) * 2 : 0) + t * 0.35, [X, Z] = postSpot(i, (m === "patrol" ? -j * 3.2 : 0) + Math.cos(q) * r * 1.4, lane + Math.sin(q) * r * 0.55); if (levelOpen(X, Z) && lvGrade(X, Z) < 0.8 && !dinos.some(o => o.state !== "DEAD" && Math.hypot(o.x - X, o.z - Z) < 1.8)) { x = X; z = Z; break; } }
    spawnDino(k, x, z); const d = dinos[dinos.length - 1], w = T.way.at(a.s)[2], g = T.way.at(a.s - 12); d.yaw = m === "guard" ? (j % 3 === 0 ? Math.atan2(g[0] - x, g[1] - z) : w + j * 2.1) : m === "patrol" ? w : Math.random() * 6.28; if (k === 3) d.y = getHeight(x, z) + 9;
    d.post = { a: i, s: a.s, m, st: 0, g: 0, hx: x, hz: z, yaw: d.yaw, hp: d.hp, t: Math.random() * 3, chg: -9 }; d.nap = big; });
  misProg.lv.up |= 1 << i;
}
// ---- the way itself ----------------------------------------------------------------------------------
function trailStep(dt) {
  const S = misProg.lv, T = TRAILS[curBiomeIdx], n = T.areas.length, host = !NET.guest;
  if (riding || (keys.ShiftLeft || keys.ShiftRight || TOUCH.joySprint || PAD.run) && Math.hypot(player.vx, player.vz) > 3) trSneak(false);
  if (!(TR.look > runTime && TR.look < runTime + 1)) { TR.look = runTime + 0.12; trCrew(); }
  for (const [x, z] of trFires()) if (Math.hypot(x - player.x, z - player.z) < 60) lvFlame(x, getHeight(x, z) + 2.75, z, dt, 1);
  const all = NET.crew().filter(p => !p.down).map(p => trS(p.x, p.z)), far = Math.max(0, ...all), back = Math.min(T.way.L, ...all);
  // Nobody is further than they can have come: places from before a restart, or made up ones, do not count
  const front = TR.front = Math.min(far, Math.max(TR.front, T.gates[S.cp] + 8) + 22 * dt);
  if (host) {
    spawnQueue.length = 0; nextWaveTimer = 0;
    if (player.recoil > TR.rec + 0.02 && !player.down) trNoise(player.x, player.z, LOUD[player.wep] || 40); TR.rec = player.recoil; for (const p of NET.crew()) if (p !== player && p.fireT > 0 && !(p.loudT > runTime && p.loudT < runTime + 1)) { p.loudT = runTime + 0.25; trNoise(p.x, p.z, LOUD[p.wep] || 40); }
    for (let i = 0; i < n; i++) { const p = trPosts(i); if (!p || S.up >> i & 1 || front < T.areas[i].s - 135) continue; if (T.areas[i].s < back - 130) { S.up |= 1 << i; continue; } if (p.some(k => k > 13)) needWar(); if (p.some(k => k > 13) && !warOk() && front < T.areas[i].s - 62) continue; postSpawn(i); }
    for (let i = dinos.length - 1; i >= 0; i--) { const d = dinos[i], o = d.post; if (o && d.state !== "DEAD") { if (o.st !== 2 && T.areas[o.a].s < back - 130) { dinos.splice(i, 1); continue; } if (BIOMES[curBiomeIdx].gulf && d.kind !== 3 && d.y < WATER_Y + 2) damageDino(d, 1e6, false, 0, 0, d.x, d.y + 1, d.z, { noPerk: true, noUpgradeMul: true, env: true }); }
      else if (o && !o.dead) { o.dead = 1; for (const q of dinos) if (q.post && q.state !== "DEAD" && q.post.st < 1 && !q.nap && Math.hypot(q.x - d.x, q.z - d.z) < 11) { q.post.g = Math.max(q.post.g, 0.7); q.post.px = d.x; q.post.pz = d.z; postState(q, 1); } } }
    const at = T.area(front); if (at > S.cp) { const i = at - 1, left = dinos.some(d => d.post && d.post.a === i && d.state !== "DEAD"), kind = trPosts(i) && S.up >> i & 1 ? (S.al >> i & 1 ? 0 : left ? 1 : 2) : 0; S.cp = at; if (kind) { const m = kind === 1 ? "UNBEMERKT VORBEI: BONUS!" : "LAUTLOS AUSGESCHALTET: BONUS!"; gainRewards(70, 90); NET.fx("rw", 70, 90, m); TR.good = m; } else { gainRewards(30, 40); NET.fx("rw", 30, 40); } }
  }
  if (S.cp !== TR.cp) { TR.cp = S.cp; if (S.cp > 0) { showMsg(`${TR.good ? TR.good + " " : ""}ABSCHNITT ${S.cp + 1} VON ${n}, KONTROLLPUNKT`, 3.4); TR.good = ""; } }
  let st = 0, g = 0; for (const d of dinos) if (d.post && d.state !== "DEAD" && Math.hypot(d.x - player.x, d.z - player.z) < 60) { st = Math.max(st, d.post.st === 3 ? 0 : d.post.st); if (d.post.st < 2) g = Math.max(g, d.post.g); } if (st === 2 && TR.st < 2) { showMsg("ENTDECKT!", 1.6); addShake(0.3); } TR.st = st; TR.g += (g - TR.g) * Math.min(1, dt * 10);
  trGates(dt); const e = T.way.at(T.way.L - 3), m = S.cp + 1 < n ? T.way.at(T.gates[S.cp + 1]) : e; LVL.mark.push([m[0], m[1], 0.35, 1.0, 0.65]);
  if (!LVL.hint && runTime > 4) { LVL.hint = 1; showMsg(GFX.touchUI ? "SCHLEICH: GEDUCKT SEHEN UND HÖREN SIE DICH VIEL SCHLECHTER" : "[Y] SCHLEICHEN: GEDUCKT SEHEN UND HÖREN SIE DICH VIEL SCHLECHTER", 5); }
  if (host && front > T.way.L - 8) { completeMission(); return true; } return false;
}
// Down through the clouds: hurts, and back to where the feet last stood safely
function trFall(dt) {
  TR.safeT -= dt; if (player.onGround && TR.safeT <= 0) { TR.safeT = 0.3; const t = TRAILS[curBiomeIdx].at(player.x, player.z); if (t.d < t.W - (riding ? 1.8 : 0.9)) TR.safe = [player.x, player.z]; }
  if ((riding ? mount.y : player.y) > WATER_Y + 1) return; const p = TR.safe || BIOMES[curBiomeIdx].start; player.x = p[0]; player.z = p[1]; player.y = getHeight(p[0], p[1]) + 0.1; player.vx = player.vy = player.vz = 0; player.onGround = true; trSeat(); stunFlashA = 0.9; if (player.down) return; showMsg("ABGESTÜRZT!", 1.8); hurtPlayer(25);
}
// Alone there are three tries: back to the last gate, the hunters go home
function trailBack() {
  const S = misProg.lv; if (!trOn() || NET.on || !S || !(S.lives > 0)) return false; S.lives--; player.hp = Math.ceil(player.maxHp * 0.6); player.down = false; TR.quiet = runTime + 3; trSneak(false); trPut(S.cp); enemyProjs.length = 0; TR.crew = []; stunFlashA = 0.8;
  for (const d of dinos) if (d.post && d.state !== "DEAD") { if (d.post.st) { postState(d, 3); d.post.g = 0; } d.leaping = d.diving = false; d.telegraphT = 0; if (d.post.hx !== undefined && Math.hypot(d.x - player.x, d.z - player.z) < 45) { d.x = d.post.hx; d.z = d.post.hz; d.y = getHeight(d.x, d.z) + (d.kind === 3 ? 9 : 0); d.vx = d.vz = 0; } }
  showBanner("ZURÜCK AM KONTROLLPUNKT", S.lives ? `Noch ${S.lives} ${S.lives > 1 ? "Leben" : "weiteres Leben"}` : "Das ist dein letztes Leben", 3); updateHUD(); return true;
}
function trSneak(on) { if (on === undefined) on = !player.crouch; if (on && (!trOn() || player.down || riding)) on = false; player.crouch = on; $("tbSneak").classList.toggle("act", on); }
// ---- display -----------------------------------------------------------------------------------------
const trailGoal = () => { const S = misProg.lv || {}, T = TRAILS[MISSIONS[curMissionIdx].biome]; return `Abschnitt ${(S.cp || 0) + 1}/${T.areas.length}${NET.on ? "" : ` • Leben ${(S.lives || 0) + 1}`}`; };
const trailBar = () => { const S = misProg.lv, v = `${S.cp + 1}/${TRAILS[curBiomeIdx].areas.length}`; return TR.st === 2 ? ["ENTDECKT", v, 1, "#ff1744,#ff9100"] : TR.g > 0.05 || TR.st === 1 ? ["VERDACHT", v, Math.max(0.05, TR.g), "#ffab00,#ffe57f"] : [player.crouch ? "UNENTDECKT, GEDUCKT" : "UNENTDECKT", v, 0, "#69f0ae,#b9f6ca"]; };
function trailHud(vp) {   // over their heads: Zz asleep, ? wary, ! found you
  const E = $("trMarks"), on = state === "PLAYING" && trOn() && !STUDIO.on; let i = 0; if (!on && !TR.hud) return; TR.hud = on; document.body.classList.toggle("trail-on", on);
  if (on) for (const d of dinos) { const o = d.post; if (!o || d.state === "DEAD" || i >= 10) continue; const l = Math.hypot(d.x - player.x, d.z - player.z); if (l > 48 || !(d.nap || o.st === 1 || o.st === 2 && runTime - (o.chg || -9) < 2.5)) continue;
    if (!(o.visT > runTime && o.visT < runTime + 1)) { o.visT = runTime + 0.3; o.vis = d.kind === 3 || watched(player, d.x, d.z, false); } if (!o.vis) continue;
    const x = d.x, y = d.y + (d.nap ? 0.62 : 1) * (POST_TOP[d.kind] || 2.2) * (d.kind === 2 ? 1 : d.scale > 0.9 ? 1 : 1.1) + 0.45, z = d.z, w = vp[3]*x + vp[7]*y + vp[11]*z + vp[15]; if (w < 0.5) continue; const X = (vp[0]*x + vp[4]*y + vp[8]*z + vp[12]) / w, Y = (vp[1]*x + vp[5]*y + vp[9]*z + vp[13]) / w; if (Math.abs(X) > 1 || Math.abs(Y) > 1) continue;
    const e = E.children[i++], t = o.st === 2 ? "!" : o.st === 1 ? "?" : "Zz"; if (e.textContent !== t) e.textContent = t; e.className = "s" + o.st; e.style.opacity = "1"; e.style.transform = `translate(${((X + 1) * 50).toFixed(2)}vw,${((1 - Y) * 50).toFixed(2)}vh) translate(-50%,-100%) scale(${clamp(1.25 - l / 60, 0.55, 1.2).toFixed(2)})`; }
  for (; i < 10; i++) if (E.children[i].style.opacity !== "0") E.children[i].style.opacity = "0";
}
// Radar: where they look
function trailRadar(c, toR, R, scale) {
  c.save(); c.beginPath(); c.arc(R, R, 57, 0, 6.28); c.clip();
  for (const d of dinos) { const o = d.post; if (!o || d.state === "DEAD" || d.nap || o.st === 2) continue; const [x, z] = toR(d.x, d.z), X = x * scale, Y = z * scale, l = (POST_SEE[d.kind] || 24) * (player.crouch ? 0.46 : 1) * scale; if (Math.hypot(X, Y) > 56) continue;
    const a = d.yaw, f = toR(d.x + Math.sin(a), d.z + Math.cos(a)), w = Math.atan2(f[1] - z, f[0] - x); c.fillStyle = o.st === 1 ? "rgba(255,193,7,.34)" : "rgba(255,255,255,.17)"; c.beginPath(); c.moveTo(R + X, R + Y); c.arc(R + X, R + Y, l, w - 0.95, w + 0.95); c.closePath(); c.fill(); }
  c.restore();
}
const postBits = d => d.post ? 1 + d.post.st + (d.nap ? 8 : 0) + Math.round(d.post.g * 15) * 16 + d.post.a * 256 : 0;
function postRead(d, v) { if (!(v > 0)) { d.post = null; d.nap = false; return; } const o = d.post || (d.post = { chg: -9 }), st = clamp((v & 7) - 1, 0, 3); if (st !== o.st) o.chg = runTime; o.st = st; d.nap = !!(v & 8); o.g = (v >> 4 & 15) / 15; o.a = clamp(v >> 8, 0, 9); }

// ---- building ------------------------------------------------------------------------------------------
function trailWorld(b, K) {
  const { R, free, rock, tree, prop, cell, keep, G } = K, T = TRAILS[b.id], n = T.areas.length, side = (i, u, v) => { const a = T.areas[i], [x, z, w] = T.way.at(a.s + u); return [x + Math.cos(w) * v, z - Math.sin(w) * v]; }, put = (k, x, z, yaw, s, sy, c, y) => lvProps.push([k, x, y === undefined ? G(x, z) : y, z, yaw, s, sy, c[0], c[1], c[2], 0]);
  const jungle = b.id === 8, camp = b.id === 9, W = [1, 1, 1], stone = jungle ? [0.52, 0.56, 0.44] : camp ? [0.34, 0.33, 0.36] : [0.78, 0.70, 0.60];
  for (let i = 1; i < n; i++) { const [x, z, a] = T.way.at(T.gates[i]), s = (T.neck + 0.2) / 4.0; keep.push([x, z, 5]); put("arch", x, z, a, s, s * (camp ? 1 : 1.05), stone, archY(T, i)); }
  { const [x, z, a] = T.way.at(T.way.L - 3); keep.push([x, z, 5]); put("arch", x, z, a, 1.35, 1.35, stone); }
  for (const [x, z] of trFires()) keep.push([x, z, 2.6]);
  T.areas.forEach((a, i) => {
    const p = trPosts(i), q = i & 1 ? 1 : -1; if (!p) return; const war = p[0] === "guard" || camp && p[0] === "sleep"; keep.push([...postSpot(i, 0, 0), 4.5]);
    if (war) {   // a camp: tents at the back, stakes and totems towards the way
      const at = (u, v) => { const c = T.way.at(a.s + u), w = c[2] + (q > 0 ? -Math.PI / 2 : Math.PI / 2); return [...postSpot(i, u, v), w]; };
      for (const u of [-6.5, 6.5]) { const [x, z, w] = at(u, 3.6); if (cell(x, z)) { put("tent", x, z, w, 1.05 + R() * 0.2, 1.05 + R() * 0.15, camp ? [0.52, 0.46, 0.42] : [0.8, 0.8, 0.8]); keep.push([x, z, 2.8]); } }
      for (const u of [-8.5, -4, 4, 8.5]) { const [x, z, w] = at(u, -4.6 - Math.abs(u) * 0.12); if (cell(x, z)) { put("stakes", x, z, w + (R() - 0.5) * 0.4, 1, 0.9 + R() * 0.25, [0.85, 0.72, 0.6]); keep.push([x, z, 2.2]); } }
      for (const u of [-1.8, 1.8]) { const [x, z, w] = at(u, -5.6); if (cell(x, z)) put("totem", x, z, w, 1, 0.9 + R() * 0.2, W); }
    }
    // the quiet side: rocks to hide behind and a strip of brush
    for (let k = 0, m = 0; k < 40 && m < (jungle ? 4 : 5); k++) { const [x, z] = side(i, (R() - 0.5) * a.l * 2.2, -q * a.r * (0.05 + R() * 0.75)); if (cell(x, z) && lvGrade(x, z) < 0.6 && free(x, z, 1.9)) { rock(x, z, 1.15 + R() * 0.95); m++; } }
    if (!camp) for (let k = 0; k < 60 && k < a.r * 5; k++) { const [x, z] = side(i, (R() - 0.5) * a.l * 2.4, -q * a.r * (0.25 + R() * 0.65)), o = { x, y: G(x, z) - 0.05, z, s: 1.0 + R() * 0.6, yaw: R() * 6.28 }; if (cell(x, z) && lvGrade(x, z) < 0.7 && !boulders.some(e => Math.hypot(e.x - x, e.z - z) < 1.6)) { if (k % 3 && jungle) ferns.length < 175 && ferns.push(o); else if (bushes.length < 120 && !bushes.some(e => Math.hypot(e.x - x, e.z - z) < 1.7)) bushes.push(o); } }
  });
  const spot = () => { const s = 6 + R() * (T.way.L - 12), [x, z, w] = T.way.at(s), t = T.at(x, z), H = t.W, k = (R() < 0.5 ? -1 : 1); return [x, z, w, H, k]; };
  for (let i = 0; i < 700 && boulders.length < 76; i++) { const [x, z, w, H, k] = spot(), v = H * (0.6 + R() * 0.4) * k, X = x + Math.cos(w) * v, Z = z - Math.sin(w) * v, s = 0.6 + R() * R() * 1.3; if (cell(X, Z) && T.at(X, Z).g > 8 && free(X, Z, s)) rock(X, Z, s); }
  if (jungle) {
    const j = (x, z, s) => jTrees.push({ x, y: G(x, z) - 0.2, z, hScale: s, yaw: R() * 6.28, hp: 135, alive: true, state: "STANDING", tilt: 0, tiltVel: 0, fallAx: 1, fallAz: 0, fallDirX: 0, fallDirZ: 1, burning: false, burnT: 0, hitGround: false, crushedSet: null }), out = (x, z, r) => trees.every(o => Math.hypot(o.x - x, o.z - z) > r) && jTrees.every(o => Math.hypot(o.x - x, o.z - z) > r + 1);
    for (let i = 0; i < 1600 && (jTrees.length < 60 || trees.length < 90); i++) { const [x, z, w, H, k] = spot(), v = (H + 5 + R() * 9) * k, X = x + Math.cos(w) * v, Z = z - Math.sin(w) * v; if (Math.hypot(X, Z) > 122 || cell(X, Z) || lvGrade(X, Z) > 1.1 || G(X, Z) < G(x, z) + 4 || !out(X, Z, 4.2)) continue; if (i % 2 && jTrees.length < 60) j(X, Z, 0.75 + R() * 0.5); else if (trees.length < 90) tree(X, Z, 0.8 + R() * 0.5); }
    for (let i = 0; i < 700 && trees.length < 106; i++) { const [x, z, w, H, k] = spot(), v = H * (0.7 + R() * 0.25) * k, X = x + Math.cos(w) * v, Z = z - Math.sin(w) * v; if (cell(X, Z) && T.at(X, Z).g > 7 && lvGrade(X, Z) < 0.7 && free(X, Z, 1.6)) tree(X, Z, 0.75 + R() * 0.45); }
    for (let i = 0; i < 1500 && ferns.length < 300; i++) { const [x, z, w, H, k] = spot(), v = (H * 0.72 + R() * 7) * k, X = x + Math.cos(w) * v, Z = z - Math.sin(w) * v; if (lvGrade(X, Z) < 1.0) ferns.push({ x: X, y: G(X, Z) - 0.05, z: Z, s: 0.7 + R() * 0.8, yaw: R() * 6.28 }); }
  } else for (let i = 0, m = 0; i < 1200 && m < (camp ? 95 : 34); i++) { const [x, z, w, H, k] = spot(), up = R() < 0.6, v = (up && camp ? H + 5 + R() * 8 : H * (0.6 + R() * 0.35)) * k, X = x + Math.cos(w) * v, Z = z - Math.sin(w) * v; if (Math.hypot(X, Z) > 122 || lvGrade(X, Z) > 0.95 || !(up && camp) && (!cell(X, Z) || T.at(X, Z).g < 7 || !free(X, Z, 1.2))) continue; if (lvProps.some(p => p[0] === "dead" && Math.hypot(p[1] - X, p[3] - Z) < 4)) continue; prop("dead", X, Z, 0.6 + R() * 0.55, 0.55 + R() * 0.6, camp ? [0.20, 0.18, 0.19] : [0.52, 0.42, 0.33]); m++; }
}
// foot of the arch over gate i
function archY(T, i) { const [x, z, a] = T.way.at(T.gates[i]), k = 3.7 * (T.neck + 0.2) / 4.0, X = Math.cos(a) * k, Z = -Math.sin(a) * k; return Math.min(getHeight(x + X, z + Z), getHeight(x - X, z - Z), getHeight(x, z)) - 0.1; }
function trailSolids() { for (const [x, z] of trFires()) { lvSolids.push({ x, y: getHeight(x, z), z, r: 1.35, h: 2.9 }); staticColliders.push({ x, z, r: 1.5, prop: true }); } for (const p of lvProps) if (p[0] === "arch") for (const s of [-1, 1]) { const x = p[1] + Math.cos(p[4]) * 3.7 * p[5] * s, z = p[3] - Math.sin(p[4]) * 3.7 * p[5] * s, r = 0.72 * p[5]; lvSolids.push({ x, y: p[2], z, r, h: 5 * p[6] }); staticColliders.push({ x, z, r, prop: true }); } }
function trailPickups() {
  const T = TRAILS[curBiomeIdx], put = (k, s, v) => { const [x, z, w] = T.way.at(s); layPickup(k, { x: x + Math.cos(w) * v, z: z - Math.sin(w) * v }, 0, 0.8); };
  for (let i = 1; i < T.gates.length; i++) { put("HP", T.gates[i] - 5, 1.6); put("AMMO", T.gates[i] - 5, -1.6); if (NET.count() > 2) put("HP", T.gates[i] - 7, 0); if (trPosts(i)) { const p = postSpot(i, 3, 1.5); layPickup(i === 5 ? "NUKE" : "AMMO", { x: p[0], z: p[1] }, 0, 2.5); } }   // what the group guards is a reason to fight
}
// PFAD-GRUPPEN-ENDE
