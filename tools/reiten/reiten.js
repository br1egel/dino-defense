// ============================================================================
// 12f. RIDING (tools/reiten): 17 giant flying reptile, 8 saddled Triceratops. Everybody owns one mount at a time.
//      Mounts are not in dinos: nothing hunts them, they are only drawn with them. Heading h is the player's yaw, m.yaw = PI - h.
// ============================================================================
const RIDE = {
  17: { name: "FLUGSAURIER", hp: 380, scale: 1, seat: [0, 0.345, 0.0], bone: "spine1", up: 1.46, out: 1.7, key: "H", call: "DER FLUGSAURIER KOMMT", tip: k => `${k("W")} fliegen, wohin du schaust · ${k("LEERTASTE")} steigen · ${k("SHIFT")} schnell · ${k("C")} landen · ${k("E")} absteigen` },
  8: { name: "TRICERATOPS", hp: 1300, scale: 2.4, seat: [0, 1.248, -0.012], bone: "spine2", up: 0, out: 1.9, key: "J", call: "DER TRICERATOPS KOMMT", tip: k => `${k("W")} laufen, wohin du schaust · ${k("SHIFT")} Galopp und Rammen · ${k("LEERTASTE")} Hornstoß · ${k("E")} absteigen` }
};
const FLY_LOCK = [6, 7, 9, 10], RIDE_REST = 45, SADDLE_H = 0.95;   // SADDLE_H: seat over the feet of a standing rider, so the eye is 0.77 above the saddle
const rideHp = {};   // what each animal had left: [life, when]
let mount = null, leaving = null, rideFall = null, riding = false, rideRest = 0, mountNo = 0, rideTold = {}, rideHint = 0, rideTxt = "", sadLoad = 0; const _fm = M4.create();
const beasts = () => { const a = NET.mounts(); if (mount) a.push(mount); if (leaving) a.push(leaving); const w = giantMesh[17] && giantMesh[17].skin, L = w ? dinos.map(d => d.kind === 3 && !d.cut[0] ? wildFly(d) : d) : dinos; return a.length ? L.concat(a) : L; };
// The wild ones wear the same body without the saddle (its triangles stand last in the file), smaller and darker. Only drawn that way: hits and falls stay with the animal itself
const WILD_BODY = 25400 * 3;
function wildFly(d) {
  if (d.fly) return d.fly; const G = giantMesh[17]; WILD[17].bare = WILD[17].bare || Object.assign({}, G, { count: Math.min(G.count, WILD_BODY) }); const v = 0.82 + (d.id * 7 % 5) * 0.06;
  const f = d.fly = Object.create(d); f.own = d; f.kind = 17; f.wounds = []; f.anim = null; f.yr = f.pit = f.roll = f.sp = 0; f.flap = 1; f.dive = f.hover = f.kneel = 0; f.air = true; f.mode = "WILD"; f.dp = Object.assign({}, WILD[17].props, { tint: [0.62 * v, 0.60 * v, 0.70 * v], mesh: WILD[17].bare }); return f;
}
function wildStep(dt) { if (giantMesh[17] && giantMesh[17].skin) for (const d of dinos) if (d.kind === 3 && !d.cut[0]) { const f = wildFly(d), dead = d.state === "DEAD", up = d.vy > 0.6 || Math.sin(time * 0.7 + d.id) > -0.1; f.flap = ease(f.flap, dead || d.diving && d.vy < -2 ? 0 : up ? 1 : 0, 4, dt); f.dive = ease(f.dive, !dead && d.diving && d.vy < -2 ? 1 : 0, 3, dt); if (!d.frozenDead && !(d.frostT > 1.5)) { stepSkin(f, dt); if (d.rag) wildLie(f, dt); } } }
// Dead: wings and neck are lowered or raised at the shoulder until their ends rest on the ground
function wildLie(f, dt) {
  const K = f.dp.mesh.skin, A = f.anim, M = A.M, B = dinoMatrix(f, _fm), T = K.tips || (K.tips = ["fing2.L", "fing2.R", "head"].map(n => K.bones.indexOf(n))), u = B[5], e = T.map(b => { const h = K.piv[b], o = b * 12, w = mulPt(B, [0, 1, 2].map(k => M[o+k*4]*h[0] + M[o+k*4+1]*h[1] + M[o+k*4+2]*h[2] + M[o+k*4+3])); return clamp(rideFloor(w[0], w[2], w[1]) + 0.08 - w[1], -1, 1); }), k = Math.min(1, dt * 5) * (u < 0 ? -1 : 1);
  if (f.rag.pt[0][1] - getHeight(f.rag.pt[0][0], f.rag.pt[0][2]) > 1.6) return; A.sideL = clamp(A.sideL + e[0] * k * 0.5, -1.5, 1.5); A.sideR = clamp(A.sideR + e[1] * k * 0.5, -1.5, 1.5); A.neckX = clamp((A.neckX || 0) - e[2] * k * 0.6, -1.4, 1.4);
}
// where a shot meets the drawn body: points spread evenly over the new skin
function wildHull(d, W) {
  const f = d.fly, K = f.dp.mesh.skin; if (!K.hull) { const n = Math.floor(K.pos.length / 3 * 0.84), H = K.hull = [], near = []; for (let i = 0; i < n; i += 5) near.push([K.pos[i*3], K.pos[i*3+1], K.pos[i*3+2], 1e9]); let j = 0; while (H.length < 170) { const c = near[j]; H.push(c.slice(0, 3)); let b = -1; j = 0; for (let i = 0; i < near.length; i++) { const q = near[i], l = (q[0]-c[0])**2 + (q[1]-c[1])**2 + (q[2]-c[2])**2; if (l < q[3]) q[3] = l; if (q[3] > b) { b = q[3]; j = i; } } } K.hullR = Math.sqrt(near[j][3]); }
  const M = dinoMatrix(f, _dm).slice(); for (const p of K.hull) { const w = mulPt(M, posePoint(f, p, 0)); w.push(0); W.push(w); }
}
const flyMesh = () => giantMesh[17] && giantMesh[17].skin ? giantMesh[17] : pteroMesh, flaps = d => d.kind === 3 || d.kind === 17 && !flyMesh().skin;
function makeMount(kind, x, y, z, yaw) {
  const R = RIDE[kind], hp = R.hp; return { id: -(++mountNo) * 3 - 1, mount: 1, kind, x, y, z, vx: 0, vy: 0, vz: 0, yaw, scale: R.scale, hp, maxHp: hp, state: "CHASE", mood: "WALK", phase: 0, speed: 0, atkAnim: 0, atkCD: 0, hitFlash: 0, stagger: 0, burnT: 0, shockT: 0, frostT: 0, dieAnim: 0, deadTimer: 0, rag: null, frozenDead: 0, wounds: [], cut: [0,0,0,0,0], partDmg: [0,0,0,0,0], pose: [0,0,0,0,0,0,0,0], poseV: [0,0,0,0,0,0,0,0], lean: [0,0], leanV: [0,0], tilt: [0,0], lame: 0, char: 0, gore: 0, bleeds: null,
    air: false, sp: 0, yr: 0, pit: 0, roll: 0, st: 1, tired: false, mode: "COME", t: 0, on: 0, hovT: 0, flap: 0, dive: 0, hover: 0, kneel: 0, way: 0, safe: 0, hits: new Map(), go: null, stuck: 0 };
}
function loadSaddle() {
  if (sadLoad || !canSkin() || !window.DecompressionStream) return; sadLoad = 1; const el = document.createElement("script"); el.src = "assets/sattel.js"; el.onerror = () => { setTimeout(() => { sadLoad = 0; }, 20000); };
  el.onload = async () => { const S = window.TK_SATTEL; window.TK_SATTEL = null; try { const G = await gunMesh(S.saddle); if (G) KW.saddle = G; } catch (e) { console.warn("Sattel nicht geladen:", e); } }; if (window.TK_SATTEL) el.onload(); else document.head.appendChild(el);
}
warRest.saddle = ["spine2", new Float32Array([1/2.4,0,0,0, 0,1/2.4,0,0, 0,0,1/2.4,0, 0,0,0,1])];
const needMount = (kind, then) => { if (kind === 8) loadSaddle(); needGiant(kind, then || (() => {})); };
// ---- body of the flying reptile ----
function flyMatrix(d, out) {
  if (d.own) { dinoMatrix(d.own, out); M4.trsY(_dt, 0, -RIDE[17].up * 0.62, 0, 0, 0.62, 0.62, 0.62); M4.mul(out, out, _dt); return out; }
  const u = RIDE[17].up, s = flyMesh().skin ? 1 : 1.7; M4.trsY(out, d.x, d.y + u, d.z, d.yaw, s, s, s); if (Math.abs(d.pit) > 0.001) { M4.rotX(_dt, -d.pit); M4.mul(out, out, _dt); } if (Math.abs(d.roll) > 0.001) { M4.rotZ(_dt, d.roll); M4.mul(out, out, _dt); }
  if (flyMesh().skin) { M4.translate(_dt, 0, -u, 0); M4.mul(out, out, _dt); } return out;
}
function flyPose(d, dt, K) {
  const A = d.anim || (d.anim = { M: new Float32Array(K.nb * 12), idle: Math.random(), gait: 0, beat: 0, hov: 0, dv: 0, air: d.air ? 1 : 0, run: 0, fl: 0, div: 0, hv: 0, kn: 0, ca: 0, snap: 9, snapW: 0, roar: 9, roarW: 0, atk: 0, nk: 0 }), C = K.clips, v = Math.hypot(d.vx, d.vz);
  A.idle += dt / 5; A.gait += dt * Math.min(2.2, v / K.cycW); A.beat += dt / 1.08 * (0.9 + 0.25 * d.flap); A.hov += dt / 0.86; A.dv += dt / 1.3; if (d.hover > 0.5 && A.hv < 0.05) A.hov = 0.3;
  A.air = ease(A.air, d.air ? 1 : 0, d.air ? 9 : 5, dt); A.run = ease(A.run, clamp(v / 0.8, 0, 1), 7, dt); A.fl = ease(A.fl, d.flap, 3.5, dt); A.div = ease(A.div, d.dive, 3, dt); A.hv = ease(A.hv, d.hover, 5, dt); A.kn = ease(A.kn, d.kneel && v < 0.4 ? 1 : 0, 2.6, dt); A.ca = ease(A.ca, d.mode === "RIDE" || d.ridden ? 1 : 0, 2.5, dt); A.nk = ease(A.nk, clamp(-(d.yr || 0) * 0.45, -0.5, 0.5), 3, dt);
  // close to the ground the wings beat above the back; the one the rider looks across hangs lower and beats less
  if (!d.rag || !d.own) { const own = d === mount && riding, s = own && d.air ? Math.sin(_wrap((player.yaw - Math.PI + d.yaw) % 6.2832)) * (0.55 + 0.45 * player.adsAmt) : 0, G = d.air ? getHeight(d.x, d.z) : 0, low = d.air ? clamp(1 - (d.y - G - 0.6) / 3.4, 0, 1) : 0, g = 0.42 * low * (1 - A.hv * 0.5), up = b => low > 0 ? Math.max(0, Math.atan((getHeight(d.x + Math.cos(d.yaw) * b, d.z - Math.sin(d.yaw) * b) - G) / 3) * Math.min(1, low * 1.6)) : 0; A.sideL = ease(A.sideL || 0, g + up(3) - Math.max(0, -s) * 0.42, 5, dt); A.sideR = ease(A.sideR || 0, g + up(-3) - Math.max(0, s) * 0.42, 5, dt); A.fl *= 1 - Math.min(0.75, Math.abs(s)) * Math.min(1, dt * 6); }
  if (d.atkAnim > A.atk + 0.3) A.snap = 0; A.atk = d.atkAnim; if (d.roarNow) { d.roarNow = 0; A.roar = 0; } A.snap += dt / 0.8; A.roar += dt / 2.2; A.snapW = ease(A.snapW, A.snap < 0.85 ? 1 : 0, 12, dt); A.roarW = ease(A.roarW, A.roar < 0.86 ? 1 : 0, 7, dt);
  // phases of the wings for the sounds: down once per beat
  if (dt > 0 && d.air && (A.fl > 0.4 || A.hv > 0.4)) { const p = Math.floor((A.hv > A.fl ? A.hov : A.beat) + 0.3); if (p !== A.wing) { if (A.wing !== undefined) SFX.from(d).wing(Math.hypot(d.x - player.x, d.z - player.z)); A.wing = p; } }
  if (K.armL === undefined) { K.armL = K.bones.indexOf("arm.L"); K.armR = K.bones.indexOf("arm.R"); }
  const M = A.M, G = _GQ, P = _GP, q = _qa, b = _qb, up = RIDE[17].up, L = [[C.idle, A.idle, 1], [C.carry, A.idle, A.ca], [C.crouch, A.idle, A.kn], [C.walk, A.gait, A.run], [C.roar, A.roar, A.roarW * (1 - A.air), 1]], S = [[C.glide, A.idle, 1], [C.flap, A.beat, A.fl], [C.dive, A.dv, A.div], [C.hover, A.hov, A.hv], [C.snap, A.snap, A.snapW, 1]];
  for (let k = 0; k < 3; k++) { let l = 0, a = 0; for (const [c, t, w, once] of L) if (w > 0.002) l = lerp(l, clipL(c, t, !once, k), w); for (const [c, t, w, once] of S) if (w > 0.002) a = lerp(a, clipL(c, t, !once, k), w); _bl[k] = lerp(l, a + (k === 1 ? up : 0), A.air); }
  for (let i = 0; i < K.nb; i++) {
    const mixL = (o, T) => T.forEach(([c, t, w, once], n) => { if (!n) clipQ(c, t, !once, i, o); else if (w > 0.002) { clipQ(c, t, !once, i, b); mixQ(o, b, w); } });
    if (A.air > 0.998) mixL(q, S); else { mixL(q, L); if (A.air > 0.002) { mixL(_qc, S); mixQ(q, _qc, A.air); } }
    if (Math.abs(A.nk) > 0.004 && /^neck/.test(K.bones[i])) { const s = Math.sin(A.nk / 6), c = Math.cos(A.nk / 6), X = q[0], Y = q[1], Z = q[2], W = q[3]; q[0] = c*X + s*Z; q[1] = c*Y + s*W; q[2] = c*Z - s*X; q[3] = c*W - s*Y; }
    if (A.air > 0.01 && (i === K.armL || i === K.armR)) { const a = (i === K.armL ? A.sideL : -A.sideR) * A.air / 2, s = Math.sin(a), c = Math.cos(a), X = q[0], Y = q[1], Z = q[2], W = q[3]; q[0] = c*X - s*Y; q[1] = c*Y + s*X; q[2] = c*Z + s*W; q[3] = c*W - s*Z; }
    if (A.neckX && /^neck/.test(K.bones[i])) { const a = A.neckX / 8, s = Math.sin(a), c = Math.cos(a), X = q[0], Y = q[1], Z = q[2], W = q[3]; q[0] = c*X + s*W; q[1] = c*Y - s*Z; q[2] = c*Z + s*Y; q[3] = c*W - s*X; }
    const n = 1 / (Math.hypot(q[0], q[1], q[2], q[3]) || 1), x = q[0]*n, y = q[1]*n, z = q[2]*n, s = q[3]*n, r = K.par[i], h = K.piv[i]; let X = x, Y = y, Z = z, W = s;
    if (r < 0) for (let k = 0; k < 3; k++) P[i*3+k] = h[k] + _bl[k];
    else {
      const a = G[r*4], c = G[r*4+1], e = G[r*4+2], g = G[r*4+3]; X = g*x + a*s + c*z - e*y; Y = g*y - a*z + c*s + e*x; Z = g*z + a*y - c*x + e*s; W = g*s - a*x - c*y - e*z;
      const o = r * 12, H = K.piv[r], u = h[0]-H[0], w = h[1]-H[1], t = h[2]-H[2]; for (let k = 0; k < 3; k++) P[i*3+k] = P[r*3+k] + M[o+k*4]*u + M[o+k*4+1]*w + M[o+k*4+2]*t;
    }
    G[i*4] = X; G[i*4+1] = Y; G[i*4+2] = Z; G[i*4+3] = W; const o = i * 12;
    M[o] = 1-2*(Y*Y+Z*Z); M[o+1] = 2*(X*Y-Z*W); M[o+2] = 2*(X*Z+Y*W); M[o+4] = 2*(X*Y+Z*W); M[o+5] = 1-2*(X*X+Z*Z); M[o+6] = 2*(Y*Z-X*W); M[o+8] = 2*(X*Z-Y*W); M[o+9] = 2*(Y*Z+X*W); M[o+10] = 1-2*(X*X+Y*Y);
    for (let k = 0; k < 3; k++) M[o+k*4+3] = P[i*3+k] - (M[o+k*4]*h[0] + M[o+k*4+1]*h[1] + M[o+k*4+2]*h[2]);
  }
  return A;
}
// the place on the saddle in the world. The up and down of the wing beat reaches the eye only in part
function saddleAt(m) {
  const R = RIDE[m.kind], K = getDinoMeshAndProps(m).mesh.skin, B = dinoMatrix(m, _fm); if (!K) return m.kind === 17 ? [m.x, m.y + R.up + 0.3, m.z] : mulPt(B, R.seat);
  const o = K.bones.indexOf(R.bone) * 12, M = skinOf(m).M, p = R.seat, q = [0, 1, 2].map(k => M[o+k*4]*p[0] + M[o+k*4+1]*p[1] + M[o+k*4+2]*p[2] + M[o+k*4+3]);
  if (m.kind === 17) { const w = m.anim.air * 0.55; q[1] = lerp(q[1], p[1] + R.up, w); q[2] = lerp(q[2], p[2], w); } return mulPt(B, q);
}
// ---- the world around a mount ----
const rideFloor = (x, z, y) => Math.max(getStandingHeight(x, z, y), WATER_Y - 0.85), overWater = (x, z) => getHeight(x, z) < WATER_Y - 0.9 && getStandingHeight(x, z, 99) < WATER_Y;
function roomFor(x, z, r) {
  if (Math.hypot(x, z) > PLAY_RADIUS - 5 || getHeight(x, z) < WATER_Y + 0.05 || !levelOpen(x, z) || forts.some(p => Math.hypot(p.x - x, p.z - z) < r + 1.8)) return false; const h = getHeight(x, z);
  for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r]]) if (Math.abs(getHeight(x + a, z + b) - h) > 0.55 * r) return false;
  for (const A of [trees, jTrees]) for (const t of A) if (t.alive && t.state === "STANDING" && Math.hypot(t.x - x, t.z - z) < r + 0.7) return false;
  for (const b of boulders) if (b.alive && Math.hypot(b.x - x, b.z - z) < r + Math.max(b.sx, b.sz) * 0.8) return false; for (const b of ruinBlocks) if (b.alive && Math.hypot(b.x - x, b.z - z) < r + 0.8) return false; for (const c of staticColliders) if (Math.hypot(c.x - x, c.z - z) < r + c.r) return false;
  return !deployables.some(p => p.active && Math.hypot(p.x - x, p.z - z) < r + 1.2) && !(generator && Math.hypot(generator.x - x, generator.z - z) < r + 2);
}
function landSpot(P, r) { for (let i = 0; i < 60; i++) { const a = P.yaw + (i % 2 ? -1 : 1) * (0.45 + Math.floor(i / 2) * 0.21), l = r + 2.4 + Math.floor(i / 15) * 2.2, x = P.x + Math.sin(a) * l, z = P.z - Math.cos(a) * l; if (roomFor(x, z, r)) return [x, z]; } return null; }
// in the air only what is really that high stands in the way
function airHit(m) {
  const y = m.y + 0.6, push = (x, z, r) => { const dx = m.x - x, dz = m.z - z, l = Math.hypot(dx, dz); if (l < r && l > 0.01) { m.x = x + dx / l * r; m.z = z + dz / l * r; m.sp *= 0.97; m.bump = 1; } };
  for (const t of trees) if (t.alive && t.state === "STANDING" && y < t.y + 8.2 * t.hScale) push(t.x, t.z, 1.5); for (const t of jTrees) if (t.alive && t.state === "STANDING" && y < t.y + 10.5 * t.hScale) push(t.x, t.z, 1.7);
  for (const b of boulders) if (b.alive && y < b.y + b.sy * 1.1 + 0.6) push(b.x, b.z, Math.max(b.sx, b.sz) * 0.72 + 1.2); for (const b of ruinBlocks) if (b.alive && !b.falling && Math.abs(b.y - y) < 1.8) push(b.x, b.z, 2.0);
  for (const c of staticColliders) if (!c.temple && y < getHeight(c.x, c.z) + 5) push(c.x, c.z, c.r + 1.1); if (forts.length) fortResolve(m, 1.0, true); resolveTemple(m, 0.9, true);
  const r = Math.hypot(m.x, m.z); if (r > PLAY_RADIUS) { m.x *= PLAY_RADIUS / r; m.z *= PLAY_RADIUS / r; }
}
// ---- flying. I: { yaw, pitch: where to look or undefined, turn -1..1, up, fast, land, brake } ----
function soar(m, dt, I) {
  let h = Math.PI - m.yaw; const F = Math.max(rideFloor(m.x, m.z, m.y), WATER_Y + 0.15), agl = m.y - F, r = Math.hypot(m.x, m.z), wet = overWater(m.x, m.z);
  let yr = (I.turn || 0) * 1.15; if (I.yaw !== undefined) yr += clamp(_wrap((I.yaw - h) % 6.2832) * 1.9, -1.25, 1.25);
  if (r > PLAY_RADIUS - 16) { const out = (m.x * Math.sin(h) - m.z * Math.cos(h)) / r; if (out > -0.35) { const w = smoothstep(PLAY_RADIUS - 16, PLAY_RADIUS - 5, r); yr = lerp(yr, clamp(_wrap((Math.atan2(-m.x, m.z) - h) % 6.2832) * 2.2, -1.6, 1.6), w); } }   // the edge of the map: it turns back by itself
  m.yr = ease(m.yr, yr, 3.2, dt); h += m.yr * dt;
  if (m.st < 0.02) m.tired = true; else if (m.st > 0.3) m.tired = false; if (m.tired) I.up = false; const go = m.hovT > 0;
  if (I.up || I.yaw !== undefined && !I.land || agl > 6 && !m.auto) m.idleT = 0; else m.idleT = (m.idleT || 0) + dt; if (I.up) m.auto = false; const settle = m.auto || agl < 3.2 && m.idleT > 2 && I.idle;   // left alone close to the ground it lands by itself
  if (settle) I.land = true; const landing = (I.land || I.brake || (I.pitch !== undefined && I.pitch < -0.35 && !I.fast)) && agl < 5.5 && !wet && !go && !I.up;
  let pt = I.up ? 0.46 : I.pitch !== undefined ? clamp(I.pitch, -1.0, 0.55) : -0.055, vt = 11.5; if (I.land && !I.up) pt = Math.min(pt, -0.42); if (I.brake) { pt = Math.min(pt, 0); vt = 6; }
  if (m.tired) pt = Math.min(pt, -0.09); pt = Math.min(pt, (F + 32 - m.y) * 0.08); if (I.fast && !m.tired) vt += 5.5; vt -= Math.sin(m.pit) * (m.pit < 0 ? 12 : 9);
  if (!landing && pt < 0.25 && !(m.tired && !wet && agl < 1.8 && (m.auto = true))) pt = Math.max(pt, (1.9 - agl) * 0.22, wet ? (3 - agl) * 0.15 : -9);   // skims over the ground instead of ploughing into it
  { const l = 5 + m.sp * 0.55, f = Math.max(rideFloor(m.x + Math.sin(h) * l, m.z - Math.cos(h) * l, m.y), WATER_Y); if (f > m.y - 1.2 && !landing) pt = Math.max(pt, clamp((f + 1.8 - m.y) / l, 0, 0.7)); }
  if (landing) { pt = 0.10; vt = Math.min(vt, 3.2 + agl * 1.1); } if (go) { m.hovT -= dt; pt = Math.max(pt, 0.34); vt = 8.5; }
  m.pit = ease(m.pit, pt, landing ? 4 : 2.5, dt); m.sp += clamp(vt - m.sp, -(landing || I.brake ? 9 : 4.5) * dt, (m.pit < -0.2 ? 9 : 5) * dt); m.roll = ease(m.roll, clamp(m.yr * (0.42 + m.sp * 0.028), -0.95, 0.95) * (landing ? 0 : clamp(agl * 0.14, 0.05, 1)), landing ? 6 : 3.6, dt);
  const climb = Math.sin(m.pit) * m.sp, vy = landing ? -Math.min(3.4, 0.7 + agl * 0.9) : climb + (go ? 3.4 : 0) - (I.brake ? 1.4 : 0) - (m.sp < 6 && !go ? 1.2 : 0), c = Math.cos(m.pit) * m.sp;
  m.vx = Math.sin(h) * c; m.vz = -Math.cos(h) * c; m.vy = vy; const ox = m.x, oz = m.z; m.x += m.vx * dt; m.z += m.vz * dt; m.y += vy * dt; m.yaw = Math.PI - h; m.bump = 0; airHit(m); if (m.bump) { m.vx = (m.x - ox) / Math.max(dt, 0.001); m.vz = (m.z - oz) / Math.max(dt, 0.001); }
  const eff = Math.max(0, m.pit) * 1.6 + (I.fast && m.pit > -0.35 ? 0.8 : 0); if (eff > 0.12) m.st = Math.max(0, m.st - dt * 0.030 * eff); else m.st = clamp(m.st + dt * (m.pit < -0.12 ? 0.02 : m.mode === "RIDE" ? -0.007 : 0.034), 0, 1);   // it cannot stay up for ever: about two minutes, the ground gives it back
  // the wings: beats when it climbs, speeds up or flies level now and then
  m.fT = (m.fT || 0) - dt; if (m.fT < 0) { m.bout = !m.bout; m.fT = m.bout ? 2.2 + Math.random() * 2.2 : 2.6 + Math.random() * 2.4; } const work = go || m.pit > 0.10 || I.fast && m.pit > -0.3 || vt > m.sp + 1.5 && m.pit > -0.2;
  m.hover = landing || go || I.brake ? 1 : 0; m.dive = m.pit < -0.38 && m.sp > 11 ? smoothstep(-0.38, -0.70, m.pit) : 0; m.flap = m.hover ? 0 : work ? 1 : m.bout && m.pit > -0.15 && I.yaw !== undefined ? 0.75 : 0; m.phase += dt * (3 + 6 * Math.max(m.flap, m.hover)); m.speed = 0;
  const G = rideFloor(m.x, m.z, m.y); if (wet || overWater(m.x, m.z)) m.y = Math.max(m.y, WATER_Y + 0.9); else if (m.y <= G + 0.04) { if (landing || m.sp < 7) { m.air = false; m.y = G; m.sp = Math.min(m.sp, 4); m.pit = m.pit; m.hover = m.flap = m.dive = 0; m.kneel = 0; m.auto = false; m.idleT = 0; spawnBurst(m.x, G + 0.2, m.z, 12, "dust", 4); SFX.from(m).stomp(4); if (m === mount && riding) addShake(0.18); } else m.y = G + 0.04; }
}
function takeOff(m) { m.air = true; m.auto = false; m.idleT = 0; m.hovT = 1.15; m.sp = Math.max(m.sp, 4); m.pit = 0.2; m.kneel = 0; m.y += 0.12; SFX.from(m).wing(2); spawnBurst(m.x, m.y + 0.2, m.z, 16, "dust", 5); }
// ---- on foot. I: { yaw, go 0..1, fast, back } ----
function walkStep(m, dt, I) {
  const tri = m.kind === 8; let h = Math.PI - m.yaw, vt = 0, yr = 0; if (m.st < 0.02) m.tired = true; else if (m.st > 0.25) m.tired = false;
  if (I.go > 0) { const a = _wrap((I.yaw - h) % 6.2832); yr = clamp(a * 2.4, -1, 1) * (tri ? lerp(1.9, 0.95, clamp(m.sp / 13, 0, 1)) : 1.5); vt = (tri ? I.fast && !m.tired ? 14 : 8.4 : I.fast ? 2.2 : 1.45) * I.go * clamp(1.25 - Math.abs(a) * 0.62, 0.22, 1); } else if (I.back) vt = -1.3;
  const e = 1.6, sl = (rideFloor(m.x + Math.sin(h) * e, m.z - Math.cos(h) * e, m.y) - rideFloor(m.x - Math.sin(h) * e, m.z + Math.cos(h) * e, m.y)) / (2 * e); vt *= clamp(1.12 - Math.max(0, sl) * 1.1, 0.3, 1); if (m.y < WATER_Y - 0.3) vt *= 0.62;
  m.yr = ease(m.yr, yr, 6, dt); h += m.yr * dt; m.sp += clamp(vt - m.sp, -(tri ? 11 : 8) * dt, (tri ? 6.5 : 5) * dt); if (Math.abs(m.sp) < 0.05 && !vt) m.sp = 0;
  if (tri) m.st = clamp(m.st + dt * (m.sp > 9.5 ? -0.03 : 0.075), 0, 1); else m.st = Math.min(1, m.st + dt * 0.10);
  const ox = m.x, oz = m.z; m.x += Math.sin(h) * m.sp * dt; m.z -= Math.cos(h) * m.sp * dt; m.yaw = Math.PI - h; resolveWorldColliders(m, tri ? 1.15 : 1.0, true); { const k = 1 / Math.max(dt, 0.001), vx = (m.x - ox) * k, vz = (m.z - oz) * k, f = vx * Math.sin(h) - vz * Math.cos(h); if (dt > 0 && Math.abs(f) < Math.abs(m.sp) * 0.75) m.sp = lerp(m.sp, f, 1 - Math.exp(-dt * 9)); m.vx = vx; m.vz = vz; m.vy = 0; if (Math.hypot(vx, vz) > 30) m.vx = m.vz = 0; }
  // a corner over the edge of a bridge does not pull it down
  const k = 1 - Math.exp(-dt * 6), s = m.scale * 0.42, w = tri ? 0.75 : 0.5, fx = Math.sin(h), fz = -Math.cos(h), g = (a, b) => rideFloor(m.x + fx * a + fz * b, m.z + fz * a - fx * b, m.y + 0.6); let G = rideFloor(m.x, m.z, m.y); { const G0 = G, f = (a, b) => { const v = g(a, b); return Math.abs(v - G0) > 0.9 ? G0 : v; }; G = Math.max(G0 - 0.25, lerp(G0, (f(s, w) + f(s, -w) + f(-s, w) + f(-s, -w)) / 4, 0.8)); } m.y = m.y < G ? Math.min(G, m.y + (9 + m.sp) * dt) : Math.max(G, m.y - 11 * dt); if (Math.abs(m.y - G) < 0.02) m.y = G;
  const p = clamp(Math.atan2(g(s, 0) - g(-s, 0), 2 * s), -0.55, 0.55), q = clamp(Math.atan2(g(0, 0.8) - g(0, -0.8), 1.6), -0.45, 0.45) * 0.9;   // b > 0: left side
  if (tri) { m.tilt[0] = lerp(m.tilt[0], -p, k); m.tilt[1] = lerp(m.tilt[1], q, k); } else { m.pit = lerp(m.pit, p * 0.95, k); m.roll = lerp(m.roll, q, k); m.hover = m.flap = m.dive = 0; }
  m.way += Math.hypot(m.x - ox, m.z - oz); const st = tri ? m.sp > 9.5 ? 2.4 : 1.15 : 1.3; if (m.way > st) { m.way = 0; const wet = m.y < WATER_Y + 0.05; if (wet) { SFX.from(m).splash(2, false, 0.5); addWaterRipple(m.x, m.z, 0.8); } else SFX.from(m).hoof(Math.hypot(m.x - player.x, m.z - player.z), m.sp > 8, tri); if (tri && m.sp > 9 && m === mount && riding) { addShake(0.045); if (!wet) spawnBurst(m.x, m.y + 0.1, m.z, 4, "dust", 3); } }
}
// ---- blows ----
function rideStrike(m, d, dmg, kick, ky) {
  if (runTime - (m.hits.get(d.id) || -9) < 0.9) return false; m.hits.set(d.id, runTime); if (m.hits.size > 60) m.hits.clear(); const l = Math.hypot(m.vx, m.vz) || 1, fx = Math.sin(m.yaw), fz = Math.cos(m.yaw);
  damageDino(d, dmg, false, fx * kick, fz * kick, d.x - fx * 0.3, d.y + Math.min(1.6, d.scale), d.z - fz * 0.3, { ky, noPerk: true, noUpgradeMul: true }); SFX.from(d).thud(true); addShake(0.35); buzz(60); return l;
}
function rideBlows(m, dt) {
  const fx = Math.sin(m.yaw), fz = Math.cos(m.yaw); m.jab = Math.max(0, (m.jab || 0) - dt); const hitJab = m.jabT > 0 && (m.jabT -= dt) <= 0;
  const wall = d => { if (!forts.length) return false; const x = d.x - m.x, z = d.z - m.z, l = Math.hypot(x, z) || 1; fortRay(m.x, m.y + 1.2, m.z, [x / l, 0, z / l], l); return !!fortRayHit.p; };
  for (const d of dinos) {
    if (d.state === "DEAD") continue; const rx = d.x - m.x, rz = d.z - m.z, l = Math.hypot(rx, rz); if (l > 9) continue; const big = d.kind === 2 || !hunts(d.kind), w = d.kind === 2 ? 1.3 : big ? 0.45 * d.scale : 0.4 * d.scale;
    if (m.kind === 17) { if (m.air && m.sp > 13 && m.pit < 0.15 && Math.hypot(rx - fx * 0.8, rz - fz * 0.8) < 1.7 + w && Math.abs(d.y + (d.kind === 3 ? 0 : Math.min(2.4, d.scale)) - m.y - 0.5) < 1.9 + (d.kind === 2 ? 1.2 : 0)) { if (rideStrike(m, d, 30 + m.sp * 6, 9, 4)) { m.atkAnim = 1; hitTimer = 0.16; } } continue; }
    if (d.kind === 3 || Math.abs(d.y - m.y) > 2.6) continue; const f = rx * fx + rz * fz, s = Math.abs(rx * fz - rz * fx);
    if (m.sp > 7.5 && f > 0.6 && f < 3.9 + w && s < 1.25 + w && !wall(d)) { if (rideStrike(m, d, (75 + m.sp * 10) * (d.kind === 2 ? 0.4 : 1), big ? 2 : m.sp * 0.9, 5)) { if (!big && !NET.guest) d.stagger = Math.max(d.stagger || 0, 0.9); m.sp *= big ? 0.35 : 0.86; m.atkAnim = 1; hitTimer = 0.16; } }
    else if (hitJab && f > 0.4 && f < 4.6 + w && s < 2.1 + w && !wall(d)) { m.hits.delete(d.id); if (rideStrike(m, d, d.kind === 2 ? 55 : 130, big ? 2 : 11, 5)) hitTimer = 0.16; }
    // nobody stands inside the animal
    const t = clamp(f, -1.7, 2.2), gx = rx - fx * t, gz = rz - fz * t, g = Math.hypot(gx, gz), need = 1.0 + w; if (g < need && g > 0.01) { const p = need - g; if (big) { m.x -= gx / g * p * 0.7; m.z -= gz / g * p * 0.7; } else if (!NET.guest) { d.x += gx / g * p; d.z += gz / g * p; } }
  }
}
// ---- calling, mounting, leaving ----
const nearMount = () => mount && !riding && mount.mode !== "LEAVE" && !mount.air && Math.hypot(mount.x - player.x, mount.z - player.z) < 3.4 && Math.abs(mount.y - player.y) < 2.2;
function rideWhy(kind) {
  if (NET.vs) return "IM DUELL KOMMT KEIN REITTIER"; if (BIOMES[curBiomeIdx].cave) return "IN DIE HÖHLE KOMMT KEIN REITTIER"; if (kind === 17 && BIOMES[curBiomeIdx].trail) return "HIER IST ES ZU ENG ZUM FLIEGEN"; if (kind === 17 && FLY_LOCK.includes(curMissionIdx) && !PROG.completedMissions[curMissionIdx]) return "HIER KANNST DU FLIEGEN, SOBALD DU DIE MISSION EINMAL GESCHAFFT HAST";
  if (rideRest > 0) return `DEIN REITTIER ERHOLT SICH NOCH ${Math.ceil(rideRest)} s`; return "";
}
function rideCall(kind) {
  if (state !== "PLAYING" || player.down) return; if (riding) { showMsg("STEIG ERST AB", 1.4); return; } const why = rideWhy(kind); if (why) { SFX.empty(); showMsg(why, 2.6); return; }
  if (mount && mount.kind === kind && mount.mode === "WAIT" && Math.hypot(mount.x - player.x, mount.z - player.z) < 14) { showMsg(`${RIDE[kind].name} WARTET SCHON`, 1.6); return; }
  SFX.whistle(); showMsg(RIDE[kind].call, 2.2); rideCall.want = kind; const mis = herdToken; needMount(kind, () => { if (rideCall.want !== kind || mis !== herdToken || state === "START" || rideWhy(kind) || riding) return; rideCall.want = 0; rideCome(kind); });
}
// how much stands in the way of a big animal between two places
function wayCost(a, b) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / 1.5); let c = l * 0.01; for (let i = 1; i < n; i++) { const x = lerp(a[0], b[0], i / n), z = lerp(a[1], b[1], i / n); if (getHeight(x, z) < WATER_Y - 0.5) c += 0.3; for (const A of [trees, jTrees, boulders]) for (const t of A) if (t.alive && Math.abs(t.x - x) < 2.6 && Math.abs(t.z - z) < 2.6 && Math.hypot(t.x - x, t.z - z) < 2.5) c += 0.5; for (const t of staticColliders) if (Math.hypot(t.x - x, t.z - z) < t.r + 1.5) c += 1; if (forts.some(p => Math.hypot(p.x - x, p.z - z) < 2.5)) c += 1; } return c;
}
const rideKeep = () => { if (mount) rideHp[mount.kind] = [mount.hp, runTime]; };
function rideCome(kind) {
  const spot = landSpot(player, kind === 17 ? 2.6 : 2.2); if (!spot) { showMsg("HIER IST KEIN PLATZ FÜR DAS REITTIER", 2.2); return; }
  if (mount && mount.kind === kind && mount.mode !== "LEAVE") { mount.go = spot; mount.mode = "COME"; mount.t = 0; mount.stuck = 0; if (kind === 17 && !mount.air && Math.hypot(mount.x - spot[0], mount.z - spot[1]) > 16) takeOff(mount); return; }
  const a = player.yaw + (Math.random() < 0.5 ? -1 : 1) * (0.7 + Math.random() * 0.5); let m;
  if (kind === 17) { let l = 58, x, z; do { x = player.x + Math.sin(a) * l; z = player.z - Math.cos(a) * l; l -= 6; } while (Math.hypot(x, z) > PLAY_RADIUS - 3 && l > 20); m = makeMount(17, x, Math.max(getHeight(x, z), WATER_Y) + 24, z, Math.atan2(player.x - x, player.z - z)); m.air = true; m.sp = 13; }
  else { let s = null, best = 1e9; for (let i = 0; i < 14; i++) { const q = findSpawnSpot(26, 46), n = wayCost(q, spot); if (n < best) { best = n; s = q; } if (n < 1) break; } m = makeMount(8, s[0], getHeight(s[0], s[1]), s[1], Math.atan2(player.x - s[0], player.z - s[1])); }
  rideKeep(); { const k = rideHp[kind]; if (k) m.hp = Math.min(m.maxHp, k[0] + (runTime - k[1]) * m.maxHp * 0.012); } if (mount) { leaving = mount; leaving.mode = "LEAVE"; leaving.t = 0; } m.go = spot; mount = m; SFX.from(m).roar(Math.hypot(m.x - player.x, m.z - player.z), kind);
}
function rideUse() {
  if (riding) { const h = mount.air ? mount.y - rideFloor(mount.x, mount.z, mount.y) : 0; if (h > 3.4 && !(mount.auto && runTime - mount.askT < 6)) { mount.auto = true; mount.askT = runTime; showMsg("ER LANDET, NOCH EINMAL ZUM ABSPRINGEN", 2.6); return true; } rideOff(); return true; }
  if (!nearMount() || player.down || buildMode >= 0) return false; rideOn(); return true; }
