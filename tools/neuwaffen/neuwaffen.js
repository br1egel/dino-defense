// ============================================================================
// 19c. WAR AXE, NEEDLE RIFLE, DRILL LAUNCHER (tools/neuwaffen, models: assets/waffen-neu.js)
// ============================================================================
// ---- the axe. A pose is nine numbers: place of the hand, direction of the haft, direction of the edge; right, up, back
const AX = { t: 1, k: 0, hit: false, dur: 0.46, stall: 0, side: 0, from: null, last: -9 };
const AX_REST = [0.29,-0.33,-0.62, -0.26,0.84,-0.47, -0.84,-0.34,-0.42], AX_UP = [0.24,-0.23,-0.60, -0.34,0.92,0.16, -0.10,0.13,-0.98], AX_LOW = [0.30,-0.36,-0.44, -0.62,0.42,-0.66, -0.2,-0.6,-0.7];
const AX_SWING = [
  [[0.22, 0.36,-0.10,-0.42, 0.55,0.72,0.42, -0.72,0.15,-0.68], [0.34, 0.13,-0.10,-0.60, 0.02,0.22,-0.97, -0.97,-0.22,-0.02], [0.48, -0.20,-0.25,-0.54, -0.88,0.02,-0.47, -0.48,-0.24,0.85], [0.66, -0.14,-0.40,-0.46, -0.80,0.25,-0.52, -0.40,-0.62,0.66]],
  [[0.22, -0.12,-0.10,-0.47, -0.82,0.52,-0.22, 0.30,0.12,-0.95], [0.34, 0.10,-0.11,-0.61, -0.02,0.20,-0.98, 0.97,-0.10,-0.06], [0.48, 0.36,-0.20,-0.52, 0.86,0.06,-0.50, 0.50,-0.16,0.85], [0.64, 0.38,-0.31,-0.47, 0.55,0.50,-0.67, 0.62,-0.76,0.02], [0.80, 0.32,-0.31,-0.52, 0.02,0.66,-0.74, 0.10,-0.72,-0.66]],
  [[0.16, 0.26,0.15,-0.46, 0.08,0.50,0.86, -0.04,0.86,-0.50], [0.33, 0.07,-0.08,-0.60, -0.02,0.30,-0.95, -0.04,-0.95,-0.30], [0.45, 0.02,-0.31,-0.56, -0.06,-0.52,-0.85, -0.02,-0.85,0.52], [0.62, 0.08,-0.38,-0.52, -0.12,-0.20,-0.97, -0.05,-0.97,0.20]], []   // the last one: stuck in wood or stopped by stone, straight back to rest
];
const AX_AT = [0.34, 0.34, 0.33, 9];
// how far the fist is turned round the haft, so that its forearm points to the shoulder. Where the haft itself points there, it stays as it was
function axGrip(P, was = 0, sh = [0.27, -0.42, 0.05]) {
  const A = axAxes(P), s = [sh[0] - P[0], sh[1] - P[1], sh[2] - P[2]], l = A.map(a => a[0]*s[0] + a[1]*s[1] + a[2]*s[2]), k = smoothstep(0.04, 0.22, Math.hypot(l[0], l[2]) / (Math.hypot(...s) || 1)), d = _wrap((Math.atan2(l[0], l[2]) - 0.250 - was) % 6.2832); return was + d * k;
}
function axPose(ax, up, rest = AX_REST) {
  if (ax.t >= 1) { const P = rest.map((v, i) => lerp(v, AX_UP[i], smoothstep(0, 1, up))); P[9] = axGrip(P, axGrip(rest)); return P; }
  const K = AX_SWING[ax.k]; let i = K.length; while (i > 0 && ax.t < K[i-1][0]) i--;
  const u = smoothstep(0, 1, up), n = [[0, ...(ax.from || rest)], ...K, [1, ...rest.map((v, i) => lerp(v, AX_UP[i], u))]].map(q => q.slice()); for (let q = 0, was = axGrip(rest); q < n.length; q++) was = n[q][10] = axGrip(n[q].slice(1, 10), was);
  const P = j => n[clamp(j, 0, n.length - 1)], a = P(i), b = P(i + 1), p0 = P(i - 1), p3 = P(i + 2), w = b[0] - a[0], t = clamp((ax.t - a[0]) / w, 0, 1), o = [];
  for (let j = 1; j < 11; j++) { const ma = i > 0 ? (b[j] - p0[j]) / (b[0] - p0[0]) * w : 0, mb = i + 2 < n.length ? (p3[j] - a[j]) / (p3[0] - a[0]) * w : 0, q = t * t, c = q * t; o.push((2*c - 3*q + 1) * a[j] + (c - 2*q + t) * ma + (3*q - 2*c) * b[j] + (c - q) * mb); }   // one round movement through all of them
  return o;
}
// axes of the axe in that space: its own up is the haft, its own forward the edge
function axAxes(P) {
  const un = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0]/l, a[1]/l, a[2]/l]; }, Y = un([P[3], P[4], P[5]]), d = P[6]*Y[0] + P[7]*Y[1] + P[8]*Y[2], Z = un([Y[0]*d - P[6], Y[1]*d - P[7], Y[2]*d - P[8]]);
  return [[Y[1]*Z[2] - Y[2]*Z[1], Y[2]*Z[0] - Y[0]*Z[2], Y[0]*Z[1] - Y[1]*Z[0]], Y, Z];
}
function axView(M, P) { const [X, Y, Z] = axAxes(P); for (let i = 0; i < 3; i++) { M[i] = X[i]; M[4+i] = Y[i]; M[8+i] = Z[i]; M[12+i] = P[i]; } M[3] = M[7] = M[11] = 0; M[15] = 1; return [X, Y, Z]; }
// kind 0 to the left, 1 back to the right, 2 from above
function axSwing(heavy) {
  if (player.down || riding || player.fireCD > 0) return;
  const up = player.charging ? player.charge : 0; AX.from = axPose(AX, up); AX.side = runTime - AX.last < 1.1 && AX.last <= runTime ? 1 - AX.side : 0; AX.last = runTime;
  AX.k = heavy ? 2 : AX.side; AX.t = 0; AX.stall = 0; AX.hit = true; AX.dur = (heavy ? 0.62 : 0.50) * getRofMul(); player.fireCD = AX.dur * (heavy ? 1.02 : 0.95); player.charging = false; player.charge = 0;
  SFX.axSwing(heavy); NET.shot(12, AX.k, 0, 0);
  const t = axTargets(heavy)[0]; if (t && t.gap > 1.4 && player.onGround) { const k = Math.min(6.5, (t.gap - 1.4) * 6); player.vx += Math.sin(player.yaw) * k; player.vz -= Math.cos(player.yaw) * k; }
}
const AX_REACH = 3.0;
function axTargets(heavy) {
  const fx = Math.sin(player.yaw), fz = -Math.cos(player.yaw), y = aimEye(), dir = getCameraRay(0, 0), o = [];
  for (const d of NET.foes()) {
    if (d.state === "DEAD") continue; const dx = d.x - player.x, dz = d.z - player.z, l = Math.hypot(dx, dz) || 1; if (l > 9) continue;
    const ray = dinoRay(d, player.x, y, player.z, dir, AX_REACH + 0.2, 0.10), r = d.mate ? 0.4 : d.kind === 2 ? 4.8 : d.kind === 6 ? 1.6 : hunts(d.kind) ? Math.min(1.6, d.scale * 0.8) : 2, gap = ray ? Math.min(ray.t, l) : l - r, dy = d.y - player.y;
    if (!ray && (gap > (d.mate ? 2.1 : AX_REACH) || dy > 2.4 || dy < -2 || (dx * fx + dz * fz) / l < (heavy ? 0.80 : 0.42) || calm(d))) continue;   // peaceful animals only when the crosshair is on them
    const h = 1.0, L = Math.hypot(l, d.y + h - y) || 1; if (!ray && l > 1 && raycastWorldProps(player.x, y, player.z, [dx / L, (d.y + h - y) / L, dz / L], L, null, false, false) < L - r - 0.3) continue;   // a wall between
    o.push({ d, gap: ray ? gap - 0.6 : gap, ray });
  }
  return o.sort((a, b) => !!b.ray - !!a.ray || a.gap - b.gap)   // what the crosshair is on comes first;
}
function axStrike(heavy) {
  if (player.down || riding) return; const T = axTargets(heavy).slice(0, heavy ? 1 : 3), dir = getCameraRay(0, 0), y = aimEye(), fx = Math.sin(player.yaw), fz = -Math.cos(player.yaw), sx = heavy ? 0 : (AX.k ? 1 : -1) * Math.cos(player.yaw), sz = heavy ? 0 : (AX.k ? 1 : -1) * Math.sin(player.yaw);
  let n = 0; for (const { d, ray } of T) {
    const head = !!(ray && ray.head), p = ray ? [player.x + dir[0]*ray.t, y + dir[1]*ray.t, player.z + dir[2]*ray.t] : [lerp(d.x, player.x, 0.25), d.y + (d.kind === 4 ? 0.35 : 1.05), lerp(d.z, player.z, 0.25)], base = (heavy ? 150 : 42) * [1, 0.8, 0.65][n];
    n++; if (d.mate) { damageDino(d, heavy ? 70 : 34, head, 0, 0, ...p, { axe: 1 }); continue; }
    const first = n === 1, quiet = d.post && d.post.st === 0 && (heavy ? [0, 1, 4, 5, 6, 14, 15, 16].concat(d.nap ? 7 : []) : [0, 1, 4, 6]).includes(d.kind), big = d.kind === 2 || d.kind === 7 || !hunts(d.kind) || d.scale > 2.2, kb = big ? 0 : heavy ? 5 : 6;
    const v = heavy ? [dir[0], -0.7, dir[2]] : [sx + fx * 0.35, -0.12, sz + fz * 0.35], l = Math.hypot(...v) || 1; damageDino(d, quiet ? Math.max(base, (d.hp + 10) * (d.kind === 7 ? 12 : 1)) : head ? base * 1.25 : base, false, (fx * 0.7 + sx * 0.7) * kb, (fz * 0.7 + sz * 0.7) * kb, ...p, { ky: big ? 0 : heavy ? 1.2 : 2.2, noPerk: true, dir: v.map(q => q / l) });
    if (!big && d.state !== "DEAD") { const again = runTime - (d.melAt ?? -9) < 2.2 && d.melAt <= runTime, tough = again && !heavy && (d.kind === 1 || d.kind === 6 || d.kind > 13); d.melAt = runTime; if (!tough) { d.stagger = Math.max(d.stagger, heavy ? 0.7 : again || !first ? 0.14 : 0.4); d.atkCD = Math.max(d.atkCD || 0, heavy ? 1.1 : again || !first ? 0.2 : 0.9); if (heavy || !again && first) d.biteT = 0; } }
  }
  const feel = (s, k) => { AX.stall = s; addShake(k); fovKick = Math.max(fovKick, k * 0.12); };
  if (n) { SFX.axHit(heavy); feel(heavy ? 0.075 : 0.045, heavy ? 0.34 : 0.18); return; }
  const cr = corpseRay(player.x, y, player.z, dir, 2.6); if (cr) { corpseShot(player.x + dir[0]*(cr.t - 0.3), y + dir[1]*(cr.t - 0.3), player.z + dir[2]*(cr.t - 0.3), dir, 0.6, heavy ? 160 : 55); SFX.axHit(false); return feel(0.04, 0.14); }
  const t0 = raycastWorldProps(player.x, y, player.z, dir, 2.6, null, false, false), wood = t0 < 2.6 && WH.kind === "tree", t = raycastWorldProps(player.x, y, player.z, dir, 2.6, wood ? (heavy ? 40 : 16) : heavy ? 90 : 38, false, false), g = raycastGround(player.x, y, player.z, dir, 2.6)[3];
  if (t < Math.min(2.6, g)) { const stone = isTough(WH.kind), x = player.x + dir[0]*t, h = y + dir[1]*t, z = player.z + dir[2]*t; if (stone) { SFX.axStone(); spawnBurst(x, h, z, 9, "spark", 7); } else { SFX.axWood(); axCut(x, h, z, dir, heavy); for (let i = 0; i < 6; i++) spawnDebris(x - dir[0]*0.1, h, z - dir[2]*0.1, -dir[0]*2 + (Math.random()-0.5)*3, 1.4 + Math.random()*2, -dir[2]*2 + (Math.random()-0.5)*3, 0.018, 0.007, 0.032 + Math.random()*0.02, 0.55, 0.42, 0.26, 5, 0, false); for (const q of debris.slice(-24)) { const s = q.vx * dir[0] + q.vz * dir[2]; if (q.life === q.maxLife && q.sz > 0.06 && s < 1 && Math.hypot(q.x - x, q.z - z) < 1.2) { q.vx += dir[0] * (1.5 - s); q.vz += dir[2] * (1.5 - s); } } } AX.from = axPose(AX, 0); if (stone) { AX.from[2] += 0.05; AX.from[1] += 0.03; } if (!heavy) { const m = AX.k ? -1 : 1; AX.from[0] += 0.03 * m; AX.from[3] += 0.22 * m; } AX.k = 3; AX.t = 0;   // the blade stays where it struck
    AX.dur = 0.42; feel(stone ? 0.05 : 0.13, stone ? 0.30 : 0.22); }
  else if (g < 2.55) { const x = player.x + dir[0]*g, z = player.z + dir[2]*g, h = y + dir[1]*g; if (h < WATER_Y + 0.05) { addWaterRipple(x, z, 0.7, true); spawnBurst(x, WATER_Y + 0.05, z, 8, "water", 5); SFX.splash(1, false); } else { spawnBurst(x, h + 0.05, z, 8, "dust", 4); SFX.axWood(); } feel(0.05, 0.16); }
}
// a fresh notch in a trunk, across it or along it
const axNotch = (() => { const mb = createMeshBuilder(true); mb.addEllipsoid(0, 0, 0, 0.066, 0.017, 0.006, 5, 12, [0.74, 0.58, 0.36], [0.74, 0.58, 0.36], MAT_P); mb.addEllipsoid(0, 0.001, 0.003, 0.057, 0.0070, 0.0065, 4, 10, [0.20, 0.13, 0.07], [0.20, 0.13, 0.07], MAT_P); return mb.upload(); })();
function axCut(x, y, z, dir, heavy) {
  const tr = [...trees, ...jTrees].find(t => t.alive && t.state === "STANDING" && Math.hypot(t.x - x, t.z - z) < 1.1); if (!tr) return;
  const L = stuckArrows.filter(a => a.cut); if (L.length > 11) stuckArrows.splice(stuckArrows.indexOf(L[0]), 1);
  stuckArrows.push({ cut: 1, tr, x, y: y + (L.length % 3 - 1) * 0.045, z, yaw: Math.atan2(-dir[0], -dir[2]), roll: (heavy ? 1.45 : AX.k ? -0.22 : 0.22) + (L.length * 7 % 5 - 2) * 0.05, pitch: 0, dx: dir[0], dy: 0, dz: dir[2], dino: null, live: false, timer: 90, wob: 0, beeped: true, dep: 0 });
}
function stepAxe(dt) {
  if (AX.t >= 1) return; if (AX.stall > 0) { AX.stall -= dt; return; }
  AX.t = Math.min(1, AX.t + dt / AX.dur); if (AX.hit && AX.t >= AX_AT[AX.k]) { AX.hit = false; axStrike(AX.k === 2); }
}
// the right hand goes round the haft so that its forearm comes from the shoulder, whichever way the blade looks
function axDraw(G, drawAt, bobX, bobY) {
  const V = VM, P = axPose(AX, player.charging ? player.charge : 0, V.run > 0.01 && !player.charging ? AX_REST.map((v, i) => lerp(v, AX_LOW[i], V.run)) : AX_REST), idle = AX.t >= 1 ? 1 : 0.3;
  P[0] += bobX + V.lagX * 0.02 * idle; P[1] += bobY; P[3] += (V.lagX * 0.10 + Math.sin(V.breath * 1.07) * 0.012) * idle; P[4] += Math.sin(V.breath * 1.6) * 0.010 * idle; if (player.charging && player.charge > 0.9) P[0] += Math.sin(time * 40) * 0.0012;
  const A = axView(modelM, P); M4.copy(V.M, modelM); gl.uniformMatrix4fv(wU.uModel, false, modelM); gl.uniform1f(wU.uEmissive, 0.02);
  if (G) drawGun(G, false); else { bindMesh(axOldMesh()); gl.drawArrays(gl.TRIANGLES, 0, axOldMesh().count); }
  gl.uniform1f(wU.uEmissive, 0); gl.uniform1f(wU.uMetal, 0); drawAt(gunHands.fist || (gunHands.fist = axFist()), 0, 0, 0, 0, P[9], 0); gl.uniform1f(wU.uMetal, 0.78);
}
// a closed right fist round the haft: fingers all the way round, the thumb lies on the wood above them
function axFist() {
  const A = (deg, R, y) => [-R * Math.cos(deg * 0.0174533), y, -R * Math.sin(deg * 0.0174533)], F = (y, k) => [[0.0385, y, 0.012], A(128, 0.0315, y), A(72, 0.0290 * k, y), A(18, 0.0282 * k, y - 0.001), A(-28, 0.0290 * k, y - 0.002)], G = f => [f[0], f[1], f[2], f[3], f[4]];
  return buildBowHand({
    elbow: [0.110, -0.300, 0.430], wrist: [0.018, -0.028, 0.100],
    palm: [[[0.018,-0.029,0.105],[0,0.0250,0.010],[-0.0215,0,0]], [[0.020,-0.018,0.080],[0,0.0310,0.008],[-0.0190,0,0]], [[0.026,-0.008,0.052],[0,0.0365,0.004],[-0.0165,0,0.002]], [[0.033,-0.001,0.026],[0,0.0380,0.002],[-0.0125,0,0.002]], [[0.0355,0,0.011],[0,0.0300,0.001],[-0.0080,0,0.001]]],
    pads: [[[0.0215,0.012,0.046],[0.0160,0.0290,0.0360]], [[0.0225,-0.018,0.050],[0.0155,0.0290,0.0360]]],
    fingers: [[G(F(0.0270, 1)), 0.0096], [G(F(0.0078, 1.03)), 0.0100], [G(F(-0.0115, 1)), 0.0096], [G(F(-0.0295, 0.95)), 0.0084]],
    thumb: [[[0.014,0.016,0.056], A(-96, 0.0330, 0.034), A(-48, 0.0290, 0.0455), A(0, 0.0285, 0.0475)], 0.0110]
  });
}
let _axOld = null;
function axOldMesh() { // stands in until the modelled one is loaded
  if (_axOld) return _axOld; const mb = createMeshBuilder(true), W = [0.24, 0.15, 0.08], S = [0.30, 0.31, 0.33];
  mb.addTube([0, -0.20, 0], [0, 0.44, 0], 0.015, 0.016, 8, W, W, MAT_R, true, true); mb.addChamferBox(0, 0.38, -0.03, 0.022, 0.035, 0.045, 0.006, S, MAT_R); mb.addChamferBox(0, 0.38, -0.115, 0.007, 0.085, 0.045, 0.006, S, MAT_R); return _axOld = mb.upload();
}

