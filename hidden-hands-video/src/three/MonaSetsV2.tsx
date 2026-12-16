// @ts-nocheck
// Episode 7 sets B-H, v2: brought up to the long-form frame bar (knowledge/visuals/longform-frame-bar.md).
// The base rooms stay in MonaSets.tsx / MonaSets2.tsx; this file adds what the references have and ours did not:
// a fully dressed room with story props, a foreground layer, motivated warm-cool light with visible shafts, people doing
// the action of the line, a wide plus a story insert per set, a colour grade and depth of field.
import * as THREE from 'three';
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {EffectComposer, N8AO, Vignette, Bloom, DepthOfField, HueSaturation, BrightnessContrast} from '@react-three/postprocessing';
import {InkPerson3D, Gate, Cam} from './Ink3D';
import {INK_MONA, MONA_POSES, CROWD, JUDGES} from './MonaCast';
import {EnvLight, LitWorld, RBox} from './materials4';
import {ToonCtx} from './toon3d';
import {tex, rng} from './BrazilSets';
import {Knee} from './ShortEngine';
import {ART, PaintingImg, std, darkWood, IRON, GOLD, GildedFrame, Trunk, AtticRoom, HotelRoom, BackStairs} from './MonaSets';
import {LouvreOutside, PrintOffice, Kiosk, Courtroom, FrontPage} from './MonaSets2';
import {OrnateFrame, LightShafts} from './MonaSalon';

const keep = (m) => {
  m.userData.keep = true;
  return m;
};
const rep = (t, x, y) => {
  const c = t.clone();
  c.wrapS = c.wrapT = THREE.RepeatWrapping;
  c.repeat.set(x, y);
  c.needsUpdate = true;
  return c;
};
const WOOD = () => std({map: darkWood(), color: '#A07850', roughness: 0.6});
const glow = (r, g, b) => keep(new THREE.MeshBasicMaterial({color: new THREE.Color(r, g, b), toneMapped: false}));

// ======================================================================================================
// shared dressing
// ======================================================================================================
// grime: a one-off (not tiled) overlay on a wall: a dirty band at the floor, water stains, scuffs, a peeling patch
const grimeTex = (seed) =>
  tex('grime' + seed, 512, 256, (c, w, h) => {
    const r = rng(seed);
    c.clearRect(0, 0, w, h);
    const g = c.createLinearGradient(0, h * 0.72, 0, h);
    g.addColorStop(0, 'rgba(40,28,18,0)');
    g.addColorStop(1, 'rgba(40,28,18,0.45)');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    const top = c.createLinearGradient(0, 0, 0, h * 0.18);
    top.addColorStop(0, 'rgba(40,30,20,0.35)');
    top.addColorStop(1, 'rgba(40,30,20,0)');
    c.fillStyle = top;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 5; i++) {
      // water stain: a pale ring with a darker edge, running down
      const x = r() * w, y = r() * h * 0.5, rad = 20 + r() * 45;
      const s = c.createRadialGradient(x, y, rad * 0.3, x, y + rad * 0.4, rad);
      s.addColorStop(0, 'rgba(120,96,60,0.05)');
      s.addColorStop(0.85, 'rgba(90,64,36,0.22)');
      s.addColorStop(1, 'rgba(90,64,36,0)');
      c.fillStyle = s;
      c.beginPath();
      c.ellipse(x, y + rad * 0.4, rad, rad * 1.3, 0, 0, Math.PI * 2);
      c.fill();
    }
    for (let i = 0; i < 40; i++) {
      c.strokeStyle = 'rgba(30,20,12,0.18)';
      c.lineWidth = 1 + r() * 2;
      const x = r() * w, y = h * (0.6 + r() * 0.35);
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + (r() - 0.5) * 30, y + (r() - 0.5) * 8);
      c.stroke();
    }
    // a peeling corner
    c.fillStyle = 'rgba(200,184,150,0.5)';
    const px = w * (0.15 + r() * 0.7), py = h * (0.1 + r() * 0.2);
    c.beginPath();
    c.moveTo(px, py);
    c.lineTo(px + 34, py + 6);
    c.lineTo(px + 20, py + 40);
    c.closePath();
    c.fill();
  });
