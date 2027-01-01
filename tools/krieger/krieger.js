// ============================================================================
// 12d. LIZARD WARRIORS (tools/krieger): 14 rifleman, 15 shield bearer, 16 leader with fire pots.
//      One body (assets/krieger.js), five pieces of gear (assets/krieger-waffen.js). The host thinks for all of them.
// ============================================================================
const hunts = k => k < 8 || k > 13, WARN = { 14: "Schützen", 15: "Schildträger", 16: "Anführer" }, SHIELD_HP = 260;
const KW = {}; let kwLoad = 0;
function loadWarGear() {
  if (kwLoad || !canSkin() || !window.DecompressionStream) return; kwLoad = 1;
  const el = document.createElement("script"); el.src = "assets/krieger-waffen.js"; el.onerror = () => { console.warn("assets/krieger-waffen.js fehlt, die Krieger kommen ohne sichtbare Waffen"); setTimeout(() => { kwLoad = 0; }, 20000); };
  el.onload = async () => { const all = window.TK_KWAFFEN; window.TK_KWAFFEN = null; for (const k in all) try { const G = await gunMesh(all[k]); if (G) KW[k] = G; } catch (e) { console.warn("Kriegerwaffe " + k + " nicht geladen:", e); } };
  if (window.TK_KWAFFEN) el.onload(); else document.head.appendChild(el);
}
const needWar = then => { loadWarGear(); needGiant(14, then || (() => {})); };
// The computed stand-in for Low: body, weapon and shield in one piece
function buildWarMesh(kind) {
  const list = [
    [[0,0.98,-0.02],[0,1.18,0.02], 0.125, 0.130, 0, 0.06], [[0,1.18,0.02],[0,1.42,0.06], 0.140, 0.165, 0, 0.06], [[0,1.50,0.08],[0,1.70,0.18], 0.080, 0.066, 1, 0.04], [[0,1.76,0.22],[0,1.72,0.46], 0.080, 0.034, 1, 0.03],
    [[0.11,0.95,-0.04],[0.17,0.59,0.14], 0.115, 0.070, 3, 0.05], [[0.17,0.59,0.14],[0.16,0.28,-0.12], 0.062, 0.036, 3, 0.02], [[0.16,0.28,-0.12],[0.165,0.06,0.0], 0.036, 0.040, 3, 0.02], [[0.165,0.05,0.0],[0.17,0.03,0.17], 0.040, 0.024, 3, 0.02],
    [[0,0.94,-0.12],[0,0.72,-0.55], 0.110, 0.060, 4, 0.06], [[0,0.72,-0.55],[0,0.60,-1.15], 0.060, 0.012, 4, 0.03], [[0.20,1.44,0.07],[0.27,1.20,0.10], 0.062, 0.046, 0, 0.03], [[0.27,1.20,0.10],[0.15,1.16,0.34], 0.044, 0.036, 0, 0.02]];
  return capsules(0.022, hideColor([0.040,0.034,0.018], [0.120,0.085,0.036], [0.34,0.27,0.16], [0.10,0.024,0.012], 0.8, 0.9, 0.7), { scale: 0.7, legTop: 0.94, legFull: 0.62, neck0: 0.05, neck1: 0.14, neckY: 1.50 }, list, mb => {
    eyes(mb, 0.058, 1.79, 0.30, 0.014, [0.9,0.55,0.06]); const I = [0.05,0.05,0.052], W = [0.12,0.07,0.035], B = [0.34,0.28,0.18];
    if (kind === 15) { mb.addSplineTube([[-0.15,1.10,0.36],[-0.16,1.38,0.50],[-0.16,1.62,0.62]], [0.022,0.020,0.018], 8, W, W, 0, true); mb.addEllipsoid(-0.16, 1.58, 0.68, 0.014, 0.13, 0.09, 8, 10, I, I, 0); mb.addEllipsoid(0.16, 1.12, 0.46, 0.30, 0.42, 0.045, 12, 16, W, I, 0); }
    else { const r = kind === 16 ? 0.062 : 0.030; mb.addSplineTube([[-0.05,1.24,0.02],[-0.05,1.24,0.34],[-0.05,1.25,0.62]], [0.040,0.042,0.036], 8, W, W, 0, true); mb.addSplineTube([[-0.05,1.26,0.55],[-0.05,1.27,0.78],[-0.05,1.28,1.02]], [r,r,r], 10, I, I, 0, true); }
    if (kind === 16) mb.addSplineTube([[0,1.30,-0.14],[0,2.0,-0.20],[0,2.55,-0.24]], [0.018,0.016,0.012], 6, B, B, 0, true);
  }, 0.97);
}
const warTint = d => { const h = hueOf(d).map(v => v * (d.kind === 14 ? 1.65 : 1.4)); return d.kind === 14 ? h : d.kind === 15 ? [h[0] * 1.10, h[1] * 0.84, h[2] * 0.70] : [h[0] * 0.78, h[1] * 0.70, h[2] * 0.80]; };

