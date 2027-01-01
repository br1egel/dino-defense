// ---- code block, kinds ----
rep("// Runs `then` once the model of this kind is there", f('krieger.js') + "// Runs `then` once the model of this kind is there");
rep(`for (const k in WILD) WILD[k].props.metal = 0;`, `for (const k of [14, 15, 16]) WILD[k] = { file: "krieger", mesh: () => buildWarMesh(k), hp: [120, 190, 420][k - 14], scale: k === 16 ? [1.17, 0.04] : k === 15 ? [1.04, 0.05] : [0.97, 0.07], pay: [[150, 34, 38], [230, 50, 56], [700, 130, 140]][k - 14], body: 1.4, kick: 0.9, wide: 0.22, bite: [0, 0.95], snd: { n: "alpha", g: 0.62, ref: 14, w: 0.3, r: k === 16 ? 0.82 : 1.22, gap: 0.3, v: 0.08 }, ball: [0.20, 1.74, 0.12, 1.22, 0.30],
  props: { hipX: 0.112, hipY: 0.97, neckY: 1.52, neckZ: 0.12, upright: true, rough: 0.60, rim: [1.0,0.92,0.75] }, rest: [[0,1.40,0.05],[0,0.97,-0.03],0.17,1.18,[0,1.18,-0.10]], rad: [0.15,0.13,0.09,0.10] };
for (const k in WILD) WILD[k].props.metal = 0;`);
rep(`const getGiantMesh = k => { if`, `const getGiantMesh = k => { if (k > 14 && giantMesh[14] && giantMesh[14].skin) k = 14; if`);
rep(`function needGiant(kind, then) {`, `function needGiant(kind, then) {
  if (kind > 14) kind = 14;`);
rep(`const calm = d => d.kind >= 8 && !(d.angry > 0);`, `const calm = d => !hunts(d.kind) && !(d.angry > 0);`);
rep(`Object.assign({ tint: hueOf(d) }, WILD[d.kind].props)`, `Object.assign({ tint: d.kind > 13 ? warTint(d) : hueOf(d) }, WILD[d.kind].props)`);
// ---- skeleton ----
rep(`  const A = d.anim || (d.anim = { M: new Float32Array(K.nb * 12), gait: Math.random(), idle: Math.random(), run: 0, bite: 9,`, `  if (d.kind > 13) return warPose(d, dt, K);
  const A = d.anim || (d.anim = { M: new Float32Array(K.nb * 12), gait: Math.random(), idle: Math.random(), run: 0, bite: 9,`);
// ---- bodies ----
rep(`(d.kind > 11 ? 1.6 : dp.girth ? 4.4 : dp.mesh.skin ? 0.5 : 2.1)`, `(dp.upright ? 2.7 : d.kind > 11 ? 1.6 : dp.girth ? 4.4 : dp.mesh.skin ? 0.5 : 2.1)`);
rep(`  if (dp.mesh.skin && !dp.girth && !blast) { const R = d.rag, lo =`, `  if (dp.mesh.skin && !dp.girth && !blast && !dp.upright) { const R = d.rag, lo =`);
rep(`  if (d.kind > 11) { P[4] = P[5] = P[6] = P[7] = 0; return; }`, `  if (d.kind > 11 && d.kind < 14) { P[4] = P[5] = P[6] = P[7] = 0; return; }`);
rep(`(d.kind === 2 || d.kind >= 8 ? 0.2 : R.flank`, `(d.kind === 2 || !hunts(d.kind) ? 0.2 : R.flank`);
rep(`d.kind !== 3 && d.kind < 8 && d.partDmg[h.part] > d.maxHp * 0.7`, `d.kind !== 3 && hunts(d.kind) && d.partDmg[h.part] > d.maxHp * 0.7`);
rep(`if (d.kind < 8 && getDinoMeshAndProps(d).mesh.skin) r *= 0.32`, `if (hunts(d.kind) && getDinoMeshAndProps(d).mesh.skin) r *= 0.32`);
rep(`r *= (d.kind >= 8 ? Math.pow(H * d.scale, 0.65)`, `r *= (!hunts(d.kind) ? Math.pow(H * d.scale, 0.65)`);
rep(`const huge = d.kind === 2 || d.kind >= 8;`, `const huge = d.kind === 2 || !hunts(d.kind);`);
rep(`(r.k <= 1 && d.anim && d.kind < 8 ? 0.12 : 1)`, `(r.k <= 1 && d.anim && hunts(d.kind) ? 0.12 : 1)`);
rep(`d.anim && d.kind < 8 ? `, `d.anim && hunts(d.kind) ? `, 4);
rep(`(d.kind > 9 ? 0.18 : d.kind === 9`, `(d.kind > 13 ? 0.7 : d.kind > 9 ? 0.18 : d.kind === 9`);
rep(`if (!o.burnTick && d.hp > 0 && d.kind !== 3 && d.kind < 7 && h) {`, `if (!o.burnTick && d.hp > 0 && d.kind !== 3 && d.kind !== 7 && hunts(d.kind) && h) {`);
rep(`  if (d.kind !== 2 && d.kind !== 3 && d.kind < 8) {
    if (d.frozenDead`, `  if (d.kind !== 2 && d.kind !== 3 && hunts(d.kind)) {
    if (d.frozenDead`);
