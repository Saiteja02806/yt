// @ts-nocheck
// Episode 3 (Binance Short) sets and props. Two worlds: his (warm, bright) and the hackers' (dark, cold blue).
// Rules: skills hidden-hands-3d-visuals (Quality bar v2) and hidden-hands-motion.
import * as THREE from 'three';
import React, {useMemo, useRef, useLayoutEffect} from 'react';
import {Part, INK, canvasTex} from './toon3d';
import {Toon4, LOOKS4} from './toon4';
import {Box, plankTex, concreteTex, plasterTex, Sky, Palm} from './BrazilSets';
import {Calendar, Tag} from './ShortSets';

const c01 = (x) => Math.max(0, Math.min(1, x));
const sm = (x) => x * x * (3 - 2 * x);
const rng = (seed) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const GOLD = '#F0B90B';

// ---------------------------------------------------------------- screens (canvas textures, cached)
const SCR = {};
const face = (c, x, y, r, o) => {
  // flat cartoon head for video calls: same style as the cast
  c.fillStyle = o.body;
  c.beginPath();
  c.ellipse(x, y + r * 1.75, r * 1.25, r * 0.95, 0, Math.PI, 0);
  c.fill();
  c.lineWidth = 6;
  c.strokeStyle = INK;
  c.stroke();
  if (o.hair) {
    c.fillStyle = o.hair;
    c.beginPath();
    c.arc(x, y - r * 0.05, r * 1.08, Math.PI * 0.95, Math.PI * 2.05);
    c.fill();
  }
  c.fillStyle = o.skin || '#F9E0C4';
  c.beginPath();
  c.arc(x, y + r * 0.1, r, 0, Math.PI * 2);
  c.fill();
  c.stroke();
  c.fillStyle = INK;
  if (o.shades) {
    c.fillRect(x - r * 0.62, y - r * 0.05, r * 0.52, r * 0.3);
    c.fillRect(x + r * 0.1, y - r * 0.05, r * 0.52, r * 0.3);
    c.fillRect(x - r * 0.12, y, r * 0.24, r * 0.06);
  } else {
    [-1, 1].forEach((s) => {
      c.beginPath();
      c.arc(x + s * r * 0.32, y + r * 0.02, r * 0.1, Math.PI, 0);
      c.lineWidth = 7;
      c.stroke();
    });
  }
  c.lineWidth = 9;
  c.lineCap = 'round';
  [-1, 1].forEach((s) => {
    c.beginPath();
    c.moveTo(x + s * r * 0.15, y - r * 0.32);
    c.lineTo(x + s * r * 0.55, y - r * 0.36);
    c.stroke();
  });
  if (o.mustache) {
    c.lineWidth = 14;
    c.beginPath();
    c.moveTo(x - r * 0.35, y + r * 0.5);
    c.quadraticCurveTo(x, y + r * 0.3, x + r * 0.35, y + r * 0.5);
    c.stroke();
  }
  c.strokeStyle = o.lips || INK;
  c.lineWidth = 8;
  c.beginPath();
  c.arc(x, y + r * 0.42, r * 0.22, 0.15 * Math.PI, 0.85 * Math.PI);
  c.stroke();
  c.fillStyle = 'rgba(255,140,140,0.35)';
  [-1, 1].forEach((s) => {
    c.beginPath();
    c.ellipse(x + s * r * 0.55, y + r * 0.3, r * 0.14, r * 0.09, 0, 0, Math.PI * 2);
    c.fill();
  });
};
const REC = {body: '#D9567A', hair: '#5A2E1A', lips: '#D23A4A'};
const BOSS = {body: '#2E3440', hair: '#17140F', shades: true, mustache: true};
const HACK = {body: '#1C1F27', hair: '#1C1F27', skin: '#8C9BBE'};
const callFrame = (c, w, h, title) => {
  c.fillStyle = '#1E2230';
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#2B3044';
  c.fillRect(0, 0, w, 54);
  c.fillStyle = '#E8EAF2';
  c.font = 'bold 30px Arial';
  c.fillText(title, 24, 37);
  ['#E2563A', '#F2C230', '#4FAE45'].forEach((col, i) => {
    c.fillStyle = col;
    c.beginPath();
    c.arc(w - 110 + i * 34, 27, 11, 0, Math.PI * 2);
    c.fill();
  });
  c.fillStyle = '#C8423A';
  c.beginPath();
  c.arc(w / 2, h - 48, 26, 0, Math.PI * 2);
  c.fill();
};
export const screenTex = (kind, p = 0) => {
  const key = kind + ':' + p;
  if (SCR[key]) return SCR[key];
  const t = canvasTex(1024, 640, (c, w, h) => {
    if (kind === 'call' || kind === 'photos' || kind === 'flip') {
      callFrame(c, w, h, 'Video call · Recruiter');
      const g = c.createLinearGradient(0, 54, 0, h);
      g.addColorStop(0, '#F6D9C4');
      g.addColorStop(1, '#E8B9A4');
      c.fillStyle = g;
      c.fillRect(30, 70, w - 60, h - 150);
      // recruiter (or the hacker behind her, when it flips)
      face(c, w / 2, 300, 120, kind === 'flip' && p > 0 ? HACK : REC);
      if (kind === 'flip' && p > 0) {
        c.fillStyle = 'rgba(200,40,40,0.28)';
        c.fillRect(30, 70, w - 60, h - 150);
        c.fillStyle = '#FFFFFF';
        c.font = 'bold 54px Arial';
        c.fillText('FAKE PROFILE', w / 2 - 175, 140);
      }
      if (kind === 'photos') {
        // personal photos slide in: beach, dog, sunset
        const P = [
          ['#7CC4F0', '#F2D27A', 'beach'],
          ['#F7E3C0', '#A8743E', 'dog'],
          ['#F28C5A', '#6A4A8E', 'sunset'],
        ];
        P.forEach(([a, b, lab], i) => {
          if (p <= i) return;
          const x = 120 + i * 270, y = 330 + (i % 2) * 30;
          c.save();
          c.translate(x + 110, y + 90);
          c.rotate((i - 1) * 0.12);
          c.fillStyle = '#FFFFFF';
          c.fillRect(-120, -100, 240, 220);
          c.fillStyle = a;
          c.fillRect(-105, -85, 210, 150);
          c.fillStyle = b;
          if (lab === 'beach') c.fillRect(-105, 25, 210, 40);
          if (lab === 'dog') {
            c.beginPath();
            c.arc(0, -5, 45, 0, Math.PI * 2);
            c.fill();
          }
          if (lab === 'sunset') {
            c.beginPath();
            c.arc(0, 20, 40, Math.PI, 0);
            c.fill();
          }
          c.fillStyle = '#444';
          c.font = '24px Arial';
          c.fillText(lab === 'beach' ? 'Bali ♥' : lab === 'dog' ? 'Max ♥' : 'home', -40, 100);
          c.restore();
        });
      }
    } else if (kind === 'chat') {
      c.fillStyle = '#F2F3F7';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#2B3044';
      c.fillRect(0, 0, w, 70);
      c.fillStyle = '#FFF';
      c.font = 'bold 32px Arial';
      c.fillText('Messages', 30, 46);
      face(c, 90, 200, 46, REC);
      c.fillStyle = '#FFFFFF';
      c.strokeStyle = '#D0D3DC';
      c.lineWidth = 3;
      c.beginPath();
      c.roundRect(160, 140, 760, 170, 26);
      c.fill();
      c.stroke();
      c.fillStyle = '#1E2230';
      c.font = 'bold 40px Arial';
      c.fillText('Hi! We have a dream job', 195, 210);
      c.fillText('for you. Can we talk?', 195, 265);
      c.fillStyle = '#4FAE45';
      c.beginPath();
      c.roundRect(560, 380, 360, 90, 26);
      c.fill();
      c.fillStyle = '#FFF';
      c.fillText('Yes! 😊', 650, 440);
    } else if (kind === 'boss') {
      callFrame(c, w, h, 'Interview 2 · CEO');
      c.fillStyle = '#9FB2C8';
      c.fillRect(30, 70, w - 60, h - 150);
      c.fillStyle = '#7C8FA6';
      c.fillRect(30, 70, w - 60, 120);
      face(c, w / 2 - 120, 310, 120, BOSS);
      if (p > 0) {
        // the "assignment" file
        c.fillStyle = '#FFFFFF';
        c.fillRect(640, 220, 200, 240);
        c.strokeStyle = INK;
        c.lineWidth = 6;
        c.strokeRect(640, 220, 200, 240);
        c.fillStyle = GOLD;
        c.fillRect(640, 220, 200, 60);
        c.fillStyle = INK;
        c.font = 'bold 30px Arial';
        c.fillText('ZIP', 712, 262);
        c.font = 'bold 28px Arial';
        c.fillText('coding_test.zip', 625, 500);
      }
    } else if (kind === 'run') {
      c.fillStyle = '#10131A';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#4FE07A';
      c.font = '32px Consolas, monospace';
      ['$ unzip coding_test.zip', '$ ./setup.sh', 'installing...', `[${'#'.repeat(Math.round(p * 20))}${'.'.repeat(20 - Math.round(p * 20))}] ${Math.round(p * 100)}%`, p >= 1 ? 'Done. Good luck!' : ''].forEach((l, i) => c.fillText(l, 50, 110 + i * 60));
    } else if (kind === 'desktop' || kind === 'remote') {
      const g = c.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#14161C');
      g.addColorStop(1, '#2B2510');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      // our own gold diamond mark (not the real logo)
      c.save();
      c.translate(w / 2, h / 2 - 20);
      c.rotate(Math.PI / 4);
      c.fillStyle = GOLD;
      c.fillRect(-70, -70, 140, 140);
      c.fillStyle = '#14161C';
      c.fillRect(-28, -28, 56, 56);
      c.restore();
      c.fillStyle = GOLD;
      c.font = 'bold 54px Arial';
      c.fillText('BINANCE · WORK', w / 2 - 210, h / 2 + 150);
      c.fillStyle = '#2B3044';
      c.fillRect(0, h - 50, w, 50);
      if (kind === 'remote') {
        c.strokeStyle = '#E2563A';
        c.lineWidth = 14;
        c.strokeRect(7, 7, w - 14, h - 14);
        c.fillStyle = '#E2563A';
        c.font = 'bold 34px Arial';
        c.fillText('REMOTE CONTROL: ON', 30, 60);
        // the hacker's cursor
        const cx = 250 + p * 420, cy = 180 + Math.sin(p * 6) * 60;
        c.fillStyle = '#FFFFFF';
        c.beginPath();
        c.moveTo(cx, cy);
        c.lineTo(cx, cy + 60);
        c.lineTo(cx + 18, cy + 46);
        c.lineTo(cx + 40, cy + 46);
        c.closePath();
        c.fill();
        c.strokeStyle = INK;
        c.lineWidth = 4;
        c.stroke();
      }
    } else if (kind === 'map') {
      c.fillStyle = '#071018';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = 'rgba(80,140,200,0.25)';
      c.lineWidth = 1;
      for (let x = 0; x < w; x += 40) {
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x, h);
        c.stroke();
      }
      for (let y = 0; y < h; y += 40) {
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(w, y);
        c.stroke();
      }
      const N = [
        [170, 330, 'HIS LAPTOP'],
        [510, 170, 'ENGINEER A'],
        [850, 400, 'ENGINEER C'],
      ];
      for (let i = 0; i < 2; i++) {
        const q = c01(p * 2 - i);
        if (q <= 0) continue;
        const [x0, y0] = N[i], [x1, y1] = N[i + 1];
        c.strokeStyle = '#FF3B3B';
        c.lineWidth = 10;
        c.beginPath();
        c.moveTo(x0, y0);
        c.lineTo(x0 + (x1 - x0) * q, y0 + (y1 - y0) * q);
        c.stroke();
      }
      N.forEach(([x, y, lab], i) => {
        const hot = i === 0 || p * 2 >= i;
        c.fillStyle = hot ? '#FF3B3B' : '#3A7BD5';
        c.fillRect(x - 70, y - 45, 140, 90);
        c.strokeStyle = '#FFFFFF';
        c.lineWidth = 5;
        c.strokeRect(x - 70, y - 45, 140, 90);
        c.fillStyle = '#FFFFFF';
        c.font = 'bold 26px Arial';
        c.fillText(lab, x - c.measureText(lab).width / 2, y + 85);
      });
    } else if (kind === 'key') {
      c.fillStyle = '#0B0E14';
      c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(240,185,11,0.25)';
      c.beginPath();
      c.arc(w / 2, h / 2, 230, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = GOLD;
      c.beginPath();
      c.arc(w / 2 - 120, h / 2, 80, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#0B0E14';
      c.beginPath();
      c.arc(w / 2 - 120, h / 2, 34, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = GOLD;
      c.fillRect(w / 2 - 50, h / 2 - 20, 280, 40);
      c.fillRect(w / 2 + 170, h / 2 + 20, 30, 60);
      c.fillRect(w / 2 + 110, h / 2 + 20, 30, 45);
      c.font = 'bold 40px Arial';
      c.fillText('DEPLOY ACCESS', w / 2 - 160, h - 80);
    } else if (kind === 'code') {
      c.fillStyle = '#05080C';
      c.fillRect(0, 0, w, h);
      const r = rng(p + 3);
      c.font = '26px Consolas, monospace';
      for (let i = 0; i < 18; i++) {
        c.fillStyle = r() > 0.8 ? '#FF4D4D' : r() > 0.5 ? '#3FD0FF' : '#4FE07A';
        c.fillText(Array.from({length: 8 + ((r() * 30) | 0)}, () => '01{}[]<>=/$#abcdef'[(r() * 18) | 0]).join(''), 30 + ((r() * 60) | 0), 40 + i * 34);
      }
    } else if (kind === 'chart' || kind === 'alert') {
      c.fillStyle = '#10131A';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = kind === 'alert' ? '#FF3B3B' : '#4FE07A';
      c.lineWidth = 8;
      c.beginPath();
      const r = rng(p + 9);
      let y = 380;
      for (let x = 40; x < w - 40; x += 40) {
        y += kind === 'alert' && x > w * 0.55 ? 40 + r() * 20 : (r() - 0.55) * 60;
        y = Math.max(80, Math.min(600, y));
        c.lineTo(x, y);
      }
      c.stroke();
      if (kind === 'alert') {
        c.fillStyle = '#FF3B3B';
        c.font = 'bold 70px Arial';
        c.fillText('⚠ ALERT', 330, 120);
      } else {
        c.fillStyle = GOLD;
        c.font = 'bold 40px Arial';
        c.fillText('BTC  ▲', 40, 60);
      }
    } else if (kind === 'balance') {
      c.fillStyle = '#14161C';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#F7F3E8';
      c.font = 'bold 44px Arial';
      c.fillText('Your balance', 60, 120);
      c.fillStyle = GOLD;
      c.font = 'bold 110px Arial';
      c.fillText('$4,250.00', 60, 270);
      c.fillStyle = '#4FE07A';
      c.font = 'bold 50px Arial';
      c.fillText('✓ Funds safe', 60, 400);
    }
  });
  return (SCR[key] = t);
};

// ---------------------------------------------------------------- props
// Laptop: base on the desk, user side toward +z. The lid is hinged at the back edge; open 0 = closed, 1 = open (106 deg).
export const Laptop = ({position, rotation, open = 1, screen = null, sticker = true}) => {
  const th = open * 1.85;
  return (
    <group position={position} rotation={rotation}>
      <Box size={[1.5, 0.07, 1.0]} position={[0, 0.035, 0]} color="#B9BEC6" line={0.02} />
      <Box size={[1.3, 0.012, 0.42]} position={[0, 0.076, -0.08]} color="#2B2F38" line={0} />
      <group position={[0, 0.075, -0.5]} rotation={[-th, 0, 0]}>
        <Box size={[1.5, 0.05, 1.0]} position={[0, 0.025, 0.5]} color="#B9BEC6" line={0.02} />
        {screen && (
          <mesh position={[0, -0.003, 0.5]} rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.38, 0.88]} />
            <meshBasicMaterial map={screen} toneMapped={false} side={THREE.DoubleSide} />
          </mesh>
        )}
        {sticker && <Tag position={[0, 0.056, 0.5]} rotation={[-Math.PI / 2, 0, Math.PI]} text="BINANCE · WORK" color={GOLD} w={0.9} h={0.22} />}
      </group>
    </group>
  );
};
export const Monitor = ({position, rotation, screen, w = 1.6, h = 1.0}) => (
  <group position={position} rotation={rotation}>
    <Box size={[w + 0.12, h + 0.12, 0.08]} position={[0, h / 2 + 0.5, 0]} color="#22252C" line={0.02} />
    <mesh position={[0, h / 2 + 0.5, 0.045]}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={screen} toneMapped={false} />
    </mesh>
    <Box size={[0.12, 0.5, 0.12]} position={[0, 0.25, -0.05]} color="#22252C" line={0.02} />
    <Box size={[0.6, 0.04, 0.4]} position={[0, 0.02, 0]} color="#22252C" line={0.02} />
  </group>
);
const Mug = ({position}) => (
  <group position={position}>
    <Part geo={useMemo(() => new THREE.CylinderGeometry(0.11, 0.1, 0.24, 18), [])} color="#E2563A" line={0.012} position={[0, 0.12, 0]} />
    <Part geo={useMemo(() => new THREE.TorusGeometry(0.07, 0.02, 8, 16), [])} color="#E2563A" line={0.008} position={[0.13, 0.13, 0]} rotation={[0, 0, Math.PI / 2]} />
  </group>
);
const Plant = ({position, s = 1}) => (
  <group position={position} scale={s}>
    <Part geo={useMemo(() => new THREE.CylinderGeometry(0.3, 0.24, 0.5, 18), [])} color="#C8653A" line={0.02} position={[0, 0.25, 0]} />
    {[0, 1, 2, 3, 4].map((i) => (
      <Part key={i} geo={useMemo(() => new THREE.SphereGeometry(0.28, 12, 10), [])} color={i % 2 ? '#3E9B3A' : '#4FAE45'} line={0.015} position={[Math.cos(i * 1.3) * 0.18, 0.75 + (i % 3) * 0.18, Math.sin(i * 1.3) * 0.18]} />
    ))}
  </group>
);
// standing desk; top surface at y = 2.15 (hands of a standing character in the 'desk' pose)
export const StandDesk = ({position, rotation, w = 2.6, color = '#C49A64'}) => (
  <group position={position} rotation={rotation}>
    <Box size={[w, 0.1, 1.3]} position={[0, 2.1, 0]} color={color} map={plankTex([1, 1], color)} line={0.03} />
    {[-1, 1].map((s) => (
      <Box key={s} size={[0.1, 2.05, 0.1]} position={[s * (w / 2 - 0.15), 1.03, 0]} color="#2B2F38" line={0.02} />
    ))}
    <Box size={[w - 0.3, 0.08, 0.08]} position={[0, 0.3, 0]} color="#2B2F38" line={0.02} />
  </group>
);
// typing arms: hands bob on the keys (ball hands), alternate left/right
export const typing = (f, s, speed = 0.9) => ({
  E: [s * 0.62, 0.62, 0.42],
  W: [s * 0.28, 0.58 + 0.05 * Math.max(0, Math.sin(f * speed + (s > 0 ? 0 : 1.6))), 0.88],
  hand: 'ball',
});

