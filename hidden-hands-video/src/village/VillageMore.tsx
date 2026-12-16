// @ts-nocheck
// Village kit v2 (8 Dec 2026): user note "trees not looking good, visuals dull, no more houses, add a lot of things".
// Bright painted houses with verandahs and kolam, a street, temple, shop, cow shed + buffaloes, bullock cart,
// coconut palms, neem trees, a full banyan, clouds, hand pump, clothesline, firewood, marigolds, birds.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {rnd, canvasTex, speckle, tex, Hull, Solid, tileTex, thatchTex, stoneTex,
  Ground, Hills, GrassTufts, Bush, PaddyField, Well, ThatchHut, TulasiKota, ClayPots, Charpai, Haystack, VILLAGE} from './VillageSets';

const INK = '#0A0807';
const InkMat = () => <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />;
const O = ({geo, color, map, s = 1.05, outline = true, ...p}) => (
  <group {...p}><mesh geometry={geo} castShadow receiveShadow><meshToonMaterial color={color} map={map} /></mesh>{outline && <mesh geometry={geo} scale={s}><InkMat /></mesh>}</group>
);

// ---------------------------------------------------------------- sky with clouds
export const VillageSky2 = () => {
  const t = useMemo(() => canvasTex(1024, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3E8FD6'); g.addColorStop(0.42, '#7DBAE8'); g.addColorStop(0.62, '#CDE6F2'); g.addColorStop(0.7, '#F7E7C4'); g.addColorStop(1, '#F7E7C4');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let k = 0; k < 9; k++) { const cx = rnd(k * 3) * w, cy = 70 + rnd(k * 5) * 150, sc = 0.6 + rnd(k * 7) * 0.8;
      for (let i = 0; i < 7; i++) { const x = cx + (i - 3) * 22 * sc, y = cy - Math.sin((i / 6) * Math.PI) * 18 * sc; const r = (20 + rnd(k * 11 + i) * 16) * sc;
        c.fillStyle = 'rgba(255,255,255,0.95)'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
      c.fillStyle = 'rgba(205,222,236,0.9)'; c.fillRect(cx - 80 * sc, cy + 8 * sc, 160 * sc, 6 * sc); }
  }), []);
  t.wrapS = THREE.RepeatWrapping; t.repeat.set(2, 1);
  return <mesh><sphereGeometry args={[160, 32, 16]} /><meshBasicMaterial map={t} side={THREE.BackSide} toneMapped={false} fog={false} /></mesh>;
};

// ---------------------------------------------------------------- painted village house: walls, white border, verandah, tiled roof
const wallTex = (base, band) => canvasTex(256, 256, (c, w, h) => {
  c.fillStyle = base; c.fillRect(0, 0, w, h); speckle(c, w, h, ['rgba(255,255,255,0.35)', 'rgba(0,0,0,0.12)'], 1600, 1.6);
  c.fillStyle = band; c.fillRect(0, h - 40, w, 40); c.fillStyle = '#F7F1E4'; c.fillRect(0, h - 46, w, 6); c.fillRect(0, 0, w, 8);
}, [2, 1]);
const kolamTex = () => canvasTex(256, 256, (c, w, h) => {
  c.clearRect(0, 0, w, h); c.strokeStyle = '#FFFFFF'; c.lineWidth = 5; c.fillStyle = '#FFFFFF';
  for (let i = 0; i < 4; i++) { c.save(); c.translate(128, 128); c.rotate((i * Math.PI) / 2); c.beginPath(); c.ellipse(0, -55, 22, 46, 0, 0, 7); c.stroke(); c.restore(); }
  c.beginPath(); c.arc(128, 128, 90, 0, 7); c.stroke(); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; c.beginPath(); c.arc(128 + Math.cos(a) * 108, 128 + Math.sin(a) * 108, 5, 0, 7); c.fill(); }
  c.fillStyle = '#E8473A'; c.beginPath(); c.arc(128, 128, 18, 0, 7); c.fill(); c.fillStyle = '#F2B632'; c.beginPath(); c.arc(128, 128, 9, 0, 7); c.fill();
});

