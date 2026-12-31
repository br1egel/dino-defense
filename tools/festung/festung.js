// ---- Fortress: building, upgrading, traps, the way of the animals through it. Everything snaps to one grid (FG, FH in models.js).
// A part: k type (index in FORT), gx gz cell, o direction (0 +z, 1 +x, 2 -z, 3 -x), lv storey, tier material, base height of the ground floor
// Walls stand on the edge of a cell: o 0/2 on the edge z = gz * FG, o 1/3 on the edge x = gx * FG. The host decides, guests ask (NET.askFort)
const FORT = [
  { name: "WAND",      cost: 20, hp: [650, 1800, 3900], mats: ["HOLZ", "STEIN", "STAHL"], wall: 1 },
  { name: "SCHARTE",   cost: 25, hp: [560, 1550, 3400],  mats: ["HOLZ", "STEIN", "STAHL"], wall: 1 },
  { name: "TOR",       cost: 40, hp: [600, 1500, 3400],  mats: ["HOLZ", "STEIN", "STAHL"], wall: 1 },
  { name: "TREPPE",    cost: 25, hp: [450, 1300, 2500],  mats: ["HOLZ", "STEIN", "STAHL"] },
  { name: "PLATTFORM", cost: 25, hp: [500, 1400, 2800],  mats: ["HOLZ", "STEIN", "STAHL"] },
  { name: "STACHELN",  cost: 20, hp: [260, 640],        mats: ["HOLZ", "STAHL"], dmg: [12, 22] },
  { name: "KLINGE",    cost: 90, hp: [640],             mats: ["STAHL"], dmg: [38] },
  { name: "FACKEL",    cost: 10, hp: [90],              mats: ["HOLZ"] }
];
const FORT_UP = [1, 1.5, 3], FORT_MODE = 3, FORT_MIS = 5, FORT_NIGHTS = 5, FORT_YARD = [-32.5, 27.5, 17], FORT_MAX = () => CFG.quality === "low" ? 90 : 160;
let forts = [], fortVer = 0, fortMat = 0, fortIdx = new Map(), fortNid = 1, fortPick = 0, fortRot = 0, fortLook = null, fortActT = 0, fortActW = -1, fortBreak = 0, fortQueue = [], fortDirtyHp = false, fortTxt = "", fortTold = 0, fortLater = [], fortNightT = 0, fortHurtT = -99, fortTip = 0, fortMendT = 0, fortHitT = -99;
const fortCrew = [], fortSlots = [];
const fortGhost = { k: 0, gx: 0, gz: 0, o: 0, lv: 0, base: 0, why: "" }, fortOn = () => buildMode === FORT_MODE;
const fortCell = v => Math.floor(v / FG), fortDir = [[0, 1], [1, 0], [0, -1], [-1, 0]];
const fortKey = (k, gx, gz, o, lv) => FORT[k].wall ? `w${o & 1},${gx},${gz},${lv}` : k === 4 ? `p${gx},${gz},${lv}` : `c${gx},${gz},${lv}`;
const fortAt = key => fortIdx.get(key), fortDeck = (gx, gz, L) => L > 0 ? fortIdx.get(`p${gx},${gz},${L - 1}`) : null, fortStairs = (gx, gz, L) => { const p = fortIdx.get(`c${gx},${gz},${L}`); return p && p.k === 3 ? p : null; };
const fortValue = p => { let v = 0; for (let t = 0; t <= p.tier; t++) v += FORT[p.k].cost * FORT_UP[t]; return v; };
const fortUpCost = p => p.tier + 1 < FORT[p.k].hp.length ? Math.round(FORT[p.k].cost * FORT_UP[p.tier + 1]) : 0;
function fortPlace(k, gx, gz, o) { return FORT[k].wall ? (o & 1 ? [gx * FG, (gz + 0.5) * FG] : [(gx + 0.5) * FG, gz * FG]) : k === 7 ? [(gx + 0.5) * FG + [0.92, 0.92, -0.92, -0.92][o & 3], (gz + 0.5) * FG + [0.92, -0.92, -0.92, 0.92][o & 3]] : [(gx + 0.5) * FG, (gz + 0.5) * FG]; }
function fortReset() { forts = []; fortIdx.clear(); fortVer++; fortLook = null; fortPick = 0; fortRot = 0; fortBreak = 0; fortTold = 0; fortMat = curMissionIdx === FORT_MIS ? 420 : 100; fortNightT = 0; fortHurtT = -99; fortMendT = 0; fortHitT = -99; fortCrew.length = 0; fortTip = 0; fortSlots.length = 0; for (const n in gearMesh) if (/^F[A-J]\d/.test(n)) { for (const m of gearMesh[n]) if (m) gl.deleteBuffer(m.buf); delete gearMesh[n]; } fortQueue = []; fortLater = []; }
function fortReindex() { fortIdx.clear(); for (const p of forts) fortIdx.set(p.key, p); fortVer++; }
function fortMake(id, k, gx, gz, o, lv, tier, base, hp) {
  const [x, z] = fortPlace(k, gx, gz, o), yaw = o * Math.PI / 2, max = FORT[k].hp[tier];
  return { id, k, gx, gz, o, lv, tier, base, hp: hp === undefined ? max : hp, maxHp: max, x, z, y: base + lv * FH, yaw, cs: Math.cos(yaw), sn: Math.sin(yaw), key: fortKey(k, gx, gz, o, lv), fort: true, open: 0, openT: 0, spin: 0, ang: Math.random() * 6, flash: 0, tick: 0, va: (gx + gz) & 1 };
}
// solid boxes of a part, seen from its middle: x along the wall, z through it
function fortBoxes(p) {
  if (p.bx && p.bxT === p.tier && p.bxO === (p.open > 0.5)) return p.bx; p.bxT = p.tier; p.bxO = p.open > 0.5;
  const h = [0.16, 0.21, 0.11][p.tier], W = FG / 2, d = p.lv ? 0 : -FSKIRT, B = [];
  if (p.k === 0) B.push([-W, W, d, FH, -h, h]);
  else if (p.k === 1) { const q = [0.50, 0.42, 0.55][p.tier]; B.push([-W, W, d, 1.33, -h, h], [-W, W, 1.92, FH, -h, h], [-W, -q, 1.33, 1.92, -h, h], [q, W, 1.33, 1.92, -h, h]); }
  else if (p.k === 2) { B.push([-W, -0.95, d, FH, -h, h], [0.95, W, d, FH, -h, h], [-W, W, 2.30, FH, -h, h]); if (!p.bxO) B.push([-0.95, 0.95, 0, 2.30, -0.06, 0.06]); }
  else if (p.k === 3) for (let i = 0; i < 5; i++) B.push([-1.15, 1.15, d, (i + 0.7) / 5 * FH, -W + i * 0.5, -W + (i + 1) * 0.5]);
  else if (p.k === 4) { B.push([-W, W, FH - 0.14, FH, -W, W]); for (const x of [-1.1, 1.1]) for (const z of [-1.1, 1.1]) B.push([x - 0.11, x + 0.11, d, FH, z - 0.11, z + 0.11]); }
  else if (p.k === 5) B.push([-1.2, 1.2, 0, 0.38, -0.9, 0.9]); else if (p.k === 6) B.push([-0.3, 0.3, 0, 0.72, -0.3, 0.3]); else B.push([-0.07, 0.07, 0, 1.75, -0.07, 0.07]);
  return p.bx = B;
}
const fortRayHit = { p: null, n: [0, 1, 0] };
function fortRay(ox, oy, oz, dir, maxD, only) {
  let best = maxD; fortRayHit.p = null;
  for (const p of forts) {
    const cx = p.x - ox, cy = p.y + 1 - oy, cz = p.z - oz, k = clamp(cx * dir[0] + cy * dir[1] + cz * dir[2], 0, best), ex = cx - dir[0] * k, ey = cy - dir[1] * k, ez = cz - dir[2] * k; if (ex * ex + ey * ey + ez * ez > 9) continue;
    const X = -cx * p.cs + cz * p.sn, Y = oy - p.y, Z = -cx * p.sn - cz * p.cs, dx = dir[0] * p.cs - dir[2] * p.sn, dy = dir[1], dz = dir[0] * p.sn + dir[2] * p.cs, o = [X, Y, Z], e = [dx, dy, dz];
    for (const b of fortBoxes(p)) {
      let t0 = 0, t1 = best, ax = -1; for (let i = 0; i < 3 && t0 <= t1; i++) { const lo = b[i * 2], hi = b[i * 2 + 1]; if (Math.abs(e[i]) < 1e-7) { if (o[i] < lo || o[i] > hi) t1 = -1; continue; } let a = (lo - o[i]) / e[i], c = (hi - o[i]) / e[i]; if (a > c) { const q = a; a = c; c = q; } if (a > t0) { t0 = a; ax = i; } if (c < t1) t1 = c; }
      if (ax < 0 || t0 > t1 || t0 >= best) continue;
      best = t0; fortRayHit.p = p; const s = -Math.sign(e[ax]), n = [0, 0, 0]; n[ax] = s; fortRayHit.n = [n[0] * p.cs + n[2] * p.sn, n[1], -n[0] * p.sn + n[2] * p.cs];
    }
  }
  return best;
}
// highest deck, stair or wall top that feet at height y can stand on
function fortFloor(x, z, y) {
  let h = -1e9; const gx = fortCell(x), gz = fortCell(z);
  for (let L = 0; L < 3; L++) {
    const d = fortDeck(gx, gz, L); if (d) { const t = d.y + FH; if (t <= y + 0.85 && t > h) h = t; }
    const s = fortStairs(gx, gz, L); if (s) { const u = (x - s.x) * s.sn + (z - s.z) * s.cs, t = s.y + clamp(u / FG + 0.5 + 0.055, 0, 1) * FH; if (t <= y + 0.95 && t > h) h = t; }
  }
  for (const p of forts) if (FORT[p.k].wall && Math.abs(p.x - x) < 1.4 && Math.abs(p.z - z) < 1.4) { const t = p.y + FH, c = (x - p.x) * p.sn + (z - p.z) * p.cs; if (Math.abs(c) < 0.24 && t <= y + 0.35 && t > h) h = t; }
  return h;
}
function fortPush(ent, p, x0, x1, z0, z1, r, rz) {   // out of a box given in the part's own directions
  const dx = ent.x - p.x, dz = ent.z - p.z; let a = dx * p.cs - dz * p.sn, c = dx * p.sn + dz * p.cs; const qa = clamp(a, x0, x1), qc = clamp(c, z0, z1); let ea = a - qa, ec = c - qc; const R = rz !== undefined && Math.abs(ec) > Math.abs(ea) ? rz : r, d2 = ea * ea + ec * ec;
  if (d2 >= R * R) return false;
  if (d2 > 1e-8) { const k = R / Math.sqrt(d2); a = qa + ea * k; c = qc + ec * k; } else { const u = Math.min(a - x0, x1 - a), v = Math.min(c - z0, z1 - c); if (v <= u) c = c - z0 < z1 - c ? z0 - R : z1 + R; else a = a - x0 < x1 - a ? x0 - R : x1 + R; }
  ent.x = p.x + a * p.cs + c * p.sn; ent.z = p.z - a * p.sn + c * p.cs; return true;
}
function fortResolve(ent, r, isPlayer) {
  const tall = !isPlayer && (ent.kind === 2 || ent.kind >= 8), h = isPlayer ? 1.75 : tall ? 4 : 1.3 * (ent.scale || 1), W = FG / 2;
  for (const p of forts) {
    if (Math.abs(p.x - ent.x) > 1.4 + r || Math.abs(p.z - ent.z) > 1.4 + r || ent.y >= p.y + FH - 0.35 || ent.y + h <= p.y - (p.lv ? 0 : FSKIRT)) continue;
    if (p.k < 3) { const t = [0.16, 0.21, 0.11][p.tier]; if (p.k === 2 && p.open > 0.5 && !tall) { fortPush(ent, p, -W, -0.97, -t, t, Math.min(r, 0.55)); fortPush(ent, p, 0.97, W, -t, t, Math.min(r, 0.55)); } else fortPush(ent, p, -W, W, -t, t, r); }
    else if (p.k === 3) { const f = (ent.y + 0.95 - p.y) / FH; if (tall) fortPush(ent, p, -W, W, -W, W, r); else if (f < 1) fortPush(ent, p, -1.15, 1.15, Math.max(-W, -W + f * FG), W, r, Math.min(r, 0.5)); }
    else if (p.k === 4) {
      if (tall) fortPush(ent, p, -1.15, 1.15, -1.15, 1.15, r);
      else if (isPlayer) { for (const x of [-1.1, 1.1]) for (const z of [-1.1, 1.1]) fortPush(ent, p, x - 0.1, x + 0.1, z - 0.1, z + 0.1, 0.32);
        if (ent.y + 1.85 > p.y + FH - 0.2 && ent.y < p.y + FH - 0.6 && Math.abs(ent.x - p.x) < W && Math.abs(ent.z - p.z) < W) { ent.y = p.y + FH - 2.05; ent.vy = Math.min(0, ent.vy); } }
    } else if (p.k === 6) fortPush(ent, p, -0.25, 0.25, -0.25, 0.25, Math.min(r, 0.6));
  }
}
function fortNear(p, x, z) {   // nearest point of a part, seen from x, z
  const dx = x - p.x, dz = z - p.z, W = FG / 2, t = p.k < 3 ? 0.18 : p.k === 6 ? 0.3 : p.k === 7 ? 0.05 : 1.15, a = clamp(dx * p.cs - dz * p.sn, -(p.k < 3 ? W : t), p.k < 3 ? W : t), c = clamp(dx * p.sn + dz * p.cs, -t, t);
  return [p.x + a * p.cs + c * p.sn, p.z - a * p.sn + c * p.cs];
}
const fortRoof = P => { if (!forts.length) return null; const gx = fortCell(P.x), gz = fortCell(P.z); for (let L = 1; L < 3; L++) { const d = fortDeck(gx, gz, L); if (d && d.y + FH > P.y + 1.6) return d; } return null; };

