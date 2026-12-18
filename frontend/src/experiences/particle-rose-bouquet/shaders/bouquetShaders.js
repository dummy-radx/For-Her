// GPU side of the bouquet. Every particle remembers which petal/leaf/stem it belongs to and where
// on it; the shaders rebuild that surface each frame (bud -> bloom, wind), then draw a tiny round dot.

const common = /* glsl */ `
  uniform float uT, uWind, uSize, uPxScale;
  uniform vec3 uDomeC;

  float easeOut(float x) { return 1.0 - pow(1.0 - x, 3.0); }

  // occasional stronger breeze on top of the steady one
  float gust(float t) { return 1.0 + 1.3 * pow(0.5 + 0.5 * sin(t * 0.23 + 1.3), 8.0) + 0.35 * pow(0.5 + 0.5 * sin(t * 0.61 + 4.0), 6.0); }

  // layered sines = smooth pseudo-noise; each rose has its own phase, so they sway out of step
  vec3 windOffset(float id, float t) {
    float x = sin(t * 0.83 + id * 1.37) * 0.55 + sin(t * 1.71 + id * 0.53) * 0.22 + sin(t * 0.31 + id * 2.1) * 0.35 + sin(t * 2.9 + id) * 0.05;
    float z = sin(t * 0.67 + id * 0.91 + 1.0) * 0.45 + sin(t * 1.43 + id * 1.9) * 0.18 + sin(t * 0.27 + id * 0.7) * 0.25;
    return vec3(x, 0.12 * x * z - 0.05 * abs(x), z) * 0.055 * gust(t);
  }

  // buds start deeper inside the bouquet and move out to their places as they grow
  vec3 headNow(vec3 head, float appear, float t) {
    float k = smoothstep(0.0, 1.0, clamp((t - appear) / 7.5, 0.0, 1.0));
    return mix(uDomeC + (head - uDomeC) * 0.5, head, k);
  }
`

