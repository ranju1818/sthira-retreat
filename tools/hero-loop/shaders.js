// GLSL for the hero loop. Everything that moves is driven by uPhase (0..1 over
// one loop) with whole-number cycle counts, which is what makes the loop seamless.

export const COMMON = /* glsl */ `
#define TAU 6.28318530718
#define L 96.0
#define KZ (TAU / L)
uniform vec3 uSunDir;
uniform vec3 uSunCol;
uniform float uPhase;
uniform float uFog;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
// Value noise that repeats every per.y cells along y (and per.x along x).
float vnoiseP(vec2 p, vec2 per) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  vec2 i0 = mod(i, per), i1 = mod(i + 1.0, per);
  return mix(mix(hash21(i0), hash21(vec2(i1.x, i0.y)), f.x),
             mix(hash21(vec2(i0.x, i1.y)), hash21(i1), f.x), f.y);
}
float fbmP(vec2 p, vec2 per) {
  float a = 0.5, s = 0.0;
  for (int i = 0; i < 4; i++) {
    s += a * vnoiseP(p, per);
    p *= 2.0; per *= 2.0; a *= 0.5;
  }
  return s;
}
float pathX(float z) { return 5.0 * sin(KZ * z) + 1.8 * sin(2.0 * KZ * z + 1.0); }
float wrapL(float v) { return mod(v + 0.5 * L, L) - 0.5 * L; }

vec3 skyGradient(vec3 d) {
  float h = max(d.y, 0.0);
  vec3 horizon = vec3(0.95, 0.46, 0.22);
  vec3 low = vec3(0.72, 0.44, 0.42);
  vec3 mid = vec3(0.20, 0.33, 0.62);
  vec3 zenith = vec3(0.045, 0.11, 0.34);
  vec3 c = mix(horizon, low, smoothstep(0.0, 0.10, h));
  c = mix(c, mid, smoothstep(0.06, 0.34, h));
  c = mix(c, zenith, smoothstep(0.3, 0.95, h));
  float sd = max(dot(d, uSunDir), 0.0);
  // Away from the sun the horizon cools.
  c = mix(c * vec3(0.62, 0.72, 0.95), c, 0.35 + 0.65 * pow(sd, 1.5));
  c += uSunCol * (0.07 * pow(sd, 5.0) + 0.16 * pow(sd, 40.0));
  return c;
}
vec3 fogColor(vec3 d) {
  float sd = max(dot(d, uSunDir), 0.0);
  vec3 c = mix(vec3(0.24, 0.33, 0.54), vec3(0.88, 0.50, 0.30), pow(sd, 2.5));
  return c + uSunCol * 0.06 * pow(sd, 16.0);
}
vec3 applyFog(vec3 col, vec3 w) {
  vec3 v = w - cameraPosition;
  float d = length(v);
  float low = exp(-max(w.y + 6.0, 0.0) * 0.07);
  float f = 1.0 - exp(-d * uFog * (0.6 + 0.6 * low));
  return mix(col, fogColor(v / d), f);
}
`;

// Long evening-length shadows, drawn analytically from a short list of casters.
export const SHADOWS = /* glsl */ `
#define NCAST 24
uniform vec4 uCasters[NCAST]; // x, z (tile-local), height, radius
uniform vec2 uShadowDir;
uniform float uShadowLen;
float shadowAt(vec2 p) {
  float s = 1.0;
  for (int i = 0; i < NCAST; i++) {
    vec4 c = uCasters[i];
    if (c.z <= 0.0) continue;
    vec2 q = p - c.xy;
    q.y = wrapL(q.y);
    float len = c.z * uShadowLen;
    float t = clamp(dot(q, uShadowDir) / len, 0.0, 1.0);
    float dist = length(q - uShadowDir * len * t);
    float r = c.w * (1.0 + 1.6 * t);
    float a = (1.0 - smoothstep(r * 0.35, r * 1.25, dist)) * (1.0 - 0.85 * t * t);
    s *= 1.0 - 0.72 * a;
  }
  return s;
}
`;