export const PaintedHouse = ({position = [0, 0, 0], rotY = 0, w = 4.2, d = 3.2, wall = '#5FA8C8', band = '#2F6F8E', door = '#2E7D4F', roof = 'tile', verandah = true, kolam = true}) => {
  const body = useMemo(() => new THREE.BoxGeometry(w, 2.0, d), [w, d]);
  const roofGeo = useMemo(() => { const s = new THREE.Shape(); s.moveTo(-d / 2 - 0.5, 0); s.lineTo(0, 1.2); s.lineTo(d / 2 + (verandah ? 1.5 : 0.5), -0.55 * (verandah ? 1 : 0)); s.lineTo(d / 2 + (verandah ? 1.5 : 0.5), -0.62 * (verandah ? 1 : 0) - 0.08); s.lineTo(-d / 2 - 0.5, -0.08); const g = new THREE.ExtrudeGeometry(s, {depth: w + 0.6, bevelEnabled: false}); g.translate(0, 0, -(w + 0.6) / 2); g.rotateY(-Math.PI / 2); return g; }, [w, d, verandah]);
  // verandah pillar runs from the plinth top (0.3) to just under the roof's underside at the pillar line
  const zP = d / 2 + 1.15, zE = d / 2 + 1.5, zB = -d / 2 - 0.5;
  const pillarTop = 2.3 + (-0.63 + 0.55 * (zE - zP) / (zE - zB)) - 0.04, pillarH = pillarTop - 0.3;
  const pillar = useMemo(() => new THREE.CylinderGeometry(0.07, 0.08, pillarH, 8), [pillarH]);
  const plinth = useMemo(() => new THREE.BoxGeometry(w + 0.2, 0.3, d + (verandah ? 1.4 : 0.2)), [w, d, verandah]);
  const wt = tex('wall' + wall + band, () => wallTex(wall, band));
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <O geo={plinth} color="#B8AE9C" map={tex('stoneL', () => stoneTex('#C4BAA8'))} position={[0, 0.15, verandah ? 0.6 : 0]} s={1.015} />
      <O geo={body} color="#ffffff" map={wt} position={[0, 1.3, 0]} s={1.012} />
      <O geo={roofGeo} color={roof === 'tile' ? '#ffffff' : '#ffffff'} map={tex(roof, roof === 'tile' ? tileTex : thatchTex)} position={[0, 2.3, 0]} s={1.015} />
      {verandah && [-w / 2 + 0.25, -w / 6, w / 6, w / 2 - 0.25].map((x) => <O key={x} geo={pillar} color="#F2ECDD" position={[x, 0.3 + pillarH / 2, zP]} s={1.15} />)}
      <group position={[0, 1.15, d / 2 + 0.012]}>
        <mesh><boxGeometry args={[0.8, 1.4, 0.03]} /><meshToonMaterial color={door} /></mesh>
        <mesh position={[0, 0, -0.006]} scale={[1.14, 1.07, 1]}><boxGeometry args={[0.8, 1.4, 0.02]} /><meshBasicMaterial color={INK} /></mesh>
        <mesh position={[0, 0.82, 0.01]}><boxGeometry args={[1.05, 0.16, 0.03]} /><meshToonMaterial color="#F2C14E" /></mesh>
        {Array.from({length: 7}, (_, i) => <mesh key={i} position={[-0.42 + i * 0.14, 0.72, 0.03]}><coneGeometry args={[0.04, 0.12, 4]} /><meshToonMaterial color={i % 2 ? '#3F8C3A' : '#F08A24'} /></mesh>)}
      </group>
      {[-1, 1].map((s) => <group key={s} position={[s * w * 0.32, 1.35, d / 2 + 0.012]}>
        <mesh><boxGeometry args={[0.6, 0.6, 0.03]} /><meshBasicMaterial color="#2A1E16" /></mesh>
        <mesh position={[0, 0, 0.01]} scale={[1.18, 1.18, 1]}><boxGeometry args={[0.6, 0.6, 0.02]} /><meshToonMaterial color="#F7F1E4" /></mesh>
        <mesh position={[0, 0, 0.02]}><boxGeometry args={[0.6, 0.6, 0.02]} /><meshBasicMaterial color="#2A1E16" /></mesh>
        {[-0.15, 0, 0.15].map((x) => <mesh key={x} position={[x, 0, 0.04]}><boxGeometry args={[0.03, 0.6, 0.02]} /><meshToonMaterial color={door} /></mesh>)}
      </group>)}
      {kolam && <mesh position={[0, 0.012, d / 2 + (verandah ? 2.2 : 0.9)]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.3, 1.3]} /><meshBasicMaterial map={tex('kolam', kolamTex)} transparent /></mesh>}
    </group>
  );
};

// ---------------------------------------------------------------- small temple (village gudi) with gopuram, flag
export const VillageTemple = ({position = [0, 0, 0], rotY = 0}) => {
  const base = useMemo(() => new THREE.BoxGeometry(2.6, 2.2, 2.6), []);
  const tiers = [0, 1, 2, 3].map((i) => new THREE.BoxGeometry(2.3 - i * 0.48, 0.5, 2.3 - i * 0.48));
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <O geo={new THREE.BoxGeometry(3.6, 0.4, 3.6)} color="#D8CFBF" position={[0, 0.2, 0]} s={1.02} />
      <O geo={base} color="#F4EEE2" position={[0, 1.5, 0]} s={1.02} />
      {[-0.9, 0.9].map((x) => <mesh key={x} position={[x, 1.5, 1.31]}><boxGeometry args={[0.3, 2.2, 0.02]} /><meshToonMaterial color="#C94A32" /></mesh>)}
      <mesh position={[0, 1.2, 1.31]}><boxGeometry args={[0.8, 1.4, 0.02]} /><meshBasicMaterial color="#2A140C" /></mesh>
      <mesh position={[0, 1.2, 1.33]}><sphereGeometry args={[0.1, 10, 8]} /><meshBasicMaterial color="#FFB43A" /></mesh>
      {tiers.map((g, i) => <O key={i} geo={g} color={['#F2D06B', '#E89A3C', '#F2D06B', '#E89A3C'][i]} position={[0, 2.85 + i * 0.5, 0]} s={1.03} />)}
      <O geo={new THREE.SphereGeometry(0.22, 12, 10)} color="#F2C14E" position={[0, 5.05, 0]} s={1.1} />
      <mesh position={[1.2, 2.9, 1.2]}><cylinderGeometry args={[0.03, 0.03, 5.8, 6]} /><meshToonMaterial color="#8A6A3C" /></mesh>
      <mesh position={[1.55, 5.45, 1.2]}><planeGeometry args={[0.7, 0.4]} /><meshToonMaterial color="#F07A1C" side={THREE.DoubleSide} /></mesh>
    </group>
  );
};

