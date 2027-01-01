// ---- sounds of the axe
rep(`get("assets/sounds-tiere.js", () => get("assets/sounds.js", () => { if (A.ctx) decode(); }));`, `get("assets/sounds-tiere.js", () => get("assets/sounds-axt.js", () => get("assets/sounds.js", () => { if (A.ctx) decode(); })));`);
rep(`Object.assign({}, window.TK_SND_TIERE, window.TK_SND)`, `Object.assign({}, window.TK_SND_TIERE, window.TK_SND_AXT, window.TK_SND)`);
rep(`window.TK_SND = window.TK_SND_TIERE = null;`, `window.TK_SND = window.TK_SND_TIERE = window.TK_SND_AXT = null;`);
rep(`    axReady() { init();`, `    axFree() { init(); noise(0.10, 1500, 2, "bandpass", 0.14); }, axEarth() { init(); tone("sine", 95, 50, 0.12, 0.4); noise(0.10, 600, 1, "bandpass", 0.3); }, axReady() { init();`);
rep(`    axReady() { play("step", { g: 0.35, r: 0.8, w: 0 }); }, axSwing(heavy) { play("bowShoot", {`, `    axReady() { if (A.bufs.axRaise) play("axRaise", { g: 1.2, w: 0.02 }); else play("step", { g: 0.35, r: 0.8, w: 0 }); }, axFree() { play("axFree", { g: 0.9, w: 0.06 }); }, axEarth() { if (!A.bufs.axEarth) return play("bodyFall", { g: 0.5, r: 1.4 }); axHush(); play("axEarth", { g: 1.1, w: 0.05 }); },
    axSwing(heavy) { if (A.bufs.axLight) { const v = play(heavy ? "axBig" : "axLight", { g: heavy ? 1.1 : 0.9, w: 0.04, v: 0.06, gap: 0.06 }); if (!A.pos) A.sw = v; return; } play("bowShoot", {`);
rep(`axHit(heavy) { play("arrowHit",`, `axHit(heavy, hard) { if (A.bufs.axFlesh) { axHush(); if (hard) play("axRock", { g: 0.55, r: 0.72, w: 0.06 }); play(heavy ? "axDeep" : "axFlesh", { g: hard ? 0.9 : 1.35, w: 0.04, v: 0.06 }); return play("flesh", { g: 0.35, r: 0.85, w: 0.03 }); } play("arrowHit",`);
rep(`axWood() { play("arrowWood",`, `axWood(heavy) { if (A.bufs.axChop) { axHush(); play(heavy ? "axFell" : "axChop", { g: heavy ? 1.3 : 1.05, w: 0.12, v: 0.05 }); return play("arrowWood", { g: 0.3, r: 0.7, w: 0.1 }); } play("arrowWood",`);
rep(`axStone() { play("clang",`, `axStone() { if (A.bufs.axRock) return axHush(), play("axRock", { g: 1.2, w: 0.16, v: 0.05 }); play("clang",`);
rep(`if (w === 12) { play("bowShoot",`, `if (w === 12 && A.bufs.axDraw) return play("axDraw", { g: 0.8, w: 0.03 }); if (w === 12) { play("bowShoot",`);
rep(`if (n) { SFX.axHit(heavy);`, `if (n) { SFX.axHit(heavy, T[0].d.kind === 7);`);
rep(`spawnBurst(x, h + 0.05, z, 8, "dust", 4); SFX.axWood(); }`, `spawnBurst(x, h + 0.05, z, 8, "dust", 4); SFX.axEarth(); }`);
// ---- team mates see the blade stop, the notch and hear what was struck
rep(`SFX.axWood(); axCut(x, h, z, dir, heavy);`, `SFX.axWood(heavy); axCut(x, h, z, dir, heavy ? 2 : AX.k); AX.wood = true;`);
rep(`if (stone) { SFX.axStone();`, `NET.shot(12, x, h + (stone ? 1000 : 0), z); AX.wood = false; if (stone) { SFX.axStone();`);
rep(`function axCut(x, y, z, dir, heavy) {`, `function axCut(x, y, z, dir, k) { // k: 0 to the left, 1 to the right, 2 from above`);
rep(`if (!tr) return;
  const L = stuckArrows`, `const w = tr ? null : forts.find(p => p.k < 2 && !p.tier && p.hp > 0 && Math.abs(p.x - x) < (p.o & 1 ? 0.5 : FG * 0.5) && Math.abs(p.z - z) < (p.o & 1 ? FG * 0.5 : 0.5) && y > p.y - 0.2 && y < p.y + 4); if (!tr && !w) return false;
  if (w) { // the collision box is thicker than the wall: put it onto the bark of the nearest trunk, one stands every 25 cm
    const o = w.o & 1, sg = Math.sign(dir[o ? 0 : 2]) || 1, on = v => clamp(Math.round((v + 1.125) * 4), 0, 9) / 4 - 1.125; if (o) { z = w.z + on(z - w.z); x = w.x - sg * 0.121; dir = [sg, 0, 0]; } else { x = w.x + on(x - w.x); z = w.z - sg * 0.121; dir = [0, 0, sg]; }
  } else { x += dir[0] * 0.012; z += dir[2] * 0.012; }
  const L = stuckArrows`);
