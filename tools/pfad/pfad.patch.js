// Every change to the engine that missions 12 to 14 need. The big parts live in wege.js, bauten.js and gruppen.js
const TRL = 'BIOMES[curBiomeIdx].trail';
// ---- worlds
rep('// LEVEL-WELTEN-ENDE\n', '// LEVEL-WELTEN-ENDE\n' + f('wege.js'));
rep('// LEVEL-PFLANZEN-ENDE\n', f('bauten.js') + '// LEVEL-PFLANZEN-ENDE\n');
rep('function startMission(mIdx) {\n', f('gruppen.js') + 'function startMission(mIdx) {\n');
rep('const lvDry = c => { const b = BIOMES[curBiomeIdx]; return b.sea', 'const lvLane = new Uint8Array(FL * FL);   // cells on the trail\nconst lvDry = c => { const b = BIOMES[curBiomeIdx]; return b.trail ? lvLane[c] > 0 : b.sea');
rep('  lvFields = []; lvReach.fill(0); const b = BIOMES[curBiomeIdx],', '  if (' + TRL + ') { const T = TRAILS[curBiomeIdx]; for (let c = 0; c < FL * FL; c++) { const t = T.at(lvMid(c % FL), lvMid(Math.floor(c / FL))); lvLane[c] = t.d < Math.max(1.6, t.W - 0.5) && t.s < T.way.L - 0.5 ? 1 : 0; } }\n  lvFields = []; lvReach.fill(0); const b = BIOMES[curBiomeIdx],');
rep('    rocks(400, 40, 0.7, 2.1); \n  } else {\n', '    rocks(400, 40, 0.7, 2.1); \n  } else if (bm.trail) trailWorld(bm, { R, free, rock, tree, prop, cell, keep, G });\n  else {\n');
rep('{ y: bm.waterY, boss: 0 }][curMissionIdx]; misProg.lv', '{ y: bm.waterY, boss: 0 }][curMissionIdx] || bm.trail && { cp: 0, lives: 2, up: 0, al: 0 }; misProg.lv');
rep('levelProps(); levelRim();', 'levelProps(); trailSolids(); levelRim();');
rep('curMissionIdx === 9 ? ["CACHE", "mast"] : []) {', 'curMissionIdx === 9 ? ["CACHE", "mast"] : bm.trail ? ["grate", ...(trFires().length ? ["brazier"] : [])] : []) {');
rep('function levelPickups() {\n', 'function levelPickups() {\n  if (' + TRL + ' && !NET.vs) return trailPickups();\n');
rep('  if (NET.guest) return; wave = num; nextWaveTimer = 0; spawnQueue.length = 0; curModifier = MODIFIERS[0];', '  if (NET.guest) return; wave = num; nextWaveTimer = 0; spawnQueue.length = 0; curModifier = MODIFIERS[0]; if (trOn()) { updateHUD(); return; }');
rep('10: "Der Lavakönig ist gefallen!" };', '10: "Der Lavakönig ist gefallen!", 11: "Die Schlucht liegt hinter dir!", 12: "Du bist durch das Lager der Echsen!", 13: "Der Grat ist geschafft, über allen Wolken!" };');
rep('7: "Nicht stehen bleiben" };', '7: "Nicht stehen bleiben", 8: "Die Schlucht hat Ohren", 9: "Die Echsen jagen im Dunkeln", 10: "Ein Schritt daneben, und du fällst" };');
rep('  if (BIOMES[curBiomeIdx].lava && !misProg.done) lvBurn(dt);\n', '  if (BIOMES[curBiomeIdx].lava && !misProg.done) lvBurn(dt); if (BIOMES[curBiomeIdx].gulf && !misProg.done) trFall(dt); if (player.crouch && (!trOn() || player.down)) trSneak(false);\n');
rep('alive = !player.down; LVL.mark = [];\n', 'alive = !player.down; LVL.mark = []; if (trOn()) return trailStep(dt);\n');
rep('function lvSafe() {\n', 'function lvSafe() {\n  if (trOn() && misProg.lv && (trS(player.x, player.z) < TRAILS[curBiomeIdx].gates[misProg.lv.cp] - 20 || player.y < WATER_Y + 2)) return trPut(misProg.lv.cp);\n');
rep('if (!b.lv || NET.vs) return; const put =', 'if (!b.lv) return; const put =');
rep('yaw, 1, glow, -99);\n  if (curMissionIdx === 6)', 'yaw, 1, glow, -99);\n  if (b.trail) for (const [x, z] of trFires()) if (Math.hypot(x - player.x, z - player.z) < 100) put("brazier", x, z, 0.4, 0);\n  if (trOn()) TR.gate.forEach((k, i) => { if (!(k > 0.01)) return; const T = TRAILS[curBiomeIdx], [x, z, a] = T.way.at(T.gates[i]), s = (T.neck + 0.2) / 4.0, y = archY(T, i) - 4.7 * s * (1 - k * k * (3 - 2 * k)) - 0.2; if (Math.hypot(x - player.x, z - player.z) < 100) shadow ? gearShadow("grate", x, y, z, a, s) : gearDraw("grate", x, y, z, a, s, 0, -99); });\n  if (NET.vs) return;\n  if (curMissionIdx === 6)');
rep('  if (b.cave) { if (curMissionIdx === 8', '  if (b.trail) for (const [x, z] of trFires()) if (Math.hypot(x - player.x, z - player.z) < 75) push(x, getHeight(x, z) + 3.8, z, b.dark ? 30 : 16, 1.0, 0.46, 0.13, (b.dark ? 4.6 : 2) * f);\n  if (b.cave) { if (curMissionIdx === 8');
rep('  if (!lvOn() || !misProg.lv || STUDIO.on) return null; const S', '  if (!lvOn() || !misProg.lv || STUDIO.on) return null; if (trOn()) return trailBar(); const S');
rep('const levelGoal = () => { const S', 'const levelGoal = () => { if (BIOMES[MISSIONS[curMissionIdx].biome].trail) return trailGoal(); const S');
rep('(b.sea && h < WATER_Y - 1.25 || b.lava && h < WATER_Y + 0.25)); };', '(b.sea && h < WATER_Y - 1.25 || b.lava && h < WATER_Y + 0.25 || b.gulf && h < h0 - 0.02 && getHeight(ox + (x - ox) * 6, oz + (z - oz) * 6) < h0 - 2.2)); };');
const mis = (id, title, biome, day, intro) => `,\n  {\n    id: ${id}, title: "MISSION ${id + 1}: ${title}", biome: ${biome}, weather: "CLEAR", dayStart: ${day},\n    intro: "${intro}",\n    objLabel: () => levelGoal()\n  }`;
rep('Oben wartet der Lavakönig!",\n    objLabel: () => levelGoal()\n  }\n];\n', 'Oben wartet der Lavakönig!",\n    objLabel: () => levelGoal()\n  }'
  + mis(11, 'GRÜNE SCHLUCHT', 8, 0.19, 'Ein langer Weg durch die Schlucht, Stufe um Stufe. Die Tiere jagen dich erst, wenn sie dich bemerken. Kämpf dich durch oder schleich vorbei!')
  + mis(12, 'ECHSENLAGER', 9, 0.80, 'Nachts durch die Lager der Echsenkrieger. Wo Feuer brennt, stehen Wachen. Deine Lampe verrät dich, die Dunkelheit schützt dich!')
  + mis(13, 'WOLKENGRAT', 10, 0.44, 'Über den Wolken führt ein schmaler Grat von Gipfel zu Gipfel. Wer daneben tritt, fällt!')
  + '\n];\n');
