// ============================================================================
// 12c. GIANTS (tools/dinos): 8 Triceratops, 9 Brachiosaurus. Models come from assets/trike.js and assets/brachio.js,
//      computed stand-ins take over on Low, with WebGL1 or when a file is missing.
// ============================================================================
const GIANT_FILE = { 8: "trike", 9: "brachio" }, giantMesh = {}, giantLoad = {};
function buildTrikeMesh() {
  const mb = createMeshBuilder(true), raw = [], b = (a, c, ra, rb, part, k, fx) => raw.push([...a, ...c, ra, rb, part, k, fx]);
  b([0,0.90,-0.55],[0,0.88,0], 0.30, 0.36, 0, 0.1, 1.12); b([0,0.88,0],[0,0.80,0.50], 0.36, 0.28, 0, 0.1, 1.12);
  b([0,0.82,0.62],[0,0.84,0.86], 0.24, 0.19, 1, 0.1); b([0,0.80,0.95],[0,0.62,1.38], 0.165, 0.080, 1, 0.06); b([0,0.62,1.38],[0,0.46,1.57], 0.080, 0.028, 1, 0.03, 0.8); b([0,0.62,1.02],[0,0.48,1.44], 0.10, 0.035, 1, 0.03);
  for (let i = 0; i < 9; i++) { const a = i * 0.235; b([0,0.90,0.88],[Math.sin(a)*0.40, 0.90 + Math.cos(a)*0.42, 0.62], 0.055, 0.075, 1, 0.07); }
  b([0.28,0.70,0.48],[0.35,0.38,0.42], 0.15, 0.095, 3, 0.08); b([0.35,0.38,0.42],[0.34,0.07,0.49], 0.092, 0.105, 3, 0.04);
  b([0.20,0.78,-0.45],[0.29,0.44,-0.32], 0.21, 0.12, 3, 0.10); b([0.29,0.44,-0.32],[0.29,0.07,-0.42], 0.105, 0.115, 3, 0.04);
  b([0,0.84,-0.72],[0,0.70,-1.22], 0.25, 0.12, 4, 0.12); b([0,0.70,-1.22],[0,0.55,-1.94], 0.12, 0.015, 4, 0.05);
  const hide = hideColor([0.070,0.066,0.058], [0.125,0.108,0.086], [0.23,0.19,0.14], [0.14,0.062,0.034], 0.8, 0.9, 0.5);
  sculptDino(mb, raw, 0.030 * DINO_Q, (x, y, z, n, part, ao) => part === 1 && y - 0.6 * (z - 0.9) > 1.02 ? [0.30 * ao, 0.115 * ao, 0.038 * ao] : hide(x, y, z, n, part, ao), { scale: 0.7, legTop: 0.74, legFull: 0.50, neck0: 0.52, neck1: 0.72, neckY: 0.82 });
  const horn = [0.17,0.14,0.10], tip = [0.46,0.40,0.29];
  for (const s of [-1, 1]) {
    mb.addSplineTube([[s*0.10,0.92,1.04],[s*0.17,1.08,1.24],[s*0.22,1.24,1.60]], [0.060,0.042,0.004], 9, horn, tip, 1, true);
    mb.addEllipsoid(s*0.142, 0.80, 1.06, 0.018, 0.020, 0.022, 8, 10, [0.80,0.42,0.10], [0.80,0.42,0.10], 1);
  }
  mb.addSplineTube([[0,0.70,1.32],[0,0.80,1.38],[0,0.92,1.41]], [0.045,0.028,0.004], 8, horn, tip, 1, true);
  return buildRig(mb.upload(), mb.data, 0.82, false);
}
function buildBrachioMesh() {
  const mb = createMeshBuilder(true), raw = [], b = (a, c, ra, rb, part, k, fx) => raw.push([...a, ...c, ra, rb, part, k, fx]);
  b([0,0.88,-0.50],[0,0.94,0], 0.22, 0.29, 0, 0.1); b([0,0.94,0],[0,1.09,0.38], 0.29, 0.25, 0, 0.1);
  const N = [[0,1.20,0.46,0.185],[0,1.44,0.715,0.130],[0,1.81,1.005,0.095],[0,2.17,1.24,0.075],[0,2.42,1.37,0.066]]; for (let i = 0; i < 4; i++) b(N[i].slice(0, 3), N[i+1].slice(0, 3), N[i][3], N[i+1][3], 1, 0.06);
  b([0,2.45,1.38],[0,2.36,1.60], 0.072, 0.045, 1, 0.03); b([0,2.50,1.42],[0,2.51,1.48], 0.045, 0.036, 1, 0.03);
  b([0.18,1.00,0.44],[0.24,0.62,0.39], 0.13, 0.080, 3, 0.07); b([0.24,0.62,0.39],[0.23,0.06,0.46], 0.076, 0.080, 3, 0.03);
  b([0.16,0.82,-0.44],[0.21,0.48,-0.39], 0.150, 0.090, 3, 0.08); b([0.21,0.48,-0.39],[0.21,0.06,-0.44], 0.082, 0.088, 3, 0.03);
  b([0,0.88,-0.70],[0,0.72,-1.40], 0.215, 0.095, 4, 0.1); b([0,0.72,-1.40],[0,0.62,-2.08], 0.095, 0.014, 4, 0.05);
  sculptDino(mb, raw, 0.030 * DINO_Q, hideColor([0.060,0.066,0.062], [0.115,0.115,0.098], [0.24,0.215,0.165], [0.050,0.050,0.046], 0.8, 0.95, 0.4), { scale: 0.6, legTop: 0.76, legFull: 0.52, neck0: 0.50, neck1: 0.72, neckY: 1.24 });
  for (const s of [-1, 1]) mb.addEllipsoid(s*0.064, 2.45, 1.44, 0.011, 0.012, 0.013, 8, 10, [0.55,0.34,0.10], [0.55,0.34,0.10], 1);
  return buildRig(mb.upload(), mb.data, 0.82, false);
}
const getGiantMesh = k => { if (!giantMesh[k]) { giantMesh[k] = k === 8 ? buildTrikeMesh() : buildBrachioMesh(); buildHull(giantMesh[k].rig, k); } return giantMesh[k]; };
// Runs `then` once the model of this kind is there, or at once when the stand-in is used
function needGiant(kind, then) {
  if ((giantMesh[kind] && giantMesh[kind].skin) || !canSkin() || giantLoad[kind] === "failed") return then();
  if (giantLoad[kind]) { giantLoad[kind].push(then); return; }
  const wait = giantLoad[kind] = [then], n = GIANT_FILE[kind];
  loadSkinModel(`assets/${n}.js`, () => { const R = window.TK_DINO[n]; delete window.TK_DINO[n]; return R; }, 0.82, m => { if (m) { buildHull(m.rig, kind); giantMesh[kind] = m; } giantLoad[kind] = m ? null : "failed"; for (const f of wait) f(); });
}
const calm = d => d.kind >= 8 && !(d.angry > 0);
// Distance from a point to the trunk of a giant (a level line from hips to chest)
function trunkGap(d, x, z, back = 0.75, front = 0.95) {
  const fx = Math.sin(d.yaw), fz = Math.cos(d.yaw), rx = x - d.x, rz = z - d.z, t = clamp(rx * fx + rz * fz, -back * d.scale, front * d.scale); return Math.hypot(rx - fx * t, rz - fz * t);
}
const blastGap = (d, x, y, z) => Math.hypot(Math.max(0, trunkGap(d, x, z) - 0.3 * d.scale), Math.max(0, y - d.y - (d.kind === 9 ? 1.6 : 1.1) * d.scale, d.y - y));


