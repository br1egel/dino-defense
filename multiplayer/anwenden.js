// Setzt den Mehrspieler in eine index.html ein:
//   node multiplayer/anwenden.js <eingabe.html> [ausgabe.html]
// Die Eingabe ist die Einzelspieler-Fassung (Branch grafik-6 oder neuer). Findet eine Stelle nicht
// genau einmal statt, bricht das Skript ab, ohne etwas zu schreiben.
const fs = require("fs"), path = require("path");
const [, , inp, outp] = process.argv; if (!inp) { console.error("Aufruf: node anwenden.js <eingabe.html> [ausgabe.html]"); process.exit(2); }
let s = fs.readFileSync(inp, "utf8").replace(/\r\n/g, "\n"), bad = 0;
const f = n => fs.readFileSync(path.join(__dirname, n), "utf8");
if (s.includes("const NET = (() => {")) { console.error("Der Mehrspieler ist schon eingebaut."); process.exit(1); }
const rep = (a, b, cnt = 1) => { const n = s.split(a).length - 1; if (n !== cnt) { console.error("Stelle gefunden:", n, "erwartet:", cnt, "|", a.slice(0, 110)); bad++; return; } s = s.split(a).join(b); };
// change text only between two markers
const within = (from, to, fn) => { const i = s.indexOf(from), j = s.indexOf(to, i + 1); if (i < 0 || j < 0) { console.error("Abschnitt fehlt:", from.slice(0, 80)); bad++; return; } s = s.slice(0, i) + fn(s.slice(i, j)) + s.slice(j); };
const inner = (t, a, b, cnt = 1) => { const n = t.split(a).length - 1; if (n !== cnt) { console.error("Im Abschnitt:", n, "erwartet:", cnt, "|", a.slice(0, 110)); bad++; return t; } return t.split(a).join(b); };

// --- page ---
rep("</style>", f("ui.css") + "</style>");
rep("<!-- GRAPHICS & TOUCH SETTINGS MODAL -->", f("ui.html") + "<!-- GRAPHICS & TOUCH SETTINGS MODAL -->");
rep('      <button class="btn" id="btnPlay">Kampagne starten</button>\n', '      <button class="btn" id="btnPlay">Kampagne starten</button>\n      <button class="btn cyan" id="btnMp">Mehrspieler</button>\n');
rep('id="btnPlay">Kampagne starten<', 'id="btnPlay">Einzelspieler starten<');
rep('<div class="tag">Jagd unterbrochen</div>', '<div class="tag spPause">Jagd unterbrochen</div>\n    <div class="tag mpPause" id="mpPauseTxt"></div>\n    <div class="mpPause">Raumcode <b id="mpPauseCode"></b> <button class="btn sec" id="mpPauseCopy">Link teilen</button><br><input class="mpIn hidden" id="mpPauseOut" readonly aria-label="Einladungslink"></div>');
rep('<div class="hint kb">[P] Weiter &bull; [G] Grafik &bull; [R] Neustart', '<div class="hint kb spPause">[P] Weiter &bull; [G] Grafik &bull; [R] Neustart');
rep("Es geht weiter, sobald du das Gerät drehst.</p>", '<span class="spPause">Es geht weiter, sobald du das Gerät drehst.</span><span class="mpPause">Das Spiel läuft weiter, dreh das Gerät schnell.</span></p>');
rep('    <div class="tag" id="resSub">', '    <div class="hint mpOnly">Der Gastgeber startet die nächste Mission.</div>\n    <div class="tag" id="resSub">');
rep('    <div class="tag" id="endSub">', '    <div class="hint mpOnly">Der Gastgeber startet die nächste Runde.</div>\n    <div class="tag" id="endSub">');
rep('let state = "START";\n', f("client.js") + 'let state = "START";\n');

// --- difficulty of the host counts for everybody ---
rep("DIFFS[PROG.difficulty]", "DIFFS[(NET.on && NET.diff) || PROG.difficulty]", 5);

// --- world objects ---
rep("function hitTree(tr, dmg, fromX, fromZ, ignite) {\n  if (!tr.alive) return;\n  if (ignite && !tr.burning) {", "function hitTree(tr, dmg, fromX, fromZ, ignite) {\n  if (!tr.alive || !NET.wHit(tr, dmg, fromX, fromZ, ignite)) return;\n  if (ignite && !tr.burning) { NET.wTell(tr, true);");
rep('  if (tr.state === "STANDING" && tr.hp <= 0) {\n', '  if (tr.state === "STANDING" && tr.hp <= 0) {\n    NET.wTell(tr, false, dmg, fromX, fromZ);\n');
rep("  if (!b.alive) return;\n  b.hp -= dmg;\n  if (b.hp <= 0) {\n", "  if (!b.alive || !NET.wHit(b, dmg)) return;\n  b.hp -= dmg;\n  if (b.hp <= 0) {\n    NET.wTell(b, false, dmg);\n");
rep("  if (!rb.alive) return;\n  rb.hp -= dmg;\n  if (rb.hp <= 0) {\n", "  if (!rb.alive || !NET.wHit(rb, dmg, fromX, fromZ)) return;\n  rb.hp -= dmg;\n  if (rb.hp <= 0) {\n    NET.wTell(rb, false, dmg, fromX, fromZ);\n");
rep("  if (!sl.alive) return;\n  sl.hp -= dmg;\n  if (sl.hp <= 0) {\n", "  if (!sl.alive || !NET.wHit(sl, dmg, fromX, fromZ)) return;\n  sl.hp -= dmg;\n  if (sl.hp <= 0) {\n    NET.wTell(sl, false, dmg, fromX, fromZ);\n");
rep("  if (!art.alive) return;\n", "  if (!art.alive || !NET.wHit(art, dmg)) return;\n");
rep("    art.alive = false;\n    misProg.artifactsDone++;\n    explode(art.x, art.y + 1.5, art.z, 8.5, 140, true, 6);", "    art.alive = false; NET.wTell(art, false, dmg);\n    misProg.artifactsDone++;\n    NET.quiet++; if (NET.guest) NET.look(() => explode(art.x, art.y + 1.5, art.z, 8.5, 0, true, 0)); else explode(art.x, art.y + 1.5, art.z, 8.5, 140, true, 6); NET.quiet--;");
rep("  hitTimer = 0.15; SFX.from(art).armorClang();", "  if (!NET.src) hitTimer = 0.15; SFX.from(art).armorClang();");