export const LIT_VERT = /* glsl */ `
${COMMON}
#ifdef VCOL
attribute vec3 acol;
#endif
varying vec3 vW;
varying vec3 vN;
varying vec3 vC;
void main() {
  vec4 p = vec4(position, 1.0);
  vec3 n = normal;
  #ifdef USE_INSTANCING
    p = instanceMatrix * p;
    n = mat3(instanceMatrix) * n;
  #endif
  vec4 w = modelMatrix * p;
  vW = w.xyz;
  vN = normalize(transpose(mat3(viewMatrix)) * (normalMatrix * n));
  #ifdef VCOL
    vC = acol;
  #else
    vC = vec3(1.0);
  #endif
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

export const LIT_FRAG = /* glsl */ `
${COMMON}
uniform vec3 uColor;
uniform float uSpec;
uniform vec3 uEmit;
varying vec3 vW;
varying vec3 vN;
varying vec3 vC;
void main() {
  vec3 N = normalize(vN);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(cameraPosition - vW);
  vec3 base = uColor * vC;
  float ndl = dot(N, uSunDir);
  float sun = smoothstep(-0.25, 0.75, ndl);
  vec3 sky = vec3(0.20, 0.26, 0.42) * (0.55 + 0.45 * N.y);
  vec3 bounce = vec3(0.20, 0.20, 0.09) * (0.5 - 0.5 * N.y);
  vec3 col = base * (uSunCol * sun * 0.85 + sky + bounce);
  // Rim of low sun wrapping round the silhouette.
  float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);
  float back = pow(max(dot(-V, uSunDir), 0.0), 2.0);
  col += uSunCol * (0.25 + 0.75 * base) * fres * (0.10 + 0.9 * back) * 0.55;
  vec3 H = normalize(V + uSunDir);
  col += uSunCol * uSpec * pow(max(dot(N, H), 0.0), 48.0);
  col += uEmit;
  gl_FragColor = vec4(applyFog(col, vW), 1.0);
}
`;

export const GROUND_VERT = /* glsl */ `
varying vec3 vW;
varying vec3 vN;
varying vec2 vLoc;
void main() {
  vLoc = position.xz;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  vN = normal;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

export const GROUND_FRAG = /* glsl */ `
${COMMON}
${SHADOWS}
uniform vec3 uStations[4]; // x, z, radius
varying vec3 vW;
varying vec3 vN;
varying vec2 vLoc;
void main() {
  vec3 N = normalize(vN);
  float d = vLoc.x - pathX(vLoc.y);
  float n1 = fbmP(vLoc * vec2(0.25, 0.25), vec2(64.0, 24.0));
  float n2 = fbmP(vLoc * vec2(2.0, 2.0), vec2(512.0, 192.0));
  float n3 = vnoiseP(vLoc * 9.0, vec2(4096.0, 864.0));

  // Meadow: olive in the hollows, gold where the grass has dried.
  vec3 col = mix(vec3(0.060, 0.115, 0.035), vec3(0.20, 0.27, 0.060), n1);
  col = mix(col, vec3(0.36, 0.30, 0.10), smoothstep(0.55, 0.8, n2) * 0.45);

  // Limestone showing through on steep ground.
  float steep = 1.0 - N.y;
  vec3 rock = mix(vec3(0.50, 0.40, 0.26), vec3(0.74, 0.62, 0.44), n2) * (0.75 + 0.5 * n3);
  col = mix(col, rock, smoothstep(0.22, 0.45, steep + (n2 - 0.5) * 0.15));

  // The path: pale limestone dust, worn softer at the edges.
  float pm = 1.0 - smoothstep(0.50, 1.15, abs(d) + (n2 - 0.5) * 0.7);
  vec3 dust = mix(vec3(0.42, 0.34, 0.24), vec3(0.60, 0.51, 0.38), n2) * (0.82 + 0.36 * n3);
  col = mix(col, dust, pm);

  // Flagstone clearings under each practice.
  for (int i = 0; i < 4; i++) {
    vec2 q = vLoc - uStations[i].xy;
    q.y = wrapL(q.y);
    float r = length(q);
    float m = 1.0 - smoothstep(-0.2, 0.25, r - uStations[i].z + (n2 - 0.5) * 0.9);
    float ring = floor(r * 1.5);
    float seg = floor((atan(q.y, q.x) / TAU + 0.5) * (5.0 + ring * 5.0) + ring * 0.37);
    float tone = hash21(vec2(ring, seg) + float(i) * 7.0);
    float joint = min(abs(fract(r * 1.5) - 0.5), 0.5) ;
    joint = smoothstep(0.42, 0.5, joint);
    vec3 flag = mix(vec3(0.58, 0.49, 0.37), vec3(0.80, 0.71, 0.56), tone) * (0.85 + 0.3 * n3);
    flag *= 1.0 - 0.35 * joint;
    col = mix(col, flag, m);
  }

  float sh = shadowAt(vLoc);
  float ndl = max(dot(N, uSunDir), 0.0);
  vec3 sky = vec3(0.20, 0.26, 0.42) * (0.5 + 0.5 * N.y);
  col *= uSunCol * (ndl * 2.2 + 0.12) * sh + sky;
  gl_FragColor = vec4(applyFog(col, vW), 1.0);
}
`;

export const GRASS_VERT = /* glsl */ `
${COMMON}
${SHADOWS}
attribute vec3 offset;
attribute vec4 params; // height, yaw, lean, random
uniform float uWidth;
uniform float uKeep;
uniform vec3 uHead;
uniform vec3 uSound;
varying vec3 vW;
varying float vY;
varying float vRnd;
varying float vShade;
varying float vPatch;
void main() {
  vec3 root = (modelMatrix * vec4(offset, 1.0)).xyz;
  vPatch = fbmP(offset.xz * 0.125, vec2(64.0, 12.0));
  float dist = distance(root, cameraPosition);
  // Thin the meadow with distance and widen what is left.
  float keep = mix(1.0, 0.34, smoothstep(45.0, 92.0, dist)) * uKeep;
  float alive = step(params.w, keep);
  float y = position.y;
  float h = params.x;
  float w = uWidth * (1.0 - 0.85 * y * y) * (0.75 + 0.5 * fract(params.w * 7.3)) / sqrt(keep);
  w *= 1.0 + dist * 0.02;

  vec2 dir = vec2(cos(params.y), sin(params.y));
  float t = uPhase * TAU;
  float gust = 0.5 * sin(t * 3.0 + root.x * 0.33 + root.z * KZ * 5.0)
             + 0.25 * sin(t * 7.0 + root.x * 0.9 - root.z * KZ * 13.0);
  vec2 lean = vec2(0.26, 0.10) * (0.9 + gust) + dir * params.z;

  // The thread of light parts the grass as it passes.
  vec2 fromHead = root.xz - uHead.xz;
  float hd = length(fromHead);
  lean += fromHead / max(hd, 0.001) * 0.9 * exp(-hd * hd * 0.22);

  // Sound travels outward from the bowls as a ripple in the meadow.
  vec2 fromSound = root.xz - uSound.xz;
  fromSound.y = wrapL(fromSound.y);
  float sd = length(fromSound);
  float wave = sin(TAU * (sd / 2.3333 - uPhase * 12.0));
  lean += fromSound / max(sd, 0.001) * 0.42 * wave * exp(-sd * 0.11) * smoothstep(2.5, 4.5, sd);
  vShade = 1.0 + 0.5 * wave * exp(-sd * 0.11) * smoothstep(2.5, 4.5, sd);

  vec3 p = root + vec3(dir.y, 0.0, -dir.x) * position.x * w;
  p.xz += lean * y * y * h;
  p.y += h * y * (1.0 - 0.35 * min(dot(lean, lean), 1.0) * y);
  p = mix(root, p, alive);

  vW = p;
  vY = y;
  vRnd = params.w;
  vShade *= shadowAt(offset.xz);
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}
`;

export const GRASS_FRAG = /* glsl */ `
${COMMON}
varying vec3 vW;
varying float vY;
varying float vRnd;
varying float vShade;
varying float vPatch;
void main() {
  vec3 V = normalize(cameraPosition - vW);
  float tone = fract(vRnd * 13.7);
  vec3 rootCol = vec3(0.016, 0.045, 0.016);
  vec3 tip = mix(vec3(0.085, 0.20, 0.045), vec3(0.24, 0.32, 0.07), tone);
  tip = mix(tip, vec3(0.40, 0.33, 0.10), smoothstep(0.45, 0.72, vPatch) * (0.35 + 0.5 * tone));
  tip = mix(tip, vec3(0.05, 0.14, 0.06), smoothstep(0.5, 0.28, vPatch) * 0.6);
  vec3 base = mix(rootCol, tip, vY * (0.55 + 0.45 * vY));
  // Low sun shining through the blades toward the camera.
  float back = pow(max(dot(-V, uSunDir), 0.0), 3.0);
  vec3 sky = vec3(0.22, 0.30, 0.44);
  vec3 col = base * (uSunCol * (0.32 + 0.30 * vY) * vShade + sky);
  col += uSunCol * tip * back * vY * vY * 1.5 * min(vShade, 1.0);
  gl_FragColor = vec4(applyFog(col, vW), 1.0);
}
`;

export const FLOWER_VERT = /* glsl */ `
${COMMON}
attribute vec3 offset;
attribute vec4 tint; // rgb, size
varying vec2 vUv;
varying vec3 vTint;
varying vec3 vW;
void main() {
  vec3 root = (modelMatrix * vec4(offset, 1.0)).xyz;
  float t = uPhase * TAU;
  float gust = 0.5 * sin(t * 3.0 + root.x * 0.33 + root.z * KZ * 5.0)
             + 0.25 * sin(t * 7.0 + root.x * 0.9 - root.z * KZ * 13.0);
  root.xz += vec2(0.26, 0.10) * (0.9 + gust) * 0.22;
  float dist = distance(root, cameraPosition);
  float size = tint.w * (1.0 + dist * 0.012);
  vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  vec3 p = root + (right * position.x + up * position.y) * size;
  vUv = position.xy * 2.0;
  vTint = tint.rgb;
  vW = p;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}
`;

export const FLOWER_FRAG = /* glsl */ `
${COMMON}
varying vec2 vUv;
varying vec3 vTint;
varying vec3 vW;
void main() {
  float r = length(vUv);
  if (r > 1.0) discard;
  vec3 V = normalize(cameraPosition - vW);
  float back = pow(max(dot(-V, uSunDir), 0.0), 2.0);
  vec3 col = vTint * (uSunCol * (0.40 + 0.8 * back) + vec3(0.22, 0.28, 0.40));
  col = mix(col, vec3(0.45, 0.30, 0.05), smoothstep(0.38, 0.22, r) * 0.7);
  gl_FragColor = vec4(applyFog(col, vW), 1.0);
}
`;

export const SKY_VERT = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = position;
  vec4 p = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.0);
  gl_Position = p.xyww;
}
`;

export const SKY_FRAG = /* glsl */ `
${COMMON}
varying vec3 vDir;

