// @ts-nocheck
// Episode 1 (Nvidia) sets, built in 3D in code. One composition, one prop: which set.
import * as THREE from 'three';
import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Part, Toon3D, canvasTex} from './toon3d';
import {CamRig, LOOKS3, useFontsReady} from './Keynote3D';
import {Post, Lamp, woodTex, cityTex, docTex, useImageTex} from './Sets3D';
import {C, OSWALD, Tag} from '../kit';

// ---------------- shared helpers ----------------
const hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const signTex = (text, o = {}) =>
  canvasTex(o.w || 1024, o.h || 256, (ctx, w, h) => {
    ctx.fillStyle = o.bg || '#111';
    ctx.fillRect(0, 0, w, h);
    if (o.border) {
      ctx.strokeStyle = o.border;
      ctx.lineWidth = o.bw || 14;
      ctx.strokeRect(12, 12, w - 24, h - 24);
    }
    ctx.fillStyle = o.fg || '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const lines = Array.isArray(text) ? text : [text];
    const size = o.size || 150;
    ctx.font = `${o.weight || 700} ${size}px ${o.font || OSWALD}`;
    if (o.ls) ctx.letterSpacing = o.ls;
    lines.forEach((t, i) => ctx.fillText(t, w / 2, h / 2 + (i - (lines.length - 1) / 2) * size * 1.12));
  });

const skyTex = (stops, stars = 0, draw = null) =>
  canvasTex(2048, 1024, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    stops.forEach(([o, c]) => g.addColorStop(o, c));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < stars; i++) {
      ctx.globalAlpha = 0.3 + hash(i) * 0.7;
      ctx.beginPath();
      ctx.arc(hash(i + 1) * w, hash(i + 2) * h * 0.6, 1 + hash(i + 3) * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (draw) draw(ctx, w, h);
  });

const winTex = (seed = 1, base = '#141B26', lit = ['#FFC870', '#9FE3FF'], cols = 6, rows = 18) =>
  canvasTex(256, 768, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    const cw = w / cols;
    const rh = h / rows;
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const k = hash(seed * 97 + r * 13 + c);
        ctx.fillStyle = k < 0.45 ? lit[Math.floor(hash(k * 50) * lit.length)] : 'rgba(255,255,255,0.06)';
        ctx.fillRect(c * cw + cw * 0.18, r * rh + rh * 0.2, cw * 0.64, rh * 0.6);
      }
  });

const Backdrop = ({tex, w = 90, h = 38, pos = [0, 12, -34]}) => (
  <mesh position={pos}>
    <planeGeometry args={[w, h]} />
    <meshBasicMaterial map={tex} toneMapped={false} />
  </mesh>
);

const Ground = ({color = '#333', rough = 0.85, metal = 0, size = [120, 80], y = 0, map = null}) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]} receiveShadow>
    <planeGeometry args={size} />
    <meshStandardMaterial color={color} roughness={rough} metalness={metal} map={map} />
  </mesh>
);

const Glow = ({geo, color, ...rest}) => (
  <mesh geometry={geo} {...rest}>
    <meshBasicMaterial color={color} toneMapped={false} />
  </mesh>
);

const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);

// generic people for crowds (no real person is drawn from these)
const PEOPLE = [
  {skin: 'light', outfit: 'blazer', coat: '#2F5FA8', lapel: '#264E8A', shirt: '#F3EEE2', hair: 'sides', hairColor: '#3B2A20'},
  {skin: 'tan', outfit: 'suit', coat: '#3A3F46', lapel: '#2E3238', shirt: '#F4F1EA', tie: '#2F6DB3', hair: 'curly', hairColor: '#2A1D14', hairHi: '#3A2A1E'},
  {skin: 'brown', outfit: 'blazer', coat: '#2E7D5B', lapel: '#256449', shirt: '#F3EEE2', hair: 'jensen', hairColor: '#2A2420', hairHi: 'rgba(255,255,255,0.18)'},
  {skin: 'warm', outfit: 'blazer', coat: '#7A3B8C', lapel: '#63306F', shirt: '#F3EEE2', hair: 'bob', hairColor: '#1E1A18', hairHi: 'rgba(255,255,255,0.25)'},
  {skin: 'dark', outfit: 'suit', coat: '#2B3E5C', lapel: '#22324B', shirt: '#F4F1EA', tie: '#C9A24A', hair: 'none', hat: 'cap', hatColor: '#1F4E8C'},
  {skin: 'light', outfit: 'sweater', coat: '#C4623F', collar: '#F4F1EA', hair: 'bob', hairColor: '#C98A3A', hairHi: 'rgba(255,240,200,0.5)'},
  {skin: 'tan', outfit: 'blazer', coat: '#1F6F9A', lapel: '#195A7D', shirt: '#F3EEE2', hair: 'curly', hairColor: '#4A3424', hairHi: '#5E4430'},
  {skin: 'warm', outfit: 'suit', coat: '#4A4F57', lapel: '#3A3F46', shirt: '#F4F1EA', tie: '#B8322A', hair: 'sides', hairColor: '#D8D8D2', glasses: true, wrinkles: true},
];

const MINERS = [
  {skin: 'tan', outfit: 'sweater', coat: '#3E5C8A', collar: '#D9CBA8', hair: 'none', hat: 'hardhat', hatColor: '#F2B630'},
  {skin: 'light', outfit: 'sweater', coat: '#8A4B2E', collar: '#E9DCC0', hair: 'none', hat: 'cowboy', hatColor: '#6B4A2E'},
  {skin: 'brown', outfit: 'sweater', coat: '#4F6B3A', collar: '#E9DCC0', hair: 'none', hat: 'hardhat', hatColor: '#E8E2D2'},
  {skin: 'warm', outfit: 'sweater', coat: '#9C2F2F', collar: '#E9DCC0', hair: 'none', hat: 'cowboy', hatColor: '#3A2A1C'},
  {skin: 'dark', outfit: 'sweater', coat: '#2F4B63', collar: '#E9DCC0', hair: 'none', hat: 'hardhat', hatColor: '#F2B630'},
];

const OfficeChair = ({position, rotation = [0, 0, 0], color = '#1C1C20', scale = 1}) => {
  const g = useMemo(
    () => ({seat: B(1.3, 0.22, 1.2), back: B(1.25, 1.5, 0.2), pole: new THREE.CylinderGeometry(0.07, 0.07, 0.75, 12), leg: B(0.75, 0.07, 0.12), wheel: new THREE.SphereGeometry(0.09, 12, 8)}),
    []
  );
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <Part geo={g.seat} color={color} rough={0.5} line={0.02} position={[0, 1.0, 0]} />
      <Part geo={g.back} color={color} rough={0.5} line={0.02} position={[0, 1.85, -0.55]} rotation={[-0.12, 0, 0]} />
      <mesh geometry={g.pole} position={[0, 0.55, 0]}>
        <meshStandardMaterial color="#6B7078" metalness={0.6} roughness={0.3} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <group key={i} rotation={[0, (i * Math.PI * 2) / 5, 0]}>
          <mesh geometry={g.leg} position={[0.37, 0.16, 0]}>
            <meshStandardMaterial color="#2A2C30" />
          </mesh>
          <mesh geometry={g.wheel} position={[0.72, 0.09, 0]}>
            <meshStandardMaterial color="#111" />
          </mesh>
        </group>
      ))}
    </group>
  );
};

const Desk = ({position, w = 4.2, d = 2, color = '#5E3D28', rotation = [0, 0, 0]}) => {
  const tex = useMemo(() => woodTex(color), [color]);
  const g = useMemo(() => ({top: B(w, 0.14, d), side: B(0.14, 1.3, d * 0.9), front: B(w * 0.96, 1.0, 0.1)}), [w, d]);
  return (
    <group position={position} rotation={rotation}>
      <Part geo={g.top} color="#ffffff" map={tex} rough={0.3} line={0.025} position={[0, 1.36, 0]} />
      <Part geo={g.side} color="#3D271A" rough={0.6} line={0.02} position={[-w / 2 + 0.2, 0.65, 0]} />
      <Part geo={g.side} color="#3D271A" rough={0.6} line={0.02} position={[w / 2 - 0.2, 0.65, 0]} />
      <Part geo={g.front} color="#4A3020" rough={0.6} line={0.02} position={[0, 0.82, d * 0.42]} />
    </group>
  );
};

const CardBox = ({position, rotation = [0, 0, 0], s = 0.9, tex}) => {
  const geo = useMemo(() => B(s, s * 0.8, s), [s]);
  return <Part geo={geo} color="#ffffff" map={tex} rough={0.85} line={0.018} position={position} rotation={rotation} />;
};

