// @ts-nocheck
// Look test v3: the rest of the Episode 1 cast, each lit inside a small 3D set.
import * as THREE from 'three';
import React, {useEffect, useMemo, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {EffectComposer, Bloom, DepthOfField, Vignette} from '@react-three/postprocessing';
import {Part, Toon3D, canvasTex} from './toon3d';
import {CamRig, LOOKS3, useFontsReady} from './Keynote3D';
import {OSWALD, INTER, NameTag, Tag} from '../kit';

// image art from the hidden-hands kit (public/kit), loaded as a texture
export const useImageTex = (src) => {
  const [tex, setTex] = useState(null);
  const [h] = useState(() => delayRender('texture ' + src));
  useEffect(() => {
    new THREE.TextureLoader().load(
      staticFile(src),
      (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
        setTex(t);
        continueRender(h);
      },
      undefined,
      () => continueRender(h)
    );
  }, []);
  return tex;
};

export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);

export const woodTex = (base = '#6A4630') =>
  canvasTex(1024, 256, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) {
      ctx.strokeStyle = i % 2 ? 'rgba(0,0,0,0.12)' : 'rgba(255,220,180,0.08)';
      ctx.lineWidth = 2 + (i % 3);
      const y = (i / 60) * h;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(w * 0.3, y + 6, w * 0.6, y - 6, w, y + 3);
      ctx.stroke();
    }
  });

export const cityTex = () =>
  canvasTex(2048, 1024, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0A1430');
    g.addColorStop(0.7, '#1C2C55');
    g.addColorStop(1, '#3A3560');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    let x = 0;
    let k = 0;
    while (x < w) {
      const bw = 90 + ((k * 53) % 120);
      const bh = 300 + ((k * 97) % 520);
      ctx.fillStyle = k % 2 ? '#0D1630' : '#111B3A';
      ctx.fillRect(x, h - bh, bw, bh);
      for (let yy = h - bh + 20; yy < h - 10; yy += 34) {
        for (let xx = x + 12; xx < x + bw - 14; xx += 26) {
          const on = ((xx * 7 + yy * 13 + k) % 5) < 2;
          if (!on) continue;
          ctx.fillStyle = (xx + yy) % 3 ? '#FFC870' : '#9FE3FF';
          ctx.fillRect(xx, yy, 13, 18);
        }
      }
      x += bw + 8;
      k++;
    }
  });

export const plateTex = (name, sub) =>
  canvasTex(1024, 256, (ctx, w, h) => {
    ctx.fillStyle = '#F2EBDD';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1E1A16';
    ctx.font = `700 92px ${OSWALD}`;
    ctx.textAlign = 'center';
    ctx.fillText(name, w / 2, 120);
    ctx.fillStyle = '#9A6B22';
    ctx.font = `400 54px ${OSWALD}`;
    ctx.fillText(sub, w / 2, 205);
  });

export const docTex = (title, lines = 7) =>
  canvasTex(512, 660, (ctx, w, h) => {
    ctx.fillStyle = '#FBF8F1';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1E1A16';
    ctx.font = `700 64px ${OSWALD}`;
    ctx.fillText(title, 40, 90);
    ctx.fillStyle = '#C9C2B4';
    for (let i = 0; i < lines; i++) ctx.fillRect(40, 140 + i * 56, 300 + ((i * 71) % 130), 20);
  });

export const Post = ({focus, range = 2.5, bokeh = 4, bloom = 0.8}) => (
  <EffectComposer multisampling={4}>
    <DepthOfField worldFocusDistance={focus} worldFocusRange={range} bokehScale={bokeh} />
    <Bloom intensity={bloom} luminanceThreshold={0.62} luminanceSmoothing={0.25} mipmapBlur />
    <Vignette offset={0.28} darkness={0.6} />
  </EffectComposer>
);

