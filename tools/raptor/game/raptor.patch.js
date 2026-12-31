// ==== 6.4 raptor from Blender with skeleton. Runs after audio.patch.js; needs rep() and f() of build.js ====
rep('const raptorMesh = buildTheropod(', 'let raptorMesh = buildTheropod(');
rep('const trexMesh = buildTheropod(', f('raptor.js') + 'const trexMesh = buildTheropod(');
const SKIN_DECL = '` + (isWebGL2 ? `in vec4 aBone, aWgt;\nuniform vec4 uBones[123];\nuniform float uSkin;\n` : ``) + `';
const SKIN_RUN = '` + (isWebGL2 ? `if (uSkin > 0.5) {\n      vec4 q = vec4(p, 1.0); vec3 sp3 = vec3(0.0), sn = vec3(0.0);\n      for (int i = 0; i < 4; i++) { int b = int(aBone[i] + 0.5) * 3; float g = aWgt[i]; vec4 x = uBones[b], y = uBones[b+1], z = uBones[b+2]; sp3 += g * vec3(dot(x, q), dot(y, q), dot(z, q)); sn += g * vec3(dot(x.xyz, n), dot(y.xyz, n), dot(z.xyz, n)); }\n      p = sp3; n = sn;\n    }\n` : ``) + `';
rep('uniform vec2 uKnee;\n', 'uniform vec2 uKnee;\n' + SKIN_DECL, 2);
rep('    if (uPiece < 0.5) {\n      if (pid > 0.5 && pid < 1.5) {', '    ' + SKIN_RUN + '    if (uPiece < 0.5) {\n      if (pid > 0.5 && pid < 1.5) {', 2);
for (const [a, b] of [['const shadowCreatureProg = createProgram(', '\n// -- 3. WORLD'], ['const creatureProg = createProgram(', '\n// -- 8. GERSTNER']]) {
  const i = s.indexOf(a), j = s.indexOf(b, i), t = '["aPos", "aNorm", "aUV", "aCol", "aPart"]'; if (i < 0 || j < 0 || s.slice(i, j).split(t).length !== 2) { console.error('RAPTOR ATTRIBS', a); process.exitCode = 1; }
  s = s.slice(0, i) + s.slice(i, j).replace(t, '["aPos", "aNorm", "aUV", "aCol", "aPart", ...(isWebGL2 ? ["aBone", "aWgt"] : [])]') + s.slice(j);
}
rep('uniform float uPiece, uCap, uWN, uGore, uChar, uSize;', 'uniform float uPiece, uCap, uWN, uGore, uChar, uSize, uBaked;');
{ const a = '  vec3 V = normalize(uCamPos - vWorld);\n  float ember'; rep(a, `  if (uBaked > 0.5 && uCap < 0.5) {
    // painted hide and rest-pose normals; the turn from rest pose to world comes from the surface itself
    vec4 sk = texture(uNormTex, vUV); base = texture(uTex, vUV).rgb * uTint * 0.56;
    vec3 r1 = dFdx(vRest), r2 = dFdy(vRest), w1 = dFdx(vWorld), w2 = dFdy(vWorld), rn = cross(r1, r2), wn = cross(w1, w2);
    float rl = length(rn), wl = length(wn); N = normalize(vNorm);
    if (rl > 1e-12 && wl > 1e-12) {
      rn /= rl; wn /= wl; r1 = normalize(r1); w1 = normalize(w1); vec3 m = sk.xyz * 2.0 - 1.0;
      vec3 q = w1 * dot(m, r1) + cross(wn, w1) * dot(m, cross(rn, r1)) + wn * dot(m, rn);
      N = normalize(mix(N, q, step(0.0, dot(q, N))));
    }
    rough = mix(clamp(sk.a, 0.08, 0.90), 0.16, uFrost * 0.72 + uWetness * 0.35);
  }
` + a); }
rep('getLocs(creatureProg, ["uPiece",', 'getLocs(creatureProg, ["uBaked","uSkin","uBones","uPiece",');
rep('getLocs(shadowCreatureProg, [', 'getLocs(shadowCreatureProg, ["uSkin","uBones",');
// CPU side
rep('function posePoint(d, rest, e) {\n  if (d.isGib) return rest;\n  const dp = getDinoMeshAndProps(d), ', 'function posePoint(d, rest, e, ref) {\n  if (d.isGib) return rest;\n  const dp = getDinoMeshAndProps(d); if (dp.mesh.skin) return poseSkinned(d, dp, rest, e, ref);\n  const ');
rep('const q = posePoint(d, p, h.e); return (q[0]-o[0])', 'const q = posePoint(d, p, h.e, h.p); return (q[0]-o[0])');
rep('posePoint(sa.dino, sa.q, sa.e)', 'posePoint(sa.dino, sa.q, sa.e, sa.p)');
rep('  for (const d of dinos) {\n    if (!d.pose) continue;\n', '  for (const d of dinos) {\n    if (!d.pose) continue;\n    if (!d.frozen) stepSkin(d, dt);\n');
rep('      SFX.from(d).roar(distRealP, d.kind);\n      d.roarCD =', '      SFX.from(d).roar(distRealP, d.kind); d.roarNow = 1;\n      d.roarCD =');
// drawing
rep('bindMesh(dp.mesh); gl.drawArrays(gl.TRIANGLES, 0, dp.mesh.count);\n    }\n    for (const g of gibs) {', 'setSkin(shCU, d); bindCreature(dp.mesh); gl.drawArrays(gl.TRIANGLES, 0, dp.mesh.count);\n    }\n    for (const g of gibs) {');
rep('setGibUniforms(shCU, g, dp);\n      bindMesh(dp.mesh);', 'setGibUniforms(shCU, g, dp);\n      bindCreature(dp.mesh);');
rep('  bindTexPair(texDinoPair, cU.uTex, cU.uNormTex);\n  let lastMesh = null;\n', '  const hide = m => { bindCreature(m); bindTexPair(m.baked || texDinoPair, cU.uTex, cU.uNormTex); gl.uniform1f(cU.uBaked, m.baked ? 1 : 0); };\n  let lastMesh = null;\n');
rep('if (dp.mesh !== lastMesh) { bindMesh(dp.mesh); lastMesh = dp.mesh; }', 'if (dp.mesh !== lastMesh) { hide(dp.mesh); lastMesh = dp.mesh; }', 2);
rep('    gl.uniform1f(cU.uHit, d.hitFlash);', '    setSkin(cU, d); gl.uniform1f(cU.uHit, d.hitFlash);');
rep('function setGibUniforms(U, g, dp) {\n', 'function setGibUniforms(U, g, dp) {\n  gl.uniform1f(U.uSkin, 0);\n');
rep('gl.uniform1f(cU.uCap, 1); bindMesh(cap);', 'gl.uniform1f(cU.uCap, 1); bindCreature(cap);');
rep('{ bindMesh(dp.mesh.rig.cap[q]);', '{ bindCreature(dp.mesh.rig.cap[q]);');
rep('window.TK = {\n', 'loadRaptorModel();\nwindow.TK = {\n  raptorReady: () => !!raptorMesh.skin,\n');
// hits: smaller, darker wounds; the shot raptor drops at once and comes to rest on its flank
rep('  const H = getDinoMeshAndProps(d).mesh.rig.H; r *= Math.pow(H, 0.8)', '  const H = getDinoMeshAndProps(d).mesh.rig.H; if (getDinoMeshAndProps(d).mesh.skin) r *= 0.32 + Math.random() * 0.40; r *= Math.pow(H, 0.8)');
rep('    if (flesh > 0.01) N = normalize(N - ', '    if (uBaked > 0.5) base *= 1.0 - 0.68 * max(flesh, soak * 0.7);\n    if (flesh > 0.01) N = normalize(N - ');
rep('  startRagdoll(d, fx * cap, Math.min(ky, 3.4),', '  startRagdoll(d, fx * cap, getDinoMeshAndProps(d).mesh.skin && !o.fromExplode ? 0.15 : Math.min(ky, 3.4),');
rep('  const M = M4.copy(M4.create(), dinoMatrix(d, _dm)), sc =', `  if (dp.mesh.skin) { // a deep, narrow trunk lies on its side; hips and knees cannot fold over the back
    rad[0] = 0.16; rad[1] = 0.20; rad[2] = rad[3] = 0.03; rad[4] = 0.15; rad[8] = rad[9] = 0.045;
    links = links.filter(l => l[1] < 8).concat([[1,8,0.50,1.02],[1,9,0.50,1.02],[0,8,0.34,1.12],[0,9,0.34,1.12],[4,8,0.28,1.12],[4,9,0.28,1.12],[3,8,0.52,1.06],[2,9,0.52,1.06],[2,8,0.56,1.10],[3,9,0.56,1.10]]);
  }
  const M = M4.copy(M4.create(), dinoMatrix(d, _dm)), sc =`);
