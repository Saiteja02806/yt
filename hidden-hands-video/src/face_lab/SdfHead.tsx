// @ts-nocheck
// Face Lab v2 (8 Dec 2026): a DIFFERENT approach to a human-like face, pure Three.js code.
// v1 pushed bumps on a mesh and read as a plastic mannequin. v2 is a raymarched signed-distance-field (SDF) head:
// skull, jaw, cheekbones, brow ridge, nose (bridge, tip, wings, nostrils), muzzle, lips, chin, ears, neck are real
// volumes blended with smooth unions, like clay. Lit in the shader: key + fill + rim, soft shadows, ambient occlusion,
// wrap lighting with a warm subsurface tint, a skin sheen, glossy eyes. Rendered inside a box mesh, writes real depth,
// so it sits in any Three.js scene. Expressions are uniforms: smile, jaw, browIn, browUp, browWorry, lidUp, lidLo, gaze.
// Head space: chin y -1, crown y +1, face looks down +z (same proportions as v1: eyes at y 0, thirds, five eye widths).
import React, {useMemo} from 'react';
import * as THREE from 'three';

const VERT = /* glsl */ `
varying vec3 vObj;
void main() { vObj = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

const FRAG = /* glsl */ `
precision highp float;
varying vec3 vObj;
uniform mat4 uInvModel, uModel, uViewProj;
uniform vec3 uCamObj;
uniform float uBust, uSmile, uJaw, uBrowIn, uBrowUp, uBrowWorry, uLidUp, uLidLo, uTime;
uniform vec2 uGaze;
uniform vec3 uSkin, uHair, uIris, uShirt;
uniform vec3 uKey, uFill, uRim;

float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
float smax(float a, float b, float k) { return -smin(-a, -b, k); }
float sdEll(vec3 p, vec3 r) { float k0 = length(p / r); float k1 = length(p / (r * r)); return k0 * (k0 - 1.0) / k1; }
float sdCap(vec3 p, vec3 a, vec3 b, float r) { vec3 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * h) - r; }
float sdSph(vec3 p, float r) { return length(p) - r; }

const vec3 EYE = vec3(0.30, 0.0, 0.615);
const float ER = 0.118;

// lip/mouth domain: bend for smile (corners up), lower part drops with the jaw
vec3 mouthSpace(vec3 p) {
  vec3 q = p;
  float ax = abs(p.x);
  float sm = uSmile;
  q.y -= (sm > 0.0 ? 2.6 : 2.0) * sm * ax * ax * exp(-pow((p.y + 0.6) / 0.22, 2.0)) * smoothstep(0.32, 0.12, ax);
  q.x /= 1.0 + 0.2 * max(sm, 0.0) * exp(-pow((p.y + 0.6) / 0.15, 2.0));
  q.z += 0.035 * max(sm, 0.0) * exp(-pow((p.y + 0.61) / 0.09, 2.0)) * smoothstep(0.2, 0.0, ax);   // lips flatten against the teeth
  return q;
}

