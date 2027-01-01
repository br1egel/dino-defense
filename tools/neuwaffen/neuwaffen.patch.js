// ---- table, unlocks, keys
rep(`cls:"cryo" }
];`, `cls:"cryo" },
  { id:12, key:"^", name:"KRIEGSAXT",          short:"Axt",     baseMag:0,   magMax:0,   mag:0,   res:1,   reloadT:0,    cls:"" },
  { id:13, key:"I", name:"NADELGEWEHR",        short:"Nadel",   baseMag:40,  magMax:40,  mag:40,  res:200, reloadT:1.70, cls:"cryo" },
  { id:14, key:"L", name:"BOHRWERFER",         short:"Bohrer",  baseMag:3,   magMax:3,   mag:3,   res:15,  reloadT:2.40, cls:"" }
];`);
rep(`const WEP_FROM = [0, 0, 0, 4, 3, 5, 8, 7, 9, 10, 2, 6];`, `const WEP_FROM = [0, 0, 0, 4, 3, 5, 8, 7, 9, 10, 2, 6, 0, 11, 12];`);
rep(`18, 144];
  for`, `18, 144, 1, 200, 15];
  for`);
rep(`const add = [8, 8, 75, 4, 65, 16, 1, 5, 0, 0, 6, 48];`, `const add = [8, 8, 75, 4, 65, 16, 1, 5, 0, 0, 6, 48, 0, 60, 4];`);
rep(`const LOUD = [8, 44, 44, 58, 24, 34, 40, 50, 80, 58, 36, 14];`, `const LOUD = [8, 44, 44, 58, 24, 34, 40, 50, 80, 58, 36, 14, 0, 18, 34];`);
rep(`else if (e.code === "Equal" || e.code === "KeyK") switchWeapon(11);`, `else if (e.code === "Equal" || e.code === "KeyK") switchWeapon(11);
  else if (e.code === "Backquote" || e.code === "IntlBackslash") { e.preventDefault(); switchWeapon(12); }
  else if (e.code === "KeyI") switchWeapon(13);
  else if (e.code === "KeyL") switchWeapon(14);`);
// ---- models, hands, muzzle
rep(`"orbital", "grenade", "cryo"], vmCamRot`, `"orbital", "grenade", "cryo", "axt", "nadel", "bohrer"], vmCamRot`);
rep(`el.src = "assets/weapons.js"; el.onerror = () => console.warn("assets/weapons.js fehlt, die berechneten Waffen bleiben aktiv");`, `el.src = "assets/weapons.js"; el.onerror = () => console.warn("assets/weapons.js fehlt, die berechneten Waffen bleiben aktiv"); setTimeout(loadNewWeapons, 0);`);
rep(`{ l: ["cup",0,-0.0385,-0.375], r: [0,-0.080,0.106,-0.24] }];`, `{ l: ["cup",0,-0.0385,-0.375], r: [0,-0.080,0.106,-0.24] },
  { l: null, r: [0,0,0,0] }, { l: ["cup",0,-0.0372,-0.330], r: [0,-0.078,0.106,-0.24] }, { l: ["hold",0,-0.112,-0.341], r: [0,-0.090,0.096,-0.24] }];`);
rep(`[0.045,0.08,0.04,[0,0.02,-0.78],0.42]];`, `[0.045,0.08,0.04,[0,0.02,-0.78],0.42], [0,0,0,[0,0.38,0],0], [0.030,0.045,0.025,[0,0.02,-0.70],0.30], [0.13,0.22,0.09,[0,0.048,-0.62],0.9]];`);
rep(`8: 0.26, 11: 0.14 }`, `8: 0.26, 11: 0.14, 12: 0.12, 13: 0.14, 14: 0.24 }`);
rep(`cold = w === 5 || w === 7 || w === 11;`, `cold = w === 5 || w === 7 || w === 11 || w === 13;`);
rep(`if (cold) { vmFx(9, q, [0,0,0], [0.8, 2.6, 4.6],`, `if (cold) { vmFx(9, q, [0,0,0], w === 13 ? [0.9, 4.0, 1.2] : [0.8, 2.6, 4.6],`);
rep(`[f[0]*(3+R()*4) + (R()-0.5)*1.8, f[1]*4 + (R()-0.5)*1.8, f[2]*(3+R()*4)], [0.8,2.6,5], 1,`, `[f[0]*(3+R()*4) + (R()-0.5)*1.8, f[1]*4 + (R()-0.5)*1.8, f[2]*(3+R()*4)], w === 13 ? [0.8,3.8,1.1] : [0.8,2.6,5], 1,`);
rep(`drawPart(G, "load", modelM); }
  if (G.parts.drum)`, `drawPart(G, "load", modelM); if (w.id === 14) { const n = w.mag; if (n > 1) drawPart(G, "load2", modelM); if (n > 2) drawPart(G, "load3", modelM); } }
  if (G.parts.drum)`);