rep(`startRagdoll(d, fx * cap, d.kind < 8 && getDinoMeshAndProps(d).mesh.skin && !o.fromExplode ? 0.15`, `startRagdoll(d, fx * cap, hunts(d.kind) && getDinoMeshAndProps(d).mesh.skin && !o.fromExplode ? 0.15`);
rep(`o.fromExplode && d.kind !== 2 && d.kind < 8);`, `o.fromExplode && d.kind !== 2 && hunts(d.kind));`);
rep(`r = kind > 11 ? 0.05 : rig.H * (kind >= 8 ? 0.068 : 0.075)`, `r = kind > 11 ? 0.05 : rig.H * (!hunts(kind) ? 0.068 : 0.075)`);
// ---- damage ----
rep(`  const P = rig.pts;
  if (!rig.hull) buildHull(rig, d.kind);`, `  const P = rig.pts, sh = d.kind === 15 ? shieldRay(d, ox, oy, oz, dir, maxT) : -1; if (sh > 0) maxT = sh;
  if (!rig.hull) buildHull(rig, d.kind);`);
rep(`  return any ? { t: bt, head: !!bh } : null;`, `  return any ? { t: bt, head: !!bh } : sh > 0 ? { t: sh, head: false } : null;`);
rep(`  let armorDeflect = false;
`, `  let armorDeflect = false; const st = d.kind === 15 && d.shHp > 0 ? shieldTakes(d, kx, kz, hitX, hitY, hitZ, o) : null;
  if (st) { const hit = dmg * st.wear; dmg *= st.through; isHead = false; armorDeflect = st.through < 0.3; kx *= 0.25; kz *= 0.25; if (net === 1) { d.shHp -= hit; if (d.shHp <= 0) shieldBreak(d); else if (hit > 90) d.stagger = Math.max(d.stagger, 0.35); } }
`);
rep(`  if (d.kind >= 8) provoke(d, dmg, o);
  const kbScale = d.kind >= 8 ? 0 :`, `  if (!hunts(d.kind)) provoke(d, dmg, o);
  const kbScale = !hunts(d.kind) ? 0 : d.kind > 13 ? 0.7 :`);
rep(`if (o.ky && d.kind !== 2 && d.kind < 8)`, `if (o.ky && d.kind !== 2 && hunts(d.kind))`);
rep(`  if (d.kind !== 2 && d.kind < 7) d.stagger = Math.max(d.stagger, dmg > 45 ? 0.24 : 0.08);`, `  if (d.kind !== 2 && d.kind !== 7 && hunts(d.kind) && dmg > 0) d.stagger = Math.max(d.stagger, dmg > 45 ? 0.24 : 0.08);`);
rep(`else if (armorDeflect) { $("hsText").textContent = "GEPANZERT! KOPF ZIELEN!";`, `else if (armorDeflect) { $("hsText").textContent = st ? "SCHILD! BEINE ODER FLANKE!" : "GEPANZERT! KOPF ZIELEN!";`);
rep(`  if (d.kind !== 2 && d.kind < 7 && d.kind !== 3 && d.hp > 0) for (const q of [4, 2, 3])`, `  if (d.kind !== 2 && d.kind < 7 && d.kind !== 3 && d.hp > 0) for (const q of [4, 2, 3])`);
rep(`share >= 0.25 || (d.kind < 8 && !o.beast)) kills++;`, `share >= 0.25 || (hunts(d.kind) && !o.beast)) kills++; if (d.kind === 16) leaderDown(d);`);
rep(`    if (!NET.guest && d.kind < 8) d.drop = dropOf(d);`, `    if (!NET.guest && hunts(d.kind)) d.drop = dropOf(d);`);
rep(`  if (d.kind === 2) return "NUKE";
`, `  if (d.kind === 2) return "NUKE";
  if (d.kind === 16 || d.kind > 13 && Math.random() < 0.45) return NET.low() && Math.random() < 0.5 ? "HP" : "AMMO";
`);
rep(`(d.kind === 2 || d.kind >= 8 ? 0.25 : 1)); continue; }
    const dist = d.kind >= 8 ? blastGap`, `(d.kind === 2 || !hunts(d.kind) ? 0.25 : 1)); continue; }
    const dist = !hunts(d.kind) ? blastGap`);
