// ==== 6.4 giants and herds. Runs after raptor.patch.js; needs rep() and f() of build.js ====
// -- one loader for every skinned model --
rep('function loadRaptorModel() {\n  if (!isWebGL2 || GFX.texSize < 512 || /[?&]raptor=alt/.test(location.search)) return;\n  const el = document.createElement("script"); el.src = "assets/raptor.js";\n  el.onload = async () => {\n    try {\n      const R = window.TK_RAPTOR; window.TK_RAPTOR = null;\n',
`const canSkin = () => isWebGL2 && GFX.texSize >= 512;
function loadRaptorModel() {
  if (canSkin() && !/[?&]raptor=alt/.test(location.search)) loadSkinModel("assets/raptor.js", () => { const R = window.TK_RAPTOR; window.TK_RAPTOR = null; return R; }, 1, m => { if (m) raptorMesh = m; });
}
// take: hands over the data that the file left on window. hip: hip height. done: gets the mesh, or null when it could not be loaded
function loadSkinModel(file, take, hip, done) {
  const el = document.createElement("script"); el.src = file; el.onerror = () => { console.warn(file + " fehlt, das berechnete Modell bleibt aktiv"); done(null); };
  el.onload = async () => {
    let ready = null;
    try {
      const R = take();
`);
rep('const mesh = buildRig(mb.upload(), D, 1, false), grid', 'const mesh = buildRig(mb.upload(), D, hip, false), grid');
rep('cyc: R.cyc, pos,', 'cyc: R.cyc, cycW: R.cycW, pos,');
rep('/^(hips|thigh|shin|foot|toe)/', '/^(hips|thigh|shin|foot|toe|up_|low_)/');
rep('uploadTexRGBA(new Uint8Array(nrm.buffer), S) }; raptorMesh = mesh;\n    } catch (e) { console.warn("Raptor-Modell nicht geladen, das berechnete Modell bleibt aktiv:", e); }\n  };\n  document.head.appendChild(el);',
  'uploadTexRGBA(new Uint8Array(nrm.buffer), S) }; ready = mesh;\n    } catch (e) { console.warn(file + " nicht geladen, das berechnete Modell bleibt aktiv:", e); }\n    done(ready);\n  };\n  if (window.TK_INLINE) el.onload(); else document.head.appendChild(el);   // TK_INLINE: single-file version, data is already there');
// -- clips: walk and run share one stride, grazing lies over idle, the dead pose has its own clip --
rep('const _qa = new Float32Array(4), _qb', 'const _qc = new Float32Array(4), _qa = new Float32Array(4), _qb');
rep('roar: 9, roarW: 0, atk: 0, hit: 9, hitW: 0, stg: 0 }), C = K.clips, v = Math.max(Math.hypot(d.vx, d.vz), d.speed * 6.5), dead', 'roar: 9, roarW: 0, atk: 0, hit: 9, hitW: 0, stg: 0, fast: 0, graze: 0, yaw: d.yaw }), C = K.clips, quad = !!K.cycW, v = quad ? Math.max(Math.hypot(d.vx, d.vz), dt > 0 ? Math.min(3, Math.abs(_wrap((d.yaw - A.yaw) % 6.2832)) / dt * d.scale * 0.3) : 0) : Math.max(Math.hypot(d.vx, d.vz), d.speed * 6.5), dead');
rep('A.hit < 0.8 ? 0 : clamp(v / (2.6 * Math.sqrt(d.scale)), 0, 1); A.run = lerp(A.run, go, 1 - Math.exp(-dt * (A.hit < 0.8 ? 22 : 9))); A.gait += dt * Math.min(4.2, v / (K.cyc * d.scale * Math.max(A.run, 0.35))); A.idle += dt / 4;',
  'A.hit < 0.8 ? 0 : clamp(v / (quad ? 0.7 : 2.6 * Math.sqrt(d.scale)), 0, 1); A.run = lerp(A.run, go, 1 - Math.exp(-dt * (quad ? 4 : A.hit < 0.8 ? 22 : 9))); A.idle += dt / 4; A.yaw = d.yaw;\n    if (quad) { A.fast = lerp(A.fast, smoothstep(K.cycW * 1.15, K.cyc * 1.1, v / d.scale), 1 - Math.exp(-dt * 5)); A.graze = lerp(A.graze, d.mood === "GRAZE" && v < 0.3 && (d.kind !== 9 || d.eat) ? 1 : 0, 1 - Math.exp(-dt * 1.6)); A.daze = lerp(A.daze || 0, d.dazed > 0.5 ? 1 : 0, 1 - Math.exp(-dt * (d.dazed > 0.5 ? 7 : 2))); }\n    A.gait += dt * Math.min(quad ? 2.4 : 4.2, v / ((quad ? lerp(K.cycW, K.cyc, A.fast) : K.cyc) * d.scale * Math.max(A.run, 0.35)));');
