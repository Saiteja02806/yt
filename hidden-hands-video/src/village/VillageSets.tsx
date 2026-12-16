// @ts-nocheck
// Indian village kit (8 Dec 2026), Three.js, reusable for every village story. One connected village:
// the well at the edge of the paddy field, Ramayya's hut, the banyan tree with its stone rachabanda, toddy palms, hills.
// Built pieces get the cast's ink outline; ground, water and sky stay soft (Ricks Mode A rule).
import React, {useMemo, useLayoutEffect, useRef} from 'react';
import * as THREE from 'three';

const INK = '#0A0807';
export const rnd = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------------------------------------------------------------- textures
export const canvasTex = (w, h, draw, repeat = [1, 1]) => {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.anisotropy = 8;
  return t;
};
export const speckle = (ctx, w, h, cols, n, rMax) => { for (let i = 0; i < n; i++) { ctx.fillStyle = cols[i % cols.length]; ctx.globalAlpha = 0.25 + rnd(i * 3.1) * 0.5; ctx.beginPath(); ctx.arc(rnd(i) * w, rnd(i + 0.5) * h, 1 + rnd(i * 7.3) * rMax, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; };

const dirtTex = () => canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#B98B5C'; c.fillRect(0, 0, w, h); speckle(c, w, h, ['#A57A4E', '#C9A070', '#9B6F45', '#D2AE80'], 7000, 1.6); }, [60, 60]);
const mudTex = (dry) => canvasTex(512, 512, (c, w, h) => {
  c.fillStyle = dry ? '#A9844F' : '#6E5A3A'; c.fillRect(0, 0, w, h); speckle(c, w, h, dry ? ['#97723F', '#BC9862'] : ['#5E4C30', '#7D6845'], 1400, 4);
  if (dry) { c.strokeStyle = '#5A3F22'; c.lineWidth = 2.2; for (let i = 0; i < 70; i++) { let x = rnd(i) * w, y = rnd(i + 9) * h; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (rnd(i * 5 + k) - 0.5) * 70; y += (rnd(i * 3 + k + 1) - 0.5) * 70; c.lineTo(x, y); } c.stroke(); } }
}, [3, 3]);
export const stoneTex = (base = '#9C9488') => canvasTex(512, 256, (c, w, h) => {
  c.fillStyle = base; c.fillRect(0, 0, w, h);
  const rows = 4; for (let r = 0; r < rows; r++) { const y = (r * h) / rows; const off = (r % 2) * 32; for (let x = -64 + off; x < w; x += 64 + (rnd(r * 13 + x) * 20 | 0)) {
    c.fillStyle = `hsl(32, ${8 + rnd(x + r) * 10}%, ${50 + rnd(x * 3 + r) * 16}%)`; c.fillRect(x + 3, y + 3, 58, h / rows - 6);
  } c.fillStyle = '#4E463C'; c.fillRect(0, y, w, 3); }
}, [3, 1]);
export const thatchTex = () => canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#C59A4E'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.strokeStyle = ['#A87C38', '#D9B56A', '#8E6428'][i % 3]; c.lineWidth = 1.4; const x = rnd(i) * w, y = rnd(i + 2) * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (rnd(i + 4) - 0.5) * 6, y + 18 + rnd(i + 5) * 14); c.stroke(); } }, [6, 2]);
export const tileTex = () => canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#B4512E'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) { c.fillStyle = '#7E3219'; c.fillRect(0, y + 26, w, 6); for (let x = (y / 32 % 2) * 16; x < w; x += 32) { c.fillStyle = '#93401F'; c.fillRect(x, y, 3, 32); } } }, [4, 3]);
const mudWallTex = (base = '#C9925F') => canvasTex(256, 256, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); speckle(c, w, h, ['#B37F4F', '#D9A878', '#A6714A'], 2500, 2); c.fillStyle = '#F1E6CF'; c.fillRect(0, h - 26, w, 26); c.fillStyle = '#9A3B22'; c.fillRect(0, h - 30, w, 5); }, [3, 1]);

