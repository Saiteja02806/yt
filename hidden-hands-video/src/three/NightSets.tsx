// @ts-nocheck
// Episode 5 remaining sets, all in METRES inside <group scale={S}> (characters in world units outside):
//  - FlightNight: the 727 flying low and slow over dark pine hills in the rain; rear stairs open; lightning far off
//  - ForestSearch: grey daytime rain in the pines; searchers in yellow raincoats, dogs, a 1970s helicopter overhead
//  - RiverBank1980: a sunny Columbia River sandbar in 1980; a family picnic; the boy digging up rotten bundles of $20s
// Plus SetLater (review stills), including the Seattle night tarmac from AirportSet (night mode).
import * as THREE from 'three';
import React, {useMemo, useState, useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, continueRender, delayRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import {Part, ToonCtx, canvasTex} from './toon3d';
import {Box, tex, rng, signTex, drawClouds} from './BrazilSets';
import {PROP_SCALE, Cadillac} from './ATMProps';
import {Jet} from './CooperJets';
import {MoneyBag, Briefcase, Parachute} from './CooperProps';
import {AirportSet, Rain} from './AirportSet';
import {Toon4, LOOKS4} from './toon4';
import {Forest} from './Trees';

const S = PROP_SCALE;

// ---------------- shared pieces ----------------
// instanced pine forest on a height function (fast: one draw call for hundreds of trees)
const Pines = ({n = 600, area = [-160, 160, -160, 160], height = () => 0, seed = 3, scale = 1, colors = ['#1E3A2A', '#264A34', '#2F5A3A'], avoid = null}) => {
  const ref = useRef();
  const items = useMemo(() => {
    const r = rng(seed);
    const out = [];
    while (out.length < n) {
      const x = area[0] + r() * (area[1] - area[0]), z = area[2] + r() * (area[3] - area[2]);
      if (avoid && avoid(x, z)) continue;
      out.push([x, z, (7 + r() * 9) * scale, r()]);
    }
    return out;
  }, [n, seed]);
  useLayoutEffect(() => {
    const m = ref.current;
    const d = new THREE.Object3D();
    const col = new THREE.Color();
    items.forEach(([x, z, h, c], i) => {
      d.position.set(x, height(x, z) + h / 2, z);
      d.scale.set(h * 0.3, h, h * 0.3);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
      m.setColorAt(i, col.set(colors[Math.floor(c * colors.length)]));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [items]);
  const trunk = useRef();
  useLayoutEffect(() => {
    const m = trunk.current;
    const d = new THREE.Object3D();
    items.forEach(([x, z, h], i) => {
      d.position.set(x, height(x, z) + h * 0.08, z);
      d.scale.set(h * 0.035, h * 0.2, h * 0.035);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  }, [items]);
  return (
    <group>
      <instancedMesh ref={ref} args={[null, null, items.length]} frustumCulled={false} castShadow>
        <coneGeometry args={[1, 1, 7]} />
        <meshToonMaterial />
      </instancedMesh>
      <instancedMesh ref={trunk} args={[null, null, items.length]} frustumCulled={false}>
        <cylinderGeometry args={[1, 1.2, 1, 8]} />
        <meshToonMaterial color="#4A3626" />
      </instancedMesh>
    </group>
  );
};

// rolling hills: a displaced plane
export const hillH = (x, z) => 6 * Math.sin(x * 0.03) * Math.cos(z * 0.025) + 4 * Math.sin((x + z) * 0.05) + 2 * Math.sin(x * 0.11 + 1.3);
const forestFloorTex = (rep) =>
  tex('forestFloor', 512, 512, (c, w, h) => {
    const r = rng(19);
    c.fillStyle = '#4A5A34';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
      c.fillStyle = r() > 0.5 ? 'rgba(110,80,50,0.35)' : 'rgba(80,120,60,0.35)';
      c.beginPath();
      c.ellipse(r() * w, r() * h, 20 + r() * 50, 12 + r() * 30, r() * 3, 0, Math.PI * 2);
      c.fill();
    }
    c.strokeStyle = 'rgba(150,110,60,0.5)';
    c.lineWidth = 2;
    for (let i = 0; i < 900; i++) {
      const x = r() * w, y = r() * h, a = r() * 6;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + Math.cos(a) * 8, y + Math.sin(a) * 8);
      c.stroke();
    }
  }, rep);
const Hills = ({color = '#1A2A22', size = 400, height = hillH, map = null}) => {
  const g = useMemo(() => {
    const p = new THREE.PlaneGeometry(size, size, 90, 90);
    p.rotateX(-Math.PI / 2);
    const a = p.attributes.position;
    for (let i = 0; i < a.count; i++) a.setY(i, height(a.getX(i), a.getZ(i)));
    p.computeVertexNormals();
    return p;
  }, [size]);
  return (
    <mesh geometry={g} receiveShadow>
      <meshToonMaterial color={map ? '#ffffff' : color} map={map} />
    </mesh>
  );
};

// ---------------- FLIGHT NIGHT ----------------
const nightCloudTex = () =>
  tex('nightClouds', 1024, 1024, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#05070F');
    gr.addColorStop(0.45, '#141A30');
    gr.addColorStop(0.5, '#262A44');
    gr.addColorStop(1, '#0A0C14');
    c.fillStyle = gr;
    c.fillRect(0, 0, w, h);
    // the moon hidden in cloud: a soft pale smudge
    const mg = c.createRadialGradient(w * 0.62, h * 0.3, 4, w * 0.62, h * 0.3, 120);
    mg.addColorStop(0, 'rgba(200,210,240,0.55)');
    mg.addColorStop(1, 'rgba(200,210,240,0)');
    c.fillStyle = mg;
    c.fillRect(0, 0, w, h);
    // storm clouds in layers, lit faintly by the hidden moon
    drawClouds(c, w, h, 21, '60,70,105', 0.7, 40, 0.1, 0.49);
    drawClouds(c, w, h, 23, '110,120,160', 0.35, 18, 0.15, 0.4);
  });
const NightDome = () => {
  const ref = useRef();
  const {camera} = useThree();
  useFrame(() => {
    if (ref.current) ref.current.position.copy(camera.position);
  });
  useLayoutEffect(() => {
    if (ref.current) ref.current.position.copy(camera.position);
  });
  return (
    <mesh ref={ref} renderOrder={-10}>
      <sphereGeometry args={[440, 32, 16]} />
      <meshBasicMaterial map={nightCloudTex()} side={THREE.BackSide} toneMapped={false} depthWrite={false} fog={false} />
    </mesh>
  );
};
// plane flies along +x at ALT metres; stairs 0..1; `flash` 0..1 lights the scene like distant lightning
export const ALT = 70;
export const FlightNight = ({children = null, stairs = 1, frame = 0, flash = 0, planeX = 0}) => (
  <group>
    <NightDome />
    <fog attach="fog" args={['#0E1424', 60, 330]} />
    <hemisphereLight args={['#3A4A7A', '#05060A', 0.35 + flash * 1.6]} />
    <directionalLight position={[120, 200, -80]} intensity={0.35 + flash * 3} color={flash > 0 ? '#C9D8FF' : '#6A7AB0'} />
    <Rain frame={frame} count={1800} box={70} color="#8A9AC8" />
    <group scale={S}>
      <Hills color="#13201A" size={420} />
      <Forest n={900} area={[-200, 200, -200, 200]} height={hillH} seed={5} scale={0.8} colors={['#16281E', '#1C3024', '#22382A']} />
      {/* a river glinting far below and a few farm lights */}
      <mesh rotation={[-Math.PI / 2, 0, 0.4]} position={[20, 2, 60]}>
        <planeGeometry args={[400, 10]} />
        <meshBasicMaterial color="#2A3A5A" />
      </mesh>
      {Array.from({length: 7}).map((_, i) => (
        <mesh key={i} position={[-120 + i * 37, hillH(-120 + i * 37, -90 + (i % 3) * 50) + 1, -90 + (i % 3) * 50]}>
          <sphereGeometry args={[0.6, 8, 6]} />
          <meshBasicMaterial color="#FFD08A" toneMapped={false} />
        </mesh>
      ))}
      <Jet kind="727" livery="northstar" position={[planeX, ALT - 3.1, 0]} gear={0} stairs={stairs} cabinGlow={1} lights={1} />
      {/* rain-wet glow spilling out of the open stair hatch */}
      {stairs > 0.15 && <pointLight position={[planeX - 15.6, ALT - 2.8, 1.2]} color="#FFE2B0" intensity={6} distance={9} decay={1.5} />}
    </group>
    {children}
  </group>
);

// ---------------- FOREST SEARCH (day, rain) ----------------
const greyDayTex = () =>
  tex('greyDay', 512, 512, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#7A8496');
    gr.addColorStop(0.5, '#B6BCC4');
    gr.addColorStop(1, '#9AA2A0');
    c.fillStyle = gr;
    c.fillRect(0, 0, w, h);
    // overcast: heavy grey cloud banks
    drawClouds(c, w, h, 31, '210,214,220', 0.55, 36, 0.05, 0.48);
    drawClouds(c, w, h, 33, '120,128,140', 0.35, 24, 0.05, 0.45);
  });
const GreyDome = () => {
  const ref = useRef();
  const {camera} = useThree();
  useFrame(() => {
    if (ref.current) ref.current.position.copy(camera.position);
  });
  useLayoutEffect(() => {
    if (ref.current) ref.current.position.copy(camera.position);
  });
  return (
    <mesh ref={ref} renderOrder={-10}>
      <sphereGeometry args={[440, 24, 12]} />
      <meshBasicMaterial map={greyDayTex()} side={THREE.BackSide} toneMapped={false} depthWrite={false} fog={false} />
    </mesh>
  );
};
const Fern = ({position, s = 1}) => (
  <group position={position} scale={s}>
    {Array.from({length: 7}).map((_, i) => (
      <mesh key={i} rotation={[0.9, (i / 7) * Math.PI * 2, 0]} position={[0, 0.25, 0]}>
        <coneGeometry args={[0.12, 0.9, 4]} />
        <meshToonMaterial color={i % 2 ? '#4E7A3A' : '#5E8A44'} />
      </mesh>
    ))}
  </group>
);
const Log = ({position, rotation, len = 6}) => (
  <group position={position} rotation={rotation}>
    <mesh rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.35, 0.4, len, 12]} />
      <meshToonMaterial color="#5A4232" />
    </mesh>
    <mesh position={[len / 2 + 0.012, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
      <circleGeometry args={[0.34, 12]} />
      <meshToonMaterial color="#B8925E" />
    </mesh>
  </group>
);
export const Dog = ({position, rotation, color = '#8C5A2A'}) => (
  <group position={position} rotation={rotation}>
    <Box size={[0.8, 0.32, 0.3]} position={[0, 0.55, 0]} color={color} line={0.006} />
    <Box size={[0.3, 0.28, 0.26]} position={[0.5, 0.75, 0]} color={color} line={0.006} />
    <Box size={[0.14, 0.12, 0.16]} position={[0.7, 0.7, 0]} color="#2A1A10" line={0.004} />
    {[[0.3, 0.1], [0.3, -0.1], [-0.3, 0.1], [-0.3, -0.1]].map(([x, z], i) => (
      <Box key={i} size={[0.08, 0.4, 0.08]} position={[x, 0.2, z]} color={color} line={0.004} />
    ))}
    <Box size={[0.3, 0.06, 0.06]} position={[-0.5, 0.75, 0]} rotation={[0, 0, 0.6]} color={color} line={0.004} />
    <Box size={[0.08, 0.16, 0.06]} position={[0.5, 0.94, 0.08]} color="#3A2A1A" line={0.003} />
  </group>
);
const Helicopter = ({position, rotation, frame = 0}) => (
  <group position={position} rotation={rotation}>
    <mesh>
      <sphereGeometry args={[1.4, 20, 14]} />
      <meshStandardMaterial color="#9FC8E0" transparent opacity={0.55} roughness={0.1} metalness={0.2} />
    </mesh>
    <Box size={[1.6, 0.8, 1.6]} position={[-0.6, -0.6, 0]} color="#E8C33A" line={0.02} />
    <Box size={[5.5, 0.25, 0.25]} position={[-3.6, 0.2, 0]} color="#E8C33A" line={0.012} />
    <Box size={[0.2, 1.0, 0.1]} position={[-6.2, 0.6, 0]} color="#E8C33A" line={0.008} />
    <Box size={[0.25, 1.2, 0.25]} position={[-0.2, 1.4, 0]} color="#3A3D45" line={0.008} />
    <group position={[-0.2, 2.0, 0]} rotation={[0, frame * 0.9, 0]}>
      <Box size={[11, 0.06, 0.4]} color="#2A2A30" line={0} />
      <Box size={[0.4, 0.06, 11]} color="#2A2A30" line={0} />
    </group>
    {[-1, 1].map((sd) => (
      <Box key={sd} size={[3.0, 0.1, 0.1]} position={[-0.4, -1.5, sd * 0.9]} color="#3A3D45" line={0.006} />
    ))}
  </group>
);
// soft-edged mist band (alpha fades out at every edge, so no hard slab)
const mistTex = () =>
  tex('mist', 256, 64, (c, w, h) => {
    const g = c.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
    // alphaMap reads brightness: white = mist, black = clear
    c.fillStyle = '#000';
    c.fillRect(0, 0, w, h);
    g.addColorStop(0, '#E6E6E6');
    g.addColorStop(0.5, '#6A6A6A');
    g.addColorStop(1, '#000');
    c.fillStyle = g;
    c.save();
    c.scale(1, h / w);
    c.fillRect(0, 0, w, w);
    c.restore();
  });
export const ForestSearch = ({children = null, frame = 0}) => (
  <group>
    <GreyDome />
    <fog attach="fog" args={['#9AA2A6', 30, 220]} />
    <hemisphereLight args={['#D0D8E0', '#3A4A30', 1.1]} />
    <directionalLight position={[60, 120, 40]} intensity={0.8} color="#E8ECF2" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-60} shadow-camera-right={60} shadow-camera-top={60} shadow-camera-bottom={-60} />
    <Rain frame={frame} count={1400} box={60} color="#C9D2DE" />
    <group scale={S}>
      <Hills color="#3E5A32" size={420} height={(x, z) => hillH(x, z) * 0.35} map={forestFloorTex([40, 40])} />
      <Forest n={420} area={[-160, 160, -160, 160]} height={(x, z) => hillH(x, z) * 0.35} seed={7} scale={1.1} colors={['#2E5238', '#36603F', '#2A4A34']} avoid={(x, z) => Math.abs(x) < 22 && Math.abs(z) < 16} />
      {Array.from({length: 110}).map((_, i) => {
        const r = (i * 7919) % 97;
        return <Fern key={i} position={[-30 + ((i * 13) % 60), hillH(0, 0) * 0.35, -22 + ((i * 29) % 40)]} s={0.8 + (r % 5) * 0.2} />;
      })}
      <Forest kind="bush" n={120} area={[-40, 40, -40, 30]} height={(x, z) => hillH(x, z) * 0.35} seed={21} colors={['#3E6A34', '#4A7A3A', '#355E2E']} avoid={(x, z) => Math.abs(x) < 9 && z > -6 && z < 8} />
      <Log position={[3, hillH(0, 0) * 0.35 + 0.3, 4]} rotation={[0, 0.5, 0]} />
      <Log position={[-8, hillH(0, 0) * 0.35 + 0.3, -6]} rotation={[0, -0.3, 0]} len={8} />
      {[[6, -3], [-4, 7], [11, 6]].map(([x, z], i) => (
        <mesh key={i} position={[x, hillH(0, 0) * 0.35 + 0.3, z]} scale={[1.2, 0.7, 1]}>
          <dodecahedronGeometry args={[0.7, 0]} />
          <meshToonMaterial color="#7A7A72" />
        </mesh>
      ))}
      <Helicopter position={[-6, 26, -18]} rotation={[0, 0.4, 0.05]} frame={frame} />
    </group>
    {children}
  </group>
);

// ---------------- RIVER BANK 1980 ----------------
const sunnySkyTex = () =>
  tex('sunny1980', 512, 512, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#3E7EC8');
    gr.addColorStop(0.5, '#A8CCEC');
    gr.addColorStop(1, '#E8EEF0');
    c.fillStyle = gr;
    c.fillRect(0, 0, w, h);
    // fair-weather cumulus
    drawClouds(c, w, h, 41, '255,255,255', 0.75, 22, 0.15, 0.44);
    drawClouds(c, w, h, 43, '200,214,232', 0.4, 12, 0.2, 0.44);
  });
