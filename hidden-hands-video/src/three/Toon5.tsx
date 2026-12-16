// @ts-nocheck
// HIDDEN HANDS cast v5 (17 Nov 2026): the Panic Lab hero-boy style (user: "this character was clean"), rebuilt for
// Hidden Hands with the Toon4 interface (seated pose, held props on grip points, audit tags, role outfits), so the
// Short code does not change. Panic Lab files are only imported, never edited.
// Style: shaded white-grey head (no glow), thin clean ink face (facePL), one solid hair shape or a hat, bean torso
// with a printed outfit, black stick arms and legs with black ball hands, white shoes.
import * as THREE from 'three';
import React, {useMemo} from 'react';
import {Part, ToonCtx, canvasTex, INK, outlineMaterial, bodyProfile, FACE_PHI, FACE_THETA} from './toon3d';
import {R, LEG, facePL, v3} from './PanicCast';
import {BoyHair} from './PanicBoy';

const TH = 1.25; // torso height (PanicToon)
const HAND_R = 0.11;
let _ramp = null;
const skinRamp = () => {
  if (_ramp) return _ramp;
  const d = new Uint8Array([206, 206, 206, 255, 255, 255, 255, 255]);
  _ramp = new THREE.DataTexture(d, 2, 1, THREE.RGBAFormat);
  _ramp.minFilter = _ramp.magFilter = THREE.NearestFilter;
  _ramp.needsUpdate = true;
  return _ramp;
};

// ---------- arm poses (elbow, wrist in torso space; +z = facing) ----------
export const ARM5 = {
  down: (s) => [[s * 0.42, 0.62, 0.02], [s * 0.46, 0.18, 0.08]],
  desk: (s) => [[s * 0.44, 0.6, 0.3], [s * 0.3, 0.55, 0.72]],
  lap: (s) => [[s * 0.4, 0.5, 0.26], [s * 0.18, 0.32, 0.6]],
  hold: (s) => [[s * 0.48, 0.64, 0.16], [s * 0.3, 0.64, 0.55]],
  present: (s) => [[s * 0.5, 0.74, 0.3], [s * 0.62, 0.86, 0.78]],
  up: (s) => [[s * 0.62, 1.2, 0.14], [s * 0.66, 1.7, 0.2]],
  wave: (s) => [[s * 0.66, 1.3, 0.1], [s * 0.72, 1.82, 0.14]],
  point: (s) => [[s * 0.52, 1.0, 0.36], [s * 0.7, 1.12, 0.86]],
  hips: (s) => [[s * 0.62, 0.58, -0.04], [s * 0.36, 0.36, 0.12]],
  chin: (s) => [[s * 0.4, 0.74, 0.4], [s * 0.06, 1.42, 0.58]],
  hug: (s) => [[s * 0.44, 0.6, 0.24], [s * 0.12, 0.86, 0.42]],
};
const armOf = (p, s) => (typeof p === 'object' && p ? [p.E, p.W] : (ARM5[p] || ARM5.down)(s));
// grip socket: the prop's grip point on the ball hand's surface, on the chosen side
export const gripAt5 = (p, s, grip) => {
  const [, W] = armOf(p, s);
  const g = HAND_R + 0.012;
  const off = grip === 'front' ? [0, 0, g] : grip === 'out' ? [s * g, 0, 0] : grip === 'up' ? [0, g, 0] : grip === 'down' ? [0, -g, 0] : [0, 0, 0];
  return [W[0] + off[0], W[1] + off[1], W[2] + off[2]];
};

// ---------- faces: Toon4 expression names mapped onto the Panic Lab face set ----------
const EXPR = {neutral: 'neutral', happy: 'relieved', smug: 'determined', focused: 'determined', worried: 'worried', shocked: 'terrified', strain: 'panic', blink: 'relieved', scared: 'scared'};