// ---------------------------------------------------------------- kirana shop with striped awning and sacks
export const VillageShop = ({position = [0, 0, 0], rotY = 0}) => {
  const awn = useMemo(() => canvasTex(256, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#F7F1E4' : '#D9412E'; c.fillRect(i * 32, 0, 32, h); } }), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <PaintedHouse w={3.2} d={2.6} wall="#F2C94C" band="#B5651D" door="#8B3A2A" verandah={false} kolam={false} />
      <mesh position={[0, 2.05, 1.85]} rotation={[0.45, 0, 0]} castShadow><boxGeometry args={[3.3, 0.04, 1.2]} /><meshToonMaterial map={awn} /></mesh>
      <mesh position={[0, 0.55, 1.75]} castShadow><boxGeometry args={[2.6, 0.9, 0.7]} /><meshToonMaterial color="#8A5A34" /></mesh>
      {[-0.9, -0.3, 0.3, 0.9].map((x, i) => <mesh key={x} position={[x, 1.1, 1.75]} castShadow><cylinderGeometry args={[0.2, 0.24, 0.32, 10]} /><meshToonMaterial color={['#E8D7A8', '#E3B04B', '#C9A06A', '#F0E3BE'][i]} /></mesh>)}
      {[0.5, -0.5].map((x) => <mesh key={x} position={[x * 2.2, 0.35, 2.4]} castShadow><sphereGeometry args={[0.32, 10, 8]} /><meshToonMaterial color="#D9C69A" /></mesh>)}
    </group>
  );
};

// ---------------------------------------------------------------- buffalo / cow (stylised, outlined)
export const Buffalo = ({position = [0, 0, 0], rotY = 0, color = '#3A3434', horn = '#D8CBB0', cow = false}) => {
  const body = useMemo(() => new THREE.CapsuleGeometry(0.42, 0.9, 6, 12), []);
  const head = useMemo(() => new THREE.CapsuleGeometry(0.2, 0.28, 6, 10), []);
  const leg = useMemo(() => new THREE.CylinderGeometry(0.08, 0.065, 0.62, 8), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <O geo={body} color={color} position={[0, 0.95, 0]} rotation={[0, 0, Math.PI / 2]} s={1.05} />
      {cow && <mesh position={[0, 1.42, 0]} castShadow><sphereGeometry args={[0.2, 10, 8]} /><meshToonMaterial color={color} /></mesh>}
      <O geo={head} color={color} position={[0.92, 1.05, 0]} rotation={[0, 0, -1.0]} s={1.06} />
      <mesh position={[1.1, 0.88, 0]}><sphereGeometry args={[0.13, 10, 8]} /><meshToonMaterial color={cow ? '#E9B9A0' : '#5A4E4E'} /></mesh>
      {[-1, 1].map((s) => <group key={s}>
        <mesh position={[0.86, 1.28, s * 0.2]} rotation={[s * 0.9, 0, cow ? 0.3 : -0.6]} castShadow><coneGeometry args={[0.045, cow ? 0.34 : 0.42, 6]} /><meshToonMaterial color={horn} /></mesh>
        <mesh position={[0.82, 1.12, s * 0.24]} rotation={[s * 1.2, 0, 0]}><sphereGeometry args={[0.09, 8, 6]} /><meshToonMaterial color={color} /></mesh>
        <mesh position={[0.98, 1.1, s * 0.12]}><sphereGeometry args={[0.035, 8, 6]} /><meshBasicMaterial color="#0A0807" /></mesh>
      </group>)}
      {[[0.45, 0.22], [0.45, -0.22], [-0.5, 0.22], [-0.5, -0.22]].map(([x, z], i) => <O key={i} geo={leg} color={color} position={[x, 0.31, z]} s={1.12} />)}
      <mesh position={[-0.86, 0.8, 0]} rotation={[0, 0, 0.25]}><cylinderGeometry args={[0.02, 0.02, 0.6, 5]} /><meshToonMaterial color={color} /></mesh>
    </group>
  );
};

export const CowShed = ({position = [0, 0, 0], rotY = 0}) => {
  const roof = useMemo(() => new THREE.BoxGeometry(4.2, 0.12, 2.8), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {[[-1.9, -1.2], [1.9, -1.2], [-1.9, 1.2], [1.9, 1.2]].map(([x, z], i) => <mesh key={i} position={[x, 1.1, z]} castShadow><cylinderGeometry args={[0.07, 0.08, 2.2, 6]} /><meshToonMaterial color="#6E4E2E" /></mesh>)}
      <O geo={roof} color="#ffffff" map={tex('thatch', thatchTex)} position={[0, 2.25, 0]} rotation={[0.12, 0, 0]} s={1.02} />
      <Buffalo position={[-0.8, 0, 0.1]} rotY={Math.PI / 2 + 0.2} />
      <Buffalo position={[0.9, 0, -0.1]} rotY={Math.PI / 2 - 0.15} color="#F2EDE2" horn="#A88A60" cow />
      <mesh position={[0, 0.25, 1.0]} castShadow><boxGeometry args={[2.6, 0.5, 0.4]} /><meshToonMaterial color="#9A8E7E" /></mesh>
      <Haystack position={[2.9, 0, 0.4]} s={0.7} />
    </group>
  );
};

// ---------------------------------------------------------------- bullock cart (resting, yoke on the ground)
export const BullockCart = ({position = [0, 0, 0], rotY = 0}) => {
  const wheel = useMemo(() => new THREE.TorusGeometry(0.62, 0.06, 8, 28), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {[-0.75, 0.75].map((z) => <group key={z} position={[0, 0.66, z]}>
        <O geo={wheel} color="#7A5230" s={1.08} />
        {Array.from({length: 8}, (_, i) => <mesh key={i} rotation={[0, 0, (i / 8) * Math.PI]}><boxGeometry args={[1.22, 0.05, 0.05]} /><meshToonMaterial color="#8A6038" /></mesh>)}
      </group>)}
      <mesh position={[0, 0.75, 0]} castShadow><boxGeometry args={[2.0, 0.1, 1.3]} /><meshToonMaterial color="#9A6C3E" /></mesh>
      {[-0.62, 0.62].map((z) => <mesh key={z} position={[0, 1.0, z]}><boxGeometry args={[2.0, 0.4, 0.05]} /><meshToonMaterial color="#A87A48" /></mesh>)}
      <mesh position={[1.7, 0.4, 0]} rotation={[0, 0, 0.35]} castShadow><boxGeometry args={[1.8, 0.1, 0.12]} /><meshToonMaterial color="#8A6038" /></mesh>
    </group>
  );
};

// ---------------------------------------------------------------- trees: coconut palm, neem, banyan v2
export const CoconutPalm = ({position = [0, 0, 0], h = 6, seed = 1, rotY = 0}) => {
  const bend = 0.15 + rnd(seed) * 0.25;
  const curve = useMemo(() => new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(bend * h * 0.3, h * 0.55, 0), new THREE.Vector3(bend * h * 0.55, h, 0)), [h, bend]);
  const trunk = useMemo(() => new THREE.TubeGeometry(curve, 16, 0.15, 8, false), [curve]);
  const ringTex = tex('palmbark', () => canvasTex(64, 256, (c, w, hh) => { c.fillStyle = '#7A6A58'; c.fillRect(0, 0, w, hh); for (let y = 0; y < hh; y += 12) { c.fillStyle = '#5E5042'; c.fillRect(0, y, w, 3); } }, [1, 6]));
  const frond = useMemo(() => {
    // one pinnate frond: a curved rib with two rows of drooping leaflets, built as a single geometry
    const pos = [], idx = []; const N = 14, L = 2.4;
    const rib = (t) => new THREE.Vector3(0, Math.sin(t * Math.PI * 0.55) * 0.55 - t * t * 0.9, t * L);
    for (let i = 0; i < N; i++) { const t = (i + 1) / (N + 1); const p = rib(t); const len = 0.75 * Math.sin(t * Math.PI) + 0.15;
      for (const s of [-1, 1]) { const b = pos.length / 3; const tip = p.clone().add(new THREE.Vector3(s * len, -len * 0.55, len * 0.25));
        pos.push(p.x, p.y + 0.03, p.z, p.x, p.y - 0.03, p.z + 0.06, tip.x, tip.y, tip.z); idx.push(b, b + 1, b + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }, []);
  const top = curve.getPoint(1);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh geometry={trunk} castShadow><meshToonMaterial map={ringTex} /></mesh>
      <mesh geometry={trunk} scale={[1.0, 1.0, 1.0]}><InkMat /></mesh>
      <group position={[top.x, top.y, top.z]}>
        {Array.from({length: 11}, (_, i) => <mesh key={i} geometry={frond} rotation={[-0.2 + rnd(i + seed) * 0.5, (i / 11) * Math.PI * 2 + rnd(i) * 0.3, 0]} castShadow>
          <meshToonMaterial color={['#4E8A2E', '#5E9A36', '#3F7A28', '#6CA83E'][i % 4]} side={THREE.DoubleSide} /></mesh>)}
        {Array.from({length: 5}, (_, i) => <mesh key={i} position={[Math.cos(i * 1.26) * 0.18, -0.25, Math.sin(i * 1.26) * 0.18]}><sphereGeometry args={[0.13, 8, 6]} /><meshToonMaterial color="#7A8A2E" /></mesh>)}
      </group>
    </group>
  );
};

const leafBlob = (n, seed, r = 1) => Array.from({length: n}, (_, i) => { const a = rnd(i * 3 + seed) * Math.PI * 2, u = rnd(i * 5 + seed); const rr = r * Math.sqrt(u);
  return [Math.cos(a) * rr, (rnd(i * 7 + seed) - 0.3) * r * 0.55, Math.sin(a) * rr, 0.45 + rnd(i * 11 + seed) * 0.35]; });

export const NeemTree = ({position = [0, 0, 0], s = 1, seed = 1}) => {
  const blob = useMemo(() => new THREE.IcosahedronGeometry(1, 2), []);
  const blobs = useMemo(() => leafBlob(22, seed, 1.7), [seed]);
  const cols = ['#3F7F2E', '#4E9036', '#5FA23E', '#376F28', '#6BAE44'];
  return (
    <group position={position} scale={s}>
      <mesh position={[0, 1.4, 0]} castShadow><cylinderGeometry args={[0.16, 0.26, 2.8, 8]} /><meshToonMaterial color="#5E4A3A" /></mesh>
      <mesh position={[0, 1.4, 0]} scale={[1.18, 1.0, 1.18]}><cylinderGeometry args={[0.16, 0.26, 2.8, 8]} /><InkMat /></mesh>
      {[[-0.6, 0.7], [0.6, -0.5], [0.1, 0.8]].map(([x, z], i) => <mesh key={i} position={[x * 0.5, 2.9, z * 0.5]} rotation={[z * 0.7, 0, -x * 0.7]}><cylinderGeometry args={[0.05, 0.1, 1.3, 6]} /><meshToonMaterial color="#5E4A3A" /></mesh>)}
      <group position={[0, 3.6, 0]}>
        {blobs.map(([x, y, z, r], i) => <group key={i} position={[x, y, z]} scale={r}>
          <mesh geometry={blob} castShadow><meshToonMaterial color={cols[i % cols.length]} /></mesh>
          <mesh geometry={blob} scale={1.06}><meshBasicMaterial color="#1A2C14" side={THREE.BackSide} /></mesh>
        </group>)}
      </group>
    </group>
  );
};

export const Banyan2 = ({position = [0, 0, 0]}) => {
  const blob = useMemo(() => new THREE.IcosahedronGeometry(1, 2), []);
  const blobs = useMemo(() => leafBlob(46, 7, 3.6), []);
  const col = useMemo(() => new THREE.CylinderGeometry(0.2, 0.32, 3.6, 9), []);
  const stone = tex('stoneLight', () => stoneTex('#BDB3A2'));
  const cols = ['#2F6B26', '#3C7E30', '#4A8F38', '#56A040', '#2A5E22'];
  const roots = useMemo(() => Array.from({length: 16}, (_, i) => { const a = Math.PI + rnd(i * 11) * Math.PI; const r = 1.3 + rnd(i * 2) * 1.6; return [Math.cos(a) * r, Math.sin(a) * r, 0.8 + rnd(i) * 1.6]; }), []);
  return (
    <group position={position}>
      <O geo={new THREE.BoxGeometry(4.2, 0.32, 4.2)} color="#C9BEAB" map={stone} position={[0, 0.16, 0]} s={1.01} />
      <O geo={new THREE.BoxGeometry(3.5, 0.34, 3.5)} color="#D8CEBB" map={stone} position={[0, 0.49, 0]} s={1.012} />
      {[[0, 0, 0, 0], [0.32, 0.14, 0.07, -0.07], [-0.28, 0.22, -0.06, 0.06], [0.06, -0.3, 0.07, 0.08], [-0.16, -0.18, -0.06, -0.09], [0.22, -0.12, 0.05, 0.1]].map(([x, z, rx, rz], i) => (
        <O key={i} geo={col} color={['#7E6654', '#866C58', '#76604E'][i % 3]} position={[x, 2.45, z]} rotation={[rx, i, rz]} s={1.05} />
      ))}
      {[[1, 0.3], [-1, -0.2], [0.2, 1], [-0.3, -1], [0.8, -0.8]].map(([x, z], i) => (
        <mesh key={'b' + i} position={[x * 1.1, 4.0, z * 1.1]} rotation={[z * 0.95, 0, -x * 0.95]} castShadow><cylinderGeometry args={[0.1, 0.2, 2.6, 8]} /><meshToonMaterial color="#7E6654" /></mesh>
      ))}
      {roots.map(([x, z, h], i) => <mesh key={i} position={[x, 4.1 - h / 2, z]}><cylinderGeometry args={[0.014, 0.02, h, 4]} /><meshToonMaterial color="#6E5A48" /></mesh>)}
      <group position={[0, 4.9, 0]}>
        {blobs.map(([x, y, z, r], i) => <group key={i} position={[x, y * 0.6, z]} scale={[r * 1.5, r, r * 1.5]}>
          <mesh geometry={blob} castShadow><meshToonMaterial color={cols[i % cols.length]} /></mesh>
          <mesh geometry={blob} scale={1.05}><meshBasicMaterial color="#16260F" side={THREE.BackSide} /></mesh>
        </group>)}
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- dressing
export const HandPump = ({position = [0, 0, 0], rotY = 0}) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.06, 0]}><cylinderGeometry args={[0.5, 0.55, 0.12, 16]} /><meshToonMaterial color="#A9A196" /></mesh>
    <mesh position={[0, 0.6, 0]} castShadow><cylinderGeometry args={[0.07, 0.09, 1.0, 10]} /><meshToonMaterial color="#3F6E9C" /></mesh>
    <mesh position={[0.14, 0.82, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.03, 0.03, 0.25, 6]} /><meshToonMaterial color="#3F6E9C" /></mesh>
    <mesh position={[-0.3, 1.15, 0]} rotation={[0, 0, -0.5]}><boxGeometry args={[0.7, 0.04, 0.04]} /><meshToonMaterial color="#2F2F33" /></mesh>
  </group>
);

export const Clothesline = ({position = [0, 0, 0], rotY = 0}) => {
  const cols = ['#E2483A', '#F2C14E', '#3F8FC4', '#F7F1E4', '#8E4FA8', '#3F9A5A'];
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {[-1.6, 1.6].map((x) => <mesh key={x} position={[x, 0.9, 0]}><cylinderGeometry args={[0.035, 0.035, 1.8, 6]} /><meshToonMaterial color="#7A5A36" /></mesh>)}
      <mesh position={[0, 1.72, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.008, 0.008, 3.2, 4]} /><meshToonMaterial color="#DDD2B8" /></mesh>
      {cols.map((c, i) => <mesh key={i} position={[-1.25 + i * 0.5, 1.4, 0]} castShadow><boxGeometry args={[0.38, 0.6 + rnd(i) * 0.25, 0.01]} /><meshToonMaterial color={c} side={THREE.DoubleSide} /></mesh>)}
    </group>
  );
};