// returns (distance, material): 1 skin, 2 eye, 3 hair, 4 brow, 5 teeth, 6 mouth inside, 7 shirt
vec2 map(vec3 p) {
  vec3 s = vec3(abs(p.x), p.y, p.z);          // mirrored for paired features
  float jawDrop = uJaw * 0.2 * smoothstep(-0.6, -0.74, p.y);
  vec3 pj = p + vec3(0.0, jawDrop, 0.0);      // lower face follows the jaw
  vec3 sj = vec3(abs(pj.x), pj.y, pj.z);

  // skull + face masses
  float d = sdEll(p - vec3(0.0, 0.22, -0.16), vec3(0.71, 0.85, 0.9));
  d = smin(d, sdEll(p - vec3(0.0, -0.18, 0.2), vec3(0.6, 0.6, 0.62)), 0.3);                    // mid face
  d = smin(d, sdEll(pj - vec3(0.0, -0.55, 0.2), vec3(0.43, 0.42, 0.55)), 0.3);                    // lower face
  d = smin(d, sdEll(sj - vec3(0.4, -0.6, -0.06), vec3(0.16, 0.22, 0.28)), 0.2);               // jaw angles
  d = smin(d, sdEll(pj - vec3(0.0, -0.88, 0.56), vec3(0.18, 0.13, 0.16)), 0.14);                 // chin
  d = smin(d, sdEll(s - vec3(0.42, -0.12, 0.5), vec3(0.2, 0.13, 0.18)), 0.16);                  // cheekbones
  d = smin(d, sdEll(s - vec3(0.3, -0.36 + 0.06 * max(uSmile, 0.0), 0.66), vec3(0.13, 0.1, 0.1) * (0.6 + 0.4 * max(uSmile, 0.0))), 0.1); // cheek fat pad (rises in a smile)
  d = smin(d, sdEll(s - vec3(0.27, 0.17, 0.66), vec3(0.23, 0.07, 0.12)), 0.12);                 // brow ridge
  d = smax(d, -sdEll(s - vec3(0.74, 0.22, 0.3), vec3(0.08, 0.2, 0.22)), 0.2);                  // soft temple flats
  // clean jaw underside: cut everything below the line chin -> jaw angle (no double chin)
  float yJaw = -1.0 + (0.62 - p.z) * 0.37 - jawDrop;
  d = smax(d, (yJaw - p.y) * 0.93, 0.07);
  // eye sockets
  d = smax(d, -sdEll(s - vec3(0.30, 0.0, 0.74), vec3(0.155, 0.115, 0.13)), 0.06);
  // nose: bridge, tip, wings, nostrils
  d = smin(d, sdCap(p, vec3(0.0, 0.1, 0.71), vec3(0.0, -0.29, 0.93), 0.05), 0.09);
  d = smin(d, sdSph(p - vec3(0.0, -0.33, 0.93), 0.075), 0.07);
  d = smin(d, sdEll(s - vec3(0.1, -0.375, 0.825), vec3(0.068, 0.055, 0.062)), 0.04);
  d = smax(d, -sdEll(s - vec3(0.052, -0.415, 0.86), vec3(0.026, 0.014, 0.035)), 0.012);
  // muzzle + lips (in the smile-bent mouth space)
  vec3 m = mouthSpace(p), mj = mouthSpace(pj);
  d = smin(d, sdEll(m - vec3(0.0, -0.53, 0.63), vec3(0.24, 0.19, 0.21)), 0.13);
  float upper = sdEll(m - vec3(0.0, -0.574, 0.80), vec3(0.15, 0.05, 0.075));
  upper = smax(upper, -sdEll(m - vec3(0.0, -0.53, 0.875), vec3(0.016, 0.02, 0.03)), 0.015);         // cupid's bow notch
  d = smin(d, upper, 0.035);
  d = smin(d, sdCap(s, vec3(0.03, -0.45, 0.83), vec3(0.04, -0.53, 0.85), 0.01), 0.03);
  d = smin(d, sdEll(mj - vec3(0.0, -0.652, 0.785), vec3(0.13, 0.054, 0.075)), 0.035);           // lower lip
  d = smax(d, -sdEll(mj - vec3(0.0, -0.738, 0.8), vec3(0.11, 0.02, 0.05)), 0.03);               // groove under the lip
  // the mouth: a slit between the lips that opens with the jaw
  float slitH = 0.004 + uJaw * 0.1;
  float slit = sdEll(m - vec3(0.0, -0.607 - uJaw * 0.09, 0.8), vec3(0.15 + 0.025 * uSmile, slitH, 0.2));
  d = smax(d, -slit, 0.012);
  float nl = sdCap(s, vec3(0.135, -0.36, 0.83), vec3(0.2, -0.6, 0.76), 0.012);
  float sp = max(uSmile, 0.0);
  if (sp > 0.01) d = smax(d, -(nl + 0.012 * (1.0 - sp)), 0.03);   // fold only appears with the smile
  // ears
  vec3 e = s - vec3(0.7, -0.1, -0.12);
  e.yz = mat2(0.96, 0.28, -0.28, 0.96) * e.yz;                       // tilt the ear back
  float ear = sdEll(e - vec3(0.02, 0.0, 0.0), vec3(0.06, 0.26, 0.13));
  ear = smin(ear, sdEll(e - vec3(0.02, -0.2, 0.02), vec3(0.04, 0.08, 0.07)), 0.03);   // lobe
  ear = smax(ear, -sdEll(e - vec3(0.075, 0.03, 0.005), vec3(0.04, 0.19, 0.095)), 0.025); // bowl inside the rim
  ear = smin(ear, sdEll(e - vec3(0.035, -0.04, 0.03), vec3(0.03, 0.06, 0.045)), 0.02);   // concha floor
  d = smin(d, ear, 0.06);
  // neck
  d = smin(d, sdCap(p, vec3(0.0, -0.6, -0.14), vec3(0.0, -2.0, -0.38), 0.41), 0.1);
  // eyelids: shells around the eyeballs, cut at the lid line, blended into the socket
  vec3 c = s - EYE;
  float shell = abs(sdSph(c, ER + 0.009)) - 0.008;
  float eu = mix(0.42, -0.32, clamp(uLidUp, 0.0, 1.0)) + uGaze.y * 0.3;   // upper lid edge elevation (rad); follows the eye up and down
  float el = mix(-0.5, -0.1, clamp(uLidLo, 0.0, 1.0)) + min(uGaze.y, 0.0) * 0.15;                     // lower lid edge elevation
  float up = smax(shell, -(c.y * cos(eu) - c.z * sin(eu)), 0.01);
  float lo = smax(shell, (c.y * cos(el) - c.z * sin(el)), 0.01);
  float lids = smax(min(up, lo), -(c.z + 0.02), 0.01);
  d = smin(d, lids, 0.025);
  vec2 res = vec2(d, 1.0);

  // eyeballs
  float eyes = sdSph(c, ER);
  if (eyes < res.x) res = vec2(eyes, 2.0);
  // teeth and the dark inside of the mouth (only seen through the slit)
  float teeth = min(sdEll(m - vec3(0.0, -0.612 - 0.03 * max(uSmile, 0.0), 0.72 - 0.035 * max(uSmile, 0.0)), vec3(0.13, 0.04, 0.085)), sdEll(mj - vec3(0.0, -0.665, 0.7), vec3(0.11, 0.03, 0.08)));
  if (teeth < res.x) res = vec2(teeth, 5.0);
  float inside = sdEll(m - vec3(0.0, -0.64 - uJaw * 0.08, 0.6), vec3(0.17, 0.12 + uJaw * 0.08, 0.15));
  if (inside < res.x) res = vec2(inside, 6.0);
  // brows (hair)
  float bi = uBrowIn, bu = uBrowUp, bw = uBrowWorry;
  vec3 b0 = vec3(0.1, 0.205 + bu * 0.05 - bi * 0.05 + bw * 0.08, 0.775);
  vec3 b1 = vec3(0.3, 0.255 + bu * 0.055 - bi * 0.01 + bw * 0.03, 0.765);
  vec3 b2 = vec3(0.47, 0.22 + bu * 0.04 + bi * 0.02 - bw * 0.02, 0.66);
  // hair cap: inflated cranium above a hairline (forehead -> temples -> above the ears -> nape)
  float hl = mix(-0.42, 0.72, smoothstep(-0.55, 0.6, p.z)) - 0.06 * smoothstep(0.1, 0.45, abs(p.x)) + 0.18 * exp(-pow((abs(p.x) - 0.72) / 0.12, 2.0)) * step(-0.3, p.z);
  float hair = sdEll(p - vec3(0.0, 0.25, -0.17), vec3(0.76, 0.9, 0.96));
  hair = smax(hair, hl - p.y, 0.05);
  if (hair < res.x) res = vec2(hair, 3.0);
  // shirt / shoulders
  float shirt = uBust < 0.5 ? 1e3 : sdEll(p - vec3(0.0, -2.2, -0.3), vec3(1.6, 0.62, 0.75));
  if (uBust > 0.5) shirt = smin(shirt, abs(sdCap(p, vec3(0.0, -1.45, -0.32), vec3(0.0, -1.75, -0.36), 0.45)) - 0.03, 0.05);
    if (shirt < res.x) res = vec2(shirt, 7.0);
  if (uBust < 0.5) res.x = smax(res.x, -1.3 - p.y, 0.02);
  return res;
}