export const Grime = ({w, h, position, rotation, seed = 1, opacity = 1}) => {
  const t = useMemo(() => grimeTex(seed), []);
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[w, h]} />
      <meshStandardMaterial map={t} transparent opacity={opacity} depthWrite={false} roughness={1} userData={{keep: true}} polygonOffset polygonOffsetFactor={-1} />
    </mesh>
  );
};
export const Table = ({position, rotation, w = 0.9, d = 0.6, h = 0.74, cloth = null}) => {
  const wood = useMemo(WOOD, []);
  return (
    <group position={position} rotation={rotation}>
      <RBox size={[w, 0.05, d]} radius={0.01} material={wood} position={[0, h, 0]} />
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => (
        <RBox key={i} size={[0.05, h, 0.05]} radius={0.008} material={wood} position={[sx * (w / 2 - 0.06), h / 2, sz * (d / 2 - 0.06)]} />
      ))}
      {cloth && <RBox size={[w * 0.7, 0.012, d * 1.05]} radius={0.004} material={std({color: cloth, roughness: 1})} position={[0, h + 0.03, 0]} />}
    </group>
  );
};
export const Chair = ({position, rotation, coat = null}) => {
  const wood = useMemo(WOOD, []);
  return (
    <group position={position} rotation={rotation}>
      <RBox size={[0.44, 0.04, 0.42]} radius={0.01} material={wood} position={[0, 0.46, 0]} />
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => (
        <RBox key={i} size={[0.035, sz < 0 ? 0.98 : 0.46, 0.035]} radius={0.006} material={wood} position={[sx * 0.19, sz < 0 ? 0.49 : 0.23, sz * 0.18]} />
      ))}
      {[0.72, 0.88].map((y) => (
        <RBox key={y} size={[0.4, 0.05, 0.03]} radius={0.006} material={wood} position={[0, y, -0.18]} />
      ))}
      {coat && (
        // a coat thrown over the back of the chair: a soft draped shape and a sleeve hanging down
        <group>
          <RBox size={[0.5, 0.42, 0.1]} radius={0.05} material={std({color: coat, roughness: 1})} position={[0, 0.78, -0.2]} rotation={[0.15, 0, 0.05]} />
          <RBox size={[0.5, 0.05, 0.3]} radius={0.025} material={std({color: coat, roughness: 1})} position={[0, 0.5, -0.06]} />
          <RBox size={[0.11, 0.42, 0.1]} radius={0.04} material={std({color: coat, roughness: 1})} position={[0.24, 0.56, -0.12]} rotation={[0, 0, 0.1]} />
        </group>
      )}
    </group>
  );
};
// an oil lamp with a glass chimney: the warm practical light of a room
export const OilLamp = ({position, intensity = 3.5, distance = 5}) => (
  <group position={position}>
    <mesh material={GOLD} position={[0, 0.06, 0]}>
      <cylinderGeometry args={[0.06, 0.08, 0.12, 16]} />
    </mesh>
    <mesh material={glow(1.8, 1.4, 0.8)} position={[0, 0.17, 0]}>
      <sphereGeometry args={[0.025, 10, 8]} />
    </mesh>
    <mesh position={[0, 0.22, 0]}>
      <cylinderGeometry args={[0.035, 0.05, 0.2, 16, 1, true]} />
      <meshPhysicalMaterial color="#FFF4E0" transparent opacity={0.3} roughness={0.05} side={THREE.DoubleSide} userData={{keep: true}} />
    </mesh>
    <pointLight position={[0, 0.2, 0]} color="#FFC27A" intensity={intensity} distance={distance} decay={1.6} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.002} />
  </group>
);
export const Bottle = ({position, color = '#2E4A2A', h = 0.28}) => (
  <group position={position}>
    <mesh position={[0, h * 0.35, 0]}>
      <cylinderGeometry args={[0.035, 0.038, h * 0.7, 14]} />
      <meshPhysicalMaterial color={color} roughness={0.15} transmission={0.2} transparent opacity={0.85} userData={{keep: true}} />
    </mesh>
    <mesh position={[0, h * 0.82, 0]}>
      <cylinderGeometry args={[0.012, 0.03, h * 0.3, 12]} />
      <meshPhysicalMaterial color={color} roughness={0.15} transparent opacity={0.85} userData={{keep: true}} />
    </mesh>
  </group>
);
export const Books = ({position, rotation, n = 5}) => {
  const r = rng(n * 7);
  const cols = ['#6A2A22', '#2A3A5A', '#3A5A3A', '#8A6A3A', '#4A2A3A', '#2A2A2A'];
  let x = 0;
  return (
    <group position={position} rotation={rotation}>
      {Array.from({length: n}).map((_, i) => {
        const t = 0.03 + r() * 0.03, hh = 0.18 + r() * 0.08;
        x += t + 0.004;
        return <RBox key={i} size={[t, hh, 0.14]} radius={0.004} material={std({color: cols[i % cols.length], roughness: 0.8})} position={[x, hh / 2, 0]} rotation={[0, 0, i === n - 1 ? -0.25 : 0]} />;
      })}
    </group>
  );
};
const RUG = (seed, a, b) =>
  tex('rug' + seed, 256, 256, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = a;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = b;
    c.lineWidth = 10;
    c.strokeRect(14, 14, w - 28, h - 28);
    c.lineWidth = 3;
    c.strokeRect(30, 30, w - 60, h - 60);
    c.fillStyle = b;
    c.save();
    c.translate(w / 2, h / 2);
    c.rotate(Math.PI / 4);
    c.fillRect(-40, -40, 80, 80);
    c.restore();
    for (let i = 0; i < 2500; i++) {
      c.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.07)';
      c.fillRect(r() * w, r() * h, 2, 2);
    }
  });
export const Rug = ({position, w, d, rotation = 0, a = '#6A2A22', b = '#C8A060', seed = 1}) => {
  const t = useMemo(() => RUG(seed, a, b), []);
  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, rotation]} receiveShadow>
      <planeGeometry args={[w, d]} />
      <meshStandardMaterial map={t} roughness={1} userData={{keep: true}} />
    </mesh>
  );
};
// a sheet of paper with a few lines of text (calendar, notice, poster)
const paperTex = (key, lines, opts = {}) =>
  tex('paper' + key, 256, 340, (c, w, h) => {
    c.fillStyle = opts.bg || '#EDE4CC';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#1E1A14';
    c.textAlign = 'center';
    lines.forEach(([txt, size, y, col]) => {
      c.font = `bold ${size}px serif`;
      c.fillStyle = col || '#1E1A14';
      c.fillText(txt, w / 2, y);
    });
    if (opts.grid) {
      c.strokeStyle = 'rgba(30,26,20,0.5)';
      c.lineWidth = 1;
      for (let y = 0; y < 5; y++)
        for (let x = 0; x < 7; x++) {
          c.strokeRect(18 + x * 31, 150 + y * 34, 31, 34);
          c.font = '12px serif';
          c.fillStyle = (y * 7 + x + 1 === 21 || y * 7 + x + 1 === 22) ? '#A0201A' : '#2A2420';
          if (y * 7 + x + 1 <= 31) c.fillText(String(y * 7 + x + 1), 33 + x * 31, 172 + y * 34);
        }
    }
    if (opts.heads) {
      // Bertillon-style chart: head profiles with measuring lines
      for (let k = 0; k < 6; k++) {
        const x = 50 + (k % 3) * 78, y = 140 + Math.floor(k / 3) * 110;
        c.strokeStyle = '#2A2420';
        c.lineWidth = 2;
        c.beginPath();
        c.ellipse(x, y, 22, 30, 0, 0, Math.PI * 2);
        c.stroke();
        c.beginPath();
        c.moveTo(x + 20, y - 4);
        c.lineTo(x + 30, y + 4);
        c.lineTo(x + 20, y + 8);
        c.stroke();
        c.strokeStyle = '#A0201A';
        c.beginPath();
        c.moveTo(x - 30, y - 30);
        c.lineTo(x - 30, y + 30);
        c.moveTo(x - 26, y + 40);
        c.lineTo(x + 26, y + 40);
        c.stroke();
      }
    }
    const r = rng(key.length * 13);
    for (let i = 0; i < 800; i++) {
      c.fillStyle = 'rgba(120,96,60,0.06)';
      c.fillRect(r() * w, r() * h, 2, 2);
    }
  });
export const Paper = ({k, lines, opts, w = 0.3, position, rotation}) => {
  const t = useMemo(() => paperTex(k, lines, opts), []);
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[w, w * 1.33]} />
      <meshStandardMaterial map={t} roughness={0.95} userData={{keep: true}} side={THREE.DoubleSide} />
    </mesh>
  );
};
export const Curtain = ({position, rotation, w = 0.6, h = 2.2, color = '#6A2A2A', sheer = false}) => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(w, h, 40, 1);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / w) * Math.PI * 9) * 0.04);
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <mesh geometry={geo} position={position} rotation={rotation} castShadow={!sheer}>
      <meshStandardMaterial color={color} roughness={0.95} transparent={sheer} opacity={sheer ? 0.55 : 1} side={THREE.DoubleSide} userData={{keep: true}} />
    </mesh>
  );
};
export const Chandelier = ({position}) => (
  <group position={position}>
    <mesh material={IRON} position={[0, 0.6, 0]}>
      <cylinderGeometry args={[0.012, 0.012, 1.2, 6]} />
    </mesh>
    <mesh material={GOLD} position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.45, 0.025, 8, 32]} />
    </mesh>
    {Array.from({length: 6}).map((_, i) => {
      const a = (i / 6) * Math.PI * 2;
      return (
        <mesh key={i} material={glow(1.7, 1.45, 1.0)} position={[Math.cos(a) * 0.45, 0.1, Math.sin(a) * 0.45]}>
          <sphereGeometry args={[0.07, 12, 10]} />
        </mesh>
      );
    })}
    <pointLight position={[0, -0.1, 0]} color="#FFD9A0" intensity={9} distance={9} decay={1.6} />
  </group>
);
export const Clock = ({position, rotation}) => (
  <group position={position} rotation={rotation}>
    <mesh material={WOOD()} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.26, 0.26, 0.06, 32]} />
    </mesh>
    <mesh position={[0, 0, 0.032]}>
      <circleGeometry args={[0.21, 32]} />
      <meshStandardMaterial color="#F2EAD8" roughness={0.6} />
    </mesh>
    {[[0, 0.07, 0.14, 0.012], [0.05, -0.02, 0.012, 0.1]].map(([x, y, w, h], i) => (
      <mesh key={i} position={[x, y, 0.036]} rotation={[0, 0, i ? 0.9 : 0]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial color="#1A1612" />
      </mesh>
    ))}
  </group>
);

