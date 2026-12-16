// @ts-nocheck
// Episode 4 (the empty ATM) world: one rich night street on Chicago's Southeast Side (2002) and the inside of the
// closed diner. Spec: episode-04-atm/ep04-assets-and-shots.md, skill hidden-hands-world-design.
// The set is modelled in METRES inside <group scale={PROP_SCALE}> (1 m = 2.4 units), next to the Toon4 cast.
// Layout (metres): street along x; road z 0..10; near sidewalk z -3..0; diner x -6..6, front at z = -3;
// far sidewalk z 10..13; buildings across from z = 13. Steel-mill chimneys and a lift bridge far behind.
import * as THREE from 'three';
import React, {useMemo, useState, useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, continueRender, delayRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import {Part, ToonCtx, INK} from './toon3d';
import {Box, tex, rng, signTex} from './BrazilSets';
import {Cadillac, ATM, PROP_SCALE, Flashlight, Crowbar} from './ATMProps';
import {Toon4, LOOKS4} from './toon4';

const S = PROP_SCALE;
// palette (ep04 plan): night sky, lifted blue shadow, sodium orange, brick, chrome, police
const PAL = {sky: '#1C2A5A', shadow: '#3A4C8C', sodium: '#FFB25A', brick: '#B4463A', chrome: '#E8ECF2'};

// ---------------- textures ----------------
const brickTex = (base = '#9C3E32', rep = [1, 1], key = 'b') =>
  tex('brick' + key + base, 512, 512, (c, w, h) => {
    const r = rng(base.length * 7 + key.length);
    c.fillStyle = '#5E4A40';
    c.fillRect(0, 0, w, h);
    const bw = 64, bh = 24;
    for (let y = 0, row = 0; y < h; y += bh + 4, row++)
      for (let x = (row % 2) * -32; x < w; x += bw + 4) {
        const k = 0.85 + r() * 0.3;
        const col = new THREE.Color(base).multiplyScalar(k);
        c.fillStyle = '#' + col.getHexString();
        c.fillRect(x + 2, y + 2, bw, bh);
        if (r() < 0.12) {
          c.fillStyle = 'rgba(0,0,0,0.18)';
          c.fillRect(x + 6, y + 6, bw * 0.5, 4);
        }
      }
  }, rep);
const concreteTex = (rep = [1, 1]) =>
  tex('sidewalk', 512, 512, (c, w, h) => {
    const r = rng(5);
    c.fillStyle = '#8E9096';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 1600; i++) {
      c.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.07)';
      c.fillRect(r() * w, r() * h, 3, 3);
    }
    c.strokeStyle = 'rgba(40,40,46,0.55)';
    c.lineWidth = 4;
    for (let x = 0; x <= w; x += 128) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, h);
      c.stroke();
    }
    for (let y = 0; y <= h; y += 128) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(w, y);
      c.stroke();
    }
    c.fillStyle = 'rgba(20,20,26,0.25)';
    for (let i = 0; i < 6; i++) {
      c.beginPath();
      c.ellipse(r() * w, r() * h, 20 + r() * 30, 10 + r() * 14, r() * 3, 0, Math.PI * 2);
      c.fill();
    }
  }, rep);
const roadTex = (rep = [1, 1]) =>
  tex('road', 512, 512, (c, w, h) => {
    const r = rng(11);
    c.fillStyle = '#2E3138';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) {
      c.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.12)';
      c.fillRect(r() * w, r() * h, 3, 3);
    }
    // wet patches and cracks
    for (let i = 0; i < 5; i++) {
      c.fillStyle = 'rgba(90,110,160,0.16)';
      c.beginPath();
      c.ellipse(r() * w, r() * h, 60 + r() * 60, 18 + r() * 20, 0, 0, Math.PI * 2);
      c.fill();
    }
    c.strokeStyle = 'rgba(10,10,12,0.5)';
    c.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      let x = r() * w, y = r() * h;
      c.beginPath();
      c.moveTo(x, y);
      for (let k = 0; k < 5; k++) c.lineTo((x += (r() - 0.5) * 40), (y += r() * 24));
      c.stroke();
    }
  }, rep);
const awningTex = () =>
  tex('awning', 512, 128, (c, w, h) => {
    for (let i = 0; i < 16; i++) {
      c.fillStyle = i % 2 ? '#F2EBDA' : '#B8262E';
      c.fillRect(i * 32, 0, 32, h);
    }
    c.fillStyle = 'rgba(0,0,0,0.18)';
    c.fillRect(0, h - 20, w, 20);
  });
const checkerTex = (rep = [1, 1]) =>
  tex('checker', 256, 256, (c, w, h) => {
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 8; j++) {
        c.fillStyle = (i + j) % 2 ? '#E9E3D3' : '#26262C';
        c.fillRect(i * 32, j * 32, 32, 32);
      }
  }, rep);
const wainscotTex = (rep = [1, 1]) =>
  tex('wains', 256, 256, (c, w, h) => {
    c.fillStyle = '#E8DCC0';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#2F7A6E';
    c.fillRect(0, h * 0.62, w, h * 0.38);
    c.fillStyle = '#C9B98F';
    c.fillRect(0, h * 0.6, w, 8);
  }, rep);
const starTex = () =>
  tex('nightsky', 1024, 512, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#0E1638');
    gr.addColorStop(0.55, '#1C2A5A');
    gr.addColorStop(0.8, '#3A4C8C');
    gr.addColorStop(1, '#6A5A78');
    c.fillStyle = gr;
    c.fillRect(0, 0, w, h);
    const r = rng(3);
    for (let i = 0; i < 260; i++) {
      c.fillStyle = `rgba(255,255,240,${0.4 + r() * 0.6})`;
      const s = r() < 0.1 ? 3 : 2;
      c.fillRect(r() * w, r() * h * 0.6, s, s);
    }
    // soft toon clouds lit by the moon
    for (let i = 0; i < 6; i++) {
      const x = r() * w, y = 80 + r() * 140, sc = 0.7 + r() * 0.8;
      c.fillStyle = 'rgba(80,96,150,0.55)';
      c.beginPath();
      [[0, 0, 40], [40, -12, 34], [80, 2, 38], [-34, 8, 28]].forEach(([dx, dy, rr]) => {
        c.moveTo(x + dx * sc + rr * sc, y + dy * sc);
        c.arc(x + dx * sc, y + dy * sc, rr * sc, 0, Math.PI * 2);
      });
      c.fill();
    }
  });