// ---- building -------------------------------------------------------------------------------------------------
// ground level of a new part: that of its neighbours, so that decks and wall tops meet; a step where the ground falls away
function fortBase(k, gx, gz, o) {
  const [x, z] = fortPlace(k, gx, gz, o), W = FG / 2, pts = FORT[k].wall ? [-1, -0.5, 0, 0.5, 1].map(t => o & 1 ? [x, z + t * W] : [x + t * W, z]) : [[0,0],[-W,-W],[W,-W],[-W,W],[W,W]].map(q => [x + q[0], z + q[1]]), H = pts.map(q => getHeight(q[0], q[1])), hi = Math.max(...H), lo = Math.min(...H);
  let b = null, bd = 9; for (const p of forts) { const d = Math.hypot(p.x - x, p.z - z); if (d < 2.7 && d < bd && p.base > hi - 0.75 && p.base < lo + FSKIRT - 0.1) { bd = d; b = p.base; } }
  return { base: b === null ? Math.round((hi * 0.7 + lo * 0.3) * 100) / 100 : b, lo, hi, x, z };
}
// Why something cannot stand here, or "" if it can
function fortCan(k, gx, gz, o, lv, P, G) {
  const F = FORT[k], g = G || fortBase(k, gx, gz, o), { x, z } = g, y = g.base + lv * FH;
  if (NET.vs) return "NICHT IM DUELL"; if (forts.length >= FORT_MAX()) return "MEHR TEILE GEHEN NICHT";
  if (fortAt(fortKey(k, gx, gz, o, lv))) return "HIER STEHT SCHON ETWAS"; if (Math.hypot(x, z) > PLAY_RADIUS - 4 || P && Math.hypot(P.x - x, P.z - z) > 9.5) return "ZU WEIT WEG";
  if (lv === 0 && g.lo < WATER_Y - 0.15) return "ZU TIEFES WASSER"; if (g.base - g.lo > FSKIRT - 0.05 || g.hi - g.base > 1.1) return "ZU STEIL";
  const axis = o & 1; if (k < 5 && lv > 1) return "HÖHER GEHT ES NICHT"; if (F.wall && lv > 0 && !fortAt(`w${axis},${gx},${gz},${lv - 1}`) && !fortDeck(gx, gz, lv) && !fortDeck(gx - (axis ? 1 : 0), gz - (axis ? 0 : 1), lv)) return "BRAUCHT EINE STÜTZE";
  if (!F.wall && lv > 0 && !fortDeck(gx, gz, lv)) return "BRAUCHT EINE STÜTZE"; if ((k === 5 || k === 6) && lv) return "NUR AUF DEM BODEN";
  if (k === 3 && fortAt(`p${gx},${gz},${lv}`) || k === 4 && fortStairs(gx, gz, lv)) return "HIER STEHT SCHON ETWAS";
  const R = F.wall ? 0.75 : 1.5, near = (ox, oz, r) => { const dx = ox - x, dz = oz - z, a = axis ? dz : dx, c = axis ? dx : dz; return F.wall ? Math.abs(a) < FG / 2 + r * 0.6 && Math.abs(c) < 0.18 + r : Math.abs(dx) < (k === 7 ? 0.1 : FG / 2 - 0.2) + r && Math.abs(dz) < (k === 7 ? 0.1 : FG / 2 - 0.2) + r; };
  if (lv === 0) {
    if (Math.max(Math.abs(x - TEMPLE_X), Math.abs(z - TEMPLE_Z)) < 12.5 || staticColliders.some(c => !c.temple && near(c.x, c.z, c.r * 0.9)) || artifacts.some(a => a.alive && near(a.x, a.z, 1.9)) || bridgeSlabs.some(s => s.alive && near(s.x, s.z, 1.8))) return "HIER IST KEIN PLATZ";
    if (generator && near(generator.x, generator.z, 2.0)) return "ZU NAH AM GENERATOR";
    for (const arr of [trees, jTrees]) if (arr.some(t => t.alive && t.state === "STANDING" && near(t.x, t.z, 0.35))) return "BAUM IM WEG [E] FÄLLEN"; if (boulders.some(b => b.alive && near(b.x, b.z, Math.max(b.sx, b.sz) * 0.7))) return "FELS IM WEG [E] ZERLEGEN"; if (ruinBlocks.some(b => b.alive && !b.falling && Math.abs(b.y - y - 1) < 2 && near(b.x, b.z, 0.7))) return "RUINE IM WEG [E] ZERLEGEN";
    if (deployables.some(d => d.active && near(d.x, d.z, d.type === 1 ? 1.2 : 0.5)) || lavaFields.some(l => Math.hypot(l.x - x, l.z - z) < l.r + 0.8) || tarPits.some(l => Math.hypot(l.x - x, l.z - z) < l.r) || geysers.some(l => Math.hypot(l.x - x, l.z - z) < 3.4)) return "HIER IST KEIN PLATZ";
  }
  for (const d of dinos) if (d.state !== "DEAD" && d.kind !== 3 && Math.abs(d.y - y) < 2.4 && near(d.x, d.z, d.kind === 2 || d.kind >= 8 ? 1.6 : 0.4)) return "EIN TIER IST IM WEG";
  if (k !== 4) for (const p of [player, ...(NET.on ? NET.mates() : [])]) if (Math.abs(p.y - y) < 1.6 && near(p.x, p.z, F.wall ? 0.12 : k === 3 ? 0.35 : -0.5)) return "DU STEHST IM WEG";
  return "";
}
// the host adds a part. Returns false if it does not fit or is not paid for
function fortAdd(k, gx, gz, o, lv, P) {
  const F = FORT[k], G = fortBase(k, gx, gz, o); if (fortMat < F.cost || fortCan(k, gx, gz, o, lv, P, G)) return false;
  let base = G.base; const under = lv > 0 && (fortAt(`w${o & 1},${gx},${gz},${lv - 1}`) || fortDeck(gx, gz, lv) || fortDeck(gx - (o & 1 ? 1 : 0), gz - (o & 1 ? 0 : 1), lv)); if (under) base = under.base;
  fortMat -= F.cost; const p = fortMake(fortNid++, k, gx, gz, o, lv, 0, base); forts.push(p); fortReindex(); pressGrass(p.x, p.z, F.wall ? 0.9 : 1.5); fortShow(p, "new"); return true;
}
function fortShow(p, what) {   // dust, splinters and sound of a change; every player sees it from his own copy
  const S = () => SFX.from(p), wood = p.tier === 0 || p.k === 5 && !p.tier, d = Math.hypot(p.x - player.x, p.z - player.z), mat = wood ? "wood" : p.tier === 1 && p.k < 5 ? "ruin" : "rock";
  if (what === "new" || what === "up") { if (what === "new") fortMow(p); S().arrowWood(); S().deploy(); spawnBurst(p.x, p.y + 0.3, p.z, 8, "dust", 4); p.flash = 0.5; }
  else if (what === "fix") { S().deploy(); spawnBurst(p.x, p.y + 1.2, p.z, 4, "spark", 3); }
  else if (what === "hit") { if (d < 45 && p.hitS !== Math.floor(runTime * 4)) { p.hitS = Math.floor(runTime * 4); if (wood) S().treeCrack(d); else if (p.tier === 2 || p.k > 5) S().armorClang(); else S().bounce(); const [x, y, z] = p.hitAt || [p.x, p.y + 0.6 + Math.random() * 1.1, p.z]; spawnBurst(x, y, z, 5, "dust", 4); if (wood) spawnDebrisBurst(x, y, z, 2, "wood", 4); else { if (p.tier === 1) spawnDebrisBurst(x, y, z, 2, "ruin", 4); spawnBurst(x, y, z, 5, "spark", 5); } } p.flash = 0.35; }
  else if (what === "gone") { if (wood) { S().treeCrack(d); S().treeFall(d); } else S().shatter(d); spawnDebrisBurst(p.x, p.y + 0.8, p.z, 9, mat, 6); spawnDebrisBurst(p.x, p.y + 1.7, p.z, 6, mat, 5); spawnBurst(p.x, p.y + 1, p.z, 14, "dust", 6); }
}
const fortMow = p => { const r = FORT[p.k].wall ? 0.7 : 1.5, f = o => Math.abs(o.x - p.x) > r && Math.abs(o.z - p.z) > r || Math.hypot(o.x - p.x, o.z - p.z) > 1.9; if (p.lv === 0) { ferns = ferns.filter(f); bushes = bushes.filter(f); } };
const fortHeld = p => p.lv === 0 || (FORT[p.k].wall ? fortAt(`w${p.o & 1},${p.gx},${p.gz},${p.lv - 1}`) || fortDeck(p.gx, p.gz, p.lv) || fortDeck(p.gx - (p.o & 1 ? 1 : 0), p.gz - (p.o & 1 ? 0 : 1), p.lv) : fortDeck(p.gx, p.gz, p.lv));
function fortRemove(p, quiet) {   // what rested on it falls too
  for (const q of deployables) q.fall = true; let L = [p]; while (L.length) { forts = forts.filter(q => !L.includes(q)); fortReindex(); for (const q of L) if (!quiet) fortShow(q, "gone"); L = forts.filter(q => !fortHeld(q)); quiet = false; }
}
function fortHit(p, dmg, at) {
  if (NET.guest || p.hp <= 0) return; p.hitAt = at || null; p.hp -= dmg; fortDirtyHp = true; fortShow(p, "hit"); if (p.hp <= 0) fortRemove(p);
}
// what stood in the morning is kept: whoever loses a night starts again there and not on the first day
let fortSaved = null, fortBack = false;
function fortKeep() { fortSaved = { wave, mat: fortMat, gen: generator.hp, at: [player.x, player.y, player.z, player.yaw], arms: WEAPONS.map(w => [w.mag, w.res]), parts: forts.map(p => [p.k, p.gx, p.gz, p.o, p.lv, p.tier, p.base, p.hp]), run: runTime, kills, score }; }
function fortLoad() {
  const s = fortSaved; fortBack = false; wave = s.wave; nextWaveTimer = fortPause(); fortMat = s.mat; generator.hp = Math.max(s.gen, generator.maxHp * 0.6); kills = s.kills; score = s.score; [player.x, player.y, player.z, player.yaw] = s.at;
  s.arms.forEach((a, i) => { WEAPONS[i].mag = a[0]; WEAPONS[i].res = Math.max(a[1], WEAPONS[i].res); }); forts = s.parts.map(a => fortMake(fortNid++, ...a)); fortReindex(); fortTip = 9; for (const p of forts) pressGrass(p.x, p.z, FORT[p.k].wall ? 0.9 : 1.5);
}
// a jet of fuel sets wood alight where it hits
let fortJetT = 0;
function fortJet(x, z) { if (time - fortJetT < 0.5 || !forts.some(p => { if (p.lv || FORT[p.k].mats[p.tier] !== "HOLZ") return false; const q = fortNear(p, x, z); return Math.hypot(q[0] - x, q[1] - z) < 0.6; })) return; fortJetT = time; spawnFireZone(x, z, 1.2, 2.5); }
// flames eat wood on the ground floor, slowly
function fortBurn(fz) { for (const p of forts.slice()) if (p.lv === 0 && FORT[p.k].mats[p.tier] === "HOLZ") { const q = fortNear(p, fz.x, fz.z), l = Math.hypot(q[0] - fz.x, q[1] - fz.z); if (l < fz.r + 0.3 && Math.abs(p.y - fz.y) < 2) { if (Math.random() < 0.5) spawnFx(1, q[0], p.y + 0.6 + Math.random() * 1.4, q[1], 0.2, 1.4, 0, 0.07, 0.065, 0.06, 0.4, 0.4, 2, 0.5, 1.6, 0.5); if (!NET.guest) fortHit(p, 6, [q[0], p.y + 0.6, q[1]]); } } }
const depHp = t => DEPLOY_DEFS[t].hp * (t === 1 && curMissionIdx === FORT_MIS ? 3 : 1);
// a blast close by: wood flies apart, steel hardly minds
const fortBlow = (p, x, y, z, r, power) => { const q = fortNear(p, x, z), d = Math.hypot(q[0] - x, clamp(y, p.y, p.y + FH) - y, q[1] - z); return d < r ? power * (1 - d / r) * [1, 0.45, 0.3][p.k > 4 ? 0 : p.tier] : 0; };
function fortBlast(x, y, z, r, power) {
  fortDoom = null; if (NET.guest) return; for (const p of forts.slice()) { const h = fortBlow(p, x, y, z, r, power), q = fortNear(p, x, z); if (h > 0) fortHit(p, h, [q[0], clamp(y, p.y + 0.3, p.y + FH), q[1]]); }
}
// a wall between a blast and an animal takes most of it
const fortCover = (x, y, z, ex, ey, ez) => { if (!forts.length) return 1; const dx = ex - x, dy = ey - y - 0.8, dz = ez - z, l = Math.hypot(dx, dy, dz) || 1; return fortRay(x, y + 0.8, z, [dx/l, dy/l, dz/l], l) < l - 0.05 ? [0.55, 0.3, 0.2][fortRayHit.p.tier] || 0.55 : 1; };
// a crater may not dig out the foundations of what will still stand after the blast: [x, z, lowest height]. Goes into the record of craters, so that whoever joins later gets the same ground
let fortDoom = null;
const fortFloors = (x, z, r) => forts.filter(p => p.lv === 0 && Math.abs(p.x - x) < r + 3 && Math.abs(p.z - z) < r + 3 && !(fortDoom && fortBlow(p, ...fortDoom) >= p.hp)).map(p => [p.x, p.z, p.base - 0.75]);
const fortGround = (F, x, z) => { let h = -1e9; for (const p of F) if (Math.abs(p[0] - x) < 2.6 && Math.abs(p[1] - z) < 2.6) h = Math.max(h, p[2]); return h; };
const fortFree = (x, z) => !(curMissionIdx === FORT_MIS && Math.hypot(x - FORT_YARD[0], z - FORT_YARD[1]) < 32) && !forts.some(p => Math.abs(p.x - x) < 7 && Math.abs(p.z - z) < 7);
// chopping by hand gives everything, what weapons blow to pieces hardly anything
function fortGain(n, dmg) { if (NET.guest || NET.vs) return; fortMat = Math.min(9999, fortMat + (dmg === undefined || dmg === 45 || dmg === 40 ? n : Math.max(1, Math.round(n * 0.15)))); }
// E: repair what is damaged, else the next material. X: take down, half of it comes back
function fortWork(p, what) {
  if (!p || !forts.includes(p)) return false;
  if (what === 1) { fortGain(Math.round(fortValue(p) * 0.5 * Math.max(0.2, p.hp / p.maxHp))); fortRemove(p); return true; }
  if (p.hp < p.maxHp - 0.5) { const gain = Math.min(p.maxHp * 0.34, p.maxHp - p.hp), cost = Math.max(1, Math.round(fortValue(p) * 0.5 * gain / p.maxHp)); if (fortMat < cost) return false; fortMat -= cost; p.hp += gain; fortDirtyHp = true; fortShow(p, "fix"); fortVer++; return true; }
  const c = fortUpCost(p); if (!c || fortMat < c) return false; fortMat -= c; p.tier++; p.hp = p.maxHp = FORT[p.k].hp[p.tier]; fortVer++; fortShow(p, "up"); return true;
}
// tree, boulder or ruin block in front of the player: it yields building material
function fortHarvest() {
  const f = [Math.sin(player.yaw), -Math.cos(player.yaw)]; let best = null, bd = 3.4;
  const see = (o, r, kind) => { const dx = o.x - player.x, dz = o.z - player.z, l = Math.hypot(dx, dz) || 1, d = l - r; if (d < bd && (dx * f[0] + dz * f[1]) / l > 0.72) { bd = d; best = { o, kind }; } };
  for (const arr of [trees, jTrees]) for (const t of arr) if (t.alive && t.state === "STANDING") see(t, 0.3, "BAUM"); for (const b of boulders) if (b.alive) see(b, Math.max(b.sx, b.sz) * 0.7, "FELS"); for (const b of ruinBlocks) if (b.alive && !b.falling && Math.abs(b.y - player.y - 1) < 1.6) see(b, 0.7, "RUINE");
  if (curMissionIdx === FORT_MIS && generator && generator.hp > 0 && generator.hp < generator.maxHp - 1) see(generator, 1.8, "GENERATOR");
  return best;
}
function fortMend() { if (runTime < fortMendT || runTime - fortHitT < 3) return false; if (!generator || generator.hp <= 0 || generator.hp > generator.maxHp - 1 || fortMat < 8) return false; fortMat -= 8; fortMendT = runTime + 0.8; generator.hp = Math.min(generator.maxHp, generator.hp + 45); SFX.from(generator).deploy(); spawnBurst(generator.x, generator.y + 1.6, generator.z, 6, "spark", 4); return true; }
function fortAim() {
  const dir = getCameraRay(0, 0), ey = aimEye(), g = raycastGround(player.x, ey, player.z, dir, 12), t = forts.length ? fortRay(player.x, ey, player.z, dir, Math.min(g[3], 7.4)) : 99, hit = t < Math.min(g[3], 7.4) ? fortRayHit.p : null; fortLook = hit && t < 6.8 ? hit : null;
  let q; if (hit) { const b = t - 0.06; q = [player.x + dir[0] * b, ey + dir[1] * b, player.z + dir[2] * b]; } else q = [g[0], g[1], g[2]];
  let dx = q[0] - player.x, dz = q[2] - player.z, l = Math.hypot(dx, dz), far = 5.2; if (l > far) { const s = Math.hypot(dir[0], dir[2]) || 1; q = [player.x + dir[0] / s * far, player.y, player.z + dir[2] / s * far]; }
  const k = fortPick, F = FORT[k], quad = ((Math.round(Math.atan2(Math.sin(player.yaw), -Math.cos(player.yaw)) / (Math.PI / 2)) + fortRot) % 4 + 4) % 4, G = fortGhost; G.k = k; G.o = F.wall || k === 3 || k === 7 ? quad : 0;
  if (F.wall) { if (G.o & 1) { G.gx = Math.round(q[0] / FG); G.gz = fortCell(q[2]); } else { G.gx = fortCell(q[0]); G.gz = Math.round(q[2] / FG); } if (hit && FORT[hit.k].wall && (hit.o & 1) === (G.o & 1) && Math.abs(q[1] - hit.y) > 0.6) { G.gx = hit.gx; G.gz = hit.gz; } }
  else { G.gx = fortCell(q[0]); G.gz = fortCell(q[2]); if (hit && hit.k === 4 && k === 4 && fortRayHit.n[1] < 0.5) { G.gx = hit.gx; G.gz = hit.gz; } }
  const B = fortBase(k, G.gx, G.gz, G.o); G.base = B.base; G.x = B.x; G.z = B.z;
  let lv = clamp(Math.floor((q[1] - B.base + 0.45) / FH), 0, k === 4 ? 1 : k === 7 ? 2 : 1); const top = k === 4 || k < 4 ? 1 : 2; if (k === 5 || k === 6) lv = 0; while (lv < top && k < 5 && fortAt(fortKey(k, G.gx, G.gz, G.o, lv))) lv++; if (k === 7) { lv = 0; for (let L = 2; L > 0; L--) if (fortDeck(G.gx, G.gz, L) && q[1] > B.base + L * FH - 0.6) { lv = L; break; } }
  const u = lv > 0 && (fortAt(`w${G.o & 1},${G.gx},${G.gz},${lv - 1}`) || fortDeck(G.gx, G.gz, lv)); if (u) G.base = u.base;
  G.lv = lv; G.y = G.base + lv * FH; G.why = fortCan(k, G.gx, G.gz, G.o, lv, player, B) || (fortMat < F.cost ? `${F.cost - fortMat} BAUSTOFF FEHLT` : ""); buildPreview.valid = !G.why;
}
function fortSet() {
  if (player.down) return false; const G = fortGhost; if (G.why) { SFX.empty(); $("fortInfo").animate([{ transform: "scale(1.12)" }, { transform: "none" }], 260); return false; }
  if (NET.guest) { NET.askFort(G.k, G.gx, G.gz, G.o, G.lv); SFX.deploy(); } else fortAdd(G.k, G.gx, G.gz, G.o, G.lv, player); player.switchAnim = Math.max(player.switchAnim, 0.35); fortAim(); fortHud(); return true;
}
function fortAct(what) {
  if (player.down || what === fortActW && time - fortActT < (what ? 0.3 : 0.4)) return; fortActT = time; fortActW = what;
  if (fortLook) { if (NET.guest) { const p = fortLook, need = p.hp < p.maxHp - 0.5 ? 1 : fortUpCost(p); if (!what && (!need || fortMat < need)) { SFX.empty(); showMsg(need ? "ZU WENIG BAUSTOFF" : "SCHON DAS BESTE MATERIAL", 1.2); } else NET.askWork(p.id, what); } else if (!fortWork(fortLook, what) && !what) { SFX.empty(); showMsg(fortUpCost(fortLook) || fortLook.hp < fortLook.maxHp ? "ZU WENIG BAUSTOFF" : "SCHON DAS BESTE MATERIAL", 1.2); } player.switchAnim = Math.max(player.switchAnim, 0.45); }
  else if (!what) { const h = fortHarvest(); if (!h) return; player.switchAnim = Math.max(player.switchAnim, 0.5); const { o, kind } = h; if (kind === "GENERATOR") { if (NET.guest) NET.askWork(0, 3); else if (!fortMend() && runTime >= fortMendT) { SFX.empty(); showMsg(runTime - fortHitT < 3 ? "ERST DIE ANGREIFER VERTREIBEN" : "ZU WENIG BAUSTOFF", 1.2); } fortHud(); return; } if (kind === "BAUM") { SFX.arrowWood(); hitTree(o, 45, player.x, player.z, false); } else { SFX.bounce(); if (kind === "FELS") hitBoulder(o, 40); else hitRuinBlock(o, 40, player.x, player.z); } spawnBurst(lerp(player.x, o.x, 0.75), player.y + 1.1, lerp(player.z, o.z, 0.75), 6, "dust", 4); }
  fortHud();
}
function fortToggle(on) { if (NET.vs) { showMsg("IM DUELL WIRD NICHT GEBAUT", 1.6); return; } buildMode = on === undefined ? fortOn() ? -1 : FORT_MODE : on ? FORT_MODE : -1; if (fortOn()) { fortWarm(); player.ads = false; if (!fortTold++ && curMissionIdx !== FORT_MIS) showMsg("BÄUME, FELSEN UND RUINEN GEBEN BAUSTOFF", 3); } fortTxt = ""; updateHUD(); }
function fortChoose(i) { fortPick = (i + FORT.length) % FORT.length; fortTxt = ""; fortHud(); }
function fortTurn() { fortRot = (fortRot + 1) % 4; }

