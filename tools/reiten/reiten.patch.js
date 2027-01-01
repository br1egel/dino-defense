// What riding changes in the page (rep) and in page and multiplayer client together (net)
// ---- code, kind 17 ----
rep("function stepGame(rawDt) {\n", f('reiten.js') + "function stepGame(rawDt) {\n");
rep(`for (const k in WILD) WILD[k].props.metal = 0;`, `WILD[17] = { file: "flugsaurier", mesh: () => pteroMesh, hp: 380, scale: [1, 0], pay: [0, 0, 0], dot: 4, body: 1, kick: 0.3, wide: 0.3, bite: [0, 1], snd: { n: "ptero", g: 0.8, r: 0.62, ref: 20, w: 0.5, gap: 0.5, v: 0.05 }, ball: [0.5, 1.5, 0.15, 1.4, 0.3], props: { hipX: 0, hipY: 0, neckY: 0, neckZ: 0, rough: 0.60, rim: [1.1,0.85,0.60] }, rest: [[0,1.4,0.4],[0,1.4,-0.4],0.3,1.4,[0,1.6,0]], rad: [0.2,0.2,0.1,0.1] };
for (const k in WILD) WILD[k].props.metal = 0;`);
rep("if (k > 14 && giantMesh[14] && giantMesh[14].skin) k = 14;", "if (k > 14 && k < 17 && giantMesh[14] && giantMesh[14].skin) k = 14;");
rep("  if (kind > 14) kind = 14;", "  if (kind > 14 && kind < 17) kind = 14;");
rep("if (m) { buildHull(m.rig, kind); giantMesh[kind] = m; }", "if (m) { if (kind !== 17) buildHull(m.rig, kind); giantMesh[kind] = m; }");
rep("  if (WILD[d.kind]) return Object.assign(d.dp ||", "  if (d.kind === 17) return d.own ? d.dp : Object.assign(d.dp || (d.dp = Object.assign({ tint: [1,1,1] }, WILD[17].props)), { mesh: flyMesh() });\n  if (WILD[d.kind]) return Object.assign(d.dp ||");
rep("  if (d.kind > 13) return warPose(d, dt, K);", "  if (d.kind === 17) return flyPose(d, dt, K); if (d.kind > 13) return warPose(d, dt, K);");
rep("function dinoMatrix(d, out) {\n", "function dinoMatrix(d, out) {\n  if (d.kind === 17) return flyMatrix(d, out);\n");
// at a gallop the head goes down: it rams with the horns, and the rider sees over the frill
rep("    if (quad && d.tilt && K.plumb[i]) {", "    if (d.mount && quad && A.fast > 0.01 && (K.bones[i] === \"neck1\" || K.bones[i] === \"head\")) { const a = A.fast * w * 0.10, s = Math.sin(a), c = Math.cos(a), X = q[0], Y = q[1], Z = q[2], W = q[3]; q[0] = c*X + s*W; q[1] = c*Y - s*Z; q[2] = c*Z + s*Y; q[3] = c*W - s*X; }\n    if (quad && d.tilt && K.plumb[i]) {");
// ---- drawing ----
rep(`    for (const d of dinos) {
      if ((c === 0 &&`, `    for (const d of herd) {
      if ((c === 0 &&`);
rep("    gl.useProgram(shadowCreatureProg); setAttribMask(0b11111);", "    const herd = beasts(); gl.useProgram(shadowCreatureProg); setAttribMask(0b11111);");
rep("gl.uniform1f(shCU.uKind, d.kind === 3 ? 1.0 : 0.0);", "gl.uniform1f(shCU.uKind, flaps(d) ? 1.0 : 0.0);");
rep(`  for (const d of dinos) {
    if (unseen(_vpM, d)) continue;`, `  for (const d of beasts()) {
    if (unseen(_vpM, d)) continue;`);