// one cache per texture kind (stills re-render, keep GPU memory flat)
const T = {};
export const tex = (k, f) => (T[k] ??= f());

// ---------------------------------------------------------------- outline helper
export const Ink = ({children, s = 1.035, ...p}) => <group {...p}>{children}</group>;
export const Hull = ({geo, s = 1.04, ...p}) => <mesh geometry={geo} scale={s} {...p}><meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} /></mesh>;
export const Solid = ({geo, color, map, s = 1.04, outline = true, ...p}) => (
  <group {...p}>
    <mesh geometry={geo} castShadow receiveShadow><meshToonMaterial color={color} map={map} /></mesh>
    {outline && <Hull geo={geo} s={s} />}
  </group>
);

// ---------------------------------------------------------------- sky, ground, hills
export const VillageSky = ({top = '#7FB6E0', mid = '#CFE3EC', low = '#F6E1B8'}) => {
  const t = useMemo(() => canvasTex(16, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, top); g.addColorStop(0.55, mid); g.addColorStop(0.8, low); g.addColorStop(1, low); c.fillStyle = g; c.fillRect(0, 0, w, h); }), [top, mid, low]);
  return <mesh scale={[-1, 1, 1]}><sphereGeometry args={[150, 32, 16]} /><meshBasicMaterial map={t} side={THREE.BackSide} toneMapped={false} fog={false} /></mesh>;
};

const grassTex = () => canvasTex(1024, 1024, (c, w, h) => {
  c.fillStyle = '#8BA04E'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); const col = ['#9CB15A', '#7A9244', '#A4A85A', '#B59A62'][i % 4]; g.addColorStop(0, col); g.addColorStop(1, col + '00');
    c.save(); c.translate(rnd(i) * w, rnd(i + 1) * h); c.scale(60 + rnd(i * 2) * 120, 40 + rnd(i * 3) * 90); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); c.restore(); }
  speckle(c, w, h, ['#6F8A3C', '#A9BC66', '#5E7A34'], 12000, 1.3);
}, [14, 14]);
const yardTex = () => canvasTex(1024, 1024, (c, w, h) => {
  const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, '#C79A66'); g.addColorStop(0.78, '#BE9560'); g.addColorStop(1, 'rgba(190,149,96,0)');
  c.fillStyle = g; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-atop'; speckle(c, w, h, ['#A9804F', '#D4AE7E', '#9D7448'], 9000, 1.4);
});
export const Ground = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.004, 0]} receiveShadow><planeGeometry args={[240, 240]} /><meshToonMaterial map={tex('grass', grassTex)} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-5, -0.001, -0.5]} receiveShadow><circleGeometry args={[13, 48]} /><meshToonMaterial map={tex('yard', yardTex)} transparent /></mesh>
  </group>
);

