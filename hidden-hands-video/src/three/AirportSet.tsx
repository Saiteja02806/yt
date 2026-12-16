// @ts-nocheck
// Episode 5: Portland airport, 24 Nov 1971, late afternoon (the day before Thanksgiving). Modelled in METRES inside
// <group scale={S}>; characters in world units outside it. Layout (m): terminal front at z = -45 (x -70..70);
// hero 727 parked nose-in at (0, -8) facing the terminal (nose toward -z); passengers walk from the gate door (0, -44)
// to the stair truck at the 727's front-left door (-4, -22). Other jets either side; vehicles round the hero jet;
// control tower to the east, hangar to the west, pine hills and Mt Hood (snow-capped) far behind the field.
import * as THREE from 'three';
import React, {useMemo, useState, useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, continueRender, delayRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import {Part, ToonCtx, canvasTex} from './toon3d';
import {drawClouds, Box, tex, rng, signTex} from './BrazilSets';
import {PROP_SCALE, Cadillac} from './ATMProps';
import {Jet} from './CooperJets';
import {Briefcase} from './CooperProps';
import {Toon4, LOOKS4} from './toon4';
import {Forest} from './Trees';

const S = PROP_SCALE;

// ---------------- textures ----------------
const apronTex = (rep) =>
  tex('apron2', 1024, 1024, (c, w, h) => {
    const r = rng(17);
    c.fillStyle = '#A3A29A';
    c.fillRect(0, 0, w, h);
    // slab-to-slab tone variation
    for (let x = 0; x < w; x += 256)
      for (let y = 0; y < h; y += 256) {
        c.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},${0.02 + r() * 0.04})`;
        c.fillRect(x, y, 256, 256);
      }
    for (let i = 0; i < 6000; i++) {
      c.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.05)';
      c.fillRect(r() * w, r() * h, 2, 2);
    }
    c.strokeStyle = 'rgba(60,60,64,0.28)';
    c.lineWidth = 2;
    for (let x = 0; x <= w; x += 256) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, h);
      c.stroke();
      c.beginPath();
      c.moveTo(0, x);
      c.lineTo(w, x);
      c.stroke();
    }
    // tyre marks, oil and wet patches
    for (let i = 0; i < 10; i++) {
      c.fillStyle = r() > 0.6 ? 'rgba(90,110,150,0.14)' : 'rgba(40,40,46,0.16)';
      c.beginPath();
      c.ellipse(r() * w, r() * h, 30 + r() * 70, 12 + r() * 26, r() * 3, 0, Math.PI * 2);
      c.fill();
    }
    c.strokeStyle = 'rgba(30,30,34,0.18)';
    c.lineWidth = 7;
    for (let i = 0; i < 4; i++) {
      const y = r() * h;
      c.beginPath();
      c.moveTo(0, y);
      c.bezierCurveTo(w * 0.3, y + 40, w * 0.6, y - 30, w, y + 10);
      c.stroke();
    }
  }, rep);
const skyTex = () =>
  tex('sky1971c', 1024, 1024, (c, w, h) => {
    // sphere UVs: top of the canvas is straight up, the middle is the horizon
    const gr = c.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#3E5F9E');
    gr.addColorStop(0.3, '#7F9CCB');
    gr.addColorStop(0.44, '#C9C6D2');
    gr.addColorStop(0.5, '#F2CFA4');
    gr.addColorStop(1, '#F2CFA4');
    c.fillStyle = gr;
    c.fillRect(0, 0, w, h);
    // the low sun's warm glow, a soft band near the horizon in the west
    const sg = c.createRadialGradient(w * 0.25, h * 0.49, 6, w * 0.25, h * 0.49, 260);
    sg.addColorStop(0, 'rgba(255,240,200,0.95)');
    sg.addColorStop(1, 'rgba(255,220,170,0)');
    c.fillStyle = sg;
    c.fillRect(0, 0, w, h);
    // late-afternoon clouds lit warm from below
    drawClouds(c, w, h, 5, '255,226,196', 0.55, 30, 0.12, 0.46);
    drawClouds(c, w, h, 9, '190,170,190', 0.35, 16, 0.08, 0.3);
  });
const glassTex = (seed = 1) =>
  tex('termglass' + seed, 512, 128, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = '#FFD9A0';
    c.fillRect(0, 0, w, h);
    // ceiling lights and the crowd inside: silhouettes, luggage, a departures board
    c.fillStyle = 'rgba(255,255,230,0.9)';
    for (let x = 10; x < w; x += 40) c.fillRect(x, 6, 24, 4);
    for (let i = 0; i < 26; i++) {
      const x = r() * w, hh = 34 + r() * 26;
      c.fillStyle = `rgba(${60 + r() * 60},${50 + r() * 40},${60 + r() * 50},0.85)`;
      c.beginPath();
      c.arc(x, h - hh - 6, 7, 0, Math.PI * 2);
      c.fill();
      c.fillRect(x - 7, h - hh, 14, hh - 4);
    }
    c.fillStyle = '#1E2230';
    c.fillRect(w * 0.62, 20, 110, 40);
    c.fillStyle = '#F2C230';
    c.font = 'bold 9px monospace';
    ['SEATTLE  305  ON TIME', 'DENVER   118  BOARDING', 'BOISE    402  DELAYED'].forEach((t, i) => c.fillText(t, w * 0.62 + 4, 32 + i * 11));
    // mullions
    c.fillStyle = '#5A5E66';
    for (let x = 0; x <= w; x += 64) c.fillRect(x, 0, 4, h);
  });

// ---------------- buildings and props ----------------
const Terminal = ({city = 'PORTLAND', banner = true}) => (
  <group>
    {/* two-storey terminal with long glass walls; roof canopy; the city's name in big letters on the roof */}
    <Box size={[140, 10, 22]} position={[0, 5, -56]} color="#D8CDB8" line={0.06} />
    <mesh position={[0, 2.4, -44.98]}>
      <planeGeometry args={[132, 3.6]} />
      <meshBasicMaterial map={glassTex(3)} toneMapped={false} />
    </mesh>
    <mesh position={[0, 6.8, -44.98]}>
      <planeGeometry args={[132, 3.2]} />
      <meshBasicMaterial map={glassTex(7)} toneMapped={false} color="#E8D0B0" />
    </mesh>
    {Array.from({length: 23}).map((_, i) => (
      <Box key={i} size={[0.6, 10, 0.6]} position={[-66 + i * 6, 5, -44.7]} color="#B8AC94" line={0.01} />
    ))}
    <Box size={[144, 0.6, 4]} position={[0, 10.2, -46]} color="#8A7A62" line={0.03} />
    <Box size={[140, 0.5, 1.2]} position={[0, 4.6, -44.6]} color="#C9BCA2" line={0.02} />
    {/* canopy over the gate doors, on thin posts */}
    <Box size={[136, 0.35, 5]} position={[0, 3.6, -42.4]} color="#8A7A62" line={0.025} />
    {Array.from({length: 18}).map((_, i) => (
      <Box key={'cp' + i} size={[0.25, 3.6, 0.25]} position={[-66 + i * 7.8, 1.8, -40.2]} color="#6E6252" line={0.006} />
    ))}
    {/* rooftop plant, vents and a flagpole */}
    {[-50, -20, 20, 50].map((x) => (
      <Box key={'ac' + x} size={[6, 1.6, 4]} position={[x, 11, -58]} color="#9AA0A8" line={0.02} />
    ))}
    <Box size={[0.15, 9, 0.15]} position={[30, 14.5, -46]} color="#D9DEE4" line={0} />
    <mesh position={[31.4, 18, -46]}>
      <planeGeometry args={[2.8, 1.6]} />
      <meshBasicMaterial map={flagTex()} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, 12.6, -45.6]}>
      <planeGeometry args={[34, 4]} />
      <meshBasicMaterial map={signTex(city, '#1F3B7A', '#F4F1E8', 1024, 128, 104)} toneMapped={false} />
    </mesh>
    {/* holiday banner and gate numbers */}
    {banner && <mesh position={[-24, 8.9, -44.5]}>
      <planeGeometry args={[18, 1.6]} />
      <meshBasicMaterial map={signTex('HAPPY THANKSGIVING', '#B8562A', '#FFF2D0', 1024, 96, 64)} />
    </mesh>}
    {[-36, -12, 12, 36].map((x, i) => (
      <group key={x}>
        <mesh position={[x, 4.0, -44.5]}>
          <planeGeometry args={[3.2, 1.0]} />
          <meshBasicMaterial map={signTex('GATE ' + (10 + i), '#1E2230', '#F2C230', 512, 160, 110)} />
        </mesh>
        {/* gate door the passengers come out of */}
        <Box size={[2.4, 3.0, 0.3]} position={[x + 3, 1.5, -44.8]} color="#3A3A42" line={0.01} />
      </group>
    ))}
  </group>
);

const flagTex = () =>
  tex('flagUS', 190, 100, (c, w, h) => {
    for (let i = 0; i < 13; i++) {
      c.fillStyle = i % 2 ? '#F4F1E8' : '#B8262E';
      c.fillRect(0, (i * h) / 13, w, h / 13 + 1);
    }
    c.fillStyle = '#1F3B7A';
    c.fillRect(0, 0, w * 0.4, h * 0.54);
    c.fillStyle = '#F4F1E8';
    for (let i = 0; i < 30; i++) c.fillRect(6 + (i % 6) * 12, 5 + Math.floor(i / 6) * 10, 3, 3);
  });

const Tower = () => (
  <group position={[88, 0, -72]}>
    <mesh position={[0, 15, 0]}>
      <cylinderGeometry args={[2.4, 3.2, 30, 20]} />
      <meshToonMaterial color="#D9CDB4" />
    </mesh>
    {[8, 16, 24].map((y) => (
      <mesh key={y} position={[0, y, 0]}>
        <torusGeometry args={[2.9, 0.15, 6, 24]} />
        <meshToonMaterial color="#8A7A62" />
      </mesh>
    ))}
    <mesh position={[0, 31.8, 0]}>
      <cylinderGeometry args={[5.2, 4.4, 3.6, 8]} />
      <meshToonMaterial color="#3E6E6A" emissive="#2E8A80" emissiveIntensity={0.35} />
    </mesh>
    <mesh position={[0, 34, 0]}>
      <cylinderGeometry args={[5.6, 5.6, 0.8, 8]} />
      <meshToonMaterial color="#5A5E66" />
    </mesh>
    <Box size={[0.2, 6, 0.2]} position={[1.6, 37, 0]} color="#C8323A" line={0} />
    <mesh position={[1.6, 40.2, 0]}>
      <sphereGeometry args={[0.45, 10, 8]} />
      <meshBasicMaterial color="#FF3030" toneMapped={false} />
    </mesh>
  </group>
);

const Hangar = () => (
  <group position={[-112, 0, -36]}>
    <Box size={[40, 12, 34]} position={[0, 6, 0]} color="#B9BFC8" line={0.06} />
    {/* low pitched roof (the old curved roof rendered as a black dome) */}
    <Box size={[42, 1.2, 36]} position={[0, 12.6, 0]} color="#8A929C" line={0.04} />
    <Box size={[40, 3.0, 2]} position={[0, 14.4, 16]} color="#B9BFC8" line={0.03} />
    <Box size={[28, 10, 0.3]} position={[0, 5, 17.05]} color="#2A2E36" line={0.02} />
    <mesh position={[0, 14.4, 17.05]}>
      <planeGeometry args={[24, 2.8]} />
      <meshBasicMaterial map={signTex('NORTHSTAR AIRLINES', '#B9BFC8', '#C8323A', 1024, 120, 84)} />
    </mesh>
  </group>
);

const StairTruck = ({position, rotation, top = 2.62}) => {
  const a = Math.asin(Math.max(0.05, top - 1.7) / 4.4);
  return (
  <group position={position} rotation={rotation}>
    <Box size={[3.4, 1.4, 2.0]} position={[0, 1.0, 0]} color="#E8C33A" line={0.02} />
    <Box size={[1.4, 1.2, 1.9]} position={[1.4, 2.2, 0]} color="#E8C33A" line={0.02} />
    <Box size={[0.9, 0.6, 1.8]} position={[1.7, 2.3, 0]} color="#1E2A3E" line={0.01} />
    {[[1.2, 0.95], [1.2, -0.95], [-1.2, 0.95], [-1.2, -0.95]].map(([x, z], i) => (
      <mesh key={i} position={[x, 0.42, z]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.42, 0.42, 0.3, 16]} />
        <meshToonMaterial color="#1B1B1F" />
      </mesh>
    ))}
    {/* the stair flight rising to the door */}
    <group position={[-1.6, 1.7, 0]} rotation={[0, 0, -a]}>
      <Box size={[4.4, 0.15, 1.1]} position={[-2.2, 0, 0]} color="#C9CED6" line={0.012} />
      {Array.from({length: 10}).map((_, i) => (
        <Box key={i} size={[0.06, 0.08, 1.0]} position={[-0.2 - i * 0.44, 0.1, 0]} color="#6E747C" line={0} />
      ))}
      {[0.55, -0.55].map((z) => (
        <Box key={z} size={[4.4, 0.06, 0.06]} position={[-2.2, 0.9, z]} color="#E8C33A" line={0} />
      ))}
    </group>
  </group>
);
};

const Tug = ({position, rotation}) => (
  <group position={position} rotation={rotation}>
    <Box size={[2.6, 1.0, 1.6]} position={[0, 0.8, 0]} color="#2F7A4A" line={0.015} />
    <Box size={[0.9, 0.9, 1.4]} position={[-0.6, 1.7, 0]} color="#2F7A4A" line={0.012} />
    {[[0.9, 0.8], [0.9, -0.8], [-0.9, 0.8], [-0.9, -0.8]].map(([x, z], i) => (
      <mesh key={i} position={[x, 0.36, z]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.36, 0.36, 0.26, 14]} />
        <meshToonMaterial color="#1B1B1F" />
      </mesh>
    ))}
  </group>
);
const BagCart = ({position, rotation, seed = 1}) => {
  const r = useMemo(() => rng(seed), [seed]);
  const bags = useMemo(() => Array.from({length: 7}).map(() => [r(), r(), r(), r()]), [seed]);
  const cols = ['#C8323A', '#2F64B5', '#3C3D44', '#8C5A2A', '#E8C33A', '#2F7A6E', '#7A3A8A'];
  return (
    <group position={position} rotation={rotation}>
      <Box size={[2.6, 0.15, 1.5]} position={[0, 0.65, 0]} color="#6E747C" line={0.012} />
      {[1.1, -1.1].map((x) => (
        <Box key={x} size={[0.08, 1.4, 1.5]} position={[x, 1.35, 0]} color="#6E747C" line={0.006} />
      ))}
      {bags.map(([a, b, c, d], i) => (
        <Box key={i} size={[0.55 + a * 0.3, 0.35 + b * 0.2, 0.4]} position={[-0.9 + (i % 4) * 0.6, 0.95 + Math.floor(i / 4) * 0.5, -0.4 + c * 0.8]} rotation={[0, d, 0]} color={cols[i % cols.length]} line={0.008} />
      ))}
      {[[0.9, 0.7], [0.9, -0.7], [-0.9, 0.7], [-0.9, -0.7]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.3, z]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.28, 0.28, 0.2, 12]} />
          <meshToonMaterial color="#1B1B1F" />
        </mesh>
      ))}
    </group>
  );
};
const FuelTruck = ({position, rotation}) => (
  <group position={position} rotation={rotation}>
    <Box size={[2.2, 2.0, 2.3]} position={[3.2, 1.6, 0]} color="#E07A1E" line={0.02} />
    <Box size={[0.9, 0.8, 2.1]} position={[4.0, 2.0, 0]} color="#1E2A3E" line={0.01} />
    <mesh position={[-0.6, 1.9, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[1.15, 1.15, 5.6, 22]} />
      <meshToonMaterial color="#F4F1E8" />
    </mesh>
    <mesh position={[-0.6, 1.9, 1.16]}>
      <planeGeometry args={[3.6, 0.7]} />
      <meshBasicMaterial map={signTex('JET FUEL', '#F4F1E8', '#C8323A', 512, 100, 72)} />
    </mesh>
    {[[3.0, 1.1], [3.0, -1.1], [-1.4, 1.1], [-1.4, -1.1], [-2.6, 1.1], [-2.6, -1.1]].map(([x, z], i) => (
      <mesh key={i} position={[x, 0.5, z]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.5, 0.5, 0.35, 16]} />
        <meshToonMaterial color="#1B1B1F" />
      </mesh>
    ))}
  </group>
);
const Cone = ({position}) => (
  <group position={position}>
    <mesh position={[0, 0.38, 0]}>
      <coneGeometry args={[0.22, 0.75, 14]} />
      <meshToonMaterial color="#F07A20" />
    </mesh>
    <mesh position={[0, 0.45, 0]}>
      <cylinderGeometry args={[0.135, 0.165, 0.12, 14]} />
      <meshToonMaterial color="#F4F1E8" />
    </mesh>
  </group>
);
const LightMast = ({position}) => (
  <group position={position}>
    <Box size={[0.35, 22, 0.35]} position={[0, 11, 0]} color="#7A8088" line={0.01} />
    <Box size={[3.4, 1.0, 0.5]} position={[0, 22.2, 0]} color="#5A5E66" line={0.012} />
    {[-1.2, 0, 1.2].map((x) => (
      <Box key={x} size={[0.8, 0.6, 0.12]} position={[x, 22.1, 0.3]} color="#FFF4D0" glow={0.8} emissive="#FFE8B0" line={0} />
    ))}
  </group>
);
const Windsock = ({position}) => (
  <group position={position}>
    <Box size={[0.15, 7, 0.15]} position={[0, 3.5, 0]} color="#F4F1E8" line={0.005} />
    {[0, 1, 2, 3].map((i) => (
      <mesh key={i} position={[0.5 + i * 0.6, 6.8 - i * 0.12, 0]} rotation={[0, 0, Math.PI / 2 - 0.15]}>
        <cylinderGeometry args={[0.32 - i * 0.05, 0.36 - i * 0.05, 0.6, 12, 1, true]} />
        <meshToonMaterial color={i % 2 ? '#F4F1E8' : '#F07A20'} side={THREE.DoubleSide} />
      </mesh>
    ))}
  </group>
);
const Pines = ({z0, z1, x0, x1, n, seed}) => {
  const items = useMemo(() => {
    const r = rng(seed);
    return Array.from({length: n}).map(() => [x0 + r() * (x1 - x0), z0 + r() * (z1 - z0), 6 + r() * 9]);
  }, [seed]);
  return (
    <group>
      {items.map(([x, z, h], i) => (
        <mesh key={i} position={[x, h / 2, z]}>
          <coneGeometry args={[h * 0.28, h, 7]} />
          <meshToonMaterial color={i % 3 ? '#2F5A3A' : '#264A34'} />
        </mesh>
      ))}
    </group>
  );
};
const MtHood = () => (
  <group position={[60, 0, -168]}>
    <mesh position={[0, 34, 0]}>
      <coneGeometry args={[95, 72, 48]} />
      <meshBasicMaterial color="#8A98BC" fog={false} />
    </mesh>
    <mesh position={[0, 52, 0.5]}>
      <coneGeometry args={[46, 36, 48]} />
      <meshBasicMaterial color="#F2F4FA" fog={false} />
    </mesh>
    {[-1, 1].map((sd) => (
      <mesh key={sd} position={[sd * 60, 18, 20]}>
        <coneGeometry args={[60, 36, 40]} />
        <meshBasicMaterial color="#7A88AC" fog={false} />
      </mesh>
    ))}
  </group>
);
export const Suitcase = ({color = '#8C5A2A'}) => (
  <group scale={S} position={[0, -0.35 * S, 0.05 * S]}>
    <Box size={[0.5, 0.36, 0.16]} position={[0, 0.18, 0]} color={color} line={0.005} />
    <Box size={[0.14, 0.05, 0.04]} position={[0, 0.39, 0]} color="#2A2A2E" line={0} />
  </group>
);

// the sky follows the camera (a fixed sphere's far side fell outside the camera's 500-unit view and drew black)
const nightSkyTex = () =>
  tex('skyNight', 1024, 1024, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#070B1C');
    gr.addColorStop(0.42, '#1A2348');
    gr.addColorStop(0.5, '#3A3A5A');
    gr.addColorStop(1, '#2A2A40');
    c.fillStyle = gr;
    c.fillRect(0, 0, w, h);
    // city glow on the low clouds near the horizon (Seattle)
    const sg = c.createRadialGradient(w * 0.7, h * 0.5, 10, w * 0.7, h * 0.5, 300);
    sg.addColorStop(0, 'rgba(255,170,110,0.45)');
    sg.addColorStop(1, 'rgba(255,170,110,0)');
    c.fillStyle = sg;
    c.fillRect(0, 0, w, h);
    // low rain clouds over Seattle, catching the city glow
    drawClouds(c, w, h, 12, '90,96,130', 0.6, 34, 0.1, 0.48);
    drawClouds(c, w, h, 15, '150,120,110', 0.35, 14, 0.35, 0.49);
  });
const SkyDome = ({night = false}) => {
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
      <meshBasicMaterial map={night ? nightSkyTex() : skyTex()} side={THREE.BackSide} toneMapped={false} depthWrite={false} fog={false} />
    </mesh>
  );
};

// rain: thin streaks in a box that follows the camera, falling with the frame
export const Rain = ({count = 1600, box = 90, frame = 0, color = '#A9B8D8'}) => {
  const ref = useRef();
  const {camera} = useThree();
  const seeds = useMemo(() => {
    const r = rng(31);
    return Array.from({length: count}).map(() => {
      let x = r() - 0.5, z = r() - 0.5;
      if (Math.hypot(x, z) < 0.06) x += x < 0 ? -0.08 : 0.08;
      return [x, r(), z];
    });
  }, [count]);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useFrame(() => {
    const m = ref.current;
    if (!m) return;
    const p = camera.position;
    seeds.forEach(([x, y, z], i) => {
      const fall = (y - frame * 0.045) % 1;
      dummy.position.set(p.x + x * box, p.y + ((fall + 1) % 1 - 0.5) * box * 0.6, p.z + z * box);
      dummy.rotation.set(0, 0, 0.12);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[null, null, count]} frustumCulled={false}>
      <boxGeometry args={[0.03, 1.6, 0.03]} />
      <meshBasicMaterial color={color} transparent opacity={0.45} depthWrite={false} />
    </instancedMesh>
  );
};

// open front door on the hero jet (fuselage centre x = 0, y = 3.1, radius 1.9; door centre z = -22.1)
const DOOR = {z: -22.1, w: 0.9, y0: 2.62, y1: 4.2};
const OpenDoor = () => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(DOOR.w, DOOR.y1 - DOOR.y0, 1, 10);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const lz = p.getX(i), ly = p.getY(i) + (DOOR.y0 + DOOR.y1) / 2;
      const dy = ly - 3.1;
      p.setXYZ(i, -Math.sqrt(Math.max(0.01, 1.925 * 1.925 - dy * dy)), ly, DOOR.z + lz);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <group>
      <mesh geometry={geo}>
        <meshBasicMaterial color="#3A2A1C" side={THREE.DoubleSide} />
      </mesh>
      <Box size={[0.9, 1.56, 0.07]} position={[-2.35, (DOOR.y0 + DOOR.y1) / 2, DOOR.z - DOOR.w / 2 - 0.05]} color="#EEF1F4" line={0.01} />
    </group>
  );
};

// ---------------- the airport ----------------
export const AirportSet = ({children = null, heroStairs = 0, extra = null, night = false, city = 'PORTLAND', frame = 0, cast = null}) => (
  <group>
    <fog attach="fog" args={night ? ['#1A2240', 80, 360] : ['#EBC8A0', 160, 480]} />
    <hemisphereLight args={night ? ['#4A5A9A', '#1A1820', 0.45] : ['#C9D8F2', '#6A5A4A', 0.95]} />
    {/* low golden sun from the west, late afternoon */}
    <directionalLight position={[-260, 110, 120]} intensity={night ? 0.25 : 2.3} color={night ? '#8FA0D8' : '#FFC890'} castShadow shadow-mapSize={[4096, 4096]} shadow-camera-left={-220} shadow-camera-right={220} shadow-camera-top={220} shadow-camera-bottom={-220} shadow-camera-far={900} shadow-bias={-0.0004} />
    <SkyDome night={night} />
    {night && <Rain frame={frame} />}
    {night && <pointLight position={[-2.6 * S, 3.4 * S, -22.1 * S]} color="#FFD8A0" intensity={18} distance={20} decay={1.4} />}
    {night &&
      [[-28, -30], [25, -30], [0, 30]].map(([x, z], i) => (
        <pointLight key={'fl' + i} position={[x * S, 20 * S, z * S]} color="#FFE2B0" intensity={900} distance={140} decay={1.25} castShadow={i < 2} shadow-mapSize={[1024, 1024]} />
      ))}
    <group scale={S}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[340, 340]} />
        <meshToonMaterial map={apronTex([22, 22])} />
      </mesh>
      {/* grass beyond the apron edge and the runway with its centre line */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 100]}>
        <planeGeometry args={[340, 70]} />
        <meshToonMaterial color="#6E8A4A" />
      </mesh>
      <Box size={[340, 0.02, 14]} position={[0, 0.02, 100]} color="#4A4E54" line={0} cast={false} />
      {Array.from({length: 30}).map((_, i) => (
        <Box key={i} size={[5, 0.01, 0.4]} position={[-160 + i * 11, 0.035, 100]} color="#F4F1E8" line={0} cast={false} />
      ))}
      {/* yellow lead-in lines to each stand */}
      {[-55, 0, 45].map((x) => (
        <Box key={x} size={[0.3, 0.01, 40]} position={[x, 0.02, -24]} color="#E8B62A" line={0} cast={false} />
      ))}
      <Terminal city={city} banner={!night} />
      <Tower />
      <Hangar />
      <MtHood />
      <Forest n={110} area={[-170, 170, -132, -108]} seed={4} scale={0.7} />
      <Forest n={70} area={[-170, 170, 135, 150]} seed={9} scale={0.7} />
      {/* the hero 727 at gate 12 (nose to the terminal), other jets at the gates and on the taxiway */}
      <Jet kind="727" livery="northstar" position={[0, 0, -8]} rotation={[0, Math.PI / 2, 0]} stairs={heroStairs} cabinGlow={night ? 1 : 0} />
      <Jet kind="707" livery="sunwest" position={[-55, 0, -12]} rotation={[0, Math.PI / 2, 0]} />
      <Jet kind="dc9" livery="pacific" position={[45, 0, -14]} rotation={[0, Math.PI / 2, 0]} />
      <Jet kind="727" livery="coast" position={[24, 0, 40]} rotation={[0, 0, 0]} />
      <Jet kind="707" livery="northstar" position={[-90, 0, 100]} rotation={[0, 0.02, 0]} />
      {/* ground vehicles and kit around the hero jet */}
      {/* flight top meets the door sill at x = -1.95: truck x = -1.95 - 1.6 - run(4.31) */}
      <StairTruck position={[-7.86, 0, -22.1]} rotation={[0, Math.PI, 0]} />
      <OpenDoor />
      <Tug position={[8, 0, 4]} rotation={[0, -0.4, 0]} />
      <BagCart position={[11, 0, 6]} rotation={[0, -0.4, 0]} seed={2} />
      <BagCart position={[14, 0, 7.4]} rotation={[0, -0.4, 0]} seed={5} />
      <FuelTruck position={[9, 0, -12]} rotation={[0, Math.PI / 2 + 0.2, 0]} />
      <StairTruck position={[-59.6, 0, -26]} rotation={[0, Math.PI, 0]} />
      <BagCart position={[52, 0, -2]} rotation={[0, 0.5, 0]} seed={8} />
      {[[-2, -28], [2, -28], [6, 9], [-3, 14]].map(([x, z], i) => (
        <Cone key={i} position={[x, 0, z]} />
      ))}
      <LightMast position={[-28, 0, -30]} />
      <LightMast position={[25, 0, -30]} />
      <LightMast position={[0, 0, 30]} />
      {night && (
        <group>
          {/* wet apron: soft shine pools under the floodlights */}
          {[[-28, -24], [25, -24], [0, 24], [-6, -2]].map(([x, z], i) => (
            <mesh key={'wet' + i} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.02, z]}>
              <circleGeometry args={[9, 32]} />
              <meshBasicMaterial color="#FFE2B0" transparent opacity={0.12} depthWrite={false} />
            </mesh>
          ))}
        </group>
      )}
      <Windsock position={[70, 0, 60]} />
      {/* a few 1971 cars on the service road */}
      <Cadillac position={[-80, 0, -36]} color="#2F5A42" vinyl={false} />
      <Cadillac position={[-70, 0, -36]} color="#C9B48E" />
      {extra}
      {cast}
    </group>
    {children}
  </group>
);

// ---------------- review stills ----------------
const Gate = () => {
  const [h] = useState(() => delayRender('airport draw'));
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
const AP_VIEWS = {
  wide: {pos: [38, 26, 52], tgt: [-6, 4, -26], fov: 52},
  boarding: {pos: [6, 1.8, -36], tgt: [-3.5, 2.8, -24], fov: 52},
  nose: {pos: [9, 4.0, -36], tgt: [0, 3.4, -25], fov: 46},
  apron: {pos: [70, 3.0, 18], tgt: [-20, 5, -20], fov: 50},
  tail: {pos: [-10, 2.6, 24], tgt: [0, 4.2, 8], fov: 48},
};
// passengers walking from gate 12's door to the stair truck, with suitcases; ground crew round the jet
const PASS = ['dealer', 'neighbour', 'recruiter', 'engineerA', 'engineerC', 'fakeboss', 'owner', 'judge', 'pilot', 'attendant'];
const BAGS = ['#8C5A2A', '#2F64B5', '#C8323A', '#3C3D44', '#E8C33A', '#2F7A6E', '#7A3A8A'];
export const SetAirport = ({view = 'wide'}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <ThreeCanvas width={1080} height={1920} shadows gl={{antialias: true, preserveDrawingBuffer: true}} dpr={1.5}>
      <Gate />
      <Cam {...AP_VIEWS[view]} />
      <ToonCtx.Provider value={true}>
        <AirportSet>
          {PASS.map((k, i) => {
            const t = i / (PASS.length - 1);
            const x = (lerpN(14.5, -3.0, t)) * S, z = lerpN(-44, -23.5, t) * S;
            return <Toon4 key={i} look={LOOKS4[k]} expr={i % 3 ? 'neutral' : 'happy'} armR="down" position={[x + (i % 2 ? 1.2 : -1.2), 0, z]} rotation={[0, Math.atan2(-17.5, 20.5) + Math.PI, 0]} walk={i * 1.3} t={i * 11} propR={i === 4 ? <group scale={S} position={[0, -0.2, 0.1]}><Briefcase /></group> : <Suitcase color={BAGS[i % BAGS.length]} />} />;
          })}
          <Toon4 look={LOOKS4.cooper} expr="neutral" position={[0.5 * S, 0, -33 * S]} rotation={[0, 2.4, 0]} walk={4} t={33} propR={<group scale={S} position={[0, -0.25 * S, 0.08 * S]}><Briefcase /></group>} />
          <Toon4 look={LOOKS4.attendant} expr="happy" armR="wave" position={[-2.15 * S, 2.62 * S, -22.1 * S]} rotation={[0, -Math.PI / 2, 0]} t={7} />
          <Toon4 look={LOOKS4.groundcrew} expr="neutral" armR="up" armL="up" position={[44 * S, 0, -34 * S]} rotation={[0, 0, 0]} t={19} />
          <Toon4 look={LOOKS4.groundcrew} expr="focused" armR="hold" armL="hold" position={[12.5 * S, 0, 3.8 * S]} rotation={[0, -1.2, 0]} t={27} />
          <Toon4 look={LOOKS4.groundcrew} expr="neutral" position={[10.5 * S, 0, -9.5 * S]} rotation={[0, 0.6, 0]} t={41} />
        </AirportSet>
      </ToonCtx.Provider>
    </ThreeCanvas>
  </AbsoluteFill>
);
const lerpN = (a, b, k) => a + (b - a) * k;