// ---- the way through the fortress ------------------------------------------------------------------------------
// Costs from every cell to the goal (Dijkstra, backwards). A wall costs as much as it takes to break it, so the animals choose the weakest spot
const fortFields = new Map();
function fortField(name, x, y, z) {
  const tx = fortCell(x), tz = fortCell(z), tl = fortLevel(x, y, z), key = `${tx},${tz},${tl},${fortVer}`, old = fortFields.get(name); if (old && (old.key === key || runTime - old.t < 0.4 && old.ver === fortVer && runTime >= old.t)) return old;
  let x0 = tx, x1 = tx, z0 = tz, z1 = tz; for (const p of forts) if (Math.abs(p.gx - tx) < 18 && Math.abs(p.gz - tz) < 18) { x0 = Math.min(x0, p.gx); x1 = Math.max(x1, p.gx); z0 = Math.min(z0, p.gz); z1 = Math.max(z1, p.gz); } x0 -= 4; z0 -= 4; x1 += 4; z1 += 4;
  const W = x1 - x0 + 1, D = z1 - z0 + 1, S = W * D, N = S * 3, cost = new Float64Array(N).fill(1e9), next = new Int32Array(N).fill(-1), stop = new Array(N), rough = new Float32Array(S), id = (gx, gz, L) => gx - x0 + W * (gz - z0) + S * L;
  for (const b of boulders) if (b.alive) { const gx = fortCell(b.x), gz = fortCell(b.z); if (gx >= x0 && gx <= x1 && gz >= z0 && gz <= z1) rough[id(gx, gz, 0)] += 2; }
  const H = [], push = (c, n) => { let i = H.length; H.push([c, n]); while (i) { const p = (i - 1) >> 1; if (H[p][0] <= c) break; H[i] = H[p]; i = p; } H[i] = [c, n]; }, pop = () => { const r = H[0], l = H.pop(); if (H.length) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[c][0] >= l[0]) break; H[i] = H[c]; i = c; } H[i] = l; } return r; };
  const goal = id(tx, tz, tl); cost[goal] = 0; push(0, goal); const hard = p => p ? 3 + p.hp / 65 : 0, wall = (ax, az, d, L) => d === 0 ? fortAt(`w0,${ax},${az + 1},${L}`) : d === 2 ? fortAt(`w0,${ax},${az},${L}`) : d === 1 ? fortAt(`w1,${ax + 1},${az},${L}`) : fortAt(`w1,${ax},${az},${L}`);
  while (H.length) {
    const [c, u] = pop(); if (c > cost[u]) continue; const L = Math.floor(u / S), r = u - L * S, ux = r % W + x0, uz = Math.floor(r / W) + z0, su = fortStairs(ux, uz, L), deck = fortDeck(ux, uz, L);
    const go = (gx, gz, l, k, p) => { const v = id(gx, gz, l), n = c + k; if (n < cost[v]) { cost[v] = n; next[v] = u; stop[v] = p || null; push(n, v); } };
    for (let d = 0; d < 4; d++) {   // from v to u: v lies in direction d of u
      const vx = ux + fortDir[d][0], vz = uz + fortDir[d][1]; if (vx < x0 || vx > x1 || vz < z0 || vz > z1) continue; const w = wall(ux, uz, d, L), sv = fortStairs(vx, vz, L), vd = fortDeck(vx, vz, L);
      if (L === 0 || vd) {
        if (su && (su.o + 2) % 4 !== d) go(vx, vz, L, 2 + hard(su) + hard(w), w || su);
        else if (sv && (sv.o + 2) % 4 !== (d + 2) % 4) { /* off the stairs only over their foot */ }
        else go(vx, vz, L, 1 + hard(w) + (L ? 0 : rough[id(vx, vz, 0)]), w);
      }
      if (L > 0 && deck) { const s = fortStairs(vx, vz, L - 1); if (s && s.o === (d + 2) % 4) go(vx, vz, L - 1, 1.1 + hard(w), w); }   // up the stairs
      if (L < 2 && !deck && fortDeck(vx, vz, L + 1) && !fortDeck(ux, uz, L + 1)) go(vx, vz, L + 1, su && su.o === d ? 1 : 1.6 + hard(wall(ux, uz, d, L + 1)), su && su.o === d ? null : wall(ux, uz, d, L + 1));   // down again
      if (L < 2 && deck && fortDeck(vx, vz, L + 1) && !fortDeck(ux, uz, L + 1)) go(vx, vz, L + 1, 1.6 + hard(wall(ux, uz, d, L + 1)), wall(ux, uz, d, L + 1));
    }
    if (L > 0 && deck && !fortStairs(ux, uz, L - 1)) go(ux, uz, L - 1, 5 + hard(deck), deck);   // no way up: bring it down from below
  }
  const f = { key, ver: fortVer, t: runTime, x0, z0, x1, z1, W, S, cost, next, stop, id, goal }; fortFields.set(name, f); if (fortFields.size > 12) fortFields.delete(fortFields.keys().next().value); return f;
}
function fortLevel(x, y, z) { const gx = fortCell(x), gz = fortCell(z); for (let L = 2; L > 0; L--) { const d = fortDeck(gx, gz, L); if (d && y > d.y + FH - 0.9) return L; const s = fortStairs(gx, gz, L - 1); if (s && y > s.y + FH - 0.35) return L - 1; } return 0; }
// first part between two points on the ground at height y
function fortBlock(x0, z0, x1, z1, y, skip) {
  let best = null, bt = 1; for (const p of forts) {
    if (p === skip || p.k > 3 && p.k !== 6 || p.k === 2 && p.open > 0.6 || y + 1 < p.y || y > p.y + FH - 0.5) continue; const mx = Math.min(x0, x1) - 1.4, Mx = Math.max(x0, x1) + 1.4, mz = Math.min(z0, z1) - 1.4, Mz = Math.max(z0, z1) + 1.4; if (p.x < mx || p.x > Mx || p.z < mz || p.z > Mz) continue;
    const W = p.k === 6 ? 0.4 : FG / 2, t = p.k < 3 ? 0.1 : p.k === 6 ? 0.4 : W, L = (x, z) => [(x - p.x) * p.cs - (z - p.z) * p.sn, (x - p.x) * p.sn + (z - p.z) * p.cs], a = L(x0, z0), b = L(x1, z1); let lo = 0, hi = bt; for (let i = 0; i < 2; i++) { const m = i ? t : W, d = b[i] - a[i]; if (Math.abs(d) < 1e-7) { if (Math.abs(a[i]) > m) hi = -1; continue; } const u = (-m - a[i]) / d, v = (m - a[i]) / d; lo = Math.max(lo, Math.min(u, v)); hi = Math.min(hi, Math.max(u, v)); }
    if (lo <= hi && lo < bt) { bt = lo; best = p; }
  } return best;
}
// What a hunter does about the fortress on its way to T: null = nothing in the way, { part } = tear this down, { x, z } = go there first
function fortWay(d, T) {
  if (d.fwV === fortVer && runTime < d.fwT) return d.fw; d.fwT = runTime + 0.22 + Math.random() * 0.12; d.fwV = fortVer; return d.fw = fortWay2(d, T);
}
function fortWay2(d, T) {
  if (T.y - d.y > 1.9 && d.kind !== 2 && d.kind < 8) { const w = forts.find(p => p.k < 3 && p.lv === 0 && Math.abs(p.x - T.x) < 1.4 && Math.abs(p.z - T.z) < 1.4); if (w && T.y > w.y + FH - 0.3 && !fortDeck(fortCell(T.x), fortCell(T.z), 1)) { const q = fortNear(w, d.x, d.z); if (Math.hypot(q[0] - d.x, q[1] - d.z) < 5) return { part: w, x: q[0], z: q[1] }; } }   // someone stands on the wall top: it goes for the wall
  const big = d.kind === 2 || d.kind === 7 || d.kind >= 8, dist = Math.hypot(T.x - d.x, T.z - d.z), first = fortBlock(d.x, d.z, T.x, T.z, d.y), lt = fortLevel(T.x, T.y, T.z), ld = fortLevel(d.x, d.y, d.z), part = p => { const q = fortNear(p, d.x, d.z); return { part: p, x: q[0], z: q[1] }; };
  if (big) { const q = first || lt && fortDeck(fortCell(T.x), fortCell(T.z), lt); if (!q) return null; const w = part(q); return Math.hypot(w.x - d.x, w.z - d.z) < 16 ? w : null; }
  if (d.kind === 5 && dist < 24 && dist > 6) return null; if (!first && lt === ld) return null;
  const f = fortField(T === generator ? "G" : T.pid || T === player ? "P" + (T.pid || 0) : "X" + Math.round(T.x * 4) + "," + Math.round(T.z * 4), T.x, T.y, T.z), gx = fortCell(d.x), gz = fortCell(d.z);
  if (gx < f.x0 || gx > f.x1 || gz < f.z0 || gz > f.z1) { if (dist > 60 || first && Math.hypot(first.x - d.x, first.z - d.z) > 8) return null; return first ? part(first) : null; }
  let v = f.id(gx, gz, ld); if (f.next[v] < 0) return v === f.goal ? null : first ? part(first) : null; if (f.stop[v]) return part(f.stop[v]);
  const mid = n => { const L = Math.floor(n / f.S), r = n - L * f.S; return [(r % f.W + f.x0 + 0.5) * FG, (Math.floor(r / f.W) + f.z0 + 0.5) * FG, L, r % f.W + f.x0, Math.floor(r / f.W) + f.z0]; };
  const here = fortStairs(gx, gz, ld); let n = f.next[v], m = mid(n), to = fortStairs(m[3], m[4], m[2]);
  if (here || m[2] !== ld) return { x: m[0], z: m[1] };
  if (to) { const c = (d.x - to.x) * to.cs - (d.z - to.z) * to.sn, e = Math.abs(c) > 0.4 ? -1.9 : 0.8; return { x: to.x + to.sn * e, z: to.z + to.cs * e }; }
  let go = m; for (let i = 0; i < 9; i++) { if (f.stop[n]) break; const q = f.next[n]; if (q < 0) { if (!fortBlock(d.x, d.z, T.x, T.z, d.y)) return { x: T.x, z: T.z }; break; } const w = mid(q); if (w[2] !== ld || fortStairs(w[3], w[4], w[2]) || fortBlock(d.x, d.z, w[0], w[1], d.y)) break; go = w; n = q; }
  const end = f.stop[n]; if (end) { const w = part(end); if (Math.hypot(w.x - d.x, w.z - d.z) < 3.6 && !fortBlock(d.x, d.z, w.x, w.z, d.y, end)) return w; }   // its reach is longer than one cell
  if (Math.hypot(go[0] - d.x, go[1] - d.z) < 0.9) { const s = f.stop[n]; if (s) return part(s); const q = f.next[n]; if (q >= 0) { const w = mid(q); return { x: w[0], z: w[1] }; } }
  return { x: go[0], z: go[1] };
}
const FORT_BITE = [1, 1.1, 9, 1, 0.6, 1, 1, 4.5];   // how much more a species does to a wall than to a person