// grass tufts and bushes so the land around the village is alive, not a bare plane
export const GrassTufts = ({n = 900, area = [-30, 30, -30, 30], avoid = [], seed = 2}) => {
  const ref = useRef();
  const blade = useMemo(() => { const g = new THREE.ConeGeometry(0.05, 0.28, 3, 1, true); g.translate(0, 0.14, 0); return g; }, []);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(); let k = 0;
    for (let i = 0; k < n && i < n * 6; i++) {
      const x = area[0] + rnd(i * 1.7 + seed) * (area[1] - area[0]), z = area[2] + rnd(i * 2.3 + seed) * (area[3] - area[2]);
      if (avoid.some(([ax, az, r]) => (x - ax) ** 2 + (z - az) ** 2 < r * r)) continue;
      q.setFromEuler(new THREE.Euler((rnd(i) - 0.5) * 0.5, rnd(i * 3) * 6, (rnd(i * 5) - 0.5) * 0.5));
      const sc = 0.7 + rnd(i * 7) * 0.9; m.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(sc, sc, sc)); ref.current.setMatrixAt(k++, m);
    }
    ref.current.count = k; ref.current.instanceMatrix.needsUpdate = true;
  }, [n, seed]);
  return <instancedMesh ref={ref} args={[blade, null, n]}><meshToonMaterial color="#6E8E38" side={THREE.DoubleSide} /></instancedMesh>;
};
export const Bush = ({position = [0, 0, 0], s = 1, seed = 1}) => (
  <group position={position} scale={s}>{Array.from({length: 4}, (_, i) => <group key={i} position={[(rnd(i + seed) - 0.5) * 0.9, 0.35 + rnd(i * 3 + seed) * 0.2, (rnd(i * 5 + seed) - 0.5) * 0.6]}>
    <mesh castShadow><icosahedronGeometry args={[0.42 + rnd(i * 7 + seed) * 0.15, 1]} /><meshToonMaterial color={['#4F7F32', '#5E8E3A', '#46722C'][i % 3]} /></mesh>
    <mesh scale={1.05}><icosahedronGeometry args={[0.42 + rnd(i * 7 + seed) * 0.15, 1]} /><meshBasicMaterial color="#1C2E18" side={THREE.BackSide} /></mesh></group>)}</group>
);

export const Hills = () => {
  const items = [[-40, -70, 26, 9, '#7C9A72'], [-8, -80, 30, 12, '#6F8E6C'], [30, -72, 24, 8, '#86A27A'], [60, -60, 22, 10, '#7A976F'], [-70, -50, 20, 7, '#8AA580']];
  return <group>{items.map(([x, z, r, h, c], i) => <mesh key={i} position={[x, 0, z]} scale={[r, h, r * 0.5]}><sphereGeometry args={[1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshToonMaterial color={c} /></mesh>)}</group>;
};

// ---------------------------------------------------------------- paddy field (dry or green) with bunds
export const PaddyField = ({position = [0, 0, 0], size = [8, 6], dry = false, rows = 14, cols = 18, seed = 1}) => {
  const ref = useRef();
  const [w, d] = size;
  const n = rows * cols;
  useLayoutEffect(() => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    let i = 0;
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
      const x = -w / 2 + (k + 0.5) * (w / cols) + (rnd(i + seed) - 0.5) * 0.06;
      const z = -d / 2 + (r + 0.5) * (d / rows) + (rnd(i * 2 + seed) - 0.5) * 0.06;
      const droop = dry ? 0.5 + rnd(i * 3) * 0.5 : (rnd(i * 3) - 0.5) * 0.2;
      e.set(droop * (rnd(i + 7) > 0.5 ? 1 : -1), rnd(i) * 6, droop * 0.6);
      q.setFromEuler(e);
      const sc = dry ? 0.7 + rnd(i * 5) * 0.3 : 0.9 + rnd(i * 5) * 0.35;
      m.compose(new THREE.Vector3(x, 0.02, z), q, new THREE.Vector3(sc, sc * (dry ? 0.75 : 1), sc));
      ref.current.setMatrixAt(i++, m);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  }, [w, d, rows, cols, dry, seed]);
  const tuft = useMemo(() => {
    const parts = [];
    for (let b = 0; b < 5; b++) { const g = new THREE.PlaneGeometry(0.035, 0.34, 1, 3); const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const y = p.getY(i) + 0.17; p.setY(i, y); p.setZ(i, (y / 0.34) ** 2 * 0.08); p.setX(i, p.getX(i) * (1 - y / 0.4)); }
      g.rotateY((b / 5) * Math.PI * 2); g.rotateX(0); parts.push(g); }
    const merged = new THREE.BufferGeometry(); const pos = [], idx = []; let off = 0;
    parts.forEach((g) => { pos.push(...g.attributes.position.array); idx.push(...Array.from(g.index.array, (v) => v + off)); off += g.attributes.position.count; });
    merged.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); merged.setIndex(idx); merged.computeVertexNormals(); return merged;
  }, []);
  const bund = [[0, d / 2 + 0.15, w + 0.6, 0.3], [0, -d / 2 - 0.15, w + 0.6, 0.3], [w / 2 + 0.15, 0, 0.3, d], [-w / 2 - 0.15, 0, 0.3, d]];
  return (
    <group position={position}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]} receiveShadow><planeGeometry args={[w, d]} /><meshToonMaterial map={tex(dry ? 'mudDry' : 'mudWet', () => mudTex(dry))} /></mesh>
      {!dry && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}><planeGeometry args={[w, d]} /><meshStandardMaterial color="#7FA9B8" transparent opacity={0.28} roughness={0.15} /></mesh>}
      <instancedMesh ref={ref} args={[tuft, null, n]} castShadow><meshToonMaterial color={dry ? '#B8A24E' : '#5FA83C'} side={THREE.DoubleSide} /></instancedMesh>
      {bund.map(([x, z, bw, bd], i) => <mesh key={i} position={[x, 0.07, z]} castShadow receiveShadow><boxGeometry args={[bw, 0.14, bd]} /><meshToonMaterial color="#9C7A4C" /></mesh>)}
    </group>
  );
};

