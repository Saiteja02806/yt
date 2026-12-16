// @ts-nocheck
// Episode 9 kit additions (23 Nov 2026): the full character (faces, hats, walking), camera, sky, cards, props.
// Builds on oilkit.tsx (toon shading, ink hull, GPU edges). Coordinates are Blender-style (z up, front = -y).
import * as THREE from 'three';
import React, {useMemo} from 'react';
import {useThree} from '@react-three/fiber';
import {ARMS, R, OUTLINE, toon, Inked, capsuleGeo, sphereZ, cylZ, ik, Noodle, inkBasic, ease, lerp, lerp3, lerpArm} from './oilkit';

export const LOOKS9 = {
  inspector: {coat: '#3361c7', trousers: '#3361c7', hair: '#5c3317', base: 'inspector', hat: 'peaked', hatCol: '#141a33', band: '#ecc04d'},
  dealer: {coat: '#94212b', trousers: '#94212b', hair: '#141212', base: 'dealer', hat: 'bowler', hatCol: '#1a1718', band: '#c8a032'},
  banker: {coat: '#4d9e6b', trousers: '#4d9e6b', hair: '#c7c7c2', base: 'banker', hat: 'none'},
};
export const ARMS9 = {
  ...ARMS,
  phone: [[0.10, -0.03, 0.33], [1, 0.3, -0.6]], point: [[0.30, -0.12, 0.05], [0, 0, -1]], point_fwd: [[0.06, -0.30, 0.04], [1, 0, -0.6]],
  hold: [[-0.09, -0.24, -0.12], [1, 0, -0.5]], push: [[0.06, -0.34, -0.02], [1, 0, -0.5]], shrug: [[0.22, -0.08, -0.03], [0.2, 0, -1]],
  stamp_up: [[0.04, -0.26, 0.18], [1, 0, -0.6]], stamp_down: [[0.04, -0.30, -0.14], [1, 0, -0.6]],
  climb_hi: [[0.04, -0.16, 0.36], [1, 0.3, -0.6]], climb_lo: [[0.04, -0.18, 0.10], [1, 0.3, -0.6]],
  count: [[-0.06, -0.24, -0.06], [1, 0, -0.6]], grip_bar: [[0.08, -0.22, 0.14], [1, 0, -0.6]], cheer: [[0.12, -0.04, 0.32], [1, 0, -0.5]],
};
const faceMats = {};
const headMat = (look, face) => {
  const k = look + face;
  if (!faceMats[k]) faceMats[k] = toon('#faf7f2', {map: `face_${LOOKS9[look].base}_${face}.png`, hair: LOOKS9[look].hair, tint: 0.22, bmin: [-R, -R, -R], bsize: [2 * R, 2 * R, 2 * R]});
  return faceMats[k];
};
const bodyCache = {};
const kitFor = (look) => {
  if (!bodyCache[look]) {
    const L = LOOKS9[look];
    const body = capsuleGeo(0.27, 0.22, 0.5); const bb = body.boundingBox;
    const brim = cylZ(R * 1.34, 0.02); brim.scale(1, 0.94, 1);
    const peak = cylZ(R * 0.8, 0.018); peak.scale(1, 0.55, 1);
    bodyCache[look] = {body, bodyM: toon(L.coat, {map: `coat_${L.base}.png`, color2: L.trousers, split: 0.2, bmin: bb.min.toArray(), bsize: bb.getSize(new THREE.Vector3()).toArray()}),
      bun: sphereZ(R * 0.46), head: sphereZ(R), hat: toon(L.hatCol || '#000'), band: toon(L.band || '#c00'), shoe: toon('#0a0808'),
      crown: sphereZ(1, R * 0.97, R * 0.97, R * 0.78), brim, bband: cylZ(R * 0.94, 0.05), pk: cylZ(R * 0.93, R * 0.5, 48, R * 1.06),
      pband: cylZ(R * 0.95, 0.04), peak, shoeG: sphereZ(1, 0.045, 0.072, 0.03)};
  }
  return bodyCache[look];
};
// a whole character. walk = step phase (0..1 per step pair) when walking, null when standing
export const Person = ({look, face, pos = [0, 0, 0], rot = 0, armR = ARMS9.down, armL = ARMS9.down, lean = 0, side = 0, turn = 0, tilt = 0,
                        walk = null, bob = 0, propR, propL, children}) => {
  const L = LOOKS9[look]; const M = kitFor(look);
  const BW = 0.27, BH = 0.5, LEG = 0.44; const cz = LEG - 0.03 + BH / 2, hip0 = LEG + 0.03, hz = cz + BH / 2 + R - 0.05;
  let bobW = bob, sideW = side;
  const feet = [1, -1].map((sx) => {
    if (walk === null) return [sx * 0.08, 0, 0.035];
    const ph = walk + (sx > 0 ? 0 : 0.5);
    return [sx * 0.08, -0.12 * Math.cos(2 * Math.PI * ph), 0.035 + 0.05 * Math.max(0, Math.sin(2 * Math.PI * ph))];
  });
  if (walk !== null) { bobW += 0.012 * Math.abs(Math.sin(2 * Math.PI * walk)); sideW += 3 * Math.sin(2 * Math.PI * walk); }
  const shd = (sx) => [sx * (BW / 2 - 0.01), 0, cz + BH / 2 - 0.12 - hip0];
  const arm = (spec, sx) => {
    const [off, bend] = spec; const s = shd(sx); const hand = [s[0] + off[0] * sx, s[1] + off[1], s[2] + off[2]];
    const el = ik(s, hand, 0.165, 0.165, [bend[0] * sx, bend[1], bend[2]]);
    return {pts: [s, el.toArray(), hand], hand};
  };
  const aR = arm(armR, 1), aL = arm(armL, -1);
  const d2r = THREE.MathUtils.degToRad;
  const hipZ = hip0 + bobW;
  const leg = (sx, i) => { const f = feet[i]; const hip = [sx * 0.07, 0, 0]; const foot = [f[0], f[1], f[2] - hipZ]; const k = ik(hip, foot, 0.235, 0.235, [sx * 0.25, -1, 0.1]); return [hip, k.toArray(), foot]; };
  return (
    <group position={pos} rotation={[0, 0, d2r(rot)]}>
      {[0, 1].map((i) => <mesh key={i} geometry={M.shoeG} material={M.shoe} position={[feet[i][0], feet[i][1] - 0.025, feet[i][2]]} />)}
      <group position={[0, 0, hipZ]} rotation={[d2r(lean), d2r(sideW), 0]}>
        <Inked geo={M.body} mat={M.bodyM} position={[0, 0, cz - hip0]} />
        <Noodle pts={leg(1, 0)} r={0.017} /><Noodle pts={leg(-1, 1)} r={0.017} />
        <Noodle pts={aR.pts} r={0.016} /><Noodle pts={aL.pts} r={0.016} />
        <mesh position={aR.hand} material={inkBasic}><sphereGeometry args={[0.032, 16, 12]} /></mesh>
        <mesh position={aL.hand} material={inkBasic}><sphereGeometry args={[0.032, 16, 12]} /></mesh>
        {propR && <group position={aR.hand}>{propR}</group>}
        {propL && <group position={aL.hand}>{propL}</group>}
        <group position={[0, 0, hz - hip0]} rotation={[d2r(tilt - 0.8 * lean), d2r(-0.6 * sideW), d2r(turn)]}>
          <Inked geo={M.head} mat={headMat(look, face)} />
          {L.hat === 'peaked' && <>
            <Inked geo={M.pk} mat={M.hat} position={[0, 0, R * 0.86]} />
            <Inked geo={M.pband} mat={M.band} position={[0, 0, R * 0.68]} t={OUTLINE * 0.6} />
            <Inked geo={M.peak} mat={M.shoe} position={[0, -R * 0.72, R * 0.6]} rotation={[d2r(-14), 0, 0]} />
          </>}
          {L.hat === 'bun' && <Inked geo={M.bun} mat={M.hat} position={[0, R * 0.55, R * 0.72]} />}
          {L.hat === 'bowler' && <>
            <Inked geo={M.crown} mat={M.hat} position={[0, 0, R * 0.74]} />
            <Inked geo={M.brim} mat={M.hat} position={[0, 0, R * 0.64]} />
            <Inked geo={M.bband} mat={M.band} position={[0, 0, R * 0.72]} t={OUTLINE * 0.6} />
          </>}
        </group>
        {children}
      </group>
    </group>
  );
};
// keyframe helpers: keys = [[time, value], ...], eased between keys
export const armAt = (keys, t) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, a] = keys[i], [t1, b] = keys[i + 1];
    if (t <= t1) return lerpArm(a, b, ease((t - t0) / Math.max(t1 - t0, 1e-6)));
  }
  return keys[keys.length - 1][1];
};
export const numAt = (keys, t) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, a] = keys[i], [t1, b] = keys[i + 1];
    const u = ease((t - t0) / Math.max(t1 - t0, 1e-6));
    if (t <= t1) return Array.isArray(a) ? lerp3(a, b, u) : lerp(a, b, u);
  }
  return keys[keys.length - 1][1];
};
export const CameraRig9 = ({pos, target, lens, roll = 0}) => {
  const {camera} = useThree();
  const b2t = (v) => new THREE.Vector3(v[0], v[2], -v[1]);
  camera.position.copy(b2t(pos)); camera.up.set(0, 1, 0); camera.lookAt(b2t(target)); camera.rotateZ(THREE.MathUtils.degToRad(roll));
  camera.fov = 2 * Math.atan(18 / lens) * 180 / Math.PI; camera.near = 0.03; camera.far = 500; camera.updateProjectionMatrix();
  return null;
};
export const Sky9 = ({top = [0.10, 0.16, 0.38], hor = [0.98, 0.62, 0.36]}) => {
  const m = useMemo(() => new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false,
    uniforms: {top: {value: new THREE.Vector3(...top)}, hor: {value: new THREE.Vector3(...hor)}},
    vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform vec3 top; uniform vec3 hor; varying vec3 p; void main(){ float h = clamp(p.y * 1.6 + 0.15, 0.0, 1.0); gl_FragColor = vec4(mix(hor, top, h), 1.0);
#include <colorspace_fragment>
}`}), [top.join(), hor.join()]);
  return <mesh material={m}><sphereGeometry args={[400, 32, 16]} /></mesh>;
};
export const textTex = (lines, {w = 1024, h = 512, bg = '#efe6cf', fg = '#2a1a14', font = 'bold 120px Arial', border = true} = {}) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  if (bg) { x.fillStyle = bg; x.fillRect(0, 0, w, h); }
  if (border) { x.strokeStyle = fg; x.lineWidth = 16; x.strokeRect(8, 8, w - 16, h - 16); }
  x.fillStyle = fg; x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle';
  lines.forEach((l, i) => {
    const y = h * (i + 1) / (lines.length + 1);
    if (l === '@tick') {            // a drawn tick: no font in headless Chrome has the check glyph (it drew a square-root sign)
      x.strokeStyle = '#1f8a3a'; x.lineWidth = h * 0.09; x.lineCap = 'round'; x.lineJoin = 'round';
      x.beginPath(); x.moveTo(w / 2 - h * 0.18, y); x.lineTo(w / 2 - h * 0.04, y + h * 0.13); x.lineTo(w / 2 + h * 0.22, y - h * 0.17); x.stroke();
    } else x.fillText(l, w / 2, y);
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
// a flat drawn card (paper, sign, label) facing -y in Blender coords
export const Card = ({txt, opts, size, ...p}) => {
  const m = useMemo(() => new THREE.MeshBasicMaterial({map: textTex(txt, opts), transparent: !!(opts && opts.bg === null)}), [JSON.stringify(txt), JSON.stringify(opts)]);
  return <mesh rotation={[Math.PI / 2, 0, 0]} material={m} {...p}><planeGeometry args={size} /></mesh>;
};
const propM = {};
export const pm = (k, hex, o) => (propM[k] = propM[k] || toon(hex, o));
const G = {};
const geo = (k, f) => (G[k] = G[k] || f());
export const CashStack = ({n = 1, ...p}) => (
  <group {...p}>
    {Array.from({length: n}).map((_, i) => (
      <group key={i} position={[(i % 3) * 0.17 - 0.17, (Math.floor(i / 3) % 2) * 0.09, Math.floor(i / 6) * 0.05]}>
        <Inked geo={geo('cash', () => new THREE.BoxGeometry(0.155, 0.07, 0.045))} mat={pm('cash', '#7fae6a', {tint: 0.3})} t={0.004} />
        <mesh geometry={geo('band', () => new THREE.BoxGeometry(0.03, 0.074, 0.048))} material={pm('cashband', '#e8d9a8')} />
      </group>))}
  </group>
);
export const Stick = ({oil = true}) => (
  <group>
    <Inked geo={geo('stickTop', () => cylZ(0.018, 0.5, 10))} mat={pm('wood', '#8a5a2b')} position={[0, 0, 0.1]} t={0.006} />
    <Inked geo={geo('stickLow', () => cylZ(0.021, 1.6, 10))} mat={oil ? pm('oil', '#e0a72e', {tint: 0.3}) : pm('wood', '#8a5a2b')} position={[0, 0, -0.95]} t={0.006} />
  </group>
);
export const Clipboard = (p) => (
  <group {...p}>
    <Inked geo={geo('board', () => new THREE.BoxGeometry(0.22, 0.012, 0.3))} mat={pm('board', '#8a5a2b')} t={0.005} />
    <Card txt={['TANK FULL', '@tick']} opts={{font: 'bold 130px Arial', bg: '#f3eee0'}} size={[0.19, 0.24]} position={[0, -0.008, -0.01]} />
  </group>
);
export const OILC = '#e0a72e', WATERC = '#4f86c6';