rep(`Math.max(0.25, 1 - dist / (radius + 2.8)) * (d.kind >= 8 ? 1 :`, `Math.max(0.25, 1 - dist / (radius + 2.8)) * (!hunts(d.kind) ? 1 :`);
rep(`d.y + (d.kind >= 8 ? 0.8 * d.scale : 1.2), d.z, { ky: 9.5 * fall`, `d.y + (!hunts(d.kind) ? 0.8 * d.scale : 1.2), d.z, { ky: 9.5 * fall`);
rep(`const pull = (1 - dist / R) * (d.kind === 2 || d.kind >= 8 ? 12 : 44);`, `const pull = (1 - dist / R) * (d.kind === 2 || !hunts(d.kind) ? 12 : 44);`);
rep(`if (d.kind !== 2 && d.kind < 8) d.y = Math.max(getHeight(d.x`, `if (d.kind !== 2 && hunts(d.kind)) d.y = Math.max(getHeight(d.x`);
rep(`d.kind !== 2 && d.kind !== 3 && d.kind < 8 && Math.hypot(d.x - gy.x`, `d.kind !== 2 && d.kind !== 3 && hunts(d.kind) && Math.hypot(d.x - gy.x`);
rep(`(tr.giant && d.kind >= 8)`, `(tr.giant && !hunts(d.kind))`);
rep(`!(tr.env && d.kind > 7)`, `!(tr.env && !hunts(d.kind))`, 2);
rep(`r = d.kind === 2 ? 11 : d.kind < 8 ? 5.6 : 3.2 * d.scale;`, `r = d.kind === 2 ? 11 : hunts(d.kind) ? 5.6 : 3.2 * d.scale;`);
rep(`if (d.state === "DEAD" || (d.kind > 11 && wade(d.x, d.z) > 0.3)`, `if (d.state === "DEAD" || (d.kind > 11 && d.kind < 14 && wade(d.x, d.z) > 0.3)`);
rep(`d.kind === 2 ? 4.2 : d.kind >= 8 ? 0.75 * d.scale`, `d.kind === 2 ? 4.2 : !hunts(d.kind) ? 0.75 * d.scale`);
// ---- herds ----
rep(`if (!alive(o) || o.kind >= 8) return false;`, `if (!alive(o) || !hunts(o.kind)) return false;`);
rep(`if (d.kind > 11) return wakeWater(d, dmg, o);`, `if (d.kind > 11 && d.kind < 14) return wakeWater(d, dmg, o);`);
rep(`by.kind < 8 && !p.young`, `hunts(by.kind) && !p.young`);
rep(`o !== d && o.kind >= 8 && o.state !== "DEAD") push(o`, `o !== d && !hunts(o.kind) && o.state !== "DEAD") push(o`);
rep(`o.kind !== 3 && o.kind < 8 && !(o.trampT > runTime)`, `o.kind !== 3 && hunts(o.kind) && !(o.trampT > runTime)`);
rep(`if (alive(o) && o.kind < 8 && Math.hypot(o.x - d.x, o.z`, `if (alive(o) && hunts(o.kind) && Math.hypot(o.x - d.x, o.z`);
rep(`o.kind !== 3 && (o.kind < 8 || o === d.foe)`, `o.kind !== 3 && (hunts(o.kind) || o === d.foe)`);
rep(`  if (d.kind < 8) { if (d.spotT > runTime && !`, `  if (hunts(d.kind)) { if (d.spotT > runTime && !`);
rep(`dinos.some(o => o.kind >= 12 && Math.hypot(o.x - s[0]`, `dinos.some(o => o.kind >= 12 && o.kind < 14 && Math.hypot(o.x - s[0]`);
rep(`    if (d.kind < 8) continue;`, `    if (hunts(d.kind)) continue;`);
rep(`o.kind < 3 || o.kind === 6`, `o.kind < 3 || o.kind === 6 || o.kind > 13`);
// ---- fortress ----
rep(`const tall = !isPlayer && (ent.kind === 2 || ent.kind >= 8)`, `const tall = !isPlayer && (ent.kind === 2 || !hunts(ent.kind))`);
rep(`near(d.x, d.z, d.kind === 2 || d.kind >= 8 ? 1.6 : 0.4)`, `near(d.x, d.z, d.kind === 2 || !hunts(d.kind) ? 1.6 : 0.4)`);
rep(`T.y - d.y > 1.9 && d.kind !== 2 && d.kind < 8)`, `T.y - d.y > 1.9 && d.kind !== 2 && hunts(d.kind))`);
rep(`const big = d.kind === 2 || d.kind === 7 || d.kind >= 8,`, `const big = d.kind === 2 || d.kind === 7 || !hunts(d.kind),`);
rep(`wide = d.kind === 2 || d.kind >= 8 ? 1.4 : 0.25;`, `wide = d.kind === 2 || !hunts(d.kind) ? 1.4 : 0.25;`);
rep(`o.state !== "DEAD" && o.kind < 8);`, `o.state !== "DEAD" && hunts(o.kind));`);
rep(`o.state !== "DEAD" && o.kind < 8 && o.kind !== 2`, `o.state !== "DEAD" && hunts(o.kind) && o.kind !== 2`);
// ---- counting ----
rep(`d.state !== "DEAD" && d.kind < 8)) { const w = Math.min`, `d.state !== "DEAD" && hunts(d.kind))) { const w = Math.min`);
rep(`        if (dinos.reduce((n, d) => n + (d.state !== "DEAD" && d.kind < 8), 0) < 30 || q.kind === 2) spawnHunter(q.kind, q.near, q.far);`, `        if (q.squad && !warOk()) { spawnQueue.push(Object.assign(q, { at: runTime + 1 })); continue; }
        if (q.squad) { spawnSquad(q.squad, q.near, q.far); if (q.news) { showBanner(q.news[0], q.news[1], 3.4); NET.banner(q.news[0], q.news[1], 3.4); } continue; }
        if (dinos.reduce((n, d) => n + (d.state !== "DEAD" && hunts(d.kind)), 0) < 30 || q.kind === 2) spawnHunter(q.kind, q.near, q.far);`);