// ======================================================================================================
// D. the attic, dressed: his table with the oil lamp and the newspaper about the theft, his white work coat on a chair,
// glazier's tools and panes, a stove, clothes on pegs, a calendar, stains; cool roof-window light against the warm lamp
// ======================================================================================================
export const AtticDress = () => {
  const wood = useMemo(WOOD, []);
  const glass = useMemo(() => keep(new THREE.MeshPhysicalMaterial({color: '#DDEEF2', transparent: true, opacity: 0.28, roughness: 0.05})), []);
  return (
    <group>
      <Grime w={4.4} h={2.8} position={[0, 1.4, -1.49]} seed={3} />
      <Grime w={4} h={2.8} position={[-2.19, 1.4, 0.5]} rotation={[0, Math.PI / 2, 0]} seed={5} />
      <Rug position={[-0.6, 0.004, 0.3]} w={1.5} d={0.9} a="#5A3A2A" b="#A88A5A" seed={2} />
      {/* his table under the slope: bread, wine, the oil lamp, and today's paper: her face on the front page */}
      <Table position={[1.25, 0, 1.55]} w={0.85} d={0.55} />
      <OilLamp position={[1.45, 0.77, 1.45]} intensity={4} />
      <group position={[1.05, 0.772, 1.6]} rotation={[-Math.PI / 2, 0, 0.3]}>
        <FrontPage i={0} position={[0, 0, 0]} scale={0.55} />
      </group>
      <Bottle position={[1.55, 0.77, 1.7]} color="#3A1A1A" />
      <mesh position={[0.95, 0.8, 1.38]} material={std({color: '#C89A5A', roughness: 0.9})} scale={[0.14, 0.05, 0.07]}>
        <sphereGeometry args={[1, 14, 10]} />
      </mesh>
      {/* his white work coat over the chair (the coat he wore that Monday) */}
      <Chair position={[-1.75, 0, -0.15]} rotation={[0, 1.2, 0]} coat="#EDE8DC" />
      {/* glazier's trade: a toolbox, panes of glass leaning on the knee wall, a putty knife */}
      <group position={[1.9, 0, 0.1]}>
        <RBox size={[0.5, 0.22, 0.28]} radius={0.01} material={wood} position={[0, 0.11, 0]} />
        <RBox size={[0.04, 0.2, 0.04]} radius={0.01} material={IRON} position={[0, 0.3, 0]} />
        {[0, 1, 2].map((k) => (
          <mesh key={k} material={glass} position={[0.18 - k * 0.05, 0.42, -0.25 - k * 0.06]} rotation={[0, Math.PI / 2, 0.22]}>
            <boxGeometry args={[0.6, 0.8, 0.006]} />
          </mesh>
        ))}
      </group>
      {/* a cast-iron stove and its pipe */}
      <group position={[0.75, 0, -1.15]}>
        <mesh material={IRON} position={[0, 0.35, 0]} castShadow>
          <cylinderGeometry args={[0.2, 0.22, 0.7, 20]} />
        </mesh>
        <mesh material={IRON} position={[0, 1.55, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 1.7, 12]} />
        </mesh>
        <mesh material={glow(1.4, 0.5, 0.15)} position={[0, 0.25, 0.2]}>
          <planeGeometry args={[0.12, 0.06]} />
        </mesh>
      </group>
      {/* pegs on the back wall: his hat and jacket; a calendar for August 1911 with two days marked */}
      <RBox size={[1.0, 0.06, 0.03]} radius={0.01} material={wood} position={[-1.2, 1.75, -1.47]} />
      <mesh material={std({color: '#2A2420', roughness: 0.8})} position={[-1.55, 1.68, -1.38]} scale={[0.13, 0.07, 0.13]}>
        <sphereGeometry args={[1, 14, 10]} />
      </mesh>
      <RBox size={[0.4, 0.62, 0.08]} radius={0.06} material={std({color: '#5A4632', roughness: 1})} position={[-0.95, 1.4, -1.42]} />
      <Paper k="cal1911" lines={[['AUGUST', 30, 60], ['1911', 52, 118]]} opts={{grid: true}} w={0.26} position={[0.2, 1.62, -1.48]} />
      {/* a small framed print by Leonardo on the wall: the painter he admired */}
      <GildedFrame w={0.34} border={0.04} art="anne" position={[-0.5, 1.9, -1.48]} />
      {/* shoes under the bed, books on the floor by the bed */}
      {[-0.1, 0.05].map((x) => (
        <mesh key={x} material={std({color: '#2A1E16', roughness: 0.6})} position={[-0.4 + x, 0.04, -0.4]} scale={[0.05, 0.04, 0.13]}>
          <sphereGeometry args={[1, 12, 8]} />
        </mesh>
      ))}
      <Books position={[-1.7, 0, -0.3]} rotation={[0, 0.4, 0]} n={4} />
    </group>
  );
};

