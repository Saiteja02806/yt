// @ts-nocheck
// Look test v3: Jensen on the keynote stage, built as a real 3D set in code.
import * as THREE from 'three';
import React, {useLayoutEffect, useMemo, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {EffectComposer, Bloom, DepthOfField, Vignette} from '@react-three/postprocessing';
import {Part, Toon3D, canvasTex} from './toon3d';
import {OSWALD, NameTag} from '../kit';

export const LOOKS3 = {
  jensen: {skin: 'warm', outfit: 'leather', coat: '#26282C', sleeve: '#232529', hair: 'jensen', hairColor: '#E6EAEE', hairHi: 'rgba(255,255,255,0.9)', cheekLines: true, glasses3d: true},
  kress: {skin: 'light', outfit: 'blazer', coat: '#2B3E5C', lapel: '#22324B', shirt: '#F3EEE2', necklace: true, hair: 'bob', hairColor: '#E2BE72', hairHi: 'rgba(255,240,200,0.6)'},
  jones: {skin: 'light', outfit: 'suit', coat: '#3A3F46', lapel: '#2E3238', shirt: '#F4F1EA', tie: '#B8322A', pocketSquare: '#F4F1EA', hair: 'sides', hairColor: '#EFEFEA', glasses: true, wrinkles: true},
  investor: {skin: 'tan', outfit: 'sweater', coat: '#2E8C84', collar: '#F4F1EA', hair: 'curly', hairColor: '#3B271C', hairHi: '#5A3D2B'},
};

export const useFontsReady = () => {
  const [ready, setReady] = useState(false);
  const [h] = useState(() => delayRender('fonts for 3D textures'));
  useLayoutEffect(() => {
    Promise.all([document.fonts.load(`700 200px ${OSWALD}`), document.fonts.load(`400 60px ${OSWALD}`)]).then(() => {
      setReady(true);
      continueRender(h);
    });
  }, []);
  return ready;
};

export const CamRig = ({pos, target, fov}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    camera.position.set(...pos);
    camera.fov = fov;
    camera.near = 0.1;
    camera.far = 200;
    camera.lookAt(...target);
    camera.updateProjectionMatrix();
  }, [pos.join(','), target.join(','), fov]);
  return null;
};

const GPU = () => {
  const g = useMemo(
    () => ({
      shroud: new THREE.BoxGeometry(1.0, 0.4, 0.12),
      pcb: new THREE.BoxGeometry(1.06, 0.46, 0.04),
      fan: new THREE.CylinderGeometry(0.15, 0.15, 0.03, 32),
      hub: new THREE.CylinderGeometry(0.05, 0.05, 0.04, 20),
      gold: new THREE.BoxGeometry(0.5, 0.05, 0.045),
    }),
    []
  );
  return (
    <group>
      <Part geo={g.pcb} color="#1E7A3A" rough={0.5} line={0.012} position={[0, 0, -0.07]} />
      <Part geo={g.shroud} color="#2B2E33" rough={0.3} metal={0.4} line={0.014} />
      {[-0.24, 0.24].map((x) => (
        <group key={x} position={[x, 0, 0.065]} rotation={[Math.PI / 2, 0, 0]}>
          <Part geo={g.fan} color="#121417" rough={0.5} line={0.01} />
          <Part geo={g.hub} color="#76B900" rough={0.4} line={0} position={[0, 0.01, 0]} />
        </group>
      ))}
      <Part geo={g.gold} color="#E2B44C" rough={0.3} metal={0.7} line={0} position={[0.1, -0.25, -0.07]} />
    </group>
  );
};

const AudienceMember = ({x, z, y, hair, skin, coat, s = 1}) => {
  const g = useMemo(
    () => ({
      head: new THREE.SphereGeometry(0.62, 32, 24),
      cap: new THREE.SphereGeometry(0.66, 32, 20, 0, Math.PI * 2, 0, 1.5),
      sh: new THREE.SphereGeometry(0.62, 32, 20),
    }),
    []
  );
  return (
    <group position={[x, y, z]} scale={s}>
      <Part geo={g.sh} color={coat} rough={0.9} line={0.03} position={[0, -0.95, 0]} scale={[1.25, 0.8, 0.9]} />
      <Part geo={g.head} color={skin} rough={0.8} line={0.03} />
      <Part geo={g.cap} color={hair} rough={0.7} line={0.03} rotation={[0.75, 0, 0]} />
    </group>
  );
};