const boxTex = () =>
  canvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#C89A62';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.fillRect(w / 2 - 40, 0, 80, h);
    ctx.fillStyle = '#1E1A16';
    ctx.font = `700 110px ${OSWALD}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('NVIDIA', w / 2, h / 2);
    ctx.strokeStyle = '#1E1A16';
    ctx.lineWidth = 8;
    ctx.strokeRect(70, 170, w - 140, 170);
  });

const fragileTex = () =>
  canvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#B98C58';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#C0392B';
    ctx.font = `700 96px ${OSWALD}`;
    ctx.textAlign = 'center';
    ctx.fillText('FRAGILE', w / 2, h / 2 + 30);
    ctx.strokeStyle = '#C0392B';
    ctx.lineWidth = 10;
    ctx.strokeRect(50, 160, w - 100, 200);
  });

// ---------------- 1. trading floor (cold open, the bell, the finale) ----------------
const BigGlove = ({position, rotation = [0, 0, 0], s = 1}) => {
  const g = useMemo(() => {
    const palm = new THREE.SphereGeometry(0.5, 32, 20);
    palm.scale(1, 1.1, 0.55);
    return {palm, finger: new THREE.CapsuleGeometry(0.15, 0.36, 6, 14), cuff: new THREE.CylinderGeometry(0.46, 0.4, 0.3, 28)};
  }, []);
  return (
    <group position={position} rotation={rotation} scale={s}>
      <Part geo={g.cuff} color="#F6F4EE" rough={0.6} line={0.03} position={[0, 0, 0]} />
      <Part geo={g.palm} color="#FAFAF7" rough={0.6} line={0.03} position={[0, 0.6, 0]}>
        {[-1, 0, 1].map((k) => (
          <Part key={k} geo={g.finger} color="#FAFAF7" rough={0.6} line={0.025} position={[k * 0.27, 0.62, 0]} rotation={[0.25, 0, -k * 0.16]} />
        ))}
        <Part geo={g.finger} color="#FAFAF7" rough={0.6} line={0.025} position={[0.48, 0.15, 0.1]} rotation={[0, 0, 1.0]} />
      </Part>
    </group>
  );
};

export const TradingFloor = ({f, phase = 'open', chartP = 1, ring = false, lf = 0, drop = '14%'}) => {
  const crash = phase === 'crash';
  const empty = phase === 'empty';
  const t = useMemo(
    () => ({
      wall: canvasTex(2400, 800, (ctx, w, h) => {
        ctx.fillStyle = '#04080C';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(255,255,255,0.05)';
        for (let x = 0; x < w; x += 60) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          ctx.stroke();
        }
        const col = empty ? '#3A4048' : crash ? '#FF3B3B' : '#58E06A';
        ctx.fillStyle = empty ? '#3A4048' : '#F4F6F8';
        ctx.font = `700 300px ${OSWALD}`;
        ctx.textBaseline = 'middle';
        ctx.fillText('NVDA', 120, h * 0.42);
        ctx.fillStyle = col;
        ctx.font = `700 170px ${OSWALD}`;
        ctx.fillText(crash ? (chartP > 0.55 ? '▼ ' + drop : '') : empty ? '' : '▲', 140, h * 0.82);
        ctx.strokeStyle = col;
        ctx.lineWidth = 16;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        const pts = crash
          ? [[1000, 260], [1200, 230], [1380, 270], [1520, 240], [1640, 300], [1720, 560], [1900, 620], [2100, 600], [2300, 680]]
          : [[1000, 620], [1200, 560], [1380, 590], [1520, 470], [1700, 420], [1900, 330], [2100, 300], [2300, 190]];
        if (!empty) {
          const segs = pts.length - 1;
          const upto = Math.max(0, Math.min(1, chartP)) * segs;
          ctx.moveTo(pts[0][0], pts[0][1]);
          for (let i = 1; i <= segs; i++) {
            if (i <= upto) ctx.lineTo(pts[i][0], pts[i][1]);
            else {
              const k = upto - (i - 1);
              if (k > 0) ctx.lineTo(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k);
              break;
            }
          }
          ctx.stroke();
        }
      }),
      band: canvasTex(4096, 128, (ctx, w, h) => {
        ctx.fillStyle = '#05080B';
        ctx.fillRect(0, 0, w, h);
        ctx.font = `700 84px ${OSWALD}`;
        ctx.textBaseline = 'middle';
        const msg = crash ? 'NVDA ▼' + drop + '      ' : empty ? '' : 'NVDA      MARKET OPENS 9:30      ';
        ctx.fillStyle = crash ? '#FF5A5A' : '#7CF08A';
        let x = 20;
        while (x < w && msg) {
          ctx.fillText(msg, x, h / 2);
          x += ctx.measureText(msg).width;
        }
      }),
      sky: skyTex([[0, '#0B1520'], [1, '#18222E']], 0),
    }),
    [crash, empty, Math.round(chartP * 40), drop]
  );
  const g = useMemo(
    () => ({
      wall: new THREE.PlaneGeometry(22, 7.3),
      band: new THREE.CylinderGeometry(11, 11, 0.7, 64, 1, true, Math.PI * 0.7, Math.PI * 0.6),
      post: new THREE.CylinderGeometry(1.25, 1.35, 2.2, 40),
      ring: new THREE.TorusGeometry(1.3, 0.08, 10, 40),
      mon: B(0.75, 0.48, 0.08),
      balcony: B(4.6, 1.3, 1.6),
      bell: new THREE.LatheGeometry([[0.0001, 0.9], [0.22, 0.86], [0.33, 0.66], [0.38, 0.36], [0.46, 0.1], [0.62, -0.02], [0.6, -0.08]].map(([x, y]) => new THREE.Vector2(x, y)), 48),
      lampDisc: new THREE.CylinderGeometry(0.5, 0.5, 0.08, 24),
      beam: B(30, 0.4, 0.5),
      bar: B(1.8, 0.12, 0.12),
      string: new THREE.CylinderGeometry(0.012, 0.012, 3.6, 6),
    }),
    []
  );
  const tgt = useMemo(() => new THREE.Object3D(), []);
  const posts = [[-5.5, -3], [0, -4.5], [5.5, -3]];
  const traders = useMemo(
    () =>
      [[-7.2, 0.6], [-4.4, 1.6], [-2.2, -0.6], [-0.4, 2.3], [1.8, 0.2], [3.6, 2.0], [5.6, 0.4], [7.6, 1.5], [-6.0, -1.4], [6.8, -1.6]].map(([x, z], i) => ({
        x,
        z,
        look: PEOPLE[i % PEOPLE.length],
        expr: crash ? ['shocked', 'worried', 'shocked', 'angry', 'worried', 'shocked', 'worried', 'shocked', 'worried', 'angry'][i] : ['happy', 'focused', 'neutral', 'happy', 'smug', 'focused', 'happy', 'neutral', 'focused', 'happy'][i],
        armL: crash ? ['up', 'chin', 'down', 'up', 'hips', 'up', 'chin', 'down', 'up', 'hips'][i] : ['down', 'hips', 'point', 'down', 'hold', 'down', 'wave', 'down', 'down', 'hips'][i],
        armR: crash ? ['up', 'down', 'chin', 'up', 'down', 'up', 'down', 'chin', 'up', 'down'][i] : ['hold', 'down', 'down', 'present', 'down', 'point', 'down', 'hold', 'down', 'down'][i],
        rot: -x * 0.05 + (hash(i) - 0.5) * 0.4,
      })),
    [crash]
  );
  t.band.wrapS = THREE.RepeatWrapping;
  t.band.repeat.x = -1;
  t.band.offset.x = (lf * 0.0022) % 1;
  const swing = ring ? Math.sin(lf * 0.75) * 0.5 * Math.exp(-lf / 45) : 0;
  const lit = empty ? 0.25 : 1;
  return (
    <group>
      <Backdrop tex={t.sky} pos={[0, 10, -16]} w={60} h={30} />
      <Ground color="#4A5260" rough={0.35} metal={0.1} />
      {/* ceiling beams + lamps */}
      {[-6, -2, 2].map((z) => (
        <Part key={z} geo={g.beam} color="#1A1F26" rough={0.6} line={0} position={[0, 9.4, z]} />
      ))}
      {[-9, -4.5, 0, 4.5, 9].map((x) => [-6, -2, 2].map((z) => <Glow key={`${x}${z}`} geo={g.lampDisc} color={empty ? '#3A3A3A' : '#FFF0D0'} position={[x, 9.15, z]} />))}
      {/* the giant wall screen and the ticker band */}
      <mesh geometry={g.wall} position={[0, 5.6, -9]}>
        <meshBasicMaterial map={t.wall} toneMapped={false} />
      </mesh>
      <mesh geometry={g.band} position={[0, 8.4, 2]}>
        <meshBasicMaterial map={t.band} toneMapped={false} side={THREE.BackSide} />
      </mesh>
      {/* trading posts with monitor rings */}
      {posts.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <Part geo={g.post} color="#3B2A1F" rough={0.4} line={0.03} position={[0, 1.1, 0]} />
          <Part geo={g.ring} color="#C9A24A" rough={0.25} metal={0.8} line={0} position={[0, 2.2, 0]} rotation={[Math.PI / 2, 0, 0]} />
          {Array.from({length: 8}, (_, k) => {
            const a = (k / 8) * Math.PI * 2;
            return <Glow key={k} geo={g.mon} color={empty ? '#1B2128' : crash ? (k % 2 ? '#E04545' : '#7A1F1F') : k % 2 ? '#3FB86B' : '#2A6FB3'} position={[Math.sin(a) * 1.15, 2.75, Math.cos(a) * 1.15]} rotation={[0, a, 0]} />;
          })}
        </group>
      ))}
      {/* the bell balcony */}
      <group position={[-12.4, 4.6, -5.5]}>
        <Part geo={g.balcony} color="#2B3A55" rough={0.5} line={0.03} />
        <group position={[0.6, 1.9, 0]} rotation={[0, 0, swing]}>
          <Part geo={g.bell} color="#C9A24A" rough={0.25} metal={0.85} line={0.02} position={[0, -0.95, 0]} />
          <pointLight position={[0.8, -0.2, 1.4]} color="#FFE2A8" intensity={2.4} decay={2} distance={5} />
        </group>
        {ring &&
          [0, 1, 2].map((k) => {
            const age = lf - k * 9;
            if (age < 0) return null;
            const sc = 1 + age * 0.045;
            return (
              <mesh key={k} position={[0.6, 1.2, 0.2]} scale={[sc, sc, sc]}>
                <torusGeometry args={[0.7, 0.03, 8, 48]} />
                <meshBasicMaterial color="#FFE9A8" transparent opacity={Math.max(0, 0.8 - age * 0.025)} toneMapped={false} />
              </mesh>
            );
          })}
      </group>
      {!empty && traders.map((p, i) => <Toon3D key={i} look={p.look} expr={p.expr} armL={p.armL} armR={p.armR} position={[p.x, 0, p.z]} rotation={[0, p.rot, 0]} t={f + i * 9} />)}
      {empty && (
        <group>
          <OfficeChair position={[0, 0, 1.2]} rotation={[0, 0.35, 0]} />
          <mesh position={[0, 4.6, 1.2]}>
            <coneGeometry args={[2.0, 9.2, 40, 1, true]} />
            <meshBasicMaterial color="#FFF1CF" transparent opacity={0.07} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
          </mesh>
          {/* the hands let go of the strings */}
          <pointLight position={[0, 6.2, 4]} color="#FFF4E0" intensity={2.5} decay={0} distance={0} />
          <BigGlove position={[-1.5, 7.4, 1.2]} rotation={[0, 0, Math.PI - 0.35]} />
          <BigGlove position={[1.5, 7.4, 1.2]} rotation={[0, 0, Math.PI + 0.35]} />
          <group position={[0, 5.4, 1.2]} rotation={[0.2, 0.3, 0.55]}>
            <Part geo={g.bar} color="#8A5A34" rough={0.6} line={0.02} />
            <Part geo={g.bar} color="#8A5A34" rough={0.6} line={0.02} rotation={[0, Math.PI / 2, 0]} />
            {[[-0.85, 0], [0.85, 0], [0, -0.85], [0, 0.85]].map(([x, z], k) => (
              <mesh key={k} geometry={g.string} position={[x, -1.8, z]} rotation={[0.1 * k, 0, 0.12 * (k - 1.5)]}>
                <meshBasicMaterial color="#F2EAD8" toneMapped={false} />
              </mesh>
            ))}
          </group>
        </group>
      )}
      <primitive object={tgt} position={[0, 1.5, empty ? 1.2 : 0]} />
      <hemisphereLight args={['#C4D6EA', '#3A2E24', 0.95 * lit]} />
      <spotLight position={[0, 12, 6]} target={tgt} angle={empty ? 0.22 : 0.75} penumbra={0.7} intensity={empty ? 4 : 2.2} decay={0} color="#FFE8C4" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} />
      <directionalLight position={[0, 6, -10]} color={crash ? '#FF6B6B' : '#7CF08A'} intensity={0.55 * lit} />
      <directionalLight position={[-8, 5, 8]} color="#FFD9A8" intensity={0.9 * lit} />
    </group>
  );
};

// ---------------- 2. the gold-rush shop ----------------
const GoldRush = ({f}) => {
  const t = useMemo(
    () => ({
      sky: skyTex([[0, '#3D8FD6'], [0.55, '#9FD0EE'], [0.8, '#FFD9A0'], [1, '#F2A65A']], 0, (ctx, w, h) => {
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        [[300, 180], [900, 120], [1500, 210], [1800, 90]].forEach(([x, y]) => {
          for (let k = 0; k < 5; k++) {
            ctx.beginPath();
            ctx.arc(x + k * 55, y + (k % 2) * 18, 60, 0, Math.PI * 2);
            ctx.fill();
          }
        });
        ctx.fillStyle = '#C46A3A';
        [[0, 760, 520, 120], [700, 720, 380, 160], [1400, 740, 600, 140]].forEach(([x, y, w2, h2]) => ctx.fillRect(x, y, w2, h2 + 300));
      }),
      sign: signTex('CHIPS', {bg: '#3B2416', fg: '#F2C14E', size: 170, border: '#F2C14E', ls: '18px'}),
      plank: woodTex('#9A6A43'),
      awning: canvasTex(512, 256, (ctx, w, h) => {
        for (let i = 0; i < 8; i++) {
          ctx.fillStyle = i % 2 ? '#F4EFE4' : '#C0392B';
          ctx.fillRect((i * w) / 8, 0, w / 8, h);
        }
      }),
      gpu: signTex('GPU', {bg: '#B98C58', fg: '#2A1D14', size: 120, w: 512, h: 512, border: '#2A1D14'}),
      sand: canvasTex(512, 512, (ctx, w, h) => {
        ctx.fillStyle = '#D8A766';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 900; i++) {
          ctx.fillStyle = hash(i) > 0.5 ? 'rgba(255,240,210,0.25)' : 'rgba(120,70,30,0.15)';
          ctx.fillRect(hash(i + 3) * w, hash(i + 7) * h, 3, 3);
        }
      }),
    }),
    []
  );
  t.sand.wrapS = t.sand.wrapT = THREE.RepeatWrapping;
  t.sand.repeat.set(10, 10);
  const g = useMemo(
    () => ({
      shop: B(7, 4.4, 3.6),
      facade: B(7.6, 6.2, 0.25),
      sign: new THREE.PlaneGeometry(5.2, 1.3),
      counter: B(4.6, 1.5, 0.8),
      awning: B(5.4, 0.12, 1.8),
      post: new THREE.CylinderGeometry(0.1, 0.1, 3.4, 12),
      crate: B(1.1, 0.9, 1.1),
      barrel: new THREE.CylinderGeometry(0.5, 0.45, 1.1, 24),
      cactus: new THREE.CapsuleGeometry(0.35, 2.2, 8, 16),
      arm: new THREE.CapsuleGeometry(0.22, 0.7, 8, 12),
      rock: new THREE.DodecahedronGeometry(0.8, 0),
      sun: new THREE.CircleGeometry(2.4, 40),
    }),
    []
  );
  return (
    <group>
      <Backdrop tex={t.sky} pos={[0, 18, -40]} w={150} h={70} />
      <Ground color="#ffffff" map={t.sand} rough={1} />
      {/* shop */}
      <group position={[3.2, 0, -3.2]}>
        <Part geo={g.shop} color="#ffffff" map={t.plank} rough={0.9} line={0.03} position={[0, 2.2, -1.6]} />
        <Part geo={g.facade} color="#ffffff" map={t.plank} rough={0.9} line={0.03} position={[0, 3.1, 0.25]} />
        <mesh geometry={g.sign} position={[0, 5.3, 0.4]}>
          <meshStandardMaterial map={t.sign} roughness={0.7} />
        </mesh>
        <Part geo={g.awning} color="#ffffff" map={t.awning} rough={0.8} line={0.025} position={[0, 3.9, 1.3]} rotation={[0.22, 0, 0]} />
        {[-2.5, 2.5].map((x) => (
          <Part key={x} geo={g.post} color="#6B4A2E" rough={0.8} line={0.02} position={[x, 1.7, 2.1]} />
        ))}
        <Toon3D look={LOOKS3.jensen} expr="happy" armL="present" armR="hold" position={[0, 0, 1.0]} t={f} />
        <Part geo={g.counter} color="#ffffff" map={t.plank} rough={0.85} line={0.03} position={[0, 0.75, 2.05]} />
        {[[-4.4, 0.45, 1.5], [-4.4, 1.35, 1.5], [-5.4, 0.45, 1.9], [4.3, 0.45, 1.6]].map((p, i) => (
          <Part key={i} geo={g.crate} color="#ffffff" map={t.gpu} rough={0.9} line={0.02} position={p} rotation={[0, hash(i) * 0.5, 0]} />
        ))}
        <Part geo={g.barrel} color="#7A5234" rough={0.8} line={0.02} position={[5.1, 0.55, 2.6]} />
      </group>
      {/* the queue of miners */}
      {MINERS.map((L, i) => (
        <Toon3D key={i} look={L} expr={['happy', 'focused', 'smug', 'happy', 'neutral'][i]} armL={i % 2 ? 'down' : 'hold'} armR={i === 1 ? 'wave' : 'down'} position={[-0.6 - i * 1.7, 0, 1.4 + i * 0.75]} rotation={[0, 0.95, 0]} t={f + i * 13} />
      ))}
      {/* desert dressing */}
      <group position={[-8, 0, -6]}>
        <Part geo={g.cactus} color="#4E8F48" rough={0.8} line={0.03} position={[0, 1.4, 0]} />
        <Part geo={g.arm} color="#4E8F48" rough={0.8} line={0.03} position={[0.55, 1.9, 0]} rotation={[0, 0, -0.6]} />
        <Part geo={g.arm} color="#4E8F48" rough={0.8} line={0.03} position={[-0.5, 1.4, 0]} rotation={[0, 0, 0.7]} />
      </group>
      {[[-11, 0.5, -10], [11, 0.4, -8], [-4, 0.3, -12]].map((p, i) => (
        <Part key={i} geo={g.rock} color="#B0743F" rough={0.95} line={0.03} position={p} scale={1 + hash(i)} />
      ))}
      <mesh geometry={g.sun} position={[-14, 12, -38]}>
        <meshBasicMaterial color="#FFF2C8" toneMapped={false} />
      </mesh>
      <hemisphereLight args={['#BFE0FF', '#C98E52', 0.85]} />
      <directionalLight position={[-10, 9, 6]} color="#FFE6BE" intensity={1.8} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-15} shadow-camera-right={15} shadow-camera-top={15} shadow-camera-bottom={-15} shadow-bias={-0.0004} />
    </group>
  );
};

// ---------------- 3. the Nvidia tower ----------------
const Tower = ({f, queue = false}) => {
  const t = useMemo(
    () => ({
      sky: skyTex([[0, '#0B1030'], [0.6, '#2A2C5E'], [1, '#B4627A']], 160),
      tower: winTex(3, '#0F1A22', ['#BFF58A', '#E8FFE0', '#7CD957'], 8, 30),
      side: winTex(7, '#121826', ['#FFC870', '#9FE3FF'], 5, 16),
      sign: signTex('NVIDIA', {bg: '#0A0F0A', fg: '#8BE35A', size: 190, ls: '20px'}),
      tag: canvasTex(1024, 420, (ctx, w, h) => {
        ctx.fillStyle = '#F6EFDD';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#1E1A16';
        ctx.font = `700 190px ${OSWALD}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('$4 TRILLION+', w / 2 + 40, h / 2);
        ctx.beginPath();
        ctx.arc(70, h / 2, 34, 0, Math.PI * 2);
        ctx.fillStyle = '#B9AE97';
        ctx.fill();
      }),
      plaza: canvasTex(512, 512, (ctx, w, h) => {
        ctx.fillStyle = '#3A3F48';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(255,255,255,0.07)';
        for (let i = 0; i <= 8; i++) {
          ctx.beginPath();
          ctx.moveTo((i * w) / 8, 0);
          ctx.lineTo((i * w) / 8, h);
          ctx.moveTo(0, (i * h) / 8);
          ctx.lineTo(w, (i * h) / 8);
          ctx.stroke();
        }
      }),
    }),
    []
  );
  t.plaza.wrapS = t.plaza.wrapT = THREE.RepeatWrapping;
  t.plaza.repeat.set(12, 12);
  const g = useMemo(
    () => ({tower: B(6, 24, 6), edge: B(0.14, 24, 0.14), sign: new THREE.PlaneGeometry(5.4, 1.4), tag: B(5.2, 2.1, 0.08), string: new THREE.CylinderGeometry(0.03, 0.03, 2.4, 6), bld: B(5, 1, 5), tree: new THREE.SphereGeometry(0.9, 20, 14), trunk: new THREE.CylinderGeometry(0.12, 0.15, 1.2, 10)}),
    []
  );
  const sides = [[-9.5, 11, -10], [10, 14, -12], [-15, 9, -16], [16, 8, -18], [-4, 7, -20]];
  return (
    <group>
      <Backdrop tex={t.sky} pos={[0, 40, -40]} w={220} h={120} />
      <Ground color="#ffffff" map={t.plaza} rough={0.5} />
      <group position={[0, 0, -6]}>
        <mesh geometry={g.tower} position={[0, 12, 0]} castShadow>
          <meshStandardMaterial color="#ffffff" map={t.tower} emissive="#ffffff" emissiveMap={t.tower} emissiveIntensity={0.85} roughness={0.25} metalness={0.3} />
        </mesh>
        {[[-3, -3], [3, -3], [-3, 3], [3, 3]].map(([x, z]) => (
          <Glow key={`${x}${z}`} geo={g.edge} color="#8BE35A" position={[x, 12, z]} />
        ))}
        <mesh geometry={g.sign} position={[0, 23, 3.02]}>
          <meshBasicMaterial map={t.sign} toneMapped={false} />
        </mesh>
      </group>
      {sides.map(([x, h, z], i) => (
        <mesh key={i} geometry={g.bld} position={[x, h / 2, z]} scale={[1, h, 1]}>
          <meshStandardMaterial color="#ffffff" map={t.side} emissive="#ffffff" emissiveMap={t.side} emissiveIntensity={0.5} roughness={0.6} />
        </mesh>
      ))}
      {[-6, -3.4, 3.4, 6].map((x, i) => (
        <group key={i} position={[x, 0, 1.5]}>
          <Part geo={g.trunk} color="#5A3C26" rough={0.8} line={0.02} position={[0, 0.6, 0]} />
          <Part geo={g.tree} color="#3F8F4A" rough={0.8} line={0.03} position={[0, 1.7, 0]} />
        </group>
      ))}
      {queue &&
        Array.from({length: 9}, (_, k) => (
          <Toon3D key={k} look={PEOPLE[k % PEOPLE.length]} expr={['happy', 'focused', 'smug', 'neutral'][k % 4]} armL={k % 3 === 0 ? 'hold' : 'down'} armR="down" position={[Math.sin(k * 1.7) * 0.35, 0, -0.6 + k * 1.35]} rotation={[0, Math.PI + Math.sin(k) * 0.15, 0]} t={f + k * 11} />
        ))}
      <hemisphereLight args={['#6E7BC4', '#20242C', 0.6]} />
      <directionalLight position={[6, 10, 12]} color="#FFD9B0" intensity={0.9} castShadow />
      <pointLight position={[0, 20, 2]} color="#8BE35A" intensity={1.5} decay={0} distance={0} />
    </group>
  );
};

