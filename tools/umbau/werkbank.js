// ---- the workshop screen
const MOD_TXT = { spread: ["Streuung", 0], rof: ["Feuerrate", 1], v: ["Geschosstempo", 1], spd: ["Abschusstempo", 1], dmg: ["Schaden", 1], fdmg: ["Schaden", 1], direct: ["Direkttreffer", 1], rad: ["Sprengradius", 1], ads: ["Anlegetempo", 1], aim: ["Streuung angelegt", 0], zoom: ["Zoom", 1], mag: ["Magazin", 1], rel: ["Nachladezeit", 0], heat: ["Erhitzung", 0], spin: ["Anlaufen", 1], range: ["Reichweite", 1], charge: ["Ladetempo", 1] };
function modFacts(m) { // [text, good]
  const o = []; for (const k in m.x) { if (k === "aim" && ![1, 2, 11].includes(m.w)) continue; if (k === "add") { o.push([`Magazin +${m.x.add}`, 1]); continue; } const T = m.w === 3 && k === "dmg" ? ["Flächenschaden", 1] : MOD_TXT[k]; if (!T) continue; const v = k === "spd" && m.w === 3 ? 1.35 : m.x[k], p = Math.round((v - 1) * 100); o.push([`${T[0]} ${p > 0 ? "+" : "−"}${Math.abs(p)} %`, (p > 0) === !!T[1] ? 1 : 0]); }
  return [...m.e, ...o].sort((a, b) => b[1] - a[1]);
}
function benchLook(k, quiet) { const m = MOD[k] || null; BENCH.look = m; BENCH.foc = m ? m.s : ""; for (const e of $("bParts").querySelectorAll(".bItem")) { const on = e.dataset.k === k; e.classList.toggle("look", on); if (on && !quiet) e.scrollIntoView({ block: "nearest" }); } }
function benchWeapon(w) { BENCH.w = w; BENCH.look = null; BENCH.foc = ""; BENCH.set = 0; renderBench(); $("bParts").scrollTop = 0; }
function renderBench() {
  const w = BENCH.w; $("bCred").textContent = `${PROG.credits} ₡`; $("bName").textContent = WEAPONS[w].name;
  $("bNote").textContent = NET.vs ? "Im Duell schießen alle mit denselben Waffen: Umbauten ruhen." : isWebGL2 ? "Ziehen dreht den Blick. Antippen zeigt ein Teil an der Waffe." : "Anbauteile wirken, sind ohne WebGL 2 aber nicht zu sehen.";
  const box = $("bWeps"); box.innerHTML = "";
  for (const i in MODS) { const b = document.createElement("button"); b.className = "chip" + (+i === w ? " sel" : ""); b.textContent = WEAPONS[i].short; const f = PROG.mods.fit[i], n = f ? Object.keys(f).length : 0; if (n) b.textContent += " ●".repeat(1) + n; b.addEventListener("click", () => benchWeapon(+i)); box.appendChild(b); }
  { const c = box.querySelector(".sel"); if (c && box.scrollWidth > box.clientWidth) box.scrollLeft = c.offsetLeft - box.offsetLeft - box.clientWidth / 2 + c.offsetWidth / 2; }
  const P = $("bParts"), top = P.scrollTop; P.innerHTML = "";
  for (const s in MOD_SLOTS) {
    const L = MODS[w].filter(m => m.s === s); if (!L.length) continue;
    const h = document.createElement("div"); h.className = "gfxSecTitle"; h.textContent = MOD_SLOTS[s]; P.appendChild(h);
    for (const m of L) {
      const k = w + "." + m.id, own = !!PROG.mods.own[k], on = own && (PROG.mods.fit[w] || {})[s] === m.id, el = document.createElement("div");
      el.className = "upItem bItem" + (on ? " owned" : ""); el.dataset.k = k;
      el.innerHTML = `<div class="upMeta"><h3>${m.name}</h3><p>${modFacts(m).map(f => `<span class="${f[1] ? "gut" : "schlecht"}">${f[0]}</span>`).join("")}</p></div>`;
      const b = document.createElement("button"); b.className = "upBtn" + (own ? on ? " ab" : " an" : ""); b.textContent = on ? "Abnehmen" : own ? "Anbauen" : `${m.cost} ₡`; b.disabled = !own && PROG.credits < m.cost;
      b.addEventListener("click", e => { e.stopPropagation(); if (own) { fitMod(k, !on); SFX.deploy(); } else if (!buyMod(k)) return; const m2 = on ? "" : k; renderBench(); benchLook(m2); if (on) BENCH.foc = s; });
      el.addEventListener("click", () => benchLook(k)); el.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") benchLook(k, true); }); el.appendChild(b); P.appendChild(el);
    }
  }
  P.scrollTop = top; benchLook(BENCH.look ? BENCH.look.w + "." + BENCH.look.id : "");
}
function openBench(from) {
  BENCH.back = from; BENCH.w = MODS[player.wep] ? player.wep : BENCH.w; BENCH.look = null; BENCH.foc = ""; BENCH.set = 0;
  if (document.pointerLockElement === canvas && document.exitPointerLock) document.exitPointerLock();
  if (modLoad === 2) modLoad = 0; loadModModels(); setScreen("BENCH"); renderBench(); benchFrame();
}
function closeBench() {
  BENCH.look = null; const b = BENCH.back;
  if (b === "SHOP") { renderShop(); setScreen("SHOP"); } else if (b === "PLAYING") { setScreen("PLAYING"); lockPointer(); } else setScreen(b);
}
function benchFrame() { const c = $("benchScr").querySelector(".card").getBoundingClientRect(); BENCH.pf = clamp(c.width / Math.max(1, window.innerWidth), 0.2, 0.7); }
window.addEventListener("resize", () => { if (state === "BENCH") benchFrame(); });
$("btnBenchClose").addEventListener("click", closeBench);
$("btnShopBench").addEventListener("click", () => openBench("SHOP"));
$("btnBenchStart").addEventListener("click", () => openBench("START"));
$("btnPauseBench").addEventListener("click", () => openBench("PAUSED"));
$("benchScr").addEventListener("pointerdown", e => { if (e.target !== $("benchScr")) return; BENCH.drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; $("benchScr").setPointerCapture(e.pointerId); });
$("benchScr").addEventListener("pointermove", e => { const d = BENCH.drag; if (!d || d.id !== e.pointerId) return; BENCH.yaw = clamp(BENCH.yaw - (e.clientX - d.x) * 0.006, -1.1, 1.1); BENCH.tilt = clamp(BENCH.tilt + (e.clientY - d.y) * 0.005, -0.62, 0.42); d.x = e.clientX; d.y = e.clientY; });
for (const t of ["pointerup", "pointercancel"]) $("benchScr").addEventListener(t, () => { BENCH.drag = null; });