const Beam = ({x, z, tilt = 0, color = '#FFF4D6', o = 0.07, h = 10, r = 1.4}) => {
  const geo = useMemo(() => new THREE.ConeGeometry(r, h, 40, 1, true), [r, h]);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({color, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false}), [color, o]);
  return (
    <group position={[x, 9.5, z]} rotation={[0, 0, tilt]}>
      <mesh geometry={geo} material={mat} position={[0, -h / 2, 0]} />
    </group>
  );
};

export const Stage = ({f, expr = 'laugh', dim = 0}) => {
  const screen = useMemo(
    () =>
      canvasTex(2400, 1000, (ctx, w, h) => {
        const gr = ctx.createLinearGradient(0, 0, w, h);
        gr.addColorStop(0, '#A6F25E');
        gr.addColorStop(0.45, '#56BC2C');
        gr.addColorStop(1, '#14561F');
        ctx.fillStyle = gr;
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(255,255,255,0.16)';
        ctx.lineWidth = 5;
        for (let i = 0; i < 46; i++) {
          const y = (i * 131) % h;
          const x = (i * 263) % w;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + 180, y);
          ctx.lineTo(x + 240, y + 60);
          ctx.lineTo(x + 460, y + 60);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(x + 470, y + 60, 10, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = '#F7FFF0';
        ctx.font = `700 300px ${OSWALD}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.letterSpacing = '36px';
        ctx.shadowColor = 'rgba(0,40,0,0.45)';
        ctx.shadowBlur = 30;
        ctx.fillText('NVIDIA', w * 0.34, h * 0.47);
      }),
    []
  );
  const tgt = useMemo(() => new THREE.Object3D(), []);
  const g = useMemo(
    () => ({
      deck: new THREE.BoxGeometry(22, 1.6, 8),
      screen: new THREE.PlaneGeometry(13, 5.6),
      frame: new THREE.BoxGeometry(13.5, 6.1, 0.3),
      strip: new THREE.BoxGeometry(22, 0.07, 0.07),
      wall: new THREE.PlaneGeometry(60, 20),
      dot: new THREE.SphereGeometry(0.09, 10, 8),
      truss: new THREE.BoxGeometry(0.35, 12, 0.35),
      floor: new THREE.PlaneGeometry(60, 30),
    }),
    []
  );
  const dots = useMemo(
    () =>
      Array.from({length: 90}, (_, i) => ({
        x: ((i * 7.31) % 30) - 15,
        y: 0.6 + ((i * 3.77) % 9),
        c: i % 4 === 0 ? '#7CF0FF' : i % 3 === 0 ? '#9BFF6B' : '#FFC46B',
      })).filter((d) => Math.abs(d.x) > 6.6 || d.y > 6.6),
    []
  );
  const crowd = useMemo(() => {
    const hairs = ['#1B1714', '#2E2219', '#4A3424', '#111', '#5B4636', '#C9A36A'];
    const skins = ['#F1D3B3', '#D9A97E', '#A9744E', '#F6E3CF', '#6E4A33'];
    const coats = ['#2A3550', '#4B2B3A', '#22303A', '#3D3D44', '#24453F'];
    const out = [];
    [[5.0, 0.5, 1.2], [6.1, 0.78, 1.05]].forEach(([z, y, sp], row) => {
      for (let i = -6; i <= 6; i++) {
        const x = i * sp * 1.5 + (row ? 0.9 : 0);
        out.push({x, z, y: y + ((i * 13) % 3) * 0.05, hair: hairs[(i + 9 + row * 2) % hairs.length], skin: skins[(i + 11) % skins.length], coat: coats[(i + 20 + row) % coats.length]});
      }
    });
    return out;
  }, []);

  return (
    <group>
      {/* arena */}
      <mesh geometry={g.wall} position={[0, 6, -7]}>
        <meshStandardMaterial color="#0A0F14" roughness={1} />
      </mesh>
      {dots.map((d, i) => (
        <mesh key={i} geometry={g.dot} position={[d.x, d.y, -6.8]}>
          <meshBasicMaterial color={d.c} toneMapped={false} />
        </mesh>
      ))}
      <mesh geometry={g.floor} rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.6, 8]} receiveShadow>
        <meshStandardMaterial color="#0B0E11" roughness={0.9} />
      </mesh>
      {/* deck */}
      <mesh geometry={g.deck} position={[0, -0.8, -0.5]} receiveShadow>
        <meshStandardMaterial color="#1A1E24" roughness={0.28} metalness={0.15} />
      </mesh>
      <mesh geometry={g.strip} position={[0, -0.04, 3.5]}>
        <meshBasicMaterial color="#8CFF3A" toneMapped={false} />
      </mesh>
      <mesh geometry={g.strip} position={[0, -0.7, 3.52]}>
        <meshBasicMaterial color="#3E9C1A" toneMapped={false} />
      </mesh>
      {/* the giant screen */}
      <mesh geometry={g.frame} position={[0, 3.35, -4.3]}>
        <meshStandardMaterial color="#0E1114" roughness={0.5} />
      </mesh>
      <mesh geometry={g.screen} position={[0, 3.35, -4.12]}>
        <meshBasicMaterial map={screen} toneMapped={false} />
      </mesh>
      {[-8.6, 8.6].map((x) => (
        <mesh key={x} geometry={g.truss} position={[x, 4.5, -3]}>
          <meshStandardMaterial color="#2A2F36" roughness={0.4} metalness={0.6} />
        </mesh>
      ))}
      {/* light beams */}
      <Beam x={-5.5} z={-3} tilt={-0.35} color="#7CF0FF" o={0.045} r={1.2} />
      <Beam x={8.5} z={-3} tilt={0.42} color="#9BFF6B" o={0.04} r={1.2} />

      {/* Jensen */}
      <Toon3D
        look={LOOKS3.jensen}
        expr={expr}
        armL="present"
        armR="wave"
        position={[2.3, 0, 0.6]}
        rotation={[0, -0.28, 0]}
        headTurn={[0.06, 0.08, 0.05]}
        t={f}
        propL={
          <group position={[-0.05, 0.34, 0.06]} rotation={[0.05, 0.45, -0.1]}>
            <GPU />
          </group>
        }
      />

      {crowd.map((c, i) => (
        <AudienceMember key={i} {...c} s={0.85} />
      ))}

      {/* lights */}
      <primitive object={tgt} position={[2.3, 1.6, 0.6]} />
      <hemisphereLight args={['#9DB6CF', '#1A120C', 0.55 * (1 - dim * 0.85)]} />
      <spotLight position={[3.2, 9.5, 6.5]} target={tgt} angle={0.32} penumbra={0.7} intensity={5.2 * (1 - dim * 0.88)} decay={0} color="#FFE8C4" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} />
      <pointLight position={[0, 3.4, -3.2]} color="#7EE04A" intensity={2.2} decay={0} distance={0} />
      <directionalLight position={[-6, 7, -6]} color="#A8E1FF" intensity={1.6 * (1 - dim * 0.7)} />
      <directionalLight position={[-7, 3, 9]} color="#FFD5A3" intensity={0.9 * (1 - dim * 0.9)} />
    </group>
  );
};

export const Keynote3D = ({shot = 'wide', expr = 'laugh'}) => {
  const f = useCurrentFrame();
  const ready = useFontsReady();
  const cam =
    shot === 'close'
      ? {pos: [0.9, 2.75, 5.6], target: [2.0, 2.45, 0.6], fov: 30}
      : {pos: [0.9, 2.0, 9.4], target: [1.2, 2.05, 0], fov: 32};
  return (
    <AbsoluteFill style={{background: '#06080A'}}>
      {ready && (
        <ThreeCanvas width={1920} height={1080} shadows flat gl={{antialias: true, preserveDrawingBuffer: true}} dpr={1}>
          <color attach="background" args={['#06080A']} />
          <CamRig {...cam} />
          <Stage f={f} expr={expr} />
          <EffectComposer multisampling={4}>
            <DepthOfField worldFocusDistance={shot === 'close' ? 5.0 : 8.9} worldFocusRange={shot === 'close' ? 1.4 : 2.6} bokehScale={shot === 'close' ? 6 : 4} />
            <Bloom intensity={0.85} luminanceThreshold={0.62} luminanceSmoothing={0.25} mipmapBlur />
            <Vignette offset={0.28} darkness={0.62} />
          </EffectComposer>
        </ThreeCanvas>
      )}
      {shot === 'wide' && (
        <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
          <NameTag x={70} y={820} name="JENSEN HUANG" title="NVIDIA CO-FOUNDER · CEO" start={-20} />
        </svg>
      )}
    </AbsoluteFill>
  );
};
