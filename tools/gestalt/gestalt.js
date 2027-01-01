// ============================================================================
// 12g. WHO YOU ARE (tools/gestalt, assets/mensch*.js, assets/frau*.js): woman or man, clothing, cloth, skin, hair.
//      One number tells it all; it is kept in the browser and sent to the others. Without a choice the old look by colour stays.
// ============================================================================
const LOOK_KEY = "turokrieger_figur_v1", LOOK_FILES = [];
// model number: 18 to 23 are the first three clothings of man and woman, 24 to 31 the four of the sheets H03 to H05
const figKind = (fig, wear) => wear < 3 ? 18 + fig * 3 + wear : 21 + fig * 4 + wear, FIG_K = [0, 1].map(f => [0, 1, 2, 3, 4, 5, 6].map(w => { LOOK_FILES.push((f ? "frau" : "mensch") + (w ? w + 1 : "")); return GIANT_FILE[figKind(f, w)] = LOOK_FILES[f * 7 + w], figKind(f, w); }));
const LOOK_SET = {
  fig: ["Figur", ["Mann", "Frau"]], wear: ["Kleidung", ["Jagd", "Wildnis", "Forschung", "Winter", "Wüste", "Schatten", "Schuppen"]],
  cloth: ["Stoff", [["Erde", [1,1,1]], ["Sand", [1.42,1.24,1.00]], ["Schiefer", [0.72,0.84,1.02]], ["Rost", [1.30,0.84,0.66]], ["Farn", [0.72,0.98,0.62]], ["Nacht", [0.46,0.48,0.55]]]],
  skin: ["Haut", [["Mittel", [1,1,1]], ["Hell", [1.16,1.18,1.22]], ["Gebräunt", [0.76,0.68,0.62]], ["Braun", [0.60,0.51,0.46]], ["Dunkel", [0.42,0.34,0.30]]]],
  hair: ["Haar", [["Dunkelbraun", [1,1,1]], ["Schwarz", [0.42,0.42,0.48]], ["Braun", [2.3,1.75,1.25]], ["Blond", [5.6,4.5,2.7]], ["Rot", [3.6,1.5,0.75]], ["Grau", [5.0,5.2,5.6]]]]
}, LOOK_IDS = Object.keys(LOOK_SET), LOOK_LEN = LOOK_IDS.map(k => k === "wear" ? 3 : LOOK_SET[k][1].length), LOOK_OLDMAX = LOOK_LEN.reduce((n, l) => n * l, 1), LOOK_MAX = LOOK_OLDMAX * 3;   // the clothes from the fourth on count in a digit of their own at the top, so numbers chosen before stay what they were
const LOOK_WEAR_TXT = ["Schutzweste, Magazintaschen und Rückentrage. Für Leute, die zuerst schießen.", "Ärmelloses Leder, Köcher und Krallenkette. Leise im Farn zu Hause.", "Langes Hemd, Hut, Halstuch und Fernglas. Wer hier forscht, hält Abstand.", "Mantel mit Pelz, Schneebrille und hohe Pelzstiefel. Der Atem friert, der Finger nicht.", "Helles Tuch über Schulter und Hüfte, Weste darunter. Gegen Sand, Sonne und Blicke.", "Kapuze und zerrissener Umhang in dunklem Grau. Für alle, die nicht gern reden.", "Panzer aus Schuppen, Krallen und Federn. Wer so etwas trägt, hat das Tier dazu erlegt."];
const lookCode = L => { let n = L.wear / 3 | 0; for (let i = LOOK_IDS.length - 1; i >= 0; i--) n = n * LOOK_LEN[i] + (LOOK_IDS[i] === "wear" ? L.wear % 3 : L[LOOK_IDS[i]]); return n; };
const _looks = new Map(); // number -> what the drawing needs
function lookRead(n) {
  let o = _looks.get(n); if (o) return o; o = { code: n }; let r = n;
  LOOK_IDS.forEach((k, i) => { o[k] = r % LOOK_LEN[i]; r = r / LOOK_LEN[i] | 0; }); o.wear += r * 3;
  o.k = figKind(o.fig, o.wear); o.tint = LOOK_SET.cloth[1][o.cloth][1]; if (o.wear === 4 && o.cloth) { const m = (o.tint[0] + o.tint[1] + o.tint[2]) / 3; o.tint = o.tint.map(v => (v * 0.55 + m * 0.45) * (o.cloth === 3 ? 0.62 : 0.80)); }   // on the pale cloth of the desert the same dye would glare
  o.skinC = LOOK_SET.skin[1][o.skin][1]; o.hairC = LOOK_SET.hair[1][o.hair][1]; _looks.set(n, o); return o;
}
const lookOk = n => Number.isInteger(n) && n >= 0 && n < LOOK_MAX && lookRead(n).wear < 7;
const LOOK_OLD = MAN_LOOK.map(L => ({ code: -1, fig: 0, wear: 0, k: 18, tint: L[0], skinC: L[1], hairC: L[2] }));
let lookMine = null; try { const n = parseInt(localStorage.getItem(LOOK_KEY), 10); if (lookOk(n)) lookMine = n; } catch (_) {}
// of a player's data: what was chosen, otherwise by the colour in the team
const lookOf = p => p.look != null ? lookRead(p.look) : LOOK_OLD[(p.col | 0) % LOOK_OLD.length];
// a model that is still on its way or missing for good: first the same figure in other clothes, then any other
const figAt = k => giantMesh[k] && giantMesh[k].skin ? giantMesh[k] : null, figRow = k => { const w = FIG_K[1].includes(k) ? 1 : 0; return [k, ...FIG_K[w], ...FIG_K[1 - w]]; };
function needLook(L, then) { const Q = figRow(L.k), next = () => { const k = Q.shift(), had = figAt(k); if (k) needGiant(k, () => { if (!figAt(k)) return next(); if (then) then(); if (!had) figFree(); }); else if (then) then(); }; next(); }
// while new clothes are on their way the ones worn last stay on
const figMesh = d => { const k = lookOf(d.p).k, m = figAt(k); if (m) { d.figK = k; return m; } return giantLoad[k] !== "failed" && d.figK && figAt(d.figK) || figRow(k).map(figAt).find(Boolean); };
// figures that nobody has worn for a minute give their memory back; the dressing room keeps them while it is open
function figFree() {
  if (state === "DRESS") return; clearTimeout(figFree.t); let wait = 0;
  const used = new Set([figMesh({ p: lookMe() }), ...NET.looks().map(p => figMesh(p.man || { p }))]);
  for (let k = 18; k < 32; k++) { const m = figAt(k); if (!m) continue; if (used.has(m)) { m.idle = 0; continue; } if (!m.idle) m.idle = performance.now(); if (performance.now() - m.idle < 60000) { wait = 1; continue; } giantMesh[k] = null;
    for (const t of [m.baked.alb, m.baked.norm]) gl.deleteTexture(t);
    for (const o of [m, ...m.rig.cap]) if (o) for (const n of ["buf", "sbuf", "idx"]) if (o[n]) gl.deleteBuffer(o[n]); }
  if (wait) figFree.t = setTimeout(figFree, 15000);   // whoever tries on clothes takes the last one again soon
}
const lookMe = () => ({ look: lookMine, col: NET.on ? NET.col | 0 : 0 });
// own hands in the picture: skin as chosen, gloves of dark leather, long sleeves reach the wrist.
// Only for the hands themselves: weapons drawn by the old way use the same vertex parts.
const LOOK_SLEEVE = { 2: [0.300, 0.250, 0.165], 3: [0.190, 0.155, 0.100], 5: [0.045, 0.044, 0.036] };
function lookHands(on) {
  VM.hd = on; if (!on) { gl.uniform3f(wU.uHandCol, 0, 0, 0); gl.uniform3f(wU.uWrapCol, 0, 0, 0); gl.uniform4f(wU.uSleeve, 0, 0, 0, 0); return; }
  const L = lookOf(lookMe()), c = L.tint, k = L.skinC, m = (k[0] + k[1] + k[2]) / 3; gl.uniform3fv(wU.uHandCol, L.wear === 3 ? [-0.80, -0.82, -0.84] : k.map(v => (v + m) / 2 - 1)); gl.uniform3f(wU.uWrapCol, -0.50, -0.56, -0.60);   // 0 = as built; the wraps in the dark leather of the gloves seen from outside
  const s = LOOK_SLEEVE[L.wear]; gl.uniform4f(wU.uSleeve, s ? s[0] * c[0] : 0, s ? s[1] * c[1] : 0, s ? s[2] * c[2] : 0, s ? 1 : 0);
}
// ---- measures of the woman where the man's stand in the code ----
const MR_W = { SH: [0.1817,1.363,0.0237], EL: [0.3394,1.1785,0.0176], WR: [0.4619,1.046,0.1848], HD: [0.523,-0.589,0.616], HU: [-0.436,0.4361,0.7872], HN: [-0.7324,-0.6803,-0.0287], len: 0.908, hipY: 0.8955, woman: true,
  S: [0, 1.39, 0.0222], butt: [-0.1524, 1.3984, 0.0357], belt: [0.0481, 1.0661, 0.1948], side: [0.1963, 0.9574, 0.162],
  balls: [[0,1.626,0.0543],[0,1.5014,0.0247],[0,1.3438,0.0311],[0,1.156,0.0452],[0,1.3076,-0.038],[0,1.1287,-0.0149],[0.0965,0.8948,0.0154],[-0.0966,0.8948,0.0154],[0.261,1.2693,0.0225],[0.2108,1.3233,0.0216],[0.3908,1.1247,0.0892],[0.488,1.0152,0.2278],[0.1301,0.7813,0.0216],[0.1333,0.6042,0.0439],[0.1431,0.4183,0.0546],[0.1534,0.337,0.0459],[0.1642,0.2558,0.0414],[0.1869,0.0615,0.0681],[0.1974,0.0393,0.1597]] };