float cloudDensity(vec2 uv, float cover) {
  float n = fbmP(uv, vec2(8.0, 64.0));
  float detail = fbmP(uv * 4.0 + 3.7, vec2(32.0, 256.0));
  return smoothstep(cover, cover + 0.15, n + (detail - 0.5) * 0.3);
}

void main() {
  vec3 d = normalize(vDir);
  vec3 col = skyGradient(d);
  float sd = max(dot(d, uSunDir), 0.0);

  // The sun's disc and its halo.
  col += uSunCol * (smoothstep(0.99955, 0.99985, sd) * 12.0 + pow(sd, 700.0) * 0.9);

  if (d.y > 0.005) {
    // Two decks marched through a few slices each, so they have thickness
    // and shift against each other as the camera turns.
    vec2 sunUv = uSunDir.xz / (uSunDir.y + 0.35);
    float alpha = 0.0;
    vec3 acc = vec3(0.0);
    for (int layer = 0; layer < 2; layer++) {
      float fl = float(layer);
      float scale = mix(0.85, 0.42, fl);
      float cover = mix(0.53, 0.50, fl);
      float drift = uPhase * 8.0 * mix(1.0, 2.0, fl);
      for (int s = 0; s < 3; s++) {
        float fs = float(s);
        float lift = 0.16 + 0.05 * fl + 0.035 * fs;
        vec2 uv = d.xz / (d.y + lift) * scale + vec2(drift, fl * 19.0);
        float dens = cloudDensity(uv, cover) * 0.5;
        float toward = cloudDensity(uv + normalize(sunUv - d.xz / (d.y + lift)) * 0.11, cover);
        float lit = clamp(1.0 - toward * 1.15, 0.0, 1.0);
        vec3 shade = mix(vec3(0.24, 0.27, 0.40), vec3(0.54, 0.44, 0.48), fs * 0.5);
        vec3 bright = mix(vec3(1.0, 0.62, 0.42), vec3(1.0, 0.84, 0.66), fs * 0.5);
        vec3 c = mix(shade, bright, lit * (0.45 + 0.55 * fs * 0.5));
        c += uSunCol * pow(sd, 4.0) * lit * 0.42;
        float a = dens * (1.0 - alpha);
        acc += c * a;
        alpha += a;
      }
    }
    float horizonFade = smoothstep(0.005, 0.11, d.y);
    col = mix(col, acc / max(alpha, 0.001), alpha * horizonFade);
  }
  gl_FragColor = vec4(col, 1.0);
}
`;

export const SEA_VERT = /* glsl */ `
varying vec3 vW;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