const shopTex = (kind = 'parts', lit = true) =>
  tex('shop' + kind + lit, 512, 256, (c, w, h) => {
    const r = rng(kind.length * 13 + (lit ? 1 : 0));
    c.fillStyle = lit ? '#F4D9A0' : '#1A2238';
    c.fillRect(0, 0, w, h);
    if (lit) {
      // shelves of colourful goods seen through the glass
      for (let row = 0; row < 3; row++) {
        const y = 40 + row * 70;
        c.fillStyle = '#8A6A44';
        c.fillRect(0, y + 44, w, 8);
        for (let x = 6; x < w - 20; x += 18 + r() * 14) {
          const cols = kind === 'parts' ? ['#C8323A', '#2F64B5', '#E8B62A', '#3C3D44'] : kind === 'cash' ? ['#3C9A5A', '#E8B62A', '#F4F1E8'] : ['#C8565A', '#5A8FD0', '#E8C33A', '#6AB06A'];
          c.fillStyle = cols[Math.floor(r() * cols.length)];
          const bh = 20 + r() * 22;
          c.fillRect(x, y + 44 - bh, 12 + r() * 8, bh);
        }
      }
      // a person-free counter and a hanging tube lamp
      c.fillStyle = 'rgba(255,255,255,0.7)';
      c.fillRect(w * 0.2, 14, w * 0.6, 6);
    } else {
      c.fillStyle = 'rgba(80,100,150,0.25)';
      c.fillRect(20, 30, w - 40, 30);
    }
    // glass reflection streaks
    c.fillStyle = 'rgba(255,255,255,0.12)';
    c.beginPath();
    c.moveTo(w * 0.1, h);
    c.lineTo(w * 0.25, 0);
    c.lineTo(w * 0.32, 0);
    c.lineTo(w * 0.17, h);
    c.fill();
  });
const shutterTex = () =>
  tex('shutter', 256, 256, (c, w, h) => {
    c.fillStyle = '#7C828C';
    c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 12) {
      c.fillStyle = 'rgba(0,0,0,0.25)';
      c.fillRect(0, y, w, 3);
      c.fillStyle = 'rgba(255,255,255,0.12)';
      c.fillRect(0, y + 3, w, 2);
    }
    // a little street tag graffiti
    c.strokeStyle = '#E8B62A';
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(40, 170);
    c.bezierCurveTo(80, 120, 120, 210, 170, 150);
    c.stroke();
  });

// ---------------- small pieces ----------------
const Win = ({position, w = 1.1, h = 1.4, lit = false, warm = true, rot = 0, curtain = false}) => (
  <group position={position} rotation={[0, rot, 0]}>
    <Box size={[w + 0.16, h + 0.16, 0.06]} color="#E8E0CC" line={0.015} />
    <Box size={[w, h, 0.08]} position={[0, 0, 0.01]} color={lit ? (warm ? '#FFD27A' : '#BFE0FF') : '#1A2238'} glow={lit ? 0.9 : 0} emissive={lit ? (warm ? '#FFC060' : '#9FD0FF') : '#000'} line={0} />
    {curtain && <Box size={[w * 0.45, h, 0.09]} position={[-w * 0.27, 0, 0.012]} color="#C8565A" line={0.006} />}
    <Box size={[0.05, h, 0.09]} position={[0, 0, 0.015]} color="#E8E0CC" line={0} />
    <Box size={[w + 0.3, 0.1, 0.2]} position={[0, -h / 2 - 0.1, 0.06]} color="#D8D0BC" line={0.01} />
  </group>
);

// a shop/row building: brick or stone facade with ground-floor shop sign, upper windows, cornice, fire escape
const RowBuilding = ({x0, x1, h, depth = 10, z = -3, face = 1, color = '#9C3E32', sign = null, signCol = ['#1F3B7A', '#F4F1E8'], seed = 1, stone = false, fireEscape = false, awning = null, shop = 'general', shopLit = true, shutter = 0}) => {
  const w = x1 - x0, cx = (x0 + x1) / 2;
  const r = useMemo(() => rng(seed), [seed]);
  const floors = Math.max(1, Math.floor((h - 0.5) / 3.2));
  const nx = Math.max(1, Math.floor(w / 2.6));
  const lit = useMemo(() => Array.from({length: floors * nx}).map(() => r() < 0.3), [floors, nx]);
  const facadeZ = z; // the street face plane
  const zc = facadeZ - face * depth / 2;
  const mat = stone ? null : brickTex(color, [w / 3, h / 3], 'f' + seed);
  return (
    <group>
      <Box size={[w, h, depth]} position={[cx, h / 2, zc]} color={stone ? color : '#ffffff'} map={mat} line={0.03} />
      {/* cornice and parapet */}
      <Box size={[w + 0.3, 0.4, 0.5]} position={[cx, h - 0.2, facadeZ + face * 0.2]} color="#D9CCB0" line={0.02} />
      {/* ground floor shop: dark glass, door, sign board */}
      {/* shop window: lit shelves behind glass, chrome mullions, and a roller shutter pulled part-way down */}
      <mesh position={[cx - w * 0.08, 1.5, facadeZ + face * 0.07]} rotation={[0, face > 0 ? 0 : Math.PI, 0]}>
        <planeGeometry args={[w * 0.7, 2.4]} />
        <meshBasicMaterial map={shopTex(shop, shopLit)} toneMapped={false} color={shopLit ? '#E8D8B8' : '#ffffff'} />
      </mesh>
      {[-0.33, 0, 0.33].map((k) => (
        <Box key={k} size={[0.08, 2.4, 0.08]} position={[cx - w * 0.08 + k * w * 0.7, 1.5, facadeZ + face * 0.1]} color="#C9CED6" line={0} />
      ))}
      <Box size={[w * 0.72, 0.12, 0.14]} position={[cx - w * 0.08, 2.74, facadeZ + face * 0.1]} color="#C9CED6" line={0.006} />
      {shutter > 0 && (
        <mesh position={[cx - w * 0.08, 2.7 - (2.4 * shutter) / 2, facadeZ + face * 0.14]} rotation={[0, face > 0 ? 0 : Math.PI, 0]}>
          <planeGeometry args={[w * 0.7, 2.4 * shutter]} />
          <meshToonMaterial map={shutterTex()} />
        </mesh>
      )}
      <Box size={[1.1, 2.3, 0.12]} position={[cx + w * 0.35, 1.15, facadeZ + face * 0.06]} color="#3A2E28" line={0.015} />
      {sign && (
        <mesh position={[cx - w * 0.05, 3.15, facadeZ + face * 0.12]} rotation={[0, face > 0 ? 0 : Math.PI, 0]}>
          <planeGeometry args={[Math.min(w * 0.8, 9), 0.75]} />
          <meshBasicMaterial map={signTex(sign, signCol[0], signCol[1], 1024, 128, 92)} toneMapped={false} />
        </mesh>
      )}
      {awning && (
        <mesh position={[cx - w * 0.08, 2.95, facadeZ + face * 0.55]} rotation={[face * 0.5, face > 0 ? 0 : Math.PI, 0]}>
          <boxGeometry args={[w * 0.72, 0.05, 1.2]} />
          <meshToonMaterial color={awning} />
        </mesh>
      )}
      {/* upper floors */}
      {Array.from({length: floors - 1}).map((_, fl) =>
        Array.from({length: nx}).map((_, i) => (
          <Win key={fl + '_' + i} position={[x0 + (i + 0.5) * (w / nx), 4.6 + fl * 3.1, facadeZ + face * 0.04]} rot={face > 0 ? 0 : Math.PI} lit={lit[fl * nx + i]} warm={(i + fl) % 3 !== 0} curtain={(i * 3 + fl) % 4 === 1} />
        ))
      )}
      {fireEscape && floors > 1 && (
        <group position={[x0 + w * 0.3, 0, facadeZ + face * 0.6]}>
          {Array.from({length: floors - 1}).map((_, fl) => (
            <group key={fl} position={[0, 3.9 + fl * 3.1, 0]}>
              <Box size={[2.4, 0.06, 1.0]} color="#20232A" line={0.008} />
              <Box size={[2.4, 0.7, 0.03]} position={[0, 0.35, face * 0.5]} color="#20232A" line={0.006} />
              <Box size={[0.06, 3.1, 0.06]} position={[1.1, -1.5, face * 0.45]} rotation={[0, 0, 0.5]} color="#20232A" line={0.004} />
            </group>
          ))}
        </group>
      )}
      {/* a rooftop water tank on the tall ones (Chicago skyline detail) */}
      {h > 9 && (
        <group position={[cx + w * 0.2, h, zc]}>
          <Box size={[0.15, 1.6, 0.15]} position={[-0.8, 0.8, -0.8]} color="#3A3030" line={0.005} />
          <Box size={[0.15, 1.6, 0.15]} position={[0.8, 0.8, 0.8]} color="#3A3030" line={0.005} />
          <mesh position={[0, 2.6, 0]}>
            <cylinderGeometry args={[1.2, 1.2, 2.2, 18]} />
            <meshToonMaterial color="#6E5236" />
          </mesh>
          <mesh position={[0, 4.0, 0]}>
            <coneGeometry args={[1.3, 0.8, 18]} />
            <meshToonMaterial color="#4A3626" />
          </mesh>
        </group>
      )}
    </group>
  );
};

