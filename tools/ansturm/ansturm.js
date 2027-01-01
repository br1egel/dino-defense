// ---- animals against walls (tools/ansturm) ------------------------------------------------------------------------
// back: run-up in metres, v: speed at the wall, near: here it jumps or lowers its head, hit: this far from the wall it strikes, pit/up/yaw/roll: how it holds itself then,
// dmg: a full run, air: shortest time of the jump, rec: seconds until it has collected itself. Lengths of the small ones grow with the animal
const RAM = {
  0: { back: 2.8, vb: 2.4, wait: 0.20, v: 8.0, acc: 17, near: 2.3, hit: 0.45, pit: -0.75, up: 1.30, yaw: 0, roll: 0, dmg: 32, air: 0.24, rec: 0.50, h: 1.3, size: 1 },
  1: { back: 3.0, vb: 2.4, wait: 0.28, v: 8.6, acc: 17, near: 3.0, hit: 1.45, pit: 0.06, up: 0.12, yaw: 0.80, roll: 0.30, dmg: 85, air: 0.20, rec: 0.55, h: 1.2, size: 1 },
  2: { back: 3.8, vb: 2.1, wait: 0.50, v: 4.6, acc: 5.5, near: 6.6, hit: 4.7, pit: 0.15, up: 0.16, yaw: 0, roll: 0, dmg: 640, air: 0.42, rec: 0.75, h: 1.7, size: 0 },
  4: { back: 1.3, vb: 2.2, wait: 0.05, v: 7.0, acc: 20, near: 1.45, go: 2.5, hit: 0.3, pit: -0.95, up: 0.75, yaw: 0, roll: 0, dmg: 8, air: 0.16, rec: 0.35, h: 1.0, size: 1 },
  6: { back: 3.2, vb: 2.2, wait: 0.30, v: 8.0, acc: 14, near: 3.1, hit: 1.5, pit: -0.45, up: 0.70, yaw: 0, roll: 0, dmg: 46, air: 0.26, rec: 0.60, h: 1.6, size: 0 }
};
let ramCry = 0, ramNow = false;   // one voice at a time for the whole pack; the blow being dealt is a run-up
const ramS = (R, d) => R.size ? d.scale : 1;
// one step of an attack with a run-up: 1 backs off, 2 gathers itself and runs, 3 strikes, 4 reels. true = it moved here
function ramStep(d, dt, q, ear) {
  const R = RAM[d.kind]; let m = d.rm; if (!R) return false; if (!m) d.rph = 0;   // a new host only knows the phase
  const off = () => { d.rm = null; d.rph = 0; return false; };
  if (m ? d.state === "DEAD" || d.stagger > 0 || d.react || d.frostT > 0 || d.shockT > 0 || m.ph < 4 && !forts.includes(m.p) : !q || !q.fort || q.k > 2 || q.lv || q.open > 0.5 || d.stagger > 0 || d.react || d.frostT > 0 || d.shockT > 0 || d.leaping || d.fallV || d.thornT > runTime || runTime < (d.rmT || 0)) { if (m) d.rmT = runTime + 1.2; return m ? off() : false; }
  const k = ramS(R, d), p = m ? m.p : q, n = m && m.ph > 2 ? m.n : fortNear(p, d.x, d.z); let ux = n[0] - d.x, uz = n[1] - d.z; const l = Math.hypot(ux, uz) || 1e-3; if (m && m.ph > 2) { ux = m.u[0]; uz = m.u[1]; } else { ux /= l; uz /= l; }
  if (!m) {
    const face = Math.sin(d.yaw) * ux + Math.cos(d.yaw) * uz, to = d.vx * ux + d.vz * uz;
    if (to > 0.42 * R.v && l < (d.kind === 2 ? 9 : d.kind === 6 ? 5.4 : 4.3 * k) && l > R.hit * k && face > 0.85 && Math.abs(ux * p.sn + uz * p.cs) > 0.5) m = { p, ph: 2, t: R.wait, v: to, w: d.kind === 2 ? 0.35 : 0.6, s: 0 };   // it comes running anyway
    else if (d.atkCD <= 0.1 && (d.rmN || 0) >= (d.rmG || 1) && l < (R.go || R.near * 1.25) * k && ramRoom(d, R, ux, uz, k)) m = { p, ph: 1, t: 0, v: 0, w: 1, s: 0 };
    else return false;
    m.n = n; m.u = [ux, uz]; d.rm = m; d.rmN = 0; d.rmG = 1 + Math.floor(Math.random() * 2);
  }
  m.t += dt; d.atkCD = Math.max(d.atkCD, 0.3);
  if (m.ph === 1) { m.v += (-R.vb - m.v) * Math.min(1, 7 * dt); if (m.s >= R.back * k || m.t > 0.5 && m.s < 0.1 || m.t > 2.8) { m.ph = 2; m.t = 0; } }
  else if (m.ph === 2) {
    if (m.t < R.wait) m.v *= Math.exp(-12 * dt); else { m.v = Math.min(R.v, Math.max(0, m.v) + R.acc * dt); } if (!m.cry && (d.kind === 2 ? m.t >= R.wait : runTime > ramCry)) { m.cry = 1; if (d.kind !== 2) ramCry = runTime + 1.6 + Math.random(); d.roarNow = 1; SFX.from(d).cry(ear, d.kind); NET.sound(d, "cry", d.kind); }
    for (const o of dinos) if (o !== d && o.state !== "DEAD" && !(o.rm && o.rm.ph !== 4) && o.kind !== 3) { const a = (o.x - d.x) * ux + (o.z - d.z) * uz, c = Math.abs((o.x - d.x) * uz - (o.z - d.z) * ux); if (a > 0 && a < l && c < (d.kind === 2 ? 0 : 0.55 * k)) { d.rmT = runTime + 0.8; return off(); } }   // somebody else got there first
    if (l <= R.near * k || m.t > 3) { m.ph = 3; m.t = 0; m.u = [ux, uz]; m.n = n; m.v = clamp(m.v, 1.5, Math.max(2.2, (l - R.hit * k) / R.air)); if (d.kind === 2) d.atkAnim = 1; }
  } else if (m.ph === 3) {
    const g = (m.n[0] - d.x) * m.u[0] + (m.n[1] - d.z) * m.u[1]; if (g <= R.hit * k + 0.05 || m.t > 0.9) { ramHit(d, m, R, k, ear); }
  } else { m.v *= Math.exp(-(m.thru ? 2.5 : 7) * dt); if (m.t > R.rec) { d.rmT = runTime + 0.4; d.atkCD = Math.max(d.atkCD, d.kind === 2 && m.w < 1 ? 1.5 : 0.45); off(); return true; } }
  const sx = d.x, sz = d.z, c = Math.max(1, Math.ceil(Math.abs(m.v) * dt / 0.25)), r = d.kind === 2 ? 2.1 : (m.ph === 3 ? 0.15 : 0.6) * d.scale;   // in the jump the chest comes right up to the wood
  for (let i = 0; i < c; i++) { d.x += ux * m.v * dt / c; d.z += uz * m.v * dt / c; fortResolve(d, r, false); } resolveWorldColliders(d, r, false);
  m.s += Math.hypot(d.x - sx, d.z - sz); d.vx = ux * m.v; d.vz = uz * m.v; d.rph = d.rm ? d.rm.ph : 0;
  const g = Math.max(getHeight(d.x, d.z) + lvOver(d.x, d.z), floatY(d)); d.y = d.y > g + 0.5 ? Math.max(g, d.y - 9 * dt) : g; d.fallV = 0; return true;
}
// room for a run-up: nothing behind it, no slope
function ramRoom(d, R, ux, uz, k) {
  const b = R.back * k, x = d.x - ux * b, z = d.z - uz * b; if (fortBlock(d.x, d.z, x, z, d.y) || Math.abs(getHeight(x, z) - d.y) > 0.35 * b || wade(x, z) > 0.5 * d.scale) return false;
  return !dinos.some(o => o !== d && o.state !== "DEAD" && o.kind !== 3 && Math.hypot(o.x - x, o.z - z) < (d.kind === 2 ? 1.5 : 0.8 * k));
}
function ramHit(d, m, R, k, ear) {
  const p = m.p, y = clamp(d.y + R.h * k, p.y + 0.3, p.y + FH - 0.2), dmg = R.dmg * m.w; m.ph = 4; m.t = 0;
  ramShow(d, p, [m.n[0], y, m.n[1]], ear); NET.sound(d, "ram"); ramNow = true; fortHit(p, dmg, [m.n[0], y, m.n[1]]); ramNow = false;
  if (forts.includes(p)) m.v = d.kind === 2 ? -5.6 : -7.5 * Math.min(1.2, k); else { m.thru = 1; m.v = Math.min(m.v, R.v * 0.7); }   // the wall is gone: it stumbles on through the gap
}
// the club of an ankylosaur arrives half a second after the swing has begun
const TAIL = { dmg: 126, h: 0.8, size: 0 };
function tailStep(d, dt, ear) {
  if (!(d.clubT > 0)) return; d.clubT -= dt; const p = d.clubP; if (d.state === "DEAD" || d.stagger > 0 || d.react || d.frostT > 0 || d.shockT > 0 || !forts.includes(p)) { d.clubT = 0; return; } if (d.clubT > 0) return;
  const n = fortNear(p, d.x, d.z), at = [n[0], clamp(d.y + TAIL.h, p.y + 0.3, p.y + FH - 0.2), n[1]]; if (Math.hypot(n[0] - d.x, n[1] - d.z) > 4) return; ramShow(d, p, at, ear); NET.sound(d, "ram"); ramNow = true; fortHit(p, d.clubD, at); ramNow = false;
}
// what one sees and hears of the blow, for guests too
function ramShow(d, p, at, ear) {
  const big = d.kind === 2, S = SFX.from({ x: at[0], y: at[1], z: at[2] }); S.slam(ear, d.kind); if (ear < (big ? 30 : 9)) addShake(big ? 0.55 : d.kind === 4 ? 0.05 : 0.16, ear);
  spawnBurst(at[0], at[1], at[2], big ? 16 : d.kind === 4 ? 2 : 6, "dust", big ? 6 : 4); const c = Math.sign((d.x - p.x) * p.sn + (d.z - p.z) * p.cs) || 1, ix = at[0] - c * p.sn * 0.4, iz = at[2] - c * p.cs * 0.4;   // dust and splinters come out on the far side as well
  for (let i = 0; i < (big ? 14 : d.kind === 4 ? 2 : p.tier === 1 ? 14 : 8); i++) { const a = (Math.random() - 0.5) * (big ? 2.2 : 1.4), g = [0.42, 0.20, 0.30][p.tier] + Math.random() * 0.10, v = (big ? 3.4 : 2.2) * (0.4 + Math.random()); spawnFx(1, ix + p.cs * a, at[1] + (Math.random() - 0.5) * 1.1, iz - p.sn * a, -c * p.sn * v, 0.2 + Math.random() * 0.5, -c * p.cs * v, g, g * 0.9, g * 0.74, p.tier === 1 ? 0.6 : 0.42, big ? 0.28 : p.tier === 1 ? 0.24 : 0.18, 0.7 + Math.random() * 0.6, -0.4, 1.0, 2.6); } if (d.kind !== 4) for (let i = 0; i < (big ? 10 : 6) * (p.tier === 1 ? 2 : 1); i++) { const a = (Math.random() - 0.5) * 1.6, o = Math.random(), w = p.tier === 0, v = (big ? 4.5 : 3) * (0.5 + Math.random()); spawnDebris(ix + p.cs * a, at[1] + (Math.random() - 0.3) * 0.9, iz - p.sn * a, -c * p.sn * v + p.cs * a, 0.6 + o * 2, -c * p.cs * v - p.sn * a, w ? 0.026 : (p.tier === 1 ? 0.09 : 0.06) * (0.6 + o * 0.7), w ? 0.02 : p.tier === 1 ? 0.07 : 0.05, w ? 0.14 + o * 0.16 : 0.06, ...(w ? [1.5, 1.1, 0.66] : p.tier === 1 ? [0.42, 0.40, 0.34] : [0.3, 0.3, 0.32]), 5); }
  if (p.tier === 2) spawnBurst(ix, at[1], iz, big ? 14 : 6, "spark", 5);
  const top = p.y + FH; for (let i = 0; i < (big ? 4 : 1); i++) spawnBurst(p.x + (Math.random() - 0.5) * 2 * p.cs, top - 0.1, p.z - (Math.random() - 0.5) * 2 * p.sn, 2, "dust", 2);
}
function ramHeard(d, ear) { const R = d.kind === 7 ? TAIL : RAM[d.kind], p = R && fortNearest(d, 7); if (!p) return; const n = fortNear(p, d.x, d.z); ramShow(d, p, [n[0], clamp(d.y + R.h * ramS(R, d), p.y + 0.3, p.y + FH - 0.2), n[1]], ear); ramNow = true; fortKick(p, R.dmg, [n[0], 0, n[1]]); ramNow = false; p.kickT = runTime; }   // a guest hears of the blow before the damage reaches him
const fortNearest = (d, r) => { let b = null, bd = r; for (const p of forts) if (p.k < 3 && !p.lv) { const n = fortNear(p, d.x, d.z), l = Math.hypot(n[0] - d.x, n[1] - d.z); if (l < bd) { bd = l; b = p; } } return b; };
// how it holds its body meanwhile, worked out on every screen from the phase alone
function ramPose(d, dt) {
  const R = RAM[d.kind], f = d.rph || 0; if (!R || !f && !d.slam) return; const S = d.slam || (d.slam = [0, 0, 0, 0, 0, 0]), s = d.id & 1 ? 1 : -1, b = d.kind === 2 ? 0.5 : 1; if (S[4] !== f) { S[4] = f; S[5] = 0; } S[5] += dt; const u = S[5] / R.rec, reel = Math.sin(Math.min(1, u) * 6.28) * (1 - Math.min(1, u));
  const T = f === 3 ? [R.pit, R.up, R.yaw * s, R.roll * s] : f === 2 ? [0.10 * b, -0.03, 0, 0] : f === 4 ? [S[5] < 0.12 ? R.pit * 0.7 : 0.14 * b * (1 - u), d.kind === 2 ? 0.24 * Math.max(0, 1 - u) : 0, (S[5] < 0.12 ? R.yaw * s : 0) - 0.5 * b * s * reel, -0.24 * s * b * reel] : [0, 0, 0, 0], w = 1 - Math.exp(-dt * (f === 3 ? d.kind === 2 ? 6 : 13 : f === 4 ? 9 : 6));
  let m = 0; for (let i = 0; i < 4; i++) { S[i] = lerp(S[i], T[i], w); m = Math.max(m, Math.abs(S[i])); } if (!f && m < 0.004) d.slam = null;
}