rep(`roll: (heavy ? 1.45 : AX.k ? -0.22 : 0.22)`, `roll: (k > 1 ? 1.45 : k ? -0.22 : 0.22)`);
rep(`wob: 0, beeped: true, dep: 0 });
}`, `wob: 0, beeped: true, dep: 0 }); return true;
}
// a team mate's axe struck something that stands: near a trunk it stays in it, otherwise it bounces off
function axStuck(p, x, y, z) { // stone comes with a thousand added to the height
  const wood = !(y > 500); if (!wood) y -= 1000;
  const ax = p.ax, k = ax ? ax.k : 0, l = Math.hypot(x - p.x, z - p.z); if (!(l < 4) || !(Math.abs(y - p.y) < 6) || k > 2) return;
  const S = SFX.from({ x, z });
  if (wood) { axCut(x, y, z, [(x - p.x) / (l || 1), 0, (z - p.z) / (l || 1)], k); S.axWood(k > 1); spawnBurst(x, y, z, 4, "dust", 3); } else { S.axStone(); spawnBurst(x, y, z, 6, "spark", 6); }
  if (ax && ax.t < 1 && l < 1.5) p.ax = { t: 0, k: 3, from: axPose({ t: ax.t, k, from: ax.from || AX_MAN }, 0, AX_MAN), stall: wood ? 0.13 : 0.05 };
}`);
net(`if (w === 12) { p.ax = {`, `if (w === 12 && (y || z)) return axStuck(p, x, y, z); if (w === 12) { p.ax = {`);
rep(`if (p !== ME && ax.t < 1) ax.t = Math.min(1, ax.t + A.dt / 0.5);`, `if (p !== ME && ax.t < 1) { if (ax.stall > 0) ax.stall -= A.dt; else ax.t = Math.min(1, ax.t + A.dt / (ax.k === 3 ? 0.42 : 0.5)); }`);
rep(`A.axY = x && x.k < 2 ? (x.k ? -1 : 1) * w * 0.40 : 0; A.axP = x && x.k === 2 ? (w < 0 ? w * 0.16 : w * 0.30) : -0.10 * u; }`, `if (x && x.k === 3) { const e = Math.exp(-dt * (x.stall > 0 ? 0 : 8)); A.axY *= e; A.axP *= e; } else { A.axY = x && x.k < 2 ? (x.k ? -1 : 1) * w * 0.40 : 0; A.axP = x && x.k === 2 ? (w < 0 ? w * 0.16 : w * 0.30) : -0.10 * u; } }`);
rep(`if (AX.stall > 0) { AX.stall -= dt; return; }`, `if (AX.stall > 0) { AX.stall -= dt; if (AX.stall <= 0 && AX.k === 3 && AX.wood) SFX.axFree(); return; }`);
// ---- light and heavy blow
rep(`(heavy ? 150 : 42) * [1, 0.8, 0.65][n]`, `(heavy ? 126 : 46) * [1, 0.8, 0.65][n]`);
rep(`if (!tough) { d.stagger`, `if (tough && d.kind > 13) { d.stagger = Math.max(d.stagger, 0.16); d.atkCD = Math.max(d.atkCD || 0, 0.3); } if (!tough) { d.stagger`);
// ---- drill launcher: the first round takes longest, breaking off glides back into the grip
rep(`DR.in = 0; return w.reloadT * (0.19 + 0.27 * DR.n); }`, `DR.in = 0; const T = 0.80 + 0.53 * DR.n; DR.a = 0.55 / T; DR.b = 0.25 / T; return w.reloadT / 2.4 * T; }`);
rep(`n0: 0, n: 1, in: 0 }`, `n0: 0, n: 1, in: 0, a: 0.1, b: 0.1, ab: 0, as: 0, at: null }`);
rep(`k = Math.min(DR.n, Math.floor((p - 0.10) / 0.80 * DR.n + 0.24)); if (p < 0.10) return;`, `k = Math.min(DR.n, Math.floor((p - DR.a) / (1 - DR.a - DR.b) * DR.n + 0.24)); if (p < DR.a) return;`);
rep(`u = clamp((p - 0.10) / 0.80, 0, 0.9999) * n, i = Math.floor(u)`, `u = clamp((p - DR.a) / (1 - DR.a - DR.b), 0, 0.9999) * n, i = Math.floor(u)`);
rep(`const first = p < 0.10, last = p > 0.90,`, `const first = p < DR.a, last = p > 1 - DR.b,`);
rep(`first ? smoothstep(0, 1, p / 0.10) : 1 - smoothstep(0, 1, (p - 0.90) / 0.10)`, `first ? smoothstep(0, 1, p / DR.a) : 1 - smoothstep(0, 1, (p - 1 + DR.b) / DR.b)`);
rep(`drawAt(first && p < 0.05 || last && p > 0.95 ? K.hold : K.cup, o[0], o[1], o[2], 0, 0, 0);`, `if (DR.ab > 0 && DR.at) { const k = smoothstep(0, 1, DR.ab / 0.16); for (let i = 0; i < 3; i++) o[i] = lerp(o[i], DR.at[i], k); } else DR.at = o.slice(); drawAt(first && p < DR.a / 2 || last && p > 1 - DR.b / 2 ? K.hold : K.cup, o[0], o[1], o[2], 0, 0, 0);`);
rep(`if (reloading) { const s = smoothstep(0, 0.12, relProg) * (1 - smoothstep(0.86, 1, relProg));`, `if (reloading || DR.ab > 0) { const r = reloading ? smoothstep(0, DR.a * 1.1, relProg) * (1 - smoothstep(1 - DR.b * 1.2, 1, relProg)) : 0, s = DR.ab > 0 ? Math.max(r, DR.as * smoothstep(0, 1, DR.ab / 0.16)) : DR.as = r;`);
rep(`player.wep !== 14 || w.mag <= 0) return; player.reloadTimer = 0;`, `player.wep !== 14 || w.mag <= 0) return; player.reloadTimer = 0; if (player.wep === 14) DR.ab = 0.16;`);
rep(`    if (L) drawAt(K[kind], h[0],`, `    if (player.wep === 14 && !reloading && DR.ab > 0 && DR.at) { const k = smoothstep(0, 1, DR.ab / 0.16); for (let i = 0; i < 3; i++) h[i] = lerp(h[i], DR.at[i], k); }
    if (L) drawAt(K[kind], h[0],`);