const SunnyDome = () => {
  const ref = useRef();
  const {camera} = useThree();
  useFrame(() => {
    if (ref.current) ref.current.position.copy(camera.position);
  });
  useLayoutEffect(() => {
    if (ref.current) ref.current.position.copy(camera.position);
  });
  return (
    <mesh ref={ref} renderOrder={-10}>
      <sphereGeometry args={[440, 24, 12]} />
      <meshBasicMaterial map={sunnySkyTex()} side={THREE.BackSide} toneMapped={false} depthWrite={false} fog={false} />
    </mesh>
  );
};
const sandTex = (rep) =>
  tex('sand', 512, 512, (c, w, h) => {
    const r = rng(41);
    c.fillStyle = '#D9C49A';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 5000; i++) {
      c.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(120,90,50,0.1)';
      c.fillRect(r() * w, r() * h, 2, 2);
    }
    c.strokeStyle = 'rgba(150,120,80,0.4)';
    c.lineWidth = 3;
    for (let y = 20; y < h; y += 40) {
      c.beginPath();
      for (let x = 0; x <= w; x += 16) c.lineTo(x, y + Math.sin(x * 0.05) * 6);
      c.stroke();
    }
    // wet and dry patches, pebbles, shell bits and old footprints
    for (let i = 0; i < 40; i++) {
      const x = r() * w, y = r() * h, rad = 20 + r() * 70;
      const g = c.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, `rgba(${r() > 0.5 ? '150,120,80' : '255,245,220'},${0.12 + r() * 0.12})`);
      g.addColorStop(1, 'rgba(150,120,80,0)');
      c.fillStyle = g;
      c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    for (let i = 0; i < 260; i++) {
      c.fillStyle = ['#8C7A62', '#A89478', '#6E6252', '#C9BCA6'][i % 4];
      c.beginPath();
      c.ellipse(r() * w, r() * h, 1.5 + r() * 3.5, 1 + r() * 2.5, r() * 3, 0, Math.PI * 2);
      c.fill();
    }
    for (let i = 0; i < 9; i++) {
      const x = r() * w, y = r() * h;
      c.fillStyle = 'rgba(140,110,70,0.22)';
      c.beginPath(); c.ellipse(x, y, 7, 13, 0.3, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(x + 16, y - 26, 7, 13, 0.3, 0, Math.PI * 2); c.fill();
    }
  }, rep);