rep('&bull; 11 Missionen &bull;', '&bull; 14 Missionen &bull;');
rep('[[12, 4], [13, 2], [10, 3]], []];', '[[12, 4], [13, 2], [10, 3]], [], [], [], []];');
rep('misProg.done = false; misProg.lv = null;', 'misProg.done = false; misProg.lv = null; trReset();');
// ---- enemies
rep('    d.specialCD -= dt;\n\n    const frostMul', '    d.specialCD -= dt; if (d.post && postStep(d, dt)) continue;\n\n    const frostMul');
rep('const s = findSpawnSpot(48, 80); d.x = s[0];', 'const s = d.post ? [d.post.hx, d.post.hz] : findSpawnSpot(48, 80); d.x = s[0];');
rep('Math.max(rc, (d.lame || 0) * 0.72), 1 - Math.exp(-dt * 18));', 'Math.max(rc, (d.lame || 0) * 0.72, d.nap ? 1.3 : 0), 1 - Math.exp(-dt * (d.nap || d.dip > 0.5 && !rc ? 4 : 18)));');
rep('  if (aliveCnt === 0 && spawnQueue.length === 0 && !NET.guest) {', '  if (aliveCnt === 0 && spawnQueue.length === 0 && !NET.guest && !trOn()) {');
rep('  if (!net) return;\n  let dmg = rawDmg * (o.noUpgradeMul ? 1.0 : getDmgMul());\n', '  if (!net) return;\n  let dmg = rawDmg * (o.noUpgradeMul ? 1.0 : getDmgMul()); if (net === 1 && d.post && d.post.st < 2 && !o.env && !o.fromExplode) dmg *= 2;   // it never saw that coming\n');
rep('  if (!NET.fx("ex", x, y, z, radius, !!isBig, shrapnelCnt | 0)) return;\n', '  if (!NET.fx("ex", x, y, z, radius, !!isBig, shrapnelCnt | 0)) return; trNoise(x, z, isBig ? 60 : 44);\n');
rep('if (player.hp <= 0 && !NET.fall()) endGame(false);', 'if (player.hp <= 0 && !trailBack() && !NET.fall()) endGame(false);');
rep('for (let i = 0; i < 8; i++) { V[i] += (-P[i] * 150 - V[i] * 13) * dt;', 'for (let i = 0; i < 8; i++) { V[i] += ((d.nap && !i ? 0.42 : 0) * 150 - P[i] * 150 - V[i] * 13) * dt;');   // asleep: head on the ground
rep('for (let m = 0; m < (d.bossPhase === 2 ? 3 : 4); m++) {', 'for (let m = 0; m < (d.post ? 0 : d.bossPhase === 2 ? 3 : 4); m++) {');   // on the trails it is alone
rep('d.bossPhase >= 2 && r < 0.62 && aliveCnt < 24)', 'd.bossPhase >= 2 && r < 0.62 && aliveCnt < 24 && !d.post)');
// ---- sneaking
rep('if (lampHinted || player.lamp || !ENV.isNight) return;', 'if (lampHinted || player.lamp || !ENV.isNight || trOn()) return;');
rep('  const maxSpd = (sprint ? 12.8 : (player.ads', '  const maxSpd = (sprint ? 12.8 : player.crouch ? 3.7 : (player.ads');
rep('(player.down ? 0.62 : 1.72) +', '(player.down ? 0.62 : 1.72 - 0.66 * (player.crA || 0)) +');
rep('  const inWater = player.y < WATER_Y + 0.05;\n', '  const inWater = player.y < WATER_Y + 0.05; player.crA = lerp(player.crA || 0, player.crouch ? 1 : 0, 1 - Math.exp(-rawDt * 11));\n');
rep('  else if (e.code === "KeyF") { if (!e.repeat) toggleLamp(); }\n', '  else if (e.code === "KeyF") { if (!e.repeat) toggleLamp(); }\n  else if (e.code === "KeyZ") { if (!e.repeat) trSneak(); }\n');
rep('if (hit(PB.R3) && curMissionIdx === FORT_MIS) fortSkip();', 'if (hit(PB.R3)) { if (curMissionIdx === FORT_MIS) fortSkip(); else trSneak(); }');
rep('$("tbLamp").addEventListener("pointerdown", e => {\n', '$("tbSneak").addEventListener("pointerdown", e => {\n  if (state !== "PLAYING") return;\n  e.preventDefault(); e.stopPropagation(); SFX.unlock();\n  trSneak();\n});\n$("tbLamp").addEventListener("pointerdown", e => {\n');
rep('    <button class="tBtn" id="tbLamp"', '    <button class="tBtn" id="tbSneak"><b>&#8615;</b>LEISE</button>\n    <button class="tBtn" id="tbLamp"');
rep('#tbLamp{right:157px;bottom:118px}\n', '#tbLamp{right:157px;bottom:118px}\n#tbSneak{right:45px;bottom:160px;display:none}body.trail-on #tbSneak{display:flex}#tbSneak.act{border-color:#69f0ae;background:rgba(80,220,140,.42)}\n#trMarks{position:fixed;inset:0;pointer-events:none;overflow:hidden}#trMarks span{position:absolute;left:0;top:0;opacity:0;font-weight:900;font-size:30px;line-height:1;text-shadow:0 0 5px #000,0 1px 2px #000;will-change:transform}#trMarks .s0{color:#b3d4ff;font-size:22px}#trMarks .s1{color:#ffd740}#trMarks .s2{color:#ff3d2e;font-size:38px}\n');
rep('  <div id="lvWrap">', '  <div id="trMarks">' + '<span></span>'.repeat(10) + '</div>\n  <div id="lvWrap">');
rep('  huntHud();\n  // Directional', '  huntHud(); trailHud(vpM);\n  // Directional');
// ---- display
rep('if (d.kind === 2) boss = d; }', 'if (d.kind === 2 && !(d.post && d.post.st !== 2)) boss = d; }', 2);
rep('${curMissionIdx === FORT_MIS ? "NACHT" : "WELLE"} ${Math.max(1, wave)}`', '${trOn() && misProg.lv ? `ABSCHNITT ${misProg.lv.cp + 1}` : `${curMissionIdx === FORT_MIS ? "NACHT" : "WELLE"} ${Math.max(1, wave)}`}`', 2);
rep('$("aliveVal").textContent = `Dinos übrig: ${alive + spawnQueue.length}`;', '$("aliveVal").textContent = trOn() ? `Gegner in der Nähe: ${dinos.filter(d => d.post && d.state !== "DEAD" && Math.hypot(d.x - player.x, d.z - player.z) < 60).length}` : `Dinos übrig: ${alive + spawnQueue.length}`;');
rep('hunts(d.kind)), 0) < 4;\n', 'hunts(d.kind)), 0) < 4 && !trOn(); if (trOn()) trailRadar(c, toR, R, scale);\n');
rep('    if (dist > 56) { rx = rx / dist * 56;', '    if (dist > 56 && d.post) continue; if (dist > 56) { rx = rx / dist * 56;');
// ---- the sea of clouds
rep('  if (uSea > 0.5) { if (abs(aPos.x)', '  if (uKind > 2.5) { float t = uTime * 0.10; p.y += (sin(p.x * 0.065 + t) * sin(p.z * 0.052 - t * 0.7) + 0.55 * sin(p.x * 0.031 - p.z * 0.044 + t * 0.6)) * 1.9; }\n  if (uSea > 0.5) { if (abs(aPos.x)');
rep('  if (uKind > 1.5) {   // lava:', `  if (uKind > 2.5) {   // clouds from above: billows, lit from the low sun, soft where rock stands in them
    vec2 q = wp * 0.030 + vec2(uTime * 0.012, uTime * 0.007), w = vec2(wnoise(q * 2.1 + 5.0), wnoise(q * 2.1 + 19.0)) - 0.5, L = normalize(uLightDir.xz + 0.0001) * 0.20; q += w * 0.9;
    float F = 1.0 - smoothstep(50.0, 240.0, vDist), G = 1.0 - smoothstep(180.0, 620.0, vDist);
    float a = wnoise(q) * 0.50 + wnoise(q * 2.3 + 7.0) * 0.27 + (wnoise(q * 5.1 + 3.0) * 0.15 + wnoise(q * 11.0) * 0.08) * F, b = wnoise(q + L) * 0.50 + wnoise((q + L) * 2.3 + 7.0) * 0.27 + (wnoise((q + L) * 5.1 + 3.0) * 0.15 + wnoise((q + L) * 11.0) * 0.08) * F;
    float lit = clamp(0.46 + (a - b) * 3.2 * G, 0.0, 1.0), crest = smoothstep(0.26, 0.70, a), sun = pow(max(dot(normalize(vWorld - uCamPos), uLightDir), 0.0), 6.0);
    vec3 dark = uAmbSky * vec3(0.95, 1.0, 1.18), col = mix(dark, uLightCol * 0.40 + uAmbSky * 0.55, lit * (0.25 + 0.75 * crest)) * (0.62 + 0.42 * crest) + uLightCol * sun * 0.22;
    float thick = uHasSceneCopy > 0.5 ? linearDepth(texture(uSceneDepth, uv).r) - vClip.w : vBed * 2.0;
    fragColor = vec4(mix(applyAtmosFog(col, vWorld, vDist * 0.5), uHazeCol * 0.92, smoothstep(260.0, 900.0, vDist)), smoothstep(0.0, 7.0, thick + (a - 0.5) * 3.0 * step(0.0, thick)) * (1.0 - smoothstep(380.0, 900.0, vDist))); return;
  }
  if (uKind > 1.5) {   // lava:`);