// ---------------------------------------------------------------- the well (bavi): stone ring, posts, crossbar, pulley, rope, bucket
export const Well = ({position = [0, 0, 0], rotY = 0, bucketDepth = 0.55, water = 0.25}) => {
  const ring = useMemo(() => new THREE.CylinderGeometry(0.78, 0.82, 0.72, 40, 1, true), []);
  const rim = useMemo(() => new THREE.TorusGeometry(0.78, 0.07, 10, 40), []);
  const post = useMemo(() => new THREE.BoxGeometry(0.12, 1.55, 0.12), []);
  const bar = useMemo(() => new THREE.CylinderGeometry(0.045, 0.045, 1.8, 10), []);
  const wheel = useMemo(() => new THREE.TorusGeometry(0.13, 0.03, 8, 20), []);
  const stone = tex('stone', () => stoneTex());
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <group position={[0, 0.36, 0]}>
        <mesh geometry={ring} castShadow receiveShadow><meshToonMaterial map={stone} side={THREE.DoubleSide} /></mesh>
        <Hull geo={ring} s={1.035} />
        <mesh position={[0, -0.36 + water, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.74, 40]} /><meshStandardMaterial color="#1E4A5C" roughness={0.08} metalness={0.1} /></mesh>
        <mesh position={[0, -0.34 + water - 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.75, 40]} /><meshBasicMaterial color="#0C1A20" /></mesh>
      </group>
      <Solid geo={rim} color="#B9B1A2" position={[0, 0.72, 0]} rotation={[Math.PI / 2, 0, 0]} s={1.06} />
      {[-0.86, 0.86].map((x) => <Solid key={x} geo={post} color="#7A5432" position={[x, 0.78, 0]} />)}
      <Solid geo={bar} color="#8A6138" position={[0, 1.5, 0]} rotation={[0, 0, Math.PI / 2]} s={1.12} />
      <Solid geo={wheel} color="#5E4026" position={[0, 1.36, 0]} s={1.1} />
      <mesh position={[0.13, 1.36 - (bucketDepth + 0.2) / 2, 0]}><cylinderGeometry args={[0.008, 0.008, bucketDepth + 0.2, 6]} /><meshToonMaterial color="#C2A46C" /></mesh>
      <group position={[0.13, 1.2 - bucketDepth, 0]}>
        <mesh castShadow><cylinderGeometry args={[0.1, 0.075, 0.14, 18]} /><meshToonMaterial color="#9AA3A6" /></mesh>
        <mesh scale={[1.1, 1.06, 1.1]}><cylinderGeometry args={[0.1, 0.075, 0.14, 18]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
      </group>
      <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><ringGeometry args={[0.82, 1.4, 40]} /><meshToonMaterial color="#A79E8E" /></mesh>
    </group>
  );
};

