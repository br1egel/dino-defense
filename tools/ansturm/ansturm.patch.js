rep(`// ---- every frame -------------------------------------------------------------------------------------------------
function fortStep(dt) {
  fortDay(dt); fortNightEnd(dt);`, f('ansturm.js') + `
// ---- every frame -------------------------------------------------------------------------------------------------
function fortStep(dt) {
  fortDay(dt); fortNightEnd(dt); fortSway(dt); if (curMissionIdx === FORT_MIS && ((fortStoreT += dt) > 8 || nextWaveTimer > 0 && nextWaveTimer < 0.25 && fortStoreT > 1)) { fortStoreT = 0; fortStore(); } if (curMissionIdx === FORT_MIS && nextWaveTimer > 0 && nextWaveTimer < 0.25) bannerTimer = Math.min(bannerTimer, 0.2);`);
// ---- walls
rep(`fortDirtyHp = true; fortShow(p, "hit"); if (p.hp <= 0) fortRemove(p);`, `fortDirtyHp = true; fortKick(p, dmg, at); fortShow(p, "hit"); if (p.hp <= 0) fortRemove(p);`);
net(`if (h < p.hp - 0.5) fortShow(p, "hit");`, `if (h < p.hp - 0.5) { if (!(runTime - p.kickT < 0.8)) fortKick(p, p.hp - h); fortShow(p, "hit"); }`);
rep(`else if (what === "gone") { if (wood)`, `else if (what === "gone" && p.k < 3) { if (wood) S().treeFall(d); else if (p.tier === 2) S().armorClang(); else { S().shatter(d); S().thud(true); } fortFall(p); spawnDebrisBurst(p.x, p.y + 0.4, p.z, 5, mat, 5); spawnBurst(p.x, p.y + 0.5, p.z, 10, "dust", 5); }
  else if (what === "gone") { if (wood)`);
rep(`function fortReset() { forts = [];`, `function fortReset() { fortFalls.length = 0; ramCry = 0; forts = [];`);
// one more number per part: how far it leans
rep(`  for (const p of forts) { if (!put(p)) continue; const L = p.lv ? 1 : 0; put(p, fortName(p), p.x, p.y, p.z, p.yaw, L);`, `  for (const p of fortFalls.length ? [...forts, ...fortFalls] : forts) { if (!put(p)) continue; const L = p.lv ? 1 : 0, [ln, off] = p.k < 3 ? fortLean(p) : [0, 0], X = p.x + p.sn * off, Z = p.z + p.cs * off, lf = p.leaf || p.k === 2 && [fortLeaf(p, 0), fortLeaf(p, 1)]; put(p, p.fall ? p.nm : fortName(p), X, p.y, Z, p.yaw, L, ln);`);
rep(`put(p, fortLeaf(p, 0), p.x - p.cs * 0.94, p.y, p.z + p.sn * 0.94, p.yaw + a, L); put(p, fortLeaf(p, 1), p.x + p.cs * 0.94, p.y, p.z - p.sn * 0.94, p.yaw - a, L);`, `const la = p.fall ? ln : ln * (1 - p.open); put(p, lf[0], X - p.cs * 0.94, p.y, Z + p.sn * 0.94, p.yaw + a, L, la); put(p, lf[1], X + p.cs * 0.94, p.y, Z - p.sn * 0.94, p.yaw - a, L, la);`);
rep(`  fortParts((p, name, x, y, z, yaw, L) => {`, `  fortParts((p, name, x, y, z, yaw, L, ln = 0) => {`);
rep(`  fortParts((p, name, x, y, z, yaw) => {`, `  fortParts((p, name, x, y, z, yaw, L, ln = 0) => {`);
rep(`g.at.push(x, y, z, yaw);`, `g.at.push(x, y, z, yaw, ln);`, 2);
rep(`if (!gearLight) fortBuildNext(); if (!forts.length) return;`, `if (!gearLight) fortBuildNext(); if (!forts.length && !fortFalls.length) return;`);
rep(`function fortShadow(c) {
  if (!forts.length) return;`, `function fortShadow(c) {
  if (!forts.length && !fortFalls.length) return;`);
