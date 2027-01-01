
// LEVEL-WELTEN-ANFANG (source: tools/level/welten.js)
// ---- Worlds of missions 7 to 11. A biome with `lv` builds its own ground (h), paints it (paint), lights it (env) and may close slopes steeper than `steep`.
// surf: what the ground shader lays on it, 1 snow, 2 red rock, 3 cave, 4 coral sand, 5 basalt
const lvLen = (x, z) => Math.sqrt(x * x + z * z), lvS = smoothstep, lvSet3 = (a, b) => { for (let i = 0; i < 3; i++) a[i] = b[i]; }, lvB = (h, to, d, w, e) => { const t = 1 - lvS(w, w + e, d); return h + (to - h) * t; };
// A way through the world: points [x, z, height], rounded, with its length
function lvPath(P) {
  const Q = [], n = P.length, S = [];
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < 5; k++) { const t = k / 5, p = [Math.max(0, i - 1), i, i + 1, Math.min(n - 1, i + 2)].map(j => P[j]); Q.push(p[0].map((_, a) => a > 1 ? p[1][a] + (p[2][a] - p[1][a]) * t : 0.5 * (2*p[1][a] + (p[2][a]-p[0][a])*t + (2*p[0][a]-5*p[1][a]+4*p[2][a]-p[3][a])*t*t + (3*p[1][a]-p[0][a]-3*p[2][a]+p[3][a])*t*t*t))); }
  Q.push(P[n - 1]); let L = 0;
  for (let i = 0; i < Q.length - 1; i++) { const a = Q[i], b = Q[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); S.push({ a, b, l, at: L }); L += l; }
  const o = { L, d: 0, s: 0, h: 0 };
  // nearest point: distance d, how far along s, height h there
  o.near = (x, z) => { let bd = 1e9; for (const g of S) { const dx = g.b[0] - g.a[0], dz = g.b[1] - g.a[1], t = clamp(((x - g.a[0]) * dx + (z - g.a[1]) * dz) / (g.l * g.l), 0, 1), ex = g.a[0] + dx * t - x, ez = g.a[1] + dz * t - z, q = ex * ex + ez * ez; if (q < bd) { bd = q; o.s = g.at + g.l * t; o.h = (g.a[2] || 0) + ((g.b[2] || 0) - (g.a[2] || 0)) * t; } } o.d = Math.sqrt(bd); return o; };
  o.at = s => { s = clamp(s, 0, L); const g = S.find(q => s <= q.at + q.l) || S[S.length - 1], t = (s - g.at) / g.l; return [g.a[0] + (g.b[0] - g.a[0]) * t, g.a[1] + (g.b[1] - g.a[1]) * t, Math.atan2(g.b[0] - g.a[0], g.b[1] - g.a[1])]; };
  return o;
}
const FROST = { lake: [8, 62, 24], way: lvPath([[2, 34, 1.2], [-32, 30, 3.5], [-62, 10, 7], [-44, -12, 11], [-8, -14, 14], [32, -8, 18], [62, -26, 22], [38, -48, 26], [6, -60, 30]]), top: [0, -66, 15, 30],
  camp: [12, 92], fires: [[8, 62], [-61, 9], [33, -8], [0, -68]] };
const CANYON = { way: lvPath([[78, 58], [54, 76], [24, 62], [36, 32], [66, 18], [58, -12], [22, -6], [-6, 22], [-26, 54], [-62, 58], [-80, 22], [-52, 2], [-36, -30], [2, -40], [36, -50], [58, -78], [22, -88]]), rooms: [[60, 70, 6], [62, 4, 9], [-6, 22, 5], [-74, 44, 9], [-38, -26, 7], [34, -52, 6], [24, -86, 9]],
  blocks: [0.17, 0.36, 0.58, 0.8] };