// ---- the needle rifle: every needle stays in the animal, enough of them at once burst together
const nailNeed = () => modOn("A_burst", 13) ? 5 : 8, nailPops = [];
function fireNeedler() {
  const w = WEAPONS[13];
  if (player.fireCD > 0) return;
  if (w.mag <= 0) { if (w.res > 0) startReload(); else SFX.empty(); return; }
  w.mag--; player.fireCD = 0.085 * getRofMul(); player.recoil = 0.17 * (1 - player.adsAmt * 0.4); player.flashT = 0.04;
  if (!GFX.touchUI) { const k = (1 - player.adsAmt * 0.4) * (PAD.on ? 0.4 : 1); player.pitch = Math.min(1.42, player.pitch + 0.0011 * k); player.yaw += (Math.random() - 0.5) * 0.0016 * k; }
  SFX.needle(); triggerMuzzleLight(0.25, 1.0, 0.35, 1.5, 9); fireVolley(13);
  if (w.mag === 0 && w.res > 0) startReload();
  updateHUD();
}
function hitNeedle(pr, h, dir, W, E) {
  const { x, y, z } = pr;
  if (h.what === "dino") {
    const d = h.d, plate = d.kind === 7 && !h.head || d.kind === 8 && h.head;
    if (!pr.ghost) { damageDino(d, Math.max(W.min, W.dmg * E) * pr.mul, h.head, dir[0]*W.kb, dir[2]*W.kb, x, y, z, { dir }); if (!plate) nailIn(d); }
    if (plate) { spawnBurst(x, y, z, 3, "spark", 6); return true; }
    if (!d.mate) stickArrow({ x, y, z, nd: 1, ghost: pr.ghost, dep: 0 }, dir, d, false); return true;
  }
  if (h.what === "corpse") { corpseShot(x - dir[0]*0.3, y - dir[1]*0.3, z - dir[2]*0.3, dir, 0.5, W.dmg); stickArrow({ x, y, z, nd: 1, ghost: pr.ghost, dep: 0 }, dir, h.d, false); return true; }
  if (h.what === "water") { addWaterRipple(x, z, 0.3); return true; }
  if (h.what === "prop" && isTough(h.kind) && pr.rnd() < 0.6) { spawnBurst(x, y, z, 3, "spark", 6); SFX.from({ x, z }).needleOff(); return true; }
  stickArrow({ x, y, z, nd: 1, ghost: pr.ghost, dep: 0 }, dir, null, false); return true;
}
function nailIn(d) {
  const q = d.nail && d.nail.t <= runTime + 1 && runTime - d.nail.t < 2.2 ? d.nail : (d.nail = { n: 0, t: 0 }); q.n++; q.t = runTime;
  if (q.n >= nailNeed()) { q.n = 0; nailPops.push({ d, t: 0.26 }); for (const a of stuckArrows) if (a.nd && a.dino === d) a.hot = 1; }
}
// seen from the shooter a needle is only a dot: its lit end carries a small shine, stronger with every further one
const nailCount = a => a.dino && a.dino.nail && runTime - a.dino.nail.t < 2.2 ? a.dino.nail.n : 0;
function nailGlow(a, dt) {
  if ((a.gl = (a.gl || 0) - dt) > 0) return; a.gl = 0.05; const l = a.dino ? 0.17 : 0.26, k = Math.min(1, a.timer * 0.4), n = nailCount(a); if (k < 0.05 || Math.abs(a.x - player.x) + Math.abs(a.z - player.z) > 45) return;
  spawnFx(9, a.x - a.dx*l, a.y - a.dy*l, a.z - a.dz*l, 0, 0, 0, 0.8, 3.6, 1.2, k * (0.5 + n * 0.05), (a.dino ? 0.045 : a.dy < -0.35 ? 0.13 : 0.06) + n * 0.006 + (a.hot ? 0.06 : 0), 0.10, 0, 0, 0);
}
function stepNails(dt) {
  for (let i = nailPops.length - 1; i >= 0; i--) {
    const q = nailPops[i]; if ((q.t -= dt) > 0) continue; nailPops.splice(i, 1); const d = q.d; if (d.state === "DEAD" && d.deadTimer > 1.5) continue;
    let x = 0, y = 0, z = 0, n = 0; for (const a of stuckArrows) if (a.nd && a.hot && a.dino === d) { x += a.x; y += a.y; z += a.z; n++; } if (n) { x /= n; y /= n; z /= n; } else { x = d.x; y = d.y + 1.1; z = d.z; }
    nailBurst(x, y, z); NET.shot(13, x, y, z); if (d.state !== "DEAD") damageDino(d, 115 * modF("dmg", 13) * (modOn("A_burst", 13) ? 0.8 : 1), false, 0, 0, x, y, z, { noPerk: true, dir: [0, 1, 0] });
  }
}
function nailBurst(x, y, z) { // what everybody sees: the needles near this point go off
  let n = 0; for (let i = stuckArrows.length - 1; i >= 0; i--) { const a = stuckArrows[i]; if (!a.nd || Math.hypot(a.x - x, a.y - y, a.z - z) > 3.2) continue; stuckArrows.splice(i, 1); if (n++ < 8) { for (let k = 0; k < 4; k++) spawnFx(5, a.x, a.y, a.z, (Math.random()-0.5)*9 - a.dx*3, Math.random()*5, (Math.random()-0.5)*9 - a.dz*3, 0.8, 3.6, 1.1, 1, 0.012, 0.22 + Math.random()*0.2, -9, 0, 0); spawnFx(9, a.x, a.y, a.z, 0, 0, 0, 0.6, 2.6, 0.9, 0.7, 0.30, 0.10, 0, 0.2, 0); } }
  spawnFx(9, x, y, z, 0, 0, 0, 1.2, 5.0, 1.8, 0.95, 0.75, 0.09, 0, 0.6, 0); spawnFx(9, x, y, z, 0, 0, 0, 2.6, 3.4, 2.4, 0.8, 0.30, 0.06, 0, 0.3, 0); for (let k = 0; k < 14; k++) spawnFx(5, x, y, z, (Math.random()-0.5)*14, (Math.random()-0.3)*9, (Math.random()-0.5)*14, 1.2, 4.2, 1.6, 1, 0.018, 0.25 + Math.random()*0.25, -9, 0, 0);
  spawnFx(1, x, y, z, 0, 0.7, 0, 0.42, 0.55, 0.42, 0.28, 0.35, 0.7, 0.3, 1.1, 1.5); Object.assign(muzzleLight, { x, y: y + 0.3, z, r: 0.25, g: 1, b: 0.35, intensity: 3.2, range: 12 }); SFX.from({ x, z }).needlePop();
}

