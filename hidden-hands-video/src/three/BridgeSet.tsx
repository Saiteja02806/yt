// @ts-nocheck
// Episode 6 set A: the valley and the old steel bridge (western Bohemia, spring 2012).
// Built to hidden-hands-world-design + hidden-hands-asset-design (lit world, a real material per surface).
// Units: METRES inside <group scale={S}> (S = 2.4); the drawn InkCast people stand in world units (x * S).
// Layout: the railway runs along x at track level y = 0; the river runs along z through the valley at x = 0;
// the bridge spans x = -12.5 .. 12.5. Left bank (x < 0) is the work site; hills rise for |z| > 8.
import * as THREE from 'three';
import React, {useMemo, useRef, useLayoutEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import {EffectComposer, Bloom, N8AO, Vignette, HueSaturation, BrightnessContrast, DepthOfField} from '@react-three/postprocessing';
import {ToonCtx, canvasTex} from './toon3d';
import {tex, rng, drawClouds, signTex} from './BrazilSets';
import {EnvLight, LitWorld, RBox} from './materials4';
import {sleeperMats, railMats, fishplateMat, boltMat, pebbleBedMat, sprayMark, steelBump, stoneBump, grassBump} from './Textures6';
import {PineForest, Shrubs, GrassTufts, Ballast, TrackHardware, Sparks, BirchForest, Field, inField, Rocks, Foam, fbm, hash} from './ValleyKit';
import {Knee} from './ShortEngine';
import {INK_BRIDGE} from './InkCast';
import {InkPerson3D, propTip, faceTo} from './Ink3D';
import {PoliceCar} from './PoliceCar';

export const S = 2.4;
const clamp01 = (x) => Math.max(0, Math.min(1, x));

// ---------- terrain ----------
const valley = (x) => -6 * Math.exp(-(x * x) / (2 * 7.5 * 7.5));
const hillMask = (z) => clamp01((Math.abs(z) - 9) / 26);
const smooth = (a, b, v) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
// far ridge (150-300 m out): layered blue hills behind everything, like the Ricks backgrounds
const ridge = (x, z) => {
  const r = Math.hypot(x, z), a = Math.atan2(z, x);
  // two layers: a low first ridge, then a taller one behind it, so the haze stacks them in bands
  return smooth(150, 215, r) * (16 + 8 * Math.sin(a * 5 + 1) + 4 * Math.sin(a * 11)) + smooth(255, 330, r) * (34 + 16 * Math.sin(a * 3 + 2) + 8 * Math.sin(a * 9));
};
export const hT = (x, z) =>
  valley(x) + clamp01((Math.abs(x) - 5) / 18) * (hillMask(z) * (z < 0 ? 0.6 : 1) * (6 + 5 * Math.sin(x * 0.035 + 1) + 3.5 * Math.sin(z * 0.05 + x * 0.02) + 2 * Math.sin(x * 0.11 + z * 0.07)) + ridge(x, z));

// ---------- textures (each surface its own material) ----------
export const grassTex = (rep) =>
  tex('grassB', 512, 512, (c, w, h) => {
    const r = rng(11);
    c.fillStyle = '#6E8E45';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) {
      const x = r() * w, y = r() * h, rad = 20 + r() * 70;
      const g = c.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, r() > 0.5 ? 'rgba(140,165,80,0.45)' : 'rgba(70,95,40,0.45)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g;
      c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    for (let i = 0; i < 9000; i++) {
      c.strokeStyle = r() > 0.5 ? 'rgba(160,190,90,0.5)' : 'rgba(50,75,30,0.45)';
      c.lineWidth = 1.5;
      const x = r() * w, y = r() * h;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + (r() - 0.5) * 4, y - 4 - r() * 6);
      c.stroke();
    }
    // a few yellow dandelions
    for (let i = 0; i < 40; i++) {
      c.fillStyle = '#E8C83A';
      c.beginPath();
      c.arc(r() * w, r() * h, 2.5, 0, Math.PI * 2);
      c.fill();
    }
  }, rep);
export const rustTex = (rep = [1, 1]) =>
  tex('steelPaint3', 1024, 512, (c, w, h) => {
    const r = rng(5);
    c.fillStyle = '#76806F';
    c.fillRect(0, 0, w, h);
    // faint mottling of old paint
    for (let i = 0; i < 40; i++) {
      const x = r() * w, y = r() * h, rad = 30 + r() * 80;
      const g = c.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, r() > 0.5 ? 'rgba(150,158,140,0.18)' : 'rgba(60,66,56,0.18)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g;
      c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    // a few soft rust areas, heavier along the bottom edge where water sits
    for (let i = 0; i < 9; i++) {
      const x = r() * w, y = h * (0.45 + r() * 0.55), rad = 25 + r() * 55;
      const g = c.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, 'rgba(150,78,38,0.85)');
      g.addColorStop(0.6, 'rgba(130,70,36,0.45)');
      g.addColorStop(1, 'rgba(130,70,36,0)');
      c.fillStyle = g;
      c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    const b = c.createLinearGradient(0, h * 0.75, 0, h);
    b.addColorStop(0, 'rgba(120,64,34,0)');
    b.addColorStop(1, 'rgba(120,64,34,0.45)');
    c.fillStyle = b;
    c.fillRect(0, 0, w, h);
    // thin rust runs
    for (let i = 0; i < 14; i++) {
      c.strokeStyle = 'rgba(120,60,30,0.3)';
      c.lineWidth = 2;
      const x = r() * w, y = r() * h * 0.6;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + (r() - 0.5) * 3, y + 25 + r() * 50);
      c.stroke();
    }
    // fine detail for close-ups: peeling paint flakes with a pale lifted rim, rust pits, scratches
    for (let i = 0; i < 260; i++) {
      const x = r() * w, y = r() * h, fw = 3 + r() * 16, fh = 2 + r() * 9;
      c.fillStyle = 'rgba(122,62,30,0.85)';
      c.beginPath();
      c.ellipse(x, y, fw, fh, r() * 3, 0, 6.3);
      c.fill();
      c.strokeStyle = 'rgba(210,214,196,0.6)';
      c.lineWidth = 1.2;
      c.stroke();
    }
    for (let i = 0; i < 5000; i++) {
      c.fillStyle = ['rgba(40,30,24,0.4)', 'rgba(170,96,50,0.4)', 'rgba(150,160,140,0.3)'][i % 3];
      c.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2);
    }
    for (let i = 0; i < 40; i++) {
      c.strokeStyle = 'rgba(200,204,190,0.35)';
      c.lineWidth = 1;
      const x = r() * w, y = r() * h;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 20 + r() * 50, y + (r() - 0.5) * 8);
      c.stroke();
    }
    // one rivet row along the top edge
    for (let x = 10; x < w; x += 22) {
      c.fillStyle = 'rgba(40,40,36,0.45)';
      c.beginPath();
      c.arc(x + 1, 13, 3.5, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = 'rgba(160,166,150,0.7)';
      c.beginPath();
      c.arc(x, 12, 2.5, 0, Math.PI * 2);
      c.fill();
    }
  }, rep);
const gussetTex = () =>
  tex('gusset', 256, 256, (c, w, h) => {
    const r = rng(15);
    c.fillStyle = '#6E7868';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) {
      c.fillStyle = 'rgba(150,80,40,0.6)';
      c.beginPath();
      c.ellipse(r() * w, r() * h, 10 + r() * 30, 6 + r() * 16, r() * 3, 0, Math.PI * 2);
      c.fill();
    }
    for (let i = 0; i < 5; i++)
      for (let k = 0; k < 5; k++) {
        const x = 28 + i * 50, y = 28 + k * 50;
        c.fillStyle = 'rgba(30,30,28,0.6)';
        c.beginPath();
        c.arc(x + 2, y + 2, 9, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#9AA290';
        c.beginPath();
        c.arc(x, y, 8, 0, Math.PI * 2);
        c.fill();
      }
    c.strokeStyle = 'rgba(30,30,28,0.7)';
    c.lineWidth = 6;
    c.strokeRect(3, 3, w - 6, h - 6);
  });
// orange spray-paint cut marks the crew left on the steel ("X" + section number)
export const sprayTex = (n) =>
  tex('spray' + n, 256, 128, (c, w, h) => {
    c.strokeStyle = '#FF6A1A';
    c.fillStyle = '#FF6A1A';
    c.shadowColor = 'rgba(255,106,26,0.8)';
    c.shadowBlur = 6;
    c.lineWidth = 12;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(24, 24);
    c.lineTo(96, 104);
    c.moveTo(96, 24);
    c.lineTo(24, 104);
    c.stroke();
    c.font = 'bold 96px Arial';
    c.fillText(String(n), 132, 102);
  });
