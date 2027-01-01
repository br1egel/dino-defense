// What choosing the figure changes in the page (rep) and in page and multiplayer client together (net)
rep("function stepGame(rawDt) {\n", f('gestalt.js') + f('schwung.js') + "function stepGame(rawDt) {\n");
rep("WILD[kind].props.hipY : kind === 18 ? 1 : 0.82", "WILD[kind].props.hipY : kind > 17 ? 1 : 0.82");
// ---- figure: everything that was the man's measure comes from the skeleton now ----
rep("const manReady = () => !!(giantMesh[MAN] && giantMesh[MAN].skin);", "const manReady = () => { for (let k = 18; k < 32; k++) if (giantMesh[k] && giantMesh[k].skin) return true; return false; };");
rep("  if (!manReady()) return null; if (p.man) return p.man;\n", "  needLook(lookOf(p)); if (!manReady()) return null; if (p.man) return p.man;\n");
rep("const s = saddleAt(m), k = m.kind === 17 ? 0.80 : 0.815;", "const s = saddleAt(m), K = mrOf(figMesh(d).skin), k = (m.kind === 17 ? 0.80 : 0.815) * K.hipY / 0.961;");
rep("  d.scale = MAN_SIZE[(p.col | 0) % 6]; d.yaw = Math.PI - p.yaw;", "  d.scale = MAN_SIZE[(p.col | 0) % 6] * (NET.vs && mrOf(figMesh(d).skin).woman ? 1.04 : 1); d.yaw = Math.PI - p.yaw;");   // in a duel nobody is the smaller target
rep("  const p = d.p, w = d.held.wep, at = v => { const o = J.ch * 12;", "  const MR = mrOf(K), p = d.p, w = d.held.wep, at = v => { const o = J.ch * 12;");
rep("S = at([0, 1.45, 0.02]), L = H.low", "S = at(MR.S), L = H.low");
rep("b = v3.add(at([-0.165, 1.468, 0.03]), f,", "b = v3.add(at(MR.butt), f,");
rep("(H === HOLD[1] ? 0.590 : 0.560)", "(H === HOLD[1] ? 0.590 : 0.560) * MR.len"); rep("over = l - 0.575;", "over = l - 0.575 * MR.len;");
rep("F.L = { at: at([0.20, 1.02, 0.16]),", "F.L = { at: at(MR.side),"); rep("belt = { at: at([0.05, 1.13, 0.19]),", "belt = { at: at(MR.belt),");
rep("arm[s] = manArm(s === \"L\" ? 1 : -1,", "arm[s] = manArm(mrOf(K), s === \"L\" ? 1 : -1,"); rep("function manArm(sg, sh, T, pole) {", "function manArm(MR, sg, sh, T, pole) {");
rep("const manTint = d => MAN_LOOK[(d.p.col | 0) % MAN_LOOK.length][0];", "const manTint = d => lookOf(d.p).tint;");
rep("K = getDinoMeshAndProps(d).mesh.skin, A = d.anim; if (!A) return null;", "K = getDinoMeshAndProps(d).mesh.skin, A = d.anim, W = mrOf(K).balls; if (!A) return null;");
rep('["foot."+s,[0.205*g,0.06,0.05],0.080,0]]; })', '["foot."+s,[0.205*g,0.06,0.05],0.080,0], ["foot."+s,[0.215*g,0.045,0.150],0.062,0]]; })');   // the front of the boot can be hit too
rep(".map(([n, v, r, h]) => [...at(n, v), r, h]);", ".map(([n, v, r, h], i) => { const g = /R$/.test(n) ? -1 : 1, w = W && W[i < 19 ? i : i - 11]; return [...at(n, w ? [w[0] * g, w[1], w[2]] : v), r, h]; });");
rep("hipX: 0.11, hipY: 0.96, neckY: 1.55, neckZ: 0, rough: 0.7, metal: 0, rim: [0.9,0.9,0.85] }), { tint: manTint(d), mesh: giantMesh[18] });", "hipX: 0.11, hipY: 0.96, neckY: 1.55, neckZ: 0, rough: 0.7, metal: 0, rim: [0.9,0.9,0.85] }), { tint: manTint(d), mesh: figMesh(d) });");
rep("const L = MAN_LOOK[(d.p.col | 0) % MAN_LOOK.length]; gl.uniform3fv(cU.uTeam, manTeam(d)); if (BIOMES[curBiomeIdx].cave) gl.uniform1f(cU.uFill, 2.6); gl.uniform3fv(cU.uSkinCol, L[1]); gl.uniform3fv(cU.uHairCol, L[2]);", "const L = lookOf(d.p); gl.uniform3fv(cU.uTeam, manTeam(d)); if (BIOMES[curBiomeIdx].cave && state !== \"DRESS\") gl.uniform1f(cU.uFill, 2.6); gl.uniform3fv(cU.uSkinCol, L.skinC); gl.uniform3fv(cU.uHairCol, L.hairC);");
// own shadow
rep("{ manAsk = 1; needGiant(MAN, () => {}); } return; }", "{ manAsk = 1; needLook(lookOf(ME)); } return; }");
rep("  if (state !== \"PLAYING\") return; if (mount) mount.ridden = riding; Object.assign(ME, {", "  if (state !== \"PLAYING\") return; if (mount) mount.ridden = riding; Object.assign(ME, { look: lookMine,");
// ---- dressing room: same place in the frame as the workshop ----
rep("const beasts = () => {", "const beasts = () => { if (state === \"DRESS\") return DRESS.p && DRESS.p.man ? [DRESS.p.man] : [];");
rep("  // 8 Dinosaur Types (Smooth-Shaded PBR Reptilian Scales, Anky Armor, Frost/Burn/Shock!)\n", "  drawCreatures(pMat, vMat, camX, camY, camZ, useShadows, clipPlane);\n}\n// Animals, warriors and players\nfunction drawCreatures(pMat, vMat, camX, camY, camZ, useShadows, clipPlane) {\n");
rep("  for (const g of gibs) {\n    const dp = getDinoMeshAndProps(g); if (dp.mesh !== lastMesh)", "  if (state !== \"DRESS\") for (const g of gibs) {\n    const dp = getDinoMeshAndProps(g); if (dp.mesh !== lastMesh)");
rep("  if (state === \"BENCH\") {\n    for (let u = 0;", "  if (state === \"BENCH\" || state === \"DRESS\") {\n    for (let u = 0;");
rep("  if (state === \"BENCH\") {\n    drawBench(aspect);", "  if (state === \"BENCH\" || state === \"DRESS\") {\n    if (state === \"DRESS\") drawDress(aspect); else drawBench(aspect);");
rep('uExposure, state === "BENCH" ? 1', 'uExposure, state === "BENCH" || state === "DRESS" ? 1'); rep('uVignette, state === "BENCH" ? 0.35', 'uVignette, state === "BENCH" || state === "DRESS" ? 0.35'); rep('state === "BENCH" ? 0 : sunVis', 'state === "BENCH" || state === "DRESS" ? 0 : sunVis');
rep('  else if (state === "BENCH") closeBench();\n', '  else if (state === "BENCH") closeBench();\n  else if (state === "DRESS") closeDress();\n', 2);
rep('  if ((e.code === "KeyU" || e.code === "Escape") && state === "BENCH") {', '  if (e.code === "Escape" && state === "DRESS") { if (!e.repeat) closeDress(); return; }\n  if (state === "DRESS" && (e.code === "KeyQ" || e.code === "KeyE")) { DRESS.turn = e.code === "KeyQ" ? -1 : 1; return; }\n  if ((e.code === "KeyU" || e.code === "Escape") && state === "BENCH") {');
rep('  $("benchScr").classList.toggle("hidden", next !== "BENCH"); document.body.classList.toggle("bench", next === "BENCH");\n', '  $("benchScr").classList.toggle("hidden", next !== "BENCH"); document.body.classList.toggle("bench", next === "BENCH" || next === "DRESS"); $("dressScr").classList.toggle("hidden", next !== "DRESS");\n');
rep('window.addEventListener("resize", () => { if (state === "BENCH") benchFrame(); });\n', `window.addEventListener("resize", () => { if (state === "BENCH") benchFrame(); if (state === "DRESS") dressFrame(); });
$("btnDressClose").addEventListener("click", closeDress); $("btnDressStart").addEventListener("click", () => openDress("START")); $("btnPauseDress").addEventListener("click", () => openDress("PAUSED"));
for (const id of ["mpDress", "mpDress2"]) $(id).addEventListener("click", () => openDress("LOBBY"));
$("dressScr").addEventListener("pointerdown", e => { if (e.target !== $("dressScr")) return; DRESS.drag = { id: e.pointerId, x: e.clientX }; $("dressScr").setPointerCapture(e.pointerId); });
$("dressScr").addEventListener("pointermove", e => { const d = DRESS.drag; if (!d || d.id !== e.pointerId) return; DRESS.yaw += (e.clientX - d.x) * 0.010; d.x = e.clientX; });
window.addEventListener("keyup", e => { if (e.code === "KeyQ" || e.code === "KeyE") DRESS.turn = 0; }); window.addEventListener("blur", () => { DRESS.turn = 0; });
for (const t of ["pointerup", "pointercancel"]) $("dressScr").addEventListener(t, () => { DRESS.drag = null; });
`);
rep('<div class="screen hidden" id="benchScr">\n', `<div class="screen hidden" id="dressScr">
  <div id="dNote" role="status"></div>
  <div class="card">
    <div class="bTop"><h1>FIGUR</h1><button class="btn" id="btnDressClose">Fertig</button></div>
    <div id="dParts"></div>
  </div>
</div>

<div class="screen hidden" id="benchScr">
`);
rep('      <button class="btn gold" id="btnBenchStart">Waffen umbauen</button>\n', '      <button class="btn gold" id="btnBenchStart">Waffen umbauen</button>\n      <button class="btn gold" id="btnDressStart">Figur &amp; Kleidung</button>\n');
rep('      <button class="btn gold" id="btnPauseBench">Waffen umbauen<span class="kb"> [U]</span></button>\n', '      <button class="btn gold" id="btnPauseBench">Waffen umbauen<span class="kb"> [U]</span></button>\n      <button class="btn gold" id="btnPauseDress">Figur &amp; Kleidung</button>\n');
ui('      <div class="mpNew"><button class="btn" id="mpCreate">Raum eröffnen</button></div>\n', '      <div><button class="btn gold" id="mpDress">Figur &amp; Kleidung</button></div>\n      <div class="mpNew"><button class="btn" id="mpCreate">Raum eröffnen</button></div>\n');
ui('<button class="btn cyan" id="mpCopy">Link teilen</button></div>', '<button class="btn cyan" id="mpCopy">Link teilen</button> <button class="btn gold" id="mpDress2">Figur &amp; Kleidung</button></div>');
rep(".bench #waveBanner,", `#dressScr{background:linear-gradient(90deg,transparent 40%,rgba(3,8,5,.55) 72%);justify-content:flex-end;align-items:stretch;touch-action:none;cursor:grab}#dressScr:active{cursor:grabbing}
#dressScr .card{position:relative;z-index:1;width:min(440px,46vw);max-height:none;height:100%;display:flex;flex-direction:column;padding:14px 16px;cursor:default;overflow:hidden}
#dressScr .bTop{display:flex;justify-content:space-between;align-items:center;gap:8px}#dressScr h1{flex:1;text-align:left;font-size:22px;letter-spacing:2.5px}#dressScr .bTop .btn{padding:8px 16px;min-height:44px}
#dParts{flex:1;overflow-y:auto;text-align:left;padding:2px 4px 2px 2px;touch-action:pan-y}#dParts .dRow{justify-content:flex-start;gap:8px;margin:6px 0 4px}#dParts .chip{min-height:44px;padding:8px 16px}.dTxt{text-align:left;margin:2px 0 6px}
.dSw{width:44px;height:44px;border-radius:50%;border:2px solid rgba(255,255,255,.28);cursor:pointer;padding:0}.dSw.sel{border-color:#fff;box-shadow:0 0 0 3px #7ef9d0}#dNote{position:absolute;left:max(22px,env(safe-area-inset-left));bottom:16px;max-width:46vw;font-size:12px;color:#c6e2cc;text-shadow:0 1px 6px #000;pointer-events:none}
@media(max-height:460px){#dressScr h1{font-size:17px}#dressScr .card{padding:6px 12px;width:min(440px,56vw)}#dParts{display:flex;flex-wrap:wrap;align-content:flex-start;column-gap:16px}.dGrp{width:100%}.dTwo{width:auto;max-width:100%}.dTwo:first-child{position:absolute;top:6px;left:84px}.dTwo:first-child .gfxSecTitle{display:none}#dParts .dTwo .dRow{flex-wrap:nowrap;overflow-x:auto;touch-action:pan-x}#dParts .dTwo .chip{flex:none}#dParts .gfxSecTitle{margin:2px 0;padding:0;border:0}#dParts .dRow{margin:2px 0 3px;gap:5px}#dParts .chip{padding:8px 4px}.dTxt{display:none}}
@media(max-height:460px) and (max-width:760px){#dParts .dTwo .dRow{gap:3px}#dParts .dTwo .chip{padding:8px 3px;letter-spacing:0;font-size:10px}}
@media(max-height:460px) and (max-width:600px){.dSw{width:34px;height:34px}}
#dressScr.flat{justify-content:center;background:radial-gradient(ellipse at center,rgba(10,22,15,.56) 0%,rgba(3,8,5,.92) 100%)}#dressScr.flat .card{width:min(560px,94vw)}
.bench #waveBanner,`);
rep("  else if (card && Math.abs(ry) > 0.2) card.scrollTop += ry * 14;\n", "  else if (state === \"DRESS\" && Math.abs(p.a[2] || 0) > 0.2) DRESS.yaw += p.a[2] * 0.05;\n  else if (card && Math.abs(ry) > 0.2) card.scrollTop += ry * 14;\n");
// ---- own hands: vertex part 0.42 to 0.50 is skin, 0.34 to 0.40 nails, 0.75 cloth; 0.48 the bare forearm and 0.62 the bracer, which can be a sleeve ----
rep("uniform vec3 uTint, uVMWorldPos;\n", "uniform vec3 uTint, uVMWorldPos, uHandCol, uWrapCol; uniform vec4 uSleeve;\n");
rep('"uTint","uVMWorldPos","uEmissive"', '"uTint","uHandCol","uWrapCol","uSleeve","uVMWorldPos","uEmissive"');
rep("        else if (vHeat < 0.50) { base *= 0.80", "        else if ((vHeat > 0.465 && vHeat < 0.50 || abs(vHeat - 0.62) < 0.008) && uSleeve.a > 0.5) { base = uSleeve.rgb * (0.62 + 0.45 * g1 + 0.25 * g2); rough = 0.90; metal = 0.0; N = normalize(N + (vec3(g2, tnoise(q.xy * 190.0), tnoise(q.yz * 190.0 + 4.0)) - 0.5) * 0.30 + (vec3(tnoise(q.xz * 30.0), tnoise(q.zy * 26.0), tnoise(q.xy * 28.0)) - 0.5) * 0.45); }\n        else if (vHeat < 0.50) { base *= 1.0 + uHandCol; base *= 0.80");
rep("base *= 0.55 + 0.45 * g3 + 0.30 * g1; rough = 0.42", "if (abs(vHeat - 0.36) < 0.02) base *= 1.0 + 0.8 * uHandCol; base *= 0.55 + 0.45 * g3 + 0.30 * g1; rough = 0.42");
rep("else { base *= 0.58 + 0.50 * g1 + 0.22 * g2;", "else { if (abs(vHeat - 0.75) < 0.02) base *= 1.0 + uWrapCol; base *= 0.58 + 0.50 * g1 + 0.22 * g2;");
rep("[0.058, 0.063, 0.060, 0.050, 0.036, 0.034], 18, skin, skin, skM, true);", "[0.058, 0.063, 0.060, 0.050, 0.036, 0.034], 18, skin, skin, 0.48, true);");
rep("[0.0265, 0.0310, 0.0430, 0.0540, 0.0600, 0.0590], 20, skin, skin, skM, true);", "[0.0265, 0.0310, 0.0430, 0.0540, 0.0600, 0.0590], 20, skin, skin, 0.48, true);");
rep("  gl.uniform1f(wU.uIsVM, 1); gl.uniform1f(wU.uPomScale, 0);\n", "  gl.uniform1f(wU.uIsVM, 1); gl.uniform1f(wU.uPomScale, 0); lookHands(false);\n");
rep("  const drawAt = (mesh, x, y, z, ax, ay, az, sc) => {\n", "  const drawAt = (mesh, x, y, z, ax, ay, az, sc) => {\n    if (!!mesh.hand !== VM.hd) lookHands(!!mesh.hand);\n");
rep("  gl.uniform1f(wU.uIsVM, 0); gl.uniform1f(wU.uUseHeat, 0);\n", "  lookHands(false); gl.uniform1f(wU.uIsVM, 0); gl.uniform1f(wU.uUseHeat, 0);\n");
rep("6, 8, nail, nail, 0.36);\n  return mb.upload();\n", "6, 8, nail, nail, 0.36);\n  return Object.assign(mb.upload(), { hand: true });\n"); rep("  digit(H.thumb[0], H.thumb[1], false);\n  return mb.upload();\n", "  digit(H.thumb[0], H.thumb[1], false);\n  return Object.assign(mb.upload(), { hand: true });\n");
rep("  state = next; $(\"btnAgain\")", "  if (state === \"DRESS\" && next !== \"DRESS\") setTimeout(figFree, 0);\n  state = next; $(\"btnAgain\")");
rep("float rim = 1.0 - clamp(dot(normalize(vViewNorm), normalize(-vViewPos)), 0.0, 1.0);\n  lit += uRimCol", "float rim = dot(normalize(vViewNorm), normalize(-vViewPos)); rim = 1.0 - clamp(uTeam.r > 0.0 ? max(abs(rim), 0.15) : rim, 0.0, 1.0);\n  lit += uRimCol");   // the inside of a skirt or a scale is no bright edge
// what keeps its own colour whatever the cloth: fur, brass, claws, feathers (third part of the vertex colour = 2) and snow on the boots
rep("a[i] === 230 ? 0 : 1, a[i] > 225", "a[i] === 230 ? 0 : a[i] === 235 ? 2 : 1, a[i] > 225");
rep("vec4 sk = texture(uNormTex, vUV); base = texture(uTex, vUV).rgb * 0.56 * (uTeam.r > 0.0 ? 1.3 * mix(uTeam, mix(uSkinCol, mix(uHairCol, uTint, vCol.b), vCol.g), vCol.r) : uTint * vCol);", "vec4 sk = texture(uNormTex, vUV); base = texture(uTex, vUV).rgb; float own = max(clamp(vCol.b - 1.0, 0.0, 1.0), smoothstep(0.05, 0.14, base.b) * step(base.r, base.b)); base *= 0.56 * (uTeam.r > 0.0 ? 1.3 * mix(uTeam, mix(uSkinCol, mix(uHairCol, mix(uTint, vec3(1.0), own * 0.95), min(vCol.b, 1.0)), vCol.g), vCol.r) : uTint * vCol);");
// fur, scales and feathers share one picture and have no painted normals there (zero length): the surface itself counts
rep("      N = normalize(mix(N, q, step(0.0, dot(q, N))));\n", "      N = normalize(mix(N, q, step(uTeam.r > 0.0 ? 0.06 : 0.0, dot(q, N))));\n      if (uTeam.r > 0.0 && dot(m, m) < 0.05) { vec3 e = normalize(uCamPos - vWorld); N = normalize(N + e * max(0.0, 0.25 - dot(N, e))); }   // turned away from the eye: no rim of light\n");
rep("vec3 m = sk.xyz * 2.0 - 1.0;\n", "vec3 m = sk.xyz * 2.0 - 1.0; if (uTeam.r > 0.0 && dot(m, m) < 0.05 && sk.a < 0.30) discard;   // between the hairs of a tuft\n");
rep("uniform vec4 uBones[123];", "uniform vec4 uBones[135];", 2);
rep("  }\n  float ndl = max(dot(N, uLightDir), 0.0);\n  vec2 shInfo = calcShadowCSMInfo(vWorld, N, vDist, ndl);", "  }\n  float ndl = max(dot(N, uLightDir), 0.0);\n  vec2 shInfo = calcShadowCSMInfo(uTeam.r > 0.0 ? vWorld + N * 0.035 : vWorld, N, vDist, ndl);");   // thin cloth that turns away from the light throws no saw teeth on itself
// cloth and braid: extra bones at the end of the list, moved by schwung.js
rep("bones: R.bones, clips, cyc:", "bones: R.bones, sway: R.sway, clips, cyc:");
rep("M: new Float32Array(K.nb * 12), gait: Math.random(), idle: Math.random(), run: 0, fast: 0, sd: 0", "M: new Float32Array(45 * 12), gait: Math.random(), idle: Math.random(), run: 0, fast: 0, sd: 0");   // another choice of clothes has other bones
rep("  for (let i = 0; i < K.nb; i++) {\n    const r = K.par[i]; joint(i); const trunk", "  for (let i = 0, n = K.sway && K.sway.length ? K.sway[0].b : K.nb; i < n; i++) {\n    const r = K.par[i]; joint(i); const trunk");
rep("    put(i, qUnit(o));\n  }\n  if (d.gun && F)", "    put(i, qUnit(o));\n  }\n  if (K.sway && K.sway.length) sway(d, A, K, dt);\n  if (d.gun && F)");
// ---- page and client ----
net('state === "BENCH" || state === "SHOP" || state === "GFX" || state === "LOBBY");', 'state === "BENCH" || state === "DRESS" || state === "SHOP" || state === "GFX" || state === "LOBBY");');
net("      needGiant(MAN, () => {}); if (N.live) for", "      needLook(lookOf({ look: lookMine, col: 0 })); if (N.live) for");
net("    in(pid, name, c) { needGiant(MAN, () => {}); N.players", "    in(pid, name, c) { N.players");
net('if (N.host) tellRoom(0); lobbyMsg("");', 'if (N.host) tellRoom(0); N.tellLook(1); lobbyMsg("");');
net('  N.leave = () => { if (N.on) leave(); };\n', '  N.leave = () => { if (N.on) leave(); };\n  // the chosen figure as one number; ask = 1: tell me yours as well\n  N.tellLook = ask => { if (N.on && lookMine != null || N.on && ask) toAll("lk", lookMine == null ? -1 : lookMine, ask ? 1 : 0); };\n  // what a figure outside the game holds, for the dressing room\n  N.held = (draw, p) => manHeld(draw, p, guns);\n  N.looks = () => N.on ? [...N.players.values()] : [];\n');
net('  const SHAPE = { p: "nnnnnnnnnNN",', '  const SHAPE = { lk: "nn", p: "nnnnnnnnnNN",');
net("  function leave() {\n", "  function leave() {\n    DRESS.back = DRESS.back === \"PAUSED\" ? \"START\" : DRESS.back;   // the round behind the dressing room is over\n");
net("  const IN = {\n", "  const IN = {\n    lk(p, n, ask) { if (!p) return; p.look = lookOk(n) ? n : null; needLook(lookOf(p), figFree); if (ask) send([p.pid, \"lk\", lookMine == null ? -1 : lookMine, 0]); },\n");
net("r: [6, 0.25], f: [2, 0.34] }, COST = {", "r: [6, 0.25], f: [2, 0.34], k: [12, 2] }, COST = { lk: [\"k\", 1],");
// an invitation link opens the lobby while the page is still being read: what setScreen touches has to exist by then
rep("\nNET.initUI();\n", "\n"); rep("\nrequestAnimationFrame(loop);", "\nNET.initUI();\nrequestAnimationFrame(loop);");