// ======================================================================================================
// F. the Florence hotel room, dressed: lace curtains, a wardrobe with a mirror, a washstand, an armchair, a rug,
// the boss's coat and the dealer's hat; afternoon sun through the window in shafts
// ======================================================================================================
export const HotelDress = () => {
  const wood = useMemo(WOOD, []);
  return (
    <group>
      <Grime w={5} h={3.2} position={[0, 1.6, -1.49]} seed={7} opacity={0.6} />
      <Rug position={[-0.6, 0.004, 0.75]} w={2.2} d={1.5} a="#6A2A28" b="#C8A060" seed={4} />
      {/* lace curtains at the window, heavy drapes to the sides */}
      <Curtain position={[1.0, 1.6, -1.42]} w={0.45} h={2.0} color="#F4EEE2" sheer />
      <Curtain position={[1.7, 1.6, -1.42]} w={0.45} h={2.0} color="#F4EEE2" sheer />
      <Curtain position={[0.55, 1.65, -1.38]} w={0.35} h={2.3} color="#5A2A26" />
      <Curtain position={[2.15, 1.65, -1.38]} w={0.35} h={2.3} color="#5A2A26" />
      <RBox size={[1.9, 0.05, 0.05]} radius={0.01} material={GOLD} position={[1.35, 2.82, -1.36]} />
      {/* wardrobe with a mirror door on the left wall */}
      <group position={[-2.2, 0, 1.3]} rotation={[0, Math.PI / 2, 0]}>
        <RBox size={[1.1, 2.2, 0.55]} radius={0.02} material={wood} position={[0, 1.1, 0]} />
        <RBox size={[1.2, 0.12, 0.6]} radius={0.02} material={wood} position={[0, 2.24, 0]} />
        <mesh position={[0.26, 1.15, 0.28]}>
          <planeGeometry args={[0.42, 1.5]} />
          <meshStandardMaterial color="#B8C4C8" metalness={1} roughness={0.08} userData={{keep: true}} />
        </mesh>
        <RBox size={[0.42, 1.5, 0.02]} radius={0.01} material={wood} position={[-0.26, 1.15, 0.28]} />
      </group>
      {/* washstand with basin, jug and towel */}
      <group position={[-1.95, 0, 0.0]} rotation={[0, Math.PI / 2, 0]}>
        <RBox size={[0.7, 0.8, 0.45]} radius={0.02} material={wood} position={[0, 0.4, 0]} />
        <RBox size={[0.74, 0.04, 0.48]} radius={0.01} material={std({color: '#E8E2D6', roughness: 0.3})} position={[0, 0.82, 0]} />
        <mesh position={[0, 0.88, 0]}>
          <cylinderGeometry args={[0.18, 0.11, 0.09, 20]} />
          <meshStandardMaterial color="#F2EEE6" roughness={0.25} />
        </mesh>
        <mesh position={[0.22, 0.97, -0.08]}>
          <cylinderGeometry args={[0.055, 0.075, 0.24, 16]} />
          <meshStandardMaterial color="#F2EEE6" roughness={0.25} />
        </mesh>
        <RBox size={[0.3, 0.4, 0.02]} radius={0.01} material={std({color: '#EDE6D6', roughness: 1})} position={[-0.25, 0.6, 0.24]} />
      </group>
      {/* an armchair by the window with the museum boss's coat; the dealer's bowler on the table */}
      <group position={[2.0, 0, -0.5]} rotation={[0, -2.3, 0]}>
        <RBox size={[0.7, 0.4, 0.65]} radius={0.08} material={std({color: '#5A4A3A', roughness: 1})} position={[0, 0.3, 0]} />
        <RBox size={[0.7, 0.6, 0.15]} radius={0.06} material={std({color: '#5A4A3A', roughness: 1})} position={[0, 0.75, -0.26]} />
        {[-0.33, 0.33].map((x) => (
          <RBox key={x} size={[0.12, 0.25, 0.6]} radius={0.05} material={std({color: '#5A4A3A', roughness: 1})} position={[x, 0.6, 0]} />
        ))}
        <RBox size={[0.5, 0.5, 0.08]} radius={0.05} material={std({color: '#1E1E22', roughness: 1})} position={[0, 0.7, -0.15]} rotation={[0.3, 0, 0]} />
      </group>
      <mesh material={std({color: '#1A1A1A', roughness: 0.8})} position={[-2.0, 0.84, -1.0]} scale={[0.15, 0.08, 0.15]}>
        <sphereGeometry args={[1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      {/* a framed print over the bed, a small mirror, a luggage label on the trunk handle */}
      <GildedFrame w={0.6} border={0.05} art="raphael" position={[-0.7, 2.25, -1.48]} />
      <Paper k="tag" lines={[['V. LEONARD', 26, 80], ['FLORENCE', 22, 120]]} w={0.08} position={[-0.25, 0.85, 0.15]} rotation={[0, -0.6, 0]} />
      <Books position={[-2.15, 0.775, -1.2]} rotation={[0, Math.PI / 2, 0]} n={3} />
    </group>
  );
};

// ======================================================================================================
// H. the courtroom, dressed: a coffered ceiling, chandeliers, drapes and light from the tall windows, the clerk's desk
// with the ledger and the trunk as evidence, the lawyers' table, a clock, guards by the dock, the benches full
// ======================================================================================================
const cofferWood = () =>
  tex('cofferWood', 256, 256, (c, w, h) => {
    c.fillStyle = '#5A3A24';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#7A5234';
    for (let y = 0; y < h; y += 128) for (let x = 0; x < w; x += 128) c.fillRect(x + 14, y + 14, 100, 100);
    c.fillStyle = '#4A2E1C';
    for (let y = 0; y < h; y += 128) for (let x = 0; x < w; x += 128) c.fillRect(x + 30, y + 30, 68, 68);
    c.fillStyle = '#B8903C';
    for (let y = 0; y < h; y += 128) for (let x = 0; x < w; x += 128) {
      c.beginPath();
      c.arc(x + 64, y + 64, 10, 0, Math.PI * 2);
      c.fill();
    }
  });
export const CourtDress = () => {
  const wood = useMemo(WOOD, []);
  const ceil = useMemo(() => std({map: rep(cofferWood(), 6, 6), roughness: 0.7}), []);
  return (
    <group>
      <mesh position={[0, 7, 2]} rotation={[Math.PI / 2, 0, 0]} material={ceil}>
        <planeGeometry args={[12, 12]} />
      </mesh>
      <Grime w={12} h={7} position={[0, 3.5, -2.98]} seed={9} opacity={0.5} />
      <Chandelier position={[-1.5, 5.4, 1.5]} />
      <Chandelier position={[2.2, 5.4, 3.5]} />
      {/* heavy drapes either side of each tall window */}
      {[-1.5, 2.0, 5.5].map((z) =>
        [-0.95, 0.95].map((d) => <Curtain key={z + '' + d} position={[-5.9, 4.0, z + d]} rotation={[0, Math.PI / 2, 0]} w={0.5} h={3.4} color="#5A2226" />),
      )}
      <LightShafts from={[-6.5, 5.2, 2.0]} to={[-0.5, 0, 2.6]} n={3} spread={5.5} width={1.3} opacity={0.06} />
      {/* the clerk's desk with the big ledger, papers, an inkwell; the wooden trunk stands beside it as evidence */}
      <group position={[-1.6, 0, -0.5]}>
        <RBox size={[1.6, 0.8, 0.6]} radius={0.02} material={wood} position={[0, 0.4, 0]} />
        <RBox size={[0.5, 0.06, 0.36]} radius={0.01} material={std({color: '#6A2A22', roughness: 0.8})} position={[-0.3, 0.83, 0]} />
        <RBox size={[0.48, 0.02, 0.34]} radius={0.005} material={std({color: '#EDE4CC', roughness: 1})} position={[-0.3, 0.87, 0]} />
        <Paper k="doc1" lines={[['COURT OF', 20, 40], ['FLORENCE', 20, 66], ['CASE: V. P.', 16, 110]]} w={0.22} position={[0.35, 0.805, 0.05]} rotation={[-Math.PI / 2, 0, 0.2]} />
        <mesh position={[0.55, 0.85, -0.12]}>
          <cylinderGeometry args={[0.04, 0.05, 0.08, 12]} />
          <meshStandardMaterial color="#1A1A22" roughness={0.2} />
        </mesh>
      </group>
      <Trunk position={[-0.35, 0, -0.35]} rotation={[0, 0.3, 0]} />
      <Paper k="exhibit" lines={[['EVIDENCE', 30, 90], ['NO. 1', 40, 160]]} w={0.12} position={[-0.3, 0.52, -0.06]} rotation={[0, 0.3, 0]} />
      {/* the lawyers' table */}
      <group position={[1.6, 0, 0.6]}>
        <RBox size={[1.6, 0.05, 0.7]} radius={0.01} material={wood} position={[0, 0.76, 0]} />
        {[[-0.72, -0.28], [0.72, -0.28], [-0.72, 0.28], [0.72, 0.28]].map(([x, z], i) => (
          <RBox key={i} size={[0.06, 0.76, 0.06]} radius={0.01} material={wood} position={[x, 0.38, z]} />
        ))}
        <Books position={[0.3, 0.785, 0]} rotation={[0, 0, 0]} n={4} />
        <Paper k="doc2" lines={[['DEFENCE', 24, 60]]} w={0.2} position={[-0.35, 0.79, 0]} rotation={[-Math.PI / 2, 0, -0.1]} />
      </group>
      <Clock position={[-4.2, 5.0, -2.92]} />
      <group position={[0, 0, 8]} rotation={[0, Math.PI, 0]}>
        <mesh position={[0, 3.5, 0]} material={std({color: '#D8C8A8', roughness: 0.95})}>
          <planeGeometry args={[12, 7]} />
        </mesh>
        <RBox size={[12, 2.4, 0.1]} radius={0.01} material={wood} position={[0, 1.2, 0.05]} />
        {[-0.7, 0.7].map((x) => (
          <RBox key={x} size={[1.3, 2.9, 0.08]} radius={0.02} material={wood} position={[x, 1.45, 0.12]} />
        ))}
        <RBox size={[3.0, 0.3, 0.2]} radius={0.03} material={wood} position={[0, 3.05, 0.12]} />
        <RBox size={[12, 0.12, 0.6]} radius={0.02} material={wood} position={[0, 4.2, 0.3]} />
        {Array.from({length: 30}).map((_, k) => (
          <mesh key={k} material={wood} position={[-5.8 + k * 0.4, 4.5, 0.58]}>
            <cylinderGeometry args={[0.025, 0.025, 0.6, 6]} />
          </mesh>
        ))}
        <RBox size={[12, 0.08, 0.1]} radius={0.01} material={wood} position={[0, 4.82, 0.58]} />
      </group>
    </group>
  );
};

// ======================================================================================================
// B. the back stairs, dressed: an iron handrail, a barred window throwing a shaft of light, damp walls, a gas lamp,
// pipes, the workers' bucket and mop, a staff-only notice; the doorknob he unscrewed lies on a step
// ======================================================================================================
export const StairsDress = () => (
  <group>
    <Grime w={12} h={5} position={[-0.845, 2.4, 0.1]} rotation={[0, Math.PI / 2, 0]} seed={11} />
    <Grime w={12} h={5} position={[0.845, 2.4, 0.1]} rotation={[0, -Math.PI / 2, 0]} seed={12} />
    {/* handrail on the left wall following the stairs */}
    {[0, 1, 2, 3].map((k) => (
      <RBox key={k} size={[0.12, 0.03, 0.03]} radius={0.005} material={IRON} position={[-0.78, 1.0 + k * 0.6 * 0.5625, 0.4 - k * 0.6]} />
    ))}
    <mesh material={IRON} position={[-0.72, 1.0 + 0.84, -0.5]} rotation={[0.513, 0, 0]}>
      <cylinderGeometry args={[0.022, 0.022, 4.2, 10]} />
    </mesh>
    {/* the barred window: bars and a shaft of cold daylight across the steps */}
    {[-0.15, 0, 0.15].map((z) => (
      <mesh key={z} material={IRON} position={[-0.83, 3.4, -2.2 + z]}>
        <cylinderGeometry args={[0.012, 0.012, 0.9, 6]} />
      </mesh>
    ))}
    <LightShafts from={[-1.2, 3.6, -2.2]} to={[0.4, 0.8, -1.0]} n={3} spread={0.4} width={0.5} opacity={0.12} />
    {/* pipes along the right wall, a gas lamp */}
    {[2.9, 3.05].map((y) => (
      <mesh key={y} material={std({color: '#5A5048', metalness: 0.6, roughness: 0.5})} position={[0.8, y, -1.5]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 9, 10]} />
      </mesh>
    ))}
    <group position={[0.78, 2.3, 0.3]}>
      <RBox size={[0.04, 0.3, 0.04]} radius={0.01} material={IRON} position={[0, 0, 0]} />
      <mesh material={glow(1.7, 1.35, 0.8)} position={[-0.12, 0.05, 0]}>
        <sphereGeometry args={[0.06, 12, 10]} />
      </mesh>
      <pointLight position={[-0.15, 0.05, 0]} color="#FFC888" intensity={2.5} distance={4} decay={1.6} />
    </group>
    {/* bucket and mop at the foot of the stairs; a staff-only notice by the door */}
    <group position={[-0.5, 0, 1.8]}>
      <mesh material={std({color: '#6A6A6E', metalness: 0.7, roughness: 0.4})} position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.15, 0.12, 0.3, 18, 1, true]} />
      </mesh>
      <mesh material={WOOD()} position={[0.05, 0.75, -0.05]} rotation={[0.25, 0, -0.1]}>
        <cylinderGeometry args={[0.015, 0.015, 1.4, 8]} />
      </mesh>
    </group>
    <Paper k="staff" lines={[['STAFF', 40, 120], ['ONLY', 40, 170]]} opts={{bg: '#E8E0C8'}} w={0.3} position={[0.83, 1.55, 2.0]} rotation={[0, -Math.PI / 2, 0]} />
  </group>
);

