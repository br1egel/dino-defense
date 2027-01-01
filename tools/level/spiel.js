// LEVEL-SPIEL-ANFANG (source: tools/level/spiel.js)
// ============================================================================
// 18c. MISSIONS 7 TO 11: ways through closed ground, the goal of each level, tide, cold and rising lava
//      misProg.lv is the state every player shares; LVL is only what this screen needs
// ============================================================================
const LVL = { cold: 100, coldT: 0, warm: false, hint: 0, fell: 0, lit: [], tide: "", mark: [], jit: 0, lampOn: false, rocks: [] };
// The host may already have picked the next mission while this world still runs: then no goal applies
const lvOn = () => !!BIOMES[curBiomeIdx].lv && !NET.vs && MISSIONS[curMissionIdx].biome === curBiomeIdx, lvIs = m => curMissionIdx === m && lvOn();
const FL = 128, FLC = 2, lvGrid = new Float32Array(FL * FL), lvReach = new Uint8Array(FL * FL), lvCell = v => clamp(Math.floor((v + 128) / FLC), 0, FL - 1), lvMid = i => i * FLC - 128 + FLC / 2;
const lvStepUp = 2.0; let lvFields = [];
// May something walk from cell a into its neighbour b? Up only where it is not a cliff
const lvPass = (a, b) => lvGrid[b] - lvGrid[a] <= lvStepUp && lvDry(b);
const lvDry = c => { const b = BIOMES[curBiomeIdx]; return b.sea ? lvGrid[c] > WATER_Y - 1.1 : b.lava ? lvGrid[c] > WATER_Y + 0.35 : lvGrid[c] < (b.maze ? 7 : 1e3); };
const LV_N = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
function levelReach() {   // which ground can be walked to from the start
  for (let z = 0; z < FL; z++) for (let x = 0; x < FL; x++) lvGrid[z * FL + x] = getHeight(lvMid(x), lvMid(z));
  lvFields = []; lvReach.fill(0); const b = BIOMES[curBiomeIdx], q = new Int32Array(FL * FL); let n = 0, i = 0; if (b.sea) { for (let c = 0; c < FL * FL; c++) lvReach[c] = lvGrid[c] > ISLES.high + 0.25 ? 1 : 0; return; }
  const s = lvCell(b.start[1]) * FL + lvCell(b.start[0]); q[n++] = s; lvReach[s] = 1;
  while (i < n) { const c = q[i++], x = c % FL, z = (c - x) / FL; for (let k = 0; k < 4; k++) { const X = x + LV_N[k][0], Z = z + LV_N[k][1], e = Z * FL + X; if (X < 1 || Z < 1 || X > FL - 2 || Z > FL - 2 || lvReach[e] || Math.hypot(lvMid(X), lvMid(Z)) > PLAY_RADIUS - 2 || Math.abs(lvGrid[e] - lvGrid[c]) > lvStepUp || !lvDry(e)) continue; lvReach[e] = 1; q[n++] = e; } }
}
// Can a hunter, a crate or a player be put here?
function levelOpen(x, z) { const b = BIOMES[curBiomeIdx]; if (!b.lv) return true; const c = lvCell(z) * FL + lvCell(x); if (!lvReach[c] || b.lava && getHeight(x, z) < WATER_Y + 1) return false; return !lvSolids.some(o => Math.hypot(o.x - x, o.z - z) < o.r + 0.9); }
// Distances to a target over walkable ground, kept while it stays in its cell
function lvField(x, z) {
  const cx = lvCell(x), cz = lvCell(z), key = cz * FL + cx; let f = lvFields.find(o => o.key === key); if (f && runTime - f.t < 4 && f.w === Math.round(WATER_Y * 2)) { f.use = runTime; return f; }
  if (!f) { if (lvFields.length > 11) { lvFields.sort((a, b) => b.use - a.use); f = lvFields.pop(); } else f = { D: new Uint16Array(FL * FL), q: new Int32Array(FL * FL) }; lvFields.push(f); }
  const D = f.D, q = f.q; D.fill(65535); let n = 0, i = 0; q[n++] = key; D[key] = 0; f.key = key; f.t = f.use = runTime; f.w = Math.round(WATER_Y * 2);
  while (i < n) { const c = q[i++], x = c % FL, z = (c - x) / FL; for (let k = 0; k < 4; k++) { const X = x + LV_N[k][0], Z = z + LV_N[k][1]; if (X < 0 || Z < 0 || X >= FL || Z >= FL) continue; const e = Z * FL + X; if (D[e] !== 65535 || lvGrid[c] - lvGrid[e] > lvStepUp || !lvDry(e)) continue; D[e] = D[c] + 1; q[n++] = e; } }
  return f;
}
const lvWay = (x, z, tx, tz) => { const d = lvField(tx, tz).D[lvCell(z) * FL + lvCell(x)]; return d === 65535 ? 1e4 : d * FLC; };
// Direction to run round cliffs, or null where the straight way is open
function levelRoute(d, tx, tz) {
  if (!BIOMES[curBiomeIdx].lv) return null; const l = Math.hypot(tx - d.x, tz - d.z); if (l < 5) return null;
  if (d.lvT > runTime) return d.lvDir; d.lvT = runTime + 0.22 + Math.random() * 0.1; d.lvDir = null;
  const x = lvCell(d.x), z = lvCell(d.z), c = z * FL + x; if (lvClear(d.x, d.z, tx, tz, l)) return null; const D = lvField(tx, tz).D; if (D[c] === 65535) return null;
  let best = D[c], bx = 0, bz = 0; for (const [i, j] of LV_N) { const X = x + i, Z = z + j; if (X < 0 || Z < 0 || X >= FL || Z >= FL) continue; const e = Z * FL + X; if (D[e] >= best + (i && j ? 1 : 0) || !lvPass(c, e) || i && j && (!lvPass(c, z * FL + X) || !lvPass(c, Z * FL + x))) continue; const v = D[e] + (i && j ? -0.4 : 0); if (v < best) { best = v; bx = X; bz = Z; } }
  if (!bx && !bz) return null; const dx = lvMid(bx) - d.x, dz = lvMid(bz) - d.z, q = Math.hypot(dx, dz) || 1; return d.lvDir = [dx / q, dz / q];
}
function lvClear(x, z, tx, tz, l) { let h = getHeight(x, z); const n = Math.ceil(l / 1.6); if (l > 60) return false; for (let i = 1; i <= n; i++) { const t = i / n, X = x + (tx - x) * t, Z = z + (tz - z) * t, y = getHeight(X, Z); if (Math.abs(y - h) > 1.75 || !lvDry(lvCell(Z) * FL + lvCell(X))) return false; h = y; } return true; }
// Cliffs hold players and animals; whoever stands on one slides down
const lvGrade = (x, z) => { const e = 0.7; return Math.hypot(getHeight(x + e, z) - getHeight(x - e, z), getHeight(x, z + e) - getHeight(x, z - e)) / (2 * e); };
function levelWalls(ent) {
  const b = BIOMES[curBiomeIdx]; if (!b.lv || ent.kind === 12 || ent.kind === 13 || ent.kind === 3) return; const ox = ent.lwx, oz = ent.lwz; ent.lwx = ent.x; ent.lwz = ent.z;
  if (ox === undefined || Math.hypot(ent.x - ox, ent.z - oz) > 3) return;
  const beast = ent.kind !== undefined; if (!beast && b.cave) { const c = caveTop(ent.x, ent.z) - 2.0; if (ent.y > c) { ent.y = c; ent.vy = Math.min(0, ent.vy || 0); } }
  const h0 = getHeight(ox, oz), ok = (x, z) => { const h = getHeight(x, z); if (beast) { const mx = x - ox, mz = z - oz, l = Math.hypot(mx, mz); if (l > 1e-4 && getHeight(ox + mx / l * 0.8, oz + mz / l * 0.8) - h0 > b.steep * 1.15) return false; } else if (h > h0 + 0.01 && lvGrade(x, z) > b.steep && ent.y < h + 0.35) return false; return !(beast && h < h0 && (b.sea && h < WATER_Y - 1.25 || b.lava && h < WATER_Y + 0.25)); };
  if (!ok(ent.x, ent.z)) { const X = ent.x, Z = ent.z, dx = X - ox, dz = Z - oz; const e = 0.7, gx = getHeight(X + e, Z) - getHeight(X - e, Z), gz = getHeight(X, Z + e) - getHeight(X, Z - e), g = Math.hypot(gx, gz) || 1, k = (dx * gx + dz * gz) / (g * g), sx = ox + dx - gx * k, sz = oz + dz - gz * k;   // along the wall
    if (ok(sx, sz)) { ent.x = sx; ent.z = sz; } else if (ok(X, oz)) ent.z = oz; else if (ok(ox, Z)) ent.x = ox; else { ent.x = ox; ent.z = oz; } }
  const h = getHeight(ent.x, ent.z); if (!beast && ent.y < h + 0.3 && lvGrade(ent.x, ent.z) > b.steep * 1.15) { const e = 0.7, gx = getHeight(ent.x + e, ent.z) - getHeight(ent.x - e, ent.z), gz = getHeight(ent.x, ent.z + e) - getHeight(ent.x, ent.z - e), g = Math.hypot(gx, gz) || 1; ent.x -= gx / g * 0.12; ent.z -= gz / g * 0.12; }
  ent.lwx = ent.x; ent.lwz = ent.z;
}
const onIce = (x, z) => curBiomeIdx === 3 && Math.hypot(x - FROST.lake[0], z - FROST.lake[1]) < FROST.lake[2] - 1 && Math.abs(getHeight(x, z)) < 0.12;
const levelTint = (d, c) => { const t = BIOMES[curBiomeIdx].tone; return t && hunts(d.kind) ? [c[0] * t[0], c[1] * t[1], c[2] * t[2]] : c; };