export const Lamp = ({x, y, z, color = '#FFD08A', power = 1.4}) => {
  const g = useMemo(() => ({shade: new THREE.CylinderGeometry(0.22, 0.42, 0.34, 32, 1, true), bulb: new THREE.SphereGeometry(0.15, 20, 14), cord: box(0.02, 3, 0.02)}), []);
  return (
    <group position={[x, y, z]}>
      <mesh geometry={g.cord} position={[0, 1.6, 0]}>
        <meshStandardMaterial color="#111" />
      </mesh>
      <Part geo={g.shade} color="#1F2328" rough={0.4} metal={0.5} line={0.015} side={THREE.DoubleSide} />
      <mesh geometry={g.bulb} position={[0, -0.12, 0]}>
        <meshBasicMaterial color="#FFF1CF" toneMapped={false} />
      </mesh>
      <pointLight position={[0, -0.4, 0]} color={color} intensity={power} decay={0} distance={0} />
    </group>
  );
};

// ---------- C: the boardroom at night ----------
export const Board = ({f}) => {
  const dusk = useImageTex('kit/city_dusk.png');
  const t = useMemo(() => ({wood: woodTex('#5E3D28'), city: cityTex(), kress: plateTex('COLETTE KRESS', 'INTERIM CEO'), jones: plateTex('HARVEY JONES', 'BOARD CHAIR'), eightk: docTex('8-K')}), []);
  const g = useMemo(
    () => ({
      table: box(9, 0.14, 2.4),
      apron: box(8.6, 0.5, 2.0),
      wall: box(24, 10, 0.2),
      win: new THREE.PlaneGeometry(16.5, 4.55),
      mull: box(0.12, 5.4, 0.16),
      chair: box(1.3, 2.4, 0.3),
      plate: box(1.45, 0.36, 0.05),
      paper: new THREE.PlaneGeometry(0.62, 0.8),
      glass: new THREE.CylinderGeometry(0.09, 0.08, 0.3, 24),
      floor: new THREE.PlaneGeometry(40, 30),
    }),
    []
  );
  const tgt = useMemo(() => new THREE.Object3D(), []);
  return (
    <group>
      <mesh geometry={g.floor} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <meshStandardMaterial color="#2A2220" roughness={0.9} />
      </mesh>
      <mesh geometry={g.wall} position={[0, 4, -3.2]}>
        <meshStandardMaterial color="#2C2522" roughness={0.9} />
      </mesh>
      <mesh geometry={g.win} position={[0, 4.1, -3.08]}>
        <meshBasicMaterial map={dusk || t.city} toneMapped={false} />
      </mesh>
      {[].map((x) => (
        <mesh key={x} geometry={g.mull} position={[x, 4.1, -3.0]}>
          <meshStandardMaterial color="#15181C" roughness={0.5} metalness={0.4} />
        </mesh>
      ))}
      {/* chairs behind the two */}
      {[-1.7, 1.7].map((x) => (
        <Part key={x} geo={g.chair} color="#1A1614" rough={0.45} line={0.03} position={[x, 1.9, -0.75]} />
      ))}
      <Toon3D look={LOOKS3.kress} expr="focused" seated armL="desk" armR="desk" position={[-1.7, 0.98, -0.3]} rotation={[0, 0.12, 0]} t={f} />
      <Toon3D look={LOOKS3.jones} expr="worried" seated armL="desk" armR="chin" position={[1.7, 0.98, -0.3]} rotation={[0, -0.12, 0]} t={f + 40} />
      {/* table */}
      <Part geo={g.table} color="#ffffff" map={t.wood} rough={0.22} line={0.03} position={[0, 1.32, 0.9]} />
      <Part geo={g.apron} color="#3D271A" rough={0.6} line={0} position={[0, 1.0, 0.9]} />
      <Part geo={g.plate} color="#ffffff" map={t.kress} rough={0.5} line={0.012} position={[-1.7, 1.57, 1.8]} rotation={[-0.15, 0, 0]} />
      <Part geo={g.plate} color="#ffffff" map={t.jones} rough={0.5} line={0.012} position={[1.7, 1.57, 1.8]} rotation={[-0.15, 0, 0]} />
      <mesh geometry={g.paper} position={[0, 1.4, 1.1]} rotation={[-Math.PI / 2 + 0.02, 0, 0.12]} receiveShadow>
        <meshStandardMaterial map={t.eightk} roughness={0.9} />
      </mesh>
      {[-0.7, 2.8].map((x) => (
        <mesh key={x} geometry={g.glass} position={[x, 1.55, 1.2]}>
          <meshStandardMaterial color="#CFE8F2" transparent opacity={0.35} roughness={0.05} />
        </mesh>
      ))}
      <Lamp x={-1.7} y={4.1} z={0.6} />
      <Lamp x={1.7} y={4.1} z={0.6} />
      <primitive object={tgt} position={[0, 1.8, 0]} />
      <hemisphereLight args={['#7C93C9', '#2A1A12', 0.45]} />
      <spotLight position={[-3, 7, 7]} target={tgt} angle={0.5} penumbra={0.8} intensity={1.6} decay={0} color="#FFE2B8" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} />
      <directionalLight position={[0, 5, -8]} color="#7FB2FF" intensity={1.3} />
    </group>
  );
};

