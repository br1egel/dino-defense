// ==== 6.5 wildlife: Parasaurolophus, Stegosaurus, crocodile, plesiosaur. Runs on the game with the giants in it (apply.js); needs rep() and f() ====
// -- models --
rep('// 12c. GIANTS (tools/dinos): 8 Triceratops, 9 Brachiosaurus. Models come from assets/trike.js and assets/brachio.js,', '// 12c. GIANTS (tools/dinos): 8 Triceratops, 9 Brachiosaurus, 10 to 13 see WILD. Models come from assets/<name>.js,');
rep('const getGiantMesh = k =>', f('standins.js') + f('wild-daten.js') + 'const getGiantMesh = k =>');
rep('k === 8 ? buildTrikeMesh() : buildBrachioMesh()', 'WILD[k] ? WILD[k].mesh() : k === 8 ? buildTrikeMesh() : buildBrachioMesh()');
rep('n = GIANT_FILE[kind];', 'n = WILD[kind] ? WILD[kind].file : GIANT_FILE[kind];');
rep('delete window.TK_DINO[n]; return R; }, 0.82, m =>', 'delete window.TK_DINO[n]; return R; }, WILD[kind] ? WILD[kind].props.hipY : 0.82, m =>');
rep('(d.kind === 9 ? 1.6 : 1.1) * d.scale, d.y - y)', '(WILD[d.kind] ? WILD[d.kind].body : d.kind === 9 ? 1.6 : 1.1) * d.scale, d.y - y)');
rep('  if (d.kind === 9) return { mesh: getGiantMesh(9),', '  if (WILD[d.kind]) return Object.assign(d.dp || (d.dp = Object.assign({ tint: hueOf(d) }, WILD[d.kind].props)), { mesh: getGiantMesh(d.kind) });\n  if (d.kind === 9) return { mesh: getGiantMesh(9),');
rep('  if (d.kind === 9) return { hx:', '  if (WILD[d.kind]) { const [z, y, r, by, br] = WILD[d.kind].ball; return { hx: d.x + sy*z*s, hy: d.y + y*s, hz: d.z + cy*z*s, hr: r*s, bx: d.x, by: d.y + by*s, bz: d.z, br: br*s }; }\n  if (d.kind === 9) return { hx:');
rep('r = rig.H * (kind >= 8 ? 0.068 : 0.075)', 'r = kind > 11 ? 0.05 : rig.H * (kind >= 8 ? 0.068 : 0.075)');
// -- clips: length of the attack, swimming --
rep('{ A.bite = 0.15; A.roar = 9; }', '{ A.bite = WILD[d.kind] ? WILD[d.kind].bite[0] : 0.15; A.roar = 9; }');
rep('A.bite += dt * fast / 0.87;', 'A.bite += dt * fast / (WILD[d.kind] ? WILD[d.kind].bite[1] : 0.87);');
rep("    A.gait += dt * Math.min(quad", "    if (C.swim) { A.swim = lerp(A.swim || 0, d.y > getHeight(d.x, d.z) + 0.12 * d.scale ? 1 : 0, 1 - Math.exp(-dt * 5)); A.paddle = (A.paddle || 0) + dt * (0.22 + v * 0.24); }\n    A.gait += dt * Math.min(quad");
rep('dz = C.daze ? A.daze || 0 : 0;', 'dz = C.daze ? A.daze || 0 : 0, sw = C.swim ? A.swim || 0 : 0;');
rep(', w); l = lerp(l, clipL(C.roar', ', w); if (sw > 0.002) l = lerp(l, clipL(C.swim, A.paddle, true, k), sw); l = lerp(l, clipL(C.roar');
rep('mixQ(q, b, w); }\n    if (A.roarW', 'mixQ(q, b, w); } if (sw > 0.002) { clipQ(C.swim, A.paddle, true, i, b); mixQ(q, b, sw); }\n    if (A.roarW');
// -- body --
rep('d.kind === 9 ? 0.07 : d.kind === 8 ? 0.18', 'd.kind > 9 ? 0.18 : d.kind === 9 ? 0.07 : d.kind === 8 ? 0.18');
rep('sc = d.kind === 9 ? 0.05 :', 'sc = WL ? WL.kick : d.kind === 9 ? 0.05 :');
rep('  // a model with its own dead pose rests', '  const WL = WILD[d.kind]; if (WL) { const [a, b, x, y, c] = WL.rest; rest[0] = a; rest[1] = b; rest[2] = [x, y, 0.05]; rest[3] = [-x, y, 0.05]; rest[4] = c; rad[0] = WL.rad[0]; rad[1] = WL.rad[1]; rad[2] = rad[3] = WL.rad[2]; rad[4] = WL.rad[3]; }\n  // a model with its own dead pose rests');
rep('  if (d.kind !== 3) { const off = [];', '  d.rag.lift = d.kind === 13 ? 0.16 * s : d.kind === 12 ? 0.07 * s : 0;   // dead water animals float\n  if (d.kind !== 3) { const off = [];');
rep('(dp.girth ? 4.4 :', '(d.kind > 11 ? 1.6 : dp.girth ? 4.4 :');
rep('const baseHps = [92, 185, 2600, 78, 38, 105, 330, 420, 900, 3200];\n  const maxHp = Math.round(baseHps[kind] *', 'const baseHps = [92, 185, 2600, 78, 38, 105, 330, 420, 900, 3200], WL = WILD[kind];\n  const maxHp = Math.round((WL ? WL.hp : baseHps[kind]) *');
rep('scale: scales[kind], hp', 'scale: WL ? WL.scale[0] + Math.random() * WL.scale[1] : scales[kind], hp');
rep('// 18. 10 DINOSAUR TYPES', '// 18. 14 DINOSAUR TYPES'); rep('8:Triceratops 9:Brachiosaurus\n', '8:Triceratops 9:Brachiosaurus 10:Parasaurolophus 11:Stegosaurus 12:Crocodile 13:Plesiosaur\n');
// -- hits and rewards --
rep('  if (d.dazed > 0 && !armorDeflect) dmg *= 1.5;', '  if (d.dazed > 0 && !armorDeflect) dmg *= 1.5;\n  if (d.spotT > runTime && net === 1 && byPlayer(o)) dmg *= 1.2;   // given away by the call of the Parasaurolophus');
rep('    const pts = Math.round((ptsTable[d.kind] || 100) * share);', '    const pay = WILD[d.kind] ? WILD[d.kind].pay : [ptsTable[d.kind] || 100, credTable[d.kind] || 24, xpTable[d.kind] || 25], pts = Math.round(pay[0] * share);');
rep('gainRewards((xpTable[d.kind] || 25) * share, (credTable[d.kind] || 24) * share);', 'gainRewards(pay[2] * share, pay[1] * share);');
rep('  if (d.kind >= 8) return o.beast ? own * 0.25', '  if (d.kind > 11) return o.beast ? own * 0.25 : d.selfT > runTime ? 1 : 0.25;   // full pay only for an animal that went for a player\n  if (d.kind >= 8) return o.beast ? own * 0.25');
// -- herds --
rep('const HERDS = [[[8, 3], [9, 2]], [[9, 2], [8, 3]], [[8, 2]], [[8, 3]], [[8, 3], [9, 1]]];', 'const HERDS = [[[8, 3], [9, 2], [12, 2], [10, 4], [11, 2], [13, 1]], [[11, 2], [10, 4], [9, 2], [13, 1], [12, 2]], [[8, 2], [12, 2], [11, 2], [13, 1]], [[8, 3], [11, 2], [12, 1]], [[8, 3], [10, 3], [9, 1], [12, 1]]];');
rep(`  if (NET.guest) { for (const [kind] of HERDS[curMissionIdx]) needGiant(kind, () => {}); return; }
  for (const [kind, n] of HERDS[curMissionIdx]) needGiant(kind, () => { if (token === herdToken) placeHerd(kind, CFG.quality === "low" ? Math.min(2, n) : n); });`,
`  const list = HERDS[curMissionIdx], lay = !NET.guest, next = i => { if (i >= list.length || token !== herdToken) return; const [kind, n] = list[i]; needGiant(kind, () => { if (token === herdToken && lay) (kind > 11 ? placeWater : placeHerd)(kind, CFG.quality === "low" ? Math.min(2, n) : n); if (canSkin()) setTimeout(next, 0, i + 1); else next(i + 1); }); };
  next(0);   // models load one after the other; stand-ins are worked out at once, before the first picture`);
