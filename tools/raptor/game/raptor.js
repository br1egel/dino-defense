// ============================================================================
// 12b. RAPTOR FROM BLENDER (tools/raptor): mesh, painted hide, skeleton and clips from assets/raptor.js
//      Replaces the computed raptor once loaded. The springs, wounds and ragdolls act on top of the skeleton.
// ============================================================================
function loadRaptorModel() {
  if (!isWebGL2 || GFX.texSize < 512 || /[?&]raptor=alt/.test(location.search)) return;
  const el = document.createElement("script"); el.src = "assets/raptor.js";
  el.onload = async () => {
    try {
      const R = window.TK_RAPTOR; window.TK_RAPTOR = null;
      const raw = (b, T) => new T(Uint8Array.from(atob(b), c => c.charCodeAt(0)).buffer), S = GFX.texSize >= 1024 ? 2048 : 1024;
      const px = async u => { const im = new Image(); im.src = u; await im.decode(); const c = document.createElement("canvas"); c.width = c.height = S; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0, S, S); return x.getImageData(0, 0, S, S).data; };
      const [alb, nrm, rgh] = await Promise.all([px(R.alb), px(R.nrm), px(R.rgh)]);
      for (let i = 3; i < nrm.length; i += 4) nrm[i] = rgh[i-3];
      const p = raw(R.p, Uint16Array), u = raw(R.u, Uint16Array), m = raw(R.m, Int8Array), a = raw(R.a, Uint8Array), ix = raw(R.i, Uint16Array), bi = raw(R.bi, Uint8Array), bw = raw(R.bw, Uint8Array), mb = createMeshBuilder(true), D = mb.data;
      const pos = new Float32Array(R.n * 3); for (let i = 0; i < pos.length; i++) pos[i] = R.lo[i%3] + p[i] / 65535 * (R.hi[i%3] - R.lo[i%3]);
      for (const i of ix) D.push(pos[i*3], pos[i*3+1], pos[i*3+2], m[i*3] / 127, m[i*3+1] / 127, m[i*3+2] / 127, u[i*2] / 65535, 1 - u[i*2+1] / 65535, 1, 1, 1, a[i] / 50);
      if (contextLost) return;
      const clips = {}; for (const k in R.clips) { const c = R.clips[k]; clips[k] = { n: c.n, q: Float32Array.from(raw(c.q, Int16Array), v => v / 32767), l: c.l }; }
      const mesh = buildRig(mb.upload(), D, 1, false), grid = new Map();
      for (let i = 0; i < R.n; i++) { const k = skinCell(pos[i*3], pos[i*3+1], pos[i*3+2]); let g = grid.get(k); if (!g) grid.set(k, g = []); g.push(i); }
      mesh.skin = { par: R.par, piv: R.piv, bones: R.bones, clips, cyc: R.cyc, pos, bi, bw, grid, memo: new Map(), upper: R.bones.map(b => /^(hips|thigh|shin|foot|toe)/.test(b) ? 0 : 1), twin: R.bones.map(b => Math.max(0, R.bones.indexOf(/[.]L$/.test(b) ? b.slice(0, -1) + "R" : /[.]R$/.test(b) ? b.slice(0, -1) + "L" : b))), limp: R.bones.map(b => /^upperarm/.test(b) ? 0.75 : /^forearm/.test(b) ? 0.45 : /^head/.test(b) ? 0.30 : 0), curl: R.bones.map(b => /^neck/.test(b) ? -0.15 : /^tail/.test(b) ? -0.075 : /^jaw/.test(b) ? 0.10 : /^toe[34]/.test(b) ? 0.5 : /^forearm/.test(b) ? 0.5 : 0), legs: R.bones.map(b => /^(thigh|shin|foot|toe)/.test(b) ? 1 : 0), nb: R.par.length };
      const attach = (o, list) => { const b = new Uint8Array(list.length * 8); list.forEach((v, i) => { for (let k = 0; k < 4; k++) { b[i*8+k] = bi[v*4+k]; b[i*8+4+k] = bw[v*4+k]; } }); o.sbuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, o.sbuf); gl.bufferData(gl.ARRAY_BUFFER, b, gl.STATIC_DRAW); };
      attach(mesh, Array.from(ix));
      for (const c of mesh.rig.cap) if (c && c.data) { const l = []; for (let i = 0; i < c.data.length; i += 12) l.push(skinVertex(mesh.skin, [c.data[i], c.data[i+1], c.data[i+2]])); attach(c, l); }
      mesh.baked = { alb: uploadTexSRGB(new Uint8Array(alb.buffer), S), norm: uploadTexRGBA(new Uint8Array(nrm.buffer), S) }; raptorMesh = mesh;
    } catch (e) { console.warn("Raptor-Modell nicht geladen, das berechnete Modell bleibt aktiv:", e); }
  };
  document.head.appendChild(el);
}
// Nearest model vertex to a rest-pose point: it says which bones carry the point
const SKC = 0.08, skinCell = (x, y, z) => (Math.floor(x / SKC) + 64) * 65536 + (Math.floor(y / SKC) + 64) * 256 + Math.floor(z / SKC) + 64;
function skinVertex(K, p) {
  const key = (Math.round(p[0] * 500) + 1024) * 16777216 + (Math.round(p[1] * 500) + 1024) * 4096 + Math.round(p[2] * 500) + 2048, hit = K.memo.get(key); if (hit !== undefined) return hit;
  let best = 1e9, bi = 0; const P = K.pos, test = i => { const x = P[i*3]-p[0], y = P[i*3+1]-p[1], z = P[i*3+2]-p[2], q = x*x + y*y + z*z; if (q < best) { best = q; bi = i; } };
  for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) { const g = K.grid.get(skinCell(p[0] + a*SKC, p[1] + b*SKC, p[2] + c*SKC)); if (g) g.forEach(test); }
  if (best > SKC * SKC) for (let i = 0; i < K.pos.length / 3; i++) test(i);
  if (K.memo.size > 20000) K.memo.clear(); K.memo.set(key, bi); return bi;
}
const _qa = new Float32Array(4), _qb = new Float32Array(4), _bl = [0, 0, 0], _GQ = new Float32Array(64 * 4), _GP = new Float32Array(64 * 3);
function clipQ(c, t, loop, b, out) { // t 0..1
  const f = (loop ? t - Math.floor(t) : clamp(t, 0, 1)) * (c.n - 1), i = Math.min(c.n - 2, Math.floor(f)), k = f - i, o = (i * (c.q.length / c.n / 4) + b) * 4, o2 = o + c.q.length / c.n, s = c.q[o]*c.q[o2] + c.q[o+1]*c.q[o2+1] + c.q[o+2]*c.q[o2+2] + c.q[o+3]*c.q[o2+3] < 0 ? -1 : 1;
  for (let j = 0; j < 4; j++) out[j] = c.q[o+j] * (1 - k) + c.q[o2+j] * k * s;
}
const mixQ = (a, b, w) => { const s = a[0]*b[0] + a[1]*b[1] + a[2]*b[2] + a[3]*b[3] < 0 ? -w : w; for (let j = 0; j < 4; j++) a[j] = a[j] * (1 - w) + b[j] * s; };
const clipL = (c, t, loop, k) => { const f = (loop ? t - Math.floor(t) : clamp(t, 0, 1)) * (c.n - 1), i = Math.min(c.n - 2, Math.floor(f)); return lerp(c.l[i*3+k], c.l[i*3+3+k], f - i); };
// Advance the clips of one animal and build its bone matrices (three rows per bone)
function stepSkin(d, dt) {
  const K = getDinoMeshAndProps(d).mesh.skin; if (!K) return null;
  const A = d.anim || (d.anim = { M: new Float32Array(K.nb * 12), gait: Math.random(), idle: Math.random(), run: 0, bite: 9, biteW: 0, roar: 9, roarW: 0, atk: 0, hit: 9, hitW: 0, stg: 0 }), C = K.clips, v = Math.max(Math.hypot(d.vx, d.vz), d.speed * 6.5), dead = d.state === "DEAD", fast = d.kind === 4 ? 1.5 : 1;
  if (!dead) {
    const go = Math.hypot(d.vx, d.vz) < 1.2 && A.hit < 0.8 ? 0 : clamp(v / (2.6 * Math.sqrt(d.scale)), 0, 1); A.run = lerp(A.run, go, 1 - Math.exp(-dt * (A.hit < 0.8 ? 22 : 9))); A.gait += dt * Math.min(4.2, v / (K.cyc * d.scale * Math.max(A.run, 0.35))); A.idle += dt / 4;
    if (d.atkAnim > A.atk + 0.3) { A.bite = 0.15; A.roar = 9; } A.atk = d.atkAnim;
    if (d.roarNow) { d.roarNow = 0; if (A.bite > 1) A.roar = 0.08; }
    if (d.stagger > A.stg + 0.05 && A.hit > 0.45) { A.hit = d.react && d.react.k > 1 ? 9 : 0; A.bite = 9; A.side = d.leanV[0] < 0; } A.stg = d.stagger;
    A.hit += dt * fast / 0.72; A.hitW = lerp(A.hitW, A.hit < 0.88 ? 1 : 0, 1 - Math.exp(-dt * (A.hit < 0.88 ? 40 : 10)));
    A.bite += dt * fast / 0.87; A.roar += dt * fast / 2; if (d.react || d.stagger > 0) A.roar = Math.max(A.roar, 0.8);
    A.biteW = lerp(A.biteW, A.bite < 0.86 ? 1 : 0, 1 - Math.exp(-dt * (A.bite < 0.86 ? 26 : 9))); A.roarW = lerp(A.roarW, A.roar < 0.82 ? 1 : 0, 1 - Math.exp(-dt * 9));
  }
  const live = 1 - d.dieAnim, M = A.M, w = A.run, legs = 1 - w, q = _qa, b = _qb;
  for (let k = 0; k < 3; k++) { let l = lerp(clipL(C.idle, A.idle, true, k), clipL(C.run, A.gait, true, k), w); l = lerp(l, clipL(C.roar, A.roar, false, k), A.roarW * legs); l = lerp(l, clipL(C.bite, A.bite, false, k), A.biteW * legs); _bl[k] = lerp(l, clipL(C.hit, A.hit, false, k) * (A.side && k === 0 ? -1 : 1), A.hitW * legs) * live; }
  for (let i = 0; i < K.nb; i++) {
    const m = K.upper[i] ? 1 : legs; clipQ(C.idle, A.idle, true, i, q); if (w > 0.002) { clipQ(C.run, A.gait, true, i, b); mixQ(q, b, w); }
    if (A.roarW * m > 0.002) { clipQ(C.roar, A.roar, false, i, b); mixQ(q, b, A.roarW * m); } if (A.biteW * m > 0.002) { clipQ(C.bite, A.bite, false, i, b); mixQ(q, b, A.biteW * m); } if (A.hitW * m > 0.002) { clipQ(C.hit, A.hit, false, A.side ? K.twin[i] : i, b); if (A.side) { b[1] = -b[1]; b[2] = -b[2]; } mixQ(q, b, A.hitW * m * (K.upper[i] ? 1 - 0.3 * w : 1)); }
    if (live < 1) { b[0] = b[1] = b[2] = 0; b[3] = 1;   // lying: arms hang, neck and tail curve
      if (K.limp[i] && d.rag) { const a = -K.limp[i] * d.rag.M[1] / d.rag.scale / 2; b[2] = Math.sin(a); b[3] = Math.cos(a); } if (K.curl[i]) { const a = K.curl[i] / 2, S = Math.sin(a), c = Math.cos(a); b[0] = S * b[3]; b[1] = -S * b[2]; b[2] *= c; b[3] *= c; } mixQ(q, b, K.legs[i] ? Math.min(1, d.dieAnim * 4) : 1 - live); }   // limp legs follow the ragdoll alone
    const n = 1 / (Math.hypot(q[0], q[1], q[2], q[3]) || 1), x = q[0]*n, y = q[1]*n, z = q[2]*n, s = q[3]*n, r = K.par[i], h = K.piv[i], G = _GQ, P = _GP; let X = x, Y = y, Z = z, W = s;
    if (r < 0) for (let k = 0; k < 3; k++) P[i*3+k] = h[k] + _bl[k];
    else {
      const a = G[r*4], c = G[r*4+1], e = G[r*4+2], g = G[r*4+3]; X = g*x + a*s + c*z - e*y; Y = g*y - a*z + c*s + e*x; Z = g*z + a*y - c*x + e*s; W = g*s - a*x - c*y - e*z;
      const o = r * 12, H = K.piv[r], u = h[0]-H[0], v2 = h[1]-H[1], t = h[2]-H[2]; for (let k = 0; k < 3; k++) P[i*3+k] = P[r*3+k] + M[o+k*4]*u + M[o+k*4+1]*v2 + M[o+k*4+2]*t;
    }
    G[i*4] = X; G[i*4+1] = Y; G[i*4+2] = Z; G[i*4+3] = W; const o = i * 12;
    M[o] = 1-2*(Y*Y+Z*Z); M[o+1] = 2*(X*Y-Z*W); M[o+2] = 2*(X*Z+Y*W); M[o+4] = 2*(X*Y+Z*W); M[o+5] = 1-2*(X*X+Z*Z); M[o+6] = 2*(Y*Z-X*W); M[o+8] = 2*(X*Z-Y*W); M[o+9] = 2*(Y*Z+X*W); M[o+10] = 1-2*(X*X+Y*Y);
    for (let k = 0; k < 3; k++) M[o+k*4+3] = P[i*3+k] - (M[o+k*4]*h[0] + M[o+k*4+1]*h[1] + M[o+k*4+2]*h[2]);
  }
  return A;
}
const skinOf = d => d.isGib ? null : (d.anim || stepSkin(d, 0));
// CPU twin of the skinned vertex shader. ref: the skin point that carries the asked point (for arrow shafts)
function poseSkinned(d, dp, rest, e, ref) {
  const K = dp.mesh.skin, M = skinOf(d).M, H = dp.hipY, P = d.pose, q = Math.floor(e + 0.5), w = clamp(1 - (q - e) / 0.45, 0, 1), i = skinVertex(K, ref || rest); let r = rest;
  if (q === 2 || q === 3) { const kn = legBend(d, q)[1]; if (kn) { const kw = 1 - smoothstep(H * 0.46, H * 0.70, r[1]); r = _mixv(r, _piv(r, [0, H * 0.60, H * 0.15], v => _rx(v, kn * kw)), w); } }
  let p = [0, 0, 0]; for (let k = 0; k < 4; k++) { const g = K.bw[i*4+k] / 255; if (!g) continue; const o = K.bi[i*4+k] * 12; for (let c = 0; c < 3; c++) p[c] += g * (M[o+c*4]*r[0] + M[o+c*4+1]*r[1] + M[o+c*4+2]*r[2] + M[o+c*4+3]); }
  if (q === 1) p = _mixv(p, _piv(p, [0, dp.neckY, dp.neckZ], v => _ry(_rx(v, P[0]), P[1])), w);
  else if (q === 2 || q === 3) p = _mixv(p, _piv(p, [(q === 2 ? -1 : 1) * dp.hipX * 0.8, H, -0.06], v => _rz(_rx(v, (q === 2 ? P[4] : P[5]) + legBend(d, q)[0]), q === 2 ? P[6] : P[7])), w);
  else if (q === 4) { const k = Math.min(1, clamp((-rest[2] - 0.45 * H) / (2.3 * H), 0, 1) * 1.6); p = _piv(p, [0, H * 1.05, -0.45 * H], v => _ry(_rx(v, P[2] * k), P[3] * k)); }
  return p;
}
function bindCreature(m) { setAttribMask(m.sbuf ? 0b1111111 : 0b11111); bindMesh(m); if (m.sbuf) { gl.bindBuffer(gl.ARRAY_BUFFER, m.sbuf); gl.vertexAttribPointer(5, 4, gl.UNSIGNED_BYTE, false, 8, 0); gl.vertexAttribPointer(6, 4, gl.UNSIGNED_BYTE, true, 8, 4); } }
// The skeleton replaces the shader's own run cycle, so that one is switched off
function setSkin(U, d) { const A = getDinoMeshAndProps(d).mesh.skin && skinOf(d); gl.uniform1f(U.uSkin, A ? 1 : 0); if (!A) return; gl.uniform4fv(U.uBones, A.M); gl.uniform1f(U.uSpeed, 0); gl.uniform1f(U.uAttack, 0); gl.uniform1f(U.uDie, 1); }