rep(`0, 0, grenadeLauncherMesh, cryoRifleMesh];
function benchGun`, `0, 0, grenadeLauncherMesh, cryoRifleMesh, axOldMesh(), cryoRifleMesh, grenadeLauncherMesh];
function benchGun`);
rep(`  } else {
    placeGun(0.24, -0.21, -0.44, -0.095, -0.33, 0.55);`, `  } else if (player.wep === 12) {
    axDraw(G, drawAt, bobX, bobY);
  } else if (player.wep === 13) {
    placeGun(0.24, -0.21, -0.44, -0.098, -0.33, 0.5);
    gl.uniformMatrix4fv(wU.uModel, false, modelM); gl.uniform1f(wU.uEmissive, 0.10 + Math.sin(time * 7) * 0.04);
    gun(cryoRifleMesh);
    drawVisibleUpgrades(); drawHands(-0.02, -0.03, -0.32, 0.03, -0.03, 0.08);
  } else if (player.wep === 14) {
    placeGun(0.25, -0.195, -0.50, -0.162, -0.40, 0.95);
    if (reloading) { const s = smoothstep(0, 0.12, relProg) * (1 - smoothstep(0.86, 1, relProg)); modelM[12] -= 0.02 * s; modelM[13] -= 0.13 * s; modelM[14] += 0.37 * s; M4.rotX(tmpM, 0.36 * s); M4.mul(modelM, modelM, tmpM); M4.copy(VM.M, modelM); }   // drawn in, muzzle up, so that the left hand reaches it
    gl.uniformMatrix4fv(wU.uModel, false, modelM); gl.uniform1f(wU.uEmissive, 0.06 + (DR.tg ? 0.12 : 0) + Math.sin(time * 9) * 0.03);
    gun(grenadeLauncherMesh);
    drawVisibleUpgrades(); drawHands(-0.02, -0.08, -0.44, 0.03, -0.03, 0.06);
  } else {
    placeGun(0.24, -0.21, -0.44, -0.095, -0.33, 0.55);`);
// ---- firing
rep(`function fireCurrentWeapon(fromHook) {`, f('neuwaffen.js') + `function fireCurrentWeapon(fromHook) {`);
rep(`    case 11: fireCryoRifle(); break;
`, `    case 11: fireCryoRifle(); break;
    case 12: axSwing(false); break;
    case 13: fireNeedler(); break;
    case 14: fireDriller(); break;
`);
rep(`  cryo:      { k: 0.0030 }
};`, `  cryo:      { k: 0.0030 },
  needle:    { k: 0.0020 },
  drill:     { k: 0.0008, spin: 5, wob: 0.03 }
};`);
rep(`a: [1.8, 2.8, 3.2], b: [0.25, 1.5, 3.0] }
};`, `a: [1.8, 2.8, 3.2], b: [0.25, 1.5, 3.0] },
  13: { type: "needle", n: 1, v: 170, life: 0.55, spread: 0.022, dmg: 17, min: 10, prop: 8, kb: 0.5, every: 1, r: 0.012, len: 2.2, a: [1.2, 3.8, 1.5], b: [0.2, 1.6, 0.4] }
};`);
rep(`A = (W.type === "cryo" && leadPoint(v0))`, `A = ((W.type === "cryo" || W.type === "needle") && leadPoint(v0))`);
rep(`  leaveStreak(pr);
  if (h.what === "dino") {`, `  leaveStreak(pr); if (W.type === "needle") return hitNeedle(pr, h, dir, W, E);
  if (h.what === "dino") {`);
rep(`  if (T === "arrow") return hitArrow(pr, h, dir);
`, `  if (T === "arrow") return hitArrow(pr, h, dir); if (T === "drill") return hitDrill(pr, h, dir);
`);
rep(`const ox = pr.x, oy = pr.y, oz = pr.z; pr.acc -= SUB; flyStep(pr);`, `const ox = pr.x, oy = pr.y, oz = pr.z; pr.acc -= SUB; if (pr.tg && !pr.end) steerDrill(pr); flyStep(pr);`);
rep(`  else if (pr.ghost) return true;
  else if (pr.type === "nuke")`, `  else if (pr.type === "drill") { if (mode === 1) stickArrow(pr, dir, d, false); else if (!pr.ghost) explode(x, y, z, pr.splash, pr.splashDmg, false, 0); }
  else if (pr.ghost) return true;
  else if (pr.type === "nuke")`);