rep(`    if (d.kind < 8) { aliveCnt++; if (!NET.guest) wildNews(d); }`, `    if (hunts(d.kind)) { aliveCnt++; if (!NET.guest) wildNews(d); }`);
rep(`for (const d of dinos) if (d.state !== "DEAD" && d.kind < 8) { alive++;`, `for (const d of dinos) if (d.state !== "DEAD" && hunts(d.kind)) { alive++;`, 2);
rep(`(d.state !== "DEAD" && d.kind < 8), 0) < 4;`, `(d.state !== "DEAD" && hunts(d.kind)), 0) < 4;`);
rep(`if (d.spotT > runTime || d.kind < 8 && !spawnQueue.length`, `if (d.spotT > runTime || hunts(d.kind) && !spawnQueue.length`);
rep(`    if (d.kind >= 8) { c.fillStyle = d.angry > 0`, `    if (!hunts(d.kind)) { c.fillStyle = d.angry > 0`);
rep(`c.fillStyle = d.kind === 1 ? "#ff4433" : (d.kind === 4`, `c.fillStyle = d.kind === 1 || d.kind > 13 ? "#ff4433" : (d.kind === 4`);
rep(`gegner: dinos.filter(d => d.state !== "DEAD" && d.kind < 8).length`, `gegner: dinos.filter(d => d.state !== "DEAD" && hunts(d.kind)).length`);
rep(`if (d.state === "DEAD" || d.kind > 7) continue;`, `if (d.state === "DEAD" || !hunts(d.kind)) continue;`);
rep(`const CALL_R = [15, 16, 26, 24, 11, 34, 19, 13];`, `const CALL_R = [15, 16, 26, 24, 11, 34, 19, 13, 0, 0, 0, 0, 0, 0, 34, 16, 34];`);
rep(`if (l > r || (l > 5 && (d.vx * dx + d.vz * dz) / l < 1.5)) continue;`, `if (l > (d.kind > 13 && d.kind !== 15 ? 36 : r) || (d.kind > 13 && d.kind !== 15 ? !(d.wf & 2) : l > 5 && (d.vx * dx + d.vz * dz) / l < 1.5)) continue;`);
// ---- steps ----
rep(`d.dieAnim + dt * (d.kind >= 8 ? 1.2 : 2.5)`, `d.dieAnim + dt * (!hunts(d.kind) ? 1.2 : 2.5)`);
rep(`NET.follow(d, dt); if (d.kind >= 8) { giantPosts(d);`, `NET.follow(d, dt); if (!hunts(d.kind)) { giantPosts(d);`);
rep(`forts.length && d.kind !== 3 && d.kind < 8 && !d.leaping)`, `forts.length && d.kind !== 3 && hunts(d.kind) && !d.leaping)`);
rep(`    if (d.kind > 11) { wildNews(d); stepWater(d, dt, frostMul); continue; }`, `    if (d.kind > 13) { stepWarrior(d, dt, P, tgtObj, fw, frostMul * tarMul * modSpd * (d.thornT > runTime ? 0.45 : 1), distEar); warApart(d, P); continue; }
    if (d.kind > 11) { wildNews(d); stepWater(d, dt, frostMul); continue; }`);