// ======================================================================================================
// E. the fingerprint office, dressed: a measurement chart, a camera on a tripod, files, a clock, a coat stand,
// window light in a shaft, the warm desk lamp
// ======================================================================================================
export const OfficeDress = () => {
  const wood = useMemo(WOOD, []);
  return (
    <group>
      <Paper k="bertillon" lines={[['POLICE', 24, 40], ['MEASUREMENTS', 20, 70]]} opts={{heads: true}} w={0.75} position={[-3.17, 1.9, 1.7]} rotation={[0, Math.PI / 2, 0]} />
      <LightShafts from={[-3.8, 2.6, 0.3]} to={[-0.4, 0.2, 0.0]} n={3} spread={0.7} width={0.7} opacity={0.08} />
      {/* a plate camera on a tripod, for the police photographs */}
      <group position={[-2.2, 0, 0.9]} rotation={[0, 0.9, 0]}>
        {[0, 2.1, 4.2].map((a) => (
          <mesh key={a} material={wood} position={[Math.cos(a) * 0.15, 0.6, Math.sin(a) * 0.15]} rotation={[Math.sin(a) * 0.18, 0, -Math.cos(a) * 0.18]}>
            <cylinderGeometry args={[0.015, 0.015, 1.25, 6]} />
          </mesh>
        ))}
        <RBox size={[0.3, 0.26, 0.4]} radius={0.02} material={wood} position={[0, 1.32, 0]} />
        <mesh material={std({color: '#1A1A1A', roughness: 0.6})} position={[0, 1.32, 0.28]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.07, 0.09, 0.18, 16]} />
        </mesh>
      </group>
      {/* stacks of files on the floor and the desk, a coat stand with a bowler */}
      {[[1.7, -1.3], [2.0, -1.0]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          {Array.from({length: 5 + i}).map((_, k) => (
            <RBox key={k} size={[0.34, 0.07, 0.26]} radius={0.01} material={std({color: ['#C8B48A', '#B89A6A', '#A8865A'][k % 3], roughness: 1})} position={[0, 0.035 + k * 0.07, 0]} rotation={[0, k * 0.08, 0]} />
          ))}
        </group>
      ))}
      <group position={[2.7, 0, 0.9]}>
        <mesh material={wood} position={[0, 0.9, 0]}>
          <cylinderGeometry args={[0.025, 0.04, 1.8, 10]} />
        </mesh>
        <mesh material={std({color: '#1A1A1A', roughness: 0.8})} position={[0.1, 1.72, 0]} scale={[0.15, 0.08, 0.15]}>
          <sphereGeometry args={[1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        <RBox size={[0.4, 0.9, 0.1]} radius={0.06} material={std({color: '#3A3A40', roughness: 1})} position={[-0.05, 1.25, 0.08]} />
      </group>
      <Clock position={[0, 2.85, -1.54]} />
      <group position={[-0.4, 0.82, -0.05]}>
        {Array.from({length: 4}).map((_, k) => (
          <RBox key={k} size={[0.3, 0.04, 0.22]} radius={0.005} material={std({color: '#C8B48A', roughness: 1})} position={[0, 0.02 + k * 0.04, 0]} rotation={[0, k * 0.15, 0]} />
        ))}
      </group>
    </group>
  );
};