rep(`dep: lie ? 0 : pr.dep || 0.30 };`, `dep: lie ? 0 : pr.dep || 0.30 };
  if (pr.nd) { sa.nd = 1; sa.timer = d ? 14 : 9; const L = stuckArrows.filter(a => a.nd); if (L.length > 31) stuckArrows.splice(stuckArrows.indexOf(L[0]), 1); } if (pr.type === "drill") { sa.drill = 1; sa.beeped = true; sa.timer = pr.deep === 1 ? 1.5 : pr.deep === 2 ? 0.45 : 0.95; }`);
rep(`stuckArrows.push(sa); if (stuckArrows.length > 40)`, `stuckArrows.push(sa); if (sa.drill) SFX.from(sa).drillBore(); if (stuckArrows.length > 72)`);
rep(`  if (pr.live) SFX.arrowBeep();
}`, `  if (pr.live && !sa.drill) SFX.arrowBeep();
}`);
rep(`    sa.wob = Math.max(0, sa.wob - dt * 2.2);`, `    sa.wob = Math.max(0, sa.wob - dt * 2.2); if (sa.drill) boreStep(sa, dt); else if (sa.nd) nailGlow(sa, dt);`);
rep(`  // -- Sticky Arrows --
`, `  stepNails(dt);
  // -- Sticky Arrows --
`);
rep(`  else if (T === "cluster") { spawnPart(pr.x,`, `  else if (T === "drill") { const v = Math.hypot(pr.vx, pr.vy, pr.vz) || 1, bx = pr.vx/v*0.24, by = pr.vy/v*0.24, bz = pr.vz/v*0.24; if (pr.t < 1.9) spawnFx(2, pr.x - bx, pr.y - by, pr.z - bz, pr.vx*0.7, pr.vy*0.7, pr.vz*0.7, 1, 1, 1, 1, 0.09, 0.07, 0, 0.05, 0); if (R() < 0.7) spawnFx(1, pr.x - bx*1.5, pr.y - by*1.5, pr.z - bz*1.5, (R()-0.5)*0.4, 0.2, (R()-0.5)*0.4, 0.45, 0.44, 0.42, 0.24, 0.07, 0.8 + R()*0.5, 0.12, 0.4, 1.2); }
  else if (T === "cluster") { spawnPart(pr.x,`);
rep(`      const mesh = pr.type === "nuke" ? nukeProjMesh :`, `      if (pr.type === "drill") { for (let i = 0; i < 12; i++) modelM[i] *= NGUN.bohrgeschoss ? 1 : 0.42; if (NGUN.bohrgeschoss) { drawSmall(NGUN.bohrgeschoss, modelM, 0.35, -pr.t * 90); gl.uniform1f(wU.uEmissive, 0.10); continue; } gl.uniformMatrix4fv(wU.uModel, false, modelM); }
      const mesh = pr.type === "nuke" ? nukeProjMesh :`);
rep(`    for (const sa of stuckArrows) {
      const blink`, `    for (const sa of stuckArrows) {
      if (drawNewStuck(sa)) continue;
      const blink`);
// ---- trigger: the axe is raised while the button is held, a tap swings it
rep(`((player.wep === 0 && WEAPONS[0].res > 0) || (player.wep === 7`, `(player.wep === 12 && !riding || (player.wep === 0 && WEAPONS[0].res > 0) || (player.wep === 7`);
rep(`const rate = player.wep === 7 ? 0.36 / modF("charge") : 0.68;`, `const rate = player.wep === 7 ? 0.36 / modF("charge") : player.wep === 12 ? 0.45 * getRofMul() : 0.68;`);
rep(`(player.ads || player.charging ? 5.2 : 8.4)`, `(player.ads || player.charging ? (player.wep === 12 ? 7.2 : 5.2) : 8.4)`);
rep(`if (triggerHeld || player.wep !== 0 && player.wep !== 7) handlePrimaryFireDown(); }`, `if (player.wep === 12 && !manualFireHeld) axSwing(false); else if (triggerHeld || player.wep !== 0 && player.wep !== 7) handlePrimaryFireDown(); }`);
rep(`player.wep === 10 || player.wep === 11)) {
    if (WEAPONS`, `player.wep === 10 || player.wep === 11 || player.wep === 13 || player.wep === 14 || player.wep === 12 && !manualFireHeld)) {
    if (WEAPONS`);