rep('  const live = 1 - d.dieAnim, M = A.M, w = A.run, legs = 1 - w, q = _qa, b = _qb;\n  for (let k = 0; k < 3; k++) { let l = lerp(clipL(C.idle, A.idle, true, k), clipL(C.run, A.gait, true, k), w);',
  '  const live = 1 - d.dieAnim, M = A.M, w = A.run, legs = 1 - w, q = _qa, b = _qb, fast2 = K.cycW ? A.fast : 1, gz = A.graze, dz = C.daze ? A.daze || 0 : 0;\n  for (let k = 0; k < 3; k++) { let l = clipL(C.idle, A.idle, true, k); if (gz > 0.002) l = lerp(l, clipL(C.graze, A.idle * 0.67, true, k), gz); if (dz > 0.002) l = lerp(l, clipL(C.daze, A.idle * 1.6, true, k), dz); l = lerp(l, fast2 > 0.998 ? clipL(C.run, A.gait, true, k) : lerp(clipL(C.walk, A.gait, true, k), clipL(C.run, A.gait, true, k), fast2), w);');
rep('clipQ(C.idle, A.idle, true, i, q); if (w > 0.002) { clipQ(C.run, A.gait, true, i, b); mixQ(q, b, w); }',
  'clipQ(C.idle, A.idle, true, i, q); if (gz > 0.002) { clipQ(C.graze, A.idle * 0.67, true, i, b); if (C.high) { clipQ(C.high, A.idle * 0.67, true, i, _qc); mixQ(b, _qc, 1 - (d.eatW || 0)); } mixQ(q, b, gz); } if (dz > 0.002) { clipQ(C.daze, A.idle * 1.6, true, i, b); mixQ(q, b, dz); }\n    if (w > 0.002) { clipQ(fast2 > 0.5 ? C.run : C.walk, A.gait, true, i, b); if (fast2 > 0.002 && fast2 < 0.998) { clipQ(fast2 > 0.5 ? C.walk : C.run, A.gait, true, i, _qc); mixQ(b, _qc, fast2 > 0.5 ? 1 - fast2 : fast2); } mixQ(q, b, w); }');