// ---------------------------------------------------------------- coins (instanced)
const COIN = new THREE.CylinderGeometry(0.22, 0.22, 0.06, 20);
// level: 1 full pile .. 0 empty. Piles of coins in the vault; coins above the level are hidden.
// level 1 = full .. 0 = empty. Every coin has its own moment (bottom coins first when filling, top first when
// draining) and moves on its own: filling = it drops in from above and lands; draining = it sinks and shrinks away.
// Coins never all move together and never pop (that read as blinking).
export const CoinPiles = ({level = 1, seed = 4, mode = 'fill'}) => {
  const ref = useRef();
  const mat = useMemo(() => new THREE.MeshStandardMaterial({color: GOLD, metalness: 0.6, roughness: 0.3, emissive: '#6A4A00', emissiveIntensity: 0.4}), []);
  const coins = useMemo(() => {
    const r = rng(seed);
    const out = [];
    const piles = [
      [-3.2, -4, 2.6, 2.4],
      [0.4, -5.5, 3.2, 3.0],
      [3.6, -3.6, 2.4, 2.2],
      [-1.2, -1.6, 1.6, 1.4],
    ];
    piles.forEach(([x, z, rad, ht]) => {
      for (let i = 0; i < 380; i++) {
        const a = r() * Math.PI * 2, d = Math.sqrt(r()) * rad;
        const y = Math.max(0.03, ht * (1 - d / rad) * (0.85 + r() * 0.25));
        out.push([x + Math.cos(a) * d, y, z + Math.sin(a) * d, r() * 0.6 - 0.3, r() * 6, r() * 0.6 - 0.3, y / ht]);
      }
    });
    return out;
  }, [seed]);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    coins.forEach(([x, y, z, rx, ry, rz, hn], i) => {
      const at = Math.min(0.9, hn * 0.86 + (i % 7) * 0.012); // this coin's moment
      const p = c01((level - at) / 0.1); // 0 = not there, 1 = in place
      const k = p * p * (3 - 2 * p);
      let py = y, sc = 1;
      if (p <= 0) {
        py = -50;
      } else if (p < 1) {
        if (mode === 'fill') {
          py = y + (1 - k) * 3.2; // falls in from above
          sc = 0.7 + 0.3 * k;
        } else {
          py = y * k; // sinks toward the floor
          sc = Math.max(0.05, k);
        }
      }
      q.setFromEuler(e.set(rx, ry + (1 - k) * 4, rz));
      m.compose(new THREE.Vector3(x, py, z), q, new THREE.Vector3(sc, sc, sc));
      ref.current.setMatrixAt(i, m);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  }, [level, coins, mode]);
  // frustumCulled off: the instanced bounds were computed while coins were hidden below the floor, so the whole
  // pile was skipped on some frames (the gold 'blinking')
  return <instancedMesh ref={ref} args={[COIN, mat, coins.length]} castShadow frustumCulled={false} />;
};
// coins flying along a stream (out through the floor drain, or in from the ceiling)
export const CoinStream = ({from, to, t, n = 40, seed = 7, arc = 2.5}) => {
  const r = rng(seed);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({color: GOLD, metalness: 0.6, roughness: 0.3, emissive: '#6A4A00', emissiveIntensity: 0.5}), []);
  return (
    <group>
      {Array.from({length: n}, (_, i) => {
        const k = (t * 2.2 + i / n + r() * 0.05) % 1;
        const p = from.map((a, j) => a + (to[j] - a) * k);
        p[1] += Math.sin(k * Math.PI) * arc;
        const sc = Math.min(1, Math.sin(k * Math.PI) * 3); // grow in at the start, shrink out at the end (no teleport pop)
        return <mesh key={i} geometry={COIN} material={mat} position={p} scale={sc} rotation={[k * 9 + i, k * 7, 0]} />;
      })}
    </group>
  );
};