// ---------- D: the investor at home ----------
export const Home = ({f, market = 'down'}) => {
  const up = market === 'up';
  const t = useMemo(
    () => ({
      wood: woodTex('#9A6A43'),
      chart: canvasTex(1024, 640, (ctx, w, h) => {
        ctx.fillStyle = '#0F1419';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 2;
        for (let y = 140; y < h; y += 90) {
          ctx.beginPath();
          ctx.moveTo(40, y);
          ctx.lineTo(w - 40, y);
          ctx.stroke();
        }
        ctx.fillStyle = '#F4F1EA';
        ctx.font = `700 76px ${OSWALD}`;
        ctx.fillText('NVDA', 50, 95);
        ctx.fillStyle = up ? '#58E06A' : '#FF4D4D';
        ctx.fillText(up ? '▲' : '▼', 330, 95);
        ctx.strokeStyle = up ? '#58E06A' : '#FF4D4D';
        ctx.lineWidth = 12;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        const pts = up ? [[50, 540], [180, 500], [300, 520], [420, 420], [520, 400], [640, 300], [760, 280], [880, 200], [980, 160]] : [[50, 220], [180, 200], [300, 240], [420, 210], [520, 250], [580, 470], [700, 520], [820, 500], [980, 560]];
        pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.stroke();
      }),
      letter: docTex('401(k)', 6),
      morning: canvasTex(512, 512, (ctx, w, h) => {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#BFE3FF');
        g.addColorStop(1, '#FFE2B0');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(80,140,90,0.7)';
        for (let i = 0; i < 9; i++) {
          ctx.beginPath();
          ctx.arc(30 + i * 60, 470 - (i % 3) * 30, 70, 0, Math.PI * 2);
          ctx.fill();
        }
      }),
    }),
    [up]
  );
  const g = useMemo(
    () => ({
      wall: box(20, 9, 0.2),
      floor: new THREE.PlaneGeometry(30, 20),
      win: new THREE.PlaneGeometry(2.6, 2.2),
      frame: box(2.9, 2.5, 0.12),
      cab: box(1.4, 1.2, 0.6),
      knob: box(0.3, 0.05, 0.05),
      table: new THREE.CylinderGeometry(2.2, 2.2, 0.12, 64),
      leg: new THREE.CylinderGeometry(0.12, 0.16, 1.2, 20),
      lid: box(1.5, 0.95, 0.05),
      base: box(1.5, 0.05, 1.0),
      screen: new THREE.PlaneGeometry(1.38, 0.84),
      mug: new THREE.CylinderGeometry(0.15, 0.13, 0.3, 28),
      handle: new THREE.TorusGeometry(0.09, 0.025, 10, 24),
      paper: new THREE.PlaneGeometry(0.62, 0.8),
      pot: new THREE.CylinderGeometry(0.28, 0.22, 0.5, 28),
      leaf: new THREE.SphereGeometry(0.42, 24, 18),
    }),
    []
  );
  const tgt = useMemo(() => new THREE.Object3D(), []);
  return (
    <group>
      <mesh geometry={g.floor} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <meshStandardMaterial color="#B98D62" roughness={0.8} />
      </mesh>
      <mesh geometry={g.wall} position={[0, 4, -3]} receiveShadow>
        <meshStandardMaterial color="#E9C9A0" roughness={0.95} />
      </mesh>
      <Part geo={g.frame} color="#F5EFE6" rough={0.6} line={0.025} position={[-2.6, 3.3, -2.86]} />
      <mesh geometry={g.win} position={[-2.6, 3.3, -2.79]}>
        <meshBasicMaterial map={t.morning} toneMapped={false} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <group key={i} position={[1.4 + i * 1.5, 4.6, -2.6]}>
          <Part geo={g.cab} color="#5E8C7E" rough={0.6} line={0.025} />
          <Part geo={g.knob} color="#D9B26A" rough={0.3} metal={0.6} line={0} position={[0, -0.45, 0.32]} />
        </group>
      ))}
      <group position={[4.4, 0.25, -1.6]}>
        <Part geo={g.pot} color="#C4623F" rough={0.7} line={0.025} />
        <Part geo={g.leaf} color="#4E9A55" rough={0.8} line={0.025} position={[0, 0.6, 0]} />
        <Part geo={g.leaf} color="#5DAF62" rough={0.8} line={0.025} position={[0.3, 0.95, 0.1]} scale={0.7} />
      </group>
      <Toon3D look={LOOKS3.investor} expr="worried" seated armL="desk" armR="chin" position={[0.25, 0.98, -0.6]} t={f} />
      <Part geo={g.table} color="#ffffff" map={t.wood} rough={0.35} line={0.03} position={[0, 1.3, 0.9]} />
      <Part geo={g.leg} color="#5E3D28" rough={0.6} line={0.02} position={[0, 0.64, 0.9]} />
      {/* laptop facing the investor; we see its back... so angle it to us a little */}
      <group position={[-1.25, 1.37, 1.15]} rotation={[0, 0.75, 0]}>
        <Part geo={g.base} color="#B9BEC4" rough={0.3} metal={0.6} line={0.012} />
        <group position={[0, 0.48, -0.5]} rotation={[-0.25, 0, 0]}>
          <Part geo={g.lid} color="#B9BEC4" rough={0.3} metal={0.6} line={0.012} />
          <mesh geometry={g.screen} position={[0, 0, 0.03]}>
            <meshBasicMaterial map={t.chart} toneMapped={false} />
          </mesh>
        </group>
      </group>
      <group position={[1.35, 1.52, 1.25]}>
        <Part geo={g.mug} color="#F2EEE6" rough={0.5} line={0.015} />
        <Part geo={g.handle} color="#F2EEE6" rough={0.5} line={0.01} position={[0.16, 0, 0]} />
      </group>
      <mesh geometry={g.paper} position={[0.35, 1.37, 1.55]} rotation={[-Math.PI / 2, 0, -0.2]} receiveShadow>
        <meshStandardMaterial map={t.letter} roughness={0.9} />
      </mesh>
      <primitive object={tgt} position={[0, 1.9, 0]} />
      <hemisphereLight args={['#CFE6FF', '#7A5434', 0.75]} />
      <directionalLight position={[-6, 6, 2]} color="#FFE2B0" intensity={1.6} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} />
      <directionalLight position={[4, 3, 6]} color="#FFFFFF" intensity={0.5} />
      <directionalLight position={[2, 5, -6]} color="#A9D4FF" intensity={0.9} />
    </group>
  );
};