// ======================================================================================================
// G. the kiosk street, dressed: plane trees, café tables and chairs under the awning, street lamps, more people
// C. the Louvre outside: a sky with clouds, trees, a longer queue held back by a policeman
// ======================================================================================================
export const Tree = ({position, s = 1}) => (
  <group position={position} scale={s}>
    <mesh material={std({color: '#6A5A48', roughness: 1})} position={[0, 1.6, 0]} castShadow>
      <cylinderGeometry args={[0.12, 0.17, 3.2, 10]} />
    </mesh>
    {[[0, 3.9, 0, 1.5], [0.8, 3.4, 0.3, 1.0], [-0.8, 3.5, -0.2, 1.1], [0.2, 4.6, -0.3, 1.0]].map(([x, y, z, r], i) => (
      <mesh key={i} material={std({color: ['#5A7A3A', '#4E6E34', '#6A8A44', '#587838'][i], roughness: 0.95})} position={[x, y, z]} castShadow>
        <icosahedronGeometry args={[r, 1]} />
      </mesh>
    ))}
  </group>
);
const CafeSet = ({position}) => {
  const metal = useMemo(() => std({color: '#2A3A30', metalness: 0.6, roughness: 0.4}), []);
  return (
    <group position={position}>
      <mesh material={std({color: '#E8E2D4', roughness: 0.4})} position={[0, 0.72, 0]}>
        <cylinderGeometry args={[0.32, 0.32, 0.03, 24]} />
      </mesh>
      <mesh material={metal} position={[0, 0.36, 0]}>
        <cylinderGeometry args={[0.025, 0.12, 0.72, 10]} />
      </mesh>
      {[-0.55, 0.55].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh material={metal} position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.2, 0.2, 0.03, 16]} />
          </mesh>
          {[0, 2.1, 4.2].map((a) => (
            <mesh key={a} material={metal} position={[Math.cos(a) * 0.14, 0.22, Math.sin(a) * 0.14]}>
              <cylinderGeometry args={[0.012, 0.012, 0.44, 6]} />
            </mesh>
          ))}
          <mesh material={metal} position={[x > 0 ? 0.15 : -0.15, 0.7, 0]} rotation={[0, 0, x > 0 ? -0.15 : 0.15]}>
            <torusGeometry args={[0.16, 0.012, 6, 16, Math.PI]} />
          </mesh>
        </group>
      ))}
      <mesh material={std({color: '#F2EEE6', roughness: 0.3})} position={[0.1, 0.77, 0.05]}>
        <cylinderGeometry args={[0.04, 0.035, 0.07, 12]} />
      </mesh>
    </group>
  );
};
export const Clouds = ({y = 22, z = -40}) => (
  <group>
    {Array.from({length: 9}).map((_, i) => {
      const r = rng(i + 3);
      return (
        <mesh key={i} position={[-40 + i * 10 + r() * 6, y + r() * 6, z - r() * 10]} scale={[6 + r() * 6, 1.6 + r() * 1.2, 2]}>
          <sphereGeometry args={[1, 16, 10]} />
          <meshBasicMaterial color={new THREE.Color(1.02, 1.02, 1.03)} toneMapped={false} />
        </mesh>
      );
    })}
  </group>
);
export const KioskDress = () => (
  <group>
    <Tree position={[-3.5, 0.15, -1.2]} s={1.1} />
    <Tree position={[6.5, 0.15, -1.0]} />
    <CafeSet position={[-6.3, 0.15, -2.6]} />
    <CafeSet position={[-4.6, 0.15, -2.9]} />
    <Clouds y={18} z={-30} />
  </group>
);
export const LouvreDress = () => (
  <group>
    <Tree position={[17, 0, -0.5]} s={1.3} />
    <Tree position={[20, 0, 1.5]} s={1.2} />
    <Clouds y={26} z={-45} />
  </group>
);