// --- effects everybody sees ---
rep("function deformTerrain(wx, wz, radius, depth, heatAmt) {\n", 'function deformTerrain(wx, wz, radius, depth, heatAmt) {\n  if (!NET.fx("df", wx, wz, radius, depth, heatAmt)) return;\n  NET.deform(wx, wz, radius, depth);\n');
rep("function spawnShockwave(x, y, z, maxR, speed, force, isNuke) {\n", 'function spawnShockwave(x, y, z, maxR, speed, force, isNuke) {\n  if (!NET.fx("sw", x, y, z, maxR, speed, force, !!isNuke)) return;\n');
rep("  if (y < WATER_Y + 0.05) return;\n  fireZones.push(", '  if (y < WATER_Y + 0.05 || !NET.fx("fz", x, z, radius, duration)) return;\n  fireZones.push(');
rep("function explode(x, y, z, radius, maxDmg, isBig, shrapnelCnt) {\n", 'function explode(x, y, z, radius, maxDmg, isBig, shrapnelCnt) {\n  if (!NET.fx("ex", x, y, z, radius, !!isBig, shrapnelCnt | 0)) return;\n  NET.quiet++;\n');
rep("{ ky: 9.5 * fall, burn: isBig ? 3.5 : 0, fromExplode: true });\n    }\n  }\n}", "{ ky: 9.5 * fall, burn: isBig ? 3.5 : 0, fromExplode: true });\n    }\n  }\n  NET.quiet--;\n}");
rep("function detonateNuke(x, z) {\n", 'function detonateNuke(x, z) {\n  if (!NET.fx("nk", x, z)) return;\n  NET.quiet++;\n');
rep("nukeSkyGlow = 0.22; slowMoT = 0.55;", "nukeSkyGlow = 0.22; slowMoT = NET.on ? 0 : 0.55;");
rep("player.vy = Math.max(player.vy, 6.0);\n  }\n}", "player.vy = Math.max(player.vy, 6.0);\n  }\n  NET.quiet--;\n}");
rep("function spawnBlackHole(x, y, z) {\n", 'function spawnBlackHole(x, y, z) {\n  if (!NET.fx("bh", x, y, z)) return;\n');
rep("  orbitals.push({ x: g[0], y: g[1], z: g[2], timer: 3.0, lastSec: 4 });", '  NET.fx("or", g[0], g[1], g[2]); orbitals.push({ x: g[0], y: g[1], z: g[2], timer: 3.0, lastSec: 4 });');
rep("detonateNuke(ob.x, ob.z); orbitals.splice(i, 1);", "if (!ob.ghost) { const was = NET.own; NET.own = true; detonateNuke(ob.x, ob.z); NET.own = was; } orbitals.splice(i, 1);");

// --- weapons: teammates see the shots ---
{ const n = (s.match(/projs\.push\((launch\(.*\))\);$/gm) || []).length; if (n !== 5) { console.error("Geschosse:", n); bad++; } s = s.replace(/projs\.push\((launch\(.*\))\);$/gm, "projs.push(NET.proj($1));"); }
rep("  volley(w, seed, spread, tight ? 1 : 0, V, [", "  NET.volley(w, seed, spread, tight ? 1 : 0, V);\n  volley(w, seed, spread, tight ? 1 : 0, V, [");
rep("  return settle(pr, mode, dir, d);\n}\nfunction settle", "  NET.gone(pr, mode, dir, d);\n  return settle(pr, mode, dir, d);\n}\nfunction settle");
rep("life: 0.55, seed: seed + s + 1 }));", "life: 0.55, seed: seed + s + 1, ghost: NET.ghost }));");
rep("    createLightningBolt(mx, my, mz, g[0], g[1], g[2], 0.24);", "    createLightningBolt(mx, my, mz, g[0], g[1], g[2], 0.24); NET.shot(5, g[0], g[1], g[2]);");
rep("    const hitSet = new Set([first]);", "    NET.shot(5, first.x, first.y + (first.kind === 2 ? 3.2 : 1.2), first.z);\n    const hitSet = new Set([first]);");
rep("  createLightningBolt(rm[0], rm[1], rm[2], ex, ey, ez, 0.25);", "  createLightningBolt(rm[0], rm[1], rm[2], ex, ey, ez, 0.25); NET.shot(7, ex, ey, ez);");