// cobra-head sodium streetlight; the light itself is added in world units by the set
const StreetLamp = ({x, z, face = 1}) => (
  <group position={[x, 0, z]}>
    <Box size={[0.22, 7, 0.22]} position={[0, 3.5, 0]} color="#3E4048" line={0.015} />
    <Box size={[0.12, 0.12, 2.2]} position={[0, 7, face * 1.0]} color="#3E4048" line={0.01} />
    <Box size={[0.5, 0.22, 0.9]} position={[0, 6.92, face * 2.1]} color="#4A4C55" line={0.012} />
    <Box size={[0.42, 0.06, 0.7]} position={[0, 6.79, face * 2.1]} color="#FFD08A" glow={1.6} emissive="#FFB25A" line={0} />
  </group>
);

const Hydrant = ({position}) => (
  <group position={position}>
    <mesh position={[0, 0.35, 0]}>
      <cylinderGeometry args={[0.16, 0.2, 0.7, 14]} />
      <meshToonMaterial color="#C8323A" />
    </mesh>
    <mesh position={[0, 0.75, 0]}>
      <sphereGeometry args={[0.17, 14, 10]} />
      <meshToonMaterial color="#C8323A" />
    </mesh>
    <Box size={[0.42, 0.1, 0.1]} position={[0, 0.5, 0]} color="#B02830" line={0.006} />
  </group>
);

const PowerPole = ({x, z}) => (
  <group position={[x, 0, z]}>
    <mesh position={[0, 5.5, 0]}>
      <cylinderGeometry args={[0.13, 0.17, 11, 10]} />
      <meshToonMaterial color="#5A4636" />
    </mesh>
    <Box size={[2.6, 0.14, 0.14]} position={[0, 10.2, 0]} color="#4A3A2C" line={0.008} />
    {[-1.1, -0.4, 0.4, 1.1].map((dx) => (
      <Box key={dx} size={[0.08, 0.18, 0.08]} position={[dx, 10.35, 0]} color="#7FA6A0" line={0} />
    ))}
    <mesh position={[0.25, 8.6, 0.2]}>
      <cylinderGeometry args={[0.3, 0.3, 0.8, 12]} />
      <meshToonMaterial color="#6C7078" />
    </mesh>
  </group>
);

// sagging wires between poles
const Wire = ({a, b, sag = 0.6}) => {
  const geo = useMemo(() => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
    const M = A.clone().add(B).multiplyScalar(0.5);
    M.y -= sag;
    return new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(A, M, B), 24, 0.02, 5);
  }, [a.join(), b.join(), sag]);
  return (
    <mesh geometry={geo}>
      <meshBasicMaterial color="#14151A" />
    </mesh>
  );
};

const Bench = ({position, rotation}) => (
  <group position={position} rotation={rotation}>
    <Box size={[2.0, 0.08, 0.5]} position={[0, 0.48, 0]} color="#2F6B4A" line={0.01} />
    <Box size={[2.0, 0.5, 0.06]} position={[0, 0.8, -0.24]} color="#2F6B4A" line={0.01} />
    {[-0.85, 0.85].map((x) => (
      <Box key={x} size={[0.08, 0.48, 0.46]} position={[x, 0.24, 0]} color="#22252C" line={0.006} />
    ))}
  </group>
);

const NewsBox = ({position, rotation, color = '#2F64B5'}) => (
  <group position={position} rotation={rotation}>
    <Box size={[0.5, 0.9, 0.45]} position={[0, 0.65, 0]} color={color} line={0.012} />
    <Box size={[0.4, 0.22, 0.02]} position={[0, 0.85, 0.23]} color="#DDE6EE" line={0.004} />
    <Box size={[0.1, 0.2, 0.1]} position={[0, 0.1, 0]} color="#22252C" line={0.004} />
  </group>
);

const TrashCan = ({position}) => (
  <group position={position}>
    <mesh position={[0, 0.5, 0]}>
      <cylinderGeometry args={[0.3, 0.27, 1.0, 16]} />
      <meshToonMaterial color="#2E5A3A" />
    </mesh>
    <mesh position={[0, 1.02, 0]}>
      <cylinderGeometry args={[0.32, 0.32, 0.06, 16]} />
      <meshToonMaterial color="#22252C" />
    </mesh>
  </group>
);

// Chicago-style green street-name sign on a post (made-up street name)
const StreetSign = ({position, rotation, text = 'S HARBOR AV'}) => (
  <group position={position} rotation={rotation}>
    <Box size={[0.08, 3.2, 0.08]} position={[0, 1.6, 0]} color="#5A5E66" line={0.006} />
    <mesh position={[0, 3.1, 0.05]}>
      <planeGeometry args={[1.5, 0.3]} />
      <meshBasicMaterial map={signTex(text, '#1E6B3A', '#F4F1E8', 768, 160, 110)} side={THREE.DoubleSide} />
    </mesh>
  </group>
);

// ---------------- the diner (closed): exterior shell + interior ----------------
const DINER = {x0: -6, x1: 6, z0: -12, z1: -3, h: 4.4};
export const ATM_SPOT = {x: -4.6, z: -9.6, rotY: Math.PI / 2}; // in the back-left corner by the restrooms, facing into the room