export const SEA_FRAG = /* glsl */ `
${COMMON}
varying vec3 vW;
void main() {
  vec3 toCam = cameraPosition - vW;
  float dist = length(toCam);
  vec3 V = toCam / dist;
  vec2 p = vW.xz;
  float t = uPhase * TAU;
  float calm = 1.0 / (1.0 + dist * 0.004);
  vec2 g = vec2(0.0);
  g += vec2(0.8, 0.6) * 0.10 * cos(p.x * 0.31 + p.y * KZ * 6.0 + t * 4.0);
  g += vec2(-0.5, 0.86) * 0.08 * cos(-p.x * 0.47 + p.y * KZ * 11.0 + t * 6.0);
  g += vec2(0.3, 0.95) * 0.07 * cos(p.x * 1.1 + p.y * KZ * 23.0 + t * 9.0) * calm;
  g += vec2(0.9, -0.4) * 0.06 * cos(p.x * 2.3 - p.y * KZ * 41.0 + t * 13.0) * calm;
  vec3 N = normalize(vec3(-g.x, 1.0, -g.y));
  float fres = pow(1.0 - max(dot(N, V), 0.0), 4.0);
  vec3 R = reflect(-V, N);
  R.y = abs(R.y);
  vec3 col = mix(vec3(0.010, 0.085, 0.13), skyGradient(R) * 0.85, 0.12 + 0.88 * fres);
  float glint = max(dot(R, uSunDir), 0.0);
  col += uSunCol * (pow(glint, 180.0) * 7.0 + pow(glint, 20.0) * 0.32);
  gl_FragColor = vec4(applyFog(col, vW), 1.0);
}
`;