rep(`gl.enableVertexAttribArray(loc); gl.vertexAttribDivisor(loc, 1);
  for (const g of G.values())`, `for (const q of [loc, loc + 1]) { gl.enableVertexAttribArray(q); gl.vertexAttribDivisor(q, 1); }
  for (const g of G.values())`);
rep(`gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 16, g.o * 4); gl.drawArraysInstanced(gl.TRIANGLES, 0, g.m.count, g.at.length / 4); }
  gl.vertexAttribDivisor(loc, 0); gl.disableVertexAttribArray(loc);`, `gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 20, g.o * 4); gl.vertexAttribPointer(loc + 1, 1, gl.FLOAT, false, 20, g.o * 4 + 16); gl.drawArraysInstanced(gl.TRIANGLES, 0, g.m.count, g.at.length / 5); }
  for (const q of [loc, loc + 1]) { gl.vertexAttribDivisor(q, 0); gl.disableVertexAttribArray(q); }`);
rep(`uniform float uInst;
void main() { float c = cos(aInst.w), s = sin(aInst.w); vec4 w = uInst > 0.5 ? vec4(aInst.x + aPos.x * c + aPos.z * s, aInst.y + aPos.y, aInst.z - aPos.x * s + aPos.z * c, 1.0)`, `in float aLean;
uniform float uInst;
void main() { float c = cos(aInst.w), s = sin(aInst.w), lc = cos(aLean), ls = sin(aLean); float py = abs(aLean) > 0.2 ? max(aPos.y, -0.03) : aPos.y; vec2 q = vec2(py * lc - aPos.z * ls, aPos.z * lc + py * ls); vec4 w = uInst > 0.5 ? vec4(aInst.x + aPos.x * c + q.y * s, aInst.y + q.x, aInst.z - aPos.x * s + q.y * c, 1.0)`);
rep(`void main() { fragColor = vec4(1.0); }\`, ["aPos", "aInst"]);`, `void main() { fragColor = vec4(1.0); }\`, ["aPos", "aInst", "aLean"]);`);
rep(`in vec4 aInst;
uniform mat4 uProj, uView, uModel;
uniform float uInst;
out vec3 vWorld, vNorm, vCol, vLoc;`, `in vec4 aInst;
in float aLean;   // turned about its foot
uniform mat4 uProj, uView, uModel;
uniform float uInst;
out vec3 vWorld, vNorm, vCol, vLoc;`);
rep(`mat4 M = uInst > 0.5 ? mat4(ci, 0.0, -si, 0.0, 0.0, 1.0, 0.0, 0.0, si, 0.0, ci, 0.0, aInst.xyz, 1.0) : uModel;`, `float lc = cos(aLean), ls = sin(aLean); mat4 M = uInst > 0.5 ? mat4(ci, 0.0, -si, 0.0, si * ls, lc, ci * ls, 0.0, si * lc, -ls, ci * lc, 0.0, aInst.xyz, 1.0) : uModel;`);
rep(`["aPos", "aNorm", "aUV", "aCol", "aHeat", "aInst"]);`, `["aPos", "aNorm", "aUV", "aCol", "aHeat", "aInst", "aLean"]);`);
// ---- animals
rep(`    if (d.leaping) {
      d.vy -= 21 * dt;`, `    tailStep(d, dt, distEar); if (ramStep(d, dt, fright || goFirst ? null : tgtObj, distEar)) { /* throws itself against the wall */ }
    else if (d.leaping) {
      d.vy -= 21 * dt;`);
rep(`else if (atWall) fortHit(tgtObj,`, `else if (atWall && d.kind === 7) { d.clubT = 0.5; d.clubP = tgtObj; d.clubD = (dmgTable[7] || 14) * FORT_BITE[7]; }
      else if (atWall) d.rmN = (d.rmN || 0) + 1, fortHit(tgtObj,`);
