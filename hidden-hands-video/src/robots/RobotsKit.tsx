// @ts-nocheck
/**
 * Robots-what-if Three.js cast kit.
 * Same Ricks geometry as the Blender builder (RicksThreeKit), and the SAME painted PNG textures the user approved in Blender
 * (hair360_/coat360_/face_<role>_<expr>.png, served from --public-dir D:\robots-work\public).
 * Y-up, front = +Z. Blender (x, y, z) -> Three (x, z, -y); rotations about the vertical axis keep their sign.
 * Everything is driven per frame (pose props), so shots animate by computing props from useCurrentFrame().
 */
import * as THREE from 'three';
import React, {useMemo} from 'react';
import {staticFile, delayRender, continueRender} from 'remotion';
import {RicksInked, RicksHat, RICKS_LU, makeRicksHeadGeo, makeRicksBeanGeo, bodyHalfW, PLUM_HEX, getInkMat, getHullGeo} from '../three/RicksThreeKit';
import {CAST} from './castSpec';

// ------------------------------------------------------------------ textures (PNG, loaded once, render waits for them)
const _tex = {};
export const tex = (name) => {
  if (_tex[name]) return _tex[name];
  const h = delayRender('tex ' + name);
  const t = new THREE.TextureLoader().load(staticFile('tex/' + name + '.png'), () => continueRender(h), undefined, () => continueRender(h));
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (name.startsWith('hair360') || name.startsWith('coat360')) { t.wrapS = THREE.RepeatWrapping; }
  _tex[name] = t;
  return t;
};
// warm every texture of the cast up front so no frame renders before its textures exist
export const preloadCast = (roles = Object.keys(CAST)) => {
  for (const r of roles) {
    tex('hair360_' + r); tex('coat360_' + r);
    for (const f of CAST[r].faces) tex(`face_${r}_${f}`);
  }
};

// ------------------------------------------------------------------ toon material (Ricks ramp) + optional screen glow
const VS = `varying vec3 vN; varying vec3 vObj; varying vec3 vObjN; varying vec2 vUv;
void main(){ vUv=uv; vObj=position; vObjN=normal; vN=normalize(mat3(modelMatrix)*normal);
gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`;
const FS = `uniform vec3 baseCol; uniform vec3 keyDir; uniform vec3 keyCol; uniform float keyI; uniform vec3 ambCol; uniform float ambI;
uniform float tint; uniform float shadowLo; uniform vec3 rimRgb; uniform sampler2D wrapMap; uniform float useWrap;
uniform sampler2D frontMap; uniform float useFront; uniform vec3 bboxMin; uniform vec3 bboxSize; uniform float glow; uniform float exposure;
varying vec3 vN; varying vec3 vObj; varying vec3 vObjN; varying vec2 vUv;
void main(){
  vec3 col=baseCol; vec3 em=vec3(0.0);
  if(useWrap>0.5){ vec4 w=texture2D(wrapMap,vUv); col=mix(col,w.rgb,w.a); }
  if(useFront>0.5){ vec3 g=(vObj-bboxMin)/max(bboxSize,vec3(1e-4)); float fm=clamp((vObjN.z-0.06)/0.26,0.0,1.0);
    vec2 fuv=vec2(g.x,g.y);
    if(fuv.x>=0.0&&fuv.x<=1.0&&fuv.y>=0.0&&fuv.y<=1.0){ vec4 f=texture2D(frontMap,fuv); col=mix(col,f.rgb,f.a*fm);
      float sat=max(max(f.r,f.g),f.b)-min(min(f.r,f.g),f.b); em=f.rgb*f.a*fm*smoothstep(0.25,0.55,sat)*glow; } }
  vec3 nn=normalize(vN)*(gl_FrontFacing?1.0:-1.0);
  float d=max(dot(nn,keyDir),0.0); float b=keyI*d+ambI*0.45; float ramp=smoothstep(0.06,0.46,b);
  vec3 sh=vec3(min(1.0,shadowLo*1.02),shadowLo*0.99,shadowLo*0.95); vec3 shade=mix(sh,vec3(1.0),ramp);
  vec3 lc=keyCol*(keyI*d)+ambCol*ambI; float m=max(max(lc.r,lc.g),max(lc.b,0.05)); vec3 lt=mix(vec3(1.0),min(lc/m,vec3(1.0)),tint);
  float sideW=smoothstep(-0.15,0.95,nn.x);
  vec3 c=col*lt*shade*mix(vec3(1.0),rimRgb,sideW*0.35)*exposure + em;
  gl_FragColor=vec4(c,1.0);
#include <colorspace_fragment>
}`;
const DUMMY = (() => { const t = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); t.needsUpdate = true; return t; })();
export const EXPOSURE = {value: 1.0};
export const toonMat = (hex, o = {}) => new THREE.ShaderMaterial({
  vertexShader: VS, fragmentShader: FS,
  uniforms: {
    baseCol: {value: new THREE.Color(hex)}, keyDir: RICKS_LU.keyDir, keyCol: RICKS_LU.keyCol, keyI: RICKS_LU.keyI,
    ambCol: RICKS_LU.ambCol, ambI: RICKS_LU.ambI, tint: {value: o.tint ?? 0.36}, shadowLo: {value: o.shadowLo ?? 0.8},
    rimRgb: {value: new THREE.Color(o.rim ?? '#E6D6D2')}, wrapMap: {value: o.wrapMap || DUMMY}, useWrap: {value: o.wrapMap ? 1 : 0},
    frontMap: {value: o.frontMap || DUMMY}, useFront: {value: o.frontMap ? 1 : 0},
    bboxMin: {value: new THREE.Vector3(...(o.bmin || [-1, -1, -1]))}, bboxSize: {value: new THREE.Vector3(...(o.bsize || [2, 2, 2]))},
    glow: {value: o.glow ?? 0}, exposure: EXPOSURE,
  },
});
const _mats = {};
const cachedMat = (key, fn) => (_mats[key] ||= fn());