// ---------------------------------------------------------------- banyan tree + stone rachabanda platform
export const BanyanRachabanda = ({position = [0, 0, 0]}) => {
  const trunk = useMemo(() => { const g = new THREE.CylinderGeometry(0.22, 0.34, 3.4, 10, 6); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); const k = 1 + 0.35 * Math.max(0, -y - 1.2); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); return g; }, []);
  const blob = useMemo(() => new THREE.IcosahedronGeometry(1, 2), []);
  const step1 = useMemo(() => new THREE.BoxGeometry(3.6, 0.3, 3.6), []);
  const step2 = useMemo(() => new THREE.BoxGeometry(3.0, 0.32, 3.0), []);
  const stone = tex('stoneLight', () => stoneTex('#BDB3A2'));
  const canopy = Array.from({length: 16}, (_, i) => { const a = (i / 16) * Math.PI * 2 + rnd(i) * 0.4; const r = i < 4 ? 0.6 : 1.6 + rnd(i * 3) * 1.4; return [Math.cos(a) * r, 3.4 + rnd(i * 5) * 0.9 + (i < 4 ? 0.8 : 0), Math.sin(a) * r, 1.1 + rnd(i * 7) * 0.6, ['#3E7A36', '#4C8A3E', '#356B30', '#5B9445'][i % 4]]; });
  const roots = Array.from({length: 14}, (_, i) => { const a = rnd(i * 11) * Math.PI * 2; const r = 1.0 + rnd(i * 2) * 1.3; return [Math.cos(a) * r, Math.sin(a) * r, 1.0 + rnd(i) * 1.6]; });
  return (
    <group position={position}>
      <Solid geo={step1} color="#C2B8A6" map={stone} position={[0, 0.15, 0]} s={1.012} />
      <Solid geo={step2} color="#CFC5B2" map={stone} position={[0, 0.46, 0]} s={1.014} />
      {[[0, 0, 0, 0], [0.28, 0.12, 0.08, -0.06], [-0.24, 0.2, -0.07, 0.05], [0.05, -0.27, 0.06, 0.08], [-0.12, -0.15, -0.05, -0.08]].map(([x, z, rx, rz], i) => (
        <Solid key={i} geo={trunk} color={['#7A6250', '#806856', '#735C4A'][i % 3]} position={[x, 2.2, z]} rotation={[rx, i, rz]} s={1.05} />
      ))}
      {[[1, 0.3], [-1, -0.2], [0.2, 1], [-0.3, -1]].map(([x, z], i) => (
        <mesh key={'b' + i} position={[x * 0.9, 3.75, z * 0.9]} rotation={[z * 0.9, 0, -x * 0.9]} castShadow><cylinderGeometry args={[0.1, 0.18, 2.0, 8]} /><meshToonMaterial color="#7A6250" /></mesh>
      ))}
      {roots.map(([x, z, h], i) => <mesh key={i} position={[x, 3.3 - h / 2, z]}><cylinderGeometry args={[0.012, 0.018, h, 4]} /><meshToonMaterial color="#6E5A48" /></mesh>)}
      {canopy.map(([x, y, z, s, c], i) => (
        <group key={i} position={[x, y, z]} scale={[s * 1.25, s * 0.8, s * 1.25]}>
          <mesh geometry={blob} castShadow><meshToonMaterial color={c} /></mesh>
          <mesh geometry={blob} scale={1.035}><meshBasicMaterial color="#1C2E18" side={THREE.BackSide} /></mesh>
        </group>
      ))}
    </group>
  );
};