/* ------------------------------------------------------------------ sunflowers */
export const roseVertex = common + /* glsl */ `
  attribute vec4 aRoseA, aRoseB, aRoseT, aPetal, aPetal2, aUV;
  varying vec3 vColor;

  // slender pointed sunflower ray petal
  float shapeP(float u) { return pow(max(0.0, sin(3.14159265 * pow(u, 0.72))), 0.85) * (1.0 - 0.16 * u); }
  float shapeS(float u) { return pow(max(0.0, sin(3.14159265 * pow(u, 0.55))), 1.15) * (1.0 - 0.3 * u); }

  // parametric petal/bract guide (axis = +y)
  vec3 petal(float u, float v, float theta, float r0, float L, float W, float phi, float bend, float wrap, float cup, float roll, float sep) {
    float rho = 0.0, y = 0.0;
    float du = u / 6.0;
    for (int i = 0; i < 6; i++) {
      float s = (float(i) + 0.5) * du;
      float a = phi + bend * pow(s, 1.45);
      rho += sin(a) * L * du;
      y += cos(a) * L * du;
    }
    float aU = phi + bend * pow(u, 1.45);
    rho += r0;
    float w = W * (sep > 0.5 ? shapeS(u) : shapeP(u));
    float Rw = max(rho, 0.04) / max(wrap, 0.05);
    float al = clamp(v * w / Rw, -2.9, 2.9);
    float ang = theta + al;
    vec2 ec = vec2(cos(ang), sin(ang));
    float off = cup * w * v * v * (0.35 + 0.65 * u) - roll * w * (smoothstep(0.55, 1.0, u) * pow(abs(v), 2.2) + 0.3 * smoothstep(0.82, 1.0, u));
    return vec3(cos(theta) * (rho - Rw) + ec.x * Rw - cos(aU) * ec.x * off,
                y + sin(aU) * off,
                sin(theta) * (rho - Rw) + ec.y * Rw - cos(aU) * ec.y * off);
  }

  vec3 sunflowerRamp(float x) {
    x = clamp(x, 0.0, 1.0);
    vec3 c0 = vec3(0.58, 0.22, 0.01);   // deep burnt amber at petal base
    vec3 c1 = vec3(0.85, 0.46, 0.02);   // rich marigold gold
    vec3 c2 = vec3(0.96, 0.68, 0.04);   // classic sunflower yellow
    vec3 c3 = vec3(1.00, 0.80, 0.09);   // bright sunlit gold
    vec3 c4 = vec3(1.00, 0.90, 0.26);   // luminous lemon-gold tip
    if (x < 0.22) return mix(c0, c1, x / 0.22);
    if (x < 0.50) return mix(c1, c2, (x - 0.22) / 0.28);
    if (x < 0.78) return mix(c2, c3, (x - 0.50) / 0.28);
    return mix(c3, c4, (x - 0.78) / 0.22);
  }

  void main() {
    float id = aPetal2.w, type = aPetal2.z;
    float appear = aRoseT.x, bloomT = aRoseT.y, dur = aRoseT.z, fin = aRoseT.w;
    float t = uT;

    // particles gather into the sunflower over ~3 s
    float asmb = clamp((t - appear - aUV.z * 1.6) / 1.1, 0.0, 1.0);
    if (asmb <= 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; vColor = vec3(0.0); return; }

    float grow = clamp((t - appear) / max(2.0, bloomT - appear), 0.0, 1.0);
    float scale = aRoseA.w * mix(0.34, 1.0, 1.0 - pow(1.0 - grow, 2.0));
    float bp = clamp((t - bloomT) / dur, 0.0, 1.0);
    float bloom = fin * (0.5 - 0.5 * cos(3.14159265 * bp));
    bloom += 0.012 * fin * sin(t * 0.9 + id * 1.7) * smoothstep(24.0, 28.0, t);
    float gw = uWind * gust(t);

    float k = aPetal.y, u = aUV.x, v = aUV.y;
    const float D = 0.01745329;
    vec3 l, lu, lv;
    float dv = v > 0.9 ? -0.05 : 0.05;
    if (type < 1.5) {
      float phi, bend, wrap, cup, roll, sep = type;
      if (type < 0.5) {
        // outer ray ring opens first, inner ray ring follows closely
        float b = clamp((bloom - (1.0 - k) * 0.26) / 0.74, 0.0, 1.0);
        float e = b * b * (3.0 - 2.0 * b);
        float flutter = gw * (0.015 + 0.075 * u * u) * sin(t * 2.5 + aUV.w * 0.6 + aPetal.x * 2.0 + id);
        phi = mix(14.0 + 14.0 * k, 74.0 + 18.0 * k + aPetal2.y, e) * D + flutter;
        bend = mix(-(28.0 + 16.0 * k), 10.0 + 16.0 * k, e) * D;
        wrap = mix(0.65, 0.18, e);
        cup = mix(0.35, 0.16, e);
        roll = mix(0.0, 0.08, e);
      } else {
        float se = clamp(bloom * 1.5, 0.0, 1.0);
        se = se * se * (3.0 - 2.0 * se);
        phi = mix(24.0, 110.0 + 12.0 * k + aPetal2.y, se) * D;
        bend = mix(-34.0, 22.0, se) * D;
        wrap = mix(0.7, 0.16, se);
        cup = mix(0.35, 0.15, se);
        roll = 0.0;
      }
      l = petal(u, v, aPetal.x, aPetal2.x, aPetal.z, aPetal.w, phi, bend, wrap, cup, roll, sep);
      lu = petal(min(u + 0.02, 1.0) - (u > 0.98 ? 0.04 : 0.0), v, aPetal.x, aPetal2.x, aPetal.z, aPetal.w, phi, bend, wrap, cup, roll, sep);
      lv = petal(u, v + dv, aPetal.x, aPetal2.x, aPetal.z, aPetal.w, phi, bend, wrap, cup, roll, sep);
    } else if (type < 2.5) {
      // Vogel-spiral disc florets (domed seed cushion)
      float discScale = mix(0.72, 1.0, smoothstep(0.0, 0.65, bloom));
      float r = u * aPetal.z * discScale;
      float ph = v * 6.2831853;
      float bump = 0.015 * sin(u * 28.0 + aUV.z * 6.28) * u;
      float y = 0.14 * (1.0 - 0.72 * u * u) + bump;
      l = vec3(cos(ph) * r, y, sin(ph) * r);
      vec3 dn = normalize(vec3(cos(ph) * u * 0.45, 1.0, sin(ph) * u * 0.45));
      vec3 t1 = normalize(cross(dn, vec3(1.0, 0.0, 0.0)));
      lu = l + t1 * 0.01;
      lv = l + cross(dn, t1) * 0.01;
    } else {
      // broad green receptacle cup underneath the disc
      float r = u * aPetal.z;
      float ph = v * 6.2831853;
      float y = -0.24 * (1.0 - u * u) - 0.01;
      l = vec3(cos(ph) * r, y, sin(ph) * r);
      lu = l + vec3(cos(ph) * 0.01, 0.01 * u, sin(ph) * 0.01);
      lv = l + vec3(-sin(ph), 0.0, cos(ph)) * 0.01;
    }

    // sunflower frame + wind: the head sways, its axis nods with it
    vec3 wo = windOffset(id, t) * uWind;
    vec3 head = headNow(aRoseA.xyz, appear, t) + wo;
    vec3 A = normalize(aRoseB.xyz + vec3(wo.x, 0.0, wo.z) * 1.6);
    vec3 ref = abs(A.y) < 0.95 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
    vec3 E = normalize(cross(ref, A));
    vec3 F = cross(E, A);
    float sp = aRoseB.w;
    mat3 M = mat3(E * cos(sp) + F * sin(sp), A, -E * sin(sp) + F * cos(sp));
    vec3 world = head + scale * (M * l);
    // guard degenerate spots (petal base, tip) — a single NaN would blank the bloom pass
    vec3 cr = cross(lu - l, lv - l);
    vec3 N = dot(cr, cr) > 1e-14 ? normalize(M * cr) : A;

    // the journey in: from a loose swirl to its place on the flower
    vec3 rd = normalize(vec3(aUV.z - 0.5, aUV.w - 0.25, fract(aUV.z * 13.7) - 0.5) + 1e-4);
    float e = easeOut(asmb);
    vec3 pos = mix(world + rd * (0.35 + 1.1 * aUV.w) + vec3(0.0, 0.25, 0.0), world, e);

    // colour: warm golden ray petals, deep espresso-to-pollen-amber disc, olive green bracts
    float tone = 0.90 + 0.20 * fract(sin(id * 12.9898) * 43758.5453);
    vec3 base;
    float ao = 1.0;
    if (type < 0.5) {
      float vein = 0.05 * abs(sin(v * 9.42)) * (1.0 - 0.35 * u);
      float c = 0.08 + 0.68 * pow(u, 0.72) + 0.14 * smoothstep(0.84, 1.0, abs(v)) + 0.1 * smoothstep(0.82, 1.0, u) - vein;
      base = sunflowerRamp(c * tone);
      ao = mix(0.55, 1.0, smoothstep(0.0, 0.42, u)) * mix(0.92, 1.0, 1.0 - k * 0.2);
    } else if (type < 1.5) {
      base = mix(vec3(0.06, 0.20, 0.05), vec3(0.24, 0.44, 0.12), u);
      base = mix(base, vec3(0.32, 0.38, 0.09), smoothstep(0.84, 1.0, u));
    } else if (type < 2.5) {
      // deep velvety chocolate center -> mahogany mid-ring -> golden pollen rim
      vec3 cCenter = vec3(0.07, 0.03, 0.01);
      vec3 cMid = vec3(0.22, 0.10, 0.025);
      vec3 cPollen = vec3(0.76, 0.46, 0.05);
      vec3 cRim = vec3(0.94, 0.66, 0.09);
      if (u < 0.55) base = mix(cCenter, cMid, u / 0.55);
      else if (u < 0.85) base = mix(cMid, cPollen, (u - 0.55) / 0.30);
      else base = mix(cPollen, cRim, (u - 0.85) / 0.15);
      // subtle seed-by-seed sparkle
      base *= 0.78 + 0.44 * aUV.z;
      ao = mix(0.68, 1.0, smoothstep(0.0, 0.7, u));
    } else {
      base = vec3(0.11, 0.29, 0.08);
    }
    base = pow(base, vec3(2.2));
    vec3 V = normalize(cameraPosition - pos);
    if (dot(N, V) < 0.0) N = -N;
    vec3 L1 = normalize(vec3(-0.5, 0.75, 0.62));
    vec3 L2 = normalize(vec3(0.75, -0.25, 0.5));
    float diff = max(dot(N, L1), 0.0), fill = max(dot(N, L2), 0.0);
    float rim = pow(1.0 - abs(dot(N, V)), 3.0);
    vColor = base * (0.24 + 1.18 * diff) * ao
           + base * fill * 0.34
           + vec3(0.72, 0.50, 0.08) * rim * 0.06 * ao
           + (1.0 - e) * vec3(0.18, 0.11, 0.01);

    vec4 mv = viewMatrix * vec4(pos, 1.0);
    gl_PointSize = uSize * (0.75 + 0.5 * fract(aUV.z * 7.31)) * uPxScale / -mv.z * mix(0.35, 1.0, e);
    gl_Position = projectionMatrix * mv;
  }
`

