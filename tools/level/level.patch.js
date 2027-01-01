// Every change to the engine that missions 7 to 11 need. The big parts live in welten.js, modelle.js, pflanzen.js and spiel.js
const LV = 'BIOMES[curBiomeIdx].lv';
// ---- ground, sky, weather
rep('const TEMPLE_X = 0, TEMPLE_Z = -38;', 'let TEMPLE_X = 0, TEMPLE_Z = -38;   // levels without a pyramid put it out of the world');
rep('let curBiomeIdx', f('welten.js') + 'let curBiomeIdx');
rep('function rawBaseHeight(x, z, bIdx) {\n', 'function rawBaseHeight(x, z, bIdx) {\n  if (BIOMES[bIdx].h) return BIOMES[bIdx].h(x, z);\n');
rep('  curBiomeIdx = bIdx;\n  WATER_Y = BIOMES[bIdx].waterY;\n', '  curBiomeIdx = bIdx;\n  WATER_Y = BIOMES[bIdx].waterY; TEMPLE_X = BIOMES[bIdx].lv ? 9999 : 0; TEMPLE_Z = BIOMES[bIdx].lv ? 9999 : -38;\n');
rep('  dayTime = (dayTime + dt / DAY_LENGTH) % 1.0;\n', '  if (!BIOMES[curBiomeIdx].still) dayTime = (dayTime + dt / DAY_LENGTH) % 1.0;\n');
rep('      if (curMissionIdx === 2) {\n        ENV.targetWeather =', '      if (bm.sky) {\n        ENV.targetWeather = bm.sky.find(s => r <= s[0])[1];\n      } else if (curMissionIdx === 2) {\n        ENV.targetWeather =');
rep('        if (ENV.weather === "STORM") showMsg("GEWITTER ZIEHT', '        if (bm.news) { if (bm.news[ENV.weather]) showMsg(bm.news[ENV.weather], 3.2); }\n        else if (ENV.weather === "STORM") showMsg("GEWITTER ZIEHT');
rep('  ENV.gradeSat = lerp(0.82, bm.gradeSat, dayF) * (1.0 - ENV.rainAmt * 0.12);\n', '  ENV.gradeSat = lerp(0.82, bm.gradeSat, dayF) * (1.0 - ENV.rainAmt * 0.12);\n  if (bm.env) bm.env();\n');
rep('  const ch = craterChar[idx];\n  if (ch > 0.001) {\n    r = r *', '  if (bm.paint) [r, g, b] = bm.paint(x, z, y, slope, patch);\n  const ch = craterChar[idx];\n  if (ch > 0.001) {\n    r = r *');
// ---- ground shader
rep('uniform float uEmissive, uUseTex, uUseNorm, uRough, uMetal, uIsVM, uIsTerrain, uWaterY, uCard;\n', 'uniform float uEmissive, uUseTex, uUseNorm, uRough, uMetal, uIsVM, uIsTerrain, uWaterY, uCard, uSurf;\nuniform vec4 uLvA;   // frozen lake: x, z, radius, height\n');
rep('  float localEmissive = uEmissive;\n', '  float localEmissive = uEmissive;\n  vec3 glowAdd = vec3(0.0);\n');
rep('    float shore = smoothstep(uWaterY + 0.85, uWaterY - 0.10, vWorld.y);\n', '    float shore = smoothstep(uWaterY + 0.85, uWaterY - 0.10, vWorld.y);\n    if (uSurf > 3.5 && uSurf < 4.5) shore = smoothstep(2.35, 1.45, vWorld.y + (tnoise(vWorld.xz * 0.45) - 0.5) * 0.9);\n');
rep('#if __VERSION__ >= 300\n    if (uPhoto > 0.5) {\n', f('boden.glsl') + '#if __VERSION__ >= 300\n    if (uPhoto > 0.5) {\n');
rep('    // Dynamic Rain Puddles (dark wet soil', `    if (uSurf > 3.5 && uSurf < 4.5) {   // bright coral sand, dark where the sea has just been, corals under water
      float s0 = max(dot(texture(uSandTex, vWorld.xz * 0.3, 7.0).rgb, vec3(0.33)), 0.02), s1 = dot(texture(uSandTex, vWorld.xz * 0.3).rgb, vec3(0.33)) / s0, k = shore * (1.0 - smoothstep(0.10, 0.24, 1.0 - N.y));
      float wet = smoothstep(uWaterY + 0.55, uWaterY + 0.10, vWorld.y + (micro1 - 0.5) * 0.25);
      base = mix(base, vCol * (0.45 + 0.55 * s1) * (0.90 + 0.18 * macro) * mix(1.0, 0.58, wet), k); rough = mix(rough, mix(0.86, 0.30, wet), k);
      float ri = sin(dot(vWorld.xz, vec2(3.1, 4.6)) + 5.0 * tnoise(vWorld.xz * 0.5)) * k * (1.0 - smoothstep(8.0, 34.0, vDist)); N = normalize(N + vec3(0.55, 0.0, 0.83) * ri * 0.16);
    }

    // Dynamic Rain Puddles (dark wet soil`);