const Diner = ({atm = true, atmProps = {}, interiorLight = 1}) => {
  const {x0, x1, z0, z1, h} = DINER;
  const W = x1 - x0, D = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const front = brickTex('#B4463A', [W / 3, h / 3], 'diner');
  const sideB = brickTex('#A43F34', [D / 3, h / 3], 'dinerside');
  return (
    <group>
      {/* walls with thickness, so the camera can go inside */}
      <Box size={[W, h, 0.3]} position={[cx, h / 2, z0]} color="#ffffff" map={brickTex('#9A3A30', [W / 3, h / 3], 'back')} line={0.02} />
      <Box size={[0.3, h, D]} position={[x0, h / 2, cz]} color="#ffffff" map={sideB} line={0.02} />
      <Box size={[0.3, h, D]} position={[x1, h / 2, cz]} color="#ffffff" map={sideB} line={0.02} />
      {/* front wall around two big windows and the door */}
      <Box size={[W, 0.9, 0.3]} position={[cx, 0.45, z1]} color="#ffffff" map={front} line={0.02} />
      <Box size={[W, h - 3.0, 0.3]} position={[cx, 3.0 + (h - 3.0) / 2, z1]} color="#ffffff" map={front} line={0.02} />
      {[x0 + 0.25, -0.85, 0.85, x1 - 0.25].map((x, i) => (
        <Box key={i} size={[0.5, 2.1, 0.3]} position={[x, 1.95, z1]} color="#ffffff" map={front} line={0.015} />
      ))}
      {/* glass (dark, slightly see-through) and chrome window frames */}
      {[[-3.25, 4.5], [3.25, 4.5]].map(([x, w], i) => (
        <group key={'w' + i}>
          <mesh position={[x, 1.95, z1 + 0.02]}>
            <planeGeometry args={[w, 2.1]} />
            <meshBasicMaterial color="#1A2742" transparent opacity={0.35} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
          <Box size={[w, 0.06, 0.08]} position={[x, 3.0, z1 + 0.15]} color={PAL.chrome} line={0} />
          <Box size={[w, 0.06, 0.08]} position={[x, 0.9, z1 + 0.15]} color={PAL.chrome} line={0} />
          <Box size={[0.06, 2.1, 0.08]} position={[x, 1.95, z1 + 0.15]} color={PAL.chrome} line={0} />
        </group>
      ))}
      {/* "ATM INSIDE" sticker on the left window: plants the story from the street */}
      <mesh position={[-4.6, 2.55, z1 + 0.04]}>
        <planeGeometry args={[1.1, 0.42]} />
        <meshBasicMaterial map={signTex('ATM INSIDE', '#1F3B7A', '#F4F1E8', 512, 192, 92)} />
      </mesh>
      {/* door with the CLOSED sign */}
      <Box size={[1.2, 2.3, 0.08]} position={[0, 1.15, z1 + 0.05]} color="#2A3E5A" line={0.012} />
      <Box size={[0.9, 1.3, 0.09]} position={[0, 1.5, z1 + 0.06]} color="#1A2742" line={0.006} />
      <mesh position={[0, 1.55, z1 + 0.12]}>
        <planeGeometry args={[0.6, 0.26]} />
        <meshBasicMaterial map={signTex('CLOSED', '#C8323A', '#FFFFFF', 512, 200, 130)} />
      </mesh>
      <Box size={[0.06, 0.4, 0.06]} position={[0.45, 1.15, z1 + 0.12]} color={PAL.chrome} line={0} />
      {/* striped awning and the diner's name sign, neon switched off */}
      <mesh position={[cx, 3.35, z1 + 0.65]} rotation={[0.55, 0, 0]}>
        <boxGeometry args={[W - 0.4, 0.06, 1.5]} />
        <meshToonMaterial map={awningTex()} />
      </mesh>
      <Box size={[W - 0.4, 0.25, 0.08]} position={[cx, 2.95, z1 + 1.28]} color="#B8262E" line={0.01} />
      <Box size={[6.6, 1.0, 0.25]} position={[cx, 4.0, z1 + 0.25]} color="#1E2230" line={0.02} />
      <mesh position={[cx, 4.0, z1 + 0.39]}>
        <planeGeometry args={[6.2, 0.8]} />
        <meshBasicMaterial map={signTex('SOUTHSIDE GRILL', '#1E2230', '#9AA6C8', 1024, 132, 96)} />
      </mesh>
      {/* roof and parapet */}
      <Box size={[W + 0.2, 0.3, D + 0.2]} position={[cx, h + 0.15, cz]} color="#3A3A40" line={0.02} />
      <Box size={[W + 0.4, 0.5, 0.3]} position={[cx, h + 0.45, z1]} color="#D9CCB0" line={0.015} />
      {/* menu board by the door */}
      <group position={[2.1, 0, z1 + 0.6]} rotation={[0, -0.2, 0]}>
        <Box size={[0.7, 1.0, 0.06]} position={[0, 0.9, 0]} rotation={[-0.15, 0, 0]} color="#1E2A22" line={0.01} />
        <mesh position={[0, 0.92, 0.07]} rotation={[-0.15, 0, 0]}>
          <planeGeometry args={[0.6, 0.85]} />
          <meshBasicMaterial map={menuTex()} />
        </mesh>
      </group>
      <DinerInterior atm={atm} atmProps={atmProps} light={interiorLight} />
    </group>
  );
};

const ceilTex = (rep = [1, 1]) =>
  tex('ceil', 256, 256, (c, w, h) => {
    c.fillStyle = '#B9B4AA';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#7A766E';
    c.lineWidth = 6;
    c.strokeRect(0, 0, w, h);
    const r = rng(19);
    for (let i = 0; i < 300; i++) {
      c.fillStyle = 'rgba(0,0,0,0.08)';
      c.fillRect(r() * w, r() * h, 2, 2);
    }
    c.fillStyle = 'rgba(140,110,60,0.25)';
    c.beginPath();
    c.ellipse(170, 90, 34, 22, 0.4, 0, Math.PI * 2);
    c.fill();
  }, rep);
const menuTex = () =>
  tex('menu', 256, 360, (c, w, h) => {
    c.fillStyle = '#1E2A22';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#F4F1E8';
    c.textAlign = 'center';
    c.font = 'bold 34px Arial';
    c.fillText('TODAY', w / 2, 48);
    c.font = '24px Arial';
    ['BURGERS', 'CHILI', 'PIE', 'COFFEE'].forEach((t, i) => c.fillText(t, w / 2, 110 + i * 56));
  });
const calTex = () =>
  tex('cal2002', 256, 320, (c, w, h) => {
    c.fillStyle = '#F4F1E8';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#C8323A';
    c.fillRect(0, 0, w, 74);
    c.fillStyle = '#FFFFFF';
    c.textAlign = 'center';
    c.font = 'bold 40px Arial';
    c.fillText('AUGUST', w / 2, 44);
    c.font = 'bold 22px Arial';
    c.fillText('2002', w / 2, 68);
    c.fillStyle = '#26262C';
    c.font = '18px Arial';
    for (let d = 1; d <= 31; d++) {
      const i = (d + 3) % 7, j = Math.floor((d + 3) / 7);
      c.fillText(String(d), 22 + i * 35, 104 + j * 40);
    }
  });