// ---- building the world -----------------------------------------------------------------------------
function levelWorld(b) {
  const bm = BIOMES[b]; levelReach(); let q = 4711 + b * 977; const R = () => { q = (q * 1664525 + 1013904223) >>> 0; return q / 4294967296; }, G = getHeight, S = bm.start; lvProps = []; lvHill = []; lvSolids = [];
  Object.assign(LVL, { cold: 100, coldT: 0, warm: true, hint: 0, fell: 0, lit: [], tide: "", mark: [], jit: 2, rocks: [] });
  const keep = [[S[0], S[1], 7]], free = (x, z, r) => keep.every(k => Math.hypot(k[0] - x, k[1] - z) > k[2] + r) && !lvProps.some(p => LV_KIND[p[0]].r && Math.hypot(p[1] - x, p[3] - z) < r + 1) && !boulders.some(o => Math.hypot(o.x - x, o.z - z) < r + 2.2) && !trees.some(o => Math.hypot(o.x - x, o.z - z) < r + 1.8);
  const spot = (r0, r1) => { const a = R() * 6.2832, r = r0 + Math.sqrt(R()) * (r1 - r0); return [Math.cos(a) * r, Math.sin(a) * r]; }, rock = (x, z, s, hp) => boulders.push({ x, y: G(x, z) - 0.1, z, sx: s * (0.8 + R() * 0.5), sy: s * (0.7 + R() * 0.5), sz: s * (0.8 + R() * 0.5), yaw: R() * 6.28, hp: hp || 110, alive: true });
  const tree = (x, z, s) => trees.push({ x, y: G(x, z), z, hScale: s, yaw: R() * 6.28, hp: 90, alive: true, state: "STANDING", tilt: 0, tiltVel: 0, fallAx: 1, fallAz: 0, fallDirX: 0, fallDirZ: 1, burning: false, burnT: 0, hitGround: false, crushedSet: null });
  const prop = (k, x, z, s, sy, c, glow, y) => lvProps.push([k, x, y === undefined ? G(x, z) : y, z, R() * 6.28, s, sy, c[0], c[1], c[2], glow || 0]), cell = (x, z) => lvReach[lvCell(z) * FL + lvCell(x)];
  const rocks = (n, max, s0, s1, test) => { for (let i = 0; i < n && boulders.length < max; i++) { const [x, z] = spot(6, 104), s = s0 + R() * R() * (s1 - s0); if (cell(x, z) && lvGrade(x, z) < 0.7 && free(x, z, s) && (!test || test(x, z))) rock(x, z, s); } };
  if (b === 3) {
    for (const f of [...FROST.fires, FROST.camp]) keep.push([f[0], f[1], 5]);
    for (let i = 0; i < 900 && trees.length < 105; i++) { const [x, z] = spot(8, 106); if (!cell(x, z) || lvGrade(x, z) > 0.8 || Math.hypot(x - FROST.lake[0], z - FROST.lake[1]) < FROST.lake[2] + 2 || FROST.way.near(x, z).d < 4.5 || noise2(x * 0.05 + 11, z * 0.05) < 0.34 || !free(x, z, 1.6)) continue; tree(x, z, 0.62 + R() * 0.6); }
    rocks(160, 46, 0.9, 2.6, (x, z) => FROST.way.near(x, z).d > 3 && Math.hypot(x - FROST.lake[0], z - FROST.lake[1]) > FROST.lake[2]);
    for (let i = 0; i < 26; i++) { const a = R() * 6.28, r = FROST.lake[2] + 0.5 + R() * 5, x = FROST.lake[0] + Math.cos(a) * r, z = FROST.lake[1] + Math.sin(a) * r; if (free(x, z, 1.4)) prop("shard", x, z, 0.4 + R() * 0.6, 0.35 + R() * 0.7, [0.42, 0.62, 0.74]); }
    for (let i = 0; i < 16; i++) { const [x, z] = spot(20, 100); if (cell(x, z) && z < 20 && free(x, z, 1.6)) prop("shard", x, z, 0.5 + R() * 0.7, 0.5 + R() * 0.8, [0.42, 0.62, 0.74]); }
    for (let i = 0; i < 700 && lvHill.length < (DENS === 0 ? 90 : 300); i++) { const a = R() * 6.28, r = 100 + R() * 22, x = Math.cos(a) * r, z = Math.sin(a) * r; if (lvGrade(x, z) < 1.7) lvHill.push([x, G(x, z) - 0.4, z, R() * 6.28, 0.65 + R() * 0.6]); }
  } else if (b === 4) {
    const w = CANYON.way; for (const f of CANYON.blocks) { const [x, z, a] = w.at(f * w.L); keep.push([x, z, 9]); for (let k = -3; k <= 3; k++) { const X = x + Math.cos(a) * k * 2.5, Z = z - Math.sin(a) * k * 2.5; if (cell(X, Z)) { rock(X, Z, 1.75 + R() * 0.5, 90); boulders[boulders.length - 1].gate = true; } } }
    rocks(500, 78, 0.8, 2.5, (x, z) => w.near(x, z).d > 4.6);
    for (let i = 0; i < 900 && lvProps.length < 60; i++) { const [x, z] = spot(4, 104); if (cell(x, z) && w.near(x, z).d > 4.4 && lvGrade(x, z) < 0.6 && free(x, z, 0.8)) prop("cactus", x, z, 0.65 + R() * 0.55, 0.6 + R() * 0.65, [1, 1, 1]); }
    for (let i = 0; i < 300 && lvProps.length < 78; i++) { const [x, z] = spot(4, 104); if (cell(x, z) && w.near(x, z).d > 4.8 && free(x, z, 0.8)) prop("dead", x, z, 0.6 + R() * 0.4, 0.55 + R() * 0.35, [0.62, 0.50, 0.38]); }
    for (let i = 0; i < 700 && lvProps.length < 170; i++) { const [x, z] = spot(4, 118); if (!cell(x, z) && lvGrade(x, z) < 0.5) prop(R() < 0.7 ? "cactus" : "dead", x, z, 0.8 + R() * 0.6, 0.8 + R() * 0.6, R() < 0.7 ? [1, 1, 1] : [0.62, 0.50, 0.38]); }
    { const [x, z, a] = w.at(9); generator = { x, y: G(x, z), z, yaw: a, model: "crawler", hp: 1300, maxHp: 1300, hitFlash: 0 }; }
  } else if (b === 5) {
    for (const [x, z] of CAVE.nests) { keep.push([x, z, 5]); artifacts.push({ x, y: G(x, z) - 0.2, z, hp: 380, maxHp: 380, alive: true, hitFlash: 0, model: "nest" }); } keep.push([CAVE.exit[0], CAVE.exit[1], 6]);
    const C = [[0.10, 0.85, 1.0], [0.55, 0.25, 1.0], [0.12, 1.0, 0.55], [1.0, 0.32, 0.72], [0.20, 0.50, 1.0]], hue = (x, z) => C[Math.floor(noise2(x * 0.022 + 40, z * 0.022 + 7) * 9.7) % 5], edge = (x, z) => { const d = caveD(x, z); return d > -5 && d < 0.6; };
    for (let i = 0; i < 3000 && lvProps.length < 150; i++) { const [x, z] = spot(2, 104); if (!cell(x, z) || !edge(x, z) || !free(x, z, 0.8) || lvProps.some(p => Math.hypot(p[1] - x, p[3] - z) < 3.4)) continue; const c = hue(x, z), s = 0.55 + R() * R() * 1.5; prop("crystal", x, z, s, s * (0.8 + R() * 0.5), c, 2 + s * 0.35); }
    for (let i = 0; i < 1400 && lvProps.length < 235; i++) { const [x, z] = spot(2, 104); if (!cell(x, z) || G(x, z) < WATER_Y + 0.3 || lvGrade(x, z) > 0.7 || !free(x, z, 0.4) || noise2(x * 0.09, z * 0.09 + 70) < 0.5) continue; const s = 0.35 + R() * R() * 1.3; prop("mushroom", x, z, s, s, R() < 0.5 ? [0.30, 1.0, 0.80] : [0.95, 0.62, 0.22], 1.75); }
    for (let i = 0; i < 1200 && lvProps.length < 330; i++) { const [x, z] = spot(2, 104), d = caveD(x, z); if (!cell(x, z) || d < -14 || lvGrade(x, z) > 0.8 || !free(x, z, 1) || CAVE.ways.some(w => w.near(x, z).d < 2.6)) continue; prop("spike", x, z, 0.7 + R() * 1.1, 0.6 + R() * 1.2, [0.36, 0.48, 0.70]); }
    for (let i = 0; i < 1200 && lvProps.length < 600; i++) { const [x, z] = spot(1, 106); if (caveD(x, z) > 0.5) continue; prop("drip", x, z, 0.6 + R() * 1.3, 0.45 + R() * 0.95, [0.36, 0.48, 0.70], 0, caveCeil(x, z) + 0.7); }
    rocks(300, 34, 0.7, 1.7, (x, z) => CAVE.ways.every(w => w.near(x, z).d > 2.4));
    for (const [dx, dz, s] of [[-3, 8.5, 2.6], [0.5, 9.5, 3.0], [4, 8.6, 2.5], [-6.5, 6, 2.0], [7, 6, 2.1]]) rock(S[0] + dx, S[1] + dz - 2, s, 1e5);
  } else if (b === 6) {
    keep.push([ISLES.mast[0], ISLES.mast[1], 5]); for (const [x, z] of ISLES.parts) { keep.push([x, z, 3]); supplyCaches.push({ x, y: G(x, z) + 0.75, z, active: true }); }
    for (let i = 0; i < 1500 && trees.length < 96; i++) { const [x, z] = spot(2, 104), y = G(x, z); if (y > 1.1 && lvGrade(x, z) < 0.7 && free(x, z, 1.4)) tree(x, z, 0.72 + R() * 0.5); }
    for (let i = 0; i < 700 && ferns.length < 150; i++) { const [x, z] = spot(2, 104), y = G(x, z); if (y > 2.0 && lvGrade(x, z) < 0.7) ferns.push({ x, y, z, s: 0.5 + R() * 0.8, yaw: R() * 6.28 }); }
    for (let i = 0; i < 700 && bushes.length < 90; i++) { const [x, z] = spot(2, 104), y = G(x, z); if (y > 2.0 && lvGrade(x, z) < 0.7) bushes.push({ x, y, z, s: 0.5 + R() * 0.7, yaw: R() * 6.28 }); }
    rocks(400, 40, 0.7, 2.1); 
  } else {
    for (let i = 0; i < 900 && boulders.length < 72; i++) { const s = 0.03 + R() * 1.55, [x, z] = VULKAN.at(s, (R() - 0.72) * 26); if (cell(x, z) && lvGrade(x, z) < 0.7 && free(x, z, 1.8)) rock(x, z, 0.9 + R() * R() * 2.2); }
    for (let i = 0; i < 400 && lvProps.length < 46; i++) { const s = 0.02 + R() * 1.55, [x, z] = VULKAN.at(s, (R() - 0.7) * 26); if (cell(x, z) && lvGrade(x, z) < 0.7 && free(x, z, 1)) prop("dead", x, z, 0.7 + R() * 0.5, 0.6 + R() * 0.5, [0.10, 0.085, 0.08]); }
    lavaFields.push({ x: 0, y: G(0, 0) + 0.7, z: 0, r: 5.6, tickT: 0 }); keep.push([0, 0, 9]);
    for (let i = 0; i < 90 && lavaFields.length < 10; i++) { const s = 0.16 + lavaFields.length * 0.15 + R() * 0.08, [x, z] = VULKAN.at(s, -6 - R() * 9), y = G(x, z); if (free(x, z, 4) && lvGrade(x, z) < 0.35) { keep.push([x, z, 5]); lavaFields.push({ x, y: y + 0.12, z, r: 2.6 + R() * 1.4, tickT: 0 }); } }
  }
  const lvl = [0, 0, 0, 0, 0, 0, { p: [0, 0, 0, 0], end: 0 }, { s: 9, stop: "" }, { esc: 0 }, { call: 0, end: 0 }, { y: bm.waterY, boss: 0 }][curMissionIdx]; misProg.lv = lvl || {};
  treesStanding = trees.length; treesFallen = 0; levelProps(); levelRim(); fortReset(); gearWarm(curMissionIdx); for (const n of curMissionIdx === 6 ? ["brazier"] : curMissionIdx === 7 ? ["crawler"] : curMissionIdx === 8 ? ["nest"] : curMissionIdx === 9 ? ["CACHE", "mast"] : []) { gear(n); gear(n, true); }
  if (bm.cave) caveRoof(); populateGrassInstances(); buildScenery(b);
}
function levelPickups() {
  for (let i = 0, n = 0; i < 400 && n < 14; i++) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * 100, x = Math.cos(a) * r, z = Math.sin(a) * r; if (!levelOpen(x, z) || lvGrade(x, z) > 0.6 || BIOMES[curBiomeIdx].maze && lvWay(x, z, player.x, player.z) > 1e3) continue; layPickup(n % 3 === 0 ? "HP" : n === 13 ? "NUKE" : "AMMO", { x, z }, 0, 2); n++; }
}
// Out of sight, but with a way to the player that is not endless
function levelSpawn(min, max) {
  const P = NET.any(), all = NET.crew(), b = BIOMES[curBiomeIdx]; let rest = null, best = -1e9; min = Math.min(min, 46); max = Math.min(max, b.maze ? 150 : 105);
  for (let t = 0; t < 260; t++) {
    const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * (PLAY_RADIUS - 6), x = Math.cos(a) * r, z = Math.sin(a) * r; if (!levelOpen(x, z) || !fortFree(x, z) || lvGrade(x, z) > 0.9) continue;
    const l = Math.min(...all.map(p => Math.hypot(p.x - x, p.z - z))); if (l < 16) continue; const w = b.sea ? l : lvWay(x, z, P.x, P.z), good = l > min * (b.maze ? 0.5 : 0.8) && w > min && w < max, seen = (good || l > 24) && t < 200 && all.some(p => watched(p, x, z, false));
    if (good && !seen) return [x, z]; const v = -Math.abs(w - 80) - (seen ? 200 : 0) - (l < 30 ? 90 : 0); if (v > best) { best = v; rest = [x, z]; }
  }
  return rest || [b.start[0], b.start[1]];
}
function levelWave(num) {
  if (NET.guest) return; wave = num; nextWaveTimer = 0; spawnQueue.length = 0; curModifier = MODIFIERS[0]; const T = BIOMES[curBiomeIdx].hunt, sum = T.reduce((s, t) => s + t[1], 0), n = Math.round(Math.min(20, 7 + wave * 2) * (NET.vs ? 0.7 : 1 + 0.4 * (NET.count() - 1))), L = [];
  const later = { 7: 2, 1: 2 }; for (let i = 0; i < n; i++) { let r = Math.random() * sum, k = 0; for (const [q, w] of T) { r -= w; if (r <= 0) { k = q; break; } } if (later[k] > wave || k === 7 && L.filter(v => v === 7).length > 1) k = 0; L.push(k); }
  const first = Math.min(L.length, 2 + Math.min(3, wave)); L.slice(0, first).forEach(k => spawnHunter(k)); let at = runTime + 7;
  L.slice(first).forEach((k, i) => { if (i % 4 === 0 && i) at += Math.max(7, 15 - wave) / (1 + 0.4 * (NET.count() - 1)); spawnQueue.push({ at: at + (i % 4) * 0.5, kind: k }); });
  const from = BIOMES[curBiomeIdx].war, squad = from && num >= from ? warSquad(num - from + 1) : null; if (from && num >= from - 1) needWar();   // lizard warriors lie in wait where there is cover
  if (squad) spawnQueue.push({ at: runTime + 22 + Math.random() * 6, kind: 14, squad, news: ["ECHSENKRIEGER!", `${squad.length} Krieger, geh in Deckung`] });
  SFX.wave(); if (wave > 1) { showBanner(`WELLE ${wave}`, LV_TXT[curBiomeIdx], 2.8); if (NET.on) NET.banner($("waveTitle").textContent, $("waveSub").textContent, 2.8); } if (NET.on) NET.dirty(); layWaveSupplies(); updateHUD();
}
const LV_TXT = { 3: "Sie wittern deine Wärme", 4: "Schütze die Raupe", 5: "Die Brut ist wach", 6: "Achte auf die Flut", 7: "Nicht stehen bleiben" };   // by biome

