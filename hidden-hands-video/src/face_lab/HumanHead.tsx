// @ts-nocheck
// Face Lab (8 Dec 2026): an experimental HUMAN-LIKE head, sculpted in code with real facial structure
// (not a painted face on a ball). Head space: chin y = -1, crown y = +1, face looks down +z, head half-width ~0.76.
// Classical proportions it is built on:
//   - eye line at half the head height (y 0)
//   - thirds: hairline 0.74 -> brow 0.16 -> nose base -0.42 -> chin -1 (three equal parts)
//   - head width = five eye widths (eye 0.30 wide, eyes at x +-0.30, one eye apart)
//   - mouth line one third of the way from nose base to chin (y -0.61)
//   - ears from brow line to nose base, just behind the head's middle
// Real parts: eye sockets, brow ridge, temples, cheekbones, nose bridge/tip/wings, philtrum, lips, chin, jaw.
// Eyes are real eyeballs (iris + pupil + cornea + catchlight) with upper/lower lids -> gaze, blink, squint.
// Expression inputs: smile (-1 frown .. 1), jaw (0..1 open), browIn (angry/worried inner brows), browUp, lids, gaze.
import React, {useMemo} from 'react';
import * as THREE from 'three';

const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ss = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const g = (dx, dy, sx, sy) => Math.exp(-((dx * dx) / (sx * sx) + (dy * dy) / (sy * sy)));
const slope = (T, i) => { const a = T[Math.max(0, i - 1)], b = T[Math.min(T.length - 1, i + 1)]; return (b[1] - a[1]) / (b[0] - a[0]); };
const tab = (T, y) => { if (y <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (y <= T[i][0]) { const [y0, a] = T[i - 1], [y1, b] = T[i]; const h = y1 - y0, u = (y - y0) / h;
  const m0 = slope(T, i - 1) * h, m1 = slope(T, i) * h; return (2 * u ** 3 - 3 * u * u + 1) * a + (u ** 3 - 2 * u * u + u) * m0 + (-2 * u ** 3 + 3 * u * u) * b + (u ** 3 - u * u) * m1; } return T[T.length - 1][1]; };

// half-width, front depth, back depth of the skull + face at each height (chin -1 .. crown 1)
const RX = [[-1, 0.30], [-0.92, 0.36], [-0.8, 0.46], [-0.65, 0.58], [-0.45, 0.68], [-0.25, 0.73], [-0.05, 0.75], [0.2, 0.76], [0.5, 0.78], [1, 0.78]];
const RZF = [[-1, 0.55], [-0.92, 0.70], [-0.8, 0.76], [-0.6, 0.80], [-0.4, 0.82], [-0.1, 0.84], [0.2, 0.86], [0.5, 0.84], [1, 0.8]];
const RZB = [[-1, 0.40], [-0.6, 0.55], [-0.3, 0.80], [0, 0.98], [0.3, 1.0], [0.6, 0.92], [1, 0.8]];
const closure = (y) => (y > 0.35 ? Math.sqrt(cl(1 - ((y - 0.35) / 0.65) ** 2)) : y < -0.92 ? Math.sqrt(cl(1 - ((y + 0.92) / 0.08) ** 2)) : 1);

// the face sculpt: displacement (forward) of the front surface at (x, y), plus the expression's vertical pulls
export const faceDisp = (x, y, e = {}) => {
  const ax = Math.abs(x), sm = e.smile || 0;
  let d = 0;
  if (!e.noSocket) d += -0.13 * g(ax - 0.30, y - 0.0, 0.16, 0.115);   // eye sockets
  d += 0.045 * g(ax - 0.28, y - 0.17, 0.20, 0.05);                // brow ridge
  d += -0.03 * g(ax - 0.62, y - 0.22, 0.10, 0.15);                // temples
  d += (0.04 + 0.025 * Math.max(0, sm)) * g(ax - 0.45, y + 0.17 - 0.03 * Math.max(0, sm), 0.14, 0.09);   // cheekbones (raised by a smile)
  // nose: bridge rising to the tip, then the base
  const t = cl((0.08 - y) / 0.42);
  const nh = (0.03 + 0.2 * Math.pow(t, 1.3)) * (y < 0.12 ? 1 : Math.exp(-(((y - 0.12) / 0.05) ** 2))) * (y > -0.36 ? 1 : Math.exp(-(((y + 0.36) / 0.035) ** 2)));
  d += nh * g(x, 0, 0.055 + 0.05 * t, 1);
  d += 0.055 * g(x, y + 0.335, 0.08, 0.06);                       // nose tip ball
  d += 0.07 * g(ax - 0.105, y + 0.375, 0.055, 0.045);             // nostril wings (alae)
  d += 0.03 * g(x, y + 0.5, 0.12, 0.08);                          // muzzle / philtrum mass
  const my = -0.605 + 0.0;                                         // mouth line
  d += 0.045 * g(x, y - my - 0.04 - 0.012 * g(ax - 0.05, 0, 0.04, 1), 0.17, 0.03);   // upper lip with a cupid's bow
  d += -0.012 * g(x, y - my - 0.085, 0.025, 0.035);               // philtrum groove
  d += 0.05 * g(x, y - my + 0.055, 0.14, 0.04);                   // lower lip
  d += -0.022 * g(x, y - my, 0.16, 0.02) * ss(0.24, 0.14, ax);      // lip line (only between the mouth corners)
  d += -0.02 * g(ax - 0.19, y - my - 0.03 * sm, 0.03, 0.03);      // mouth corners
  d += -0.02 * g(x, y + 0.75, 0.12, 0.03);                        // groove under the lower lip
  d += 0.05 * g(x, y + 0.87, 0.13, 0.08);                         // chin
  d += -(0.012 + 0.012 * Math.max(0, sm)) * g(ax - 0.25 + (y + 0.45) * 0.3, y + 0.5, 0.02, 0.12);   // nasolabial folds (deeper in a smile)
  return d;
};
// vertical moves of the lower face for an expression (smile corners up, frown down, jaw open)
const faceDy = (x, y, e = {}) => {
  const ax = Math.abs(x); let dy = 0;
  dy += (e.smile || 0) * 0.085 * g(ax - 0.2, y + 0.6, 0.12, 0.08);
  dy += -(e.jaw || 0) * 0.2 * ss(-0.6, -0.7, y) * ss(0.7, 0.25, ax);
  return dy;
};

// one point of the head surface for angle a (0 = facing +z) and height y
const headPoint = (a, y, e) => {
  const c = closure(y), s = Math.sin(a), co = Math.cos(a);
  let x = c * tab(RX, y) * s;
  let z = c * (co > 0 ? tab(RZF, y) : tab(RZB, y)) * co;
  const w = ss(0.15, 0.6, co);                                     // face features only on the front
  z += w * faceDisp(x, y, e);
  const yy = y + w * faceDy(x, y, e);
  return [x, yy, z];
};
export const surfaceZ = (x, y, e) => { const c = closure(y); const rx = c * tab(RX, y); const a = Math.asin(cl(x / rx, -1, 1)); return headPoint(a, y, e)[2]; };

const SKIN = new THREE.Color('#D9A07E'), LIP = new THREE.Color('#A65A50'), BLUSH = new THREE.Color('#C46E5E'), SHADOW = new THREE.Color('#B07A60');
const skinColour = (x, y, z) => {
  const ax = Math.abs(x), col = SKIN.clone();
  const lip = Math.max(g(x, y + 0.56, 0.16, 0.03), g(x, y + 0.665, 0.13, 0.035)) * (z > 0.5 ? 1 : 0);
  col.lerp(BLUSH, 0.35 * g(ax - 0.42, y + 0.25, 0.13, 0.1) + 0.25 * g(x, y + 0.33, 0.06, 0.05));
  col.lerp(SHADOW, 0.35 * g(ax - 0.3, y + 0.1, 0.1, 0.04) + 0.25 * g(ax - 0.3, y - 0.07, 0.12, 0.05));
  col.lerp(LIP, cl(lip * 1.4));
  col.lerp(new THREE.Color('#5A2E28'), 0.75 * g(x, y + 0.605, 0.15, 0.011) * ss(0.22, 0.12, ax) * (z > 0.5 ? 1 : 0));   // lip line
  col.lerp(new THREE.Color('#5A3328'), 0.55 * g(ax - 0.06, y + 0.418, 0.022, 0.01) * (z > 0.6 ? 1 : 0));                // nostrils
  return col;
};

function buildHead(e, U = 200, V = 300) {
  const pos = [], col = [], idx = [];
  for (let j = 0; j <= V; j++) {
    const y = -1 + 2 * (j / V);
    for (let i = 0; i <= U; i++) {
      const a = -Math.PI + (2 * Math.PI * i) / U;
      const p = headPoint(a, y, e); pos.push(...p);
      const c = skinColour(...p); col.push(c.r, c.g, c.b);
    }
  }
  for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) { const a = j * (U + 1) + i, b = a + U + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx); geo.computeVertexNormals();
  return geo;
}