export const stoneTex = (rep) =>
  tex('stoneB', 512, 512, (c, w, h) => {
    const r = rng(7);
    c.fillStyle = '#7E786C';
    c.fillRect(0, 0, w, h);
    for (let row = 0; row < 8; row++)
      for (let col = 0; col < 5; col++) {
        const x = col * 104 + (row % 2) * 52, y = row * 64;
        { const v = r(); c.fillStyle = `rgb(${112 + v * 40},${106 + v * 38},${94 + v * 34})`; }
        c.fillRect(x + 3, y + 3, 98, 58);
        c.fillStyle = 'rgba(60,80,40,0.25)';
        if (r() > 0.6) c.fillRect(x + 3, y + 40, 98, 20);
      }
    c.strokeStyle = 'rgba(40,36,30,0.6)';
    c.lineWidth = 5;
    for (let row = 0; row <= 8; row++) { c.beginPath(); c.moveTo(0, row * 64); c.lineTo(w, row * 64); c.stroke(); }
  }, rep);
export const woodTex = (rep) =>
  tex('woodB', 256, 256, (c, w, h) => {
    const r = rng(9);
    c.fillStyle = '#5E4532';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
      c.strokeStyle = `rgba(${r() > 0.5 ? '30,18,10' : '120,90,60'},0.35)`;
      c.lineWidth = 1 + r() * 2;
      const y = r() * h;
      c.beginPath();
      c.moveTo(0, y);
      c.bezierCurveTo(w * 0.3, y + 6, w * 0.6, y - 6, w, y + 3);
      c.stroke();
    }
  }, rep);
export const gravelTex = (rep) =>
  tex('gravelB', 512, 512, (c, w, h) => {
    const r = rng(13);
    c.fillStyle = '#7A7268';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 4000; i++) {
      c.fillStyle = ['#8E867A', '#5E5850', '#A49A8C', '#6E5E50'][i % 4];
      c.beginPath();
      c.ellipse(r() * w, r() * h, 2 + r() * 4, 2 + r() * 3, r() * 3, 0, Math.PI * 2);
      c.fill();
    }
  }, rep);
export const dirtTex = (rep) =>
  tex('dirtB', 512, 512, (c, w, h) => {
    const r = rng(17);
    c.fillStyle = '#7A6248';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 3000; i++) {
      c.fillStyle = r() > 0.5 ? 'rgba(150,120,90,0.4)' : 'rgba(60,44,30,0.4)';
      c.fillRect(r() * w, r() * h, 2, 2);
    }
    // tyre tracks
    c.strokeStyle = 'rgba(50,36,24,0.35)';
    c.lineWidth = 14;
    [150, 360].forEach((y) => { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y + 10); c.stroke(); });
  }, rep);
const skyTexB = () =>
  tex('skyBridge2', 1024, 1024, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#2C62AE');
    g.addColorStop(0.38, '#5C92D2');
    g.addColorStop(0.49, '#B6CBE0');
    g.addColorStop(0.5, '#B4C8DC');
    g.addColorStop(1, '#9AB0C4');
    const b = Math.round(w * 0.25);
    const off = document.createElement('canvas');
    off.width = w + b;
    off.height = h;
    const o = off.getContext('2d');
    o.fillStyle = g;
    o.fillRect(0, 0, w + b, h);
    drawClouds(o, w + b, h, 3, '255,255,255', 0.85, 40, 0.24, 0.47);
    drawClouds(o, w + b, h, 8, '214,224,236', 0.5, 24, 0.3, 0.48);
    // final(x) = off(x) for x >= b; for x < b blend off(x) with off(x + w), so final(0) == off(w) follows final(w-1)
    c.drawImage(off, 0, 0, w, h, 0, 0, w, h);
    const A = o.getImageData(0, 0, b, h).data, B = o.getImageData(w, 0, b, h).data;
    const out = c.getImageData(0, 0, b, h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < b; x++) {
        const t = x / b, i = (y * b + x) * 4;
        for (let k = 0; k < 3; k++) out.data[i + k] = A[i + k] * t + B[i + k] * (1 - t);
        out.data[i + 3] = 255;
      }
    c.putImageData(out, 0, 0);
  });

// ---------- fog on the SCENE (a <fog attach> inside a group attaches to the group and does nothing) ----------
export const SceneFog = ({color, near, far}) => {
  const {scene} = useThree();
  useLayoutEffect(() => {
    scene.fog = new THREE.Fog(color, near, far);
    return () => {
      scene.fog = null;
    };
  }, [color, near, far]);
  return null;
};

// ---------- sky that follows the camera ----------
export const Sky = ({rot = Math.PI}) => {
  const ref = useRef();
  const {camera} = useThree();
  const sync = () => { if (ref.current) ref.current.position.copy(camera.position); };
  useFrame(sync);
  useLayoutEffect(sync);
  return (
    <mesh ref={ref} renderOrder={-10} rotation={[0, rot, 0]}>
      <sphereGeometry args={[440, 32, 16]} />
      <meshBasicMaterial map={skyTexB()} side={THREE.BackSide} toneMapped={false} depthWrite={false} fog={false} />
    </mesh>
  );
};

// ---------- ground, river, rocks ----------
const Terrain = () => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(700, 700, 400, 400);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    const col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), y = hT(x, z);
      p.setY(i, y);
      // bare earth on the steep valley banks, grass elsewhere
      const bank = clamp01((-y - 1) / 3) * clamp01(Math.abs(x) - 3);
      const far = smooth(140, 240, Math.hypot(x, z));
      const meadow = clamp01((-0.15 - fbm(x, z)) / 0.5) * (1 - bank);
      const k = (1 - bank * 0.45) * (1 - far * 0.45) * (1 + meadow * 0.14);
      col[i * 3] = k + bank * 0.25 + meadow * 0.08;
      col[i * 3 + 1] = k;
      col[i * 3 + 2] = k - bank * 0.1 - meadow * 0.04;
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <mesh geometry={geo} receiveShadow>
      <meshStandardMaterial map={grassTex([130, 130])} bumpMap={grassBump()} bumpScale={0.03} vertexColors roughness={0.95} userData={{keep: true}} />
    </mesh>
  );
};
export const WATER_Y = -5.3;
const RIVER_ROCKS = (() => {
  const r = rng(40);
  const out = [];
  for (let i = 0; i < 70; i++) {
    const z = -80 + r() * 160, x = (r() - 0.5) * 7.6, s = 0.25 + r() * 0.6;
    out.push({x, y: WATER_Y - s * 0.35, z, sx: s * 1.3, sy: s * 0.75, sz: s, ry: r() * 6, c: Math.floor(r() * 4), k: 0.9 + r() * 0.2});
  }
  return out;
})();
const BANK_ROCKS = (() => {
  const r = rng(41);
  const out = [];
  for (let i = 0; i < 260; i++) {
    const sd = r() > 0.5 ? 1 : -1, x = sd * (3.4 + r() * 1.8), z = -90 + r() * 180, s = 0.15 + r() * 0.45;
    out.push({x, y: Math.max(hT(x, z), WATER_Y) - s * 0.3, z, sx: s * 1.2, sy: s * 0.7, sz: s, ry: r() * 6, c: Math.floor(r() * 4), k: 0.85 + r() * 0.3});
  }
  // rubble at the foot of both abutments
  for (let i = 0; i < 40; i++) {
    const sd = r() > 0.5 ? 1 : -1, x = sd * (11.6 + r() * 1.2), z = (r() - 0.5) * 6, s = 0.2 + r() * 0.4;
    out.push({x, y: hT(x, z) - s * 0.3, z, sx: s * 1.2, sy: s * 0.8, sz: s, ry: r() * 6, c: Math.floor(r() * 4), k: 0.85 + r() * 0.3});
  }
  return out;
})();
const River = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, WATER_Y, 0]}>
      <planeGeometry args={[9, 700]} />
      <meshStandardMaterial map={tex('ripples2', 512, 512, (c, w, h) => {
        const r = rng(19);
        const g = c.createLinearGradient(0, 0, w, 0);
        g.addColorStop(0, '#7E9A86');
        g.addColorStop(0.18, '#5A8A90');
        g.addColorStop(0.5, '#3E6E7E');
        g.addColorStop(0.82, '#5A8A90');
        g.addColorStop(1, '#7E9A86');
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
        for (let i = 0; i < 300; i++) {
          c.strokeStyle = r() > 0.35 ? 'rgba(200,226,232,0.35)' : 'rgba(30,60,70,0.25)';
          c.lineWidth = 1.5 + r() * 2;
          const x = r() * w, y = r() * h, l = 8 + r() * 30;
          c.beginPath();
          c.moveTo(x - l, y);
          c.quadraticCurveTo(x, y - 3, x + l, y);
          c.stroke();
        }
      }, [1, 50])} roughness={0.15} metalness={0.15} envMapIntensity={1.2} transparent opacity={0.94} />
    </mesh>
    <Rocks items={RIVER_ROCKS} />
    <Rocks items={BANK_ROCKS} />
    <Foam items={RIVER_ROCKS} y={WATER_Y + 0.02} />
  </group>
);