const Chair = ({position, rotation, up = false}) => (
  <group position={position} rotation={rotation}>
    {/* up: flipped so the seat rests on the table top (seat underside at y = 0) and the legs point at the ceiling */}
    <group rotation={up ? [Math.PI, 0, 0] : [0, 0, 0]} position={[0, up ? 0.5 : 0, 0]}>
      <Box size={[0.46, 0.07, 0.46]} position={[0, 0.46, 0]} color="#C8323A" line={0.012} />
      <Box size={[0.46, 0.5, 0.06]} position={[0, 0.74, -0.2]} color="#C8323A" line={0.012} />
      <Box size={[0.42, 0.06, 0.07]} position={[0, 0.97, -0.2]} color={PAL.chrome} line={0.006} />
      {[[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]].map(([x, z], i) => (
        <Box key={i} size={[0.05, 0.46, 0.05]} position={[x, 0.23, z]} color={PAL.chrome} line={0.004} />
      ))}
    </group>
  </group>
);
const Table = ({position, chairsUp = true}) => (
  <group position={position}>
    <Box size={[1.0, 0.05, 1.0]} position={[0, 0.76, 0]} color="#E9E3D3" line={0.01} />
    <Box size={[1.02, 0.04, 1.02]} position={[0, 0.73, 0]} color={PAL.chrome} line={0} />
    <Box size={[0.08, 0.72, 0.08]} position={[0, 0.37, 0]} color={PAL.chrome} line={0.004} />
    <Box size={[0.5, 0.04, 0.5]} position={[0, 0.02, 0]} color={PAL.chrome} line={0.004} />
    {chairsUp && <Chair position={[-0.3, 0.79, 0]} rotation={[0, Math.PI / 2, 0]} up />}
    {chairsUp && <Chair position={[0.3, 0.79, 0.04]} rotation={[0, -Math.PI / 2, 0]} up />}
  </group>
);
const Booth = ({position}) => (
  <group position={position}>
    <Box size={[1.6, 0.5, 0.6]} position={[0, 0.25, -0.7]} color="#B8262E" line={0.012} />
    <Box size={[1.6, 0.8, 0.18]} position={[0, 0.85, -0.95]} color="#9E1F27" line={0.012} />
    <Box size={[1.6, 0.5, 0.6]} position={[0, 0.25, 0.7]} color="#B8262E" line={0.012} />
    <Box size={[1.6, 0.8, 0.18]} position={[0, 0.85, 0.95]} color="#9E1F27" line={0.012} />
    <Box size={[1.4, 0.05, 0.75]} position={[0, 0.76, 0]} color="#E9E3D3" line={0.01} />
    <Box size={[0.08, 0.72, 0.08]} position={[0, 0.37, 0]} color={PAL.chrome} line={0.004} />
    {/* napkin dispenser, ketchup and mustard: lived-in detail */}
    <Box size={[0.12, 0.14, 0.08]} position={[0.4, 0.86, 0]} color={PAL.chrome} line={0.004} />
    <mesh position={[0.55, 0.88, 0.05]}>
      <cylinderGeometry args={[0.03, 0.03, 0.18, 8]} />
      <meshToonMaterial color="#C8323A" />
    </mesh>
    <mesh position={[0.6, 0.88, -0.05]}>
      <cylinderGeometry args={[0.03, 0.03, 0.18, 8]} />
      <meshToonMaterial color="#E8C33A" />
    </mesh>
  </group>
);
const Stool = ({position}) => (
  <group position={position}>
    <mesh position={[0, 0.75, 0]}>
      <cylinderGeometry args={[0.2, 0.2, 0.1, 16]} />
      <meshToonMaterial color="#B8262E" />
    </mesh>
    <Box size={[0.06, 0.72, 0.06]} position={[0, 0.36, 0]} color={PAL.chrome} line={0.004} />
    <mesh position={[0, 0.02, 0]}>
      <cylinderGeometry args={[0.22, 0.22, 0.04, 16]} />
      <meshToonMaterial color={PAL.chrome} />
    </mesh>
  </group>
);
const PieStand = ({position}) => (
  <group position={position}>
    <mesh position={[0, 0.1, 0]}>
      <cylinderGeometry args={[0.22, 0.22, 0.03, 18]} />
      <meshToonMaterial color={PAL.chrome} />
    </mesh>
    <mesh position={[0, 0.16, 0]}>
      <cylinderGeometry args={[0.18, 0.18, 0.08, 18]} />
      <meshToonMaterial color="#D9A050" />
    </mesh>
    <mesh position={[0, 0.25, 0]}>
      <sphereGeometry args={[0.24, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshBasicMaterial color="#CFE6F2" transparent opacity={0.3} depthWrite={false} />
    </mesh>
  </group>
);

const DinerInterior = ({atm = true, atmProps = {}, light = 1}) => {
  const {x0, x1, z0, z1, h} = DINER;
  const W = x1 - x0, D = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  return (
    <group>
      {/* checker floor, cream-and-green wainscot walls, a dark ceiling */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0.02, cz]} receiveShadow>
        <planeGeometry args={[W - 0.3, D - 0.3]} />
        <meshToonMaterial map={checkerTex([W / 1.2, D / 1.2])} />
      </mesh>
      <mesh position={[cx, h / 2, z0 + 0.16]}>
        <planeGeometry args={[W - 0.3, h]} />
        <meshToonMaterial map={wainscotTex([W / 2, 1])} />
      </mesh>
      <mesh position={[x0 + 0.16, h / 2, cz]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[D - 0.3, h]} />
        <meshToonMaterial map={wainscotTex([D / 2, 1])} />
      </mesh>
      <mesh position={[x1 - 0.16, h / 2, cz]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[D - 0.3, h]} />
        <meshToonMaterial map={wainscotTex([D / 2, 1])} />
      </mesh>
      <mesh position={[cx, h - 0.02, cz]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[W - 0.3, D - 0.3]} />
        <meshToonMaterial map={ceilTex([W / 1.2, D / 1.2])} side={THREE.DoubleSide} />
      </mesh>
      {/* pendant lamps (off; one faint night-light) and a ceiling fan */}
      {[-3.3, 0, 3.3].map((x, i) => (
        <group key={'pl' + i} position={[x, h, z1 - 1.2]}>
          <Box size={[0.03, 0.9, 0.03]} position={[0, -0.45, 0]} color="#22252C" line={0} />
          <mesh position={[0, -1.0, 0]}>
            <coneGeometry args={[0.32, 0.3, 18, 1, true]} />
            <meshToonMaterial color="#B8262E" side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, -1.08, 0]}>
            <sphereGeometry args={[0.09, 10, 8]} />
            <meshBasicMaterial color={i === 1 ? '#FFE2A0' : '#5A5A60'} toneMapped={false} />
          </mesh>
        </group>
      ))}
      <group position={[0.6, h - 0.5, cz]}>
        <Box size={[0.05, 0.5, 0.05]} position={[0, 0.25, 0]} color="#22252C" line={0} />
        <Box size={[0.3, 0.15, 0.3]} position={[0, 0, 0]} color="#3A3D45" line={0.006} />
        {[0, 1, 2, 3].map((k) => (
          <Box key={k} size={[1.1, 0.03, 0.2]} position={[Math.cos((k * Math.PI) / 2) * 0.6, -0.02, Math.sin((k * Math.PI) / 2) * 0.6]} rotation={[0, -(k * Math.PI) / 2, 0]} color="#6E5236" line={0.005} />
        ))}
      </group>
      <pointLight position={[0, h - 1.2, z1 - 1.2]} color="#FFD69A" intensity={10 * light} distance={18} decay={1.5} />
      {/* counter along the back with stools, coffee machine, pie stands, register */}
      <Box size={[7.6, 1.05, 0.8]} position={[0.8, 0.52, z0 + 1.6]} color="#2F7A6E" line={0.02} />
      <Box size={[7.8, 0.06, 0.95]} position={[0.8, 1.07, z0 + 1.6]} color="#E9E3D3" line={0.01} />
      <Box size={[7.6, 0.08, 0.04]} position={[0.8, 0.9, z0 + 2.01]} color={PAL.chrome} line={0} />
      {[-2.4, -1.4, -0.4, 0.6, 1.6, 2.6, 3.6].map((x) => (
        <Stool key={x} position={[x, 0, z0 + 2.45]} />
      ))}
      <PieStand position={[-1.6, 1.08, z0 + 1.55]} />
      <PieStand position={[2.2, 1.08, z0 + 1.55]} />
      <Box size={[0.5, 0.45, 0.4]} position={[3.9, 1.33, z0 + 1.5]} color="#5A5E66" line={0.008} />
      <Box size={[0.36, 0.2, 0.3]} position={[0.2, 1.2, z0 + 1.5]} color="#3A3D45" line={0.006} />
      {/* back bar: shelves of mugs, the menu board, a lit drinks fridge (cool practical light) */}
      <Box size={[6, 0.06, 0.35]} position={[0.8, 2.0, z0 + 0.35]} color="#6E5236" line={0.008} />
      {Array.from({length: 10}).map((_, i) => (
        <mesh key={i} position={[-1.8 + i * 0.55, 2.12, z0 + 0.35]}>
          <cylinderGeometry args={[0.07, 0.06, 0.16, 10]} />
          <meshToonMaterial color={i % 2 ? '#F4F1E8' : '#E8C33A'} />
        </mesh>
      ))}
      <Box size={[3.0, 1.1, 0.06]} position={[0.8, 3.15, z0 + 0.22]} color="#1E2A22" line={0.012} />
      <mesh position={[0.8, 3.15, z0 + 0.26]}>
        <planeGeometry args={[2.8, 0.95]} />
        <meshBasicMaterial map={signTex('BREAKFAST · BURGERS · PIE', '#1E2A22', '#F4F1E8', 1024, 200, 74)} />
      </mesh>
      <Box size={[1.0, 2.0, 0.6]} position={[4.8, 1.0, z0 + 0.5]} color="#9FD6E8" glow={0.6} emissive="#7FC8E0" line={0.015} />
      {/* booths along the front windows; tables with chairs up on them (it's closed) */}
      <Booth position={[-3.3, 0, z1 - 1.2]} />
      <Booth position={[3.3, 0, z1 - 1.2]} />
      {/* tables kept east of the aisle the thieves drag the ATM along (x < -1) */}
      <Table position={[0.4, 0, cz - 0.4]} />
      <Table position={[2.4, 0, cz + 0.4]} />
      <Table position={[4.2, 0, cz - 0.5]} />
      {/* wall calendar (the month of the theft), restroom door with sign, a red EXIT sign */}
      <mesh position={[x0 + 0.18, 2.4, cz + 1.4]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[0.5, 0.62]} />
        <meshBasicMaterial map={calTex()} />
      </mesh>
      <Box size={[0.08, 2.2, 1.0]} position={[x0 + 0.2, 1.1, z0 + 1.0]} color="#6E5236" line={0.012} />
      <mesh position={[x0 + 0.25, 2.45, z0 + 1.0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[0.9, 0.22]} />
        <meshBasicMaterial map={signTex('RESTROOMS', '#26262C', '#F4F1E8', 512, 128, 80)} />
      </mesh>
      <Box size={[0.5, 0.2, 0.06]} position={[x1 - 0.25, 2.6, z0 + 1.0]} rotation={[0, -Math.PI / 2, 0]} color="#E0303A" glow={1.4} emissive="#FF3030" line={0.004} />
      {/* a "PLEASE WAIT TO BE SEATED" stand by the door */}
      <group position={[1.4, 0, z1 - 0.9]}>
        <Box size={[0.06, 1.1, 0.06]} position={[0, 0.55, 0]} color={PAL.chrome} line={0} />
        <mesh position={[0, 1.25, 0.02]}>
          <planeGeometry args={[0.55, 0.4]} />
          <meshBasicMaterial map={signTex('PLEASE WAIT TO BE SEATED', '#F4F1E8', '#26262C', 512, 360, 54)} side={THREE.DoubleSide} />
        </mesh>
      </group>
      {/* the ATM in the back-left corner by the restrooms, bolted down, cord to the wall socket (unplugged) */}
      {atm && <ATM position={[ATM_SPOT.x, 0.02, ATM_SPOT.z]} rotation={[0, ATM_SPOT.rotY, 0]} {...atmProps} />}
      <Box size={[0.1, 0.16, 0.04]} position={[x0 + 0.2, 0.4, ATM_SPOT.z - 1.0]} color="#E9E3D3" line={0.004} />
      {/* interior practicals (world units): fridge glow, exit red, a little moonlight through the windows */}
      <pointLight position={[4.6, 1.6, z0 + 1.4]} color="#9FD6FF" intensity={14 * light} distance={20} decay={1.5} />
      <pointLight position={[x1 - 0.8, 2.6, z0 + 1.2]} color="#FF4040" intensity={6 * light} distance={10} decay={1.5} />
      <pointLight position={[-2, 3.4, cz]} color="#8FA6E8" intensity={14 * light} distance={30} decay={1.5} />
    </group>
  );
};