const CAVE = { rooms: [[0, 86, 10], [0, 50, 17], [-50, 58, 16], [52, 52, 15], [0, -2, 28], [-62, 0, 16], [64, -4, 16], [-34, -58, 17], [40, -66, 15], [72, -80, 9]],
  ways: [[[0, 86], [0, 50]], [[0, 50], [-26, 62], [-50, 58]], [[0, 50], [28, 44], [52, 52]], [[0, 50], [6, 24], [0, -2]], [[0, -2], [-34, 8], [-62, 0]], [[0, -2], [36, -10], [64, -4]], [[-50, 58], [-66, 30], [-62, 0]], [[0, -2], [-10, -36], [-34, -58]], [[0, -2], [22, -40], [40, -66]], [[-34, -58], [4, -74], [40, -66]], [[64, -4], [62, -38], [40, -66]], [[40, -66], [58, -70], [72, -80]]].map(lvPath),
  nests: [[-54, 60], [56, 53], [-66, -2], [68, -6], [-38, -62]], lake: [2, -6, 17], exit: [73, -81] };
const ISLES = { land: [[0, 12, 22, 4.2], [52, 40, 16, 3.4], [-50, 44, 17, 3.8], [-66, -14, 16, 3.4], [60, -24, 18, 3.6], [-20, -58, 18, 4.0], [28, -76, 14, 3.0], [4, 74, 13, 3.0]],
  bars: [[0, 1], [0, 2], [2, 3], [1, 4], [3, 5], [5, 6], [6, 4], [0, 7], [0, 3], [2, 7]], rocks: [[64, -34, 6, 19], [-58, 54, 6.5, 22], [-28, -68, 6, 20], [-78, -8, 5, 15], [30, -2, 5, 17], [-30, -20, 6, 21], [30, 72, 6, 18], [88, 14, 7, 24], [-92, 28, 7, 22], [2, -30, 4.5, 14], [84, -62, 7, 21], [-64, -72, 7, 23], [34, -84, 4, 12]],
  parts: [[58, 46], [-46, 50], [-68, -20], [62, -18], [-14, -62]], mast: [2, 8], low: -2.25, high: 0.55, period: 104 };