rep(`  M4.trsY(out, d.x, d.y - (d.dip ? 1 - legLen(1.39 * d.dip) : 0) * H * 0.95 * d.scale, d.z, d.yaw, d.scale, d.scale, d.scale);`, `  const sl = d.slam; M4.trsY(out, d.x, d.y + (sl ? sl[1] * d.scale : 0) - (d.dip ? 1 - legLen(1.39 * d.dip) : 0) * H * 0.95 * d.scale, d.z, d.yaw + (sl ? sl[2] : 0), d.scale, d.scale, d.scale);`);
rep(`  const roll = d.lean ? (d.tilt ? d.tilt[1] : 0) + d.lean[0] + lame * (d.cut[2] ? 0.34 : -0.34) : 0, pit = d.lean ? (d.tilt ? d.tilt[0] : 0) + d.lean[1] + Math.min(1, d.dip || 0) * 0.16 : 0;`, `  const roll = d.lean ? (d.tilt ? d.tilt[1] : 0) + d.lean[0] + lame * (d.cut[2] ? 0.34 : -0.34) + (sl ? sl[3] : 0) : 0, pit = d.lean ? (d.tilt ? d.tilt[0] : 0) + d.lean[1] + Math.min(1, d.dip || 0) * 0.16 + (sl ? sl[0] : 0) : 0;`);
rep(`      // damped springs: neck, tail and torso swing away from the hit and recover
`, `      ramPose(d, dt);
      // damped springs: neck, tail and torso swing away from the hit and recover
`);
rep(`    A.gait += dt * (1 - 0.35 * (A.sw || 0))`, `    A.gait += dt * (d.rph === 1 ? -1 : 1) * (1 - 0.35 * (A.sw || 0))`);
// ---- over the net: the phase in spare bits, the blow as a sound
net(`d.kind < 8 ? (d.spotT > runTime ? 1 : 0) :`, `d.kind < 8 ? (d.spotT > runTime ? 1 : 0) | (d.rph || 0) << 1 :`);
net(`if (d.kind < 8) d.spotT = a[14] ? runTime + 1 : 0;`, `if (d.kind < 8) { d.spotT = a[14] & 1 ? runTime + 1 : 0; d.rph = a[14] >> 1 & 7; }`);
net(`else if (d && name === "hunt") {`, `else if (d && name === "ram") ramHeard(d, dist); else if (d && name === "hunt") {`);
// ---- kept on the disk
rep(`if (curMissionIdx === FORT_MIS && generator && wave < FORT_NIGHTS) fortKeep();`, `if (curMissionIdx === FORT_MIS && generator && wave < FORT_NIGHTS) { fortKeep(); if (!NET.on) fortWrite(fortPause()); }`);
rep(`nextWaveTimer = fortPause(); fortMat = s.mat; generator.hp = Math.max(s.gen, generator.maxHp * 0.6);`, `const on = s.left !== undefined; nextWaveTimer = on ? clamp(s.left, 10, 100) : fortPause(); delete s.left; s.spent = 0; fortMat = s.mat; generator.hp = on && s.gen > 1 ? s.gen : Math.max(s.gen, generator.maxHp * 0.6); if (!NET.on) { s.gen = generator.hp; if (fortWrite(nextWaveTimer)) { PROG.credits += pay; saveProgress(); } else if (fortMine) showMsg("SPEICHER VOLL, DIE FESTUNG WIRD NICHT GESICHERT", 5); }`);
rep(`forts = s.parts.map(a => fortMake(fortNid++, ...a)); fortReindex();`, `forts = s.parts.map(a => fortMake(fortNid++, ...a)); fortReindex(); fortRoom();`);
rep(`  if (missionIdx !== undefined) startMission(missionIdx);
  setScreen("PLAYING");`, `  if (missionIdx !== undefined) { const at = curMissionIdx; curMissionIdx = missionIdx; if (!fortResume()) fortBack = false; curMissionIdx = at; startMission(missionIdx); }
  setScreen("PLAYING");`);