export const Firewood = ({position = [0, 0, 0]}) => <group position={position}>{Array.from({length: 12}, (_, i) => <mesh key={i} position={[(i % 4) * 0.16 - 0.24, 0.08 + Math.floor(i / 4) * 0.14, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.07, 0.07, 1.0, 6]} /><meshToonMaterial color={['#8A6038', '#7A5230', '#9A7048'][i % 3]} /></mesh>)}</group>;

export const Marigolds = ({position = [0, 0, 0], n = 10, seed = 1}) => <group position={position}>{Array.from({length: n}, (_, i) => <group key={i} position={[(rnd(i + seed) - 0.5) * 1.4, 0, (rnd(i * 3 + seed) - 0.5) * 0.5]}>
  <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.015, 0.015, 0.4, 4]} /><meshToonMaterial color="#3F7A2E" /></mesh>
  <mesh position={[0, 0.42, 0]}><sphereGeometry args={[0.08, 8, 6]} /><meshToonMaterial color={i % 3 ? '#F59A1E' : '#F6C531'} /></mesh></group>)}</group>;

export const Birds = ({position = [0, 12, -20]}) => <group position={position}>{Array.from({length: 6}, (_, i) => <group key={i} position={[i * 1.3 + rnd(i) * 1.2, rnd(i * 3) * 1.5, rnd(i * 5) * 2]}>
  {[-1, 1].map((s) => <mesh key={s} position={[s * 0.17, 0, 0]} rotation={[0, 0, s * 0.45]}><boxGeometry args={[0.34, 0.035, 0.06]} /><meshBasicMaterial color="#2A2420" /></mesh>)}</group>)}</group>;