// ---- every frame -------------------------------------------------------------------------------------------------
function fortStep(dt) {
  fortDay(dt); fortNightEnd(dt);
  for (const q of deployables) if (q.fall) { q.fall = false; q.y = Math.max(getHeight(q.x, q.z), fortFloor(q.x, q.z, q.y)); } const crew = [player, ...(NET.on ? NET.mates() : [])];
  if (!forts.length) return;
  for (const p of forts) {
    p.flash = Math.max(0, p.flash - dt * 3);
    if (p.k === 2) {
      for (const P of crew) { if (P.down || Math.abs(P.y - p.y) > 1.6 || Math.abs(P.x - p.x) > 2 || Math.abs(P.z - p.z) > 2) continue; const dx = P.x - p.x, dz = P.z - p.z, a = dx * p.cs - dz * p.sn, c = dx * p.sn + dz * p.cs, vx = P === player ? player.vx : (P.x - (P.fx === undefined ? P.x : P.fx)) / dt, vz = P === player ? player.vz : (P.z - (P.fz === undefined ? P.z : P.fz)) / dt, to = (vx * p.sn + vz * p.cs) * -Math.sign(c); if (Math.abs(a) < 1.15 && (Math.abs(c) < 0.75 || Math.abs(c) < 1.9 && to > 1.2)) p.openT = 0.8; }
      p.openT = Math.max(0, p.openT - dt); const was = p.open; p.open = clamp(p.open + (p.openT > 0 ? dt * 5 : -dt * 3.5), 0, 1); if (was === 0 && p.open > 0 || was === 1 && p.open < 1) SFX.from(p).arrowWood();
    } else if (p.k === 5 || p.k === 6) fortTrap(p, dt);
    else if (p.k === 7 && Math.abs(p.x - player.x) + Math.abs(p.z - player.z) < 55 && Math.random() < dt * (CFG.quality === "low" ? 9 : 22)) { const R = Math.random; spawnFx(2, p.x + (R() - 0.5) * 0.14, p.y + 1.86, p.z + (R() - 0.5) * 0.14, (R() - 0.5) * 0.2, 0.9 + R() * 0.7, (R() - 0.5) * 0.2, 1, 1, 1, 1, 0.10 + R() * 0.05, 0.32 + R() * 0.25, 1.6, 0.05, 1); if (R() < 0.08) spawnFx(5, p.x, p.y + 2, p.z, (R() - 0.5) * 0.6, 1.6, (R() - 0.5) * 0.6, 5, 2, 0.4, 1, 0.012, 0.8, 0.4, 0, 0.6); }
  }
  for (const P of crew) { P.fx = P.x; P.fz = P.z; }
}
function fortTrap(p, dt) {
  const blade = p.k === 6, r = blade ? 2.5 : 1.55; let busy = false; p.tick -= dt;
  for (const d of dinos) {
    if (d.state === "DEAD" || d.kind === 3 || calm(d) || Math.abs(d.y - p.y) > 1.6) continue; const dx = d.x - p.x, dz = d.z - p.z, wide = d.kind === 2 || d.kind >= 8 ? 1.4 : 0.25; if (blade && Math.hypot(dx, dz) < 11) busy = true;
    if (blade ? Math.hypot(dx, dz) > r + wide || p.spin < 0.5 : Math.abs(dx) > 1.3 + wide || Math.abs(dz) > 1.3 + wide) continue;
    if (!blade) d.thornT = runTime + 0.3; if (NET.guest || (d.trapT || 0) > runTime) continue; d.trapT = runTime + (blade ? 0.32 : Math.hypot(d.vx, d.vz) < 1.2 ? 1.3 : 0.6);
    const l = Math.hypot(dx, dz) || 1, D = FORT[p.k].dmg[p.tier]; damageDino(d, D, false, blade ? dx / l * 4 : 0, blade ? dz / l * 4 : 0, d.x - dx / l * 0.3, d.y + (blade ? 0.75 : 0.4), d.z - dz / l * 0.3, { noPerk: true, noUpgradeMul: true });
    p.hp -= blade ? 4 : wide > 1 ? 60 : 20; fortDirtyHp = true; if (p.hp <= 0) { fortRemove(p); return; }
  }
  if (blade) { const was = p.spin; p.spin = clamp(p.spin + (busy ? dt * 1.4 : -dt * 0.5), 0, 1); p.ang += Math.min(p.spin * dt * 26, 0.61); if (was === 0 && p.spin > 0) SFX.from(p).deploy(); }
}
// The night does not hang on one animal that hides somewhere: when all have come, the rest makes off at dawn
function fortNightEnd(dt) {
  if (curMissionIdx !== FORT_MIS || NET.vs) return; const drop = generator && generator.hp < (fortNightEnd.hp || 0) - 0.5; if (drop) fortHitT = runTime; if (drop && nextWaveTimer <= 0 && runTime - fortHurtT > 7) { fortHurtT = runTime; showMsg("GENERATOR WIRD ANGEGRIFFEN!", 2.2); SFX.from(generator).armorClang(); } fortNightEnd.hp = generator ? generator.hp : 0;
  if (NET.guest) return; if (nextWaveTimer > 0 || spawnQueue.length || wave < 1) { fortNightT = 0; return; } const was = fortNightT; fortNightT += dt; if (fortNightT > 30 && fortNightT < 109) { const L = dinos.filter(o => o.state !== "DEAD" && o.kind < 8); if (L.length < 3 && L.every(o => o.kind !== 2 && Math.hypot(o.x - generator.x, o.z - generator.z) > 40 && NET.crew().every(p => Math.hypot(p.x - o.x, p.z - o.z) > 40))) fortNightT = 109.99; } if (was < 110 && fortNightT >= 110) showMsg("DER MORGEN GRAUT: DIE LETZTEN ZIEHEN AB", 3);
  if (fortNightT > 110 && Math.floor(was / 1.5) !== Math.floor(fortNightT / 1.5)) { const crew = NET.crew(), d = dinos.find(o => o.state !== "DEAD" && o.kind < 8 && o.kind !== 2 && !crew.some(p => Math.hypot(p.x - o.x, p.z - o.z) < 14 || watched(p, o.x, o.z, o.kind === 3))); if (d) dinos.splice(dinos.indexOf(d), 1); }
}
// Fortress mission: the break between two attacks is the day, the attack is the night
function fortDay(dt) {
  if (curMissionIdx !== FORT_MIS || misProg.done || NET.vs) return; let goal;
  if (nextWaveTimer > 0) { fortBreak = Math.max(fortBreak, nextWaveTimer, 1); goal = 0.06 + 0.45 * (1 - nextWaveTimer / fortBreak); } else { fortBreak = 0; goal = null; }
  if (goal === null) { if (dayTime > 0.80 || dayTime < 0.2) dayTime = dayTime < 0.2 ? dayTime : 0.80; else if (dayTime < 0.56) dayTime += dt * (dayTime < 0.5 ? 0.06 : 0.012); return; }
  let gap = goal - dayTime; if (gap < -0.5) gap += 1; if (gap > 0) dayTime = (dayTime + Math.min(gap, dt * 0.16)) % 1; else if (gap < 0) dayTime = (dayTime + 1 - dt / DAY_LENGTH) % 1;
}
const fortPause = () => curMissionIdx === FORT_MIS ? 50 : curMissionIdx === 4 && forts.length ? 18 : 4;
function fortSkip() { if (!(nextWaveTimer > 1.5)) return false; if (NET.guest) { NET.askWork(0, 2); return true; } nextWaveTimer = 1.2; return true; }
// Level clearing for the fortress mission, then nothing may stand on it
function fortYard() {
  if (curMissionIdx !== FORT_MIS) return; const [X, Z, R] = FORT_YARD, y = getHeight(X, Z);
  for (let iz = 0; iz <= TERRAIN_N; iz++) for (let ix = 0; ix <= TERRAIN_N; ix++) { const x = (ix / TERRAIN_N * 2 - 1) * WORLD_HALF, z = (iz / TERRAIN_N * 2 - 1) * WORLD_HALF, d = Math.hypot(x - X, z - Z); if (d > R + 11) continue; const t = clamp((d - R) / 11, 0, 1), i = iz * TERRAIN_STRIDE_V + ix, h = lerp(y + (curHeight[i] - y) * 0.10, curHeight[i], t * t * (3 - 2 * t)); curHeight[i] = baseHeight[i] = h; }
  for (let iz = 0; iz <= TERRAIN_N; iz++) for (let ix = 0; ix <= TERRAIN_N; ix++) writeTerrainVertex(ix, iz); uploadTerrainRows(0, TERRAIN_N);
}
function fortClear() { const [X, Z, R] = FORT_YARD, f = (L, r) => L.filter(o => Math.hypot(o.x - X, o.z - Z) > r); trees = f(trees, R - 1); jTrees = f(jTrees, R); boulders = f(boulders, R - 2); ruinBlocks = f(ruinBlocks, R + 1); ferns = f(ferns, 5); bushes = f(bushes, R - 4); lavaFields = f(lavaFields, R + 8); geysers = f(geysers, R + 4); tarPits = f(tarPits, R + 6); treesStanding = trees.length + jTrees.length; }