// ------------------------------------------------------------------ limbs
const IK = (A, C, l1, l2, bend) => {
  const a = new THREE.Vector3(...A), c = new THREE.Vector3(...C), b = new THREE.Vector3(...bend);
  const d = c.clone().sub(a); const dist = Math.min(d.length(), l1 + l2 - 1e-4) || 1e-4; const u = d.clone().normalize();
  const aa = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist); const h = Math.sqrt(Math.max(0, l1 * l1 - aa * aa));
  const perp = b.sub(u.clone().multiplyScalar(b.dot(u))); if (perp.length() < 1e-6) perp.set(0, 0, 1); perp.normalize();
  return a.clone().add(u.multiplyScalar(aa)).add(perp.multiplyScalar(h)).toArray();
};
const Tube = ({pts, r, mat}) => {
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 20, r, 10, false),
    [pts.map((p) => p.map((v) => v.toFixed(4)).join(',')).join('|'), r]);
  return <mesh geometry={geo} material={mat} castShadow />;
};
const PLUM_MAT = new THREE.MeshBasicMaterial({color: PLUM_HEX});

// arm targets (body space, y up, front +z). `p` is a pose name or an explicit [x,y,z] target
const armTarget = (p, sx, BW, BH, BD) => {
  if (Array.isArray(p)) return [[sx * p[0], p[1], p[2]], [sx * 0.8, -0.5, 0]];
  const yc = BH * 0.5; const side = (yn) => sx * (bodyHalfW(BW, yn) + 0.014);
  switch (p) {
    case 'hips': return [[side(-0.28), yc - BH * 0.14, 0.02], [sx, -0.3, -0.1]];
    case 'belly': return [[sx * BW * 0.14, yc - BH * 0.18, BD * 0.52], [sx * 0.9, -0.5, 0]];
    case 'chest': return [[sx * BW * 0.16, yc + BH * 0.10, BD * 0.55], [sx * 0.85, -0.6, 0.1]];
    case 'hold': return [[sx * BW * 0.28, yc - BH * 0.02, BD * 0.78], [sx * 0.9, -0.6, 0]];
    case 'type': return [[sx * BW * 0.30, yc - BH * 0.06, BD * 0.95], [sx * 0.9, -0.7, 0]];
    case 'show': return [[sx * BW * 0.54, yc + BH * 0.12, BD * 0.74], [sx * 0.8, -0.8, -0.1]];
    case 'point': return [[sx * BW * 0.46, yc + BH * 0.10, BD * 1.05], [sx * 0.8, -0.7, 0]];
    case 'up': return [[sx * BW * 0.72, yc + BH * 0.84, BD * 0.22], [sx, -0.25, -0.15]];
    case 'wave': return [[sx * BW * 0.92, yc + BH * 0.62, BD * 0.20], [sx, -0.6, 0]];
    case 'shrug': return [[sx * BW * 0.95, yc + BH * 0.12, BD * 0.30], [sx * 0.3, -1, 0]];
    case 'tap': return [[sx * BW * 0.60, yc + BH * 0.55, BD * 0.70], [sx * 0.8, -0.6, 0]];
    default: return [[side(-0.42) + sx * 0.05, yc - BH * 0.32, 0.01], [sx * 0.7, 0, -0.5]];
  }
};
const lerp3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/**
 * Actor: a Ricks human or robot.
 * props: role, face, position [x,y,z], rotY (deg), armL/armR (pose name or [x,y,z]), armMix {L:[from,to,t]} optional,
 *        walk (phase radians or null), stride, lean, headTilt, headTurn, bob, sit (seat height, legs bent forward)
 */