rep('  lit = mix(lit, base * 1.95, localEmissive);\n', '  lit = mix(lit, base * 1.95, localEmissive) + glowAdd;\n');
rep('"uPhoto","uCard", ...COMMON_UNIFS]', '"uPhoto","uCard","uSurf","uLvA", ...COMMON_UNIFS]');
rep('  gl.uniform1f(wU.uIsTerrain, 1); gl.uniform1f(wU.uWaterY, WATER_Y); gl.uniform1f(wU.uUseHeat, 1);\n', '  gl.uniform1f(wU.uIsTerrain, 1); gl.uniform1f(wU.uWaterY, WATER_Y); gl.uniform1f(wU.uUseHeat, 1);\n  gl.uniform1f(wU.uSurf, BIOMES[curBiomeIdx].surf || 0); gl.uniform4f(wU.uLvA, FROST.lake[0], FROST.lake[1], FROST.lake[2], 0);\n');
rep('gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, 0);\n\n  // Static Temple', 'gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, 0);\n  levelRoof();\n\n  // Static Temple');
// ---- instanced props: glow, snow on top
rep('uniform float uUseTex, uUseNorm, uRough, uMetal, uFoliage;\n` + GLSL_COMMON_FRAG', 'uniform float uUseTex, uUseNorm, uRough, uMetal, uFoliage, uSurf;\n` + GLSL_COMMON_FRAG');
rep('  base *= (1.0 - uWetness * 0.18);\n  float ndl', `  base *= (1.0 - uWetness * 0.18);
  if (uSurf > 0.5 && uSurf < 1.5 && vBurn <= 0.01) { float sn = card ? smoothstep(0.20, 0.95, N.y) * 0.62 : smoothstep(0.42, 0.72, N.y + (bnoise(vWorld.xz * 3.0) - 0.5) * 0.3); base = mix(base, vec3(0.66, 0.74, 0.87), sn); rough = mix(rough, 0.7, sn); }   // snow lies on top
  float ndl`);
rep('  if (abs(vBurn) > 0.01) {\n    vec2 bq', `  if (vBurn > 1.5) {   // crystals and mushrooms shine from inside, brighter at the edge
    float e = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 1.6), k = vBurn - 1.0; lit = lit * 0.5 + vCol * (0.16 + 0.95 * e) * k * (0.90 + 0.10 * sin(uTime * 1.3 + vWorld.x));
  } else if (abs(vBurn) > 0.01) {
    vec2 bq`);
rep('const ipU  = getLocs(instPropProg, ["uProj",', 'const ipU  = getLocs(instPropProg, ["uSurf","uProj",');
rep('    setCommonLightUniforms(ipU, camX, camY, camZ, useShadows, clipPlane);\n', '    setCommonLightUniforms(ipU, camX, camY, camZ, useShadows, clipPlane); gl.uniform1f(ipU.uSurf, BIOMES[curBiomeIdx].surf || 0);\n');
// ---- water: open sea to the horizon, lava
rep('uniform mat4 uProj, uView, uReflVP;\nuniform float uTime, uWaterY, uWind;\n', 'uniform mat4 uProj, uView, uReflVP;\nuniform float uTime, uWaterY, uWind, uKind, uSea;\n');
rep('  float wScale = 0.75 + uWind * 0.35;\n', '  float wScale = (0.75 + uWind * 0.35) * (uKind > 1.5 ? 0.30 : 1.0);\n');
rep('  p += disp * shal * vec3(1.0, 0.8, 1.0);\n', '  p += disp * shal * vec3(1.0, 0.8, 1.0);\n  if (uSea > 0.5) { if (abs(aPos.x) > 127.9) p.x *= 8.0; if (abs(aPos.z) > 127.9) p.z *= 8.0; }   // the outermost ring reaches to the horizon\n');
rep('uniform float uNear, uFar, uHasSceneCopy, uHasPlanar, uWaterSimple;\n', 'uniform float uNear, uFar, uHasSceneCopy, uHasPlanar, uWaterSimple, uKind;\n');
rep('  vec2 wp = vWorld.xz;\n  float h0;\n', `  vec2 wp = vWorld.xz;
  if (uKind > 1.5) {   // lava: dark plates that drift, glowing seams, bright where it touches rock
    vec2 q = wp * 0.16 + vec2(uTime * 0.020, -uTime * 0.013); q += vec2(wnoise(q * 1.7 + 3.0), wnoise(q * 1.7 + 9.0)) * 0.9;
    float a = abs(wnoise(q) - 0.5) * 2.0, b = abs(wnoise(q * 2.6 + 4.0) - 0.5) * 2.0, d = min(a, b * 0.55 + 0.10), seam = 1.0 - smoothstep(0.02, 0.26, d), edge = 1.0 - smoothstep(0.0, 2.2, vBed), pool = smoothstep(0.56, 0.74, wnoise(wp * 0.045 - uTime * 0.012));
    float heat = clamp(seam + edge * 0.8 * (0.6 + 0.4 * wnoise(wp * 1.3 + uTime * 0.6)) + pool * 0.75, 0.0, 1.35) * (0.90 + 0.10 * sin(uTime * 1.9 + wp.x * 0.3));
    float grain = wnoise(wp * 3.1) * 0.6 + wnoise(wp * 9.0) * 0.4; vec3 crust = vec3(0.034, 0.026, 0.026) * (0.5 + grain) + vec3(0.10, 0.016, 0.004) * (0.4 + 0.6 * wnoise(wp * 0.7));
    vec3 hot = mix(vec3(0.55, 0.045, 0.004), vec3(2.5, 0.72, 0.09), smoothstep(0.25, 1.1, heat)); fragColor = vec4(applyAtmosFog(mix(crust, hot, smoothstep(0.08, 0.55, heat)), vWorld, vDist * 0.7), 1.0); return;
  }
  float h0;
`);
rep('const watU = getLocs(waterProg, ["uProj",', 'const watU = getLocs(waterProg, ["uKind","uSea","uProj",');
rep('  gl.uniform1f(watU.uWaterY, WATER_Y); gl.uniform1f(watU.uWind, ENV.windStrength);\n', '  gl.uniform1f(watU.uWaterY, WATER_Y); gl.uniform1f(watU.uWind, ENV.windStrength);\n  gl.uniform1f(watU.uKind, BIOMES[curBiomeIdx].lava ? 2 : 0); gl.uniform1f(watU.uSea, BIOMES[curBiomeIdx].lava || BIOMES[curBiomeIdx].sea ? 1 : 0);\n');
rep('  const doPlanar = planarOK && hdrOK && camY > WATER_Y + 0.05;\n', '  const doPlanar = planarOK && hdrOK && camY > WATER_Y + 0.05 && !BIOMES[curBiomeIdx].lava && WATER_Y > -20 && (!BIOMES[curBiomeIdx].cave || Math.hypot(camX - CAVE.lake[0], camZ - CAVE.lake[1]) < 60);\n');
// ---- flakes, sand, ash in the air
rep('mix(vec3(0.10, 0.19, 0.05), vec3(0.30, 0.20, 0.07), tone) * uFogCol', '(aInst2.y > 0.1) ? vec3(0.0) : mix(vec3(0.10, 0.19, 0.05), vec3(0.30, 0.20, 0.07), tone) * uFogCol');
rep('aInst2.y > 0.25 ? vec3(0.16) * uFogCol * 1.6 :', 'aInst2.y > 0.4 ? vec3(0.16) * uFogCol * 1.6 : aInst2.y > 0.25 ? uFogCol * 1.35 + 0.06 :');
rep('    const isSwamp = curBiomeIdx === 2;\n', '    const air = BIOMES[curBiomeIdx].air, isSwamp = curBiomeIdx === 2 || air === "ash", sandy = air === "sand" ? 2.6 : 1;\n');
rep('        ld[o+7] = ENV.rainAmt;\n        if (ENV.rainAmt > 0.02) {\n          ld[o]   += windX * 0.65 * rawDt;\n          ld[o+1] -= ld[o+6] * rawDt;\n          ld[o+2] += windZ * 0.45 * rawDt;\n',
    '        ld[o+7] = ENV.rainAmt; ld[o+5] = air ? 0.3 : 2;\n        if (ENV.rainAmt > 0.02) {\n          ld[o]   += windX * (air ? 1.7 * sandy : 0.65) * rawDt;\n          ld[o+1] -= ld[o+6] * (air === "sand" ? 0.03 : air ? 0.13 : 1) * rawDt;\n          ld[o+2] += windZ * (air ? 1.4 * sandy : 0.45) * rawDt;\n');
