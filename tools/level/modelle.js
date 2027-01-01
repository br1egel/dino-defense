// LEVEL-MODELLE-ANFANG (source: tools/level/modelle.js)
// ---- Machines and landmarks of missions 7 to 11, built with the same kit as generator and turret
Object.assign(GEAR, {
  // recovery vehicle on tracks, drives towards +z
  crawler: [K => {
    const { box, at, lathe, cyl, pipe, bolt, poly } = K, M = GM, o = GC.yellow, d = GC.dark;
    for (const s of [-1, 1]) at([s * 1.32, 0, 0], [0, 0, 0], () => {
      const W = [[-2.35, 0.62, 0.40], [-1.45, 0.42, 0.40], [-0.48, 0.42, 0.40], [0.48, 0.42, 0.40], [1.45, 0.42, 0.40], [2.35, 0.62, 0.40]];
      for (const [z, y, r] of W) at([0, y, z], [0, 0, 90], () => { lathe([[0, -0.26], [r - 0.05, -0.26], [r, -0.22], [r, 0.22], [r - 0.05, 0.26], [r * 0.6, 0.26], [r * 0.5, 0.20], [0, 0.20]], 22, d, M.DARK); lathe([[0.12, 0.2], [0.12, 0.29], [0, 0.30]], 12, GC.steel, M.STEEL); });
      const T = [[-2.35, 1.06], [2.35, 1.06], [2.82, 0.86], [2.86, 0.48], [1.55, -0.02], [-1.55, -0.02], [-2.86, 0.48], [-2.82, 0.86]];
      for (let i = 0; i < 8; i++) { const a = T[i], b = T[(i + 1) % 8], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 0.26)); at([0, a[1], a[0]], [Math.atan2(b[1] - a[1], b[0] - a[0]) * -57.2958, 0, 0], () => { for (let k = 0; k < n; k++) { box(0, 0, (k + 0.5) * l / n, 0.35, 0.035, l / n * 0.46, 0.01, GC.steel, M.STEEL); box(0, 0.045, (k + 0.5) * l / n, 0.33, 0.02, 0.025, 0.005, d, M.DARK); } }); }
      box(0, 1.22, 0, 0.42, 0.05, 2.75, 0.02, o, M.PAINT); box(s * 0.40, 1.05, 0, 0.03, 0.14, 2.6, 0.01, o, M.PAINT);
    });
    box(0, 0.86, 0, 0.92, 0.34, 2.55, 0.05, d, M.DARK); box(0, 1.42, -0.95, 1.42, 0.22, 1.75, 0.04, o, M.PAINT);
    // cab
    at([0, 1.25, 1.55], [0, 0, 0], () => { box(0, 0.55, 0, 1.25, 0.55, 0.85, 0.06, o, M.PAINT); at([0, 1.45, -0.05], [0, 0, 0], () => { box(0, 0, 0, 1.05, 0.42, 0.70, 0.04, GC.dark, M.GLASS); for (const x of [-1.05, 1.05]) for (const z of [-0.70, 0.70]) box(x, 0, z, 0.06, 0.44, 0.06, 0.015, o, M.PAINT); box(0, 0, 0.71, 0.04, 0.42, 0.03, 0.01, o, M.PAINT); box(0, 0.47, 0, 1.18, 0.07, 0.84, 0.03, o, M.PAINT); });
      for (const x of [-0.85, 0.85]) at([x, 0.62, 0.86], [90, 0, 0], () => { lathe([[0.17, 0], [0.17, 0.10], [0.14, 0.12]], 18, d, M.DARK); lathe([[0.14, 0.10], [0, 0.11]], 18, GC.amber, M.LAMP); }); for (const x of [-0.6, 0, 0.6]) at([x, 2.05, 0.55], [90, 0, 0], () => { lathe([[0.12, 0], [0.12, 0.12], [0, 0.12]], 14, GC.white, M.LAMP); });
      box(0, 0.12, 0.90, 1.30, 0.16, 0.08, 0.03, d, M.HAZARD); at([1.0, 2.05, -0.4], [0, 0, 0], () => { cyl(0.10, 0, 0.18, 14, GC.red, M.LAMP); }); });
    // blade in front
    at([0, 0.55, 3.35], [12, 0, 0], () => { box(0, 0, 0, 1.75, 0.55, 0.07, 0.03, GC.steel, M.STEEL); box(0, -0.52, 0.05, 1.75, 0.08, 0.05, 0.02, d, M.DARK); for (const x of [-1, 1]) box(x, -0.05, -0.55, 0.09, 0.09, 0.55, 0.02, o, M.PAINT); });
    // load: two sealed containers with a glowing window, crane
    for (const z of [-0.35, -1.75]) at([0, 1.64, z], [0, 0, 0], () => { box(0, 0.55, 0, 1.15, 0.52, 0.62, 0.05, GC.pale, M.PAINT); for (const s of [-1, 1]) { box(s * 1.16, 0.55, 0, 0.02, 0.24, 0.36, 0.01, GC.cyan, M.SCREEN); for (const q of [-0.5, 0.5]) box(s * 1.16, 0.55, q, 0.05, 0.54, 0.05, 0.015, d, M.DARK); } box(0, 1.09, 0, 0.9, 0.04, 0.42, 0.015, GC.yellow, M.HAZARD); });
    at([-1.15, 1.64, -2.55], [0, 0, 0], () => { cyl(0.14, 0, 1.9, 14, o, M.PAINT); at([0, 1.85, 0], [0, 38, 24], () => { box(0.95, 0, 0, 1.05, 0.10, 0.10, 0.02, o, M.PAINT); pipe([[1.9, -0.05, 0], [1.9, -0.75, 0]], 0.02, 6, d, M.DARK); at([1.9, -0.85, 0], [0, 0, 0], () => lathe([[0.05, 0.1], [0.09, 0], [0, -0.05]], 10, GC.steel, M.STEEL)); }); });
    for (const x of [-0.75, 0.75]) at([x, 1.6, -2.75], [0, 0, 0], () => { cyl(0.09, 0, 1.15, 12, GC.steel, M.STEEL); lathe([[0.11, 0.95], [0.13, 1.0], [0.13, 1.15], [0.09, 1.2]], 12, d, M.DARK); });
  }, true],
  // signal fire: stones, stacked trunks, iron basket
  brazier: [K => {
    const { box, at, ring, lathe, cyl, pipe, blob } = K, M = GM, R = i => hash2(i * 3 + 1, 71);
    ring(11, i => at([1.55 + R(i) * 0.1, 0.12, 0], [R(i) * 40, R(i + 9) * 90, 0], () => blob(0, 0, 0, 0.34 + R(i + 3) * 0.12, 0.24 + R(i + 5) * 0.1, 0.30, 7, 9, [0.17, 0.17, 0.18], M.STONE)));
    ring(6, i => at([1.05, 0.0, 0], [0, 0, 24], () => cyl(0.13, -0.1, 3.0, 10, [0.15, 0.09, 0.05], M.WOOD)), 14);
    for (let l = 0; l < 4; l++) at([0, 0.18 + l * 0.27, 0], [0, l * 90, 0], () => { for (const z of [-0.45, 0.45]) at([-0.85, 0, z], [0, 0, -90], () => cyl(0.14, 0, 1.7, 10, [0.17 + R(l) * 0.05, 0.10, 0.055], M.WOOD)); });
    lathe([[0.42, 2.30], [0.78, 2.72], [0.82, 2.76], [0.86, 2.72], [0.52, 2.26], [0.42, 2.22]], 22, GC.dark, M.DARK); ring(9, () => pipe([[0.45, 2.28, 0], [0.74, 2.68, 0], [0.80, 3.05, 0]], 0.03, 6, GC.dark, M.DARK), 0); lathe([[0.80, 3.03], [0.84, 3.05], [0.80, 3.08]], 22, GC.dark, M.DARK);
  }, true],
  // radio mast on a concrete foot
  mast: [K => {
    const { box, at, ring, lathe, cyl, pipe } = K, M = GM, st = GC.steel, o = GC.red;
    box(0, 0.2, 0, 1.5, 0.3, 1.5, 0.05, GC.stone, M.STONE); const W = y => 0.95 - y * 0.068, H = 11;
    ring(4, () => { pipe([[W(0) * 0.9, 0.4, W(0) * 0.9], [W(H) * 0.9, H, W(H) * 0.9]], 0.055, 8, st, M.STEEL, 2); for (let k = 0; k < 9; k++) { const a = 0.6 + k * 1.15, b = a + 1.15, p = W(a) * 0.9, q = W(b) * 0.9; pipe([[p, a, p], [-q, b, q]], 0.026, 6, k % 2 ? o : GC.white, M.PAINT, 1); pipe([[-p, a, p], [p, a, p]], 0.028, 6, st, M.STEEL, 1); } });
    at([0.0, 8.2, 0.55], [68, 0, 0], () => { lathe([[0, 0], [0.45, 0.06], [0.85, 0.22], [1.15, 0.48], [1.17, 0.50], [0.86, 0.26], [0.45, 0.10], [0, 0.04]], 26, GC.white, M.PAINT); pipe([[0, 0.05, 0], [0, 0.75, 0]], 0.03, 6, GC.dark, M.DARK, 1); lathe([[0.07, 0.72], [0.07, 0.86], [0, 0.88]], 10, GC.dark, M.DARK); });
    pipe([[0, H, 0], [0, H + 2.4, 0]], 0.03, 6, st, M.STEEL, 1); lathe([[0.10, H + 0.05], [0.10, H + 0.22], [0, H + 0.28]], 12, GC.red, M.LAMP);
    at([1.0, 0.5, 1.75], [0, 0, 0], () => { box(0, 0.45, 0, 0.55, 0.45, 0.28, 0.03, GC.olive, M.PAINT); at([0, 0.72, 0.29], [-12, 0, 0], () => box(0, 0, 0, 0.42, 0.17, 0.01, 0.005, GC.cyan, M.SCREEN)); for (let i = 0; i < 5; i++) box(-0.36 + i * 0.18, 0.38, 0.29, 0.05, 0.04, 0.012, 0.004, i === 2 ? GC.red : GC.dark, M.PLASTIC); });
  }, true],
  // brood nest: a warty mound that breathes light, eggs around it
  nest: [K => {
    const { at, ring, blob, pipe } = K, M = GM, R = i => hash2(i * 7 + 3, 19), c = [0.105, 0.075, 0.085];
    blob(0, 0.6, 0, 1.75, 1.0, 1.75, 14, 22, c, M.STONE, (x, y, z) => 1 + 0.24 * (noise2(x * 5 + 9, z * 5 + y * 4) - 0.5)); blob(0, 1.9, 0, 0.95, 1.25, 0.95, 14, 20, c, M.STONE, (x, y, z) => 1 + 0.32 * (noise2(x * 5 + 30, z * 5 + y * 6) - 0.5));
    for (let i = 0; i < 9; i++) at([0, 0, 0], [0, i * 137.5, 0], () => { const y = 0.9 + i * 0.24, r = 1.42 - i * 0.075; blob(r * (y > 1.7 ? 0.66 : 1), y, 0, 0.20, 0.24, 0.20, 9, 12, [0.95, 0.35, 0.75], M.LAMP); });
    ring(9, i => at([1.95 + R(i) * 0.7, 0.22, 0], [R(i) * 30 - 15, 0, R(i + 5) * 30 - 15], () => blob(0, 0.08, 0, 0.23, 0.33, 0.23, 9, 12, [0.42, 0.36, 0.30], M.BONE)), 8);
    ring(7, i => pipe([[1.3, 0.2, 0], [1.9, 0.75 + R(i) * 0.4, 0.2], [2.6, 0.35, 0.5], [3.1, -0.15, 0.6]], t => 0.16 - t * 0.09, 8, c, M.STONE, 4), 20);
    at([0, 3.0, 0], [0, 0, 0], () => ring(5, i => pipe([[0.25, -0.2, 0], [0.5, 0.35, 0], [0.38, 0.85 + R(i) * 0.3, 0]], t => 0.11 - t * 0.08, 7, c, M.STONE, 4)));
  }, true]
});
GEAR_BIG.crawler = 2; GEAR_BIG.mast = 2.2; GEAR_BIG.brazier = 1.6; GEAR_BIG.nest = 1.6;
// LEVEL-MODELLE-ENDE