export const Actor = ({role, face, position = [0, 0, 0], rotY = 0, armL = 'down', armR = 'down', walk = null, stride = 0.16,
  lean = 0, headTilt = 0, headTurn = 0, bob = 0, sit = 0, breathe = 0, legs = 'stand', visible = true, side = 0, propL = null, propR = null, noFan = false}) => {
  const s = CAST[role];
  const W = s.W, HH = W * s.hh, D = W * 0.88, BW = W * s.bw, BH = W * s.bh, BD = BW * 0.84, LEG = BH * s.leg;
  const limbR = W * 0.036 * (s.robot ? 1.25 : 1), inkT = W * 0.034;
  const fname = s.faces.includes(face) ? face : s.faces[0];

  const geo = useMemo(() => ({head: makeRicksHeadGeo(W, HH, D), body: makeRicksBeanGeo(BW, BH, BD)}), [role]);
  const headMat = cachedMat(`head_${role}_${fname}`, () => {
    const bb = geo.head.boundingBox;
    return toonMat(s.robot ? '#FFFFFF' : '#FFF5EA', {
      tint: 0.28, shadowLo: 0.87, rim: '#F6DFCC', wrapMap: tex('hair360_' + role), frontMap: tex(`face_${role}_${fname}`),
      bmin: bb.min.toArray(), bsize: bb.getSize(new THREE.Vector3()).toArray(), glow: s.robot ? 1.1 : 0,
    });
  });
  const bodyMat = cachedMat(`body_${role}`, () => toonMat('#888888', {tint: 0.40, shadowLo: 0.78, rim: '#BDB3BD', wrapMap: tex('coat360_' + role)}));
  const limbMat = s.robot ? cachedMat('robot_limb', () => toonMat('#5B606C', {tint: 0.2, shadowLo: 0.7})) : PLUM_MAT;
  const handMat = s.robot ? cachedMat('hand_' + role, () => toonMat(s.accent, {tint: 0.3})) : PLUM_MAT;

  // ---- legs (walk cycle or stand / step / sit)
  const hipDx = BW * 0.24; const seg = (LEG + 0.025) * 0.502;
  const hipY = (sit ? sit + 0.03 : LEG + 0.025 + (walk != null ? Math.abs(Math.cos(walk)) * 0.012 - 0.006 : 0)) - (legs?.hipDrop ?? 0);
  const leg = (sx) => {
    const hip = [sx * hipDx, hipY, 0];
    const plantedFoot = legs?.feet?.[sx < 0 ? 0 : 1];
    let ank;
    if (plantedFoot) ank = plantedFoot.ankle;
    else if (sit) ank = [sx * (hipDx + 0.02), 0.022, seg * 0.95];
    else if (walk != null) {
      const ph = walk + (sx > 0 ? Math.PI : 0);
      ank = [sx * (hipDx + 0.015), 0.022 + Math.max(0, Math.sin(ph)) * 0.06, Math.cos(ph) * stride];
    } else if (legs === 'step') ank = [sx * (hipDx + 0.02), 0.022, sx === 1 ? 0.08 : -0.06];
    else if (legs === 'wide') ank = [sx * (hipDx + 0.055), 0.022, 0.01];
    else ank = [sx * (hipDx + 0.022), 0.022, 0.01];
    const knee = sit ? [sx * hipDx, hipY + 0.01, seg * 0.95] : IK(hip, ank, seg, seg, plantedFoot?.bend ?? [sx * 0.12, 0, 1]);
    const toe = plantedFoot?.toe ?? [ank[0] + sx * 0.03, Math.max(0.018, ank[1] - 0.004), ank[2] + 0.088];
    return {pts: [hip, knee, ank], foot: [ank, lerp3(ank, toe, 0.5), toe], ank};
  };
  const L = leg(-1), R = leg(1);

  // ---- arms (+ swing while walking)
  const la = BH * 0.44;
  const arm = (pose, sx) => {
    const sh = [sx * (bodyHalfW(BW, 0.52) - 0.012), BH * 0.76, 0.008];
    let t, bend;
    if (pose && pose.old) {  // oilkit arm spec [offset from shoulder (Z-up, -Y front), bend], scaled to this rig
      const [off, b] = pose.old; const k = la / 0.165;
      t = [sh[0] + sx * off[0] * k, sh[1] + off[2] * k, sh[2] - off[1] * k]; bend = [b[0] * sx, b[2], -b[1]];
    } else [t, bend] = armTarget(pose, sx, BW, BH, BD);
    if (walk != null && (pose === 'down' || !pose)) t = [t[0], t[1], t[2] + Math.cos(walk + (sx > 0 ? 0 : Math.PI)) * 0.09];
    const el = IK(sh, t, la, la, bend);
    return {pts: [sh, el, t], hand: t};
  };
  const aL = arm(armL, -1), aR = arm(armR, 1);
  const d2r = THREE.MathUtils.degToRad;
  const br = 1 + Math.sin(breathe) * 0.012;

  return (
    <group position={position} rotation={[0, d2r(rotY), 0]} visible={visible}>
      {[L, R].map((l, i) => (
        <group key={i}>
          <Tube pts={l.pts} r={limbR * 1.02} mat={limbMat} />
          <Tube pts={l.foot} r={limbR * 1.04} mat={limbMat} />
          <mesh position={l.ank} material={limbMat}><sphereGeometry args={[limbR * 1.04, 12, 10]} /></mesh>
        </group>
      ))}
      <group position={[0, hipY - 0.025 + bob, 0]} rotation={[d2r(lean), 0, d2r(side)]}>
        <group scale={[1, br, 1]}>
          <RicksInked geo={geo.body} mat={bodyMat} outline={inkT} position={[0, BH * 0.5, 0]} />
          {s.extras && <BodyTraits ex={s.extras} BW={BW} BH={BH} BD={BD} inkT={inkT} />}
        </group>
        {[aL, aR].map((a, i) => (
          <group key={i}>
            <Tube pts={a.pts} r={limbR} mat={limbMat} />
            <mesh position={a.hand} material={handMat} castShadow><sphereGeometry args={[limbR * (s.robot ? 1.55 : 1.72), 16, 12]} /></mesh>
            {i === 1 && !noFan && s.extras && s.extras.includes('cardfan') && <CardFan p={a.hand} W={W} />}
            {(i === 0 ? propL : propR) && <group position={a.hand} rotation={[-Math.PI / 2, 0, 0]}>{i === 0 ? propL : propR}</group>}
          </group>
        ))}
        <group position={[0, BH * br + HH * 0.34, BD * 0.08]} rotation={[d2r(headTilt - lean * 0.7), d2r(headTurn), 0]}>
          <RicksInked geo={geo.head} mat={headMat} outline={inkT} />
          {s.robot ? <RobotParts s={s} W={W} HH={HH} inkT={inkT} off={fname === 'off'} /> : <Headwear s={s} W={W} HH={HH} D={D} inkT={inkT} />}
          {s.extras && <HeadTraits ex={s.extras} W={W} HH={HH} D={D} inkT={inkT} />}
        </group>
      </group>
    </group>
  );
};