rep(`  meleeCD = Math.max(0, meleeCD - rawDt); if (VM.mel < 1)`, `  stepAxe(rawDt); if (player.wep === 14 && (DR.t -= rawDt) <= 0) { DR.t = 0.12; const g = drillTarget(); if (g && g !== DR.tg && player.reloadTimer <= 0) SFX.lock(); DR.tg = g; } else if (player.wep !== 14) DR.tg = 0;
  meleeCD = Math.max(0, meleeCD - rawDt); if (VM.mel < 1)`);
rep(`$("crosshair").classList.toggle("lock", TOUCH.autoFireLock);`, `$("crosshair").classList.toggle("lock", TOUCH.autoFireLock || player.wep === 14 && DR.tg !== 0);`);
rep(`  const w = WEAPONS[player.wep]; VM.wish = 0;
`, `  const w = WEAPONS[player.wep]; VM.wish = 0;
  if (player.wep === 12) { if (player.fireCD > 0) VM.wish = Math.max(0.30, player.fireCD + 0.04); else if (riding) { showMsg("DIE AXT NUR ZU FUSS", 1.4); } else if (!player.charging) { player.charging = true; player.charge = 0; player.fullChimed = false; } return; }
`);
rep(`    else if (player.wep === 7) fireRailgun(player.charge);
  }
  player.charging = false; player.charge = 0;`, `    else if (player.wep === 7) fireRailgun(player.charge);
    else if (player.wep === 12) axSwing(player.charge > 0.6);
  }
  player.charging = false; player.charge = 0;`);
rep(`  if (state !== "PLAYING" || player.down || riding || buildMode >= 0 || fortOn() || meleeCD > 0) return;
  meleeCD = 0.7;`, `  if (state !== "PLAYING" || player.down || riding || buildMode >= 0 || fortOn() || meleeCD > 0) return; if (player.wep === 12) return axSwing(false);
  meleeCD = 0.7;`);
rep(`buildMode = -1; VM.parts.length = 0; VM.shotT = 9;`, `buildMode = -1; AX.t = 1; AX.hit = false; VM.parts.length = 0; VM.shotT = 9;`);
rep(`const showCh = (player.wep === 0 || player.wep === 7) && player.charging;`, `const showCh = (player.wep === 0 || player.wep === 7 || player.wep === 12 && player.charge > 0.25) && player.charging;`);
// ---- touch, pad, HUD
rep(`player.wep !== 9 && player.wep !== 10) {
      const f2`, `player.wep !== 9 && player.wep !== 10 && player.wep !== 14) {
      const f2`);
rep(`const maxRange = player.wep === 4 ?`, `const maxRange = player.wep === 12 ? 2.9 : player.wep === 13 ? 60.0 : player.wep === 4 ?`);
rep(`player.wep === 8 || player.wep === 10;
      if (bestD`, `player.wep === 8 || player.wep === 10 || player.wep === 14;
      if (bestD`);