// one foot stays planted for the first moment, so the body tips over it; the trunk cannot roll past its flank
rep('  d.rag.twitch = 0.9', `  if (dp.mesh.skin && !blast) { const R = d.rag, lo = [8, 9].filter(i => !R.off[i]).sort((a, b) => R.pt[a][1] - R.pt[b][1])[0]; if (lo && R.pt[lo][1] < getHeight(R.pt[lo][0], R.pt[lo][2]) + 0.35 * s) { R.pin = lo; R.pinP = R.pt[lo].slice(); R.pinP[1] = getHeight(R.pinP[0], R.pinP[2]) + R.rad[lo]; } R.flank = true; R.away = [kx, kz]; R.top = [0, 1].map(i => R.pt[i][1] - getHeight(R.pt[i][0], R.pt[i][2])); }
  d.rag.twitch = 0.9`);
rep('    R.acc -= h; let mv = 0;\n', `    R.acc -= h; let mv = 0;
    if (R.pin) { if (R.off[R.pin]) { R.pin = 17 - R.pin; R.pinP = R.pt[R.pin].slice(); } if (R.off[R.pin] || R.age > 0.46) R.pin = 0; else { R.pt[R.pin] = R.pinP.slice(); R.old[R.pin] = R.pinP.slice(); } }
    if (R.flank && R.age < 0.86) { // the legs give way over 0.55 s: chest first, then the hips, while the trunk leans away from the shot
      for (const i of [0, 1]) { const p = R.pt[i], lo = getHeight(p[0], p[2]) + lerp(R.top[i], R.rad[i], Math.pow(Math.min(1, R.age / (i ? 0.56 : 0.46)), 1.9)); if (p[1] < lo) { p[1] = lo; R.old[i][1] = Math.max(R.old[i][1], lo); } }
      rollBody(R, 1.30 * smoothstep(0.05, 0.62, R.age), 0.16);
      if (!R.off[5]) { // the head goes down in front of the chest: neither thrown up nor folded back over the trunk
        const p = R.pt[5], a = R.pt[0], b = R.pt[1], fx = a[0] - b[0], fz = a[2] - b[2], l = Math.hypot(fx, fz) || 1, D = Math.hypot(p[0]-a[0], p[1]-a[1], p[2]-a[2]);
        const dy = Math.min(p[1] - a[1], D * lerp(0.75, 0.08, smoothstep(0.1, 0.6, R.age))), run = ((p[0]-a[0]) * fx + (p[2]-a[2]) * fz) / l, want = Math.sqrt(Math.max(0, D*D - dy*dy)) * 0.9;
        if (run < want || dy < p[1] - a[1]) { const k = 0.16, m = [fx / l * (want - run) * k, (a[1] + dy - p[1]) * k, fz / l * (want - run) * k]; for (let n = 0; n < 3; n++) { p[n] += m[n]; R.old[5][n] += m[n] * 0.9; } }
      }
      for (const i of [8, 9]) if (!R.off[i] && R.age < 0.56) { const p = R.pt[i], hi = getHeight(p[0], p[2]) + R.rad[i] + 0.02; if (p[1] > hi) { p[1] = lerp(p[1], hi, 0.5); R.old[i][1] = p[1]; } }
    }
    if (R.flank && R.age >= 0.86) rollBody(R, 1.30, 0.05, 1.18, 1.40);
`);
rep('rc = r.k * smoothstep(0, 0.13, r.t)', 'rc = r.k * (r.k <= 1 && d.anim ? 0.12 : 1) * smoothstep(0, 0.13, r.t)');
// blood: darker, finer drops, darker pool
rep('0.20, 0.006, 0.005, 1, 0.018 + Math.random()*Math.random()*0.050*pow', '0.11, 0.004, 0.003, 1, 0.012 + Math.random()*Math.random()*0.034*pow');
rep('0.15, 0.006, 0.005, 0.20, 0.13*pow', '0.09, 0.004, 0.003, 0.20, 0.11*pow');
rep('0.15*dry*lum, 0.006*lum, 0.005*lum', '0.040*dry*lum, 0.0025*lum, 0.002*lum');
// the trunk takes the shot as one mass: no random jolt per point, so it sinks and tips instead of spinning
rep('k = (0.30 + w * 1.15) * sc, buckle = i === 0 ? -1.4 : 0,', 'calm = dp.mesh.skin && !blast ? 0.1 : 1, k = (calm < 1 ? 0.28 + w * 0.15 : 0.30 + w * 1.15) * sc, buckle = i === 0 ? (calm < 1 ? -0.5 : -1.4) : 0,');
rep('(Math.random()-0.5)*1.6*sc', '(Math.random()-0.5)*1.6*sc*calm', 2);
rep('* (0.5 + 0.7 * n2), lip * 0.42)', '* (0.5 + 0.7 * n2), lip * (uBaked > 0.5 ? 0.16 : 0.42))');
// settle the joints before the first step, else the solver turns the pose difference into a spin; a heavy body sinks a little slower
rep('  if (dp.mesh.skin && !blast) { const R = d.rag, lo', `  if (dp.mesh.skin) { const R = d.rag, v = R.pt.map((p, i) => p.map((c, k) => c - R.old[i][k]));
    for (let it = 0; it < 24; it++) for (const [i, j, lo, hi] of R.con) { const a = R.pt[i], b = R.pt[j], l = Math.hypot(b[0]-a[0], b[1]-a[1], b[2]-a[2]) || 1e-4, k = (l - clamp(l, lo, hi)) / l * 0.5; for (let c = 0; c < 3; c++) { const q = (b[c] - a[c]) * k; a[c] += q; b[c] -= q; } }
    R.old = R.pt.map((p, i) => p.map((c, k) => c - v[i][k])); ragFrame(R, s); }
  if (dp.mesh.skin && !blast) { const R = d.rag, lo`);