export const Fence = ({from = [0, 0], to = [4, 0], n = 12}) => <group>{Array.from({length: n}, (_, i) => { const t = i / (n - 1); return <mesh key={i} position={[from[0] + (to[0] - from[0]) * t, 0.45, from[1] + (to[1] - from[1]) * t]} castShadow><cylinderGeometry args={[0.03, 0.035, 0.9 + rnd(i) * 0.15, 5]} /><meshToonMaterial color="#7C5A36" /></mesh>; })}
  <mesh position={[(from[0] + to[0]) / 2, 0.7, (from[1] + to[1]) / 2]} rotation={[0, -Math.atan2(to[1] - from[1], to[0] - from[0]), Math.PI / 2]}><cylinderGeometry args={[0.02, 0.02, Math.hypot(to[0] - from[0], to[1] - from[1]), 4]} /><meshToonMaterial color="#8A6A44" /></mesh></group>;


// ---------------------------------------------------------------- seamless ground (old grass tex showed square tile seams on the map)
const grass2 = () => canvasTex(1024, 1024, (c, w, h) => {
  c.fillStyle = '#86B04C'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) { const col = ['#94BC56', '#79A244', '#9EBF5E', '#A7AE5C'][i % 4]; const x0 = rnd(i) * w, y0 = rnd(i + 1) * h, sx = 50 + rnd(i * 2) * 110, sy = 40 + rnd(i * 3) * 80;
    for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, col + 'AA'); g.addColorStop(1, col + '00');
      c.save(); c.translate(x0 + dx, y0 + dy); c.scale(sx, sy); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); c.restore(); } }
  speckle(c, w, h, ['#6E9A3A', '#B2CC6E', '#5F8A34'], 9000, 1.2);
}, [18, 18]);
const dirt2 = () => canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#D2A874'; c.fillRect(0, 0, w, h); speckle(c, w, h, ['#B98E5C', '#E0BC8A', '#A97E4E'], 5000, 1.3); }, [10, 3]);
export const Ground2 = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.004, 0]} receiveShadow><planeGeometry args={[260, 260]} /><meshToonMaterial map={tex('grass2', grass2)} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-12, -0.002, 1.6]} receiveShadow><planeGeometry args={[36, 15]} /><meshToonMaterial map={tex('dirt2', dirt2)} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-2.2, -0.001, -3]} receiveShadow><circleGeometry args={[5.5, 40]} /><meshToonMaterial map={tex('dirt2', dirt2)} /></mesh>
  </group>
);