// --- damage: the host decides ---
rep("  const o = opts || {};\n  let dmg = rawDmg * (o.noUpgradeMul ? 1.0 : getDmgMul());", "  const o = opts || {}, net = NET.gate();\n  if (!net) return;\n  let dmg = rawDmg * (o.noUpgradeMul ? 1.0 : getDmgMul());\n  if (net === 2) NET.sendHit(d, dmg, isHead, kx, kz, hitX, hitY, hitZ, o);");
rep("  d.hp -= dmg;\n  d.hitFlash = 1.0;", "  if (net === 1) d.hp -= dmg;\n  d.hitFlash = 1.0;");
rep("  if (PROG.upg.pExp > 0 && !o.noPerk && !o.fromExplode && Math.random() < 0.42) {", "  if (net === 1 && (o.px || (PROG.upg.pExp > 0 && !o.noPerk && !o.fromExplode && Math.random() < 0.42))) {");
rep("  hitTimer = 0.16;\n  $(\"hitmark\")", "  if (!NET.src) {\n  hitTimer = 0.16;\n  $(\"hitmark\")");
rep("SFX.from({ x: hitX, z: hitZ }).hit(isHead); }\n", "SFX.from({ x: hitX, z: hitZ }).hit(isHead); }\n  }\n");
rep("hitX, hitY, hitZ, o, armorDeflect);\n", "hitX, hitY, hitZ, o, armorDeflect);\n  if (net === 2) return;\n  NET.tellHit(d, dmg, isHead, kx, kz, hitX, hitY, hitZ, o);\n");
rep("!d.cut[2] && !d.cut[3]) severPart(d, q, hb.dir[0] * 4, 2, hb.dir[2] * 4);", "!d.cut[2] && !d.cut[3]) { NET.cut(d, q, hb.dir[0] * 4, hb.dir[2] * 4); severPart(d, q, hb.dir[0] * 4, 2, hb.dir[2] * 4); }");
rep('  if (d.hp <= 0) {\n    d.state = "DEAD"; d.hp = 0;\n', '  if (d.hp <= 0) { NET.tellDeath(d, dmg, isHead, kx, kz, hitX, hitY, hitZ, o); dinoDown(d, dmg, isHead, kx, kz, hitX, hitY, hitZ, o, hb); }\n}\nfunction dinoDown(d, dmg, isHead, kx, kz, hitX, hitY, hitZ, o, hb) {\n  {\n    d.state = "DEAD"; d.hp = 0;\n');
rep("    if (Math.random() < (d.kind === 2 ? 1.0 : 0.30)) {", "    if (!NET.guest && Math.random() < (d.kind === 2 ? 1.0 : 0.30)) {");
rep("pickups.push({ x: px, y: Math.max(getHeight(px, pz), WATER_Y) + 0.75, z: pz, type: d.drop, active: true }); d.drop = null;", "pickups.push({ x: px, y: Math.max(getHeight(px, pz), WATER_Y) + 0.75, z: pz, type: d.drop, active: true }); d.drop = null; NET.dirty();");
rep('  if (state !== "PLAYING") return;\n  const dm = DIFFS', '  if (state !== "PLAYING" || NET.safe()) return;\n  const dm = DIFFS');
rep("  if (player.hp <= 0) endGame(false);", "  if (player.hp <= 0 && !NET.fall()) endGame(false);");

// --- animals and waves ---
rep("const waveScale = (1 + (wave - 1) * 0.12) * dm;", "const waveScale = (1 + (wave - 1) * 0.12) * dm * (1 + (NET.count() - 1) * (kind === 2 ? 0.7 : 0.25));");
rep("  dinos.push({\n    kind, x: rx, y, z: rz,", "  dinos.push({\n    id: NET.nid(), kind, x: rx, y, z: rz,");
within("function findSpawnSpot(", "function spawnWave(", t => inner(inner(t, "  for (let t = 0; t < 24; t++) {\n", "  const P = NET.any();\n  for (let t = 0; t < 24; t++) {\n"), "player.", "P.", 4));
rep("function spawnWave(num) {\n", "function spawnWave(num) {\n  if (NET.guest) return;\n");
rep("  // Startgruppe: Welle 1 beginnt mit genau 2 Raptoren", "  if (NET.count() > 1) { const more = ents.filter((k, i) => i % 5 < NET.count() - 1 && k !== 7); ents.push(...more); }\n  // Startgruppe: Welle 1 beginnt mit genau 2 Raptoren");
rep("  // Balanced scarce ammo + medkit drops per wave\n  for (let i = 0; i < 3; i++) {", '  if (NET.on) { NET.banner($("waveTitle").textContent, $("waveSub").textContent, 3.4); NET.dirty(); }\n  // Balanced scarce ammo + medkit drops per wave\n  for (let i = 0; i < 1 + 2 * NET.count(); i++) {');
rep('type: i === 0 ? "HP" : (i === 2 && wave >= 3', 'type: i % 3 === 0 ? "HP" : (i === 2 && wave >= 3');
rep("  initDestructibleWorld(mis.biome);\n", "  initDestructibleWorld(mis.biome);\n  NET.afterWorld();\n");
rep("  spawnWave(1);\n  updateEnvironment(0.001);\n  showBanner(mis.title, mis.intro, 4.4);\n  updateHUD();\n", "  spawnWave(1);\n  updateEnvironment(0.001);\n  showBanner(mis.title, mis.intro, 4.4);\n  updateHUD();\n  NET.started();\n");
rep("  misProg.done = true; spawnQueue.length = 0;\n", '  misProg.done = true; spawnQueue.length = 0; NET.ended("done");\n');
rep("function endGame(won) {\n", 'function endGame(won) {\n  NET.ended("end");\n');