// ---------------- 4. the museum: the locked case ----------------
const Museum = ({f}) => {
  const t = useMemo(
    () => ({
      sign: signTex(['PERMISSION NEEDED', 'TO TAKE THIS ABROAD'], {bg: '#F2EBDD', fg: '#1E1A16', size: 110, w: 1400, h: 520, border: '#9A6B22'}),
      chip: canvasTex(512, 512, (ctx, w, h) => {
        ctx.fillStyle = '#1E6B34';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#7CE07A';
        ctx.lineWidth = 6;
        for (let i = 0; i < 14; i++) {
          ctx.beginPath();
          ctx.moveTo(30 + i * 34, 0);
          ctx.lineTo(30 + i * 34, 90);
          ctx.moveTo(30 + i * 34, h);
          ctx.lineTo(30 + i * 34, h - 90);
          ctx.stroke();
        }
        ctx.fillStyle = '#111417';
        ctx.fillRect(130, 130, 252, 252);
        ctx.strokeStyle = '#C9A24A';
        ctx.lineWidth = 8;
        ctx.strokeRect(130, 130, 252, 252);
        ctx.fillStyle = '#8BE35A';
        ctx.font = `700 64px ${OSWALD}`;
        ctx.textAlign = 'center';
        ctx.fillText('AI', w / 2, h / 2 + 22);
      }),
      wall: canvasTex(512, 512, (ctx, w, h) => {
        ctx.fillStyle = '#2B2633';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(255,255,255,0.04)';
        ctx.lineWidth = 3;
        for (let x = 0; x < w; x += 64) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          ctx.stroke();
        }
      }),
    }),
    []
  );
  t.wall.wrapS = t.wall.wrapT = THREE.RepeatWrapping;
  t.wall.repeat.set(6, 2);
  const g = useMemo(
    () => ({
      ped: B(1.6, 2.2, 1.6),
      cap: B(1.8, 0.14, 1.8),
      glass: B(1.4, 1.2, 1.4),
      post: B(0.05, 1.2, 0.05),
      rail: B(1.42, 0.05, 0.05),
      chip: B(0.7, 0.07, 0.7),
      lockBody: B(0.32, 0.26, 0.12),
      shackle: new THREE.TorusGeometry(0.11, 0.03, 10, 24, Math.PI),
      sign: new THREE.PlaneGeometry(2.6, 0.97),
      signPost: new THREE.CylinderGeometry(0.05, 0.05, 1.6, 12),
      stanchion: new THREE.CylinderGeometry(0.06, 0.08, 1.2, 16),
      knob: new THREE.SphereGeometry(0.1, 16, 12),
      frame: B(2.2, 1.6, 0.12),
      wall: new THREE.PlaneGeometry(30, 10),
    }),
    []
  );
  const rope = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-1.8, 1.1, 1.6), new THREE.Vector3(0, 0.75, 1.9), new THREE.Vector3(1.8, 1.1, 1.6)]), 30, 0.05, 8, false), []);
  const tgt = useMemo(() => new THREE.Object3D(), []);
  return (
    <group>
      <Ground color="#17151B" rough={0.2} metal={0.2} />
      <mesh geometry={g.wall} position={[0, 5, -5]}>
        <meshStandardMaterial map={t.wall} roughness={0.9} />
      </mesh>
      {[-6, 6].map((x, i) => (
        <group key={x} position={[x, 3.6, -4.9]}>
          <Part geo={g.frame} color="#9A7A3A" rough={0.4} metal={0.5} line={0.02} />
          <mesh position={[0, 0, 0.07]}>
            <planeGeometry args={[1.8, 1.2]} />
            <meshStandardMaterial color={i ? '#3E5C78' : '#6E4A3A'} roughness={0.9} />
          </mesh>
        </group>
      ))}
      <Part geo={g.ped} color="#E9E4DA" rough={0.4} line={0.03} position={[0, 1.1, 0]} />
      <Part geo={g.cap} color="#F4F0E8" rough={0.35} line={0.025} position={[0, 2.27, 0]} />
      <group position={[0, 2.94, 0]}>
        <mesh geometry={g.glass}>
          <meshStandardMaterial color="#CFE8F2" transparent opacity={0.16} roughness={0.03} depthWrite={false} />
        </mesh>
        {[[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]].map(([x, z]) => (
          <mesh key={`${x}${z}`} geometry={g.post} position={[x, 0, z]}>
            <meshStandardMaterial color="#C9A24A" metalness={0.8} roughness={0.25} />
          </mesh>
        ))}
        {[-0.6, 0.6].map((y) =>
          [0, 1].map((k) => (
            <group key={`${y}${k}`} rotation={[0, (k * Math.PI) / 2, 0]}>
              <mesh geometry={g.rail} position={[0, y, 0.7]}>
                <meshStandardMaterial color="#C9A24A" metalness={0.8} roughness={0.25} />
              </mesh>
              <mesh geometry={g.rail} position={[0, y, -0.7]}>
                <meshStandardMaterial color="#C9A24A" metalness={0.8} roughness={0.25} />
              </mesh>
            </group>
          ))
        )}
        <mesh geometry={g.chip} rotation={[0.9, 0.35, 0]} position={[0, -0.05, 0]}>
          <meshBasicMaterial map={t.chip} toneMapped={false} />
        </mesh>
        <pointLight color="#8BE35A" intensity={1.6} decay={0} distance={4} />
        <group position={[0, -0.36, 0.74]}>
          <Part geo={g.lockBody} color="#D9A441" rough={0.3} metal={0.7} line={0.01} />
          <Part geo={g.shackle} color="#B9BEC4" rough={0.3} metal={0.8} line={0} position={[0, 0.13, 0]} />
        </group>
      </group>
      <group position={[2.9, 0, 0.6]} rotation={[0, -0.35, 0]}>
        <mesh geometry={g.signPost} position={[0, 0.8, 0]}>
          <meshStandardMaterial color="#C9A24A" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh geometry={g.sign} position={[0, 1.9, 0.03]} rotation={[-0.2, 0, 0]}>
          <meshStandardMaterial map={t.sign} roughness={0.7} />
        </mesh>
      </group>
      {[-1.8, 1.8].map((x) => (
        <group key={x} position={[x, 0.6, 1.6]}>
          <mesh geometry={g.stanchion}>
            <meshStandardMaterial color="#C9A24A" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh geometry={g.knob} position={[0, 0.62, 0]}>
            <meshStandardMaterial color="#C9A24A" metalness={0.8} roughness={0.3} />
          </mesh>
        </group>
      ))}
      <mesh geometry={rope}>
        <meshStandardMaterial color="#8E1F2A" roughness={0.6} />
      </mesh>
      <primitive object={tgt} position={[0, 2.6, 0]} />
      <hemisphereLight args={['#5B6C8F', '#120E14', 0.35]} />
      <spotLight position={[0, 9, 2.5]} target={tgt} angle={0.28} penumbra={0.6} intensity={4.2} decay={0} color="#FFF1D6" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} />
      <directionalLight position={[-6, 4, 6]} color="#8FA8D8" intensity={0.35} />
    </group>
  );
};

