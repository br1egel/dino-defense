// Machines and supplies (generator, turret, barricade, mine, drone, relic, crates). Source: tools/gegenstaende/gear.js
// Built from bevelled parts at start. uv holds occlusion (u) and worn edges (v), aHeat is the material number.
const GM = { DARK: 1, STEEL: 2, PAINT: 3, PLASTIC: 4, RUBBER: 5, WOOD: 6, BRASS: 7, GLASS: 8, LAMP: 9, CLOTH: 12, STONE: 16, GOLD: 17, PLASMA: 18, HAZARD: 19, GLYPH: 21, CRYSTAL: 22, SCREEN: 23, BONE: 24 };
const gearProg = createProgram(
`#version 300 es
precision highp float;
in vec3 aPos, aNorm;
in vec2 aUV;
in vec3 aCol;
in float aHeat;
uniform mat4 uProj, uView, uModel;
out vec3 vWorld, vNorm, vCol, vLoc;
out vec2 vUV;
out float vDist, vMat;
void main() {
  vec4 wp = uModel * vec4(aPos, 1.0), vp = uView * wp;
  gl_Position = uProj * vp;
  vLoc = aPos; vWorld = wp.xyz; vDist = length(vp.xyz); vNorm = mat3(uModel) * aNorm; vUV = aUV; vCol = aCol; vMat = aHeat;
}`,
`#version 300 es
precision highp float;
in vec3 vWorld, vNorm, vCol, vLoc;
in vec2 vUV;
in float vDist, vMat;
out vec4 fragColor;
uniform vec3 uTint, uCamLoc;
uniform float uGlow, uScale, uFloor, uHurt;
` + GLSL_COMMON_FRAG + `
float gh(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float gn(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); i += 200.0;
  return mix(mix(mix(gh(i), gh(i + vec3(1,0,0)), f.x), mix(gh(i + vec3(0,1,0)), gh(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(gh(i + vec3(0,0,1)), gh(i + vec3(1,0,1)), f.x), mix(gh(i + vec3(0,1,1)), gh(i + vec3(1,1,1)), f.x), f.y), f.z);
}
vec3 gearEnv(vec3 R, float rough) {   // what metal mirrors: sky, a line of trees, ground
  float az = atan(R.z, R.x), k = 0.06 + rough * 0.55, line = 0.10 + 0.10 * cNoise(vec2(az * 3.0 + 20.0, 1.0)) + 0.07 * cNoise(vec2(az * 9.0 + 40.0, 4.0)) * (1.0 - rough);
  vec3 c = mix(uAmbGround * 1.25, mix(uAmbGround * 0.55, uAmbSky * 0.30, 0.4), smoothstep(-0.22 - k, -0.04 + k * 0.4, R.y));
  c = mix(c, mix(uAmbSky * 2.5, uAmbSky * 1.5, clamp(R.y * 1.4, 0.0, 1.0)), smoothstep(line - k, line + k, R.y));
  float s = max(dot(R, uLightDir), 0.0);
  return c + uLightCol * (0.05 * pow(s, 3.0) + 0.16 * pow(s, 18.0) * (1.0 - rough));
}
// carved signs: mirrored patterns in a frame, one per unit of u. x = depth of the cut, y = the sign itself without the frame
vec2 glyph(vec2 uv) {
  vec2 c = vec2(fract(uv.x), uv.y), id = vec2(floor(uv.x) + 50.0, 3.0), a = abs(c - 0.5);
  float frame = step(0.435, max(a.x, a.y)) * step(max(a.x, a.y), 0.465);
  if (max(a.x, a.y) > 0.36) return vec2(frame, 0.0);
  vec2 g = vec2(abs(c.x - 0.5) / 0.36 * 3.0, c.y * 5.0 / 0.72 - 0.97), cell = floor(g), f = fract(g);
  float on = step(0.47, cHash(id * 1.7 + cell * vec2(3.1, 5.3))), pad = step(0.10, f.x) * step(f.x, 0.90) * step(0.10, f.y) * step(f.y, 0.90);
  if (cell.x < 0.5) pad = step(0.10, f.y) * step(f.y, 0.90) * step(f.x, 0.90);
  return vec2(max(frame, on * pad), on * pad);
}
void main() {
  if (dot(vec4(vWorld, 1.0), uClipPlane) < 0.0) discard;
  vec3 N = normalize(vNorm), V = normalize(uCamPos - vWorld), q = vLoc * uScale, base = vCol, emit = vec3(0.0);
  int id = int(vMat + 0.5);
  float ao = clamp(vUV.x, 0.0, 1.0), edge = clamp(vUV.y, 0.0, 1.0), rough = 0.5, metal = 0.0, h = 0.0, dirty = 1.0;
  float near = 1.0 - smoothstep(9.0, 22.0, vDist), expo = clamp(dot(uAmbSky, vec3(0.7, 1.0, 0.5)), 0.35, 1.0);   // lamps follow the exposure: never a white patch at night
  float g1 = gn(q * 5.0), g2 = gn(q * 27.0), g3 = vDist < 22.0 ? gn(q * 120.0) : 0.5;
  float run = vDist < 30.0 && (id == 3 || id == 19 || id == 6 || id == 16 || id == 21) ? gn(vec3(q.x * 34.0, q.y * 1.7, q.z * 34.0)) : 0.5;   // rain leaves vertical streaks
  if (id == 3 || id == 19) {
    float chipIn = edge * (0.34 + 0.62 * g1) + (g2 - 0.5) * 0.55 * (0.25 + edge) + (g3 - 0.5) * 0.16 * near, chip = smoothstep(0.52, 0.56, chipIn), prim = smoothstep(0.44, 0.49, chipIn);
    float spot = smoothstep(0.80, 0.84, g2) * smoothstep(0.58, 0.72, g1), scr = near > 0.01 && g1 > 0.5 ? smoothstep(0.86, 0.95, gn(vec3(q.x * 9.0 + q.y * 7.0, q.y * 130.0 - q.x * 90.0, q.z * 40.0))) * smoothstep(0.5, 0.7, g1) * near : 0.0;
    if (id == 19) { float s = q.x + q.y + q.z * 0.6, w = max(fwidth(s) * 6.0, 0.02), t = abs(fract(s * 3.1) - 0.5) * 2.0; base = mix(vec3(0.020, 0.020, 0.021), base, smoothstep(0.5 - w, 0.5 + w, t)); }
    base *= 0.78 + 0.34 * g1 + 0.10 * (g2 - 0.5); base *= 0.86 + 0.22 * run;
    base = mix(base, base * 1.25 + 0.010, scr * 0.6);
    base = mix(base, vec3(0.075, 0.032, 0.018), max(prim, spot) * 0.85);
    vec3 bare = mix(vec3(0.24, 0.235, 0.23), vec3(0.11, 0.045, 0.018), smoothstep(0.42, 0.70, g3 * 0.5 + g1 * 0.6));
    base = mix(base, bare, chip); metal = chip * 0.75; rough = mix(0.46 + 0.16 * g1 + 0.06 * g3, 0.46, chip);
    base = mix(base, base * vec3(0.72, 0.50, 0.34), smoothstep(0.60, 0.86, run) * smoothstep(0.35, 0.7, g1) * 0.55 * step(abs(N.y), 0.8));
    h = -max(chip, spot) * 0.0011 + g3 * 0.00010;
  } else if (id == 1) {
    metal = 0.9; base *= 0.72 + 0.45 * g1 + 0.2 * (g2 - 0.5); float w = smoothstep(0.42, 0.75, edge * (0.45 + 0.75 * g1) + (g2 - 0.5) * 0.4 * edge);
    base = mix(base, vec3(0.30), w * 0.8); float ru = smoothstep(0.60, 0.80, g1 * 0.6 + g2 * 0.45) * (1.0 - w); base = mix(base, vec3(0.13, 0.052, 0.020), ru * 0.65); metal *= 1.0 - ru * 0.8; rough = 0.42 + 0.16 * g1 - 0.10 * w + ru * 0.3; h = g3 * 0.00025;
  } else if (id == 2) {
    metal = 1.0; float br = gn(vec3(q.x * 8.0, q.y * 260.0, q.z * 8.0)); base *= 0.74 + 0.22 * g1 + 0.14 * br * near; base = mix(base, vec3(0.55), smoothstep(0.4, 0.9, edge) * 0.4); rough = 0.25 + 0.20 * g1 + 0.08 * g2;
  } else if (id == 4) { base *= 0.84 + 0.24 * g1; base = mix(base, base * 1.45 + 0.010, smoothstep(0.35, 0.8, edge * (0.5 + 0.7 * g1)) * 0.55); rough = 0.50 + 0.14 * g1; h = g3 * 0.00018; }
  else if (id == 5) { base *= 0.75 + 0.45 * g1; base = mix(base, vec3(0.10, 0.085, 0.065), smoothstep(0.55, 0.85, g1) * 0.35); rough = 0.86; h = g3 * 0.0003; }
  else if (id == 6) {
    vec3 fl = abs(cross(dFdx(q), dFdy(q))), w = fl.x > fl.y && fl.x > fl.z ? q.zyx : q;   // boards on the short sides run across
    float gr = gn(vec3(w.x * 5.0 + 3.0 * gn(q * 3.0), w.y * 70.0, w.z * 70.0)), kn = smoothstep(0.80, 0.90, gn(vec3(w.x * 6.0, w.y * 11.0, w.z * 11.0)));
    base *= 0.52 + 0.72 * gr + 0.25 * (g1 - 0.5); base = mix(base, base * 0.35, kn); base = mix(base, vec3(0.24, 0.19, 0.135), smoothstep(0.35, 0.8, edge * (0.4 + 0.8 * g2)) * 0.65); base *= 0.75 + 0.4 * run; rough = 0.78; h = gr * 0.0011;
  } else if (id == 7) { metal = 1.0; base *= 0.70 + 0.36 * g1; base = mix(base * vec3(0.55, 0.52, 0.46), base, smoothstep(0.05, 0.6, ao)); base = mix(base, base * 1.35, edge * 0.5); rough = 0.24 + 0.20 * g1; dirty = 0.45; ao = 0.35 + 0.65 * ao; }
  else if (id == 8) { rough = 0.05 + 0.10 * smoothstep(0.55, 0.9, g1); dirty = 0.25; }
  else if (id == 12) { float we = sin(q.x * 620.0 + q.y * 200.0) * sin(q.y * 620.0) * near; base *= 0.78 + 0.34 * g1 + 0.12 * we; base = mix(base, base * 0.6, smoothstep(0.6, 0.85, g2) * 0.5); rough = 0.93; h = (we * 0.3 + g2 * 5.0) * 0.0006; }
  else if (id == 16 || id == 21) {
    float cut = 0.0, sign = 0.0; vec3 hue = vec3(0.0);
    if (id == 21) { vec2 gl = glyph(vCol.xy); cut = gl.x; sign = gl.y; hue = vCol.z > 1.5 ? vec3(1.0, 0.36, 0.10) : (vCol.z > 0.5 ? vec3(1.0, 0.62, 0.16) : vec3(0.10, 0.80, 0.72)); base = vec3(0.17, 0.168, 0.125); }
    float cr = abs(gn(q * 3.3 + 9.0) - 0.5) * 2.0, crack = 1.0 - smoothstep(0.015, 0.05, cr);
    base *= 0.55 + 0.55 * g1 + 0.30 * g2; base *= 0.84 + 0.30 * run; base = mix(base, base * 1.35, edge * 0.35 * g2); base *= 1.0 - 0.5 * crack; base *= 1.0 - 0.62 * cut;
    float li = smoothstep(0.62, 0.72, gn(q * 9.0 + 30.0)) * near; base = mix(base, vec3(0.33, 0.34, 0.26), li * 0.45);
    float mo = smoothstep(0.50, 0.72, g1 * 0.7 + N.y * 0.30 + (1.0 - ao) * 0.35 + (g2 - 0.5) * 0.4); base = mix(base, vec3(0.055, 0.085, 0.022) * (0.6 + 0.9 * g2), mo * 0.85);
    rough = 0.88; h = g2 * 0.0060 + g3 * 0.0018 + mo * g3 * 0.004 - cut * 0.012 - crack * 0.006;
    if (sign > 0.5) emit = hue * uGlow * expo * (0.30 + 0.70 * smoothstep(0.25, 0.75, gn(vec3(vCol.x * 0.8, uTime * 0.35, 2.0)))) * (1.0 - mo * 0.9) * (0.55 + 0.45 * g2);
  }
  else if (id == 17) { metal = 1.0; base *= 0.66 + 0.40 * g1; float pa = smoothstep(0.50, 0.75, (1.0 - ao) * 0.8 + g1 * 0.45); base = mix(base, vec3(0.12, 0.09, 0.03), pa * 0.7); metal -= pa * 0.5; base = mix(base, base * 1.3, edge * 0.5); rough = 0.24 + 0.24 * g1 + pa * 0.25; h = g2 * 0.0010; }
  else if (id == 24) { base *= 0.62 + 0.42 * g1 + 0.24 * gn(vec3(q.x * 12.0, q.y * 40.0, q.z * 12.0)); float mo = smoothstep(0.62, 0.82, g1 * 0.6 + g2 * 0.3 + (1.0 - ao) * 0.4); base = mix(base, vec3(0.09, 0.10, 0.035), mo * 0.7); rough = 0.74; h = g2 * 0.004 + g3 * 0.0012; }
  else if (id == 18) {   // glass tube around the local y axis with a discharge inside
    vec3 ro = vLoc, rd = normalize(vLoc - uCamLoc); float a = max(dot(rd.xz, rd.xz), 0.0004), R2 = dot(ro.xz, ro.xz), b = dot(ro.xz, rd.xz), T = min(-2.0 * b / a, 3.0);
    vec3 acc = vec3(0.0); float j = cHash(gl_FragCoord.xy);
    for (int i = 0; i < 5; i++) {
      vec3 p = ro + rd * T * (float(i) + 0.3 + 0.4 * j) / 5.0; float r = length(p.xz) / sqrt(R2), t = uTime * 1.7, an = atan(p.z, p.x);
      vec2 wob = vec2(gn(vec3(p.y * 2.1, t, 1.0)), gn(vec3(p.y * 2.1, t, 7.0))) - 0.5;
      float core = exp(-pow(length(p.xz / sqrt(R2) - wob * 0.55) * 4.6, 2.0));
      float arc = pow(1.0 - abs(gn(vec3(an * 1.6 + p.y * 1.3, p.y * 2.6 - t * 1.4, r * 3.0 + t * 0.3)) - 0.5) * 2.0, 22.0) * (1.0 - smoothstep(0.55, 0.98, r));
      float mist = gn(vec3(p.x * 5.0, p.y * 3.0 - t, p.z * 5.0)) * (1.0 - r);
      acc += core * vec3(0.55, 1.15, 1.25) * 1.5 + arc * vec3(0.12, 0.85, 1.10) * 1.8 + mist * vec3(0.01, 0.16, 0.22);
    }
    emit = acc * max(T, 0.0) / 5.0 * uGlow * (0.45 + 0.55 * expo) * 1.55; base = vec3(0.006, 0.020, 0.024); rough = 0.06; dirty = 0.35;
  }
  else if (id == 22) {   // cut crystal: veins inside that shift against the surface
    vec3 rd = refract(-V, N, 0.72), p = q + rd * 0.10, p2 = q + rd * 0.28; float v1 = pow(1.0 - abs(gn(p * 4.2) - 0.5) * 2.0, 9.0), v2 = pow(1.0 - abs(gn(p2 * 3.1 + 5.0) - 0.5) * 2.0, 7.0), f = pow(1.0 - max(dot(N, V), 0.0), 2.5);
    float pu = 0.75 + 0.25 * sin(uTime * 2.1 + q.y * 2.0);
    float fc = 0.35 + 0.65 * pow(abs(dot(N, normalize(vec3(0.4, 0.55, 0.73)))), 1.6);
    emit = (vCol * (0.05 + 0.34 * pow(gn(p2 * 2.0), 2.0) + 0.30 * f) * fc + (vCol + 0.15) * (v1 * 0.34 + v2 * 0.30) * pu * fc + (vCol + 0.30) * pow(edge, 6.0) * 0.30) * uGlow * (0.30 + 0.70 * expo); base = vCol * 0.12; rough = 0.08; dirty = 0.0;
  }
  else if (id == 23) { vec2 p = fract(vec2(q.x + q.z, q.y) * 16.0), c = floor(vec2(q.x + q.z, q.y) * 16.0); float ln = step(0.25, p.y) * step(p.y, 0.62) * step(p.x, 0.95) * step(0.35, cHash(c + floor(uTime * 0.7 + c.y))); emit = vCol * (0.10 + 0.85 * ln) * uGlow * expo; base = vec3(0.01); rough = 0.12; dirty = 0.4; }
  else if (id == 9) { emit = vCol * uGlow * 1.7 * expo * (0.45 + 0.55 * max(dot(N, V), 0.0)); base = vCol * 0.25; rough = 0.2; dirty = 0.2; }

  // earth thrown up by rain near the ground, dust and grease where parts meet
  float cav = (1.0 - ao) * (0.45 + 0.75 * g1), low = (1.0 - smoothstep(0.0, 0.42, vLoc.y - uFloor + (g1 - 0.5) * 0.35)) * (0.55 + 0.6 * g2);
  float mud = clamp(max(cav * 0.75, low * 0.85) * dirty, 0.0, 0.92); base = mix(base, vec3(0.060, 0.044, 0.028) * (0.7 + 0.6 * g2), mud); rough = mix(rough, 0.92, mud); metal *= 1.0 - mud;
  base *= uTint; rough = clamp(rough * (1.0 - uWetness * 0.40), 0.05, 0.96); base *= 1.0 - uWetness * 0.22 * (1.0 - metal);
  if (h != 0.0 && vDist < 26.0) { vec3 sx = dFdx(vWorld), sy = dFdy(vWorld), c1 = cross(sy, N), c2 = cross(N, sx); float dt = dot(sx, c1); vec3 g = sign(dt) * (dFdx(h) * c1 + dFdy(h) * c2) * (1.0 - smoothstep(12.0, 26.0, vDist)); N = normalize(abs(dt) * N - g); }

  float ndl = max(dot(N, uLightDir), 0.0), nv = clamp(dot(N, V), 0.0, 1.0);
  vec2 shInfo = calcShadowCSMInfo(vWorld, normalize(vNorm), vDist, ndl); float sh = shInfo.x;
  if (uDebugShadow > 0.5) { fragColor = vec4(evalDebugShadow(shInfo, ndl, vDist), 1.0); return; }
  float so = clamp(pow(nv + ao, exp2(-6.0 * rough - 1.0)) - 1.0 + ao, 0.0, 1.0);
  vec3 F0 = mix(vec3(0.04), base, metal), F = F0 + (max(vec3(1.0 - rough), F0) - F0) * pow(1.0 - nv, 5.0);
  vec3 cool = mix(uShadowTint, vec3(1.0), clamp(sh * 0.85 + 0.15, 0.0, 1.0)); float he = N.y * 0.5 + 0.5;
  vec3 lit = mix(uAmbGround, uAmbSky, he * he * 0.35 + he * 0.65) * cool * ao * base * (1.0 - metal)
           + gearEnv(reflect(-V, N), rough) * cool * F * so * mix(1.0, 0.62, rough) * mix(0.62, 1.0, metal)
           + evalPBR(N, V, uLightDir, base, rough, metal, uLightCol) * sh * smoothstep(0.05, 0.55, ao)
           + calcPointLightsPBR(vWorld, N, V, base, rough, metal) * ao
           + calcLampsPBR(vWorld, N, V, base, rough, metal, 0.0) * mix(0.35, 1.0, ao)
           + emit;
  lit = mix(lit, vec3(0.85, 0.12, 0.05) * expo, uHurt * 0.45);
  fragColor = vec4(applyAtmosFog(lit, vWorld, vDist), 1.0);
}`, ["aPos", "aNorm", "aUV", "aCol", "aHeat"]);
const gwU = getLocs(gearProg, ["uProj","uView","uModel","uTint","uCamLoc","uGlow","uScale","uFloor","uHurt", ...COMMON_UNIFS]);

