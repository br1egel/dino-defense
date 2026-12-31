// ============================================================================
// 13c. WORKSHOP: parts that are bought, fitted, seen on the weapon and felt when it fires (models: assets/umbau.js, tools/umbau)
// ============================================================================
// L barrel, V sight, M magazine, A ammunition. x: factors on the weapon, e: what the sheet says where factors do not tell it.
// z: how far the muzzle moves forward, mv: moves with the magazine
const MOD_SLOTS = { L: "Lauf", V: "Visier", M: "Magazin", A: "Munition" };
const HOLO = c => ["V_holo", "Reflexvisier", c, { ads: 1.5, zoom: 0.85, aim: 0.8 }], SCOPE = c => ["V_scope", "Zielfernrohr", c, { ads: 0.6 }, { e: [["4-fache Vergrößerung", 1]] }];
const MODS = {
  0: [["A_fire", "Brandpfeil", 120, { }, { e: [["Setzt Ziel und Boden in Brand", 1], ["Sprengkraft −60 %", 0]] }],
      ["A_barb", "Jagdspitze", 100, { direct: 1.7 }, { e: [["Keine Sprengladung", 0]] }]],
  1: [["L_choke", "Choke", 100, { spread: 0.55, dmg: 0.92, rof: 0.92, snd: 1.07 }, { z: 0.053 }], ["L_long", "Langer Lauf", 140, { spread: 0.8, dmg: 1.12, v: 1.25, ads: 0.6, snd: 0.90 }, { z: 0.17 }], HOLO(90),
      ["M_big", "Verlängertes Rohr", 130, { add: 4, ads: 0.8 }],
      ["A_slug", "Flintenlaufgeschoss", 120, { snd: 0.92 }, { e: [["Ein Geschoss, 150 Schaden", 1], ["Trifft auch auf 80 m", 1], ["Verzeiht aus der Nähe keinen Fehlschuss", 0]] }],
      ["A_fire", "Brandschrot", 140, { }, { e: [["Setzt Ziele in Brand", 1], ["Schaden −25 %", 0]] }]],
  2: [["L_heavy", "Kühlmantel", 170, { spread: 0.6, heat: 0.6, spin: 0.6, snd: 0.94 }, { z: 0.05 }], HOLO(100), ["M_big", "250er Trommel", 170, { mag: 1.667, rel: 1.35 }, { mv: 1 }],
      ["A_ap", "Hartkern", 180, { }, { e: [["Panzer hält nur noch 40 % ab", 1], ["Schaden −10 %", 0], ["Streuung +10 %", 0]] }], ["A_fire", "Brandmunition", 170, { }, { e: [["Setzt Ziele in Brand", 1], ["Schaden −10 %", 0]] }]],
  3: [["L_long", "Startrohr lang", 160, { spd: 2.5, rof: 0.88, snd: 0.92 }, { z: 0.20 }], SCOPE(140),
      ["A_he", "Splitterkopf", 170, { rad: 1.35, dmg: 0.8 }], ["A_heat", "Hohlladung", 210, { direct: 2.6, rad: 0.55, dmg: 0.7 }, { e: [["Durchschlägt Panzer", 1]] }]],
  4: [["L_wide", "Breitdüse", 130, { range: 0.8, fdmg: 0.9, snd: 0.92 }, { z: 0.10, e: [["Breiter Strahl trifft mehrere Ziele", 1]] }], ["L_lance", "Lanze", 140, { range: 1.35, fdmg: 1.05, snd: 1.1, ads: 0.75 }, { z: 0.22 }],
      ["M_big", "Zweiter Tank", 140, { mag: 1.6, rel: 1.3 }, { mv: 1 }], ["A_napalm", "Napalm", 180, { range: 0.9 }, { e: [["Sperrt Wege: jeder Bodentreffer brennt", 1], ["Bodenfeuer brennt 80 % länger", 1], ["Größere Brandflecken", 1]] }]],
  5: [["L_focus", "Bündler", 170, { dmg: 1.4, snd: 1.08 }, { z: 0.05, e: [["Springt nur auf 1 weiteres Ziel", 0]] }], ["L_arc", "Fächer", 170, { dmg: 0.92, snd: 0.94 }, { z: 0.05, e: [["Springt auf 9 weitere Ziele", 1]] }], HOLO(60), ["M_big", "Doppelzelle", 130, { mag: 1.5, rel: 1.25 }, { mv: 1 }]],
  7: [["L_long", "Lange Schienen", 210, { dmg: 1.25, charge: 0.75, snd: 0.9 }, { z: 0.17 }], ["L_fast", "Schnelllader", 200, { charge: 1.5, rof: 1.35, dmg: 0.88, snd: 1.08 }], SCOPE(160), ["M_big", "8er Magazin", 140, { mag: 1.6, rel: 1.25 }, { mv: 1 }]],
  10: [["L_long", "Langer Lauf", 140, { spd: 1.35, rof: 0.92, snd: 0.93 }, { z: 0.175 }], HOLO(50), ["A_frost", "Frostgranate", 170, { dmg: 0.6 }, { e: [["Bremst Ziele 4 s auf halbes Tempo", 1]] }], ["A_impact", "Aufschlagzünder", 130, { dmg: 1.15 }, { e: [["Zündet beim ersten Aufprall", 1], ["Springt nicht mehr hoch", 0]] }]],
  11: [["L_focus", "Fokusdüse", 160, { v: 1.5, spread: 0.4, rof: 0.88, snd: 1.07 }, { z: 0.08 }], HOLO(100), SCOPE(130), ["M_big", "Doppelzelle", 130, { mag: 1.5, rel: 1.25 }, { mv: 1 }], ["A_spike", "Eisdorn", 160, { }, { e: [["Schaden +20 %", 1], ["Bremst nur halb so lang", 0]] }]]
};
const MOD = {};
for (const w in MODS) MODS[w] = MODS[w].map(([id, name, cost, x, o]) => MOD[w + "." + id] = Object.assign({ id, name, cost, x, w: +w, s: id[0], z: 0, e: [] }, o));
const newMods = () => ({ own: {}, fit: {} });
function loadMods(d) { // only parts that exist and were paid for
  const M = newMods(), own = d && d.own || {}, fit = d && d.fit || {};
  for (const k in MOD) if (own[k] === 1) M.own[k] = 1;
  for (const w in MODS) for (const s in MOD_SLOTS) { const id = fit[w] && fit[w][s]; if (typeof id === "string" && id[0] === s && M.own[w + "." + id]) (M.fit[w] || (M.fit[w] = {}))[s] = id; }
  return M;
}
// in a duel everybody shoots the same weapons
function modF(k, w = player.wep) { const f = !NET.vs && PROG.mods.fit[w]; let r = 1; if (f) for (const s in f) { const v = MOD[w + "." + f[s]].x[k]; if (v !== undefined) r *= v; } return r; }
function modOn(id, w = player.wep) { const f = !NET.vs && PROG.mods.fit[w]; return !!f && f[id[0]] === id; }
const modAdd = w => modOn("M_big", w) ? MOD[w + ".M_big"].x.add || 0 : 0;
const modVolley = w => w === 1 ? (modOn("A_slug", 1) ? 21 : modOn("A_fire", 1) ? 22 : 1) : w === 2 ? (modOn("A_ap", 2) ? 23 : modOn("A_fire", 2) ? 24 : 2) : w === 11 && modOn("A_spike", 11) ? 25 : w;
const _muz = [0, 0, 0];
function muzzlePt() { const w = player.wep, K = (VMW[w] || VMW[1])[3], id = modAt(w, "L"); _muz[0] = K[0]; _muz[1] = K[1]; _muz[2] = K[2] - (id ? MOD[w + "." + id].z : 0); return _muz.slice(); }
const hasScope = () => { const f = PROG.mods.fit[player.wep]; return !!f && f.V === "V_scope" && !NET.vs; };
const scopeK = () => hasScope() ? smoothstep(0.86, 0.97, player.adsAmt) : 0;
const scopeSens = () => 1 - 0.62 * scopeK();
let blastFrost = 0;

