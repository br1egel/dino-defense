// ---- Where hunters come from ------------------------------------------------------------------------
// Ahead 50 %, from the side 35 %, from behind 15 %, seen from the hunted player at the moment the animal appears.
// Nobody may watch it appear: every player's view counts, hills, rocks and trunks hide it.
const SEEN = 0.96;   // 55 degrees to either side, a little more than the usual picture shows
const viewSide = (P, x, z) => { const a = Math.atan2(x - P.x, P.z - z) - P.yaw; return Math.atan2(Math.sin(a), Math.cos(a)); };
function watched(P, x, z, fly) {
  if (Math.abs(viewSide(P, x, z)) > SEEN + 0.12) return false;
  if (fly) return true;
  const ey = P.y + 1.62, dx = x - P.x, dz = z - P.z, h = Math.hypot(dx, dz) || 1, y = getHeight(x, z);
  for (const [side, up] of [[0, 1.9], [1.3, 1.1], [-1.3, 1.1]]) {
    const vx = dx - dz / h * side, vy = y + up - ey, vz = dz + dx / h * side, l = Math.hypot(vx, vy, vz), dir = [vx / l, vy / l, vz / l];
    if (raycastGround(P.x, ey, P.z, dir, l)[3] > l - 1.1 && raycastWorldProps(P.x, ey, P.z, dir, l, null, false, false) > l - 0.6) return true;
  }
  return false;
}
function findSpawnSpot(minDist, maxDist, fly) {
  const P = NET.any(), all = NET.crew(); let lo = 0, hi = 0, rest = null, restD = -1;
  for (let t = 0; t < 60; t++) {
    if (t % 15 === 0) { const r = Math.random(); [lo, hi] = r < 0.5 ? [0, 1.05] : r < 0.85 ? [1.05, 1.95] : [1.95, Math.PI]; }
    const a = P.yaw + (Math.random() < 0.5 ? -1 : 1) * lerp(lo, hi, Math.random()), dist = lerp(minDist, maxDist, Math.random());
    const x = P.x + Math.sin(a) * dist, z = P.z - Math.cos(a) * dist;
    if (Math.hypot(x, z) > PLAY_RADIUS - 4 || (!fly && getHeight(x, z) < WATER_Y - 0.25)) continue;
    if (all.some(p => Math.hypot(p.x - x, p.z - z) < minDist * 0.85 || watched(p, x, z, fly))) continue;
    return [x, z];
  }
  // nothing fits, for example at the rim of the map: the farthest place that nobody is looking at
  for (let i = 0; i < 48; i++) {
    const a = i * 2.39996, r = Math.sqrt((i + 0.5) / 48) * (PLAY_RADIUS - 6), x = Math.cos(a) * r, z = Math.sin(a) * r; if (!fly && getHeight(x, z) < WATER_Y - 0.25) continue;
    const d = Math.min(maxDist, ...all.map(p => Math.hypot(p.x - x, p.z - z))) - (all.some(p => watched(p, x, z, fly)) ? 60 : 0); if (rest === null || d > restD) { restD = d; rest = [x, z]; }
  }
  return rest || [26, -18];
}
function spawnHunter(kind, near, far) { const s = kind === 3 ? findSpawnSpot(58, 85, true) : findSpawnSpot(near || (kind === 4 ? 62 : 66), far || (kind === 4 ? 92 : 98)); spawnDino(kind, s[0], s[1]); }