// ---------- outfits (1024 x 512 around the torso; front centre at x = 512) ----------
const OUT = {};
const outfit5 = (kind, L) =>
  OUT[kind + (L.coat || '')] ||
  (OUT[kind + (L.coat || '')] = canvasTex(1024, 512, (c, W, H) => {
    const fx = W / 2;
    const fill = (col) => { c.fillStyle = col; c.fillRect(0, 0, W, H); };
    const vneck = (col, depth) => { c.fillStyle = col; c.beginPath(); c.moveTo(fx - 70, 0); c.lineTo(fx, depth); c.lineTo(fx + 70, 0); c.fill(); };
    const tie = (col, len) => {
      c.fillStyle = col; c.beginPath();
      c.moveTo(fx - 13, 14); c.lineTo(fx + 13, 14); c.lineTo(fx + 18, len); c.lineTo(fx, len + 18); c.lineTo(fx - 18, len); c.closePath(); c.fill();
    };
    const buttons = (col, xs, ys) => xs.forEach((x) => ys.forEach((y) => { c.fillStyle = col; c.beginPath(); c.arc(fx + x, y, 9, 0, Math.PI * 2); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); }));
    const lapels = () => { c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(fx - 70, 0); c.lineTo(fx - 6, 170); c.moveTo(fx + 70, 0); c.lineTo(fx + 6, 170); c.stroke(); };
    if (kind === 'suit') {
      // 1971 dark suit: faint pinstripes, white shirt V, black tie with a clip, pocket square
      fill(L.coat || '#2A2C33');
      c.strokeStyle = 'rgba(255,255,255,0.07)'; c.lineWidth = 2;
      for (let x = 0; x < W; x += 14) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
      vneck('#F2EFE8', 150); tie(L.tie || '#141414', 140);
      c.fillStyle = '#C9A24A'; c.fillRect(fx - 20, 92, 40, 7);
      lapels(); buttons('#1A1A1E', [8], [220, 290]);
      c.fillStyle = '#F2EFE8'; c.beginPath(); c.moveTo(fx + 150, 120); c.lineTo(fx + 175, 102); c.lineTo(fx + 200, 120); c.fill();
      c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 4; c.strokeRect(fx + 140, 120, 70, 8);
      c.strokeRect(fx - 230, 300, 110, 10); c.strokeRect(fx + 120, 300, 110, 10);
    } else if (kind === 'stewardess') {
      fill(L.coat || '#C8323A');
      c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(0, H * 0.58, W, H * 0.42);
      c.fillStyle = '#F7F4EC';
      [-1, 1].forEach((s) => { c.beginPath(); c.moveTo(fx + s * 8, 0); c.lineTo(fx + s * 110, 0); c.lineTo(fx + s * 60, 70); c.closePath(); c.fill(); });
      c.fillStyle = L.scarf || '#1F4E9A'; c.beginPath(); c.ellipse(fx, 40, 24, 18, 0, 0, Math.PI * 2); c.fill();
      buttons('#E6B43C', [16], [160, 210, 260]);
      c.fillStyle = '#E6B43C'; c.fillRect(fx + 120, 100, 60, 10);
      c.fillStyle = '#2A1C1C'; c.fillRect(0, H * 0.56, W, 20);
      c.fillStyle = L.scarf || '#1F4E9A'; c.fillRect(0, H * 0.9, W, 16);
    } else if (kind === 'pilot') {
      fill(L.coat || '#1C2540');
      vneck('#F4F1E8', 110); tie('#121418', 100); lapels();
      buttons('#E6B43C', [-46, 46], [170, 230, 290]);
      c.fillStyle = '#E6B43C'; c.fillRect(fx + 120, 90, 70, 10);
    } else if (kind === 'crew') {
      fill(L.coat || '#F07A20');
      c.fillStyle = '#F4F1E8'; c.fillRect(0, H * 0.42, W, 30);
      c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(fx, 0); c.lineTo(fx, H); c.stroke();
      [[-1, 0.22], [1, 0.22]].forEach(([s, y]) => { c.strokeRect(fx + s * 140 - 55, H * y, 110, 70); });
    } else {
      // casual: a plain cardigan or jacket over a shirt (passengers)
      fill(L.coat || '#6E7B8F');
      vneck(L.shirt || '#E9E4D8', 120);
      c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 5; c.beginPath(); c.moveTo(fx, 120); c.lineTo(fx, H); c.stroke();
      buttons('#3A2E28', [12], [190, 260, 330]);
    }
    c.fillStyle = 'rgba(0,0,0,0.22)'; c.fillRect(0, H * 0.92, W, H * 0.08); // hem shade
  }));