rep(`filter(i => ![3, 6, 8, 9, 10].includes(i)).concat([1, 2, 11, 5, 4, 0, 7])`, `filter(i => ![3, 6, 8, 9, 10, 14].includes(i)).concat([1, 2, 13, 11, 5, 4, 0, 7, 12])`);
rep(`const specials = [10, 3, 6, 8, 9];`, `const specials = [10, 3, 14, 6, 8, 9];`);
rep('const ammoTxt = w.magMax > 0 ? `${w.mag}/${w.res}` : `${w.res}`;', 'const ammoTxt = w.magMax > 0 ? `${w.mag}/${w.res}` : resTxt(w);');
rep('if (ae) ae.textContent = ww.magMax > 0 ? `${ww.mag}` : `${ww.res}`;', 'if (ae) ae.textContent = ww.magMax > 0 ? `${ww.mag}` : resTxt(ww);');
rep('w.magMax > 0 ? `${w.mag} / ${w.res}` : w.res}`;', 'w.magMax > 0 ? `${w.mag} / ${w.res}` : resTxt(w)}`;');
rep('ww.magMax > 0 ? `${ww.mag}+${ww.res}` : `${ww.res}`;', 'ww.magMax > 0 ? `${ww.mag}+${ww.res}` : resTxt(ww);');
rep(`function renderWeaponWheel() {`, 'const resTxt = w => w.id === 12 ? "∞" : `${w.res}`;\nfunction renderWeaponWheel() {');
// ---- sounds: first the plain ones, then the recorded bank
rep(`    flamePuff() { init(); noise(0.24,`, `    axSwing(heavy) { init(); noise(heavy ? 0.30 : 0.22, heavy ? 480 : 700, 1.4, "bandpass", 0.34, 0, 1700); }, axHit(heavy) { init(); tone("sine", 120, 45, 0.16, heavy ? 0.6 : 0.4); noise(0.10, 900, 1.2, "bandpass", 0.4, 0, 300); }, axWood() { init(); tone("triangle", 210, 90, 0.10, 0.4); noise(0.08, 1300, 1.5, "bandpass", 0.35); }, axStone() { init(); tone("square", 1900, 1300, 0.12, 0.10); noise(0.07, 4200, 2, "bandpass", 0.35); },
    needle() { init(); tone("triangle", 1900, 700, 0.05, 0.13); noise(0.04, 4200, 2, "bandpass", 0.16); }, needleOff() { init(); tone("sine", 3100, 2500, 0.05, 0.05); }, needlePop() { init(); noise(0.20, 3600, 1.2, "bandpass", 0.42, 0, 900); tone("sine", 900, 160, 0.16, 0.30); }, drillSeat() { init(); tone("square", 320, 180, 0.04, 0.10); }, drillGo() { init(); tone("sawtooth", 150, 320, 0.26, 0.26); noise(0.30, 1500, 1, "bandpass", 0.36, 0, 500); }, drillBore() { init(); tone("sawtooth", 420, 760, 0.80, 0.14); }, lock() { init(); tone("sine", 1200, 1600, 0.05, 0.07); },
    flamePuff() { init(); noise(0.24,`);
rep(`    arrowHit() { play("arrowHit", { g: 1.0 }); }, arrowWood()`, `    axSwing(heavy) { play("bowShoot", { g: heavy ? 0.85 : 0.62, r: heavy ? 0.46 : 0.60, w: 0.05, v: 0.08 }); }, axHit(heavy) { play("arrowHit", { g: heavy ? 1.3 : 1.0, r: heavy ? 0.66 : 0.8, w: 0.05 }); play("bone", { g: heavy ? 0.8 : 0.35, r: 0.8, at: 0.02, w: 0.03 }); }, axWood() { play("arrowWood", { g: 1.2, r: 0.62, w: 0.12 }); play("crack", { g: 0.22, r: 1.5, w: 0.1 }); }, axStone() { play("clang", { g: 0.55, r: 1.5, w: 0.15 }); play("metal", { g: 0.5, r: 1.2 }); },
    drillSeat() { play("metal", { g: 0.42, r: 0.85, w: 0.03, v: 0.06 }); }, needle() { play("cryo", { r: own() * 1.75, g: 0.17, w: 0.06, gap: 0.05, v: 0.06 }); play("bowShoot", { r: 2.1, g: 0.34, w: 0.02, gap: 0.05, v: 0.08 }); }, needleOff() { play("casing", { g: 0.30, r: 1.4, gap: 0.05, v: 0.2 }); }, needlePop() { play("shatter", { g: 0.60, r: 1.35, w: 0.15, gap: 0.04 }); play("boom", { g: 0.40, r: 1.7, w: 0.1, gap: 0.04 }); }, drillGo() { play("grenade", { r: own() * 1.25, g: 0.9, w: 0.12 }); play("rocket", { g: 0.35, r: 1.5, w: 0.15 }); }, drillBore() { play("railCharge", { g: 0.45, r: 1.5, ref: 9, w: 0.12, v: 0.06 }); play("hiss", { g: 0.18, r: 1.4, ref: 8, w: 0.05 }); }, lock() { play("nock", { g: 0.22, r: 1.9, w: 0 }); },
    arrowHit() { play("arrowHit", { g: 1.0 }); }, arrowWood()`);
rep(`swap(w) { const big = [2, 3, 8].includes(w);`, `swap(w) { if (w === 12) { play("bowShoot", { g: 0.25, r: 0.8, w: 0.02 }); play("arrowWood", { g: 0.20, r: 0.8, w: 0.02, at: 0.16 }); return; } const big = [2, 3, 8, 14].includes(w);`);
// ---- the figure
rep(`turn: 0, one: 1 }, gun, gun];`, `turn: 0, one: 1 }, gun, gun, { up: [0.16, -0.10, 0.36], low: [0.10, -0.26, 0.30, -0.5, 0.3, 0], turn: 0.25, one: 1, axe: 1 }, gun, heavy];`);
rep(`const KICK = [0.4, 2.2, 0.9, 2.6, 0.2, 0.7, 1.8, 2.2, 3.0, 0, 1.8, 0.7]`, `const KICK = [0.4, 2.2, 0.9, 2.6, 0.2, 0.7, 1.8, 2.2, 3.0, 0, 1.8, 0.7, 0, 0.35, 1.9]`);
rep(`  if (H.stock) { // the butt plate`, `  if (H.axe) return manAxe(d, A, S, x0 => [-x0[0], x0[1], -x0[2]], aim, at);
  if (H.stock) { // the butt plate`);