export const FAR_VERT = /* glsl */ `
varying vec3 vDir;
varying float vUp;
void main() {
  vDir = position;
  vUp = uv.y;
  gl_Position = projectionMatrix * viewMatrix * vec4(position + vec3(cameraPosition.x, 0.0, cameraPosition.z), 1.0);
}
`;

export const FAR_FRAG = /* glsl */ `
${COMMON}
uniform vec3 uColor;
uniform float uHaze;
varying vec3 vDir;
varying float vUp;
void main() {
  vec3 d = normalize(vDir);
  float sd = max(dot(normalize(vec3(d.x, 0.0, d.z)), normalize(vec3(uSunDir.x, 0.0, uSunDir.z))), 0.0);
  vec3 col = uColor * (0.8 + 0.35 * vUp) + uSunCol * 0.05 * pow(sd, 3.0);
  float haze = uHaze * (1.0 - 0.35 * vUp);
  gl_FragColor = vec4(mix(col, fogColor(vec3(d.x, 0.0, d.z)), haze), 1.0);
}
`;

// Additive glow: thread of light, sound rings, halos.
export const GLOW_VERT = /* glsl */ `
attribute float fade;
varying vec2 vUv;
varying float vFade;
void main() {
  vUv = uv;
  vFade = fade;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const THREAD_FRAG = /* glsl */ `