// ---------- the railway ----------
export const sleepers = (x0, x1) => Array.from({length: Math.floor((x1 - x0) / 0.65)}, (_, i) => x0 + 0.3 + i * 0.65);
const hash1 = (x) => {
  const v = Math.sin(x * 12.9898) * 43758.5453;
  return v - Math.floor(v);
};
// rich track (Textures6): pebble-bed ballast, bleached cracked sleepers in four looks, rusty rails with a polished
// head, bolted joint plates every 12 m, and the crew's orange spray marks on sleepers around the site
const Track = ({x0, x1, y = 0.3, ballast = true}) => {
  const len = x1 - x0;
  const R = railMats(len);
  const joints = [];
  for (let jx = x0 + 6; jx < x1 - 0.5; jx += 12) joints.push(jx);
  return (
    <group>
      {ballast && (
        <mesh position={[(x0 + x1) / 2, y - 0.2, 0]} receiveShadow material={pebbleBedMat(len / 1.4, 2.5)}>
          <boxGeometry args={[len, 0.4, 3.4]} />
        </mesh>
      )}
      {sleepers(x0, x1).map((x, i) => {
        const h = hash1(x);
        return (
          <mesh key={i} position={[x, y + 0.06 - h * 0.012, (h - 0.5) * 0.06]} rotation={[0, (h - 0.5) * 0.04, 0]} material={sleeperMats(Math.floor(h * 4))} castShadow receiveShadow>
            <boxGeometry args={[0.24, 0.14, 2.5]} />
          </mesh>
        );
      })}
      {sleepers(x0, x1)
        .filter((x) => x > -27 && x < -13 && hash1(x * 3.1) > 0.62)
        .map((x, i) => (
          <mesh key={'m' + i} position={[x, y + 0.132, (hash1(x) - 0.5) * 1.2]} rotation={[-Math.PI / 2, 0, hash1(x * 7) * 0.6]} material={sprayMark(1 + (i % 2))}>
            <planeGeometry args={[0.22, 0.22]} />
          </mesh>
        ))}
      {[-0.72, 0.72].map((z) => (
        <group key={z}>
          <mesh position={[(x0 + x1) / 2, y + 0.155, z]} material={R.steel} castShadow>
            <boxGeometry args={[len, 0.03, 0.14]} />
          </mesh>
          <mesh position={[(x0 + x1) / 2, y + 0.22, z]} material={R.steel} castShadow>
            <boxGeometry args={[len, 0.1, 0.03]} />
          </mesh>
          <mesh position={[(x0 + x1) / 2, y + 0.285, z]} material={R.head}>
            <boxGeometry args={[len, 0.04, 0.07]} />
          </mesh>
          {joints.map((jx) =>
            [-1, 1].map((sd) => (
              <group key={jx + '_' + sd} position={[jx, y + 0.215, z + sd * 0.0275]}>
                <mesh material={fishplateMat()} castShadow>
                  <boxGeometry args={[0.62, 0.09, 0.022]} />
                </mesh>
                {[-0.22, -0.08, 0.08, 0.22].map((bx) => (
                  <group key={bx} position={[bx, 0, sd * 0.02]} rotation={[Math.PI / 2, 0, 0]}>
                    <mesh material={boltMat()}>
                      <cylinderGeometry args={[0.022, 0.022, 0.028, 6]} />
                    </mesh>
                    <mesh position={[0, sd * 0.018, 0]} material={boltMat()}>
                      <cylinderGeometry args={[0.011, 0.011, 0.03, 8]} />
                    </mesh>
                  </group>
                ))}
              </group>
            )),
          )}
        </group>
      ))}
    </group>
  );
};

// ---------- the old steel truss bridge (10 bays of 2.5 m; `missing` = bays already cut away) ----------
export const BAYS = 10, BAY = 2.5, X0 = -12.5, TOP = 4.2, DECK = 0.3;
// steel members are I-sections (two flanges + a web) in painted, rusting steel; one material per length so the paint
// texture keeps its size on long and short members
const STEEL = {};
export const steelMat = (len) => {
  const k = Math.max(1, Math.round(len / 1.4));
  if (!STEEL[k]) {
    const t = rustTex([1, 1]).clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(k, 1);
    t.needsUpdate = true;
    const bm = steelBump().clone();
    bm.wrapS = bm.wrapT = THREE.RepeatWrapping;
    bm.repeat.set(k, 1);
    bm.needsUpdate = true;
    STEEL[k] = new THREE.MeshStandardMaterial({map: t, bumpMap: bm, bumpScale: 0.09, roughness: 0.62, metalness: 0.3});
    STEEL[k].userData.keep = true;
  }
  return STEEL[k];
};
const orient = (a, b) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  return {mid: A.clone().add(B).multiplyScalar(0.5), len: A.distanceTo(B), q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), B.clone().sub(A).normalize())};
};
const Girder = ({a, b, size = 0.32}) => {
  const {mid, len, q} = orient(a, b);
  const m = steelMat(len), fw = size * 0.75, ft = size * 0.14, wt = size * 0.12;
  return (
    <group position={mid} quaternion={q}>
      <mesh position={[0, size / 2 - ft / 2, 0]} material={m} castShadow receiveShadow>
        <boxGeometry args={[len, ft, fw]} />
      </mesh>
      <mesh position={[0, -size / 2 + ft / 2, 0]} material={m} castShadow receiveShadow>
        <boxGeometry args={[len, ft, fw]} />
      </mesh>
      <mesh material={m} castShadow receiveShadow>
        <boxGeometry args={[len, size - 2 * ft, wt]} />
      </mesh>
    </group>
  );
};
// a plain round bar (chains, cables)
const Bar = ({a, b, r = 0.02, color = '#2A2A2E'}) => {
  const {mid, len, q} = orient(a, b);
  return (
    <mesh position={mid} quaternion={q}>
      <boxGeometry args={[len, r * 2, r * 2]} />
      <meshStandardMaterial color={color} metalness={0.7} roughness={0.4} />
    </mesh>
  );
};
const Gusset = ({x, y, z}) => (
  <group>
    {[-0.035, 0.035].map((dz) => (
      <mesh key={dz} position={[x, y, z + dz]} castShadow>
        <boxGeometry args={[0.6, 0.55, 0.02]} />
        <meshStandardMaterial map={gussetTex()} roughness={0.7} metalness={0.25} />
      </mesh>
    ))}
  </group>
);
export const TrussBay = ({i, end = false, marks = true}) => {
  const x = X0 + i * BAY, x2 = x + BAY;
  return (
    <group>
      {[-1.7, 1.7].map((z) => (
        <group key={z}>
          <Girder a={[x, DECK, z]} b={[x2, DECK, z]} size={0.42} />
          <Girder a={[x, TOP, z]} b={[x2, TOP, z]} size={0.36} />
          <Girder a={[x, DECK, z]} b={[x, TOP, z]} size={0.28} />
          {end && <Girder a={[x2, DECK, z]} b={[x2, TOP, z]} size={0.28} />}
          <Girder a={[i % 2 ? x : x2, DECK, z]} b={[i % 2 ? x2 : x, TOP, z]} size={0.22} />
          <Gusset x={x} y={DECK + 0.1} z={z} />
          <Gusset x={x} y={TOP - 0.1} z={z} />
          {end && <Gusset x={x2} y={DECK + 0.1} z={z} />}
          {end && <Gusset x={x2} y={TOP - 0.1} z={z} />}
          {marks && (
            <mesh position={[x + 1.25, DECK, z > 0 ? z - 0.035 : z + 0.035]} rotation={[0, z > 0 ? Math.PI : 0, 0]}>
              <planeGeometry args={[0.6, 0.3]} />
              <meshStandardMaterial map={sprayTex(i + 1)} transparent roughness={0.8} />
            </mesh>
          )}
        </group>
      ))}
      {/* top bracing, floor beam and two stringers under the rails */}
      <Girder a={[x, TOP, -1.7]} b={[x, TOP, 1.7]} size={0.22} />
      <Girder a={[x + 1.25, DECK - 0.3, -1.7]} b={[x + 1.25, DECK - 0.3, 1.7]} size={0.34} />
      {[-0.72, 0.72].map((z) => (
        <Girder key={z} a={[x, DECK - 0.12, z]} b={[x2, DECK - 0.12, z]} size={0.3} />
      ))}
      {/* the plank walkway beside the rails */}
      <mesh position={[x + 1.25, DECK + 0.04, 1.25]} receiveShadow castShadow>
        <boxGeometry args={[BAY, 0.06, 0.7]} />
        <meshStandardMaterial map={woodTex([3, 1])} roughness={0.9} />
      </mesh>
    </group>
  );
};
let CAP = null;
const capMat = () =>
  CAP ||
  (CAP = new THREE.MeshStandardMaterial({
    roughness: 0.9,
    map: tex('capstone2', 512, 128, (c, w, h) => {
      const r = rng(61);
      c.fillStyle = '#6E685E';
      c.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 96) {
        c.fillStyle = `rgb(${112 + r() * 22},${106 + r() * 20},${94 + r() * 18})`;
        c.fillRect(x + 3, 3, 90, h - 6);
      }
      for (let i = 0; i < 400; i++) {
        c.fillStyle = r() > 0.5 ? 'rgba(80,76,66,0.3)' : 'rgba(200,196,186,0.25)';
        c.fillRect(r() * w, r() * h, 2, 2);
      }
      for (let i = 0; i < 6; i++) {
        c.fillStyle = 'rgba(80,110,50,0.35)';
        c.beginPath();
        c.ellipse(r() * w, h - 10, 20 + r() * 30, 8, 0, 0, Math.PI * 2);
        c.fill();
      }
    }),
  }));