// Parts kit. fine = false leaves out bolts and inner edge rings: used for shadows, reflections and from afar
function gearKit(fine) {
  const out = [], V3 = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]], nrm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0]/l, a[1]/l, a[2]/l]; };
  let T = [1,0,0, 0,1,0, 0,0,1, 0,0,0];
  const P = p => [T[0]*p[0]+T[3]*p[1]+T[6]*p[2]+T[9], T[1]*p[0]+T[4]*p[1]+T[7]*p[2]+T[10], T[2]*p[0]+T[5]*p[1]+T[8]*p[2]+T[11]];
  const D = p => [T[0]*p[0]+T[3]*p[1]+T[6]*p[2], T[1]*p[0]+T[4]*p[1]+T[7]*p[2], T[2]*p[0]+T[5]*p[1]+T[8]*p[2]];
  const K = {
    fine, out,
    // turn (x, then y, then z axis, degrees) and move everything built inside fn
    at(p, r, fn) {
      const o = T, d = Math.PI / 180, [a, b, c] = (r || [0,0,0]).map(v => v * d), ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
      const m = [cb*cc, sc*ca + cc*sb*sa, sc*sa - cc*sb*ca, -cb*sc, cc*ca - sc*sb*sa, cc*sa + sc*sb*ca, sb, -cb*sa, cb*ca], q = P(p);
      T = [...D(m.slice(0, 3)), ...D(m.slice(3, 6)), ...D(m.slice(6, 9)), ...q]; fn(); T = o;
    },
    ring(n, fn, off) { for (let i = 0; i < n; i++) K.at([0,0,0], [0, i / n * 360 + (off || 0), 0], () => fn(i)); },
    tri(a, na, wa, b, nb, wb, c, nc, wc, col, m, cb, cc) {
      const g = V3([b[0]-a[0], b[1]-a[1], b[2]-a[2]], [c[0]-a[0], c[1]-a[1], c[2]-a[2]]), s = [na[0]+nb[0]+nc[0], na[1]+nb[1]+nc[1], na[2]+nb[2]+nc[2]];
      if (g[0]*g[0]+g[1]*g[1]+g[2]*g[2] < 1e-16) return;
      const v = (p, n, w, k) => { const q = P(p), e = D(n); out.push(q[0], q[1], q[2], e[0], e[1], e[2], 1, w, k[0], k[1], k[2], m); };
      v(a, na, wa, col); if (g[0]*s[0]+g[1]*s[1]+g[2]*s[2] < 0) { v(c, nc, wc, cc || col); v(b, nb, wb, cb || col); } else { v(b, nb, wb, cb || col); v(c, nc, wc, cc || col); }
    },
    quad(a, na, wa, b, nb, wb, c, nc, wc, d, nd, wd, col, m) { K.tri(a, na, wa, b, nb, wb, c, nc, wc, col, m); K.tri(a, na, wa, c, nc, wc, d, nd, wd, col, m); },
    // bevelled box, edges rounded by their normals
    box(cx, cy, cz, hx, hy, hz, r, col, m) {
      const H = [hx, hy, hz], C = [cx, cy, cz]; r = fine ? Math.min(r, hx * 0.49, hy * 0.49, hz * 0.49) : 0; const ed = 0.8, mk = (ax, s, u, a, w, b, k) => { const p = [0,0,0]; p[ax] = s * (H[ax] - (k ? 0 : 0)); p[u] = a; p[w] = b; return [p[0]+C[0], p[1]+C[1], p[2]+C[2]]; };
      for (let ax = 0; ax < 3; ax++) { const u = (ax + 1) % 3, w = (ax + 2) % 3, a = H[u] - r, b = H[w] - r, i = Math.min(0.05, a * 0.45, b * 0.45);
        for (const s of [-1, 1]) { const n = [0,0,0]; n[ax] = s; const q = (x, y) => mk(ax, s, u, x, w, y), o = [q(-a,-b), q(a,-b), q(a,b), q(-a,b)];
          if (fine && i > 0.015) { const e = [q(-a+i,-b+i), q(a-i,-b+i), q(a-i,b-i), q(-a+i,b-i)]; K.quad(e[0],n,0,e[1],n,0,e[2],n,0,e[3],n,0,col,m); for (let j = 0; j < 4; j++) { const k = (j+1)&3; K.quad(o[j],n,ed,o[k],n,ed,e[k],n,0,e[j],n,0,col,m); } }
          else K.quad(o[0],n,0.35,o[1],n,0.35,o[2],n,0.35,o[3],n,0.35,col,m);
          for (const t of [-1, 1]) { const n2 = [0,0,0]; n2[u] = t; const y = v => { const p = [0,0,0]; p[ax] = s*(H[ax]-r); p[u] = t*H[u]; p[w] = v; return [p[0]+C[0], p[1]+C[1], p[2]+C[2]]; }; K.quad(q(t*a,-b),n,1,q(t*a,b),n,1,y(b),n2,1,y(-b),n2,1,col,m); }
          if (ax === 0 && fine) for (const t of [-1, 1]) for (const z of [-1, 1]) K.tri([C[0]+s*hx, C[1]+t*(hy-r), C[2]+z*(hz-r)], [s,0,0], 1, [C[0]+s*(hx-r), C[1]+t*hy, C[2]+z*(hz-r)], [0,t,0], 1, [C[0]+s*(hx-r), C[1]+t*(hy-r), C[2]+z*hz], [0,0,z], 1, col, m);
        } }
    },
    // outline in x and y (any turn), pulled from z0 to z1, with bevel r
    poly(pts, z0, z1, r, col, m) {
      if (!fine) r = 0;
      let A = 0; const n = pts.length; for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i+1)%n]; A += p[0]*q[1] - q[0]*p[1]; } if (A < 0) pts = pts.slice().reverse();
      const en = pts.map((p, i) => { const q = pts[(i+1)%n], l = Math.hypot(q[0]-p[0], q[1]-p[1]) || 1; return [(q[1]-p[1])/l, -(q[0]-p[0])/l]; });
      const ins = d => pts.map((p, i) => { const a = en[(i+n-1)%n], b = en[i], k = d / Math.max(0.35, 1 + a[0]*b[0] + a[1]*b[1]); return [p[0]-(a[0]+b[0])*k, p[1]-(a[1]+b[1])*k]; });
      const I = ins(r), J = fine ? ins(r + 0.035) : I, c = [0, 1].map(k => J.reduce((s, p) => s + p[k], 0) / n), Q = (p, z) => [p[0], p[1], z];
      for (const [z, s] of [[z0, -1], [z1, 1]]) { const f = [0,0,s], zb = z - s * r;
        for (let i = 0; i < n; i++) { const k = (i+1)%n, e = [en[i][0], en[i][1], 0]; K.tri(Q(c,z),f,0,Q(J[i],z),f,fine?0:0.35,Q(J[k],z),f,fine?0:0.35,col,m); if (fine) K.quad(Q(I[i],z),f,0.8,Q(I[k],z),f,0.8,Q(J[k],z),f,0,Q(J[i],z),f,0,col,m); K.quad(Q(I[i],z),f,1,Q(I[k],z),f,1,Q(pts[k],zb),e,1,Q(pts[i],zb),e,1,col,m); } }
      for (let i = 0; i < n; i++) { const k = (i+1)%n, e = [en[i][0], en[i][1], 0], za = z0 + r, zb = z1 - r, g = Math.min(0.05, (zb - za) * 0.4), L = fine && zb - za > 0.05 ? [[za,0.8],[za+g,0.1],[zb-g,0.1],[zb,0.8]] : [[za,0.5],[zb,0.5]]; for (let j = 0; j < L.length - 1; j++) K.quad(Q(pts[i],L[j][0]),e,L[j][1],Q(pts[k],L[j][0]),e,L[j][1],Q(pts[k],L[j+1][0]),e,L[j+1][1],Q(pts[i],L[j+1][0]),e,L[j+1][1],col,m); }
    },
    // turned part around y: prof = [[radius, y, colour?, material?], ...]; corners above 35 degrees stay sharp
    lathe(prof, seg, col, m, arc) {
      const S = [], n = prof.length; seg = fine ? (isMobile && seg > 12 ? Math.round(seg * 0.7) : seg) : Math.max(6, Math.round(seg * 0.45));
      for (let i = 0; i < n - 1; i++) { const a = prof[i], b = prof[i+1], l = Math.hypot(b[0]-a[0], b[1]-a[1]); S.push(l < 1e-6 ? null : { a, b, l, n: [(b[1]-a[1])/l, -(b[0]-a[0])/l] }); }
      const N2 = (i, j) => { const s = S[i], t = S[j]; if (!t || !s) return [s.n, 0]; const d = s.n[0]*t.n[0] + s.n[1]*t.n[1]; if (d < 0.82) return [s.n, 1]; const x = s.n[0]+t.n[0], y = s.n[1]+t.n[1], q = Math.hypot(x, y) || 1; return [[x/q, y/q], 0]; };
      S.forEach((s, i) => { if (!s) return; const c = s.b[2] || col, mt = s.b[3] || m, [n0, w0] = i ? N2(i, i-1) : [s.n, 0.4], [n1, w1] = i < S.length - 1 ? N2(i, i+1) : [s.n, 0.4];
        const g = 0.04 / s.l, L = [[0, n0, w0*0.9]]; if (fine && s.l > 0.12 && (w0 || w1)) L.push([g, n0, 0], [1-g, n1, 0]); L.push([1, n1, w1*0.9]);
        for (let k = 0; k < L.length - 1; k++) for (let j = 0; j < seg; j++) {
          const F = (arc || 1) * 6.283185 / seg, A = j * F, B = (j+1) * F, q = ([t, e, w], an) => { const r = s.a[0]+(s.b[0]-s.a[0])*t; return [[Math.cos(an)*r, s.a[1]+(s.b[1]-s.a[1])*t, Math.sin(an)*r], [Math.cos(an)*e[0], e[1], Math.sin(an)*e[0]], w]; };
          K.quad(...q(L[k], A), ...q(L[k], B), ...q(L[k+1], B), ...q(L[k+1], A), c, mt);
        } });
    },
    cyl(r, y0, y1, seg, col, m, b) { b = b === undefined ? Math.min(0.012, r * 0.2) : b; K.lathe([[0, y0], [r-b, y0], [r, y0+b], [r, y1-b], [r-b, y1], [0, y1]], seg, col, m); },
    // bent pipe or cable through points
    pipe(pts, r, seg, col, m, sub) {
      const Q = []; sub = fine ? sub || 5 : Math.min(sub || 5, 2); const n = pts.length; seg = fine ? seg : Math.max(4, seg >> 1);
      if (n === 2) Q.push(...pts); else for (let i = 0; i < n - 1; i++) for (let k = 0; k < sub + (i === n - 2 ? 1 : 0); k++) { const t = k / sub, p = [Math.max(0, i-1), i, i+1, Math.min(n-1, i+2)].map(j => pts[j]); Q.push([0,1,2].map(a => 0.5*(2*p[1][a] + (p[2][a]-p[0][a])*t + (2*p[0][a]-5*p[1][a]+4*p[2][a]-p[3][a])*t*t + (3*p[1][a]-p[0][a]-3*p[2][a]+p[3][a])*t*t*t))); }
      let b = null; const R = Q.map((p, i) => { const a = Q[Math.max(0, i-1)], c = Q[Math.min(Q.length-1, i+1)], t = nrm([c[0]-a[0], c[1]-a[1], c[2]-a[2]]); if (!b) b = nrm(V3(t, Math.abs(t[1]) > 0.9 ? [1,0,0] : [0,1,0])); const d = b[0]*t[0]+b[1]*t[1]+b[2]*t[2]; b = nrm([b[0]-t[0]*d, b[1]-t[1]*d, b[2]-t[2]*d]); const c2 = V3(t, b), rr = typeof r === "function" ? r(i / (Q.length - 1)) : r;
        return Array.from({ length: seg + 1 }, (_, j) => { const an = j / seg * 6.283185, e = [0,1,2].map(k => b[k]*Math.cos(an) + c2[k]*Math.sin(an)); return [[p[0]+e[0]*rr, p[1]+e[1]*rr, p[2]+e[2]*rr], e]; }); });
      for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < seg; j++) K.quad(...R[i][j], 0.15, ...R[i][j+1], 0.15, ...R[i+1][j+1], 0.15, ...R[i+1][j], 0.15, col, m);
      for (const [i, s] of [[0, -1], [R.length - 1, 1]]) { const p = Q[i], o = Q[i ? i - 1 : 1], e = nrm([p[0]-o[0], p[1]-o[1], p[2]-o[2]]); for (let j = 0; j < seg; j++) K.tri(p, e, 0, R[i][j][0], e, 0.5, R[i][j+1][0], e, 0.5, col, m); }
    },
    bolt(x, y, z, n, r, col, m) { if (!fine) return; const a = Math.abs(n[1]) > 0.9 ? [n[1] > 0 ? 0 : 180, 0, 0] : n[2] ? [n[2] > 0 ? 90 : -90, 0, 0] : [0, 0, n[0] > 0 ? -90 : 90]; K.at([x,y,z], a, () => { K.lathe([[r*1.15, 0], [r*1.1, r*0.7], [r*0.85, r*0.9], [0, r*0.9]], 6, col || [0.20,0.20,0.205], m || GM.STEEL); }); },
    blob(cx, cy, cz, rx, ry, rz, a, b, col, m, f) { const pt = (i, j) => { const t = i / a * Math.PI, p = (j % b) / b * 6.283185, n = [Math.sin(t)*Math.cos(p), Math.cos(t), Math.sin(t)*Math.sin(p)], k = f ? f(...n) : 1; return [[cx+n[0]*rx*k, cy+n[1]*ry*k, cz+n[2]*rz*k], nrm([n[0]/rx, n[1]/ry, n[2]/rz]), 0.2]; }; if (!fine) { a = Math.ceil(a * 0.6); b = Math.ceil(b * 0.6); } for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) K.quad(...pt(i,j), ...pt(i,j+1), ...pt(i+1,j+1), ...pt(i+1,j), col, m); }
  };
  return K;
}