// ---- the drill launcher: a round that turns after its target, bores in and bursts inside
const DR = { tg: 0, t: 0, n0: 0, n: 1, in: 0 }, DR_AT = [90, 210, 330].map(a => [Math.cos(a * 0.0174533) * 0.048, Math.sin(a * 0.0174533) * 0.048]);
const drOf = id => id > 0 ? dinos.find(d => d.id === id && d.state !== "DEAD") : id < 0 ? (-id === NET.pid ? { mate: true, x: player.x, y: player.y, z: player.z } : (q => q && !q.down ? { mate: true, x: q.x, y: q.y, z: q.z } : null)(NET.players.get(-id))) : null;
const drMid = d => { if (d.mate) return [d.x, d.y + 1.2, d.z]; const s = getDinoSpheres(d); return [lerp(s.bx, s.hx, 0.25), lerp(s.by, s.hy, 0.25), lerp(s.bz, s.hz, 0.25)]; };
function drillTarget() {
  const y = aimEye(), dir = getCameraRay(0, 0); let best = 0, bs = 0;
  for (const d of NET.foes()) {
    if (d.state === "DEAD") continue; const m = drMid(d), v = [m[0] - player.x, m[1] - y, m[2] - player.z], l = Math.hypot(...v); if (l > 80 || l < 1.5) continue;
    const c = (v[0]*dir[0] + v[1]*dir[1] + v[2]*dir[2]) / l, w = calm(d) ? 0.996 : 0.955 - 0.03 * Math.max(0, 1 - l / 20); if (c < w) continue; const s = c - l * 0.0004; if (s <= bs) continue;
    const sp = d.mate ? null : getDinoSpheres(d), sees = p => { const u = [p[0] - player.x, p[1] - y, p[2] - player.z], L = Math.hypot(...u) || 1, n = u.map(q => q / L); return raycastWorldProps(player.x, y, player.z, n, L, null, false, false) > L - 2.5 && raycastGround(player.x, y, player.z, n, L)[3] > L - 2.5; };
    if (!sees(m) && !(sp && sees([sp.hx, sp.hy + sp.hr * 0.5, sp.hz]))) continue; bs = s; best = d.mate ? -d.pid : d.id;
  }
  return best;
}
function fireDriller() {
  const w = WEAPONS[14];
  if (player.fireCD > 0) return;
  if (w.mag <= 0) { if (w.res > 0) startReload(); else SFX.empty(); return; }
  const b = DR_AT[(w.mag - 1) % 3], M = VMW[14][3]; M[0] = b[0]; M[1] = b[1];
  w.mag--; player.fireCD = 0.50 * getRofMul(); player.recoil = 0.85; player.flashT = 0.07; fovKick = Math.max(fovKick, 0.05);
  addShake(0.24); SFX.drillGo(); triggerMuzzleLight(1.0, 0.56, 0.16, 3.2, 16); DR.tg = drillTarget();
  projs.push(NET.proj(launch({ type: "drill", grav: DR.tg ? 0 : 3.5, dmg: 35, splash: 3.2 * modF("rad"), splashDmg: 85 * modF("dmg") * (modOn("A_deep") ? 0.6 : modOn("A_split") ? 1.5 : 1), life: 3.4, live: true, tg: DR.tg, deep: modOn("A_deep") ? 1 : modOn("A_split") ? 2 : 0 }, 36 * modF("spd"), 90)));
  if (w.mag === 0 && w.res > 0) startReload();
  updateHUD();
}
// each round counts as soon as it sits, so breaking off keeps what is already in
function drillPlan() { const w = WEAPONS[14]; DR.n0 = w.mag; DR.n = clamp(Math.min(w.magMax - w.mag, w.res), 1, 9); DR.in = 0; return w.reloadT * (0.19 + 0.27 * DR.n); }
function drillSeat() {
  const w = WEAPONS[14], p = 1 - player.reloadTimer / player.reloadDur, k = Math.min(DR.n, Math.floor((p - 0.10) / 0.80 * DR.n + 0.24)); if (p < 0.10) return;
  while (DR.in < k && w.res > 0 && w.mag < w.magMax) { DR.in++; w.mag++; w.res--; SFX.drillSeat(); updateHUD(); }
}
// loading: every round goes in by its tail from the front, the hand stays outside the tube
function drillLoad(G, drawAt, K, H, p) {
  const n0 = DR.n0, n = DR.n, u = clamp((p - 0.10) / 0.80, 0, 0.9999) * n, i = Math.floor(u), k = u - i, b = DR_AT[Math.min(2, n0 + i)], name = j => ["load", "load2", "load3"][j], away = [-0.20, -0.30, -0.42, 0], home = [H.l[1], H.l[2], H.l[3], 0], y = b[1] - 0.026;
  vmGunMode(G); for (let j = 0; j < n0 + i && j < 3; j++) drawPart(G, name(j), modelM);
  const first = p < 0.10, last = p > 0.90, z = first || last ? 0 : vmKey(k, [[0, -0.40], [0.30, -0.30], [0.42, -0.255], [0.66, 0], [1, 0]])[0], q = first || last ? null : vmKey(k, [[0, ...away.slice(0, 3)], [0.30, b[0] - 0.02, y - 0.012, -0.80], [0.42, b[0], y, -0.755], [0.55, b[0], y, -0.675], [0.66, b[0], y, -0.672], [0.78, b[0] - 0.05, y - 0.05, -0.70], [1, ...away.slice(0, 3)]]), o = q ? q.slice(0, 3) : home.map((v, a) => lerp(v, away[a], first ? smoothstep(0, 1, p / 0.10) : 1 - smoothstep(0, 1, (p - 0.90) / 0.10)));
  if (last) drawPart(G, name(Math.min(2, n0 + n - 1)), modelM);
  else if (!first) { const j = Math.min(2, n0 + i), f = k < 0.42 ? 1 : 0; drawPartAt(G, name(j), f * (o[0] - b[0]), f * (o[1] - y), f ? o[2] + 0.50 : z, 0); }
  vmHandMode(); drawAt(first && p < 0.05 || last && p > 0.95 ? K.hold : K.cup, o[0], o[1], o[2], 0, 0, 0);
}
function steerDrill(p) { // a small motor and four fins: it cannot turn on the spot
  if (p.t < 0.10) return; if (!(p.tn-- > 0)) { p.tn = 3; const d = drOf(p.tg); if (!d) { p.tg = 0; p.grav = 3.5; return; } p.tp = drMid(d); }
  const v = Math.hypot(p.vx, p.vy, p.vz) || 1, q = [p.tp[0] - p.x, p.tp[1] - p.y, p.tp[2] - p.z], l = Math.hypot(...q) || 1; if (p.ghost && p.tg < 0 && l < 0.7) { p.held = 1.2; return; } const a = [p.vx/v, p.vy/v, p.vz/v], b = q.map(s => s / l), c = clamp(a[0]*b[0] + a[1]*b[1] + a[2]*b[2], -1, 1); if (c < -0.2) { p.tg = 0; p.grav = 3.5; return; }
  const an = Math.acos(c); if (an < 1e-3) return; const k = Math.min(1, 3.6 * SUB / an), o = [0,1,2].map(i => a[i] + (b[i] - a[i]) * k), m = Math.hypot(...o) || 1; p.vx = o[0]/m*v; p.vy = o[1]/m*v; p.vz = o[2]/m*v;
}
function hitDrill(pr, h, dir) {
  const { x, y, z } = pr;
  if (h.what === "dino") { damageDino(h.d, pr.dmg, h.head, dir[0]*2, dir[2]*2, x, y, z, { dir, ap: 1 }); return h.d.mate ? finish(pr, 0, dir) : finish(pr, 1, dir, h.d); }
  if (h.what === "water") { waterBlast(x, z, 0.2); addWaterRipple(x, z, 0.7, true); return finish(pr, 0, [0, 1, 0]); }
  pr.dep = 0.06; return finish(pr, 1, dir);
}
// what sticks and turns: chips or blood fly back out of the hole, the round sinks in, then it bursts
function boreStep(a, dt) {
  a.bt = (a.bt || 0) + dt; a.tk = (a.tk || 0) + dt; const d = a.dino, R = Math.random, flesh = !!d && !(d.kind === 7 || d.kind > 13); if (d && (d.isGib || d.state === "DEAD") && a.timer > 0.15) a.timer = 0.15;
  if (R() < dt * 40) spawnBurst(a.x - a.dx*0.06, a.y - a.dy*0.06, a.z - a.dz*0.06, 1, flesh ? "blood" : d || R() < 0.4 ? "spark" : "dust", 3.5);
  if (a.tk < 0.13) return; a.tk = 0; if (a.live && d && !d.isGib && d.state !== "DEAD") damageDino(d, 18, false, 0, 0, a.x, a.y, a.z, { dir: [a.dx, a.dy, a.dz], ap: 1, noPerk: true });
}
// ---- needles and drills in the world, with the surface of the weapons
const NGUN = {};
function drawSmall(G, M, glow, spin) {
  gl.uniform1f(wU.uIsVM, 3); gl.uniformMatrix4fv(wU.uCamRot, false, _wId); gl.uniform1f(wU.uEmissive, glow || 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, G.tex); drawPart(G, "body", M);
  if (G.parts.bit) { M4.rotZ(tmpM, spin || 0); M4.mul(tmpM2, M, tmpM); drawPart(G, "bit", tmpM2); } gl.uniform1f(wU.uIsVM, 0);
}
function drawNewStuck(a) { // true: drawn here
  if (a.cut) {
    if (!a.tr.alive || a.tr.state !== "STANDING") { a.timer = 0; return true; }
    M4.trsY(modelM, a.x, a.y, a.z, a.yaw, 1.4, 1.4, 1.2); M4.rotZ(tmpM, a.roll); M4.mul(modelM, modelM, tmpM); gl.uniform1f(wU.uEmissive, 0.02); gl.uniform3f(wU.uTint, 1, 1, 1); gl.uniformMatrix4fv(wU.uModel, false, modelM); bindMesh(axNotch); gl.drawArrays(gl.TRIANGLES, 0, axNotch.count); return true;
  }
  if (!a.nd && !a.drill) return false; const G = a.nd ? NGUN.dorn : NGUN.bohrgeschoss, s = G ? (a.nd ? (a.dino ? 1.35 : 1.7) : 1.45) : a.nd ? 0.5 : 0.6, wb = Math.sin(a.wob * 46) * a.wob * a.wob * 0.07; gl.uniform3f(wU.uTint, 1, 1, 1);
  M4.trsY(modelM, a.x, a.y, a.z, a.yaw, s, s, s); M4.rotX(tmpM, a.pitch + (a.nd ? wb : Math.sin(time * 90) * 0.02)); M4.mul(modelM, modelM, tmpM);
  const k = a.nd ? (a.dino ? -0.085 : -0.02) : G ? lerp(0.085, -0.015, clamp((a.bt || 0) / 0.8, 0, 1)) : 0.1; M4.translate(tmpM, 0, 0, k); M4.mul(modelM, modelM, tmpM);
  if (G) drawSmall(G, modelM, a.hot ? 1.8 + Math.sin(time * 60) * 0.8 : a.drill ? 0.25 : Math.min(1, a.timer * 0.3) * (a.dino ? 0.45 + 0.09 * nailCount(a) : 0.9), time * 45); else { const m = a.nd ? arrowMesh : rocketProjMesh; gl.uniformMatrix4fv(wU.uModel, false, modelM); bindMesh(m); gl.drawArrays(gl.TRIANGLES, 0, m.count); }
  return true;
}
function loadNewWeapons() {
  const el = document.createElement("script"); el.src = "assets/waffen-neu.js"; el.onerror = () => console.warn("assets/waffen-neu.js fehlt, die neuen Waffen kommen mit einfachen Modellen");
  el.onload = async () => { const all = window.TK_WEAPONS2; window.TK_WEAPONS2 = null; for (const key in all) try { const G = await gunMesh(all[key]), w = WGUN_KEYS.indexOf(key); if (!G) return; if (w > 0) { gunHandMeshes(); WGUN[w] = G; } else NGUN[key] = G; } catch (e) { console.warn("Waffe " + key + " nicht geladen:", e); } };
  if (window.TK_WEAPONS2) el.onload(); else document.head.appendChild(el);
}