rep(`// The feet keep the place the clip gives them,`, `// The axe in one hand: the same strokes as in front of the player's own eye, seen from the shoulder. The other arm balances
const AX_MAN = [0.25,-0.16,-0.34, -0.20,0.90,-0.40, -0.15,-0.40,-0.92], AX_CARRY = [0.30,-0.55,-0.16, -0.12,-0.28,-0.95, -0.05,-0.95,0.28];
function manAxe(d, A, S, B, aim, at) {
  const p = d.p, ax = p.ax || { t: 1, k: 0 }; if (p !== ME && ax.t < 1) ax.t = Math.min(1, ax.t + A.dt / 0.5);
  const rest = AX_MAN.map((v, i) => lerp(AX_CARRY[i], v, aim)), P = axPose(ax.t < 1 ? { t: ax.t, k: ax.k, from: rest } : ax, A.drw, rest), pt = clamp(A.pit, -0.9, 0.9) * aim, c = Math.cos(pt), s = Math.sin(pt);
  if (ax.t < 1 || A.drw > 0.01) { P[0] = P[0] * 0.95 + 0.03; P[1] = P[1] + 0.13; P[2] *= 0.92; }
  for (const i of [0, 3, 6]) { const y = P[i+1], z = P[i+2]; P[i+1] = y * c - z * s; P[i+2] = z * c + y * s; }
  const [X, Y, Z] = axAxes(P).map(B), O = v3.add(S, B(P)), Mg = M4.create(); for (let i = 0; i < 3; i++) { Mg[i] = X[i]; Mg[4+i] = Y[i]; Mg[8+i] = Z[i]; Mg[12+i] = O[i]; } Mg[15] = 1;
  const sh = at([-MR.SH[0], MR.SH[1], MR.SH[2]]), dv = v3.un(v3.sub(O, v3.add(sh, [-0.05, -0.28, 0.02]))), sw = ax.t < 1 ? Math.sin(Math.PI * ax.t) : 0;
  return { M: Mg, muz: [0, 0.38, 0], pole: { L: [0.9, -0.5, -0.5], R: [-0.8, -0.8, -0.25] }, R: { at: O, hd: v3.add(dv, Y, -v3.dot(dv, Y)), hu: Y, r: 0.018 }, L: { at: at([0.30 + 0.10 * sw, 1.02 + 0.20 * aim + 0.10 * sw, 0.16 + 0.14 * aim - 0.16 * sw]), hd: [-0.25, -0.45 + 0.4 * aim, 0.8], hu: [-0.2, 0.75, 0.5], r: 0.02 } };
}
// The feet keep the place the clip gives them,`);
rep(`draw: player.wep === 0 && !!player.charging,`, `draw: (player.wep === 0 || player.wep === 12) && !!player.charging, ax: AX,`);
// ---- other players (page and client.js)
net(`(player.wep === 0 && player.charging ? 256 : 0)`, `((player.wep === 0 || player.wep === 12) && player.charging ? 256 : 0)`);
net(`for (const k of ["x", "y", "z", "vx", "vy", "vz", "grav", "life", "seed"]) q[k] = r3(p[k] || 0);`, `for (const k of ["x", "y", "z", "vx", "vy", "vz", "grav", "life", "seed"]) q[k] = r3(p[k] || 0); if (p.tg) q.tg = p.tg; if (p.deep) q.deep = p.deep;`);
net(`    manRaise(p); const m = gunPos(p), S = () => SFX.from({ x: p.x, z: p.z });
`, `    if (w === 13) return nailBurst(x, y, z);
    if (w === 12) { p.ax = { t: 0, k: clamp(x | 0, 0, 2) }; manRaise(p); return SFX.from({ x: p.x, z: p.z }).axSwing(x > 1); }
    manRaise(p); const m = gunPos(p), S = () => SFX.from({ x: p.x, z: p.z });
`);
net(`flashAt(m, 1, 0.72, 0.24, 2.4); } else {`, `flashAt(m, 1, 0.72, 0.24, 2.4); } else if (T === "needle") { S.needle(); flashAt(m, 0.25, 1, 0.35, 1.4); } else {`);
net(`new Set(["arrow", "rocket", "cluster", "nuke", "blackhole"])`, `new Set(["arrow", "rocket", "cluster", "nuke", "blackhole", "drill"])`);
net(`q.life <= 10;`, `q.life <= 10 && (q.tg === undefined || KIND.n(q.tg)) && (q.deep === undefined || KIND.n(q.deep));`);
net(`else if (q.type === "cluster") s.grenadeLaunch();`, `else if (q.type === "cluster") s.grenadeLaunch(); else if (q.type === "drill") s.drillGo();`);
net(`orbitalMesh, grenadeLauncherMesh, cryoRifleMesh];`, `orbitalMesh, grenadeLauncherMesh, cryoRifleMesh, axOldMesh(), cryoRifleMesh, grenadeLauncherMesh];`);
rep('$("ammoVal").textContent = w.magMax > 0 ? `${w.mag} / ${w.res}` : `${w.res}`;', '$("ammoVal").textContent = w.magMax > 0 ? `${w.mag} / ${w.res}` : resTxt(w);');
rep(`keyHint("Gedrückt halten • [RMB] ADS")`, `w.id === 12 ? "Tippen: Hieb • Halten: Wucht" : keyHint("Gedrückt halten • [RMB] ADS")`);
// ---- workshop
rep(`["A_spike", "Eisdorn", 160, { }, { e: [["Schaden +20 %", 1], ["Bremst nur halb so lang", 0]] }]]
};`, `["A_spike", "Eisdorn", 160, { }, { e: [["Schaden +20 %", 1], ["Bremst nur halb so lang", 0]] }]],
  13: [["L_long", "Langer Lauf", 150, { spread: 0.5, v: 1.3, ads: 0.8, snd: 0.94 }, { z: 0.12 }], SCOPE(130), ["M_big", "60er Magazin", 130, { mag: 1.5, rel: 1.2 }, { mv: 1 }], ["A_burst", "Sprengdorn", 180, { }, { e: [["Schon 5 Nadeln zünden zusammen", 1], ["Die Zündung ist 20 % schwächer", 0]] }]],
  14: [["L_long", "Lange Rohre", 160, { spd: 1.5, rof: 0.9, snd: 0.92 }, { z: 0.17 }], ["A_deep", "Tiefbohrer", 190, { }, { e: [["Bohrt viel länger", 1], ["Kleinere Explosion", 0]] }], ["A_split", "Splitterkopf", 170, { rad: 1.6 }, { e: [["Stärkere Explosion", 1], ["Bohrt nur kurz", 0]] }]]
};`);
// ---- room for fifteen in the ring and in the texts
rep(`WAFFEN-AUSWAHL (12 WAFFEN)`, `WAFFEN-AUSWAHL (15 WAFFEN)`);
rep(`&bull; 12 Waffen &bull;`, `&bull; 15 Waffen &bull;`);
rep("(Math.sin(a) * 235)", "(Math.sin(a) * 300)");
rep("(Math.cos(a) * 215)", "(Math.cos(a) * 238)");
rep("scale(${Math.min(1, window.innerHeight / 590)})", "scale(${Math.min(1, window.innerHeight / 640)})");
rep(`player.fullChimed = false; SFX.bowDraw(); }

  // Auto-fire`, `player.fullChimed = false; if (player.wep !== 12) SFX.bowDraw(); }

  // Auto-fire`);