export const Bridge = ({missing = []}) => (
  <group>
    {Array.from({length: BAYS}).map((_, i) => (missing.includes(i) ? null : <TrussBay key={i} i={i} end={i === BAYS - 1 || missing.includes(i + 1)} />))}
    {Array.from({length: BAYS}).map((_, i) => (missing.includes(i) ? null : <Track key={'t' + i} x0={X0 + i * BAY} x1={X0 + (i + 1) * BAY} y={DECK} ballast={false} />))}
    {/* stone abutments down to the valley floor */}
    {[-1, 1].map((sd) => (
      <group key={sd}>
        <mesh position={[sd * 13.6, -3.4, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.4, 6.9, 5]} />
          <meshStandardMaterial map={stoneTex([1, 2])} bumpMap={stoneBump()} bumpScale={0.05} roughness={0.95} userData={{keep: true}} />
        </mesh>
        <RBox size={[2.8, 0.26, 5.5]} radius={0.05} position={[sd * 13.6, 0.15, 0]} material={capMat()} />
      </group>
    ))}
  </group>
);

// ---------- the distant village with its church, and a castle on a rock ----------
const House = ({p, rot = 0, wall = '#E8DCC4', roof = '#A8422E'}) => (
  <group position={p} rotation={[0, rot, 0]}>
    <mesh position={[0, 2, 0]} castShadow>
      <boxGeometry args={[6, 4, 5]} />
      <meshStandardMaterial color={wall} roughness={0.9} />
    </mesh>
    <mesh position={[0, 5.2, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1, 1, 1]} castShadow>
      <coneGeometry args={[4.6, 2.6, 4]} />
      <meshStandardMaterial color={roof} roughness={0.8} />
    </mesh>
  </group>
);
const Village = () => {
  const base = (x, z) => [x, hT(x, z) - 0.3, z];
  return (
    <group>
      {[[46, -64], [56, -60], [64, -70], [52, -74], [70, -58], [40, -72], [60, -82]].map(([x, z], i) => (
        <House key={i} p={base(x, z)} rot={i * 0.7} wall={['#E8DCC4', '#F0E6D2', '#D9C9A8', '#E2D6BE'][i % 4]} roof={i % 3 ? '#A8422E' : '#8E3A2A'} />
      ))}
      {/* church: white tower with an onion-free Bohemian spire */}
      <group position={base(58, -68)}>
        <mesh position={[0, 7, 0]} castShadow>
          <boxGeometry args={[4, 14, 4]} />
          <meshStandardMaterial color="#F2EEE4" roughness={0.9} />
        </mesh>
        <mesh position={[0, 17, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[3.2, 8, 4]} />
          <meshStandardMaterial color="#3E5A4E" roughness={0.6} metalness={0.3} />
        </mesh>
        <mesh position={[0, 10.5, 2.02]}>
          <circleGeometry args={[0.9, 24]} />
          <meshStandardMaterial color="#F4E6B0" roughness={0.6} />
        </mesh>
      </group>
      {/* castle on a rock (our own design): rendered walls, slit windows, crenellations, a hall with a gable roof */}
      <Castle p={base(-72, -96)} />
    </group>
  );
};
const plasterTex = () =>
  tex('plaster', 256, 256, (c, w, h) => {
    const r = rng(71);
    c.fillStyle = '#DCD2BE';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
      const x = r() * w, y = r() * h, rad = 10 + r() * 40;
      const g = c.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, r() > 0.5 ? 'rgba(150,140,120,0.25)' : 'rgba(240,234,220,0.3)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g;
      c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    const s = c.createLinearGradient(0, h * 0.7, 0, h);
    s.addColorStop(0, 'rgba(110,100,80,0)');
    s.addColorStop(1, 'rgba(110,100,80,0.35)');
    c.fillStyle = s;
    c.fillRect(0, 0, w, h);
  });
const Castle = ({p}) => {
  const wall = useMemo(() => new THREE.MeshStandardMaterial({map: plasterTex(), roughness: 0.92}), []);
  const roof = useMemo(() => new THREE.MeshStandardMaterial({color: '#8E3A2A', roughness: 0.8}), []);
  const dark = useMemo(() => new THREE.MeshStandardMaterial({color: '#2A2420', roughness: 0.9}), []);
  const rock = useMemo(() => new THREE.MeshStandardMaterial({color: '#8C8578', roughness: 0.95}), []);
  const crenels = (r, y, n) =>
    Array.from({length: n}).map((_, k) => {
      const a = (k / n) * Math.PI * 2;
      return (
        <mesh key={k} position={[Math.cos(a) * r, y, Math.sin(a) * r]} rotation={[0, -a, 0]} material={wall} castShadow>
          <boxGeometry args={[0.9, 1.0, 0.7]} />
        </mesh>
      );
    });
  return (
    <group position={p}>
      <mesh position={[0, 6, 0]} scale={[14, 10, 10]} material={rock} castShadow receiveShadow>
        <dodecahedronGeometry args={[1, 2]} />
      </mesh>
      {/* round keep with a gallery and a red cone roof */}
      <mesh position={[0, 20, 0]} material={wall} castShadow>
        <cylinderGeometry args={[3, 3.4, 12, 24]} />
      </mesh>
      <mesh position={[0, 26.3, 0]} material={dark} castShadow>
        <cylinderGeometry args={[3.5, 3.1, 0.8, 24]} />
      </mesh>
      <mesh position={[0, 28.6, 0]} material={roof} castShadow>
        <coneGeometry args={[3.9, 4.4, 24]} />
      </mesh>
      {[17, 21.5].map((y) =>
        [0.4, 1.9, 3.5].map((a) => (
          <mesh key={y + '_' + a} position={[Math.cos(a) * 3.05, y, Math.sin(a) * 3.05]} rotation={[0, -a + Math.PI / 2, 0]} material={dark}>
            <boxGeometry args={[0.45, 1.3, 0.1]} />
          </mesh>
        )),
      )}
      {/* the hall: rendered walls, a row of windows, a steep gable roof */}
      <group position={[7, 15.5, 0]}>
        <mesh material={wall} castShadow>
          <boxGeometry args={[10, 7, 6]} />
        </mesh>
        <mesh position={[0, 3.5, 0]} rotation={[Math.PI / 4, 0, 0]} material={roof} castShadow>
          <boxGeometry args={[10.4, 4.3, 4.3]} />
        </mesh>
        {[-3, -1, 1, 3].map((x) => (
          <mesh key={x} position={[x, 0.8, 3.02]} material={dark}>
            <boxGeometry args={[0.8, 1.4, 0.06]} />
          </mesh>
        ))}
      </group>
      {/* curtain wall with crenellations and a small corner tower */}
      <mesh position={[-4, 13, 3]} rotation={[0, 0.5, 0]} material={wall} castShadow>
        <boxGeometry args={[9, 4, 1]} />
      </mesh>
      <group position={[-8, 13, 5]}>
        <mesh material={wall} castShadow>
          <cylinderGeometry args={[1.5, 1.7, 7, 16]} />
        </mesh>
        {crenels(1.4, 4, 8)}
      </group>
    </group>
  );
};
// ---------- the crew's kit ----------
const yellow = '#E8B42A';
const Wheel = ({p}) => (
  <group position={p} rotation={[Math.PI / 2, 0, 0]}>
    <mesh castShadow>
      <cylinderGeometry args={[0.55, 0.55, 0.42, 20]} />
      <meshStandardMaterial color="#1C1C1E" roughness={0.95} />
    </mesh>
    <mesh position={[0, 0.22, 0]}>
      <cylinderGeometry args={[0.3, 0.3, 0.02, 16]} />
      <meshStandardMaterial color="#8A8E94" metalness={0.7} roughness={0.4} />
    </mesh>
  </group>
);
export const mudTex = () =>
  tex('mudpaint', 256, 256, (c, w, h) => {
    const r = rng(31);
    c.fillStyle = '#FFFFFF';
    c.fillRect(0, 0, w, h);
    const g = c.createLinearGradient(0, h * 0.5, 0, h);
    g.addColorStop(0, 'rgba(110,84,56,0)');
    g.addColorStop(1, 'rgba(110,84,56,0.7)');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      c.fillStyle = `rgba(96,72,48,${0.15 + r() * 0.35})`;
      c.beginPath();
      c.arc(r() * w, h * (0.6 + r() * 0.4), 1 + r() * 4, 0, 6.3);
      c.fill();
    }
    for (let i = 0; i < 40; i++) {
      c.strokeStyle = 'rgba(60,50,40,0.25)';
      c.lineWidth = 1;
      const x = r() * w, y = r() * h;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + (r() - 0.5) * 30, y + (r() - 0.5) * 8);
      c.stroke();
    }
  });