// --- simulation step ---
rep("function stepGame(rawDt) {\n", "function stepGame(rawDt) {\n  NET.own = true;\n");
rep("  if (spawnQueue.length) {\n", "  if (spawnQueue.length && !NET.guest) {\n");
rep("  const ml = Math.hypot(mx, mz); if (ml > 1.0)", "  if (player.down) { mx = 0; mz = 0; keys.Space = false; TOUCH.jumpQueued = false; }\n  const ml = Math.hypot(mx, mz); if (ml > 1.0)");
rep("  const manualFireHeld = mouseDown || TOUCH.fireDown;", "  const manualFireHeld = (mouseDown || TOUCH.fireDown) && !player.down;");
rep("GFX.autoFire && buildMode < 0 && player.reloadTimer <= 0;", "GFX.autoFire && buildMode < 0 && player.reloadTimer <= 0 && !player.down;");
rep('function handlePrimaryFireDown() {\n  if (state !== "PLAYING") return;', 'function handlePrimaryFireDown() {\n  if (state !== "PLAYING" || player.down) return;');
rep("const aimEye = () => player.y + 1.72 +", "const aimEye = () => player.y + (player.down ? 0.62 : 1.72) +");
rep("  // -- Deployables Simulation (Auto-Turret, Barricade, Shock-Mine!) --\n", "  // From here to the projectiles the world acts, not this player: on a guest it only looks that way\n  NET.own = false;\n  // -- Deployables Simulation (Auto-Turret, Barricade, Shock-Mine!) --\n");
rep("      if (dp.armedT <= 0) {\n", "      if (dp.armedT <= 0 && !NET.guest) {\n");
rep('          SFX.from(dp).lightning(); SFX.from(dp).explosion(false);\n          spawnShockwave(dp.x, dp.y, dp.z, 11.5, 32, 14, false);\n          spawnBurst(dp.x, dp.y + 0.6, dp.z, 26, "spark", 11);\n          spawnDecal(dp.x, dp.z, 4.0, "scorch", 36);\n', '          mineBlast(dp); NET.fx("mx", dp.x, dp.y, dp.z, dinos.filter(d => d.state !== "DEAD" && Math.hypot(d.x - dp.x, d.z - dp.z) < 10.5).map(d => [Math.round(d.x * 10) / 10, Math.round(d.y * 10) / 10 + 1.3, Math.round(d.z * 10) / 10])); NET.dirty();\n          spawnShockwave(dp.x, dp.y, dp.z, 11.5, 32, 14, false);\n');
rep("function resolveWorldColliders(ent, radius, isPlayer) {\n", `function mineBlast(m) {
  SFX.from(m).lightning(); SFX.from(m).explosion(false);
  spawnBurst(m.x, m.y + 0.6, m.z, 26, "spark", 11);
  spawnDecal(m.x, m.z, 4.0, "scorch", 36);
}
function takeCache(sc) {
  sc.active = false; misProg.caches++;
  gainRewards(55, 65); SFX.pickup();
  showMsg(\`VORRATSKISTE GESAMMELT! (\${misProg.caches}/3) +65 ₡\`, 2.0);
  updateHUD();
}
function takePickup(type) {
  SFX.pickup();
  if (type === "HP") { player.hp = Math.min(player.maxHp, player.hp + 40); healFlash = 0.6; showMsg("+40 LEBEN", 1.4); }
  else if (type === "AMMO") { const add = [8, 8, 75, 4, 65, 16, 1, 5, 0, 0, 6, 48]; for (let k = 0; k < WEAPONS.length; k++) WEAPONS[k].res += add[k]; showMsg("+MUNITION FÜR ALLE WAFFEN!", 1.5); }
  else { WEAPONS[8].res += 1; WEAPONS[9].res += 1; WEAPONS[6].res += 1; showMsg("+1 NUKE, +1 ORBITAL, +1 VOID!", 2.0); }
  updateHUD();
}
function resolveWorldColliders(ent, radius, isPlayer) {
`);
within("  for (const sc of supplyCaches) {\n    if (!sc.active) continue;\n    if (Math.hypot(sc.x - player.x", "  while (pickups.length > 28) pickups.shift();", () => `  if (!NET.guest) {
    supplyCaches.forEach((sc, i) => { if (sc.active && NET.toucher(sc, 2.6)) { takeCache(sc); NET.fx("cg", i); } });
    for (let i = pickups.length - 1; i >= 0; i--) {
      const p = pickups[i], by = p.active ? NET.toucher(p, 2.3, p.type === "HP") : null;
      if (by === player) takePickup(p.type); else if (by) NET.give(by, p.type);
      if (by || !p.active) { pickups.splice(i, 1); NET.dirty(); }
    }
  }
`);
within("  if (ENV.weather === \"STORM\") {\n    stormStrikeCD", "  for (let i = stormStrikes.length - 1;", t => {
  t = inner(t, 'if (ENV.weather === "STORM") {', 'if (ENV.weather === "STORM" && !NET.guest) {');
  t = inner(t, "clamp(player.x +", "clamp(NP.x +"); t = inner(t, "clamp(player.z +", "clamp(NP.z +"); t = inner(t, "      const a = Math.random() * 6.28, rad", "      const NP = NET.any(), a = Math.random() * 6.28, rad");
  return inner(t, "      stormStrikes.push(", '      NET.fx("ss", sx, Math.max(getHeight(sx, sz), WATER_Y), sz);\n      stormStrikes.push('); });
rep("    misProg.genTimer = Math.max(0, misProg.genTimer - rawDt);\n    if (generator.hp <= 0) {", "    misProg.genTimer = Math.max(0, misProg.genTimer - rawDt);\n    if (generator.hp <= 0 && !NET.guest) {");
rep("    if (misProg.genTimer <= 0) { completeMission(); return; }", "    if (misProg.genTimer <= 0 && !NET.guest) { completeMission(); return; }");