// ---- Skeleton: legs and tail from one set of clips, trunk and arms from another ----
const _wh = new Float32Array(4), _wu = new Float32Array(4), _wq = new Float32Array(4), _wg = new Float32Array(4), _wt = new Float32Array(4);
const qMul = (o, a, b) => { const [ax, ay, az, aw] = a, [bx, by, bz, bw] = b; o[0] = aw*bx + ax*bw + ay*bz - az*by; o[1] = aw*by - ax*bz + ay*bw + az*bx; o[2] = aw*bz + ax*by - ay*bx + az*bw; o[3] = aw*bw - ax*bx - ay*by - az*bz; return o; };
const qUnit = q => { const n = 1 / (Math.hypot(q[0], q[1], q[2], q[3]) || 1); for (let k = 0; k < 4; k++) q[k] *= n; return q; }, ease = (a, b, r, dt) => a + (b - a) * (1 - Math.exp(-dt * r));
// d.wf: 1 crouched, 2 aiming, 4 behind the shield, 8 reloading; d.shots counts up with every shot
function warPose(d, dt, K) {
  const A = d.anim || (d.anim = { M: new Float32Array(K.nb * 12), gait: Math.random(), idle: Math.random(), run: 0, fast: 0, cr: 0, aim: 0, gd: 0, rl: 9, rlW: 0, fire: 9, shots: d.shots | 0, bite: 9, biteW: 0, roar: 9, roarW: 0, hit: 9, hitW: 0, stg: 0, atk: 0, hip: 0, back: 1, pit: 0, wf: 0, yaw: d.yaw, look: 0 });
  const lob = d.kind === 16, C = K.clips, f = d.wf | 0, armed = d.kind === 15, v = Math.hypot(d.vx, d.vz);
  if (d.state !== "DEAD") {
    A.idle += dt / 4; A.run = ease(A.run, clamp(v / 0.7, 0, 1), 9, dt); A.fast = ease(A.fast, smoothstep(f & 2 ? 3.0 : 2.0, f & 2 ? 4.4 : 3.6, v / d.scale), 7, dt);
    let m = v > 0.4 && !d.rag ? _wrap((Math.atan2(d.vx, d.vz) - d.yaw) % 6.2832) : 0; if (A.back > 0 ? Math.abs(m) > 1.95 : Math.abs(m) > 1.25) A.back = -1; else A.back = 1; if (A.back < 0) m = _wrap(m + Math.PI);
    const slip = A.run > 0.2 && Math.abs(m) > 0.9 && v < 3.7 * d.scale && !(f & 1); A.sd = ease(A.sd || 0, slip ? 1 : 0, 9, dt); if (slip) { if (A.back < 0) { A.back = 1; m = _wrap(m - Math.PI); } A.way = m > 0 ? 1 : -1; m -= A.way * Math.PI / 2; }   // slowly to the side: cross steps
    A.fast *= 1 - A.sd; A.hip = ease(A.hip, clamp(m, f & 1 ? -1.4 : -1.15, f & 1 ? 1.4 : 1.15), 8, dt);
    A.sw = ease(A.sw || 0, smoothstep(0.55, 0.85, wade(d.x, d.z) / d.scale), 5, dt); if (A.sw > 0.2 && (A.ring = (A.ring || 0) - dt * (0.5 + v)) < 0) { A.ring = 0.8; addWaterRipple(d.x, d.z, 0.35, true); } A.gait += (slip ? A.way : A.back) * dt * Math.min(3.4, v / (lerp(lerp(K.cycW, K.cyc, A.fast), 0.833, A.sd) * d.scale));
    A.cr = ease(A.cr, f & 1 ? 1 : 0, 6.5, dt); A.aim = ease(A.aim, f & 2 ? 1 : 0, 9, dt); A.gd = ease(A.gd, f & 4 || v < 3.2 ? 1 : 0, 7, dt); A.pit = ease(A.pit, clamp(d.aimP || 0, -0.9, 0.9), 10, dt);
    if (f & 8 && !(A.wf & 8)) A.rl = 0; A.wf = f; A.rl += dt / 2.2; A.rlW = ease(A.rlW, A.rl < 0.9 ? 1 : 0, 10, dt);
    if ((d.shots | 0) !== A.shots) { A.shots = d.shots | 0; A.fire = 0; } A.fire += dt / 0.26;
    if (d.atkAnim > A.atk + 0.3) { A.bite = 0; A.roar = 9; } A.atk = d.atkAnim; if (d.roarNow) { d.roarNow = 0; if (A.bite > 1) A.roar = 0; }
    if (d.stagger > A.stg + 0.05 && A.hit > 0.5) A.hit = 0; A.stg = d.stagger;
    A.bite += dt / 0.95; A.roar += dt / 1.9; A.hit += dt / 0.6;
    A.biteW = ease(A.biteW, A.bite < 0.88 ? 1 : 0, A.bite < 0.88 ? 22 : 8, dt); A.roarW = ease(A.roarW, A.roar < 0.85 ? 1 : 0, 9, dt); A.hitW = ease(A.hitW, A.hit < 0.8 ? 1 : 0, A.hit < 0.8 ? 32 : 9, dt);
  }
  const live = 1 - d.dieAnim, M = A.M, G = _GQ, P = _GP, s1 = K.s1 === undefined ? (K.s1 = K.bones.indexOf("spine1")) : K.s1, stand = 1 - A.run, lying = K.arm || (K.arm = Object.fromEntries([".L", ".R"].flatMap(s => [[K.bones.indexOf("upperarm" + s), K.bones.indexOf("forearm" + s)], [K.bones.indexOf("forearm" + s), K.bones.indexOf("hand" + s)]]).concat([[K.bones.indexOf("tail1"), K.bones.indexOf("tail4")]]))), q = _qa, b = _qb;
  const over = (o, clip, t, loop, i, w) => { if (w > 0.002) { clipQ(clip, t, loop, i, b); mixQ(o, b, w); } };
  const add = (clip, w, i) => { if (w > 0.002) { clipQ(clip, A.gait, true, i, _qc); mixQ(b, _qc, w); } };
  const low = (o, i) => { clipQ(C.idle, A.idle, true, i, o); over(o, C.crouch, A.idle, true, i, A.cr); if (armed) over(o, C.guard, A.idle, true, i, 0.8); if (A.run > 0.002) { clipQ(A.fast > 0.998 ? C.run : C.walk, A.gait, true, i, b); if (A.fast < 0.998) { add(C.sneak, A.cr, i); add(C.run, A.fast, i); } add(C.side, A.sd, i); mixQ(o, b, A.run); } over(o, C.roar, A.roar, false, i, A.roarW * stand); over(o, C.bite, A.bite, false, i, A.biteW * stand); over(o, C.hit, A.hit, false, i, A.hitW * stand); };
  const up = (o, i) => { low(o, i); if (armed) { over(o, C.charge, A.gait, true, i, 1 - A.gd); over(o, C.guard, A.idle, true, i, A.gd); } else { over(o, lob ? C.lob : C.aim, A.idle, true, i, A.aim); if (A.fire < 1) over(o, lob ? C.lobfire : C.fire, A.fire, false, i, A.aim); over(o, C.reload, A.rl, false, i, A.rlW); } over(o, C.roar, A.roar, false, i, A.roarW); over(o, C.bite, A.bite, false, i, A.biteW); over(o, C.hit, A.hit, false, i, A.hitW * (armed ? 0.45 : 0.8)); };
  for (let k = 0; k < 3; k++) { let l = lerp(clipL(C.idle, A.idle, true, k), clipL(C.crouch, A.idle, true, k), A.cr); l = lerp(l, lerp(lerp(lerp(clipL(C.walk, A.gait, true, k), clipL(C.sneak, A.gait, true, k), A.cr), clipL(C.run, A.gait, true, k), A.fast), clipL(C.side, A.gait, true, k), A.sd || 0), A.run); l = lerp(l, clipL(C.roar, A.roar, false, k), A.roarW * stand); l = lerp(l, clipL(C.bite, A.bite, false, k), A.biteW * stand); l = lerp(l, clipL(C.hit, A.hit, false, k), A.hitW * stand); _bl[k] = l * live; }
  const hs = Math.sin(A.hip / 2), hc = Math.cos(A.hip / 2), ps = Math.sin(-A.pit * A.aim / 2), pc = Math.cos(A.pit * A.aim / 2);
  for (let i = 0; i < K.nb; i++) {
    const r = K.par[i], h = K.piv[i];
    if (!K.upper[i] || /^tail/.test(K.bones[i])) { low(q, i); if (r < 0) { qUnit(q); _wt[0] = 0; _wt[1] = hs; _wt[2] = 0; _wt[3] = hc; qMul(_wq, _wt, q); q.set(_wq); if (A.sw > 0.01) { _wt[0] = Math.sin(0.3 * A.sw * live); _wt[1] = _wt[2] = 0; _wt[3] = Math.cos(0.3 * A.sw * live); qMul(_wq, q, _wt); q.set(_wq); } }
      if (A.sw > 0.01 && K.bones[i] === "tail1") { _wt[0] = -Math.sin(0.3 * A.sw * live); _wt[1] = _wt[2] = 0; _wt[3] = Math.cos(0.3 * A.sw * live); qMul(_wq, _wt, q); q.set(_wq); } }   // swimming: hips and legs trail behind, the tail stays level
    else if (i === s1) { // the trunk keeps its own direction, whatever the hips do below it
      up(_wh, r); qUnit(_wh); up(_wu, i); qUnit(_wu); qMul(_wq, _wh, _wu); _wt[0] = ps; _wt[1] = 0; _wt[2] = 0; _wt[3] = pc; qMul(_wg, _wt, _wq);
      _wt[0] = -G[r*4]; _wt[1] = -G[r*4+1]; _wt[2] = -G[r*4+2]; _wt[3] = G[r*4+3]; if (live < 1) { clipQ(C.die, 0, false, r, _wt); qUnit(_wt); for (let k = 0; k < 3; k++) _wt[k] = -_wt[k]; } qMul(q, _wt, _wg);
    } else up(q, i);
    if (live < 1) { clipQ(C.die, 0, false, i, b); mixQ(q, b, 1 - live); }
    const n = 1 / (Math.hypot(q[0], q[1], q[2], q[3]) || 1), x = q[0]*n, y = q[1]*n, z = q[2]*n, s = q[3]*n; let X = x, Y = y, Z = z, W = s;
    if (r < 0) for (let k = 0; k < 3; k++) P[i*3+k] = h[k] + _bl[k];
    else {
      const a = G[r*4], c = G[r*4+1], e = G[r*4+2], g = G[r*4+3]; X = g*x + a*s + c*z - e*y; Y = g*y - a*z + c*s + e*x; Z = g*z + a*y - c*x + e*s; W = g*s - a*x - c*y - e*z;
      const o = r * 12, H = K.piv[r], u = h[0]-H[0], w = h[1]-H[1], t = h[2]-H[2]; for (let k = 0; k < 3; k++) P[i*3+k] = P[r*3+k] + M[o+k*4]*u + M[o+k*4+1]*w + M[o+k*4+2]*t;
    }
    if (d.rag && lying[i]) { _wq[0] = X; _wq[1] = Y; _wq[2] = Z; _wq[3] = W; limpArm(d, K, i, P, _wq); [X, Y, Z, W] = _wq; }
    G[i*4] = X; G[i*4+1] = Y; G[i*4+2] = Z; G[i*4+3] = W; const o = i * 12;
    M[o] = 1-2*(Y*Y+Z*Z); M[o+1] = 2*(X*Y-Z*W); M[o+2] = 2*(X*Z+Y*W); M[o+4] = 2*(X*Y+Z*W); M[o+5] = 1-2*(X*X+Z*Z); M[o+6] = 2*(Y*Z-X*W); M[o+8] = 2*(X*Z-Y*W); M[o+9] = 2*(Y*Z+X*W); M[o+10] = 1-2*(X*X+Y*Y);
    for (let k = 0; k < 3; k++) M[o+k*4+3] = P[i*3+k] - (M[o+k*4]*h[0] + M[o+k*4+1]*h[1] + M[o+k*4+2]*h[2]);
  }
  return A;
}