const Rod = ({a, b, r, mat, rodMat, frac = 0.6}) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const d = B.clone().sub(A);
  const len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  const s1 = len * frac;
  return (
    <group position={A} quaternion={q}>
      <mesh position={[0, s1 / 2, 0]} material={mat} castShadow>
        <cylinderGeometry args={[r, r, s1, 16]} />
      </mesh>
      <mesh position={[0, s1 + (len - s1) / 2, 0]} material={rodMat} castShadow>
        <cylinderGeometry args={[r * 0.55, r * 0.55, len - s1, 16]} />
      </mesh>
    </group>
  );
};
// mobile crane truck: cab, chassis, outriggers, turntable, a telescopic boom at `boomDeg` on a hydraulic ram, a cable and a hook (+ load)
export const CraneTruck = ({position, rot = 0, boomDeg = 38, slew = 0, cable = 5, load = null, outrig = 1}) => {
  const M = useMemo(
    () => ({
      paint: new THREE.MeshPhysicalMaterial({color: yellow, map: mudTex(), roughness: 0.42, clearcoat: 0.5}),
      dark: new THREE.MeshStandardMaterial({color: '#26262A', roughness: 0.75}),
      steel: new THREE.MeshStandardMaterial({color: '#B8BCC2', metalness: 0.9, roughness: 0.25}),
      glass: new THREE.MeshPhysicalMaterial({color: '#1E2A36', roughness: 0.05, metalness: 0.2, clearcoat: 1}),
      red: new THREE.MeshStandardMaterial({color: '#B8302A', roughness: 0.5}),
      lamp: new THREE.MeshBasicMaterial({color: '#FFF4D8'}),
      beacon: new THREE.MeshBasicMaterial({color: new THREE.Color(2.2, 1.0, 0.15), toneMapped: false}),
    }),
    [],
  );
  const a = (boomDeg * Math.PI) / 180, P = [0.6, 0.85];
  const along = (d, off = 0) => [P[0] + Math.cos(a) * d - Math.sin(a) * off, P[1] + Math.sin(a) * d + Math.cos(a) * off];
  const tip = along(15.1, -0.42);
  const ramB = along(5.2, -0.5);
  return (
    <group position={position} rotation={[0, rot, 0]}>
      {/* chassis frame, deck and side lockers */}
      <RBox size={[9.4, 0.55, 2.2]} radius={0.06} material={M.dark} position={[-0.2, 0.95, 0]} />
      <RBox size={[6.6, 0.5, 2.5]} radius={0.08} material={M.paint} position={[-1.3, 1.45, 0]} />
      {[-1, 1].map((sd) => (
        <group key={sd}>
          <RBox size={[3.2, 0.5, 0.1]} radius={0.03} material={M.paint} position={[-2.2, 0.95, sd * 1.2]} />
          {[-3.2, -2.2, -1.2].map((x) => (
            <RBox key={x} size={[0.3, 0.05, 0.04]} radius={0.01} material={M.steel} position={[x, 1.05, sd * 1.27]} />
          ))}
        </group>
      ))}
      {/* cab with glass, grille, lamps, bumper, mirrors, beacon and plate */}
      <RBox size={[2.2, 2.1, 2.5]} radius={0.22} material={M.paint} position={[3.7, 2.35, 0]} />
      <RBox size={[0.08, 0.95, 2.15]} radius={0.03} material={M.glass} position={[4.79, 2.85, 0]} />
      {[-1, 1].map((sd) => (
        <RBox key={'w' + sd} size={[1.3, 0.85, 0.06]} radius={0.03} material={M.glass} position={[3.75, 2.85, sd * 1.25]} />
      ))}
      <RBox size={[0.1, 0.55, 1.5]} radius={0.03} material={M.dark} position={[4.8, 1.75, 0]} />
      {[-1, 1].map((sd) => (
        <mesh key={'h' + sd} position={[4.82, 1.7, sd * 0.95]} rotation={[0, 0, Math.PI / 2]} material={M.lamp}>
          <cylinderGeometry args={[0.13, 0.13, 0.06, 16]} />
        </mesh>
      ))}
      <RBox size={[0.35, 0.35, 2.6]} radius={0.05} material={M.dark} position={[4.85, 1.05, 0]} />
      {[-1, 1].map((sd) => (
        <group key={'m' + sd}>
          <RBox size={[0.05, 0.05, 0.4]} radius={0.01} material={M.dark} position={[4.55, 3.05, sd * 1.42]} />
          <RBox size={[0.08, 0.45, 0.2]} radius={0.03} material={M.dark} position={[4.55, 2.85, sd * 1.65]} />
        </group>
      ))}
      <mesh position={[3.7, 3.5, 0]} material={M.beacon}>
        <cylinderGeometry args={[0.13, 0.15, 0.2, 16]} />
      </mesh>
      <mesh position={[5.04, 1.05, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[0.52, 0.12]} />
        <meshBasicMaterial map={signTex('4A2 3071', '#F4F1E8', '#1A1A1A', 512, 128, 90)} />
      </mesh>
      {/* wheels and mudguards */}
      {[-3.4, -2.0, 2.0, 3.6].map((x) =>
        [-1.15, 1.15].map((z) => (
          <group key={x + '_' + z}>
            <Wheel p={[x, 0.55, z]} />
            <RBox size={[1.25, 0.08, 0.5]} radius={0.02} material={M.dark} position={[x, 1.18, z * 1.02]} />
          </group>
        )),
      )}
      {/* outriggers down on pads */}
      {[-3.6, 2.2].map((x) =>
        [-1, 1].map((sd) => (
          <group key={x + '_' + sd}>
            <RBox size={[0.3, 0.3, 1.6]} radius={0.04} material={M.paint} position={[x, 1.1, sd * (1.25 + 0.75 * Math.min(1, outrig * 2))]} />
            <group position={[0, (1 - Math.max(0, outrig * 2 - 1)) * 0.75, sd * (1.95 + 0.75 * Math.min(1, outrig * 2))]}>
              <RBox size={[0.2, 1.0, 0.2]} radius={0.03} material={M.steel} position={[x, 0.55, 0]} />
              <RBox size={[0.7, 0.1, 0.7]} radius={0.03} material={M.dark} position={[x, 0.05, 0]} />
            </group>
          </group>
        )),
      )}
      {/* black and yellow warning stripes on the back */}
      <mesh position={[-4.91, 1.2, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[2.4, 1.0]} />
        <meshStandardMaterial map={tex('hazard', 256, 128, (c, w, h) => { c.fillStyle = yellow; c.fillRect(0, 0, w, h); c.fillStyle = '#1A1A1A'; for (let x = -h; x < w; x += 48) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 24, h); c.lineTo(x + 24 + h, 0); c.lineTo(x + h, 0); c.fill(); } })} />
      </mesh>
      {/* superstructure: turntable, housing, counterweight, operator cab, boom */}
      <group position={[-1.6, 1.7, 0]} rotation={[0, slew, 0]}>
        <mesh material={M.dark}>
          <cylinderGeometry args={[1.05, 1.15, 0.4, 28]} />
        </mesh>
        <RBox size={[2.6, 1.2, 2.2]} radius={0.15} material={M.paint} position={[-0.6, 0.8, 0]} />
        <RBox size={[0.9, 1.1, 2.1]} radius={0.08} material={M.dark} position={[-2.1, 0.85, 0]} />
        <RBox size={[1.3, 1.3, 0.9]} radius={0.12} material={M.paint} position={[0.5, 1.0, 1.05]} />
        <RBox size={[0.06, 0.8, 0.7]} radius={0.02} material={M.glass} position={[1.16, 1.15, 1.05]} />
        <RBox size={[1.0, 0.7, 0.05]} radius={0.02} material={M.glass} position={[0.5, 1.15, 1.51]} />
        <group position={[P[0], P[1], 0]} rotation={[0, 0, a]}>
          <RBox size={[7.4, 0.95, 0.85]} radius={0.08} material={M.paint} position={[3.5, 0, 0]} />
          <RBox size={[6.2, 0.75, 0.68]} radius={0.06} material={M.paint} position={[8.6, 0.04, 0]} />
          <RBox size={[4.4, 0.58, 0.52]} radius={0.05} material={M.paint} position={[12.6, 0.06, 0]} />
          {[7.15, 11.6].map((x) => (
            <RBox key={x} size={[0.25, 0.84, 0.76]} radius={0.04} material={M.dark} position={[x, 0.03, 0]} />
          ))}
          <RBox size={[0.9, 0.7, 0.58]} radius={0.08} material={M.red} position={[14.85, 0, 0]} />
          <mesh position={[15.1, -0.1, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.dark}>
            <cylinderGeometry args={[0.32, 0.32, 0.3, 20]} />
          </mesh>
          {[-1, 1].map((sd) => (
            <mesh key={sd} position={[3.2, 0, sd * 0.43]} rotation={[0, sd > 0 ? 0 : Math.PI, 0]}>
              <planeGeometry args={[2.0, 0.42]} />
              <meshBasicMaterial map={signTex('KRAN 40 t', '#E8B42A', '#1A1A1A', 512, 112, 80)} />
            </mesh>
          ))}
        </group>
        <Rod a={[1.9, 0.35, 0]} b={[ramB[0], ramB[1], 0]} r={0.2} mat={M.paint} rodMat={M.steel} />
        {/* twin cable, hook block and hook */}
        <group position={[tip[0], tip[1] - cable, 0]}>
          {[-0.07, 0.07].map((z) => (
            <mesh key={z} position={[0, cable / 2, z]}>
              <cylinderGeometry args={[0.025, 0.025, cable, 6]} />
              <meshStandardMaterial color="#1A1A1A" metalness={0.6} roughness={0.4} />
            </mesh>
          ))}
          <RBox size={[0.45, 0.75, 0.5]} radius={0.08} material={M.red} position={[0, -0.35, 0]} />
          <mesh position={[0, -0.82, 0]} material={M.steel}>
            <cylinderGeometry args={[0.05, 0.05, 0.25, 10]} />
          </mesh>
          <mesh position={[0, -1.15, 0]} rotation={[0, 0, 2.0]} material={M.steel}>
            <torusGeometry args={[0.22, 0.06, 10, 24, Math.PI * 1.4]} />
          </mesh>
          <group position={[0, -1.15, 0]}>{load}</group>
        </group>
      </group>
    </group>
  );
};
// a flatbed truck with a load of cut beams and rails
const FB = {};
const fbMats = () =>
  FB.paint ||
  Object.assign(FB, {
    paint: new THREE.MeshPhysicalMaterial({color: '#2F64B5', map: mudTex(), roughness: 0.45, clearcoat: 0.5}),
    glass: new THREE.MeshStandardMaterial({color: '#2A3A48', roughness: 0.1}),
    wood: new THREE.MeshStandardMaterial({map: woodTex([4, 1]), roughness: 0.9}),
    chassis: new THREE.MeshStandardMaterial({color: '#2A2A2E', roughness: 0.7}),
  }).paint;
// layers: how many beam layers lie on the bed (loaded = 3). drop: 0..1 progress of the next layer falling onto it.
// sink: how far the body has settled on its springs (m)
export const Flatbed = ({position, rot = 0, loaded = true, layers = null, drop = 0, sink = 0}) => {
  fbMats();
  const rust = steelMat(5.8);
  const L = layers == null ? (loaded ? 3 : 0) : layers;
  const layer = (k, dy = 0) => (
    <group key={k} position={[0, dy, 0]}>
      {[-0.7, 0, 0.7].map((z, j) => (
        <mesh key={j} position={[-0.8 + (k % 2) * 0.2, 1.5 + k * 0.38, z]} rotation={[0, (k + j) % 2 ? 0.04 : -0.03, 0]} material={rust} castShadow>
          <boxGeometry args={[5.8, 0.34, 0.3]} />
        </mesh>
      ))}
    </group>
  );
  return (
    <group position={position} rotation={[0, rot, 0]}>
      <group position={[0, -sink, 0]}>
        <RBox size={[2.2, 2.0, 2.4]} radius={0.25} material={FB.paint} position={[3.4, 1.9, 0]} />
        <RBox size={[0.08, 0.9, 2.1]} radius={0.03} material={FB.glass} position={[4.52, 2.3, 0]} />
        <RBox size={[6.4, 0.3, 2.5]} radius={0.05} material={FB.wood} position={[-0.8, 1.15, 0]} />
        <RBox size={[8, 0.5, 2.0]} radius={0.06} material={FB.chassis} position={[0, 0.8, 0]} />
        {Array.from({length: Math.min(3, Math.floor(L))}).map((_, k) => layer(k))}
        {L < 3 && drop > 0 && layer(Math.floor(L), 4.2 * (1 - drop * drop))}
        {/* a "10 t" weight sticker on the cab door */}
        <mesh position={[3.4, 1.7, 1.21]}>
          <planeGeometry args={[0.6, 0.4]} />
          <meshBasicMaterial map={signTex('10 t', '#F4F1E8', '#1A1A1A', 256, 160, 110)} />
        </mesh>
      </group>
      {[-3, -1.6, 3.2].map((x) => [-1.1, 1.1].map((z) => <Wheel key={x + '_' + z} p={[x, 0.55, z]} />))}
    </group>
  );
};
export const GasBottles = ({position}) => (
  <group position={position}>
    {[['#C8323A', -0.25], ['#2F64B5', 0.25]].map(([col, z]) => (
      <group key={z} position={[0, 0, z]}>
        <mesh position={[0, 0.7, 0]} castShadow>
          <cylinderGeometry args={[0.2, 0.2, 1.3, 16]} />
          <meshPhysicalMaterial color={col} roughness={0.45} clearcoat={0.4} />
        </mesh>
        <mesh position={[0, 1.42, 0]}>
          <cylinderGeometry args={[0.07, 0.12, 0.16, 12]} />
          <meshStandardMaterial color="#B88A3A" metalness={0.8} roughness={0.3} />
        </mesh>
      </group>
    ))}
    <RBox size={[0.6, 0.06, 0.9]} radius={0.02} material={new THREE.MeshStandardMaterial({color: '#3A3A3E', roughness: 0.6})} position={[0, 0.08, 0]} />
  </group>
);
export const Cone = ({position}) => (
  <group position={position}>
    <mesh position={[0, 0.38, 0]} castShadow>
      <coneGeometry args={[0.24, 0.72, 16]} />
      <meshPhysicalMaterial color="#F06A1E" roughness={0.5} clearcoat={0.3} />
    </mesh>
    <mesh position={[0, 0.42, 0]}>
      <cylinderGeometry args={[0.15, 0.18, 0.14, 16, 1, true]} />
      <meshStandardMaterial color="#F2F2EE" roughness={0.4} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, 0.03, 0]}>
      <boxGeometry args={[0.55, 0.06, 0.55]} />
      <meshStandardMaterial color="#2A2A2E" roughness={0.9} />
    </mesh>
  </group>
);
const PortaLoo = ({position, rot = 0}) => (
  <group position={position} rotation={[0, rot, 0]}>
    <RBox size={[1.2, 2.3, 1.2]} radius={0.1} material={new THREE.MeshPhysicalMaterial({color: '#2F64B5', roughness: 0.5, clearcoat: 0.3})} position={[0, 1.15, 0]} />
    <RBox size={[1.3, 0.12, 1.3]} radius={0.05} material={new THREE.MeshStandardMaterial({color: '#E8E4DA', roughness: 0.6})} position={[0, 2.36, 0]} />
    <mesh position={[0, 1.6, 0.61]}>
      <planeGeometry args={[0.36, 0.16]} />
      <meshBasicMaterial color="#C8323A" />
    </mesh>
  </group>
);
const LunchTable = ({position}) => (
  <group position={position}>
    <RBox size={[1.4, 0.06, 0.8]} radius={0.02} material={new THREE.MeshStandardMaterial({color: '#E8E4DA', roughness: 0.6})} position={[0, 0.75, 0]} />
    {[[-0.6, -0.3], [0.6, -0.3], [-0.6, 0.3], [0.6, 0.3]].map(([x, z], i) => (
      <mesh key={i} position={[x, 0.37, z]}>
        <cylinderGeometry args={[0.025, 0.025, 0.74, 8]} />
        <meshStandardMaterial color="#8A8E94" metalness={0.7} roughness={0.4} />
      </mesh>
    ))}
    <mesh position={[-0.3, 0.95, 0]} castShadow>
      <cylinderGeometry args={[0.08, 0.08, 0.36, 16]} />
      <meshStandardMaterial color="#2F7A4A" metalness={0.5} roughness={0.35} />
    </mesh>
    <RBox size={[0.3, 0.08, 0.2]} radius={0.03} material={new THREE.MeshStandardMaterial({color: '#E0B870', roughness: 0.8})} position={[0.25, 0.83, 0.05]} />
  </group>
);
const WorkLight = ({position}) => (
  <group position={position}>
    {[0, 2.1, 4.2].map((a, i) => (
      <mesh key={i} position={[Math.cos(a) * 0.35, 1.1, Math.sin(a) * 0.35]} rotation={[Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3]}>
        <cylinderGeometry args={[0.03, 0.03, 2.3, 8]} />
        <meshStandardMaterial color="#2A2A2E" metalness={0.5} roughness={0.5} />
      </mesh>
    ))}
    <RBox size={[0.5, 0.4, 0.25]} radius={0.04} material={new THREE.MeshStandardMaterial({color: yellow, roughness: 0.5})} position={[0, 2.3, 0]} />
  </group>
);
// the "line out of service" sign (made-up Czech text)
const LineSign = ({position, rot = 0}) => (
  <group position={position} rotation={[0, rot, 0]}>
    <mesh position={[0, 0.9, 0]}>
      <cylinderGeometry args={[0.05, 0.05, 1.8, 8]} />
      <meshStandardMaterial color="#6E6A60" metalness={0.5} roughness={0.6} />
    </mesh>
    <mesh position={[0, 1.7, 0.06]}>
      <planeGeometry args={[1.2, 0.6]} />
      <meshStandardMaterial map={signTex('TRAŤ MIMO PROVOZ', '#F4F1E8', '#C8323A', 1024, 512, 120)} roughness={0.8} />
    </mesh>
  </group>
);
// ---------- the whole set ----------
const onSite = (x, z) => x > -36 && x < -12 && z > -10 && z < 6;
const onRoad = (x, z) => x < -12 && z > 5.5 && z < 12.5;
const inWater = (x) => Math.abs(x) < 3.9;
const atAbut = (x, z) => Math.abs(Math.abs(x) - 13.6) < 1.6 && Math.abs(z) < 3;
const hardware = (missing) => [
  ...sleepers(-140, -12.5).filter((x) => x > -60),
  ...Array.from({length: BAYS}).flatMap((_, i) => (missing.includes(i) ? [] : sleepers(X0 + i * BAY, X0 + (i + 1) * BAY))),
  ...sleepers(12.5, 140).filter((x) => x < 40),
];
export const FIELDS = [
  {cx: -40, cz: -72, w: 40, d: 24, rot: 0.3},
  {cx: 18, cz: -112, w: 50, d: 28, rot: -0.2},
  {cx: -100, cz: -52, w: 36, d: 22, rot: 0.6},
  {cx: 92, cz: -122, w: 44, d: 26, rot: 0.1},
  {cx: -150, cz: -170, w: 70, d: 40, rot: 0.4},
  {cx: 60, cz: -210, w: 80, d: 44, rot: -0.3},
  {cx: -60, cz: 70, w: 40, d: 26, rot: -0.4},
];
const nearField = (x, z) => FIELDS.some((f) => inField(f, x, z, 3));
const village = (x, z) => (x > 34 && x < 76 && z < -50 && z > -90) || (x > -90 && x < -55 && z < -80 && z > -112);
// grass gathers along edges (track sides, river banks, road verges, the site) and is sparse in between
const grassKeep = (x, z) => {
  const ax = Math.abs(x), az = Math.abs(z);
  const edge = (x < -12.4 && az > 1.9 && az < 4.5) || (ax > 3.9 && ax < 7.5) || (x < -12 && ((z > 4.6 && z < 6.2) || (z > 11.8 && z < 13.4))) || (x > -38 && x < -10 && z > -11 && z < 5);
  return edge ? hash(x, z) < 0.7 : hash(x, z) < 0.1;
};
export const BridgeValley = ({children = null, missing = [], crane = {}, police = {position: [-48, 0, 9], rot: 0.1}, sparks = null, site = true, showCrane = true, flatbeds = null}) => (
  <group>
    <Sky />
    {/* blue aerial haze: the village softens, the far ridge goes blue */}
    <SceneFog color="#B4C8DC" near={100} far={1150} />
    <hemisphereLight args={['#A8C8EC', '#6E6040', 0.95]} />
    {/* low warm sun from behind the main cameras: strong shadows, warm light against cool shade */}
    <directionalLight position={[170, 120, 140]} intensity={3.2} color="#FFDDB0" castShadow shadow-mapSize={[4096, 4096]} shadow-camera-left={-130} shadow-camera-right={130} shadow-camera-top={130} shadow-camera-bottom={-130} shadow-camera-near={1} shadow-camera-far={700} shadow-bias={-0.0003} shadow-normalBias={0.04} />
    <ToonCtx.Provider value={false}>
      <LitWorld wear={false}>
        <group scale={S}>
          <Terrain />
          <River />
          <Track x0={-140} x1={-12.5} />
          <Track x0={12.5} x1={140} />
          <Bridge missing={missing} />
          {/* dirt access road on the left bank */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-70, 0.04, 9]} receiveShadow>
            <planeGeometry args={[110, 6]} />
            <meshStandardMaterial map={dirtTex([18, 1])} roughness={1} />
          </mesh>
          <Village />
          {/* the work site on the left bank */}
          {showCrane && <CraneTruck position={[-19, 0, -6.4]} rot={0} {...crane} />}
          {(flatbeds || (site ? [{position: [-30, 0, -6]}, {position: [-38, 0, 8.6], rot: Math.PI, loaded: false}] : [])).map((fb, i) => (
            <Flatbed key={i} {...fb} />
          ))}
          {site && (
            <group>
              <GasBottles position={[-14.6, 0.3, -2.4]} />
              {[[-15.5, 2.4], [-17, 2.6], [-18.5, 2.4], [-12, 3.2]].map(([x, z], i) => <Cone key={i} position={[x, 0.3, z]} />)}
              <PortaLoo position={[-27, 0, 4.2]} rot={0.3} />
              <LunchTable position={[-24.2, 0, -3.2]} />
              <WorkLight position={[-12.9, 0.3, -3.1]} />
            </group>
          )}
          <LineSign position={[-21, 0.3, -2.4]} rot={0.15} />
          {police && <PoliceCar {...police} />}
        </group>
      </LitWorld>
    </ToonCtx.Provider>
    {/* vegetation and close detail: own materials, kept out of LitWorld */}
    <group scale={S}>
      <PineForest n={1300} area={[-150, 150, -150, -12]} height={hT} seed={4} avoid={(x, z) => Math.abs(x) < 9 || village(x, z) || nearField(x, z) || Math.hypot(x, z) > 150 || fbm(x, z) < -0.1} />
      <PineForest n={1000} area={[-150, 150, 14, 150]} height={hT} seed={9} avoid={(x, z) => Math.abs(x) < 8 || nearField(x, z) || Math.hypot(x, z) > 150 || fbm(x, z) < -0.1} />
      <PineForest n={3000} area={[-330, 330, -330, 330]} ring={[150, 330]} height={hT} seed={13} size={[8, 15]} shadows={false} avoid={(x, z) => Math.abs(x) < 7 || nearField(x, z) || fbm(x * 0.6, z * 0.6) < -0.35} />
      {/* spring birches: along forest edges, in the clearings, and down by the river */}
      <BirchForest n={700} area={[-150, 150, -150, 150]} height={hT} seed={31} avoid={(x, z) => Math.abs(x) < 8 || Math.abs(z) < 12 || village(x, z) || nearField(x, z) || Math.hypot(x, z) > 160 || fbm(x, z) > -0.02 || fbm(x, z) < -0.45} />
      <BirchForest n={40} area={[-40, 40, -40, 22]} height={hT} seed={32} size={[5, 8]} avoid={(x, z) => Math.abs(x) < 5 || Math.abs(x) > 11 || Math.abs(z) < 7} />
      <BirchForest n={700} area={[-330, 330, -330, 330]} ring={[150, 330]} height={hT} seed={33} size={[7, 12]} avoid={(x, z) => Math.abs(x) < 7 || nearField(x, z) || fbm(x * 0.6, z * 0.6) > -0.2 || fbm(x * 0.6, z * 0.6) < -0.5} />
      {FIELDS.map((f, i) => (
        <Field key={i} f={f} height={hT} />
      ))}
      <Shrubs n={340} area={[-45, 45, -32, 32]} height={hT} seed={21} avoid={(x, z) => Math.abs(z) < 2.4 || onRoad(x, z) || onSite(x, z) || inWater(x) || atAbut(x, z)} />
      <GrassTufts n={4200} area={[-60, 25, -22, 22]} height={hT} seed={22} avoid={(x, z) => !grassKeep(x, z) || inWater(x) || (Math.abs(z) < 1.9 && Math.abs(x) > 12.4) || onRoad(x, z) || (x > -24.5 && x < -13.5 && z > -9.4 && z < -3.4) || (x > -35 && x < -25 && z > -7.5 && z < -4.5)} />
      {/* reeds along both river banks */}
      <GrassTufts kind="reed" n={500} area={[-7, 7, -80, 80]} height={(x, z) => Math.max(hT(x, z), WATER_Y)} seed={24} size={[0.7, 1.3]} avoid={(x) => Math.abs(x) < 3.6 || Math.abs(x) > 5.2} />
      {/* weeds between the sleepers: the line has been dead for years */}
      <GrassTufts n={320} area={[-60, -12.6, -1.5, 1.5]} height={() => 0.3} seed={23} size={[0.14, 0.32]} />
      {/* dense pebbles where cameras come close (the track dolly, the work site), lighter in between */}
      <Ballast x0={-66} x1={-40} density={230} />
      <Ballast x0={-40} x1={-27} density={90} seed={15} />
      <Ballast x0={-27} x1={-12.5} density={230} seed={16} />
      <Ballast x0={12.5} x1={40} seed={14} density={60} />
      <TrackHardware xs={hardware(missing)} />
      {sparks && <Sparks {...sparks} />}
    </group>
    {children}
  </group>
);