// ---- picture -------------------------------------------------------------------------------------------------------
const fortState = p => p.hp > p.maxHp * 0.67 ? 0 : p.hp > p.maxHp * 0.34 ? 1 : 2;
function fortName(p) {
  const st = fortState(p); if (p.nmV === fortVer && p.nmS === st) return p.nm; p.nmV = fortVer; p.nmS = st;
  const ax = p.o & 1, top = p.k < 3 ? !fortAt(`w${ax},${p.gx},${p.gz},${p.lv + 1}`) && !fortDeck(p.gx, p.gz, p.lv + 1) && !fortDeck(p.gx - (ax ? 1 : 0), p.gz - (ax ? 0 : 1), p.lv + 1) : p.k === 4 ? p.lv === 0 : false, t = p.k > 5 ? 0 : p.tier;
  return p.nm = "F" + String.fromCharCode(65 + p.k) + t + (p.k > 5 ? 0 : st) + (top ? 1 : 0) + (p.k > 5 ? 0 : p.va) + (p.lv && p.k !== 4 ? 1 : 0) + (p.k < 2 && p.tier === 1 ? (fortNext(p, -1) ? 0 : 1) + (fortNext(p, 1) ? 0 : 2) : "");
}
const fortNext = (p, s) => { const q = fortAt(`w${p.o & 1},${p.gx + (p.o & 1 ? 0 : Math.round(p.cs) * s)},${p.gz - (p.o & 1 ? Math.round(p.sn) * s : 0)},${p.lv}`); return q && q.tier === 1 && q.k < 2; };   // a stone wall that goes on in the same line
const fortLeaf = (p, m) => `FI${p.tier}${fortState(p)}0${m}0`;
// Models are built one per frame, never several in the middle of a fight; until then the simple version stands there. What a part looks like damaged is prepared while nothing else is waiting
function fortModel(name, light) {
  if (!GEAR[name]) GEAR[name] = [K => fortBuild(K, name), false]; const m = gearMesh[name]; if (light || m && m[0]) return gear(name, light); if (!fortQueue.includes(name)) fortQueue.push(name); return gear(name, true);
}
function fortWarm() { for (let k = 0; k < 8; k++) for (const va of k > 5 ? [0] : [0, 1]) { const n = "F" + String.fromCharCode(65 + k) + "00" + (k < 3 || k === 4 ? 1 : 0) + va + "0"; fortModel(n); } fortModel("FI00000"); fortModel("FI00010"); fortModel("FJ00000"); }
function fortBuildNext() {
  if (fortQueue.length) { const n = fortQueue.shift(); gear(n); if (n[3] === "0" && !"GHJ".includes(n[1])) for (const d of [1, 2]) { const q = n.slice(0, 3) + d + n.slice(4); if (!gearMesh[q] && !fortLater.includes(q)) fortLater.push(q); } }
  else if (fortLater.length && Math.random() < 0.2) { const n = fortLater[0]; if (!GEAR[n]) GEAR[n] = [K => fortBuild(K, n), false]; const m = gearMesh[n]; if (!m || !m[1]) gear(n, true); else { gear(n); fortLater.shift(); } }
}
// All parts with the same model go out in one call: position and turn per part come from a second buffer
let fortBuf = null, fortData = new Float32Array(1024);
function fortParts(put) {
  for (const p of forts) { if (!put(p)) continue; const L = p.lv ? 1 : 0; put(p, fortName(p), p.x, p.y, p.z, p.yaw, L);
    if (p.k === 2) { const a = p.open * p.open * (3 - 2 * p.open) * 1.75; put(p, fortLeaf(p, 0), p.x - p.cs * 0.94, p.y, p.z + p.sn * 0.94, p.yaw + a, L); put(p, fortLeaf(p, 1), p.x + p.cs * 0.94, p.y, p.z - p.sn * 0.94, p.yaw - a, L); }
    else if (p.k === 6) put(p, "FJ00000", p.x, p.y + 0.76, p.z, p.ang, L); }
}
function fortSend(G, U, loc, bind, each) {   // G: model name -> { m, at: [x, y, z, yaw, ...], L }
  let n = 0; for (const g of G.values()) n += g.at.length; if (!n) return; if (fortData.length < n) fortData = new Float32Array(n * 2); let o = 0; for (const g of G.values()) { g.o = o; fortData.set(g.at, o); o += g.at.length; }
  if (!fortBuf) fortBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, fortBuf); gl.bufferData(gl.ARRAY_BUFFER, fortData.subarray(0, n), gl.DYNAMIC_DRAW);
  gl.uniform1f(U.uInst, 1); gl.enableVertexAttribArray(loc); gl.vertexAttribDivisor(loc, 1);
  for (const g of G.values()) { if (each) each(g); bind(g.m); gl.bindBuffer(gl.ARRAY_BUFFER, fortBuf); gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 16, g.o * 4); gl.drawArraysInstanced(gl.TRIANGLES, 0, g.m.count, g.at.length / 4); }
  gl.vertexAttribDivisor(loc, 0); gl.disableVertexAttribArray(loc); gl.uniform1f(U.uInst, 0);
}
function fortDraw() {
  if (!gearLight) fortBuildNext(); if (!forts.length) return;
  const far = GEAR_FAR() * 1.15, fx = Math.sin(player.yaw), fz = -Math.cos(player.yaw), view = CFG.viewDist || 200, G = new Map();
  fortParts((p, name, x, y, z, yaw, L) => {
    if (name === undefined) { const dx = p.x - gearCam[0], dz = p.z - gearCam[2], d = Math.hypot(dx, dz); return !(d > view || !STUDIO.on && dx * fx + dz * fz < -3 && d > 3 && !gearLight || gearLight && d > 45); }
    const light = gearLight || Math.hypot(gearCam[0] - x, gearCam[1] - y, gearCam[2] - z) > far, key = name + (light ? "l" : "f") + L; let g = G.get(key); if (!g) G.set(key, g = { m: fortModel(name, light), at: [], L }); g.at.push(x, y, z, yaw);
  });
  gl.uniform1f(gwU.uScale, 1); gl.uniform1f(gwU.uGlow, 1); gl.uniform1f(gwU.uHurt, 0); fortSend(G, gwU, 5, bindMesh, g => gl.uniform1f(gwU.uFloor, g.L ? -99 : 0));
}
function fortShadow(c) {
  if (!forts.length) return; const lim = c === 0 ? 30 : c === 1 ? 60 : 95, G = new Map();
  fortParts((p, name, x, y, z, yaw) => { if (name === undefined) return Math.abs(p.x - player.x) < lim && Math.abs(p.z - player.z) < lim; let g = G.get(name); if (!g) G.set(name, g = { m: fortModel(name, true), at: [] }); g.at.push(x, y, z, yaw); });
  fortSend(G, shWU, 1, m => { gl.bindBuffer(gl.ARRAY_BUFFER, m.buf); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, m.stride, 0); });
}
// the piece in hand as a hologram, drawn with the effect shader that is already bound
function fortHolo() {
  const G = fortGhost, ok = !G.why, n = "F" + String.fromCharCode(65 + G.k) + "00" + (G.k < 3 || G.k === 4 && !G.lv ? 1 : 0) + "0" + (G.lv && G.k !== 4 ? 1 : 0), show = (name, x, y, z, yaw) => { M4.trsY(modelM, x, y, z, yaw, 1.004, 1.004, 1.004); gl.uniformMatrix4fv(fxU.uModel, false, modelM); const m = fortModel(name, true); gl.bindBuffer(gl.ARRAY_BUFFER, m.buf); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 48, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 48, 12); gl.drawArrays(gl.TRIANGLES, 0, m.count); };
  gl.uniform3f(fxU.uColA, ok ? 0.10 : 1.6, ok ? 1.5 : 0.18, ok ? 1.3 : 0.14); gl.uniform3f(fxU.uColB, ok ? 0.35 : 2.0, ok ? 1.9 : 0.4, ok ? 1.7 : 0.2); gl.uniform1f(fxU.uAlpha, 0.20); gl.uniform1f(fxU.uFresnel, 0.75);
  const yaw = G.o * Math.PI / 2; show(n, G.x, G.y, G.z, yaw); if (G.k === 2) { const c = Math.cos(yaw), s = Math.sin(yaw); show("FI00000", G.x - c * 0.94, G.y, G.z + s * 0.94, yaw); show("FI00010", G.x + c * 0.94, G.y, G.z - s * 0.94, yaw); } else if (G.k === 6) show("FJ00000", G.x, G.y + 0.76, G.z, 0);
  if (G.k === 3) { bindFx(cylFx); gl.uniform1f(fxU.uAlpha, 0.9); const s = Math.sin(yaw), c = Math.cos(yaw), P = (t, h, a) => [G.x + s * t + c * a, G.y + h, G.z + c * t - s * a]; for (const [a, b] of [[P(-1.1, 0.5, 0), P(1.1, FH + 0.35, 0)], [P(1.1, FH + 0.35, 0), P(0.7, FH - 0.35, 0.3)], [P(1.1, FH + 0.35, 0), P(0.7, FH - 0.35, -0.3)]]) { M4.beam(modelM, ...a, ...b, 0.035); gl.uniformMatrix4fv(fxU.uModel, false, modelM); gl.drawArrays(gl.TRIANGLES, 0, cylFx.count); } }
  if (fortLook) { bindFx(cylFx); gl.uniform1f(fxU.uAlpha, 0.55); gl.uniform3f(fxU.uColA, 2.0, 1.4, 0.3); gl.uniform3f(fxU.uColB, 2.0, 1.4, 0.3); const p = fortLook, W = FG / 2, t = p.k < 3 ? 0.24 : p.k > 5 ? 0.4 : W, w = p.k > 5 ? 0.4 : W, h = p.k === 5 ? 0.9 : p.k === 6 ? 0.8 : p.k === 7 ? 2.1 : FH, V = (a, y, c) => [p.x + a * p.cs + c * p.sn, p.y + y, p.z - a * p.sn + c * p.cs]; for (const y of [0.02, h]) for (const [a, b] of [[V(-w,y,-t),V(w,y,-t)],[V(w,y,-t),V(w,y,t)],[V(w,y,t),V(-w,y,t)],[V(-w,y,t),V(-w,y,-t)]]) { M4.beam(modelM, ...a, ...b, 0.014); gl.uniformMatrix4fv(fxU.uModel, false, modelM); gl.drawArrays(gl.TRIANGLES, 0, cylFx.count); } }
}
// the four nearest torches light the ground; when others take over, one goes down before the next comes up
function fortLights() {
  const t = clamp(time - (fortLights.t || 0), 0, 0.1); fortLights.t = time; const L = []; for (const p of forts) if (p.k === 7) { const d = Math.hypot(p.x - player.x, p.z - player.z) - (fortSlots.some(s => s.p === p) ? 2 : 0); if (d < 60) L.push([d, p]); }
  const want = L.sort((a, b) => a[0] - b[0]).slice(0, 4).map(q => q[1]);
  for (let i = fortSlots.length - 1; i >= 0; i--) { const s = fortSlots[i], on = want.includes(s.p); s.a = clamp(s.a + (on ? t : -t) * 2.5, 0, 1); if (!forts.includes(s.p) || !on && s.a <= 0) fortSlots.splice(i, 1); }
  for (const p of want) if (fortSlots.length < 4 && !fortSlots.some(s => s.p === p)) fortSlots.push({ p, a: 0 }); return fortSlots;
}

