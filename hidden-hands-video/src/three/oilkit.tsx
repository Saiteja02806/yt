// @ts-nocheck
// oilkit: the Ricks-style Three.js kit (from OilTest, 23 Nov 2026), shared by every Episode 9 shot.
// Episode 9 Three.js test (22 Nov 2026): the Ricks-style kit from blender/hh_kit.py ported to Three.js, so the user
// can compare look and speed with Blender. Everything is GPU: toon shading tinted by the light colour (HHToon),
// painted faces/costumes projected on the front (same PNGs as Blender), inverted-hull ink outlines on characters
// AND sets (no CPU Freestyle). Scene is written in Blender coordinates (z up, front = -y) inside a rotated root.
import * as THREE from 'three';
import React, {useMemo, useRef} from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree, useFrame} from '@react-three/fiber';
import {EffectComposer, Bloom, Vignette, wrapEffect} from '@react-three/postprocessing';
import {Effect, EffectAttribute, BlendFunction} from 'postprocessing';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// GPU crease + silhouette ink from the depth buffer (the Freestyle 'crease' lines, on the graphics card).
// Silhouettes: a depth jump between neighbours. Creases: a kink in the depth slope (second difference),
// e.g. where a tank roof meets its wall or round the hatch rim. Thickness in pixels.
class InkEdgesEffect extends Effect {
  constructor({px = 2.2, jump = 0.035, crease = 0.012, color = new THREE.Color(0.026, 0.012, 0.012)} = {}) {
    super('InkEdges', `
      uniform float px; uniform float jump; uniform float crease; uniform vec3 ink;
      float zAt(vec2 u){ return -getViewZ(readDepth(u)); }
      void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor){
        vec2 o = texelSize * px;
        float z0 = zAt(uv), zl = zAt(uv - vec2(o.x, 0.0)), zr = zAt(uv + vec2(o.x, 0.0)), zd = zAt(uv - vec2(0.0, o.y)), zu = zAt(uv + vec2(0.0, o.y));
        float zm = min(z0, min(min(zl, zr), min(zu, zd)));
        float j = max(max(abs(zl - z0), abs(zr - z0)), max(abs(zu - z0), abs(zd - z0))) / max(zm, 1e-3);
        float k = (abs(zl + zr - 2.0 * z0) + abs(zu + zd - 2.0 * z0)) / max(z0, 1e-3);
        float e = max(smoothstep(jump, jump * 1.6, j), smoothstep(crease, crease * 1.8, k));
        if (z0 > 250.0 && zm > 250.0) e = 0.0;          // open sky: nothing to draw
        outputColor = vec4(mix(inputColor.rgb, ink, e), inputColor.a);
      }`, {attributes: EffectAttribute.DEPTH, blendFunction: BlendFunction.NORMAL,
          uniforms: new Map([['px', new THREE.Uniform(px)], ['jump', new THREE.Uniform(jump)], ['crease', new THREE.Uniform(crease)], ['ink', new THREE.Uniform(color)]])});
  }
}
export const InkEdges = wrapEffect(InkEdgesEffect);
// the outline shell must be ONE closed surface: weld split vertices (cylinder caps, box faces) and smooth the
// normals, otherwise the shell tears open at every hard edge (the gaps in the first test).
const hullCache = new WeakMap();
export const hullGeo = (g) => {
  if (!hullCache.has(g)) {
    const h = g.clone(); for (const k of Object.keys(h.attributes)) if (k !== 'position') h.deleteAttribute(k);
    const m = mergeVertices(h, 1e-4); m.computeVertexNormals(); hullCache.set(g, m);
  }
  return hullCache.get(g);
};

export const INK = new THREE.Color(0.026, 0.012, 0.012).convertSRGBToLinear();
export const R = 0.21, OUTLINE = 0.0145;
export const ease = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;
export const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));