// ---------------------------------------------------------------- sets
// HIS HOME DESK at night: warm lamp, window with city lights, posters, shelf
export const HomeSet = ({f, screen = 'call', sp = 0, open = 1, eng = {}, extra = null}) => (
  <group>
    <color attach="background" args={['#1A1E2C']} />
    <hemisphereLight args={['#FFE2B8', '#3A3040', 0.6]} />
    <pointLight position={[-2.2, 4.6, 1.8]} color="#FFC777" intensity={9} distance={16} decay={1.5} castShadow />
    <pointLight position={[2.5, 5, 4]} color="#A9C6FF" intensity={6} distance={18} decay={1.5} />
    {/* room */}
    <Box size={[16, 0.3, 12]} position={[0, -0.15, -2]} color="#ffffff" map={plankTex([4, 3], '#9C6B3E')} line={0} />
    <Box size={[16, 9, 0.4]} position={[0, 4.5, -6]} color="#ffffff" map={plasterTex('#5B6C8F', [3, 1.5])} line={0.05} />
    <Box size={[0.4, 9, 12]} position={[-7.5, 4.5, -2]} color="#ffffff" map={plasterTex('#4F5F80', [3, 1.5])} line={0.05} />
    {/* window with city lights */}
    <group position={[3.4, 4.9, -5.75]}>
      <Box size={[4.2, 3.2, 0.12]} position={[0, 0, 0]} color="#2B2F38" line={0.03} />
      <mesh position={[0, 0, 0.07]}>
        <planeGeometry args={[3.9, 2.9]} />
        <meshBasicMaterial map={cityNight()} toneMapped={false} />
      </mesh>
      <Box size={[0.08, 2.9, 0.1]} position={[0, 0, 0.1]} color="#2B2F38" line={0} />
    </group>
    {/* posters, shelf with books */}
    <Tag position={[-3.6, 5.6, -5.75]} text="SHIP IT" color="#E2563A" w={1.8} h={2.4} />
    <Box size={[3, 0.12, 0.6]} position={[-3.6, 3.6, -5.5]} color="#9C6B3E" line={0.02} />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <Box key={i} size={[0.22, 0.6 + (i % 3) * 0.12, 0.45]} position={[-4.7 + i * 0.32, 3.95 + (i % 3) * 0.06, -5.5]} color={['#3E7BD6', '#F2C230', '#4FAE45', '#E2563A', '#B9A3E3', '#E58E5A'][i]} line={0.01} />
    ))}
    <Plant position={[-6.2, 0, -4.6]} s={1.4} />
    {/* desk, lamp, mug, laptop */}
    <StandDesk position={[0, 0, 0.9]} w={3.2} />
    <group position={[-1.2, 2.15, 0.6]}>
      <Part geo={useMemo(() => new THREE.CylinderGeometry(0.22, 0.26, 0.08, 18), [])} color="#2B2F38" line={0.01} />
      <Box size={[0.06, 1.1, 0.06]} position={[0, 0.55, 0]} color="#2B2F38" line={0.01} />
      <Part geo={useMemo(() => new THREE.ConeGeometry(0.32, 0.36, 18, 1, true), [])} color="#F2C230" line={0.01} position={[0.12, 1.1, 0.1]} side={THREE.DoubleSide} />
      <mesh position={[0.12, 0.98, 0.1]}><sphereGeometry args={[0.1, 12, 10]} /><meshBasicMaterial color="#FFF3C0" toneMapped={false} /></mesh>
    </group>
    <Mug position={[1.25, 2.15, 0.6]} />
    <Laptop position={[0, 2.15, 1.05]} open={open} screen={screen ? screenTex(screen, sp) : null} />
    {/* the engineer, behind the desk, facing the laptop (+z toward camera side is his back? no: he faces -z) */}
    <Toon4 look={LOOKS4.engineer} expr={eng.expr || 'happy'} armR={eng.armR || typing(f, 1)} armL={eng.armL || typing(f, -1)} lean={eng.lean || 0} position={[0, 0, 2.35]} rotation={[0, Math.PI, 0]} t={f} />
    {extra}
  </group>
);
let _city = null;
const cityNight = () =>
  _city ||
  (_city = canvasTex(512, 384, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0E1530');
    g.addColorStop(1, '#2A2850');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    const r = rng(11);
    for (let i = 0; i < 14; i++) {
      const bw = 30 + r() * 50, bh = 80 + r() * 220, x = (i / 14) * w + r() * 10;
      c.fillStyle = '#141A33';
      c.fillRect(x, h - bh, bw, bh);
      for (let k = 0; k < 30; k++) {
        if (r() > 0.55) continue;
        c.fillStyle = r() > 0.3 ? '#FFD27A' : '#9CC6FF';
        c.fillRect(x + 4 + ((k % 4) * (bw - 8)) / 4, h - bh + 8 + Math.floor(k / 4) * 18, 6, 9);
      }
    }
  }));