// ---------------- far background: steel mill, lift bridge, moon ----------------
const Chimney = ({x, z, h, r = 1.6}) => (
  <group position={[x, 0, z]}>
    <mesh position={[0, h / 2, 0]}>
      <cylinderGeometry args={[r * 0.8, r, h, 16]} />
      <meshToonMaterial color="#3A3346" />
    </mesh>
    {[0.82, 0.9].map((k) => (
      <mesh key={k} position={[0, h * k, 0]}>
        <cylinderGeometry args={[r * 0.84, r * 0.86, h * 0.04, 16]} />
        <meshToonMaterial color={k < 0.85 ? '#C8323A' : '#E8E0CC'} />
      </mesh>
    ))}
    <mesh position={[0, h + 0.3, 0]}>
      <sphereGeometry args={[0.35, 10, 8]} />
      <meshBasicMaterial color="#FF3B3B" toneMapped={false} />
    </mesh>
    {/* smoke drifting off to the right */}
    {[0, 1, 2, 3].map((i) => (
      <mesh key={i} position={[i * 3.2, h + 2 + i * 1.6, 0]}>
        <sphereGeometry args={[2.0 + i * 0.9, 14, 10]} />
        <meshToonMaterial color={i === 0 ? '#C9806A' : '#7A7FA8'} emissive={i === 0 ? '#FF7A3A' : '#000000'} emissiveIntensity={i === 0 ? 0.35 : 0} transparent opacity={0.62 - i * 0.12} depthWrite={false} />
      </mesh>
    ))}
  </group>
);
const MillAndBridge = () => (
  <group>
    {/* mill sheds */}
    <Box size={[60, 12, 14]} position={[-10, 6, -70]} color="#3E3852" line={0.08} />
    <Box size={[30, 18, 12]} position={[30, 9, -80]} color="#38324C" line={0.08} />
    {/* sawtooth roof on the long shed */}
    {Array.from({length: 10}).map((_, i) => (
      <Box key={'saw' + i} size={[5.6, 2.2, 13.6]} position={[-37 + i * 6, 13, -70]} rotation={[0, 0, 0.45]} color="#4A4262" line={0.04} />
    ))}
    {/* open furnace doors glowing orange */}
    {[-28, -12, 6].map((x) => (
      <Box key={'fur' + x} size={[5, 6, 0.3]} position={[x, 3, -62.8]} color="#FF8A2A" glow={2.2} emissive="#FF7A1A" line={0} />
    ))}
    {/* conveyor gantries between the buildings */}
    <Box size={[26, 1.6, 2]} position={[12, 20, -66]} rotation={[0, 0, -0.35]} color="#55506E" line={0.04} />
    <Box size={[1.2, 18, 1.2]} position={[2, 9, -66]} color="#55506E" line={0.03} />
    <Box size={[1.2, 22, 1.2]} position={[22, 11, -66]} color="#55506E" line={0.03} />
    {[-30, -18, -6, 6, 22, 38].map((x, i) => (
      <Chimney key={x} x={x} z={-72 - (i % 2) * 6} h={30 + (i % 3) * 8} />
    ))}
    {/* lit windows along the mill: tiny warm squares */}
    {Array.from({length: 18}).map((_, i) => (
      <Box key={i} size={[1.2, 0.8, 0.1]} position={[-36 + i * 3.4, 5 + (i % 3) * 2.6, -62.9]} color="#FFC060" glow={1.2} emissive="#FFB040" line={0} />
    ))}
    {/* lift bridge: two towers and a deck */}
    {[46, 70].map((x) => (
      <group key={x}>
        <Box size={[4, 34, 4]} position={[x, 17, -55]} color="#33405A" line={0.06} />
        <Box size={[5, 2, 5]} position={[x, 34.5, -55]} color="#2A3550" line={0.05} />
        <mesh position={[x, 36, -55]}>
          <sphereGeometry args={[0.4, 8, 6]} />
          <meshBasicMaterial color="#FF3B3B" toneMapped={false} />
        </mesh>
      </group>
    ))}
    <Box size={[26, 3, 6]} position={[58, 26, -55]} color="#4A5878" line={0.06} />
    {/* the mill's own orange glow on its smoke and sheds */}
    <pointLight position={[-10, 10, -58]} color="#FF8A3A" intensity={900} distance={160} decay={1.2} />
  </group>
);
const dawnTex = () =>
  tex('dawnsky', 512, 256, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#5C86C8');
    gr.addColorStop(0.6, '#F2B08A');
    gr.addColorStop(1, '#FFE2B0');
    c.fillStyle = gr;
    c.fillRect(0, 0, w, h);
  });