// ---------------------------------------------------------------- shading (port of HHToon)
// world-space key light + ambient; a soft 2-step ramp; the key colour tints the result (normalised, mix 0.45)
// ONE set of light uniforms shared by every toon material: a shot calls setLight() and the whole scene follows
export const LU = {keyDir: {value: new THREE.Vector3(-0.55, 0.65, 0.52).normalize()}, keyCol: {value: new THREE.Color('#ffb070').convertSRGBToLinear()},
                   keyI: {value: 1.0}, ambCol: {value: new THREE.Color('#5a78c8').convertSRGBToLinear()}, ambI: {value: 0.42}};
export const setLight = ({dir, key, keyI = 1.0, amb, ambI = 0.42}) => {
  // dir is in Blender coords (x, y, z up) -> three (x, z, -y)
  if (dir) LU.keyDir.value.set(dir[0], dir[2], -dir[1]).normalize();
  if (key) LU.keyCol.value.set(key).convertSRGBToLinear();
  if (amb) LU.ambCol.value.set(amb).convertSRGBToLinear();
  LU.keyI.value = keyI; LU.ambI.value = ambI;
};
const toonVS = `
  varying vec3 vN; varying vec3 vObj; varying vec3 vObjN; varying vec2 vUv; varying vec4 vShadowCoord;
  void main(){ vUv = uv; vObj = position; vObjN = normal; vN = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }`;
const toonFS = `
  uniform vec3 color; uniform vec3 keyDir; uniform vec3 keyCol; uniform float keyI; uniform vec3 ambCol; uniform float ambI;
  uniform float tint; uniform sampler2D map; uniform float useMap; uniform vec3 bboxMin; uniform vec3 bboxSize;
  uniform vec3 color2; uniform float split; uniform float hair; uniform vec3 hairCol; uniform float uvMap; uniform vec2 uvScale;
  varying vec3 vN; varying vec3 vObj; varying vec3 vObjN; varying vec2 vUv;
  void main(){
    vec3 base = color;
    vec3 g = (vObj - bboxMin) / bboxSize;                         // Blender 'Generated' coordinates
    if (split > 0.0 && g.z < split) base = color2;                // trousers below the coat
    if (hair > 0.5) {                                             // hair shell logic from hh_kit.hair_mat
      float zc = g.z * 2.0 - 1.0; float back = max(vObjN.y, 0.0);
      float thr = zc * -0.8 - 0.05; bool reg = vObjN.y > thr && zc > back * -0.6 - 0.15;
      float thr2 = zc * -0.8 - 0.12; bool reg2 = vObjN.y > thr2 && zc > back * -0.6 - 0.22;
      if (reg2) base = hairCol; else if (reg) base = vec3(0.026, 0.012, 0.012);
    }
    if (useMap > 0.5) {
      vec2 uv = uvMap > 0.5 ? vUv * uvScale : vec2(g.x, g.z);
      vec4 t = texture2D(map, uv);
      float front = uvMap > 0.5 ? 1.0 : clamp((vObjN.y - (-0.15)) / (-0.40 - (-0.15)), 0.0, 1.0);
      base = mix(base, t.rgb, t.a * front);
    }
    vec3 nn = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0);   // inner faces of cutaways light the right way
    float d = max(dot(nn, keyDir), 0.0);
    float b = keyI * d + ambI * 0.5;
    float ramp = b < 0.10 ? 0.74 : (b < 0.16 ? mix(0.74, 0.88, (b - 0.10) / 0.06) : (b < 0.40 ? 0.88 : (b < 0.50 ? mix(0.88, 1.0, (b - 0.40) / 0.10) : 1.0)));
    vec3 lc = keyCol * (keyI * d) + ambCol * ambI; float m = max(max(lc.r, lc.g), max(lc.b, 0.02));
    vec3 t2 = mix(vec3(1.0), min(lc / m, vec3(1.0)), tint);
    gl_FragColor = vec4(base * t2 * ramp, 1.0);
    #include <colorspace_fragment>
  }`;