// SCREEN INSERT: the laptop screen filling the frame, on the desk at night (for chat / call / file shots)
export const ScreenSet = ({f, screen = 'call', sp = 0, extra = null}) => (
  <group>
    <color attach="background" args={['#1A1E2C']} />
    <ambientLight intensity={0.6} />
    <pointLight position={[0, 3, 3]} color="#FFC777" intensity={8} distance={12} decay={1.4} />
    <Box size={[6, 0.2, 4]} position={[0, -0.1, 0]} color="#ffffff" map={plankTex([1, 1], '#C49A64')} line={0} />
    <Laptop position={[0, 0, 0]} open={1} screen={screenTex(screen, sp)} />
    <Mug position={[1.2, 0, 0.5]} />
    {extra}
  </group>
);

// OFFICE FLOOR (day): Binance sign on the wall, rows of desks with chart monitors, plants, coworkers
export const OfficeSet = ({f, alert = false, night = false, shocked = false, engAt = true, keyScreen = false, extra = null}) => {
  const scr = alert ? 'alert' : 'chart';
  const people = [
    [LOOKS4.engineerA, -3.4, -1],
    [LOOKS4.engineerC, 3.4, -1],
    [{...LOOKS4.engineerC, hat: null, hair: 'curly', hairColor: '#222', coat: '#7C5AC2', sleeve: '#7C5AC2'}, 3.4, -5.2],
    [{...LOOKS4.engineerA, coat: '#E58E5A', sleeve: '#E58E5A', glasses: false, hair: 'bob', hairColor: '#5A2E1A'}, -3.4, -5.2],
  ];
  return (
    <group>
      <color attach="background" args={[night ? '#141A2C' : '#CFE3F2']} />
      <hemisphereLight args={[night ? '#8090C0' : '#FFFFFF', '#8C7B6A', night ? 0.45 : 1.25]} />
      <directionalLight position={[8, 14, 10]} intensity={night ? 0.2 : 1.4} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} />
      {night && <pointLight position={[-3.4, 4, -1]} color="#FFD27A" intensity={10} distance={12} decay={1.5} />}
      <Box size={[20, 0.3, 20]} position={[0, -0.15, -4]} color="#ffffff" map={concreteTex([6, 6], '#C9CFC9')} line={0} />
      <Box size={[20, 9, 0.4]} position={[0, 4.5, -11]} color="#ffffff" map={plasterTex('#E9E4D8', [4, 2])} line={0.05} />
      {/* windows */}
      {[-6, 6].map((x) => (
        <group key={x} position={[x, 4.8, -10.75]}>
          <Box size={[5, 4.2, 0.12]} color="#2B2F38" line={0.03} />
          <mesh position={[0, 0, 0.07]}>
            <planeGeometry args={[4.7, 3.9]} />
            <meshBasicMaterial map={night ? cityNight() : cityDay()} toneMapped={false} />
          </mesh>
        </group>
      ))}
      {/* the gold sign: company name in our own styling */}
      <group position={[0, 6.3, -10.7]}>
        <group rotation={[0, 0, Math.PI / 4]} position={[-3.1, 0, 0.05]}>
          <Box size={[0.9, 0.9, 0.12]} color={GOLD} glow={0.4} emissive={GOLD} line={0.02} />
        </group>
        <Tag position={[0.6, 0, 0.06]} text="BINANCE" color={GOLD} w={5} h={1.25} />
      </group>
      {/* desks */}
      {[
        [-3.4, -1],
        [3.4, -1],
        [-3.4, -5.2],
        [3.4, -5.2],
        [0, 1.6],
      ].map(([x, z], i) => (
        <group key={i}>
          <StandDesk position={[x, 0, z]} w={2.6} color={i === 4 ? '#C49A64' : '#B98450'} />
          {i !== 4 && <Monitor position={[x, 2.15, z - 0.2]} screen={screenTex(scr, i)} w={1.4} h={0.85} />}
          {i === 0 && keyScreen && <Laptop position={[x + 0.9, 2.15, z + 0.1]} open={1} screen={screenTex('key')} sticker={false} />}
        </group>
      ))}
      <Plant position={[-8.6, 0, -9]} s={1.6} />
      <Plant position={[8.6, 0, -9]} s={1.6} />
      <Plant position={[-8.6, 0, -2]} s={1.3} />
      {/* coworkers (absent at night) */}
      {!night &&
        people.map(([L, x, z], i) => (
          <Toon4 key={i} look={L} expr={shocked ? 'shocked' : i % 2 ? 'focused' : 'neutral'} armR={shocked ? 'up' : typing(f + i * 7, 1)} armL={shocked ? 'up' : typing(f + i * 7, -1)} position={[x, 0, z + 1.35]} rotation={[0, Math.PI, 0]} t={f + i * 23} />
        ))}
      {/* the engineer at the front desk, facing the camera across his laptop */}
      {engAt && !night && (
        <>
          <Laptop position={[0, 2.15, 1.45]} rotation={[0, Math.PI, 0]} open={1} screen={screenTex(alert ? 'alert' : 'desktop')} />
          <Toon4 look={LOOKS4.engineer} expr={shocked ? 'shocked' : 'focused'} armR={shocked ? 'up' : typing(f, 1)} armL={shocked ? 'up' : typing(f, -1)} position={[0, 0, 0.35]} t={f} />
        </>
      )}
      {extra}
    </group>
  );
};
let _cityDay = null;
const cityDay = () =>
  _cityDay ||
  (_cityDay = canvasTex(512, 420, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#6FB7EA');
    g.addColorStop(1, '#CFE9F7');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    const r = rng(5);
    for (let i = 0; i < 12; i++) {
      const bw = 35 + r() * 50, bh = 90 + r() * 240, x = (i / 12) * w + r() * 10;
      c.fillStyle = ['#8FA6BF', '#A9B9CC', '#7E94AD'][i % 3];
      c.fillRect(x, h - bh, bw, bh);
      c.fillStyle = 'rgba(255,255,255,0.4)';
      for (let k = 0; k < bh / 22; k++) c.fillRect(x + 5, h - bh + 8 + k * 22, bw - 10, 6);
    }
  }));