// ---------- approval stills ----------
export const Gate = () => {
  const [h] = useState(() => delayRender('bridge set'));
  const n = useRef(0);
  useFrame(() => {
    n.current += 1;
    if (n.current === 8) continueRender(h);
  });
  return null;
};
const Cam = ({pos, tgt, fov}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    if (pos[1] < hT(pos[0], pos[2]) + 1.2) throw new Error(`camera inside terrain at ${pos} (ground ${hT(pos[0], pos[2]).toFixed(1)} m)`);
    camera.position.set(...pos.map((v) => v * S));
    camera.fov = fov;
    camera.near = 0.5;
    camera.far = 1200;
    camera.lookAt(...tgt.map((v) => v * S));
    camera.updateProjectionMatrix();
  });
  return null;
};
export const Expo = ({v}) => {
  const {gl} = useThree();
  useLayoutEffect(() => {
    gl.toneMappingExposure = v;
  });
  return null;
};
const VIEWS = {
  // shot 1: on the bridge deck, low and close: the torch man cutting, the foreman grinning, the police car behind
  medium: {pos: [-5.7, 1.45, -0.1], tgt: [-11, 1.5, 0.53], fov: 56, focus: 8.6, range: 5, bokeh: 3},
  // across the valley: bridge, river, crane, trucks, hills, the far ridge
  wide: {pos: [12, 30, 38], tgt: [-6, 15, -6], fov: 54},
};
const CUT = [-10, 1.0, 1.52];
export const hook = (
  // a cut bay hanging on the hook (metres, already inside the set's scale)
  <group rotation={[0, 0.2, 0.05]}>
    <TrussBayLoad />
  </group>
);
function TrussBayLoad() {
  // the cut bay hangs from its top chord: shift bay 0 so its top centre sits under the hook, on four chains
  return (
    <group position={[-(X0 + BAY / 2), -TOP - 0.3, 0]}>
      <TrussBay i={0} end marks={false} />
      {[[-1.25, -1.7], [-1.25, 1.7], [1.25, -1.7], [1.25, 1.7]].map(([x, z], k) => (
        <Bar key={k} a={[X0 + BAY / 2, TOP + 0.3, 0]} b={[X0 + BAY / 2 + x, TOP, z]} r={0.025} />
      ))}
    </group>
  );
}
export const SetBridge = ({view = 'medium', expo = 0.9}) => {
  const V = VIEWS[view];
  // the torch man stands so his 3D torch flame meets the cut on the side-truss post (sparks start at the flame)
  const tPose = {expr: 'angry', armL: [20, 30], armR: [55, -40], propR: {kind: 'torch', ang: 35}, reachR: 0.38};
  const tRot = 0.75;
  const tip = propTip(INK_BRIDGE.torchman, tPose);
  const tPos = [CUT[0] - (tip[0] * Math.cos(tRot) + tip[2] * Math.sin(tRot)), 0.36, CUT[2] - (-tip[0] * Math.sin(tRot) + tip[2] * Math.cos(tRot))];
  const cast = [
    ['torchman', tPos, tPose, tRot],
    ['foreman', [-8.8, 0.36, 0.2], {expr: 'happy', armL: [28, 40], armR: [40, -70], propR: {kind: 'clipboard', ang: -8}}, faceTo([-8.8, 0, 0.2], V.pos, -0.25)],
    ['lifter', [-15.8, 0.3, 1.4], {armL: [22, 30], armR: [22, 30]}, faceTo([-15.8, 0, 1.4], V.pos, 0.3)],
  ];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ThreeCanvas width={1080} height={1920} shadows gl={{antialias: true, preserveDrawingBuffer: true}} dpr={1.5}>
        <Gate />
        <Cam {...V} />
        <Expo v={expo} />
        <EnvLight intensity={0.3} />
        <BridgeValley missing={[0]} crane={{boomDeg: 34, slew: -0.15, cable: 4, load: hook}} police={{position: [-30.5, 0, -3.3], rot: 0.05, lights: 1}} sparks={{at: [CUT[0], tPos[1] + tip[1], CUT[2]], dir: [0.4, -1, -0.5]}}>
          {cast.map(([k, p, pose, rot]) => (
            <InkPerson3D key={k} spec={INK_BRIDGE[k]} pose={pose} position={p.map((v) => v * S)} rotY={rot} scale={S} />
          ))}
        </BridgeValley>
        <EffectComposer multisampling={0}>
          <N8AO aoRadius={1.1} intensity={3} distanceFalloff={0.6} halfRes quality="high" color="#2A1C18" />
          {V.focus ? <DepthOfField worldFocusDistance={V.focus} worldFocusRange={V.range} bokehScale={V.bokeh} /> : <></>}
          <Bloom intensity={0.6} luminanceThreshold={0.9} luminanceSmoothing={0.15} mipmapBlur />
          <HueSaturation saturation={0.12} />
          <BrightnessContrast brightness={-0.02} contrast={0.04} />
          <Knee />
          <Vignette offset={0.3} darkness={0.4} />
        </EffectComposer>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
