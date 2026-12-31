// ============================================================================
// 13b. WEAPONS FROM BLENDER (tools/weapons): replace the computed ones above once assets/weapons.js is there
// ============================================================================
const WGUN = {}, WGUN_KEYS = [, "shotgun", "minigun", "rocket", "flame", "tesla", "void", "railgun", "nuke", "orbital", "grenade", "cryo"], vmCamRot = M4.create();
function loadWeaponModels() {
  if (!isWebGL2 || !window.DecompressionStream || /[?&]waffen=alt/.test(location.search)) return;
  const el = document.createElement("script"); el.src = "assets/weapons.js"; el.onerror = () => console.warn("assets/weapons.js fehlt, die berechneten Waffen bleiben aktiv");
  el.onload = async () => {
    const all = window.TK_WEAPONS; window.TK_WEAPONS = null;
    const raw = async (b, T) => new T(await new Response(new Blob([Uint8Array.from(atob(b), c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream("deflate"))).arrayBuffer());
    await Promise.all(WGUN_KEYS.map(async (key, w) => { try {
      const R = all[key]; if (!R) return;
      const [p, u, m, c, t, ix] = await Promise.all([raw(R.p, Uint16Array), raw(R.u, Uint16Array), raw(R.m, Int8Array), raw(R.c, Uint8Array), raw(R.t, Uint8Array), raw(R.i, Int32Array)]);
      const n = R.n, D = new Float32Array(n * 12), I = new Uint32Array(ix.length), im = new Image(); let a = 0;
      for (let i = 0; i < n; i++) { const o = i * 12; for (let k = 0; k < 3; k++) { D[o+k] = R.lo[k] + p[k*n+i] / 65535 * (R.hi[k] - R.lo[k]); D[o+3+k] = m[k*n+i] / 127; D[o+8+k] = (c[k*n+i] / 255) ** 2; } D[o+6] = u[i] / 65535; D[o+7] = 1 - u[n+i] / 65535; D[o+11] = t[i] / 16; }
      for (let i = 0; i < ix.length; i++) I[i] = a += ix[i];
      im.src = R.tex; await im.decode(); const S = GFX.texSize >= 512 && !isMobile ? im.width : im.width / 2, cv = document.createElement("canvas"); cv.width = cv.height = S; const x = cv.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0, S, S);
      if (contextLost) return;
      const tex = uploadTexRGBA(new Uint8Array(x.getImageData(0, 0, S, S).data.buffer), S), buf = gl.createBuffer(), idx = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, D, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idx); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, null);
      const G = { buf, idx, stride: 48, withPart: true, count: Object.keys(R.parts).reduce((a, k) => k[1] === "_" ? a : a + R.parts[k][1], 0), parts: R.parts, tex }, L = R.parts.mag || R.parts.load;
      if (L) { const lo = [9,9,9], hi = [-9,-9,-9]; for (let i = L[0]; i < L[0] + L[1]; i++) for (let k = 0; k < 3; k++) { const v = D[I[i]*12+k]; lo[k] = Math.min(lo[k], v); hi[k] = Math.max(hi[k], v); } G.seat = lo.map((v, k) => (v + hi[k]) / 2); G.low = lo[1]; G.half = (hi[0] - lo[0]) / 2; G.front = !R.parts.mag; }
      gunHandMeshes(); WGUN[w] = G;
    } catch (e) { console.warn("Waffe " + key + " nicht geladen, das berechnete Modell bleibt aktiv:", e); } }));
  };
  if (window.TK_WEAPONS) el.onload(); else document.head.appendChild(el);
}
// ---- Hands for these weapons, same skin and wraps as the archer's (buildBowHand)
// under a fore end: palm up, fingers round the right side, thumb along the left. Origin: middle of the underside, hw: half its width
function gunCupHand(hw) {
  const F = (kx, kz, z, len) => [[kx, -0.0150, kz], [hw + 0.0085, -0.0085, z], [hw + 0.0098, 0.0125 * len, z - 0.003], [hw + 0.0050, 0.0290 * len, z - 0.006]], W = k => [0.43 * k, 0, 0.90 * k], T = (deg, z) => [(hw + 0.0098) * Math.cos(deg * 0.0174533), hw + (hw + 0.0098) * Math.sin(deg * 0.0174533), z];   // the thumb lies round the left side
  return buildBowHand({
    elbow: [-0.235, -0.300, 0.400], wrist: [-0.075, -0.043, 0.052],
    palm: [[[-0.080,-0.046,0.057],W(0.0250),[0,0.0205,0.004]], [[-0.058,-0.032,0.040],W(0.0310),[0,0.0185,0.003]], [[-0.034,-0.0205,0.024],W(0.0365),[0,0.0160,0.001]], [[-0.011,-0.0165,0.009],W(0.0375),[0,0.0125,0]], [[0.002,-0.0155,0.002],W(0.0300),[0,0.0080,0]]],
    pads: [[[-0.034,-0.0140,0.004],[0.0165,0.0150,0.0260]], [[-0.024,-0.0200,0.036],[0.0220,0.0140,0.0180]]],
    fingers: [[F(-0.009,-0.0275,-0.0330,1), 0.0094], [F(-0.001,-0.0085,-0.0125,1.08), 0.0099], [F(0.006,0.0095,0.0080,1), 0.0094], [F(0.011,0.0270,0.0270,0.82), 0.0082]],
    thumb: [[[-0.042,-0.0190,0.016], T(203, 0.002), T(170, -0.012), T(139, -0.024)], 0.0114]
  });
}
// round an upright grip through the origin, side 1: right hand, trigger: index finger reaches forward
function gunHoldHand(side, trigger, g = 1) {   // g: thickness of the grip
  const X = p => [-side * p[0], p[1], p[2]], A = (deg, R, y) => X([R * Math.cos(deg * 0.0174533), y, -R * Math.sin(deg * 0.0174533)]), F = (y, yk, k) => [X([-0.0415 * g, yk, 0.014]), A(125, 0.0330 * g, y), A(125 - 50*k, 0.0300 * g, y), A(125 - 90*k, 0.0275 * g, y)];
  return buildBowHand({
    elbow: X([-0.110, -0.300, 0.430]), wrist: X([-0.020, -0.028, 0.106]),
    palm: [[[-0.020,-0.029,0.111],[0,0.0250,0.010],[0.0215,0,0]], [[-0.022,-0.018,0.084],[0,0.0310,0.008],[0.0190,0,0]], [[-0.029,-0.008,0.054],[0,0.0365,0.004],[0.0165,0,0.002]], [[-0.036,-0.001,0.026],[0,0.0380,0.002],[0.0125,0,0.002]], [[-0.0385,0,0.011],[0,0.0300,0.001],[0.0080,0,0.001]]].map(r => [X(r[0]), r[1], X(r[2])]),
    pads: [[X([-0.0255,0.012,0.054]),[0.0160,0.0290,0.0460]], [X([-0.0265,-0.018,0.060]),[0.0155,0.0290,0.0460]]],
    fingers: [[trigger ? [X([-0.0415,0.028,0.014]), X([-0.0310,0.034,-0.024]), X([-0.0190,0.036,-0.044]), X([-0.0040,0.035,-0.052])] : F(0.0280, 0.0270, 1), 0.0094], [F(0.0075, 0.0075, 1.08), 0.0099], [F(-0.0125, -0.0120, 1), 0.0094], [F(-0.0305, -0.0295, 0.85), 0.0082]],
    thumb: [[X([-0.012,0.017,0.060]), X([0.012,0.034,0.034]), X([0.0285,0.041,0.004]), X([0.0290,0.028,-0.024])], 0.0106]
  });
}
// left hand with one or two shells between thumb and fingers; the shells lie along z at (0.010, 0.007)
function gunPinchHand() {
  return buildBowHand({
    elbow: [-0.170, -0.330, 0.330], wrist: [-0.046, -0.072, 0.086],
    palm: [[[-0.049,-0.076,0.091],[0.0230,0.004,-0.008],[0.004,0.0150,0.012]], [[-0.036,-0.060,0.070],[0.0290,0.004,-0.008],[0.004,0.0145,0.011]], [[-0.018,-0.043,0.048],[0.0350,0.004,-0.008],[0.003,0.0130,0.009]], [[0.000,-0.030,0.030],[0.0350,0.004,-0.006],[0.002,0.0110,0.007]], [[0.007,-0.026,0.022],[0.0290,0.003,-0.005],[0.001,0.0070,0.005]]],
    pads: [[[-0.030,-0.036,0.050],[0.0170,0.0165,0.0250]]],
    fingers: [[[[0.020,-0.028,0.020], [0.040,-0.012,-0.002], [0.040,0.008,-0.020], [0.026,0.016,-0.031]], 0.0094], [[[0.028,-0.031,0.030], [0.046,-0.022,0.010], [0.043,-0.006,-0.008], [0.028,-0.002,-0.018]], 0.0097], [[[0.032,-0.036,0.040], [0.049,-0.036,0.022], [0.041,-0.024,0.004], [0.026,-0.024,0.004]], 0.0092], [[[0.033,-0.042,0.050], [0.046,-0.046,0.036], [0.037,-0.037,0.020], [0.024,-0.037,0.020]], 0.0080]],
    thumb: [[[-0.030,-0.036,0.040], [-0.026,-0.010,0.018], [-0.016,0.007,-0.004], [-0.007,0.014,-0.022]], 0.0112]
  });
}
// where the hands go: left [kind, x, y, z], right [x, y, z, tilt]; middle of the grip or of the underside
const WGUN_HANDS = [, { l: ["wide",0,-0.0335,-0.330], r: [0,-0.058,0.133,-0.24] }, { l: ["hold",0,-0.138,-0.232], r: [0,-0.100,0.099,-0.24] }, { l: ["hold",0,-0.100,-0.350], r: [0,-0.096,0.061,-0.24] }, { l: ["cup",0,-0.0405,-0.400], r: [0,-0.074,0.101,-0.24] },
  { l: ["cup",0,-0.0445,-0.350], r: [0,-0.078,0.106,-0.24] }, { l: ["cup",0,-0.0445,-0.310], r: [0,-0.078,0.106,-0.24] }, { l: ["cup",0,-0.0445,-0.430], r: [0,-0.082,0.106,-0.24] }, { l: ["hold",0,-0.114,-0.324], r: [0,-0.106,0.061,-0.24] },
  { l: null, r: [0,-0.098,-0.039,-0.24] }, { l: ["hold",0,-0.076,-0.424], r: [0,-0.080,0.106,-0.24] }, { l: ["cup",0,-0.0385,-0.375], r: [0,-0.080,0.106,-0.24] }];