const NightSky = ({dawn = false}) => (
  <group>
    <mesh>
      <sphereGeometry args={[180, 32, 16]} />
      <meshBasicMaterial map={dawn ? dawnTex() : starTex()} side={THREE.BackSide} toneMapped={false} depthWrite={false} />
    </mesh>
    {/* big Ricks-style moon with a soft halo */}
    {!dawn && <group>
    <mesh position={[-45, 70, -150]}>
      <circleGeometry args={[9, 40]} />
      <meshBasicMaterial color="#FFF6DA" toneMapped={false} />
    </mesh>
    <mesh position={[-45, 70, -151]}>
      <circleGeometry args={[18, 40]} />
      <meshBasicMaterial color="#8FA0D8" transparent opacity={0.28} toneMapped={false} depthWrite={false} />
    </mesh>
    </group>}
  </group>
);

// ---------------- the whole street ----------------
// props: cars = whether the background cars are parked; cadillac = props for the hero car (or null to hide it);
// atm = props for the ATM inside (null hides it, e.g. once it's outside); extra = anything in metres; police = car props
export const StreetSet = ({cadillac = {}, cadPos = [2.6, 0, 1.25], cadRot = [0, 0, 0], atmIn = {}, extra = null, police = null, children = null, dawn = false}) => (
  <group>
    <NightSky dawn={dawn} />
    <fog attach="fog" args={[dawn ? '#E8B898' : '#22305E', 70, 330]} />
    <hemisphereLight args={dawn ? ['#FFE2C0', '#6A5A50', 1.5] : ['#5A6CB0', '#2A2230', 0.55]} />
    {dawn && <directionalLight position={[80, 40, 60]} intensity={2.2} color="#FFD2A0" />}
    {/* moonlight: cool, soft key from behind-left */}
    <directionalLight position={[-60, 90, -40]} intensity={0.9} color="#B8C8FF" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-80} shadow-camera-right={80} shadow-camera-top={80} shadow-camera-bottom={-80} shadow-camera-far={300} />
    <group scale={S}>
      {/* road, curbs, sidewalks */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 5]} receiveShadow>
        <planeGeometry args={[120, 10]} />
        <meshToonMaterial map={roadTex([14, 1.2])} />
      </mesh>
      {Array.from({length: 24}).map((_, i) => (
        <Box key={'ln' + i} size={[2.4, 0.01, 0.14]} position={[-58 + i * 5, 0.012, 5]} color="#E8B62A" line={0} cast={false} />
      ))}
      <Box size={[120, 0.16, 3.4]} position={[0, 0.08, -1.7]} color="#ffffff" map={concreteTex([40, 1.2])} line={0.01} />
      <Box size={[120, 0.16, 3.4]} position={[0, 0.08, 11.7]} color="#ffffff" map={concreteTex([40, 1.2])} line={0.01} />
      <Box size={[120, 0.17, 0.2]} position={[0, 0.085, 0]} color="#B9BBC0" line={0.008} />
      <Box size={[120, 0.17, 0.2]} position={[0, 0.085, 10]} color="#B9BBC0" line={0.008} />
      {/* near side: diner in the middle, shops either side */}
      <Diner atm={atmIn !== null} atmProps={atmIn || {}} />
      <RowBuilding x0={-18} x1={-6.2} h={10.5} color="#8E3A2E" sign="LAUNDROMAT" signCol={['#2F7A6E', '#F4F1E8']} seed={2} fireEscape shop="general" />
      <RowBuilding x0={-29} x1={-18.2} h={7.2} color="#7A4A36" sign="BARBER" signCol={['#F4F1E8', '#B8262E']} seed={3} awning="#2F6B4A" />
      <RowBuilding x0={6.2} x1={17} h={8.2} color="#C9B48E" stone sign="HARDWARE" signCol={['#C8323A', '#F4F1E8']} seed={4} awning="#1F3B7A" shop="parts" shopLit={false} shutter={0.8} />
      <RowBuilding x0={17.2} x1={30} h={11.5} color="#9C4A3A" seed={5} fireEscape />
      {/* far side, facing the diner */}
      <RowBuilding x0={-26} x1={-9} h={6.2} z={13} face={-1} color="#6E7B8F" stone sign="CURRENCY EXCHANGE" signCol={['#E8B62A', '#1E2230']} seed={6} shop="cash" />
      <RowBuilding x0={-8.8} x1={7} h={5.4} z={13} face={-1} color="#8A5A3A" sign="AUTO PARTS" signCol={['#1E2230', '#E8B62A']} seed={7} awning="#C8323A" shop="parts" shutter={0.45} />
      <RowBuilding x0={7.2} x1={26} h={12.5} z={13} face={-1} color="#A04838" seed={8} fireEscape sign="LIQUORS" signCol={['#C8323A', '#F4F1E8']} shopLit={false} shutter={1} />
      {/* street furniture */}
      <StreetLamp x={-12} z={-0.5} face={1} />
      <StreetLamp x={9} z={-0.5} face={1} />
      <StreetLamp x={26} z={-0.5} face={1} />
      <StreetLamp x={-3} z={10.5} face={-1} />
      <StreetLamp x={18} z={10.5} face={-1} />
      <PowerPole x={-20} z={-0.6} />
      <PowerPole x={14} z={-0.6} />
      <Wire a={[-21.1, 10.4, -0.6]} b={[12.9, 10.4, -0.6]} sag={1.2} />
      <Wire a={[-18.9, 10.4, -0.6]} b={[15.1, 10.4, -0.6]} sag={1.0} />
      <Wire a={[-20.4, 10.4, -0.6]} b={[13.6, 10.4, -0.6]} sag={1.4} />
      <Hydrant position={[4.6, 0.16, -0.6]} />
      <Bench position={[-9.5, 0.16, -1.4]} />
      <NewsBox position={[-4.6, 0.16, -2.4]} />
      <NewsBox position={[-4.0, 0.16, -2.4]} color="#C8323A" />
      <TrashCan position={[5.8, 0.16, -2.4]} />
      <StreetSign position={[-6.1, 0.16, -0.4]} rotation={[0, 0.2, 0]} />
      {/* the hero Cadillac at the curb, and other parked cars along both sides */}
      {cadillac && <Cadillac position={cadPos} rotation={cadRot} {...cadillac} />}
      <Cadillac position={[-13, 0, 1.2]} color="#2F5A42" vinyl={false} />
      <Cadillac position={[15, 0, 1.2]} color="#253A66" roofColor="#22252C" />
      <Cadillac position={[-7, 0, 8.8]} rotation={[0, Math.PI, 0]} color="#C9B48E" vinyl={false} />
      <Cadillac position={[11, 0, 8.8]} rotation={[0, Math.PI, 0]} color="#6E7280" vinyl={false} />
      <MillAndBridge />
      {/* back-row skyline behind the far side, so the reverse shots aren't empty sky */}
      {[[-34, 26, 16, '#4A3E5A'], [-18, 30, 24, '#3E3A58'], [-2, 27, 14, '#4E4060'], [12, 32, 30, '#3A3654'], [28, 28, 19, '#463C5C'], [44, 34, 26, '#3C3856']].map(([x, z, h, col], i) => (
        <group key={'sky' + i}>
          <Box size={[13, h, 8]} position={[x, h / 2, z]} color={col} line={0.04} />
          {Array.from({length: Math.floor(h / 3.2)}).map((_, fl) =>
            [-4, -1.3, 1.3, 4].map((dx, k) => ((fl * 7 + k * 3 + i) % 5 < 2 ? (
              <Box key={fl + '_' + k} size={[1.4, 1.2, 0.1]} position={[x + dx, 2.4 + fl * 3.2, z - 4.02]} color="#FFD27A" glow={1.0} emissive="#FFB850" line={0} />
            ) : null))
          )}
        </group>
      ))}
      {/* lit rooftop billboard over the far side (made-up business) */}
      <group position={[-16, 6.2, 16]}>
        <Box size={[0.25, 4.5, 0.25]} position={[-3, 2.25, 0.5]} color="#2A2C34" line={0.006} />
        <Box size={[0.25, 4.5, 0.25]} position={[3, 2.25, 0.5]} color="#2A2C34" line={0.006} />
        <Box size={[8.4, 3.2, 0.3]} position={[0, 5.4, 0]} color="#22252C" line={0.02} />
        <mesh position={[0, 5.4, -0.17]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[8, 2.9]} />
          <meshBasicMaterial map={signTex("LUCKY'S BOWL", '#2F64B5', '#FFE27A', 1024, 380, 150, 'OPEN LATE')} toneMapped={false} />
        </mesh>
        {[-3, 0, 3].map((x) => (
          <Box key={x} size={[0.3, 0.2, 0.5]} position={[x, 7.15, -0.5]} color="#FFF2C0" glow={1.4} emissive="#FFE6A0" line={0} />
        ))}
      </group>
      {extra}
    </group>
    {/* sodium light pools under the lamps (world units), plus a warm spill from the laundromat */}
    {[[-12, 1.6], [9, 1.6], [26, 1.6], [-3, 8.4], [18, 8.4]].map(([x, z], i) => (
      <pointLight key={i} position={[x * S, 6.6 * S, z * S]} color={PAL.sodium} intensity={dawn ? 30 : 170} distance={48} decay={1.4} castShadow={i < 2} shadow-mapSize={[1024, 1024]} />
    ))}
    {children}
  </group>
);