rep("    gl.uniform1f(cU.uKind, d.kind === 3 ? 1.0 : 0.0);", "    gl.uniform1f(cU.uKind, flaps(d) ? 1.0 : 0.0);");
rep("d.kind > 13 ? 0.50 : dp.girth ? 0.30 : 0); if", "d.kind > 13 ? 0.50 : dp.girth ? 0.30 : 0); if", 0);
rep(`    for (const d of dinos) {
      if (d.state === "DEAD" || (d.kind > 11 && d.kind < 14 && wade`, `    for (const d of beasts()) {
      if (d.air && d.y - getHeight(d.x, d.z) > 3 || d.state === "DEAD" || (d.kind > 11 && d.kind < 14 && wade`);
rep("function eachWarGear(fn, far) {", "function eachWarGear(fn, far) { if (KW.saddle) for (const d of beasts()) if (d.mount && d.kind === 8 && Math.hypot(d.x - player.x, d.z - player.z) < far && warMount(d, \"saddle\", _wd)) fn(KW.saddle, _wd, d, \"saddle\");");
rep("d.kind === 15 ? 0 : 0.14), 0, 1.6)", "d.kind === 15 || d.mount ? 0 : 0.14), 0, 1.6)");
rep("      setSkin(shCU, d); bindCreature(dp.mesh); gl.drawArrays(gl.TRIANGLES, 0, dp.mesh.count);\n", "      if (d.kind === 17) gl.polygonOffset(4.0, 14000.0);   // the skin of the wings is thin, it must not shade itself\n      setSkin(shCU, d); bindCreature(dp.mesh); gl.drawArrays(gl.TRIANGLES, 0, dp.mesh.count);\n      if (d.kind === 17) gl.polygonOffset(1.05 + c * 0.35, 1.4 + c * 0.8);\n");
// ---- the player's step ----
rep("  let inTar = false;\n", "  if (riding) { if (fortOn() || buildMode >= 0) buildMode = -1; rideStep(rawDt, mx, mz); } stepMount(rawDt);\n  let inTar = false;\n");
rep("  player.vx += (wishX * maxSpd - player.vx) * Math.min(1, accel * rawDt);", "  if (!riding) {\n  player.vx += (wishX * maxSpd - player.vx) * Math.min(1, accel * rawDt);");
rep(`    player.y = groundY; player.vy = 0; player.onGround = true;
  } else player.onGround = false;
`, `    player.y = groundY; player.vy = 0; player.onGround = true;
  } else player.onGround = false;
  }
`);
rep("  if (player.onGround && hSpd > 1.2) {", "  if (player.onGround && hSpd > 1.2 && !riding) {");
rep("  const dmg = Math.max(1, Math.round(rawDmg * dm));\n  player.hp -= dmg;", "  const dmg = rideSoak(Math.max(1, Math.round(rawDmg * dm)), srcX === undefined);\n  player.hp -= dmg;");
rep("? 0.08 : 0;\n  const chargeFov", "&& !riding ? 0.08 : rideFov();\n  const chargeFov");
rep("  nukeFlashA = 0; nukeSkyGlow = 0;", "  rideReset(); nukeFlashA = 0; nukeSkyGlow = 0;");
// ---- keys, touch, controller ----
rep(`  if (e.code === "KeyT") { if (!e.repeat) fortToggle(); }`, `  if (rideKey(e)) { e.preventDefault(); return; }
  if (e.code === "KeyT") { if (!e.repeat) fortToggle(); }`);
rep(`    <button class="tBtn tf" id="tfSet">SETZEN</button>`, `    <button class="tRide" id="tbMount">REITEN</button>
    <button class="tRide" id="tbLand">LANDEN</button>
    <button class="tBtn tf" id="tfSet">SETZEN</button>`);
rep(`    <button class="tDepBtn" id="tDep3"><b>Festung</b><span>100</span></button>`, `    <button class="tDepBtn" id="tDep3"><b>Festung</b><span>100</span></button>
    <button class="tDepBtn tCall" id="tCall17"><b>Flugsaurier</b><span>rufen</span></button>
    <button class="tDepBtn tCall" id="tCall8"><b>Triceratops</b><span>rufen</span></button>`);