const Headwear = ({s, W, HH, D, inkT}) => {
  if (s.hat === 'newsboy') return <Newsboy s={s} W={W} HH={HH} D={D} inkT={inkT} />;
  return <RicksHat spec={s} W={W} HH={HH} D={D} inkT={inkT} />;
};
const Newsboy = ({s, W, HH, D, inkT}) => {
  const g = useMemo(() => {
    const crown = new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2); crown.scale(W * 0.56, HH * 0.22, D * 0.60);
    const brim = new THREE.CylinderGeometry(W * 0.30, W * 0.30, 0.016, 32, 1, false, -Math.PI / 2, Math.PI); brim.scale(1, 1, 0.75);
    return {crown, brim};
  }, [W]);
  const m = cachedMat('newsboy_' + s.hatCol, () => toonMat(s.hatCol || '#5A4030', {tint: 0.3}));
  return (
    <group>
      <RicksInked geo={g.crown} mat={m} outline={inkT * 0.9} position={[0, HH * 0.26, -0.01]} rotation={[0.12, 0, 0]} />
      <RicksInked geo={g.brim} mat={m} outline={inkT * 0.7} position={[0, HH * 0.27, D * 0.42]} rotation={[0.18, 0, 0]} />
    </group>
  );
};

const RobotParts = ({s, W, HH, inkT, off}) => {
  const steel = cachedMat('robot_limb', () => toonMat('#5B606C', {tint: 0.2, shadowLo: 0.7}));
  const acc = cachedMat('acc_' + s.accent, () => toonMat(s.accent, {tint: 0.3}));
  const glowM = useMemo(() => new THREE.MeshBasicMaterial({color: off ? '#3A3F4A' : s.eye}), [s.eye, off]);
  const g = useMemo(() => ({
    stalk: new THREE.CylinderGeometry(W * 0.022, W * 0.022, W * 0.30, 12),
    ball: new THREE.SphereGeometry(W * 0.065, 20, 14),
    ear: new THREE.CylinderGeometry(W * 0.13, W * 0.13, W * 0.07, 28),
  }), [W]);
  const top = HH * 0.5;
  return (
    <group>
      <RicksInked geo={g.stalk} mat={steel} outline={inkT * 0.6} position={[0, top + W * 0.13, 0]} />
      <mesh geometry={g.ball} material={glowM} position={[0, top + W * 0.30, 0]} />
      <mesh geometry={getHullGeo(g.ball)} material={getInkMat(inkT * 0.7)} position={[0, top + W * 0.30, 0]} />
      {[-1, 1].map((sx) => (
        <RicksInked key={sx} geo={g.ear} mat={acc} outline={inkT * 0.7} position={[sx * W * 0.50, 0, 0]} rotation={[0, 0, Math.PI / 2]} />
      ))}
    </group>
  );
};