// ======================================================================================================
// views
// ======================================================================================================
const P = (spec, p, pose = {}, rot = 0) => <InkPerson3D key={p.join()} spec={spec} pose={{expr: 'neutral', armL: [12, 6], armR: [12, 6], ...pose}} position={p} rotY={rot} />;
const VIEWS = {
  // D. a low wide from the door corner, his coat on the chair in the foreground; the police beside the trunk
  attic: {cam: {pos: [1.8, 1.4, 2.4], tgt: [-0.45, 0.75, -0.2], fov: 56}, dof: null, bg: '#000'},
  // D insert: the trunk at knee height, the young officer's legs right beside it
  atticTrunk: {cam: {pos: [0.7, 0.24, 1.3], tgt: [-0.25, 0.2, 0.05], fov: 38}, dof: {focus: 1.3, range: 0.5, bokeh: 4}, bg: '#000'},
  // F. wide from the door: the trunk open on the bed, the boss bent over her, the dealer, Vincenzo pleased
  hotel: {cam: {pos: [-1.85, 1.55, 2.5], tgt: [0.1, 1.0, -0.6], fov: 54}, dof: null, bg: '#000'},
  // F insert: looking down into the trunk; there she is
  hotelReveal: {cam: {pos: [-0.55, 1.75, 0.45], tgt: [-0.7, 0.95, -0.15], fov: 42}, dof: {focus: 0.95, range: 0.35, bokeh: 4}, bg: '#000'},
  // H. the trial from the dock side (as before, now dressed)
  court: {cam: {pos: [5.5, 1.85, 3.0], tgt: [-1.0, 1.35, -0.9], fov: 56}, dof: null, bg: '#000'},
  // H reverse: from behind the judges, their shoulders soft in the foreground, the crowd and the dock facing us
  courtReverse: {cam: {pos: [-0.9, 2.1, -1.2], tgt: [1.4, 1.15, 3.2], fov: 58}, dof: null, bg: '#000', expo: 1.3},
  // B. up the back stairs (as before, now dressed)
  stairs: {cam: {pos: [-0.25, 1.45, 4.3], tgt: [0.05, 1.3, -1.0], fov: 50}, dof: null, bg: '#000', expo: 1.45},
  // B insert: the empty gilded frame on the steps in the shaft of light, low
  stairsFrame: {cam: {pos: [0.35, 0.75, 0.9], tgt: [0.2, 0.95, -0.9], fov: 44}, dof: {focus: 1.8, range: 0.6, bokeh: 4}, bg: '#000', expo: 1.3},
  // E. the office (as before, now dressed)
  prints: {cam: {pos: [1.3, 1.45, 3.0], tgt: [-0.1, 1.05, -0.6], fov: 52}, dof: null, bg: '#000'},
  // E insert: the glass and the thumbprint under the lamp, the detective's eye behind
  printsGlass: {cam: {pos: [0.25, 1.15, 0.65], tgt: [-0.03, 1.12, -0.1], fov: 40}, dof: {focus: 0.8, range: 0.2, bokeh: 5}, bg: '#000'},
  // G. the kiosk street (as before, now dressed)
  kiosk: {cam: {pos: [2.2, 1.6, 5.4], tgt: [0.8, 1.6, -1.6], fov: 52}, dof: null, bg: '#B8CCDC'},
  // C. the queue (as before, now dressed)
  louvre: {cam: {pos: [9.5, 1.7, 6.5], tgt: [3.0, 3.0, -3.0], fov: 54}, dof: null, bg: '#A8C0D8'},
};
const SET = {attic: 'D', atticTrunk: 'D', hotel: 'F', hotelReveal: 'F', court: 'H', courtReverse: 'H', stairs: 'B', stairsFrame: 'B', prints: 'E', printsGlass: 'E', kiosk: 'G', louvre: 'C'};

export const Lights = ({set}) => {
  if (set === 'D')
    return (
      <group>
        <hemisphereLight args={['#C8D6E8', '#4A3A2A', 0.45]} />
        {/* cold daylight through the roof window */}
        <directionalLight position={[4.5, 7, -2.5]} target-position={[-0.4, 0, 0.6]} intensity={2.4} color="#DCE8F8" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} shadow-bias={-0.0004} />
        <pointLight position={[0, 2.2, 1.8]} color="#FFE6C8" intensity={2.5} distance={6} decay={1.6} />
      </group>
    );
  if (set === 'F')
    return (
      <group>
        <hemisphereLight args={['#FFF0DC', '#5A3A28', 0.5]} />
        {/* low warm afternoon sun through the window */}
        <directionalLight position={[3.2, 3.6, -6]} target-position={[-0.8, 0, 0.8]} intensity={3.2} color="#FFD8A0" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} shadow-bias={-0.0004} />
        <pointLight position={[0, 2.4, 1.8]} color="#FFE6C8" intensity={3} distance={6} decay={1.6} />
      </group>
    );
  if (set === 'H')
    return (
      <group>
        <hemisphereLight args={['#FFF4E0', '#4A3020', 0.55]} />
        <directionalLight position={[-9, 7, 2]} intensity={2.6} color="#FFEBD0" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-bias={-0.0004} />
        <pointLight position={[1, 3.2, 4.5]} color="#FFE4C4" intensity={10} distance={12} decay={1.5} />
      </group>
    );
  if (set === 'B')
    return (
      <group>
        <hemisphereLight args={['#C8D4E4', '#3A3228', 0.4]} />
        {/* soft bounce from the lit door end and the gas lamp, so the faces read */}
        <pointLight position={[0, 2.2, 3.2]} color="#FFE2C0" intensity={7} distance={9} decay={1.5} />
        <pointLight position={[0, 3.2, -1.5]} color="#E0E8F4" intensity={4} distance={7} decay={1.5} />
        <directionalLight position={[-3.5, 5.5, -3]} target-position={[0.3, 0.8, -1]} intensity={2.4} color="#DCE8F8" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-bias={-0.0004} />
      </group>
    );
  if (set === 'E')
    return (
      <group>
        <hemisphereLight args={['#C8D4E0', '#3A2A20', 0.35]} />
        <directionalLight position={[-6, 3, 0.4]} intensity={1.3} color="#D8E4F4" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} shadow-bias={-0.0004} />
        <spotLight position={[0.78, 1.25, -0.1]} angle={1.0} penumbra={0.6} intensity={9} distance={4} color="#FFE2A8" castShadow />
        <pointLight position={[0.3, 1.8, 0.8]} color="#FFD8A0" intensity={2.5} distance={5} />
      </group>
    );
  return (
    <group>
      <hemisphereLight args={['#E8F0F8', '#6A5A48', 0.75]} />
      <directionalLight position={[14, 18, 10]} intensity={2.8} color="#FFEED8" castShadow shadow-mapSize={[4096, 4096]} shadow-camera-left={-22} shadow-camera-right={22} shadow-camera-top={22} shadow-camera-bottom={-22} shadow-camera-far={80} shadow-bias={-0.0004} />
    </group>
  );
};