// ---------------- 5. the map: California to Singapore, then two paths ----------------
const MW = 16;
const MH = 10;
const LON0 = 90;
const LON1 = 240;
const LAT0 = 50;
const LAT1 = -15;
const mapXZ = (lon, lat) => [-MW / 2 + ((lon - LON0) / (LON1 - LON0)) * MW, -MH / 2 + ((LAT0 - lat) / (LAT0 - LAT1)) * MH];
const LAND = {
  asia: [[90, 50], [135, 50], [135, 43], [130, 41], [127, 38], [126, 36], [122, 31], [121.5, 28], [119.5, 25.5], [117, 23.3], [113, 22.3], [110, 21], [108.5, 21.5], [106.5, 19], [109, 15], [109.2, 12], [107, 10.5], [105, 8.7], [104.6, 10.5], [102.5, 12.5], [100.5, 13.4], [99.3, 10.5], [100.3, 7], [101.3, 4], [103.4, 1.8], [103.9, 1.35], [104.3, 1.6], [103.4, 4], [103.2, 6.4], [101, 6.8], [99.6, 7.8], [98.4, 8.5], [98.6, 14], [97.6, 16.5], [94.4, 16], [94, 19], [92.2, 21], [90, 22]],
  korea: [[125.1, 39.5], [129.4, 38.5], [129.4, 35.5], [126.5, 34.4], [126.2, 36.5]],
  japan: [[130.2, 31.3], [131.6, 33.5], [135.2, 33.6], [137, 34.6], [140.6, 35.5], [141.6, 38.5], [141.8, 41.3], [140, 40.6], [139.6, 38], [136.8, 37.2], [135.5, 35.6], [132, 35.2], [130.4, 33.7]],
  taiwan: [[121.6, 25.3], [122, 24.5], [120.9, 22], [120.1, 23.2]],
  phil: [[120.4, 18.5], [122.3, 18.4], [124.2, 13], [126.5, 7.5], [125.5, 6], [122, 7], [121.3, 10], [120, 14.5]],
  borneo: [[109.6, 1.6], [110.2, -2.6], [114.2, -4], [116.5, -2.5], [117.9, 1], [119.2, 5], [117.2, 7], [115.5, 5.2], [113, 3.2], [110.5, 1.8]],
  sumatra: [[95.3, 5.6], [97.6, 4.6], [100.3, 1.5], [102.5, 0], [104.5, -2.5], [106, -5.8], [104.6, -5.9], [102.2, -4], [100, -1.2], [97.5, 1.5]],
  java: [[105.2, -6], [108.3, -6.3], [112.6, -6.9], [114.6, -7.8], [114.4, -8.7], [110, -8.2], [106.2, -7.4]],
  na: [[233, 50], [240, 50], [240, 32.4], [239.2, 33.7], [238.4, 34.4], [237.9, 36.3], [237.5, 37.8], [236.6, 39.4], [235.9, 40.5], [235.7, 43], [235.9, 46.3], [235.3, 48.4]],
};
const mapTex = () =>
  canvasTex(2400, 1500, (ctx, w, h) => {
    const P = (lon, lat) => [((lon - LON0) / (LON1 - LON0)) * w, ((LAT0 - lat) / (LAT0 - LAT1)) * h];
    const og = ctx.createRadialGradient(w * 0.55, h * 0.5, 100, w * 0.5, h * 0.5, w * 0.8);
    og.addColorStop(0, '#1F4C73');
    og.addColorStop(1, '#0F2A44');
    ctx.fillStyle = og;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.07)';
    ctx.lineWidth = 2;
    for (let lon = 90; lon <= 240; lon += 10) {
      const [x] = P(lon, 0);
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let lat = -10; lat <= 50; lat += 10) {
      const [, y] = P(0 + 90, lat);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    Object.values(LAND).forEach((poly) => {
      ctx.beginPath();
      poly.forEach(([lo, la], i) => {
        const [x, y] = P(lo, la);
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      });
      ctx.closePath();
      ctx.fillStyle = '#E9DCB8';
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#8C7A55';
      ctx.stroke();
    });
    const label = (txt, lon, lat, size = 44, col = '#5A4A30', italic = false) => {
      const [x, y] = P(lon, lat);
      ctx.font = `${italic ? 'italic ' : ''}700 ${size}px ${OSWALD}`;
      ctx.fillStyle = col;
      ctx.textAlign = 'center';
      ctx.letterSpacing = '6px';
      ctx.fillText(txt, x, y);
    };
    label('CHINA', 106, 33, 70);
    label('TAIWAN', 124.5, 23.6, 30);
    label('MALAYSIA', 113.5, 5.4, 34);
    label('INDONESIA', 111, -4.6, 40);
    label('PACIFIC OCEAN', 175, 22, 64, 'rgba(220,235,250,0.45)', true);
    label('CALIFORNIA', 229, 37.5, 40, '#E9DCB8');
  });

const Pin = ({lon, lat, color, h = 0.9}) => {
  const [x, z] = mapXZ(lon, lat);
  const g = useMemo(() => ({stick: new THREE.CylinderGeometry(0.03, 0.03, h, 8), head: new THREE.SphereGeometry(0.17, 20, 14)}), [h]);
  return (
    <group position={[x, 0, z]}>
      <mesh geometry={g.stick} position={[0, h / 2, 0]}>
        <meshStandardMaterial color="#DADADA" metalness={0.6} roughness={0.3} />
      </mesh>
      <Part geo={g.head} color={color} rough={0.35} line={0.015} position={[0, h, 0]} />
    </group>
  );
};

const Route = ({pts, color, r = 0.05, arc = 0, p = 1}) => {
  const pq = Math.round(Math.max(0, Math.min(1, p)) * 60) / 60;
  const geo = useMemo(() => {
    const v = pts.map(([lon, lat], i) => {
      const [x, z] = mapXZ(lon, lat);
      const k = pts.length > 1 ? Math.sin((i / (pts.length - 1)) * Math.PI) : 0;
      return new THREE.Vector3(x, 0.06 + arc * k, z);
    });
    const full = new THREE.CatmullRomCurve3(v);
    if (pq <= 0.001) return null;
    const sub = Array.from({length: 61}, (_, i) => full.getPoint((i / 60) * pq));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(sub), 120, r, 10, false);
  }, [pts, arc, r, pq]);
  if (!geo) return null;
  return <Glow geo={geo} color={color} />;
};

export const MapTable = ({f, main = 1, one = 1, two = 1, cable = 1}) => {
  const t = useMemo(() => ({map: mapTex(), wood: woodTex('#4A3020')}), []);
  const g = useMemo(() => ({map: new THREE.PlaneGeometry(MW, MH), table: B(MW + 1.2, 0.5, MH + 1.2)}), []);
  const SF = [237.6, 37.4];
  const SG = [103.85, 1.3];
  return (
    <group>
      <Ground color="#120E0C" rough={0.9} y={-0.8} />
      <Part geo={g.table} color="#ffffff" map={t.wood} rough={0.4} line={0.04} position={[0, -0.26, 0]} />
      <mesh geometry={g.map} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} receiveShadow>
        <meshStandardMaterial map={t.map} roughness={0.8} />
      </mesh>
      {/* the main line: California across the Pacific to Singapore */}
      <Route pts={[SF, [200, 30], [160, 18], [125, 6], SG]} color="#8BFF5A" r={0.06} arc={2.6} p={main} />
      {/* path one: overland toward the border */}
      <Route pts={[SG, [102, 5], [104.5, 11.5], [107.5, 17.5], [110.5, 21.2]]} color="#FF4A4A" r={0.045} arc={0.25} p={one} />
      {/* path two: data centers in Malaysia and Indonesia, then cables north */}
      <Route pts={[SG, [101.7, 3.1]]} color="#5AD8FF" r={0.045} arc={0.6} p={two} />
      <Route pts={[SG, [106.8, -6.2]]} color="#5AD8FF" r={0.045} arc={0.6} p={two} />
      <Route pts={[[106.8, -6.2], [112, 4], [114.5, 15], [114.1, 22.4]]} color="#5AD8FF" r={0.025} arc={0.35} p={cable} />
      <Pin lon={SF[0]} lat={SF[1]} color="#8BFF5A" />
      {main > 0.97 && <Pin lon={SG[0]} lat={SG[1]} color="#FFC94A" h={1.2} />}
      {two > 0.97 && <Pin lon={101.7} lat={3.1} color="#5AD8FF" />}
      {two > 0.97 && <Pin lon={106.8} lat={-6.2} color="#5AD8FF" />}
      {one > 0.97 && <Pin lon={110.5} lat={21.2} color="#FF4A4A" />}
      <hemisphereLight args={['#C9D8EA', '#2A1D14', 0.7]} />
      <directionalLight position={[-6, 12, 6]} color="#FFE9C9" intensity={1.6} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} />
    </group>
  );
};