// Animals climb over the rubble that blocks the canyon
const lvOver = (x, z) => { let h = 0; if (BIOMES[curBiomeIdx].maze) for (const b of boulders) if (b.gate && b.alive) { const r = Math.max(b.sx, b.sz) * 1.05, q = Math.hypot(b.x - x, b.z - z) / r; if (q < 1) h = Math.max(h, b.sy * 0.82 * Math.sqrt(1 - q * q)); } return h; };
const LV_END = { 6: "Vier Feuer brennen, die Rettung sieht dich!", 7: "Die Raupe ist durch die Schlucht!", 8: "Das Tageslicht hat dich wieder!", 9: "Der Notruf ist raus!", 10: "Der Lavakönig ist gefallen!" };
// Shots against crystals, dripstones, cacti and dead trees: upright cylinders
function lvRay(ox, oy, oz, dir, hit) {
  const a = dir[0] * dir[0] + dir[2] * dir[2]; if (a < 1e-6) return;
  for (const o of lvSolids) { const x = ox - o.x, z = oz - o.z, b = x * dir[0] + z * dir[2], D = b * b - a * (x * x + z * z - o.r * o.r); if (D < 0) continue; const t = (-b - Math.sqrt(D)) / a, y = oy + dir[1] * t; if (t > 0 && y > o.y - 0.5 && y < o.y + o.h) { _rmN[0] = (x + dir[0] * t) / o.r; _rmN[1] = 0; _rmN[2] = (z + dir[2] * t) / o.r; hit(o, t); } }
}
// ---- goals ------------------------------------------------------------------------------------------
const lvNear = (x, z, r) => NET.crew().some(p => !p.down && Math.hypot(p.x - x, p.z - z) < r);
const lvTide = t => { const p = (t % ISLES.period) / ISLES.period; return p < 0.10 ? 1 : p < 0.24 ? 1 - lvS(0.10, 0.24, p) : p < 0.70 ? 0 : p < 0.84 ? lvS(0.70, 0.84, p) : 1; };   // 1 high water
function levelTide() { const p = (runTime % ISLES.period) / ISLES.period; return { k: lvTide(runTime), left: Math.ceil((p < 0.10 ? 0.24 - p : p < 0.70 ? 0.70 - p : 1.24 - p) * ISLES.period), up: p >= 0.70 || p < 0.10 }; }
function lvPack(n, near, far, kinds) { if (NET.guest) return; for (let i = 0; i < n; i++) spawnQueue.push({ at: runTime + 0.5 + i * 0.4, kind: kinds[i % kinds.length], near, far }); }
// Lava burns and throws its victim up, in a duel too
function lvBurn(dt) {
  LVL.coldT -= dt; if (player.down || LVL.coldT > 0 || player.y > WATER_Y + 0.5 || getHeight(player.x, player.z) > WATER_Y + 0.1) return;
  LVL.coldT = 0.4; hurtPlayer(16); heatFX = 1; heatPos = [player.x, player.y + 0.5, player.z, 5]; player.vy = Math.max(player.vy, 6.5); player.onGround = false;
}
// Who joins late or gets up again must not stand under the lava: moves the player up the ramp, at last into the crater
function lvSafe() {
  const S = misProg.lv; if (!BIOMES[curBiomeIdx].lava || NET.vs || !S || !(getHeight(player.x, player.z) < S.y + 2)) return;
  let s = 0.03, p = VULKAN.at(s, -6); while (s < VULKAN.turns && getHeight(...p) < S.y + 5) p = VULKAN.at(s += 0.01, -6);
  if (s >= VULKAN.turns) p = [0, 17]; player.x = p[0]; player.z = p[1]; player.y = getHeight(...p); player.vx = player.vy = player.vz = 0;
}
// Returns true when the mission has ended
function levelStep(dt) {
  if (BIOMES[curBiomeIdx].lava && !misProg.done) lvBurn(dt);
  if (!lvOn() || misProg.done || !misProg.lv) { if (BIOMES[curBiomeIdx].sea) WATER_Y = lerp(ISLES.low, ISLES.high, lvTide(runTime)); return false; }
  const S = misProg.lv, host = !NET.guest, alive = !player.down; LVL.mark = [];
  if (curMissionIdx === 6) {
    const lit = S.p.filter(v => v >= 1).length;
    FROST.fires.forEach(([x, z], i) => {
      if (S.p[i] >= 1) { if (!LVL.lit[i]) { LVL.lit[i] = 1; SFX.from({ x, y: getHeight(x, z), z }).explosion(false); spawnBurst(x, getHeight(x, z) + 3, z, 26, "fire", 7); showMsg(lit < 4 ? `SIGNALFEUER ${lit}/4 BRENNT` : "ALLE FEUER BRENNEN! HALTE DEN GIPFEL, BIS DIE LETZTEN JÄGER FALLEN", 3.4); if (host) { gainRewards(60, 70); if (lit < 4) lvPack(4, 34, 80, [0, 6, 0, 1]); else { S.end = 1; spawnQueue.length = 0; lvPack(10, 34, 90, [0, 6, 1, 0, 7]); } } } return; }
      LVL.mark.push([x, z, 1.0, 0.55, 0.18]); if (host) S.p[i] = clamp(S.p[i] + (lvNear(x, z, 4.2) ? dt / 3.2 : -dt * 0.25), 0, 1);
    });
    // cold: storm and height bite, every fire warms
    const heat = [[...FROST.camp, 9], ...FROST.fires.filter((f, i) => S.p[i] >= 1).map(f => [...f, 10]), ...fireZones.map(f => [f.x, f.z, 5])]; LVL.warm = heat.some(f => Math.hypot(player.x - f[0], player.z - f[1]) < f[2]);
    LVL.cold = clamp(LVL.cold + (LVL.warm ? 26 : -(1.05 + 1.35 * ENV.rainAmt + 0.35 * clamp(player.y / 30, 0, 1))) * dt, 0, 100);
    if (LVL.cold < 30 && !LVL.hint) { LVL.hint = 1; showMsg("DU ERFRIERST! WÄRM DICH AN EINEM FEUER AUF", 3.4); } if (LVL.cold > 60) LVL.hint = 0;
    if (LVL.cold <= 0 && alive) { LVL.coldT += dt; if (LVL.coldT > 1.1) { LVL.coldT = 0; hurtPlayer(6); frostFlashA = 0.5; } }
    frostFlashA = Math.max(frostFlashA, 0.42 * lvS(38, 0, LVL.cold));
    for (const [x, z] of [FROST.camp, ...FROST.fires.filter((f, i) => S.p[i] >= 1)]) lvFlame(x, getHeight(x, z) + 2.75, z, dt, 1);
    if (host && S.end && !dinos.some(d => d.state !== "DEAD" && hunts(d.kind)) && !spawnQueue.length) { completeMission(); return true; }
  } else if (curMissionIdx === 7 && generator) {
    const w = CANYON.way, g = generator; g.hitFlash = Math.max(0, g.hitFlash - dt * 4); let stop = "";
    if (g.hp <= 0) { if (host) { explode(g.x, g.y + 1.5, g.z, 12, 0, true, 0); showMsg("DIE BERGUNGSRAUPE IST ZERSTÖRT!", 3); endGame(false); } return true; }
    if (!lvNear(g.x, g.z, 17)) stop = "WARTET AUF DICH"; else { const f = w.at(S.s + 5.4), f2 = w.at(S.s + 3.8); if (boulders.some(b => b.alive && Math.min(Math.hypot(b.x - f[0], b.z - f[1]), Math.hypot(b.x - f2[0], b.z - f2[1])) < 1.7 + Math.max(b.sx, b.sz) * 0.7)) stop = "GERÖLL IM WEG: SCHIESS ES FREI"; else if (dinos.some(d => d.kind >= 8 && d.kind < 12 && d.state !== "DEAD" && Math.hypot(d.x - f[0], d.z - f[1]) < 3.6)) stop = "EIN TIER STEHT IM WEG"; }
    if (stop && stop !== S.stop && stop[0] === "G") showMsg("GERÖLL BLOCKIERT DIE RAUPE! SCHIESS ODER SPRENG DEN WEG FREI", 3.4); S.stop = stop; if (!stop) S.s += dt * 2.3;
    const [x, z, a] = w.at(S.s), da = Math.atan2(Math.sin(a - g.yaw), Math.cos(a - g.yaw)); g.x = x; g.z = z; g.yaw += da * Math.min(1, dt * 1.6); const gy = (getHeight(x + Math.sin(a) * 2, z + Math.cos(a) * 2) + getHeight(x - Math.sin(a) * 2, z - Math.cos(a) * 2)) / 2; g.y += (gy - g.y) * Math.min(1, dt * 4); if (!stop) g.y += Math.sin(runTime * 23) * 0.006;
    if (host && lvNear(g.x, g.z, 5.5) && !dinos.some(d => d.state !== "DEAD" && hunts(d.kind) && Math.hypot(d.x - g.x, d.z - g.z) < 9)) g.hp = Math.min(g.maxHp, g.hp + dt * 9);
    if (!stop && Math.random() < dt * 14) { const s = Math.random() < 0.5 ? -1 : 1, c = Math.cos(g.yaw), q = Math.sin(g.yaw); spawnFx(1, g.x + c * s * 1.4 - q * 2.8, g.y + 0.2, g.z - q * s * 1.4 - c * 2.8, (Math.random() - 0.5) * 1.2, 0.7, (Math.random() - 0.5) * 1.2, 0.34, 0.22, 0.13, 0.30, 0.5, 1.8, 0.1, 1.5, 1.4); spawnFx(1, g.x + c * s * 0.75 - q * 2.75, g.y + 3.0, g.z - q * s * 0.75 - c * 2.75, 0, 1.6, 0, 0.09, 0.085, 0.08, 0.35, 0.15, 1.5, 0.4, 0.8, 1); }
    lvHull(g); const e = w.at(w.L); LVL.mark.push([e[0], e[1], 0.3, 1.0, 0.6]);
    if (host && S.s >= w.L - 3) { completeMission(); return true; }
  } else if (curMissionIdx === 8) {
    if (!LVL.lampOn && runTime > 1) { LVL.lampOn = true; if (!player.lamp) toggleLamp(); }
    if (S.esc > 0) {
      S.esc = Math.max(0, S.esc - dt); LVL.mark.push([...CAVE.exit, 0.75, 0.9, 1.0]); lvRocks(dt, false); if (LVL.lit[0] !== 1) { LVL.lit[0] = 1; showBanner("DIE HÖHLE STÜRZT EIN!", "Lauf zum Tageslicht, bevor die Decke fällt", 4); addShake(1.1); SFX.explosion(true); }
      if (Math.random() < dt * 0.55) addShake(0.35); if (host && lvNear(...CAVE.exit, 5)) { completeMission(); return true; } if (host && S.esc <= 0) { addShake(2); endGame(false); return true; }
    } else for (const a of artifacts) if (a.alive) { a.hatch = (a.hatch === undefined ? 14 + Math.random() * 16 : a.hatch) - dt; if (host && a.hatch < 0 && lvNear(a.x, a.z, 34)) { a.hatch = 13; if (dinos.length < 26) for (let i = 0; i < 3; i++) { const q = Math.random() * 6.28; spawnDino(4, a.x + Math.cos(q) * 3, a.z + Math.sin(q) * 3); } } }
  } else if (curMissionIdx === 9) {
    WATER_Y = lerp(ISLES.low, ISLES.high, lvTide(runTime)); const T = levelTide(), key = T.up ? "up" : "down"; if (runTime > 3 && LVL.tide !== key) { if (LVL.tide) showMsg(T.up ? "DIE FLUT KOMMT! RAUS AUS DEN FURTEN" : "EBBE: DIE SANDBÄNKE FALLEN TROCKEN", 3.4); LVL.tide = key; }
    for (const c of supplyCaches) if (c.active) LVL.mark.push([c.x, c.z, 0.3, 1.0, 0.85]);
    if (misProg.caches >= supplyCaches.length) { const [x, z] = ISLES.mast; if (!S.end) { S.end = 1; showMsg("ALLE TEILE BEISAMMEN! ZURÜCK ZUM FUNKMAST", 4); } LVL.mark.push([x, z, 1, 0.85, 0.3]);
      if (host && lvNear(x, z, 9)) { if (S.end === 1) { S.end = 2; lvPack(9, 34, 90, [3, 0, 3, 5, 3]); showBanner("NOTRUF LÄUFT", "Bleib am Mast, bis die Verbindung steht", 3.6); if (NET.on) NET.banner("NOTRUF LÄUFT", "Bleibt am Mast, bis die Verbindung steht", 3.6); } S.call += dt; if (Math.floor(S.call / 9) > Math.floor((S.call - dt) / 9)) lvPack(4, 34, 90, [3, 0, 3, 4]); } if (host && S.call >= 32) { completeMission(); return true; } }
  } else if (curMissionIdx === 10) {
    const V = VULKAN, max = V.h1 - 2.1; if (host) { const low = Math.min(...NET.crew().filter(p => !p.down).map(p => getHeight(p.x, p.z))), gap = low - S.y, D = { EASY: 0.8, HARD: 1.15 }[(NET.on && NET.diff) || PROG.difficulty] || 1; if (runTime > 16) S.y = Math.min(max, S.y + dt * 0.145 * D * (gap < 1.4 ? 0.55 : gap > 9 ? 2.4 : 1)); }
    WATER_Y += (S.y - WATER_Y) * Math.min(1, dt * 2); if (runTime > 14 && !LVL.hint) { LVL.hint = 1; showMsg("DIE LAVA STEIGT! LAUF DIE RAMPE HINAUF", 4); addShake(0.8); SFX.explosion(true); }
    
    if (host) for (const d of dinos) if (d.state !== "DEAD" && d.kind !== 3 && d.y < WATER_Y - 0.1) { d.lavT = (d.lavT || 0) - dt; if (d.lavT <= 0) { d.lavT = 0.5; damageDino(d, d.kind === 2 ? 30 : 60, false, 0, 0, d.x, d.y + 1, d.z, { burn: 3, noPerk: true, noUpgradeMul: true, env: true }); } }
    for (const [i, l] of lavaFields.entries()) if (l.y < WATER_Y) lavaFields.splice(i, 1);
    if (runTime > 20) lvRocks(dt, true); LVL.mark.push([0, 0, 1.0, 0.4, 0.15]);
    if (host && !S.boss && NET.crew().some(p => !p.down && Math.hypot(p.x, p.z) < 25 && getHeight(p.x, p.z) > V.h1 - 3)) { S.boss = 1; spawnQueue.length = 0; const P = NET.any(), l = Math.hypot(P.x, P.z) || 1; spawnDino(2, -P.x / l * 17, -P.z / l * 17); showBanner("DER LAVAKÖNIG", "Der Krater ist seine Arena. Bezwing ihn!", 4.2); if (NET.on) NET.banner("DER LAVAKÖNIG", "Der Krater ist seine Arena. Bezwingt ihn!", 4.2); SFX.roar(10, 2); addShake(0.9); }
    if (host && S.boss && misProg.bossKilled) { completeMission(); return true; }
  }
  return false;
}
function lvFlame(x, y, z, dt, s) { if (Math.hypot(x - player.x, z - player.z) > 90) return; LVL.jit += dt * 26; while (LVL.jit > 1) { LVL.jit--; const a = Math.random() * 6.28, r = Math.random() * 0.45 * s; spawnFx(2, x + Math.cos(a) * r, y + Math.random() * 0.2, z + Math.sin(a) * r, 0, 2.2 + Math.random(), 0, 1, 1, 1, 1, 0.42 * s, 0.5 + Math.random() * 0.4, 1.8, 0.2, 0.6); if (Math.random() < 0.18) spawnFx(5, x, y + 0.6, z, (Math.random() - 0.5) * 2, 3 + Math.random() * 2, (Math.random() - 0.5) * 2, 4.5, 1.6, 0.3, 1, 0.02, 1.2, -1, 0, 0.6); if (Math.random() < 0.12) spawnFx(1, x, y + 1.5, z, ENV.windStrength * 0.6, 2.4, 0.3, 0.09, 0.085, 0.08, 0.4, 0.6, 3.2, 0.4, 1.6, 0.6); } }
// The hull of the vehicle: two discs that push players and animals aside
function lvHull(g) { let c = staticColliders.filter(o => o.crawler); if (!c.length) { c = [{ x: 0, z: 0, r: 1.75, crawler: 1 }, { x: 0, z: 0, r: 1.75, crawler: 1 }]; staticColliders.push(...c); } c.forEach((o, i) => { const k = i ? -1.6 : 1.6; o.x = g.x + Math.sin(g.yaw) * k; o.z = g.z + Math.cos(g.yaw) * k; }); }
// Stones from the roof or bombs from the crater: a shadow of dust first, then the blow. Every screen has its own
function lvRocks(dt, fire) {
  LVL.fell -= dt; if (LVL.fell <= 0) { LVL.fell = fire ? 2.6 + Math.random() * 2.2 : 0.7 + Math.random() * 0.8; const a = Math.random() * 6.28, r = Math.random() < 0.3 ? Math.random() * 2 : 4 + Math.random() * 15, x = player.x + player.vx * 0.9 + Math.cos(a) * r, z = player.z + player.vz * 0.9 + Math.sin(a) * r; LVL.rocks.push({ x, z, t: 1.15, fire }); }
  for (let i = LVL.rocks.length - 1; i >= 0; i--) { const o = LVL.rocks[i], y = Math.max(getHeight(o.x, o.z), WATER_Y); o.t -= dt; if (Math.random() < dt * 30) { const h = o.fire ? 14 * o.t + 1 : Math.min(9, caveTop(o.x, o.z)) - 0.5; if (o.fire) spawnFx(2, o.x + o.t * 9, y + 1 + o.t * 26, o.z + o.t * 4, 0, 1, 0, 1, 1, 1, 1, 0.8, 0.5, 1, 0.6, 1); else spawnFx(1, o.x + (Math.random() - 0.5) * 1.6, y + h, o.z + (Math.random() - 0.5) * 1.6, 0, -5, 0, 0.10, 0.10, 0.12, 0.4, 0.3, 0.9, -4, 0.8, 0.6); if (o.fire) spawnFx(5, o.x + Math.cos(time * 40) * 2.2, y + 0.15, o.z + Math.sin(time * 40) * 2.2, 0, 0.6, 0, 5, 1.6, 0.3, 1, 0.05, 0.5, 0, 0, 0); }
    if (o.t <= 0) { LVL.rocks.splice(i, 1); const d = Math.hypot(player.x - o.x, player.z - o.z); if (d < 2.3 && player.y < y + 2.5) hurtPlayer(o.fire ? 16 : 14, o.x, o.z, 0.2); addShake(0.35, d); spawnBurst(o.x, y + 0.3, o.z, 12, "dust", 6); if (o.fire) spawnBurst(o.x, y + 0.4, o.z, 16, "fire", 6); SFX.from({ x: o.x, y, z: o.z }).explosion(false); for (let k = 0; k < 5; k++) spawnDebris(o.x, y + 0.6, o.z, (Math.random() - 0.5) * 6, 3 + Math.random() * 3, (Math.random() - 0.5) * 6, 0.3 + Math.random() * 0.5, 0.3 + Math.random() * 0.4, 0.3 + Math.random() * 0.5, ...(o.fire ? [0.12, 0.10, 0.10, 6, 0.8] : [0.34, 0.35, 0.42, 6, 0]), false); } }
}
// ---- what the picture needs -------------------------------------------------------------------------
function levelGear(shadow) {
  const b = BIOMES[curBiomeIdx]; if (!b.lv || NET.vs) return; const put = (n, x, z, yaw, glow) => shadow ? gearShadow(n, x, getHeight(x, z), z, yaw, 1) : gearDraw(n, x, getHeight(x, z), z, yaw, 1, glow, -99);
  if (curMissionIdx === 6) for (const [x, z] of [FROST.camp, ...FROST.fires]) put("brazier", x, z, 0.4, 0); if (curMissionIdx === 9) put("mast", ...ISLES.mast, 0.3, 1);
}
let lvLightC = [];
function levelLights(push) {
  const b = BIOMES[curBiomeIdx]; if (!b.lv) return; const f = 0.85 + 0.15 * Math.sin(time * 13) * Math.sin(time * 7.7);
  if (b.id === 3 && misProg.lv && misProg.lv.p) for (const [x, z] of [FROST.camp, ...FROST.fires.filter((q, i) => misProg.lv.p[i] >= 1)]) if (Math.hypot(x - player.x, z - player.z) < 60) push(x, getHeight(x, z) + 3.8, z, 26, 1.0, 0.46, 0.13, 4.2 * f);
  if (b.cave) { if (curMissionIdx === 8 && misProg.lv && misProg.lv.esc > 0) push(CAVE.exit[0], 7, CAVE.exit[1], 30, 0.8, 0.95, 1.1, 5); for (const a of artifacts) if (a.alive && Math.hypot(a.x - player.x, a.z - player.z) < 32) push(a.x, a.y + 2.2, a.z + 0.1, 15, 1.0, 0.25, 0.7, 2.2 * (0.8 + 0.2 * Math.sin(time * 2 + a.x)));
    if (!(Math.hypot(player.x - LVL.lx, player.z - LVL.lz) < 1.5)) { LVL.lx = player.x; LVL.lz = player.z; lvLightC = lvProps.filter(p => p[0] === "crystal" && Math.hypot(p[1] - player.x, p[3] - player.z) < 46).map(p => ({ p, d: Math.hypot(p[1] - player.x, p[3] - player.z) - p[5] * 9 })).sort((x, y) => x.d - y.d).filter((o, i, L) => !L.slice(0, i).some(q => Math.hypot(q.p[1] - o.p[1], q.p[3] - o.p[3]) < 9)).slice(0, 7); }
    for (const { p } of lvLightC) push(p[1], p[2] + 1.6 * p[6], p[3], 15 + p[5] * 5, p[7] + 0.05, p[8] + 0.05, p[9] + 0.05, 2.1 + p[5] * 0.9); }
}
// Tall columns of light over the next goals, so nobody gets lost in a big level
function levelBeams() {
  if (!LVL.mark.length || !lvOn() || state !== "PLAYING") return; bindFx(cylFx); gl.uniform1f(fxU.uFresnel, 0.0); const cave = BIOMES[curBiomeIdx].cave;
  for (const [x, z, r, g, b] of LVL.mark) { const d = Math.hypot(x - player.x, z - player.z), y = Math.max(getHeight(x, z), WATER_Y) + (cave ? 0 : 4), w = cave ? 2.4 : clamp(d * 0.006, 0.12, 0.7); gl.uniform3f(fxU.uColA, r, g, b); gl.uniform3f(fxU.uColB, r, g, b); gl.uniform1f(fxU.uAlpha, (cave ? 0.16 : 0.20) * lvS(6, 22, d) + (cave ? 0.12 : 0)); M4.beam(modelM, x, y, z, x, y + (cave ? 10 : 70), z, w); gl.uniformMatrix4fv(fxU.uModel, false, modelM); gl.drawArrays(gl.TRIANGLES, 0, cylFx.count); }
}
const levelBar = () => {   // [title, value, share, colour]
  if (!lvOn() || !misProg.lv || STUDIO.on) return null; const S = misProg.lv, m = curMissionIdx, mm = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  if (m === 6) { const i = S.p.findIndex((v, k) => v > 0 && v < 1 && Math.hypot(FROST.fires[k][0] - player.x, FROST.fires[k][1] - player.z) < 6); return i >= 0 ? ["FEUER ANZÜNDEN", `${Math.round(S.p[i] * 100)} %`, S.p[i], "#ff9100,#ffd54f"] : [LVL.warm ? "AM FEUER" : "KÖRPERWÄRME", `${Math.ceil(LVL.cold)} %`, LVL.cold / 100, LVL.cold < 35 ? "#448aff,#b3e5fc" : "#ff7043,#ffca28"]; }
  if (m === 7 && generator) return [S.stop || "BERGUNGSRAUPE FÄHRT", `${Math.ceil(generator.hp)} HP`, generator.hp / generator.maxHp, S.stop ? "#ff7043,#ffca28" : "#00b0ff,#64ffda"];
  if (m === 8 && S.esc > 0) return ["EINSTURZ IN", mm(S.esc), S.esc / 85, "#ff1744,#ff9100"];
  if (m === 9) { if (S.call > 0) return ["NOTRUF AM FUNKMAST", `${Math.min(100, Math.round(S.call / 0.32))} %`, S.call / 32, "#ffab00,#fff59d"]; const T = levelTide(); return [T.up ? "FLUT, EBBE IN" : "EBBE, FLUT IN", mm(T.left), 1 - T.k * 0.85, T.up ? "#2962ff,#00b0ff" : "#ffca28,#ffe082"]; }
  if (m === 10 && !S.boss) { const g = Math.max(0, player.y - WATER_Y); return ["LAVA UNTER DIR", `${g.toFixed(0)} m`, g / 12, g < 3 ? "#ff1744,#ff9100" : "#ff6d00,#ffd740"]; } return null;
};
const levelGoal = () => { const S = misProg.lv || {}; return curMissionIdx === 6 ? (S.end ? "Halte den Gipfel" : `Signalfeuer: ${(S.p || []).filter(v => v >= 1).length}/4`) : curMissionIdx === 7 ? `Weg durch die Schlucht: ${Math.min(100, Math.floor((S.s || 0) / CANYON.way.L * 100))} %` : curMissionIdx === 8 ? (S.esc > 0 ? "Raus hier! Folge dem Tageslicht" : `Brutnester zerstört: ${misProg.artifactsDone}/5`) : curMissionIdx === 9 ? (S.end ? "Notruf am Funkmast senden" : `Funkteile: ${misProg.caches}/5`) : S.boss ? "Bezwing den Lavakönig" : `Aufstieg zum Krater: ${Math.max(0, Math.min(100, Math.round((player.y - VULKAN.h0) / (VULKAN.h1 - VULKAN.h0) * 100)))} %`; };
const okLv = (L, S) => { if (!L || typeof L !== "object" || !S) return S; for (const k in S) { const v = L[k]; if (typeof S[k] === "number" && Number.isFinite(v) || typeof S[k] === "string" && typeof v === "string" && v.length < 60) S[k] = v; else if (Array.isArray(S[k]) && Array.isArray(v) && v.length === S[k].length && v.every(Number.isFinite)) S[k] = v; } return S; };   // a host can only send what the level knows
// LEVEL-SPIEL-ENDE