rep(`{ player.fullChimed = true; SFX.bowFull(); }`, `{ player.fullChimed = true; if (player.wep === 12) SFX.axReady(); else SFX.bowFull(); }`);
rep(`projs = []; stuckArrows = [];`, `projs = []; stuckArrows = []; nailPops.length = 0; DR.tg = 0;`);
rep(`    axSwing(heavy) { init();`, `    axReady() { init(); tone("sine", 160, 120, 0.06, 0.10); }, axSwing(heavy) { init();`);
rep(`    axSwing(heavy) { play(`, `    axReady() { play("step", { g: 0.35, r: 0.8, w: 0 }); }, axSwing(heavy) { play(`);
// the whole trunk of the figure goes with the stroke
rep(`  A.idle += dt / 4; A.dt = dt;
`, `  A.idle += dt / 4; A.dt = dt; { const x = held.wep === 12 && p.ax && p.ax.t < 1 && !p.down ? p.ax : null, w = x ? vmKey(x.t, [[0, 0], [0.20, -1], [0.46, 1.25], [0.62, 1.05], [1, 0]])[0] : 0, u = held.wep === 12 ? A.drw : 0; A.axY = x && x.k < 2 ? (x.k ? -1 : 1) * w * 0.40 : 0; A.axP = x && x.k === 2 ? (w < 0 ? w * 0.16 : w * 0.30) : -0.10 * u; }
`);
rep(`qAx([0,1,0], twist * 0.45 - hs * 0.32), qAx([1,0,0], -trunkPit * 0.5`, `qAx([0,1,0], twist * 0.45 - hs * 0.32 + A.axY), qAx([1,0,0], A.axP - trunkPit * 0.5`);
rep(`if (i === J.s2) o = qMul([0,0,0,0], qAx([0,1,0], -hs * 0.30), o);`, `if (i === J.s2) { o = qMul([0,0,0,0], qAx([0,1,0], -hs * 0.30 + A.axY * 0.5), o); if (A.axP) o = qMul([0,0,0,0], qAx([1,0,0], A.axP * 0.6), o); }`);
rep(`if (w.mag > 0 || player.reloadTimer > 0 && (!G.front || player.reloadTimer < player.reloadDur * 0.5)) drawPart(G, "load", modelM); if (w.id === 14) {`, `if (w.id === 14 && player.reloadTimer > 0) { } else if (w.mag > 0 || player.reloadTimer > 0 && (!G.front || player.reloadTimer < player.reloadDur * 0.5)) drawPart(G, "load", modelM); if (w.id === 14 && player.reloadTimer <= 0) {`);
rep(`    if (L && reloading && G.seat) { // to the magazine`, `    if (reloading && player.wep === 14) { drillLoad(G, drawAt, K, H, relProg); gl.uniform1f(wU.uMetal, 0.78); return; }
    if (L && reloading && G.seat) { // to the magazine`);