// hair cap: same skull, pushed out, from a hairline that runs forehead -> temple -> sideburn -> over the ear -> nape
const HAIRLINE = [[0, 0.62], [0.55, 0.6], [0.95, 0.42], [1.25, 0.26], [1.42, -0.14], [1.52, 0.2], [1.85, 0.24], [2.2, -0.28], [Math.PI, -0.46]];
function buildHair(style = 'short', U = 128, V = 50) {
  const pos = [], idx = [];
  for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) {
    const a = -Math.PI + (2 * Math.PI * i) / U, hl = tab(HAIRLINE, Math.abs(a));
    const y = hl + (1 - hl) * (j / V);
    const c = closure(y), s = Math.sin(a), co = Math.cos(a);
    const vol = style === 'short' ? 0.035 + 0.07 * ss(0.3, 0.95, y) : 0.05 + 0.12 * ss(0.2, 0.95, y);
    const k = 1 + vol + 0.012 * Math.sin(a * 11 + y * 6) * Math.sin(a * 5 - y * 17) * ss(0.1, 0.4, j / V);   // clumps
    const edge = ss(0, 0.12, j / V);                                 // thin at the hairline, full above
    const r = 1 + (k - 1) * edge;
    const lift = co > 0 ? 0.03 * edge * ss(0.5, 0.75, y) : 0;         // a little quiff at the front
    pos.push(c * tab(RX, y) * s * r, y + lift * 0.5, c * (co > 0 ? tab(RZF, y) : tab(RZB, y)) * co * r + lift);
  }
  for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) { const a = j * (U + 1) + i, b = a + U + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx); geo.computeVertexNormals();
  return geo;
}