// ---------------------------------------------------------------- huts and houses
export const ThatchHut = ({position = [0, 0, 0], rotY = 0, r = 1.4, wall = '#C9925F'}) => {
  const walls = useMemo(() => new THREE.CylinderGeometry(r, r, 1.5, 28), [r]);
  const roof = useMemo(() => new THREE.ConeGeometry(r * 1.38, 1.7, 28, 2, true), [r]);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <Solid geo={walls} color="#ffffff" map={tex('mudwall' + wall, () => mudWallTex(wall))} position={[0, 0.75, 0]} s={1.02} />
      <Solid geo={roof} color="#ffffff" map={tex('thatch', thatchTex)} position={[0, 2.25, 0]} s={1.03} />
      <mesh position={[0, 2.25 - 0.85, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[r * 1.36, 0.06, 6, 40]} /><meshToonMaterial color="#9C7333" /></mesh>
      <group position={[0, 0.62, r - 0.02]}>
        <mesh><boxGeometry args={[0.62, 1.2, 0.08]} /><meshBasicMaterial color="#24170F" /></mesh>
        <mesh position={[0, 0, -0.01]} scale={[1.12, 1.05, 1]}><boxGeometry args={[0.62, 1.2, 0.06]} /><meshBasicMaterial color={INK} /></mesh>
      </group>
      <mesh position={[0, 0.006, r + 0.5]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.45, 24]} /><meshBasicMaterial color="#F4EEDF" /></mesh>
      {Array.from({length: 8}, (_, i) => <mesh key={i} position={[Math.cos(i * 0.785) * 0.3, 0.008, r + 0.5 + Math.sin(i * 0.785) * 0.3]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.05, 10]} /><meshBasicMaterial color="#C0392B" /></mesh>)}
    </group>
  );
};

export const TileHouse = ({position = [0, 0, 0], rotY = 0, w = 3.2, d = 2.4, wall = '#E6D2AE'}) => {
  const body = useMemo(() => new THREE.BoxGeometry(w, 1.7, d), [w, d]);
  const roofGeo = useMemo(() => { const s = new THREE.Shape(); s.moveTo(-d / 2 - 0.35, 0); s.lineTo(0, 1.05); s.lineTo(d / 2 + 0.35, 0); s.lineTo(-d / 2 - 0.35, 0); const g = new THREE.ExtrudeGeometry(s, {depth: w + 0.5, bevelEnabled: false}); g.translate(0, 0, -(w + 0.5) / 2); g.rotateY(Math.PI / 2); return g; }, [w, d]);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <Solid geo={body} color="#ffffff" map={tex('mudwall' + wall, () => mudWallTex(wall))} position={[0, 0.85, 0]} s={1.015} />
      <Solid geo={roofGeo} color="#ffffff" map={tex('tile', tileTex)} position={[0, 1.7, 0]} s={1.02} />
      <group position={[0, 0.6, d / 2 + 0.01]}>
        <mesh><boxGeometry args={[0.7, 1.15, 0.04]} /><meshToonMaterial color="#5A3820" /></mesh>
        <mesh position={[0, 0, -0.005]} scale={[1.1, 1.05, 1]}><boxGeometry args={[0.7, 1.15, 0.03]} /><meshBasicMaterial color={INK} /></mesh>
      </group>
      {[-1, 1].map((s) => <group key={s} position={[s * w * 0.3, 1.05, d / 2 + 0.01]}><mesh><boxGeometry args={[0.42, 0.42, 0.04]} /><meshBasicMaterial color="#2A1E16" /></mesh>{[-0.1, 0, 0.1].map((x) => <mesh key={x} position={[x, 0, 0.03]}><boxGeometry args={[0.025, 0.42, 0.02]} /><meshToonMaterial color="#6B4A2C" /></mesh>)}</group>)}
    </group>
  );
};

// ---------------------------------------------------------------- small dressing
export const Haystack = ({position = [0, 0, 0], s = 1}) => {
  const g = useMemo(() => new THREE.SphereGeometry(0.9, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), []);
  return <group position={position} scale={[s, s * 1.5, s]}><Solid geo={g} color="#ffffff" map={tex('thatch', thatchTex)} position={[0, -0.25, 0]} s={1.03} /><mesh position={[0, 0.72, 0]}><cylinderGeometry args={[0.03, 0.03, 0.5, 6]} /><meshToonMaterial color="#5E4026" /></mesh></group>;
};