rep(`      TOUCH.dryLock = w.mag + w.res <= 0 && near <= maxRange;`, `      if (player.wep === 12 && near > maxRange) { const t = axTargets(false).find(t => !calm(t.d)); if (t) near = 0.41; }   // the swing also takes what stands beside the crosshair
      TOUCH.dryLock = w.mag + w.res <= 0 && near <= maxRange;`);
// fifteen slots do not fit between the two boxes of a small window: then only the weapon in hand and its neighbours
rep(`#wepBar .ws.fresh{display:block!important`, `@media(max-width:1180px){body:not(.pad-on) #wepBar:not(.few) .ws:not(.act):not(:has(+ .ws.act)):not(.ws.act + .ws){display:none}}
#wepBar .ws.fresh{display:block!important`);
rep(`(player.wep === 1 ? VM.sg.tot : w.reloadT)`, `(player.wep === 1 ? VM.sg.tot : player.wep === 14 ? drillPlan() : w.reloadT)`);
rep(`    player.reloadTimer -= rawDt;
`, `    player.reloadTimer -= rawDt; if (player.wep === 14) drillSeat();
`);
rep(`if (player.reloadTimer > 0) { if (player.wep !== 1 || w.mag <= 0) return;`, `if (player.reloadTimer > 0) { if (player.wep !== 1 && player.wep !== 14 || w.mag <= 0) return;`);
// a drill that bursts inside an animal throws no rock and digs no hole
rep(`explode(sa.x, sa.y, sa.z, sa.splash, sa.splashDmg, false, 0); if (sa.fire`, `explode(sa.x, sa.y, sa.z, sa.splash, sa.splashDmg, false, sa.drill && sa.dino ? -1 : 0); if (sa.fire`);
rep(`else { fireBlast(x, y, z, isBig ? 6.6 : 3.7, isBig); const gy = getHeight(x, z); if (y - gy < 2.5) {`, `else { fireBlast(x, y, z, isBig ? 6.6 : shrapnelCnt < 0 ? 2.5 : 3.7, isBig); const gy = getHeight(x, z); if (shrapnelCnt < 0) { spawnMeat(x, y, z, 5, 6, 0.45); spawnBurst(x, y, z, 14, "spark", 9); } else if (y - gy < 2.5) {`);
rep(`if (!wetHit && y - getHeight(x, z) < 2.5) deformTerrain(`, `if (!wetHit && !(shrapnelCnt < 0) && y - getHeight(x, z) < 2.5) deformTerrain(`);
net(`clamp(n || 0, 0, 12)`, `clamp(n || 0, -1, 12)`);