rep(`const minS = o.kind >= 8 ? o.scale * 1.2`, `const minS = !hunts(o.kind) ? o.scale * 1.2`);
rep(`if (tgtObj && tgtObj.kind >= 8) beastHit`, `if (tgtObj && tgtObj.kind >= 8 && !hunts(tgtObj.kind)) beastHit`);
rep(`    const ep = enemyProjs[i]; let hitP = false, hitG = false;`, `    const ep = enemyProjs[i]; if (ep.t) { if (stepWarShot(ep, dt)) enemyProjs.splice(i, 1); continue; } let hitP = false, hitG = false;`);
rep(`for (const d of dinos) if (d.state !== "DEAD" && d.kind !== 3 && !(d.zoneT > runTime) &&`, `if (fz.foe && !player.down && !(player.zoneT > runTime && player.zoneT < runTime + 1) && Math.hypot(player.x-fz.x, player.z-fz.z) < fz.r + 0.2 && player.y < fz.y + 1.2) { player.zoneT = runTime + 0.33; hurtPlayer(4, fz.x, fz.z, 0); }
      for (const d of dinos) if (d.state !== "DEAD" && d.kind !== 3 && !(d.zoneT > runTime) && !(fz.foe && d.kind > 13) &&`);
// ---- waves ----
rep(`    bossPhase: 1, leaping: false,`, `    bossPhase: 1, leaping: false, shHp: kind === 15 ? SHIELD_HP : 0, wf: 0, aimP: 0, shots: 0,`);
rep(`  dinos.push({
    id: NET.nid(), kind,`, `  if (kind > 13) needWar();
  dinos.push({
    id: NET.nid(), kind,`);
rep(`  const raptorCnt = isBossWave ?`, `  const squad = isBossWave && curMissionIdx < 3 ? null : warSquad(wave); if (squad || warSquad(wave + 1)) needWar();
  const raptorCnt = Math.max(2, -(squad ? Math.ceil(squad.length * 0.8) : 0) + (isBossWave ?`);
rep(`(tutorialWave ? 4 : (6 + wave * 2)) + (curMissionIdx === FORT_MIS ? wave * 2 : 0);`, `(tutorialWave ? 4 : (6 + wave * 2)) + (curMissionIdx === FORT_MIS ? wave * 2 : 0)));`);
rep(`spawnQueue.push({ at: runTime + tAcc + (i % pack) * 0.5, kind: k }); });
`, `spawnQueue.push({ at: runTime + tAcc + (i % pack) * 0.5, kind: k }); });
  if (squad) spawnQueue.push({ at: runTime + (curMissionIdx === FORT_MIS ? 16 : wave === 1 ? 28 : 9) + Math.random() * 4, kind: 14, squad, news: ["ECHSENKRIEGER!", [14, 15, 16].map(k => [squad.filter(q => q === k).length, WARN[k]]).filter(q => q[0]).map(q => q.join(" ")).join(" • ") + ": BEWEGEN ODER IN DECKUNG!"] });
`);
rep("ankyCnt?`${ankyCnt} Anky`:\"\"].filter", "ankyCnt?`${ankyCnt} Anky`:\"\", squad?`${squad.length} Echsenkrieger`:\"\"].filter");
rep(`function spawnWave(num) {`, `const warOk = () => !canSkin() || giantLoad[14] === "failed" || !!(giantMesh[14] && giantMesh[14].skin);
function spawnWave(num) {`);
// ---- drawing ----
rep(`uVMWorldPos, vec3(0.0, 1.0, 0.0), 1.5, 0.65), nv = clamp`, `uIsVM > 2.5 ? vWorld + N * 0.03 : uVMWorldPos, uIsVM > 2.5 ? N : vec3(0.0, 1.0, 0.0), uIsVM > 2.5 ? length(uCamPos - vWorld) : 1.5, uIsVM > 2.5 ? clamp(dot(N, uLightDir), 0.0, 1.0) : 0.65), nv = clamp`);
rep(`if (uIsVM > 1.5) { fragColor = vec4(weaponSurface(N, V), 1.0); return; }`, `if (uIsVM > 1.5) { vec3 w = weaponSurface(N, V); if (uIsVM > 2.5) w = applyAtmosFog(w, vWorld, length(uCamPos - vWorld)); fragColor = vec4(w, 1.0); return; }`);
rep(`    // Teammates
    if (NET.on) {`, `    drawWarGear(); gl.uniform1f(wU.uMetal, 0.68);
    // Teammates
    if (NET.on) {`);