float hash3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vnoise(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash3(i), hash3(i + vec3(1,0,0)), f.x), mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x), mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float seg2(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0); return length(pa - ba * h); }
// painted eyebrow: 0..1 coverage, tapered from a thick inner head to a thin tail, hair strokes
float browMask(vec3 p) {
  if (p.z < 0.45) return 0.0;
  float bi = uBrowIn, bu = uBrowUp, bw = uBrowWorry;
  vec2 q = vec2(abs(p.x), p.y);
  vec2 b0 = vec2(0.1, 0.2 + bu * 0.075 - bi * 0.055 + bw * 0.075);
  vec2 b1 = vec2(0.29, 0.245 + bu * 0.085 - bi * 0.012 + bw * 0.02);
  vec2 b2 = vec2(0.46, 0.205 + bu * 0.06 + bi * 0.02 - bw * 0.03);
  float h1 = clamp((q.x - b0.x) / (b2.x - b0.x), 0.0, 1.0);
  float w = mix(0.042, 0.016, h1 * h1);
  float d = min(seg2(q, b0, b1), seg2(q, b1, b2));
  float strokes = 0.55 + 0.45 * vnoise(vec3(q.x * 380.0 - q.y * 120.0, q.y * 90.0, 0.0));
  return smoothstep(w, w * 0.2, d) * strokes * smoothstep(0.06, 0.1, q.x);
}
vec3 calcNormal(vec3 p) { vec2 h = vec2(0.0015, 0.0); return normalize(vec3(map(p + h.xyy).x - map(p - h.xyy).x, map(p + h.yxy).x - map(p - h.yxy).x, map(p + h.yyx).x - map(p - h.yyx).x)); }
float softShadow(vec3 ro, vec3 rd) { float res = 1.0, t = 0.02; for (int i = 0; i < 40; i++) { float h = map(ro + rd * t).x; res = min(res, 10.0 * h / t); t += clamp(h, 0.01, 0.15); if (res < 0.003 || t > 3.0) break; } return clamp(res, 0.0, 1.0); }
float ao(vec3 p, vec3 n) { float o = 0.0, s = 1.0; for (int i = 1; i <= 5; i++) { float h = 0.025 * float(i); o += (h - map(p + n * h).x) * s; s *= 0.7; } return clamp(1.0 - 2.2 * o, 0.0, 1.0); }