// ---- other rounds in the fight
rep(`function startReload() {
`, f('munition.js') + `function startReload() {
`);
rep(`  stepAxe(rawDt);`, `  stepAxe(rawDt); stepAmmo(rawDt); if (DR.ab > 0) DR.ab -= rawDt;`);
rep(`  else if (e.code === "KeyR") startReload();`, `  else if (e.code === "KeyR") { if (!e.repeat) reloadPress("key"); }`);
rep(`if (!nearMount() || !rideUse()) startReload(); }`, `if (!nearMount() || !rideUse()) reloadPress("pad"); } if (off(PB.X)) reloadRelease("pad");`);
rep(`  e.preventDefault(); e.stopPropagation(); SFX.unlock();
  startReload();
});`, `  e.preventDefault(); e.stopPropagation(); SFX.unlock();
  reloadPress("touch"); try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {}
});
for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) $("tbReload").addEventListener(n, () => reloadRelease("touch"));`);
rep(`$("wepName").textContent = w.name + (player.adsAmt`, `$("wepName").textContent = (GFX.touchUI && ammoShort(ammoName(player.wep)) || w.name + (ammoName(player.wep) ? " · " + ammoName(player.wep) : "")) + (player.adsAmt`);
rep(`(w.magMax > 0 ? keyHint("[R] Nachladen • [RMB] ADS")`, `(w.magMax > 0 || ammoMore(player.wep) ? keyHint(ammoMore(player.wep) ? w.magMax > 0 ? "[R] Laden • halten: Munition" : "[R] halten: Munition" : "[R] Nachladen • [RMB] ADS")`);
rep(`: isWebGL2 ? "Ziehen dreht den Blick.`, `: ammoKinds(w).length ? "Im Gefecht wechselt langes Drücken auf Nachladen die Munition." : isWebGL2 ? "Ziehen dreht den Blick.`);
rep(`- player.switchAnim * player.switchAnim * 0.42`, `- player.switchAnim * player.switchAnim * 0.42 - smoothstep(0, 1, AM.dn) * 0.9`);
rep(`  const playing = next === "PLAYING"; if (playing && BENCH.reload)`, `  ammoStop(); const playing = next === "PLAYING"; if (playing && BENCH.reload)`);
rep(`  if (player.reloadTimer > 0) restoreAds();
`, `  ammoStop(); AM.dn = 0; if (player.reloadTimer > 0) restoreAds();
`);
rep(`  meleeCD = 0.7; player.charging = false;`, `  ammoStop(); meleeCD = 0.7; player.charging = false;`);
rep(`  if (state !== "PLAYING" || player.down) return;
  if (buildMode >= 0) { placeDeployable(); return; }`, `  if (state !== "PLAYING" || player.down) return; if (AM.on) { ammoStop(1); VM.wish = 0.4; return; }   // the trigger calls the change off, the old rounds are still in
  if (buildMode >= 0) { placeDeployable(); return; }`);