// ---------------- 6. the truck at night ----------------
const Truck = ({f, drive = 0}) => {
  const t = useMemo(
    () => ({
      sky: skyTex([[0, '#050A18'], [0.7, '#0E1A33'], [1, '#22304F']], 260),
      fragile: fragileTex(),
      bar: canvasTex(512, 64, (ctx, w, h) => {
        for (let i = 0; i < 8; i++) {
          ctx.fillStyle = i % 2 ? '#F4F1EA' : '#D62A2A';
          ctx.fillRect((i * w) / 8, 0, w / 8, h);
        }
      }),
      border: signTex('BORDER', {bg: '#0E3B6E', fg: '#F4F1EA', size: 150, border: '#F4F1EA'}),
      road: canvasTex(256, 1024, (ctx, w, h) => {
        ctx.fillStyle = '#1A1C20';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#E8E2C8';
        for (let y = 0; y < h; y += 128) ctx.fillRect(w / 2 - 6, y, 12, 64);
        ctx.fillRect(10, 0, 8, h);
        ctx.fillRect(w - 18, 0, 8, h);
      }),
    }),
    []
  );
  t.road.wrapT = THREE.RepeatWrapping;
  t.road.repeat.set(1, 6);
  const g = useMemo(
    () => ({
      cab: B(2.4, 2.2, 2.0),
      win: B(2.0, 0.9, 0.05),
      bed: B(2.6, 0.3, 5.4),
      rail: B(0.1, 0.6, 5.4),
      wheel: new THREE.CylinderGeometry(0.55, 0.55, 0.4, 24),
      tail: B(0.4, 0.2, 0.06),
      road: new THREE.PlaneGeometry(6, 80),
      booth: B(2.2, 2.8, 2.2),
      boothWin: B(1.6, 0.9, 0.05),
      arm: B(7, 0.22, 0.22),
      pole: new THREE.CylinderGeometry(0.1, 0.12, 6, 12),
      flood: B(0.8, 0.4, 0.4),
      sign: new THREE.PlaneGeometry(3, 0.8),
      fence: B(0.08, 2.2, 0.08),
    }),
    []
  );
  const tgt = useMemo(() => new THREE.Object3D(), []);
  const truckZ = -2 - drive * 7;
  return (
    <group>
      <Backdrop tex={t.sky} pos={[0, 10, -45]} w={130} h={50} />
      <Ground color="#141A16" rough={0.95} />
      <mesh geometry={g.road} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -20]} receiveShadow>
        <meshStandardMaterial map={t.road} roughness={0.5} />
      </mesh>
      {/* the truck, driving away from us toward the border */}
      <group position={[0.9, 0, truckZ]}>
        <Part geo={g.cab} color="#3E5C8A" rough={0.5} line={0.035} position={[0, 1.65, -3.6]} />
        <Part geo={g.win} color="#9FC6E8" rough={0.1} line={0} position={[0, 2.2, -2.58]} />
        <Part geo={g.bed} color="#2A2E33" rough={0.6} line={0.03} position={[0, 0.85, 0]} />
        {[-1.3, 1.3].map((x) => (
          <Part key={x} geo={g.rail} color="#5A4630" rough={0.8} line={0.02} position={[x, 1.3, 0]} />
        ))}
        {[[-0.6, -1.6], [0.6, -1.6], [-0.6, -0.6], [0.6, -0.6], [-0.6, 0.4], [0.6, 0.4], [0, 1.4], [-0.6, 1.6], [0.6, 1.8], [0, -1.1]].map(([x, z], i) => (
          <CardBox key={i} tex={t.fragile} s={0.95} position={[x, 1.38 + (i > 6 ? 0 : i % 3 === 0 ? 0.76 : 0), z]} rotation={[0, (hash(i) - 0.5) * 0.3, 0]} />
        ))}
        {[[-1.25, -3.2], [1.25, -3.2], [-1.25, 1.4], [1.25, 1.4], [-1.25, 2.4], [1.25, 2.4]].map(([x, z], i) => (
          <Part key={i} geo={g.wheel} color="#121212" rough={0.8} line={0.02} position={[x, 0.55, z]} rotation={[0, 0, Math.PI / 2]} />
        ))}
        {[-1.0, 1.0].map((x) => (
          <Glow key={x} geo={g.tail} color="#FF2A2A" position={[x, 0.85, 2.72]} />
        ))}
        <pointLight position={[0, 1, 3.2]} color="#FF3030" intensity={1.2} decay={2} distance={6} />
        <spotLight position={[0, 1.4, -4.7]} target={tgt} angle={0.5} penumbra={0.5} intensity={3} decay={0} color="#FFF4D0" />
      </group>
      <primitive object={tgt} position={[0.9, 0, -18]} />
      {/* the border post */}
      <group position={[0, 0, -20]}>
        <Part geo={g.booth} color="#D9D4C8" rough={0.7} line={0.035} position={[-4.2, 1.4, 0]} />
        <Glow geo={g.boothWin} color="#FFD58A" position={[-4.2, 1.8, 1.12]} />
        <Part geo={g.arm} color="#ffffff" map={t.bar} rough={0.6} line={0.02} position={[-0.2, 1.2, 0.8]} />
        <mesh geometry={g.pole} position={[3.8, 3, 0]}>
          <meshStandardMaterial color="#5B6068" metalness={0.5} roughness={0.4} />
        </mesh>
        <Glow geo={g.flood} color="#FFFBE8" position={[3.4, 5.9, 0.3]} />
        <spotLight position={[3.4, 5.9, 0.6]} target={tgt} angle={0.7} penumbra={0.6} intensity={2.4} decay={0} color="#EAF2FF" castShadow />
        <mesh geometry={g.sign} position={[-4.2, 3.3, 1.14]}>
          <meshBasicMaterial map={t.border} toneMapped={false} />
        </mesh>
        {Array.from({length: 18}, (_, i) => (
          <mesh key={i} geometry={g.fence} position={[i < 9 ? -6 - i * 1.6 : 5.5 + (i - 9) * 1.6, 1.1, 0]}>
            <meshStandardMaterial color="#6B7078" metalness={0.5} roughness={0.5} />
          </mesh>
        ))}
      </group>
      <hemisphereLight args={['#3A4E7A', '#0A0C0A', 0.45]} />
      <directionalLight position={[-6, 9, 4]} color="#9DB8FF" intensity={0.55} castShadow />
    </group>
  );
};