export const dotFragment = /* glsl */ `
  varying vec3 vColor;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.3, d);
    float hl = 1.0 + 0.22 * smoothstep(0.3, 0.0, length(c - vec2(-0.12, -0.12)));
    gl_FragColor = vec4(vColor * hl, a);
  }
`

/* ------------------------------------------------------------------ leaves, stems, thorns */
export const foliageVertex = common + /* glsl */ `
  attribute vec3 aBase, aNormal;
  attribute vec4 aRose, aInfo, aParam;
  varying vec3 vColor;

  void main() {
    float kind = aInfo.x, rid = aInfo.y, appear = aInfo.z, seed = aInfo.w;
    float t = uT;
    float gw = uWind * gust(t);
    vec3 delta = vec3(0.0);
    if (aRose.w >= 0.0) delta = (headNow(aRose.xyz, aRose.w, t) - aRose.xyz) + windOffset(rid, t) * uWind;

    vec3 p = position;
    vec3 base;
    float vis = 1.0;
    float u = aParam.x, v = aParam.y;
    if (kind < 0.5) {
      // leaf: unfolds from its base, flutters more toward the tip
      float g = easeOut(clamp((t - appear) / 3.5, 0.0, 1.0));
      float asmb = clamp((t - appear - aParam.w * 1.2) / 1.0, 0.0, 1.0);
      vis = asmb;
      p = aBase + (position - aBase) * mix(0.12, 1.0, g);
      p += aNormal * sin(t * 2.2 + seed * 6.28 + u * 1.7) * 0.07 * u * u * (0.25 + gw) * (0.6 + seed);
      p += aParam.z < 0.5 ? delta * 0.85 : vec3(sin(t * 0.7 + seed * 5.0), 0.0, 0.0) * 0.03 * u * uWind;
      vec3 em = vec3(0.03, 0.24, 0.11), fo = vec3(0.02, 0.14, 0.06), sa = vec3(0.26, 0.4, 0.29);
      base = mix(mix(fo, em, smoothstep(0.0, 0.6, seed)), sa, 0.25 * smoothstep(0.6, 1.0, seed));
      float vein = abs(v) < 0.05 ? 1.0 : step(fract(u * 7.0 - abs(v) * 1.8), 0.07) * step(0.12, abs(v)) * step(abs(v), 0.88);
      base = mix(base, base * 1.7 + vec3(0.03, 0.06, 0.03), vein * 0.55);
      base *= mix(1.0, 0.6, smoothstep(0.88, 1.0, abs(v)));
      p = mix(p + aNormal * 0.35 + vec3(0.0, 0.2, 0.0), p, easeOut(asmb));
    } else {
      // stems grow downward from each bud; they bend with the swaying heads above
      float s = aParam.x;
      float grow = clamp((t - appear - 0.8) / 6.0, 0.0, 1.0);
      vis = step(s, grow * 1.02);
      p = position + delta * pow(1.0 - s, 1.6);
      base = kind < 1.5 ? mix(vec3(0.09, 0.24, 0.09), vec3(0.22, 0.42, 0.16), 0.5 + 0.5 * aParam.y) : mix(vec3(0.42, 0.13, 0.07), vec3(0.2, 0.3, 0.1), v);
    }
    if (vis <= 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; vColor = vec3(0.0); return; }

    base = pow(base, vec3(2.2));
    vec3 N = normalize(aNormal);
    vec3 V = normalize(cameraPosition - p);
    if (dot(N, V) < 0.0) N = -N;
    float diff = max(dot(N, normalize(vec3(-0.5, 0.75, 0.62))), 0.0);
    float spec = pow(max(dot(N, normalize(normalize(vec3(-0.5, 0.75, 0.62)) + V)), 0.0), 24.0);
    vColor = base * (0.3 + 1.2 * diff) + vec3(0.12, 0.2, 0.12) * spec * 0.3 * (kind < 0.5 ? 1.0 : 0.3);

    vec4 mv = viewMatrix * vec4(p, 1.0);
    gl_PointSize = uSize * (kind < 0.5 ? 0.95 : 0.8) * (0.8 + 0.4 * aParam.w) * uPxScale / -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`

/* ------------------------------------------------------------------ floating dust */
export const dustVertex = /* glsl */ `
  uniform float uT, uDust, uPxScale;
  attribute float seed;
  varying float vA;
  varying float vS;
  void main() {
    vec3 p = position;
    p.y = mod(p.y + 8.0 + uT * (0.06 + seed * 0.1), 18.0) - 8.0;
    p.x += sin(uT * 0.2 + seed * 40.0) * 0.4;
    p.z += cos(uT * 0.17 + seed * 23.0) * 0.3;
    vec4 mv = viewMatrix * vec4(p, 1.0);
    gl_PointSize = (1.0 + seed * 2.2) * uPxScale * (18.0 / -mv.z);
    vA = uDust * (0.2 + 0.8 * pow(0.5 + 0.5 * sin(uT * (0.6 + seed) + seed * 60.0), 2.0));
    vS = seed;
    gl_Position = projectionMatrix * mv;
  }
`
export const dustFragment = /* glsl */ `
  varying float vA;
  varying float vS;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d) * vA * 0.48;
    gl_FragColor = vec4(mix(vec3(0.95, 0.70, 0.14), vec3(1.0, 0.92, 0.55), vS) * a, 1.0);
  }
`
