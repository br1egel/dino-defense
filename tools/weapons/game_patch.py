import re,sys
p='index.html'; s=open(p,encoding='utf8',newline='').read(); assert '\r\n' not in s
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# --- shader ---
rep('uniform vec3 uTint, uVMWorldPos;\nuniform float uEmissive, uUseTex, uUseNorm, uRough, uMetal, uIsVM, uIsTerrain, uWaterY, uCard;\n` + GLSL_COMMON_FRAG + `\n',
'''uniform vec3 uTint, uVMWorldPos;
uniform mat4 uCamRot;
uniform float uEmissive, uUseTex, uUseNorm, uRough, uMetal, uIsVM, uIsTerrain, uWaterY, uCard;
` + GLSL_COMMON_FRAG + `
''')
rep('''void main() {
  if (uIsVM < 0.5 && dot(vec4(vWorld, 1.0), uClipPlane) < 0.0) discard;
  vec3 N = normalize(vNorm);
  vec3 V = normalize(uCamPos - vWorld);
''','''#if __VERSION__ >= 300
''' + open('tools/weapons/game/weapon.glsl').read() + '''#endif

void main() {
  if (uIsVM < 0.5 && dot(vec4(vWorld, 1.0), uClipPlane) < 0.0) discard;
  vec3 N = normalize(vNorm);
  vec3 V = normalize(uCamPos - vWorld);
#if __VERSION__ >= 300
  if (uIsVM > 1.5) { fragColor = vec4(weaponSurface(N, V), 1.0); return; }
#endif
''')
rep('"uIsVM","uIsTerrain"','"uIsVM","uCamRot","uIsTerrain"')
# --- loader and drawing ---
rep('// Multi-layered Volumetric 3D Muzzle Flash Starburst + Cone\n', open('tools/weapons/game/weapons.js').read()+'\n// Multi-layered Volumetric 3D Muzzle Flash Starburst + Cone\n')
rep('\nloadRaptorModel();\n','\nloadRaptorModel();\nloadWeaponModels();\n')
rep('  const drawVisibleUpgrades = () => {\n    if (player.wep === 0 || player.wep === 9) return;\n','  const G = WGUN[player.wep], magOut = reloading && relProg > 0.29 && relProg < 0.72;\n  const gun = old => { if (G) drawGun(G, magOut); else { bindMesh(old); gl.drawArrays(gl.TRIANGLES, 0, old.count); } };\n  const drawVisibleUpgrades = () => {\n    if (player.wep === 0 || player.wep === 9 || G) return;\n')
a=s.index('// PASS 3: 12 MULTI-MATERIAL PBR VIEWMODELS'); b=s.index('// 23. MASTER FRAME RENDER PIPELINE'); d=s[a:b]
for m in 'shotgun minigunBody rocketLauncher flamethrower lightningGun blackHoleGun railgun nukeLauncher orbital grenadeLauncher cryoRifle'.split():
    t=f'bindMesh({m}Mesh); gl.drawArrays(gl.TRIANGLES, 0, {m}Mesh.count);'; assert d.count(t)==1,m; d=d.replace(t,f'gun({m}Mesh);')
def r2(a,b):
    global d
    assert d.count(a)==1,(d.count(a),a[:80]); d=d.replace(a,b)