rep('            ld[o+1] = player.y + 10 + Math.random() * 14;\n', '            ld[o+1] = player.y + (air ? Math.random() * 15 : 10 + Math.random() * 14);\n');
rep('        ld[o+5] = isSwamp ? (i % 6 === 0 ? 1.0 : 0.5) : 0.0;\n        ld[o]   += (windX', '        ld[o+5] = isSwamp ? (i % 6 === 0 ? 1.0 : 0.5) : air ? 0.3 : 0.0;\n        ld[o]   += sandy * (windX');
rep('        ld[o+1] += (isSwamp ? 0.65 : -(0.95 + ld[o+6] * 0.4)) * dt;\n', '        ld[o+1] += (isSwamp ? 0.65 : -(0.95 + ld[o+6] * 0.4) * (air === "dust" ? 0.06 : 1)) * dt;\n');
rep('+ 9 + Math.random()*16);\n', '+ (air ? 0 : 9) + Math.random()*16);\n');
rep('  if (ENV.rainAmt > 0.05) for (let q = (CFG', '  if (ENV.rainAmt > 0.05 && !BIOMES[curBiomeIdx].dry) for (let q = (CFG');
rep('  if (ENV.weather === "STORM" && !NET.guest) {\n    stormStrikeCD', '  if (ENV.weather === "STORM" && !NET.guest && !BIOMES[curBiomeIdx].dry) {\n    stormStrikeCD');
// ---- sound
rep('level("rain", wet > 0.02 ? 0.27 * wet : 0, 0.6); level("ambDay", fq * day *', 'const lb = BIOMES[curBiomeIdx]; level("rain", wet > 0.02 && !lb.dry ? 0.27 * wet : 0, 0.6); level("ambDay", (lb.quiet ? 0 : 1) * fq * day *');
rep('level("ambNight", fq *', 'level("ambNight", (lb.quiet ? 0 : 1) * fq *'); rep('level("wind", 0.08 + wet * 0.15, 1);', 'level("wind", lb.cave ? 0.03 : lb.dry && !lb.lava ? 0.14 + wet * 0.5 : 0.08 + wet * 0.15, 1);'); rep('level("fire", Math.min(0.8, f * 1.1), 0.35);', 'level("fire", Math.min(0.8, f * 1.1 + (lb.lava ? 0.22 : 0)), 0.35);');
rep('if (day && wet < 0.3) { const a', 'if (day && wet < 0.3 && !BIOMES[curBiomeIdx].quiet) { const a');
// ---- landmarks and plants
rep('// GEGENSTAENDE-ENDE\n', f('modelle.js') + '// GEGENSTAENDE-ENDE\n');
rep('  gearLand("temple", K =>', '  if (!' + LV + ') gearLand("temple", K =>');
rep('  const spots = [[-24, 6], [34, 28],', '  const spots = BIOMES[curBiomeIdx].bones || (' + LV + ' ? [] : [[-24, 6], [34, 28],'); rep('[-20, 52], [18, -72]];\n  gearSkel.length = 0;', '[-20, 52], [18, -72]]);\n  gearSkel.length = 0;');
rep('// Own random source: the game\'s `rand()` must', f('pflanzen.js') + '// Own random source: the game\'s `rand()` must');
rep('n = DENS === 0 ? 300 : 760 * DENS', 'n = BIOMES[biomeIdx].lv ? 0 : DENS === 0 ? 300 : 760 * DENS'); rep('i < 90 && logBatch.count < 30; i++', 'i < 90 && logBatch.count < 30 && !BIOMES[biomeIdx].lv; i++');
rep('  scatterState.x = player.x; scatterState.z = player.z;\n  const bt = curBiomeIdx === 2 ?', '  scatterState.x = player.x; scatterState.z = player.z; const lb = BIOMES[curBiomeIdx];\n  const bt = lb.tint ? lb.tint : curBiomeIdx === 2 ?');
rep('i < n * (DENS || 0.24); i++', 'i < n * (DENS || 0.24) * (lb.scatter ? lb.scatter[k] : 1); i++');
rep('if (patch + h * 0.25 < cover || y <', 'if (lb.sea && k && y < 2.2 || patch + h * 0.25 < cover || y <');
rep('  for (const p of pressed) { const q = Math.hypot(p[0] - x, p[1] - z) / p[2]; if (q < 1) h *=', '  { const lb = BIOMES[curBiomeIdx]; if (lb.lv) h = lb.sea && y < 2.1 ? 0 : h * lb.grass; }\n  for (const p of pressed) { const q = Math.hypot(p[0] - x, p[1] - z) / p[2]; if (q < 1) h *=');
rep('  const swTint = curBiomeIdx === 2 ? [0.76, 0.72, 0.68] : [1.0, 1.0, 1.0];\n  for (const tr of trees) {\n    if (!tr.alive) continue;\n', '  levelTrees(); const swTint = BIOMES[curBiomeIdx].tint || (curBiomeIdx === 2 ? [0.76, 0.72, 0.68] : [1.0, 1.0, 1.0]);\n  if (!BIOMES[curBiomeIdx].conifer) for (const tr of trees) {\n    if (!tr.alive) continue;\n');
rep('  if (PIER.k === curBiomeIdx) return PIER.l;\n', '  if (' + LV + ') return [];\n  if (PIER.k === curBiomeIdx) return PIER.l;\n');
rep('[[palmTrunkBatch,0,false]', '[...levelCasters(c),[palmTrunkBatch,0,false]', 3);
rep('    gearShadow("temple", TEMPLE_X', '    levelGear(true); if (TEMPLE_X < 999) gearShadow("temple", TEMPLE_X');
rep('  gearDraw("temple", TEMPLE_X', '  levelGear(false); if (TEMPLE_X < 999) gearDraw("temple", TEMPLE_X');
rep('if (art.alive) { gearShadow("altar"', 'if (art.alive && art.model) gearShadow(art.model, art.x, art.y, art.z, 0, 1); else if (art.alive) { gearShadow("altar"');
rep('    if (!art.alive) continue;\n    gearDraw("altar"', '    if (!art.alive) continue;\n    if (art.model) { gearDraw(art.model, art.x, art.y, art.z, 0, 1 + 0.015 * Math.sin(time * 2.4 + art.x), 0.8 + 0.4 * Math.sin(time * 2.4 + art.x), -99, art.hitFlash); continue; }\n    gearDraw("altar"');
rep('gearShadow("generator", generator.x, generator.y, generator.z, 0, 1);', 'gearShadow(generator.model || "generator", generator.x, generator.y, generator.z, generator.yaw || 0, 1);');
rep('gearDraw("generator", generator.x, generator.y, generator.z, 0, 1,', 'gearDraw(generator.model || "generator", generator.x, generator.y, generator.z, generator.yaw || 0, 1,');
rep('  drawInstPropBatch(boulderBatch,     photoOr', '  levelDraw(isRefl);\n  drawInstPropBatch(boulderBatch,     photoOr');
rep('gl.uniform3fv(cU.uTint, dp.tint); gl.uniform3fv(cU.uRimCol, d.spotT', 'gl.uniform3fv(cU.uTint, levelTint(d, dp.tint)); gl.uniform3fv(cU.uRimCol, d.spotT'); rep(': dp.rim); gl.uniform1f(cU.uFill', ': BIOMES[curBiomeIdx].lava && d.kind === 2 ? [2.6 + 0.8 * Math.sin(time * 3), 0.55, 0.08] : dp.rim); gl.uniform1f(cU.uFill');
rep('    camX = Math.cos(a) * 46; camZ = TEMPLE_Z + Math.sin(a) * 46;\n    camY = Math.max(getHeight(camX, camZ), WATER_Y) + 12.0;\n    camYaw = Math.atan2(TEMPLE_X - camX, -(TEMPLE_Z - camZ));\n', '    const lb = BIOMES[curBiomeIdx], cR = lb.cave ? 14 : 46, cX = lb.lv ? 0 : TEMPLE_X, cZ = lb.lv ? -2 : TEMPLE_Z;\n    camX = cX + Math.cos(a) * cR; camZ = cZ + Math.sin(a) * cR;\n    camY = Math.max(getHeight(camX, camZ), WATER_Y) + (lb.cave ? 4.0 : 12.0);\n    camYaw = Math.atan2(cX - camX, -(cZ - camZ));\n');
// ---- the world of a mission
rep('  seed = 202644 + biomeIdx * 997;\n', '  seed = 202644 + biomeIdx * 997;\n  if (BIOMES[biomeIdx].lv) { levelWorld(biomeIdx); return; }\n');
rep('function startMission(mIdx) {\n', f('spiel.js') + 'function startMission(mIdx) {\n');
rep('misProg.done = false;\n  curModifier = MODIFIERS[0];\n', 'misProg.done = false; misProg.lv = null; if (LVL.lampOn) { LVL.lampOn = false; if (player.lamp) toggleLamp(); } lvProps = []; lvSolids = []; lvHill = []; rimTrunkBatch.count = rimCrownBatch.count = 0; for (const k in lvSets) lvSets[k].count = 0;\n  curModifier = MODIFIERS[0];\n');
rep('player.z = FORT_YARD[1] + 12.5; } player.y = getHeight(player.x, player.z);\n  player.vx = player.vy = player.vz = 0; player.yaw = 0;', 'player.z = FORT_YARD[1] + 12.5; } const S0 = BIOMES[mis.biome].start; if (S0) { player.x = S0[0]; player.z = S0[1]; } player.y = getHeight(player.x, player.z);\n  player.vx = player.vy = player.vz = 0; player.yaw = S0 ? S0[2] : 0;');
rep('  for (let i = 0; i < 10; i++) {\n    const a = (i / 10) * 6.28 + 0.3', '  if (' + LV + ') levelPickups(); else for (let i = 0; i < 10; i++) {\n    const a = (i / 10) * 6.28 + 0.3');
rep('function spawnWave(num) {\n  if (NET.guest) return;\n', 'function spawnWave(num) {\n  if (NET.guest) return; if (' + LV + ') return levelWave(num);\n');
rep('function findSpawnSpot(minDist, maxDist, fly) {\n', 'function findSpawnSpot(minDist, maxDist, fly) {\n  if (!fly && ' + LV + ') return levelSpawn(minDist, maxDist);\n');
rep('Math.hypot(x - TEMPLE_X, z - TEMPLE_Z) < 11 || getHeight(x, z) < WATER_Y - 0.3', 'Math.hypot(x - TEMPLE_X, z - TEMPLE_Z) < 11 || !levelOpen(x, z) || getHeight(x, z) < WATER_Y - 0.3');
rep("&& Math.hypot(x - TEMPLE_X, z - TEMPLE_Z) > 22\n", "&& Math.hypot(x - TEMPLE_X, z - TEMPLE_Z) > 22 && levelOpen(x, z)\n");
rep('[11, 2], [13, 1]], [[8, 3], [11, 2], [12, 1]], [[8, 3], [10, 3], [9, 1], [12, 1]], [[8, 2], [10, 3], [9, 1], [12, 1]]];', '[11, 2], [13, 1]], [[8, 3], [11, 2], [12, 1]], [[8, 3], [10, 3], [9, 1], [12, 1]], [[8, 2], [10, 3], [9, 1], [12, 1]], [[8, 3], [11, 2]], [[8, 3]], [[12, 2]], [[12, 4], [13, 2], [10, 3]], []];');
rep('  for (let d = 1.2; d <= maxD; d += 1.0) {\n    const px = ox + dir[0] * d, py = oy + dir[1] * d, pz = oz + dir[2] * d;\n', '  const cave = BIOMES[curBiomeIdx].cave;\n  for (let d = 1.2; d <= maxD; d += 1.0) {\n    const px = ox + dir[0] * d, py = oy + dir[1] * d, pz = oz + dir[2] * d;\n    if (cave && py > caveTop(px, pz)) return [px, py, pz, d];\n');
rep('  for (const art of artifacts) {\n    if (!art.alive) continue;\n    checkHit("art"', '  if (lvSolids.length) lvRay(ox, oy, oz, dir, (o, t) => checkHit("temple", null, t));\n  for (const art of artifacts) {\n    if (!art.alive) continue;\n    checkHit("art"');
// ---- moving about
rep('  if (r > PLAY_RADIUS) { ent.x = ent.x / r * PLAY_RADIUS; ent.z = ent.z / r * PLAY_RADIUS; }\n}\n', '  if (r > PLAY_RADIUS) { ent.x = ent.x / r * PLAY_RADIUS; ent.z = ent.z / r * PLAY_RADIUS; }\n  if (' + LV + ') levelWalls(ent);\n}\n');
rep('* (inWater ? 0.78 : 1.0) * player.tarSlow * stunMul;', '* (inWater ? (BIOMES[curBiomeIdx].sea ? 0.60 : 0.78) : 1.0) * player.tarSlow * stunMul * (curMissionIdx === 6 && LVL.cold < 25 ? 0.80 : 1);');
rep('  const accel = player.onGround ? 14 : 4.5;\n', '  const accel = player.onGround ? (onIce(player.x, player.z) ? 2.0 : 14) : 4.5;   // the frozen lake is slippery\n');
rep(': templeRoute(d, tgtX, tgtZ, tgtY)), gapY', ': ' + LV + ' ? levelRoute(d, tgtX, tgtZ) : templeRoute(d, tgtX, tgtZ, tgtY)), gapY');
rep("d.kind === 7 || dist < 9 || dist > 48", "d.kind === 7 || BIOMES[curBiomeIdx].maze || dist < 9 || dist > 48");
rep('curMissionIdx === FORT_MIS ? 0.6 : 0.30, 1);', 'curMissionIdx === FORT_MIS || ' + LV + ' ? 0.6 : 0.30, 1);');
rep('      d.vy -= 21 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt;\n', '      d.vy -= 21 * dt; if (' + LV + ' && getHeight(d.x + d.vx * dt * 3, d.z + d.vz * dt * 3) > d.y + 1.3) d.vx = d.vz = 0;   // no leap into a cliff\n      d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt;\n');
rep('(curMissionIdx === 2 && runTime > 20 || curMissionIdx === FORT_MIS) && generator && generator.hp > 0 && d.flankSign', '(curMissionIdx === 2 && runTime > 20 || curMissionIdx === FORT_MIS || lvIs(7)) && generator && generator.hp > 0 && d.flankSign');
rep('  const route = templeRoute(d, x, z, T ? T.y : getHeight(x, z));', '  const route = BIOMES[curBiomeIdx].lv ? levelRoute(d, x, z) : templeRoute(d, x, z, T ? T.y : getHeight(x, z));');
rep('if (getHeight(X, Z) > WATER_Y - 0.2 && fortFree(X, Z)', 'if (getHeight(X, Z) > WATER_Y - 0.2 && levelOpen(X, Z) && fortFree(X, Z)');
rep('    if (!b.alive) continue;\n    const br = Math.max(b.sx, b.sz) * 0.72, dx = ent.x', '    if (!b.alive || b.gate && !isPlayer) continue;\n    const br = Math.max(b.sx, b.sz) * 0.72, dx = ent.x');
rep('      const gy = getHeight(d.x, d.z), fy', '      const gy = getHeight(d.x, d.z) + lvOver(d.x, d.z), fy');
rep('  const g = Math.max(getHeight(d.x, d.z), WATER_Y - 0.95 * d.scale), fy', '  const g = Math.max(getHeight(d.x, d.z) + lvOver(d.x, d.z), WATER_Y - 0.95 * d.scale), fy');
// ---- goals
rep('  // -- Mission 3 Generator Defense Timer --\n', '  if (levelStep(rawDt)) return;\n  // -- Mission 3 Generator Defense Timer --\n');
rep('    showMsg(`ARTEFAKT ZERSTÖRT! (${misProg.artifactsDone}/3)`, 2.6);\n    updateHUD();\n    if (misProg.artifactsDone >= 3) completeMission();\n', '    showMsg(`${art.model ? "BRUTNEST" : "ARTEFAKT"} ZERSTÖRT! (${misProg.artifactsDone}/${artifacts.length})`, 2.6);\n    updateHUD();\n    if (misProg.artifactsDone >= artifacts.length) { if (lvIs(8)) misProg.lv.esc = 85; else completeMission(); }\n');
rep('VORRATSKISTE GESAMMELT! (${misProg.caches}/3)', '${curMissionIdx === 9 ? "FUNKTEIL" : "VORRATSKISTE"} GESAMMELT! (${misProg.caches}/${supplyCaches.length})');
rep('curMissionIdx < 4 ? "Belohnung', 'LV_END[curMissionIdx] ? LV_END[curMissionIdx] : curMissionIdx < 4 ? "Belohnung');
rep('  const w = WEAPONS[9];\n  if (player.fireCD > 0) return;\n', '  const w = WEAPONS[9];\n  if (player.fireCD > 0) return; if (BIOMES[curBiomeIdx].cave) { SFX.empty(); player.fireCD = 0.5; showMsg("DURCH DEN FELS KOMMT KEIN ORBITAL-SCHLAG", 1.8); return; }\n');
rep("    pushL(generator.x, generator.y + 3.0, generator.z, 22, 0.22, 0.88, 1.0, 1.6);\n  }\n", "    pushL(generator.x, generator.y + 3.0, generator.z, 22, 0.22, 0.88, 1.0, 1.6);\n  }\n  levelLights(pushL);\n");
rep('  // Beams, Lightnings, Orbitals, Storm Warning Rings & 3D Deployable Placement Hologram!\n  gl.blendFunc(gl.SRC_ALPHA, gl.ONE); drawWarShots();\n', '  // Beams, Lightnings, Orbitals, Storm Warning Rings & 3D Deployable Placement Hologram!\n  gl.blendFunc(gl.SRC_ALPHA, gl.ONE); drawWarShots(); levelBeams();\n');
const mis = (id, title, biome, day, intro) => `,\n  {\n    id: ${id}, title: "MISSION ${id + 1}: ${title}", biome: ${biome}, weather: "CLEAR", dayStart: ${day},\n    intro: "${intro}",\n    objLabel: () => levelGoal()\n  }`;
rep('Generator ${Math.ceil(generator ? generator.hp : 0)}`\n  }\n];\n', 'Generator ${Math.ceil(generator ? generator.hp : 0)}`\n  }'
  + mis(6, 'EISGIPFEL', 3, 0.30, 'Dein Flugzeug liegt im Eis. Steig zum Gipfel, entzünde vier Signalfeuer und erfriere nicht!')
  + mis(7, 'KNOCHENSCHLUCHT', 4, 0.36, 'Bring die Bergungsraupe durch das Labyrinth der Schlucht. Sie fährt nur, wenn du bei ihr bist!')
  + mis(8, 'KRISTALLHÖHLE', 5, 0.80, 'Tief unter der Erde brüten sie. Zerstöre fünf Nester und entkomme, bevor alles einstürzt!')
  + mis(9, 'KORALLENINSELN', 6, 0.20, 'Sammle fünf Funkteile. Bei Ebbe verbinden Sandbänke die Inseln, bei Flut gehört das Meer den Echsen!')
  + mis(10, 'FEUERBERG', 7, 0.47, 'Der Vulkan bricht aus! Lauf die Rampe hinauf, schneller als die Lava. Oben wartet der Lavakönig!')
  + '\n];\n');