function fitMod(k, on) {
  const m = MOD[k], w = WEAPONS[m.w], f = PROG.mods.fit[m.w] || (PROG.mods.fit[m.w] = {});
  if (on) f[m.s] = m.id; else delete f[m.s];
  // other rounds or another magazine: what was loaded goes back into the bag and has to be loaded anew (setScreen starts it)
  const refill = (m.s === "A" || m.s === "M") && w.magMax > 0 && !NET.vs, held = player.wep === m.w, had = w.mag; if (refill) { w.res += w.mag; w.mag = 0; if (held) { player.reloadTimer = 0; VM.T.fill(0); BENCH.reload = true; } }
  applyUpgradesToPlayer(false); if (refill && !held) { w.mag = Math.min(had, w.magMax, w.res); w.res -= w.mag; }   // a weapon on the belt is loaded at the table, with no more than was in it
  saveProgress(); updateHUD(); loadModModels();
}
function buyMod(k) {
  const m = MOD[k]; if (!m || PROG.mods.own[k] || PROG.credits < m.cost) { SFX.empty(); return false; }
  PROG.credits -= m.cost; PROG.mods.own[k] = 1; SFX.deploy(); fitMod(k, true); return true;
}

// ---- models
const WMOD = {}; let modLoad = 0;
function loadModModels() { // only when a part is fitted or the workshop opens: most players never need the file at the start
  if (modLoad || !isWebGL2 || !window.DecompressionStream || /[?&]waffen=alt/.test(location.search)) return;
  modLoad = 1; const el = document.createElement("script"); el.src = "assets/umbau.js"; el.onerror = () => { modLoad = 2; setTimeout(() => { modLoad = 0; }, 20000); el.remove(); console.warn("assets/umbau.js fehlt, Anbauteile wirken, sind aber nicht zu sehen"); if (state === "BENCH") $("bNote").textContent = "Modelle nicht geladen. Die Teile wirken trotzdem."; };
  el.onload = async () => { const all = window.TK_MODS; window.TK_MODS = null; await Promise.all(Object.keys(all).map(async key => { try { const G = await gunMesh(all[key]); if (G) WMOD[key === "bench" ? key : WGUN_KEYS.indexOf(key)] = G; } catch (e) { console.warn("Anbauteile " + key + " nicht geladen:", e); } })); };
  if (window.TK_MODS) el.onload(); else document.head.appendChild(el);
}
// which part sits in slot s: the fitted one, or the one just looked at in the workshop
const modAt = (w, s) => { const T = state === "BENCH" && BENCH.look; if (T && T.w === w && T.s === s) return T.id; if (NET.vs && state !== "BENCH") return; const f = PROG.mods.fit[w]; return f && f[s]; };
// how 'M' places the parts: magazine off when it is out of the weapon, drum: matrix of the revolver
function drawMods(w, M, magOut, loaded, drum) {
  const X = WMOD[w]; if (!X) return;
  vmGunMode(X);
  for (const s in MOD_SLOTS) {
    const id = modAt(w, s); if (!id) continue; const m = MOD[w + "." + id];
    if (m.mv && magOut) continue;
    if (s === "A") { if (w === 11 && magOut) continue; drawPart(X, "S" + id.slice(1), M); if (w === 3 && (magOut || !loaded)) continue; if (w === 10) { drawPart(X, id, drum || M); continue; } }
    drawPart(X, id, M);
  }
}
function drawModMag(w, x, y, z, az, c) { const X = WMOD[w], m = modAt(w, "M"), a = modAt(w, "A"); if (!X) return; vmGunMode(X); if (m && MOD[w + "." + m].mv) drawPartAt(X, m, x, y, z, az, c); if (w === 11 && a) drawPartAt(X, a, x, y, z, az, c); }
// parts of the weapon itself that give way to a fitted one
const HIDE = { sight: "V", shells: "A" }, modHides = (w, n, has = s => modAt(w, s)) => { const s = HIDE[n] || w === 2 && (n === "mag" || n === "u_mag") && "M"; return !!s && !!WMOD[w] && !!has(s); };
// what a teammate has fitted travels as one number: three bits per slot
const modCode = w => { const f = PROG.mods.fit[w]; let c = 0, i = 0; for (const s in MOD_SLOTS) { if (f && f[s]) c |= MODS[w].filter(m => m.s === s).findIndex(m => m.id === f[s]) + 1 << i; i += 3; } return c; };
const piece = (G, n) => { const P = G.parts[n]; if (!P) return null; const L = G.pieces || (G.pieces = {}); return L[n] || (L[n] = Object.assign({}, G, { count: P[1], from: P[0] * 4 })); };
function mateGun(draw, p, M, old) {
  const w = p.wep, G = WGUN[w], c = NET.vs ? 0 : p.md | 0; if (!G) return draw(old, M); if (!c || !MODS[w]) return draw(G, M);
  loadModModels(); const X = WMOD[w]; if (!X) return draw(G, M);
  if (p.mdKey !== w * 4096 + c) {   // the list of pieces only changes with the weapon
    const on = Object.keys(MOD_SLOTS).map((s, i) => MODS[w].filter(m => m.s === s)[(c >> i * 3 & 7) - 1]).filter(m => m), has = s => on.some(m => m.s === s);
    p.mdKey = w * 4096 + c; p.mdList = [...Object.keys(G.parts).filter(n => n[1] !== "_" && !modHides(w, n, has)).map(n => piece(G, n)), ...on.flatMap(m => [m.s === "A" && piece(X, "S" + m.id.slice(1)), piece(X, m.id)]).filter(q => q)];
  }
  for (const q of p.mdList) draw(q, M);
}