uniform vec3 uColor;
varying vec2 vUv;
varying float vFade;
void main() {
  float across = 1.0 - abs(vUv.y * 2.0 - 1.0);
  float core = pow(across, 2.5);
  gl_FragColor = vec4(uColor * (core * 3.0 + across * 0.5) * vFade, 1.0);
}
`;

export const RING_FRAG = /* glsl */ `
uniform vec3 uColor;
uniform float uAlpha;
varying vec2 vUv;
void main() {
  float across = 1.0 - abs(vUv.y * 2.0 - 1.0);
  gl_FragColor = vec4(uColor * pow(across, 1.5) * uAlpha, 1.0);
}
`;

export const HALO_FRAG = /* glsl */ `
uniform vec3 uColor;
uniform float uAlpha;
varying vec2 vUv;
void main() {
  float r = length(vUv * 2.0 - 1.0);
  float a = pow(max(1.0 - r, 0.0), 2.2);
  gl_FragColor = vec4(uColor * a * uAlpha, 1.0);
}
`;

export const POINTS_VERT = /* glsl */ `
attribute vec4 look; // rgb, size
uniform float uScale;
varying vec3 vCol;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vCol = look.rgb;
  gl_PointSize = look.w * uScale / max(-mv.z, 0.3);
  gl_Position = projectionMatrix * mv;
}
`;

// Seeds and pollen held in a box that travels with the camera.
export const MOTES_VERT = /* glsl */ `
attribute vec4 look; // drift cycles x, y, z, size
uniform float uScale;
uniform float uPhase;
uniform vec3 uBox;
varying vec3 vCol;
void main() {
  float t = uPhase * 6.28318530718;
  vec3 p = position;
  p.x += uBox.x * uPhase * look.x + 0.35 * sin(t * 3.0 + position.z);
  p.y += 0.45 * sin(t * (2.0 + look.y) + position.x * 2.0);
  p.z += uBox.z * uPhase * look.z;
  p = cameraPosition + mod(p - cameraPosition + 0.5 * uBox, uBox) - 0.5 * uBox;
  vec4 mv = viewMatrix * vec4(p, 1.0);
  float twinkle = 0.55 + 0.45 * sin(t * (5.0 + look.y * 2.0) + position.x * 9.0);
  vCol = vec3(1.0, 0.78, 0.46) * twinkle * smoothstep(0.6, 2.5, -mv.z);
  gl_PointSize = min(look.w * uScale / max(-mv.z, 0.3), uScale * 0.012);
  gl_Position = projectionMatrix * mv;
}
`;

export const POINTS_FRAG = /* glsl */ `
varying vec3 vCol;
void main() {
  float r = length(gl_PointCoord * 2.0 - 1.0);
  float a = pow(max(1.0 - r, 0.0), 2.0);
  gl_FragColor = vec4(vCol * a, 1.0);
}
`;

export const POST_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const BRIGHT_FRAG = /* glsl */ `
uniform sampler2D tMap;
varying vec2 vUv;
void main() {
  vec3 c = texture2D(tMap, vUv).rgb;
  float l = dot(c, vec3(0.3, 0.6, 0.1));
  gl_FragColor = vec4(c * smoothstep(1.5, 4.0, l), 1.0);
}
`;

export const BLUR_FRAG = /* glsl */ `
uniform sampler2D tMap;
uniform vec2 uStep;
varying vec2 vUv;
void main() {
  vec3 c = texture2D(tMap, vUv).rgb * 0.227;
  c += (texture2D(tMap, vUv + uStep * 1.385).rgb + texture2D(tMap, vUv - uStep * 1.385).rgb) * 0.316;
  c += (texture2D(tMap, vUv + uStep * 3.231).rgb + texture2D(tMap, vUv - uStep * 3.231).rgb) * 0.070;
  gl_FragColor = vec4(c, 1.0);
}
`;

// Lens: fisheye barrel, colour fringing, speed blur toward the edges, bloom,
// then the grade.
export const LENS_FRAG = /* glsl */ `
uniform sampler2D tMap;
uniform sampler2D tBloomA;
uniform sampler2D tBloomB;
uniform float uBarrel;
uniform float uAspect;
uniform float uSpeed;
varying vec2 vUv;