// ------------------------------------------------------------------ role traits (what tells you who they are at a glance)
const sphG = (r) => new THREE.SphereGeometry(r, 18, 12);
const TraitMesh = ({g, m, p, r = [0, 0, 0], sc = [1, 1, 1], ink}) => (
  <group position={p} rotation={r} scale={sc}>
    <mesh geometry={g} material={m} castShadow />
    {ink > 0 && <mesh geometry={getHullGeo(g)} material={getInkMat(ink)} />}
  </group>
);
const HeadTraits = ({ex, W, HH, D, inkT}) => {
  const g = useMemo(() => ({
    lens: (() => { const x = new THREE.CapsuleGeometry(W * 0.11, W * 0.07, 6, 18); x.rotateZ(Math.PI / 2); x.scale(1, 0.9, 0.28); return x; })(),
    bar: new THREE.BoxGeometry(W * 0.12, W * 0.025, W * 0.02),
    arm: new THREE.BoxGeometry(W * 0.02, W * 0.022, D * 0.42),
    hoop: new THREE.TorusGeometry(W * 0.055, W * 0.014, 8, 20),
    petal: sphG(W * 0.045), dot: sphG(W * 0.03),
    brim: (() => { const x = new THREE.CylinderGeometry(W * 0.5, W * 0.5, W * 0.02, 32, 1, false, -Math.PI * 0.42, Math.PI * 0.84); x.scale(1, 1, 1.05); return x; })(),
    band: new THREE.CylinderGeometry(W * 0.515, W * 0.515, W * 0.07, 36, 1, true),
    wigTop: sphG(1), curl: sphG(W * 0.085),
  }), [W]);
  const m = useMemo(() => ({
    shade: toonMat('#14141C', {tint: 0.1, shadowLo: 0.7}), glint: new THREE.MeshBasicMaterial({color: '#BFD8FF'}),
    gold: toonMat('#E8B53A', {tint: 0.2}), pink: toonMat('#F06A9A', {tint: 0.2}), yel: toonMat('#FFE07A', {tint: 0.2}),
    visor: new THREE.MeshStandardMaterial({color: '#2FA866', transparent: true, opacity: 0.82, roughness: 0.4, side: THREE.DoubleSide}),
    vband: toonMat('#1E7A48', {tint: 0.2}), wig: toonMat('#F3F0E8', {tint: 0.25, shadowLo: 0.86}),
  }), []);
  const zf = D * 0.5;
  const out = [];
  if (ex.includes('shades')) {
    [-1, 1].forEach((sx) => {
      out.push(<TraitMesh key={'l' + sx} g={g.lens} m={m.shade} p={[sx * W * 0.165, HH * 0.01, zf * 1.03]} r={[0, sx * 0.36, 0]} ink={inkT * 0.45} />);
      out.push(<mesh key={'g' + sx} geometry={g.dot} material={m.glint} position={[sx * W * 0.16 - W * 0.05, HH * 0.03, zf * 1.1]} scale={[1, 0.6, 0.3]} />);
    });
    out.push(<mesh key="br" geometry={g.bar} material={m.shade} position={[0, HH * 0.03, zf * 1.08]} />);
  }
  if (ex.includes('earrings')) [-1, 1].forEach((sx) => out.push(<TraitMesh key={'e' + sx} g={g.hoop} m={m.gold} p={[sx * W * 0.5, -HH * 0.2, 0]} r={[0, Math.PI / 2, 0]} ink={inkT * 0.3} />));
  if (ex.includes('flower')) {
    for (let k = 0; k < 5; k++) { const a = k * Math.PI * 2 / 5; out.push(<TraitMesh key={'p' + k} g={g.petal} m={m.pink} p={[W * 0.34 + Math.cos(a) * W * 0.05, HH * 0.36 + Math.sin(a) * W * 0.05, -D * 0.05]} ink={inkT * 0.3} />); }
    out.push(<mesh key="pc" geometry={g.dot} material={m.yel} position={[W * 0.34, HH * 0.36, -D * 0.02]} />);
  }
  if (ex.includes('visor')) {
    out.push(<TraitMesh key="vb" g={g.band} m={m.vband} p={[0, HH * 0.26, 0]} sc={[1, 1, D / W]} ink={inkT * 0.5} />);
    out.push(<TraitMesh key="vv" g={g.brim} m={m.visor} p={[0, HH * 0.31, D * 0.12]} r={[0.42, 0, 0]} ink={inkT * 0.5} />);
  }
  if (ex.includes('wig')) {
    out.push(<TraitMesh key="wt" g={g.wigTop} m={m.wig} p={[0, HH * 0.2, -D * 0.04]} sc={[W * 0.56, HH * 0.36, D * 0.56]} ink={inkT * 0.8} />);
    [-1, 1].forEach((sx) => [0, 1, 2].forEach((k) => out.push(
      <TraitMesh key={`c${sx}${k}`} g={g.curl} m={m.wig} p={[sx * W * 0.5, HH * (0.08 - k * 0.15), -D * 0.08]} sc={[1, 0.85, 1.15]} ink={inkT * 0.5} />)));
    [0, 1].forEach((k) => out.push(<TraitMesh key={'bk' + k} g={g.curl} m={m.wig} p={[0, -HH * (0.05 + k * 0.15), -D * 0.5]} ink={inkT * 0.5} />));
  }
  return <group>{out}</group>;
};
const BodyTraits = ({ex, BW, BH, BD, inkT}) => {
  const zAt = (yn) => bodyHalfW(BW, yn) * BD / BW;
  const g = useMemo(() => ({wing: new THREE.ConeGeometry(BW * 0.09, BW * 0.16, 4), knot: sphG(BW * 0.04), badge: new THREE.BoxGeometry(BW * 0.16, BW * 0.11, BW * 0.03)}), [BW]);
  const m = useMemo(() => ({tie: toonMat('#16141A', {tint: 0.1}), gold: toonMat('#F0C040', {tint: 0.15})}), []);
  const out = [];
  if (ex.includes('bowtie')) {
    const y = BH * 0.9, z = zAt(0.8) + 0.012;
    [-1, 1].forEach((sx) => out.push(<TraitMesh key={'w' + sx} g={g.wing} m={m.tie} p={[sx * BW * 0.08, y, z]} r={[0, 0, sx * Math.PI / 2]} ink={inkT * 0.4} />));
    out.push(<TraitMesh key="k" g={g.knot} m={m.tie} p={[0, y, z + 0.005]} ink={inkT * 0.4} />);
  }
  if (ex.includes('spadepin')) out.push(<group key="sp" position={[BW * 0.2, BH * 0.68, zAt(0.36) + 0.01]} rotation={[-0.25, 0, 0]}>
    <mesh><circleGeometry args={[BW * 0.085, 24]} /><meshBasicMaterial color="#F0C040" /></mesh>
    <mesh position={[0, 0, 0.002]}><circleGeometry args={[BW * 0.065, 24]} /><meshBasicMaterial color="#1A1420" /></mesh>
    <Sign2 txt={'♠'} s={BW * 0.11} /></group>);
  if (ex.includes('badge')) out.push(<TraitMesh key="b" g={g.badge} m={m.gold} p={[-BW * 0.2, BH * 0.7, zAt(0.4) + 0.008]} r={[-0.25, 0, 0]} ink={inkT * 0.4} />);
  return <group>{out}</group>;
};