// A dead arm drops beside the body and comes to rest on the ground. q: turn of the bone in the model, P: joints
function limpArm(d, K, i, P, q) {
  const M = d.rag.M, S = d.scale, c = K.arm[i], h = K.piv[i], t = K.piv[c], a = [t[0]-h[0], t[1]-h[1], t[2]-h[2]], L = Math.hypot(...a), p = [P[i*3], P[i*3+1], P[i*3+2]], w = mulPt(M, p), sd = h[0] > 0 ? 1 : -1, late = 0.11 * Math.sin(d.id * 5.3) * sd, k = smoothstep(0.12 + late, 0.60 + late, d.deadTimer); if (k <= 0) return;
  const rot = v => { const [x, y, z, s] = q, X = 2*(y*v[2]-z*v[1]), Y = 2*(z*v[0]-x*v[2]), Z = 2*(x*v[1]-y*v[0]); return [v[0]+s*X+y*Z-z*Y, v[1]+s*Y+z*X-x*Z, v[2]+s*Z+x*Y-y*X]; }, u = rot(a.map(v => v / L)), g = [-M[1]/S, -M[5]/S, -M[9]/S];
  let e = !h[0] ? [0.15 * Math.sin(d.id * 7.7), 0, -1] : [sd * (1.0 - late * 3), -0.55 - late * 4, 0.15 + Math.sin(d.id * 3.1 + sd) * 0.45]; const eg = e[0]*g[0]+e[1]*g[1]+e[2]*g[2]; e = e.map((v, n) => v - g[n]*eg); const el = Math.hypot(...e) || 1, dn = clamp((w[1] - bodyGround(w[0], w[1], w[2]) - 0.05 * S) / (L * S), -0.35, 0.97), fl = Math.sqrt(1 - dn*dn), T = e.map((v, n) => v / el * fl + g[n] * dn);
  const cx = u[1]*T[2]-u[2]*T[1], cy = u[2]*T[0]-u[0]*T[2], cz = u[0]*T[1]-u[1]*T[0], co = u[0]*T[0]+u[1]*T[1]+u[2]*T[2], sn = Math.hypot(cx, cy, cz); if (sn < 1e-4) return; const an = Math.atan2(sn, co) * k / 2, z = Math.sin(an) / sn;
  _wt[0] = cx*z; _wt[1] = cy*z; _wt[2] = cz*z; _wt[3] = Math.cos(an); q.set(qMul([0,0,0,0], _wt, q));
}

// ---- Gear in the hands ----
// where a piece sits in the body at rest: columns x, y, z and origin, worked out from the sculpted fists
const WAR_FD = [0.10193, -0.71354, 0.69316], WAR_FG = [0, 0.69679, 0.71728], WAR_FX = [0.99479, 0.07312, -0.07103], WAR_GC = [0.33438, 0.95435, 0.25877];
const warRest = (() => {
  const mir = v => [-v[0], v[1], v[2]], col = (X, Y, Z, o) => new Float32Array([...X, 0, ...Y, 0, ...Z, 0, ...o, 1]), cr = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  const D = mir(WAR_FD), U = mir(WAR_FG), g = mir(WAR_GC), hold = t => { const Y = U.map((v, k) => (v - t * D[k]) / Math.hypot(1, t)), Z = D.map((v, k) => -(v + t * U[k]) / Math.hypot(1, t)); return col(cr(Y, Z), Y, Z, [0,1,2].map(k => g[k] + Y[k] * 0.078 - Z[k] * 0.095)); }, gun = hold(0.25);   // a pistol grip leans back against the barrel, a haft does not
  const sh = col(WAR_FD, WAR_FG, WAR_FX.map(v => -v), [0,1,2].map(k => WAR_GC[k] + WAR_FX[k] * 0.09 - WAR_FD[k] * 0.05));
  return { rifle: ["hand.R", gun], launcher: ["hand.R", gun], cleaver: ["hand.R", hold(0)], shield: ["hand.L", sh], banner: ["chest", col([-1,0,0], [0,1,0], [0,0,-1], [0,0,0])] };
})();
const WAR_GEAR = { 14: ["rifle"], 15: ["cleaver", "shield"], 16: ["launcher", "banner"] }, _wm = M4.create(), _wb = M4.create();
function warMount(d, name, out) {
  const K = getDinoMeshAndProps(d).mesh.skin; if (!K) return null; const [bone, R] = warRest[name], i = K.bones.indexOf(bone) * 12, m = skinOf(d).M;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) _wb[c*4+r] = m[i + r*4 + c]; _wb[3] = _wb[7] = _wb[11] = 0; _wb[15] = 1;
  M4.mul(_wm, dinoMatrix(d, _wm), _wb); M4.mul(out, _wm, R); if (d.rag && LIES[name]) layDown(d, out, ...LIES[name]); return out;
}
// a dropped weapon ends up flat on the ground: ax is its thin axis, th half its thickness there
const LIES = { rifle: [0, 0.036], launcher: [0, 0.085], cleaver: [0, 0.022], shield: [2, 0.075] };
function layDown(d, M, ax, th) {
  const k = smoothstep(0.22, 0.72, d.deadTimer); if (k <= 0) return; const S = d.scale, A = [0, 1, 2].map(i => [M[i*4] / S, M[i*4+1] / S, M[i*4+2] / S]), n = slopeAt(M[12], M[14]), up = A[ax][0]*n[0] + A[ax][1]*n[1] + A[ax][2]*n[2] < 0 ? -1 : 1, b = ax ? 0 : 1, dot = (a, c) => a[0]*c[0] + a[1]*c[1] + a[2]*c[2], unit = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
  const t = unit(A[ax].map((v, i) => lerp(v, n[i] * up, k))), q = dot(A[b], t), u = unit(A[b].map((v, i) => v - t[i] * q)), cr = (a, c) => [a[1]*c[2]-a[2]*c[1], a[2]*c[0]-a[0]*c[2], a[0]*c[1]-a[1]*c[0]], w = cr(t, u), C = ax ? [u, w, t] : [t, u, w];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) M[i*4+j] = C[i][j] * S; M[13] = lerp(M[13], bodyGround(M[12], M[13], M[14]) + th * S, k);
}
const _wd = M4.create(), _wId = new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]), warHas = (d, n) => n !== "shield" || d.shHp > 0;
function eachWarGear(fn, far) { for (const d of dinos) if (d.kind > 13 && !d.frozen && Math.hypot(d.x - player.x, d.z - player.z) < far) for (const n of WAR_GEAR[d.kind]) if (KW[n] && warHas(d, n) && warMount(d, n, _wd)) fn(KW[n], _wd, d, n); }
function drawWarGear() {
  let on = false; eachWarGear((G, M, d) => {
    if (!on) { on = true; gl.uniform1f(wU.uIsVM, 3); gl.uniformMatrix4fv(wU.uCamRot, false, _wId); gl.uniform1f(wU.uWind, 0); gl.uniform1f(wU.uUseHeat, 0); gl.uniform1f(wU.uIsTerrain, 0); gl.activeTexture(gl.TEXTURE0); }
    gl.bindTexture(gl.TEXTURE_2D, G.tex); gl.uniform1f(wU.uEmissive, clamp(Math.max(d.glow || 0, d.kind === 15 ? 0 : 0.14), 0, 1.6) * (d.state === "DEAD" ? Math.max(0, 1 - d.deadTimer * 4) : 1)); { const z = d.frV || 0; gl.uniform3f(wU.uTint, 1 + 2.6 * z, 1 + 3.2 * z, 1 + 3.8 * z); if (z > 0.4) gl.uniform1f(wU.uEmissive, 0); } drawPart(G, "body", M);
  }, 150);
  if (on) { gl.uniform1f(wU.uIsVM, 0); gl.uniform1f(wU.uEmissive, 0); }
}
// the mouth of the barrel in the world
function warMuzzle(d) { const n = d.kind === 16 ? "launcher" : "rifle"; if (warMount(d, n, _wd)) return mulPt(_wd, [0, 0.012, -0.62]); const s = Math.sin(d.yaw), c = Math.cos(d.yaw); return [d.x + (s * 0.95 - c * 0.05) * d.scale, d.y + 1.3 * d.scale, d.z + (c * 0.95 + s * 0.05) * d.scale]; }