// own projectiles: hits count. Ghosts of teammates fly the same way, their shooter tells where they end (NET.gone)
rep("  for (let i = projs.length - 1; i >= 0; i--) {\n    const pr = projs[i];\n", "  NET.own = true;\n  for (let i = projs.length - 1; i >= 0; i--) {\n    const pr = projs[i];\n    NET.ghost = !!pr.ghost;\n");
rep("  // -- Enemy Spit Projectiles (Spitter Acid Globs!) --\n", "  NET.ghost = false;\n  // -- Enemy Spit Projectiles (Spitter Acid Globs!) --\n");
rep("  // -- Black Holes --\n  for (let i = blackHoles.length - 1;", "  NET.own = false;\n  // -- Black Holes --\n  for (let i = blackHoles.length - 1;");

// --- animal behaviour: nearest player instead of the only one ---
within("    d.atkCD = Math.max(0, d.atkCD - dt);\n    d.atkAnim", "  stepBodies(dt, rawDt);\n  // Prune", t => {
  t = "    if (NET.guest) { NET.follow(d, dt); continue; }\n    const P = NET.pick(d);\n" + t;
  t = inner(t, "if (distRealP < 26) hurtPlayer(12, d.x, d.z, 1.45);", "NET.area(d.x, d.z, 26, 12, 1.45);");
  t = inner(t, "if (distRealP < 14 && player.onGround) { hurtPlayer(24, d.x, d.z, 0.4); player.vy = 7.5; player.onGround = false; }", "NET.area(d.x, d.z, 14, 24, 0.4, 7.5);");
  t = inner(t, "SFX.from(d).roar(distRealP, 3); hurtPlayer(12, d.x, d.z, 0);", 'SFX.from(d).roar(distEar, 3); NET.sound(d, "roar", 3); NET.hurt(P, 12, d.x, d.z, 0);');
  t = inner(t, `        hurtPlayer(dmgTable[d.kind] || 12, d.x, d.z, d.kind === 7 ? 0.55 : 0);
        addShake(isRex ? 0.78 : (d.kind === 7 ? 0.52 : 0.28));
        player.vx += (dxP / distP) * (isRex ? 11 : (d.kind === 7 ? 13 : 5.5));
        player.vz += (dzP / distP) * (isRex ? 11 : (d.kind === 7 ? 13 : 5.5));
`, `        const kick = isRex ? 11 : (d.kind === 7 ? 13 : 5.5);
        NET.hurt(P, dmgTable[d.kind] || 12, d.x, d.z, d.kind === 7 ? 0.55 : 0, (dxP / distP) * kick, (dzP / distP) * kick);
        if (P === player) addShake(isRex ? 0.78 : (d.kind === 7 ? 0.52 : 0.28));
`);
  t = inner(t, "    const distRealP = Math.hypot(player.x - d.x, player.z - d.z) || 0.001;\n", "    const distRealP = Math.hypot(P.x - d.x, P.z - d.z) || 0.001, distEar = Math.hypot(LP.x - d.x, LP.z - d.z);\n");
  t = t.replace(/SFX\.from\(d\)\.(roar|stomp|acidSpit)\(([^;]*?)\);/g, (m, fn, a) => m.includes("distEar") ? m : `{ SFX.from(d).${fn}(${a.replace("distRealP", "distEar")}); NET.sound(d, "${fn}"${fn === "roar" ? ", " + a.split(",").pop().trim() : ""}); }`);
  t = inner(t, "addShake(0.38, distRealP)", "addShake(0.38, distEar)"); t = inner(t, "addShake(0.45, distRealP)", "addShake(0.45, distEar)");
  t = t.replace(/\bplayer\.(x|y|z)\b/g, "P.$1").replace(/\bLP\./g, "player.");
  t = inner(t, 'VOLLE KRAFT!", 3.0);', 'VOLLE KRAFT!", 3.0); NET.banner(`T-REX PHASE ${d.bossPhase} / 3!`, "", 3);');
  return inner(t, "        enemyProjs.push({\n", '        NET.fx("ep", d.x, d.y + 1.85, d.z, d.x, d.z, (dxP / distP) * sp, ((tgtY + 1.3 - (d.y + 1.85)) / Math.max(0.2, flightT)) + 0.5 * 9.5 * flightT, (dzP / distP) * sp);\n        enemyProjs.push({\n'); });
rep('  $("bossTelegraph").textContent = bossTelegraphTxt;', '  $("bossTelegraph").textContent = NET.guest ? NET.telegraph() : bossTelegraphTxt;');
rep("  if (!misProg.done) {\n    if (curMissionIdx === 0", "  if (!misProg.done && !NET.guest) {\n    if (curMissionIdx === 0");
rep("  if (aliveCnt === 0 && spawnQueue.length === 0) {\n", "  if (aliveCnt === 0 && spawnQueue.length === 0 && !NET.guest) {\n");
rep("      showMsg(`WELLE ${wave} GESCHAFFT!", "      NET.fx(\"rw\", 60 + wave * 15, 70 + wave * 20, `WELLE ${wave} GESCHAFFT! [B] FÜR UPGRADES`);\n      showMsg(`WELLE ${wave} GESCHAFFT!");
rep("  // -- Airborne Leaves, Volcanic Ash/Embers & Slanted Rain Streaks --\n", "  NET.own = true;\n  // -- Airborne Leaves, Volcanic Ash/Embers & Slanted Rain Streaks --\n");