// hair strand texture (soft streaks along the scalp)
let _hairTex = null;
const hairTex = () => { if (_hairTex) return _hairTex; const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#241912'; x.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 900; i++) { const px = Math.random() * 512, l = 40 + Math.random() * 120; x.strokeStyle = Math.random() < 0.5 ? 'rgba(70,50,36,0.45)' : 'rgba(10,7,5,0.5)'; x.lineWidth = 1 + Math.random() * 1.5;
    x.beginPath(); x.moveTo(px, Math.random() * 256); x.lineTo(px + (Math.random() - 0.5) * 8, Math.random() * 256 + l * 0.2); x.stroke(); }
  _hairTex = new THREE.CanvasTexture(c); _hairTex.colorSpace = THREE.SRGBColorSpace; return _hairTex; };

// iris: a curved disc with radial fibres, pupil and a dark limbal ring
const _irisTex = {};
const irisTex = (colour) => { if (_irisTex[colour]) return _irisTex[colour]; const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  const C = 128; const gr = x.createRadialGradient(C, C, 20, C, C, 128); gr.addColorStop(0, '#1A0F08'); gr.addColorStop(0.32, colour); gr.addColorStop(0.85, colour); gr.addColorStop(1, '#120A06');
  x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 160; i++) { const an = Math.random() * Math.PI * 2; x.strokeStyle = Math.random() < 0.5 ? 'rgba(255,220,170,0.18)' : 'rgba(0,0,0,0.25)'; x.lineWidth = 1.5;
    x.beginPath(); x.moveTo(C + Math.cos(an) * 40, C + Math.sin(an) * 40); x.lineTo(C + Math.cos(an) * 118, C + Math.sin(an) * 118); x.stroke(); }
  x.fillStyle = '#050505'; x.beginPath(); x.arc(C, C, 44, 0, Math.PI * 2); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; _irisTex[colour] = t; return t; };

