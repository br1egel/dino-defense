// node tools/jagd/apply.js <index.html mit Herden und Mehrspieler> <Ziel>: Richtung, Anlauf und Ankündigung der Angreifer
const fs = require('fs'), [,, src, out] = process.argv; let s = fs.readFileSync(src, 'utf8').replace(/\r\n/g, '\n');
const rep = (a, b, cnt = 1) => { const n = s.split(a).length - 1; if (n !== cnt) { console.error('Stelle gefunden:', n, 'erwartet:', cnt, '|', a.slice(0, 100)); process.exitCode = 1; return; } s = s.split(a).join(b); };
const cut = (from, to, text) => { const i = s.indexOf(from), j = s.indexOf(to, i); if (i < 0 || j < 0) { console.error('Abschnitt fehlt:', from); process.exitCode = 1; return; } s = s.slice(0, i) + text + s.slice(j); };

// --- where they appear: chosen when the animal comes, not when the wave starts ---
cut("function findSpawnSpot(", "function spawnWave(", fs.readFileSync(__dirname + '/jagd.js', 'utf8'));
rep("    const k = ents[i];\n    if (k === 3) { const a = Math.random() * 6.28; spawnDino(3, Math.cos(a) * 58, Math.sin(a) * 58); }\n    else { const [rx, rz] = findSpawnSpot(72, 100); spawnDino(k, rx, rz); }\n", "    spawnHunter(ents[i], 72, 100);\n");
cut("    let rx, rz;\n    if (k === 4)", "  }\n\n  if (isBossWave)", "    spawnQueue.push({ at: runTime + tAcc, kind: k });\n");
rep("spawnDino(q.kind, q.x, q.z);", "spawnHunter(q.kind, q.near, q.far);");
// reinforcements of the T-Rex come running instead of popping up beside it
cut("          const a = (m / 4) * 6.28;\n", "        }\n      }\n      if (d.telegraphT > 0)", "          spawnQueue.push({ at: runTime + 0.4 + m * 0.6, kind: m === 0 ? 1 : (m % 2 === 0 ? 0 : 4), near: 36, far: 62 });\n");
cut("for (let m = 0; m < 3; m++) { const a = Math.random()*6.28; spawnDino(", "\n          }\n          d.telegraphKind", "for (let m = 0; m < 3; m++) spawnQueue.push({ at: runTime + 0.4 + m * 0.6, kind: m === 0 ? 0 : 4, near: 36, far: 62 });");

// --- how they come closer ---
rep("    // -- Kind 3: Aerial Pteranodon --\n", "    d.ready = true; const arc = !tgtObj && approach(d, P, distRealP, dt, d.kind === 3 ? d.diving : d.kind === 5 && d.specialCD <= 0);\n    // -- Kind 3: Aerial Pteranodon --\n");
rep("      if (d.diveT <= 0) { d.diving = !d.diving;", "      if (d.diveT <= 0 && !d.diving && !tgtObj && Math.abs(viewSide(P, d.x, d.z)) > SEEN && (d.holdT = (d.holdT || 0) + 0.4) < 4) d.diveT = 0.4; // dives where it can be seen, if it gets the chance\n      if (d.diveT <= 0) { d.holdT = 0; d.diving = !d.diving;");
rep("Math.abs(d.y - (P.y + 1.5)) < 2.4 && d.atkCD <= 0)", "Math.abs(d.y - (P.y + 1.5)) < 2.4 && d.atkCD <= 0 && d.ready)");
rep("      else if (distP < 23) { dirX = -dzP / distP * d.flankSign; dirZ = dxP / distP * d.flankSign; }\n      if (d.specialCD <= 0 &&", "      else if (distP < 23) { const sd = d.side || d.flankSign; dirX = -dzP / distP * sd; dirZ = dxP / distP * sd; }\n      if (d.specialCD <= 0 && d.ready &&");
rep("if (!d.leaping && !d.react && d.specialCD <= 0 &&", "if (!d.leaping && !d.react && d.ready && d.specialCD <= 0 &&");
rep("      const flank = 0.34 * d.flankSign;\n", "      const flank = 0.34 * (d.side || d.flankSign);\n");
rep("    const dl = Math.hypot(dirX, dirZ) || 1;\n    const baseSpds", "    if (arc) { const k = clamp((distP - 13) / 14, -0.5, 1); dirX = (-dzP * d.side + dxP * k) / distP; dirZ = (dxP * d.side + dzP * k) / distP; } // out of sight: around the player into view\n\n    const dl = Math.hypot(dirX, dirZ) || 1;\n    const baseSpds");
rep("if (distP < atkR && d.atkCD <= 0 &&", "if (distP < atkR && d.ready && d.atkCD <= 0 &&");