rep(`    for (const dp of deployables) {
      if (!dp.active) continue;
      gearShadow(dp.type === 0`, `    if (c < 2) eachWarGear((G, M) => { gl.uniformMatrix4fv(shWU.uModel, false, M); gl.bindBuffer(gl.ARRAY_BUFFER, G.buf); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, G.stride, 0); drawWhole(G); }, c ? 60 : 30);
    for (const dp of deployables) {
      if (!dp.active) continue;
      gearShadow(dp.type === 0`);
rep(`  if (enemyProjs.length) {
    gl.blendFunc`, `  if (enemyProjs.some(e => e.t !== 1)) {
    gl.blendFunc`);
rep(`    for (const ep of enemyProjs) for (let i = 0; i < 12; i++) {`, `    for (const ep of enemyProjs) if (ep.t !== 1) for (let i = 0; i < 12; i++) {`);
rep(`  gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
  if (beams.length > 0 || projs.length > 0`, `  gl.blendFunc(gl.SRC_ALPHA, gl.ONE); drawWarShots();
  if (beams.length > 0 || projs.length > 0`);
rep(`  for (const fz of fireZones) {
    const fl =`, `  { let n = 0; for (const e of enemyProjs) if (e.t && n++ < 3) pushL(e.x, e.y, e.z, e.t === 2 ? 12 : 8, 1.0, 0.46, 0.10, e.t === 2 ? 1.4 : 0.9); }
  for (const fz of fireZones) {
    const fl =`);
// ---- sound ----
rep(`if (d.kind > 7 || d.kind === 2 || d.kind === 3 || h > 34) continue;`, `if (!hunts(d.kind) || d.kind === 2 || d.kind === 3 || h > 34) continue;`);
rep(`const st = FOOT[d.kind] *`, `const st = (FOOT[d.kind] || 1.25) *`);
rep(`else if (kind >= 7) play("big", { g: 0.6, ref: 18`, `else if (kind >= 7 && kind < 14) play("big", { g: 0.6, ref: 18`);
rep(`if (kind === 2 || kind === 3 || kind >= 7) { REC.roar(dist, kind);`, `if (kind === 2 || kind === 3 || kind >= 7 && kind < 14) { REC.roar(dist, kind);`);
rep(`acidSpit(dist) { near(dist, { n: "spit", g: 0.7 }); },`, `acidSpit(dist) { near(dist, { n: "spit", g: 0.7 }); },
    warShot(dist) { near(dist, { n: "turret", g: 0.95, r: 0.62, ref: 15, w: 0.35, gap: 0.05, v: 0.05 }); near(dist, { n: "zap", g: 0.22, r: 1.7, ref: 9, w: 0.1, gap: 0.05, v: 0.1 }); }, warCharge(dist) { near(dist, { n: "railCharge", g: 0.42, r: 1.9, ref: 11, w: 0.15, gap: 0.1, v: 0.06 }); }, warPot(dist) { near(dist, { n: "grenade", g: 1.0, r: 0.68, ref: 15, w: 0.35 }); near(dist, { n: "flamePuff", g: 0.5, ref: 9, w: 0.1 }); },
    warBurst(dist) { near(dist, { n: "boom", g: 0.85, r: 1.18, ref: 15, w: 0.3, gap: 0.05 }); near(dist, { n: "flamePuff", g: 0.9, r: 0.7, ref: 12, w: 0.2 }); }, warLoad(dist) { near(dist, { n: "magOut", g: 0.55, r: 0.8, ref: 7, w: 0.1 }); near(dist, { n: "boltBack", g: 0.5, r: 0.8, ref: 7, at: 1.5, w: 0.1 }); }, warSwing(dist) { near(dist, { n: "bowShoot", g: 0.5, r: 0.6, ref: 7, w: 0.05 }); near(dist, { n: "snarl", g: 0.55, r: 0.8, ref: 9, w: 0.15 }); }, whiz() { play("bowShoot", { g: 0.5, r: 1.9, ref: 3, w: 0.02, gap: 0.05, v: 0.12 }); },`);