// ---------------------------------------------------------------- lighting (brighter, warmer; no dull grey)
export const VillageLight2 = ({filmic = false}) => (
  <>
    <hemisphereLight args={['#CFE6FF', '#9C7A4E', filmic ? 0.94 : 1.25]} />
    <directionalLight position={filmic ? [11, 16, 9] : [16, 20, 12]} intensity={filmic ? 2.36 : 2.9} color="#FFE2B0" castShadow
      shadow-mapSize={[2048, 2048]} shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={30} shadow-camera-bottom={-30} shadow-bias={-0.0004} />
    <directionalLight position={[-10, 8, -14]} intensity={filmic ? 0.82 : 0.6} color="#BFD8FF" />
    <ambientLight intensity={filmic ? 0.20 : 0.3} color="#FFF4E0" />
  </>
);


// ---------------------------------------------------------------- extra house rows (user 8 Dec: "add a lot more houses")
const WALLS = [['#5FA8C8', '#2F6F8E'], ['#E58FA6', '#A8425E'], ['#F2D36B', '#B5651D'], ['#9CCB8A', '#3E7A3A'], ['#F0A35E', '#A8552A'], ['#A9B8E8', '#4A5BA8'], ['#F4EEE2', '#C94A32'], ['#C9A0DC', '#6E3F8E'], ['#7FD1C4', '#2E7D70']];
const DOORS = ['#2E7D4F', '#2E5E8E', '#7A2E2E', '#8B3A2A', '#B5651D'];
const row = (z, xs, rotY, seed) => xs.map((x, i) => { const k = seed * 31 + i; return {x: x + (rnd(k) - 0.5) * 0.8, z: z + (rnd(k + 7) - 0.5) * 1.0, rotY: rotY + (rnd(k + 3) - 0.5) * 0.12, w: 3.4 + rnd(k + 5) * 1.0, c: WALLS[Math.floor(rnd(k + 9) * WALLS.length)], door: DOORS[Math.floor(rnd(k + 11) * DOORS.length)], roof: rnd(k + 13) < 0.25 ? 'thatch' : 'tile', verandah: rnd(k + 17) < 0.75, hut: rnd(k + 19) < 0.18}; });
export const MORE_HOUSES = [
  ...row(-11.2, [-30, -25, -20, -15, -10, -5.4], 0, 1),          // second row north, behind the street houses
  ...row(-17.8, [-32, -26.5, -21, -15.5, -10, -4.5], 0.05, 2),   // third row north
  ...row(14.6, [-34, -29, -24, -19, -14.2], Math.PI, 3),          // second row south (left of the rachabanda camera)
  ...row(20.6, [-30, -24.5, -19, -13.5], Math.PI, 4),             // third row south
  ...row(1.2, [-34, -38.5], Math.PI / 2, 5).map((h, i) => ({...h, z: i ? 6.4 : -4})), // past the temple
  ...row(-6.5, [22.5, 27], -Math.PI / 2, 6), ...row(-14.5, [24], -0.6, 7), // east hamlet across the fields
  ...row(13.5, [9, 14.5], Math.PI + 0.3, 8),                       // south-east, behind the well
  ...row(-22.5, [1, 7, 13, 19], -0.25, 9),                         // north hamlet past the fields (seen behind the well and field shots)
  ...row(-15.2, [1.8], 0, 10),
  ...row(-17, [25.5], -0.9, 11), ...row(-9.8, [28.5], -1.3, 12), ...row(-1.5, [24.5, 29.5], -Math.PI / 2, 13), // east hamlet
];
const HOUSE_SPOTS = [...MORE_HOUSES.map((h) => [h.x, h.z]), [-9.2, -4.2], [-14.4, -4.4], [-19.4, -4.2], [-24.2, -4.6], [-3.4, 7.8], [-15, 7.6], [-20.4, 8.2], [-25, 8.6], [12.5, -15], [18, -12.5], [8, -17], [-27, 1.2]];
const clear = (x, z, r = 3.4) => HOUSE_SPOTS.every(([hx, hz]) => (x - hx) ** 2 + (z - hz) ** 2 > r * r);
export const MoreHouses = () => <group>{MORE_HOUSES.map((h, i) => h.hut
  ? <ThatchHut key={i} position={[h.x, 0, h.z]} r={1.3 + rnd(i) * 0.3} rotY={h.rotY} wall={['#C9925F', '#B9855A', '#D4A06A'][i % 3]} />
  : <PaintedHouse key={i} position={[h.x, 0, h.z]} rotY={h.rotY} w={h.w} wall={h.c[0]} band={h.c[1]} door={h.door} roof={h.roof} verandah={h.verandah} kolam={h.verandah} />)}</group>;