// ---- How they come closer ---------------------------------------------------------------------------
// Whoever is out of the player's sight circles into view first and then charges. Now and then one sneaks up, but it calls before it strikes:
// without that call no animal bites, leaps, spits or dives from outside the view (d.ready).
const CALL_R = [15, 16, 26, 24, 11, 34, 19, 13];
// the sound bank may bring a growl of its own for this
function huntCall(d) { const s = SFX.from(d); if (s.warn) s.warn(d.kind); else s.roar(Math.hypot(player.x - d.x, player.z - d.z), d.kind); }
function announce(d, P) {
  if (Math.abs(runTime - P.toldT) < 0.3) return;   // one voice after the other
  P.toldT = d.toldT = runTime; d.roarNow = 1; d.roarCD = Math.max(d.roarCD, 4);
  huntCall(d); NET.sound(d, "hunt", d.kind);
}
// Returns true while the animal circles. wants: the animal is about to strike from afar
function approach(d, P, dist, dt, wants) {
  const s = viewSide(P, d.x, d.z), off = Math.abs(s), hidden = off > SEEN;
  if (hidden && dist < (d.arc ? 10 : CALL_R[d.kind]) && (wants || (d.kind !== 3 && d.kind !== 5)) && !(runTime - d.toldT < 7)) announce(d, P);
  d.ready = !hidden || runTime - d.toldT > 0.9;
  if (!hidden) d.arcT = Math.max(0, (d.arcT || 0) - dt);
  if (off < 0.65 || (!hidden && !d.arc)) { if (d.arc) d.rushT = runTime + 2.5; d.arc = false; return false; }
  if (!d.arc) d.side = s < 0 ? -1 : 1;
  if (d.kind === 2 || d.kind === 3 || d.kind === 5 || d.kind === 7 || dist < 9 || dist > 48 || P.y - getHeight(P.x, P.z) > 2.5) { d.arc = false; return false; }
  if (d.sneak === undefined) { const free = !(P.sneakT > runTime && P.sneakT < runTime + 60); d.sneak = free && Math.random() < 0.4; if (d.sneak) P.sneakT = runTime + 25 + Math.random() * 20; }
  if (d.sneak || (d.arcT = (d.arcT || 0) + dt) > 9) { d.arc = false; return false; }
  return d.arc = true;
}
// On every screen: marks for hunters that come at this player from outside the picture
function huntHud() {
  const half = Math.atan(Math.tan(GFX.fov * Math.PI / 360) * 9 / 16 * canvas.width / Math.max(1, canvas.height)), near = [];
  if (state === "PLAYING" && !player.down) for (const d of dinos) {
    if (d.state === "DEAD" || d.kind > 7) continue;
    const dx = player.x - d.x, dz = player.z - d.z, l = Math.hypot(dx, dz) || 0.001, r = Math.min(26, CALL_R[d.kind] + 2); if (l > r || (l > 5 && (d.vx * dx + d.vz * dz) / l < 1.5)) continue;
    const s = viewSide(player, d.x, d.z); if (Math.abs(s) > half) near.push({ d, l, s, a: 1 - 0.6 * l / r });
  }
  near.sort((a, b) => a.l - b.l);
  for (let i = 0; i < 3; i++) { const e = $("hunt" + i), n = near[i]; e.style.opacity = n ? String(n.a) : "0"; if (n) e.style.transform = `rotate(${n.s * 180 / Math.PI}deg)`; }
}

// ---- Supplies ---------------------------------------------------------------------------------------
// A dry place where a player can stand: not in deep water, a trunk, a rock, a ruin or a lava field
function supplySpot(P, near, far) {
  let x = 0, z = 0;
  for (let t = 0; t < 60; t++) {
    const a = Math.random() * 6.28, r = lerp(near, far + t * 0.4, Math.random()); x = P.x + Math.cos(a) * r; z = P.z + Math.sin(a) * r;
    if (Math.hypot(x, z) > PLAY_RADIUS - 12 || Math.hypot(x - TEMPLE_X, z - TEMPLE_Z) < 11 || getHeight(x, z) < WATER_Y - 0.3 || lavaFields.some(l => Math.hypot(l.x - x, l.z - z) < l.r + 1.5)) continue;
    const e = { x, y: getStandingHeight(x, z), z }; resolveWorldColliders(e, 0.6, true); if (Math.hypot(e.x - x, e.z - z) < 0.01) return [x, z];
  }
  return [P.x, P.z];
}
function layPickup(type, P, near, far) { const [x, z] = supplySpot(P, near, far); pickups.push({ x, y: Math.max(getHeight(x, z), WATER_Y) + 0.75, z, type, active: true }); }
// Every wave: ammunition and one medkit per player. Later waves are bigger and bring one or two medkits more, one more if somebody is badly hurt.
function layWaveSupplies() {
  for (let i = 0; i < 1 + 2 * NET.count(); i++) layPickup(i % 3 === 0 ? "HP" : (i === 2 && wave >= 3 ? "NUKE" : "AMMO"), NET.any(), 16, 48);
  if (NET.vs) return; const left = pickups.filter(p => p.active && p.type === "HP").length;
  for (let n = Math.min(2 + NET.count() - left, Math.min(2, Math.floor(wave / 3)) + (NET.low() ? 1 : 0)); n > 0; n--) layPickup("HP", NET.any(), 14, 32);
}
// What a beaten hunter leaves behind. Below 55 % health the fourth one at the latest has a medkit
let dryKills = 0;
function dropOf(d) {
  if (d.kind === 2) return "NUKE";
  const low = NET.low(); dryKills = low ? dryKills + 1 : 0;
  if (Math.random() >= 0.30 && dryKills < 4) return null;
  dryKills = 0; return low ? "HP" : "AMMO";
}