// ---------- hair and hats ----------
const SlickHair = ({color}) => {
  const g = useMemo(() => ({
    cap: new THREE.SphereGeometry(R * 1.07, 48, 20, 0, Math.PI * 2, 0, 1.3),
    quiff: (() => { const q = new THREE.SphereGeometry(R * 0.5, 24, 16); q.scale(1.5, 0.55, 0.9); return q; })(),
  }), []);
  return (
    <group>
      <Part geo={g.cap} color={color} line={0.03} rotation={[-0.5, 0, 0]} />
      <Part geo={g.quiff} color={color} line={0.022} position={[R * 0.08, R * 0.82, R * 0.42]} rotation={[-0.4, 0, -0.1]} />
    </group>
  );
};
const BobHair = ({color}) => {
  const g = useMemo(() => ({
    cap: new THREE.SphereGeometry(R * 1.08, 48, 24, 0, Math.PI * 2, 0, 1.45),
    side: (() => { const q = new THREE.SphereGeometry(R * 0.5, 20, 14); q.scale(0.42, 1.15, 0.8); return q; })(),
  }), []);
  return (
    <group>
      <Part geo={g.cap} color={color} line={0.03} rotation={[-0.42, 0, 0]} />
      {[-1, 1].map((s) => <Part key={s} geo={g.side} color={color} line={0.02} position={[s * R * 0.9, -R * 0.12, R * 0.05]} rotation={[0, 0, s * 0.1]} />)}
    </group>
  );
};
const Hat5 = ({kind, color}) => {
  const g = useMemo(() => ({
    pill: new THREE.CylinderGeometry(R * 0.42, R * 0.44, R * 0.3, 32),
    crown: new THREE.CylinderGeometry(R * 0.92, R * 0.86, R * 0.46, 40),
    visor: (() => { const v = new THREE.SphereGeometry(1, 28, 10); v.scale(R * 0.62, R * 0.07, R * 0.42); return v; })(),
    band: new THREE.CylinderGeometry(R * 0.875, R * 0.875, R * 0.1, 40, 1, true),
  }), []);
  if (kind === 'pillbox')
    return (
      <group position={[R * 0.12, R * 0.92, -R * 0.08]} rotation={[-0.35, 0, -0.2]}>
        <Part geo={g.pill} color={color} line={0.02} />
        <mesh position={[0, 0, R * 0.44]}><boxGeometry args={[R * 0.13, R * 0.13, R * 0.03]} /><meshStandardMaterial color="#E6B43C" metalness={0.6} roughness={0.3} /></mesh>
      </group>
    );
  // captain's cap: crown, gold braid band, black visor, badge
  return (
    <group position={[0, R * 0.78, 0]} rotation={[-0.12, 0, 0]}>
      <Part geo={g.crown} color={color} line={0.024} />
      <mesh geometry={g.band} position={[0, -R * 0.12, 0]}><meshStandardMaterial color="#E6B43C" metalness={0.6} roughness={0.3} side={THREE.DoubleSide} /></mesh>
      <Part geo={g.visor} color="#121418" line={0.018} position={[0, -R * 0.2, R * 0.78]} rotation={[0.25, 0, 0]} />
      <mesh position={[0, R * 0.05, R * 0.9]}><boxGeometry args={[R * 0.3, R * 0.2, R * 0.04]} /><meshStandardMaterial color="#E6B43C" metalness={0.6} roughness={0.3} /></mesh>
    </group>
  );
};
// rounded dark glasses on the face (Cooper)
const Shades = () => {
  const lens = useMemo(() => { const s = new THREE.Shape(); const w = R * 0.2, h = R * 0.14, r = R * 0.05; s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h); return new THREE.ShapeGeometry(s); }, []);
  return (
    <group position={[0, R * 0.04, R * 1.0]}>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * R * 0.25, 0, 0]} rotation={[0, s * 0.28, 0]}>
          <mesh geometry={lens} scale={[1.12, 1.15, 1]} position={[0, 0, -0.004]}><meshBasicMaterial color="#141414" /></mesh>
          <mesh geometry={lens}><meshBasicMaterial color="#1E1A17" /></mesh>
          <mesh position={[-R * 0.07, R * 0.04, 0.004]} rotation={[0, 0, 0.7]}><planeGeometry args={[R * 0.03, R * 0.12]} /><meshBasicMaterial color="#FFFFFF" transparent opacity={0.6} /></mesh>
        </group>
      ))}
      <mesh position={[0, R * 0.05, 0]}><boxGeometry args={[R * 0.12, R * 0.03, R * 0.03]} /><meshBasicMaterial color="#141414" /></mesh>
    </group>
  );
};