// The neck of a dead Brachiosaurus sinks onto the ground bone by bone. q: turn of bone i in the model, P: its joint
const DRAPE_R = [0.150, 0.115, 0.092, 0.076, 0.064, 0.055, 0.047, 0.042], _q4 = [0, 0, 0, 1];
function drapeBone(d, K, i, P, q) {
  const n = K.drape[i], A = d.pose, M = d.rag.M, S = d.scale, h = K.piv[i], t = n < 7 ? K.piv[K.drape.indexOf(n + 1)] : [0, 2.405, 1.60], NY = 1.27, NZ = 0.54;
  const x = q[0], y = q[1], z = q[2], w = q[3], v = [t[0] - h[0], t[1] - h[1], t[2] - h[2]], cx = 2 * (y*v[2] - z*v[1]), cy = 2 * (z*v[0] - x*v[2]), cz = 2 * (x*v[1] - y*v[0]);
  const a = [P[i*3], P[i*3+1], P[i*3+2]], b = [a[0] + v[0] + w*cx + y*cz - z*cy, a[1] + v[1] + w*cy + z*cx - x*cz, a[2] + v[2] + w*cz + x*cy - y*cx];
  const world = p => mulPt(M, _piv(p, [0, NY, NZ], u => _ry(_rx(u, A[0]), A[1]))), a1 = world(a), b1 = world(b), L = Math.hypot(b1[0]-a1[0], b1[1]-a1[1], b1[2]-a1[2]) || 1;
  const want = getHeight(b1[0], b1[2]) + DRAPE_R[n] * S + Math.max(0, a1[1] - getHeight(a1[0], a1[2]) - DRAPE_R[n] * S) * Math.max(0, 0.60 - n * 0.18), k = smoothstep(0.7, 2.6, d.deadTimer), turn = clamp(Math.asin(clamp((want - a1[1]) / L, -0.95, 0.95)) - Math.asin(clamp((b1[1] - a1[1]) / L, -1, 1)), -0.34, 0.34) * k;
  const dx = b1[0] - a1[0], dz = b1[2] - a1[2], l = Math.hypot(dx, dz) * S; if (l < 1e-4) return q;
  // level axis across the bone, back into model space
  const X = -dz / l, Z = dx / l; let u = [M[0]*X + M[2]*Z, M[4]*X + M[6]*Z, M[8]*X + M[10]*Z]; u = _rx(_ry(u, -A[1]), -A[0]);
  const e = Math.hypot(u[0], u[1], u[2]) || 1, s = Math.sin(turn / 2) / e, c = Math.cos(turn / 2), ax = u[0]*s, ay = u[1]*s, az = u[2]*s;
  _q4[0] = c*x + ax*w + ay*z - az*y; _q4[1] = c*y - ax*z + ay*w + az*x; _q4[2] = c*z + ax*y - ay*x + az*w; _q4[3] = c*w - ax*x - ay*y - az*z; return _q4;
}
// Dust under a heavy foot: wide, thin puffs that crawl over the ground
function footDust(x, z, k) {
  const y = getHeight(x, z), n = CFG.quality === "low" ? 2 : 5, a0 = Math.random() * 6.28;
  for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.28 + Math.random() * 0.6, g = 0.20 + Math.random() * 0.06, v = (1.1 + Math.random() * 1.3) * k, c = Math.cos(a), s = Math.sin(a); spawnFx(1, x + c * 0.45 * k, y + 0.12 * k, z + s * 0.45 * k, c * v, 0.25 + Math.random() * 0.35, s * v, g, g * 0.86, g * 0.68, 0.075 + Math.random() * 0.05, 0.30 * k, 0.9 + Math.random() * 0.9, 0.05, 0.75 * k, 1.9); }
}