const ER = 0.12;    // eyeball radius
const Eye = ({p, gaze = [0, 0], upper = 0.15, lower = 0.1, irisCol, skinMat, side}) => {
  const irisGeo = useMemo(() => { const g2 = new THREE.RingGeometry(0.0005, 0.068, 48, 14); const P = g2.attributes.position; const R = ER + 0.002;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i); P.setZ(i, Math.sqrt(R * R - x * x - y * y)); } g2.computeVertexNormals(); return g2; }, []);
  // gaze: [x, y] in radians-ish (+x = toward the viewer's right when the head faces you)
  const ry = gaze[0] * 0.45, rx = -gaze[1] * 0.35;
  // lids: 0 = wide open .. 1 = closed. Upper lid cap rotates down over the eye, lower lid rises.
  const upRot = -1.05 + 1.55 * upper - gaze[1] * 0.25, loRot = 0.6 - 1.0 * lower;
  return <group position={p}>
    <group rotation={[rx, ry, 0]}>
      <mesh><sphereGeometry args={[ER, 40, 28]} /><meshStandardMaterial color="#EDE6DC" roughness={0.35} /></mesh>
      <mesh geometry={irisGeo} material={useMemo(() => new THREE.MeshStandardMaterial({map: irisTex(irisCol), roughness: 0.4}), [irisCol])} />
      <mesh><sphereGeometry args={[ER + 0.006, 40, 28]} /><meshPhysicalMaterial color="#ffffff" transparent opacity={0.12} roughness={0.02} clearcoat={1} /></mesh>
      <mesh position={[0.018, 0.022, ER + 0.004]}><circleGeometry args={[0.011, 16]} /><meshBasicMaterial color="#ffffff" toneMapped={false} /></mesh>
    </group>
    {/* upper lid: top shell of a slightly bigger sphere; lower lid: bottom shell */}
    <mesh rotation={[upRot, 0, side * -0.06]} material={skinMat}><sphereGeometry args={[ER + 0.012, 40, 20, Math.PI / 2 - 1.25, 2.5, 0, Math.PI / 2]} /></mesh>
    <group rotation={[upRot, 0, side * -0.06]}><mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[ER + 0.012, 0.007, 8, 40, Math.PI]} /><meshStandardMaterial color="#1A120E" roughness={0.6} /></mesh></group>
    <mesh rotation={[loRot, 0, 0]} material={skinMat}><sphereGeometry args={[ER + 0.008, 40, 20, Math.PI / 2 - 1.25, 2.5, Math.PI / 2, Math.PI / 2]} /></mesh>
  </group>;
};

const Brow = ({side, e, mat}) => {
  const geo = useMemo(() => {
    const inUp = (e.browUp || 0) * 0.05 + (e.browIn || 0) * -0.045, outUp = (e.browUp || 0) * 0.04 + (e.browIn || 0) * 0.02 + (e.browWorry || 0) * -0.02;
    const inWorry = (e.browWorry || 0) * 0.08;
    const pts = [[0.10, 0.205 + inUp + inWorry], [0.22, 0.235 + (inUp + outUp) * 0.6 + inWorry * 0.5], [0.36, 0.25 + outUp], [0.48, 0.215 + outUp * 0.8]]
      .map(([x, y]) => new THREE.Vector3(side * x, y, surfaceZ(side * x, y, e) + 0.018));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.022, 8, false);
  }, [side, e.browUp, e.browIn, e.browWorry, e.smile]);
  return <mesh geometry={geo} material={mat} scale={[1, 1, 1]} />;
};