rep('let herds = [], herdToken = 0', 'const shy = d => d.kind === 9 || d.kind === 10 || d.young;   // runs instead of fighting\nlet herds = [], herdToken = 0');
rep('if (herdGround(kind, X, Z) && Math.hypot(X - player.x, Z - player.z) > keep', 'if (kind === 10 && t < 50 && !(getHeight(X, Z) > WATER_Y - 0.6 && [0, 1, 2, 3, 4, 5, 6, 7].some(i => wade(X + Math.cos(i * 0.785) * 11, Z + Math.sin(i * 0.785) * 11) > 0.3))) continue;   // Parasaurolophus like the shore\n    if (herdGround(kind, X, Z) && Math.hypot(X - player.x, Z - player.z) > keep');
rep('Math.hypot(h.x - X, h.z - Z) < 26)) return', 'Math.hypot(h.x - X, h.z - Z) < (kind > 9 ? (kind === 10 ? 13 : 20) : 26))) return');
rep('  if (o.beast) return;\n  const by = NET.shooter()', '  if (o.beast) return; if (d.kind > 11) return wakeWater(d, dmg, o);\n  const by = NET.shooter()');
rep('else if (d.kind === 9 || d.young) scare(d, by, 4); else if (d.mood !== "WARN" && d.mood !== "CHARGE")', 'else if (shy(d)) scare(d, by, 4); else if (d.mood !== "WARN" && d.mood !== "CHARGE" && d.mood !== "SWEEP" && d.mood !== "CLOSE")');
rep('if (p.kind === 9 || p.young || far) scare', 'if (shy(p) || far) scare');
rep('d.moodT = t; call(d, 8); }', 'd.moodT = t; call(d, d.kind); }');
rep('  if (o.kind >= 8 && by) { if (alive(o)) scare(o, by, 5);', '  if (o.kind >= 8 && o.kind < 12 && by) { if (alive(o)) scare(o, by, 5);');
rep('alive(p) && p.kind === 8 && !p.young && !p.foe', 'alive(p) && (p.kind === 8 || p.kind === 11) && by.kind < 8 && !p.young && !p.foe');
rep('  const posts = big ?', '  if (WILD[d.kind]) { const w = WILD[d.kind].wide * S * 0.8 + 0.35; for (const b of [0.8, 0.4, 0, -0.4, -0.8]) { const ex = player.x - d.x - nx * b * S, ez = player.z - d.z - nz * b * S, l = Math.hypot(ex, ez); if (l < w && l > 0.001) { player.x += ex / l * (w - l); player.z += ez / l * (w - l); } } return; }\n  const posts = big ?');
rep('  const S = d.scale, big = d.kind === 9, fx = Math.sin(d.yaw)', '  const S = d.scale, big = d.kind === 9, para = d.kind === 10, stego = d.kind === 11, fx = Math.sin(d.yaw)');
rep('want = 0, turn = big ? 0.42 : 1.2, smash', 'want = 0, turn = big ? 0.42 : stego ? 0.9 : 1.2, smash');
rep('    d.eyeT = 0.5; if (!d.young) for', '    d.eyeT = 0.5; if (para) paraWatch(d); else if (!d.young) for');
rep('herdMsg("TRICERATOPS GREIFT DIE JÄGER AN!", 12)', 'herdMsg(stego ? "STEGOSAURUS WEHRT DIE JÄGER AB!" : "TRICERATOPS GREIFT DIE JÄGER AN!", 12)');
rep('want = (big ? 1.9 : 1.45) *', 'want = (big ? 1.9 : para ? 1.7 : stego ? 1.1 : 1.45) *');
rep('if (!big && !d.young && dist < 12.5 && d.warnCD <= 0 && (NET.on || state === "PLAYING")) { warn(d, 1.9); herdMsg("TRICERATOPS WARNT DICH: ABSTAND HALTEN!", 15); }', 'if (!shy(d) && dist < (stego ? 9.5 : 12.5) && d.warnCD <= 0 && (NET.on || state === "PLAYING")) { warn(d, 1.9); herdMsg(stego ? "STEGOSAURUS WARNT DICH: WEG VOM SCHWANZ!" : "TRICERATOPS WARNT DICH: ABSTAND HALTEN!", 15); }');
rep('  } else if (d.mood === "WARN") {\n    face(); turn = 2.1;', '  } else if (stego && d.mood !== "FLEE") { [wx, wz, want, turn] = stegoFight(d, h, foe, gap, px, pz, P0, dist);\n  } else if (d.mood === "WARN") {\n    face(); turn = 2.1;');
rep('want = big ? 5.0 : 6.2; turn = big ? 0.6 : 1.8; smash = big;', 'want = big ? 5.0 : para ? 9.6 : stego ? 4.4 : 6.2; turn = big ? 0.6 : para ? 2.3 : 1.8; smash = big;');
rep('(d.mood === "CHARGE" ? 7.5 : 2.4) : 6;', '(d.mood === "CHARGE" ? 7.5 : para && d.mood === "FLEE" ? 6.5 : 2.4) : 6;');
rep('const hitR = (big ? 0.30 : 0.42) * S', 'const hitR = (big ? 0.30 : para || stego ? WILD[d.kind].wide : 0.42) * S');
rep('resolveWorldColliders(d, (big ? 0.2 : 0.36) * S, false);', 'resolveWorldColliders(d, (big ? 0.2 : para || stego ? WILD[d.kind].wide : 0.36) * S, false);');
rep('if (big || d.v > 4) { SFX.from(d).stomp(ear); shake = Math.min(2.4, shake + (big ? 0.26 : 0.18)', 'if (big || d.v > 4) { SFX.from(d).stomp(ear); shake = Math.min(2.4, shake + (big ? 0.26 : para ? 0.07 : 0.18)');
rep('// ============================================================================\n// 19. COMBAT HELPERS', f('wild.js') + '\n// ============================================================================\n// 19. COMBAT HELPERS');
rep('if (d.kind >= 8) { stepGiant(d, dt,', 'if (d.kind > 11) { wildNews(d); stepWater(d, dt, frostMul); continue; }\n    if (d.kind >= 8) { stepGiant(d, dt,');
rep('for (const kind of [8, 9]) { const all', 'for (const kind of [8, 9, 10, 11]) { const all');
rep('if (h) { h.x = clamp(d.x, -70, 70); h.z = clamp(d.z, -70, 70);', 'if (h) { const k = Math.min(1, 74 / Math.hypot(d.x, d.z)); h.x = d.x * k; h.z = d.z * k;');
rep('if (R > 86) { const k = (R - 86) / 9;', 'const edge = para ? 76 : 86; if (R > edge) { const k = (R - edge) / 9;');
rep('  const at = herdSpot(kind, player.x, player.z, 38, 74, 34); if (!at) return;', '  const goal = artifacts.length && kind > 9 ? artifacts[Math.floor(Math.random() * artifacts.length)] : player, at = (kind > 9 && herdSpot(kind, goal.x, goal.z, goal === player ? 27 : 10, 44, goal === player ? 26 : 16)) || herdSpot(kind, player.x, player.z, 38, 74, 34); if (!at) return;   // new species live close to the way');
rep('  for (let t = 0; t < 80; t++) {\n    let a = Math.random() * 6.28, r = near', '  for (let t = 0; t < 120; t++) {\n    let a = Math.random() * 6.28, r = near');
rep('if (kind === 10 && t < 50', 'if (keep === 16 && t < 100) { const u = 0.25 + Math.random() * 0.9, L = Math.hypot(x - player.x, z - player.z) || 1, q = (Math.random() < 0.5 ? -1 : 1) * (7 + Math.random() * (5 + t * 0.12)); X = player.x + (x - player.x) * u - (z - player.z) / L * q; Z = player.z + (z - player.z) * u + (x - player.x) / L * q; }   // beside the way to the artifact\n    if (keep > 15 && t < 100 && seenNow(X, Z)) continue; if ((keep === 26 || keep === 16) && (Math.hypot(X - player.x, Z - player.z) > 54 || Z < TEMPLE_Z + 6)) continue;\n    \n    if (kind === 10 && t < 50');
rep('far = d.mood === "WALK" ? (d.eat ? 1 : 2.4) : (d.eat ? 3 : 6);', 'far = d.holdT > runTime ? 1e9 : d.mood === "WALK" ? (d.eat ? 1 : 2.4) : (d.eat ? 3 : 6);\n    if (d.mood === "WALK") { if (!d.stuckP || Math.hypot(d.x - d.stuckP[0], d.z - d.stuckP[1]) > 0.7) { d.stuckP = [d.x, d.z]; d.stuckAt = runTime; } else if (runTime - d.stuckAt > 4) { d.holdT = runTime + 14; d.stuckP = null; if (h && h.all.find(alive) === d) h.t = 0; } } else d.stuckP = null;   // no way through: stay here for a while');
rep('(d.mood === "CHARGE" ? 7.5 : para && d.mood === "FLEE" ? 6.5 : 2.4)', '(d.mood === "CHARGE" ? 7.5 : para && d.mood === "FLEE" ? 6.5 : d.mood === "CLOSE" ? 9 : 2.4)');
rep('if (o.beast && share && runTime', 'if (o.beast && o.beast.kind < 12 && share && runTime');
rep('    if (NET.guest) { NET.follow(d, dt);', '    if (d.kind === 11 || d.kind === 13) strikePose(d, dt);\n    if (NET.guest) { wildNews(d); NET.follow(d, dt);');
rep('if (d.kind >= 8) giantPosts(d); continue; }', 'if (d.kind >= 8) { giantPosts(d); slope(d, dt); } continue; }');
rep('  if (dp.mesh.skin && !dp.girth) { for (const [i, q, a, b] of', '  if (d.kind > 11) { P[4] = P[5] = P[6] = P[7] = 0; return; }   // flippers and short legs stay at the body\n  if (dp.mesh.skin && !dp.girth) { for (const [i, q, a, b] of');
rep('    if (d.kind < 8) aliveCnt++;\n', '    if (d.kind < 8) { aliveCnt++; if (!NET.guest) wildNews(d); }\n');
rep('const wet = p[1] < WATER_Y - 0.05, dr', 'const top = WATER_Y - 0.05 + (R.lift && i < 5 ? R.lift : 0), wet = p[1] < top, dr');
rep('Math.min(16, (WATER_Y - 0.05 - p[1]) * 34)', 'Math.min(16, (top - p[1]) * 34)');
rep('    A.biteW = lerp(A.biteW,', '    if (d.kind === 12 && d.mood === "LUNGE" && !d.did && d.moodT > 0.42) A.bite = Math.min(A.bite, 0.40);   // the jaws stay open until they close on something\n    A.biteW = lerp(A.biteW,');
// -- multiplayer (same lines in multiplayer/client.js) --
rep('  N.shooter = () =>', '  N.mates = mates;\n  N.shooter = () =>');
rep('d.kind < 8 ? 0 : (d.angry > 0 ? 1 : 0)', 'd.kind < 8 ? (d.spotT > runTime ? 1 : 0) : (d.angry > 1.1 && d.mood !== "FLEE" ? 64 : 0) | (d.angry > 0 ? 1 : 0)');
rep('      if (d.kind >= 8) { const g = a[14] || 0; d.angry = g & 1;', '      if (d.kind < 8) d.spotT = a[14] ? runTime + 1 : 0;\n      if (d.kind >= 8) { const g = a[14] || 0; d.angry = g & 64 ? 2 : g & 1;');
rep('const herdGround = (kind, x, z) => Math.hypot(x, z) < 84', 'const herdGround = (kind, x, z) => Math.hypot(x, z) < 84 && !artifacts.some(a => a.alive && Math.hypot(a.x - x, a.z - z) < 10)');
rep('function beastHit(o, dmg, kx, kz, by) {', 'function beastHit(o, dmg, kx, kz, by) {\n  if (o.mate) return;');
// a dying artifact bursts by itself: that is no attack on the herd
rep('function explode(x, y, z, radius,', 'let blastEnv = false;\nfunction explode(x, y, z, radius,');
rep('explode(art.x, art.y + 1.5, art.z, 8.5, 140, true, 6); NET.quiet--;', '{ blastEnv = true; explode(art.x, art.y + 1.5, art.z, 8.5, 140, true, 6); blastEnv = false; } NET.quiet--;');
rep('burn: isBig ? 3.5 : 0, fromExplode: true });', 'burn: isBig ? 3.5 : 0, fromExplode: true, env: blastEnv });');
rep('grav: G0, dmg: 34, life: 0.55, seed', 'grav: G0, dmg: 34, life: 0.55, env: blastEnv, seed');
rep('0.4, 1), h.head, dir[0]*5, dir[2]*5, x, y, z, { dir });', '0.4, 1), h.head, dir[0]*5, dir[2]*5, x, y, z, { dir, env: pr.env });');
rep('const a = Math.random() * 6.28, r = d.kind === 2 ? 4 : 1.6, px', 'const A = d.rag.pt[0], B = d.rag.pt[1], a = WILD[d.kind] ? Math.atan2(A[2] - B[2], A[0] - B[0]) + (Math.random() < 0.5 ? 1.57 : -1.57) : Math.random() * 6.28, r = WILD[d.kind] ? WILD[d.kind].wide * d.scale + 1.1 : d.kind === 2 ? 4 : 1.6, px');
rep('- d.knee[q-2] * 0.55, 1.6); set(b, u[1]-v[1], 1.2); }', '- d.knee[q-2] * 0.55, d.kind === 10 ? 0.35 : 1.6); set(b, u[1]-v[1], d.kind === 10 ? 0.25 : 1.2); }');
// -- bow wave of the swimming animals, drawn in the water itself
rep('uniform vec4 uRipples[10];', 'uniform vec4 uRipples[10];\nuniform vec4 uWakeA[4];   // x, z, heading\nuniform vec4 uWakeB[4];   // strength, scale, bow, bend of the path');
rep('  ripG *= exp(-vDist * 0.018);', `  for (int i = 0; i < 4; i++) {
    vec4 wa = uWakeA[i], wb = uWakeB[i];
    if (wb.x < 0.02) continue;
    vec2 wd = (wp - wa.xy) / wb.y; float beh = max(-dot(wd, wa.zw), 0.0), back = wb.z - dot(wd, wa.zw), lat = wd.x * wa.w - wd.y * wa.z - wb.w * beh * beh * 0.5, side = abs(lat);
    if (back < -0.2 || back > 6.0 || side > 2.6) continue;
    float arm = (wb.z > 1.0 ? 0.05 : 0.14) + sqrt(max(back, 0.0)) * 0.20 + back * 0.12, wid = 0.055 + back * 0.045, e = (side - arm) / wid;
    float fo = exp(-e * e) * exp(-back * 0.42) * smoothstep(-0.12, 0.10, back);
    fo += exp(-pow(side / (0.16 + back * 0.05), 2.0)) * smoothstep(1.6, 2.6, back) * exp(-(back - 1.6) * 0.55) * 0.7;
    float br = wnoise(wp * 5.0 - wa.zw * uTime * 0.5) * 0.55 + wnoise(wp * 14.0 + uTime * 0.4) * 0.45;
    ripFoam = max(ripFoam, clamp(fo * (uWaterSimple > 0.5 ? 3.0 : 2.2), 0.0, 1.0) * smoothstep(0.62 - 0.45 * fo, 0.86 - 0.25 * fo, br + 0.18) * wb.x);
    ripG += vec2(wa.w, -wa.z) * sign(lat) * fo * e * 0.35 * wb.x;
  }
  ripG *= exp(-vDist * 0.018);`);