rep(`    acidSpit(dist) { if (!ctx) return;`, `    warShot(dist) { if (!ctx) return; const a = clamp(1 - dist / 80, 0.05, 1); noise(0.12, 1500, 0.8, "bandpass", 0.34 * a, 0, 380); tone("square", 620, 120, 0.11, 0.10 * a); }, warCharge(dist) { if (!ctx) return; tone("sine", 420, 1250, 0.7, 0.10 * clamp(1 - dist / 55, 0.05, 1)); },
    warPot(dist) { if (!ctx) return; const a = clamp(1 - dist / 80, 0.05, 1); noise(0.22, 420, 0.8, "lowpass", 0.5 * a, 0, 110); }, warBurst(dist) { if (!ctx) return; const a = clamp(1 - dist / 90, 0.05, 1); noise(0.6, 700, 0.6, "lowpass", 0.7 * a, 0, 90); },
    warLoad(dist) { if (!ctx) return; const a = clamp(1 - dist / 25, 0, 1); noise(0.04, 2400, 3, "bandpass", 0.22 * a, 0, 1200); noise(0.05, 1900, 3, "bandpass", 0.25 * a, 1.5, 900); }, warSwing(dist) { if (!ctx) return; noise(0.22, 700, 1.4, "bandpass", 0.3 * clamp(1 - dist / 22, 0, 1), 0, 1700); }, whiz() { if (!ctx) return; noise(0.14, 3200, 4, "bandpass", 0.28, 0, 1100); },
    acidSpit(dist) { if (!ctx) return;`);
// ---- network ----
net(`d.kind < 8 ? (d.spotT > runTime ? 1 : 0)`, `d.kind > 13 ? warBits(d) : d.kind < 8 ? (d.spotT > runTime ? 1 : 0)`);
net(`      if (d.kind >= 8) { const g = a[14] || 0;`, `      if (d.kind > 13) warRead(d, a[14] | 0); else if (d.kind >= 8) { const g = a[14] || 0;`);
net(`if (d.kind !== 3 && d.kind !== 6 && d.kind < 8) { const g = getHeight`, `if (d.kind !== 3 && d.kind !== 6 && hunts(d.kind)) { const g = getHeight`);
net(`ep: "nnnnnnnn"`, `ep: "nnnnnnnnNN"`);
net(`ep(p, x, y, z, sx, sz, vx, vy, vz) { enemyProjs.push(`, `ep(p, x, y, z, sx, sz, vx, vy, vz, t, id) { if (t) warShot(t, id, x, y, z, vx, vy, vz); else enemyProjs.push(`);
net(`["roar", "stomp", "acidSpit", "bite"].includes(name)`, `["roar", "stomp", "acidSpit", "bite", "warCharge", "warLoad", "warSwing"].includes(name)`);
rep(`  if (d.kind > 11) return o.beast ? own * 0.25`, `  if (d.kind > 11 && d.kind < 14) return o.beast ? own * 0.25`);
rep(`  if (d.kind >= 8) return o.beast ? own * 0.25`, `  if (!hunts(d.kind)) return o.beast ? own * 0.25`);
// an upright body buckles: hips go down over the bending knees, the chest follows
rep(`  d.rag.twitch = 0.9 + Math.random() * 1.1;
}`, `  if (dp.upright && !blast) { const R = d.rag; for (const [i, u] of [[0, 3.2], [2, 3.0], [3, 3.0], [4, 1.4], [1, -0.3]]) { const l = Math.hypot(kx, kz) || 1; R.old[i][0] -= kx / l * u / 60; R.old[i][2] -= kz / l * u / 60; } if (wade(d.x, d.z) < 0.6) R.fold = [0, 1].map(i => R.pt[i][1] - getHeight(R.pt[i][0], R.pt[i][2])); }
  d.rag.twitch = 0.9 + Math.random() * 1.1;
}`);
rep(`    if (R.flank && R.age >= 0.86) rollBody`, `    if (R.fold && R.age < 0.95) for (const i of [0, 1]) { const p = R.pt[i], lo = bodyGround(p[0], p[1], p[2]) + lerp(R.fold[i], R.rad[i], Math.pow(Math.min(1, R.age / (i ? 0.80 : 0.74)), i ? 2.3 : 2.0)); if (p[1] < lo) { p[1] = lo; R.old[i][1] = Math.max(R.old[i][1], lo); } }
    if (R.fold && R.age < 0.7) for (const i of [8, 9]) if (!R.off[i]) { const p = R.pt[i], hi = bodyGround(p[0], p[1], p[2]) + R.rad[i] + 0.01; if (p[1] > hi) { p[1] = lerp(p[1], hi, 0.5); R.old[i][1] = p[1]; } if (R.age < 0.35) for (const k of [0, 2]) R.old[i][k] = lerp(R.old[i][k], p[k], 0.6); }
    if (R.flank && R.age >= 0.86) rollBody`);