const People = ({view}) => {
  const s = SET[view];
  if (s === 'D')
    return [
      // the old officer writes in his notebook; the young one looks round the room, standing right by the trunk
      P(INK_MONA.policeOld, [0.75, 0, -0.4], {expr: 'neutral', armR: [40, -95], propR: {kind: 'papers', ang: 0}, look: [-0.3, 0]}, -1.3),
      P(INK_MONA.policeYoung, [-0.8, 0, -0.05], {look: [0.5, 0.3]}, 0.55),
      P(INK_MONA.vincenzoSuit, [-1.3, 0, 1.05], {expr: 'neutral', armL: [20, 30], armR: [20, 30]}, 0.9),
    ];
  if (s === 'F')
    return [
      P(INK_MONA.boss, [-0.15, 0, 0.35], {expr: 'shocked', nod: 0.35, reachL: 0.15, reachR: 0.15, armL: [40, -40], armR: [40, -40]}, -2.4),
      P(INK_MONA.dealer, [0.65, 0, 0.75], {...MONA_POSES.dealer, look: [-0.4, -0.2]}, -1.9),
      P(INK_MONA.vincenzoSuit, [-1.75, 0, 0.55], {expr: 'happy'}, 0.8),
    ];
  if (s === 'H')
    return [
      P(JUDGES[1], [-1.3, 0.95, -2.1], {}, 0.35),
      P(JUDGES[0], [0, 0.95, -2.15], {}, 0.45),
      P(JUDGES[2], [1.3, 0.95, -2.1], {}, 0.6),
      P(CROWD[1], [-1.85, 0, -0.95], {sit: 0.47, armL: [14, 30], armR: [40, -90], reachL: 0.2, reachR: 0.25, propR: {kind: 'papers', ang: 0}}, 0),
      P(INK_MONA.vincenzoSuit, [3.5, 0, 0.1], {expr: 'worried', armL: [30, -40], armR: [30, -40]}, 0.35),
      P(INK_MONA.policeYoung, [4.3, 0, -1.2], {}, -1.0),
      P(INK_MONA.policeOld, [2.6, 0, -0.75], {}, -0.3),
      P(CROWD[5], [1.6, 0, 1.2], {sit: 0.47, armL: [14, 30], armR: [14, 30], reachL: 0.12, reachR: 0.12}, Math.PI),
      ...[[-3.2, 1.8], [-2.0, 1.8], [-0.4, 1.8], [0.8, 1.8], [-3.0, 3.0], [-1.9, 3.0], [-0.2, 3.0], [0.9, 3.0]].map(([x, z], k) =>
        P(CROWD[(k + 2) % CROWD.length], [x, 0, z + 0.1], {sit: 0.49, expr: k % 3 === 0 ? 'worried' : 'neutral', yaw: -0.75 - (k % 2) * 0.2, armL: [14, 30], armR: [14, 30], reachL: 0.12, reachR: 0.12}, Math.PI),
      ),
      ...[[-3.6, 4.4], [-2.4, 4.5], [-1.0, 4.4], [0.4, 4.5]].map(([x, z], k) => P(CROWD[(k + 6) % CROWD.length], [x, 0, z], {expr: 'neutral', yaw: -0.5}, Math.PI + 0.2)),
    ];
  if (s === 'B')
    return [P(INK_MONA.plumber, [0.3, 0, 2.2], {...MONA_POSES.plumber, armR: [70, -20], propR: null}, -0.9), P(INK_MONA.vincenzo, [-0.3, 0, 1.3], {...MONA_POSES.vincenzo, expr: 'worried'}, 0.5)];
  if (s === 'E')
    return [P(INK_MONA.detective, [0.15, 0, -0.75], MONA_POSES.detective, 0.15), P(INK_MONA.policeOld, [-1.3, 0, -0.3], {expr: 'worried'}, 0.7)];
  if (s === 'G')
    return [
      P(INK_MONA.poet, [-1.2, 0, 0.6], {expr: 'shocked', armL: [50, -80], armR: [50, -80], propR: {kind: 'newspaper', ang: 0}}, 0.35),
      P(INK_MONA.picasso, [2.6, 0, 0.3], {expr: 'worried'}, -0.5),
      P(CROWD[4], [-0.1, 0, 0.0], {expr: 'shocked', armR: [50, -80], propR: {kind: 'newspaper', ang: 0}}, 0.1),
      P(CROWD[0], [1.5, 0, 0.9], {expr: 'shocked'}, -0.2),
      P(CROWD[3], [-2.6, 0, -0.4], {}, 0.6),
      P(CROWD[8], [-5.4, 0.15, -2.2], {sit: 0.6, armL: [14, 30], armR: [14, 30], reachL: 0.12, reachR: 0.12}, 0.3),
      P(CROWD[9], [4.4, 0, -0.6], {walk: 0.8}, -1.5),
    ];
  if (s === 'C')
    return [
      ...Array.from({length: 18}).map((_, k) => [1.6 + k * 0.85, -2.2 + (k % 2) * 0.25 + Math.max(0, k - 9) * 0.35]).map(([x, z], k) =>
        P(CROWD[k % CROWD.length], [x, 0, z], {expr: k % 4 === 0 ? 'happy' : k % 4 === 2 ? 'worried' : 'neutral'}, -1.15 + (k % 3) * 0.15),
      ),
      P(INK_MONA.guard, [-1.9, 0.16, -3.0], MONA_POSES.guard, 0.5),
      P(INK_MONA.policeOld, [6.4, 0, 0.4], {armR: [60, -30]}, -0.6),
    ];
  return null;
};

const Focus = ({dof}) => (dof ? <DepthOfField worldFocusDistance={dof.focus} worldFocusRange={dof.range} bokehScale={dof.bokeh} /> : null);
export const MonaSetV2 = ({view = 'attic'}) => {
  const V = VIEWS[view];
  const s = SET[view];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ThreeCanvas width={1920} height={1080} shadows gl={{antialias: true, preserveDrawingBuffer: true, toneMappingExposure: V.expo || 1.05}} dpr={1.5}>
        <color attach="background" args={[V.bg]} />
        <Gate />
        <Cam {...V.cam} />
        <EnvLight intensity={0.4} />
        <Lights set={s} />
        <ToonCtx.Provider value={false}>
          <LitWorld wear={false}>
            {s === 'D' && <><AtticRoom /><AtticDress /></>}
            {s === 'F' && <><HotelRoom /><HotelDress /></>}
            {s === 'H' && <><Courtroom /><CourtDress /></>}
            {s === 'B' && <><BackStairs /><StairsDress /></>}
            {s === 'E' && <><PrintOffice /><OfficeDress /></>}
            {s === 'G' && <><Kiosk /><KioskDress /></>}
            {s === 'C' && <><LouvreOutside /><LouvreDress /></>}
          </LitWorld>
        </ToonCtx.Provider>
        {s === 'D' && <LightShafts from={[1.25, 2.4, -0.1]} to={[-0.4, 0, 0.7]} n={3} spread={0.5} width={0.55} opacity={0.11} />}
        {s === 'F' && <LightShafts from={[1.35, 1.9, -1.6]} to={[-0.6, 0, 1.0]} n={4} spread={0.8} width={0.6} opacity={0.09} />}
        <People view={view} />
        <EffectComposer multisampling={0}>
          <N8AO aoRadius={0.6} intensity={2.4} distanceFalloff={0.6} halfRes quality="high" color="#24160E" />
          <Focus dof={V.dof} />
          <Bloom intensity={0.4} luminanceThreshold={0.88} mipmapBlur />
          <Knee />
          <HueSaturation saturation={-0.25} />
          <BrightnessContrast brightness={0.02} contrast={0.04} />
          <Vignette offset={0.32} darkness={0.42} />
        </EffectComposer>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