rep(`function setScreen(next) {
`, `function setScreen(next) {
  if (state === "PLAYING" && next !== "PLAYING") fortStore(); if (next === "LOSE") fortLost();
`);
rep(`  misProg.done = true; spawnQueue.length = 0; NET.ended("done");`, `  if (curMissionIdx === FORT_MIS && !NET.on && fortMine) fortForget();
  misProg.done = true; spawnQueue.length = 0; NET.ended("done");`);
rep(`      <button class="btn" id="btnPlay">Einzelspieler starten</button>`, `      <button class="btn" id="btnPlay">Einzelspieler starten</button>
      <button class="btn sec hidden" id="btnFortNew">Festung neu beginnen</button>`);
rep(`$("btnPlay").addEventListener("click", () => startPlayFromUI(curMissionIdx));`, `$("btnPlay").addEventListener("click", () => startPlayFromUI(curMissionIdx));
{ let armed = 0; $("btnFortNew").addEventListener("click", () => { const b = $("btnFortNew"); if (!armed) { b.textContent = "Wirklich neu? Nochmal drücken"; armed = setTimeout(() => { armed = 0; fortMenu(); }, 3000); return; } clearTimeout(armed); armed = 0; fortForget(); fortFresh = true; startPlayFromUI(FORT_MIS); }); }
window.addEventListener("pagehide", () => { if (state === "PLAYING") fortStore(); });`);
rep(`    c.classList.toggle("sel", c.dataset.diff === PROG.difficulty);
  }
}`, `    c.classList.toggle("sel", c.dataset.diff === PROG.difficulty);
  }
  fortMenu();
}`);
rep(`  $("startScr").classList.toggle("hidden", next !== "START");`, `  if (next === "START") renderMissionChips(); $("startScr").classList.toggle("hidden", next !== "START");`);
rep(`PROG.allWep = false; curMissionIdx = 0;`, `PROG.allWep = false; curMissionIdx = 0; fortForget();`);
// they see from further off which part they will have to break, and keep running
rep(`if (Math.hypot(w.x - d.x, w.z - d.z) < 3.6 && !fortBlock`, `if (Math.hypot(w.x - d.x, w.z - d.z) < 5.6 && !fortBlock`);
rep(`Math.max(0.2, p.hp / p.maxHp))); fortRemove(p); return true; }`, `Math.max(0.2, p.hp / p.maxHp))); p.own = true; fortRemove(p); return true; }`);   // taken down by hand it hurts nobody
// ---- the sound of a body against the wall
rep(`    stomp(dist) { if (!ctx) return;`, `    slam(dist, kind) { if (!ctx) return; const a = clamp(1 - dist / 70, 0.05, 1) * (kind === 2 ? 1 : kind === 4 ? 0.25 : 0.7); tone("sine", kind === 2 ? 70 : 105, 30, 0.26, 0.6 * a); noise(0.18, kind === 2 ? 260 : 420, 0.8, "lowpass", 0.4 * a); },
    stomp(dist) { if (!ctx) return;`);