rep('if (live < 1) { b[0] = b[1]', 'if (live < 1 && C.die) { clipQ(C.die, 0, false, i, b); mixQ(q, b, 1 - live); }\n    else if (live < 1) { b[0] = b[1]');
// -- the raptor's own flinch clip, side fall and blood jets stay with the raptor: a giant has a wide trunk and its own numbers --
rep('_bl[k] = lerp(l, clipL(C.hit, A.hit, false, k) * (A.side && k === 0 ? -1 : 1), A.hitW * legs) * live;', '_bl[k] = (C.hit ? lerp(l, clipL(C.hit, A.hit, false, k) * (A.side && k === 0 ? -1 : 1), A.hitW * legs) : l) * live;');
rep('if (d.stagger > A.stg + 0.05', 'if (C.hit && d.stagger > A.stg + 0.05');
rep('  if (dp.mesh.skin) {', '  if (dp.mesh.skin && !dp.girth) {', 3);
rep('dp.mesh.skin && !blast', 'dp.mesh.skin && !dp.girth && !blast', 2);
rep('if (getDinoMeshAndProps(d).mesh.skin) r *=', 'if (d.kind < 8 && getDinoMeshAndProps(d).mesh.skin) r *=');
rep('getDinoMeshAndProps(d).mesh.skin && !o.fromExplode', 'd.kind < 8 && getDinoMeshAndProps(d).mesh.skin && !o.fromExplode');
rep('r.k <= 1 && d.anim ?', 'r.k <= 1 && d.anim && d.kind < 8 ?');
rep('(d.anim ? 0.2 : 0.35)', '(d.anim && d.kind < 8 ? 0.2 : 0.35)', 2);
rep('d.anim ? dy*0.5 - 0.1', 'd.anim && d.kind < 8 ? dy*0.5 - 0.1'); rep('d.anim ? 3 + 4*k', 'd.anim && d.kind < 8 ? 3 + 4*k');
rep('p = _mixv(p, _piv(p, [(q === 2 ? -1 : 1) * dp.hipX * 0.8, H, -0.06], v =>', 'p = _mixv(p, _piv(p, [(q === 2 ? -1 : 1) * dp.hipX * 0.8, H, H < 0.9 ? Math.sign(rest[2]) * dp.legZ : -0.06], v =>');
rep('if (q === 2 || q === 3) { const kn = legBend(d, q)[1]; if (kn)', 'if ((q === 2 || q === 3) && H > 0.9) { const kn = legBend(d, q)[1]; if (kn)');
rep('const pv = [0, H, quad ? Math.sign(rest[2]) * 0.78 : -0.06]', 'const pv = [0, H, quad ? Math.sign(rest[2]) * (dp.legZ || 0.78) : -0.06]');
// -- shaders: front and hind legs sit closer together than on the ankylosaur --
rep('sign(aPos.z) * 0.78', 'sign(aPos.z) * uLegZ', 4);
rep('uniform float uPhase, uSpeed, uAttack, uDie, uKind, uHipX,', 'uniform float uLegZ, uPhase, uSpeed, uAttack, uDie, uKind, uHipX,', 2);
rep('getLocs(creatureProg, [', 'getLocs(creatureProg, ["uLegZ",'); rep('getLocs(shadowCreatureProg, [', 'getLocs(shadowCreatureProg, ["uLegZ",');
rep('gl.uniform1f(shCU.uHipX, dp.hipX);', 'gl.uniform1f(shCU.uLegZ, dp.legZ || 0.78); gl.uniform1f(shCU.uHipX, dp.hipX);');
rep('gl.uniform1f(cU.uHipX, dp.hipX); gl.uniform1f(cU.uHipY, dp.hipY); gl.uniform1f(cU.uNeckY, dp.neckY);', 'gl.uniform1f(cU.uLegZ, dp.legZ || 0.78); gl.uniform1f(cU.uHipX, dp.hipX); gl.uniform1f(cU.uHipY, dp.hipY); gl.uniform1f(cU.uNeckY, dp.neckY);');
rep('  if (d.kind === 7) return { mesh: ankyMesh,', '  if (d.kind === 8) return { mesh: getGiantMesh(8), hipX: 0.36, hipY: 0.82, neckY: 0.80, neckZ: 0.62, legZ: 0.46, girth: 0.34, rough: 0.66, metal: 0.0, tint: d.hue || [1,1,1], rim: [1.0,0.9,0.7] };\n  if (d.kind === 9) return { mesh: getGiantMesh(9), hipX: 0.27, hipY: 0.82, neckY: 1.27, neckZ: 0.54, legZ: 0.44, girth: 0.27, rough: 0.68, metal: 0.0, tint: d.hue || [1,1,1], rim: [0.95,0.95,0.85] };\n  if (d.kind === 7) return { mesh: ankyMesh,');
rep('const pteroMesh = (() => {', f('giants.js') + 'const pteroMesh = (() => {');
// -- body: slope, springs, wounds, ragdoll --
rep('const roll = d.lean ? d.lean[0] +', 'const roll = d.lean ? (d.tilt ? d.tilt[1] : 0) + d.lean[0] +');
rep('pit = d.lean ? d.lean[1] +', 'pit = d.lean ? (d.tilt ? d.tilt[0] : 0) + d.lean[1] +');
rep('r *= Math.pow(H, 0.8) * (0.72 + Math.random() * 0.62);', 'r *= (d.kind >= 8 ? Math.pow(H * d.scale, 0.65) / d.scale : Math.pow(H, 0.8)) * (0.72 + Math.random() * 0.62);');
rep('const f = clamp(dmg / 38, 0.15, 2.2) * (d.kind === 2 ? 0.28 :', 'const f = clamp(dmg / 38, 0.15, 2.2) * (d.kind === 9 ? 0.07 : d.kind === 8 ? 0.18 : d.kind === 2 ? 0.28 :');
rep('d.hp > 0 && d.kind !== 3 && d.kind !== 7 && h) {', 'd.hp > 0 && d.kind !== 3 && d.kind < 7 && h) {');
rep('  if (d.kind !== 2 && d.kind !== 3) {\n    if (d.frozenDead ||', '  if (d.kind !== 2 && d.kind !== 3 && d.kind < 8) {\n    if (d.frozenDead ||');
rep('hx, hy, hz, o.fromExplode && d.kind !== 2);', 'hx, hy, hz, o.fromExplode && d.kind !== 2 && d.kind < 8);');
rep("if (h && h.part && d.kind !== 2 && d.kind !== 3 && d.partDmg", "if (h && h.part && d.kind !== 2 && d.kind !== 3 && d.kind < 8 && d.partDmg");
rep('f = Math.min(0.05, dmg * 0.0011) * (d.kind === 2 ? 0.2 : R', 'f = Math.min(0.05, dmg * 0.0011) * (d.kind === 2 || d.kind >= 8 ? 0.2 : R');
rep('wx = quad ? 0.62 :', 'wx = quad ? dp.girth || 0.62 :');
rep('quad ? 0.30 : 0.10*H, quad ? 0.30 : 0.10*H, 0.09*H', 'dp.girth ? 0.08 : quad ? 0.30 : 0.10*H, dp.girth ? 0.08 : quad ? 0.30 : 0.10*H, 0.09*H');
rep('  const M = M4.copy(M4.create(), dinoMatrix(d, _dm)), sc = d.kind === 2 ? 0.16 :', `  if (dp.girth) { rest[0] = [0, 0.84, 0.40]; rest[1] = [0, 0.82, -0.40]; rest[4] = [0, 0.95, 0]; rad[0] = d.kind === 9 ? 0.22 : 0.30; rad[1] = 0.28; rad[4] = 0.10; for (const l of links) if (l[1] > 7) l[2] *= 0.35; }   // chest and hips carry the weight, the legs give way
  // a model with its own dead pose rests in that pose, so the bones do not fight the ragdoll
  let live = rest; if (dp.mesh.skin && dp.mesh.skin.clips.die) { const z = { kind: d.kind, scale: 1, state: "DEAD", dieAnim: 1, vx: 0, vz: 0, speed: 0, yaw: 0, pose: [0,0,0,0,0,0,0,0], cut: [0,0,0,0,0] }; rest = live.map((p, i) => posePoint(z, p, enc[i])); }
  const M = M4.copy(M4.create(), dinoMatrix(d, _dm)), sc = d.kind === 9 ? 0.05 : d.kind === 2 || d.kind === 8 ? 0.16 :`);