const VULKAN = { turns: 1.6, r0: 98, r1: 40, h0: 1, h1: 30, top: 34 };
VULKAN.gate = VULKAN.turns * Math.PI * 2 + 1.2 + 0.25;
VULKAN.R = s => s > VULKAN.turns ? VULKAN.top - 6 : VULKAN.r0 + (VULKAN.r1 - VULKAN.r0) * s / VULKAN.turns;
VULKAN.at = (s, off) => { const r = VULKAN.R(s) + (off || 0), a = s * Math.PI * 2 + 1.2; return [Math.cos(a) * r, Math.sin(a) * r]; };
// how far up the ramp a place lies: 0 at its foot, `turns` where it reaches the crater, -1 outside
VULKAN.climb = (x, z) => { const r = Math.hypot(x, z), u = (((Math.atan2(z, x) - 1.2) / (Math.PI * 2)) % 1 + 1) % 1; let s = -1; for (let k = 0; k < 3; k++) if (r <= VULKAN.R(u + k) + 6) s = u + k; return s; };
const lvRim = (h, x, z, r, from, up) => { if (r <= from) return h; const t = Math.min(1, (r - from) / 26), e = lvS(from + 4, from + 14, r); return h + t * t * up + e * ((noise2(x * 0.085 + 40, z * 0.085 - 11) - 0.5) * 15 - Math.abs(noise2(x * 0.19 - 8, z * 0.19 + 23) - 0.5) * 8); };
const isleD = (x, z) => { let h = -7.5 + noise2(x * 0.05 + 3, z * 0.05) * 2; for (const [X, Z, R, H] of ISLES.land) { const q = lvLen(x - X, z - Z) + (noise2(x * 0.09 + X, z * 0.09 - Z) - 0.5) * 7, k = q / R; h = Math.max(h, k < 1 ? 0.9 + (H - 0.9) * (1 - k * k) + (noise2(x * 0.13, z * 0.13 + 7) - 0.5) * 1.1 * (1 - k) : 0.9 - (q - R) * 0.42); } return h; };
let isleBars = null;
const caveD = (x, z) => { let d = 1e9; for (const [X, Z, R] of CAVE.rooms) d = Math.min(d, lvLen(x - X, z - Z) - R); for (const w of CAVE.ways) { w.near(x, z); d = Math.min(d, w.d - 4.6); } return d + (noise2(x * 0.14 + 5, z * 0.14 - 9) - 0.5) * 4.4 + (noise2(x * 0.42, z * 0.42 + 31) - 0.5) * 1.3; };
const caveCeil = (x, z) => { const d = caveD(x, z), h = 5.6 + clamp(-d, 0, 15) * 0.72 + (noise2(x * 0.11 - 3, z * 0.11 + 17) - 0.5) * 3 - Math.pow(Math.abs(noise2(x * 0.31 + 7, z * 0.31) - 0.5) * 2, 2) * 2.4; return Math.max(4.4, h); };
const STRATA = [[0.50, 0.215, 0.105], [0.60, 0.30, 0.15], [0.44, 0.165, 0.085], [0.66, 0.42, 0.25], [0.52, 0.22, 0.12], [0.38, 0.135, 0.075], [0.70, 0.50, 0.33]];
const lvDim = (a, k) => { for (let i = 0; i < 3; i++) a[i] *= Array.isArray(k) ? k[i] : k; }, lvTo = (a, b, t) => mix3(a, a, b, t);
BIOMES.push({
  id: 3, name: "EISGIPFEL", key: "frost", lv: true, war: 2, surf: 1, steep: 1.25, waterY: -30, dry: true, quiet: true, air: "snow", grass: 0, scatter: [0.35, 0, 0, 0], tint: [0.62, 0.68, 0.78], conifer: true,
  grassCol: [0.5, 0.5, 0.5], sandCol: [0.7, 0.75, 0.8], rockCol: [0.19, 0.205, 0.235], waterShallow: [0.1, 0.2, 0.25], waterDeep: [0.02, 0.06, 0.09],
  fogTint: [0.60, 0.69, 0.80], hazeCol: [0.80, 0.86, 0.93], fogDensity: 0.0042, skyBias: [0.94, 1.0, 1.12], gradeShadow: [0.90, 0.98, 1.10], gradeMid: [0.98, 1.00, 1.03], gradeHigh: [1.02, 1.00, 0.98], gradeSat: 0.86,
  sky: [[0.45, "CLEAR"], [0.75, "RAIN"], [1, "STORM"]], news: { RAIN: "ES BEGINNT ZU SCHNEIEN", STORM: "SCHNEESTURM! AN DIE FEUER, BEVOR DU ERFRIERST" }, wx: { CLEAR: "KLAR, FROST", RAIN: "SCHNEE", STORM: "SCHNEESTURM" }, start: [12, 86, 0], tone: [1.45, 1.55, 1.75],
  hunt: [[0, 6], [1, 2], [6, 4], [3, 2], [7, 1]],
  h(x, z) {
    const r = Math.hypot(x, z), n = fbm(x * 0.022 + 5, z * 0.022 - 9) - 0.48, low = n * 7 + 1.2 + (noise2(x * 0.11, z * 0.11 + 4) - 0.5) * 1.1, m = Math.max(0, (36 - z) * 0.325 + n * 12) / 6, f = Math.floor(m), up = 6 * (f + lvS(0.72, 1, m - f)) + (noise2(x * 0.15 + 9, z * 0.15) - 0.5) * 1.6;
    let h = lerp(low, up, lvS(44, 28, z)); const L = FROST.lake, w = FROST.way.near(x, z), T = FROST.top;
    h = lvB(h, w.h, w.d, 5 + n * 3, 4.5); h = lvB(h, T[3], Math.hypot(x - T[0], z - T[1]), T[2], 5); h = lvB(h, 0, Math.hypot(x - L[0], z - L[1]) + (noise2(x * 0.09, z * 0.09 + 50) - 0.5) * 6, L[2], 8);
    return lvRim(h, x, z, r, 99, 34);
  },
  paint(x, z, y, slope, p) { const t = lvS(0.20, 0.36, slope); return [lerp(0.70 + p * 0.10, 0.19 + p * 0.06, t), lerp(0.76 + p * 0.08, 0.205 + p * 0.06, t), lerp(0.85 + p * 0.05, 0.24 + p * 0.06, t)]; },
  env() { const k = ENV.rainAmt; ENV.wetness = 0; ENV.fogDensity *= 1 + k * k * 4.6; const l = 0.12 + 0.88 * lvS(-0.08, 0.2, ENV.sunElev); lvTo(ENV.fogCol, [0.62 * l, 0.70 * l, 0.80 * l], k * 0.85); lvTo(ENV.hazeCol, [0.66 * l, 0.74 * l, 0.84 * l], k * 0.85); lvTo(ENV.skyHoriz, [0.62 * l, 0.70 * l, 0.80 * l], k * 0.8); lvDim(ENV.lightCol, 0.72); lvDim(ENV.ambSky, 0.86); lvTo(ENV.ambGround, ENV.ambSky, 0.55); }
}, {
  id: 4, name: "KNOCHENSCHLUCHT", key: "canyon", lv: true, war: 1, surf: 2, steep: 1.15, maze: true, waterY: -30, dry: true, quiet: true, air: "sand", grass: 0.30, scatter: [1.2, 0, 0, 0], tint: [1.9, 1.08, 0.74],
  grassCol: [0.42, 0.34, 0.14], sandCol: [0.62, 0.36, 0.19], rockCol: [0.50, 0.22, 0.11], waterShallow: [0.1, 0.2, 0.2], waterDeep: [0.02, 0.06, 0.07],
  fogTint: [0.66, 0.46, 0.31], hazeCol: [0.86, 0.66, 0.46], fogDensity: 0.0044, skyBias: [1.12, 0.98, 0.84], gradeShadow: [1.02, 0.95, 0.96], gradeMid: [1.05, 0.99, 0.90], gradeHigh: [1.08, 1.00, 0.86], gradeSat: 1.04,
  sky: [[0.6, "CLEAR"], [1, "RAIN"]], news: { RAIN: "SANDSTURM! DIE SICHT WIRD SCHLECHT" }, wx: { CLEAR: "HEISS", RAIN: "SANDSTURM", STORM: "SANDSTURM" }, start: [80, 57, -2.2], tone: [1.25, 0.95, 0.72],
  hunt: [[0, 6], [1, 2], [4, 4], [5, 3], [7, 2], [3, 1]], bones: [[56, 12], [-68, 46], [-40, -24], [30, -56], [16, 58], [-4, 28]],
  h(x, z) {
    const w = CANYON.way.near(x, z), n = noise2(x * 0.075 + 21, z * 0.075 - 3); let W = 6.2 + n * 3.6; for (const [X, Z, R] of CANYON.rooms) W += R * Math.exp(-((x - X) * (x - X) + (z - Z) * (z - Z)) / 170);
    const d = w.d - W + (noise2(x * 0.32, z * 0.32 + 8) - 0.5) * 1.6, fl = (fbm(x * 0.05, z * 0.05 + 40) - 0.48) * 2.6 + (noise2(x * 0.2, z * 0.2) - 0.5) * 0.35;
    if (d < 0) return fl * (0.35 + 0.65 * lvS(1, 4, w.d));
    const q = noise2(x * 0.045 - 30, z * 0.045 + 9), a = 8 + q * 4, b = 6 + noise2(x * 0.06 + 3, z * 0.06) * 6;
    return fl + a * lvS(0, 3.2, d) + d * 0.10 + b * lvS(6.5, 9.4, d) + (q > 0.62 ? 7 * lvS(11, 13.5, d) : 0) + lvS(1, 5, d) * (noise2(x * 0.21 + 7, z * 0.21) - 0.5) * 2.2;
  },
  paint(x, z, y, slope, p) { const s = STRATA, v = y * 0.62 + noise2(x * 0.05, z * 0.05) * 2.2 + 40, i = Math.floor(v), f = lvS(0.7, 1, v - i), a = s[i % 7], b = s[(i + 1) % 7], t = lvS(0.12, 0.30, slope); return [0, 1, 2].map(k => lerp([0.60, 0.335, 0.17][k] * (0.88 + p * 0.28), lerp(a[k], b[k], f), t)); },
  env() { const k = ENV.rainAmt / 0.65; ENV.wetness = 0; ENV.fogDensity *= 1 + k * k * 4.2; const l = 0.10 + 0.90 * lvS(-0.08, 0.2, ENV.sunElev); lvTo(ENV.fogCol, [0.62 * l, 0.39 * l, 0.22 * l], k * 0.8); lvTo(ENV.hazeCol, [0.70 * l, 0.46 * l, 0.27 * l], k * 0.85); lvTo(ENV.skyHoriz, [0.72 * l, 0.48 * l, 0.29 * l], k * 0.9); lvTo(ENV.skyMid, [0.55 * l, 0.38 * l, 0.25 * l], k * 0.7); }
}, {
  id: 5, name: "KRISTALLHÖHLE", key: "cave", lv: true, surf: 3, steep: 1.2, maze: true, cave: true, still: true, waterY: -1.1, dry: true, quiet: true, air: "dust", grass: 0, scatter: [0.8, 0, 0, 0], tint: [0.50, 0.56, 0.68],
  grassCol: [0.1, 0.1, 0.12], sandCol: [0.14, 0.14, 0.16], rockCol: [0.13, 0.135, 0.165], waterShallow: [0.02, 0.17, 0.19], waterDeep: [0.004, 0.035, 0.055],
  fogTint: [0.02, 0.04, 0.06], hazeCol: [0.02, 0.04, 0.06], fogDensity: 0.012, skyBias: [1, 1, 1], gradeShadow: [0.92, 0.98, 1.12], gradeMid: [1, 1, 1.02], gradeHigh: [1, 1, 1], gradeSat: 1.10,
  sky: [[1, "CLEAR"]], news: {}, wx: { CLEAR: "UNTER TAGE", RAIN: "UNTER TAGE", STORM: "UNTER TAGE" }, start: [0, 88, 0], tone: [1.15, 1.2, 1.45],
  hunt: [[0, 4], [4, 7], [5, 3], [6, 4], [1, 1]],
  h(x, z) {
    const d = caveD(x, z), L = CAVE.lake, q = Math.hypot(x - L[0], z - L[1]) + (noise2(x * 0.12 + 60, z * 0.12) - 0.5) * 7; let h = 0.5 + (fbm(x * 0.06 + 9, z * 0.06) - 0.48) * 2.4 + (noise2(x * 0.3, z * 0.3 + 5) - 0.5) * 0.4; h = lvB(h, -3.4, q, L[2] - 5, 6.5);
    return d <= -0.5 ? h : h + lvS(-0.5, 4.2, d) * 19;
  },
  paint(x, z, y, slope, p) { const t = lvS(0.1, 0.4, slope), g = noise2(x * 0.045 + 3, z * 0.045 - 8); return [lerp(0.125, 0.155, t) * (0.8 + p * 0.5) + g * 0.035, lerp(0.13, 0.15, t) * (0.8 + p * 0.5), lerp(0.155, 0.20, t) * (0.8 + p * 0.5) + (1 - g) * 0.03]; },
  env() {
    ENV.wetness = 0.12; ENV.isNight = true; ENV.starVis = 0; ENV.cloudCover = 0.36; ENV.windStrength = 0.15;
    lvSet3(ENV.lightDir, [0.05, 0.998, 0.03]); lvSet3(ENV.lightCol, [0.006, 0.010, 0.016]); lvSet3(ENV.ambSky, [0.066, 0.100, 0.150]); lvSet3(ENV.ambGround, [0.064, 0.088, 0.122]); lvSet3(ENV.shadowTint, [0.8, 0.86, 1]);
    lvSet3(ENV.fogCol, [0.007, 0.017, 0.029]); lvSet3(ENV.hazeCol, [0.007, 0.017, 0.029]); for (const k of [ENV.skyZenith, ENV.skyMid, ENV.skyHoriz]) lvSet3(k, [0.005, 0.01, 0.018]); ENV.fogDensity = 0.0115; lvSet3(ENV.gradeShadow, [0.9, 0.98, 1.12]); lvSet3(ENV.gradeMid, [0.98, 1.0, 1.04]); lvSet3(ENV.gradeHigh, [1.02, 1.0, 1.02]); ENV.gradeSat = 1.08;
  }
}, {
  id: 6, name: "KORALLENINSELN", key: "isles", lv: true, war: 2, sky3: 2, surf: 4, steep: 1.3, sea: true, waterY: ISLES.high, grass: 1, scatter: [0.5, 1, 0.8, 0.8], tint: [1.02, 1.02, 0.94],
  grassCol: [0.20, 0.34, 0.10], sandCol: [0.78, 0.70, 0.52], rockCol: [0.40, 0.395, 0.36], waterShallow: [0.075, 0.42, 0.40], waterDeep: [0.008, 0.095, 0.17],
  fogTint: [0.50, 0.64, 0.74], hazeCol: [0.74, 0.85, 0.90], fogDensity: 0.0019, skyBias: [0.98, 1.02, 1.06], gradeShadow: [0.94, 1.00, 1.05], gradeMid: [1.01, 1.01, 0.99], gradeHigh: [1.05, 1.01, 0.94], gradeSat: 1.08,
  sky: [[0.7, "CLEAR"], [0.88, "RAIN"], [1, "STORM"]], news: { RAIN: "EIN TROPENSCHAUER ZIEHT ÜBER DIE INSELN", STORM: "GEWITTER ÜBER DEM MEER!" }, start: [6, 24, 0.1],
  hunt: [[0, 4], [3, 6], [5, 3], [4, 3], [1, 1]],
  h(x, z) {
    if (!isleBars) isleBars = ISLES.bars.map(([a, b]) => { const A = ISLES.land[a], B = ISLES.land[b], mx = (A[0] + B[0]) / 2, mz = (A[1] + B[1]) / 2; return lvPath([[A[0], A[1]], [mx + (A[1] - B[1]) * 0.13, mz + (B[0] - A[0]) * 0.13], [B[0], B[1]]]); });
    let h = isleD(x, z), d = 1e9; for (const b of isleBars) d = Math.min(d, b.near(x, z).d); const bar = -0.95 + (noise2(x * 0.1 + 4, z * 0.1) - 0.5) * 0.7; d += (noise2(x * 0.13, z * 0.13 + 90) - 0.5) * 3; h = Math.max(h, d < 3.6 ? bar : bar - (d - 3.6) * 0.48);
    for (const [X, Z, R, H] of ISLES.rocks) { const q = lvLen(x - X, z - Z) + (noise2(x * 0.22 + X, z * 0.22) - 0.5) * 3.4, k = q / R, u = noise2(x * 0.30 + Z, z * 0.30 - X); if (k < 1.4) h = Math.max(h, H * (0.80 + 0.36 * u) * (1 - lvS(0.45, 1.12, k + (noise2(x * 0.62, z * 0.62) - 0.5) * 0.30)) - 1.5 * lvS(1, 1.3, k)); }
    const r = Math.hypot(x, z); return r > 100 ? h - (r - 100) * 0.4 : h;
  },
  paint(x, z, y, slope, p) { const g = lvS(1.35, 2.5, y + (p - 0.5) * 1.1), t = lvS(0.24, 0.42, slope), C = y < -1.6 && noise2(x * 0.3, z * 0.3) > 0.62 ? [0.44, 0.24, 0.26] : [0.80, 0.72, 0.55]; return [0, 1, 2].map(k => lerp(lerp(C[k], [0.20, 0.33, 0.11][k] + p * 0.10, g), [0.40, 0.395, 0.355][k] * (0.8 + p * 0.4), t)); },
  env() { ENV.fogDensity *= 0.9; const l = lvS(-0.02, 0.35, ENV.sunElev) * (1 - ENV.rainAmt) * 0.75; lvTo(ENV.skyHoriz, [0.42, 0.66, 0.80], l); lvTo(ENV.hazeCol, [0.50, 0.72, 0.84], l); lvTo(ENV.skyMid, [0.13, 0.40, 0.70], l); lvTo(ENV.fogCol, [0.40, 0.60, 0.70], l); }
}, {
  id: 7, name: "FEUERBERG", key: "vulkan", lv: true, war: 2, surf: 5, steep: 1.2, lava: true, still: true, waterY: -3, dry: true, quiet: true, air: "ash", grass: 0, sky3: 1, scatter: [1.3, 0, 0, 0], tint: [0.36, 0.33, 0.34],
  grassCol: [0.08, 0.08, 0.08], sandCol: [0.09, 0.08, 0.08], rockCol: [0.075, 0.068, 0.07], waterShallow: [1, 0.3, 0.05], waterDeep: [0.5, 0.05, 0],
  fogTint: [0.16, 0.075, 0.055], hazeCol: [0.42, 0.16, 0.07], fogDensity: 0.0062, skyBias: [1, 0.6, 0.5], gradeShadow: [1.0, 0.92, 0.98], gradeMid: [1.03, 0.98, 0.94], gradeHigh: [1.08, 0.98, 0.86], gradeSat: 1.05,
  sky: [[1, "CLEAR"]], news: {}, wx: { CLEAR: "ASCHEREGEN", RAIN: "ASCHEREGEN", STORM: "ASCHEREGEN" }, start: [0, 0, 0], tone: [0.62, 0.46, 0.42],
  hunt: [[0, 6], [1, 3], [6, 3], [5, 2], [3, 3], [7, 1]],
  h(x, z) {
    const r = Math.hypot(x, z), V = VULKAN, u = (((Math.atan2(z, x) - 1.2) / (Math.PI * 2)) % 1 + 1) % 1, n = noise2(x * 0.08 + 4, z * 0.08), rr = r + (n - 0.5) * 5, H = s => s > V.turns ? V.h1 : V.h0 + (V.h1 - V.h0) * s / V.turns;
    let h = -9 - Math.max(0, r - 112) * 0.2; for (let k = 0; k < 3; k++) { const e = V.R(u + k) + 6; h = lerp(h, H(u + k), 1 - lvS(-1.6, 1.8, rr - e)); }
    if (r < V.top + 3) h = lerp(h, V.h1, 1 - lvS(V.top - 1, V.top + 3, r));
    { let g = Math.atan2(z, x) - V.gate; g = Math.abs(Math.atan2(Math.sin(g), Math.cos(g))); h += (5 + 6 * noise2(x * 0.13 + 50, z * 0.13)) * lvS(25, 28.5, rr) * (1 - lvS(30, 33.5, rr)) * lvS(0.30, 0.52, g) - 1.6 * (1 - lvS(3.5, 6.5, r)); }   // wall of the crater with one gate, pool in its middle
    h += (noise2(x * 0.17 + 11, z * 0.17) - 0.5) * 1.3 + (fbm(x * 0.06, z * 0.06 + 13) - 0.48) * 1.4 * lvS(10, 26, r);
    return h;
  },
  paint(x, z, y, slope, p) { const t = lvS(0.1, 0.35, slope), a = noise2(x * 0.06 - 5, z * 0.06 + 2); return [lerp(0.085 + a * 0.05, 0.068, t) + p * 0.02, lerp(0.078 + a * 0.042, 0.058, t) + p * 0.017, lerp(0.078 + a * 0.04, 0.060, t) + p * 0.016]; },
  env() {
    const f = 0.92 + 0.08 * Math.sin(time * 1.7) * Math.sin(time * 0.61); ENV.wetness = 0; ENV.starVis = 0; ENV.cloudCover = 0.62;
    lvSet3(ENV.lightDir, [-0.62, 0.52, -0.587]); lvSet3(ENV.sunDir, [-0.55, -0.45, -0.7]); lvSet3(ENV.moonDir, [0.55, -0.5, 0.67]); lvSet3(ENV.lightCol, [0.95, 0.42, 0.21]); lvSet3(ENV.ambSky, [0.17, 0.10, 0.092]); lvSet3(ENV.ambGround, [0.25 * f, 0.080 * f, 0.034 * f]); lvSet3(ENV.shadowTint, [0.86, 0.66, 0.66]);
    lvSet3(ENV.skyZenith, [0.022, 0.012, 0.015]); lvSet3(ENV.skyMid, [0.080, 0.026, 0.017]); lvSet3(ENV.skyHoriz, [0.34 * f, 0.088 * f, 0.024 * f]); lvSet3(ENV.fogCol, [0.085, 0.030, 0.020]); lvSet3(ENV.hazeCol, [0.22 * f, 0.062 * f, 0.022 * f]); ENV.fogDensity = 0.0058;
    lvSet3(ENV.gradeShadow, [1.0, 0.92, 0.98]); lvSet3(ENV.gradeMid, [1.03, 0.98, 0.94]); lvSet3(ENV.gradeHigh, [1.08, 0.98, 0.86]); ENV.gradeSat = 1.05;
  }
});
{ const p = VULKAN.at(0.025, 0); BIOMES[7].start = [p[0], p[1], Math.atan2(VULKAN.at(0.12)[0] - p[0], -(VULKAN.at(0.12)[1] - p[1]))]; }
// LEVEL-WELTEN-ENDE