// ---------- E: the doorway (Alice Huang, silhouette only) ----------
export const Door = ({f}) => {
  const g = useMemo(() => ({wall: box(20, 9, 0.3), hole: new THREE.PlaneGeometry(2.2, 4.2), jamb: box(0.2, 4.4, 0.5), floor: new THREE.PlaneGeometry(30, 20), beam: new THREE.PlaneGeometry(2.2, 6)}), []);
  return (
    <group>
      <mesh geometry={g.floor} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <meshStandardMaterial color="#14171B" roughness={0.6} />
      </mesh>
      <mesh geometry={g.wall} position={[0, 4.5, -2.2]}>
        <meshStandardMaterial color="#101317" roughness={1} />
      </mesh>
      <mesh geometry={g.hole} position={[0, 2.1, -2.03]}>
        <meshBasicMaterial color="#FFC978" toneMapped={false} />
      </mesh>
      {[-1.18, 1.18].map((x) => (
        <mesh key={x} geometry={g.jamb} position={[x, 2.2, -2.0]}>
          <meshStandardMaterial color="#1E2329" roughness={0.6} />
        </mesh>
      ))}
      <mesh geometry={g.beam} position={[0, 0.02, 1.0]} rotation={[-Math.PI / 2, 0, 0]}>
        <meshBasicMaterial color="#FFB85C" transparent opacity={0.22} toneMapped={false} />
      </mesh>
      <Toon3D look={{...LOOKS3.kress, hair: 'bob'}} silhouette armL="down" armR="down" position={[0, 0, -1.4]} t={f} />
      <pointLight position={[0, 2.5, -3.2]} color="#FFC978" intensity={6} decay={0} distance={0} />
      <hemisphereLight args={['#2A3446', '#000000', 0.25]} />
    </group>
  );
};