rep('links, s, (p, e) => mulPt(M, posePoint(d, p, e)), (p, i) => {\n    const w =', 'links, s, (p, e, i) => mulPt(M, posePoint(d, live[i], e)), (p, i) => {\n    const w =');
rep('toWorld(p, enc[i]))', 'toWorld(p, enc[i], i))');
rep('f = 0.035 * d.rag.twitch * d.scale;', 'f = 0.035 * d.rag.twitch * Math.min(1.1, d.scale);');
rep('  const set = (i, v, lim) => { P[i] = lerp(', '  // while the skeleton still blends into the dead pose, the difference between both poses is left out\n  const a0 = d.kind >= 8 ? (R.a0 || (R.a0 = [])) : null;\n  const set = (i, v, lim) => { if (a0) { v = _wrap(v); if (a0[i] === undefined) a0[i] = v; v -= a0[i] * (1 - d.dieAnim); } P[i] = lerp(');
rep('SFX.from({ x: c[0], z: c[2] }).thud(d.kind === 2); spawnBurst(c[0], getHeight(c[0], c[2]) + 0.1, c[2], d.kind === 2 ? 14 : 2, "dust", d.kind === 2 ? 7 : 3); if (c[1] < WATER_Y + 0.4) addWaterRipple(c[0], c[2], d.kind === 2 ? 1.6 : 0.8); if (d.kind === 2) { addShake(0.7,',
  'const huge = d.kind === 2 || d.kind >= 8; SFX.from({ x: c[0], z: c[2] }).thud(huge); spawnBurst(c[0], getHeight(c[0], c[2]) + 0.1, c[2], huge ? 14 : 2, "dust", huge ? 7 : 3); if (c[1] < WATER_Y + 0.4) addWaterRipple(c[0], c[2], huge ? 1.6 : 0.8); if (huge) { addShake(d.kind === 9 ? 1.1 : 0.7,');
