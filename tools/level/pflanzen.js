// LEVEL-PFLANZEN-ANFANG (source: tools/level/pflanzen.js)
// ---- What grows and stands in missions 7 to 11: conifers, cacti, dead trees, crystals, glowing mushrooms, dripstones
const coniferTrunkMesh = (() => { const mb = createMeshBuilder(false), p = [], r = []; for (let s = 0; s <= 7; s++) { const t = s / 7; p.push([Math.sin(t * 4) * 0.06, -0.8 + t * 12.3, Math.cos(t * 3) * 0.05 - 0.05]); r.push(0.34 * (1 - t * 0.88) + 0.22 * Math.exp(-t * 14)); } mb.addSplineTube(p, r, 9, [0.72, 0.66, 0.62], [0.85, 0.80, 0.76], 0, false, [2, 6]); return mb.upload(); })();
const coniferCrown = (segs, fold) => {   // one segment only: lower normals, or the flat cards would catch too much snow
  const mb = createMeshBuilder(false);
  for (let t = 0; t < 11; t++) { const k = t / 10, y = 2.0 + k * 9.0, L = 3.05 * Math.pow(1 - k, 0.85) + 0.42, n = Math.round(10 - k * 5);
    for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + t * 1.13 + (vegRand() - 0.5) * 0.3, b = (0.62 + 0.45 * k) * (0.85 + vegRand() * 0.3); addCard(mb, 0, y, 0, Math.sin(a), -0.16 + k * 0.5, Math.cos(a), L * (0.88 + vegRand() * 0.24), 0.52 + L * 0.21, (vegRand() - 0.5) * 0.5, 0.55 + L * 0.18, [0, segs > 1 ? y - 1.6 : y - 0.3, 0], q => { const c = b * (0.38 + q * 0.62); return [c * 0.62, c * 0.92, c * 1.0]; }, segs, fold); } }
  addCard(mb, 0, 10.6, 0, 0.02, 1, 0, 1.5, 0.42, 0, 0, [0, 9, 0], q => [0.6, 0.85, 0.9], 1, 0); addCard(mb, 0, 10.6, 0, 0.02, 1, 0, 1.5, 0.42, 1.57, 0, [0, 9, 0], q => [0.6, 0.85, 0.9], 1, 0); return mb.upload();
}, coniferCrownMesh = coniferCrown(2, 0.10), coniferFarMesh = coniferCrown(1, 0);
// A crystal: six-sided, slightly crooked, with a point
function lvPrism(mb, b, dir, len, r, col, tip) {
  const l = Math.hypot(...dir), d = dir.map(v => v / l), s = Math.abs(d[1]) > 0.95 ? [1, 0, 0] : [d[2], 0, -d[0]], sl = Math.hypot(...s), u = s.map(v => v / sl), w = [d[1]*u[2]-d[2]*u[1], d[2]*u[0]-d[0]*u[2], d[0]*u[1]-d[1]*u[0]], P = (t, a, q) => [0, 1, 2].map(i => b[i] + d[i] * t + (u[i] * Math.cos(a) + w[i] * Math.sin(a)) * q), e = P(len, 0, 0), n = 6;
  for (let i = 0; i < n; i++) { const a = i / n * 6.2832, c = (i + 1) / n * 6.2832, k = 0.70 + hash2(i, 77) * 0.55, q = col.map(v => v * k), A = P(0, a, r), B = P(0, c, r), C = P(len * tip, c, r * 0.82), D = P(len * tip, a, r * 0.82); mb.addTri(A, D, C, [0, 0], [0, 1], [1, 1], q, 0); mb.addTri(A, C, B, [0, 0], [1, 1], [1, 0], q, 0); mb.addTri(D, e, C, [0, 0], [0.5, 1], [1, 0], q.map(v => v * 1.5), 0); }
}
const lvMeshes = {
  crystal: () => { const mb = createMeshBuilder(false); for (let i = 0; i < 9; i++) { const a = i * 2.39996, k = i ? 0.35 + hash2(i, 5) * 0.5 : 1, t = i ? 0.35 + hash2(i, 9) * 0.65 : 0.06; lvPrism(mb, [Math.cos(a) * 0.22 * (i ? 1 : 0), -0.25, Math.sin(a) * 0.22 * (i ? 1 : 0)], [Math.cos(a) * t, 1, Math.sin(a) * t], 2.5 * k, 0.26 * (0.5 + k * 0.6), [0.62, 0.62, 0.62], 0.78); } return mb.upload(); },
  shard: () => { const mb = createMeshBuilder(false); for (let i = 0; i < 5; i++) { const a = i * 2.39996, k = i ? 0.35 + hash2(i, 15) * 0.4 : 1; lvPrism(mb, [Math.cos(a) * 0.5 * (i ? 1 : 0), -0.4, Math.sin(a) * 0.5 * (i ? 1 : 0)], [Math.cos(a) * 0.3 + 0.1, 1, Math.sin(a) * 0.3], 3.4 * k, 0.7 * (0.45 + k * 0.6), [0.9, 0.9, 0.9], 0.7); } return mb.upload(); },
  mushroom: () => { const mb = createMeshBuilder(false); for (const [x, z, h, r] of [[0, 0, 1.5, 0.75], [0.62, 0.3, 0.85, 0.42], [-0.42, 0.55, 0.62, 0.34], [-0.35, -0.5, 1.0, 0.45]]) { mb.addSplineTube([[x * 0.8, -0.15, z * 0.8], [x * 0.95, h * 0.5, z], [x, h, z]], [r * 0.20, r * 0.13, r * 0.15], 8, [0.20, 0.20, 0.17], [0.35, 0.35, 0.30], 0, false, [1, 1]); mb.addEllipsoid(x, h, z, r, r * 0.52, r, 9, 16, [1.0, 1.0, 1.0], [0.16, 0.16, 0.16], 0, (px, py) => py < 0 ? 0.62 : 1); } return mb.upload(); },
  spike: () => { const mb = createMeshBuilder(false), p = [], r = []; for (let i = 0; i <= 9; i++) { const t = i / 9; p.push([Math.sin(t * 5) * 0.05, -0.4 + t * 3.4, Math.cos(t * 4) * 0.05]); r.push(0.62 * Math.pow(1 - t, 1.25) * (0.88 + 0.24 * hash2(i, 3)) + 0.02); } mb.addSplineTube(p, r, 12, [0.95, 0.95, 0.95], [1.1, 1.1, 1.1], 0, false, [2, 3]); mb.addSplineTube([[0.62, -0.3, 0.3], [0.64, 0.4, 0.3], [0.66, 1.1, 0.3]], [0.30, 0.18, 0.02], 9, [0.9, 0.9, 0.9], [1, 1, 1], 0, false, [1, 1]); return mb.upload(); },
  drip: () => { const mb = createMeshBuilder(false), p = [], r = []; for (let i = 0; i <= 9; i++) { const t = i / 9; p.push([Math.sin(t * 5) * 0.05, 0.8 - t * 3.9, Math.cos(t * 4) * 0.05]); r.push(0.58 * Math.pow(1 - t, 1.15) * (0.88 + 0.24 * hash2(i, 8)) + 0.015); } mb.addSplineTube(p, r, 11, [0.85, 0.85, 0.85], [1.1, 1.1, 1.1], 0, false, [2, 3]); mb.addSplineTube([[-0.6, 0.6, 0.35], [-0.6, -0.4, 0.35], [-0.6, -1.4, 0.35]], [0.32, 0.17, 0.015], 9, [0.9, 0.9, 0.9], [1, 1, 1], 0, false, [1, 1]); return mb.upload(); },
  cactus: () => { const mb = createMeshBuilder(false), a = [0.13, 0.20, 0.085], b = [0.19, 0.28, 0.12]; const arm = (P, R) => { mb.addSplineTube(P, R, 14, a, b, 0, true, [1, 4]); };
    arm([[0, -0.3, 0], [0.02, 1.2, 0], [0, 2.6, 0.02], [0, 3.9, 0], [0, 4.25, 0]], [0.30, 0.34, 0.33, 0.26, 0.09]); arm([[0.22, 1.7, 0], [0.72, 1.75, 0.02], [0.92, 2.2, 0.03], [0.93, 3.0, 0.03], [0.93, 3.25, 0.03]], [0.17, 0.19, 0.20, 0.17, 0.06]); arm([[-0.2, 1.2, 0.05], [-0.66, 1.28, 0.1], [-0.82, 1.65, 0.12], [-0.83, 2.25, 0.12], [-0.83, 2.45, 0.12]], [0.15, 0.17, 0.18, 0.15, 0.05]);
    for (let i = 0; i < 130; i++) { const k = hash2(i, 41) * 6.2832, y = 0.2 + hash2(i, 42) * 3.7, r = 0.335 - Math.max(0, y - 2.6) * 0.055, c = Math.cos(k), s = Math.sin(k); mb.addTri([c * r - s * 0.012, y, s * r + c * 0.012], [c * r + s * 0.012, y, s * r - c * 0.012], [c * (r + 0.10), y + 0.03, s * (r + 0.10)], [0, 0], [1, 0], [0.5, 1], [0.7, 0.62, 0.42], 0); } return mb.upload(); },
  dead: () => { const mb = createMeshBuilder(false), a = [0.55, 0.5, 0.46], b = [0.75, 0.7, 0.66], T = [[0, -0.6, 0], [0.1, 1.5, 0.05], [-0.12, 3.4, 0.1], [0.15, 5.2, -0.05], [0.4, 6.6, 0.1]]; mb.addSplineTube(T, [0.42, 0.28, 0.22, 0.15, 0.04], 9, a, b, 0, false, [2, 4]);
    for (let i = 0; i < 7; i++) { const q = i * 2.39996, y = 2.0 + i * 0.6, L = 2.3 - i * 0.18, c = Math.cos(q), s = Math.sin(q); mb.addSplineTube([[0, y, 0], [c * L * 0.45, y + 0.55, s * L * 0.45], [c * L * 0.8, y + 0.75 + (i % 2) * 0.5, s * L * 0.8], [c * L, y + 1.7, s * L]], [0.13, 0.09, 0.06, 0.015], 6, a, b, 0, false, [1, 2]); mb.addSplineTube([[c * L * 0.45, y + 0.55, s * L * 0.45], [c * L * 0.7 - s * 0.6, y + 1.0, s * L * 0.7 + c * 0.6], [c * L * 0.8 - s * 1.0, y + 1.7, s * L * 0.8 + c]], [0.07, 0.045, 0.01], 5, a, b, 0, false, [1, 1]); } return mb.upload(); }
};
// Instanced sets are made when a mission first needs them. tex: material, r: how thick it is for shots and feet
const LV_KIND = { crystal: { r: 0.55, h: 2.2, rough: 0.16 }, shard: { r: 0.8, h: 3, rough: 0.14 }, mushroom: { rough: 0.5 }, spike: { r: 0.5, h: 2.6, tex: 1, rough: 0.75 }, drip: { tex: 1, rough: 0.7 }, cactus: { r: 0.4, h: 4, rough: 0.7 }, dead: { r: 0.4, h: 5, tex: 2, rough: 0.85 } };
const lvSets = {}, coniferTrunkBatch = createInstBatch(coniferTrunkMesh, 120), coniferCrownBatch = createInstBatch(coniferCrownMesh, 120), coniferFarBatch = createInstBatch(coniferFarMesh, 120), rimTrunkBatch = createInstBatch(coniferTrunkMesh, 320), rimCrownBatch = createInstBatch(coniferFarMesh, 320);   // far crowns are flat cards, trees on the rim never change
let lvProps = [], lvSolids = [], lvHill = [];   // props: [kind, x, y, z, yaw, size, height, r, g, b, glow]
const lvSet = k => lvSets[k] || (lvSets[k] = createInstBatch(lvMeshes[k](), 320));
function levelProps() {
  for (const k in lvSets) lvSets[k].count = 0; lvSolids = [];
  for (const [k, x, y, z, yaw, s, sy, r, g, b, glow] of lvProps) { M4.trsY(modelM, x, y, z, yaw, s, sy, s); writeInst(lvSet(k), modelM, r, g, b, glow || 0); const q = LV_KIND[k]; if (q.r) lvSolids.push({ x, y, z, r: q.r * s, h: q.h * sy }); }
  for (const k in lvSets) uploadInstBatch(lvSets[k]);
  for (const o of lvSolids) if (o.r > 0.3) staticColliders.push({ x: o.x, z: o.z, r: o.r * 0.8, prop: true });
}
const levelCasters = c => BIOMES[curBiomeIdx].lv ? [[coniferTrunkBatch, 0, false], [coniferCrownBatch, 0.05, true, texBranchPair], ...(c ? [[coniferFarBatch, 0.05, true, texBranchPair]] : []), ...(c > 1 ? [[rimTrunkBatch, 0, false], [rimCrownBatch, 0.05, true, texBranchPair]] : []), ...Object.keys(lvSets).filter(k => k !== "drip").map(k => [lvSets[k], 0, false])] : [];
function levelDraw(isRefl) {
  if (!BIOMES[curBiomeIdx].lv) return; const rock = photoOr("rock", texRockPair), bark = photoOr("bark", texBarkPair);
  for (const b of [coniferTrunkBatch, rimTrunkBatch]) drawInstPropBatch(b, bark, 0, 0.86, 0, false, 0, false); for (const b of [coniferCrownBatch, coniferFarBatch, rimCrownBatch]) drawInstPropBatch(b, texBranchPair, 0.05, 0.6, 0, true, 0, 2);
  for (const k in lvSets) { const q = LV_KIND[k]; drawInstPropBatch(lvSets[k], q.tex === 1 ? rock : q.tex === 2 ? bark : texFlatPair, 0, q.rough, 0, false, 0, q.tex === 1 ? -1 : false); }
}
// Trees of the snow mountain; those on the rim are written once
function levelTrees() {
  coniferTrunkBatch.count = coniferCrownBatch.count = coniferFarBatch.count = 0; if (!BIOMES[curBiomeIdx].conifer) return;
  const lod = DENS === 0 ? 26 : LOD_DIST; for (const t of trees) { if (!t.alive) continue; const burn = t.burning ? 0.2 + 0.7 * (t.charr || 0) * Math.min(1, t.burnT / 2 + 0.25) : -(t.charr || 0);
    if (t.tilt > 0.001) { M4.trsAxis(modelM, t.x, t.y, t.z, t.fallAx, 0, t.fallAz, t.tilt, 1, t.hScale, 1); M4.rotY(tmpM, t.yaw); M4.mul(modelM, modelM, tmpM); } else M4.trsY(modelM, t.x, t.y, t.z, t.yaw, 1, t.hScale, 1); writeInst(coniferTrunkBatch, modelM, 1, 1, 1, burn); writeInst(Math.hypot(t.x - player.x, t.z - player.z) > lod ? coniferFarBatch : coniferCrownBatch, modelM, 0.72, 0.78, 0.86, burn * 0.85); }
  uploadInstBatch(coniferTrunkBatch); uploadInstBatch(coniferCrownBatch); uploadInstBatch(coniferFarBatch);
}
function levelRim() {
  rimTrunkBatch.count = rimCrownBatch.count = 0;
  for (const [x, y, z, yaw, s] of lvHill) { M4.trsY(modelM, x, y, z, yaw, s, s, s); writeInst(rimTrunkBatch, modelM, 1, 1, 1, 0); writeInst(rimCrownBatch, modelM, 0.62, 0.68, 0.80, 0); }
  uploadInstBatch(rimTrunkBatch); uploadInstBatch(rimCrownBatch);
}
// Roof of the cave: a second ground that looks down
let caveVBO = null, caveIBO = null, caveN = 0, caveH = null;
const caveTop = (x, z) => { if (!caveH) caveRoof(); const q = v => clamp((v + WORLD_HALF) / 2, 0, 127.999), a = q(x), b = q(z), i = Math.floor(a), j = Math.floor(b), f = a - i, g = b - j, k = j * 129 + i; return (caveH[k] * (1 - f) + caveH[k + 1] * f) * (1 - g) + (caveH[k + 129] * (1 - f) + caveH[k + 130] * f) * g; };
function caveRoof() {
  if (caveVBO) return; const N = 128, S = N + 1, v = new Float32Array(S * S * 12), ix = new Uint16Array(N * N * 6), H = new Float32Array(S * S), bm = BIOMES[5], c = WORLD_HALF * 2 / N; let o = 0, i = 0;
  for (let z = 0; z < S; z++) for (let x = 0; x < S; x++) H[z * S + x] = caveCeil(x * c - WORLD_HALF, z * c - WORLD_HALF);
  caveH = H; const h = (x, z) => H[clamp(z, 0, N) * S + clamp(x, 0, N)];
  for (let z = 0; z < S; z++) for (let x = 0; x < S; x++) { const X = x * c - WORLD_HALF, Z = z * c - WORLD_HALF, nx = h(x + 1, z) - h(x - 1, z), nz = h(x, z + 1) - h(x, z - 1), l = Math.hypot(nx, 2 * c, nz), p = noise2(X * 0.07 + 3, Z * 0.07 - 5), C = bm.paint(X, Z, 0, 0.3, p); v.set([X, H[z * S + x], Z, nx / l, -2 * c / l, nz / l, X * 0.16, Z * 0.16, C[0], C[1], C[2], 0], o); o += 12; }
  for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) { const a = z * S + x, b = a + 1, d = a + S, e = d + 1; ix.set([a, b, d, b, e, d], i); i += 6; }
  caveVBO = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, caveVBO); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); caveIBO = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, caveIBO); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); caveN = ix.length;
}
function levelRoof() {
  if (!BIOMES[curBiomeIdx].cave) return; caveRoof(); gl.bindBuffer(gl.ARRAY_BUFFER, caveVBO);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 48, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 48, 12); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 48, 24); gl.vertexAttribPointer(3, 3, gl.FLOAT, false, 48, 32); gl.vertexAttribPointer(4, 1, gl.FLOAT, false, 48, 44);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, caveIBO); gl.drawElements(gl.TRIANGLES, caveN, gl.UNSIGNED_SHORT, 0);
}
// LEVEL-PFLANZEN-ENDE