// ---------- arm: sleeve tube, stick forearm, black ball hand (tagged for the audit) ----------
const Arm5 = ({s, pose, L}) => {
  const [E, W] = armOf(pose, s);
  const S = [s * 0.3, 1.06, 0];
  const key = E.concat(W).map((v) => v.toFixed(3)).join(',');
  const g = useMemo(() => {
    const pts = new THREE.CatmullRomCurve3([v3(S), v3(E), v3(W)]).getPoints(40);
    const cut = 34;
    return {
      sleeve: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.slice(0, cut + 1)), 24, 0.09, 12, false),
      stick: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.slice(cut - 1)), 16, 0.045, 8, false),
      end: pts[cut],
      dir: pts[cut].clone().sub(pts[cut - 1]).normalize(),
      wrist: v3(W),
    };
  }, [key, s]);
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), g.dir), [g]);
  const capGeo = useMemo(() => new THREE.SphereGeometry(0.09, 16, 12), []);
  const cuffGeo = useMemo(() => new THREE.CylinderGeometry(0.1, 0.1, 0.07, 16), []);
  const ball = useMemo(() => new THREE.SphereGeometry(HAND_R, 18, 14), []);
  const handMat = useMemo(() => new THREE.MeshBasicMaterial({color: '#141414'}), []);
  return (
    <group>
      <Part geo={capGeo} color={L.sleeve} line={0.018} position={S} />
      <Part geo={g.sleeve} color={L.sleeve} line={0.018} />
      {L.cuff && <Part geo={cuffGeo} color={L.cuff} line={0.012} position={g.end} quaternion={q} />}
      <Part geo={g.stick} color="#141414" line={0} />
      <mesh geometry={ball} material={handMat} position={g.wrist} castShadow userData={{part: 'hand', r: HAND_R}} />
    </group>
  );
};