const waterTex = (rep) =>
  tex('river', 512, 512, (c, w, h) => {
    c.fillStyle = '#3A6E9A';
    c.fillRect(0, 0, w, h);
    const r = rng(23);
    c.strokeStyle = 'rgba(220,235,255,0.45)';
    c.lineWidth = 3;
    for (let i = 0; i < 60; i++) {
      const x = r() * w, y = r() * h, l = 20 + r() * 50;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + l / 2, y - 4, x + l, y);
      c.stroke();
    }
  }, rep);
const newsTex = () =>
  canvasTex(256, 320, (c, w, h) => {
    c.fillStyle = '#EDE6D2';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#26262C';
    c.textAlign = 'center';
    c.font = 'bold 30px Georgia';
    c.fillText('THE DAILY', w / 2, 40);
    c.font = '14px Georgia';
    c.fillText('SUNDAY, FEBRUARY 10, 1980', w / 2, 62);
    c.fillRect(16, 72, w - 32, 3);
    for (let y = 92; y < h - 10; y += 12) c.fillRect(16 + ((y * 7) % 20), y, w - 40 - ((y * 3) % 30), 4);
  });
// rotten ransom bundles: faded green-grey $20 bricks with rubber bands, some split open
export const MoneyBundles = ({position}) => (
  <group position={position}>
    {[[0, 0, 0.2], [0.24, 0.02, -0.4], [-0.2, 0.0, 0.9], [0.1, 0.06, 1.4]].map(([x, z, r], i) => (
      <group key={i} position={[x, 0.04, z]} rotation={[0, r, 0.1]}>
        <Box size={[0.16, 0.08, 0.07]} color="#8C9A78" line={0.004} />
        <Box size={[0.02, 0.085, 0.075]} position={[0.03, 0, 0]} color="#B8925E" line={0} />
        <Box size={[0.13, 0.01, 0.06]} position={[0, 0.045, 0]} color="#A6B08E" line={0} />
      </group>
    ))}
    {/* loose rotted bills scattered in the sand */}
    {Array.from({length: 6}).map((_, i) => (
      <Box key={'b' + i} size={[0.15, 0.004, 0.065]} position={[-0.3 + i * 0.12, 0.004, 0.3 + (i % 3) * 0.12]} rotation={[0, i, 0]} color="#9AA886" line={0} />
    ))}
  </group>
);
// far shore height (local z from -70 at the water to +70): slopes from the waterline up into wooded hills
const farBank = (x, z) => {
  const k = Math.max(0, Math.min(1, (z + 70) / 18));
  return -0.2 + k * Math.max(0, 3 + hillH(x, z) * 1.2 + (z + 70) * 0.25);
};
export const RiverBank1980 = ({children = null, dug = 1}) => (
  <group>
    <SunnyDome />
    <fog attach="fog" args={['#D8E4EC', 80, 320]} />
    <hemisphereLight args={['#E8F0FF', '#B89A6A', 1.2]} />
    <directionalLight position={[80, 120, 60]} intensity={2.2} color="#FFF0D8" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-40} shadow-camera-right={40} shadow-camera-top={40} shadow-camera-bottom={-40} />
    <group scale={S}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[200, 60]} />
        <meshToonMaterial map={sandTex([30, 9])} />
      </mesh>
      {/* the Columbia River: wide water beyond the sandbar, the far bank's trees and hills */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 62]}>
        <planeGeometry args={[400, 66]} />
        <meshToonMaterial map={waterTex([18, 8])} />
      </mesh>
      {/* the far bank across the Columbia: a green wooded shore with hills behind */}
      <group position={[0, 0, 165]}>
        <Hills color="#5A8A4E" size={140} height={farBank} />
      </group>
      <Forest n={170} area={[-110, 110, 97, 150]} height={(x, z) => farBank(x, z - 165)} seed={12} scale={1.0} colors={['#2F5A3A', '#3A6A44', '#447A4A']} />
      <Forest kind="bush" n={60} area={[-100, 100, 96, 104]} height={() => 0} seed={33} scale={1.6} colors={['#4A7A3A', '#5A8A44']} />
      {/* reed clumps along our bank: five thin blades fanning out from each root */}
      {Array.from({length: 14}).map((_, i) => (
        <group key={'reed' + i} position={[-34 + i * 5 + Math.sin(i) * 1.5, 0, 27.5 + Math.sin(i * 3) * 1.2]}>
          {[-0.4, -0.2, 0, 0.2, 0.4].map((a, j) => (
            <mesh key={j} position={[a * 0.3, 0.5, 0]} rotation={[0.15 * Math.sin(i + j), 0, a]}>
              <coneGeometry args={[0.035, 1.1 - Math.abs(a) * 0.6, 4]} />
              <meshToonMaterial color={j % 2 ? '#7A8A4A' : '#8E9A54'} />
            </mesh>
          ))}
        </group>
      ))}
      {/* driftwood, the family's picnic: blanket, cooler, radio, a newspaper with the date */}
      <Log position={[-9, 0.35, 6]} rotation={[0, 0.3, 0]} len={7} />
      <Log position={[12, 0.3, 12]} rotation={[0, -0.6, 0]} len={5} />
      <mesh rotation={[-Math.PI / 2, 0, 0.2]} position={[-4, 0.02, -3]}>
        <planeGeometry args={[2.4, 2.0]} />
        <meshToonMaterial map={tex('picnic', 128, 128, (c, w, h) => {
          for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
            c.fillStyle = (i + j) % 2 ? '#F4F1E8' : '#C8323A';
            c.fillRect(i * 16, j * 16, 16, 16);
          }
        })} />
      </mesh>
      <Box size={[0.6, 0.4, 0.4]} position={[-4.9, 0.22, -2.6]} color="#2F64B5" line={0.008} />
      <Box size={[0.36, 0.22, 0.14]} position={[-3.4, 0.13, -2.4]} color="#5A4A3A" line={0.006} />
      <mesh position={[-3.6, 0.03, -3.6]} rotation={[-Math.PI / 2, 0, 0.4]}>
        <planeGeometry args={[0.5, 0.62]} />
        <meshBasicMaterial map={newsTex()} />
      </mesh>
      {/* the dig: a shallow hole, a heap of sand, the toy shovel and the money */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.2, 0.015, 0.4]}>
        <circleGeometry args={[0.55 * dug, 24]} />
        <meshToonMaterial color="#9A825A" />
      </mesh>
      <mesh position={[1.9, 0.08, 0.1]} scale={[1, 0.35, 1]}>
        <sphereGeometry args={[0.4 * dug, 16, 10]} />
        <meshToonMaterial color="#CDB688" />
      </mesh>
      <MoneyBundles position={[1.2, 0.02, 0.3]} />
      <group position={[2.2, 0.04, 0.6]} rotation={[0, 0.6, -0.3]}>
        <Box size={[0.04, 0.5, 0.04]} position={[0, 0.25, 0]} color="#E8C33A" line={0.004} />
        <Box size={[0.16, 0.16, 0.04]} position={[0, -0.02, 0]} color="#C8323A" line={0.004} />
      </group>
      {/* the family car of 1980, parked up on the bank */}
      <Cadillac position={[-16, 0, -14]} rotation={[0, 0.4, 0]} color="#8A5A3A" roofColor="#C9B48E" />
    </group>
    {children}
  </group>
);