rep(`$("tDep3").addEventListener("pointerdown", e => {`, `for (const k of [17, 8]) $("tCall" + k).addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); SFX.unlock(); TOUCH.drawerOpen = false; $("tDeployDrawer").classList.remove("open"); updateHUD(); rideCall(k); });
$("tbMount").addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); SFX.unlock(); if (state === "PLAYING") rideUse(); });
for (const t of ["pointerdown", "pointerup", "pointercancel", "pointerleave"]) $("tbLand").addEventListener(t, e => { e.preventDefault(); e.stopPropagation(); TOUCH.landDown = t === "pointerdown"; });
for (const t of ["pointerdown", "pointerup", "pointercancel"]) $("tbJump").addEventListener(t, () => { TOUCH.jumpDown = t === "pointerdown"; });
$("tDep3").addEventListener("pointerdown", e => {`);
rep("PAD.mx = PAD.mz = 0; PAD.fire", "PAD.mx = PAD.mz = 0; PAD.up = PAD.land = false; PAD.fire");
rep(`  if (hit(PB.B)) { if (PAD.wheel) padRelease(); else if (buildMode >= 0) { buildMode = -1; updateHUD(); } }`, `  if (hit(PB.B)) { if (PAD.wheel) padRelease(); else if (buildMode >= 0) { buildMode = -1; updateHUD(); } else PAD.bT = now; }
  PAD.up = !!held[PB.A] && buildMode < 0; PAD.land = !!held[PB.B] && riding && mount.air && now - (PAD.bT || 0) > 260;
  if (off(PB.B) && PAD.bT) { if (riding && now - PAD.bT < 260) rideUse(); PAD.bT = 0; }
  // cross up and down: a tap for lamp and fortress, held it calls an animal
  for (const [b, k, f] of [[PB.UP, 17, toggleLamp], [PB.DOWN, 8, () => riding ? showMsg("ZUM BAUEN ABSTEIGEN", 1.4) : fortToggle()]]) { const T = PAD.hold || (PAD.hold = {}); if (hit(b)) T[b] = now; if (held[b] && T[b] && now - T[b] > 420) { T[b] = 0; rideCall(k); } if (off(b) && T[b]) { T[b] = 0; f(); } }`);