const gunHands = { cup: null };
function gunHandMeshes() { if (!gunHands.cup) Object.assign(gunHands, { cup: gunCupHand(0.0230), wide: gunCupHand(0.0330), hold: gunHoldHand(-1, false), mag: gunHoldHand(-1, false, 1.12), right: gunHoldHand(1, true), stock: gunHoldHand(1, true, 1.24), pinch: gunPinchHand() }); return gunHands; }
// a teammate's weapon is indexed, everything else on that path is not
function drawWhole(m) { if (!m.idx) return gl.drawArrays(gl.TRIANGLES, 0, m.count); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.idx); gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_INT, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, null); }
function vmGunMode(G) { gl.uniform1f(wU.uIsVM, 2); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, G.tex); }
function vmHandMode() { gl.uniform1f(wU.uIsVM, 1); bindTexPair(texMetalPair, wU.uTex, wU.uNormTex); }
function drawPart(G, name, M) {
  const P = G.parts[name]; if (!P) return;
  gl.uniformMatrix4fv(wU.uModel, false, M); bindMesh(G); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, G.idx); gl.drawElements(gl.TRIANGLES, P[1], gl.UNSIGNED_INT, P[0] * 4); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, null);
}
// moved by x, y, z and rolled by az around the point c
function drawPartAt(G, name, x, y, z, az, c) {
  M4.translate(tmpM, x + (c ? c[0] : 0), y + (c ? c[1] : 0), z + (c ? c[2] : 0)); M4.mul(tmpM2, modelM, tmpM);
  if (az) { M4.rotZ(tmpM, az); M4.mul(tmpM2, tmpM2, tmpM); } if (c) { M4.translate(tmpM, -c[0], -c[1], -c[2]); M4.mul(tmpM2, tmpM2, tmpM); }
  drawPart(G, name, tmpM2);
}
function drawGun(G, magOut) {
  const w = WEAPONS[player.wep], U = PROG.upg; vmGunMode(G); drawPart(G, "body", modelM);
  if (!magOut) { drawPart(G, "mag", modelM); if (w.mag > 0 || player.reloadTimer > 0) drawPart(G, "load", modelM); }
  if (G.parts.drum) { // revolver: one chamber further per shot
    const n = w.magMax - w.mag; G.turn = Math.abs(n - (G.turn || 0)) > 1.5 ? n : lerp(G.turn || 0, n, 0.25); drawPartAt(G, "drum", 0, 0, 0, G.turn * Math.PI / 3, [0, G.axis || -0.035, 0]);
  }
  if (G.parts.rotor) drawPartAt(G, "rotor", 0, 0, 0, time * 1.7, [0, 0.02, 0]);
  if (U.dmg > 0) drawPart(G, "u_dmg", modelM);
  if (U.mag > 0 && !magOut) drawPart(G, "u_mag", modelM);
  if (U.rof > 0 || U.pCry > 0 || U.pExp > 0) { if (U.pCry > 0) gl.uniform3f(wU.uTint, 0.25, 0.8, 1.2); else if (U.pExp > 0) gl.uniform3f(wU.uTint, 1.3, 0.35, 0.06); else gl.uniform3f(wU.uTint, 1.2, 0.75, 0.2); drawPart(G, "u_rof", modelM); gl.uniform3f(wU.uTint, 1, 1, 1); }
  vmHandMode();
}