// a fan of 5 playing cards held up in the hand (dealer trait)
const cardTex = (() => { let t = null; return () => {
  if (t) return t; const cv = document.createElement('canvas'); cv.width = 128; cv.height = 180; const x = cv.getContext('2d');
  x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, 128, 180); x.strokeStyle = '#2D1E28'; x.lineWidth = 8; x.strokeRect(4, 4, 120, 172);
  x.fillStyle = '#C8202C'; x.font = 'bold 70px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('♥', 64, 96);
  x.font = 'bold 34px Arial'; x.fillText('A', 26, 30);
  t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }; })();
const CardFan = ({p, W}) => {
  const m = useMemo(() => new THREE.MeshBasicMaterial({map: cardTex(), side: THREE.DoubleSide}), []);
  const back = useMemo(() => toonMat('#6A3FB0', {tint: 0.2}), []);
  const g = useMemo(() => new THREE.PlaneGeometry(W * 0.2, W * 0.28), [W]);
  return (
    <group position={[p[0], p[1] + W * 0.08, p[2] + 0.02]}>
      {[-2, -1, 0, 1, 2].map((k) => (
        <group key={k} rotation={[0, 0, -k * 0.22]}>
          <mesh geometry={g} material={k === 2 ? m : back} position={[0, W * 0.1, k * 0.002]} />
          <mesh geometry={getHullGeo(g)} material={getInkMat(0.004)} position={[0, W * 0.1, k * 0.002 - 0.001]} />
        </group>
      ))}
    </group>
  );
};

const _sg = {};
const Sign2 = ({txt, s}) => {
  const m = (_sg[txt] ||= (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d');
    x.fillStyle = '#F0C040'; x.font = 'bold 110px Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 64, 70);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshBasicMaterial({map: t, transparent: true}); })());
  return <mesh material={m} position={[0, 0, 0.004]}><planeGeometry args={[s, s]} /></mesh>;
};