// Roll a falling body about its long axis towards a tilt th away from the shot; inside lo..hi (radians) it is left alone
// the side is chosen once: a shot along the body axis must not make it change its mind halfway
function rollBody(R, th, k, lo, hi) {
  const [f, , u] = _basis(R.pt[0], R.pt[1], R.pt[2], R.pt[3]), h = Math.hypot(f[0], f[2]); if (h < 0.3) return;
  const sg = R.roll || (R.roll = -f[2] * R.away[0] + f[0] * R.away[1] >= 0 ? 1 : -1), sx = -f[2] / h * sg, sz = f[0] / h * sg, now = Math.atan2(u[0]*sx + u[2]*sz, u[1]); if (lo !== undefined && Math.abs(now) > lo && Math.abs(now) < hi) return;
  // turning about f by a positive angle moves "up" towards f x up = (-f2, 0, f0), which is (sx, sz) for sg = 1
  const a = sg * clamp(_wrap((lo !== undefined && now < 0 ? -th : th) - now), -1.2, 1.2) * k, c = Math.cos(a), s = Math.sin(a), o = R.pt[1];
  const turn = p => { const x = p[0]-o[0], y = p[1]-o[1], z = p[2]-o[2], d = (f[0]*x + f[1]*y + f[2]*z) * (1 - c); p[0] = o[0] + x*c + (f[1]*z - f[2]*y)*s + f[0]*d; p[1] = o[1] + y*c + (f[2]*x - f[0]*z)*s + f[1]*d; p[2] = o[2] + z*c + (f[0]*y - f[1]*x)*s + f[2]*d; };
  for (const i of [2, 3, 4]) { const p = R.pt[i], v = [p[0]-R.old[i][0], p[1]-R.old[i][1], p[2]-R.old[i][2]]; turn(p); for (let n = 0; n < 3; n++) R.old[i][n] = p[n] - v[n] * 0.96; }
}