// ---------------------------------------------------------------- the full village v2
// Street runs along z ~ 1.2 from the well (x 0) west to the temple (x -26). Houses on both sides; fields east of the well.
export const VILLAGE2 = {...VILLAGE, rachabanda: [-9, 0, 6.2], temple: [-27, 0, 1.2], shop: [-15, 0, 7.6], shed: [-0.6, 0, -8.4]};

export const VillageWorld2 = ({dryField = true, wellWater = 0.25, sky = true, wellBucket = 0.55}) => (
  <group>
    {sky && <VillageSky2 />}
    <Ground2 />
    <Hills />
    <Birds position={[4, 13, -26]} />
    {/* street */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-12, 0.003, 1.2]}><planeGeometry args={[34, 2.4]} /><meshToonMaterial color="#C9A272" /></mesh>
    {/* fields east of the well */}
    <PaddyField position={VILLAGE.field} size={[8, 7]} dry={dryField} />
    <PaddyField position={[5.4, 0, -8.6]} size={[8, 7]} dry={dryField} seed={4} />
    <PaddyField position={[14.2, 0, -4.8]} size={[8, 15]} dry={false} seed={7} rows={22} cols={14} />
    <Well position={VILLAGE.well} rotY={0.3} water={wellWater} bucketDepth={wellBucket} />
    {/* Ramayya's home: hut, tulasi, pots, cot, fence, firewood, clothesline */}
    <ThatchHut position={VILLAGE.hut} rotY={0.5} />
    <TulasiKota position={[-2.2, 0, -2.4]} />
    <ClayPots position={[-4.9, 0, -2.6]} />
    <Charpai position={[-1.6, 0, -4.6]} rotY={0.4} />
    <Firewood position={[-5.6, 0, -4.8]} />
    <Clothesline position={[-2.4, 0, -6.6]} rotY={0.3} />
    <Fence from={[-6.8, -1.6]} to={[-1.2, -1.2]} n={18} />
    <CowShed position={VILLAGE2.shed} rotY={-0.2} />
    {/* north side of the street */}
    <PaintedHouse position={[-9.2, 0, -4.2]} wall="#5FA8C8" band="#2F6F8E" door="#2E7D4F" />
    <PaintedHouse position={[-14.4, 0, -4.4]} wall="#E58FA6" band="#A8425E" door="#2E5E8E" w={3.8} />
    <PaintedHouse position={[-19.4, 0, -4.2]} wall="#F2D36B" band="#B5651D" door="#7A2E2E" roof="thatch" />
    <PaintedHouse position={[-24.2, 0, -4.6]} wall="#9CCB8A" band="#3E7A3A" door="#8B3A2A" w={3.6} />
    {/* south side */}
    <PaintedHouse position={[-3.4, 0, 7.8]} rotY={Math.PI} wall="#F0A35E" band="#A8552A" door="#2E5E8E" w={3.8} />
    <VillageShop position={VILLAGE2.shop} rotY={Math.PI} />
    <PaintedHouse position={[-20.4, 0, 8.2]} rotY={Math.PI} wall="#A9B8E8" band="#4A5BA8" door="#7A2E2E" />
    <ThatchHut position={[-25, 0, 8.6]} r={1.3} wall="#B9855A" rotY={2} />
    <PaintedHouse position={[12.5, 0, -15]} rotY={-0.5} wall="#E58FA6" band="#A8425E" door="#2E5E8E" w={3.6} />
    <PaintedHouse position={[18, 0, -12.5]} rotY={-0.8} wall="#F2D36B" band="#B5651D" door="#2E7D4F" />
    <ThatchHut position={[8, 0, -17]} r={1.3} rotY={1} />
    <MoreHouses />
    {/* lanes in front of the new rows */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-18, 0.002, -8.4]}><planeGeometry args={[34, 2.2]} /><meshToonMaterial color="#CDA676" /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-24, 0.002, 10.6]}><planeGeometry args={[26, 2.2]} /><meshToonMaterial color="#CDA676" /></mesh>
    <VillageTemple position={VILLAGE2.temple} rotY={Math.PI / 2} />
    <Banyan2 position={VILLAGE2.rachabanda} />
    <HandPump position={[-6.6, 0, 2.9]} />
    <BullockCart position={[-12, 0, -1.6]} rotY={0.2} />
    <Buffalo position={[-22.2, 0, 3.0]} rotY={-0.6} />
    <Haystack position={[1.2, 0, -6.0]} />
    <Haystack position={[2.3, 0, -6.6]} s={0.8} />
    <Marigolds position={[-9.2, 0, -1.6]} seed={2} />
    <Marigolds position={[-14.4, 0, -1.7]} seed={5} />
    <Marigolds position={[-3.6, 0, 4.9]} seed={8} />
    {/* trees around the village */}
    {[[11, 2.6, 1, 6.5], [9.6, -13, 2, 7], [-6.5, -11, 3, 6], [-30, -6, 4, 7], [-22, 13, 5, 6.5], [4, 9, 6, 6], [18.5, 4, 7, 7.5], [-1, -14, 8, 6.2], [-31, 9, 9, 6.8], [3.2, 12, 10, 5.4]].filter(([x, z]) => clear(x, z)).map(([x, z, s, h]) => <CoconutPalm key={s} position={[x, 0, z]} h={h} seed={s} rotY={rnd(s) * 6} />)}
    {[[-17, -10, 1, 1.1], [7, 8.5, 2, 0.9], [-29, -12, 3, 1.2], [-12, 13, 4, 1.0], [12, -16, 5, 1.1], [-36, 2, 6, 1.3]].filter(([x, z]) => clear(x, z)).map(([x, z, k, s]) => <NeemTree key={k} position={[x, 0, z]} s={s} seed={k} />)}
    {[[-12.6, -14.5, 21, 6.4], [-23, -14.4, 22, 7], [-35, -9, 23, 6.6], [-27, 17.6, 24, 7.2], [-16.4, 17.4, 25, 6.2], [-37, 12, 26, 7], [6, -20, 27, 6.8], [-7.5, -21, 28, 7.4], [20.5, -9.5, 29, 6.4], [-40, -2, 30, 7]].filter(([x, z]) => clear(x, z, 2.6)).map(([x, z, s, h]) => <CoconutPalm key={s} position={[x, 0, z]} h={h} seed={s} rotY={rnd(s) * 6} />)}
    {[[-18, -21.5, 11, 1.2], [-33, -15, 12, 1.1], [-21.6, 23.5, 13, 1.2], [-36, 18, 14, 1.0], [26, -2, 15, 1.1]].filter(([x, z]) => clear(x, z, 3)).map(([x, z, k, s]) => <NeemTree key={'n' + k} position={[x, 0, z]} s={s} seed={k} />)}
    <GrassTufts n={3200} area={[-40, 30, -30, 26]} avoid={[[-5, -0.5, 12.5], [5.4, -0.6, 5.6], [5.4, -8.6, 5.6], [14.2, -4.8, 8.8], [-12, 1.6, 9], [-22, 1.6, 9], [-2.2, -3, 5.5]]} />
    {[[-1.5, -11, 1], [3.6, 4.5, 2], [-12.5, -9, 3], [-27, 4, 4], [9.8, 6.6, 5], [-4.5, 14, 6], [1.5, -13, 7], [-21, -8.5, 8]].filter(([x, z]) => clear(x, z)).map(([x, z, s]) => <Bush key={s} position={[x, 0, z]} s={0.9 + rnd(s) * 0.6} seed={s} />)}
  </group>
);