rep('"uWind","uRipples",', '"uWind","uRipples","uWakeA","uWakeB",');
rep('  gl.uniform4fv(watU.uRipples, waterRipples);', '  gl.uniform4fv(watU.uRipples, waterRipples);\n  fillWakes(camX, camZ); gl.uniform4fv(watU.uWakeA, wakeA); gl.uniform4fv(watU.uWakeB, wakeB);');
// water has no light of its own: at night the tint of the depth follows the sky
rep('float waveTint = 0.78 + 0.44 * h0;', 'float waveTint = (0.78 + 0.44 * h0) * clamp(dot(uAmbSky, vec3(1.33)), 0.22, 1.0);');
rep('vec3(0.84, 0.88, 0.86), 0.55) * mix(', 'vec3(0.84, 0.88, 0.86) * clamp(dot(uAmbSky, vec3(1.33)), 0.22, 1.0), 0.55) * mix(');
rep(' d.hue = [0.90 + Math.random() * 0.22, 0.88 + Math.random() * 0.18, 0.84 + Math.random() * 0.2];', '');
rep('girth: 0.34, rough: 0.66, metal: 0.0, tint: d.hue || [1,1,1]', 'girth: 0.34, rough: 0.66, metal: 0.0, tint: hueOf(d)');
rep('girth: 0.27, rough: 0.68, metal: 0.0, tint: d.hue || [1,1,1]', 'girth: 0.27, rough: 0.68, metal: 0.0, tint: hueOf(d)');
rep('if (d && name === "hunt") {', 'if (d && name === "splash") { const s = (kind > 1 ? 2.1 : kind) * d.scale; waterBlast(d.x + Math.sin(d.yaw) * s, d.z + Math.cos(d.yaw) * s, kind === 1 ? 0.8 : 0.45); SFX.from(d).splash(dist, kind === 1); } else if (d && name === "hunt") {');
rep('WATER_Y - (kind === 9 ? 1.6 : 0.2)', 'WATER_Y - (kind === 9 ? 1.6 : kind === 10 ? 0.75 : 0.2)');
// a tree felled by the bursting artifact is no attack either
rep('hitTrees: new Set(), hitRocks: new Set(), hitDinos: new Set()', 'env: blastEnv, hitTrees: new Set(), hitRocks: new Set(), hitDinos: new Set()');
rep('hitTree(tr, dmg, sw.x, sw.z, sw.isNuke && dist < 24); }', '{ const up = tr.state === "STANDING"; hitTree(tr, dmg, sw.x, sw.z, sw.isNuke && dist < 24); if (up && sw.env && tr.state === "FALLING") tr.env = true; } }');
rep('by: !tr.giant && !tr.beast, beast', 'by: !tr.giant && !tr.beast && !(tr.env && d.kind > 7), beast');
rep('if (!tr.giant && !tr.beast) { score += 150;', 'if (!tr.giant && !tr.beast && d.state === "DEAD" && !(tr.env && d.kind > 7)) { score += 150;');
// a herd without room around its middle tries once more elsewhere
rep('function placeHerd(kind, n) {', 'function placeHerd(kind, n, again) {');
rep('d.hp = d.maxHp = Math.round(d.maxHp * 0.3); }\n  }\n}', 'd.hp = d.maxHp = Math.round(d.maxHp * 0.3); }\n  }\n  if (!h.all.length) { herds.pop(); if (!(again > 5)) placeHerd(kind, n, (again || 0) + 1); }\n}');
// -- picture: skip animals outside the view or outside the shadow map, mark those that were given away --
rep('function getDinoMeshAndProps(d) {', `// Sphere around an animal against the side planes of a view, works for the camera, the mirror image and the shadow maps
const _vpM = M4.create();
function unseen(m, d) {
  const c = d.rag ? d.rag.pt[0] : [d.x, d.y + d.scale, d.z], r = d.kind === 2 ? 11 : d.kind < 8 ? 5.6 : 3.2 * d.scale;
  for (const i of [0, 1]) for (const s of [1, -1]) { const x = m[3] + s * m[i], y = m[7] + s * m[4+i], z = m[11] + s * m[8+i]; if (x * c[0] + y * c[1] + z * c[2] + m[15] + s * m[12+i] < -r * Math.hypot(x, y, z)) return true; }
  return false;
}
function getDinoMeshAndProps(d) {`);
rep('      if (c === 0 && Math.hypot(d.x - camX, d.z - camZ) > 30) continue;\n      const dp', '      if ((c === 0 && Math.hypot(d.x - camX, d.z - camZ) > 30) || unseen(csmVPs[c], d)) continue;\n      const dp');
rep('  let lastMesh = null;\n  for (const d of dinos) {\n', '  let lastMesh = null; M4.mul(_vpM, pMat, vMat);\n  for (const d of dinos) {\n    if (unseen(_vpM, d)) continue;\n');
rep('gl.uniform3fv(cU.uRimCol, dp.rim); gl.uniform1f(cU.uFill, dp.girth ? 0.30 : 0);\n', 'gl.uniform3fv(cU.uRimCol, d.spotT > runTime ? [3.2,1.3,0.3] : dp.rim); gl.uniform1f(cU.uFill, dp.girth ? 0.30 : 0);\n');
rep('if (d.state === "DEAD" || Math.hypot(d.x - camX, d.z - camZ) > 70) continue;', 'if (d.state === "DEAD" || (d.kind > 11 && wade(d.x, d.z) > 0.3) || Math.hypot(d.x - camX, d.z - camZ) > 70) continue;');
rep('    if (d.kind >= 8) { c.fillStyle = d.angry', '    if (d.spotT > runTime) { c.strokeStyle = "#ffd54f"; c.lineWidth = 1.5; c.beginPath(); c.arc(R + rx, R + ry, 6.5, 0, 6.28); c.stroke(); }\n    if (d.kind === 12 && d.mood !== "GRAZE" && !(d.angry > 1.1 && d.mood !== "FLEE")) continue;   // a crocodile in the water stays hidden\n    if (d.kind >= 8) { c.fillStyle = d.angry');
rep('d.kind === 9 ? 5.2 : (d.young ? 2.6 : 4.2)', 'd.kind === 9 ? 5.2 : d.young ? 2.6 : WILD[d.kind] ? WILD[d.kind].dot : 4.2');
// -- voices --
rep("'yelp', 'bite']), GUN", "'yelp', 'bite', 'para', 'stego', 'croc', 'plesio']), GUN");
rep('const el = document.createElement("script"); el.src = "assets/sounds.js"; el.onload = () => { if (A.ctx) decode(); }; el.onerror = () => {}; document.head.appendChild(el);',
  'const get = (file, then) => { const el = document.createElement("script"); el.src = file; el.onload = then; el.onerror = then; document.head.appendChild(el); };\n    get("assets/sounds-tiere.js", () => get("assets/sounds.js", () => { if (A.ctx) decode(); }));');
rep('const src = window.TK_SND, B = {}, jobs = []; if (!src || A.dec) return; A.dec = true;', 'if (!window.TK_SND || A.dec) return; A.dec = true; const src = Object.assign({}, window.TK_SND_TIERE, window.TK_SND), B = {}, jobs = [];');
rep('      window.TK_SND = null; A.bufs = B;', '      window.TK_SND = window.TK_SND_TIERE = null; A.bufs = B;');
rep('    roar(dist, kind) { if (kind >= 8) {', '    roar(dist, kind) { if (WILD[kind]) { const o = WILD[kind].snd; near(dist, A.bufs[o.n] ? o : Object.assign({}, o, { n: "big" })); return; } if (kind >= 8) {');