vec2 lens(vec2 uv, float k) {
  vec2 c = uv - 0.5;
  c.x *= uAspect;
  float r2 = dot(c, c);
  float corner = 0.25 * (uAspect * uAspect + 1.0);
  c *= (1.0 + k * r2) / (1.0 + k * corner);
  c.x /= uAspect;
  return c + 0.5;
}
vec3 aces(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}
void main() {
  vec2 c = vUv - 0.5;
  float r2 = dot(c * vec2(uAspect, 1.0), c * vec2(uAspect, 1.0));
  vec3 col = vec3(0.0);
  float total = 0.0;
  const int TAPS = 7;
  for (int i = 0; i < TAPS; i++) {
    float f = float(i) / float(TAPS - 1);
    // Each tap sits a little further out, which smears the edges radially.
    float stretch = 1.0 - uSpeed * r2 * r2 * 2.2 * f;
    vec2 uv = 0.5 + c * stretch;
    float fringe = 0.008 * (f - 0.5);
    vec3 s = vec3(
      texture2D(tMap, lens(uv, uBarrel + fringe + 0.005)).r,
      texture2D(tMap, lens(uv, uBarrel + fringe)).g,
      texture2D(tMap, lens(uv, uBarrel + fringe - 0.005)).b);
    col += s;
    total += 1.0;
  }
  col /= total;
  vec2 buv = lens(vUv, uBarrel);
  col += texture2D(tBloomA, buv).rgb * 0.35 + texture2D(tBloomB, buv).rgb * 0.45;

  col *= 1.0 - 0.42 * smoothstep(0.18, 1.05, r2);
  col = aces(col * 0.86);
  col = mix(col, col * col * (3.0 - 2.0 * col), 0.35);
  // Grade: olive in the shadows, warm ivory in the lights.
  float l = dot(col, vec3(0.3, 0.6, 0.1));
  col = mix(col, col * vec3(0.92, 1.0, 0.94) + vec3(0.0, 0.012, 0.008), 1.0 - smoothstep(0.0, 0.4, l));
  col = mix(col, col * vec3(1.04, 1.0, 0.94), smoothstep(0.45, 1.0, l));
  col = mix(vec3(l), col, 1.12);
  gl_FragColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
}
`;