// --- building ---
rep("  deployables.push({\n    type, x: buildPreview.x,", '  if (NET.guest) NET.askBuild(type, buildPreview.x, buildPreview.z, buildPreview.yaw);\n  else deployables.push({\n    type, x: buildPreview.x,');
rep("function placeDeployable(forceType) {\n", "function placeDeployable(forceType) {\n  if (player.down) return false;\n");
rep("  if (deployables.length > 14) deployables.shift();\n", "  if (NET.on) NET.trim(0); else if (deployables.length > 14) deployables.shift();\n");
rep("  SFX.setFlame(flaming);\n", "  SFX.setFlame(flaming); NET.flaming = flaming;\n");
rep("  SFX.deploy();\n", "  SFX.deploy(); NET.dirty();\n");

// --- drawing ---
rep("    // Pickups, Supply Caches & Flying Projectiles (controlled glow, no washed-out neon!)\n", `    // Teammates
    if (NET.on) {
      gl.uniform1f(wU.uUseTex, 0); gl.uniform1f(wU.uUseNorm, 0); gl.uniform1f(wU.uEmissive, 0.04); gl.uniform1f(wU.uRough, 0.72); gl.uniform1f(wU.uMetal, 0.0); gl.uniform3f(wU.uTint, 1, 1, 1);
      NET.drawMates((m, M) => { gl.uniformMatrix4fv(wU.uModel, false, M); bindMesh(m); gl.drawArrays(gl.TRIANGLES, 0, m.count); });
      gl.uniform1f(wU.uMetal, 0.68);
    }

    // Pickups, Supply Caches & Flying Projectiles (controlled glow, no washed-out neon!)
`);
rep("      const m = dp.type === 0 ? turretBaseMesh : (dp.type === 1 ? barricadeMesh : mineMesh);\n      gl.bindBuffer", "      const m = dp.type === 0 ? turretBaseMesh : (dp.type === 1 ? barricadeMesh : mineMesh);\n      gl.bindBuffer");
within("    for (const dp of deployables) {\n      if (!dp.active) continue;\n      M4.trsY(modelM, dp.x, dp.y, dp.z, dp.yaw, 1, 1, 1);\n      gl.uniformMatrix4fv(shWU.uModel", "        gl.drawArrays(gl.TRIANGLES, 0, turretHeadMesh.count);\n", t => "    NET.drawMates((m, M) => { gl.uniformMatrix4fv(shWU.uModel, false, M); gl.bindBuffer(gl.ARRAY_BUFFER, m.buf); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, m.stride, 0); gl.drawArrays(gl.TRIANGLES, 0, m.count); });\n" + t);
rep('  c.fillStyle = "#a2ffe4"; c.beginPath(); c.arc(R, R, 3.2,', '  NET.radar(c, toR, R, scale);\n  c.fillStyle = "#a2ffe4"; c.beginPath(); c.arc(R, R, 3.2,');

// --- screens ---
rep('  $("gfxScr").classList.toggle("hidden", next !== "GFX");\n', '  $("gfxScr").classList.toggle("hidden", next !== "GFX");\n  $("mpScr").classList.toggle("hidden", next !== "LOBBY");\n');
rep('if (e.code === "KeyR" && state === "PAUSED") {', 'if (e.code === "KeyR" && state === "PAUSED" && !NET.on) {');
rep('if (e.code === "KeyR" && (state === "WIN"', 'if (e.code === "KeyR" && !NET.on && (state === "WIN"');
rep('$("btnPlay").addEventListener("click", () => startPlayFromUI(curMissionIdx));\n', '$("btnPlay").addEventListener("click", () => startPlayFromUI(curMissionIdx));\n$("btnPauseStart").addEventListener("click", () => NET.leave());\nNET.initUI();\n');