// ---- the workshop: the weapon lies on the table, left side up
const BENCH = { w: 1, look: null, yaw: 0, tilt: 0, foc: "", at: [0, 0], D: 1.2, drag: null, from: "START", back: "START" };
const BENCH_LIGHT = { lightDir: [-0.55, 0.72, 0.42], lightCol: [2.0, 1.75, 1.42], ambSky: [0.13, 0.165, 0.22], ambGround: [0.07, 0.05, 0.035], shadowTint: [1, 1, 1], fogDensity: 0, wetness: 0, stormFlash: 0, overcast: 0 };
const bM = { V: M4.create(), T: M4.create(), G: M4.create(), S: M4.create(), I: M4.create(), B: M4.create() };
const OLDGUN = () => [bowMesh, shotgunMesh, minigunBodyMesh, rocketLauncherMesh, flamethrowerMesh, lightningGunMesh, 0, railgunMesh, 0, 0, grenadeLauncherMesh, cryoRifleMesh];
function benchGun(w, M) {
  const G = WGUN[w], U = PROG.upg;
  if (!G) { vmHandMode(); gl.uniformMatrix4fv(wU.uModel, false, M); const m = OLDGUN()[w]; bindMesh(m); gl.drawArrays(gl.TRIANGLES, 0, m.count); if (w === 0) { const id = modAt(0, "A"); if (!BENCH.str) { const mb = createMeshBuilder(true); mb.addTube([0, -BOW_TIP_Y, BOW_TIP_Z], [0, BOW_TIP_Y, BOW_TIP_Z], 0.0012, 0.0012, 5, [0.5, 0.48, 0.42], [0.5, 0.48, 0.42], MAT_R, false, false); BENCH.str = mb.upload(); } bindMesh(BENCH.str); gl.drawArrays(gl.TRIANGLES, 0, BENCH.str.count); M4.translate(tmpM, -0.022, 0, -0.17); M4.mul(tmpM2, M, tmpM); M4.rotX(tmpM, Math.PI / 2); M4.mul(tmpM2, tmpM2, tmpM); gl.uniformMatrix4fv(wU.uModel, false, tmpM2); const am = arrowOf(id); bindMesh(am); gl.drawArrays(gl.TRIANGLES, 0, am.count); } return; }
  vmGunMode(G);
  for (const n in G.parts) { if (modHides(w, n)) continue; if (n === "u_dmg" && !U.dmg || n === "u_mag" && !U.mag || n === "u_rof" && !(U.rof || U.pCry || U.pExp)) continue; drawPart(G, n, M); }
  drawMods(w, M, false, true, null);
}
const sideOf = (G, z) => { const { bx, by, ly, z0, dz } = G.prof; let x = -9, y = 0, l = 9; for (let q = Math.max(0, (z - 0.017 - z0) / dz | 0); q <= Math.min(bx.length - 1, (z + 0.017 - z0) / dz | 0); q++) { if (bx[q] > x) { x = bx[q]; y = by[q]; } l = Math.min(l, ly[q]); } return x > -9 ? [x, y, l] : null; };
const arrowOf = id => id === "A_fire" ? fireArrowMesh : id === "A_barb" ? barbArrowMesh : arrowMesh;
// two rubber blocks carry the weapon, lying (up 0) or standing (up 1), so that nothing sinks into the table or floats above it
function benchRests(V, h, G, up) {
  if (!G || !G.prof) return; if (!BENCH.block) { const mb = createMeshBuilder(true), c = [0.045, 0.044, 0.042]; mb.addChamferBox(0, 0.5, 0, 0.5, 0.5, 0.5, 0.06, c, MAT_R); BENCH.block = mb.upload(); }
  const m = bM.I; vmHandMode(); gl.uniform1f(wU.uMetal, 0); gl.uniform1f(wU.uRough, 0.9); bindMesh(BENCH.block);
  for (const q of up > 0.5 ? G.rest.slice(0, 1) : G.rest) {   // standing it rests on the front block and its own grip
    const s = sideOf(G, q); if (!s) continue; const t = up > 0.5 ? h + s[2] : h - s[0], a = t * Math.abs(up * 2 - 1); if (a < 0.012) continue; m.fill(0); m[0] = 0.034; m[5] = a - 0.0045; m[10] = 0.085; m[12] = q; m[13] = 0.0050; m[14] = up > 0.5 ? 0 : -s[1]; m[15] = 1; M4.mul(tmpM, V, m); gl.uniformMatrix4fv(wU.uModel, false, tmpM); gl.drawArrays(gl.TRIANGLES, 0, BENCH.block.count); }
  gl.uniform1f(wU.uMetal, 0.78); gl.uniform1f(wU.uRough, 0.28);
}
function benchHeight(w, G, side) { // the widest part on the lower side decides how high the weapon lies
  if (!G) return 0.05; let h = 0; const U = PROG.upg, X = WMOD[w];
  for (const n in G.parts) if (!modHides(w, n) && !(n === "u_dmg" && !U.dmg || n === "u_mag" && !U.mag || n === "u_rof" && !(U.rof || U.pCry || U.pExp))) h = Math.max(h, G[side][n]);
  if (X) for (const s in MOD_SLOTS) { const id = modAt(w, s); if (id) h = Math.max(h, X[side][id] || 0, X[side]["S" + id.slice(1)] || 0); }
  return h;
}
function drawBench(aspect) {
  const B = BENCH, G = WGUN[B.w], X = WMOD.bench, S = {}, pf = B.pf || 0.4, dt = Math.min(0.05, Math.max(0, time - (B.t || time))); B.t = time;
  gl.clearColor(0.010, 0.011, 0.012, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.clearColor(ENV.fogCol[0], ENV.fogCol[1], ENV.fogCol[2], 1);
  for (const k in BENCH_LIGHT) { S[k] = ENV[k]; ENV[k] = BENCH_LIGHT[k]; }
  // the view follows the slot that is being worked on: muzzle, sight, magazine
  const bar = modAt(B.w, "L"), lo = (G ? G.lo[2] : -0.36) - (bar ? MOD[B.w + "." + bar].z : 0), hi = G ? G.hi[2] : 0.36, mid = (lo + hi) / 2, half = (hi - lo) / 2 + 0.07, fov = 0.60, tan = Math.tan(fov / 2);
  const whole = Math.max(half / (tan * aspect * (1 - pf)), 0.62), near = whole * 0.70, F = { "": [mid, whole], L: [lerp(lo, mid, 0.42), near], V: [-0.02, whole * 0.52], M: [lerp(hi, mid, 0.55), near], A: [mid, whole * 0.95] }[B.w ? B.foc : ""], k = 1 - Math.exp(-dt * 5);
  if (!B.set) { B.set = 1; B.at[0] = F[0]; B.D = F[1]; } B.at[0] += (F[0] - B.at[0]) * k; B.D += (F[1] - B.D) * k;
  if (!B.drag) { const e = Math.exp(-dt * 0.9); B.yaw *= e; B.tilt *= e; }
  const yaw = B.yaw + (B.yv = lerp(B.yv || 0, B.foc === "V" ? 0.62 : 0, k)) + Math.sin(time * 0.35) * 0.05, el = clamp((B.el = lerp(B.el || 1.02, B.foc === "V" ? 0.50 : 1.02, k)) + B.tilt, 0.35, 1.45), tx = B.at[0], up = B.up = B.set === 2 ? lerp(B.up, B.foc === "V" ? 1 : 0, k) : B.foc === "V" ? 1 : 0, ty = lerp(0.05, (B.h || 0.1) + 0.05, up), tz = B.w ? -0.01 : 0;
  M4.lookAt(bM.V, tx + Math.sin(yaw) * Math.cos(el) * B.D, ty + Math.sin(el) * B.D, tz + Math.cos(yaw) * Math.cos(el) * B.D, tx, ty, tz, 0, 1, 0);
  M4.perspective(vmProjM, fov, aspect, 0.05, 12); vmProjM[8] = pf;
  gl.useProgram(worldProg); setAttribMask(0b11111); gl.uniformMatrix4fv(wU.uProj, false, vmProjM); gl.uniformMatrix4fv(wU.uView, false, identM);
  setCommonLightUniforms(wU, 0, 0, 0, false, [0, 0, 0, 1]);
  { const l = ENV.lightDir, V = bM.V; gl.uniform3f(wU.uLightDir, V[0]*l[0] + V[4]*l[1] + V[8]*l[2], V[1]*l[0] + V[5]*l[1] + V[9]*l[2], V[2]*l[0] + V[6]*l[1] + V[10]*l[2]); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) vmCamRot[j*4+i] = V[i*4+j]; gl.uniformMatrix4fv(wU.uCamRot, false, vmCamRot); }
  gl.uniform3f(wU.uVMWorldPos, 0, 500, 0); gl.uniform1f(wU.uWind, 0); gl.uniform1f(wU.uUseHeat, 0); gl.uniform1f(wU.uIsTerrain, 0); gl.uniform1f(wU.uPomScale, 0); gl.uniform1f(wU.uUseTex, 1); gl.uniform1f(wU.uUseNorm, 1);
  gl.uniform1f(wU.uRough, 0.28); gl.uniform1f(wU.uMetal, 0.78); gl.uniform1f(wU.uEmissive, 0.04); gl.uniform3f(wU.uTint, 1, 1, 1);
  vmLP.fill(0); vmLC.fill(0);   // a cool strip of light from behind draws the edges, a warm lamp hangs over the vice
  for (const [i, x, y, z, r, c] of [[0, tx - 0.35, 0.34, -0.62, 2.2, [0.55, 0.72, 1.0]], [1, tx + 0.40, 0.40, -0.55, 2.2, [0.50, 0.66, 0.95]]]) { const q = mulPt(bM.V, [x, y, z]); vmLP.set([q[0], q[1], q[2], r], i * 4); vmLC.set([...c, 1], i * 4); }
  gl.uniform4fv(wU.uLampPos, new Float32Array(16)); gl.uniform4fv(wU.uPointPos, vmLP); gl.uniform4fv(wU.uPointCol, vmLC);
  // weapon to table: muzzle to the left, sights away from the viewer, resting on its right side
  const T = bM.T; T.fill(0); T[1] = -1; T[6] = -1; T[8] = 1; if (B.w) { // while a sight is chosen the weapon stands on its blocks, otherwise the body hides it
    const c = Math.cos(up * Math.PI / 2), s = Math.sin(up * Math.PI / 2), h = benchHeight(B.w, G, "wide") * c + benchHeight(B.w, G, "deep") * s + 0.006; B.h = B.hw === B.w && B.h ? lerp(B.h, h, k) : h; B.hw = B.w; T[13] = B.h; T[1] = -c; T[2] = -s; T[5] = s; T[6] = -c;
  } T[15] = 1; if (!B.w) { T.fill(0); T[1] = 1; T[4] = -1; T[10] = 1; T[13] = 0.034; T[14] = 0.04; T[15] = 1; }
  B.set = 2;
  if (X) {
    M4.rotY(tmpM, -Math.PI / 2); M4.mul(bM.B, bM.V, tmpM); vmGunMode(X); drawPart(X, "body", bM.B);
    // soft shadow: the weapon pressed flat onto the table along a few directions of light; what lies there gets darker once per direction
    const n = CFG.quality === "low" ? 1 : CFG.quality === "med" ? 5 : 9, d = Math.pow(0.30, 1 / n), P = bM.S; gl.disable(gl.CULL_FACE);
    for (let i = 0; i < n; i++) {
      const a = i * 2.4, q = 0.17 * Math.sqrt(i / n), lx = -0.52 + Math.cos(a) * q, lz = 0.52 + Math.sin(a) * q;
      P.fill(0); P[0] = P[10] = P[15] = 1; P[4] = -lx; P[6] = -lz; P[13] = 0.0052; M4.mul(bM.I, P, T); M4.mul(bM.G, bM.V, bM.I);
      gl.clear(gl.DEPTH_BUFFER_BIT); gl.colorMask(false, false, false, false); benchGun(B.w, bM.G); if (B.w) { M4.mul(bM.G, bM.V, P); benchRests(bM.G, B.h, G, up); } gl.colorMask(true, true, true, true);
      gl.enable(gl.BLEND); gl.blendColor(d, d, d, 1); gl.blendFunc(gl.ZERO, gl.CONSTANT_COLOR); gl.depthFunc(gl.GREATER); gl.depthMask(false);
      gl.enable(gl.CULL_FACE); if (!B.sheet) { const mb = createMeshBuilder(true); mb.addChamferBox(0, 0, 0, 1.1, 0.0002, 0.5, 0.0001, [1, 1, 1], MAT_M); B.sheet = mb.upload(); } M4.translate(tmpM, 0, 0.0045, 0); M4.mul(bM.G, bM.V, tmpM); vmHandMode(); gl.uniformMatrix4fv(wU.uModel, false, bM.G); bindMesh(B.sheet); gl.drawArrays(gl.TRIANGLES, 0, B.sheet.count); gl.disable(gl.CULL_FACE);
      gl.disable(gl.BLEND); gl.depthFunc(gl.LESS); gl.depthMask(true);
    }
    gl.enable(gl.CULL_FACE); gl.clear(gl.DEPTH_BUFFER_BIT); gl.colorMask(false, false, false, false); vmGunMode(X); drawPart(X, "body", bM.B); gl.colorMask(true, true, true, true);
  }
  if (B.w) benchRests(bM.V, B.h, G, up); M4.mul(bM.G, bM.V, T); benchGun(B.w, bM.G);
  gl.uniform1f(wU.uIsVM, 0); for (const k in S) ENV[k] = S[k];
}
