// ---- other rounds in the fight (tools/schliff): keep "reload" pressed and the weapon goes down out of sight, every half second the next kind.
// Let go and it comes up again with the new part on it; what was loaded went back into the bag and has to be loaded anew
const AM = { on: false, pick: "", dn: 0, by: "", ht: 0, own: false };
const ammoKinds = w => { const L = (MODS[w] || []).filter(m => m.s === "A" && PROG.mods.own[w + "." + m.id]).map(m => m.id); return L.length ? ["", ...L] : []; };
const ammoFit = w => (PROG.mods.fit[w] || {}).A || "", ammoMore = w => !NET.vs && ammoKinds(w).length > 0;
const ammoName = w => { const id = AM.on && w === player.wep ? AM.pick : ammoFit(w); return id && !NET.vs ? MOD[w + "." + id].name : ""; };
const ammoShort = n => ({ Flintenlaufgeschoss: "Flintenlauf", Aufschlagzünder: "Aufschlag", Brandmunition: "Brand" })[n] || n;   // room for eleven letters on a phone
function reloadPress(by) { if (AM.on) return; const was = player.reloadTimer > 0; startReload(); AM.own = !was && player.reloadTimer > 0; AM.by = by; AM.ht = 0; }
function reloadRelease(by) { if (AM.by === by) AM.by = ""; }
function ammoStop(fire) { // called off: what is in the weapon stays there, and the screen says so
  const on = AM.on; AM.on = false; AM.by = ""; if (!on) return;
  if (fire && AM.own && WEAPONS[player.wep].mag > 0 && player.reloadTimer > 0) { player.reloadTimer = 0; if (player.wep === 14) DR.ab = 0.16; restoreAds(); }
  msgTimer = Math.min(msgTimer, 0.01); updateHUD();
}
function stepAmmo(dt) {
  if (AM.by && (AM.by === "key" && !keys.KeyR || player.down || buildMode >= 0 || fortOn())) AM.by = "";
  if (AM.on && (player.down || NET.vs)) AM.on = false;
  if (AM.by && (AM.ht += dt) > 0.38) { AM.ht = -0.12; ammoNext(); }
  if (AM.on) player.fireCD = Math.max(player.fireCD, 0.12);
  if (AM.on && player.reloadTimer > 0) player.reloadTimer += dt;   // the hands have something else to do
  if (AM.on && AM.dn >= 1 && !AM.by) ammoTake();
  AM.dn = clamp(AM.dn + (AM.on ? dt / 0.15 : -dt / 0.20), 0, 1);
}
function ammoNext() {
  const w = player.wep, L = ammoKinds(w), no = t => { AM.by = ""; if (t) showMsg(t, 1.6); }; if (!(MODS[w] || []).some(m => m.s === "A")) return no();
  if (NET.vs) return no("IM DUELL RUHEN DIE UMBAUTEN"); if (!L.length) return no("ANDERE MUNITION GIBT ES AN DER WERKBANK"); if (player.charging || VM.lowT > 0 || VM.mel < 1) { AM.ht = 0.28; return; }
  AM.pick = L[(L.indexOf(AM.on ? AM.pick : ammoFit(w)) + 1) % L.length]; if (!AM.on) { AM.on = true; if (player.ads) { if (GFX.touchUI) TOUCH.adsBack = true; player.ads = false; } SFX.swap(w); } else SFX.drillSeat();
  showMsg("MUNITION: " + (ammoName(w) || "Standard").toUpperCase(), 1.3); updateHUD();
}
function ammoTake() {
  const w = player.wep, cur = ammoFit(w); AM.on = false;
  if (AM.pick !== cur) { fitMod(w + "." + (AM.pick || cur), !!AM.pick); BENCH.reload = false; if (WEAPONS[w].magMax > 0) startReload(); }
  if (!(player.reloadTimer > 0)) restoreAds(); updateHUD();
}