rep(`thud(big) { play(big ? "stomp" : "bodyFall"`, `slam(dist, kind) { const g = kind === 2 ? 1.25 : kind === 4 ? 0.35 : 1.0; near(dist, { n: "bodyFall", g: 1.5 * g, r: kind === 2 ? 0.6 : kind === 4 ? 1.3 : 0.8, ref: 14, w: 0.15, gap: 0.05, v: 0.08 }); if (kind !== 4) near(dist, { n: "stomp", key: "slam", g: 0.8 * g, r: kind === 2 ? 0.85 : 1.3, ref: 14, w: 0.15, gap: 0.08, v: 0.08 }); }, thud(big) { play(big ? "stomp" : "bodyFall"`);
// ---- old browsers without WebGL2 draw the fortress through the extension
rep(`if (!gl) {
  $("startScr").classList.add("hidden"); $("boot").remove();`, `if (gl && !isWebGL2) { const e = gl.getExtension("ANGLE_instanced_arrays"); if (e) { gl.vertexAttribDivisor = (i, n) => e.vertexAttribDivisorANGLE(i, n); gl.drawArraysInstanced = (m, f, c, n) => e.drawArraysInstancedANGLE(m, f, c, n); } }
if (!gl) {
  $("startScr").classList.add("hidden"); $("boot").remove();`);
net(`N.on = N.live = N.vs = false; N.mode = "koop"; N.diff = null;`, `fortMine = false; /* the fortress of the room is not the one on the disk */ N.on = N.live = N.vs = false; N.mode = "koop"; N.diff = null;`);
net(`["roar", "stomp", "acidSpit",`, `["roar", "cry", "stomp", "acidSpit",`);
// the call before the run-up is higher and shorter than the usual one
rep(`    slam(dist, kind) { if (!ctx) return;`, `    cry(dist, kind) { this.roar(dist, kind); },
    slam(dist, kind) { if (!ctx) return;`);
rep(`slam(dist, kind) { const g = kind === 2`, `cry(dist, kind) { if (kind === 2) { REC.roar(dist, 2); return; } near(dist, { n: kind === 1 ? "alpha" : kind === 4 ? "compy" : kind === 6 ? "stalker" : "raptor", g: kind === 4 ? 0.45 : 0.75, r: kind === 1 ? 1.28 : 1.22, ref: 13, w: 0.25, v: 0.05, gap: 0.16 }); }, slam(dist, kind) { const g = kind === 2`);
rep(`if (fortSpent && !NET.on) { /* in a room everybody paid for their own */ PROG.credits += fortSpent; fortSpent = 0; saveProgress(); }`, `const pay = NET.on ? 0 : fortSpent; if (!NET.on) fortSpent = 0; /* in a room everybody paid for their own */`);
// what is underground stays there when a wall falls
rep(`vec4 wp = M * vec4(aPos, 1.0), vp = uView * wp;
  gl_Position = uProj * vp;
  vLoc = aPos; vWorld = wp.xyz; vDist = length(vp.xyz); vNorm = mat3(M) * aNorm; vUV = aUV; vCol = aCol; vMat = aHeat;`, `vec3 ap = aPos; if (uInst > 0.5 && abs(aLean) > 0.2) ap.y = max(ap.y, -0.03); vec4 wp = M * vec4(ap, 1.0), vp = uView * wp;
  gl_Position = uProj * vp;
  vLoc = aPos; vWorld = wp.xyz; vDist = length(vp.xyz); vNorm = mat3(M) * aNorm; vUV = aUV; vCol = aCol; vMat = aHeat;`);
// those at the wall keep quiet while one of them calls for the run-up
rep(`if (d.roarCD <= 0 && distRealP < (isRex ? 88 : 48)) {`, `if (d.roarCD <= 0 && distRealP < (isRex ? 88 : 48) && !(d.fw && d.fw.part && runTime < ramCry)) {`);
rep(`const stopR = atWall ? (isRex ? 5.7 : d.kind === 7 ? 2.8`, `const stopR = atWall ? (isRex ? 5.7 : d.kind === 7 ? 1.9`);
net(`if (state === "PLAYING") setScreen("START"); try { history`, `if (state === "PLAYING" || curMissionIdx === FORT_MIS && state !== "START") setScreen("START"); try { history`);
// at a wall the ankylosaur waits with its first swing until the club reaches
rep(`const atkR = isRex ? 8.2 : (d.kind === 7 ? 4.4`, `const atkR = isRex ? 8.2 : (d.kind === 7 ? (atWall ? 2.3 : 4.4)`);