rep('const w = d.kind === 2 ? 3.2 : 1.7 * d.scale; spawnDecal', 'const w = d.kind === 2 ? 3.2 : Math.min(4.6, 1.7 * d.scale); spawnDecal');
rep('d.dieAnim = Math.min(1, d.dieAnim + dt * 2.5)', 'd.dieAnim = Math.min(1, d.dieAnim + dt * (d.kind >= 8 ? 1.2 : 2.5))');
// -- hits --
rep('topple = d.kind === 3 ? 0 : (dp.mesh.skin ? 0.5 : 2.1)', 'topple = d.kind === 3 ? 0 : (dp.girth ? 4.4 : dp.mesh.skin ? 0.5 : 2.1)');
rep('  if (d.kind === 7) return { hx:', '  if (d.kind === 8) return { hx: d.x + sy*1.2*s, hy: d.y + 0.75*s, hz: d.z + cy*1.2*s, hr: 0.28*s, bx: d.x, by: d.y + 0.8*s, bz: d.z, br: 0.5*s };\n  if (d.kind === 9) return { hx: d.x + sy*1.45*s, hy: d.y + 2.42*s, hz: d.z + cy*1.45*s, hr: 0.14*s, bx: d.x, by: d.y + 0.92*s, bz: d.z, br: 0.45*s };\n  if (d.kind === 7) return { hx:');
// hit hull: built once when the model loads (cell grid instead of all pairs), so the first shot does not stall
rep('function dinoRay(d, ox,', `function buildHull(rig, kind) {
  const P = rig.pts, H = [], r = rig.H * (kind >= 8 ? 0.068 : 0.075), G = new Map(), key = (x, y, z) => (Math.floor(x / r) + 512) * 1048576 + (Math.floor(y / r) + 512) * 1024 + Math.floor(z / r) + 512; let hz = -1e9, lz = 1e9;
  for (let i = 0; i < P.length; i += 7) {
    const x = P[i], y = P[i+1], z = P[i+2]; let ok = true;
    for (let a = -1; a < 2 && ok; a++) for (let b = -1; b < 2 && ok; b++) for (let c = -1; c < 2 && ok; c++) { const g = G.get(key(x + a*r, y + b*r, z + c*r)); if (g) for (const j of g) if (Math.hypot(x-P[j], y-P[j+1], z-P[j+2]) < r) { ok = false; break; } }
    if (ok) { H.push(i); const k = key(x, y, z), g = G.get(k); if (g) g.push(i); else G.set(k, [i]); }
    if (Math.floor(P[i+6]+0.5) === 1) { hz = Math.max(hz, z); lz = Math.min(lz, z); }
  }
  rig.hull = H; rig.hullR = r * 1.05; rig.headZ = kind === 8 ? 0.55 : lz + (hz - lz) * 0.45;
}
function dinoRay(d, ox,`);
{ const a = s.indexOf('  if (!rig.hull) { // spread sample'), b = s.indexOf('  if (d._hT !== time)', a); if (a < 0 || b < 0) { console.error('MATCH hull'); process.exitCode = 1; } else s = s.slice(0, a) + '  if (!rig.hull) buildHull(rig, d.kind);\n' + s.slice(b); }
rep('  } else if (isHead) {\n    dmg *= 1.75;', '  } else if (d.kind === 8 && isHead && !o.vaporize) { dmg *= 0.35; armorDeflect = true;   // frill and horns\n  } else if (isHead) {\n    dmg *= 1.75;');
rep('  if (d.frostT > 0.2 && !o.frost) dmg *= 1.35;', '  if (d.frostT > 0.2 && !o.frost) dmg *= 1.35;\n  if (d.dazed > 0 && !armorDeflect) dmg *= 1.5;\n  if (byPlayer(o)) d.byPlayer = (d.byPlayer || 0) + Math.min(dmg, d.hp); if (o.burn) d.burnBy = !byPlayer(o) ? 0 : o.env || o.fromExplode ? 1 : 2;');
rep('  const kbScale = d.kind === 2 ? 0.14 :', '  if (d.kind >= 8) provoke(d, dmg, o);\n  const kbScale = d.kind >= 8 ? 0 : d.kind === 2 ? 0.14 :');
rep('if (o.ky && d.kind !== 2) d.vy', 'if (o.ky && d.kind !== 2 && d.kind < 8) d.vy');
rep('if (d.kind !== 2 && d.kind !== 7) d.stagger', 'if (d.kind !== 2 && d.kind < 7) d.stagger');
rep('  $("hitmark").classList.toggle("hs", isHead);', '  $("hitmark").classList.toggle("hs", isHead && !armorDeflect);');
rep('if (isHead) { $("hsText").textContent = d.kind === 7 ?', 'if (isHead && armorDeflect) { $("hsText").textContent = "NACKENSCHILD! FLANKE ZIELEN!"; hsTimer = 0.55; SFX.from({ x: hitX, z: hitZ }).armorClang(); }\n  else if (isHead) { $("hsText").textContent = d.kind === 7 ?');
rep('if (d.kind !== 2 && d.kind !== 7 && d.kind !== 3 && d.hp > 0) for', 'if (d.kind !== 2 && d.kind < 7 && d.kind !== 3 && d.hp > 0) for');
rep('ptsTable = [100, 240, 2000, 175, 55, 160, 290, 340]', 'ptsTable = [100, 240, 2000, 175, 55, 160, 290, 340, 420, 900]');
rep('credTable = [24, 52, 320, 36, 14, 38, 64, 78]', 'credTable = [24, 52, 320, 36, 14, 38, 64, 78, 90, 200]');
rep('xpTable   = [26, 58, 360, 40, 16, 42, 70, 82]', 'xpTable   = [26, 58, 360, 40, 16, 42, 70, 82, 95, 210]');
rep('baseHps = [92, 185, 2600, 78, 38, 105, 330, 420]', 'baseHps = [92, 185, 2600, 78, 38, 105, 330, 420, 900, 3200]');
rep('0.50 + Math.random()*0.08, 0.96, 1.02, 1.05];', '0.50 + Math.random()*0.08, 0.96, 1.02, 1.05, 2.25 + Math.random()*0.25, 4.6 + Math.random()*0.6];');
rep('(isBig ? 11 : 7) * (d.kind === 2 ? 0.25 : 1)); continue; }\n    const dist = Math.hypot(d.x - x, d.y + 1.0 - y, d.z - z);', '(isBig ? 11 : 7) * (d.kind === 2 || d.kind >= 8 ? 0.25 : 1)); continue; }\n    const dist = d.kind >= 8 ? blastGap(d, x, y, z) : Math.hypot(d.x - x, d.y + 1.0 - y, d.z - z);');
rep('dz * 16 * fall, d.x, d.y + 1.2, d.z, { ky: 9.5 * fall', 'dz * 16 * fall, d.x, d.y + (d.kind >= 8 ? 0.8 * d.scale : 1.2), d.z, { ky: 9.5 * fall');
rep('* (d.kind === 2 ? 12 : 44);', '* (d.kind === 2 || d.kind >= 8 ? 12 : 44);');
rep('        if (d.kind !== 2) d.y = Math.max(', '        if (d.kind !== 2 && d.kind < 8) d.y = Math.max(');
rep('d.kind !== 2 && d.kind !== 3 && Math.hypot(d.x - gy.x', 'd.kind !== 2 && d.kind !== 3 && d.kind < 8 && Math.hypot(d.x - gy.x');
rep('if (d.state === "DEAD" || d.kind === 3 || (tr.crushedSet', 'if (d.state === "DEAD" || d.kind === 3 || (tr.giant && d.kind >= 8) || (tr.crushedSet');
// -- turrets, drone, mines, chain lightning, aim assist and auto fire leave calm animals alone --
const CALM = '        if (d.state === "DEAD") continue;\n';
for (const next of ['        const sp = getDinoSpheres(d);', '        const fh = dinoRay(', '        const dd = Math.hypot(d.x - drX', '        const dd = Math.hypot(d.x - dp.x']) rep(CALM + next, CALM.replace('"DEAD"', '"DEAD" || calm(d)') + next);
rep('if (o.state === "DEAD" || hitSet.has(o)) continue;', 'if (o.state === "DEAD" || calm(o) || hitSet.has(o)) continue;');
rep('    if (d.state === "DEAD") continue;\n    const dx = d.x - player.x, dy = (d.y + 1.3) - eyeY', '    if (d.state === "DEAD" || calm(d)) continue;\n    const dx = d.x - player.x, dy = (d.y + 1.3) - eyeY');
rep('if (d.state !== "DEAD" && d.kind !== 3 && Math.hypot(d.x - dp.x, d.z - dp.z) < 4.8)', 'if (d.state !== "DEAD" && d.kind !== 3 && !calm(d) && Math.hypot(d.x - dp.x, d.z - dp.z) < 4.8)');
// -- simulation: herds do not count towards waves and missions --
rep('// ============================================================================\n// 19. COMBAT HELPERS', f('herds.js') + '// ============================================================================\n// 19. COMBAT HELPERS');
rep('  spawnWave(1);\n  updateEnvironment(0.001);', '  spawnHerds();\n  spawnWave(1);\n  updateEnvironment(0.001);');
rep('dinos.reduce((n, d) => n + (d.state !== "DEAD"), 0) < 30', 'dinos.reduce((n, d) => n + (d.state !== "DEAD" && d.kind < 8), 0) < 30');
rep('    aliveCnt++;\n', '    if (d.kind < 8) aliveCnt++;\n');
rep('    // -- Kind 3: Aerial Pteranodon --\n', '    if (d.kind >= 8) { stepGiant(d, dt, rawDt, frostMul * tarMul, distRealP); continue; }\n    // -- Kind 3: Aerial Pteranodon --\n');
rep('const minS = o.kind === 2 ? 5.2 :', 'const minS = o.kind >= 8 ? o.scale * 1.2 : o.kind === 2 ? 5.2 :');
rep('if (d.state !== "DEAD") { alive++; if (d.kind === 2) boss = d; }', 'if (d.state !== "DEAD" && d.kind < 8) { alive++; if (d.kind === 2) boss = d; }', 2);
rep('gegner: dinos.filter(d => d.state !== "DEAD").length', 'gegner: dinos.filter(d => d.state !== "DEAD" && d.kind < 8).length');
rep('  raptorReady: () => !!raptorMesh.skin,', '  raptorReady: () => !!raptorMesh.skin,\n  giantReady: k => !!(giantMesh[k] && giantMesh[k].skin),');
// -- picture and sound --
rep('const r = (d.kind === 2 ? 4.2 : 1.45 * d.scale) * (csmOK', 'const r = (d.kind === 2 ? 4.2 : d.kind >= 8 ? 0.75 * d.scale : 1.45 * d.scale) * (csmOK');
rep('    if (d.kind === 2) { c.fillStyle = "#ff1744"; c.beginPath(); c.arc(R + rx, R + ry, 5.5,', '    if (d.kind >= 8) { c.fillStyle = d.angry > 0 ? "#ff7043" : d.foe ? "#ffd54f" : "#66d17a"; c.beginPath(); c.arc(R + rx, R + ry, d.kind === 9 ? 5.2 : (d.young ? 2.6 : 4.2), 0, 6.28); c.fill(); }\n    else if (d.kind === 2) { c.fillStyle = "#ff1744"; c.beginPath(); c.arc(R + rx, R + ry, 5.5,');
rep('    roar(dist, kind) { if (kind === 2) {', '    roar(dist, kind) { if (kind >= 8) { near(dist, kind === 9 ? { n: "big", g: 0.75, r: 0.52, ref: 26, w: 0.6, gap: 0.9, v: 0.08 } : { n: "big", g: 0.7, r: 0.84, ref: 18, w: 0.35, gap: 0.4, v: 0.1 }); return; } if (kind === 2) {');
rep('isBig = kind === 6 || kind === 7;', 'isBig = kind >= 6;');
rep('8 Dino-Typen inkl. 3-Phasen-T-Rex', '10 Dino-Arten mit friedlichen Triceratops- und Brachiosaurus-Herden, 3-Phasen-T-Rex');
rep('//     0:Raptor 1:Alpha 2:T-Rex(3-Phase) 3:Pteranodon 4:Compy 5:Spitter 6:Stalker 7:Anky', '//     0:Raptor 1:Alpha 2:T-Rex(3-Phase) 3:Pteranodon 4:Compy 5:Spitter 6:Stalker 7:Anky 8:Triceratops 9:Brachiosaurus');
rep('// 18. 8 DINOSAUR TYPES SPAWNER', '// 18. 10 DINOSAUR TYPES SPAWNER');