export const ToddyPalm = ({position = [0, 0, 0], h = 7, seed = 1}) => {
  const lean = (rnd(seed) - 0.5) * 0.18;
  const frond = useMemo(() => { const g = new THREE.CircleGeometry(0.85, 14, -0.9, 1.8); g.translate(0, 0, 0); return g; }, []);
  return (
    <group position={position} rotation={[0, 0, lean]}>
      <mesh position={[0, h / 2, 0]} castShadow><cylinderGeometry args={[0.16, 0.24, h, 8]} /><meshToonMaterial color="#4E4038" /></mesh>
      <mesh position={[0, h / 2, 0]} scale={[1.15, 1.003, 1.15]}><cylinderGeometry args={[0.16, 0.24, h, 8]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
      {Array.from({length: 16}, (_, i) => { const a = (i / 16) * Math.PI * 2; const up = rnd(i + seed) * 0.9 - 0.2; return (
        <group key={i} position={[0, h + 0.1, 0]} rotation={[0, a, 0]}>
          <mesh geometry={frond} position={[0, Math.sin(up) * 0.5, 0.55]} rotation={[-Math.PI / 2 + up, 0, Math.PI / 2]} castShadow><meshToonMaterial color={['#4C7A2E', '#5C8C36', '#3E6A28', '#6A9A3E'][i % 4]} side={THREE.DoubleSide} /></mesh>
        </group>); })}
      <mesh position={[0, h - 0.1, 0]}><sphereGeometry args={[0.32, 10, 8]} /><meshToonMaterial color="#5E4A30" /></mesh>
    </group>
  );
};

export const TulasiKota = ({position = [0, 0, 0]}) => {
  const base = useMemo(() => new THREE.BoxGeometry(0.5, 0.75, 0.5), []);
  return <group position={position}><Solid geo={base} color="#E9DCC0" position={[0, 0.375, 0]} /><mesh position={[0, 0.76, 0]}><boxGeometry args={[0.52, 0.04, 0.52]} /><meshToonMaterial color="#B5442A" /></mesh>{Array.from({length: 7}, (_, i) => <mesh key={i} position={[(rnd(i) - 0.5) * 0.25, 0.95, (rnd(i + 3) - 0.5) * 0.25]} castShadow><sphereGeometry args={[0.09, 8, 6]} /><meshToonMaterial color="#3F7C33" /></mesh>)}</group>;
};

export const ClayPots = ({position = [0, 0, 0]}) => <group position={position}>{[[0, 0, 0, 0.22], [0.42, 0, 0.1, 0.17], [0.2, 0.36, 0.05, 0.15]].map(([x, y, z, r], i) => <group key={i} position={[x, y + r, z]}><mesh castShadow><sphereGeometry args={[r, 16, 12]} /><meshToonMaterial color={['#B5582F', '#A44D28', '#C0653A'][i]} /></mesh><mesh scale={1.07}><sphereGeometry args={[r, 16, 12]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh></group>)}</group>;

export const Charpai = ({position = [0, 0, 0], rotY = 0}) => (
  <group position={position} rotation={[0, rotY, 0]}>
    {[[-0.85, -0.4], [0.85, -0.4], [-0.85, 0.4], [0.85, 0.4]].map(([x, z], i) => <mesh key={i} position={[x, 0.22, z]} castShadow><cylinderGeometry args={[0.04, 0.05, 0.44, 8]} /><meshToonMaterial color="#6B4426" /></mesh>)}
    <mesh position={[0, 0.44, 0]} castShadow><boxGeometry args={[1.8, 0.05, 0.9]} /><meshToonMaterial color="#D8C79A" /></mesh>
    {Array.from({length: 9}, (_, i) => <mesh key={i} position={[-0.8 + i * 0.2, 0.47, 0]}><boxGeometry args={[0.02, 0.01, 0.86]} /><meshToonMaterial color="#A89060" /></mesh>)}
  </group>
);

// ---------------------------------------------------------------- the connected village
// Layout (metres): the well at the origin on the field's west edge; Ramayya's hut behind it; the rachabanda across the path.
export const VILLAGE = {
  well: [0, 0, 0],
  field: [5.4, 0, -0.6],
  hut: [-3.6, 0, -4.2],
  house: [-9.5, 0, -6.5],
  rachabanda: [-9, 0, 5],
};

export const VillageLight = ({morning = true}) => (
  <>
    <hemisphereLight args={['#DCEBFF', '#8A6A44', 0.95]} />
    <directionalLight position={morning ? [14, 18, 10] : [-14, 14, 8]} intensity={2.3} color="#FFE7C2" castShadow
      shadow-mapSize={[2048, 2048]} shadow-camera-left={-22} shadow-camera-right={22} shadow-camera-top={22} shadow-camera-bottom={-22} shadow-bias={-0.0004} />
    <ambientLight intensity={0.35} color="#FFF4E0" />
  </>
);

export const VillageWorld = ({dryField = true}) => (
  <group>
    <VillageSky />
    <Ground />
    <Hills />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-4.5, 0.003, 1.2]}><planeGeometry args={[30, 1.8]} /><meshToonMaterial color="#C7A272" /></mesh>
    <PaddyField position={VILLAGE.field} size={[8, 7]} dry={dryField} />
    <PaddyField position={[5.4, 0, -9]} size={[8, 8]} dry={dryField} seed={4} rows={14} cols={16} />
    <Well position={VILLAGE.well} rotY={0.3} />
    <ThatchHut position={VILLAGE.hut} rotY={0.5} />
    <TulasiKota position={[-2.2, 0, -2.4]} />
    <ClayPots position={[-4.9, 0, -2.6]} />
    <Charpai position={[-1.6, 0, -4.6]} rotY={0.4} />
    <TileHouse position={VILLAGE.house} rotY={0.25} />
    <ThatchHut position={[-14, 0, -2]} rotY={1.2} r={1.2} wall="#B9855A" />
    <BanyanRachabanda position={VILLAGE.rachabanda} />
    <Haystack position={[2.2, 0, -5.4]} />
    <Haystack position={[3.2, 0, -6.2]} s={0.8} />
    {[[13, -4, 1], [15, -12, 2], [-7, -14, 3], [9, -18, 4], [-20, 2, 5], [-15, 12, 6], [18, 2, 7], [-2, -20, 8]].map(([x, z, s]) => <ToddyPalm key={s} position={[x, 0, z]} h={5 + rnd(s) * 2.5} seed={s} />)}
    <GrassTufts n={2600} area={[-34, 30, -28, 26]} avoid={[[-5, -0.5, 12.5], [5.4, -0.6, 5.6], [5.4, -9, 6.2]]} />
    {[[-1.5, -7.5, 1], [3.6, 4.5, 2], [-12.5, -9, 3], [-15.5, 3.5, 4], [9.8, 3.6, 5], [-6.5, 9.5, 6], [1.5, -12, 7]].map(([x, z, s]) => <Bush key={s} position={[x, 0, z]} s={0.9 + rnd(s) * 0.6} seed={s} />)}
    {Array.from({length: 22}, (_, i) => { const a = -0.4 + i * 0.16; return <mesh key={'f' + i} position={[-3.6 + Math.cos(a) * 3.3, 0.45, -4.2 + Math.sin(a) * 3.3]} castShadow><cylinderGeometry args={[0.03, 0.035, 0.9, 5]} /><meshToonMaterial color="#7C5A36" /></mesh>; })}
  </group>
);