// ---- The shield: a real plate that shots hit before the body ----
const SHB = [-0.27, 0.285, -0.31, 0.40, -0.12, 0.06];   // its box in its own axes
function shieldBox(d) { if (d.kind !== 15 || !(d.shHp > 0)) return null; if (d._sT !== time) { d._sT = time; const M = d._sM || (d._sM = M4.create()); if (!warMount(d, "shield", M)) { const s = Math.sin(d.yaw), c = Math.cos(d.yaw), k = d.scale; M.set([-c*k,0,s*k,0, 0,k,0,0, -s*k,0,-c*k,0, d.x + (s*0.46 + c*0.16)*k, d.y + 1.12*k, d.z + (c*0.46 - s*0.16)*k, 1]); } } return d._sM; }
const inBox = (M, s2, x, y, z, dir) => { const v = dir ? [x, y, z] : [x - M[12], y - M[13], z - M[14]]; return [0, 4, 8].map(o => (M[o]*v[0] + M[o+1]*v[1] + M[o+2]*v[2]) / s2); };
function shieldRay(d, ox, oy, oz, dir, maxT) {
  const M = shieldBox(d); if (!M) return -1; const s2 = d.scale * d.scale, o = inBox(M, s2, ox, oy, oz), v = inBox(M, s2, ...dir, true); let a = 0, b = maxT;
  for (let k = 0; k < 3; k++) { if (Math.abs(v[k]) < 1e-7) { if (o[k] < SHB[k*2] || o[k] > SHB[k*2+1]) return -1; continue; } const p = (SHB[k*2] - o[k]) / v[k], q = (SHB[k*2+1] - o[k]) / v[k]; a = Math.max(a, Math.min(p, q)); b = Math.min(b, Math.max(p, q)); } return a <= b && a > 0 ? a : -1;
}
// how much of a blow gets past the shield; null: the shield was not in the way
function shieldTakes(d, kx, kz, x, y, z, o) {
  const M = shieldBox(d); if (!M || o.burnTick || o.frost || o.shock || o.vaporize) return null;
  if (o.fromExplode) return !(d.wf & 4) || Math.sin(d.yaw) * kx + Math.cos(d.yaw) * kz > -0.35 * Math.hypot(kx, kz) ? null : { through: 0.35, wear: 0.8 };
  if (o.sh) return { through: o.ap ? 0.45 : 0, wear: 1 };   // the guest saw it land on the shield
  const p = inBox(M, d.scale * d.scale, x, y, z); for (let k = 0; k < 3; k++) if (p[k] < SHB[k*2] - 0.035 || p[k] > SHB[k*2+1] + 0.035) return null; return { through: o.ap ? 0.45 : 0, wear: 1 };
}
// a device aims at the middle of the body: where does its shot really land?
function shieldPoint(d, x0, y0, z0, x, y, z) { const l = Math.hypot(x-x0, y-y0, z-z0) || 1, v = [(x-x0)/l, (y-y0)/l, (z-z0)/l], t = d.kind === 15 ? shieldRay(d, x0, y0, z0, v, l) : -1; return t > 0 ? [x0 + v[0]*t, y0 + v[1]*t, z0 + v[2]*t] : [x, y, z]; }
function shieldBreak(d) { d.shHp = 0; const s = Math.sin(d.yaw), c = Math.cos(d.yaw), x = d.x + s * 0.5, z = d.z + c * 0.5; spawnDebrisBurst(x, d.y + 1.2 * d.scale, z, 11, "shield", 4); spawnBurst(x, d.y + 1.2, z, 12, "spark", 6); SFX.from(d).shatter(Math.hypot(player.x - d.x, player.z - d.z)); d.stagger = Math.max(d.stagger, 0.9); d.swT = 0; }

// ---- Shots: 1 bolt, 2 fire pot. Flies the same way on every screen, each one decides about its own player ----
function warShot(t, id, x, y, z, vx, vy, vz) {
  const d = dinos.find(q => q.id === id), ear = Math.hypot(x - player.x, z - player.z), l = Math.hypot(vx, vy, vz) || 1, dx = vx / l, dy = vy / l, dz = vz / l;
  enemyProjs.push({ t, id, x, y, z, x0: x, y0: y, z0: z, sx: d ? d.x : x, sz: d ? d.z : z, vx, vy, vz, life: t === 1 ? 1.8 : 5 }); if (d) d.shots = (d.shots | 0) + 1;
  spawnFx(9, x + dx * 0.08, y + dy * 0.08, z + dz * 0.08, 0, 0, 0, 2.4, 1.05, 0.25, 0.9, t === 1 ? 0.24 : 0.42, 0.06, 0, 0.3, 0); spawnFx(0, x, y, z, 0, 0, 0, 1.6, 0.6, 0.12, 0.35, 0.55, 0.09, 0, 0.5, 0);
  for (let i = 0; i < (t === 1 ? 1 : 5); i++) spawnFx(1, x + dx * 0.15, y, z + dz * 0.15, dx * (0.9 + i * 0.5) + (Math.random() - 0.5) * 0.4, 0.35 + Math.random() * 0.3, dz * (0.9 + i * 0.5) + (Math.random() - 0.5) * 0.4, 0.24, 0.22, 0.20, 0.28, 0.07, 0.7 + Math.random() * 0.5, 0.15, 0.5, 2.2);
  if (t === 1) SFX.from({ x, y, z }).warShot(ear); else SFX.from({ x, y, z }).warPot(ear);
}
function warFire(t, d, m, v) { NET.fx("ep", m[0], m[1], m[2], d.x, d.z, v[0], v[1], v[2], t, d.id); warShot(t, d.id, m[0], m[1], m[2], v[0], v[1], v[2]); }
// one step of a bolt or pot; true: it is gone
function stepWarShot(ep, dt) {
  const n = Math.max(1, Math.ceil(dt / 0.02)), h = dt / n; ep.life -= dt;
  for (let i = 0; i < n; i++) {
    const ox = ep.x, oy = ep.y, oz = ep.z; if (ep.t === 2) ep.vy -= 9.8 * h; ep.x += ep.vx * h; ep.y += ep.vy * h; ep.z += ep.vz * h;
    const l = Math.hypot(ep.x-ox, ep.y-oy, ep.z-oz) || 1e-4, dir = [(ep.x-ox)/l, (ep.y-oy)/l, (ep.z-oz)/l], t = raycastWorldProps(ox, oy, oz, dir, l, null, false, false); let end = t < l ? t : -1;
    // the player: a standing capsule
    const px = player.x - ox, py = clamp(oy, player.y + 0.25, player.y + 1.75) - oy, pz = player.z - oz, s = clamp(px*dir[0] + py*dir[1] + pz*dir[2], 0, end < 0 ? l : end), gap = Math.hypot(ox + dir[0]*s - player.x, oz + dir[2]*s - player.z), Y = oy + dir[1]*s, tall = Y > player.y - 0.05 && Y < player.y + 1.95;
    if (tall && gap < (ep.t === 1 ? 0.40 : 0.55) && !player.down) { ep.x = ox + dir[0]*s; ep.y = Y; ep.z = oz + dir[2]*s; if (ep.t === 1) { hurtPlayer(8, ep.sx, ep.sz, 0); spawnBurst(ep.x, ep.y, ep.z, 5, "spark", 4); return true; } warPot(ep); return true; }
    if (ep.t === 1 && tall && gap < 2.0 && !ep.near) { ep.near = true; SFX.from({ x: ep.x, y: ep.y, z: ep.z }).whiz(); }
    if (end < 0) { if (ep.y <= Math.max(getHeight(ep.x, ep.z), WATER_Y)) end = l; for (const dp of deployables) if (dp.active && dp.type !== 2 && Math.hypot(dp.x - ep.x, dp.z - ep.z) < 0.75 && ep.y > dp.y && ep.y < dp.y + 1.7) { end = l; if (!NET.guest && ep.t === 1) { dp.hp -= 7; dp.hitFlash = 1; } } if (generator && generator.hp > 0 && Math.hypot(generator.x - ep.x, generator.z - ep.z) < 1.5 && ep.y < generator.y + 2.6) { end = l; if (!NET.guest && ep.t === 1) { generator.hp -= 5; generator.hitFlash = 1; } } }
    if (end >= 0) {
      ep.x = ox + dir[0]*Math.min(end, l); ep.y = oy + dir[1]*Math.min(end, l); ep.z = oz + dir[2]*Math.min(end, l); const q = forts.length && t < l && fortRay(ox, oy, oz, dir, l) <= t + 0.01 && fortRayHit.p;
      if (ep.t === 2) { warPot(ep); return true; }
      if (q) fortHit(q, 6, [ep.x, ep.y, ep.z]); if (ep.y < WATER_Y + 0.02 && t >= l) addWaterRipple(ep.x, ep.z, 0.3); else { spawnBurst(ep.x, ep.y, ep.z, 5, "spark", 5); spawnBurst(ep.x, ep.y + 0.05, ep.z, 3, "dust", 2.5); } return true;
    }
  }
  if (ep.t === 2) { spawnFx(2, ep.x, ep.y, ep.z, 0, 0.4, 0, 1, 0.8, 0.6, 0.9, 0.12, 0.3, 1.5, 0.12, 1); if (Math.random() < 0.7) spawnFx(1, ep.x, ep.y, ep.z, 0, 0.5, 0, 0.07, 0.065, 0.06, 0.4, 0.10, 1.3, 0.2, 0.45, 0.8); }
  return ep.life <= 0;
}
const POT_R = 3.4;
function warPot(ep) {
  const wet = ep.y < WATER_Y + 0.3 && getHeight(ep.x, ep.z) < WATER_Y - 0.1, ear = Math.hypot(ep.x - player.x, ep.z - player.z); if (wet) { waterBlast(ep.x, ep.z, 0.7); return; }
  fireBlast(ep.x, ep.y + 0.2, ep.z, 2.1, false); spawnBurst(ep.x, ep.y + 0.3, ep.z, 16, "fire", 7); SFX.from({ x: ep.x, y: ep.y, z: ep.z }).warBurst(ear); addShake(0.22, ear); const g = getHeight(ep.x, ep.z);
  const gap = Math.hypot(player.x - ep.x, clamp(ep.y, player.y, player.y + 1.7) - ep.y, player.z - ep.z);
  if (gap < POT_R && !player.down) { const dx = player.x - ep.x, dy = player.y + 1.1 - ep.y - 0.35, dz = player.z - ep.z, l = Math.hypot(dx, dy, dz) || 1, dir = [dx/l, dy/l, dz/l], open = raycastWorldProps(ep.x, ep.y + 0.35, ep.z, dir, l, null, false, false) >= l - 0.15; if (open) hurtPlayer(Math.round(6 + 20 * (1 - gap / POT_R)), ep.sx, ep.sz, 0); }
  if (!NET.guest) { for (const p of forts.slice()) { const h = fortBlow(p, ep.x, ep.y, ep.z, POT_R, 95); if (h > 0) { const q = fortNear(p, ep.x, ep.z); fortHit(p, h, [q[0], clamp(ep.y, p.y + 0.3, p.y + FH), q[1]]); } } for (const o of [...deployables, generator]) if (o && o.hp > 0 && o.type !== 2) { const l = Math.hypot(o.x - ep.x, o.z - ep.z); if (l < POT_R + 0.6) { o.hp -= 34 * (1 - l / (POT_R + 1.2)); o.hitFlash = 1; } } }
  if (ep.y - g < 1.2) { NET.quiet++; const n = fireZones.length; spawnFireZone(ep.x, ep.z, 1.9, 4.2); if (fireZones.length > n) { const z = fireZones[fireZones.length - 1]; z.wild = true; z.foe = true; } NET.quiet--; }
}
function drawWarShots() {   // additive pass
  if (!enemyProjs.some(e => e.t)) return; bindFx(cylFx); gl.uniform1f(fxU.uFresnel, 0.35);
  for (const e of enemyProjs) if (e.t === 1) { const l = Math.hypot(e.vx, e.vy, e.vz) || 1, k = Math.min(2.3, Math.hypot(e.x - e.x0, e.y - e.y0, e.z - e.z0)) / l;
    for (const [r, a, c, w] of [[0.030, 0.45, [2.6, 0.85, 0.12], 1], [0.011, 1, [5.0, 3.0, 1.1], 0.8]]) { M4.beam(modelM, e.x - e.vx * k * w, e.y - e.vy * k * w, e.z - e.vz * k * w, e.x, e.y, e.z, r); gl.uniformMatrix4fv(fxU.uModel, false, modelM); gl.uniform3fv(fxU.uColA, c); gl.uniform3fv(fxU.uColB, c); gl.uniform1f(fxU.uAlpha, a); gl.drawArrays(gl.TRIANGLES, 0, cylFx.count); } }
}