rep('BIOMES[curBiomeIdx].lava ? 2 : 0); gl.uniform1f(watU.uSea, BIOMES[curBiomeIdx].lava ||', 'BIOMES[curBiomeIdx].gulf ? 3 : BIOMES[curBiomeIdx].lava ? 2 : 0); gl.uniform1f(watU.uSea, BIOMES[curBiomeIdx].gulf || BIOMES[curBiomeIdx].lava ||');
rep('camY > WATER_Y + 0.05 && !BIOMES[curBiomeIdx].lava &&', 'camY > WATER_Y + 0.05 && !BIOMES[curBiomeIdx].lava && !BIOMES[curBiomeIdx].gulf &&');
// ---- multiplayer
net('| (d.selfT > runTime ? 32 : 0)]); }\n', '| (d.selfT > runTime ? 32 : 0), postBits(d)]); }\n');
net('      if (d.kind < 8) d.spotT = a[14] ? runTime + 1 : 0;\n', '      if (d.kind < 8) d.spotT = a[14] ? runTime + 1 : 0; postRead(d, a[15]);\n');
net('| (player.lamp ? 64 : 0); if (N.live)', '| (player.lamp ? 64 : 0) | (player.crouch ? 128 : 0); if (N.live)');
net('p.lamp = !!(fl & 64);', 'p.lamp = !!(fl & 64); p.crouch = !!(fl & 128);');
// ---- test hook
rep('  level(o) { if (o) {', '  trail(o) { if (o) { if (o.sneak !== undefined) trSneak(o.sneak); if (o.to !== undefined) { const p = TRAILS[curBiomeIdx].way.at(o.to), q = TRAILS[curBiomeIdx].way.at(o.to + 2), k = o.off || 0; player.x = p[0] + Math.cos(p[2]) * k; player.z = p[1] - Math.sin(p[2]) * k; player.y = getHeight(player.x, player.z); player.yaw = Math.atan2(q[0] - p[0], -(q[1] - p[1])); player.vx = player.vz = 0; TR.front = o.to; } }\n    const T = TRAILS[curBiomeIdx]; return { L: T.way.L, s: trS(player.x, player.z), areas: T.areas, gates: T.gates, st: TR.st, g: TR.g, sneak: !!player.crouch, posts: dinos.filter(d => d.post && d.state !== "DEAD").map(d => ({ id: d.id, k: d.kind, a: d.post.a, st: d.post.st, g: d.post.g, nap: !!d.nap, x: d.x, y: d.y, z: d.z, h: Math.hypot(d.x - d.post.hx, d.z - d.post.hz) })) }; },\n  level(o) { if (o) {');