// ---- walls give way: every blow makes them swing about their foot, a battered one stays bent, a broken one falls over ----
const fortFalls = [];
function fortKick(p, dmg, at, from) {
  if (p.k > 2) return; if (!at) { let b = from, bd = 7; if (!b) for (const d of dinos) if (d.state !== "DEAD") { const l = Math.hypot(d.x - p.x, d.z - p.z); if (l < bd) { bd = l; b = d; } } at = b ? [b.x, b.y, b.z] : null; }
  const c = at ? (at[0] - p.x) * p.sn + (at[2] - p.z) * p.cs : 0; if (Math.abs(c) > 0.02) p.push = -Math.sign(c); else if (!p.push) p.push = p.id & 1 ? 1 : -1;
  const v = clamp(0.19 * Math.sqrt(dmg), 0.1, 4) * [1, 0.42, 0.26][p.tier] * (ramNow && dmg < 200 ? dmg > 60 ? 1.9 : 2.7 : 1) * p.push; p.lnV = clamp((p.lnV || 0) + v, -4.5, 4.5);
  for (const s of [-1, 1]) { const q = fortAt(`w${p.o & 1},${p.gx + (p.o & 1 ? 0 : s)},${p.gz + (p.o & 1 ? s : 0)},${p.lv}`); if (q && q.k < 3) q.lnV = clamp((q.lnV || 0) + 0.35 * v * Math.sign(p.sn * q.sn + p.cs * q.cs || 1), -4.5, 4.5); }
}
function fortSway(dt) {
  for (let t = Math.min(dt, 0.1); t > 0; t -= 1 / 60) { const h = Math.min(t, 1 / 60); for (const p of forts) if (p.k < 3) { const rest = (p.push || 0) * [0, 0.028, 0.065][fortState(p)] * [1, 0.35, 0.6][p.tier]; if (!p.lnV && Math.abs((p.ln || 0) - rest) < 1e-4) continue; p.lnV = (p.lnV || 0) + (-480 * ((p.ln || 0) - rest) - 7 * (p.lnV || 0)) * h; p.ln = (p.ln || 0) + p.lnV * h; if (Math.abs(p.lnV) < 2e-3 && Math.abs(p.ln - rest) < 3e-4) { p.ln = rest; p.lnV = 0; } } }
  for (let i = fortFalls.length - 1; i >= 0; i--) if (fallStep(fortFalls[i], dt)) fortFalls.splice(i, 1);
}
// lean of a part and how far the wall below has carried it along
function fortLean(p) { if (p.fall) return [p.ln, 0]; if (p.k > 2) return [0, 0]; let a = p.ln || 0, o = 0; if (p.lv) { const q = fortAt(`w${p.o & 1},${p.gx},${p.gz},${p.lv - 1}`); if (q && q.k < 3) { const L = fortLean(q), s = Math.sign(p.sn * q.sn + p.cs * q.cs) || 1; o = (L[1] + Math.sin(L[0]) * FH) * s; a += L[0] * s; } } return [a, o]; }
function fortFall(p) {
  if (fortFalls.length > 23) fortFalls.splice(Math.max(0, fortFalls.findIndex(o => o.down)), 1); const s = p.push || (p.id & 1 ? 1 : -1), L = fortLean(p), f = Object.assign({}, p, { fall: true, nm: fortName(p), leaf: p.k === 2 ? [fortLeaf(p, 0), fortLeaf(p, 1)] : null, s, ln: L[0] || 0.02 * s, lnV: clamp(p.lnV || 0, -0.8, 0.8) + 0.4 * s, x: p.x + p.sn * L[1], z: p.z + p.cs * L[1], vy: 0, t: 0, down: 0 }); fortFalls.push(f);
}
function fallStep(f, dt) {
  f.t += dt; dt = Math.min(dt, 0.05);
  if (f.down) { f.down += dt; if (f.down > 7) f.y -= dt * 0.25; return f.down > 8.6; }
  f.lnV += 5.6 * Math.sin(Math.abs(f.ln) + 0.05) * f.s * dt; f.ln += f.lnV * dt; const g = getHeight(f.x, f.z), stone = f.tier === 1, a = Math.abs(f.ln);
  if (f.lv) { f.vy -= 9.8 * dt; f.y = Math.max(g, f.y + f.vy * dt); }
  if (!f.lim) { let m = -9; for (const v of [0.8, 1.6, 2.4]) for (const u of [-1, 0, 1]) m = Math.max(m, Math.atan2(getHeight(f.x + u * f.cs + v * f.s * f.sn, f.z - u * f.sn + v * f.s * f.cs) - g, v)); f.lim = clamp(1.52 - m, 0.5, 2.1); }   // on a slope it comes to rest sooner or later
  if (!f.lv && f.y < g - 0.05) f.y += (g - 0.05 - f.y) * Math.min(1, 5 * dt);
  if (a < (stone ? Math.min(0.55, f.lim) : f.lim)) return false;   // stone breaks up on the way down, trunks and steel go all the way
  const S = SFX.from(f), far = Math.hypot(f.x - player.x, f.z - player.z), on = (u, v) => [f.x + u * f.cs + v * f.s * f.sn, f.z - u * f.sn + v * f.s * f.cs];
  if (stone) {   // the blocks stay lying for a while
    S.shatter(far); S.thud(true); for (const h of [0.6, 1.6]) { const q = on(0, h * 0.5); spawnDebrisBurst(q[0], f.y + h * 0.9, q[1], 4, "ruin", 3); } spawnBurst(f.x, f.y + 1, f.z, 18, "dust", 6);
    for (let i = 0, n = CFG.quality === "low" ? 12 : 20; i < n; i++) { const h = (i + 0.5) / n * 2.5, u = (Math.random() - 0.5) * 2.1, q = on(u, h * 0.52), k = 0.75 + Math.random() * 0.5, t = 0.8 + Math.random() * 0.35, v = 0.5 + h * 1.1; spawnDebris(q[0], f.y + h * 0.84, q[1], f.s * f.sn * v + (Math.random() - 0.5), 0.4 - Math.random(), f.s * f.cs * v + (Math.random() - 0.5), 0.25 * k, 0.14 * k, 0.17 * k, 0.86 * t, 0.84 * t, 0.74 * t, 11 + Math.random() * 5); }
  }
  else { f.ln = f.lim * f.s; f.lnV = 0; f.down = 0.001; if (f.y > g + 0.3) f.y = g; if (f.tier === 2) S.armorClang(); else S.thud(true); for (const u of [-1, 0, 1]) for (const v of [0.8, 2.3]) { const q = on(u, v); spawnBurst(q[0], g + 0.2, q[1], 4, "dust", 5); } if (f.tier === 0) spawnDebrisBurst(...(q => [q[0], g + 0.5, q[1]])(on(0, 1.6)), 5, "wood", 4); }
  addShake(0.25, far);
  if (!NET.guest && !f.lv && !f.own) for (const P of NET.crew()) { const a = (P.x - f.x) * f.cs - (P.z - f.z) * f.sn, c = ((P.x - f.x) * f.sn + (P.z - f.z) * f.cs) * f.s; if (!P.down && Math.abs(a) < 1.3 && c > 0.2 && c < (stone ? 1.4 : 2.6) && P.y < f.y + 1.5) NET.hurt(P, stone ? 16 : 22, f.x, f.z, 0.2, f.s * f.sn * 5, f.s * f.cs * 5); }   // who stands right behind it gets it on the head
  return stone;
}

