// PFAD-WEGE-ANFANG (source: tools/pfad/wege.js)
// ---- Worlds of missions 12 to 14: one long way, areas in a row, a narrow gate with steps between each two.
// A trail knows its way, the areas on it (s: how far along, r: how wide), the gates before them and how much every gate climbs.
function lvTrail(P, o) {
  const way = lvPath(P), T = Object.assign({ way, areas: [], gates: [] }, o), n = T.rooms.length;
  for (let i = 0; i < n; i++) { let s = 12 + (way.L - 30) * i / (n - 1); for (let k = 0; k < 60; k++) { const q = s + (k & 1 ? 1 : -1) * Math.ceil(k / 2) * 1.5, p = way.at(q); if (q > 8 && q < way.L - 8 && Math.hypot(p[0], p[1]) < 93 - T.rooms[i] * 0.35) { s = q; break; } } T.areas.push({ s, r: T.rooms[i], l: T.rooms[i] * 1.15 + 5 }); if (i) T.gates.push((T.areas[i - 1].s + s) / 2); }
  T.gates.unshift(0); const c = { d: 0, s: 0, W: 0, H: 0, g: 9 }, dots = []; let memo = null; for (let q = 0; q <= way.L; q += 3) { const p = way.at(q); dots.push(p[0], p[1], q); }
  // d: distance to the way, W: half its width there, H: height of the floor, g: distance to the next gate
  const at = (x, z) => { const w = way.near(x, z); c.d = w.d; c.s = w.s; c.W = T.neck + (noise2(x * 0.09 + 31, z * 0.09 - 7) - 0.5) * 2; c.H = 0; c.g = 1e3;
    for (const a of T.areas) { const q = (w.s - a.s) / a.l; if (q * q < 6) c.W += a.r * Math.exp(-q * q * q * q); }
    if (c.W > 7 && w.d < 26) { let m = 1e9; for (let i = 0; i < dots.length; i += 3) { const X = dots[i] - x, Z = dots[i + 1] - z, q = X * X + Z * Z; if (q < m && Math.abs(dots[i + 2] - w.s) > 48) m = q; } c.W = Math.max(T.neck, Math.min(c.W, (Math.sqrt(m) + w.d) / 2 - 3.6)); }   // a wall stays between two stretches
    for (let i = 1; i < T.gates.length; i++) { const u = w.s - T.gates[i]; c.g = Math.min(c.g, Math.abs(u)); if (u > 8) c.H += T.up; else if (u > -8) { const f = (u + 8) / 16 * 5, k = Math.floor(f); c.H += T.up * (k + lvS(0.45, 0.95, f - k)) / 5; } } return c; };   // five steps
  // The corners of the ground are asked for again with every crater: they are kept
  T.at = (x, z) => { const n = TERRAIN_N + 1, i = (x / WORLD_HALF + 1) * TERRAIN_N / 2, k = (z / WORLD_HALF + 1) * TERRAIN_N / 2, I = Math.round(i), K = Math.round(k); if (Math.abs(i - I) + Math.abs(k - K) > 1e-6 || I < 0 || K < 0 || I >= n || K >= n) return at(x, z);
    if (!memo) memo = new Float64Array(n * n * 5).fill(-1); const o = (K * n + I) * 5; if (memo[o] >= 0) { c.d = memo[o]; c.s = memo[o + 1]; c.W = memo[o + 2]; c.H = memo[o + 3]; c.g = memo[o + 4]; return c; }
    at(x, z); memo[o] = c.d; memo[o + 1] = c.s; memo[o + 2] = c.W; memo[o + 3] = c.H; memo[o + 4] = c.g; return c; };
  for (const a of T.areas) { const p = way.at(a.s); a.r = Math.min(a.r, at(p[0], p[1]).W - 2); }   // as wide as the ground really is
  T.area = s => { let i = 0; while (i < T.gates.length - 1 && s > T.gates[i + 1]) i++; return i; };
  return T;
}
const TRAILS = {
  8: lvTrail([[-44, 90], [0, 84], [46, 88], [82, 62], [40, 50], [0, 56], [-42, 48], [-84, 46], [-94, 20], [-50, 12], [-6, 20], [40, 10], [88, 16], [98, -10], [60, -22], [16, -16], [-30, -26], [-82, -18], [-92, -44], [-52, -58], [-8, -50], [38, -60], [78, -56], [70, -80], [36, -90], [-8, -88], [-40, -92]], { neck: 4.4, up: 2.2, rooms: [6, 9, 11, 9, 13, 11, 10, 12, 11, 7] }),
  9: lvTrail([[88, -46], [90, 0], [86, 46], [62, 80], [52, 40], [58, 0], [50, -44], [54, -84], [24, -98], [18, -52], [26, -8], [16, 40], [22, 92], [-10, 98], [-20, 54], [-12, 8], [-22, -38], [-14, -90], [-44, -88], [-56, -44], [-48, 0], [-58, 42], [-50, 80], [-80, 58], [-90, 16], [-88, -28], [-74, -62]], { neck: 4.2, up: -1.5, rooms: [6, 12, 10, 12, 11, 12, 10, 12, 12, 13] }),
  10: lvTrail([[-70, 66], [-30, 88], [18, 84], [66, 70], [92, 34], [60, 22], [30, 44], [-10, 46], [-46, 32], [-90, 26], [-94, -14], [-58, -8], [-20, 6], [18, -4], [56, -16], [92, -24], [82, -62], [44, -56], [10, -42], [-28, -40], [-64, -52], [-52, -84], [-8, -88], [36, -92]], { neck: 2.5, up: 2.7, rooms: [6, 10, 11, 11, 12, 11, 10, 13, 12, 13] })
};
// Who waits in which area. mode: roam, guard, patrol (up and down the way), sleep
const POSTS = {
  8: [null, ["roam", 4, 4, 4, 4], ["roam", 0, 0, 0], ["patrol", 0, 1], ["sleep", 2], ["roam", 5, 0, 0, 5], ["sleep", 7, 6, 7], ["guard", 14, 14, 15], ["patrol", 6, 1, 6, 0], null],
  9: [null, ["patrol", 14, 14], ["sleep", 0, 0, 0, 0], ["guard", 14, 15, 14], ["patrol", 14, 15], ["guard", 16, 14, 14], ["sleep", 7, 7, 4, 4, 4], ["guard", 15, 16, 14, 15], ["patrol", 14, 14, 6], ["guard", 16, 14, 15, 14, 14]],
  10: [null, ["roam", 3, 3], ["roam", 0, 0, 0], ["guard", 14, 14], ["roam", 3, 3, 3], ["sleep", 7, 5, 5], ["patrol", 6, 6], ["guard", 14, 15, 14], ["patrol", 1, 1, 0], ["guard", 16, 14, 14, 15]]
};
let peakN = null;   // needles of rock that stand in the clouds
const peaks = () => { if (peakN) return peakN; peakN = []; let q = 91; const R = () => (q = (q * 16807) % 2147483647) / 2147483647, T = TRAILS[10]; for (let i = 0; i < 900 && peakN.length < 26; i++) { const x = (R() - 0.5) * 236, z = (R() - 0.5) * 236, r = 3.5 + R() * 4.5, t = T.at(x, z); if (t.d < t.W + r + 7 || peakN.some(p => Math.hypot(p[0] - x, p[1] - z) < p[2] + r + 4)) continue; peakN.push([x, z, r, t.H + 2 + R() * 13]); } return peakN; };
const lvWall = (x, z, e, a, b) => { const q = noise2(x * 0.045 - 30, z * 0.045 + 9); return (a + q * 4) * lvS(0, 3.2, e) + e * 0.10 + (b + noise2(x * 0.06 + 3, z * 0.06) * 5) * lvS(5.5, 8.5, e) + lvS(1, 5, e) * (noise2(x * 0.21 + 7, z * 0.21) - 0.5) * 3; };
const lvFloor = (x, z) => (fbm(x * 0.05, z * 0.05 + 40) - 0.48) * 2.2 + (noise2(x * 0.2, z * 0.2) - 0.5) * 0.4;
const lvStone = (t, c, g) => { const k = (1 - lvS(6.5, 9.5, t.g)) * (1 - lvS(t.W * 0.55, t.W * 0.9, t.d)); return c.map((v, i) => lerp(v, g[i], k)); };   // paved steps at the gates
BIOMES.push({
  id: 8, name: "GRÜNE SCHLUCHT", key: "gorge", lv: true, trail: true, steep: 1.15, waterY: -30, grass: 1, scatter: [0.8, 1.2, 1, 1],
  grassCol: [0.15, 0.27, 0.085], sandCol: [0.36, 0.30, 0.19], rockCol: [0.27, 0.27, 0.225], waterShallow: [0.085, 0.215, 0.155], waterDeep: [0.02, 0.07, 0.072],
  fogTint: [0.42, 0.52, 0.48], hazeCol: [0.66, 0.73, 0.64], fogDensity: 0.0066, skyBias: [1.0, 1.02, 0.96], gradeShadow: [0.92, 1.0, 1.0], gradeMid: [1.0, 1.02, 0.95], gradeHigh: [1.06, 1.02, 0.88], gradeSat: 1.0,
  sky: [[0.6, "CLEAR"], [0.9, "RAIN"], [1, "STORM"]], news: { RAIN: "REGEN: DIE GEGNER HÖREN SCHLECHTER", STORM: "GEWITTER! JETZT HÖRT DICH KAUM JEMAND" }, start: [0, 0, 0], war: 1, hunt: [[0, 6], [1, 2], [4, 4], [6, 2], [5, 2]],
  h(x, z) { const t = TRAILS[8].at(x, z), e = t.d - t.W + (noise2(x * 0.32, z * 0.32 + 8) - 0.5) * 1.8; return t.H + lvFloor(x, z) * lvS(1, 5, t.d) + (e > 0 ? lvWall(x, z, e, 9, 4) : 0); },
  paint(x, z, y, slope, p) { const t = TRAILS[8].at(x, z), k = lvS(0.16, 0.36, slope), m = noise2(x * 0.11 + 5, z * 0.11), w = 1 - lvS(1.2, 2.6, t.d + (m - 0.5) * 1.6), g = [0.13 + p * 0.08, 0.235 + p * 0.11, 0.075 + p * 0.04], q = [0.30, 0.235, 0.15]; return lvStone(t, [0, 1, 2].map(i => lerp(lerp(g[i], q[i], w * 0.75), lerp([0.25, 0.25, 0.21][i], [0.13, 0.20, 0.08][i], m * 0.8) * (0.8 + p * 0.4), k)), [0.30, 0.30, 0.26]); },
  env() { lvDim(ENV.ambSky, 1.75); lvDim(ENV.ambGround, 1.9); lvDim(ENV.lightCol, 1.12); }   // light falls back from wall to wall
}, {
  id: 9, name: "ECHSENLAGER", key: "camp", lv: true, trail: true, dark: true, still: true, steep: 1.15, waterY: -40, dry: true, quiet: true, air: "ash", grass: 0.35, scatter: [1.2, 0, 0, 0], tint: [0.60, 0.62, 0.78],
  grassCol: [0.10, 0.11, 0.09], sandCol: [0.17, 0.15, 0.14], rockCol: [0.13, 0.13, 0.155], waterShallow: [0.05, 0.08, 0.1], waterDeep: [0.01, 0.02, 0.03],
  fogTint: [0.10, 0.12, 0.17], hazeCol: [0.14, 0.17, 0.24], fogDensity: 0.0085, skyBias: [0.9, 0.96, 1.1], gradeShadow: [0.92, 0.97, 1.12], gradeMid: [1.0, 0.99, 1.0], gradeHigh: [1.08, 1.0, 0.90], gradeSat: 1.02,
  sky: [[1, "CLEAR"]], news: {}, wx: { CLEAR: "MONDNACHT", RAIN: "MONDNACHT", STORM: "MONDNACHT" }, start: [0, 0, 0], tone: [0.9, 0.95, 1.05], war: 1, hunt: [[0, 6], [1, 2], [4, 4], [6, 3]],
  h(x, z) { const t = TRAILS[9].at(x, z), e = t.d - t.W + (noise2(x * 0.32, z * 0.32 + 8) - 0.5) * 1.8; return t.H + lvFloor(x, z) * lvS(1, 5, t.d) + (e > 0 ? lvWall(x, z, e, 8, 7) + Math.abs(noise2(x * 0.16, z * 0.16 + 60) - 0.5) * 9 * lvS(3, 8, e) : 0); },
  paint(x, z, y, slope, p) { const t = TRAILS[9].at(x, z), k = lvS(0.14, 0.34, slope), m = noise2(x * 0.09 - 5, z * 0.09 + 2), w = 1 - lvS(1.4, 3.2, t.d + (m - 0.5) * 2); return lvStone(t, [0, 1, 2].map(i => lerp(lerp([0.115, 0.125, 0.085][i] + m * 0.05, [0.20, 0.165, 0.13][i], w), [0.125, 0.125, 0.15][i] * (0.75 + p * 0.5), k)), [0.17, 0.145, 0.115]); },
  env() {
    ENV.wetness = 0; ENV.isNight = true; ENV.starVis = 0.9; ENV.cloudCover = 0.30; lvSet3(ENV.sunDir, [0.3, -0.8, 0.5]); lvSet3(ENV.moonDir, [-0.42, 0.52, -0.74]); lvSet3(ENV.lightDir, [-0.42, 0.52, -0.74]); lvSet3(ENV.lightCol, [0.34, 0.45, 0.68]); lvSet3(ENV.ambSky, [0.130, 0.172, 0.268]); lvSet3(ENV.ambGround, [0.088, 0.098, 0.130]); lvSet3(ENV.shadowTint, [0.72, 0.80, 1]);
    lvSet3(ENV.skyZenith, [0.008, 0.014, 0.034]); lvSet3(ENV.skyMid, [0.018, 0.030, 0.062]); lvSet3(ENV.skyHoriz, [0.050, 0.070, 0.115]); lvSet3(ENV.fogCol, [0.026, 0.036, 0.060]); lvSet3(ENV.hazeCol, [0.045, 0.060, 0.096]); ENV.fogDensity = 0.0078;
  }
}, {
  id: 10, name: "WOLKENGRAT", key: "ridge", lv: true, trail: true, gulf: true, still: true, sky3: 2, steep: 1.3, waterY: -9, dry: true, quiet: true, grass: 0.8, scatter: [1.1, 0.4, 0, 0], tint: [1.05, 0.98, 0.90],
  grassCol: [0.24, 0.26, 0.10], sandCol: [0.46, 0.38, 0.28], rockCol: [0.36, 0.32, 0.29], waterShallow: [1, 0.9, 0.8], waterDeep: [0.7, 0.6, 0.6],
  fogTint: [0.72, 0.60, 0.56], hazeCol: [0.98, 0.76, 0.58], fogDensity: 0.0022, skyBias: [1.04, 0.98, 0.98], gradeShadow: [0.96, 0.96, 1.06], gradeMid: [1.03, 1.0, 0.96], gradeHigh: [1.07, 1.0, 0.90], gradeSat: 1.06,
  sky: [[1, "CLEAR"]], news: {}, wx: { CLEAR: "ÜBER DEN WOLKEN", RAIN: "ÜBER DEN WOLKEN", STORM: "ÜBER DEN WOLKEN" }, start: [0, 0, 0], war: 1, hunt: [[0, 5], [3, 5], [1, 2], [6, 3]],
  h(x, z) { const t = TRAILS[10].at(x, z), d = t.d, W = t.W, H = t.H, e = d - W + (noise2(x * 0.30, z * 0.30 + 8) - 0.5) * 1.6; let h = H + lvFloor(x, z) * 0.8 * lvS(1, 5, d); if (e > 0) h = lerp(h + (noise2(x * 0.4, z * 0.4) - 0.5) * 2, -30, lvS(0, 5.5, e + (noise2(x * 0.17, z * 0.17 + 5) - 0.5) * 3 * lvS(0, 1.5, e)));
    for (const [X, Z, R, T] of peaks()) { const dx = x - X, dz = z - Z; if (dx * dx + dz * dz > R * R * 5) continue; const k = lvLen(dx, dz) / R + (noise2(x * 0.24 + X, z * 0.24) - 0.5) * 0.5; if (k < 1.7) h = Math.max(h, lerp(T * (0.82 + 0.3 * noise2(x * 0.3 + Z, z * 0.3)), -30, lvS(0.35, 1.7, k))); } return h; },
  paint(x, z, y, slope, p) { const t = TRAILS[10].at(x, z), k = lvS(0.14, 0.34, slope), m = noise2(x * 0.08 + 9, z * 0.08), v = y * 0.45 + noise2(x * 0.07, z * 0.07) * 2, b = v - Math.floor(v); return lvStone(t, [0, 1, 2].map(i => lerp(lerp([0.23, 0.255, 0.095][i], [0.43, 0.36, 0.26][i], lvS(0.45, 0.7, m)) * (0.85 + p * 0.3), lerp([0.36, 0.31, 0.275][i], [0.29, 0.245, 0.23][i], b), k)), [0.46, 0.42, 0.37]); },
  env() { ENV.cloudCover = 0.22; lvDim(ENV.lightCol, [1.02, 0.80, 0.60]); lvTo(ENV.skyHoriz, [0.95, 0.56, 0.34], 0.45); lvTo(ENV.hazeCol, [0.90, 0.60, 0.44], 0.5); }   // evening
});
for (const b in TRAILS) { const w = TRAILS[b].way, p = w.at(5), q = w.at(14); BIOMES[b].start = [p[0], p[1], Math.atan2(q[0] - p[0], -(q[1] - p[1]))]; }
// PFAD-WEGE-ENDE