rep('completedMissions: [false, false, false, false, false, false],', 'completedMissions: MISSIONS.map(() => false),'); rep('PROG.completedMissions = [false, false, false, false, false, false];', 'PROG.completedMissions = MISSIONS.map(() => false);');
// ---- multiplayer: the host tells how far the level is
net('let bx = 0, bz = 0, bd = -1; for (let i = 0; i < 40; i++) { const a = turn === undefined', 'const S0 = BIOMES[curBiomeIdx].start || [0, 0], wide = BIOMES[curBiomeIdx].lv ? 78 : 38; let bx = S0[0], bz = S0[1], bd = -1; for (let i = 0; i < 40; i++) { const a = turn === undefined');
net('12 + Math.random() * 38 : 44', '12 + Math.random() * wide : 44'); net('if (getHeight(x, z) < WATER_Y + 0.3 || boulders.some(b => b.alive && Math.hypot(b.x - x, b.z - z) < 3.5)', 'if (getHeight(x, z) < WATER_Y + 0.3 || !levelOpen(x, z) || boulders.some(b => b.alive && Math.hypot(b.x - x, b.z - z) < 3.5)');
net('gt: r2(misProg.genTimer), gh:', 'gt: r2(misProg.genTimer), lp: misProg.lv, gh:'); net('misProg.genTimer = L.gt; if (generator)', 'misProg.genTimer = L.gt; okLv(L.lp, misProg.lv); if (generator)');
net('Object.assign(misProg, W.prog); fortMat', '{ const lv = misProg.lv; Object.assign(misProg, W.prog); misProg.lv = okLv(W.prog && W.prog.lv, lv); } fortMat');
net('curMissionIdx = Number(e.target.value); if (N.host)', 'if (!N.live) curMissionIdx = Number(e.target.value); if (N.host)');   // a running round keeps its mission
net('if (mine) beMe(mine);\n', 'if (mine) beMe(mine); else lvSafe();\n'); net('safeT = 2.5; healFlash = 0.6;', 'safeT = 2.5; lvSafe(); healFlash = 0.6;');
net('r2(o.yaw), o.alive ? 1 : 0]),\n', 'r2(o.yaw), o.alive ? 1 : 0, o.gate ? 1 : o.hp > 1e4 ? 2 : 0]),\n'); net('yaw: a[5], hp: 110, alive: !!a[6] }));', 'yaw: a[5], hp: a[7] === 2 ? 1e5 : 110, alive: !!a[6], gate: a[7] === 1 }));');
// ---- what the cave cannot show costs nothing: no sun, no shadows, no clouds; and no pyramid where there is none
rep('    gl.polygonOffset(1.05 + c * 0.35, 1.4 + c * 0.8);\n', '    if (BIOMES[curBiomeIdx].cave) continue;\n    gl.polygonOffset(1.05 + c * 0.35, 1.4 + c * 0.8);\n');
rep('csmOK && debugShadowMode === 0;\n  if (doGodRays) {', 'csmOK && debugShadowMode === 0 && !BIOMES[curBiomeIdx].cave;\n  if (doGodRays) {');
rep('gl.uniform1f(skyU.uCloudQuality, CFG.cloudQuality);', 'gl.uniform1f(skyU.uCloudQuality, BIOMES[curBiomeIdx].cave ? 0 : CFG.cloudQuality);');
rep('    gl.drawArrays(gl.TRIANGLES, 0, templeMesh.count);\n', '    if (TEMPLE_X < 999) gl.drawArrays(gl.TRIANGLES, 0, templeMesh.count);\n');
rep('  bindMesh(templeMesh); gl.drawArrays(gl.TRIANGLES, 0, templeMesh.count);\n', '  if (TEMPLE_X < 999) { bindMesh(templeMesh); gl.drawArrays(gl.TRIANGLES, 0, templeMesh.count); }\n');
// ---- display
rep('#waveBanner{position:fixed', '#lvWrap{position:fixed;top:76px;left:50%;transform:translateX(-50%);width:min(320px,40vw);background:rgba(10,18,24,.80);border:1px solid rgba(255,255,255,.28);border-radius:9px;padding:7px 12px;display:none;box-shadow:0 6px 24px rgba(0,0,0,.5)}\n#lvLbl{display:flex;justify-content:space-between;gap:10px;font-size:11px;font-weight:800;letter-spacing:1.2px;color:#f3f6ea;white-space:nowrap}\n#lvTrack{margin-top:5px;height:9px;background:rgba(0,0,0,.68);border-radius:5px;overflow:hidden}\n#lvBar{height:100%;width:100%}\n#waveBanner{position:fixed');
rep('body.touch-mode #genWrap{top:', 'body.touch-mode #genWrap,body.touch-mode #lvWrap{top:');
rep('  <div id="waveBanner"><span id="waveTitle">', '  <div id="lvWrap"><div id="lvLbl"><span id="lvName"></span><span id="lvVal"></span></div><div id="lvTrack"><div id="lvBar"></div></div></div>\n  <div id="waveBanner"><span id="waveTitle">');
rep('  const barOn = !!boss || (', '  const LB = state === "PLAYING" ? levelBar() : null; $("lvWrap").style.display = LB ? "block" : "none"; if (LB) { $("lvName").textContent = LB[0]; $("lvVal").textContent = LB[1]; $("lvBar").style.width = `${clamp(LB[2] * 100, 0, 100)}%`; $("lvBar").style.background = `linear-gradient(90deg,${LB[3]})`; }\n  const barOn = !!boss || !!LB || (');
rep('$("pillWeather").textContent = ENV.weather === "STORM"', '$("pillWeather").textContent = bm.wx ? bm.wx[ENV.weather] : ENV.weather === "STORM"');
rep('(player.y < WATER_Y + 0.1 ? "Im Wasser" :', '(player.y < WATER_Y + 0.1 ? (bm.lava ? "IN DER LAVA!" : "Im Wasser") :');
rep('$("bossName").textContent = "ALPHA T-REX";', '$("bossName").textContent = bm.lava ? "LAVAKÖNIG" : GFX.touchUI ? "ALPHA T-REX" : "ALPHA-TYRANNOSAURUS REX";');
rep('  let kit = null; const cross =', '  if (lvOn()) for (const [x, z, r, g, b] of LVL.mark) { const [lx, lz] = toR(x, z), l = Math.hypot(lx, lz) * scale, k = l > 53 ? 53 / l : 1, X = R + lx * scale * k, Y = R + lz * scale * k; c.strokeStyle = `rgb(${r * 255 | 0},${g * 255 | 0},${b * 255 | 0})`; c.lineWidth = 2; c.beginPath(); c.moveTo(X, Y - 5); c.lineTo(X + 5, Y); c.lineTo(X, Y + 5); c.lineTo(X - 5, Y); c.closePath(); c.stroke(); }\n  let kit = null; const cross =');
rep('&bull; 6 Missionen &bull;', '&bull; 11 Missionen &bull;');
// ---- test hook: reads the state of a level, sets parts of it
rep('  setMission(m) {\n    startMission(', '  level(o) { if (o) { if (o.lv) Object.assign(misProg.lv, o.lv); if (o.cold !== undefined) LVL.cold = o.cold; if (o.run !== undefined) runTime = o.run; if (o.blast) for (const b of boulders) if (b.alive && Math.hypot(b.x - generator.x, b.z - generator.z) < 9) hitBoulder(b, 1e6); if (o.nest !== undefined && artifacts[o.nest]) damageArtifact(artifacts[o.nest], 1e6); if (o.hp) { player.maxHp = o.hp; player.hp = o.hp; } if (o.pick !== undefined) curMissionIdx = o.pick; if (o.safe) lvSafe(); if (o.king) for (const d of [...dinos]) if (d.kind === 2 && d.state !== "DEAD") damageDino(d, 900, false, 0, 0, d.x, d.y + 2, d.z, { noPerk: true }); }\n    return { lv: misProg.lv, done: misProg.done, caches: misProg.caches, nests: misProg.artifactsDone, water: WATER_Y, cold: LVL.cold, p: [player.x, player.y, player.z, player.yaw], hp: player.hp, state, wave, queue: spawnQueue.length, gen: generator && [generator.x, generator.y, generator.z, generator.hp], marks: LVL.mark, bar: levelBar(), goal: levelGoal(), counts: { trees: trees.length, boulders: boulders.length, props: lvProps.length, solids: lvSolids.length, hill: lvHill.length, picks: pickups.length, reach: lvReach.reduce((a, b) => a + b, 0) }, dinos: dinos.filter(d => d.state !== "DEAD").map(d => [d.kind, Math.round(d.x), Math.round(d.y * 10) / 10, Math.round(d.z), Math.round(lvWay(d.x, d.z, player.x, player.z))]) }; },\n  setMission(m) {\n    startMission(');
// ---- sky: smoke over the volcano (1), open sea without hills (2)
rep('  // Distant Layered Volcanic Mountain Silhouettes with Atmospheric Perspective\n  float az', '  if (uSky3 > 0.5 && uSky3 < 1.5) { float L = dot(col, vec3(0.3, 0.5, 0.2)); col = uSkyZenith + uSkyHoriz * 1.5 * exp(-h * 5.5) + L * vec3(0.17, 0.050, 0.034); }\n  // Distant Layered Volcanic Mountain Silhouettes with Atmospheric Perspective\n  float az');
rep('  if (rd.y < mFar && rd.y > -0.15) {', '  if (uSky3 > 1.5) mFar = mNear = -1.0;\n  if (rd.y < mFar && rd.y > -0.15) {');
rep('uFlipY, uMoonPhase, uCloudQuality;', 'uFlipY, uMoonPhase, uCloudQuality, uSky3;');
rep('const skyU = getLocs(skyProg, ["uYaw",', 'const skyU = getLocs(skyProg, ["uSky3","uYaw",');
rep('  gl.uniform1f(skyU.uFlipY, 0.0);', '  gl.uniform1f(skyU.uSky3, BIOMES[curBiomeIdx].sky3 || 0); gl.uniform1f(skyU.uFlipY, 0.0);');