// ---------- looks (Hidden Hands roles) ----------
// the profile picture's head: cool grey-white (renders #E6E3DE), never cream
const SKIN5 = '#E4E3E0';
export const LOOKS5 = {
  cooper: {outfit: 'suit', coat: '#2A2C33', sleeve: '#2A2C33', cuff: '#F2EFE8', hair: 'boy', hairColor: '#2A2420'},
  attendant: {outfit: 'stewardess', coat: '#C8323A', sleeve: '#C8323A', cuff: '#F7F4EC', scarf: '#1F4E9A', hair: 'boy', hairColor: '#8A4A2A', hat: 'pillbox', hatColor: '#C8323A', bw: 0.9},
  pilot: {outfit: 'pilot', coat: '#1C2540', sleeve: '#1C2540', cuff: '#E6B43C', hair: 'boy', hairColor: '#4A3424', hat: 'captain', hatColor: '#1C2540', bw: 1.05},
  groundcrew: {outfit: 'crew', coat: '#F07A20', sleeve: '#F07A20', cuff: '#F4F1E8', hair: 'boy', hairColor: '#2A2420', cap: 'front', capColor: '#F07A20'},
  fbi: {outfit: 'suit', coat: '#5A5E68', sleeve: '#5A5E68', cuff: '#F2EFE8', tie: '#6E1A2C', hair: 'boy', hairColor: '#7A7672'},
  // passengers: plain jackets and cardigans in 1971 colours, varied hair
  dealer: {outfit: 'casual', coat: '#6E7B8F', sleeve: '#6E7B8F', cuff: '#4E5A6E', hair: 'boy', hairColor: '#3A2A1E'},
  neighbour: {outfit: 'casual', coat: '#C8783A', sleeve: '#C8783A', cuff: '#9A5A2A', hair: 'boy', hairColor: '#4A3424'},
  recruiter: {outfit: 'casual', coat: '#B85A78', sleeve: '#B85A78', cuff: '#8A4058', hair: 'boy', hairColor: '#5A2E1A', bw: 0.9},
  engineerA: {outfit: 'casual', coat: '#3E7A5A', sleeve: '#3E7A5A', cuff: '#2E5A44', hair: 'boy', hairColor: '#2A1C14'},
  engineerC: {outfit: 'casual', coat: '#8A6A3A', sleeve: '#8A6A3A', cuff: '#6A4E2A', shirt: '#F2E6C8', hair: 'boy', hairColor: '#6B4A2E'},
  fakeboss: {outfit: 'suit', coat: '#3A3F4A', sleeve: '#3A3F4A', cuff: '#F2EFE8', tie: '#C8423A', hair: 'boy', hairColor: '#17140F', bw: 1.15},
  owner: {outfit: 'casual', coat: '#7A3A3A', sleeve: '#7A3A3A', cuff: '#5A2A2A', hair: 'boy', hairColor: '#8A8078', bw: 1.15},
  judge: {outfit: 'casual', coat: '#2E3A5A', sleeve: '#2E3A5A', cuff: '#1E2A44', hair: 'boy', hairColor: '#B9B3AA'},
  boy: {outfit: 'casual', coat: '#E8C33A', sleeve: '#E8C33A', cuff: '#C8323A', hair: 'boy', hairColor: '#6B4A2E', bw: 0.85, bh: 0.8, lh: 0.66},
};