// BINANCE TOWER (exterior, day): glass tower, gold sign, plaza with people walking
export const TowerSet = ({f, customer = false, extra = null}) => (
  <group>
    <Sky />
    <fog attach="fog" args={['#D6EEF9', 80, 260]} />
    <hemisphereLight args={['#CFE9FF', '#9B7650', 1.3]} />
    <directionalLight position={[-20, 40, 25]} intensity={2.3} color="#FFF1D8" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={40} shadow-camera-bottom={-10} />
    <Box size={[120, 0.3, 80]} position={[0, -0.15, -10]} color="#ffffff" map={concreteTex([20, 14], '#D8D2C4')} line={0} />
    {/* the tower */}
    <group position={[0, 0, -18]}>
      <Box size={[14, 46, 12]} position={[0, 23, 0]} color="#ffffff" map={glassTex()} line={0.08} />
      <Box size={[14.6, 1, 12.6]} position={[0, 46.5, 0]} color="#2B2F38" line={0.05} />
      <group position={[0, 41, 6.1]}>
        <group rotation={[0, 0, Math.PI / 4]} position={[-5.6, 0, 0]}>
          <Box size={[2.2, 2.2, 0.3]} color={GOLD} glow={0.5} emissive={GOLD} line={0.04} />
        </group>
        <Tag position={[1.2, 0, 0.1]} text="BINANCE" color={GOLD} w={11} h={2.8} />
      </group>
      <Box size={[6, 4.4, 0.3]} position={[0, 2.2, 6.1]} color="#2B2F38" line={0.04} />
      <mesh position={[0, 2.2, 6.3]}><planeGeometry args={[5.6, 4]} /><meshBasicMaterial color="#9FD3F0" /></mesh>
    </group>
    {/* side buildings */}
    {[-20, 20].map((x, i) => (
      <Box key={x} size={[12, 26 + i * 8, 10]} position={[x, 13 + i * 4, -22]} color="#ffffff" map={glassTex()} line={0.06} />
    ))}
    {/* trees, benches, people */}
    {[-9, 9].map((x) => (
      <Palm key={x} position={[x, 0, -6]} seed={x > 0 ? 3 : 6} />
    ))}
    {[0, 1, 2, 3].map((i) => {
      const dir = i % 2 ? -1 : 1;
      const x = ((f * 0.05 + i * 6) % 24) - 12;
      const L = [LOOKS4.engineerA, LOOKS4.recruiter, LOOKS4.engineerC, LOOKS4.fakeboss][i];
      return <Toon4 key={i} look={{...L, shades: false}} expr="neutral" armL="down" armR="down" walk={f * 0.42 + i} position={[dir * x, 0, -1 - i * 2.2]} rotation={[0, (dir * Math.PI) / 2, 0]} t={f + i * 9} />;
    })}
    {customer && (
      <Toon4
        look={LOOKS4.neighbour}
        expr="happy"
        armR={{E: [0.7, 0.75, 0.4], W: [0.2, 0.95, 0.85], hand: 'ball'}}
        armL="down"
        walk={f * 0.36}
        headTurn={[0.28, 0, 0]}
        position={[2, 0, 1.6 + Math.min(f, 50) * 0.05]}
        rotation={[0, -0.25, 0]}
        t={f}
        tool={
          // the phone sits in his hand: same body space as the hand, so it moves with him
          <group position={[0.14, 1.18, 0.93]} rotation={[-0.2, 0, 0]}>
            <Box size={[0.42, 0.8, 0.05]} color="#14161C" line={0.01} />
            <mesh position={[0, 0, 0.03]}><planeGeometry args={[0.36, 0.7]} /><meshBasicMaterial map={screenTex('balance')} toneMapped={false} /></mesh>
          </group>
        }
      />
    )}
    {extra}
  </group>
);
let _glass = null;
const glassTex = () =>
  _glass ||
  ((_glass = canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#5E86A8';
    c.fillRect(0, 0, w, h);
    for (let x = 0; x < 4; x++)
      for (let y = 0; y < 4; y++) {
        const g = c.createLinearGradient(x * 64, y * 64, x * 64 + 64, y * 64 + 64);
        g.addColorStop(0, '#9FD0EE');
        g.addColorStop(1, '#4E7598');
        c.fillStyle = g;
        c.fillRect(x * 64 + 4, y * 64 + 4, 56, 56);
      }
  })),
  (_glass.repeat.set(4, 12), _glass));