// --- loop ---
rep("  const activeSim = state === \"PLAYING\" && !TOUCH.orientPaused && !TOUCH.tutOpen && !STUDIO.on;\n  if (activeSim) {\n    stepGame(TOUCH.wheelOpen && !(typeof NET !== \"undefined\" && NET.on) ? dt * 0.1 : dt);\n", "  const activeSim = NET.simulating() || (state === \"PLAYING\" && !NET.on && !TOUCH.orientPaused && !TOUCH.tutOpen && !STUDIO.on);\n  if (activeSim) {\n    if (!NET.on) stepGame(TOUCH.wheelOpen ? dt * 0.1 : dt);\n    else { const n = Math.ceil(dt / 0.05 - 0.001); stepGame(dt / n); for (let i = 1; i < n && NET.simulating(); i++) stepGame(dt / n); }\n");
// a slow computer must not slow down the world for the others
rep("const dt = clamp(rawElapsed, 0.001, 0.05);", "const dt = clamp(rawElapsed, 0.001, NET.on ? 0.25 : 0.05);");
rep("\nrequestAnimationFrame(loop);\n$(\"boot\").remove();\n", `
NET.beat(now => {
  const dt = clamp((now - lastT) / 1000, 0.001, 0.25); lastT = now; time += dt; updateEnvironment(dt);
  for (let n = Math.ceil(dt / 0.05), i = 0; i < n && NET.simulating(); i++) stepGame(dt / n);
  NET.tick(dt);
});
requestAnimationFrame(loop);
$("boot").remove();
`);
rep("    }\n  }\n  // menus and pause: a quarter of the frames", "    }\n  }\n  NET.tick(dt);\n  // menus and pause: a quarter of the frames");
rep("window.TK = {\n", "window.TK = {\n  net: () => NET.test(),\n");
// --- versus: own weapons hit the other players as well ---
within("function aimHit(", "// Phones: where to send an arrow", t => inner(t, "of dinos)", "of NET.foes())"));
within("function explode(", "\n}\n", t => inner(t, "of dinos)", "of NET.foes())"));
rep("  let vaped = 0;\n", "  NET.nukeMates(x, z);\n  let vaped = 0;\n");
rep("function getDmgMul() { return 1 + PROG.upg.dmg * 0.15; }", "function getDmgMul() { return NET.mul(); }");
rep("    const dp = deployables[i];\n    dp.life -= rawDt;\n", "    const dp = deployables[i]; NET.mulNow = dp.mul || 0;\n    dp.life -= rawDt;\n");
rep("  // -- Supply Caches (Mission 1) & Pickups --\n", "  NET.mulNow = 0;\n  // -- Supply Caches (Mission 1) & Pickups --\n");
rep("const bh = blackHoles[i]; bh.age += dt;", "const bh = blackHoles[i]; NET.mulNow = bh.mul || 0; bh.age += dt;");
rep("  // -- Physical Shockwaves --\n", "  NET.mulNow = 0;\n  // -- Physical Shockwaves --\n");
rep("const fz = fireZones[i]; fz.life -= rawDt;", "const fz = fireZones[i]; NET.mulNow = fz.mul || 0; fz.life -= rawDt;");
rep("    if (fz.life <= 0) fireZones.splice(i, 1);\n  }\n", "    if (fz.life <= 0) fireZones.splice(i, 1);\n  }\n  NET.mulNow = 0;\n");
rep("function fireCurrentWeapon(fromHook) {\n", "function fireCurrentWeapon(fromHook) {\n  if (player.down) return;\n");
rep('(player.hp < player.maxHp * 0.55 ? "HP" : "AMMO")', '(NET.low() ? "HP" : "AMMO")');
rep('  if (e.code === "KeyF") { showFps', '  if (e.target && (e.target.tagName === "SELECT" || (e.target.tagName === "INPUT" && !/^(range|checkbox)$/.test(e.target.type)))) return;\n  if (e.code === "KeyF") { showFps');
rep('won ? "SIEG — KAMPAGNE GEMEISTERT!" : "DU WURDEST GEJAGT"', 'won ? "SIEG — KAMPAGNE GEMEISTERT!" : NET.on ? "IHR WURDET GEJAGT" : "DU WURDEST GEJAGT"');
rep("function setScreen(next) {\n", "function setScreen(next) {\n  if (next === \"LOBBY\" && document.pointerLockElement === canvas && document.exitPointerLock) document.exitPointerLock();\n");
// versus: bought upgrades and levels count for nobody
rep("function getMagMul() { return 1 +", "function getMagMul() { return NET.vs ? 1 : 1 +");
rep("function getRofMul() { return 1 /", "function getRofMul() { return NET.vs ? 1 : 1 /");
rep("function getRelMul() { return 1 /", "function getRelMul() { return NET.vs ? 1 : 1 /");
rep("const newMax = 100 +", "const newMax = NET.vs ? 100 : 100 +");
// more hunters: animals follow each other faster, more of them at the start
rep("  const gapBase = Math.max(3.6, 8.5 - wave * 0.35);", "  const crew = NET.vs ? 1 : 1 + 0.5 * (NET.count() - 1), gapBase = Math.max(3.6, 8.5 - wave * 0.35) / crew;");
rep("    tAcc += gapBase + Math.random() * 3.0;", "    tAcc += gapBase + Math.random() * 3.0 / crew;");
rep("Math.min(4, 1 + Math.ceil(wave * 0.6) + curMissionIdx);", "Math.min(4, 1 + Math.ceil(wave * 0.6) + curMissionIdx) + (NET.vs ? 0 : NET.count() - 1);");
rep("    const px = clamp(player.x + Math.cos(a) * rad, -86, 86);\n    const pz = clamp(player.z + Math.sin(a) * rad, -86, 86);", "    const P = NET.any(), px = clamp(P.x + Math.cos(a) * rad, -86, 86);\n    const pz = clamp(P.z + Math.sin(a) * rad, -86, 86);");
within("function fireShotgun(", "function fireCurrentWeapon(", t => inner(t, "of dinos)", "of NET.foes())", 4));
within("function touch(pr,", "function bounceShot(", t => inner(t, "of dinos)", "of NET.foes())"));
rep("function dinoRay(d, ox, oy, oz, dir, maxT, grow) {\n", "function dinoRay(d, ox, oy, oz, dir, maxT, grow) {\n  if (d.mate) return NET.rayMate(d, ox, oy, oz, dir, maxT);\n");
rep("  const o = opts || {}, net = NET.gate();", "  if (d.mate) { NET.hitMate(d, rawDmg, isHead, hitX, hitY, hitZ); return; }\n  const o = opts || {}, net = NET.gate();");
rep('if (state !== "PLAYING" || NET.safe()) return;\n  const dm = DIFFS', 'if ((state !== "PLAYING" && !NET.raw && !NET.exposed()) || (!NET.raw && NET.shielded()) || NET.safe()) return;\n  const dm = NET.raw ? 1 : DIFFS');
rep("function completeMission() {\n  if (misProg.done) return;", "function completeMission() {\n  if (misProg.done || NET.vs) return;");
rep("generator.hp <= 0 && !NET.guest", "generator.hp <= 0 && !NET.guest && !NET.vs"); rep("misProg.genTimer <= 0 && !NET.guest", "misProg.genTimer <= 0 && !NET.guest && !NET.vs");
rep("  if (!misProg.done && !NET.guest) {", "  if (!misProg.done && !NET.guest && !NET.vs) {");
rep("const isBossWave = (wave % 5 === 0) || (curMissionIdx === 3 && wave === 1);", "const isBossWave = !NET.vs && ((wave % 5 === 0) || (curMissionIdx === 3 && wave === 1));");
rep("  // Startgruppe: Welle 1 beginnt mit genau 2 Raptoren", "  if (NET.vs) ents.sort(() => Math.random() - 0.5).splice(8);\n  // Startgruppe: Welle 1 beginnt mit genau 2 Raptoren");
rep('$("objTxt").textContent = GFX.touchUI ?', '$("objTxt").textContent = NET.vs ? NET.score() : GFX.touchUI ?');
rep('    <button class="btn sec" id="btnAgain">Neustart</button>\n', '    <button class="btn sec" id="btnAgain">Neustart</button>\n    <button class="btn sec mpToRoom">Zum Raum</button>\n');
rep('    <button class="btn sec" id="btnResReplay">', '    <button class="btn sec mpToRoom">Zum Raum</button>\n    <button class="btn sec" id="btnResReplay">');