// ---- devices meet the shield ----
rep(`g = { isGib: true, part: q, kind: d.kind,`, `g = { isGib: true, id: d.id, hue: hueOf(d), part: q, kind: d.kind,`);
rep(`damageDino(best, 26, false, (best.x-drX)*0.15, (best.z-drZ)*0.15, best.x, ty, best.z, { noPerk: true });`, `damageDino(best, 26, false, (best.x-drX)*0.15, (best.z-drZ)*0.15, ...shieldPoint(best, drX, drY, drZ, best.x, ty, best.z), { noPerk: true });`);
rep(`damageDino(tgt, TURRET.dmg, false, (tgt.x-dp.x)*0.12, (tgt.z-dp.z)*0.12, tgt.x, ty, tgt.z, { noPerk: true });`, `damageDino(tgt, TURRET.dmg, false, (tgt.x-dp.x)*0.12, (tgt.z-dp.z)*0.12, ...shieldPoint(tgt, dp.x, dp.y + 1.28, dp.z, tgt.x, ty, tgt.z), { noPerk: true });`);
net(`"pf", "ap", "ember"]) if (o[k]) q[k] = 1;`, `"pf", "ap", "ember", "sh"]) if (o[k]) q[k] = 1;`);
net(`    toHost("hd", ...hitArgs(d, dmg, head, kx, kz, x, y, z, q));`, `    if (d.kind === 15 && d.shHp > 0 && !q.fromExplode && shieldTakes(d, kx, kz, x, y, z, q)) q.sh = 1;
    toHost("hd", ...hitArgs(d, dmg, head, kx, kz, x, y, z, q));`);
rep(`  const o = opts || {}, net = NET.gate();
  if (!net) return;
  let dmg = rawDmg`, `  let o = opts || {}; const net = NET.gate();
  if (!net) return;
  let dmg = rawDmg`);
rep(`if (o.burn) d.burnBy =`, `if (st && st.through === 0 && o.burn) o = Object.assign({}, o, { burn: 0 }); if (o.burn) d.burnBy =`);   // the shield keeps the fire off
rep(`type: d.drop, active: true }); d.drop = null;`, `type: d.drop, active: true }); if (d.kind === 16) pickups.push({ x: 2 * c[0] - px, y: Math.max(getHeight(2 * c[0] - px, 2 * c[2] - pz), WATER_Y) + 0.75, z: 2 * c[2] - pz, type: d.drop === "HP" ? "AMMO" : "HP", active: true }); d.drop = null;`);
net(`{ const g = getHeight(d.x, d.z); if (n.y < g + 1)`, `{ const g = Math.max(getHeight(d.x, d.z), d.kind > 13 ? WATER_Y - 0.95 * d.scale : -99); if (n.y < g + 1)`);
rep(`buckle = i === 0 ? (calm < 1 ? -0.5 : -1.4) : 0`, `buckle = i === 0 ? (dp.upright ? -0.15 : calm < 1 ? -0.5 : -1.4) : 0`);
rep(`gl.uniform1f(cU.uFill, dp.girth ? 0.30 : 0);
`, `gl.uniform1f(cU.uFill, d.kind > 13 ? 0.50 : dp.girth ? 0.30 : 0);
`);
rep(`gl.uniform1f(cU.uFill, dp.girth ? 0.30 : 0); setGibUniforms`, `gl.uniform1f(cU.uFill, g.kind > 13 ? 0.50 : dp.girth ? 0.30 : 0); setGibUniforms`);
rep(`else if (mat === "ruin") { r = 0.60;`, `else if (mat === "shield") { const m = i % 4 === 3; r = m ? 0.3 : 4.2; g = m ? 0.3 : 3.8; b = m ? 0.34 : 3.0; sx = Math.min(1.3, 0.12 / k); sy = Math.min(0.16, 0.012 / k); sz = Math.min(1.7, 0.17 / k); } else if (mat === "ruin") { r = 0.60;`);