// THE VAULT: big steel room with piles of gold coins; level 1 full .. 0 empty; door unlock glow
export const CoinVaultSet = ({f, level = 1, drain = 0, refill = 0, unlock = 0, keyFly = -1, lastCoin = -1, extra = null}) => (
  <group>
    <color attach="background" args={['#2A2F38']} />
    <hemisphereLight args={['#FFF3D6', '#4A4030', 0.9]} />
    <pointLight position={[0, 8, -2]} color="#FFE3A0" intensity={30} distance={26} decay={1.4} castShadow />
    <pointLight position={[-6, 4, 3]} color="#9CC6FF" intensity={8} distance={20} decay={1.5} />
    <Box size={[22, 0.3, 18]} position={[0, -0.15, -4]} color="#ffffff" map={concreteTex([5, 4], '#7E858C')} line={0} />
    <Box size={[22, 11, 0.5]} position={[0, 5.5, -11]} color="#ffffff" map={concreteTex([5, 2], '#8D959C')} line={0.06} />
    {[-1, 1].map((s) => (
      <Box key={s} size={[0.5, 11, 18]} position={[s * 11, 5.5, -4]} color="#ffffff" map={concreteTex([4, 2], '#858C93')} line={0.06} />
    ))}
    {/* round vault door on the back wall; ring lights red -> green when unlocked */}
    <group position={[-6.6, 4.4, -10.7]}>
      <Part geo={useMemo(() => new THREE.CylinderGeometry(3, 3, 0.5, 48), [])} color="#9DA7AE" line={0.05} rotation={[Math.PI / 2, 0, 0]} />
      <mesh position={[0, 0, 0.3]}><torusGeometry args={[2.6, 0.12, 10, 48]} /><meshBasicMaterial color={unlock > 0.5 ? '#4FE07A' : '#FF3B3B'} toneMapped={false} /></mesh>
      {[0, 1, 2].map((i) => (
        <Box key={i} size={[0.16, 2.4, 0.16]} position={[0, 0, 0.45]} rotation={[0, 0, (i / 3) * Math.PI + unlock * 2]} color={GOLD} line={0.02} />
      ))}
    </group>
    {/* gold coins */}
    <CoinPiles level={level} mode={drain > 0 ? 'drain' : 'fill'} />
    {drain > 0 && <CoinStream from={[0.4, 2.2, -5]} to={[0, -1.5, 2]} t={drain} n={60} arc={1.4} />}
    {drain > 0 && (
      <mesh position={[0, 0.02, 1.4]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.4, 32]} /><meshBasicMaterial color="#0A0A0C" /></mesh>
    )}
    {refill > 0 && <CoinStream from={[0, 11, -4]} to={[0.4, 1.5, -5]} t={refill} n={60} arc={0.3} seed={12} />}
    {/* the digital key floats to the door */}
    {keyFly >= 0 && (
      <group position={[-6.6 + 6.6 * (1 - sm(keyFly)), 4.4 + Math.sin(keyFly * Math.PI) * 1.5, -10.2 + 12 * (1 - sm(keyFly))]} rotation={[0, f * 0.08, 0]}>
        <mesh><torusGeometry args={[0.4, 0.14, 10, 24]} /><meshStandardMaterial color={GOLD} emissive={GOLD} emissiveIntensity={0.8} /></mesh>
        <Box size={[1.4, 0.18, 0.12]} position={[1.0, 0, 0]} color={GOLD} glow={0.8} emissive={GOLD} line={0.01} />
        <Box size={[0.14, 0.4, 0.12]} position={[1.55, -0.25, 0]} color={GOLD} glow={0.8} emissive={GOLD} line={0.01} />
      </group>
    )}
    {/* the last coin spins and falls */}
    {lastCoin >= 0 && (
      <mesh geometry={COIN} position={[0, 0.25 + Math.max(0, 0.6 - lastCoin) * 0.5, 0.6]} rotation={[lastCoin > 0.7 ? (lastCoin - 0.7) * 5 : 0, f * (0.6 - Math.min(0.55, lastCoin * 0.6)), Math.PI / 2 - Math.min(Math.PI / 2, Math.max(0, lastCoin - 0.6) * 4)]}>
        <meshStandardMaterial color={GOLD} metalness={0.6} roughness={0.3} emissive="#6A4A00" emissiveIntensity={0.5} />
      </mesh>
    )}
    {extra}
  </group>
);