rep('(WATER_Y - 0.05 - p[1]) * 34) : 19)', '(WATER_Y - 0.05 - p[1]) * 34) : R.flank && R.age < 0.6 ? 12 : 19)');
rep('topple = d.kind === 3 ? 0 : 2.1 *', 'topple = d.kind === 3 ? 0 : (dp.mesh.skin ? 0.5 : 2.1) *');
rep('      for (let i = 0; i < R.pt.length; i++) {\n        if (R.off[i]) continue; const p = R.pt[i], o = R.old[i]; if (R.sol.length', '      if (R.pin) for (let k = 0; k < 3; k++) R.pt[R.pin][k] = R.pinP[k];\n      for (let i = 0; i < R.pt.length; i++) {\n        if (R.off[i]) continue; const p = R.pt[i], o = R.old[i]; if (R.sol.length');
// joints that limit the spread of the legs come in softly, so the standing leg does not lever the trunk down
rep('want = l < lo ? lo : (l > hi ? hi : l); if (want === l) continue;', 'want = l < lo ? lo : (l > hi ? hi : l), ease = R.flank && j > 7 && i > 1 && i < 5 ? clamp((R.age - 0.46) * 1.6, 0, 1) : 1; if (want === l || !ease) continue;');
rep('k = (l - want) / l; a[0] += dx*k*wi;', 'k = (l - want) / l * ease; a[0] += dx*k*wi;');
// the other pellets of the deadly shot must not juggle the falling body
rep('f = Math.min(0.05, dmg * 0.0011) * (d.kind === 2 ? 0.2 : 1);', 'f = Math.min(0.05, dmg * 0.0011) * (d.kind === 2 ? 0.2 : R.flank && R.age < 0.15 ? 0.12 : 1);');
// legs of the lying body: exact reach from hip to foot point (knee by length, then nod, then spread)
rep('  for (const [i, q, a, b] of [[8, 2, 4, 6], [9, 3, 5, 7]]) { if (d.cut[q]) continue;', `  if (dp.mesh.skin) { for (const [i, q, a, b] of [[8, 2, 4, 6], [9, 3, 5, 7]]) { if (d.cut[q]) continue;
    const hp = [(q === 2 ? -1 : 1) * dp.hipX * 0.8, H, -0.06], t = loc(i).map((v, k) => v - hp[k]), len = Math.hypot(...t), at = k => _piv(R.rest[i], [0, H * 0.60, H * 0.15], v => _rx(v, k)).map((v, n) => v - hp[n]); let lo = 0.02, hi = 2.3;
    for (let n = 0; n < 12; n++) { const m = (lo + hi) / 2; if (Math.hypot(...at(m)) > len) lo = m; else hi = m; }
    const v = at(lo), r = Math.hypot(v[1], v[2]), z = clamp(t[2], -r * 0.98, r * 0.98), y = -Math.sqrt(r * r - z * z), e = 1 - Math.exp(-dt * 30);
    d.knee[q-2] = lerp(d.knee[q-2], lo, e); set(a, Math.atan2(z, y) - Math.atan2(v[2], v[1]), 1.7); set(b, Math.atan2(t[1], t[0]) - Math.atan2(y, v[0]), 1.25);
  } return; }
  for (const [i, q, a, b] of [[8, 2, 4, 6], [9, 3, 5, 7]]) { if (d.cut[q]) continue;`);
rep('v * 0.16)', 'v * (R.flank ? 0.34 : 0.16))');
rep('bloodJet(h.w[0] + dx*H*0.35, h.w[1], h.w[2] + dz*H*0.35, dx, dy*0.5 + 0.12, dz, 6 + 7*k, 0.65 + 0.45*k)', 'bloodJet(h.w[0] + dx*H*(d.anim ? 0.2 : 0.35), h.w[1], h.w[2] + dz*H*(d.anim ? 0.2 : 0.35), dx, d.anim ? dy*0.5 - 0.1 : dy*0.5 + 0.12, dz, d.anim ? 3 + 4*k : 6 + 7*k, 0.65 + 0.45*k)');
rep('if (!d.pooled && d.rag.age > 0.45 &&', 'if (!d.pooled && d.rag.age > (d.rag.flank ? 0.95 : 0.45) &&');
rep('gl.uniform3f(decU.uColB, 0.065*dry*lum, 0.003*lum, 0.003*lum)', 'gl.uniform3f(decU.uColB, 0.028*dry*lum, 0.002*lum, 0.002*lum)');