rep("* farMul * (1 - 0.72 * d.lame);", "* farMul * (d.rushT > runTime ? 1.25 : 1) * (1 - 0.72 * d.lame);");

// --- marks ---
rep('<div id="dmgDirArc"></div>', '<div id="dmgDirArc"></div><div class="huntMark" id="hunt0"></div><div class="huntMark" id="hunt1"></div><div class="huntMark" id="hunt2"></div>');
rep("#dmgDirArc{", ".huntMark{position:absolute;inset:-24px;opacity:0}\n.huntMark::before{content:\"\";position:absolute;left:50%;top:0;margin-left:-18px;border:18px solid transparent;border-top:0;border-bottom:15px solid #ffb43c;filter:drop-shadow(0 0 3px rgba(0,0,0,.85))}\n#dmgDirArc{");
rep("  // Directional Damage Indicator rotation relative to player yaw\n", "  huntHud();\n  // Directional Damage Indicator rotation relative to player yaw\n");
// --- supplies ---
cut("  for (let i = 0; i < 1 + 2 * NET.count(); i++) {", "  updateHUD();", "  layWaveSupplies();\n");
rep("    const px = Math.cos(a) * rad, pz = Math.sin(a) * rad;\n    pickups.push({ x: px, y: Math.max(getHeight(px, pz), WATER_Y) + 0.75, z: pz, type: i % 3 === 0 ? \"HP\" : (i === 9 ? \"NUKE\" : \"AMMO\"), active: true });", "    layPickup(i % 3 === 0 ? \"HP\" : (i === 9 ? \"NUKE\" : \"AMMO\"), { x: Math.cos(a) * rad, z: Math.sin(a) * rad }, 0, 6);");
rep("    if (!NET.guest && Math.random() < (d.kind === 2 ? 1.0 : 0.30)) {\n      d.drop = d.kind === 2 ? \"NUKE\" : (NET.low() ? \"HP\" : \"AMMO\");\n    }\n", "    if (!NET.guest && d.kind < 8) d.drop = dropOf(d);\n    else if (!NET.guest && Math.random() < 0.30) d.drop = NET.low() ? \"HP\" : \"AMMO\";\n");
rep("  while (pickups.length > 28) pickups.shift();", "  while (pickups.length > 28) pickups.splice(Math.max(0, pickups.findIndex(p => p.type !== \"HP\")), 1);");
// radar: medkits are crosses, and the closest one shows at the rim when it is needed
rep("    if (Math.hypot(rx - R, ry - R) > 56) continue;\n    c.fillStyle = p.type === \"HP\"", "    if (p.type === \"HP\") { const l = Math.hypot(p.x - player.x, p.z - player.z); if (!kit || l < kit.l) kit = { l, x: rx - R, y: ry - R }; if (Math.hypot(rx - R, ry - R) < 56) cross(rx, ry, 3.5); continue; }\n    if (Math.hypot(rx - R, ry - R) > 56) continue;\n    c.fillStyle = p.type === \"HP\"");
rep("  for (const p of pickups) {\n    if (!p.active) continue;\n    const [lx, lz] = toR(", "  let kit = null; const cross = (x, y, r) => { c.fillStyle = \"#062012\"; c.fillRect(x - r - 1, y - 2.2, 2 * r + 2, 4.4); c.fillRect(x - 2.2, y - r - 1, 4.4, 2 * r + 2); c.fillStyle = \"#4df58d\"; c.fillRect(x - r, y - 1.2, 2 * r, 2.4); c.fillRect(x - 1.2, y - r, 2.4, 2 * r); };\n  for (const p of pickups) {\n    if (!p.active) continue;\n    const [lx, lz] = toR(");
rep("  NET.radar(c, toR, R, scale);\n", "  if (kit && player.hp < player.maxHp * 0.55) { const l = Math.hypot(kit.x, kit.y), k = l > 53 ? 53 / l : 1; cross(R + kit.x * k, R + kit.y * k, 4.2 + Math.sin(time * 6) * 0.8); }\n  NET.radar(c, toR, R, scale);\n");
if (!process.exitCode) { fs.writeFileSync(out, s); console.log('ok', s.length); }