r2('bindMesh(minigunBarrelsMesh); gl.drawArrays(gl.TRIANGLES, 0, minigunBarrelsMesh.count);','if (G) { gl.uniform1f(wU.uEmissive, player.heat); vmGunMode(G); drawPart(G, "barrels", tmpM2); vmHandMode(); } else { bindMesh(minigunBarrelsMesh); gl.drawArrays(gl.TRIANGLES, 0, minigunBarrelsMesh.count); }')
r2('drawAt(shotgunPumpMesh, 0, 0, pz); drawAt(shotgunBoltMesh, 0, 0, pz * 0.62);','if (G) { vmGunMode(G); drawPartAt(G, "pump", 0, 0, pz); drawPartAt(G, "bolt", 0, 0, pz * 0.62); vmHandMode(); } else { drawAt(shotgunPumpMesh, 0, 0, pz); drawAt(shotgunBoltMesh, 0, 0, pz * 0.62); }')
r2("  const drawHands = (lx, ly, lz, rx, ry, rz) => {\n", """  const drawGunHands = pump => {
    const H = WGUN_HANDS[player.wep], K = gunHandMeshes(), L = H.l; let kind = L && L[0], h = L && [L[1], L[2], L[3] + (pump || 0), 0];
    gl.uniform1f(wU.uEmissive, 0.0); gl.uniform3f(wU.uTint, 1, 1, 1); gl.uniform1f(wU.uMetal, 0.0);
    drawAt(K.right, H.r[0], H.r[1], H.r[2], H.r[3], 0, 0);
    if (L && reloading && G.seat) { // to the magazine, off screen with it, back with a fresh one, seat it, slap the bolt, back to the fore end
      const S = G.seat, B = [S[0], G.low, S[2]], f = G.front ? -0.20 : 0, dn = G.front ? 0 : -0.10, away = [-0.16, -0.42, 0.02];
      h = vmKey(relProg, [[0,...h.slice(0,3),0],[0.08,...h.slice(0,3),0],[0.22,B[0],B[1],B[2],0],[0.29,B[0],B[1],B[2],0],[0.37,B[0]-0.02,B[1]+dn,B[2]+f,0.1],[0.47,...away,0.5],[0.53,...away,0.5],[0.63,B[0]-0.02,B[1]+dn,B[2]+f,0.12],[0.72,B[0],B[1],B[2],0],[0.77,B[0],B[1],B[2],0],[0.85,-0.045,-0.005,0.06,-0.25],[0.89,-0.045,-0.005,0.10,-0.25],[0.98,...h.slice(0,3),0],[1,...h.slice(0,3),0]]);
      if (magOut) { vmGunMode(G); drawPartAt(G, G.parts.mag ? "mag" : "load", h[0]-B[0], h[1]-B[1], h[2]-B[2], h[3], S); if (PROG.upg.mag > 0) drawPartAt(G, "u_mag", h[0]-B[0], h[1]-B[1], h[2]-B[2], h[3], S); vmHandMode(); }
      if (relProg > 0.12 && relProg < 0.93) kind = G.half > 0.03 ? "wide" : "cup";
    }
    if (L) drawAt(K[kind], h[0], h[1], h[2], 0, 0, h[3]);
    gl.uniform1f(wU.uMetal, 0.78);
  };
  const drawHands = (lx, ly, lz, rx, ry, rz) => {
    if (G) return drawGunHands(player.wep === 1 ? lz + 0.32 : 0);
""")
r2('gl.uniform1f(wU.uMetal, 0.0); drawAt(armRightMesh, 0.02, -0.02, 0.10);','gl.uniform1f(wU.uMetal, 0.0); if (G) drawAt(gunHandMeshes().right, ...WGUN_HANDS[1].r.slice(0, 3), WGUN_HANDS[1].r[3], 0, 0); else drawAt(armRightMesh, 0.02, -0.02, 0.10);')
r2('  const ads = player.adsAmt;\n','  { const v = viewM, R = vmCamRot; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) R[j*4+i] = v[i*4+j]; gl.uniformMatrix4fv(wU.uCamRot, false, R); }\n\n  const ads = player.adsAmt;\n')
s=s[:a]+d+s[b:]
rep('0.024, 0.005, 0.014, 0.002, gl, MAT_E);','0.024, 0.005, 0.014, 0.002, [0.42, 0.33, 0.16], MAT_M);')
# the bought driver rings were lamps as wide as the whole barrel, blown out to a white blob; now metal (only seen without assets/weapons.js)
rep('0.058, 0.058, 14, gl, gl, MAT_E, true, true);','0.046, 0.046, 18, [0.30, 0.32, 0.35], [0.30, 0.32, 0.35], MAT_M, true, true);')
rep('false, m.stride, 0); gl.drawArrays(gl.TRIANGLES, 0, m.count); });','false, m.stride, 0); drawWhole(m); });')
rep('bindMesh(m); gl.drawArrays(gl.TRIANGLES, 0, m.count); });\n','bindMesh(m); drawWhole(m); });\n')
a,b='draw(guns()[p.wep] || shotgunMesh, C);','draw(WGUN[p.wep] || guns()[p.wep] || shotgunMesh, C);'; rep(a,b)
c=open('multiplayer/client.js',encoding='utf8',newline='').read()
if b not in c: assert c.count(a)==1; open('multiplayer/client.js','w',encoding='utf8',newline='').write(c.replace(a,b))
open(p,'w',encoding='utf8',newline='').write(s)