rep(`#wepNew{`, `#tbReload .mun{display:none;font-size:7.5px;letter-spacing:-.2px;opacity:.85}#tbReload.more .mun{display:block}
#wepNew{`);
rep(`</b>LADEN</button>`, `</b>LADEN<span class="mun">lang: Sorte</span></button>`);
rep(`  $("ammoVal").textContent = w.magMax > 0`, `  $("tbReload").classList.toggle("more", ammoMore(player.wep));
  $("ammoVal").textContent = w.magMax > 0`);
// ---- the figure keeps the axe where it struck
rep(`{ t: ax.t, k: ax.k, from: rest } : ax`, `{ t: ax.t, k: ax.k, from: ax.k === 3 && ax.from || rest } : ax`);
// ---- a heavy blow beside the crosshair takes what is closest to it
rep(`o.push({ d, gap: ray ? gap - 0.6 : gap, ray });`, `o.push({ d, gap: ray ? gap - 0.6 : gap, ray, c: (dx * fx + dz * fz) / l });`);
rep(`o.sort((a, b) => !!b.ray - !!a.ray || a.gap - b.gap)`, `o.sort((a, b) => !!b.ray - !!a.ray || (heavy && !a.ray ? b.c - a.c : a.gap - b.gap))`);
rep(`  const REC = {
`, `  const axHush = () => { const v = A.sw; A.sw = null; if (v && !A.pos) v.g.gain.setTargetAtTime(v.g0 * 0.4, A.ctx.currentTime, 0.015); };   // the blow stops the wind of the blade
  const REC = {
`);
rep(`const targetAds = (player.ads && player.reloadTimer <= 0`, `const targetAds = (player.ads && !AM.on && player.reloadTimer <= 0`);
rep(`player.onGround = true; player.wep = 0;`, `player.onGround = true; ammoStop(); AM.dn = 0; player.wep = 0;`);
// ---- an axe is an arm and a haft long
rep(`t0 = raycastWorldProps(player.x, y, player.z, dir, 2.6,`, `t0 = raycastWorldProps(player.x, y, player.z, dir, 1.9,`);
rep(`wood = t0 < 2.6 && WH.kind`, `wood = t0 < 1.9 && WH.kind`);
rep(`t = raycastWorldProps(player.x, y, player.z, dir, 2.6, wood`, `t = raycastWorldProps(player.x, y, player.z, dir, 1.9, wood`);
rep(`if (t < Math.min(2.6, g)) { const stone`, `if (t < Math.min(1.9, g)) { const stone`);
// ---- a wide magazine: the forearm stayed in front of the eyes
rep(`!G.front ? 1.15 * smoothstep`, `!G.front ? 0.3 * smoothstep`);
rep(`stuckArrows.push({ cut: 1, tr,`, `stuckArrows.push({ cut: 1, tr, w,`);
rep(`if (!a.tr.alive || a.tr.state !== "STANDING")`, `if (a.w ? a.w.hp <= 0 || a.w.tier || !forts.includes(a.w) : !a.tr.alive || a.tr.state !== "STANDING")`);
// ---- shells in the hand in the colour of the round
rep(`    shell: mk(m => { m.addTube([0,0,0.004], [0,0,-0.040], 0.0100, 0.0100, 14, [0.52,0.045,0.03], [0.52,0.045,0.03], MAT_P, false, true);`, `    ...Object.fromEntries([["shell", [0.52,0.045,0.03]], ["shellA_slug", [0.035,0.085,0.16]], ["shellA_fire", [0.80,0.26,0.02]]].map(([n, c]) => [n, mk(m => { m.addTube([0,0,0.004], [0,0,-0.040], 0.0100, 0.0100, 14, c, c, MAT_P, false, true);`);
rep(`m.addTube([0,0,0.0205], [0,0,0.018], 0.0122, 0.0122, 14, br, br, MAT_M, true, true); }),`, `m.addTube([0,0,0.0205], [0,0,0.018], 0.0122, 0.0122, 14, br, br, MAT_M, true, true); })])),`);
rep(`drawAt(vmItem.shell, g[0]`, `drawAt(vmItem["shell" + (modAt(1, "A") || "")] || vmItem.shell, g[0]`);
// ---- a flat pane may glint, it may not turn into a white patch
rep(`           + evalPBR(N, V, uLightDir, base, rough, metal, uLightCol) * 0.85 * sh * smoothstep(0.12, 0.62, ao)`, `           + min(evalPBR(N, V, uLightDir, base, rough, metal, uLightCol), vec3(id == 8 ? 0.06 : 1e4)) * 0.85 * sh * smoothstep(0.12, 0.62, ao)`);
rep(`zeigt alle 12 Waffen`, `zeigt alle Waffen`);
rep(`a.yaw, 1.4, 1.4, 1.2);`, `a.yaw, a.w ? 0.85 : 1.4, a.w ? 1.1 : 1.4, 1.2);`);
