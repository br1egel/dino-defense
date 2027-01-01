// ============================================================================
// 12f. THE HUNTER (tools/figur, assets/mensch.js): body of the team mates and of the player's own shadow, kind 18.
//      Legs, trunk and fingers come from clips, the arms are solved every frame so that the hands stay on the weapon.
// ============================================================================
const MAN = 18;
const manReady = () => !!(giantMesh[MAN] && giantMesh[MAN].skin);
// rest pose of the left arm: shoulder, elbow, wrist; along the hand, across it to the index finger, out of the palm
const MR = { SH: [0.194,1.436,0.018], EL: [0.367,1.238,0.016], WR: [0.506,1.106,0.214], HD: [0.51302,-0.54781,0.66084], HU: [-0.43808,0.49497,0.75039], HN: [-0.73817,-0.67447,0.01395] };
// cloth, skin and hair of the six colours, so that three team mates are not the same man
const MAN_LOOK = [[[1,1,1], [1,1,1], [1,1,1]], [[1.14,1.00,0.82], [0.50,0.42,0.38], [0.45,0.45,0.5]], [[0.80,0.90,1.02], [1.16,1.18,1.22], [4.2,3.0,1.8]], [[1.10,0.90,0.84], [0.76,0.68,0.62], [0.8,0.75,0.75]], [[0.78,0.94,0.72], [1.10,1.08,1.06], [3.0,1.3,0.7]], [[0.66,0.68,0.74], [0.60,0.51,0.46], [5.0,5.0,5.0]]], MAN_SIZE = [1, 1.03, 0.98, 1.015, 0.97, 1.025], SPRINT = 4.3;
const v3 = { sub: (a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]], add: (a, b, k = 1) => [a[0]+b[0]*k, a[1]+b[1]*k, a[2]+b[2]*k], dot: (a, b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2], cr: (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]], un: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0]/l, a[1]/l, a[2]/l]; }, mx: (a, b, k) => [lerp(a[0],b[0],k), lerp(a[1],b[1],k), lerp(a[2],b[2],k)] };
const qRot = (q, v) => { const [x, y, z, w] = q, X = 2*(y*v[2]-z*v[1]), Y = 2*(z*v[0]-x*v[2]), Z = 2*(x*v[1]-y*v[0]); return [v[0]+w*X+y*Z-z*Y, v[1]+w*Y+z*X-x*Z, v[2]+w*Z+x*Y-y*X]; };
const qInv = q => [-q[0], -q[1], -q[2], q[3]], qAx = (a, t) => { const s = Math.sin(t / 2); return [a[0]*s, a[1]*s, a[2]*s, Math.cos(t / 2)]; };
// three right-angled axes as a turn: x along a, y towards b
const triad = (a, b) => { const x = v3.un(a), y = v3.un(v3.add(b, x, -v3.dot(b, x))), z = v3.cr(x, y); return [x, y, z]; };
function qOf(A, B) { // the turn that carries the axes A to B
  const m = [0,1,2].map(r => [0,1,2].map(c => A[0][c]*B[0][r] + A[1][c]*B[1][r] + A[2][c]*B[2][r])), t = m[0][0]+m[1][1]+m[2][2]; let q;
  if (t > -0.5) q = [m[2][1]-m[1][2], m[0][2]-m[2][0], m[1][0]-m[0][1], 1 + t]; else { const i = m[0][0] > m[1][1] ? (m[0][0] > m[2][2] ? 0 : 2) : (m[1][1] > m[2][2] ? 1 : 2), j = (i+1)%3, k = (i+2)%3; q = [0,0,0,0]; q[i] = 1+m[i][i]-m[j][j]-m[k][k]; q[j] = m[j][i]+m[i][j]; q[k] = m[k][i]+m[i][k]; q[3] = m[k][j]-m[j][k]; }
  return qUnit(q);
}
const slerpTo = (a, b, w) => { const o = [a[0], a[1], a[2], a[3]]; mixQ(o, b, w); return qUnit(o); };
// How a weapon is carried. up: place of its origin beside, above and before the point between the shoulders while aiming; low: the same at rest, with the turn of the barrel (down, to the left, about itself)
const HOLD = (() => {
  const gun = { stock: 1, up: [0.080, 0.058, 0.285], low: [0.075, -0.190, 0.235, -0.36, 0.80, 0.30], turn: 0.62 }, heavy = { up: [0.155, -0.215, 0.250], low: [0.120, -0.300, 0.215, -0.30, 0.34, 0.12], turn: 0.42 }, tube = { up: [0.205, 0.135, 0.200], low: [0.175, 0.020, 0.150, 0.42, 0.10, 0], turn: 0.40 };
  return [{ up: [-0.02, 0.055, 0.520], low: [0.04, -0.30, 0.330, -0.75, 0.55, 0.5], turn: 1.05, bow: 1 }, gun, heavy, tube, heavy, gun, gun, gun, heavy, { up: [0.02, 0.06, 0.42], low: [0.10, -0.26, 0.30, -0.5, 0.3, 0], turn: 0, one: 1 }, gun, gun];
})();
const KICK = [0.4, 2.2, 0.9, 2.6, 0.2, 0.7, 1.8, 2.2, 3.0, 0, 1.8, 0.7], BOW_K = 1.6;   // how hard each weapon pushes back
function manOf(p) { // the body that goes with a player's data
  if (!manReady()) return null; if (p.man) return p.man;
  return p.man = Object.assign(makeMount(8, p.x, p.y, p.z, Math.PI - p.yaw), { mount: 0, kind: MAN, scale: 1, p, maxHp: 100, hp: 100, gun: M4.create(), muz: null, held: { wep: p.wep, md: p.md } });
}
function stepMan(p, dt) {
  const d = manOf(p); if (!d) return; const m = p.mt && p.mt.ridden && !p.down ? p.mt : null, ox = d.x, oz = d.z; d.rider = m; d.hp = Math.max(1, p.hp);
  if (m) { const s = saddleAt(m), k = m.kind === 17 ? 0.80 : 0.815; d.x = s[0]; d.y = s[1] - k; d.z = s[2]; } else { d.x = p.x; d.y = p.y; d.z = p.z; }
  if (dt > 0) { const k = 1 - Math.exp(-dt * 10), far = Math.hypot(d.x - ox, d.z - oz) > 3; d.vx = far ? 0 : lerp(d.vx, (d.x - ox) / dt, k); d.vz = far ? 0 : lerp(d.vz, (d.z - oz) / dt, k); }
  d.scale = MAN_SIZE[(p.col | 0) % 6]; d.yaw = Math.PI - p.yaw; stepSkin(d, dt);
}
function manRaise(p) { const A = p.man && p.man.anim; if (!A || !manReady() || p.down || A.aim > 0.85 && A.sw >= 1 && A.rlW < 0.05 && p.man.held.wep === p.wep) return; A.aim = Math.max(A.aim, 0.9); A.calm = 0; A.sw = A.rl = 1; A.rlW = 0; A.hold = null; Object.assign(p.man.held, { wep: p.wep, md: p.md }); stepMan(p, 0); }
function manPose(d, dt, K) {
  const p = d.p, C = K.clips, held = d.held, ix = n => K.bones.indexOf(n), J = K.man || (K.man = { s1: ix("spine1"), s2: ix("spine2"), ch: ix("chest"), nk: ix("neck1"), hd: ix("head"), L: ["clav.L","upperarm.L","forearm.L","hand.L"].map(ix), R: ["clav.R","upperarm.R","forearm.R","hand.R"].map(ix), leg: ["L","R"].map(s => ["thigh.", "shin.", "foot."].map(n => ix(n + s))) });
  const A = d.anim || (d.anim = { M: new Float32Array(K.nb * 12), gait: Math.random(), idle: Math.random(), run: 0, fast: 0, sd: 0, back: 1, way: 1, hip: 0, air: 0, rd: 0, aim: 1, calm: 0, pit: 0, dn: 0, fall: 0, rise: 9, was: false, rl: 1, rlW: 0, kick: 0, fire: 0, hit: 9, hitW: 0, hp: d.hp, drw: 0, gun: 1, lean: 0, wep: p.wep, sw: 1 });
  const v = Math.hypot(d.vx, d.vz) / d.scale, H = HOLD[held.wep] || HOLD[1], m = d.rider; let hipTo = 0;
  A.idle += dt / 4; A.dt = dt;
  { // legs
    A.run = ease(A.run, m || p.down ? 0 : clamp(v / 0.7, 0, 1), 10, dt); A.fast = ease(A.fast, p.crouch ? 0 : smoothstep(2.5, 3.3, v), 8, dt); A.spr = ease(A.spr || 0, smoothstep(9.6, 11.2, v), 5, dt); A.rd = ease(A.rd, m ? 1 : 0, 9, dt); A.air = ease(A.air, p.onGround === false && !m && !p.down ? ((A.vy || 0) < -4.5 ? 0.25 : 1) : 0, p.onGround === false ? 9 : 40, dt);
    let a = v > 0.4 ? _wrap((Math.atan2(d.vx, d.vz) - d.yaw) % 6.2832) : 0; if (A.back > 0 ? Math.abs(a) > 1.95 : Math.abs(a) > 1.25) A.back = -1; else A.back = 1; if (A.back < 0) a = _wrap(a + Math.PI);
    const slip = A.run > 0.2 && Math.abs(a) > 0.9 && v < 3.4; A.sd = ease(A.sd, slip ? 1 : 0, 9, dt); if (slip) { if (A.back < 0) { A.back = 1; a = _wrap(a - Math.PI); } A.way = a > 0 ? 1 : -1; a -= A.way * Math.PI / 2; }
    A.fast *= 1 - A.sd; hipTo = m ? clamp(_wrap((m.yaw - d.yaw) % 6.2832), -2.2, 2.2) : p.down ? 0 : clamp(a, -1.57, 1.57);
    // standing: each foot stays where it is until the trunk has turned far enough, then one after the other is lifted and set down anew
    const own = !m && !p.down && v < 0.4 && p.onGround !== false, off = k => _wrap((A.ft[k] - d.yaw) % 6.2832); if (!A.ft || !own) { A.hip = ease(A.hip, hipTo, m ? 14 : 9, dt); A.ft = [d.yaw + A.hip, d.yaw + A.hip]; A.stp = -1; A.lift = 1; }
    else {
      if (A.stp < 0) { const o = [off(0), off(1)], k = Math.abs(o[0]) > Math.abs(o[1]) + 0.05 ? 0 : Math.abs(o[1]) > Math.abs(o[0]) + 0.05 ? 1 : o[0] > 0 ? 1 : 0; if (Math.abs(o[k]) > (Math.abs(o[0] - o[1]) > 0.15 ? 0.12 : 0.55)) { A.stp = k; A.lift = 0; A.f0 = A.ft[k]; } }
      if (A.stp >= 0) { const k = A.stp; A.lift = Math.min(1, A.lift + dt / 0.24); A.ft[k] = A.f0 + _wrap((d.yaw - A.f0) % 6.2832) * smoothstep(0.1, 0.9, A.lift); if (A.lift >= 1) A.stp = -1; }
      for (const k of [0, 1]) A.ft[k] = d.yaw + clamp(off(k), -1.3, 1.3); A.hip = (off(0) + off(1)) / 2; }
    const vy = dt > 0 ? (p.y - (A.py ?? p.y)) / dt : 0; A.py = p.y; if (p.onGround === false) A.vy = Math.min(A.vy || 0, vy); else if (A.vy) { if (!m && !p.down) A.landH = clamp(-A.vy * 0.017 - 0.03, 0, 0.19); A.vy = 0; A.landT = 0; }
    A.landT = (A.landT ?? 9) + dt; A.land = A.landT < 0.36 ? (A.landH || 0) * Math.sin(Math.PI * Math.pow(A.landT / 0.36, 0.55)) : 0; A.cr = ease(A.cr || 0, p.crouch && !m && !p.down ? 1 : 0, 9, dt); A.land = Math.min(0.42, A.land + A.cr * 0.36);   // the knees take up the fall
    A.gait += (slip ? A.way : A.back) * dt * Math.min(3.2, v / lerp(lerp(K.cycW, lerp(K.cyc, SPRINT, A.spr), A.fast), 0.767, A.sd));
  }
  if (dt > 0 && !p.own && A.run > 0.5 && !(p.onGround === false) && A.back) { const s = Math.floor(A.gait * 2); if (s !== A.step) { A.step = s; if (wade(d.x, d.z) > 0.12) addWaterRipple(d.x, d.z, 0.3, true); } }
  if (p.down !== A.was) { A.was = !!p.down; if (p.down) { A.fall = 0; A.dead = !!(NET.vs); } else A.rise = A.fall > 0.3 && !A.dead ? 0 : 9; }
  if (p.down) A.fall = Math.min(1, A.fall + dt / (A.dead ? 0.75 : 0.95)); else A.rise += dt / 1.05;
  const low = p.down || A.rise < 1; A.dn = low ? ease(A.dn, 1, 16, dt) : ease(A.dn, 0, 9, dt); A.gun = ease(A.gun, p.down || A.rise < 0.55 ? 0 : 1, 10, dt);
  if ((p.fireT || 0) > A.fire + 0.02) A.kick = (KICK[held.wep] ?? 1) * (held.wep === 2 ? 0.4 + Math.random() : 1); A.fire = p.fireT || 0; A.kick *= Math.exp(-dt * 11); A.calm = p.fireT > 0 || p.flame || p.ads || p.draw || p.lamp ? 0 : A.calm + dt;
  A.aim = ease(A.aim, A.calm < (NET.vs ? 6 : 2.2) && !p.menu ? 1 : 0, A.calm < 0.1 ? 14 : 5, dt); A.pit = ease(A.pit, clamp(p.pitch || 0, -1.35, 1.35), 14, dt); A.drw = ease(A.drw, p.draw ? 1 : 0, p.draw ? 5 : 22, dt);
  if (p.load && !A.ld) A.rl = 0; A.ld = !!p.load; const lt = (WEAPONS[held.wep] || {}).reloadT || 1.8, busy = !p.down && A.rl < 0.88;
  A.rl = Math.min(1, A.rl + dt / lt * (p.load ? 1 : 2.4)); A.rlW = ease(A.rlW, busy ? 1 : 0, 9, dt);
  // another weapon: the old one goes down, then the new one comes up
  if (p.wep !== held.wep) { A.sw = Math.min(1, A.sw) - dt / 0.13; if (A.sw <= 0) { A.sw = 0; held.wep = p.wep; held.md = p.md; d.nock = null; A.hold = A.F && { L: A.F.L, R: A.F.R }; } } else { held.md = p.md; A.sw = Math.min(1, A.sw + dt / 0.34); }
  if (d.hp < A.hp - 4 && A.hit > 0.4) A.hit = 0; A.hp = d.hp; A.hit += dt / 0.55; A.hitW = ease(A.hitW, A.hit < 0.75 ? 1 : 0, A.hit < 0.75 ? 28 : 9, dt);
  A.lean = ease(A.lean, m ? clamp(m.sp || 0, 0, 14) * 0.016 + (m.kind === 17 ? 0.10 : 0) : 0, 5, dt);
  const M = A.M, G = _GQ, P = _GP, q = _qa, b = _qb, stand = 1 - A.run, raise = clamp(A.sw, 0, 1) ** 2 * (3 - 2 * clamp(A.sw, 0, 1)), aim = A.aim * (1 - A.rlW * 0.75) * raise;
  const over = (o, c, t, loop, i, w) => { if (w > 0.002) { clipQ(c, t, loop, i, b); mixQ(o, b, w); } }, add = (c, w, i) => { if (w > 0.002) { clipQ(c, A.gait, true, i, _qc); mixQ(b, _qc, w); } }, poseClip = p.down ? (A.fall < 1 ? [A.dead ? C.drop : C.fall, A.fall, false] : A.dead ? [C.drop, 1, false] : [C.down, A.idle, true]) : [C.rise, A.rise, false];
  const calmRun = A.run * (1 - 0.75 * aim), base = (o, i, run = A.run) => { clipQ(C.idle, A.idle, true, i, o); if (run > 0.002) { clipQ(A.fast > 0.998 ? C.run : C.walk, A.gait, true, i, b); if (A.fast < 0.998) add(C.run, A.fast, i); add(C.sprint, A.spr * A.fast, i); add(C.side, A.sd, i); mixQ(o, b, run); } over(o, C.jump, A.idle, true, i, A.air); over(o, C.ride, A.gait + A.idle * 2, true, i, A.rd); over(o, C.hit, A.hit, false, i, A.hitW * 0.8 * (K.upper[i] ? 1 : stand)); over(o, poseClip[0], poseClip[1], poseClip[2], i, A.dn); };
  for (let k = 0; k < 3; k++) { const o = c => clipL(c, A.gait, true, k); let l = lerp(clipL(C.idle, A.idle, true, k), lerp(lerp(o(C.walk), o(C.run), A.fast), o(C.side), A.sd), A.run); l = lerp(l, clipL(C.jump, A.idle, true, k), A.air); l = lerp(l, clipL(C.ride, A.idle * 2, true, k), A.rd); _bl[k] = lerp(l, clipL(poseClip[0], poseClip[1], poseClip[2], k), A.dn); }
  _bl[1] -= A.land * (1 - A.dn); const up = 1 - A.dn, hs = A.hip * up, pit = A.pit * lerp(0.35, 1, aim) * up, trunkPit = clamp(pit, -0.9, 0.9) * lerp(0.45, 0.55, aim), twist = -H.turn * aim * up;
  let F = null, S0 = null;
  const put = (i, qx) => { G[i*4] = qx[0]; G[i*4+1] = qx[1]; G[i*4+2] = qx[2]; G[i*4+3] = qx[3]; const [X, Y, Z, W] = qx, o = i * 12, h = K.piv[i];
    M[o] = 1-2*(Y*Y+Z*Z); M[o+1] = 2*(X*Y-Z*W); M[o+2] = 2*(X*Z+Y*W); M[o+4] = 2*(X*Y+Z*W); M[o+5] = 1-2*(X*X+Z*Z); M[o+6] = 2*(Y*Z-X*W); M[o+8] = 2*(X*Z-Y*W); M[o+9] = 2*(Y*Z+X*W); M[o+10] = 1-2*(X*X+Y*Y);
    for (let k = 0; k < 3; k++) M[o+k*4+3] = P[i*3+k] - (M[o+k*4]*h[0] + M[o+k*4+1]*h[1] + M[o+k*4+2]*h[2]); };
  const joint = i => { const r = K.par[i], h = K.piv[i]; if (r < 0) { for (let k = 0; k < 3; k++) P[i*3+k] = h[k] + _bl[k]; return; } const o = r * 12; for (let k = 0; k < 3; k++) P[i*3+k] = M[o+k*4]*h[0] + M[o+k*4+1]*h[1] + M[o+k*4+2]*h[2] + M[o+k*4+3]; };
  const absQ = i => [G[i*4], G[i*4+1], G[i*4+2], G[i*4+3]], arm = {}, leg = [null, null];
  for (let i = 0; i < K.nb; i++) {
    const r = K.par[i]; joint(i); const trunk = i === J.s1 || i === J.s2 || i === J.ch; base(q, i, trunk ? calmRun : A.run); qUnit(q);
    if (r < 0) { let o = qMul([0,0,0,0], qAx([0,1,0], hs), q); if (A.lean > 0.001) o = qMul([0,0,0,0], o, qAx([1,0,0], A.lean * 0.4)); put(i, o); continue; }
    const pq = absQ(r); let o;
    if (i === J.s1) { // the trunk keeps the direction of the aim, whatever the hips do below it
      base(_wh, r, calmRun); qUnit(_wh); base(q, i, calmRun); const c = qMul([0,0,0,0], _wh, qUnit(q)); o = qMul([0,0,0,0], qMul([0,0,0,0], qAx([0,1,0], twist * 0.55 + hs * 0.62), qAx([1,0,0], -trunkPit * 0.5 - A.kick * 0.018 + A.lean * 0.5 + (A.cr || 0) * 0.42)), c);
      if (A.dn > 0.002) o = slerpTo(o, qMul([0,0,0,0], pq, q), A.dn); }
    else o = qMul([0,0,0,0], pq, q);
    if (up > 0.002) {
      if (i === J.s2) o = qMul([0,0,0,0], qAx([0,1,0], -hs * 0.30), o);
      if (i === J.ch) o = qMul([0,0,0,0], qMul([0,0,0,0], qAx([0,1,0], twist * 0.45 - hs * 0.32), qAx([1,0,0], -trunkPit * 0.5 - A.kick * 0.050 - (A.cr || 0) * 0.14)), o);
      if (i === J.nk || i === J.hd) { // the eyes stay on the target, the cheek comes to the stock
        const hd = i === J.hd, cheek = H.stock ? aim : 0, t = qMul([0,0,0,0], qAx([1,0,0], -pit * (hd ? 1 : 0.6) + (hd ? 0.12 : 0.62) * cheek), qAx([0,0,1], (hd ? 0.22 : 0.34) * cheek)); o = slerpTo(o, t, up * (hd ? 0.92 : 0.5 + 0.45 * cheek) * (stand * (1 - A.aim) > 0.5 ? 0.6 : 1)); }
    }
    for (const k of [0, 1]) { const n = J.leg[k].indexOf(i); if (n === 0) leg[k] = manLeg(A, K, J.leg[k], k, [P[i*3], P[i*3+1], P[i*3+2]], o, base, hs, up, d.yaw); if (n >= 0 && leg[k]) o = leg[k][n]; }
    if (i === J.L[0] || i === J.R[0]) {
      if (!F) { F = manGun(d, A, H, K, J, M, aim, pit, raise); }
      if (A.gun > 0.01) o = qMul([0,0,0,0], qAx([0,0,1], (i === J.L[0] ? 0.05 : -0.16) * aim), o);
    } else if (F && A.gun > 0.01) for (const s of ["L", "R"]) { const n = J[s].indexOf(i); if (n > 0) { if (n === 1) arm[s] = manArm(s === "L" ? 1 : -1, [P[i*3], P[i*3+1], P[i*3+2]], F[s], F.pole[s], qMul([0,0,0,0], absQ(K.par[i]), [0,0,0,1])); o = slerpTo(o, arm[s][n-1], A.gun); } }
    put(i, qUnit(o));
  }
  if (d.gun && F) { const T = dinoMatrix(d, _wm); M4.mul(d.gun, T, F.M); d.muz = mulPt(d.gun, F.muz); d.shown = A.gun > 0.35; d.nock = F.nock; A.F = F; manDrop(d, A); }
  return A;
}
// Shot down: the weapon slips out of the hands, falls beside the body and lies flat, until it is picked up again
function manDrop(d, A) {
  const p = d.p, lies = p.down || A.rise < 1; if (!lies) { A.dr = null; if (!A.g0) A.g0 = M4.create(); A.g0.set(d.gun); return; } if (!A.g0) A.g0 = d.gun.slice();
  if (!A.dr) { const g = A.g0, c = Math.cos(d.yaw), s = Math.sin(d.yaw), k = Math.hypot(g[8], g[9], g[10]), f = v3.un([-g[8], 0, -g[10]]), x = p.x - c * 0.62 + s * 0.15, z = p.z + s * 0.62 + c * 0.15; A.dr = { t: 0, a: g.slice(), b: [[0, k, 0], v3.cr([0, 1, 0], f.map(q => -q * k)).map(q => -q), f.map(q => -q * k), [x, getStandingHeight(x, z, p.y + 0.3) + 0.05, z]] }; A.dr.b[0] = v3.cr(A.dr.b[1], A.dr.b[2]).map(q => q / k); }
  const D = A.dr, G = d.gun; D.t = Math.min(1, D.t + A.dt / 0.48); const e = smoothstep(0, 1, D.t), y = D.t * D.t, w = p.down ? 0 : smoothstep(0.50, 0.85, A.rise);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const n = i * 4 + j, l = lerp(D.a[n], D.b[i][j], i === 3 && j === 1 ? y : e); G[n] = lerp(l, G[n], w); }
  const k = Math.hypot(...D.b[2]), F = v3.un([G[8], G[9], G[10]]), X = v3.un(v3.cr([G[4], G[5], G[6]], F)), U = v3.cr(F, X); for (let j = 0; j < 3; j++) { G[j] = X[j] * k; G[4+j] = U[j] * k; G[8+j] = F[j] * k; }
  d.shown = true; d.muz = null;
}
// Where the weapon is in the space of the body, and what each hand has to do for it
function manGun(d, A, H, K, J, M, aim, pit, raise) {
  const p = d.p, w = d.held.wep, at = v => { const o = J.ch * 12; return [0,1,2].map(k => M[o+k*4]*v[0] + M[o+k*4+1]*v[1] + M[o+k*4+2]*v[2] + M[o+k*4+3]); }, S = at([0, 1.45, 0.02]), L = H.low, go = A.run * (1 - aim) * lerp(0.35, 1, A.fast), sg = Math.sin(A.gait * 6.2832 + 0.4), bob = sg * go, hop = Math.cos(A.gait * 12.566 + 1.2) * go, pt = lerp(L[3] * (1 - 0.35 * A.fast) + pit * 0.3, pit, aim) + A.kick * 0.045 * aim - (1 - raise) * 0.9 + A.rlW * 0.16, yw = lerp(L[4] + 0.16 * bob, 0, aim), rl = lerp(L[5] + 0.10 * bob, 0, aim) + A.rlW * 0.30;
  const f = [Math.sin(yw) * Math.cos(pt), Math.sin(pt), Math.cos(yw) * Math.cos(pt)]; let x = v3.un(v3.cr(f, [0,1,0])), u = v3.cr(x, f); const c = Math.cos(rl), s = Math.sin(rl); [x, u] = [v3.add(x.map(q => q * c), u, s), v3.add(u.map(q => q * c), x, -s)];   // x: to the figure's right
  let slide = 0, O; const lp = [L[0] + 0.045 * bob, L[1] + 0.028 * hop, L[2] + 0.015 * hop], U = H.up, fl = [Math.cos(pit), Math.sin(pit)], a = [-U[0], U[1] * fl[0] + (U[2] - A.kick * 0.035) * fl[1], -U[1] * fl[1] + (U[2] - A.kick * 0.035) * fl[0]];
  if (H.stock) { // the butt plate sits in the shoulder, however long the weapon is
    const G = WGUN[w], z = G && G.hi ? clamp(G.hi[2], 0.12, 0.60) : 0.30, b = v3.add(at([-0.165, 1.468, 0.03]), f, 0.075 - A.kick * 0.03), q = v3.add(v3.add(b, f, z), u, 0.012); for (let i = 0; i < 3; i++) a[i] = q[i] - S[i]; }
  O = v3.add(S, v3.mx([-lp[0], lp[1], lp[2]], a, aim)); const pt3 = (h, k = 1) => v3.add(v3.add(v3.add(O, x, h[0] * k), u, h[1] * k), f, -h[2] * k);
  const W = WGUN_HANDS[w], far = W && W.l && !H.bow; if (far) { // arms are only so long: the hand slides back on the fore end, then the weapon comes closer
    const s = at(MR.SH), t = pt3([W.l[1], W.l[2] - 0.03, W.l[3]]), short = Math.hypot(...v3.sub(t, s)) - (H === HOLD[1] ? 0.590 : 0.560); if (short > 0) { slide = Math.min(H.stock ? 0.17 : 0.03, short * 1.15); const O2 = v3.add(O, f, -Math.max(0, short * 1.2 - slide)); for (let i = 0; i < 3; i++) O[i] = O2[i]; } }
  if (!H.bow && W && aim > 0.05) { const s = at([-MR.SH[0], MR.SH[1], MR.SH[2]]), dv = v3.sub(s, pt3(W.r)), l = Math.hypot(...dv), over = l - 0.575; if (l < 0.20) O = v3.add(O, f, (0.20 - l) * aim); if (over > 0) { const O2 = v3.add(O, dv, over * 1.25 / l * aim); for (let i = 0; i < 3; i++) O[i] = O2[i]; } }
  const k = H.bow ? BOW_K : 1, Mg = M4.create(); for (let i = 0; i < 3; i++) { Mg[i] = x[i] * k; Mg[4+i] = u[i] * k; Mg[8+i] = -f[i] * k; Mg[12+i] = O[i]; } Mg[15] = 1;
  const F = { M: Mg, pole: { L: [0.55, -1, 0.05], R: [-0.75, -1, -0.15] }, muz: H.bow ? [0, 0, -0.3] : [0, 0.01, (w === 9 ? -0.15 : (VMW[w] || VMW[1])[3][2])] };
  const grip = (h, tilt) => { const g = v3.add(u.map(q => q * Math.cos(tilt)), f, -Math.sin(tilt)); return { at: pt3(h), hd: v3.add(f, g, -v3.dot(f, g)), hu: g, r: 0.024 }; };   // fist round an upright grip
  if (H.bow) { const n = lerp(0.052 * BOW_K, 0.46, A.drw), h = [0.012, BOW_NOCK_Y * BOW_K, n]; F.nock = h; F.L = grip([0, -0.045, -0.125], 0); F.R = A.drw > 0.02 || aim > 0.5 ? { at: pt3(h), hd: v3.add(f, x, -0.25), hu: v3.add(u, x, 0.35), r: 0.010 } : { at: pt3([0.02, -0.02, 0.06]), hd: v3.add(f, x, -0.5), hu: u, r: 0.012 }; F.pole.R = [-1, -0.10, -0.35]; F.pole.L = [0.9, -0.6, 0]; return F; }
  F.R = grip(W ? W.r : [0, -0.10, 0.10], W ? W.r[3] : -0.24); const l = W && W.l;
  if (!l) { F.L = { at: at([0.20, 1.02, 0.16]), hd: [-0.25, -0.75, 0.6], hu: [-0.2, 0.55, 0.8], r: 0.02 }; F.pole.L = [0.8, -0.3, -0.6]; }
  else if (l[0] === "hold") F.L = grip([l[1], l[2], l[3] + slide], 0); else F.L = { at: pt3([l[1], l[2] - 0.004, l[3] + slide]), hd: v3.add(v3.add(x, f, 0.75), u, 0.10), hn: u, r: 0.016 };
  if (A.rlW > 0.01) { // the left hand fetches a magazine from the vest and puts it in
    const t = clamp(A.rl, 0, 1), belt = { at: at([0.05, 1.13, 0.19]), hd: [-0.75, -0.35, 0.30], hn: [0.1, 0.2, -1], r: 0.03 }, well = { at: pt3([0.0, -0.135, -0.06]), hd: v3.add(v3.add(u, x, 0.35), f, 0.2), hn: v3.add(x, u, -0.2), r: 0.02 }, e = z => z * z * (3 - 2 * z), n = z => clamp(z, 0, 1), a1 = e(n(t / 0.22)), a2 = e(n((t - 0.30) / 0.20)), a3 = e(n((t - 0.62) / 0.16)), a4 = e(n((t - 0.82) / 0.18));
    F.L.also = [[well, a1 * (1 - a2)], [belt, a2 * (1 - a3)], [well, a3 * (1 - a4)]]; }
  if (A.hold) { const w = 1 - smoothstep(0, 0.45, A.sw); if (w <= 0) A.hold = null; else for (const s of ["L", "R"]) (F[s].also || (F[s].also = [])).push([A.hold[s], w]); }
  return F;
}
// The feet keep the place the clip gives them, whatever the hips do above: knees after a fall and in a crouch, a foot that stays while the body turns, no leg below the ground
function manLeg(A, K, J, k, hip, th, base, hs, up, yaw) {
  const [a, b, c] = J.map(i => K.piv[i]), qs = [0,0,0,1], qf = [0,0,0,1]; base(qs, J[1]); qUnit(qs); base(qf, J[2]); qUnit(qf);
  const sh = qMul([0,0,0,0], th, qs), ft = qMul([0,0,0,0], sh, qf), kv = qRot(th, v3.sub(b, a)), sv = qRot(sh, v3.sub(c, b)), av = v3.add(kv, sv); let t = v3.add(hip, av), dy = 0;
  const fy = up > 0.002 ? _wrap((A.ft[k] - yaw) % 6.2832) - hs / up : 0, turn = qAx([0,1,0], fy * up), e = A.stp === k && A.lift < 1 ? 0.11 * Math.sin(Math.PI * A.lift) : 0; t = qRot(turn, t); t[1] += (A.land + e) * up;
  if (t[1] < 0.085 && up < 0.98) { dy = 0.085 - t[1]; t[1] = 0.085; } if (A.land * up < 0.002 && !e && Math.abs(fy) < 0.01 && !dy) return null;
  const l1 = Math.hypot(...kv), l2 = Math.hypot(...sv), dv = v3.sub(t, hip), D = clamp(Math.hypot(...dv), 0.15, (l1 + l2) * 0.998), u = v3.un(dv), fw = [Math.sin(hs), 0, Math.cos(hs)], side = [Math.cos(hs), 0, -Math.sin(hs)], pole = v3.add(v3.add(v3.un(v3.add(kv, v3.un(av), -v3.dot(kv, v3.un(av)))), fw, 0.35), [0, 1, 0], Math.min(1.5, dy * 8)), pl = v3.un(v3.add(pole, u, -v3.dot(pole, u))), ca = clamp((l1*l1 + D*D - l2*l2) / (2 * l1 * D), -1, 1);
  const kn = v3.add(u.map(q => q * l1 * ca), pl, l1 * Math.sqrt(1 - ca*ca)), sn = v3.sub(u.map(q => q * D), kn), to = (v, w, q) => qMul([0,0,0,0], qOf(triad(v, side), triad(w, side)), q); return [qUnit(to(kv, kn, th)), qUnit(to(sv, sn, sh)), qUnit(qMul([0,0,0,0], turn, ft))];
}
// Two bones and a hand. Returns the turns of upper arm, forearm and hand in the space of the body
function manArm(sg, sh, T, pole) {
  const mi = v => [v[0] * sg, v[1], v[2]], R = MR.M || (MR.M = {}), rest = R[sg] || (R[sg] = (() => { const SH = mi(MR.SH), EL = mi(MR.EL), WR = mi(MR.WR), n = v3.cr(v3.sub(EL, SH), v3.sub(WR, EL)); return { ua: triad(v3.sub(EL, SH), n), fa: triad(v3.sub(WR, EL), n), ax: v3.un(v3.sub(WR, EL)), hd: triad(mi(MR.HD), mi(MR.HU)), hn: triad(mi(MR.HD), mi(MR.HN)), l1: Math.hypot(...v3.sub(EL, SH)), l2: Math.hypot(...v3.sub(WR, EL)) }; })());
  const goal = t => { const H = t.hu ? qOf(rest.hd, triad(t.hd, t.hu)) : qOf(rest.hn, triad(t.hd, t.hn)); return [H, v3.sub(t.at, qRot(H, v3.add(mi(MR.HD).map(q => q * 0.084), mi(MR.HN), t.r)))]; };
  let [H, wr] = goal(T); if (T.also) for (const [t, w] of T.also) if (w > 0.002) { const [h, a] = goal(t); H = slerpTo(H, h, w); wr = v3.mx(wr, a, w); }
  const dv = v3.sub(wr, sh), D0 = Math.hypot(...dv), e = v3.un(dv), { l1, l2 } = rest, D = clamp(D0, 0.10, (l1 + l2) * 0.997); wr = v3.add(sh, e, D);
  const pl = v3.un(v3.add(pole, e, -v3.dot(pole, e))), ca = clamp((l1*l1 + D*D - l2*l2) / (2 * l1 * D), -1, 1), el = v3.add(v3.add(sh, e, l1 * ca), pl, l1 * Math.sqrt(1 - ca*ca)), n = v3.cr(v3.sub(el, sh), v3.sub(wr, el)), nn = Math.hypot(...n) > 1e-5 ? n : v3.cr(e, pl);
  const Uq = qOf(rest.ua, triad(v3.sub(el, sh), nn)); let V = qOf(rest.fa, triad(v3.sub(wr, el), nn));
  const rel = qMul([0,0,0,0], qInv(V), H); let tw = 2 * Math.atan2(v3.dot(rel, rest.ax), rel[3]); tw = _wrap(tw % 6.2832); V = qMul([0,0,0,0], V, qAx(rest.ax, clamp(tw, -2.4, 2.4) * 0.42));   // the forearm shares the turn of the wrist
  return [Uq, V, H];
}
const manTint = d => MAN_LOOK[(d.p.col | 0) % MAN_LOOK.length][0];
const manTeam = d => d && d.kind === MAN ? NET.rgb[(d.p.col | 0) % NET.rgb.length].map((v, i, c) => 0.03 + 0.74 * lerp(v, (c[0] + c[1] + c[2]) / 3, 0.06)) : [1, 1, 1];
// spheres of the body for shots in versus: [x, y, z, radius, head]
function manBalls(d) {
  const K = getDinoMeshAndProps(d).mesh.skin, A = d.anim; if (!A) return null; const T = dinoMatrix(d, _wm), at = (n, v) => { const o = K.bones.indexOf(n) * 12, M = A.M; return mulPt(T, [0,1,2].map(k => M[o+k*4]*v[0] + M[o+k*4+1]*v[1] + M[o+k*4+2]*v[2] + M[o+k*4+3])); };
  return [["head",[0,1.70,0.055],0.125,1], ["neck1",[0,1.57,0.02],0.085,0], ["chest",[0,1.40,0.02],0.185,0], ["spine2",[0,1.22,0.01],0.170,0], ["chest",[0,1.37,-0.07],0.160,0], ["spine2",[0,1.20,-0.055],0.155,0], ["hips",[0.085,0.96,0.0],0.150,0], ["hips",[-0.085,0.96,0.0],0.150,0], ...["L","R"].flatMap((s, i) => { const g = i ? -1 : 1; return [["upperarm."+s,[0.28*g,1.337,0.017],0.090,0], ["upperarm."+s,[0.225*g,1.395,0.015],0.090,0], ["forearm."+s,[0.425*g,1.183,0.10],0.062,0], ["hand."+s,[0.535*g,1.075,0.265],0.062,0], ["thigh."+s,[0.125*g,0.84,0.0],0.122,0], ["thigh."+s,[0.145*g,0.66,0.015],0.108,0], ["shin."+s,[0.165*g,0.46,0.025],0.092,0], ["shin."+s,[0.175*g,0.365,0.02],0.085,0], ["shin."+s,[0.185*g,0.27,0.02],0.075,0], ["foot."+s,[0.205*g,0.06,0.05],0.080,0]]; })].map(([n, v, r, h]) => [...at(n, v), r, h]);
}
// ---- the player's own body: only its shadow is seen ----
const ME = { own: true, pid: 0, col: 0, wep: 1, hp: 100, x: 0, y: 0, z: 0, yaw: 0, pitch: 0, fireT: 0, onGround: true, mt: null, man: null }; let manAsk = 0;
function stepOwn(dt) {
  if (!manReady()) { if (!manAsk && canSkin() && (NET.on || state === "PLAYING" && !GFX.touchUI && runTime > 4 && (nextWaveTimer > 0 || trOn() && TR.st === 0))) { manAsk = 1; needGiant(MAN, () => {}); } return; }
  if (state !== "PLAYING") return; if (mount) mount.ridden = riding; Object.assign(ME, { x: player.x, y: player.y, z: player.z, yaw: player.yaw, pitch: player.pitch, wep: player.wep, md: 0, crouch: player.crouch, hp: player.hp, down: !!player.down, onGround: player.onGround, ads: player.ads, load: player.reloadTimer > 0, draw: player.wep === 0 && !!player.charging, fireT: player.flashT > 0 ? 0.09 : 0, mt: riding ? mount : null, col: NET.on ? NET.col | 0 : 0 }); stepMan(ME, dt);
}