function rideOn() {
  const m = mount; riding = true; m.mode = "RIDE"; m.on = 0; m.from = [player.x, player.y, player.z]; player.vx = player.vy = player.vz = 0; buildMode = -1; keys.Space = false; rideHint = rideTold[m.kind] ? 8 : 20; rideTold[m.kind] = 1; m.kneel = 0; player.bobPhase = 0; m.roarNow = 1; SFX.from(m).roar(3, m.kind); SFX.click(true); updateHUD();
}
function rideOff(thrown) {
  const m = mount; if (!riding || !m) return; riding = false; const R = RIDE[m.kind], h = Math.PI - m.yaw, side = [Math.cos(h), Math.sin(h)]; TOUCH.jumpDown = false;
  if (m.air) { player.vx = m.vx; player.vz = m.vz; player.vy = Math.max(2, m.vy); player.y += 0.2; rideFall = player.y; player.onGround = false; m.mode = "COME"; m.go = null; m.t = 0; }
  else { let x = m.x + side[0] * R.out, z = m.z + side[1] * R.out; for (const s of [1, -1]) { const X = m.x + side[0] * R.out * s, Z = m.z + side[1] * R.out * s; if (Math.abs(getStandingHeight(X, Z, m.y) - m.y) < 1.3) { x = X; z = Z; break; } } player.x = x; player.z = z; player.y = Math.max(getStandingHeight(x, z, m.y), m.y); player.vx = player.vz = player.vy = 0; m.mode = "WAIT"; m.t = 0; m.sp = 0; resolveWorldColliders(player, 0.58, true); }
  player.lwx = undefined; if (thrown) { m.mode = "LEAVE"; m.t = 0; } updateHUD();
}
function rideReset() { mount = leaving = rideFall = null; delete rideHp[17]; delete rideHp[8]; riding = false; rideRest = 0; rideCall.want = 0; rideHint = 0; airT = 0; }
// Hits on the rider go mostly into the animal. Returns what is left for the player
function rideSoak(dmg, own) {
  const m = mount; if (!riding || !m || own) return dmg; m.hp -= dmg; m.safe = 0; m.hitFlash = 0.8; if (m.hp > 0 && m.hp < m.maxHp * 0.35 && !m.warned) { m.warned = true; m.roarNow = 1; SFX.from(m).roar(3, m.kind); showMsg(m.air ? "SCHWER VERLETZT, LANDE!" : "SCHWER VERLETZT, STEIG AB!", 3); } else if (m.hp > m.maxHp * 0.6) m.warned = false; if (m.kind === 8) m.leanV[0] += (Math.random() - 0.5) * 1.5;
  if (m.hp <= 0) { m.hp = 0; m.roarNow = 1; SFX.from(m).roar(3, m.kind); rideOff(true); rideRest = RIDE_REST; rideHp[m.kind] = [m.maxHp * 0.5, runTime]; showMsg(`${RIDE[m.kind].name} VERLETZT, ER FLIEHT`, 2.8); addShake(0.8); } return Math.max(1, Math.round(dmg * 0.3));
}
const rideHigh = p => p === player ? riding && mount.air && player.y - getHeight(player.x, player.z) > 3.5 : !!(p.mt && p.mt.air && p.mt.ridden && p.y - getHeight(p.x, p.z) > 3.5);
const rideFov = () => riding ? 0.13 * smoothstep(7.5, 21, Math.hypot(mount.vx, mount.vz, mount.vy)) * (1 - player.adsAmt) : 0;
// One step of the player on the animal, instead of walking
function rideStep(dt, mx, mz) {
  const m = mount, tri = m.kind === 8, up = !!keys.Space || !!TOUCH.jumpDown || performance.now() - TOUCH.jumpT < 160 || !!PAD.up, fast = !!(keys.ShiftLeft || keys.ShiftRight || TOUCH.joySprint || PAD.run), w = mz > 0.25; if (player.down) { rideOff(); return; }
  m.on = Math.min(1, m.on + dt / 0.45);
  if (m.on >= 1) {
    if (m.air) { const h0 = m.yaw; soar(m, dt, { yaw: w ? player.yaw : undefined, pitch: w ? player.pitch : undefined, turn: Math.abs(mx) > 0.2 ? mx : 0, up, fast, idle: !w && Math.abs(mx) < 0.2, land: !!keys.KeyC || !!TOUCH.landDown || !!PAD.land, brake: mz < -0.3 }); if (Math.abs(mx) > 0.2) player.yaw -= _wrap((m.yaw - h0) % 6.2832); if (!m.air) TOUCH.landDown = false; }
    else { const l = Math.min(1, Math.hypot(mx, mz)); walkStep(m, dt, { yaw: player.yaw + Math.atan2(mx, Math.max(mz, 0.001)), go: mz > -0.3 && l > 0.15 ? l : 0, back: mz <= -0.3, fast });
      if (up && !tri) { if (m.st > 0.12) { takeOff(m); TOUCH.jumpT = -1e4; } } else if (up && !m.jab) { m.jab = 1.5; m.jabT = 0.28; m.atkAnim = 1; TOUCH.jumpT = -1e4; SFX.from(m).warSwing(2); } }
  }
  m.safe += dt; if (m.safe > 8) m.hp = Math.min(m.maxHp, m.hp + m.maxHp * 0.012 * dt); if (BIOMES[curBiomeIdx].lava && m.y < WATER_Y - 0.1) { m.hp -= 90 * dt; m.hitFlash = 0.6; if (m.hp <= 0) rideSoak(1); if (!riding) return; }
  m.atkAnim = Math.max(0, m.atkAnim - dt * 2.5); m.hitFlash = Math.max(0, m.hitFlash - dt * 4); m.lean[0] = lerp(m.lean[0], 0, dt * 4); rideBlows(m, dt); stepSkin(m, dt);
  const s = saddleAt(m), k = smoothstep(0, 1, m.on), y = s[1] - SADDLE_H + (tri ? 0.18 * smoothstep(9, 13, m.sp) : 0); player.x = lerp(m.from[0], s[0], k); player.z = lerp(m.from[2], s[2], k); player.y = lerp(m.from[1], y, k) + Math.sin(k * Math.PI) * 0.35; player.vx = m.vx; player.vz = m.vz; player.vy = 0; player.onGround = !m.air; player.coyote = 0; player.bobPhase = 0;
}
// Who stays in the air is found by the wild ones: only the host sends them
let airT = 0, preT = 0;
function airHunt(dt) {
  if (NET.guest || NET.vs || curMissionIdx === FORT_MIS && nextWaveTimer > 0) return; const high = NET.crew().some(p => !p.down && rideHigh(p)); airT = high ? airT + dt : Math.max(0, airT - dt * 0.5); if (airT < 8) return;
  airT = 0; let n = 0, h = 0; for (const d of dinos) if (d.state !== "DEAD" && hunts(d.kind)) { h++; if (d.kind === 3) n++; } const want = Math.min(4, 2 + Math.floor(wave / 2)); if (!h || n >= want) { airT = 3; return; }
  for (; n < want; n++) spawnHunter(3); showMsg("FLUGSAURIER HABEN DICH ENTDECKT", 2.4); NET.banner("FLUGSAURIER", "Sie jagen euch in der Luft", 2.4);
}
// Off it goes. True once nobody sees it any more
function rideGo(m, dt) {
  const P = player, a = Math.atan2(m.x - P.x, P.z - m.z); if (m.kind === 17) { if (!m.air) takeOff(m); soar(m, dt, { yaw: a, pitch: 0.42, up: true, fast: true }); } else walkStep(m, dt, { yaw: a, go: 1, fast: true }); m.st = 1; m.kneel = 0; stepSkin(m, dt);
  return m.t > 14 || (m.kind === 17 ? m.y - getHeight(m.x, m.z) > 32 : Math.hypot(P.x - m.x, P.z - m.z) > 55 || m.t > 6 && Math.abs(viewSide(P, m.x, m.z)) > 1.1);
}
// A jump or a throw from high up hurts, less in water
function rideDrop() {
  if (riding || player.down) { rideFall = null; return; } rideFall = Math.max(rideFall, player.y); if (!player.onGround && player.y > WATER_Y - 0.6) return;
  const l = rideFall - player.y - 5; rideFall = null; if (l > 0) { addShake(0.5); hurtPlayer(Math.min(70, 6 + l * 3.6) * (player.y < WATER_Y - 0.2 ? 0.35 : 1)); }
}
// The animal on its own: comes, waits, leaves
function stepMount(dt) {
  airHunt(dt); wildStep(dt); if (!preT && !GFX.touchUI && nextWaveTimer > 0 && runTime > 12) { preT = 1; needMount(17, () => needMount(8)); }   // loaded in the first quiet moment, on the phone only when called
  if (rideFall !== null) rideDrop(); if (leaving) { leaving.t += dt; if (rideGo(leaving, dt)) leaving = null; }
  if (rideRest > 0) { rideRest = Math.max(0, rideRest - dt); } rideHint = Math.max(0, rideHint - dt); if (!mount || riding) return; const m = mount, P = player, fly = m.kind === 17; m.t += dt; m.hitFlash = Math.max(0, m.hitFlash - dt * 4); m.kneel = 0; const far = Math.hypot(P.x - m.x, P.z - m.z);
  if (m.mode === "COME") {
    if (!m.go) { if (P.onGround || m.t > 3) { m.go = landSpot(P, 2.6); if (!m.go) m.mode = "LEAVE"; } if (m.air) soar(m, dt, { yaw: Math.atan2(P.x - m.x, m.z - P.z), pitch: -0.04 }); else walkStep(m, dt, { go: 0 }); }
    else { const dx = m.go[0] - m.x, dz = m.go[1] - m.z, l = Math.hypot(dx, dz), a = Math.atan2(dx, -dz);
      if (m.air) { const G = getHeight(m.go[0], m.go[1]);
        if (l > 11 || m.y - G > 14 && l > 5) { const want = G + clamp(l * 0.42, 3.5, 26); soar(m, dt, { yaw: a, pitch: clamp((want - m.y) * 0.09, -0.8, 0.4), brake: false }); if (l < 24 && m.sp > 9) m.sp -= 7 * dt; }
        else { // the last metres: hangs on beating wings and comes down on the spot
          const v = Math.min(6.5, l * 1.1), k = 1 - Math.exp(-dt * 3); m.vx = lerp(m.vx, dx / (l || 1) * v, k); m.vz = lerp(m.vz, dz / (l || 1) * v, k); const F = rideFloor(m.x, m.z, m.y), vy = l > 3 ? clamp((G + 3 - m.y) * 0.8, -3.5, 2) : -Math.min(3, 0.8 + (m.y - F) * 0.7); m.x += m.vx * dt; m.z += m.vz * dt; m.y += vy * dt; m.sp = Math.hypot(m.vx, m.vz); m.hover = 1; m.flap = m.dive = 0; m.pit = ease(m.pit, 0.05, 3, dt); m.roll = ease(m.roll, 0, 3, dt); if (l > 2) m.yaw += _wrap((Math.atan2(dx, dz) - m.yaw) % 6.2832) * Math.min(1, dt * 2.5); m.yr = 0; airHit(m); m.phase += dt * 9;
          if (m.y <= F + 0.05) { m.y = F; m.air = false; m.hover = 0; m.sp = 0; m.vx = m.vz = 0; m.mode = "WAIT"; m.t = 0; spawnBurst(m.x, F + 0.2, m.z, 14, "dust", 4); SFX.from(m).stomp(5); } } if (m.t > 40) m.mode = "LEAVE"; }
      else { const v = [Math.sin(a), -Math.cos(a)], s = computeSteeringAvoid(m); for (const A of [trees, jTrees, boulders]) for (const t of A) if (t.alive) { const x = m.x - t.x, z = m.z - t.z, q = Math.hypot(x, z), R = 3.4; if (q < R && q > 0.1) { s[0] += x / q * (1 - q / R) * 5 - z / q * (1 - q / R) * 3; s[1] += z / q * (1 - q / R) * 5 + x / q * (1 - q / R) * 3; } } const X = v[0] * 5 + s[0], Z = v[1] * 5 + s[1];
        walkStep(m, dt, { yaw: Math.atan2(X, -Z), go: l > 6 ? 1 : 0.7, fast: l > 14 }); m.stuck = Math.hypot(m.vx, m.vz) < 1.5 ? m.stuck + dt : Math.max(0, m.stuck - dt); if (l < 2.2 || l < 7 && m.stuck > 1.2) { m.mode = "WAIT"; m.t = 0; } else if (m.stuck > 2.5 || m.t > 24) { m.x = m.go[0]; m.z = m.go[1]; m.y = rideFloor(m.x, m.z, 99); m.lwx = undefined; m.mode = "WAIT"; m.t = 0; } } }
  } else if (m.mode === "WAIT") { walkStep(m, dt, { go: 0 }); m.kneel = fly && far < 6 ? 1 : 0; m.safe += dt; m.hp = Math.min(m.maxHp, m.hp + m.maxHp * 0.02 * dt); if (m.t > 75 && far > 22 || m.t > 240 || far > 80) { m.mode = "LEAVE"; m.t = 0; } if (far < 5) m.t = Math.min(m.t, 40); }
  else { if (rideGo(m, dt)) { if (m.hp > 0) rideKeep(); mount = null; } return; }
  stepSkin(m, dt);
  if (!m.air && m.mode !== "LEAVE" && !P.down) { const fx = Math.sin(m.yaw), fz = Math.cos(m.yaw), rx = P.x - m.x, rz = P.z - m.z, t = clamp(rx * fx + rz * fz, fly ? -0.9 : -1.9, fly ? 0.7 : 2.0), gx = rx - fx * t, gz = rz - fz * t, g = Math.hypot(gx, gz), need = fly ? 0.95 : 1.35; if (g < need && g > 0.01 && P.y < m.y + 2) { P.x += gx / g * (need - g); P.z += gz / g * (need - g); } }   // one walks round it
}
// ---- what the player sees ----
function rideHud() {
  const bar = $("rideBar"); if (!bar) return; const near = nearMount(), show = state === "PLAYING" && !player.down && (riding || near) && buildMode < 0; bar.classList.toggle("open", !!show); const T = GFX.touchUI && !PAD.on;
  { const b = $("tbMount"); if (b) { b.classList.toggle("on", T && !!show); const t = riding ? "ABSTEIGEN" : "REITEN"; if (b.textContent !== t) b.textContent = t; $("tbLand").classList.toggle("on", T && riding && mount.air); const j = riding ? mount.kind === 17 ? "STEIGEN" : "HORN" : "SPRUNG", J = $("tbJump"); if (J.lastChild.textContent !== j) J.lastChild.textContent = j; } }
  if (!show) return; const m = mount, R = RIDE[m.kind], K = k => { const p = { W: "LS", LEERTASTE: "A", SHIFT: PAD.on ? "LS drücken" : "", C: "B halten", E: "B" }[k]; return PAD.on ? `<kbd>${padName(p.split(" ")[0])}</kbd>${p.includes("halten") ? " halten:" : p.includes("drücken") ? " drücken:" : ""}` : `<kbd>${k}</kbd>`; };
  $("rideHp").style.width = `${clamp(m.hp / m.maxHp * 100, 0, 100)}%`; $("rideHp").classList.toggle("low", m.hp < m.maxHp * 0.35); $("rideSt").style.width = `${clamp(m.st * 100, 0, 100)}%`; $("rideSt").classList.toggle("low", !!m.tired || m.st < 0.2);
  const high = riding && m.air ? `${Math.max(0, Math.round(m.y - Math.max(getHeight(m.x, m.z), WATER_Y)))} m` : "", low = riding && m.air && m.y - rideFloor(m.x, m.z, m.y) < 5 && !m.auto, key = [m.kind, riding, high, low, rideHint > 0, PAD.on, T, m.tired].join("|"); if (key === rideTxt) return; rideTxt = key;
  $("rideName").textContent = R.name; $("rideAlt").textContent = m.tired ? "MÜDE" : high; $("rideKeys").innerHTML = T ? riding && rideHint > 0 ? m.kind === 17 ? "Stick nach vorn: fliegen, wohin du schaust" : "Stick nach vorn: laufen, ganz nach vorn: Galopp" : "" : !riding ? `${PAD.on ? `<kbd>${padName("X")}</kbd>` : "<kbd>E</kbd>"} Aufsteigen` : rideHint > 0 ? R.tip(K) : low ? `${K("C")} landen` : "";
}
function rideKey(e) {
  const c = e.code; if (c === "KeyH" || c === "KeyJ") { if (!e.repeat) rideCall(c === "KeyH" ? 17 : 8); return true; } if (c === "KeyE" && buildMode < 0) { if (!e.repeat) return rideUse(); return riding; }
  if (!riding) return false; if (c === "KeyC" && mount.kind === 17) return true; if (c === "KeyC" || c === "KeyV" || c === "KeyX" || c === "KeyT") { if (!e.repeat) showMsg("ZUM BAUEN ABSTEIGEN", 1.4); return true; } return false;
}
