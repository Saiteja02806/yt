// @ts-nocheck
// Episode 7 sets C, E, G, H (16:9): the Louvre outside with the queue, the police fingerprint office,
// the newspaper kiosk, the 1914 courtroom. Same lit-world look and kit as MonaSets.tsx (A, B, D, F).
import * as THREE from 'three';
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {EffectComposer, N8AO, Vignette, Bloom} from '@react-three/postprocessing';
import {InkPerson3D, Gate, Cam} from './Ink3D';
import {INK_MONA, MONA_POSES, CROWD, JUDGES} from './MonaCast';
import {EnvLight, LitWorld, RBox} from './materials4';
import {ToonCtx} from './toon3d';
import {tex, rng} from './BrazilSets';
import {Knee} from './ShortEngine';
import {ART, PaintingImg, std, darkWood, boards, IRON, GOLD, GOLD_DARK} from './MonaSets';

ART.monaPrint = {src: 'mona/mona-print.jpg', aspect: 640 / 954};
const keep = (m) => {
  m.userData.keep = true;
  return m;
};
const rep = (t, x, y) => {
  const c = t.clone();
  c.anisotropy = 16;
  c.wrapS = c.wrapT = THREE.RepeatWrapping;
  c.repeat.set(x, y);
  c.needsUpdate = true;
  return c;
};

// ======================================================================================================
// textures
// ======================================================================================================
const cobbles = () =>
  tex('setts', 512, 512, (c, w, h) => {
    const r = rng(51);
    c.fillStyle = '#3E3A34';
    c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 42)
      for (let x = -((y / 42) % 2) * 32 - 10; x < w; x += 64) {
        const v = 0.7 + r() * 0.45, ww = 58 - r() * 6, hh = 37 - r() * 4;
        c.fillStyle = `rgb(${Math.floor(120 * v)},${Math.floor(114 * v)},${Math.floor(104 * v)})`;
        c.beginPath();
        c.roundRect(x + 3, y + 3, ww, hh, 9);
        c.fill();
        c.fillStyle = 'rgba(255,255,255,0.07)';
        c.beginPath();
        c.roundRect(x + 7, y + 6, ww * 0.6, hh * 0.35, 6);
        c.fill();
      }
  });
const ashlar = (base = '#D8CCB0', seed = 61) =>
  tex('ashlar' + base, 512, 512, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = base;
    c.fillRect(0, 0, w, h);
    for (let row = 0; row < 8; row++)
      for (let x = -((row % 2) * 64); x < w; x += 128) {
        c.fillStyle = `rgba(${r() > 0.5 ? '255,250,235' : '120,100,70'},${0.04 + r() * 0.08})`;
        c.fillRect(x + 2, row * 64 + 2, 124, 60);
      }
    c.strokeStyle = 'rgba(90,76,56,0.35)';
    c.lineWidth = 2;
    for (let row = 0; row <= 8; row++) {
      c.beginPath();
      c.moveTo(0, row * 64);
      c.lineTo(w, row * 64);
      c.stroke();
      for (let x = -((row % 2) * 64); x < w; x += 128) {
        c.beginPath();
        c.moveTo(x, row * 64);
        c.lineTo(x, row * 64 + 64);
        c.stroke();
      }
    }
    for (let i = 0; i < 3000; i++) {
      c.fillStyle = r() > 0.5 ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.05)';
      c.fillRect(r() * w, r() * h, 2, 2);
    }
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0.6, 'rgba(60,50,40,0)');
    g.addColorStop(1, 'rgba(60,50,40,0.18)');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });
const slate = () =>
  tex('slate', 256, 256, (c, w, h) => {
    const r = rng(71);
    c.fillStyle = '#3A3E46';
    c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16)
      for (let x = -((y / 16) % 2) * 12; x < w; x += 24) {
        c.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},${0.04 + r() * 0.06})`;
        c.fillRect(x + 1, y + 1, 22, 14);
      }
  });
// a made-up 1911 front page: masthead, the headline, the date, columns of print; the picture box is left blank for the print
const frontPage = (seed, masthead, head1, head2) =>
  tex('frontEN' + seed, 384, 512, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = '#ECE4CE';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#16130F';
    c.textAlign = 'center';
    c.font = 'bold 40px serif';
    c.fillText(masthead, w / 2, 48);
    c.fillRect(16, 60, w - 32, 3);
    c.font = '13px serif';
    c.fillText('PARIS - WEDNESDAY 23 AUGUST 1911', w / 2, 78);
    c.fillRect(16, 86, w - 32, 1);
    c.font = 'bold 38px serif';
    c.fillText(head1, w / 2, 128);
    c.font = 'bold 30px serif';
    c.fillText(head2, w / 2, 164);
    c.fillStyle = 'rgba(22,19,15,0.6)';
    for (let col = 0; col < 3; col++)
      for (let y = 186; y < h - 14; y += 8) {
        if (col === 1 && y < 400) continue;
        c.fillRect(18 + col * 118, y, 106 - (r() > 0.85 ? 30 : 0), 3);
      }
    for (let i = 0; i < 1500; i++) {
      c.fillStyle = 'rgba(120,100,60,0.05)';
      c.fillRect(r() * w, r() * h, 2, 2);
    }
  });
const PAGES = [
  ['THE GAZETTE', 'MONA LISA', 'STOLEN!'],
  ['THE COURIER', 'THEFT AT', 'THE LOUVRE!'],
  ['EVENING NEWS', 'WHERE IS', 'MONA LISA?'],
  ['THE MORNING', 'LOUVRE', 'CLOSED'],
];
// a front page in 3D: the paper plus the sepia print of her in the picture box
export const FrontPage = ({i = 0, position, rotation, scale = 1}) => {
  const [m, a, b] = PAGES[i % PAGES.length];
  const t = useMemo(() => frontPage(80 + i, m, a, b), []);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh>
        <planeGeometry args={[0.6, 0.8]} />
        <meshStandardMaterial map={t} roughness={0.95} userData={{keep: true}} />
      </mesh>
      <PaintingImg art="monaPrint" w={0.17} h={0.26} position={[0, -0.04, 0.003]} />
    </group>
  );
};

// ======================================================================================================
// C. the Louvre outside: the long stone palace, the entrance, the queue of people in hats
// ======================================================================================================
const ArchWindow = ({w = 1.4, h = 3.0, position, stone, glass}) => (
  <group position={position}>
    <RBox size={[w + 0.4, h + 0.5, 0.3]} radius={0.04} material={stone} position={[0, 0, 0.05]} />
    <mesh position={[0, -0.15, 0.21]} material={glass}>
      <planeGeometry args={[w, h - 0.5]} />
    </mesh>
    <mesh position={[0, h / 2 - 0.4, 0.21]} material={glass}>
      <circleGeometry args={[w / 2, 24, 0, Math.PI]} />
    </mesh>
    {/* window bars */}
    <RBox size={[0.05, h - 0.4, 0.04]} radius={0.01} material={stone} position={[0, -0.1, 0.24]} />
    {[-0.6, 0.3].map((y) => (
      <RBox key={y} size={[w, 0.05, 0.04]} radius={0.01} material={stone} position={[0, y, 0.24]} />
    ))}
    {/* the carved keystone above */}
    <RBox size={[0.3, 0.4, 0.2]} radius={0.03} material={stone} position={[0, h / 2 + 0.15, 0.22]} />
  </group>
);
export const LouvreOutside = ({noDoor = false}) => {
  const M = useMemo(
    () => ({
      stone: std({map: rep(ashlar(), 6, 3), roughness: 0.9}),
      trim: std({color: '#E2D6BA', roughness: 0.85}),
      glass: std({color: '#2A323A', metalness: 0.3, roughness: 0.25}),
      roof: std({map: rep(slate(), 20, 3), roughness: 0.7}),
      ground: std({map: rep(cobbles(), 22, 13), roughness: 0.85}),
      door: std({map: darkWood(), color: '#7A5A3A', roughness: 0.7}),
      lamp: keep(new THREE.MeshBasicMaterial({color: new THREE.Color(1.5, 1.35, 1.0), toneMapped: false})),
    }),
    [],
  );
  const bays = [-16, -12, -8, 8, 12, 16];
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={M.ground} receiveShadow position={[0, 0, 4]}>
        <planeGeometry args={[70, 40]} />
      </mesh>
      {/* the long wings */}
      <RBox size={[44, 11, 2]} radius={0.05} material={M.stone} position={[0, 5.5, -7]} />
      <RBox size={[44, 0.5, 2.6]} radius={0.05} material={M.trim} position={[0, 4.6, -6.8]} />
      <RBox size={[44, 0.7, 2.8]} radius={0.05} material={M.trim} position={[0, 11, -6.7]} />
      {/* mansard roof with dormers */}
      <mesh position={[0, 12.7, -7.0]} rotation={[-0.5, 0, 0]} material={M.roof}>
        <boxGeometry args={[44, 3.6, 0.3]} />
      </mesh>
      <RBox size={[44, 0.3, 1.0]} radius={0.02} material={M.roof} position={[0, 14.25, -7.85]} />
      {[-18, -14, -10, -6, 6, 10, 14, 18].map((x) => (
        <group key={x} position={[x, 12.4, -6.3]}>
          <RBox size={[1.0, 1.5, 0.6]} radius={0.04} material={M.trim} position={[0, 0, 0]} />
          <mesh position={[0, -0.05, 0.31]} material={M.glass}>
            <planeGeometry args={[0.6, 1.0]} />
          </mesh>
        </group>
      ))}
      {/* ground floor arches and the windows above, pilasters between */}
      {bays.map((x) => (
        <group key={x}>
          <ArchWindow position={[x, 2.2, -6]} w={1.8} h={3.0} stone={M.trim} glass={M.glass} />
          <ArchWindow position={[x, 7.6, -6]} w={1.4} h={2.8} stone={M.trim} glass={M.glass} />
          <RBox size={[0.6, 10.5, 0.3]} radius={0.03} material={M.trim} position={[x + 2, 5.5, -5.9]} />
        </group>
      ))}
      {/* the central pavilion: it steps forward, with columns, a pediment and the tall roof */}
      <RBox size={[10, 13, 3]} radius={0.05} material={M.stone} position={[0, 6.5, -5.8]} />
      {[-4, -2.4, 2.4, 4].map((x) => (
        <mesh key={x} position={[x, 7.4, -4.1]} material={M.trim} castShadow>
          <cylinderGeometry args={[0.3, 0.34, 7.6, 20]} />
        </mesh>
      ))}
      <RBox size={[10.4, 0.8, 3.6]} radius={0.05} material={M.trim} position={[0, 11.5, -5.6]} />
      <mesh position={[0, 14.3, -5.8]} rotation={[0, Math.PI / 4, 0]} scale={[1.45, 1, 0.45]} material={M.roof}>
        <cylinderGeometry args={[1.6, 5.0, 3.6, 4, 1]} />
      </mesh>
      <RBox size={[1.2, 1.2, 0.2]} radius={0.05} material={M.trim} position={[0, 12.6, -4.0]} />
      <ArchWindow position={[-1.2, 7.8, -4.3]} w={1.2} h={2.6} stone={M.trim} glass={M.glass} />
      <ArchWindow position={[1.2, 7.8, -4.3]} w={1.2} h={2.6} stone={M.trim} glass={M.glass} />
      {/* the entrance: a big arch with doors, steps up to it */}
      <group position={[0, 0, -4.2]}>
        <RBox size={[3.2, 4.4, 0.4]} radius={0.04} material={M.trim} position={[0, 2.2, 0]} />
        {noDoor ? (
          <mesh position={[0, 1.9, 0.06]}>
            <planeGeometry args={[2.4, 3.4]} />
            <meshStandardMaterial color="#2A2018" roughness={1} />
          </mesh>
        ) : (
          <RBox size={[2.4, 3.4, 0.2]} radius={0.02} material={M.door} position={[0, 1.9, 0.15]} />
        )}
        <mesh position={[0, 3.6, 0.21]} material={M.door}>
          <circleGeometry args={[1.2, 24, 0, Math.PI]} />
        </mesh>
        <RBox size={[0.04, 3.2, 0.04]} radius={0.01} material={IRON} position={[0, 1.8, 0.27]} />
        {[0, 1, 2].map((k) => (
          <RBox key={k} size={[5 - k * 0.6, 0.16, 1.4 - k * 0.4]} radius={0.02} material={M.trim} position={[0, 0.08 + k * 0.16, 0.8 - k * 0.2]} />
        ))}
      </group>
      {/* gas lamps along the square */}
      {[[-4, -1.2], [-9, -1.2], [15.5, -0.6]].map(([x, z]) => (
        <group key={x} position={[x, 0, z]}>
          <mesh material={IRON} position={[0, 1.8, 0]}>
            <cylinderGeometry args={[0.06, 0.1, 3.6, 10]} />
          </mesh>
          <mesh material={M.lamp} position={[0, 3.85, 0]}>
            <cylinderGeometry args={[0.18, 0.12, 0.4, 6]} />
          </mesh>
          <mesh material={IRON} position={[0, 4.15, 0]}>
            <coneGeometry args={[0.26, 0.25, 6]} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

// ======================================================================================================
// E. the police fingerprint office: walls of card drawers, a desk under a green lamp, the glass with his thumbprint
// ======================================================================================================
const drawerWall = () =>
  tex('drawers', 512, 512, (c, w, h) => {
    const r = rng(91);
    c.fillStyle = '#3A2414';
    c.fillRect(0, 0, w, h);
    const dw = 64, dh = 42;
    for (let y = 4; y < h; y += dh)
      for (let x = 4; x < w; x += dw) {
        const v = 0.85 + r() * 0.25;
        c.fillStyle = `rgb(${Math.floor(120 * v)},${Math.floor(80 * v)},${Math.floor(48 * v)})`;
        c.fillRect(x, y, dw - 6, dh - 6);
        c.fillStyle = 'rgba(255,230,190,0.08)';
        c.fillRect(x, y, dw - 6, 3);
        // brass label frame with a white card, and a brass pull
        c.fillStyle = '#C9A24A';
        c.fillRect(x + 16, y + 7, 26, 13);
        c.fillStyle = '#F2EAD8';
        c.fillRect(x + 18, y + 9, 22, 9);
        c.fillStyle = '#5A4A3A';
        c.fillRect(x + 21, y + 12, 6 + r() * 12, 2);
        c.fillStyle = '#B8902E';
        c.beginPath();
        c.arc(x + 29, y + 28, 4, 0, Math.PI * 2);
        c.fill();
      }
  });
const plaster = (base) =>
  tex('plaster' + base, 256, 256, (c, w, h) => {
    const r = rng(93);
    c.fillStyle = base;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 3000; i++) {
      c.fillStyle = r() > 0.5 ? 'rgba(0,0,0,0.04)' : 'rgba(255,255,255,0.04)';
      c.fillRect(r() * w, r() * h, 2, 2);
    }
  });
// a fingerprint: ridges drawn as nested wobbly loops
const printTex = (transparent = false) =>
  tex('print' + transparent, 256, 256, (c, w, h) => {
    if (!transparent) {
      c.fillStyle = '#F2EAD8';
      c.fillRect(0, 0, w, h);
    }
    c.strokeStyle = transparent ? 'rgba(40,36,30,0.75)' : 'rgba(30,26,22,0.85)';
    c.lineWidth = 3;
    for (let k = 1; k < 14; k++) {
      c.beginPath();
      for (let a = 0; a <= Math.PI * 2 + 0.01; a += 0.1) {
        const rr = k * 7 * (1 + 0.04 * Math.sin(a * 5 + k));
        const x = w / 2 + Math.cos(a) * rr * 0.75, y = h / 2 + Math.sin(a) * rr - (Math.sin(a) > 0 ? 0 : k * 1.5);
        a === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
      }
      c.stroke();
    }
  });
const Card = ({position, rotation}) => {
  const t = useMemo(() => printTex(), []);
  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <planeGeometry args={[0.15, 0.1]} />
        <meshStandardMaterial color="#F2EAD8" roughness={0.9} />
      </mesh>
      {[-0.045, 0, 0.045].map((x) => (
        <mesh key={x} position={[x, -0.01, 0.001]}>
          <planeGeometry args={[0.035, 0.045]} />
          <meshStandardMaterial map={t} roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
};
export const PrintOffice = () => {
  const M = useMemo(
    () => ({
      drawers: std({map: rep(drawerWall(), 3.2, 1.5), roughness: 0.6}),
      wall: std({map: plaster('#5E6A5A'), roughness: 0.95}),
      floor: std({map: rep(boards(), 3, 3), color: '#8A6A50', roughness: 0.75}),
      wood: std({map: darkWood(), color: '#9A6A40', roughness: 0.55}),
      green: std({color: '#2E6A3A', roughness: 0.3, metalness: 0.1}),
      shadeIn: keep(new THREE.MeshBasicMaterial({color: new THREE.Color(1.6, 1.45, 1.0), toneMapped: false})),
      win: keep(new THREE.MeshBasicMaterial({color: new THREE.Color(0.75, 0.82, 0.9), toneMapped: false})),
      felt: std({color: '#2A4A32', roughness: 1}),
    }),
    [],
  );
  const thumb = useMemo(() => printTex(true), []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={M.floor} receiveShadow position={[0, 0, 0.5]}>
        <planeGeometry args={[7, 5]} />
      </mesh>
      {/* back wall: drawers floor to ceiling */}
      <RBox size={[6.4, 3.0, 0.5]} radius={0.02} material={M.drawers} position={[0, 1.5, -1.8]} />
      <RBox size={[6.6, 0.12, 0.6]} radius={0.02} material={M.wood} position={[0, 3.06, -1.78]} />
      <mesh position={[0, 3.4, -2.05]} material={M.wall}>
        <planeGeometry args={[7, 1]} />
      </mesh>
      {/* a ladder on the drawers */}
      <group position={[1.9, 0, -1.2]} rotation={[-0.16, 0, 0]}>
        {[-0.22, 0.22].map((x) => (
          <RBox key={x} size={[0.05, 3.0, 0.05]} radius={0.01} material={M.wood} position={[x, 1.5, 0]} />
        ))}
        {[0.4, 0.8, 1.2, 1.6, 2.0, 2.4].map((y) => (
          <RBox key={y} size={[0.44, 0.04, 0.04]} radius={0.01} material={M.wood} position={[0, y, 0]} />
        ))}
      </group>
      {/* left wall with a tall window (cool daylight), right wall with a board of pinned cards */}
      <mesh position={[-3.2, 1.75, 0.5]} rotation={[0, Math.PI / 2, 0]} material={M.wall}>
        <planeGeometry args={[5, 3.5]} />
      </mesh>
      <group position={[-3.17, 1.9, 0.3]} rotation={[0, Math.PI / 2, 0]}>
        <mesh material={M.win}>
          <planeGeometry args={[1.0, 1.9]} />
        </mesh>
        <RBox size={[1.16, 2.06, 0.06]} radius={0.01} material={M.wood} position={[0, 0, -0.035]} />
        <RBox size={[0.05, 1.9, 0.05]} radius={0.01} material={M.wood} position={[0, 0, 0.03]} />
        {[-0.45, 0.2].map((y) => <RBox key={y} size={[1.0, 0.05, 0.05]} radius={0.01} material={M.wood} position={[0, y, 0.03]} />)}
      </group>
      <mesh position={[3.2, 1.75, 0.5]} rotation={[0, -Math.PI / 2, 0]} material={M.wall}>
        <planeGeometry args={[5, 3.5]} />
      </mesh>
      <group position={[3.15, 1.6, 0.3]} rotation={[0, -Math.PI / 2, 0]}>
        <RBox size={[1.6, 1.0, 0.04]} radius={0.01} material={std({color: '#8A6A44', roughness: 1})} position={[0, 0, 0]} />
        {Array.from({length: 12}).map((_, k) => (
          <Card key={k} position={[-0.6 + (k % 4) * 0.4, 0.3 - Math.floor(k / 4) * 0.28, 0.03]} rotation={[0, 0, (k % 3) * 0.04 - 0.04]} />
        ))}
      </group>
      {/* the desk: green felt top, papers, cards, the lamp */}
      <group position={[0, 0, -0.2]}>
        <RBox size={[1.9, 0.06, 0.9]} radius={0.01} material={M.wood} position={[0, 0.78, 0]} />
        <RBox size={[1.7, 0.01, 0.7]} radius={0.003} material={M.felt} position={[0, 0.815, 0]} />
        <RBox size={[0.5, 0.74, 0.8]} radius={0.01} material={M.wood} position={[-0.65, 0.37, 0]} />
        <RBox size={[0.5, 0.74, 0.8]} radius={0.01} material={M.wood} position={[0.65, 0.37, 0]} />
        {[[-0.5, 0.1, 0.2], [-0.32, 0.18, -0.15], [0.45, 0.05, 0.4]].map(([x, z, a], k) => (
          <Card key={k} position={[x, 0.822, z]} rotation={[-Math.PI / 2, 0, a]} />
        ))}
        {/* the green-shaded lamp */}
        <group position={[0.78, 0.82, -0.2]}>
          <mesh material={GOLD}>
            <cylinderGeometry args={[0.08, 0.1, 0.03, 20]} />
          </mesh>
          <mesh material={GOLD} position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.4, 8]} />
          </mesh>
          <mesh material={M.green} position={[0, 0.42, 0.04]} rotation={[0.25, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.08, 0.08, 0.36, 20, 1, false, 0, Math.PI]} />
          </mesh>
          <mesh material={M.shadeIn} position={[0, 0.38, 0.06]} rotation={[-Math.PI / 2 + 0.25, 0, 0]}>
            <planeGeometry args={[0.34, 0.1]} />
          </mesh>
        </group>
        {/* the pane of glass from the frame, in a stand, with his thumbprint on it */}
        <group position={[-0.05, 0.82, 0.05]} rotation={[0, 0.25, 0]}>
          <RBox size={[0.36, 0.03, 0.08]} radius={0.005} material={M.wood} position={[0, 0.015, 0]} />
          <mesh position={[0, 0.25, 0]}>
            <boxGeometry args={[0.32, 0.44, 0.008]} />
            <meshPhysicalMaterial color="#E4F2F6" transparent opacity={0.12} roughness={0.02} metalness={0} userData={{keep: true}} />
          </mesh>
          {/* a thin brass edge so the glass reads */}
          {[[0, 0.47, 0.32, 0.012], [-0.16, 0.25, 0.012, 0.44], [0.16, 0.25, 0.012, 0.44]].map(([x, y, w, h], k) => (
            <RBox key={k} size={[w, h, 0.012]} radius={0.003} material={GOLD} position={[x, y, 0]} />
          ))}
          <mesh position={[0.04, 0.3, 0.006]}>
            <planeGeometry args={[0.13, 0.16]} />
            <meshBasicMaterial map={thumb} transparent toneMapped={false} />
          </mesh>
        </group>
      </group>
      {/* the detective's chair */}
      <group position={[0.35, 0, -0.95]}>
        <RBox size={[0.5, 0.06, 0.5]} radius={0.01} material={M.wood} position={[0, 0.5, 0]} />
        <RBox size={[0.5, 0.6, 0.05]} radius={0.01} material={M.wood} position={[0, 0.82, -0.23]} />
      </group>
    </group>
  );
};

// ======================================================================================================
// G. the newspaper kiosk on a Paris street: front pages with her face everywhere
// ======================================================================================================
export const Kiosk = () => {
  const M = useMemo(
    () => ({
      green: std({color: '#2E5A3E', roughness: 0.55, metalness: 0.2}),
      dark: std({color: '#1E3A2A', roughness: 0.5, metalness: 0.3}),
      ground: std({map: rep(cobbles(), 10, 5), roughness: 0.85}),
      walk: std({color: '#A8A096', roughness: 0.9}),
      facade: std({map: rep(ashlar('#E6DCC4', 63), 4, 3), roughness: 0.9}),
      glass: std({color: '#2A323A', metalness: 0.3, roughness: 0.25}),
      trim: std({color: '#EDE4CE', roughness: 0.85}),
      awning: std({map: tex('awning', 128, 64, (c, w, h) => { for (let x = 0; x < w; x += 32) { c.fillStyle = (x / 32) % 2 ? '#F2EEE6' : '#A83A32'; c.fillRect(x, 0, 32, h); } }), roughness: 0.9}),
    }),
    [],
  );
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={M.ground} receiveShadow position={[0, 0, 4]}>
        <planeGeometry args={[30, 14]} />
      </mesh>
      <RBox size={[30, 0.15, 3.4]} radius={0.02} material={M.walk} position={[0, 0.075, -2.3]} />
      {/* a Paris building behind: stone, tall windows with iron balconies, a café awning */}
      <RBox size={[30, 12, 0.5]} radius={0.02} material={M.facade} position={[0, 6, -4.2]} />
      {[-9, -6, -3, 0, 3, 6, 9].map((x) => (
        <group key={x}>
          {[4.2, 7.4, 10.4].map((y) => (
            <group key={y} position={[x, y, -3.92]}>
              <RBox size={[1.3, 2.2, 0.12]} radius={0.02} material={M.trim} position={[0, 0, 0]} />
              <mesh position={[0, 0, 0.07]} material={M.glass}>
                <planeGeometry args={[1.0, 1.9]} />
              </mesh>
              {y < 8 && (
                <group position={[0, -0.9, 0.3]}>
                  <RBox size={[1.5, 0.06, 0.5]} radius={0.01} material={M.trim} position={[0, -0.1, 0]} />
                  <RBox size={[1.5, 0.04, 0.04]} radius={0.01} material={IRON} position={[0, 0.5, 0.24]} />
                  {Array.from({length: 9}).map((_, k) => (
                    <RBox key={k} size={[0.02, 0.6, 0.02]} radius={0.005} material={IRON} position={[-0.72 + k * 0.18, 0.2, 0.24]} />
                  ))}
                </group>
              )}
            </group>
          ))}
        </group>
      ))}
      <RBox size={[30, 0.4, 0.8]} radius={0.04} material={M.trim} position={[0, 2.9, -3.8]} />
      <mesh position={[-6, 2.45, -3.2]} rotation={[0.5, 0, 0]} material={M.awning}>
        <planeGeometry args={[6, 1.4]} />
      </mesh>
      {/* the kiosk: a green octagon with a domed roof and a finial, front pages hung all round */}
      <group position={[0.4, 0.15, -1.6]}>
        <mesh material={M.green} position={[0, 1.1, 0]} castShadow>
          <cylinderGeometry args={[1.0, 1.0, 2.2, 8]} />
        </mesh>
        <mesh material={M.dark} position={[0, 2.3, 0]}>
          <cylinderGeometry args={[1.25, 1.25, 0.2, 8]} />
        </mesh>
        <mesh material={M.green} position={[0, 2.65, 0]}>
          <sphereGeometry args={[1.05, 8, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        <mesh material={GOLD_DARK} position={[0, 3.85, 0]}>
          <coneGeometry args={[0.12, 0.6, 8]} />
        </mesh>
        <mesh material={GOLD_DARK} position={[0, 3.6, 0]}>
          <sphereGeometry args={[0.12, 12, 10]} />
        </mesh>
        {[-0.9, -0.3, 0.3, 0.9].map((a, k) => (
          <FrontPage key={k} i={k} position={[Math.sin(a) * 1.02, 1.45, Math.cos(a) * 1.02]} rotation={[0, a, 0]} scale={0.92} />
        ))}
        {[-0.6, 0, 0.6].map((a, k) => (
          <FrontPage key={'l' + k} i={k + 1} position={[Math.sin(a) * 1.02, 0.6, Math.cos(a) * 1.02]} rotation={[0, a, 0]} scale={0.8} />
        ))}
      </group>
      {/* a hoarding on the wall, plastered with the same front pages */}
      <group position={[5.5, 0.15, -3.9]}>
        <RBox size={[3.2, 2.3, 0.08]} radius={0.01} material={std({map: darkWood(), color: '#8A6A44', roughness: 0.8})} position={[0, 1.4, 0]} />
        {Array.from({length: 8}).map((_, k) => (
          <FrontPage key={k} i={k} position={[-1.2 + (k % 4) * 0.8, 1.9 - Math.floor(k / 4) * 0.95, 0.05 + k * 0.002]} rotation={[0, 0, (k % 3) * 0.05 - 0.05]} scale={0.9} />
        ))}
      </group>
    </group>
  );
};

// ======================================================================================================
// H. the courtroom, Florence 1914: panelled walls, the judges' bench, the dock, the crowd on benches
// ======================================================================================================
export const Courtroom = () => {
  const M = useMemo(
    () => ({
      panel: std({map: rep(darkWood(), 3, 2), color: '#B07A50', roughness: 0.55}),
      wall: std({map: plaster('#D8C8A8'), roughness: 0.95}),
      floor: std({map: rep(boards(), 4, 4), color: '#9A7050', roughness: 0.7}),
      bench: std({map: darkWood(), color: '#9A6A40', roughness: 0.55}),
      win: keep(new THREE.MeshBasicMaterial({color: new THREE.Color(1.1, 1.08, 1.0), toneMapped: false})),
      red: std({color: '#7A1E22', roughness: 0.95}),
    }),
    [],
  );
  // the motto in Italian courtrooms: "the law is equal for all"
  const motto = useMemo(
    () =>
      tex('mottoEN', 512, 320, (c, w, h) => {
        c.fillStyle = '#C9A24A';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#6A4A1A';
        c.lineWidth = 6;
        c.strokeRect(14, 14, w - 28, h - 28);
        c.fillStyle = '#3A2410';
        c.textAlign = 'center';
        c.font = 'bold 52px serif';
        c.fillText('THE LAW', w / 2, 112);
        c.fillText('IS EQUAL', w / 2, 178);
        c.fillText('FOR ALL', w / 2, 244);
      }),
    [],
  );
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={M.floor} receiveShadow position={[0, 0, 2]}>
        <planeGeometry args={[12, 12]} />
      </mesh>
      {/* walls: panelling to 2.4 m, plaster above, tall windows on the left */}
      <mesh position={[0, 3.5, -3]} material={M.wall}>
        <planeGeometry args={[12, 7]} />
      </mesh>
      <RBox size={[12, 2.4, 0.1]} radius={0.01} material={M.panel} position={[0, 1.2, -2.95]} />
      {[-6, 6].map((x) => (
        <group key={x}>
          <mesh position={[x, 3.5, 2]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]} material={M.wall}>
            <planeGeometry args={[12, 7]} />
          </mesh>
          <RBox size={[0.1, 2.4, 12]} radius={0.01} material={M.panel} position={[x * 0.99, 1.2, 2]} />
        </group>
      ))}
      {[-1.5, 2.0, 5.5].map((z) => (
        <group key={z} position={[-5.93, 4.0, z]} rotation={[0, Math.PI / 2, 0]}>
          <mesh material={M.win}>
            <planeGeometry args={[1.4, 2.8]} />
          </mesh>
          <RBox size={[1.6, 0.12, 0.12]} radius={0.01} material={M.bench} position={[0, -1.45, 0.04]} />
        </group>
      ))}
      {/* the raised judges' bench across the back, a red cloth front, a carved panel above */}
      <RBox size={[6, 0.95, 1.6]} radius={0.02} material={M.bench} position={[0, 0.475, -2.1]} />
      <RBox size={[5.6, 0.8, 0.2]} radius={0.02} material={M.bench} position={[0, 1.0, -1.35]} />
      <RBox size={[5.0, 0.5, 0.02]} radius={0.01} material={M.red} position={[0, 1.0, -1.24]} />
      <RBox size={[5.9, 0.08, 0.5]} radius={0.01} material={M.bench} position={[0, 1.42, -1.45]} />
      <group position={[0, 3.6, -2.92]}>
        <RBox size={[2.6, 1.7, 0.1]} radius={0.03} material={M.panel} position={[0, 0, 0]} />
        <mesh position={[0, 0, 0.06]}>
          <planeGeometry args={[2.2, 1.4]} />
          <meshStandardMaterial map={motto} roughness={0.6} userData={{keep: true}} />
        </mesh>
      </group>
      {/* the dock on the right: a wooden enclosure with a rail */}
      <group position={[3.6, 0, 0.2]} rotation={[0, -0.5, 0]}>
        <RBox size={[1.6, 0.95, 0.08]} radius={0.01} material={M.bench} position={[0, 0.48, 0.6]} />
        <RBox size={[0.08, 0.95, 1.2]} radius={0.01} material={M.bench} position={[-0.8, 0.48, 0]} />
        <RBox size={[0.08, 0.95, 1.2]} radius={0.01} material={M.bench} position={[0.8, 0.48, 0]} />
        <RBox size={[1.7, 0.08, 0.14]} radius={0.01} material={M.bench} position={[0, 0.98, 0.6]} />
        {Array.from({length: 7}).map((_, k) => (
          <mesh key={k} material={IRON} position={[-0.6 + k * 0.2, 1.3, 0.6]}>
            <cylinderGeometry args={[0.012, 0.012, 0.6, 6]} />
          </mesh>
        ))}
        <RBox size={[1.6, 0.04, 0.04]} radius={0.01} material={IRON} position={[0, 1.6, 0.6]} />
      </group>
      {/* the spectators' benches */}
      {[1.8, 3.0].map((z) => (
        <group key={z}>
          {[-2.6, 0.2].map((x) => (
            <group key={x} position={[x, 0, z]}>
              <RBox size={[2.4, 0.06, 0.42]} radius={0.01} material={M.bench} position={[0, 0.46, 0]} />
              <RBox size={[2.4, 0.5, 0.05]} radius={0.01} material={M.bench} position={[0, 0.72, 0.22]} />
              {[-1.1, 1.1].map((lx) => (
                <RBox key={lx} size={[0.06, 0.46, 0.4]} radius={0.01} material={M.bench} position={[lx, 0.23, 0]} />
              ))}
            </group>
          ))}
        </group>
      ))}
    </group>
  );
};

// ======================================================================================================
// approval stills (16:9)
// ======================================================================================================
const P = (spec, p, pose = {}, rot = 0) => <InkPerson3D key={p.join()} spec={spec} pose={{expr: 'neutral', armL: [12, 6], armR: [12, 6], ...pose}} position={p} rotY={rot} />;
const VIEWS = {
  // C: the Louvre outside, a long queue to the door (1911: to see the empty wall; 1914: to see her back)
  louvre: {cam: {pos: [9.5, 1.7, 6.5], tgt: [3.0, 3.0, -3.0], fov: 54}, expo: 1.0, bg: '#C6D2DC'},
  // E: the fingerprint office: the detective with his magnifier, the glass with the thumbprint under the lamp
  prints: {cam: {pos: [1.3, 1.45, 3.0], tgt: [-0.1, 1.05, -0.6], fov: 50}, expo: 1.0, bg: '#000'},
  // G: the newspaper kiosk: her face on every front page, the poet and the young painter in the crowd
  kiosk: {cam: {pos: [2.2, 1.6, 5.4], tgt: [0.8, 1.6, -1.6], fov: 50}, expo: 1.0, bg: '#C6D2DC'},
  // H: the courtroom 1914: the judges, Vincenzo in the dock, the crowd on benches
  court: {cam: {pos: [5.5, 1.85, 3.0], tgt: [-1.0, 1.35, -0.9], fov: 54}, expo: 1.0, bg: '#000'},
};
export const MonaSet2 = ({view = 'louvre'}) => {
  const V = VIEWS[view];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ThreeCanvas width={1920} height={1080} shadows gl={{antialias: true, preserveDrawingBuffer: true, toneMappingExposure: V.expo}} dpr={1.5}>
        <color attach="background" args={[V.bg]} />
        <Gate />
        <Cam {...V.cam} />
        <EnvLight intensity={0.3} />
        {(view === 'louvre' || view === 'kiosk') && (
          <group>
            <hemisphereLight args={['#E8F0F8', '#6A5A48', 0.7]} />
            <directionalLight position={[14, 18, 10]} intensity={2.6} color="#FFEED8" castShadow shadow-mapSize={[4096, 4096]} shadow-camera-left={-22} shadow-camera-right={22} shadow-camera-top={22} shadow-camera-bottom={-22} shadow-camera-far={80} shadow-bias={-0.0004} />
          </group>
        )}
        {view === 'prints' && (
          <group>
            <hemisphereLight args={['#C8D4E0', '#3A2A20', 0.3]} />
            <directionalLight position={[-6, 3, 1]} intensity={1.0} color="#D8E4F4" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} shadow-bias={-0.0004} />
            <spotLight position={[0.78, 1.25, -0.1]} target-position={[0, 0.8, 0]} angle={1.0} penumbra={0.6} intensity={8} distance={4} color="#FFE2A8" castShadow />
            <pointLight position={[0.3, 1.6, 0.6]} color="#FFD8A0" intensity={2.5} distance={5} />
          </group>
        )}
        {view === 'court' && (
          <group>
            <hemisphereLight args={['#FFF4E0', '#5A4030', 0.55]} />
            <directionalLight position={[-9, 7, 2]} intensity={2.6} color="#FFEBD0" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-bias={-0.0004} />
            <pointLight position={[0, 4, 2]} color="#FFE0B0" intensity={6} distance={10} />
          </group>
        )}
        <ToonCtx.Provider value={false}>
          <LitWorld wear={false}>
            {view === 'louvre' && <LouvreOutside />}
            {view === 'prints' && <PrintOffice />}
            {view === 'kiosk' && <Kiosk />}
            {view === 'court' && <Courtroom />}
          </LitWorld>
        </ToonCtx.Provider>
        {view === 'louvre' && [
          // the queue: from the steps out towards the camera, a guard at the door
          ...Array.from({length: 14}).map((_, k) => [1.6 + k * 0.85, -2.2 + (k % 2) * 0.25 + Math.max(0, k - 9) * 0.35]).map(([x, z], k) =>
            P(CROWD[k % CROWD.length], [x, 0, z], {expr: k % 4 === 0 ? 'happy' : k % 4 === 2 ? 'worried' : 'neutral'}, -1.15 + (k % 3) * 0.15),
          ),
          P(INK_MONA.guard, [-1.9, 0.16, -3.0], MONA_POSES.guard, 0.5),
        ]}
        {view === 'prints' && [
          P(INK_MONA.detective, [0.15, 0, -0.75], MONA_POSES.detective, 0.15),
          P(INK_MONA.policeOld, [-1.3, 0, -0.3], {expr: 'worried'}, 0.7),
        ]}
        {view === 'kiosk' && [
          P(INK_MONA.poet, [-1.2, 0, 0.6], {expr: 'shocked', armL: [50, -80], armR: [50, -80], propR: {kind: 'newspaper', ang: 0}}, 0.35),
          P(INK_MONA.picasso, [2.6, 0, 0.3], {expr: 'worried'}, -0.5),
          P(CROWD[4], [-0.1, 0, 0.0], {expr: 'shocked', armR: [50, -80], propR: {kind: 'newspaper', ang: 0}}, 0.1),
          P(CROWD[0], [1.5, 0, 0.9], {expr: 'shocked'}, -0.2),
          P(CROWD[3], [-2.6, 0, -0.4], {}, 0.6),
        ]}
        {view === 'court' && [
          P(JUDGES[1], [-1.3, 0.95, -2.1], {}, 0.35),
          P(JUDGES[0], [0, 0.95, -2.15], {}, 0.45),
          P(JUDGES[2], [1.3, 0.95, -2.1], {}, 0.6),
          P(INK_MONA.vincenzoSuit, [3.5, 0, 0.1], {expr: 'worried', armL: [30, -40], armR: [30, -40]}, 0.35),
          P(INK_MONA.policeYoung, [4.3, 0, -1.2], {}, -1.0),
          ...[[-3.2, 1.8], [-2.0, 1.8], [-0.4, 1.8], [0.8, 1.8], [-3.0, 3.0], [-1.9, 3.0], [-0.2, 3.0], [0.9, 3.0]].map(([x, z], k) =>
            P(CROWD[(k + 2) % CROWD.length], [x, 0, z + 0.1], {sit: 0.49, expr: k % 3 === 0 ? 'worried' : 'neutral', yaw: -0.75 - (k % 2) * 0.2, armL: [14, 30], armR: [14, 30], reachL: 0.12, reachR: 0.12}, Math.PI),
          ),
        ]}
        <EffectComposer multisampling={0}>
          <N8AO aoRadius={0.6} intensity={2.5} distanceFalloff={0.6} halfRes quality="high" color="#2A1C18" />
          <Bloom intensity={0.35} luminanceThreshold={0.92} mipmapBlur />
          <Knee />
          <Vignette offset={0.3} darkness={0.4} />
        </EffectComposer>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