// ---- the fortress outlives the closed page: kept every morning and while it is day ------------------------------------
const FORT_KEY = "turokrieger_festung_v1";
let fortLeft = 50, fortWrote = 0, fortMine = true;   // seconds of day left in what is on the disk; another window may have taken the fortress over
function fortStore() {
  if (!fortMine || curMissionIdx !== FORT_MIS || NET.on || misProg.done || state === "START" || state === "LOSE") return;
  if (!(nextWaveTimer > 0)) { if (fortSaved && fortSpent !== fortWrote) fortWrite(fortLeft); return; }   // bought at night: the money is paid back, the rest stays as it was by day
  if (player.down || player.hp <= 0 || !generator || generator.hp <= 0 || !(wave > 0 || forts.length)) return;
  fortKeep(); fortWrite(nextWaveTimer);
}
function fortWrite(left) { if (!fortMine) return false; fortLeft = left; fortWrote = fortSpent; try { localStorage.setItem(FORT_KEY, JSON.stringify(Object.assign({}, fortSaved, { v: 1, spent: fortSpent, left }))); saveProgress(); return true; } catch (_) { return false; } }
// a lost night: closing the page now gives the same day again as the button does
function fortLost() { if (!fortSaved || NET.on || curMissionIdx !== FORT_MIS) return; fortSaved.gen = Math.max(fortSaved.gen, generator ? generator.maxHp * 0.6 : 540); fortWrite(fortPause()); }
function fortForget() { fortSaved = null; fortSpent = 0; try { localStorage.removeItem(FORT_KEY); } catch (_) {} }
window.addEventListener("storage", e => { if (e.key !== FORT_KEY || !fortMine || curMissionIdx !== FORT_MIS || NET.on || state === "START") return; fortMine = false; showMsg("FESTUNG IN ANDEREM FENSTER GEÖFFNET, HIER WIRD NICHT MEHR GESPEICHERT", 6); });
// what comes from the disk may be old or broken: every number is checked
function fortRead() {
  let s; try { s = JSON.parse(localStorage.getItem(FORT_KEY)); } catch (_) { return null; } const num = (v, a, b) => typeof v === "number" && isFinite(v) && v >= a && v <= b;
  if (!s || s.v !== 1 || !num(s.wave, 0, FORT_NIGHTS - 1) || !num(s.mat, 0, 9999) || !num(s.gen, 1, 1e5) || !Array.isArray(s.at) || s.at.length !== 4 || !s.at.every(v => num(v, -500, 500)) || !Array.isArray(s.parts) || !Array.isArray(s.arms)) return null;
  const seen = new Set(), int = (v, a, b) => num(v, a, b) && v === Math.floor(v), parts = s.parts.filter(a => Array.isArray(a) && a.length === 8 && int(a[0], 0, FORT.length - 1) && int(a[1], -60, 60) && int(a[2], -60, 60) && int(a[3], 0, 3) && int(a[4], 0, 2) && int(a[5], 0, FORT[a[0]].hp.length - 1) && num(a[6], -50, 100) && num(a[7], 1, FORT[a[0]].hp[a[5]]) && !seen.has(fortKey(...a.slice(0, 5))) && seen.add(fortKey(...a.slice(0, 5)))).slice(0, FORT_MAX());
  return { wave: Math.floor(s.wave), mat: s.mat, gen: s.gen, at: s.at, arms: WEAPONS.map((w, i) => { const a = s.arms[i]; return Array.isArray(a) && num(a[0], 0, 999) && num(a[1], 0, 9999) ? [a[0], a[1]] : [0, 0]; }), parts, run: num(s.run, 0, 1e6) ? s.run : 0, kills: num(s.kills, 0, 1e6) ? s.kills : 0, score: num(s.score, 0, 1e9) ? s.score : 0, left: num(s.left, 0, 200) ? s.left : 50, spent: num(s.spent, 0, 1e5) ? s.spent : 0 };
}
// from the menu: go on where the page was closed
function fortResume() { const s = fortFresh || curMissionIdx !== FORT_MIS || NET.on ? null : fortRead(); fortFresh = false; fortMine = true; if (!s) return false; fortSaved = s; fortSpent = s.spent; fortBack = true; return true; }
// where a tree has grown back a wall stands now
function fortRoom() { const f = (L, r) => L.filter(o => !forts.some(p => !p.lv && Math.abs(p.x - o.x) < (p.k < 3 && p.o & 1 ? 0.2 : FG / 2) + r && Math.abs(p.z - o.z) < (p.k < 3 && !(p.o & 1) ? 0.2 : FG / 2) + r)); trees = f(trees, 0.3); jTrees = f(jTrees, 0.4); boulders = f(boulders, 0.5); ruinBlocks = f(ruinBlocks, 0.5); treesStanding = trees.length + jTrees.length; }
let fortFresh = false, fortStoreT = 0;
function fortMenu() { const s = curMissionIdx === FORT_MIS ? fortRead() : null, b = $("btnFortNew"); b.classList.toggle("hidden", !s); if (s) { $("btnPlay").textContent = `Weiter vor Nacht ${s.wave + 1}`; b.textContent = "Festung neu beginnen"; } }