rep("  if (hit(PB.DOWN)) fortToggle(); if (hit(PB.R3)", "  if (hit(PB.R3)");
rep("  if (hit(PB.X)) startReload();", "  if (hit(PB.X)) { if (!nearMount() || !rideUse()) startReload(); }");
rep("  if (hit(PB.UP)) toggleLamp();\n", "");
rep("  if (hit(PB.LB)) { buildMode = buildMode === 2", "  if (hit(PB.LB) && riding) showMsg(\"ZUM BAUEN ABSTEIGEN\", 1.4); else if (hit(PB.LB)) { buildMode = buildMode === 2");
// ---- HUD ----
rep(`#fortBar{position:fixed;`, `#rideBar{position:fixed;left:50%;bottom:92px;transform:translateX(-50%);display:none;flex-direction:column;align-items:center;gap:4px;z-index:15;pointer-events:none;text-shadow:0 1px 4px #000}
#rideBar.open{display:flex}#rideTop{display:flex;gap:10px;align-items:center;font-size:12px;font-weight:800;letter-spacing:.8px;color:#d9f7e4;background:rgba(6,18,14,.72);padding:4px 12px;border-radius:7px}
#rideTop i{display:block;width:104px;height:7px;border-radius:4px;background:rgba(255,255,255,.14);overflow:hidden}#rideTop u{display:block;height:100%;background:#66d17a}#rideHp.low{background:#ff3d2e;animation:rideLow .5s infinite alternate}@keyframes rideLow{to{opacity:.35}}#rideSt{background:#64d8ff!important}#rideSt.low{background:#ff8a65!important}#rideAlt{min-width:34px;text-align:right;color:#ffe082}
#rideKeys{font-size:12.5px;font-weight:700;color:#e9f6ec;background:rgba(6,18,14,.72);padding:5px 12px;border-radius:7px;white-space:nowrap}#rideKeys:empty{display:none}
.tRide{position:absolute;display:none;right:152px;bottom:190px;min-width:88px;min-height:46px;padding:4px 10px;border-radius:9px;border:2px solid #9be7ff;background:rgba(14,56,78,.82);color:#fff;font-size:10.5px;font-weight:900;pointer-events:auto;touch-action:none}.tRide.on{display:block}#tbLand{right:54px;bottom:190px}
body.touch-mode #rideBar{bottom:calc(max(8px,env(safe-area-inset-bottom)) + 58px)}body.touch-mode #rideTop{font-size:10px;padding:3px 9px;gap:7px}body.touch-mode #rideTop i{width:64px}body.touch-mode #rideKeys{font-size:10.5px}
#fortBar{position:fixed;`);
rep(`<div id="fortBar"><div id="fortInfo">`, `<div id="rideBar"><div id="rideTop"><span id="rideName"></span><i><u id="rideHp"></u></i><i><u id="rideSt"></u></i><span id="rideAlt"></span></div><div id="rideKeys"></div></div>
<div id="fortBar"><div id="fortInfo">`);
rep(`<br>[U] Werkbank</div>`, `<br>[U] Werkbank &bull; [H] Flugsaurier &bull; [J] Triceratops</div>`);
rep("&bull; <b>G / M / O</b> — Grafik, Motion-Blur, FPS</div>", "&bull; <b>G / M / O</b> — Grafik, Motion-Blur, FPS</div>\n      <div><b class=\"cy\">[H] Flugsaurier &bull; [J] Triceratops</b> — rufen, mit <b>[E]</b> aufsteigen, reiten und aus dem Sattel kämpfen</div>");
rep("<br>${b(\"▲\")} Lampe`", "<br>${b(\"▲\")} Lampe, halten: Flugsaurier &bull; ${b(\"▼\")} halten: Triceratops`");
rep("  NET.radar(c, toR, R, scale);", "  if (mount) { const [lx, lz] = toR(mount.x, mount.z), x = lx * scale, y = lz * scale; if (Math.hypot(x, y) < 58) { c.strokeStyle = \"#9be7ff\"; c.lineWidth = 2; c.beginPath(); c.arc(R + x, R + y, 4, 0, 6.28); c.stroke(); } }\n  NET.radar(c, toR, R, scale);");
rep("  fortHud();\n", "  fortHud(); rideHud();\n", 2);
// ---- sound ----
rep("    stomp(dist) { const P = A.pos, herd", `    wing(dist) { near(dist, { n: "bowShoot", g: 0.62, r: 0.40, ref: 11, w: 0.12, gap: 0.2, v: 0.10 }); near(dist, { n: "flamePuff", g: 0.20, r: 0.55, ref: 9, w: 0.1, gap: 0.2, v: 0.1 }); },
    hoof(dist, fast, big) { near(dist, big ? { n: "stomp", key: "hoof", g: fast ? 0.46 : 0.26, r: 1.25, ref: 9, w: 0.1, gap: 0.09, v: 0.14 } : { n: "paw", g: 0.7, ref: 8, w: 0.05, gap: 0.09, v: 0.1 }); }, whistle() { play("bird", { g: 0.6, r: 0.72, w: 0.25, v: 0.02 }); },
    stomp(dist) { const P = A.pos, herd`);
