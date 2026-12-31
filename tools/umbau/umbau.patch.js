const U = f('umbau.js'), B = f('werkbank.js');
// --- data and models
rep('const SAVE_KEY = "turokrieger4_save_v1";', U.slice(0, U.indexOf('// ---- models')) + 'const SAVE_KEY = "turokrieger4_save_v1";');
rep('pCry: 0, pDrn: 0 }\n};', 'pCry: 0, pDrn: 0 },\n  mods: newMods()\n};');
rep('PROG.upg[def.id] = clamp(Math.floor(Number(d.upg[def.id]) || 0), 0, def.max);\n      }', 'PROG.upg[def.id] = clamp(Math.floor(Number(d.upg[def.id]) || 0), 0, def.max);\n      }\n      PROG.mods = loadMods(d.mods);');
rep('for (const k in PROG.upg) PROG.upg[k] = 0;', 'for (const k in PROG.upg) PROG.upg[k] = 0;\n  PROG.mods = newMods();');
rep('return NET.vs ? 1 : 1 / (1 + PROG.upg.rof * 0.12); }', 'return NET.vs ? 1 : 1 / (1 + PROG.upg.rof * 0.12) / modF("rof"); }');
rep('return NET.vs ? 1 : 1 / (1 + PROG.upg.rel * 0.18); }', 'return NET.vs ? 1 : modF("rel") / (1 + PROG.upg.rel * 0.18); }');
rep('Math.round(w.baseMag * getMagMul())', 'Math.round((w.baseMag + modAdd(w.id)) * getMagMul() * modF("mag", w.id))');
{ // one loader for weapons and parts
  const a = s.indexOf('      const [p, u, m, c, t, ix] = await'), b = s.indexOf('      gunHandMeshes(); WGUN[w] = G;'); if (a < 0 || b < 0) throw 'loader';
  let body = s.slice(a, b); s = s.slice(0, a) + '      const G = await gunMesh(R); if (!G) return;\n' + s.slice(b);
  const raw = '    const raw = async (b, T) => new T(await new Response(new Blob([Uint8Array.from(atob(b), c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream("deflate"))).arrayBuffer());\n';
  rep(raw, ''); body = body.replace(/^    /gm, '').replace('parts: R.parts, tex }', 'parts: R.parts, tex, lo: R.lo, hi: R.hi }');
  rep('function loadWeaponModels() {', 'const packed = async (b, T) => new T(await new Response(new Blob([Uint8Array.from(atob(b), c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream("deflate"))).arrayBuffer());\nasync function gunMesh(R) {\n' + body.replace(/raw\(/g, 'packed(') + '  return G;\n}\nfunction loadWeaponModels() {');
}
rep('// Multi-layered Volumetric 3D Muzzle Flash Starburst + Cone', U.slice(U.indexOf('// ---- models')) + '\n// Multi-layered Volumetric 3D Muzzle Flash Starburst + Cone');
rep('\nloadWeaponModels();', '\nloadWeaponModels(); if (Object.keys(PROG.mods.fit).some(w => Object.keys(PROG.mods.fit[w]).length)) loadModModels();');

// --- on the weapon in the hands
rep('vmGunMode(G); drawPart(G, "body", modelM);', 'vmGunMode(G); drawPart(G, "body", modelM); if (!modHides(w.id, "sight")) drawPart(G, "sight", modelM); if (!modHides(w.id, "shells")) drawPart(G, "shells", modelM);');
rep('G.turn * Math.PI / 3, [0, G.axis || -0.035, 0]);', 'G.turn * Math.PI / 3, [0, G.axis || -0.035, 0]); M4.copy(_drumM, tmpM2);');
rep('function drawGun(G, magOut) {', 'const _drumM = M4.create();\nfunction drawGun(G, magOut) {');
rep('drawPart(G, "u_rof", modelM); gl.uniform3f(wU.uTint, 1, 1, 1); }\n  vmHandMode();', 'drawPart(G, "u_rof", modelM); gl.uniform3f(wU.uTint, 1, 1, 1); }\n  drawMods(w.id, modelM, magOut, w.mag > 0 || player.reloadTimer > 0, _drumM);\n  vmHandMode();');
rep('h[0]-B[0], h[1]-B[1], h[2]-B[2], h[3], S); vmHandMode(); }', 'h[0]-B[0], h[1]-B[1], h[2]-B[2], h[3], S); drawModMag(player.wep, h[0]-B[0], h[1]-B[1], h[2]-B[2], h[3], S); vmHandMode(); }');
rep('const muzzleWorld = () => gunWorld((VMW[player.wep] || VMW[1])[3]);', 'const muzzleWorld = () => gunWorld(muzzlePt());');
rep('const q = K[3], m = mulPt(V.M, q)', 'const q = muzzlePt(), m = mulPt(V.M, q)');
rep('vmFx(2, K[3], [0, on', 'vmFx(2, muzzlePt(), [0, on');
rep('vmFx(1, mulPt(V.M, K[3]), [(R()-0.5)*0.03', 'vmFx(1, mulPt(V.M, muzzlePt()), [(R()-0.5)*0.03');
rep('bindMesh(arrowMesh); gl.drawArrays(gl.TRIANGLES, 0, arrowMesh.count);\n    }\n  } else if (player.wep === 1)', 'const am = arrowOf(modAt(0, "A")); if (am === fireArrowMesh) for (let i = 0; i < 2; i++) vmFx(2, [HR[0] + (Math.random() - 0.5) * 0.012, HR[1] + 0.004, HR[2] - 0.293 - 0.345 + Math.random() * 0.04], [0, 0.22, 0.05], [1.25, 1, 1], 0.9, 0.022 + Math.random() * 0.018, 0.12 + Math.random() * 0.08, 0, 0.02, 0);\n      bindMesh(am); gl.drawArrays(gl.TRIANGLES, 0, am.count);\n    }\n  } else if (player.wep === 1)');

// --- aiming
rep('Math.min(1, rawDt * 13.0);\n  player.swayX', 'Math.min(1, rawDt * 9.0 * modF("ads"));\n  player.swayX');
rep('const adsZoom = player.wep === 7 || player.wep === 11 ? -0.44 : -0.28;', 'const adsZoom = (player.wep === 7 || player.wep === 11 ? -0.44 : -0.28) * modF("zoom");');
rep('const fovy = clamp(baseFov + sprintFov + chargeFov + player.adsAmt * adsZoom + fovKick, 0.55, Math.max(1.45, baseFov + 0.15));', 'const scp = state === "PLAYING" || state === "PAUSED" ? scopeK() : 0, fovy = lerp(clamp(baseFov + sprintFov + chargeFov + player.adsAmt * adsZoom + fovKick, 0.55, Math.max(1.45, baseFov + 0.15)), 0.27 + fovKick * 0.3, scp);   // 0.27: four times larger than the bare eye');
rep('if ((state === "PLAYING" || state === "PAUSED") && !STUDIO.noVM) drawViewmodel(aspect);', 'if (state === "BENCH") {\n    drawBench(aspect);\n    if (hdrOK && msaa) { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, msaa.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, sceneFBO); gl.blitFramebuffer(0, 0, fbW, fbH, 0, 0, fbW, fbH, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, sceneFBO); }\n  }\n  else if ((state === "PLAYING" || state === "PAUSED") && !STUDIO.noVM) { if (scp > 0.5) gl.colorMask(false, false, false, false); drawViewmodel(aspect); if (scp > 0.5) gl.colorMask(true, true, true, true); }   // behind the scope only its picture is seen, the muzzle still has to be known');
rep('(1.0 - player.adsAmt * 0.42) * lerp(1, GFX.adsSens, player.adsAmt);', '(1.0 - player.adsAmt * 0.42) * lerp(1, GFX.adsSens, player.adsAmt) * scopeSens();');
rep('* (1 - player.adsAmt * 0.45) * (1 - (GFX.aimAssist', '* (1 - player.adsAmt * 0.45) * scopeSens() * (1 - (GFX.aimAssist');
rep('(1 - player.adsAmt * 0.45) * rawDt;', '(1 - player.adsAmt * 0.45) * scopeSens() * rawDt;');
rep('Math.pow(r.l, 0.8) * (1 - player.adsAmt * 0.5)', 'Math.pow(r.l, 0.8) * (1 - player.adsAmt * 0.5) * scopeSens()');
rep('$("adsRing").style.opacity = String(player.adsAmt *', '{ const k = scopeK(); $("scope").style.opacity = String(k); $("scope").style.display = k > 0 ? "block" : "none"; }\n  $("adsRing").style.opacity = String((1 - scopeK()) * player.adsAmt *');
rep('$("crosshair").style.opacity = String(1.0 - player.adsAmt * 0.45);', '$("crosshair").style.opacity = String((1.0 - player.adsAmt * 0.45) * (1 - scopeK()));');
rep('const spreadPx = (', 'const spreadPx = (player.wep === 1 || player.wep === 2 ? Math.sqrt(modOn("A_slug", 1) && player.wep === 1 ? 0.12 : modF("spread")) : 1) * (');
rep('player.adsAmt * 0.85 : 0.0);', 'player.adsAmt * 0.85 * (1 - scp) : 0.0);');
rep('gl.uniform1f(poU.uExposure, ENV.exposure =', 'gl.uniform1f(poU.uExposure, state === "BENCH" ? 1 : ENV.exposure =');
rep('dmgFlash * 0.55 + player.adsAmt * 0.20);', 'state === "BENCH" ? 0.35 : dmgFlash * 0.55 + player.adsAmt * 0.20);');
rep('_sunProj[0], _sunProj[1], sunVis);', '_sunProj[0], _sunProj[1], state === "BENCH" ? 0 : sunVis);');

// --- firing
rep('  11: { type: "cryo", n: 1, v: 190', `  21: { type: "slug", n: 1, v: 430, life: 0.30, spread: 0.014, dmg: 150, min: 70, prop: 130, kb: 6, ky: 2.6, every: 1, r: 0.020, len: 7, a: [3.4, 2.3, 1.0], b: [2.4, 0.9, 0.2] },
  22: { type: "pellet", n: 12, v: 390, life: 0.20, spread: 0.115, dmg: 12.75, min: 5, prop: 12, kb: 2.2, ky: 2.0, burn: 4, every: 1, r: 0.018, len: 5, a: [5.0, 2.4, 0.6], b: [4.2, 1.0, 0.10] },
  23: { type: "bullet", n: 1, v: 880, life: 0.12, spread: 0.0506, dmg: 19.8, min: 9, prop: 24, kb: 1.2, ap: 1, every: 3, r: 0.010, len: 13, a: [4.2, 4.4, 4.0], b: [1.6, 2.4, 2.0] },
  24: { type: "bullet", n: 1, v: 820, life: 0.12, spread: 0.046, dmg: 19.8, min: 8, prop: 14, kb: 1.2, burn: 3, every: 2, r: 0.013, len: 9, a: [5.6, 2.6, 0.6], b: [4.6, 1.0, 0.10] },
  25: { type: "cryo", n: 1, v: 210, life: 0.42, spread: 0.025, dmg: 41, min: 24, prop: 34, kb: 3.0, cold: 0.5, every: 1, r: 0.08, len: 6, a: [2.4, 2.6, 3.4], b: [0.8, 1.0, 3.2] },
  11: { type: "cryo", n: 1, v: 190`);
rep('  bullet:    { k: 0.0012 },', '  bullet:    { k: 0.0012 },\n  slug:      { k: 0.0028 },');
rep('const W = VOLLEY[w], y = aimEye(), A = (w === 11 && leadPoint(W.v)) || aimHit(90), k = BAL[W.type].k', 'const W = VOLLEY[w = modVolley(w)], v0 = W.v * modF("v"), y = aimEye(), A = (W.type === "cryo" && leadPoint(v0)) || aimHit(90), k = BAL[W.type].k');
rep('lift = G0 * (Math.exp(k * D) - 1) / (k * W.v) / 2;', 'lift = G0 * (Math.exp(k * D) - 1) / (k * v0) / 2;');
rep('f[0]/l*W.v, f[1]/l*W.v + lift, f[2]/l*W.v].map(mm)', 'f[0]/l*v0, f[1]/l*v0 + lift, f[2]/l*v0].map(mm)');
rep('mm(W.spread * (1 - player.adsAmt * 0.58))', 'mm(W.spread * modF("spread") * lerp(1, modF("aim"), player.adsAmt) * (1 - player.adsAmt * 0.58))');
rep('clamp(D * 0.8, 1.5, 25), false);', 'clamp(D * 0.8, 1.5, 25), false, modF("dmg"));');
rep('function volley(w, seed, spread, tight, V, off, join, ghost) {', 'function volley(w, seed, spread, tight, V, off, join, ghost, mul) {');
rep('tr: i % W.every === 0, ghost }));', 'tr: i % W.every === 0, ghost, mul: mul || 1 }));');
rep('const W = VOLLEY[pr.w], cryo = pr.w === 11, {', 'const W = VOLLEY[pr.w], cryo = W.type === "cryo", {');
rep('{ frost: pr.tight ? 5.0 : 3.5 } : W.ky ? { ky: W.ky } : {}; opt.dir = dir;', '{ frost: (pr.tight ? 5.0 : 3.5) * (W.cold || 1) } : W.ky ? { ky: W.ky } : {}; opt.dir = dir; if (W.burn) { opt.burn = W.burn; opt.ember = 1; } if (W.ap) opt.ap = 1;');
rep('Math.max(pr.ric ? 3 : W.min, W.dmg * E) * (pr.tight ? 2 : 1), h.head', 'Math.max(pr.ric ? 3 : W.min, W.dmg * E) * pr.mul * (pr.tight ? 2 : 1), h.head');
rep("    if (cryo) spawnBurst(x, y, z, 10, \"frost\", 6);\n", "    if (cryo) spawnBurst(x, y, z, 10, \"frost\", 6); else if (W.burn && pr.seed % 2 === 0) spawnBurst(x, y, z, 2, \"fire\", 2);\n");
rep('const u = w === 11 ? 0.11 : 0.022;', 'const u = W.type === "cryo" ? 0.11 : 0.022;');
rep('trace(q[0], q[1], pr.w, pr.w === 1 ? 0.4 : 1)', 'trace(q[0], q[1], pr.w, VOLLEY[pr.w].n > 1 ? 0.4 : 1)');
net('if (w === 1) { S.shotgun(); flashAt(m, 1, 0.78, 0.32, 3.5); } else if (w === 2) {', 'const T = VOLLEY[w].type; if (T === "pellet" || T === "slug") { S.shotgun(); flashAt(m, 1, 0.78, 0.32, 3.5); } else if (T === "bullet") {');
net('for (const k of ["arrow", "fromExplode", "vaporize", "burnTick", "px", "pf"]) if (o[k]) q[k] = 1;', 'for (const k of ["arrow", "fromExplode", "vaporize", "burnTick", "px", "pf", "ap", "ember"]) if (o[k]) q[k] = 1;');
net('if (p.live) q.live = 1; toAll("pj", q);', 'for (const k of ["live", "fire", "frost", "imp"]) if (p[k]) q[k] = 1; toAll("pj", q);');
net('(state === "PLAYING" || state === "PAUSED" || state === "SHOP"', '(state === "PLAYING" || state === "PAUSED" || state === "BENCH" || state === "SHOP"');
rep('else { dmg *= 0.22; armorDeflect = true; }', 'else { dmg *= o.ap ? 0.6 : 0.22; armorDeflect = !o.ap; }');
rep('dmg *= 0.35; armorDeflect = true;', 'dmg *= o.ap ? 0.7 : 0.35; armorDeflect = !o.ap;');
// bow
rep('dmg: ch > 0.8 ? 32 + ch*98 : (32 + ch*98) * 1.4, splash: 5.2, splashDmg: 35 + ch*85, life: 5, live: ch > 0.8 }', 'dmg: (ch > 0.8 && !modOn("A_barb") ? 32 + ch*98 : (32 + ch*98) * 1.4) * modF("direct"), splash: 5.2, splashDmg: (35 + ch*85) * (modOn("A_fire") ? 0.4 : 1), life: 5, live: ch > 0.8 && !modOn("A_barb"), fire: modOn("A_fire") ? 1 : 0, barb: modOn("A_barb") }');
rep('x, y, z, { arrow: true, dir });\n    if (plate)', 'x, y, z, pr.fire && !pr.wet ? { arrow: true, dir, burn: 5 } : { arrow: true, dir });\n    if (plate)');
rep('if (pr.type === "arrow") { if (mode) stickArrow', 'if (pr.type === "arrow") { if (mode === 1 && pr.fire && !pr.live && !pr.ghost && !pr.wet && !d) spawnFireZone(x, z, 1.4, 4); if (mode) stickArrow');
rep('splash: pr.splash, splashDmg: pr.splashDmg, wet: pr.wet,', 'splash: pr.splash, splashDmg: pr.splashDmg, wet: pr.wet, fire: pr.fire,');
rep('explode(sa.x, sa.y, sa.z, sa.splash, sa.splashDmg, false, 0); stuckArrows', 'explode(sa.x, sa.y, sa.z, sa.splash, sa.splashDmg, false, 0); if (sa.fire && !sa.wet && sa.y - getHeight(sa.x, sa.z) < 3) spawnFireZone(sa.x, sa.z, 2.6, 6); stuckArrows');
rep('if (T === "arrow") { if (pr.live && !pr.wet)', 'if (T === "arrow") { if (pr.fire && !pr.wet) spawnFx(2, pr.x, pr.y, pr.z, pr.vx*0.10, pr.vy*0.10 + 0.4, pr.vz*0.10, 1, 1, 1, 1, 0.05, 0.16, 1.2, 0.10, 0); if (pr.live && !pr.wet)');
// minigun
rep('player.heat + 0.014)', 'player.heat + 0.014 * modF("heat"))'); rep('player.spin + rawDt * 2.9)', 'player.spin + rawDt * 2.9 * modF("spin"))');
// rocket
rep('dmg: 115, splash: 11.0, splashDmg: 210, life: 4.5 }, 30, 130)', 'dmg: 115 * modF("direct"), splash: 11.0 * modF("rad"), splashDmg: 210 * modF("dmg"), life: 4.5, ap: modOn("A_heat") }, 30 * modF("spd"), 130)');
rep('damageDino(h.d, pr.dmg, h.head, dir[0]*5, dir[2]*5, x, y, z, { dir });\n  return finish(pr, 0, dir);', 'damageDino(h.d, pr.dmg, h.head, dir[0]*5, dir[2]*5, x, y, z, { dir, ap: pr.ap });\n  return finish(pr, 0, dir);');
// flame
rep('function fuelAim(m, dir, far) { return solveShot(FUEL(), m, [m[0] + dir[0]*far, m[1] + dir[1]*far, m[2] + dir[2]*far], FUEL_V); }', 'function fuelAim(m, dir, far, v) { return solveShot(FUEL(), m, [m[0] + dir[0]*far, m[1] + dir[1]*far, m[2] + dir[2]*far], v || FUEL_V); }');
rep('const m = muzzleWorld(), A = aimHit(13), d', 'const fv = FUEL_V * modF("range"), m = muzzleWorld(), A = aimHit(13 * modF("range")), d');
rep('near ? A.dir.map(v => v * FUEL_V) : fuelAim(m, d.map(v => v / l), l);', 'near ? A.dir.map(v => v * fv) : fuelAim(m, d.map(v => v / l), l, fv); VM.fan = modOn("L_wide") ? 3 : modOn("L_lance") ? 0.6 : 1;');
rep('const R = Math.random; o.jet = (o.jet || 0) + dt * rate;', 'const R = Math.random, w = 1.4 * (o.fan || 1); o.jet = (o.jet || 0) + dt * rate;');
rep('v[0]*k + (R()-0.5)*1.4, v[1]*k + (R()-0.5)*1.2, v[2]*k + (R()-0.5)*1.4,', 'v[0]*k + (R()-0.5)*w, v[1]*k + (R()-0.5)*1.2, v[2]*k + (R()-0.5)*w,');
rep('const j = 1.6, R = Math.random, v = VM.jetV; projs.push(startShot(Object.assign(FUEL(), {', 'const wide = modOn("L_wide"), j = wide ? 5 : modOn("L_lance") ? 1 : 1.6, R = Math.random, v = VM.jetV; projs.push(startShot(Object.assign(FUEL(), { dmg: 14 * modF("fdmg"), nap: modOn("A_napalm"), fat: wide ? 2 : 1,');
rep('damageDino(h.d, 14, false,', 'damageDino(h.d, pr.dmg || 14, false,'); rep('spawnFireZone(x, z, 2.6, 7.0);', 'spawnFireZone(x, z, pr.nap ? 3.4 : 2.6, pr.nap ? 12.6 : 7.0);');
rep('0.25 + pr.d * 0.06 : W', '(0.25 + pr.d * 0.06) * (pr.fat || 1) : W');
// lightning, rail
rep('jumps = 0;\n    while (cur && jumps < 6) {', 'jumps = 0; const most = modOn("L_focus") ? 2 : modOn("L_arc") ? 10 : 6, reach = modOn("L_arc") ? 26 : 20;\n    while (cur && jumps < most) {');
rep('Math.max(42, 94 - jumps * 10), false', 'Math.max(42, 94 - jumps * 10) * modF("dmg"), false'); rep('let next = null, nd = 20;', 'let next = null, nd = reach;');
rep('damageDino(d, 115 + ch * 215,', 'damageDino(d, (115 + ch * 215) * modF("dmg"),'); rep('player.wep === 7 ? 0.36 : 0.68;', 'player.wep === 7 ? 0.36 / modF("charge") : 0.68;');
// grenade
rep('dmg: 82, splash: 7.5, splashDmg: 82, life: 5 }, 46, 90)', 'dmg: 82 * modF("dmg"), splash: 7.5, splashDmg: 82 * modF("dmg"), life: 5, frost: modOn("A_frost") ? 4 : 0, imp: modOn("A_impact") ? 1 : 0 }, 46 * modF("spd"), 90)');
rep('const soft = h.what === "ground", first = !pr.hop;', 'if (pr.imp && T === "cluster") return finish(pr, 0, dir);\n    const soft = h.what === "ground", first = !pr.hop;');
rep('    if (!pr.ghost) explode(x, y, z, pr.splash, pr.splashDmg, false, 0);\n    const R = randOf(pr.seed + 5);', '    if (pr.frost) spawnBurst(x, y + 0.4, z, 34, "frost", 13);\n    if (!pr.ghost) { blastFrost = pr.frost || 0; explode(x, y, z, pr.splash, pr.splashDmg, false, 0); blastFrost = 0; }\n    const R = randOf(pr.seed + 5);');
rep('grav: G0, dmg: 26, splash: 4.5, splashDmg: 26,', 'grav: G0, dmg: 26 * (pr.frost ? 0.6 : 1), splash: 4.5, splashDmg: 26 * (pr.frost ? 0.6 : 1), frost: pr.frost,');
rep('else if (pr.type === "bomblet") explode(x, y, z, pr.splash, pr.splashDmg, false, 0);', 'else if (pr.type === "bomblet") { if (pr.frost) spawnBurst(x, y + 0.3, z, 12, "frost", 8); blastFrost = pr.frost || 0; explode(x, y, z, pr.splash, pr.splashDmg, false, 0); blastFrost = 0; }');
rep('{ ky: 9.5 * fall, burn: isBig ? 3.5 : 0, fromExplode: true, env: blastEnv }', '{ ky: 9.5 * fall, burn: isBig ? 3.5 : 0, frost: blastFrost, fromExplode: true, env: blastEnv }');

// --- sound: a longer barrel sounds deeper, a choke sharper; teammates keep the plain one
rep('shotgun() { play("shotgun", { g: 1.35,', 'shotgun() { play("shotgun", { r: own(), g: 1.35,'); rep('play("minigun", { g: 0.80 + R() * 0.12,', 'play("minigun", { r: own(), g: 0.80 + R() * 0.12,');
rep('rocketLaunch() { play("rocket", { g: 0.95,', 'rocketLaunch() { play("rocket", { r: own(), g: 0.95,'); rep('grenadeLaunch() { play("grenade", { g: 1.05,', 'grenadeLaunch() { play("grenade", { r: own(), g: 1.05,');
rep('cryoShot() { play("cryo", { g: 0.27,', 'cryoShot() { play("cryo", { r: own(), g: 0.27,'); rep('lightning() { play("zap", { g: 0.75,', 'lightning() { play("zap", { r: own(), g: 0.75,'); rep('play("rail", { g: 1.1,', 'play("rail", { r: own(), g: 1.1,');
rep('  const near = (dist, o) => play(o.n,', '  const own = () => A.pos ? 1 : modF("snd");\n  const near = (dist, o) => play(o.n,');

// --- screen
rep('.upBtn:disabled{opacity:.38;cursor:not-allowed}', `.upBtn:disabled{opacity:.38;cursor:not-allowed}
.upBtn.an{background:linear-gradient(180deg,#98f7a0,#42b868)}.upBtn.ab{background:rgba(255,255,255,.12);color:#dcf0dd;border:1px solid rgba(255,255,255,.24)}
#benchScr{background:linear-gradient(90deg,transparent 40%,rgba(3,8,5,.55) 72%);justify-content:flex-end;align-items:stretch;touch-action:none;cursor:grab}#benchScr:active{cursor:grabbing}
#benchScr .card{width:min(440px,46vw);max-height:none;height:100%;display:flex;flex-direction:column;padding:14px 16px;cursor:default;overflow:hidden}
#benchScr .bTop{display:flex;justify-content:space-between;align-items:center;gap:8px}#benchScr h1{font-size:22px;letter-spacing:2.5px}#bCred{font-size:16px;font-weight:900;color:#ffd56b;white-space:nowrap}
#bWeps{margin:8px 0 2px;gap:4px;justify-content:flex-start}#bWeps .chip{padding:5px 9px}#bParts{flex:1;overflow-y:auto;text-align:left;padding-right:4px;touch-action:pan-y}#bParts .upItem{margin-bottom:6px;cursor:pointer}
.bItem.look{border-color:#ffd56b;box-shadow:0 0 0 1px #ffd56b inset}.bItem .upMeta p{display:flex;flex-wrap:wrap;gap:1px 10px}.gut{color:#8ef9b0}.schlecht{color:#ff9d84}
#bName{position:absolute;left:max(22px,env(safe-area-inset-left));top:18px;font-size:clamp(17px,2.4vw,28px);font-weight:900;letter-spacing:3px;color:#f1fded;text-shadow:0 2px 10px #000;pointer-events:none}#bNote{position:absolute;left:max(22px,env(safe-area-inset-left));bottom:16px;max-width:46vw;font-size:11.5px;color:#a8cbb0;text-shadow:0 1px 6px #000;pointer-events:none}
#benchScr .bTop .btn{padding:8px 16px;min-height:38px}#benchScr h1{flex:1;text-align:left}@media(max-height:460px){#bWeps{flex-wrap:nowrap;overflow-x:auto;touch-action:pan-x;flex-shrink:0}#bWeps .chip{flex-shrink:0}#benchScr h1{font-size:17px}#benchScr .card{padding:8px 12px}#benchScr .bTop .btn{min-height:44px}}.touch #bWeps .chip,.touch #bParts .upBtn{min-height:44px}
#scope{position:fixed;inset:0;display:none;pointer-events:none;opacity:0;background:radial-gradient(circle at center,transparent 0,transparent 43.2vh,rgba(0,0,0,.55) 45vh,#010101 46.6vh)}#scope svg{position:absolute;left:50%;top:50%;width:94vh;height:94vh;transform:translate(-50%,-50%)}`);
rep('  <div id="adsRing"></div>', '  <div id="adsRing"></div>\n  <div id="scope"><svg viewBox="-100 -100 200 200" stroke="#060606" fill="none"><path stroke-width="2.2" d="M-94 0H-34M34 0H94M0 34V94"/><path stroke-width=".45" d="M-34 0H-1.6M1.6 0H34M0 -94V-1.6M0 1.6V34M-3 10H3M-2.2 18H2.2M-3 26H3M-10 -1.6V1.6M10 -1.6V1.6M-20 -1.6V1.6M20 -1.6V1.6"/><circle r=".55" fill="#ff3a20" stroke="none"/></svg></div>');
rep('<div class="screen hidden" id="resScr">', `<div class="screen hidden" id="benchScr">
  <div id="bName"></div><div id="bNote"></div>
  <div class="card">
    <div class="bTop"><h1>WERKBANK</h1><div id="bCred"></div><button class="btn" id="btnBenchClose">Fertig</button></div>
    <div class="rowSel" id="bWeps"></div>
    <div id="bParts"></div>
  </div>
</div>

<div class="screen hidden" id="resScr">`);
rep('<button class="btn" id="btnShopClose">Weiterkämpfen</button>', '<button class="btn" id="btnShopClose">Weiterkämpfen</button>\n      <button class="btn cyan" id="btnShopBench">Waffen umbauen</button>');
rep('<button class="btn gold" id="btnShopStart">Upgrades &amp; Perks</button>', '<button class="btn gold" id="btnShopStart">Upgrades &amp; Perks</button>\n      <button class="btn gold" id="btnBenchStart">Waffen umbauen</button>');
rep('id="btnPauseShop">Upgrades<span class="kb"> [B]</span></button>', 'id="btnPauseShop">Upgrades<span class="kb"> [B]</span></button>\n      <button class="btn gold" id="btnPauseBench">Waffen umbauen<span class="kb"> [U]</span></button>');
rep('[B] Upgrades &bull; [M]', '[B] Upgrades &bull; [U] Werkbank &bull; [M]');
rep('  $("shopScr").classList.toggle("hidden", next !== "SHOP");', '  $("shopScr").classList.toggle("hidden", next !== "SHOP");\n  $("benchScr").classList.toggle("hidden", next !== "BENCH");');
rep('NET.initUI();\n', 'NET.initUI();\n' + B);
rep('  else if (state === "SHOP") $("btnShopClose").click();\n  else if (state === "PAUSED" ||', '  else if (state === "SHOP") $("btnShopClose").click();\n  else if (state === "BENCH") closeBench();\n  else if (state === "PAUSED" ||');
rep('  if (e.code === "Escape" && state === "GFX") { closeGraphics(); return; }', '  if ((e.code === "KeyU" || e.code === "Escape") && state === "BENCH") { if (!e.repeat) closeBench(); return; }\n  if (e.code === "KeyU" && (state === "PLAYING" || state === "PAUSED") && !e.repeat) { openBench(state); return; }\n  if (e.code === "Escape" && state === "GFX") { closeGraphics(); return; }');
rep('  else if (state === "SHOP") $("btnShopClose").click();\n  else if (state === "PAUSED") $("btnResume")', '  else if (state === "SHOP") $("btnShopClose").click();\n  else if (state === "BENCH") closeBench();\n  else if (state === "PAUSED") $("btnResume")');
rep('  el.classList.add("pad-foc");\n', '  el.classList.add("pad-foc"); if (state === "BENCH") { const q = el.closest(".bItem"); benchLook(q ? q.dataset.k : ""); }\n');
rep('if (card && Math.abs(ry) > 0.2) card.scrollTop += ry * 14;', 'if (state === "BENCH") { const rx = p.a[2] || 0; if (Math.abs(rx) > 0.2) BENCH.yaw = clamp(BENCH.yaw + rx * 0.05, -1.1, 1.1); if (Math.abs(ry) > 0.2) BENCH.tilt = clamp(BENCH.tilt - ry * 0.04, -0.62, 0.42); }\n  else if (card && Math.abs(ry) > 0.2) card.scrollTop += ry * 14;');
// the workshop fills the whole picture: the jungle behind it is not drawn
rep('  // PASS 0: 3-Cascade', '  let doGodRays = false;\n  if (state === "BENCH") {\n    for (let u = 0; u < 6; u++) { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, null); }\n    gl.bindFramebuffer(gl.FRAMEBUFFER, hdrOK ? (msaa ? msaa.f : sceneFBO) : null); gl.viewport(0, 0, canvas.width, canvas.height);\n    gl.disable(gl.BLEND); gl.depthMask(true); gl.depthFunc(gl.LESS); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);\n  } else {\n  // PASS 0: 3-Cascade');
rep('  const doGodRays = godOK', '  doGodRays = godOK');
rep('  // PASS 3: First-Person 3D Weapon', '  }\n\n  // PASS 3: First-Person 3D Weapon');
rep('  $("benchScr").classList.toggle("hidden", next !== "BENCH");', '  $("benchScr").classList.toggle("hidden", next !== "BENCH"); document.body.classList.toggle("bench", next === "BENCH");');
rep('#scope{position:fixed;', '.bench #waveBanner,.bench #msg,.bench #bossTelegraph{display:none}\n#scope{position:fixed;');

// --- first round of critics
rep('  if (o.burn) d.burnT = Math.max(d.burnT, o.burn);', '  if (o.burn) { const k = o.ember ? 0.4 : 1; if (!(d.burnT > 0 && d.burnK > k)) { d.burnK = k; d.burnT = Math.max(d.burnT, o.burn); } }   // incendiary rounds only smoulder');
rep('damageDino(d, 14, false, 0, 0, d.x, d.y+1.2', 'damageDino(d, 14 * (d.burnK || 1), false, 0, 0, d.x, d.y+1.2');
rep('d.kind !== 3 && Math.hypot(d.x-fz.x, d.z-fz.z) < fz.r + 1.0) damageDino(d, 16,', 'd.kind !== 3 && !(d.zoneT > runTime) && Math.hypot(d.x-fz.x, d.z-fz.z) < fz.r + 1.0) { d.zoneT = runTime + 0.33; damageDino(d, 16,');   // fires on top of each other burn no hotter
rep('burnTick: true, env: true, by: !fz.wild });', 'burnTick: true, env: true, by: !fz.wild }); }');
rep('if (!magOut) { drawPart(G, "mag", modelM);', 'if (!magOut) { if (!modHides(w.id, "mag")) drawPart(G, "mag", modelM);');
rep('if (U.mag > 0 && !magOut) drawPart(G, "u_mag", modelM);', 'if (U.mag > 0 && !magOut && !modHides(w.id, "u_mag")) drawPart(G, "u_mag", modelM);');
rep('vmGunMode(G); drawPartAt(G, G.parts.mag ? "mag" : "load",', 'vmGunMode(G); if (!modHides(player.wep, "mag")) drawPartAt(G, G.parts.mag ? "mag" : "load",');
rep('if (PROG.upg.mag > 0) drawPartAt(G, "u_mag",', 'if (PROG.upg.mag > 0 && !modHides(player.wep, "u_mag")) drawPartAt(G, "u_mag",');
rep('  const ads = player.adsAmt;\n  const bobScale', '  const ads = hasScope() ? smoothstep(0, 0.86, player.adsAmt) : player.adsAmt;   // the eye is behind the scope before its picture opens\n  const bobScale');
rep('player.wep === 4 ? 13.5 : (player.wep === 1 ? 16.0', 'player.wep === 4 ? 13.5 * modF("range") : (player.wep === 1 ? (modOn("A_slug") ? 70.0 : 16.0)');
rep('out float vDist, vAlpha, vEmissive; out vec3 vQ;', 'out float vDist, vAlpha, vEmissive;\nout vec3 vQ;'); rep('in float vDist, vAlpha, vEmissive; in vec3 vQ;', 'in float vDist, vAlpha, vEmissive;\nin vec3 vQ;');
net('p(p, x, y, z, yaw, pitch, wep, fl, hp, mx, mul) {', 'p(p, x, y, z, yaw, pitch, wep, fl, hp, mx, mul, md) {'); net('p.wep = wep; p.mul', 'p.wep = wep; p.md = clamp(md || 0, 0, 4095) | 0; p.mul');
net('p: "nnnnnnnnnN"', 'p: "nnnnnnnnnNN"'); net('r2(1 + PROG.upg.dmg * 0.15)); }', 'r2(1 + PROG.upg.dmg * 0.15), modCode(player.wep)); }');
net('draw(WGUN[p.wep] || guns()[p.wep] || shotgunMesh, C);', 'mateGun(draw, p, C, guns()[p.wep] || shotgunMesh);');
rep('gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_INT, 0);', 'gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_INT, m.from || 0);');
rep('  const playing = next === "PLAYING";\n', '  const playing = next === "PLAYING"; if (playing && BENCH.reload) { BENCH.reload = false; startReload(); }\n');
rep('#bName{position:absolute;', '#benchScr::before{content:"";position:absolute;inset:0 0 auto 0;height:90px;background:linear-gradient(rgba(0,0,0,.62),transparent);z-index:0;pointer-events:none}#bName{position:absolute;');
rep('vCam = -transpose(mat3(uView)) * uView[3].xyz;', 'vCam = -(uView[3].xyz * mat3(uView));   // same as transpose() times vector, which WebGL 1 does not have');

// --- second round of critics
rep('#benchScr .card{width', '#benchScr .card{position:relative;z-index:1;width');
rep('const arrowMesh = (() => {\n', 'const makeArrow = kind => {   // 0 explosive head, 1 burning cloth, 2 hunting head\n');
rep("  mb.addTube([0, 0, -0.350], [0, 0, -0.385], 0.0062, 0.0040, 8, st, st, MAT_M, true, true);\n", `  if (kind === 1) { const cl = [0.30, 0.22, 0.13], ch = [0.035, 0.028, 0.022], gl = [1.0, 0.34, 0.05]; for (let i = 0; i < 6; i++) { const z = -0.302 - i * 0.0125, r = 0.0088 + 0.0036 * Math.sin((i + 0.6) / 6 * 3.1); mb.addTube([0.0006 * (i % 2 ? 1 : -1), 0, z], [0, 0.0005 * (i % 3 - 1), z - 0.0135], r, r * 0.93, 11, i < 2 ? cl : ch, i < 1 ? cl : ch, MAT_R, true, true); if (i > 1) mb.addTube([0, 0, z - 0.0112], [0, 0, z - 0.0132], r * 1.02, r * 1.02, 11, gl, gl, MAT_E, true, true); } mb.addTube([0, 0, -0.292], [0, 0, -0.299], 0.0078, 0.0078, 10, sin, sin, MAT_R, true, true); }
  mb.addTube([0, 0, -0.350], [0, 0, -0.385], 0.0062, 0.0040, 8, st, st, MAT_M, true, true);
  if (kind === 2) for (const s of [-1, 1]) { // two wide blades with a hook behind
    const v = (r, z, t) => [s * r, t, z], O = [v(0, -0.470, 0), v(0.021, -0.388, 0), v(0.026, -0.352, 0), v(0.0125, -0.372, 0), v(0.004, -0.360, 0)], hone = [0.80, 0.82, 0.84];
    for (const t of [1, -1]) { const C = v(0.006, -0.392, 0.0024 * t); for (let i = 0; i < 5; i++) { const a = O[i], b = O[(i + 1) % 5]; if (s * t > 0) mb.addTri(C, a, b, [0,0],[1,0],[1,1], i < 2 ? hone : st, MAT_M); else mb.addTri(C, b, a, [0,0],[1,0],[1,1], i < 2 ? hone : st, MAT_M); } }
  }
`);
rep('  for (const k of [0, 1]) for (const s of [-1, 1]) { const c = (r, z, t) => k', '  if (kind < 2) for (const k of [0, 1]) for (const s of [-1, 1]) { const c = (r, z, t) => k');
rep('  mb.addTube([0, 0, -0.318], [0, 0, -0.340], 0.0085, 0.0085, 10, [0.75, 0.16, 0.06]', '  if (!kind) mb.addTube([0, 0, -0.318], [0, 0, -0.340], 0.0085, 0.0085, 10, [0.75, 0.16, 0.06]');
rep('  return mb.upload();\n})();\nconst bowMesh = (() => {', '  return mb.upload();\n}, arrowMesh = makeArrow(0), fireArrowMesh = makeArrow(1), barbArrowMesh = makeArrow(2);\nconst bowMesh = (() => {');
rep('? grenadeProjMesh : arrowMesh));', '? grenadeProjMesh : pr.fire ? fireArrowMesh : pr.barb ? barbArrowMesh : arrowMesh));');
// how far a weapon reaches to its right side, per part and along its length: the table needs it
rep('  if (L) { const lo = [9,9,9], hi = [-9,-9,-9]; for (let i = L[0]', `  { const N = 60, z0 = R.lo[2], dz = (R.hi[2] - z0) / N, bx = new Float32Array(N).fill(-9), by = new Float32Array(N), ly = new Float32Array(N).fill(9); G.wide = {}; G.deep = {};
    for (const k in R.parts) { let w = -9, dp = -9; const [a, c] = R.parts[k]; for (let i = a; i < a + c; i += 3) { let m = -9, l = 9; for (let j = 0; j < 3; j++) { const o = I[i+j] * 12; m = Math.max(m, D[o]); l = Math.min(l, D[o+1]); } w = Math.max(w, m); dp = Math.max(dp, -l); if (k !== "sight" && k !== "mag" && k[1] !== "_") for (let j = 0; j < 3; j++) { // every edge, cut at the borders of the sections
        const A = I[i+j] * 12, B = I[i+(j+1)%3] * 12, za = D[A+2], zb = D[B+2], s = Math.min(za, zb), t = Math.max(za, zb);
        for (let q = Math.max(0, (s - z0) / dz | 0), e = Math.min(N - 1, (t - z0) / dz | 0); q <= e; q++) for (const z of [Math.max(s, z0 + q * dz), Math.min(t, z0 + (q + 1) * dz)]) { const u = t - s > 1e-6 ? clamp((z - za) / (zb - za), 0, 1) : 0, X = D[A] + (D[B] - D[A]) * u, Y = D[A+1] + (D[B+1] - D[A+1]) * u; if (X > bx[q]) { bx[q] = X; by[q] = Y; } if (Y < ly[q]) ly[q] = Y; }
      } } G.wide[k] = w; G.deep[k] = dp; }
    G.rest = [z0 + (R.hi[2] - z0) * 0.24, z0 + (R.hi[2] - z0) * 0.86]; G.prof = { bx, by, ly, z0, dz }; }
  if (L) { const lo = [9,9,9], hi = [-9,-9,-9]; for (let i = L[0]`);
rep('WEAPONS[i].mag = a[0]; WEAPONS[i].res = Math.max(a[1], WEAPONS[i].res); });', 'const w = WEAPONS[i], n = w.magMax > 0 ? Math.min(a[0], w.magMax) : a[0]; w.res = Math.max(a[1] + a[0] - n, w.res + w.mag - n); w.mag = n; }); /* the magazine may have been changed since */');
rep('if (h.what === "ground" && Math.random() < 0.35) spawnFireZone(', 'if (h.what === "ground" && (pr.nap || Math.random() < 0.35)) spawnFireZone(');
// teammates: both hands reach the grips of the weapon they hold, the launcher rests on the shoulder
net('  const thighMesh = (() => {', `  const armSets = {}, hold = w => {
    if (armSets[w]) return armSets[w]; const bow = w === 0, H = bow ? { l: ["", 0, -0.045, -0.125], r: [0.012, 0.032, 0.40] } : WGUN[w] && WGUN_HANDS[w]; if (!H || !H.l) return { m: armsMesh, p: [0.12, -0.10, -0.42] };
    const up = w === 3, p = bow ? [0.02, 0.04, 0] : up ? [0.215, 0.150, 0] : [0.12, -0.10, 0], tx = p[0] + H.l[1] + 0.245, ty = p[1] + H.l[2]; p[2] = Math.max(-0.42, -Math.sqrt(Math.max(0.05, 0.415 - tx * tx - ty * ty)) - H.l[3]);
    const mb = createMeshBuilder(false), L = 0.335;
    for (const [s, h] of [[1, H.r], [-1, H.l.slice(1)]]) { // shoulder, elbow, hand
      const a = [s * 0.245, 0, 0], b = [p[0] + h[0], p[1] + h[1], p[2] + h[2]], d = b.map((v, i) => v - a[i]), n = Math.min(Math.hypot(...d), L * 2 - 0.004), u = d.map(v => v / Math.hypot(...d)), o = [s * 0.45, -1, 0.1], k = o[0]*u[0] + o[1]*u[1] + o[2]*u[2], q = o.map((v, i) => v - k * u[i]), l = Math.hypot(...q), r = Math.sqrt(L * L - n * n / 4), e = a.map((v, i) => v + u[i] * n / 2 + q[i] / l * r);
      mb.addTube(a, e, 0.062, 0.050, 9, suit, suit, 0); mb.addEllipsoid(...e, 0.051, 0.051, 0.051, 7, 9, suit, skin, 0); mb.addTube(e, b, 0.047, 0.036, 9, skin, skin, 0); mb.addEllipsoid(...b, 0.045, 0.050, 0.055, 7, 9, dark, dark, 0); }
    if (bow) for (const s of [-1, 1]) mb.addTube([p[0], p[1] + s * BOW_TIP_Y * 1.6, p[2] + BOW_TIP_Z * 1.6], [p[0] + H.r[0], p[1] + H.r[1], p[2] + H.r[2]], 0.002, 0.002, 4, skin, skin, 0);
    return armSets[w] = { m: mb.upload(), p, bow, ar: bow && [p[0], p[1] + 0.032, p[2] + H.r[2] - 0.293] };
  };
  const thighMesh = (() => {`);
net('draw(armsMesh, B); if (!p.down) { at(C, B, 0.12, -0.10, -0.42, 0);', 'const h = p.down ? null : hold(p.wep); draw(h ? h.m : armsMesh, B); if (h) { at(C, B, ...h.p, 0); if (h.bow) { for (let i = 0; i < 12; i++) C[i] *= 1.6; const s = p.md >> 9 & 7, am = arrowOf(NET.vs || !s ? "" : MODS[0][s - 1] && MODS[0][s - 1].id); draw(am, at(M4.create(), B, ...h.ar, 0)); }');

// --- third round of critics
rep('wet: pr.wet, fire: pr.fire,', 'wet: pr.wet, fire: pr.fire, barb: pr.barb,');
rep('      gl.uniformMatrix4fv(wU.uModel, false, modelM);\n      gl.drawArrays(gl.TRIANGLES, 0, arrowMesh.count);\n    }\n    gl.uniform3f(wU.uTint, 1, 1, 1);', '      gl.uniformMatrix4fv(wU.uModel, false, modelM); const am = sa.fire ? fireArrowMesh : sa.barb ? barbArrowMesh : arrowMesh;\n      bindMesh(am); gl.drawArrays(gl.TRIANGLES, 0, am.count);\n    }\n    gl.uniform3f(wU.uTint, 1, 1, 1);');
net('for (const k of ["live", "fire", "frost", "imp"])', 'for (const k of ["live", "fire", "frost", "imp", "barb"])');
// fuel on a spot that burns already feeds that fire instead of pushing the oldest one out
rep('if (y < WATER_Y + 0.05 || !NET.fx("fz"', 'const old = fireZones.find(f => !f.wild && (f.by || 0) === (NET.fireBy || 0) && f.r >= radius * 0.9 && Math.hypot(f.x - x, f.z - z) < radius * 0.5); if (old && !NET.ghost && old.life > duration * 0.7) return;   // only the one who shoots decides, everybody else follows\n  if (y < WATER_Y + 0.05 || !NET.fx("fz"');
rep('  fireZones.push({ x, y: y + 0.12, z, r: radius,', '  if (old) { old.life = old.maxLife = Math.max(old.life, duration); return; }\n  fireZones.push({ x, y: y + 0.12, z, r: radius,');
rep('  if (player.lamp) { vmLP.set([-0.10, 0.30', '  if (player.wep === 0 && modAt(0, "A") === "A_fire" && WEAPONS[0].res > 0) { const f = 1 + 0.25 * Math.sin(time * 23) + 0.15 * Math.sin(time * 37); vmLP.set([0.06, -0.06, -0.80, 1.5], 8); vmLC.set([1.5 * f, 0.55 * f, 0.12 * f, 1], 8); }   // the burning arrow lights hands and bow\n  if (player.lamp) { vmLP.set([-0.10, 0.30');
rep('vmFx(1, [m[0], m[1], m[2]], [f[0]*(0.5+R()*0.8)', 'vmFx(1, (q => [m[0] + f[0]*q, m[1] + f[1]*q, m[2] + f[2]*q])(0.10 + R() * 0.25), [f[0]*(0.5+R()*0.8)');
rep('[0.13,0.22,0.08,[0,0.02,-0.72],1.25]', '[0.10,0.12,0.06,[0,0.02,-0.72],1.25]');
rep('  if (state === "BENCH") { const rx = p.a[2] || 0;', '  if (state === "BENCH") { const step = (hit(PB.RB) ? 1 : 0) - (hit(PB.LB) ? 1 : 0); if (step) { const L = Object.keys(MODS); benchWeapon(+L[(L.indexOf(String(BENCH.w)) + step + L.length) % L.length]); padFocus(root.querySelector(".chip.sel")); return; }\n    const rx = p.a[2] || 0;');
rep('const to = padMove(items, el, dx, dy); if (to) padFocus(to); }', 'let to = padMove(items, el, dx, dy); if (to && dy && state === "BENCH" && to.matches(".chip") && !el.matches(".chip")) to = root.querySelector(".chip.sel") || to; if (to) padFocus(to); }');

// --- fourth round of critics
net('const theirs = (p, fn) => { const f = new Set(fireZones), b = new Set(blackHoles); replay(fn);', 'const theirs = (p, fn) => { const f = new Set(fireZones), b = new Set(blackHoles); N.fireBy = p ? p.pid : 0; try { replay(fn); } finally { N.fireBy = 0; }');
rep('<span class="turn">${b("◀")} ${b("▶")} Ändern</span>`;', '<span class="turn">${b("◀")} ${b("▶")} Ändern</span><span class="wb">${b("LB")} ${b("RB")} Waffe</span><span class="wb">Rechter Stick: Drehen</span>`;');
rep('#padBar .turn{display:none}', '#padBar .turn,#padBar .wb{display:none}body.bench #padBar .wb{display:inline}body.pad-on #bNote{display:none}');
rep('[G] Grafik</div>\n', '[G] Grafik<br>[U] Werkbank</div>\n');