// ---------------- 7. the data center ----------------
const DataCenter = ({f}) => {
  const t = useMemo(
    () => ({
      rack: canvasTex(256, 768, (ctx, w, h) => {
        ctx.fillStyle = '#12161C';
        ctx.fillRect(0, 0, w, h);
        for (let r = 0; r < 18; r++) {
          const y = 20 + r * 41;
          ctx.fillStyle = '#1C222B';
          ctx.fillRect(14, y, w - 28, 34);
          ctx.fillStyle = 'rgba(255,255,255,0.06)';
          for (let x = 24; x < w - 70; x += 10) ctx.fillRect(x, y + 8, 5, 18);
          for (let k = 0; k < 4; k++) {
            ctx.fillStyle = hash(r * 7 + k) > 0.35 ? (k % 2 ? '#47F07A' : '#4AB8FF') : '#2A3038';
            ctx.beginPath();
            ctx.arc(w - 60 + k * 12, y + 17, 4.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }),
      floor: canvasTex(512, 512, (ctx, w, h) => {
        ctx.fillStyle = '#1C232C';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(160,200,255,0.12)';
        ctx.lineWidth = 4;
        for (let i = 0; i <= 4; i++) {
          ctx.beginPath();
          ctx.moveTo((i * w) / 4, 0);
          ctx.lineTo((i * w) / 4, h);
          ctx.moveTo(0, (i * h) / 4);
          ctx.lineTo(w, (i * h) / 4);
          ctx.stroke();
        }
      }),
    }),
    []
  );
  t.floor.wrapS = t.floor.wrapT = THREE.RepeatWrapping;
  t.floor.repeat.set(16, 16);
  const g = useMemo(() => ({rack: B(1.3, 4.2, 1.5), front: new THREE.PlaneGeometry(1.2, 4.1), tray: B(0.8, 0.12, 40), light: B(0.3, 0.06, 6)}), []);
  const cables = useMemo(
    () =>
      [-0.5, 0, 0.5].map(
        (x, k) =>
          new THREE.TubeGeometry(
            new THREE.CatmullRomCurve3([new THREE.Vector3(-1.5 + k * 0.1, 0.05, -14), new THREE.Vector3(x * 0.6, 0.05, -6), new THREE.Vector3(x, 0.05, 1), new THREE.Vector3(x * 1.5, 0.05, 6)]),
            100,
            0.05,
            8,
            false
          )
      ),
    []
  );
  const zs = Array.from({length: 13}, (_, i) => 2 - i * 1.4);
  return (
    <group>
      <Ground color="#ffffff" map={t.floor} rough={0.35} metal={0.15} />
      {[-1, 1].map((s) =>
        zs.map((z, i) => (
          <group key={`${s}${i}`} position={[s * 2.3, 2.1, z]}>
            <Part geo={g.rack} color="#0E1116" rough={0.5} line={0.02} />
            <mesh geometry={g.front} position={[-s * 0.66, 0, 0]} rotation={[0, -s * Math.PI / 2, 0]}>
              <meshBasicMaterial map={t.rack} toneMapped={false} />
            </mesh>
          </group>
        ))
      )}
      {[-2.3, 2.3].map((x) => (
        <Part key={x} geo={g.tray} color="#C9A23A" rough={0.6} line={0} position={[x, 4.7, -6]} />
      ))}
      {[-4, -10, -16].map((z) => (
        <Glow key={z} geo={g.light} color="#D8ECFF" position={[0, 5.6, z]} />
      ))}
      {cables.map((geo, i) => (
        <Glow key={i} geo={geo} color={i === 1 ? '#5AD8FF' : '#3AA0FF'} />
      ))}
      <fog attach="fog" args={['#07121C', 6, 30]} />
      <hemisphereLight args={['#5D86C4', '#0A0F14', 0.55]} />
      <pointLight position={[0, 4.5, -2]} color="#7FC4FF" intensity={1.4} decay={0} distance={0} />
      <directionalLight position={[3, 6, 8]} color="#BFD9FF" intensity={0.5} />
    </group>
  );
};

// ---------------- 8. Megaspeed, Singapore ----------------
const Megaspeed = ({f}) => {
  const t = useMemo(
    () => ({
      sky: skyTex([[0, '#2B2A5E'], [0.55, '#8A4F86'], [0.8, '#F08A5D'], [1, '#FFC27A']], 40, (ctx, w, h) => {
        const base = h * 0.86;
        let x = 0;
        let k = 0;
        while (x < w) {
          const bw = 70 + hash(k) * 110;
          const bh = 120 + hash(k + 9) * 380;
          ctx.fillStyle = k % 2 ? '#2A2347' : '#33295A';
          ctx.fillRect(x, base - bh, bw, bh + 200);
          ctx.fillStyle = 'rgba(255,214,140,0.55)';
          for (let yy = base - bh + 14; yy < base; yy += 22) for (let xx = x + 8; xx < x + bw - 8; xx += 16) if (hash(xx * 3 + yy) > 0.55) ctx.fillRect(xx, yy, 7, 10);
          x += bw + 6;
          k++;
        }
        // three towers with a long deck: a nod to the bay skyline
        ctx.fillStyle = '#251E40';
        [1180, 1290, 1400].forEach((tx) => ctx.fillRect(tx, base - 470, 80, 470));
        ctx.fillRect(1150, base - 500, 360, 34);
        ctx.fillStyle = 'rgba(80,120,170,0.6)';
        ctx.fillRect(0, base, w, h - base);
      }),
      sign: signTex('MEGASPEED', {bg: '#0B2B33', fg: '#E8FBFF', size: 150, ls: '14px', w: 1400, h: 256}),
      box: boxTex(),
      q: signTex('?', {bg: 'rgba(0,0,0,0)', fg: '#FFD34A', size: 420, w: 512, h: 512}),
      pave: canvasTex(512, 512, (ctx, w, h) => {
        ctx.fillStyle = '#6B6A73';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(0,0,0,0.2)';
        ctx.lineWidth = 3;
        for (let i = 0; i <= 8; i++) {
          ctx.beginPath();
          ctx.moveTo((i * w) / 8, 0);
          ctx.lineTo((i * w) / 8, h);
          ctx.moveTo(0, (i * h) / 8);
          ctx.lineTo(w, (i * h) / 8);
          ctx.stroke();
        }
      }),
    }),
    []
  );
  t.pave.wrapS = t.pave.wrapT = THREE.RepeatWrapping;
  t.pave.repeat.set(14, 14);
  const g = useMemo(
    () => ({
      office: B(10, 5, 4),
      glass: new THREE.PlaneGeometry(3.6, 3.4),
      inner: new THREE.PlaneGeometry(9.6, 4.6),
      door: B(2.2, 3.6, 0.2),
      frame: B(0.18, 3.6, 0.25),
      sign: new THREE.PlaneGeometry(6.4, 1.17),
      roller: new THREE.CylinderGeometry(0.08, 0.08, 1.4, 12),
      conveyor: B(1.4, 0.15, 7),
      leg: B(0.1, 0.8, 0.1),
      q: new THREE.PlaneGeometry(2.4, 2.4),
      lens: new THREE.CircleGeometry(0.2, 24),
      rim: new THREE.TorusGeometry(0.2, 0.035, 10, 28),
      handle: new THREE.CylinderGeometry(0.04, 0.05, 0.42, 12),
    }),
    []
  );
  const wall = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) wall.push([-3.9 + c * 0.92, 0.37 + r * 0.73, -1.2]);
  const pile = [];
  for (let r = 0; r < 6; r++) for (let c = 0; c < 6 - Math.floor(r / 2); c++) pile.push([-9.6 + c * 0.92 + (r % 2) * 0.3, 0.37 + r * 0.73, -1.6]);
  const magnifier = (
    <group position={[0.05, 0.2, 0.05]} rotation={[0.3, 0, -0.4]}>
      <mesh geometry={g.handle} position={[0, -0.2, 0]}>
        <meshStandardMaterial color="#5A3C26" roughness={0.6} />
      </mesh>
      <Part geo={g.rim} color="#C9A24A" rough={0.3} metal={0.7} line={0} position={[0, 0.2, 0]} rotation={[0, 0, 0]} />
      <mesh geometry={g.lens} position={[0, 0.2, 0]}>
        <meshStandardMaterial color="#CFE8F2" transparent opacity={0.35} roughness={0.05} />
      </mesh>
    </group>
  );
  const trench = {skin: 'light', outfit: 'trench', coat: '#B89A6A', lapel: '#9E825A', shirt: '#F3EEE2', sleeve: '#B89A6A', hair: 'none', hat: 'fedora', hatColor: '#3A3128'};
  const trench2 = {...trench, skin: 'tan', coat: '#7D7466', lapel: '#6A6256', sleeve: '#7D7466', hatColor: '#22262C'};
  return (
    <group>
      <Backdrop tex={t.sky} pos={[0, 11, -36]} w={120} h={46} />
      <Ground color="#ffffff" map={t.pave} rough={0.6} />
      <group position={[0, 0, -4]}>
        <Part geo={g.office} color="#E8ECEF" rough={0.6} line={0.035} position={[0, 2.5, -2]} />
        <Glow geo={g.inner} color="#FFE0A8" position={[0, 2.4, 0.01]} />
        {[-3.2, 3.2].map((x) => (
          <mesh key={x} geometry={g.glass} position={[x, 2, 0.06]}>
            <meshStandardMaterial color="#9FC6E8" transparent opacity={0.35} roughness={0.05} />
          </mesh>
        ))}
        {[-5, -1.3, 1.3, 5].map((x) => (
          <Part key={x} geo={g.frame} color="#2A3038" rough={0.4} line={0.015} position={[x, 2, 0.1]} />
        ))}
        <mesh geometry={g.sign} position={[0, 4.4, 0.08]}>
          <meshBasicMaterial map={t.sign} toneMapped={false} />
        </mesh>
      </group>
      {/* boxes rolling in on a conveyor from the right */}
      <group position={[4.6, 0, -1.2]} rotation={[0, -Math.PI / 2 + 0.25, 0]}>
        <Part geo={g.conveyor} color="#3A4048" rough={0.5} line={0.02} position={[0, 0.85, 0]} />
        {[-3, -1, 1, 3].map((z) => (
          <Part key={z} geo={g.leg} color="#2A2E33" rough={0.5} line={0} position={[0.6, 0.4, z]} />
        ))}
        {[-2.6, -0.8, 1.0, 2.8].map((z, i) => (
          <CardBox key={i} tex={t.box} position={[0, 1.31, z]} rotation={[0, hash(i) * 0.3, 0]} />
        ))}
      </group>
      {wall.map((p, i) => (
        <CardBox key={`w${i}`} tex={t.box} position={p} rotation={[0, (hash(i) - 0.5) * 0.12, 0]} />
      ))}
      {pile.map((p, i) => (
        <CardBox key={`p${i}`} tex={t.box} position={p} rotation={[0, (hash(i + 40) - 0.5) * 0.2, 0]} />
      ))}
      {/* two investigators at the door */}
      <Toon3D look={trench} expr="focused" armL="down" armR="point" propR={magnifier} position={[2.6, 0, 2.2]} rotation={[0, -0.5, 0]} t={f} />
      <Toon3D look={trench2} expr="smug" armL="hips" armR="down" position={[4.4, 0, 2.9]} rotation={[0, -0.6, 0]} t={f + 21} />
      <hemisphereLight args={['#B08ACF', '#3A2E3A', 0.7]} />
      <directionalLight position={[8, 8, 10]} color="#FFD3A8" intensity={1.3} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} />
      <pointLight position={[0, 3, -2]} color="#FFD08A" intensity={1.2} decay={0} distance={0} />
    </group>
  );
};

// ---------------- 9. a Taipei street at night (DRAMATIZED) ----------------
const Taipei = ({f}) => {
  const words = ['麵', '茶', '書店', '飯館', '藥局', '咖啡', '旅館', '夜市'];
  const neon = ['#FF4FA3', '#4AE3FF', '#FFD34A', '#7CFF6B', '#FF6B4A', '#B48CFF'];
  const t = useMemo(
    () => ({
      signs: words.map((w, i) => signTex(w.split(''), {bg: '#0B0B12', fg: neon[i % neon.length], size: 150, w: 256, h: 180 * Math.max(1, w.length) + 40, border: neon[(i + 2) % neon.length], bw: 10, font: 'sans-serif'})),
      bld: [1, 2, 3, 4].map((s) => winTex(s + 20, '#1A1A24', ['#FFC870', '#FFE6B0'], 5, 14)),
      sky: skyTex([[0, '#0A0A1A'], [1, '#2A1F3D']], 60),
    }),
    []
  );
  const g = useMemo(() => ({bld: B(5, 1, 6), sign: new THREE.PlaneGeometry(1, 1), road: new THREE.PlaneGeometry(8, 80), walk: B(3, 0.25, 80), body: B(0.6, 0.5, 1.6), wheel: new THREE.CylinderGeometry(0.28, 0.28, 0.12, 18), seat: B(0.5, 0.15, 0.7), lampPole: new THREE.CylinderGeometry(0.08, 0.1, 5, 10), lampHead: new THREE.SphereGeometry(0.25, 16, 12)}), []);
  const people = useMemo(
    () =>
      [[-3, 2.5], [-1.2, 0.5], [0.8, 1.8], [2.6, -0.5], [-2.2, -2.5], [1.8, -3.5], [-0.4, -5.5], [3, -7], [-3, -8.5], [0.6, -10]].map(([x, z], i) => ({x, z, look: PEOPLE[(i + 3) % PEOPLE.length], rot: hash(i) > 0.5 ? Math.PI + 0.2 : 0.2})),
    []
  );
  return (
    <group>
      <Backdrop tex={t.sky} pos={[0, 12, -45]} w={100} h={44} />
      <Ground color="#15151C" rough={0.18} metal={0.35} />
      {[-1, 1].map((s) =>
        [0, 1, 2, 3, 4].map((i) => {
          const h = 8 + hash(i * 3 + s) * 7;
          const z = 2 - i * 6.4;
          return (
            <group key={`${s}${i}`}>
              <mesh geometry={g.bld} position={[s * 8.6, h / 2, z]} scale={[1, h, 1]}>
                <meshStandardMaterial color="#ffffff" map={t.bld[(i + (s > 0 ? 1 : 0)) % 4]} emissive="#ffffff" emissiveMap={t.bld[(i + (s > 0 ? 1 : 0)) % 4]} emissiveIntensity={0.55} roughness={0.7} />
              </mesh>
              {[0, 1].map((k) => {
                const idx = (i * 2 + k + (s > 0 ? 3 : 0)) % words.length;
                const len = words[idx].length;
                return (
                  <mesh key={k} geometry={g.sign} position={[s * 5.9, 4.2 + k * 2.6, z + 1.6 - k * 2.8]} rotation={[0, s * -Math.PI / 2 + s * 0.0, 0]} scale={[1.0, 0.9 * len + 0.2, 1]}>
                    <meshBasicMaterial map={t.signs[idx]} toneMapped={false} side={THREE.DoubleSide} />
                  </mesh>
                );
              })}
            </group>
          );
        })
      )}
      {/* parked scooters */}
      {[-4.6, -4.6, -4.6, 4.6, 4.6].map((x, i) => (
        <group key={i} position={[x, 0, 3 - i * 1.3]} rotation={[0, Math.PI / 2, 0]}>
          <Part geo={g.body} color={['#C0392B', '#2E86C1', '#F4F1EA', '#1E8449', '#7D3C98'][i]} rough={0.4} line={0.02} position={[0, 0.55, 0]} />
          <Part geo={g.seat} color="#111" rough={0.6} line={0.01} position={[0, 0.88, 0.2]} />
          {[-0.6, 0.6].map((z) => (
            <Part key={z} geo={g.wheel} color="#111" rough={0.8} line={0.01} position={[0, 0.28, z]} rotation={[0, 0, Math.PI / 2]} />
          ))}
        </group>
      ))}
      {people.map((p, i) => (
        <Toon3D key={i} look={p.look} expr={['neutral', 'happy', 'focused', 'neutral', 'smug', 'happy', 'neutral', 'focused', 'happy', 'neutral'][i]} armL="down" armR={i % 3 === 0 ? 'hold' : 'down'} position={[p.x, 0, p.z]} rotation={[0, p.rot, 0]} scale={0.85} t={f + i * 7} />
      ))}
      {/* two small figures, far away, under a lamp: never identified */}
      <group position={[0.4, 0, -22]}>
        <mesh geometry={g.lampPole} position={[1.6, 2.5, 0]}>
          <meshStandardMaterial color="#3A3F46" />
        </mesh>
        <Glow geo={g.lampHead} color="#FFE2A8" position={[1.6, 5.1, 0]} />
        <pointLight position={[1.6, 4.8, 0.5]} color="#FFD08A" intensity={2} decay={2} distance={8} />
        <Toon3D look={{...LOOKS3.jensen, glasses3d: false}} silhouette armL="down" armR="down" position={[-0.5, 0, 0]} rotation={[0, 0.5, 0]} scale={0.85} t={f} />
        <Toon3D look={{...LOOKS3.kress, hair: 'bob'}} silhouette armL="down" armR="down" position={[0.5, 0, 0]} rotation={[0, -0.5, 0]} scale={0.8} t={f + 30} />
      </group>
      <fog attach="fog" args={['#140F22', 10, 40]} />
      <hemisphereLight args={['#6A4C9A', '#140F1A', 0.6]} />
      <directionalLight position={[-6, 8, 8]} color="#FFB8E0" intensity={0.6} castShadow />
      <pointLight position={[-5, 5, 0]} color="#FF4FA3" intensity={1.4} decay={2} distance={14} />
      <pointLight position={[5, 5, -6]} color="#4AE3FF" intensity={1.4} decay={2} distance={14} />
    </group>
  );
};

// ---------------- 10. a dark office in Washington ----------------
const Washington = ({f}) => {
  const t = useMemo(
    () => ({
      night: skyTex([[0, '#070B18'], [1, '#1A2442']], 90, (ctx, w, h) => {
        const cx = w / 2;
        const base = h * 0.9;
        ctx.fillStyle = '#D9E2F0';
        ctx.fillRect(cx - 420, base - 120, 840, 140);
        ctx.fillRect(cx - 170, base - 260, 340, 140);
        ctx.beginPath();
        ctx.arc(cx, base - 260, 170, Math.PI, 0);
        ctx.fill();
        ctx.fillRect(cx - 18, base - 500, 36, 90);
        ctx.fillStyle = 'rgba(40,60,100,0.5)';
        for (let i = -9; i <= 9; i++) ctx.fillRect(cx + i * 44 - 6, base - 110, 12, 110);
      }),
      folder: canvasTex(768, 560, (ctx, w, h) => {
        ctx.fillStyle = '#D8B878';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(0,0,0,0.08)';
        ctx.fillRect(0, 0, w, 50);
        ctx.save();
        ctx.translate(w / 2, h / 2 + 20);
        ctx.rotate(-0.18);
        ctx.strokeStyle = '#C62828';
        ctx.lineWidth = 14;
        ctx.strokeRect(-300, -80, 600, 160);
        ctx.fillStyle = '#C62828';
        ctx.font = `700 120px ${OSWALD}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.letterSpacing = '10px';
        ctx.fillText('CLASSIFIED', 0, 6);
        ctx.restore();
      }),
      flag: canvasTex(512, 300, (ctx, w, h) => {
        for (let i = 0; i < 13; i++) {
          ctx.fillStyle = i % 2 ? '#F4F1EA' : '#B22234';
          ctx.fillRect(0, (i * h) / 13, w, h / 13 + 1);
        }
        ctx.fillStyle = '#3C3B6E';
        ctx.fillRect(0, 0, w * 0.42, (h * 7) / 13);
        ctx.fillStyle = '#F4F1EA';
        for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) ctx.fillRect(14 + c * 34, 12 + r * 30, 6, 6);
      }),
      panel: woodTex('#3A2418'),
    }),
    []
  );
  const g = useMemo(
    () => ({
      wall: B(20, 9, 0.2),
      win: new THREE.PlaneGeometry(5.6, 3.6),
      winFrame: B(6, 4, 0.12),
      folder: B(1.5, 0.04, 1.1),
      lampBase: B(0.5, 0.08, 0.3),
      lampPole: new THREE.CylinderGeometry(0.03, 0.03, 0.5, 8),
      shade: new THREE.CylinderGeometry(0.12, 0.24, 0.6, 24, 1, true, 0, Math.PI),
      flagPole: new THREE.CylinderGeometry(0.04, 0.04, 4, 10),
      flag: new THREE.PlaneGeometry(1.6, 1.0, 12, 6),
      phone: B(0.4, 0.12, 0.5),
    }),
    []
  );
  const flagGeo = useMemo(() => {
    const geo = g.flag.clone();
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 3) * 0.06);
    geo.computeVertexNormals();
    return geo;
  }, [g]);
  return (
    <group>
      <Ground color="#1F2840" rough={0.95} />
      <Part geo={g.wall} color="#ffffff" map={t.panel} rough={0.8} line={0} position={[0, 4.5, -3.4]} />
      <Part geo={g.winFrame} color="#1A1410" rough={0.6} line={0.02} position={[0, 4, -3.25]} />
      <mesh geometry={g.win} position={[0, 4, -3.18]}>
        <meshBasicMaterial map={t.night} toneMapped={false} />
      </mesh>
      <Desk position={[0, 0, -0.6]} w={4.6} d={2.2} color="#4A2E1C" />
      <group position={[0.35, 1.45, -0.1]} rotation={[0, -0.35, 0]}>
        <Part geo={g.folder} color="#ffffff" map={t.folder} rough={0.8} line={0.012} />
      </group>
      <group position={[-1.5, 1.43, -1.0]}>
        <Part geo={g.lampBase} color="#C9A24A" rough={0.3} metal={0.7} line={0.01} />
        <mesh geometry={g.lampPole} position={[0, 0.28, 0]}>
          <meshStandardMaterial color="#C9A24A" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh geometry={g.shade} position={[0, 0.58, 0]} rotation={[0, 0, Math.PI / 2]}>
          <meshStandardMaterial color="#1F6B3A" roughness={0.4} side={THREE.DoubleSide} emissive="#1F6B3A" emissiveIntensity={0.3} />
        </mesh>
        <pointLight position={[0.1, 0.35, 0.3]} color="#FFE2A8" intensity={2.2} decay={2} distance={6} castShadow />
      </group>
      <Part geo={g.phone} color="#151515" rough={0.5} line={0.01} position={[1.6, 1.5, -1.0]} />
      <group position={[-3.6, 0, -2.2]}>
        <mesh geometry={g.flagPole} position={[0, 2, 0]}>
          <meshStandardMaterial color="#C9A24A" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh geometry={flagGeo} position={[0.82, 3.3, 0]}>
          <meshStandardMaterial map={t.flag} roughness={0.8} side={THREE.DoubleSide} />
        </mesh>
      </group>
      <hemisphereLight args={['#4A5C8F', '#0A0806', 0.35]} />
      <directionalLight position={[0, 6, -8]} color="#7C9CFF" intensity={0.8} />
    </group>
  );
};

// ---------------- 11. the doorstep and the calendar ----------------
const Doorstep = ({f}) => {
  const t = useMemo(
    () => ({
      paper: canvasTex(768, 512, (ctx, w, h) => {
        ctx.fillStyle = '#F2EEE4';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#1E1A16';
        ctx.font = `700 64px Georgia, serif`;
        ctx.textAlign = 'center';
        ctx.fillText('THE MORNING POST', w / 2, 80);
        ctx.fillRect(40, 100, w - 80, 6);
        ctx.font = `700 120px ${OSWALD}`;
        ctx.fillText('NVIDIA', w / 2, 240);
        ctx.fillStyle = '#9A9284';
        for (let i = 0; i < 6; i++) ctx.fillRect(40 + (i % 2) * 360, 290 + Math.floor(i / 2) * 50, 320, 22);
      }),
      cal: canvasTex(512, 640, (ctx, w, h) => {
        ctx.fillStyle = '#F6F2E8';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#C0392B';
        ctx.fillRect(0, 0, w, 150);
        ctx.fillStyle = '#F6F2E8';
        ctx.font = `700 90px ${OSWALD}`;
        ctx.textAlign = 'center';
        ctx.fillText('DAY', w / 2, 112);
        ctx.fillStyle = '#1E1A16';
        ctx.font = `700 360px ${OSWALD}`;
        ctx.fillText('1', w / 2, 520);
      }),
      siding: canvasTex(512, 512, (ctx, w, h) => {
        ctx.fillStyle = '#A9C7D6';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(0,0,0,0.1)';
        for (let y = 0; y < h; y += 32) ctx.fillRect(0, y, w, 4);
      }),
      morning: skyTex([[0, '#9CC9F0'], [1, '#FFE3B5']], 0),
    }),
    []
  );
  t.siding.wrapS = t.siding.wrapT = THREE.RepeatWrapping;
  t.siding.repeat.set(4, 2);
  const g = useMemo(
    () => ({
      wall: B(16, 8, 0.3),
      door: B(2.2, 4.2, 0.2),
      panel: B(0.75, 1.3, 0.05),
      knob: new THREE.SphereGeometry(0.1, 16, 12),
      step: B(3.4, 0.25, 1.4),
      mat: B(2.0, 0.04, 1.0),
      roll: new THREE.CylinderGeometry(0.2, 0.2, 1.1, 24),
      sheet: new THREE.PlaneGeometry(1.2, 0.8),
      cal: new THREE.PlaneGeometry(1.1, 1.38),
      pot: new THREE.CylinderGeometry(0.4, 0.3, 0.7, 24),
      bush: new THREE.SphereGeometry(0.7, 20, 14),
      lamp: new THREE.SphereGeometry(0.2, 16, 12),
    }),
    []
  );
  return (
    <group>
      <Backdrop tex={t.morning} pos={[0, 8, -20]} w={60} h={30} />
      <Ground color="#7FA35A" rough={0.95} />
      <Part geo={g.wall} color="#ffffff" map={t.siding} rough={0.85} line={0.03} position={[0, 4, -2]} />
      <group position={[0, 0.5, -1.75]}>
        <Part geo={g.door} color="#B0352B" rough={0.5} line={0.03} position={[0, 2.1, 0]} />
        {[[-0.45, 2.9], [0.45, 2.9], [-0.45, 1.3], [0.45, 1.3]].map(([x, y]) => (
          <Part key={`${x}${y}`} geo={g.panel} color="#9A2C24" rough={0.5} line={0.01} position={[x, y, 0.12]} />
        ))}
        <Part geo={g.knob} color="#D9B26A" rough={0.3} metal={0.7} line={0.01} position={[0.85, 2.0, 0.18]} />
      </group>
      <Part geo={g.step} color="#C9C2B4" rough={0.9} line={0.025} position={[0, 0.125, -1.0]} />
      <Part geo={g.step} color="#BDB5A6" rough={0.9} line={0.025} position={[0, 0.375, -1.3]} scale={[0.9, 1, 0.6]} />
      <Part geo={g.mat} color="#6B4A2E" rough={1} line={0.01} position={[0, 0.27, -0.6]} />
      <group position={[0.2, 0.45, -0.2]} rotation={[0, 0.5, 0]}>
        <Part geo={g.roll} color="#EDE7DA" rough={0.9} line={0.015} rotation={[0, 0, Math.PI / 2]} />
        <mesh geometry={g.sheet} position={[0, 0.21, 0.05]} rotation={[-Math.PI / 2 + 0.25, 0, 0]}>
          <meshStandardMaterial map={t.paper} roughness={0.9} />
        </mesh>
      </group>
      <mesh geometry={g.cal} position={[2.6, 3.2, -1.83]}>
        <meshStandardMaterial map={t.cal} roughness={0.9} />
      </mesh>
      <Glow geo={g.lamp} color="#FFF1CF" position={[-1.6, 3.9, -1.7]} />
      {[-3.4, 3.6].map((x) => (
        <group key={x} position={[x, 0, -1.2]}>
          <Part geo={g.pot} color="#C4623F" rough={0.8} line={0.025} position={[0, 0.35, 0]} />
          <Part geo={g.bush} color="#4E9A55" rough={0.8} line={0.03} position={[0, 1.15, 0]} />
        </group>
      ))}
      <hemisphereLight args={['#CFE6FF', '#6A7A4A', 0.8]} />
      <directionalLight position={[-5, 7, 6]} color="#FFE2B0" intensity={1.6} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} />
    </group>
  );
};

// ---------------- 12. late night: the letter (DRAMATIZED) ----------------
const LetterOffice = ({f}) => {
  const t = useMemo(
    () => ({
      city: cityTex(),
      screen: canvasTex(1024, 640, (ctx, w, h) => {
        ctx.fillStyle = '#F4F6F8';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#C9CED4';
        for (let i = 0; i < 9; i++) ctx.fillRect(70, 70 + i * 56, 560 + hash(i) * 280, 20);
        ctx.fillStyle = '#1E1A16';
        ctx.fillRect(70 + 420, 70 + 9 * 56 - 8, 6, 36);
      }),
    }),
    []
  );
  const g = useMemo(() => ({wall: B(18, 9, 0.2), win: new THREE.PlaneGeometry(9, 4.4), base: B(1.5, 0.05, 1.0), lid: B(1.5, 0.95, 0.05), scr: new THREE.PlaneGeometry(1.38, 0.84), mug: new THREE.CylinderGeometry(0.15, 0.13, 0.3, 24), paper: new THREE.PlaneGeometry(0.6, 0.8)}), []);
  return (
    <group>
      <Ground color="#1A1612" rough={0.9} />
      <mesh geometry={g.wall} position={[0, 4.5, -3.2]}>
        <meshStandardMaterial color="#1C1A1E" roughness={0.95} />
      </mesh>
      <mesh geometry={g.win} position={[0, 4.4, -3.08]}>
        <meshBasicMaterial map={t.city} toneMapped={false} />
      </mesh>
      <OfficeChair position={[0, 0, -1.25]} />
      <Toon3D look={LOOKS3.jensen} expr="sleepy" seated armL="desk" armR="desk" position={[0, 1.11, -1.1]} t={f} />
      <Desk position={[0, 0, 0.35]} w={4.4} d={2} color="#3E2A1C" />
      {/* laptop, screen toward him; we see it from the side */}
      <group position={[0.2, 1.45, 0.35]} rotation={[0, Math.PI + 0.6, 0]}>
        <Part geo={g.base} color="#B9BEC4" rough={0.3} metal={0.6} line={0.012} />
        <group position={[0, 0.48, -0.5]} rotation={[-0.25, 0, 0]}>
          <Part geo={g.lid} color="#B9BEC4" rough={0.3} metal={0.6} line={0.012} />
          <mesh geometry={g.scr} position={[0, 0, 0.03]}>
            <meshBasicMaterial map={t.screen} toneMapped={false} />
          </mesh>
        </group>
        <pointLight position={[0, 0.6, 0.3]} color="#DDEBFF" intensity={1.4} decay={2} distance={4} />
      </group>
      <Part geo={g.mug} color="#2B2D31" rough={0.5} line={0.012} position={[-1.3, 1.58, 0.6]} />
      {[0, 1, 2].map((i) => (
        <mesh key={i} geometry={g.paper} position={[1.3 + i * 0.1, 1.44 + i * 0.002, 0.7]} rotation={[-Math.PI / 2, 0, 0.3 - i * 0.2]}>
          <meshStandardMaterial color="#F4F1EA" roughness={0.9} />
        </mesh>
      ))}
      <Lamp x={-1.6} y={4.0} z={0.2} power={1.8} />
      <hemisphereLight args={['#3C4C78', '#0A0806', 0.3]} />
      <directionalLight position={[0, 5, -8]} color="#6F8FE0" intensity={0.8} />
    </group>
  );
};

// ---------------- 13. the empty chair (no face, no name) ----------------
const EmptyChair = ({f}) => {
  const tgt = useMemo(() => new THREE.Object3D(), []);
  return (
    <group>
      <Ground color="#121214" rough={0.6} />
      <OfficeChair position={[0, 0, 0]} rotation={[0, 0.5, 0]} />
      <Lamp x={0} y={5.4} z={0} power={0.6} />
      <mesh position={[0, 2.6, 0]}>
        <coneGeometry args={[1.7, 5.2, 40, 1, true]} />
        <meshBasicMaterial color="#FFF1CF" transparent opacity={0.06} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <primitive object={tgt} position={[0, 0, 0]} />
      <spotLight position={[0, 5.2, 0]} target={tgt} angle={0.42} penumbra={0.5} intensity={4} decay={0} color="#FFE8C4" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} />
      <hemisphereLight args={['#2A3040', '#000000', 0.12]} />
    </group>
  );
};

// ---------------- 14. the printer: the 8-K ----------------
const Printer = ({f}) => {
  const t = useMemo(
    () => ({
      form: canvasTex(640, 820, (ctx, w, h) => {
        ctx.fillStyle = '#FBF8F1';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#1E1A16';
        ctx.textAlign = 'center';
        ctx.font = `700 46px ${OSWALD}`;
        ctx.fillText('UNITED STATES', w / 2, 70);
        ctx.font = `400 30px ${OSWALD}`;
        ctx.fillText('SECURITIES AND EXCHANGE COMMISSION', w / 2, 112);
        ctx.font = `700 72px ${OSWALD}`;
        ctx.fillText('FORM 8-K', w / 2, 210);
        ctx.font = `400 30px ${OSWALD}`;
        ctx.fillText('CURRENT REPORT', w / 2, 252);
        ctx.font = `700 44px ${OSWALD}`;
        ctx.fillText('NVIDIA CORPORATION', w / 2, 330);
        ctx.fillStyle = '#C9C2B4';
        for (let i = 0; i < 6; i++) ctx.fillRect(60, 390 + i * 40, 380 + hash(i) * 140, 16);
        ctx.save();
        ctx.translate(w * 0.62, h * 0.82);
        ctx.rotate(-0.2);
        ctx.strokeStyle = '#C62828';
        ctx.lineWidth = 12;
        ctx.strokeRect(-140, -70, 280, 140);
        ctx.fillStyle = '#C62828';
        ctx.font = `700 110px ${OSWALD}`;
        ctx.textBaseline = 'middle';
        ctx.fillText('8-K', 0, 6);
        ctx.restore();
      }),
      blinds: canvasTex(512, 512, (ctx, w, h) => {
        ctx.fillStyle = '#E7D9B8';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(0,0,0,0.12)';
        for (let y = 0; y < h; y += 24) ctx.fillRect(0, y, w, 8);
      }),
    }),
    []
  );
  const g = useMemo(
    () => ({
      wall: B(16, 8, 0.2),
      blinds: new THREE.PlaneGeometry(3.6, 2.8),
      cab: B(2.6, 1.3, 1.4),
      body: B(1.6, 0.7, 1.2),
      top: B(1.5, 0.12, 1.0),
      tray: B(1.0, 0.06, 0.7),
      slot: B(1.1, 0.06, 0.12),
      sheet: new THREE.PlaneGeometry(0.85, 1.1),
      led: B(0.08, 0.04, 0.02),
      pot: new THREE.CylinderGeometry(0.28, 0.22, 0.5, 24),
      leaf: new THREE.SphereGeometry(0.42, 20, 14),
    }),
    []
  );
  return (
    <group>
      <Ground color="#8C8072" rough={0.9} />
      <mesh geometry={g.wall} position={[0, 4, -1.6]}>
        <meshStandardMaterial color="#D9CDB6" roughness={0.95} />
      </mesh>
      <mesh geometry={g.blinds} position={[-1.8, 3.4, -1.48]}>
        <meshBasicMaterial map={t.blinds} toneMapped={false} />
      </mesh>
      <Part geo={g.cab} color="#5E6670" rough={0.5} line={0.03} position={[0, 0.65, -0.4]} />
      <group position={[0, 1.3, -0.4]}>
        <Part geo={g.body} color="#E9EAEC" rough={0.4} line={0.025} position={[0, 0.35, 0]} />
        <Part geo={g.top} color="#CFD2D6" rough={0.4} line={0.015} position={[0, 0.76, -0.05]} />
        <Part geo={g.slot} color="#1C1E22" rough={0.6} line={0} position={[0, 0.5, 0.58]} />
        <Glow geo={g.led} color="#47F07A" position={[0.6, 0.6, 0.61]} />
        <Part geo={g.tray} color="#CFD2D6" rough={0.4} line={0.012} position={[0, 0.12, 0.85]} rotation={[0.08, 0, 0]} />
        <mesh geometry={g.sheet} position={[0, 0.27, 0.98]} rotation={[-1.25, 0, 0]}>
          <meshStandardMaterial map={t.form} roughness={0.9} side={THREE.DoubleSide} />
        </mesh>
      </group>
      <group position={[2.2, 1.3, -0.6]}>
        <Part geo={g.pot} color="#C4623F" rough={0.8} line={0.02} position={[0, 0.25, 0]} />
        <Part geo={g.leaf} color="#4E9A55" rough={0.8} line={0.025} position={[0, 0.75, 0]} />
      </group>
      <hemisphereLight args={['#F2E6D0', '#4A3A2A', 0.8]} />
      <directionalLight position={[-4, 5, 4]} color="#FFE8C8" intensity={1.4} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} />
    </group>
  );
};

// ---------------- 15. the gym (the analogy for using chips over the internet) ----------------
const Gym = ({f}) => {
  const t = useMemo(
    () => ({
      sign: signTex('MEMBERS ONLY', {bg: '#1E3A5F', fg: '#F4F1EA', size: 120, w: 1200, h: 256}),
      open: signTex('OPEN 24/7', {bg: '#0B0B12', fg: '#7CFF6B', size: 130, w: 900, h: 256, border: '#7CFF6B', bw: 10}),
      floor: canvasTex(512, 512, (ctx, w, h) => {
        ctx.fillStyle = '#2B2F36';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(255,255,255,0.05)';
        ctx.lineWidth = 4;
        for (let i = 0; i <= 4; i++) {
          ctx.beginPath();
          ctx.moveTo((i * w) / 4, 0);
          ctx.lineTo((i * w) / 4, h);
          ctx.moveTo(0, (i * h) / 4);
          ctx.lineTo(w, (i * h) / 4);
          ctx.stroke();
        }
      }),
    }),
    []
  );
  t.floor.wrapS = t.floor.wrapT = THREE.RepeatWrapping;
  t.floor.repeat.set(10, 10);
  const g = useMemo(
    () => ({
      wall: B(24, 9, 0.2),
      mirror: new THREE.PlaneGeometry(10, 3.2),
      belt: B(1.1, 0.25, 2.6),
      post: B(0.12, 1.4, 0.12),
      console: B(1.0, 0.5, 0.12),
      rack: B(3.2, 0.12, 0.7),
      bell: new THREE.CylinderGeometry(0.13, 0.13, 0.5, 16),
      weight: new THREE.CylinderGeometry(0.2, 0.2, 0.08, 20),
      sign: new THREE.PlaneGeometry(4.7, 1.0),
      open: new THREE.PlaneGeometry(3.0, 0.85),
      door: B(2.2, 4.0, 0.2),
      card: B(0.6, 0.38, 0.02),
    }),
    []
  );
  const member = {...PEOPLE[5]};
  const member2 = {...PEOPLE[6]};
  return (
    <group>
      <Ground color="#ffffff" map={t.floor} rough={0.4} />
      <mesh geometry={g.wall} position={[0, 4.5, -4]}>
        <meshStandardMaterial color="#D9DEE4" roughness={0.9} />
      </mesh>
      <mesh geometry={g.mirror} position={[-2.5, 2.6, -3.88]}>
        <meshStandardMaterial color="#AFC4D6" roughness={0.05} metalness={0.6} />
      </mesh>
      <mesh geometry={g.sign} position={[-2.5, 5.0, -3.88]}>
        <meshBasicMaterial map={t.sign} toneMapped={false} />
      </mesh>
      <Part geo={g.door} color="#3E5C8A" rough={0.5} line={0.03} position={[5.6, 2.0, -3.85]} />
      <mesh geometry={g.open} position={[5.6, 4.6, -3.86]}>
        <meshBasicMaterial map={t.open} toneMapped={false} />
      </mesh>
      {[-5.5, -3.2, -0.9].map((x, i) => (
        <group key={x} position={[x, 0, -1.6]}>
          <Part geo={g.belt} color="#1C1E22" rough={0.5} line={0.02} position={[0, 0.2, 0]} />
          {[-0.5, 0.5].map((dx) => (
            <Part key={dx} geo={g.post} color="#8A9099" rough={0.3} line={0.01} position={[dx, 1.0, -1.1]} />
          ))}
          <Part geo={g.console} color="#2A2E33" rough={0.4} line={0.015} position={[0, 1.7, -1.1]} rotation={[-0.4, 0, 0]} />
          <Glow geo={g.card} color={i === 1 ? '#7CFF6B' : '#5AD8FF'} position={[0, 1.72, -1.03]} rotation={[-0.4, 0, 0]} />
        </group>
      ))}
      <group position={[2.6, 0, -2.8]}>
        <Part geo={g.rack} color="#3A3F46" rough={0.5} line={0.02} position={[0, 1.0, 0]} />
        {[-1.2, -0.6, 0, 0.6, 1.2].map((x) => (
          <group key={x} position={[x, 1.2, 0]} rotation={[0, 0, Math.PI / 2]}>
            <Part geo={g.bell} color="#16181C" rough={0.4} line={0.01} />
            <Part geo={g.weight} color="#16181C" rough={0.4} line={0.01} position={[0, 0.25, 0]} />
            <Part geo={g.weight} color="#16181C" rough={0.4} line={0.01} position={[0, -0.25, 0]} />
          </group>
        ))}
      </group>
      <Toon3D look={member} expr="happy" armL="down" armR="down" position={[-3.2, 0.33, -1.2]} t={f} />
      <Toon3D look={member2} expr="focused" armL="hold" armR="hold" position={[2.0, 0, 0.4]} rotation={[0, -0.4, 0]} t={f + 33} />
      <hemisphereLight args={['#E6EEF6', '#3A3A40', 0.85]} />
      <directionalLight position={[-4, 8, 6]} color="#FFFFFF" intensity={1.3} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} />
    </group>
  );
};

// ---------------- overlays (2D, on top of the render) ----------------
export const Overlay = ({loc, dram, tag, stamp}) => (
  <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
    {loc && (
      <g transform="translate(60 56)">
        <rect width={loc.length * 17 + 56} height="56" fill="#0E1418" opacity="0.86" rx="6" />
        <rect width="8" height="56" fill={C.amber} />
        <text x="30" y="38" fill={C.cream} fontFamily={OSWALD} fontSize="28" letterSpacing="3">
          {loc}
        </text>
      </g>
    )}
    {dram && (
      <g transform="translate(1640 56)">
        <rect width="220" height="50" rx="6" fill="#0E1418" opacity="0.86" stroke={C.cream} strokeOpacity="0.5" />
        <text x="110" y="34" textAnchor="middle" fill={C.cream} fontFamily={OSWALD} fontSize="26" letterSpacing="3">
          DRAMATIZED
        </text>
      </g>
    )}
    {tag && <Tag text={tag} x={1860} y={dram ? 160 : 100} />}
    {stamp && (
      <g transform="translate(1480 330) rotate(-12)">
        <rect x="-230" y="-74" width="460" height="148" fill="none" stroke="#D62A2A" strokeWidth="12" rx="10" />
        <text textAnchor="middle" y="40" fill="#D62A2A" fontFamily={OSWALD} fontWeight="700" fontSize="116" letterSpacing="10">
          {stamp}
        </text>
      </g>
    )}
  </svg>
);

export const SETS = {
  floor: {C: TradingFloor, props: {phase: 'open'}, cam: {pos: [0, 3.6, 14], target: [0, 3.0, -2], fov: 42}, focus: 13, range: 6, loc: 'NEW YORK · 9:29 A.M.'},
  crash: {C: TradingFloor, props: {phase: 'crash'}, cam: {pos: [0, 3.6, 14], target: [0, 3.0, -2], fov: 42}, focus: 13, range: 6, loc: 'NEW YORK · 9:30 A.M.'},
  finale: {C: TradingFloor, props: {phase: 'empty'}, cam: {pos: [0, 3.4, 11], target: [0, 3.6, 0], fov: 46}, focus: 10, range: 5},
  goldrush: {C: GoldRush, cam: {pos: [-1.5, 3.4, 17], target: [0.6, 2.6, 0], fov: 38}, focus: 16, range: 9},
  tower: {C: Tower, cam: {pos: [0, 1.6, 17], target: [0, 11, -6], fov: 60}, focus: 25, range: 20, bokeh: 0, bloom: 0.9},
  museum: {C: Museum, cam: {pos: [0.3, 2.8, 7.6], target: [0, 2.4, 0], fov: 36}, focus: 7.6, range: 2.5},
  map: {C: MapTable, cam: {pos: [-1.0, 9.5, 8.5], target: [-1.4, 0, -0.6], fov: 44}, focus: 12, range: 8, bokeh: 0, tag: 'ALLEGED ROUTES, PER REPORTS'},
  truck: {C: Truck, cam: {pos: [4.2, 3.2, 8], target: [0.4, 1.6, -8], fov: 40}, focus: 11, range: 9, stamp: 'ILLEGAL'},
  datacenter: {C: DataCenter, cam: {pos: [0, 2.4, 8], target: [0, 2.1, -8], fov: 46}, focus: 10, range: 9, loc: 'MALAYSIA'},
  megaspeed: {C: Megaspeed, cam: {pos: [1.2, 3.0, 13], target: [-1.2, 2.6, -1], fov: 44}, focus: 12, range: 8, loc: 'SINGAPORE', tag: 'UNDER INVESTIGATION'},
  taipei: {C: Taipei, cam: {pos: [0, 3.0, 12], target: [0, 2.6, -10], fov: 44}, focus: 14, range: 12, loc: 'TAIPEI', dram: true},
  washington: {C: Washington, cam: {pos: [0.6, 3.1, 6.6], target: [0, 2.0, -1], fov: 40}, focus: 6.9, range: 3, loc: 'WASHINGTON, D.C.'},
  doorstep: {C: Doorstep, cam: {pos: [0.8, 2.4, 6.5], target: [0.4, 1.6, -1], fov: 40}, focus: 7, range: 4},
  letter: {C: LetterOffice, cam: {pos: [3.2, 2.8, 5.6], target: [0, 2.2, -0.6], fov: 36}, focus: 6.2, range: 2.6, dram: true},
  emptychair: {C: EmptyChair, cam: {pos: [0, 2.6, 7], target: [0, 1.3, 0], fov: 36}, focus: 7, range: 3},
  gym: {C: Gym, cam: {pos: [0, 3.0, 9.5], target: [0, 2.0, -1.5], fov: 44}, focus: 9.5, range: 5},
  printer: {C: Printer, cam: {pos: [1.6, 3.1, 3.4], target: [0, 1.7, 0.2], fov: 40}, focus: 3.6, range: 1.6},
};

export const Set3D = ({set = 'floor'}) => {
  const f = useCurrentFrame();
  const ready = useFontsReady();
  const S = SETS[set];
  const Comp = S.C;
  return (
    <AbsoluteFill style={{background: '#06080A'}}>
      {ready && (
        <ThreeCanvas width={1920} height={1080} shadows flat gl={{antialias: true, preserveDrawingBuffer: true}} dpr={1}>
          <color attach="background" args={['#06080A']} />
          <CamRig {...S.cam} />
          <Comp f={f} {...(S.props || {})} />
          <Post focus={S.focus} range={S.range} bokeh={S.bokeh ?? 3.5} bloom={S.bloom ?? 0.8} />
        </ThreeCanvas>
      )}
      <Overlay loc={S.loc} dram={S.dram} tag={S.tag} stamp={S.stamp} />
    </AbsoluteFill>
  );
};
