// ---- cloth and braid that swing (bones sw_*, tools/dinos/schwung.py) ----
// Every panel first goes where its old bones put it (base). Its lower edge is a weight on a soft spring in the world: it stays behind when the body
// starts, turns, jumps or stops, is blown by running and wind, falls towards where it hangs on someone standing upright when the body leans or lies, never goes into the body (n: outwards) nor into the ground.
// hz: how fast it swings back, air: how much running and wind move it, lim: how far (rad), d: how soon it is calm, g: how much it turns to plumb, fl: how much it flutters
const SWAY = {
  skirt: { hz: 1.5, air: 0.8, lim: 0.85, d: 0.60, g: 0.25, fl: 0.8 }, scale: { hz: 2.3, air: 0.35, lim: 0.45, d: 0.90, g: 0.25, fl: 0.2 }, coat: { hz: 1.7, air: 0.5, lim: 0.6, d: 0.85, g: 0.25, fl: 0.35 },
  cape: { hz: 1.2, air: 0.55, lim: 1.0, d: 0.45, g: 0.45, fl: 1.4 }, shawl: { hz: 1.9, air: 0.9, lim: 0.5, d: 0.60, g: 0.2, fl: 0.8 }, tailc: { hz: 1.3, air: 1.0, lim: 0.75, d: 0.50, g: 0.6, fl: 0.9 },
  braid: { hz: 1.35, air: 0.5, lim: 0.65, d: 0.70, g: 0.7, fl: 0.3 }, band: { hz: 1.9, air: 1.8, lim: 1.2, d: 0.65, g: 0.6, fl: 1.5 }
};
const SW_STEP = 1 / 90, _swB = new Float64Array(12), _swI = new Float64Array(9);
function sway(d, A, K, dt) {
  const M = A.M, T = dinoMatrix(d, _wm), S2 = 1 / (T[0]*T[0] + T[1]*T[1] + T[2]*T[2]), z = K.size; if (!A.sw_ || A.sw_.K !== K) A.sw_ = { K, t: Math.random() * 9, L: K.sway.map(() => ({ e: [0,0,0], v: [0,0,0], r: null })) };
  const W = A.sw_, n = dt > 0 ? Math.min(8, Math.ceil(Math.min(dt, 0.09) / SW_STEP)) : 0, h = n ? Math.min(dt, 0.09) / n : 0; W.t += dt;
  const calm = state === "DRESS" ? 0.15 : 1, gust = (0.55 + 0.45 * Math.sin(W.t * 0.9 + d.x * 0.05) * Math.sin(W.t * 0.37 + d.z * 0.05)) * ENV.windStrength ** 2.6 * calm, wx = 1.1 * gust, wz = 0.5 * gust, floor = (d.rider || d.p.onGround === false ? -1e9 : d.y + 0.015);
  const storm = 1 + Math.max(0, ENV.windStrength - 1) * calm;
  for (let s = 0; s < K.sway.length; s++) {
    const D = K.sway[s], Q = SWAY[D.k] || SWAY.skirt, B = _swB, o = D.b * 12, pv = K.piv[D.b], st = W.L[s]; B.fill(0); for (const [b, w] of D.base) for (let k = 0; k < 12; k++) B[k] += M[b*12+k] * w;
    const at = (q, t) => [0,1,2].map(k => B[k*4]*q[0]*z + B[k*4+1]*q[1]*z + B[k*4+2]*q[2]*z + (t ? B[k*4+3] : 0)), world = (q, t) => [0,1,2].map(k => T[k]*q[0] + T[4+k]*q[1] + T[8+k]*q[2] + (t ? T[12+k] : 0));
    const p = [0,1,2].map(k => B[k*4]*pv[0] + B[k*4+1]*pv[1] + B[k*4+2]*pv[2] + B[k*4+3]), r = at(D.tip, 1), P = world(p, 1), R = world(r, 1), N = v3.un(world(at(D.n, 0), 0)), side = [0, 2].filter(k => D.n[k]).map(k => v3.un(world(at([0,1,2].map(i => i === k ? Math.sign(D.n[k]) : 0), 0), 0))), a = v3.sub(R, P), len = Math.hypot(...a) || 1e-3, { e, v } = st;
    const hang = world([0,1,2].map(k => D.tip[k] * z - pv[k]), 0), sag = [0,1,2].map(k => (hang[k] - a[k]) * Q.g), far = !(st.r && Math.hypot(...v3.sub(R, st.r)) <= Math.max(1.2, dt * 45)), vr = n && !far ? v3.sub(R, st.r).map(q => q / dt) : [0,0,0];   // a jump in place (new round, mounting) shakes nothing
    const w0 = 6.283 * Q.hz, kk = w0 * w0, cc = w0 * 2 * Q.d, cape = D.k === "cape", lift = D.n[0] && D.n[2] ? (D.k === "scale" ? 0.12 : 0.22) * Math.max(0, Math.hypot(...v3.sub(hang, a)) - 0.15 * len) : 0, out = -0.02 * len, lim = 2 * Math.sin(Q.lim / 2) * len, wd = [wx, 0, wz].map((q, k) => (q - vr[k]) * (k === 1 ? 0.6 : 1)), sp = Math.hypot(...wd), off = cape ? 0.10 * len * Math.min(1, Math.max(sp, Math.hypot(...v)) / 3) : 0, blow = Q.air * (cape && d.rider && d.rider.kind !== 17 ? 0.28 : 1) * 2 / (1 + sp / 12), ph = D.base[0][0] >= K.sway[0].b ? 1.6 + s * 0.9 : s * 0.5;
    if (far || !st.r) { e[0] = e[1] = e[2] = v[0] = v[1] = v[2] = 0; }
    const Y = cape ? v3.un(v3.cr(N, [0, 1, 0])) : null; if (cape) { const c = v3.dot(wd, Y) * 0.4; for (let k = 0; k < 3; k++) wd[k] -= Y[k] * c; }   // it is held at both shoulders, sideways it gives less
    // a raised thigh pushes its panel off (lift)
    // e: lower edge against its place, v: speed of e. Seen from there the edge feels the acceleration of its place through the wind of the way: -(vr - wind)
    if (n && !far) { const w = 1 - Math.exp(-dt * 13), o = st.vr || vr, f = o.map((q, k) => lerp(q, vr[k], w)); for (let k = 0; k < 3; k++) v[k] -= clamp(f[k] - o[k], -2.5, 2.5) * 0.8; st.vr = f; } else if (far) st.vr = null;   // evened out: team mates arrive in small steps
    for (let i = 0; i < n; i++) {
      // wind only pushes across the cloth: the more it lies in the wind, the less it is lifted. The ripple runs down from the upper to the lower part, each step adds to it
      const t = W.t - dt + (i + 1) * h, f = v3.un(v3.add(a, e)), al = v3.dot(wd, f), l0 = Math.hypot(...e) / lim, soft = kk * (1 + 20 * Math.max(0, l0 - 0.6) ** 2), fl = kk * len * 0.11 * Q.fl * storm * (Math.min(1, sp / 6) * (0.6 * Math.sin(t * w0 * 1.3 - ph) + 0.4 * Math.sin(t * w0 * 2.35 - ph * 1.7)) + 0.35 * A.run * Math.sin(A.gait * 12.566 - ph));
      for (let k = 0; k < 3; k++) { v[k] += h * (kk * sag[k] - soft * e[k] - cc * v[k] + blow * (wd[k] - f[k] * al) + N[k] * fl); e[k] += h * v[k]; }
for (let j = 0; j < side.length; j++) { const X = side[j], c = v3.dot(e, X), least = out + off + lift * (side.length > 1 && j === 0 ? 0.25 : 1); if (c < least) { const u = v3.dot(v, X); for (let k = 0; k < 3; k++) { e[k] += X[k] * (least - c) * 0.6; if (u < 0) v[k] -= X[k] * u; v[k] *= 1 - 5 * h; } } }   // a front panel stays before its thigh and beside it; lying against the body it rubs
      if (cape) { const c = v3.dot(e, Y), m = 0.38 * len; if (Math.abs(c) > m) { const u = v3.dot(v, Y) * 0.5, r = c - Math.sign(c) * m; for (let k = 0; k < 3; k++) { e[k] -= Y[k] * r; v[k] -= Y[k] * u; } } }
      const l = Math.hypot(...e), top = lim * 1.1; if (l > top) { const u = v3.dot(v, e) / (l * l); for (let k = 0; k < 3; k++) { if (u > 0) v[k] -= e[k] * u; e[k] *= top / l; } }
      if (R[1] + e[1] < floor && R[1] >= floor) { e[1] = floor - R[1]; v[1] = Math.max(0, v[1]); }
    }
    if (n || !st.r) st.r = R;
    // the turn that carries the panel from its old direction to the edge, in the space of the body
    const f = v3.add(a, e), x = [0,1,2].map(k => (T[k*4]*f[0] + T[k*4+1]*f[1] + T[k*4+2]*f[2]) * S2), q0 = v3.un(v3.sub(r, p)), q1 = v3.un(x), cr = v3.cr(q0, q1), co = v3.dot(q0, q1), j = 1 / Math.max(0.05, 1 + co), I = _swI;
    I[0] = co + cr[0]*cr[0]*j; I[1] = cr[0]*cr[1]*j - cr[2]; I[2] = cr[0]*cr[2]*j + cr[1]; I[3] = cr[1]*cr[0]*j + cr[2]; I[4] = co + cr[1]*cr[1]*j; I[5] = cr[1]*cr[2]*j - cr[0]; I[6] = cr[2]*cr[0]*j - cr[1]; I[7] = cr[2]*cr[1]*j + cr[0]; I[8] = co + cr[2]*cr[2]*j;
    for (let i = 0; i < 3; i++) { for (let k = 0; k < 4; k++) M[o+i*4+k] = I[i*3]*B[k] + I[i*3+1]*B[4+k] + I[i*3+2]*B[8+k]; M[o+i*4+3] += p[i] - (I[i*3]*p[0] + I[i*3+1]*p[1] + I[i*3+2]*p[2]); }
  }
}