const texCache = {};
export const tex = (name) => {
  if (!texCache[name]) { const t = new THREE.TextureLoader().load(staticFile('ep09/' + name)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; texCache[name] = t; }
  return texCache[name];
};
export const toon = (hex, o = {}) => {
  const c = new THREE.Color(hex).convertSRGBToLinear();
  return new THREE.ShaderMaterial({
    vertexShader: toonVS, fragmentShader: toonFS,
    uniforms: {
      color: {value: c}, color2: {value: new THREE.Color(o.color2 || hex).convertSRGBToLinear()}, split: {value: o.split || 0},
      keyDir: LU.keyDir, keyCol: LU.keyCol, keyI: LU.keyI, ambCol: LU.ambCol, ambI: LU.ambI, tint: {value: o.tint ?? 0.45},
      map: {value: o.tex || (o.map ? tex(o.map) : null)}, useMap: {value: (o.map || o.tex) ? 1 : 0}, uvMap: {value: (o.uvMap || o.tex) ? 1 : 0}, uvScale: {value: new THREE.Vector2(...(o.rep || [1, 1]))},
      bboxMin: {value: new THREE.Vector3(...(o.bmin || [-1, -1, -1]))}, bboxSize: {value: new THREE.Vector3(...(o.bsize || [2, 2, 2]))},
      hair: {value: o.hair ? 1 : 0}, hairCol: {value: new THREE.Color(o.hair || '#000').convertSRGBToLinear()},
    },
  });
};
// inverted-hull ink: the same geometry pushed out along its normals, back faces only (Blender Solidify, flipped)
export const inkMat = (t) => new THREE.ShaderMaterial({
  side: THREE.BackSide, uniforms: {t: {value: t}, c: {value: INK}},
  vertexShader: `uniform float t; void main(){ vec3 p = position + normalize(normal) * t; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
  fragmentShader: `uniform vec3 c; void main(){ gl_FragColor = vec4(c, 1.0);
#include <colorspace_fragment>
}`,
});
export const Inked = ({geo, mat, t = OUTLINE, ...p}) => (
  <group {...p}>
    <mesh geometry={geo} material={mat} castShadow receiveShadow />
    {t > 0 && <mesh geometry={hullGeo(geo)} material={inkMat(t)} />}
  </group>
);

// ---------------------------------------------------------------- the capsule body and head (port of _capsule / person)
export const capsuleGeo = (W, D, H) => {
  const g = new THREE.SphereGeometry(1, 48, 32); const p = g.attributes.position; const rc = W / 2, s_ = Math.max(H / 2 - rc, 0);
  for (let i = 0; i < p.count; i++) {
    // three's sphere has y up: treat its y as Blender z
    const x = p.getX(i), z = p.getY(i), y = p.getZ(i);
    const nz = z >= -1e-6 ? z * rc + s_ : z * rc * 0.42 - s_ - rc * 0.58;
    p.setXYZ(i, x * W / 2, -y * D / 2, nz);
  }
  g.computeVertexNormals(); g.computeBoundingBox(); return g;
};
export const sphereZ = (r, sx = 1, sy = 1, sz = 1) => {
  const g = new THREE.SphereGeometry(r, 48, 32); g.rotateX(Math.PI / 2); g.scale(sx, sy, sz); g.computeBoundingBox(); return g;
};
export const cylZ = (r, h, seg = 48, r2) => { const g = new THREE.CylinderGeometry(r2 ?? r, r, h, seg); g.rotateX(Math.PI / 2); return g; };

// arm / leg noodles: tube through shoulder -> elbow -> hand (two-bone IK like hh_kit._ik)
export const ik = (A, C, l1, l2, bend) => {
  const a = new THREE.Vector3(...A), c = new THREE.Vector3(...C), b = new THREE.Vector3(...bend);
  const d = c.clone().sub(a); const dist = Math.min(d.length(), l1 + l2 - 1e-4) || 1e-4; const u = d.clone().normalize();
  const aa = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist); const h = Math.sqrt(Math.max(l1 * l1 - aa * aa, 0));
  const bb = b.clone().sub(u.clone().multiplyScalar(b.dot(u))); if (bb.length() < 1e-6) bb.set(0, -1, 0); bb.normalize();
  return a.clone().add(u.multiplyScalar(aa)).add(bb.multiplyScalar(h));
};
export const Noodle = ({pts, r}) => {
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 24, r, 10, false), [JSON.stringify(pts)]);
  return <mesh geometry={geo} material={inkBasic} castShadow />;
};
export const inkBasic = new THREE.MeshBasicMaterial({color: INK});

const LOOKS = {
  inspector: {coat: '#1f2b52', trousers: '#1f2b52', hair: '#38230f', face: 'face_conductor_smile.png', coatTex: 'coat_conductor.png', hat: 'peaked', hatCol: '#141a33', band: '#ecc04d'},
  dealer: {coat: '#3a6bc7', trousers: '#2a1c19', hair: '#61391f', face: 'face_wallace_smirk.png', coatTex: 'coat_wallace.png', hat: 'none'},
};
// pose: arms as hand offsets from the shoulder (x out, -y front, z up) + elbow bend, like hh_kit.ARMS
export const PersonOld = ({look, pos = [0, 0, 0], rot = 0, armR, armL, lean = 0, turn = 0, tilt = 0, bob = 0, children, propR}) => {
  const L = LOOKS[look];
  const BW = 0.27, BD = 0.22, BH = 0.5, LEG = 0.44; const cz = LEG - 0.03 + BH / 2, hip0 = LEG + 0.03, hz = cz + BH / 2 + R - 0.05;
  const mats = useMemo(() => {
    const body = capsuleGeo(BW, BD, BH); const bb = body.boundingBox;
    return {
      body, bodyM: toon(L.coat, {map: L.coatTex, color2: L.trousers, split: 0.2, bmin: bb.min.toArray(), bsize: bb.getSize(new THREE.Vector3()).toArray()}),
      head: sphereZ(R), headM: toon('#faf7f2', {map: L.face, hair: L.hair, tint: 0.22, bmin: [-R, -R, -R], bsize: [2 * R, 2 * R, 2 * R]}),
      hat: toon(L.hatCol || '#000', {}), band: toon(L.band || '#c00', {}), shoe: toon('#0a0808', {}),
    };
  }, [look]);
  const shd = (sx) => [sx * (BW / 2 - 0.01), 0, cz + BH / 2 - 0.12 - hip0];
  const arm = (spec, sx) => {
    const [off, bend] = spec; const s = shd(sx); const hand = [s[0] + off[0] * sx, s[1] + off[1], s[2] + off[2]];
    const el = ik(s, hand, 0.165, 0.165, [bend[0] * sx, bend[1], bend[2]]);
    return {pts: [s, el.toArray(), hand], hand};
  };
  const aR = arm(armR, 1), aL = arm(armL, -1);
  const leg = (sx) => { const hip = [sx * 0.07, 0, 0]; const foot = [sx * 0.08, 0, 0.035 - (hip0 - bob)]; const k = ik(hip, foot, 0.235, 0.235, [sx * 0.25, -1, 0]); return [hip, k.toArray(), foot]; };
  return (
    <group position={pos} rotation={[0, 0, THREE.MathUtils.degToRad(rot)]}>
      <group position={[0, 0, hip0 + bob]} rotation={[THREE.MathUtils.degToRad(lean), 0, 0]}>
        <Inked geo={mats.body} mat={mats.bodyM} position={[0, 0, cz - hip0]} />
        <Noodle pts={leg(1)} r={0.017} /><Noodle pts={leg(-1)} r={0.017} />
        <mesh geometry={useMemo(() => sphereZ(1, 0.045, 0.072, 0.03), [])} material={mats.shoe} position={[0.08, -0.025, 0.035 - hip0 - bob]} />
        <mesh geometry={useMemo(() => sphereZ(1, 0.045, 0.072, 0.03), [])} material={mats.shoe} position={[-0.08, -0.025, 0.035 - hip0 - bob]} />
        <Noodle pts={aR.pts} r={0.016} /><Noodle pts={aL.pts} r={0.016} />
        <mesh position={aR.hand} material={inkBasic}><sphereGeometry args={[0.032, 16, 12]} /></mesh>
        <mesh position={aL.hand} material={inkBasic}><sphereGeometry args={[0.032, 16, 12]} /></mesh>
        {propR && <group position={aR.hand}>{propR}</group>}
        <group position={[0, 0, hz - hip0]} rotation={[THREE.MathUtils.degToRad(tilt - 0.8 * lean), 0, THREE.MathUtils.degToRad(turn)]}>
          <Inked geo={mats.head} mat={mats.headM} />
          {L.hat === 'peaked' && <>
            <Inked geo={useMemo(() => cylZ(R * 0.93, R * 0.5, 48, R * 1.06), [])} mat={mats.hat} position={[0, 0, R * 0.86]} />
            <Inked geo={useMemo(() => cylZ(R * 0.95, 0.04), [])} mat={mats.band} position={[0, 0, R * 0.68]} t={OUTLINE * 0.6} />
            <Inked geo={useMemo(() => { const g = cylZ(R * 0.8, 0.018); g.scale(1, 0.55, 1); return g; }, [])} mat={mats.shoe} position={[0, -R * 0.72, R * 0.6]} rotation={[THREE.MathUtils.degToRad(-14), 0, 0]} />
          </>}
        </group>
        {children}
      </group>
    </group>
  );
};
export const ARMS = {
  down: [[0.05, -0.02, -0.30], [1, 0.4, 0]], hips: [[0.03, -0.03, -0.22], [1, 0.1, 0.3]],
  reachdown: [[0.06, -0.20, -0.36], [1, 0, -0.5]], up: [[0.06, -0.14, 0.30], [1, 0.2, -0.6]],
  show: [[0.02, -0.28, 0.02], [1, 0, -0.8]], chin: [[-0.13, -0.18, 0.12], [0.6, 0, -1]],
};
export const lerpArm = (a, b, t) => [lerp3(a[0], b[0], t), lerp3(a[1], b[1], t)];

// ---------------------------------------------------------------- the tank farm
export const labelTex = (txt) => {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#e8e0c8'; x.fillRect(0, 0, 1024, 256); x.strokeStyle = '#2a1a14'; x.lineWidth = 18; x.strokeRect(9, 9, 1006, 238);
  x.fillStyle = '#9a1c1c'; x.font = 'bold 150px Arial Black, Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 512, 136);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
export const Tank = ({pos, r = 3, h = 6, col = '#b9b2a4', label, n}) => {
  const body = useMemo(() => cylZ(r, h, 64), [r, h]);
  const roof = useMemo(() => { const g = new THREE.ConeGeometry(r * 1.02, r * 0.32, 64); g.rotateX(Math.PI / 2); return g; }, [r]);
  const m = useMemo(() => toon(col, {tint: 0.5}), [col]);
  const lab = useMemo(() => label ? new THREE.MeshBasicMaterial({map: labelTex(label)}) : null, [label]);
  const bands = useMemo(() => cylZ(r * 1.012, 0.06, 64), [r]);
  const bm = useMemo(() => toon('#7d776c'), []);
  return (
    <group position={pos}>
      <Inked geo={body} mat={m} position={[0, 0, h / 2]} t={0.03} />
      <Inked geo={roof} mat={m} position={[0, 0, h + r * 0.16]} t={0.03} />
      {[0.25, 0.5, 0.75].map((k) => <Inked key={k} geo={bands} mat={bm} position={[0, 0, h * k]} t={0.012} />)}
      {lab && <mesh position={[0, -r * 1.015, h * 0.62]} rotation={[Math.PI / 2, 0, 0]} material={lab}><planeGeometry args={[r * 1.3, r * 0.33]} /></mesh>}
      {/* the ladder up the side and a little rail on top */}
      {Array.from({length: Math.floor(h / 0.45)}).map((_, i) => (
        <mesh key={i} position={[r * 0.72, -r * 0.7 - 0.06, 0.3 + i * 0.45]} rotation={[0, 0, Math.PI / 4]} material={bm}><boxGeometry args={[0.55, 0.07, 0.07]} /></mesh>))}
      {[-1, 1].map((s) => <mesh key={s} position={[r * 0.72 + s * 0.19, -r * 0.7 - 0.06 - s * 0.19 * 0, h / 2]} rotation={[0, 0, Math.PI / 4]} material={inkBasic}><boxGeometry args={[0.05, 0.05, h]} /></mesh>)}
    </group>
  );
};