// ---- display -------------------------------------------------------------------------------------------------------
function fortHud() {
  const bar = $("fortBar"); if (!bar) return; const on = fortOn() && state === "PLAYING"; bar.classList.toggle("open", on); $("matVal").textContent = `${fortMat} Baustoff`; $("dep3").classList.toggle("act", fortOn()); if ($("tDep3")) $("tDep3").lastElementChild.textContent = String(fortMat);
  $("fortNight").classList.toggle("open", !(GFX.touchUI && !PAD.on && fortOn()) && state === "PLAYING" && curMissionIdx === FORT_MIS && nextWaveTimer > 1.5 && bannerTimer <= 0 && !NET.vs); if (nextWaveTimer > 0) $("fortNightT").textContent = `Nacht ${Math.min(FORT_NIGHTS, wave + 1)} in ${Math.ceil(nextWaveTimer)} s`;
  // one hint at a time on the first day, and one before the first night of the stalkers
  const day = state === "PLAYING" && curMissionIdx === FORT_MIS && nextWaveTimer > 1.5 && !NET.vs, K = k => GFX.touchUI && !PAD.on ? "" : PAD.on ? `<kbd>${padName({ E: "X" }[k] || k)}</kbd> ` : `<kbd>${k}</kbd> `, touch = GFX.touchUI && !PAD.on; let tip = "";
  if (day && wave === 0) { const walls = forts.filter(p => p.k < 3).length; fortTip = Math.max(fortTip, fortOn() || forts.length ? 1 : 0, walls >= 4 ? 2 : 0, walls >= 4 && fortMat >= 60 ? 2 : 0, walls >= 10 && forts.some(p => p.tier) ? 4 : 0); if (fortTip === 2 && walls >= 10) fortTip = 3;
    tip = [touch ? "BAUEN antippen, dann Festung wählen" : PAD.on ? "Steuerkreuz unten: Baumodus öffnen" : `${K("T")}Baumodus öffnen`, "Setze Wände und ein Tor um den Generator", `Baustoff: an einen Baum oder Fels gehen und ${touch ? "FÄLLEN antippen" : K("E") + "halten"}`, `Wand ansehen und ${touch ? "AUSBAUEN antippen" : K("E") + "halten"}: aus Holz wird Stein`, "Lass keine Lücke, die Dinos suchen die schwächste Stelle"][fortTip]; }
  else if (day) tip = ["", "Stalker springen über eine einfache Wand: setz ein zweites Stockwerk darauf", "Flugsaurier: unter einer Plattform bist du geschützt", "Ein T-Rex zerlegt Holz in Sekunden: baue auf Stein und Stahl aus", "Letzte Nacht: T-Rex und Alpha kommen. Turrets am Generator und Wände aus Stahl helfen"][wave] || "";
  if (tip !== fortHud.tip) { fortHud.tip = tip; $("fortTip").innerHTML = tip; } $("fortTip").classList.toggle("open", !!tip && bannerTimer <= 0);
  if (!on) return;
  if (!$("fortPicks").firstChild) FORT.forEach((F, i) => { const b = document.createElement("button"); b.className = "fp"; b.innerHTML = `<i>${i + 1}</i><b>${F.name}</b><span>${F.cost}</span>`; const f = e => { e.preventDefault(); e.stopPropagation(); fortChoose(i); }; b.addEventListener("pointerdown", f); $("fortPicks").appendChild(b); });
  const p = fortLook, G = fortGhost; let a = "", l = "", x = "";
  if (p) { const F = FORT[p.k], hurt = p.hp < p.maxHp - 0.5, up = fortUpCost(p); l = `${F.name} AUS ${F.mats[p.tier]} • ${Math.ceil(p.hp)} / ${p.maxHp}`; a = hurt ? `REPARIEREN (${Math.max(1, Math.round(fortValue(p) * 0.5 * Math.min(p.maxHp * 0.34, p.maxHp - p.hp) / p.maxHp))})` : up ? `AUSBAUEN ZU ${F.mats[p.tier + 1]} (${up})` : ""; x = `ABBAUEN (+${Math.round(fortValue(p) * 0.5 * Math.max(0.2, p.hp / p.maxHp))})`; }
  else { const h = fortHarvest(); if (h) { a = h.kind === "GENERATOR" ? "GENERATOR REPARIEREN (8)" : `${h.kind} ${h.kind === "BAUM" ? "FÄLLEN" : "ZERLEGEN"}`; } l = !G.why && (G.k === 5 || G.k === 6) ? `${FORT[G.k].name}: DIREKT VOR DIE MAUER SETZEN` : G.why && !/STEHT SCHON/.test(G.why) ? G.why.replace(/ \[E\].*/, "") : `${FORT[G.k].name} ${G.lv ? "OBEN " : ""}BEREIT`; }
  const txt = [fortPick, fortMat, l, a, x, PAD.on].join("|"); if (txt === fortTxt) return; fortTxt = txt;
  [...$("fortPicks").children].forEach((b, i) => { b.classList.toggle("act", i === fortPick); b.classList.toggle("poor", FORT[i].cost > fortMat); });
  $("fortInfo").textContent = l + " • " + Math.floor(fortMat) + " BAUSTOFF"; $("fortInfo").classList.toggle("bad", !p && !!G.why); const kb = GFX.touchUI && !PAD.on ? k => "" : k => PAD.on ? `<kbd>${padName({ SET: "RT", E: "X", R: "Y", X: "LB", OUT: "B" }[k])}</kbd> ` : `<kbd>${{ SET: "Klick", E: "E", R: "R", X: "X", OUT: "T" }[k]}</kbd> `;
  $("fortKeys").innerHTML = [`${kb("SET")}Setzen`, `${kb("R")}Drehen`, a && `${kb("E")}${a}`, x && `${kb("X")}${x}`, `${kb("OUT")}Fertig`].filter(Boolean).join(" &nbsp; ");
  $("tfAct").textContent = a || "–"; $("tfAct").style.visibility = a ? "" : "hidden"; $("tfDel").classList.toggle("off", !x); $("tfSet").classList.toggle("off", !!G.why);
}