// ---------------- review stills ----------------
const Gate = () => {
  const [h] = useState(() => delayRender('set draw'));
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
    camera.far = 600;
    camera.lookAt(...tgt.map((v) => v * S));
    camera.updateProjectionMatrix();
  });
  return null;
};
// camera keys in METRES (multiplied by S)
const SET_VIEWS = {
  wide: {pos: [7, 8.5, 9.5], tgt: [-1, 2.6, -4], fov: 60},
  street: {pos: [-8, 1.0, 4.2], tgt: [6, 1.6, -1], fov: 50},
  front: {pos: [0.5, 1.7, 7.0], tgt: [0, 2.2, -3], fov: 48},
  reverse: {pos: [-3.5, 1.8, -1.6], tgt: [-1, 3.4, 13], fov: 56},
  inside: {pos: [4.2, 2.3, -4.0], tgt: [-2.5, 1.2, -9.5], fov: 54},
  atmCorner: {pos: [-0.6, 2.0, -10.2], tgt: [-4.6, 1.3, -9.4], fov: 50},
  tables: {pos: [3.6, 2.6, -5.0], tgt: [0.2, 1.0, -7.8], fov: 50},
  mill: {pos: [2, 1.6, 6], tgt: [-4, 14, -60], fov: 50},
};
export const SetATM = ({view = 'wide'}) => {
  const V = SET_VIEWS[view];
  const cast = view === 'inside' || view === 'atmCorner';
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ThreeCanvas width={1080} height={1920} shadows gl={{antialias: true, preserveDrawingBuffer: true}} dpr={1.5}>
        <Gate />
        <Cam {...V} />
        <ToonCtx.Provider value={true}>
          <StreetSet>
            {cast && (
              <>
                <Toon4 look={LOOKS4.leader} expr="smug" armR="hold" armL="hips" position={[-2.6 * S, 0.02 * S, -8.0 * S]} rotation={[0, -1.2, 0]} t={3} propR={<Crowbar rotation={[0.2, 0, -0.5]} />} />
                <Toon4 look={LOOKS4.lookout} expr="worried" armR="hold" position={[-1.6 * S, 0.02 * S, -6.8 * S]} rotation={[0, -1.6, 0]} t={30} propR={<Flashlight aim={[-4.6 * S, 1.3 * S, -9.6 * S]} power={50} />} />
                <Toon4 look={LOOKS4.muscle} expr="neutral" position={[-3.4 * S, 0.02 * S, -7.0 * S]} rotation={[0, -2.2, 0]} t={50} />
              </>
            )}
          </StreetSet>
        </ToonCtx.Provider>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