// -- rewards: animals that kill for you, calves and peaceful giants pay little or nothing --
rep('    const pts = ptsTable[d.kind] || 100;', '    const pts = Math.round((ptsTable[d.kind] || 100) * share);\n    if (o.beast && share && runTime - herdMsgT > 4) herdMsg("DIE HERDE TRAMPELT ALLES NIEDER!", 4);');
rep('gainRewards(xpTable[d.kind] || 25, credTable[d.kind] || 24);', 'gainRewards((xpTable[d.kind] || 25) * share, (credTable[d.kind] || 24) * share);');
rep('gainRewards(260 + curMissionIdx * 100, 240 + curMissionIdx * 90);', 'const spared = herds.some(h => h.all.some(alive)) && !herds.some(h => h.guilty || h.killed);\n  gainRewards(260 + curMissionIdx * 100 + (spared ? 60 : 0), 240 + curMissionIdx * 90 + (spared ? 120 : 0));');
rep('"Belohnung gutgeschrieben • Bereit für die nächste Mission!" : "Endlos-Meilenstein!";', '"Belohnung gutgeschrieben • Bereit für die nächste Mission!" : "Endlos-Meilenstein!";\n  if (spared) $("resSub").textContent += " • Herde verschont: +120 ₡"; else if (herds.some(h => h.guilty || h.killed)) $("resSub").textContent += " • Herde nicht verschont";');
rep('              score += 150;\n              showMsg("BAUM-TREFFER! DINO ERSCHLAGEN! +150 PKT", 2.0);', '              if (!tr.giant && !tr.beast) { score += 150; showMsg("BAUM-TREFFER! DINO ERSCHLAGEN! +150 PKT", 2.0); }');
rep('{ ky: 4, noPerk: true, noUpgradeMul: true });', '{ ky: 4, noPerk: true, noUpgradeMul: true, env: true, by: !tr.giant && !tr.beast, beast: tr.giant || tr.beast || undefined });');
// -- damage from the land itself frightens the herd, it does not blame the player --
rep('{ burn: 3.0, noPerk: true, noUpgradeMul: true }', '{ burn: 3.0, noPerk: true, noUpgradeMul: true, env: true }');
rep('{ shock: 1.5, burn: 3, noPerk: true, noUpgradeMul: true }', '{ shock: 1.5, burn: 3, noPerk: true, noUpgradeMul: true, env: true }');
rep('{ burn: 4.5, noPerk: true, burnTick: true }', '{ burn: 4.5, noPerk: true, burnTick: true, env: true, by: !fz.wild }');
rep('damageDino(d, 26, false, 0, 0, d.x, d.y+1.0, d.z, { noPerk: true })', 'damageDino(d, 26, false, 0, 0, d.x, d.y+1.0, d.z, { noPerk: true, env: true, by: true })');
rep('damageDino(d, 14, false, 0, 0, d.x, d.y+1.2, d.z, { noPerk: true, burnTick: true })', 'damageDino(d, 14, false, 0, 0, d.x, d.y+1.2, d.z, { noPerk: true, burnTick: true, env: true, by: d.burnBy })');
// -- small hunters go for a calf when the player is far away --
rep('    const dxP = tgtX - d.x, dzP = tgtZ - d.z, distP', '    if (!tgtObj && (d.kind === 0 || d.kind === 6) && Math.hypot(player.x - d.x, player.z - d.z) > 16) { const c = calfNear(d); if (c) { tgtX = c.x; tgtY = c.y; tgtZ = c.z; tgtObj = c; } }\n    const dxP = tgtX - d.x, dzP = tgtZ - d.z, distP');
rep('      if (tgtObj) {\n        tgtObj.hp -=', '      if (tgtObj && tgtObj.kind >= 8) beastHit(tgtObj, dmgTable[d.kind], 0, 0, d);\n      else if (tgtObj) {\n        tgtObj.hp -=');
// -- the neck of a dead Brachiosaurus follows the ground --
rep('nb: R.par.length };', 'nb: R.par.length, drape: R.bones.includes("neck7") ? R.bones.map(b => b === "head" ? 7 : /^neck/.test(b) ? b[4] - 1 : -1) : null };');
rep('    G[i*4] = X; G[i*4+1] = Y; G[i*4+2] = Z; G[i*4+3] = W;', '    if (K.drape && d.rag && K.drape[i] >= 0) { b[0] = X; b[1] = Y; b[2] = Z; b[3] = W; [X, Y, Z, W] = drapeBone(d, K, i, P, b); }\n    G[i*4] = X; G[i*4+1] = Y; G[i*4+2] = Z; G[i*4+3] = W;');
// -- giants: normal and roughness maps at half size --
rep('const px = async u => {', 'const N = hip < 1 ? S / 2 : S, px = async (u, S) => {');
rep('Promise.all([px(R.alb), px(R.nrm), px(R.rgh)])', 'Promise.all([px(R.alb, S), px(R.nrm, N), px(R.rgh, N)])');
rep('norm: uploadTexRGBA(new Uint8Array(nrm.buffer), S) }', 'norm: uploadTexRGBA(new Uint8Array(nrm.buffer), N) }');
rep('else loadPhotoMaterials(); }\n    if (CFG.grassCount', 'else loadPhotoMaterials(); for (const h of herds) needGiant(h.kind, () => {}); }\n    if (CFG.grassCount');
// -- blood pools: a soft rim --
rep('mask = 1.0 - smoothstep(0.70, 0.84,', 'mask = 1.0 - smoothstep(0.56, 0.90,');
rep('spawnFireZone(st.x, st.z, 2.5, 5.5);', 'spawnFireZone(st.x, st.z, 2.5, 5.5); { const z = fireZones[fireZones.length-1]; if (z && Math.hypot(z.x - st.x, z.z - st.z) < 0.01) z.wild = true; }   // lightning, not the player');
rep('    d.state = "DEAD"; d.hp = 0;\n    kills++;', '    d.state = "DEAD"; d.hp = 0;\n    let share = preyShare(d, o); if (share < 0.1) share = 0; if (share >= 0.25 || (d.kind < 8 && !o.beast)) kills++;');
rep('Math.hypot(tr.x - d.x, tr.z - d.z) < 3.4) hitTree(', 'Math.hypot(tr.x - d.x, tr.z - d.z) < 3.4) tr.beast = tr.hp > 0 ? d : tr.beast, hitTree(');
// -- legs stay upright on a slope: hip and shoulder turn back against the tilt of the body, the feet follow the ground --
rep('nb: R.par.length, drape', 'nb: R.par.length, plumb: R.bones.map(b => /^up_/.test(b) ? -1 : /^foot_/.test(b) ? 1 : 0), drape');
rep('    const n = 1 / (Math.hypot(q[0], q[1], q[2], q[3]) || 1), x =', '    if (quad && d.tilt && K.plumb[i]) { const a = d.tilt[0] * live * (d.kind === 9 ? 0.45 : 0.25) * K.plumb[i], s = Math.sin(a), c = Math.cos(a), X = q[0], Y = q[1], Z = q[2], W = q[3]; q[0] = c*X + s*W; q[1] = c*Y - s*Z; q[2] = c*Z + s*Y; q[3] = c*W - s*X; }\n    const n = 1 / (Math.hypot(q[0], q[1], q[2], q[3]) || 1), x =');
// -- giants in the shade keep some colour, and their rim light fades --
rep('uniform vec3 uTint, uRimCol;', 'uniform vec3 uTint, uRimCol; uniform float uFill;');
rep('lit += uRimCol * uAmbSky * (rim * rim * rim) * 0.25;', 'lit += uRimCol * uAmbSky * (rim * rim * rim) * 0.25 * mix(1.0, mix(0.4, 1.0, sh), step(0.01, uFill)) + base * uAmbSky * vec3(1.0, 0.97, 0.90) * uFill * (1.0 - sh);');
rep('getLocs(creatureProg, [', 'getLocs(creatureProg, ["uFill",');
rep('gl.uniform3fv(cU.uRimCol, dp.rim);', 'gl.uniform3fv(cU.uRimCol, dp.rim); gl.uniform1f(cU.uFill, dp.girth ? 0.30 : 0);', 2);
// -- stains lie on the slope instead of floating level --
rep('yaw: Math.random() * 6.28, grow: !!grow };', 'yaw: Math.random() * 6.28, grow: !!grow };\n  { const c = Math.cos(obj.yaw) * radius * 0.7, s = Math.sin(obj.yaw) * radius * 0.7; obj.sx = clamp((getHeight(x + c, z - s) - getHeight(x - c, z + s)) / 1.4, -radius, radius); obj.sz = clamp((getHeight(x + s, z + c) - getHeight(x - s, z - c)) / 1.4, -radius, radius); }');
rep('M4.trsY(modelM, dc.x, dc.y, dc.z, dc.yaw, dr, 1, dr);', 'M4.trsY(modelM, dc.x, dc.y, dc.z, dc.yaw, dr, 1, dr); modelM[1] = (dc.sx || 0) * dr / dc.r; modelM[9] = (dc.sz || 0) * dr / dc.r;');