// ---------------- review stills ----------------
const Gate = () => {
  const [h] = useState(() => delayRender('later draw'));
  const n = useRef(0);
  useFrame(() => {
    n.current += 1;
    if (n.current === 4) continueRender(h);
  });
  return null;
};
const Cam = ({pos, tgt, fov}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    camera.position.set(...pos.map((v) => v * S));
    camera.fov = fov;
    camera.near = 0.3;
    camera.far = 500;
    camera.lookAt(...tgt.map((v) => v * S));
    camera.updateProjectionMatrix();
  });
  return null;
};
const LATER_VIEWS = {
  tarmac: {pos: [-16, 2.2, -38], tgt: [-4.6, 3.2, -21], fov: 50},
  flight: {pos: [40, ALT + 14, 55], tgt: [0, ALT - 2, 0], fov: 46},
  jump: {pos: [-38, ALT - 8, 16], tgt: [-15, ALT - 2.2, 0], fov: 46},
  forest: {pos: [14, 4.2, 14], tgt: [-2, 4.0, -6], fov: 58},
  river: {pos: [5, 1.7, -6], tgt: [1.2, 0.8, 0.6], fov: 48},
};
export const SetLater = ({view = 'tarmac', frame = 20}) => {
  const V = LATER_VIEWS[view];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ThreeCanvas width={1080} height={1920} shadows gl={{antialias: true, preserveDrawingBuffer: true}} dpr={1.5}>
        <Gate />
        <Cam {...V} />
        <ToonCtx.Provider value={true}>
          {view === 'tarmac' && (
            <AirportSet night city="SEATTLE" frame={frame}
              extra={
                <>
                  {/* FBI sedan and a police car waiting at the edge of the floodlights */}
                  <Cadillac position={[-14, 0, -30]} rotation={[0, 0.6, 0]} color="#22252C" vinyl={false} lights={1} />
                  <Cadillac position={[-22, 0, -24]} rotation={[0, 0.2, 0]} color="#F1F1EE" vinyl={false} lights={1} />
                  <Box size={[0.4, 0.14, 1.3]} position={[-22.3, 1.58, -24]} color="#FF3030" glow={2} emissive="#FF2020" line={0} />
                </>
              }>
              {/* the FBI agent climbs the stair truck with the money bag and the parachutes */}
              <Toon4 look={LOOKS4.fbi} expr="focused" armR="hold" position={[-6.4 * S, 1.2 * S, -21.6 * S]} rotation={[0, Math.PI / 2, 0]} walk={8} t={4} propR={<group scale={S} position={[0, -0.5, 0.2]}><MoneyBag /></group>} />
              <Toon4 look={LOOKS4.fbi} expr="worried" armR="hold" armL="hold" position={[-9 * S, 0, -22 * S]} rotation={[0, Math.PI / 2, 0]} t={14} propR={<group scale={S} position={[0, -0.6, 0.25]}><Parachute /></group>} />
            </AirportSet>
          )}
          {(view === 'flight' || view === 'jump') && (
            <FlightNight frame={frame} stairs={1}>
              {view === 'jump' && (
                <Toon4 look={LOOKS4.cooper} expr="neutral" position={[-15.6 * S, (ALT - 2.7) * S, 0]} rotation={[0, -Math.PI / 2, 0.15]} lean={0.25} armR="hold" armL="down" t={3} propR={<group scale={S} position={[0, -0.5, -0.2]}><MoneyBag /></group>} />
              )}
            </FlightNight>
          )}
          {view === 'forest' && (
            <ForestSearch frame={frame}>
              {[[-6, -2], [-2, -3], [2, -2.4], [6, -3.2], [-9, 1]].map(([x, z], i) => (
                <Toon4 key={i} look={LOOKS4.searcher} expr={i % 2 ? 'focused' : 'neutral'} position={[x * S, hillH(0, 0) * 0.35 * S, z * S]} rotation={[0, Math.PI + 0.3 - i * 0.1, 0]} walk={i * 2.1} t={i * 9} headTurn={[0.3, 0, 0]} />
              ))}
              <group scale={S}>
                <Dog position={[0, hillH(0, 0) * 0.35, -5]} rotation={[0, -1.2, 0]} />
                <Dog position={[-7, hillH(0, 0) * 0.35, -4]} rotation={[0, -1.9, 0]} color="#3A2A1E" />
              </group>
            </ForestSearch>
          )}
          {view === 'river' && (
            <RiverBank1980>
              <Toon4 look={LOOKS4.boy} expr="shocked" seated seatH={0.55} position={[0.6 * S, 0, -0.2 * S]} rotation={[0, 0.8, 0]} armR="hold" armL="hold" t={5} />
              <Toon4 look={LOOKS4.neighbour} expr="happy" position={[-3.2 * S, 0, -4.2 * S]} rotation={[0, 0.9, 0]} armR="wave" t={11} />
              <Toon4 look={LOOKS4.mom} expr="neutral" seated seatH={0.6} position={[-4.6 * S, 0, -3.4 * S]} rotation={[0, 0.6, 0]} t={21} />
            </RiverBank1980>
          )}
        </ToonCtx.Provider>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