Object.assign(MR, { S: [0,1.45,0.02], butt: [-0.165,1.468,0.03], belt: [0.05,1.13,0.19], side: [0.20,1.02,0.16], len: 1, hipY: 0.961 });
const mrOf = K => K.MR || (K.MR = K.piv[0][1] < 0.93 ? MR_W : MR);
// ---- the dressing room ----
const DRESS = { p: null, yaw: 0.45, drag: null, back: "START", foc: 0, at: [0.92, 1.9], t: 0, want: -1, pf: 0.4 };
const lookNow = () => lookRead(lookMine != null ? lookMine : lookCode({ fig: 0, wear: 0, cloth: 0, skin: 0, hair: 0 }));
function lookSet(k, v) {
  const L = Object.assign({}, lookNow()); L[k] = v; lookMine = lookCode(L); try { localStorage.setItem(LOOK_KEY, String(lookMine)); } catch (_) {}
  DRESS.foc = k === "hair" || k === "skin" ? 1 : 0; SFX.deploy(); renderDress(); dressLoad(); clearTimeout(DRESS.tell); DRESS.tell = setTimeout(NET.tellLook, 400);   // quick clicks: the others only hear the last one
}
function dressLoad() {
  const body = document.body;
  const L = lookNow(), turn = body.classList.contains("pad-on") ? "Rechter Stick dreht die Figur." : body.classList.contains("touch-mode") ? "Wischen dreht die Figur." : "Ziehen oder Q und E drehen die Figur."; DRESS.want = L.k; const note = t => { $("dNote").textContent = t; }; $("dressScr").classList.toggle("flat", !canSkin()); if (!canSkin()) return note("Auf diesem Gerät ist die Figur vereinfacht, die anderen sehen deine Wahl trotzdem.");
  if (figAt(L.k)) return note(turn); note("Figur wird geladen ..."); needLook(L, () => { if (DRESS.want === L.k) note(figAt(L.k) ? turn : "Diese Figur ließ sich nicht laden. Deine Wahl ist trotzdem gespeichert."); });
}
function renderDress() {
  const L = lookNow(), P = $("dParts"), foc = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.look : ""; P.innerHTML = "";
  for (const k of LOOK_IDS) {
    const [name, list] = LOOK_SET[k], h = document.createElement("div"), r = document.createElement("div"), box = document.createElement("div"), sw = Array.isArray(list[0]); h.className = "gfxSecTitle"; h.textContent = sw ? `${name}: ${list[L[k]][0]}` : name; r.className = "rowSel dRow"; r.setAttribute("role", "group"); r.setAttribute("aria-label", name);
    list.forEach((e, i) => { const b = document.createElement("button"), on = L[k] === i; b.className = (sw ? "dSw" : "chip") + (on ? " sel" : ""); b.dataset.look = k + i; b.setAttribute("aria-pressed", on);
      if (sw) { const base = { cloth: [0.20,0.165,0.11], skin: [0.43,0.27,0.19], hair: [0.050,0.036,0.026] }[k]; b.style.background = `rgb(${base.map((v, j) => Math.round(255 * Math.pow(Math.min(1, v * e[1][j]), 1 / 2.2))).join(",")})`; b.setAttribute("aria-label", e[0]); b.title = e[0]; } else b.textContent = e;
      b.addEventListener("click", () => lookSet(k, i)); r.appendChild(b); });
    box.className = "dGrp" + (sw ? "" : " dTwo"); box.appendChild(h); box.appendChild(r); P.appendChild(box); if (k === "wear") { const t = document.createElement("div"); t.className = "hint dTxt"; t.textContent = LOOK_WEAR_TXT[L.wear]; P.appendChild(t); }
  }
  if (foc) { const b = P.querySelector(`[data-look="${foc}"]`); if (b) b.focus({ preventScroll: true }); }
}
function openDress(from) { DRESS.back = from; DRESS.foc = 0; DRESS.yaw = 0.45; DRESS.p = null; if (document.pointerLockElement === canvas && document.exitPointerLock) document.exitPointerLock(); setScreen("DRESS"); renderDress(); dressLoad(); dressFrame(); }
// what stood there when it was closed counts as chosen
function closeDress() {
  if (lookMine == null) { lookMine = lookCode(lookNow()); try { localStorage.setItem(LOOK_KEY, String(lookMine)); } catch (_) {} }
  clearTimeout(DRESS.tell); NET.tellLook(); DRESS.p = null; DRESS.turn = 0; setScreen(DRESS.back);
}
function dressFrame() { const c = $("dressScr").querySelector(".card").getBoundingClientRect(); DRESS.pf = clamp(c.width / Math.max(1, window.innerWidth), 0.2, 0.7); }
const DRESS_LIGHT = { lightDir: [0.52, 0.62, 0.59], lightCol: [2.55, 2.25, 1.85], ambSky: [0.22, 0.27, 0.32], ambGround: [0.10, 0.085, 0.06], shadowTint: [1, 1, 1], fogDensity: 0, wetness: 0, stormFlash: 0, overcast: 0, rainAmt: 0 };
const dM = { V: M4.create(), P: M4.create(), F: M4.create() };
// The figure on a round of trodden earth, a shadow pressed onto it from a few directions as in the workshop
function drawDress(aspect) {
  const D = DRESS, S = {}, dt = clamp(time - (D.t || time), 0, 0.05), L = lookNow(); D.t = time; D.yaw += (D.turn || 0) * dt * 2.4;
  gl.clearColor(0.030, 0.040, 0.038, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.clearColor(ENV.fogCol[0], ENV.fogCol[1], ENV.fogCol[2], 1); if (!manReady()) return;
  const p = D.p || (D.p = { own: true, pid: 0, col: NET.on ? NET.col | 0 : 0, wep: hasWep(1) ? 1 : 0, hp: 100, x: 0, y: 0, z: 0, yaw: 0, pitch: 0, fireT: 0, onGround: true, man: null }); p.look = L.code; p.yaw = Math.PI - D.yaw; const fresh = !p.man; stepMan(p, dt); p.man.scale = 1; if (fresh) { p.man.anim.aim = 0; p.man.anim.calm = 9; stepMan(p, 0); }
  for (const k in DRESS_LIGHT) { S[k] = ENV[k]; ENV[k] = DRESS_LIGHT[k]; }
  const fov = 0.50, tan = Math.tan(fov / 2), wide = aspect * (1 - D.pf), tall = figMesh(p.man) === figAt(L.k) && L.fig ? 1.75 : 1.83, want = D.foc ? [tall * 0.885, Math.max(0.30 / tan, 0.30 / (tan * wide))] : [tall * 0.5, Math.max(tall * 0.60 / tan, 0.62 / (tan * wide))], k = D.set ? 1 - Math.exp(-dt * 6) : 1; D.set = 1; D.at[0] += (want[0] - D.at[0]) * k; D.at[1] += (want[1] - D.at[1]) * k;
  const y = D.at[0], R = D.at[1], ey = y + R * 0.07; M4.lookAt(dM.V, 0, ey, R, 0, y, 0, 0, 1, 0); M4.perspective(vmProjM, fov, aspect, 0.1, 40); vmProjM[8] = D.pf;
  const world = () => { gl.useProgram(worldProg); setAttribMask(0b11111); gl.uniformMatrix4fv(wU.uProj, false, vmProjM); gl.uniformMatrix4fv(wU.uView, false, dM.V); setCommonLightUniforms(wU, 0, ey, R, false, [0, 0, 0, 1]); gl.uniformMatrix4fv(wU.uCamRot, false, _wId); gl.uniform3f(wU.uVMWorldPos, 0, 500, 0); gl.uniform1f(wU.uWind, 0); gl.uniform1f(wU.uUseHeat, 0); gl.uniform1f(wU.uIsTerrain, 0); gl.uniform1f(wU.uPomScale, 0); gl.uniform1f(wU.uUseTex, 0); gl.uniform1f(wU.uUseNorm, 0); gl.uniform1f(wU.uEmissive, 0.04); gl.uniform1f(wU.uRough, 0.9); gl.uniform1f(wU.uMetal, 0); gl.uniform3f(wU.uTint, 1, 1, 1); gl.uniform1f(wU.uIsVM, 0); gl.uniform4fv(wU.uLampPos, new Float32Array(16)); gl.uniform4fv(wU.uPointCol, new Float32Array(32)); };
  const put = (m, M) => { gl.uniformMatrix4fv(wU.uModel, false, M); bindMesh(m); drawWhole(m); };
  if (!D.floor) { const a = createMeshBuilder(true), b = createMeshBuilder(true); a.addTube([0, -0.10, 0], [0, 0, 0], 0.92, 0.88, 64, [0.045,0.038,0.029], [0.055,0.046,0.035], 0, true, true); D.floor = a.upload(); b.addTube([0, 0.0, 0], [0, 0.003, 0], 0.875, 0.875, 64, [1,1,1], [1,1,1], 0, true, true); D.sheet = b.upload(); }
  world(); put(D.floor, _wId);
  const n = CFG.quality === "low" ? 1 : 5, d = Math.pow(0.30, 1 / n), l = DRESS_LIGHT.lightDir; gl.disable(gl.CULL_FACE);
  for (let i = 0; i < n; i++) {
    const a = i * 2.4, q = 0.10 * Math.sqrt(i / n), P = dM.P; P.fill(0); P[0] = P[10] = P[15] = 1; P[4] = -l[0] / l[1] + Math.cos(a) * q; P[6] = -l[2] / l[1] + Math.sin(a) * q; P[13] = 0.006; M4.mul(dM.F, dM.V, P);
    gl.clear(gl.DEPTH_BUFFER_BIT); gl.colorMask(false, false, false, false); drawCreatures(vmProjM, dM.F, 0, ey, R, false, [0, 0, 0, 1]); gl.colorMask(true, true, true, true);
    gl.enable(gl.BLEND); gl.blendColor(d, d, d, 1); gl.blendFunc(gl.ZERO, gl.CONSTANT_COLOR); gl.depthFunc(gl.GREATER); gl.depthMask(false); world(); put(D.sheet, _wId); gl.disable(gl.BLEND); gl.depthFunc(gl.LESS); gl.depthMask(true);
  }
  gl.enable(gl.CULL_FACE); gl.clear(gl.DEPTH_BUFFER_BIT); gl.colorMask(false, false, false, false); world(); put(D.floor, _wId); gl.colorMask(true, true, true, true);
  drawCreatures(vmProjM, dM.V, 0, ey, R, false, [0, 0, 0, 1]); world(); gl.uniform1f(wU.uMetal, 0.5); gl.uniform1f(wU.uRough, 0.45);
  NET.held((m, M) => { const g = !!m.tex; gl.uniform1f(wU.uIsVM, g ? 3 : 0); if (g) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, m.tex); } put(m, M); }, p); gl.uniform1f(wU.uIsVM, 0);
  for (const k in S) ENV[k] = S[k];
}
