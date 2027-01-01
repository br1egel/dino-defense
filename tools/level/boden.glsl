    if (uSurf > 0.5 && (uSurf < 3.5 || uSurf > 4.5)) {
      // Ground of missions 7 to 11: the colour comes from the vertices, the grain from the brightness of the same pictures as elsewhere
      const vec3 LU = vec3(0.30, 0.60, 0.10); vec2 p = vWorld.xz, q = mat2(0.79, 0.61, -0.61, 0.79) * p; float nearK = 1.0 - smoothstep(14.0, 60.0, vDist);
      vec3 c1 = texture(uDetailTex, vWorld.zy * 0.11).rgb * tw.x + texture(uDetailTex, p * 0.11).rgb * tw.y + texture(uDetailTex, vWorld.xy * 0.11).rgb * tw.z, c2 = texture(uDetailTex, vWorld.zy * 0.031).rgb * tw.x + texture(uDetailTex, p * 0.031).rgb * tw.y + texture(uDetailTex, vWorld.xy * 0.031).rgb * tw.z;
      float rk = clamp(dot(c1 * 0.6 + c2 * 0.4, LU) / max(dot(texture(uDetailTex, p * 0.01, 9.0).rgb, LU), 0.02), 0.25, 1.9), sd = clamp(dot(texture(uSandTex, p * 0.30).rgb * 0.6 + texture(uSandTex, q * 0.13).rgb * 0.4, LU) / max(dot(texture(uSandTex, p * 0.01, 9.0).rgb, LU), 0.02), 0.4, 1.7);
      float st = smoothstep(0.10, 0.26, 1.0 - N.y + (micro1 - 0.5) * 0.09); vec3 bump = vec3(0.0);
      if (uSurf < 1.5) {
        float dr = tnoise(q * vec2(0.42, 1.9)), d2 = tnoise(q * vec2(0.42, 1.9) + vec2(0.0, 0.28)); bump.xz = vec2(0.61, 0.79) * (dr - d2) * 0.55 * nearK * (1.0 - st);
        vec3 snow = vCol * (0.88 + 0.16 * dr) * mix(1.0, sd, 0.10); float lodge = smoothstep(0.60, 0.78, tnoise(vec2(p.x + p.y, vWorld.y * 2.6) * 0.55) * 0.7 + N.y * 0.45);
        base = mix(snow, mix(vCol * rk, vec3(0.70, 0.76, 0.84), lodge * 0.85), st); rough = mix(0.66, 0.86, st);
        float sp = thash(floor(p * 30.0)); glowAdd = uLightCol * 0.5 * step(0.985, fract(sp * 7.0 + dot(V, vec3(3.1, 2.3, 4.7)))) * step(0.6, sp) * (1.0 - smoothstep(4.0, 16.0, vDist)) * (1.0 - st);
        float ice = (1.0 - smoothstep(uLvA.z - 4.0, uLvA.z - 1.0, distance(p, uLvA.xy) + (tnoise(p * 0.35) - 0.5) * 4.0)) * (1.0 - smoothstep(0.10, 0.30, abs(vWorld.y - uLvA.w)));
        if (ice > 0.0) {
          float wob = tnoise(p * 1.7) * 0.5, k1 = 1.0 - smoothstep(0.0, 0.022, abs(tnoise(p * 0.30 + wob * 0.35) - 0.5)), k2 = 1.0 - smoothstep(0.0, 0.03, abs(tnoise(p * 0.85 + 13.0 + wob * 0.3) - 0.5)), dust = smoothstep(0.52, 0.74, tnoise(p * 0.17 + 9.0) * 0.8 + dr * 0.2);
          vec3 ic = mix(vec3(0.035, 0.12, 0.17), vec3(0.13, 0.30, 0.38), tnoise(p * 0.22) * 0.7 + 0.3 * wob); ic = mix(ic, vec3(0.55, 0.70, 0.78), clamp(k1 * 0.75 + k2 * 0.30, 0.0, 1.0)); ic = mix(ic, snow, dust * 0.85);
          base = mix(base, ic, ice); rough = mix(rough, mix(0.13, 0.62, dust), ice); bump *= 1.0 - ice; glowAdd *= 1.0 - ice;
        }
      } else if (uSurf < 2.5) {
        float wv = tnoise(p * 0.16) * 2.4, bd = tnoise(vec2(vWorld.y * 2.3 + wv, 3.0)), b2 = tnoise(vec2(vWorld.y * 7.5 + wv * 2.0, 8.0)), streak = tnoise(vec2(p.x - p.y, vWorld.y * 0.12) * 0.9);
        vec3 wall = vCol * (0.45 + 0.62 * rk) * (0.66 + 0.46 * bd + 0.18 * b2) * mix(1.0, 0.55, smoothstep(0.62, 0.85, streak) * 0.7); bump.y = (bd - tnoise(vec2((vWorld.y + 0.12) * 2.3 + wv, 3.0))) * 1.5 * st * nearK;
        float ph = dot(p, vec2(2.4, 3.6)) + 6.0 * tnoise(p * 0.32), rp = sin(ph) * smoothstep(0.35, 0.60, tnoise(p * 0.12 + 5.0)); bump.xz = vec2(0.55, 0.83) * cos(ph) * smoothstep(0.35, 0.60, tnoise(p * 0.12 + 5.0)) * 0.16 * nearK * (1.0 - st);
        base = mix(vCol * (0.55 + 0.45 * sd) * (1.0 + 0.05 * rp) * (0.84 + 0.30 * macro), wall, st); rough = mix(0.92, 0.86, st);
      } else if (uSurf < 3.5) {
        vec2 w = st > 0.5 ? vec2(p.x * 0.7 + p.y * 0.7, vWorld.y) : p; float wob = tnoise(w * 0.9) * 0.8, vein = 1.0 - smoothstep(0.0, 0.011, abs(tnoise(w * 0.26 + wob * 0.22 + tnoise(w * 2.6) * 0.05) - 0.5)), mask = smoothstep(0.54, 0.72, tnoise(p * 0.055 + 17.0)), hue = tnoise(p * 0.03 + 4.0);
        base = vCol * (0.35 + 0.75 * rk) * (0.62 + 0.70 * macro); float wet = smoothstep(0.45, 0.75, tnoise(p * 0.21 + vWorld.y * 0.3)); rough = mix(0.80, 0.26, wet * 0.8); base *= 1.0 - wet * 0.25;
        glowAdd = mix(vec3(0.05, 0.75, 0.95), vec3(0.62, 0.22, 1.0), smoothstep(0.42, 0.58, hue)) * vein * mask * (0.35 + 0.15 * sin(uTime * 0.8 + p.x * 0.2));
      } else {
        float wob = tnoise(p * 1.4) * 0.5, c0 = abs(tnoise(p * 0.42 + wob * 0.5 + tnoise(p * 3.1) * 0.10) - 0.5), ck = 1.0 - smoothstep(0.0, 0.022, c0), hot = smoothstep(7.0, 0.3, vWorld.y - uWaterY), spot = smoothstep(0.60, 0.78, tnoise(p * 0.07 + 31.0));
        base = vCol * (0.30 + 0.80 * rk) * (0.70 + 0.60 * macro) * (1.0 - 0.5 * ck); rough = 0.62 + 0.25 * micro1; base = mix(base, vec3(0.20, 0.185, 0.18) * sd, smoothstep(0.58, 0.80, tnoise(p * 0.15 + 3.0)) * (1.0 - st) * 0.55);   // drifts of ash
        glowAdd = vec3(2.3, 0.44, 0.045) * ck * clamp(hot * 0.95 + spot * 0.55, 0.0, 1.0) * (0.75 + 0.25 * sin(uTime * 1.6 + p.x * 0.4)) + vec3(0.62, 0.10, 0.01) * smoothstep(1.4, 0.0, vWorld.y - uWaterY);
      }
#if __VERSION__ >= 300
      if (uPhoto > 0.5) { vec4 n1 = texture(uDetailN, vWorld.zy * 0.11), n2 = texture(uDetailN, p * 0.11), n3 = texture(uDetailN, vWorld.xy * 0.11); float k = uSurf < 2.5 ? st : 0.35 + 0.65 * st; bump += ((vec3(0.0, n1.y, n1.x) * tw.x + vec3(n2.x, 0.0, n2.y) * tw.y + vec3(n3.x, n3.y, 0.0) * tw.z) - (vec3(0.0, 0.5, 0.5) * tw.x + vec3(0.5, 0.0, 0.5) * tw.y + vec3(0.5, 0.5, 0.0) * tw.z)) * 2.2 * k; }
#endif
      N = normalize(N + bump);
    } else