// --- herds: the host runs them, they answer to whoever is close or shot at them ---
rep("function spawnHerds() {\n  herds = []; herdMsgT = -99; const token = ++herdToken;\n", "function spawnHerds() {\n  herds = []; herdMsgT = -99; const token = ++herdToken;\n  if (NET.guest) { for (const [kind] of HERDS[curMissionIdx]) needGiant(kind, () => {}); return; }\n");
within("function provoke(", "const call = (d, kind)", t => {
  t = inner(t, "  const g = groupOf(d), dead", "  const by = NET.shooter(), g = groupOf(d), dead");
  t = inner(t, "scare(d, player, 4)", "scare(d, by, 4)"); t = inner(t, "scare(p, player, 8", "scare(p, by, 8"); t = inner(t, "player.x - d.x, player.z - d.z", "by.x - d.x, by.z - d.z");
  return inner(t, "p.foe = null; p.selfDef = false;", "p.foe = null; p.hunt = by; p.selfDef = false;"); });
rep("const call = (d, kind) => { d.roarNow = 1;", 'const call = (d, kind) => { d.roarNow = 1; NET.sound(d, "roar", kind);');
within("function stepGiant(", "\n}\n", t => {
  t = inner(t, "function stepGiant(d, dt, rawDt, slow, dist) {\n", "function giantPosts(d) {\n  const S = d.scale, big = d.kind === 9, nx = Math.sin(d.yaw), nz = Math.cos(d.yaw); if (player.y >= d.y + S * 0.8) return;\n@POSTS@}\nfunction stepGiant(d, dt, rawDt, slow, dist) {\n  const P0 = NET.hunted(d), ear = Math.hypot(LP.x - d.x, LP.z - d.z); dist = Math.hypot(player.x - d.x, player.z - d.z);\n");
  const a = t.indexOf("    const posts = big"), b = t.indexOf("  }\n  resolveWorldColliders(d,", a); if (a < 0 || b < 0) { console.error("Abschnitt fehlt: posts"); bad++; return t; }
  const posts = t.slice(a, b); t = t.slice(0, a) + "    giantPosts(d);\n" + t.slice(b);
  t = inner(t, "  } else if (low) {\n", "  } else {\n");
  t = t.replace(/state === "PLAYING"/g, '(NET.on || state === "PLAYING")').replace(/SFX\.from\(d\)\.(roar|stomp)\(dist/g, "SFX.from(d).$1(ear").replace(/addShake\(([\d.]+), dist\)/g, "addShake($1, ear)");
  t = inner(t, "SFX.from(d).roar(ear, d.kind); d.roarNow = 1;", 'SFX.from(d).roar(ear, d.kind); NET.sound(d, "roar", d.kind); d.roarNow = 1;');
  t = inner(t, "d.stuckT = 0; SFX.from(d).stomp(ear);", 'd.stuckT = 0; SFX.from(d).stomp(ear); NET.sound(d, "stomp");');
  t = inner(t, "clamp(1 - dist / 34, 0, 1)", "clamp(1 - ear / 34, 0, 1)");
  t = inner(t, "hurtPlayer(d.foe ? 15 : big ? 30 : 42, d.x, d.z, d.foe ? 0 : 0.35); addShake(0.9); const e = dist || 1; player.vx += nx * 12 + px / e * 5; player.vz += nz * 12 + pz / e * 5; player.vy = Math.max(player.vy, 6); player.onGround = false;",
    "{ const e = dist || 1; NET.hurt(P0, d.foe ? 15 : big ? 30 : 42, d.x, d.z, d.foe ? 0 : 0.35, nx * 12 + (P0.x - d.x) / e * 5, nz * 12 + (P0.z - d.z) / e * 5, 6); if (P0 === LP) addShake(0.9); }");
  const own = t.indexOf("function stepGiant("); t = t.slice(0, own) + t.slice(own).replace(/\bplayer\b(?!:)/g, "P0");
  return t.replace(/\bLP\b/g, "player").replace("@POSTS@", () => posts.replace(/^  /gm, "")); });
rep("if (NET.guest) { NET.follow(d, dt); continue; }", "if (NET.guest) { NET.follow(d, dt); if (d.kind >= 8) giantPosts(d); continue; }");

if (bad) { console.error(bad + " Stelle(n) passen nicht. Nichts geschrieben."); process.exit(1); }
fs.writeFileSync(outp || inp, s); console.log("ok", s.length);