// ---- Thinking (host only) ----
const warTop = (d, up) => d.y + up * d.scale;
// free line from the shoulder of a warrior to something
function warSees(d, T, x = d.x, z = d.z, up = 1.40, low = 0) {
  const y0 = (x === d.x && z === d.z ? d.y : getHeight(x, z)) + up * d.scale, ty = T.y + (low || (T.crouch ? 0.9 : 1.2)), dx = T.x - x, dy = ty - y0, dz = T.z - z, l = Math.hypot(dx, dy, dz) || 1, dir = [dx/l, dy/l, dz/l], far = l - (T.obj ? 1.1 : 0.35);
  if (far < 0.5) return true; for (let k = 2; k < far; k += 2) if (getHeight(x + dir[0]*k, z + dir[2]*k) > y0 + dir[1]*k) return false;
  return raycastWorldProps(x, y0, z, dir, far, null, false, false) >= far - 0.01;
}
// one of his own people between him and the target
function warBlocked(d, T, dT) { const ux = (T.x - d.x) / dT, uz = (T.z - d.z) / dT; return dinos.some(o => { if (o === d || o.kind < 14 || o.state === "DEAD") return false; const X = o.x - d.x, Z = o.z - d.z, a = X * ux + Z * uz; return a > 0.3 && a < Math.min(dT - 1.5, 12) && Math.abs(X * uz - Z * ux) < 0.42 * o.scale; }); }
const warPeer = (d, r, fn) => dinos.some(o => o !== d && o.kind > 13 && o.state !== "DEAD" && Math.hypot(o.x - d.x, o.z - d.z) < r && fn(o));
// A place where the body is hidden from P, and the spot beside it from which it can shoot
function findCover(d, P, flank, away) {
  const list = [], add = (o, r, top, cost) => {
    const dx = o.x - P.x, dz = o.z - P.z, l = Math.hypot(dx, dz) || 1, x = o.x + dx / l * (r + 0.50 * d.scale), z = o.z + dz / l * (r + 0.50 * d.scale), dP = l + r, own = Math.hypot(x - d.x, z - d.z);
    if (own > (away ? 34 : 26) || dP < (away ? 20 : 8) || dP > 36 || Math.hypot(x, z) > PLAY_RADIUS - 4) return; const g = getHeight(x, z); if (g < WATER_Y - 0.05 || Math.hypot(x - TEMPLE_X, z - TEMPLE_Z) < 12.5) return;
    if (dinos.some(q => q !== d && q.state !== "DEAD" && (q.cov && Math.hypot(q.cov.x - x, q.cov.z - z) < 2.0 || !hunts(q.kind) && Math.hypot(q.x - x, q.z - z) < q.scale * 1.4))) return;
    if (tarPits.some(t => Math.hypot(t.x - x, t.z - z) < t.r + 0.6) || lavaFields.some(t => Math.hypot(t.x - x, t.z - z) < t.r + 1.5) || fireZones.some(t => Math.hypot(t.x - x, t.z - z) < t.r + 1)) return;
    if (d.bad && Math.hypot(d.bad.x - x, d.bad.z - z) < 1.5) return;
    const a = Math.abs(_wrap(Math.atan2(dx, dz) - Math.atan2(d.x - P.x, d.z - P.z))), through = own > 6 && Math.abs((d.x - P.x) * (z - P.z) - (d.z - P.z) * (x - P.x)) / own < 5 && a > 0.9; if (through) return;
    let s = own * (away ? 0.4 : 1) + Math.abs(dP - (away ? 30 : d.kind === 16 ? 23 : 17)) * 0.7 + cost; if (flank) s += a > 0.6 && a < 2.0 ? -14 : 8;
    for (const q of dinos) if (q !== d && q.kind > 13 && q.state !== "DEAD" && q.cov) { const b = Math.abs(_wrap(Math.atan2(dx, dz) - Math.atan2(q.cov.x - P.x, q.cov.z - P.z))); if (b < 0.35) s += 4; }
    list.push({ s, x, z, l, r, ux: dx / l, uz: dz / l, low: top - g < 1.35 * d.scale, top: top - g });
  };
  for (const b of boulders) if (b.alive && b.sy > 0.5) add(b, Math.max(b.sx, b.sz) * 0.80, b.y + b.sy * 0.9, 0); for (const b of ruinBlocks) if (b.alive && !b.falling && b.y - getHeight(b.x, b.z) < 1.2) add(b, 0.85, 9e3, 0.5); for (const A of [trees, jTrees]) for (const t of A) if (t.alive && t.state === "STANDING" && !t.burning) add(t, 0.42, 9e3, 3.5); for (const p of deployables) if (p.active && p.type === 1) add(p, 0.8, p.y + 1.2, 1);
  list.sort((a, b) => a.s - b.s); let tries = 0;
  for (const c of list) {
    if (++tries > (d.kind === 16 ? 14 : 7)) break; if (c.top < 0.75 * d.scale) continue; const T = { x: P.x, y: P.y, z: P.z }; if (warSees(d, T, c.x, c.z, 0.80, 1.55)) continue;   // the player's eyes still find the crouching body
    const e = { x: c.x, y: getHeight(c.x, c.z), z: c.z, climb: true }; resolveWorldColliders(e, 0.35, false); if (Math.hypot(e.x - c.x, e.z - c.z) > 0.5 || forts.some(p => p.lv === 0 && Math.hypot(p.x - c.x, p.z - c.z) < 1.8)) continue; const spots = c.low ? [[c.x, c.z]] : []; const sd = Math.random() < 0.5 ? 1 : -1; for (const s of [sd, -sd]) spots.push([c.x - c.uz * s * (c.r + 0.55), c.z + c.ux * s * (c.r + 0.55)]);
    for (const p of spots) if (getHeight(p[0], p[1]) > WATER_Y - 0.1 && (d.kind === 16 || warSees(d, T, p[0], p[1]))) return { x: c.x, z: c.z, px: p[0], pz: p[1], low: c.low && p === spots[0], at: runTime };
  }
  return null;
}
// Walks towards x, z (in deep water he swims: chest and weapon stay above it); face: where to look meanwhile (null: along the way). Returns the distance left
function warMove(d, dt, x, z, spd, face, T, hold) {
  let dx = x - d.x, dz = z - d.z; const dist = Math.hypot(dx, dz) || 1e-3; let ux = dx / dist, uz = dz / dist, ax = 0, az = 0, sx = 0, sz = 0; d.climb = true;
  const route = templeRoute(d, x, z, T ? T.y : getHeight(x, z)); if (route) { ux = route[0]; uz = route[1]; } else { [ax, az] = computeSteeringAvoid(d); const k = clamp((dist - 1.5) / 5, 0, 0.55); ax *= k; az *= k; }
  for (const o of dinos) if (o !== d && o.state !== "DEAD" && o.kind !== 3) { const X = d.x - o.x, Z = d.z - o.z, l = Math.hypot(X, Z), m = hunts(o.kind) ? (o.kind === 2 ? 5.4 : 1.25) : o.scale * 1.3; if (l < m && l > 0.01) { sx += X / l * (m - l) * 4; sz += Z / l * (m - l) * 4; } }
  if (!(d.stT > runTime)) { if (d.stX !== undefined && spd > 1 && dist > 1.2 && !hold && Math.hypot(d.x - d.stX, d.z - d.stZ) < 0.7 && d.stagger <= 0) { d.stN = (d.stN || 0) + 1; d.stS = d.stN & 1 ? d.flankSign : -d.flankSign; d.stE = runTime + 0.6 + 0.4 * d.stN; if (d.stN > 3) { d.cov = null; d.covT = 0; if (d.wm === "GO") d.wm = "ADV"; } } else d.stN = Math.max(0, (d.stN || 0) - 0.5); d.stT = runTime + 1.0; d.stX = d.x; d.stZ = d.z; }
  if (d.stE > runTime) { const a = d.stS * 1.6, c = Math.cos(a), s = Math.sin(a), X = ux; ux = X * c - uz * s; uz = X * s + uz * c; }
  const v = dist < 0.25 && !route ? 0 : spd * (1 - 0.55 * smoothstep(0.35, 0.9, wade(d.x, d.z))) * Math.min(1, dist / 0.8), k = Math.min(1, 7 * dt); d.vx += (ux * v + ax + sx - d.vx) * k; d.vz += (uz * v + az + sz - d.vz) * k;
  const n = clamp(Math.ceil(Math.hypot(d.vx, d.vz) * dt / 0.3), 1, 6); for (let i = 0; i < n; i++) { d.x += d.vx * dt / n; d.z += d.vz * dt / n; if (forts.length) fortResolve(d, 0.45 * d.scale, false); }
  resolveWorldColliders(d, 0.40 * d.scale, false);
  const g = Math.max(getHeight(d.x, d.z), WATER_Y - 0.95 * d.scale), fy = Math.max(g, templeFloor(d.x, d.z, d.y)); if (fy > g || d.y > g + 1) { d.fallV = d.y > fy + 0.6 ? (d.fallV || 0) + 21 * dt : 0; d.y = d.fallV ? Math.max(fy, d.y - d.fallV * dt) : d.y > fy ? fy : Math.min(fy, d.y + 10 * dt); } else { d.y = g; d.fallV = 0; }
  const cv = Math.hypot(d.vx, d.vz), want = face !== null && face !== undefined ? face : cv > 0.5 ? Math.atan2(d.vx, d.vz) : d.yaw, rate = d.kind === 15 && d.wf & 4 ? 2.3 : 6.5, df = _wrap((want - d.yaw) % 6.2832); d.yaw += clamp(df * Math.min(1, 9 * dt), -rate * dt, rate * dt); d.speed = Math.min(1.25, cv / 6.5); return dist;
}
let _covAt = -1;   // looking for cover costs time: when a squad arrives only one searches per step
const WAR_RUN = { 14: 6.0, 15: 5.8, 16: 5.4 };
const warHard = () => ({ EASY: 0, NORMAL: 1, HARD: 2 })[(NET.on && NET.diff) || PROG.difficulty] ?? 1;
const warTokens = () => 1 + warHard() + (wave > 4 ? 1 : 0);
const warBusy = (d, P) => dinos.reduce((n, o) => n + (o !== d && o.kind > 13 && o.kind !== 15 && o.state !== "DEAD" && o.tgtP === d.tgtP && (o.wm === "PEEK" || o.wm === "OPEN") ? 1 : 0), 0);
function warGo(d, m, t) { d.wm = m; d.wt = t || 0; d.ph = 0; d.pt = 0; }
function stepWarrior(d, dt, P, tgt, fw, mul, ear) {
  if (d.shHp === undefined) d.shHp = d.kind === 15 ? SHIELD_HP : 0; if (!d.wm) { warGo(d, "ADV"); d.mag = 3; d.covT = 0; d.hpWas = d.hp; }
  d.wt -= dt; d.pt += dt; d.glow = Math.max(0, (d.glow || 0) - dt * 3);
  const hard = d.stagger > 0 || d.shockT > 0 || d.react; if (hard) mul *= 0.3; const run = WAR_RUN[d.kind] * mul, dist = Math.hypot(P.x - d.x, P.z - d.z) || 0.01, faceP = Math.atan2(P.x - d.x, P.z - d.z);
  if (!(d.lookT > runTime)) { d.lookT = runTime + 0.2 + Math.random() * 0.08; d.see = dist < 60 && (d.wm === "HIDE" ? warSees(d, P, d.x, d.z, 0.80, 1.55) : warSees(d, P)); if (d.see) { d.seenT = runTime; d.lx = P.x; d.ly = P.y; d.lz = P.z; } }
  if (d.hpWas - d.hp > d.maxHp * 0.12) d.supT = runTime + 1.5; d.hpWas = d.hp + (d.hpWas - d.hp) * Math.exp(-dt * 1.5);
  const off = Math.abs(viewSide(P, d.x, d.z)) > SEEN; if (off && dist < 36 && (d.wm === "PEEK" || d.wm === "OPEN" || d.kind === 15 && dist < 12) && !(runTime - d.toldT < 8)) announce(d, P); d.ready = !off || runTime - d.toldT > 0.9;
  if (d.kind === 15) return stepShield(d, dt, P, tgt, fw, run, mul, dist, ear, hard);
  if (!d.fled && d.hp < d.maxHp * 0.35 && dist < 34) { d.fled = true; d.cov = null; const c = findCover(d, P, false, true); d.cov = c; warGo(d, "FLEE", 7); d.fx = d.x + (d.x - P.x) / dist * 22; d.fz = d.z + (d.z - P.z) / dist * 22; NET.sound(d, "hunt", d.kind); huntCall(d); }
  if (d.kind === 16) leaderCall(d, dist);
  if (dist < 2.7 && Math.abs(P.y - d.y) < 1.6 && d.atkCD <= 0 && !hard && d.ready) { d.atkAnim = 1; d.atkCD = 1.9; d.swT = 0.5; d.wf = 0; } if (warSwing(d, dt, P, 14, 2.5, ear)) return void warMove(d, dt, d.x, d.z, 0, faceP);
  // the target of the gun: the player, a turret in reach, or what stands in the way
  let T = P, open = d.see; if (!open && runTime - (d.seenT || -99) > 3) { const t = tgt && tgt.fort ? { x: tgt.x, y: tgt.y + 0.1, z: tgt.z, obj: tgt } : tgt === generator && generator ? { x: generator.x, y: generator.y, z: generator.z, obj: generator } : null, u = t || deployables.filter(p => p.active && p.type === 0 && Math.hypot(p.x - d.x, p.z - d.z) < 26).map(p => ({ x: p.x, y: p.y, z: p.z, obj: p }))[0]; if (u && Math.hypot(u.x - d.x, u.z - d.z) < 26) { T = u; if (!(d.tlT > runTime)) { d.tlT = runTime + 0.4; d.tl = warSees(d, u) || !!(tgt && tgt.fort); } open = d.tl; } }
  const lob = d.kind === 16, dT = Math.hypot(T.x - d.x, T.z - d.z) || 0.01, faceT = Math.atan2(T.x - d.x, T.z - d.z); if (lob && dT > 9 && dT < 40) open = true;
  const seek = flank => { if (d.covT > runTime) return false; _covAt = runTime; d.covT = runTime + 1.2 + Math.random() * 0.8; const c = findCover(d, P, flank); if (!c) return false; d.cov = c; warGo(d, "GO", 9); return true; };
  switch (d.wm) {
    case "ADV": { const wet = wade(d.x, d.z) > 0.6; d.wf = wet ? 2 : 0; d.aimP = 0;   // the gun stays dry
      if (dist < 34 && _covAt !== runTime && seek(d.side2 = Math.random() < 0.4) || dT < (lob ? 26 : 24) && open && !wet) { if (d.wm === "ADV") warGo(d, "OPEN", 3); return; }
      const g = fw && !fw.part ? fw : fw && fw.part && dT < 14 ? d : P; warMove(d, dt, g.x, g.z, run, null, P); break; }
    case "GO": { d.wf = 0; const c = d.cov; if (!c || d.wt < 0) { d.bad = c; d.cov = null; warGo(d, "ADV"); return; }
      const l = warMove(d, dt, c.x, c.z, run, Math.hypot(c.x - d.x, c.z - d.z) < 1.2 ? faceP : null); if (l < 0.55 || d.pt > 3 && l < 1.0) warGo(d, "HIDE", 0.5 + Math.random() * 1.0); break; }
    case "HIDE": { const c = d.cov; if (!c) { warGo(d, "ADV"); return; } d.wf = 1; if (d.mag <= 0) { d.mag = 3; d.rlE = runTime + 2.1; d.wt = Math.max(d.wt, 2.3); SFX.from(d).warLoad(ear); NET.sound(d, "warLoad", -1); } if (d.rlE > runTime) d.wf |= 8;
      warMove(d, dt, c.x, c.z, 1.6, faceP, null, true); if (d.supT > runTime) d.wt = Math.max(d.wt, 0.7);
      if (d.see && d.pt > 0.7 && d.wt > 0.15 && !(d.rlE > runTime)) { d.wt = 0.1; d.bare = (d.bare || 0) + 1; }   // found out: shoot or leave
      if (d.wt < 0) { if (dist > 38 || dist < 6.5 || d.bare > 1 || (d.blind || 0) > 1 || (d.salvo || 0) >= 2 + (d.id % 2)) { d.bare = d.blind = d.salvo = 0; d.covT = 0; if (!seek(dist < 38)) { d.cov = null; warGo(d, dist > 38 ? "ADV" : "OPEN", 3); } return; }
        if (warBusy(d, P) < warTokens() + (d.rally > runTime ? 1 : 0)) warGo(d, "PEEK", 5); else d.wt = 0.35; } break; }
    case "PEEK": case "OPEN": { const c = d.wm === "PEEK" ? d.cov : null, free = !c; if (!free && !d.cov) { warGo(d, "ADV"); return; } const wall = free && dist > 9 ? dinos.find(o => o.kind === 15 && o.state !== "DEAD" && o.shHp > 0 && Math.hypot(o.x - d.x, o.z - d.z) < 16 && Math.hypot(o.x - P.x, o.z - P.z) > 8 && Math.hypot(o.x - P.x, o.z - P.z) < dist + 6) : null; d.wf = 2 | (free && (d.ph > 0 || d.pt > 0.5) && !lob ? 1 : 0);
      if (d.supT > runTime && c && d.ph < 2 && d.pt > 0.2) { warGo(d, "HIDE", 1.2); return; }
      let gx = d.x, gz = d.z, sp = 0; if (c) { gx = c.px; gz = c.pz; sp = 2.6 * mul; } else if (d.ph === 0 || d.ph === 3) { if (wall) { const l = Math.hypot(wall.x - P.x, wall.z - P.z), ux = (wall.x - P.x) / l, uz = (wall.z - P.z) / l, s = d.id & 1 ? 1 : -1; gx = wall.x + ux * 1.9 - uz * s * 1.05; gz = wall.z + uz * 1.9 + ux * s * 1.05; sp = 3.4 * mul; } else if (dist < 7) { gx = d.x + (d.x - P.x) / dist * 4; gz = d.z + (d.z - P.z) / dist * 4; sp = 3.0 * mul; } else if (d.ph === 3) { const s = d.flankSign; gx = d.x + (P.z - d.z) / dist * 4 * s; gz = d.z - (P.x - d.x) / dist * 4 * s; sp = 3.2 * mul; } }
      const block = !lob && d.ph < 3 && warBlocked(d, T, dT); if (block && free && d.ph === 0) { const s = d.flankSign; gx = d.x + (P.z - d.z) / dist * 3 * s; gz = d.z - (P.x - d.x) / dist * 3 * s; sp = 2.8 * mul; }
      const l = warMove(d, dt, gx, gz, sp, faceT, null, true), y1 = warTop(d, d.wf & 1 ? 1.0 : 1.40), flat = Math.max(0.5, dT);
      if (lob) { const a = potArc(T, d, y1, dT); d.aimP = a ? Math.atan2(a[1], Math.hypot(a[0], a[2])) : 0.4; } else d.aimP = Math.atan2(T.y + (T.obj ? 0.8 : 1.1) - y1, flat);
      if (block && c && d.ph === 0 && d.pt > 0.6) { d.covT = 0; if (!seek(true)) warGo(d, "HIDE", 0.6); return; }   // his own people stand in the way: another place
      if (d.ph === 0) { if ((l < 0.35 || free) && open && !block && !hard && d.ready && Math.abs(_wrap((faceT - d.yaw) % 6.2832)) < 0.14) { d.ph = 1; d.pt = 0; SFX.from(d).warCharge(ear); NET.sound(d, "warCharge", -1); } else if (d.pt > (free ? 2.6 : 1.7)) { d.blind = (d.blind || 0) + 1; if (c) warGo(d, "HIDE", 0.8); else { d.covT = 0; if (!seek(true)) warGo(d, "ADV", 1); } } }
      else if (d.ph === 1) { d.glow = Math.min(1.6, d.pt / 0.7 * 1.6); if (hard) { warGo(d, c ? "HIDE" : "OPEN", c ? 1 : 3); return; } if (d.pt > (lob ? 0.95 : warHard() > 1 ? 0.62 : 0.75)) { d.ph = 2; d.pt = 0; d.burst = 0; d.held = 0; } }
      else if (d.ph === 2) { d.glow = 1.2; if (block && (d.held = (d.held || 0) + dt) < 0.6) d.pt -= dt; else if (block) { d.held = 0; if (!d.burst) { warGo(d, c ? "HIDE" : "ADV", 0.4); return; } d.burst = 3; } else if (d.pt > d.burst * 0.18) { d.burst++; if (lob) lobPot(d, T, dT); else shootBolt(d, T, dT, d.burst); } if (d.burst >= (lob ? 1 : 3)) { d.ph = 3; d.pt = 0; d.mag--; d.salvo = (d.salvo || 0) + 1; } }
      else if (d.pt > (free ? (lob ? 2.6 : 1.5) : lob ? 0.6 : 0.3)) { if (c) { warGo(d, "HIDE", (d.rally > runTime ? 0.5 : 0.9) + Math.random() * (lob ? 2.2 : 1.3)); } else { d.covT = Math.min(d.covT, runTime); d.flankSign *= Math.random() < 0.3 ? -1 : 1; if (d.mag <= 0) { d.mag = 3; } if (!seek(d.salvo > 1)) warGo(d, dT > 30 ? "ADV" : "OPEN", 3); } }
      break; }
    case "FLEE": { d.wf = 0; const c = d.cov, l = warMove(d, dt, c ? c.x : d.fx, c ? c.z : d.fz, run * 1.08, null); if (l < 0.6 || d.wt < 0) { if (c) { warGo(d, "HIDE", 3.2); d.mag = 0; } else warGo(d, "ADV"); } break; }
    default: warGo(d, "ADV");
  }
}
// nobody stands inside the player
function warApart(d, P) { const x = d.x - P.x, z = d.z - P.z, l = Math.hypot(x, z); if (l < 1.2 && l > 0.01 && Math.abs(d.y - P.y) < 1.6) { d.x = P.x + x / l * 1.2; d.z = P.z + z / l * 1.2; if (forts.length) fortResolve(d, 0.45 * d.scale, false); resolveWorldColliders(d, 0.40 * d.scale, false); } }
function warSwing(d, dt, P, dmg, reach, ear) {
  if (!(d.swT > 0)) return d.atkAnim > 0.2 && d.atkCD > 0.9 && d.kind !== 15; const t = d.swT; d.swT -= dt; if (t > 0.42 && d.swT <= 0.42) { SFX.from(d).warSwing(ear); NET.sound(d, "warSwing", -1); }
  if (d.swT <= 0) { d.swT = 0; const p = d.swP; d.swP = null; if (p) { if (forts.includes(p)) { const q = fortNear(p, d.x, d.z); if (Math.hypot(q[0] - d.x, q[1] - d.z) < 2.6) fortHit(p, 44, [q[0], d.y + 1.2, q[1]]); } else if (p.hp > 0) { p.hp -= 24; p.hitFlash = 1; spawnBurst(p.x, p.y + 1, p.z, 8, "spark", 5); } return true; }
    const dx = P.x - d.x, dz = P.z - d.z, l = Math.hypot(dx, dz) || 1; if (l < reach && Math.abs(P.y - d.y) < 1.8 && Math.abs(_wrap((Math.atan2(dx, dz) - d.yaw) % 6.2832)) < 1.0) NET.hurt(P, dmg, d.x, d.z, 0, dx / l * 6, dz / l * 6); }
  return true;
}
// a rifle burst: the first bolt goes where the player is, the others follow the way half-heartedly; running and distance make it miss
function shootBolt(d, T, dT, n) {
  const m = warMuzzle(d), V = 46, t = dT / V, mv = T.obj ? 0 : Math.hypot(T.vx || 0, T.vz || 0), ez = [1.35, 1, 0.85][warHard()], sp = (0.012 + mv * 0.0017 + (d.wm === "OPEN" ? 0.006 : 0)) * ez, lead = [0.35, 0.75, 1.0][n - 1] * t;
  const x = T.x + (T.vx || 0) * lead - m[0], y = T.y + (T.obj ? 0.8 : 1.12) - m[1], z = T.z + (T.vz || 0) * lead - m[2], l = Math.hypot(x, y, z) || 1, r = () => (Math.random() + Math.random() + Math.random() - 1.5) * 2 * sp; warFire(1, d, m, [(x / l + r()) * V, (y / l + r() * 0.7) * V, (z / l + r()) * V]);
}
// high throw of the fire pot: speed for a flight of 1.2 to 2 s
function potArc(T, d, y, dT) { const t = clamp(0.75 + dT * 0.038, 1.0, 2.1), k = T.obj ? 0 : 0.55; return [(T.x + (T.vx || 0) * t * k - d.x) / t, (T.y + 0.1 - y) / t + 4.9 * t, (T.z + (T.vz || 0) * t * k - d.z) / t]; }
function lobPot(d, T, dT) { const m = warMuzzle(d), v = potArc(T, { x: m[0], z: m[2] }, m[1], dT), s = 0.045; warFire(2, d, m, [v[0] * (1 + (Math.random() - 0.5) * s * 2), v[1], v[2] * (1 + (Math.random() - 0.5) * s * 2)]); }
// the leader drives his people on: for some seconds more of them shoot at once and hide for less time
function leaderCall(d, dist) {
  if (d.callT === undefined) d.callT = runTime + 6 + Math.random() * 4; if (runTime < d.callT || dist > 48 || d.wm === "PEEK" && d.ph > 0) return; const L = dinos.filter(o => o !== d && o.kind > 13 && o.state !== "DEAD" && Math.hypot(o.x - d.x, o.z - d.z) < 34); d.callT = runTime + 15; if (!L.length) return;
  for (const o of L) { o.rally = runTime + 7; o.covT = 0; } d.roarNow = 1; SFX.from(d).roar(Math.hypot(player.x - d.x, player.z - d.z), 16); NET.sound(d, "roar", 16);
}
// without him they lose heart
function leaderDown(d) { let n = 0; for (const o of dinos) if (o.kind > 13 && o.kind !== 16 && o.state !== "DEAD" && Math.hypot(o.x - d.x, o.z - d.z) < 40) { n++; o.rally = 0; if (o.kind === 14 && o.wm) { o.fled = false; o.hp = Math.min(o.hp, o.maxHp * 0.7); o.mag = 0; warGo(o, "HIDE", 2.5); if (!o.cov) warGo(o, "ADV"); } else o.stagger = Math.max(o.stagger, 1.0); } if (n) showMsg("ANFÜHRER GEFALLEN: SEINE KRIEGER ZÖGERN!", 3); }
function stepShield(d, dt, P, tgt, fw, run, mul, dist, ear, hard) {
  const wall = tgt && tgt.fort ? tgt : null, o = tgt && !tgt.fort && tgt.kind === undefined ? tgt : null; let gx = P.x, gz = P.z, R = 1.75; const whole = d.shHp > 0;
  if (wall) { const q = fortNear(wall, d.x, d.z); gx = q[0]; gz = q[1]; R = 1.35; } else if (o) { gx = o.x; gz = o.z; R = o === generator ? 2.6 : 1.6; } else if (fw) { gx = fw.x; gz = fw.z; R = 0; }
  const l = Math.hypot(gx - d.x, gz - d.z) || 0.01, face = Math.atan2(gx - d.x, gz - d.z), swing = d.swT > 0 || d.atkAnim > 0.05 && d.atkCD > 1.0; d.aimP = 0;
  const up = whole && !swing && !hard && dist < 30 && !(wall && dist > 9), rush = !wall && !o && dist < 6.5 && d.ready; d.wf = up ? 4 : 0;
  if (warSwing(d, dt, P, 22, 2.75, ear)) return void warMove(d, dt, l > R ? gx : d.x, l > R ? gz : d.z, 1.2 * mul, face, null, true);
  if (l < R + 0.55 && R && d.atkCD <= 0 && !hard && d.ready && (wall || o || Math.abs(P.y - d.y) < 1.6)) { d.atkAnim = 1; d.atkCD = 1.9; d.swT = 0.5; d.swP = wall || o; return; }
  warMove(d, dt, l > R ? gx : d.x, l > R ? gz : d.z, l > R ? (rush ? 5.0 * mul : up && d.see ? 2.9 * mul : whole ? run : run * 1.12) : 0, up || l < 3 ? face : null, wall || o ? null : P, l <= R);
}
// guests only see what the host has thought: flags, pitch and shield come with the snapshot
const warBits = d => (d.wf | 0) | (d.glow > 0.3 ? 16 : 0) | Math.round((clamp(d.aimP || 0, -0.9, 0.9) + 0.9) * 20) << 5 | Math.ceil(clamp((d.shHp || 0) / SHIELD_HP, 0, 1) * 15) << 11 | (d.swT > 0 ? 32768 : 0);
function warRead(d, a) { d.wf = a & 15; if (a & 16) d.glow = Math.min(1.6, (d.glow || 0) + 0.25); else d.glow = Math.max(0, (d.glow || 0) - 0.3); d.aimP = (a >> 5 & 63) / 20 - 0.9; const s = (a >> 11 & 15) / 15 * SHIELD_HP; if (d.shHp > 0 && s <= 0) shieldBreak(d); d.shHp = s; }