void main() {
  vec3 ro = uCamObj, rd = normalize(vObj - uCamObj);
  float t = length(vObj - uCamObj), tEnd = t + 4.5; vec2 h; bool hit = false;
  for (int i = 0; i < 220; i++) { vec3 p = ro + rd * t; h = map(p); if (h.x < 0.0006) { hit = true; break; } t += h.x * 0.85; if (t > tEnd) break; }
  if (!hit) discard;
  vec3 p = ro + rd * t, n = calcNormal(p);
  if (h.y < 1.5) {   // fine skin grain on the normal
    vec3 g = vec3(vnoise(p * 90.0), vnoise(p * 90.0 + 7.1), vnoise(p * 90.0 + 3.7)) - 0.5;
    n = normalize(n + g * 0.07);
  }
  float mat = h.y, occ = ao(p, n);
  vec3 col; float spec = 0.15, gloss = 24.0, sss = 0.0;
  if (mat < 1.5) {               // skin: base tone + lips + cheeks + a little under-eye shadow
    col = uSkin; sss = 1.0;
    vec3 m = mouthSpace(p);
    float lw = smoothstep(0.155, 0.11, abs(m.x)); float lip = lw * (smoothstep(0.04, 0.03, abs(m.y + 0.574)) + smoothstep(0.048, 0.036, abs(m.y + 0.654 + uJaw * 0.13))) * smoothstep(0.74, 0.78, p.z);
    col *= 0.93 + 0.14 * vnoise(p * 14.0);                       // blotchy tone variation
    col = mix(col, col * vec3(0.78, 0.55, 0.52), clamp(lip * 0.9, 0.0, 1.0));   // lips: darker, redder version of the skin
    float br = browMask(p);
    col = mix(col, uHair * 1.3, br * 0.92);
    float hlz = mix(-0.42, 0.72, smoothstep(-0.55, 0.6, p.z)) - 0.06 * smoothstep(0.1, 0.45, abs(p.x));
    col = mix(col, col * 0.7, smoothstep(hlz - 0.12, hlz, p.y) * 0.6);     // shaved shadow under the hairline
    col = mix(col, vec3(0.78, 0.42, 0.36), 0.22 * exp(-pow((abs(p.x) - 0.42) / 0.12, 2.0) - pow((p.y + 0.22) / 0.1, 2.0)));
    col = mix(col, col * 0.78, 0.5 * exp(-pow((abs(p.x) - 0.3) / 0.1, 2.0) - pow((p.y + 0.12) / 0.05, 2.0)));
    spec = (0.1 + 0.08 * vnoise(p * 30.0)) + 0.25 * lip; gloss = 16.0 + 50.0 * lip;
  } else if (mat < 2.5) {        // eye: white, iris with fibres, pupil, limbal ring; aimed by the gaze
    vec3 c = vec3(abs(p.x), p.y, p.z) - EYE; c.x *= sign(p.x);
    vec3 dir = normalize(c);
    vec3 look = normalize(vec3(uGaze.x * 0.5, uGaze.y * 0.5, 1.0));
    float a = acos(clamp(dot(dir, look), -1.0, 1.0));
    col = vec3(0.93, 0.9, 0.86) * mix(1.0, 0.85, smoothstep(0.6, 1.4, a));
    vec3 tang = normalize(cross(look, vec3(0.0, 1.0, 0.0))); float ang = atan(dot(dir, cross(tang, look)), dot(dir, tang));
    float fib = 0.85 + 0.15 * sin(ang * 40.0) * sin(ang * 13.0 + a * 30.0);
    vec3 iris = mix(uIris * 0.5, uIris * 1.25, smoothstep(0.2, 0.5, a)) * fib;
    col = mix(col, iris, smoothstep(0.49, 0.45, a));
    col = mix(col, vec3(0.06, 0.04, 0.03), smoothstep(0.43, 0.48, a) * smoothstep(0.53, 0.48, a) * 0.8);
    col = mix(col, vec3(0.01), smoothstep(0.2, 0.17, a));
    spec = 1.2; gloss = 220.0;
  } else if (mat < 3.5) { float st = vnoise(p * vec3(170.0, 60.0, 170.0)) * 0.6 + vnoise(p * 22.0) * 0.4; col = uHair * (0.55 + 0.8 * st); n = normalize(n + (vec3(vnoise(p * 120.0), vnoise(p * 120.0 + 5.0), vnoise(p * 120.0 + 9.0)) - 0.5) * 0.5); spec = 0.1; gloss = 10.0; }
  else if (mat < 4.5) { col = uHair * 0.8; spec = 0.05; }
  else if (mat < 5.5) { col = vec3(0.95, 0.88, 0.76); spec = 0.3; gloss = 60.0; occ = 0.7 + 0.3 * occ; }
  else if (mat < 6.5) { col = vec3(0.12, 0.03, 0.03); spec = 0.0; occ *= 0.4; }
  else { col = uShirt; spec = 0.05; }

  // lighting (object space light directions)
  vec3 L1 = normalize(uKey), L2 = normalize(uFill), L3 = normalize(uRim), V = -rd;
  float sh = softShadow(p + n * 0.004, L1);
  float w1 = clamp((dot(n, L1) + 0.25 * sss) / (1.0 + 0.25 * sss), 0.0, 1.0);
  vec3 lit = vec3(1.0, 0.96, 0.9) * 2.1 * w1 * mix(vec3(sh), vec3(sh) * 0.6 + vec3(0.4, 0.12, 0.08) * (1.0 - sh), sss);
  lit += vec3(0.55, 0.62, 0.75) * 0.75 * clamp(dot(n, L2) * 0.5 + 0.5, 0.0, 1.0);
  lit += vec3(1.0, 0.85, 0.7) * 1.2 * pow(clamp(1.0 - dot(n, V), 0.0, 1.0), 3.0) * clamp(dot(n, L3) + 0.4, 0.0, 1.0);
  lit += vec3(0.35, 0.3, 0.32) * (0.5 + 0.5 * n.y);
  vec3 hv = normalize(L1 + V);
  vec3 c = col * lit * mix(1.0, occ, 0.85);
  c += spec * pow(clamp(dot(n, hv), 0.0, 1.0), gloss) * sh * vec3(1.0, 0.97, 0.92);
  c += sss * vec3(0.25, 0.08, 0.05) * pow(clamp(1.0 - dot(n, V), 0.0, 1.0), 2.0) * 0.4;   // skin edge glow
  c = c / (1.0 + c * 0.55);                       // soft roll-off
  gl_FragColor = vec4(pow(c, vec3(1.0 / 2.2)), 1.0);
  vec4 clip = uViewProj * uModel * vec4(p, 1.0);
  gl_FragDepth = (clip.z / clip.w) * 0.5 + 0.5;
}`;

export const SDF_EXPR = {
  neutral: {},
  smile: {smile: 1, lidLo: 0.45, lidUp: 0.2, browUp: 0.15},
  laugh: {smile: 1, jaw: 0.6, lidLo: 0.65, lidUp: 0.4, browUp: 0.3},
  surprised: {jaw: 0.75, browUp: 1, lidUp: -0.2},
  angry: {smile: -0.4, browIn: 1, lidUp: 0.35, lidLo: 0.35},
  sad: {smile: -0.7, browWorry: 1, lidUp: 0.4, gaze: [0, -0.5]},
  worried: {smile: -0.3, browWorry: 0.8, gaze: [0.7, 0]},
  smug: {smile: 0.55, lidUp: 0.5, browIn: 0.3, gaze: [-0.8, 0]},
};

// <SdfHead position rotation scale expr | e={...} gaze blink />  -- head is 2 units tall (chin..crown) at scale 1
export const SdfHead = ({expr = 'neutral', e: eIn = null, gaze = null, blink = 0, bust = true, skin = '#BC8C70', hair = '#1E1612', iris = '#6B4226', shirt = '#1B1B1E', ...rest}) => {
  const e = eIn || SDF_EXPR[expr] || {};
  const mat = useMemo(() => new THREE.ShaderMaterial({vertexShader: VERT, fragmentShader: FRAG, uniforms: {
    uInvModel: {value: new THREE.Matrix4()}, uModel: {value: new THREE.Matrix4()}, uViewProj: {value: new THREE.Matrix4()}, uCamObj: {value: new THREE.Vector3()},
    uBust: {value: 1}, uSmile: {value: 0}, uJaw: {value: 0}, uBrowIn: {value: 0}, uBrowUp: {value: 0}, uBrowWorry: {value: 0}, uLidUp: {value: 0.25}, uLidLo: {value: 0.15}, uTime: {value: 0},
    uGaze: {value: new THREE.Vector2()}, uSkin: {value: new THREE.Color()}, uHair: {value: new THREE.Color()}, uIris: {value: new THREE.Color()}, uShirt: {value: new THREE.Color()},
    uKey: {value: new THREE.Vector3(-0.45, 0.55, 0.75)}, uFill: {value: new THREE.Vector3(0.8, 0.1, 0.5)}, uRim: {value: new THREE.Vector3(0.3, 0.4, -1.0)},
  }}), []);
  const U = mat.uniforms;
  U.uBust.value = bust ? 1 : 0; U.uSmile.value = e.smile || 0; U.uJaw.value = e.jaw || 0; U.uBrowIn.value = e.browIn || 0; U.uBrowUp.value = e.browUp || 0; U.uBrowWorry.value = e.browWorry || 0;
  U.uLidUp.value = Math.min(1, (e.lidUp ?? 0.25) + blink); U.uLidLo.value = Math.min(1, (e.lidLo ?? 0.25) + blink * 0.3);
  const g = gaze || e.gaze || [0, 0]; U.uGaze.value.set(g[0], g[1]);
  U.uSkin.value.set(skin).convertSRGBToLinear(); U.uHair.value.set(hair).convertSRGBToLinear(); U.uIris.value.set(iris).convertSRGBToLinear(); U.uShirt.value.set(shirt).convertSRGBToLinear();
  // per-frame camera -> object-space uniforms (lights stay fixed in head space, like a portrait setup)
  const onBefore = (renderer, scene, camera, geometry, material, group) => {};
  return <mesh {...rest} material={mat} frustumCulled={false}
    onBeforeRender={function (renderer, scene, camera) { this.updateMatrixWorld(); U.uModel.value.copy(this.matrixWorld); U.uInvModel.value.copy(this.matrixWorld).invert();
      U.uViewProj.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); U.uCamObj.value.copy(camera.position).applyMatrix4(U.uInvModel.value); }}>
    <boxGeometry args={[3.6, 4.4, 3.0]} />
  </mesh>;
};