// THE HACKER ROOM: dark, a wall of glowing monitors, the hooded hacker at his desk; main screen shows `main`
export const HackerSet = ({f, main = 'photos', mp = 3, cal = null, calPages = ['SEPTEMBER', 'OCTOBER'], hackerExpr = 'smug', press = 0, thursday = false, extra = null}) => (
  <group>
    <color attach="background" args={['#06080D']} />
    <ambientLight intensity={0.12} />
    <pointLight position={[0, 4.2, -2.4]} color="#8FB0E0" intensity={3.5} distance={14} decay={1.4} />
    <pointLight position={[0, 2.6, -2.6]} color="#7FB2FF" intensity={1.6} distance={4} decay={1.5} />
    <pointLight position={[3.5, 5, 3]} color="#9B5CFF" intensity={7} distance={14} decay={1.5} />
    <pointLight position={[-3.2, 3, 2]} color="#FF5A5A" intensity={3} distance={10} decay={1.5} />
    <Box size={[14, 0.3, 12]} position={[0, -0.15, -2]} color="#ffffff" map={concreteTex([4, 3], '#2A2D33')} line={0} />
    <Box size={[14, 9, 0.4]} position={[0, 4.5, -5.6]} color="#ffffff" map={concreteTex([4, 2], '#22262D')} line={0.04} />
    {/* monitor wall: 2 rows of code screens around one big main screen */}
    <Monitor position={[0, 2.3, -5.0]} screen={screenTex(main, mp)} w={3.6} h={2.25} />
    {[
      [-3.6, 2.5],
      [3.6, 2.5],
      [-3.6, 4.4],
      [3.6, 4.4],
      [0, 5.4],
    ].map(([x, y], i) => (
      <Monitor key={i} position={[x, y - 0.5, -5.1]} screen={screenTex('code', i + Math.floor(f / 10) % 3)} w={2.2} h={1.3} />
    ))}
    <Box size={[0.06, 0.06, 6]} position={[-4.5, 0.03, -2.5]} color="#111" line={0} />
    {/* desk with keyboard, energy-drink cans */}
    <StandDesk position={[0, 0, -2.6]} w={4.2} color="#3A3F48" />
    <Box size={[1.4, 0.06, 0.45]} position={[0, 2.18, -2.4]} color="#2B2F38" line={0.01} />
    {/* drinking glasses: clear walls with a rim highlight, a drink inside */}
    {[
      [-1.6, '#3FD0FF', 0.55],
      [1.7, '#4FE07A', 0.35],
    ].map(([x, drink, lvl], i) => (
      <group key={i} position={[x, 2.15, -2.45 + i * 0.1]}>
        <mesh position={[0, 0.17, 0]}>
          <cylinderGeometry args={[0.11, 0.09, 0.34, 24, 1, true]} />
          <meshPhysicalMaterial color="#DDEFFF" transparent opacity={0.28} roughness={0.05} metalness={0} clearcoat={1} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.09, 24]} />
          <meshStandardMaterial color="#CFE6F5" transparent opacity={0.5} />
        </mesh>
        <mesh position={[0, 0.34, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.11, 0.008, 6, 28]} />
          <meshBasicMaterial color="#EAF6FF" />
        </mesh>
        <mesh position={[0, 0.02 + (0.32 * lvl) / 2, 0]}>
          <cylinderGeometry args={[0.1 - 0.02 * (1 - lvl) * 0, 0.085, 0.32 * lvl, 24]} />
          <meshStandardMaterial color={drink} transparent opacity={0.75} roughness={0.2} />
        </mesh>
        <mesh position={[0.07, 0.2, 0.06]}>
          <boxGeometry args={[0.012, 0.22, 0.004]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.8} />
        </mesh>
      </group>
    ))}
    {/* calendar on the wall */}
    {cal !== null && <Calendar position={[-5.6, 4.6, -5.35]} pages={calPages} u={cal} />}
    {thursday && <Tag position={[-5.6, 2.6, -5.35]} text="THURSDAY" color="#FF3B3B" w={2.2} h={0.6} />}
    {/* the hacker, back to the screens? no: facing the screens, seen three-quarter from behind or the side */}
    <Toon4 look={LOOKS4.hacker} expr={hackerExpr} armR={press > 0 ? {E: [0.6, 0.85, 0.45], W: [0.3, 0.62 + 0.25 * (1 - Math.min(1, press * 3)), 0.9], hand: 'ball'} : typing(f, 1, 1.2)} armL={typing(f, -1, 1.2)} position={[0, 0, -1.3]} rotation={[0, Math.PI, 0]} t={f} />
    {extra}
  </group>
);