const Ear = ({side, mat}) => <group position={[side * 0.73, -0.13, -0.06]} rotation={[0, side * 0.38, side * 0.1]}>
  <mesh material={mat} scale={[0.05, 0.27, 0.15]} rotation={[0.15, 0, 0]}><sphereGeometry args={[1, 24, 16]} /></mesh>
  <mesh material={mat} position={[side * 0.035, 0.02, -0.01]} rotation={[0.15, side * Math.PI / 2, 0]} scale={[1, 1.75, 1]}><torusGeometry args={[0.12, 0.026, 10, 32, Math.PI * 1.55]} /></mesh>
  <mesh material={mat} position={[side * 0.01, -0.22, 0.02]} scale={[0.04, 0.06, 0.06]}><sphereGeometry args={[1, 16, 12]} /></mesh>
</group>;

const MouthLine = ({e}) => { const geo = useMemo(() => { const sm = e.smile || 0, pts = [];
    for (let i = 0; i <= 16; i++) { const x = -0.19 + 0.38 * (i / 16), ax = Math.abs(x);
      const y = -0.605 + sm * 0.085 * g(ax - 0.2, 0, 0.12, 1) - 0.006 * g(x, 0, 0.05, 1) + (e.jaw || 0) * -0.02;
      pts.push(new THREE.Vector3(x, y, surfaceZ(x, y, e) + 0.004)); }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.0042, 6, false); }, [e.smile, e.jaw]);
  return <mesh geometry={geo}><meshStandardMaterial color="#4A2420" roughness={0.7} /></mesh>; };

export const EXPR = {
  neutral:   {},
  smile:     {smile: 1, upper: 0.3, lower: 0.35, browUp: 0.2},
  laugh:     {smile: 1, jaw: 0.75, upper: 0.55, lower: 0.5, browUp: 0.4},
  angry:     {smile: -0.5, browIn: 1, upper: 0.35, lower: 0.25},
  sad:       {smile: -0.8, browWorry: 1, upper: 0.35, gaze: [0, -0.4]},
  surprised: {jaw: 0.85, browUp: 1, upper: -0.15, lower: 0},
  worried:   {smile: -0.3, browWorry: 0.9, upper: 0.05, gaze: [0.6, 0]},
  smug:      {smile: 0.5, upper: 0.5, browIn: 0.3, gaze: [-0.7, 0]},
};

