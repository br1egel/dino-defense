// ---- weapons from tools/weapons: uTex holds baked occlusion (r), crevices (g) and worn edges (b); aHeat is the material
vec3 weaponEnv(vec3 R, float rough) {   // what the metal mirrors: sky, a line of trees, ground
  vec3 w = mat3(uCamRot) * R; float az = atan(w.z, w.x), k = 0.06 + rough * 0.55;
  float line = 0.10 + 0.10 * tnoise(vec2(az * 3.0, 1.0)) + 0.07 * tnoise(vec2(az * 9.0, 4.0)) * (1.0 - rough);
  vec3 sky = mix(uAmbSky * 2.5, uAmbSky * 1.5, clamp(w.y * 1.4, 0.0, 1.0)), wood = mix(uAmbGround * 0.55, uAmbSky * 0.30, 0.4), ground = uAmbGround * 1.25;
  vec3 c = mix(ground, wood, smoothstep(-0.22 - k, -0.04 + k * 0.4, w.y));
  c = mix(c, sky, smoothstep(line - k, line + k, w.y));
  float s = max(dot(R, uLightDir), 0.0);
  return c + uLightCol * (0.05 * pow(s, 3.0) + 0.16 * pow(s, 18.0) * (1.0 - rough));
}
vec3 weaponSurface(vec3 N, vec3 V) {
  int id = int(vHeat * 16.0 + 0.5);
  vec3 bk = texture(uTex, vUV).rgb, q = vLoc, base = vCol;
  float ao = bk.r, cav = bk.g, edge = bk.b;
  vec3 dx = dFdx(q), dy = dFdy(q), n = abs(cross(dx, dy));
  vec2 p = n.x > n.y && n.x > n.z ? q.zy : (n.y > n.z ? q.zx : q.xy);   // flat coordinates on the nearest side, metres
  float px = length(fwidth(p)), g1 = tnoise(p * 38.0 + q.x * 9.0), g2 = tnoise(p * 170.0), g3 = tnoise(p * 900.0);
  float fine = clamp(1.0 - px * 1100.0, 0.0, 1.0), line = tnoise(vec2(p.x * 60.0, p.y * 1500.0));
  // hairline scratches in two directions
  vec2 r1 = mat2(0.94, 0.34, -0.34, 0.94) * p, r2 = mat2(0.60, -0.80, 0.80, 0.60) * p;
  float scr = smoothstep(0.93, 0.99, tnoise(vec2(r1.x * 22.0, r1.y * 1300.0))) * smoothstep(0.52, 0.75, tnoise(r1 * 24.0)) + smoothstep(0.94, 0.99, tnoise(vec2(r2.x * 18.0, r2.y * 1100.0))) * smoothstep(0.58, 0.8, tnoise(r2 * 19.0 + 5.0));
  scr = clamp(scr, 0.0, 1.0) * clamp(1.0 - px * 500.0, 0.0, 1.0);
  float wear = smoothstep(0.30, 0.75, edge * (0.45 + 0.85 * g1) + (g2 - 0.5) * 0.35 * edge), rough = 0.5, metal = 0.0, h = 0.0, glow = 0.0;
  if (id == 1) { metal = 1.0; base *= 0.85 + 0.3 * g1; base = mix(base, vec3(0.30, 0.30, 0.31), max(wear * 0.75, scr * 0.45)); rough = 0.40 + 0.14 * g1 + 0.06 * g2 - 0.10 * wear; h = g3 * 0.000010; }
  else if (id == 2) { metal = 1.0; base *= 0.80 + 0.22 * line * fine + 0.12 * g1; base = mix(base, vec3(0.56), wear * 0.5); rough = 0.27 + 0.16 * g1 + 0.10 * line; }
  else if (id == 3) { float chip = smoothstep(0.50, 0.58, edge * (0.30 + 0.75 * g1) + (g2 - 0.5) * 0.45 * edge), bare = max(chip, scr * 0.7); base *= 0.86 + 0.20 * g1 + 0.08 * g2; base = mix(base, base * 1.35 + 0.012, wear * 0.5 * (1.0 - chip)); base = mix(base, vec3(0.25, 0.25, 0.26), bare); metal = bare; rough = mix(0.52 + 0.12 * g1, 0.36, bare); h = g3 * 0.000022 * (1.0 - bare) - chip * 0.00006; }
  else if (id == 4) { base *= 0.90 + 0.16 * g1; base = mix(base, base * 1.6 + 0.014, max(wear * 0.55, scr * 0.5)); rough = 0.56 + 0.10 * g1 - 0.10 * wear; h = tnoise(p * 1500.0) * 0.000045 * fine; }
  else if (id == 5) { base *= 0.80 + 0.35 * g1; rough = 0.84; h = g3 * 0.000050 * fine; }
  else if (id == 6) { vec2 w = vec2(q.z * 7.0, q.y * 85.0 + q.x * 60.0 + 3.0 * tnoise(vec2(q.z * 9.0, q.y * 30.0))); float gr = tnoise(w), po = tnoise(vec2(q.z * 60.0, (q.y + q.x * 0.6) * 1700.0)); base *= 0.55 + 0.65 * gr + 0.25 * (po - 0.5); base = mix(base, base * 1.7, wear * 0.5); rough = 0.36 + 0.18 * po; h = po * 0.000030 * fine; }
  else if (id == 7) { metal = 1.0; base *= 0.78 + 0.26 * g1; base = mix(base * vec3(0.42, 0.40, 0.36), base, smoothstep(0.25, 0.95, cav) * 0.8 + 0.2); base = mix(base, base * 1.35, wear * 0.6); rough = 0.27 + 0.20 * g1; }
  else if (id == 8) { rough = 0.05 + 0.05 * g1; }
  else if (id == 9) { glow = 1.0; base *= uTint; }
  else if (id == 10) { if (tnoise(p * 330.0) * 0.6 + g1 * 0.45 > 0.80) discard; rough = 0.55; }
  else if (id == 11) { metal = 1.0; base *= 0.80 + 0.28 * g1; base = mix(base, base * vec3(1.5, 1.0, 0.62), smoothstep(-0.60, -0.84, q.z) * 0.6); rough = 0.36 + 0.16 * g1; }
  else if (id == 12) { float we = sin(p.x * 2600.0) * sin(p.y * 2600.0); base *= 0.85 + 0.2 * g1 + 0.12 * we * fine; rough = 0.92; h = we * 0.000060 * fine; }
  else if (id == 13) { base *= 0.93 + 0.07 * g1; base = mix(base, base * 0.62, scr * 0.5); base = mix(base, vec3(0.16, 0.165, 0.17), smoothstep(0.62, 0.70, edge * (0.30 + 0.75 * g1) + (g2 - 0.5) * 0.4 * edge)); rough = 0.36 + 0.14 * g1; h = g3 * 0.000008; }
  else if (id == 15) { // painted from a sheet: the texture is the colour, vCol holds metal, roughness and strength of the relief
    base = bk * bk; float l = dot(bk, vec3(0.35, 0.45, 0.20)); ao = 0.62 + 0.38 * smoothstep(0.06, 0.34, l); cav = 1.0; metal = vCol.r * smoothstep(0.02, 0.10, dot(base, vec3(0.33))); base *= mix(1.0, 1.55, metal) * (0.93 + 0.14 * g2); rough = clamp(vCol.g + 0.16 * (0.5 - l) + 0.08 * g2, 0.08, 0.95); h = l * vCol.b * 0.0011; }
  float dirt = (1.0 - cav) * (0.45 + 0.55 * g1); if (id != 9 && id != 8) { base = mix(base, vec3(0.030, 0.025, 0.018), dirt * 0.62); rough = mix(rough, 0.88, dirt * 0.7); metal *= 1.0 - dirt * 0.7; }
  if (h != 0.0) { vec3 sx = dFdx(vWorld), sy = dFdy(vWorld), c1 = cross(sy, N), c2 = cross(N, sx); float dt = dot(sx, c1); vec3 g = sign(dt) * (dFdx(h) * c1 + dFdy(h) * c2); N = normalize(abs(dt) * N - g); }
  rough = clamp(rough * (1.0 - uWetness * 0.30), 0.05, 0.95);
  float sh = calcShadowCSM(uVMWorldPos, vec3(0.0, 1.0, 0.0), 1.5, 0.65), nv = clamp(dot(N, V), 0.0, 1.0), so = clamp(pow(nv + ao, exp2(-6.0 * rough - 1.0)) - 1.0 + ao, 0.0, 1.0);
  vec3 wn = mat3(uCamRot) * N, F0 = mix(vec3(0.04), base, metal), F = F0 + (max(vec3(1.0 - rough), F0) - F0) * pow(1.0 - nv, 5.0);
  vec3 cool = mix(uShadowTint, vec3(1.0), clamp(sh * 0.85 + 0.15, 0.0, 1.0)), amb = mix(uAmbGround, uAmbSky, wn.y * 0.5 + 0.5) * cool * ao;
  vec3 lit = amb * base * (1.0 - metal) + weaponEnv(reflect(-V, N), rough) * cool * F * so * mix(1.0, 0.62, rough) * mix(0.62, 1.0, metal)
           + evalPBR(N, V, uLightDir, base, rough, metal, uLightCol) * 0.85 * sh * smoothstep(0.12, 0.62, ao)
           + calcPointLightsPBR(vWorld, N, V, base, rough, metal) * ao;
  if (glow > 0.0) lit = base * (1.15 + 1.6 * uEmissive) * (0.55 + 0.45 * nv) * clamp(dot(uAmbSky, vec3(0.7, 1.0, 0.5)), 0.35, 1.0);   // lamps follow the exposure: never a white patch at night
  if (id == 11) { float t = clamp(uEmissive * 1.15 - 0.15, 0.0, 1.0) * smoothstep(-0.25, -0.60, q.z); lit += vec3(3.2, 0.55, 0.06) * t * t; }
  return lit;
}