// ---- goals count only on the ground ----
rep("const lvNear = (x, z, r) => NET.crew().some(p => !p.down && Math.hypot", "const lvNear = (x, z, r, air) => NET.crew().some(p => !p.down && (air || !rideHigh(p)) && Math.hypot");
rep("if (!lvNear(g.x, g.z, 17))", "if (!lvNear(g.x, g.z, 17, true))");
rep(".map(p => getHeight(p.x, p.z))), gap = low - S.y", ".map(p => rideHigh(p) ? S.y + 5 : getHeight(p.x, p.z))), gap = low - S.y");
rep("if (host && !S.boss && NET.crew().some(p => !p.down && ", "if (host && !S.boss && runTime > 45 && NET.crew().some(p => !p.down && !rideHigh(p) && ");
rep("Math.min(quad ? 2.4 : 4.2, v /", "Math.min(quad ? d.mount ? 3.2 : 2.4 : 4.2, v /");
// ---- whoever flies is worth a dive ----
rep("const spd = (d.shockT > 0 ? 3.5 : (d.diving ? 14.5 : 10.5))", "const air = rideHigh(P); if (air && !d.diving) d.diveT -= dt * 0.8; const spd = (d.shockT > 0 ? 3.5 : (d.diving ? air ? 20 : 14.5 : air ? 14 : 10.5))");
rep("const wantY = d.diving ? (P.y + (roof ? 3.6 : 2.3)) : (gy + d.altTarget);", "const wantY = d.diving ? (P.y + (roof ? 3.6 : 2.3)) : rideHigh(P) ? P.y + 5 : (gy + d.altTarget);");
rep('NET.sound(d, "roar", 3); NET.hurt(P, 12, d.x, d.z, 0);', 'NET.sound(d, "roar", 3); NET.hurt(P, air ? 26 : 12, d.x, d.z, 0);');
// ---- shots meet the body that is drawn ----
rep("W.length = 0; for (const i of rig.hull) {", "W.length = 0; if (d.kind === 3 && d.fly && !d.cut[0]) wildHull(d, W); else for (const i of rig.hull) {");
rep("  const r = rig.hullR * d.scale + (grow || 0);", "  const r = (d.kind === 3 && d.fly && !d.cut[0] ? 0.62 * d.fly.dp.mesh.skin.hullR * 0.85 : rig.hullR) * d.scale + (grow || 0);");
// ---- multiplayer ----
net("const by = mates().find(p => !p.down && !p.menu && ", "const by = mates().find(p => !p.down && !p.menu && !rideHigh(p) && ");
net("const fallen = show && !N.vs && !player.down ?", "const fallen = show && !N.vs && !player.down && !rideHigh(player) ?");
net("(!vy || p.onGround !== false)) { const k = fortCover(x,", "(!vy || p.onGround !== false) && !rideHigh(p)) { const k = fortCover(x,");
net("  N.toucher = (o, r, need) => { if (!player.down && Math.hypot(o.x - player.x, o.z - player.z) < r && (!need || player.hp < player.maxHp)) return player; if (N.on) for (const p of mates()) if (!p.down && ", "  N.toucher = (o, r, need) => { if (!player.down && !rideHigh(player) && Math.hypot(o.x - player.x, o.z - player.z) < r && (!need || player.hp < player.maxHp)) return player; if (N.on) for (const p of mates()) if (!p.down && !rideHigh(p) && ");
net(`  const SHAPE = { p: "nnnnnnnnnNN",`, `  const SHAPE = { p: "nnnnnnnnnNN", rd: "nnnnnnnnn",`);
net("  const IN = {\n", `  const IN = {
    // the animal a teammate owns: kind (0: none), place, turn, speed, flags 1 air 2 ridden 4 kneels 8 beats 16 dives 32 hangs
    rd(p, kind, x, y, z, yaw, pit, roll, sp, fl) { if (!p) return; if (!RIDE[kind]) { p.mt = null; return; } const n = { x: near(x), y: near(y), z: near(z), yaw: wrap(yaw), pit: clamp(pit, -1.2, 1.2), roll: clamp(roll, -1.2, 1.2) }; if (!p.mt || p.mt.kind !== kind) { needMount(kind); p.mt = makeMount(kind, n.x, n.y, n.z, n.yaw); } const m = p.mt; m.n = n; m.sp = clamp(sp, -3, 40); m.air = kind === 17 && !!(fl & 1); m.ridden = !!(fl & 2); m.kneel = fl & 4 ? 1 : 0; m.flap = fl & 8 ? 1 : 0; m.dive = fl & 16 ? 1 : 0; m.hover = fl & 32 ? 1 : 0; if (fl & 64) m.atkAnim = 1; },
`);
net("  N.mates = mates;\n", `  N.mates = mates;
  N.mounts = () => N.on && N.live ? mates().filter(p => p.mt).map(p => p.mt) : [];
  const mateMount = (m, dt) => { const n = m.n, k = Math.hypot(n.x - m.x, n.z - m.z) > 14 ? 1 : 1 - Math.exp(-dt * 13), ox = m.x, oz = m.z; for (const q of ["x", "y", "z", "pit", "roll"]) m[q] += (n[q] - m[q]) * k; const y0 = m.yaw; m.yaw += wrap(n.yaw - m.yaw) * k; m.yr = lerp(m.yr, dt > 0 ? -wrap(m.yaw - y0) / dt : 0, Math.min(1, dt * 6)); const h = Math.cos(m.pit) * m.sp; m.vx = Math.sin(m.yaw) * h; m.vz = Math.cos(m.yaw) * h; m.phase += dt * (3 + 6 * Math.max(m.flap, m.hover)); m.atkAnim = Math.max(0, m.atkAnim - dt * 2.5);
    if (m.kind === 8) { m.tilt[0] = -m.pit; m.tilt[1] = m.roll; m.way += Math.hypot(m.x - ox, m.z - oz); if (m.way > (m.sp > 8 ? 1.9 : 1.15)) { m.way = 0; SFX.from(m).hoof(Math.hypot(m.x - player.x, m.z - player.z), m.sp > 8, true); } } stepSkin(m, dt); };
`);
net("if (p.flame && N.live) mateFlame(p, dt); }", "if (p.flame && N.live) mateFlame(p, dt); if (p.mt) mateMount(p.mt, dt); }");
net("r2(1 + PROG.upg.dmg * 0.15), modCode(player.wep)); }", "r2(1 + PROG.upg.dmg * 0.15), modCode(player.wep)); if (N.live && (mount || N.hadMt)) { const m = mount; N.hadMt = !!m; if (m) toAll(\"rd\", m.kind, r2(m.x), r2(m.y), r2(m.z), r3(m.yaw), r3(m.kind === 8 ? -m.tilt[0] : m.pit), r3(m.kind === 8 ? m.tilt[1] : m.roll), r2(m.sp), (m.air ? 1 : 0) | (riding ? 2 : 0) | (m.kneel ? 4 : 0) | (m.flap > 0.4 ? 8 : 0) | (m.dive > 0.4 ? 16 : 0) | (m.hover > 0.4 ? 32 : 0) | (m.atkAnim > 0.7 ? 64 : 0)); else toAll(\"rd\", 0, 0, 0, 0, 0, 0, 0, 0, 0); } }");
net("  const bodyMesh = c => {", "  const bodyMesh = (c, ride) => {");
net("mb.addBox(0, 1.30, 0.17, 0.13, 0.19, 0.065, strap, 0);", "if (!ride) mb.addBox(0, 1.30, 0.17, 0.13, 0.19, 0.065, strap, 0);");
net("  const bodies = RGB.map(c => bodyMesh(c.map(v => v * 0.75))), A", "  const bodies = RGB.map(c => bodyMesh(c.map(v => v * 0.75))), riders = {}, S = M4.create(), A");
net("      draw(bodies[p.col], A);\n", "      // in the saddle: without the pack, bent forward with the speed\n      if (sit) { at(S, A, 0, 0.98, 0, -0.10 - 0.016 * clamp(p.mt.sp, 0, 14)); at(S, S.slice(), 0, -0.98, 0, 0); draw(riders[p.col] || (riders[p.col] = bodyMesh(RGB[p.col].map(v => v * 0.75), true)), S); } else { S.set(A); draw(bodies[p.col], A); }\n");
net("      at(B, A, 0, 1.45, 0, p.down ? -0.8 : p.pitch);", "      at(B, S, 0, 1.45, 0, p.down ? -0.8 : p.pitch + (sit ? 0.10 + 0.016 * clamp(p.mt.sp, 0, 14) : 0));");
net("p.y + bob, p.z, -p.yaw, 1, 1, 1);", "p.y + (sit ? 0 : bob), p.z, -p.yaw, 1, 1, 1);");
net("if (!p.seen) continue; const mv =", "if (!p.seen) continue; const sit = p.mt && p.mt.ridden && !p.down, mv = sit ? 0 :");
net("      for (const s of [-1, 1]) { const sw =", "      if (sit) for (const s of [-1, 1]) { at(B, A, s * 0.12, 0.96, 0, 0); M4.rotZ(T, s * 0.52); M4.mul(B, B, T); M4.rotX(T, 0.95); M4.mul(B, B, T); draw(thighMesh, B); at(C, B, 0, -0.45, 0, -0.85); draw(shinMesh, C); }\n      else for (const s of [-1, 1]) { const sw =");