export const HumanHead = ({body = true, expr = 'neutral', e: eIn = null, gaze = null, blink = 0, hair = 'short', irisCol = '#5A3A22', guides = false, ...rest}) => {
  const e = eIn || EXPR[expr] || {};
  const key = JSON.stringify(e);
  const head = useMemo(() => buildHead(e), [key]);
  const hairGeo = useMemo(() => buildHair(hair), [hair]);
  const skinMat = useMemo(() => new THREE.MeshPhysicalMaterial({vertexColors: true, roughness: 0.52, sheen: 0.6, sheenColor: new THREE.Color('#E8A090'), sheenRoughness: 0.5}), []);
  const lidMat = useMemo(() => new THREE.MeshPhysicalMaterial({color: '#CC9272', roughness: 0.55, side: THREE.DoubleSide}), []);
  const earMat = useMemo(() => new THREE.MeshPhysicalMaterial({color: '#D49A78', roughness: 0.55, sheen: 0.5, sheenColor: new THREE.Color('#E8A090')}), []);
  const browMat = useMemo(() => new THREE.MeshStandardMaterial({color: '#1C140F', roughness: 0.8}), []);
  const hairMat = useMemo(() => new THREE.MeshStandardMaterial({map: hairTex(), color: '#ffffff', roughness: 0.78, metalness: 0.0, side: THREE.DoubleSide}), []);
  const gz = gaze || e.gaze || [0, 0];
  const up = cl((e.upper ?? 0.45) + blink * 1.2, -0.3, 1.25), lo = cl((e.lower ?? 0.1) + blink * 0.3, 0, 1);
  const eyeZ = (x) => surfaceZ(x, 0, {...e, noSocket: true}) - 0.05 - ER;
  // mouth opening: a dark inner mouth behind the parted lips, with a hint of upper teeth
  const jaw = e.jaw || 0;
  return <group {...rest}>
    <mesh geometry={head} material={skinMat} castShadow receiveShadow />
    {[-1, 1].map((s) => <Eye key={s} side={s} p={[s * 0.3, 0.0, eyeZ(s * 0.3)]} gaze={gz} upper={up} lower={lo} irisCol={irisCol} skinMat={lidMat} />)}
    {[-1, 1].map((s) => <Brow key={'b' + s} side={s} e={e} mat={browMat} />)}
    {[-1, 1].map((s) => <Ear key={'e' + s} side={s} mat={earMat} />)}
    {(e.jaw || 0) <= 0.05 && <MouthLine e={e} />}
    {hair !== 'none' && <mesh geometry={hairGeo} material={hairMat} castShadow />}
    {jaw > 0.05 && (() => { const cy = -0.61 - 0.065 * jaw, hh = 0.012 + 0.07 * jaw, w = 0.14 + 0.035 * (e.smile || 0);
      return <group position={[0, cy, surfaceZ(0, cy, e) + 0.012]}>
        <mesh scale={[w, hh, 0.012]}><sphereGeometry args={[1, 32, 14]} /><meshStandardMaterial color="#3A1412" roughness={0.8} /></mesh>
        <mesh position={[0, hh * 0.68, 0.007]} scale={[w * 0.72, Math.min(0.024, hh * 0.3), 0.01]}><sphereGeometry args={[1, 24, 8]} /><meshStandardMaterial color="#F0EAE0" roughness={0.35} /></mesh>
        <mesh position={[0, -hh * 0.55, 0.006]} scale={[w * 0.6, hh * 0.38, 0.008]}><sphereGeometry args={[1, 20, 8]} /><meshStandardMaterial color="#B0505A" roughness={0.6} /></mesh>
      </group>; })()}
    {/* neck and shoulders in a plain black tee */}
    <mesh position={[0, -1.2, -0.18]} castShadow material={earMat}><cylinderGeometry args={[0.36, 0.42, 1.0, 32]} /></mesh>
    {body && <mesh position={[0, -1.95, -0.12]} scale={[1.75, 0.62, 0.95]} castShadow><sphereGeometry args={[1, 40, 24]} /><meshStandardMaterial color="#1A1A1C" roughness={0.85} /></mesh>}
    {guides && <Guides />}
  </group>;
};

// proportion guide lines (front view): thirds, eye line, mouth line, five eye widths
const Guides = () => { const L = (pts, c) => <line key={JSON.stringify(pts)}><bufferGeometry attach="geometry" onUpdate={(g2) => g2.setFromPoints(pts.map((p) => new THREE.Vector3(...p)))} /><lineBasicMaterial attach="material" color={c} /></line>;
  const z = 1.2, hs = [[0.74, '#5AC8FA'], [0.16, '#5AC8FA'], [-0.42, '#5AC8FA'], [-1, '#5AC8FA'], [0, '#FFD60A'], [-0.61, '#FF9F0A']];
  return <group>{hs.map(([y, c]) => L([[-0.95, y, z], [0.95, y, z]], c))}{[-0.75, -0.45, -0.15, 0.15, 0.45, 0.75].map((x) => L([[x, -0.05, z], [x, 0.05, z]], '#FFD60A'))}</group>; };