// Occlusion per vertex: the part is filled into a grid, short rays look for something in the way
function gearBake(d, ground) {
  const n = d.length / 12, lo = [1e9,1e9,1e9], hi = [-1e9,-1e9,-1e9]; for (let i = 0; i < d.length; i += 12) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], d[i+k]); hi[k] = Math.max(hi[k], d[i+k]); }
  const c = Math.max(hi[0]-lo[0], hi[1]-lo[1], hi[2]-lo[2]) / 52, W = [0,1,2].map(k => Math.ceil((hi[k]-lo[k]) / c) + 3), G = new Uint8Array(W[0]*W[1]*W[2]), O = lo.map(v => v - c);
  for (let t = 0; t < d.length; t += 36) { const a = t, b = t + 12, e = t + 24, l = Math.max(Math.hypot(d[a]-d[b], d[a+1]-d[b+1], d[a+2]-d[b+2]), Math.hypot(d[a]-d[e], d[a+1]-d[e+1], d[a+2]-d[e+2])), m = Math.min(70, Math.ceil(l / c * 1.2) + 1);
    for (let i = 0; i <= m; i++) for (let j = 0; j <= m - i; j++) { const u = i / m, v = j / m, w = 1 - u - v; const x = (d[a]*w+d[b]*u+d[e]*v-O[0])/c|0, y = (d[a+1]*w+d[b+1]*u+d[e+1]*v-O[1])/c|0, z = (d[a+2]*w+d[b+2]*u+d[e+2]*v-O[2])/c|0; G[x + W[0]*(y + W[1]*z)] = 1; } }
  const rays = Array.from({ length: 14 }, (_, i) => { const y = 1 - (i + 0.5) / 14 * 2, r = Math.sqrt(1 - y*y), a = i * 2.39996; return [Math.cos(a)*r, y, Math.sin(a)*r]; }), seen = new Map();
  for (let i = 0; i < n; i++) { const o = i * 12, key = ((Math.round((d[o]-lo[0])*300) * 2048 + Math.round((d[o+1]-lo[1])*300)) * 2048 + Math.round((d[o+2]-lo[2])*300)) * 343 + (Math.round(d[o+3]*3)+3) * 49 + (Math.round(d[o+4]*3)+3) * 7 + Math.round(d[o+5]*3)+3; let s = seen.get(key);
    if (s === undefined) { let occ = 0; for (const r of rays) { let x = d[o+3]*1.15+r[0], y = d[o+4]*1.15+r[1], z = d[o+5]*1.15+r[2]; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
        for (let k = 0; k < 11; k++) { const f = 1.0 + k * 0.95, px = (d[o]-O[0])/c + d[o+3]*0.95 + x*f, py = (d[o+1]-O[1])/c + d[o+4]*0.95 + y*f, pz = (d[o+2]-O[2])/c + d[o+5]*0.95 + z*f; if (ground && d[o+1] + (y*f)*c < lo[1]) { occ += 0.55; break; } if (px < 0 || py < 0 || pz < 0 || px >= W[0] || py >= W[1] || pz >= W[2]) break; if (G[(px|0) + W[0]*((py|0) + W[1]*(pz|0))]) { occ += 1 - k / 14; break; } } }
      s = Math.pow(Math.max(0.06, 1 - occ / 14 * 1.12), 1.15); seen.set(key, s); }
    d[o+6] = s; }
}
//@MODELS@
// Meshes are made when first needed: [full, light]
const gearMesh = {}, gearUp = (K, ground, plain) => { const a = new Float32Array(K.out); if (K.fine && !plain) gearBake(a, ground); else for (let i = 6; i < a.length; i += 12) a[i] = 0.85; const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); return { buf, count: a.length / 12, stride: 48, withPart: true }; };
function gear(name, light) { const m = gearMesh[name] || (gearMesh[name] = []), i = light ? 1 : 0; if (!m[i]) { const K = gearKit(!light); GEAR[name][0](K); m[i] = gearUp(K, GEAR[name][1]); } return m[i]; }
const GEAR_FAR = () => CFG.quality === "low" ? 9 : (isMobile || CFG.quality === "med" ? 15 : 26);
const GEAR_BIG = { generator: 1.6, altar: 1.6, temple: 9 }, gearSkel = [];   // skeletons: [x, z, y] of each one lying in this mission
let gearCam = [0, 0, 0], gearLight = false;
function gearBegin(pMat, vMat, camX, camY, camZ, useShadows, clipPlane, isRefl) {
  gl.useProgram(gearProg); setAttribMask(0b11111); gl.uniformMatrix4fv(gwU.uProj, false, pMat); gl.uniformMatrix4fv(gwU.uView, false, vMat); setCommonLightUniforms(gwU, camX, camY, camZ, useShadows, clipPlane);
  gl.uniform3f(gwU.uTint, 1, 1, 1); gl.uniform1f(gwU.uScale, 1); gl.uniform1f(gwU.uHurt, 0); gearCam = [camX, camY, camZ]; gearLight = isRefl;
}
function tiltTo(m, n) { const k = 1 / (1 + n[1]); for (let c = 0; c < 9; c += 4) { const x = m[c], y = m[c+1], z = m[c+2], d = x*n[0] + z*n[2]; m[c] = x + n[0]*y - n[0]*d*k; m[c+1] = n[1]*y - d; m[c+2] = z + n[2]*y - n[2]*d*k; } }   // leans a standing matrix so that its y axis points along n
function gearDraw(name, x, y, z, yaw, scale, glow, floor, hurt, up) {
  M4.trsY(modelM, x, y, z, yaw, scale, scale, scale); if (up) tiltTo(modelM, up); gl.uniformMatrix4fv(gwU.uModel, false, modelM); gl.uniform1f(gwU.uGlow, glow); gl.uniform1f(gwU.uFloor, floor === undefined ? 0 : floor); gl.uniform1f(gwU.uHurt, hurt || 0); gl.uniform1f(gwU.uScale, scale);
  const dx = gearCam[0] - x, dy = gearCam[1] - y, dz = gearCam[2] - z; if (name === "generator") gl.uniform3f(gwU.uCamLoc, dx, dy, dz);
  const m = gear(name, gearLight || Math.hypot(dx, dy, dz) > GEAR_FAR() * (GEAR_BIG[name] || 1)); bindMesh(m); gl.drawArrays(gl.TRIANGLES, 0, m.count);
}
function gearShadow(name, x, y, z, yaw, s, up) { if (Math.hypot(x - player.x, z - player.z) > 95) return; const m = gear(name, true); M4.trsY(modelM, x, y, z, yaw, s, s, s); if (up) tiltTo(modelM, up); gl.uniformMatrix4fv(shWU.uModel, false, modelM); gl.bindBuffer(gl.ARRAY_BUFFER, m.buf); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, m.stride, 0); gl.drawArrays(gl.TRIANGLES, 0, m.count); }
// Temple signs and skeletons belong to the ground of the running mission
function gearLand(name, make, bake) { const old = gearMesh[name]; if (old) for (const m of old) gl.deleteBuffer(m.buf); gearMesh[name] = [true, false].map(f => { const K = gearKit(f); make(K); return gearUp(K, false, !bake); }); }
// Everything a mission can show is built while it loads, not in the middle of a fight
function gearWarm(mission) { for (const n of ["HP", "AMMO", "NUKE", "turretBase", "turretHead", "barricade", "mine", ...(mission === 0 ? ["CACHE"] : mission === 1 ? ["altar", "relic"] : mission === 2 ? ["generator"] : [])]) { gear(n); gear(n, true); } }