// ---- Who comes when ----
// a squad for this wave, or null: riflemen first, then shields, later a leader
function warSquad(w) {
  if (NET.vs) return null; const n = curMissionIdx, f = n === FORT_MIS, k = f ? w : w - (n === 0 || n === 4 ? 1 : 0); if (k < 1 || w % 5 === 0 && !f) return null;
  const r = k === 1 && n && n !== 3 && warHard() ? 3 : Math.min(5, 2 + Math.floor((k - 1) / 2)), s = k >= 2 ? Math.min(3, Math.floor(k / 2)) : n === 3 ? 1 : 0, a = k >= 3 && (f || k % 2 === 1) ? 1 : 0, more = Math.min(3, NET.count() - 1); return [...Array(a).fill(16), ...Array(s).fill(15), ...Array(r + more).fill(14)];
}
function spawnSquad(list, near, far) {
  const s = findSpawnSpot(near || 58, far || 82, false); let left = 0;
  list.forEach((k, i) => { let x = s[0], z = s[1]; for (let t = 0; t < 12; t++) { const a = i * 2.4 + t * 0.7, r = 1.3 + Math.sqrt(i) * 1.5 + t * 0.4, X = s[0] + Math.cos(a) * r, Z = s[1] + Math.sin(a) * r; if (getHeight(X, Z) > WATER_Y - 0.2 && fortFree(X, Z) && Math.hypot(X, Z) < PLAY_RADIUS - 3) { x = X; z = Z; break; } } spawnDino(k, x, z); left++; });
  return left;
}