// ---------- F: Jensen expression line-up ----------
const Faces = ({f}) => {
  const ex = ['neutral', 'laugh', 'smug', 'worried', 'shocked', 'sleepy'];
  const backdrop = useMemo(
    () =>
      canvasTex(1024, 512, (ctx, w, h) => {
        const gr = ctx.createRadialGradient(w / 2, h * 0.4, 40, w / 2, h / 2, w * 0.7);
        gr.addColorStop(0, '#2F6E3B');
        gr.addColorStop(1, '#0C1A12');
        ctx.fillStyle = gr;
        ctx.fillRect(0, 0, w, h);
      }),
    []
  );
  const g = useMemo(() => ({wall: new THREE.PlaneGeometry(30, 14)}), []);
  return (
    <group>
      <mesh geometry={g.wall} position={[0, 3, -3]}>
        <meshBasicMaterial map={backdrop} toneMapped={false} />
      </mesh>
      {ex.map((e, i) => (
        <Toon3D key={e} look={LOOKS3.jensen} expr={e} armL="down" armR="down" position={[((i % 3) - 1) * 2.0 + (i < 3 ? 0 : 1.0) - 0.5, i < 3 ? 1.1 : -0.5, i < 3 ? -1.6 : 0]} rotation={[0, ((i % 3) - 1) * -0.12, 0]} t={f + i * 17} />
      ))}
      <hemisphereLight args={['#DDE8F0', '#2A2016', 0.7]} />
      <directionalLight position={[-3, 6, 8]} color="#FFE6C4" intensity={1.7} castShadow />
      <directionalLight position={[5, 4, -6]} color="#9BFF6B" intensity={1.0} />
    </group>
  );
};

const SCENES = {
  board: {C: Board, cam: {pos: [0, 2.9, 7.2], target: [0, 2.35, 0], fov: 33}, focus: 7.7, range: 3},
  home: {C: Home, cam: {pos: [0.6, 2.65, 6.4], target: [0, 2.0, 0], fov: 36}, focus: 6.9, range: 3},
  door: {C: Door, cam: {pos: [0, 2.0, 7.5], target: [0, 1.9, 0], fov: 32}, focus: 8.9, range: 3, bloom: 1.1},
  faces: {C: Faces, cam: {pos: [0, 3.05, 9.6], target: [0, 2.95, -0.8], fov: 30}, focus: 10, range: 5, bokeh: 0},
};

export const Cast3D = ({scene = 'board'}) => {
  const f = useCurrentFrame();
  const ready = useFontsReady();
  const S = SCENES[scene];
  const C = S.C;
  return (
    <AbsoluteFill style={{background: '#06080A'}}>
      {ready && (
        <ThreeCanvas width={1920} height={1080} shadows flat gl={{antialias: true, preserveDrawingBuffer: true}} dpr={1}>
          <color attach="background" args={['#06080A']} />
          <CamRig {...S.cam} />
          <C f={f} />
          <Post focus={S.focus} range={S.range} bokeh={S.bokeh ?? 4} bloom={S.bloom ?? 0.8} />
        </ThreeCanvas>
      )}
      <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        {scene === 'door' && <Tag text="ALLEGED, PER US MEMO" x={1820} y={110} />}
        {scene === 'home' && <NameTag x={70} y={860} name="THE INVESTOR" title="YOU · YOUR 401(k)" start={-20} />}
      </svg>
    </AbsoluteFill>
  );
};