// ---------- the character ----------
export const Toon5 = ({look, expr = 'neutral', armL = 'down', armR = 'down', position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, headTurn = [0, 0, 0], t = 0, propR = null, propL = null, lean = 0, tool = null, walk = null, seated = false, seatH = 1.08, gripR = null, gripL = null, who = null}) => {
  const L = look;
  // seated with arms 'down' would put the hands inside the seat and armrests: rest them on the lap instead
  if (seated && armL === 'down') armL = 'lap';
  if (seated && armR === 'down') armR = 'lap';
  const bw = L.bw || 1, bh = L.bh || 1, lh = L.lh || 1;
  const leg = LEG * lh;
  const g = useMemo(() => ({
    torso: new THREE.LatheGeometry(bodyProfile(TH, 0.38), 64, Math.PI, Math.PI * 2),
    head: new THREE.SphereGeometry(R, 64, 48),
    face: new THREE.SphereGeometry(R * 1.004, 64, 48, Math.PI / 2 - FACE_PHI / 2, FACE_PHI, Math.PI / 2 - FACE_THETA / 2, FACE_THETA),
    leg: new THREE.CylinderGeometry(0.05, 0.05, 1, 10),
    shoe: (() => { const f = new THREE.SphereGeometry(0.12, 18, 12); f.scale(1.15, 0.8, 2.0); return f; })(),
    collar: new THREE.TorusGeometry(0.2, 0.07, 10, 24),
    hood: new THREE.TorusGeometry(0.27, 0.12, 12, 28, Math.PI),
    sole: (() => { const f = new THREE.SphereGeometry(0.12, 18, 12); f.scale(1.2, 0.25, 2.05); return f; })(),
  }), []);
  const skin = L.skin || SKIN5;
  const skinMat = useMemo(() => new THREE.MeshToonMaterial({color: skin, gradientMap: skinRamp(), emissive: skin, emissiveIntensity: 0.04}), [skin]);
  const fexpr = EXPR[expr] || expr;
  const faceMat = useMemo(() => new THREE.MeshToonMaterial({map: facePL(fexpr), gradientMap: skinRamp(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4}), [fexpr]);
  const headLine = useMemo(() => outlineMaterial(0.045), []);
  const fit = useMemo(() => outfit5(L.outfit, L), [L.outfit, L.coat, L.tie, L.shirt]);
  const step = walk === null ? 0 : Math.sin(walk);
  const bob = walk === null ? 0 : 0.07 * Math.abs(Math.cos(walk));
  const legSwing = (s) => (seated ? -1.5 : walk === null ? 0 : s * step * 0.42);
  const ph = (position[0] || 0) * 1.7 + (position[2] || 0) * 0.9;
  const sway = walk === null && !seated ? 0.018 * Math.sin(t * 0.055 + ph) : 0;
  const tilt = 0.05 * Math.sin(t * 0.045 + ph + 1);
  const turn = 0.07 * Math.sin(t * 0.035 + ph + 2);
  const nod = 0.025 * Math.sin(t * 0.06 + ph);
  const breathe = 1 + 0.012 * Math.sin(t * 0.11);
  const torsoTop = TH * bh;
  const pos = seated ? [position[0], position[1] + seatH - leg, position[2]] : position;
  const held = (prop, pose, s, grip, side) =>
    prop && (
      <group position={grip ? gripAt5(pose, s, grip) : armOf(pose, s)[1]} userData={{prop: 'held', grip, name: 'held by ' + (who || side)}}>
        {prop}
      </group>
    );
  return (
    <ToonCtx.Provider value={true}>
      <group position={pos} rotation={rotation} scale={scale}>
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.15 * bw, leg + bob, 0]} rotation={[legSwing(s), 0, 0]}>
            <mesh geometry={g.leg} position={[0, -leg / 2 + 0.06, 0]} scale={[1, leg - 0.12, 1]} castShadow><meshBasicMaterial color="#141414" /></mesh>
            <group position={[0, -leg + 0.1, 0.1]}>
              <Part geo={g.shoe} color={L.shoe || (L.outfit === 'suit' || L.outfit === 'pilot' ? '#1A1614' : '#FAFAF5')} line={0.018} />
              <Part geo={g.sole} color={L.outfit === 'suit' || L.outfit === 'pilot' ? '#0E0C0A' : '#8A2A20'} line={0} position={[0, -0.075, 0]} />
            </group>
          </group>
        ))}
        <group position={[0, leg + bob, 0]} rotation={[lean, 0, sway]}>
          <group scale={[bw, breathe * bh, bw]}>
            <Part geo={g.torso} color="#ffffff" map={fit} line={0.034} receive={false} userData={{part: 'body', who, seated}} />
          </group>
          {/* the boy's collar and folded hood at the neck (shirt collar for suits and uniforms) */}
          <Part geo={g.collar} color={L.collar || L.cuff || L.sleeve} line={0.012} position={[0, torsoTop + 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} />
          {L.hood !== false && <Part geo={g.hood} color={L.sleeve} line={0.016} position={[0, torsoTop - 0.02, -0.14]} rotation={[-Math.PI / 2 + 0.3, 0, Math.PI]} />}
          <Arm5 s={-1} pose={armL} L={L} />
          <Arm5 s={1} pose={armR} L={L} />
          {held(propR, armR, 1, gripR, 'R')}
          {held(propL, armL, -1, gripL, 'L')}
          {tool}
          <group position={[0, torsoTop + R * 0.82, 0]} rotation={[headTurn[0] + nod, headTurn[1] + turn, headTurn[2] + tilt]}>
            <mesh geometry={g.head} material={skinMat} castShadow userData={{part: 'head', who, r: R}} />
            <mesh geometry={g.head} material={headLine} />
            <mesh geometry={g.face} material={faceMat} />
            {L.hair === 'slick' && <SlickHair color={L.hairColor} />}
            {L.hair === 'bob' && <BobHair color={L.hairColor} />}
            {L.hair === 'boy' && <BoyHair color={L.hairColor} cap={L.cap || null} capColor={L.capColor} />}
            {L.hat && <Hat5 kind={L.hat} color={L.hatColor} />}
            {L.shades && <Shades />}
          </group>
        </group>
      </group>
    </ToonCtx.Provider>
  );
};
