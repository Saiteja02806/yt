// @ts-nocheck
// Episode 7 new sets from shot plan v1 (21 Nov 2026), built to the frame bar:
// I the art dealer's shop in Florence (and the letter), J the Louvre storeroom, K a Florence gallery in 1913,
// L 1516 Leonardo crossing the Alps, M Vincenzo's belief as a sepia storybook picture, N today's room with phones.
// Only confirmed facts are drawn (no hotel name, no false bottom, no Castiglione in her place).
import * as THREE from 'three';
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {EffectComposer, N8AO, Vignette, Bloom, DepthOfField, HueSaturation, BrightnessContrast, Sepia} from '@react-three/postprocessing';
import {InkPerson3D, Gate, Cam} from './Ink3D';
import {INK_MONA, MONA_POSES, CROWD, EXTRA_CAST, MODERN} from './MonaCast';
import {EnvLight, LitWorld, RBox} from './materials4';
import {ToonCtx} from './toon3d';
import {tex, rng} from './BrazilSets';
import {Knee} from './ShortEngine';
import {ART, PaintingImg, std, darkWood, IRON, GOLD} from './MonaSets';
import {OrnateFrame, LightShafts} from './MonaSalon';
import {Grime, Table, Chair, OilLamp, Bottle, Books, Rug, Paper, Curtain, Chandelier, Clock, Tree, Clouds} from './MonaSetsV2';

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
const plaster = (key, base, seed = 1) =>
  tex('pl3' + key, 512, 512, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = base;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 2500; i++) {
      const x = r() * w, y = r() * h, s = 3 + r() * 14;
      c.fillStyle = r() > 0.5 ? 'rgba(255,250,235,0.05)' : 'rgba(60,40,20,0.06)';
      for (const dx of [-w, 0, w])
        for (const dy of [-h, 0, h]) {
          c.beginPath();
          c.ellipse(x + dx, y + dy, s, s * 0.6, 0, 0, Math.PI * 2);
          c.fill();
        }
    }
  });
const marble = (key, a, b, seed = 3) =>
  tex('mb' + key, 512, 512, (c, w, h) => {
    const r = rng(seed);
    // diamond-pattern stone floor, like the 1913 Uffizi photo
    for (let y = 0; y < h; y += 128)
      for (let x = 0; x < w; x += 128) {
        c.fillStyle = ((x + y) / 128) % 2 ? a : b;
        c.fillRect(x, y, 128, 128);
        c.fillStyle = ((x + y) / 128) % 2 ? b : a;
        c.beginPath();
        c.moveTo(x + 64, y + 14);
        c.lineTo(x + 114, y + 64);
        c.lineTo(x + 64, y + 114);
        c.lineTo(x + 14, y + 64);
        c.fill();
      }
    for (let i = 0; i < 60; i++) {
      c.strokeStyle = 'rgba(80,80,80,0.12)';
      c.lineWidth = 1 + r() * 2;
      c.beginPath();
      const x = r() * w, y = r() * h;
      c.moveTo(x, y);
      c.bezierCurveTo(x + 40, y + 10, x + 60, y - 30, x + 120, y + 20);
      c.stroke();
    }
    c.strokeStyle = 'rgba(40,40,40,0.3)';
    c.lineWidth = 2;
    for (let k = 0; k <= w; k += 128) {
      c.beginPath();
      c.moveTo(k, 0);
      c.lineTo(k, h);
      c.moveTo(0, k);
      c.lineTo(w, k);
      c.stroke();
    }
  });

// ======================================================================================================
// props
// ======================================================================================================
const Vase = ({position, color = '#5A7A8A', h = 0.35, r = 0.12}) => {
  const geo = useMemo(() => new THREE.LatheGeometry([[0.001, 0], [r * 0.7, 0.01], [r, h * 0.35], [r * 0.6, h * 0.8], [r * 0.45, h * 0.88], [r * 0.6, h]].map(([x, y]) => new THREE.Vector2(x, y)), 24), []);
  return (
    <mesh geometry={geo} position={position} castShadow>
      <meshStandardMaterial color={color} roughness={0.3} userData={{keep: true}} />
    </mesh>
  );
};
const Bust = ({position, rotation}) => (
  <group position={position} rotation={rotation}>
    <RBox size={[0.18, 0.12, 0.18]} radius={0.01} material={std({color: '#D8D2C4', roughness: 0.5})} position={[0, 0.06, 0]} />
    <mesh material={std({color: '#E4DED2', roughness: 0.45})} position={[0, 0.2, 0]} scale={[0.16, 0.11, 0.1]}>
      <sphereGeometry args={[1, 16, 12]} />
    </mesh>
    <mesh material={std({color: '#E4DED2', roughness: 0.45})} position={[0, 0.38, 0]} scale={[0.09, 0.12, 0.1]}>
      <sphereGeometry args={[1, 16, 12]} />
    </mesh>
  </group>
);
const Shelf = ({position, rotation, w = 1.6, h = 2.2, d = 0.35, rows = 4, fill}) => {
  const wood = useMemo(WOOD, []);
  return (
    <group position={position} rotation={rotation}>
      {[-w / 2, w / 2].map((x) => (
        <RBox key={x} size={[0.04, h, d]} radius={0.005} material={wood} position={[x, h / 2, 0]} />
      ))}
      {Array.from({length: rows + 1}).map((_, i) => (
        <RBox key={i} size={[w, 0.03, d]} radius={0.005} material={wood} position={[0, 0.06 + (i * (h - 0.1)) / rows, 0]} />
      ))}
      <RBox size={[w, h, 0.02]} radius={0.005} material={wood} position={[0, h / 2, -d / 2]} />
      {fill && fill(rows, (i) => 0.08 + (i * (h - 0.1)) / rows)}
    </group>
  );
};
// a letter: Italian handwriting (made up), signed "Leonardo"
const letterTex = () =>
  tex('letterLeoEN', 512, 680, (c, w, h) => {
    const r = rng(17);
    c.fillStyle = '#EFE6CF';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 1500; i++) {
      c.fillStyle = 'rgba(120,96,60,0.06)';
      c.fillRect(r() * w, r() * h, 2, 2);
    }
    c.fillStyle = '#0E1028';
    c.font = 'bold italic 32px "Segoe Script", "Brush Script MT", cursive';
    const L = [['Dear Sir,', 120], ['I have the Mona Lisa', 190], ['by Leonardo da Vinci.', 240], ['I want to bring her', 300], ['home to Italy.', 350], ['For this I ask', 410], ['for a reward.', 460]];
    L.forEach(([t, y]) => c.fillText(t, 50, y));
    c.font = 'italic 46px "Segoe Script", "Brush Script MT", cursive';
    c.fillText('Leonardo', 230, 590);
    c.strokeStyle = '#1E2240';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(220, 610);
    c.quadraticCurveTo(360, 630, 470, 596);
    c.stroke();
    // "reward" underlined twice
    c.lineWidth = 2;
    [470, 478].forEach((y) => {
      c.beginPath();
      c.moveTo(118, y);
      c.lineTo(262, y + 2);
      c.stroke();
    });
  });
const Letter = ({position, rotation, w = 0.21}) => {
  const t = useMemo(() => letterTex(), []);
  return (
    <mesh position={position} rotation={rotation} receiveShadow>
      <planeGeometry args={[w, w * 1.33]} />
      <meshStandardMaterial map={t} color="#B8AC92" roughness={0.95} side={THREE.DoubleSide} userData={{keep: true}} />
    </mesh>
  );
};
const Envelope = ({position, rotation}) => (
  <group position={position} rotation={rotation}>
    <mesh>
      <planeGeometry args={[0.22, 0.12]} />
      <meshStandardMaterial color="#E2D6B8" roughness={0.95} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0.08, 0.035, 0.001]}>
      <planeGeometry args={[0.035, 0.04]} />
      <meshStandardMaterial color="#B84A3A" roughness={0.9} />
    </mesh>
  </group>
);
// a window with reversed shop lettering and a grey winter street beyond
const shopWindowTex = () =>
  tex('shopwinEN', 512, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#B8C0C8');
    g.addColorStop(1, '#8A8C88');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    const r = rng(23);
    for (let i = 0; i < 6; i++) {
      c.fillStyle = ['#C8B494', '#B8A080', '#D0BC9C'][i % 3];
      const x = i * 90 - 20, bh = 220 + r() * 120;
      c.fillRect(x, h - bh, 86, bh);
      c.fillStyle = 'rgba(60,50,40,0.5)';
      for (let k = 0; k < 3; k++) c.fillRect(x + 14 + (k % 2) * 36, h - bh + 30 + Math.floor(k / 2) * 70, 22, 40);
    }
    c.save();
    c.translate(w, 0);
    c.scale(-1, 1);
    c.fillStyle = '#C9A24A';
    c.font = 'bold 54px serif';
    c.textAlign = 'center';
    c.fillText('ANTIQUES', w / 2, 90);
    c.restore();
  });

// ======================================================================================================
// I. the art dealer's shop, Florence, December 1913
// ======================================================================================================
export const DealerShop = () => {
  const M = useMemo(() => ({
    wall: std({map: rep(plaster('ochre', '#B89466', 4), 3, 2), roughness: 0.95}),
    floor: std({map: rep(darkWood(), 4, 6), color: '#8A6448', roughness: 0.55}),
    ceil: std({color: '#D8C8A8', roughness: 0.95}),
    wood: WOOD(),
    green: std({color: '#2E4A3A', roughness: 0.8}),
  }), []);
  const winT = useMemo(() => shopWindowTex(), []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={M.floor} receiveShadow position={[0, 0, 0.5]}>
        <planeGeometry args={[6, 5]} />
      </mesh>
      <mesh position={[0, 1.6, -2]} material={M.wall} receiveShadow>
        <planeGeometry args={[6, 3.2]} />
      </mesh>
      <mesh position={[-3, 1.6, 0.5]} rotation={[0, Math.PI / 2, 0]} material={M.wall}>
        <planeGeometry args={[5, 3.2]} />
      </mesh>
      <mesh position={[3, 1.6, 0.5]} rotation={[0, -Math.PI / 2, 0]} material={M.wall}>
        <planeGeometry args={[5, 3.2]} />
      </mesh>
      <mesh position={[0, 3.2, 0.5]} rotation={[Math.PI / 2, 0, 0]} material={M.ceil}>
        <planeGeometry args={[6, 5]} />
      </mesh>
      <Grime w={6} h={3.2} position={[0, 1.6, -1.99]} seed={21} opacity={0.6} />
      {/* the shop window in the right wall: reversed gold lettering, the winter street */}
      <group position={[2.98, 1.5, 0.3]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[0, 0, -0.01]}>
          <planeGeometry args={[2.2, 2.0]} />
          <meshBasicMaterial map={winT} toneMapped={false} color={new THREE.Color(1.15, 1.15, 1.15)} />
        </mesh>
        {[-1.12, 0, 1.12].map((x) => <RBox key={x} size={[0.08, 2.1, 0.1]} radius={0.01} material={M.green} position={[x, 0, 0.03]} />)}
        {[-1.04, 1.04].map((y) => <RBox key={y} size={[2.3, 0.08, 0.1]} radius={0.01} material={M.green} position={[0, y, 0.03]} />)}
      </group>
      {/* antiques: shelves of vases, a bust, frames leaning, candlesticks, a clock; old paintings on the walls */}
      <Shelf position={[-1.6, 0, -1.8]} w={1.8} rows={4} fill={(rows, y) => (
        <group>
          {[0, 1, 2, 3].map((i) => (
            <group key={i}>
              <Vase position={[-0.6, y(i), 0]} color={['#4A6A7A', '#8A4A3A', '#C8B484', '#3A5A4A'][i]} h={0.3} r={0.1} />
              <Vase position={[0.1, y(i), 0.02]} color={['#D8C8A8', '#2A4A6A', '#8A7A5A', '#A85A3A'][i]} h={0.22} r={0.08} />
              {i % 2 ? <Books position={[0.3, y(i), 0]} n={5} /> : <Bust position={[0.55, y(i), 0]} rotation={[0, -0.3, 0]} />}
            </group>
          ))}
        </group>
      )} />
      <OrnateFrame art="philosopher" w={1.1} position={[0.9, 1.95, -1.99]} />
      <OrnateFrame art="oldman" w={0.75} position={[-2.99, 1.95, -0.8]} rotation={[0, Math.PI / 2, 0]} />
      {[0, 1, 2].map((k) => (
        <group key={k} position={[-2.75, 0, 0.6 + k * 0.12]} rotation={[0, Math.PI / 2, -0.12]}>
          <OrnateFrame w={0.9 - k * 0.12} h={0.7 - k * 0.08} b={0.1} empty label={false} position={[0, 0.4, 0]} />
        </group>
      ))}
      {/* the desk: green leather, papers, the oil lamp, the letter and its envelope */}
      <group position={[0.6, 0, -0.6]}>
        <RBox size={[1.6, 0.76, 0.8]} radius={0.02} material={M.wood} position={[0, 0.38, 0]} />
        <RBox size={[1.3, 0.01, 0.6]} radius={0.003} material={std({color: '#2A4A3A', roughness: 0.6})} position={[0, 0.765, 0]} />
        <Letter position={[0.05, 0.772, 0.08]} rotation={[-Math.PI / 2, 0, 0.12]} />
        <Envelope position={[-0.3, 0.771, 0.15]} rotation={[-Math.PI / 2, 0, -0.3]} />
        <OilLamp position={[0.55, 0.77, -0.15]} intensity={3} />
        <Books position={[-0.62, 0.77, -0.2]} n={4} />
        <mesh position={[-0.45, 0.8, 0.12]} material={GOLD} rotation={[Math.PI / 2, 0, 0.6]}>
          <cylinderGeometry args={[0.006, 0.006, 0.2, 6]} />
        </mesh>
      </group>
      <Clock position={[-0.3, 2.5, -1.98]} />
      <OrnateFrame art="castiglione" w={0.7} position={[2.2, 2.2, -1.99]} />
      <OrnateFrame art="erasmus" w={0.6} position={[-2.99, 2.1, 1.5]} rotation={[0, Math.PI / 2, 0]} />
      <group position={[-1.9, 0, 1.2]}>
        <RBox size={[0.4, 1.0, 0.4]} radius={0.01} material={std({color: '#D8D0C0', roughness: 0.5})} position={[0, 0.5, 0]} />
        <Bust position={[0, 1.0, 0]} rotation={[0, 0.6, 0]} />
      </group>
      <group position={[0.6, 2.4, -0.4]}>
        <mesh material={IRON} position={[0, 0.4, 0]}>
          <cylinderGeometry args={[0.01, 0.01, 0.8, 6]} />
        </mesh>
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[0.08, 0.25, 0.18, 20, 1, true]} />
          <meshStandardMaterial color="#2E4A3A" side={THREE.DoubleSide} roughness={0.5} />
        </mesh>
      </group>
      <Rug position={[0.5, 0.003, 0.6]} w={2.4} d={1.6} a="#5A2A2A" b="#B8904A" seed={8} />
      {/* the coat stand by the door with a bowler and a cane */}
      <group position={[2.4, 0, 1.9]}>
        <mesh material={M.wood} position={[0, 0.9, 0]}>
          <cylinderGeometry args={[0.025, 0.04, 1.8, 10]} />
        </mesh>
        <RBox size={[0.4, 0.9, 0.1]} radius={0.06} material={std({color: '#1E2A24', roughness: 1})} position={[0, 1.3, 0.08]} />
      </group>
    </group>
  );
};

// ======================================================================================================
// J. the Louvre storeroom: brooms, buckets, stacked frames, the workers' white coats on hooks, a sliver of light
// ======================================================================================================
export const Storeroom = ({doorOpen = false}) => {
  const M = useMemo(() => ({
    wall: std({map: rep(plaster('grey', '#8A8478', 6), 2, 1.5), roughness: 0.95}),
    floor: std({map: rep(darkWood(), 2, 3), color: '#5A4A3A', roughness: 0.8}),
    wood: WOOD(),
    coat: std({color: '#EDE8DC', roughness: 1}),
    tin: std({color: '#7A7A78', metalness: 0.6, roughness: 0.45}),
  }), []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={M.floor} receiveShadow position={[0, 0, 0.9]}>
        <planeGeometry args={[3, 4.2]} />
      </mesh>
      {[[0, 1.3, -1.2, 0, 3], [-1.5, 1.3, 0.9, Math.PI / 2, 4.2], [1.5, 1.3, 0.9, -Math.PI / 2, 4.2], [0, 1.3, 3.0, Math.PI, 3]].map(([x, y, z, ry, w], i) => (
        <mesh key={i} position={[x, y, z]} rotation={[0, ry, 0]} material={M.wall} receiveShadow>
          <planeGeometry args={[w, 2.6]} />
        </mesh>
      ))}
      <mesh position={[0, 2.6, 0.9]} rotation={[Math.PI / 2, 0, 0]} material={M.wall}>
        <planeGeometry args={[3, 4.2]} />
      </mesh>
      <Grime w={3} h={2.6} position={[0, 1.3, -1.19]} seed={31} />
      {/* the door on the right wall: a crack of light, or open on the morning */}
      <group position={[1.49, 0, 0.5]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[0, 1.05, -0.01]}>
          <planeGeometry args={[0.9, 2.1]} />
          <meshBasicMaterial color={new THREE.Color(1.6, 1.45, 1.15)} toneMapped={false} />
        </mesh>
        <group position={[-0.45, 0, 0]} rotation={[0, doorOpen ? 1.3 : 0.03, 0]}>
          <RBox size={[0.9, 2.1, 0.05]} radius={0.01} material={M.wood} position={[0.45, 1.05, 0.03]} />
        </group>
      </group>
      {/* the workers' white coats on a row of hooks (one hook empty) */}
      <RBox size={[1.6, 0.06, 0.04]} radius={0.01} material={M.wood} position={[-0.2, 1.75, -1.17]} />
      {[-0.8, -0.35, 0.1].map((x) => (
        <group key={x} position={[x, 1.32, -1.1]}>
          <RBox size={[0.38, 0.85, 0.08]} radius={0.05} material={M.coat} position={[0, 0, 0]} />
          <RBox size={[0.1, 0.55, 0.07]} radius={0.04} material={M.coat} position={[0.2, 0.05, 0.02]} rotation={[0, 0, 0.08]} />
        </group>
      ))}
      <mesh material={IRON} position={[0.55, 1.7, -1.13]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.08, 6]} />
      </mesh>
      {/* brooms, buckets, paint tins, a ladder, frames and a rolled canvas against the left wall */}
      {[0, 0.12].map((dz) => (
        <mesh key={dz} material={M.wood} position={[-1.38, 0.75, -0.9 + dz]} rotation={[0, 0, 0.12]}>
          <cylinderGeometry args={[0.014, 0.014, 1.5, 6]} />
        </mesh>
      ))}
      {[[-1.1, -0.85], [-0.8, -0.95]].map(([x, z], i) => (
        <mesh key={i} material={M.tin} position={[x, 0.14, z]}>
          <cylinderGeometry args={[0.13, 0.11, 0.28, 16, 1, true]} />
        </mesh>
      ))}
      {[0, 1, 2, 3].map((k) => (
        <mesh key={k} material={std({color: ['#8A7A5A', '#6A6A6A', '#9A6A4A', '#5A6A7A'][k], roughness: 0.5, metalness: 0.3})} position={[-1.2 + k * 0.17, 0.1, 0.6]}>
          <cylinderGeometry args={[0.07, 0.07, 0.2, 14]} />
        </mesh>
      ))}
      {[0, 1, 2].map((k) => (
        <group key={k} position={[-1.42, 0, -0.1 + k * 0.1]} rotation={[0, Math.PI / 2, -0.1]}>
          <OrnateFrame w={0.8 - k * 0.1} h={1.0 - k * 0.12} b={0.09} empty label={false} position={[0, 0.55, 0]} />
        </group>
      ))}
      <mesh material={std({color: '#E8DCC0', roughness: 1})} position={[0.9, 0.12, -0.9]} rotation={[0, 0.3, Math.PI / 2]}>
        <cylinderGeometry args={[0.1, 0.1, 1.2, 16]} />
      </mesh>
      <Paper k="consigne" lines={[['LOUVRE MUSEUM', 20, 50], ['WORKSHOP', 26, 110], ['STAFF', 26, 150]]} w={0.3} position={[-0.6, 1.95, -1.18]} />
      <group position={[-1.32, 0, 1.6]} rotation={[0, Math.PI / 2, 0]}>
        {[0.5, 1.1, 1.7].map((y) => <RBox key={y} size={[1.4, 0.03, 0.3]} radius={0.005} material={M.wood} position={[0, y, 0]} />)}
        {Array.from({length: 12}).map((_, k) => (
          <mesh key={k} position={[-0.6 + (k % 6) * 0.24, 0.6 + Math.floor(k / 6) * 0.6, 0]}>
            <cylinderGeometry args={[0.07, 0.07, 0.17, 12]} />
            <meshStandardMaterial color={['#8A7A5A', '#6A6A6A', '#9A6A4A', '#5A6A7A', '#A89A6A', '#4A5A4A'][k % 6]} metalness={0.3} roughness={0.5} />
          </mesh>
        ))}
      </group>
      {/* a crate to sit on */}
      <RBox size={[0.55, 0.42, 0.4]} radius={0.01} material={M.wood} position={[0.15, 0.21, -0.2]} />
    </group>
  );
};

// ======================================================================================================
// K. a Florence gallery, 1913 (after the Uffizi photo): grey walls, glass cases of ceramics, a diamond stone floor,
// her frame standing on a low padded bench
// ======================================================================================================
const Cabinet = ({position, rotation}) => {
  const wood = useMemo(() => std({map: darkWood(), color: '#5A4030', roughness: 0.5}), []);
  const glass = useMemo(() => keep(new THREE.MeshPhysicalMaterial({color: '#E8F2F4', transparent: true, opacity: 0.18, roughness: 0.04})), []);
  return (
    <group position={position} rotation={rotation}>
      <RBox size={[1.2, 0.8, 0.5]} radius={0.01} material={wood} position={[0, 0.4, 0]} />
      <RBox size={[1.2, 0.06, 0.5]} radius={0.01} material={wood} position={[0, 2.25, 0]} />
      {[-0.58, 0.58].map((x) => <RBox key={x} size={[0.04, 1.45, 0.04]} radius={0.005} material={wood} position={[x, 1.52, 0.23]} />)}
      <mesh material={glass} position={[0, 1.52, 0.24]}>
        <boxGeometry args={[1.12, 1.42, 0.01]} />
      </mesh>
      {[1.05, 1.6].map((y) => <RBox key={y} size={[1.1, 0.02, 0.4]} radius={0.003} material={glass} position={[0, y, 0]} />)}
      {[[-0.35, 0.82], [0.05, 0.82], [0.35, 0.82], [-0.2, 1.07], [0.25, 1.07], [-0.4, 1.62], [0.1, 1.62], [0.4, 1.62]].map(([x, y], i) => (
        <Vase key={i} position={[x, y, 0]} color={['#2A4A7A', '#D8C8A8', '#8A4A3A', '#C8A050', '#4A6A5A', '#E8E0D0', '#7A3A5A', '#3A6A8A'][i]} h={0.2 + (i % 3) * 0.06} r={0.06 + (i % 2) * 0.02} />
      ))}
    </group>
  );
};
export const Gallery1913 = ({crowd = false}) => {
  const M = useMemo(() => ({
    wall: std({map: rep(plaster('greygreen', '#8A8C80', 9), 4, 2), roughness: 0.9}),
    floor: std({map: rep(marble('uff', '#C8C0B0', '#8A8478'), 4, 4), roughness: 0.35}),
    ceil: std({color: '#D8D0C0', roughness: 0.95}),
    velvet: std({color: '#2A2422', roughness: 0.95}),
    wood: std({map: darkWood(), color: '#3A2A20', roughness: 0.5}),
  }), []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={M.floor} receiveShadow position={[0, 0, 1]}>
        <planeGeometry args={[10, 9]} />
      </mesh>
      {[[0, 2.5, -2.5, 0, 10], [-5, 2.5, 1, Math.PI / 2, 9], [5, 2.5, 1, -Math.PI / 2, 9]].map(([x, y, z, ry, w], i) => (
        <mesh key={i} position={[x, y, z]} rotation={[0, ry, 0]} material={M.wall} receiveShadow>
          <planeGeometry args={[w, 5]} />
        </mesh>
      ))}
      <mesh position={[0, 5, 1]} rotation={[Math.PI / 2, 0, 0]} material={M.ceil}>
        <planeGeometry args={[10, 9]} />
      </mesh>
      <Grime w={10} h={5} position={[0, 2.5, -2.49]} seed={41} opacity={0.5} />
      {[-3.4, -2.0, 2.0, 3.4].map((x) => <Cabinet key={x} position={[x, 0, -2.2]} />)}
      <RBox size={[10, 0.25, 0.3]} radius={0.03} material={std({color: '#C8C0B0', roughness: 0.6})} position={[0, 4.6, -2.35]} />
      {[['anne', -2.7], ['rolin', 2.7], ['michael', 0.0]].map(([a, x]) => (
        <OrnateFrame key={a} art={a} w={1.0} position={[x, 3.4, -2.49]} />
      ))}
      <Cabinet position={[-4.7, 0, 0.5]} rotation={[0, Math.PI / 2, 0]} />
      {/* tall windows with light on the left */}
      <group position={[-4.97, 2.8, 2.6]} rotation={[0, Math.PI / 2, 0]}>
        <mesh>
          <planeGeometry args={[1.3, 2.6]} />
          <meshBasicMaterial color={new THREE.Color(1.3, 1.3, 1.25)} toneMapped={false} />
        </mesh>
      </group>
      {/* her frame standing on a low padded bench, propped for inspection */}
      <group position={[0.4, 0, -0.9]}>
        <RBox size={[1.1, 0.06, 0.5]} radius={0.02} material={M.velvet} position={[0, 0.52, 0]} />
        {[[-0.48, -0.2], [0.48, -0.2], [-0.48, 0.2], [0.48, 0.2]].map(([x, z], i) => (
          <mesh key={i} material={M.wood} position={[x, 0.26, z]}>
            <cylinderGeometry args={[0.025, 0.018, 0.52, 8]} />
          </mesh>
        ))}
        <OrnateFrame art="mona" w={1.02} h={1.3} b={0.17} position={[0, 1.2, -0.05]} rotation={[-0.12, 0, 0]} label={false} />
      </group>
      {crowd && (
        // the velvet rope that held back the crowds
        <group>
          {[-1.6, 0.4, 2.4].map((x) => (
            <group key={x} position={[x, 0, 0.6]}>
              <mesh material={GOLD} position={[0, 0.48, 0]}>
                <cylinderGeometry args={[0.022, 0.03, 0.92, 10]} />
              </mesh>
              <mesh material={GOLD} position={[0, 0.96, 0]}>
                <sphereGeometry args={[0.045, 10, 8]} />
              </mesh>
            </group>
          ))}
          {[[-1.6, 0.4], [0.4, 2.4]].map(([a, b], i) => (
            <mesh key={i} material={std({color: '#7A1E22', roughness: 0.95})}>
              <tubeGeometry args={[new THREE.QuadraticBezierCurve3(new THREE.Vector3(a, 0.9, 0.6), new THREE.Vector3((a + b) / 2, 0.66, 0.6), new THREE.Vector3(b, 0.9, 0.6)), 16, 0.018, 8, false]} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};

// ======================================================================================================
// L. 1516: Leonardo crosses the Alps with the painting wrapped on a mule
// ======================================================================================================
const Mule = ({position, rotation}) => {
  const fur = useMemo(() => std({color: '#6A5444', roughness: 1}), []);
  const dark = useMemo(() => std({color: '#3A2E26', roughness: 1}), []);
  return (
    <group position={position} rotation={rotation}>
      <mesh material={fur} position={[0, 1.0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.8]} castShadow>
        <capsuleGeometry args={[0.28, 0.75, 8, 16]} />
      </mesh>
      {[[-0.4, -0.15], [-0.4, 0.15], [0.4, -0.15], [0.4, 0.15]].map(([x, z], i) => (
        <mesh key={i} material={dark} position={[x, 0.45, z]} castShadow>
          <cylinderGeometry args={[0.055, 0.045, 0.9, 8]} />
        </mesh>
      ))}
      <mesh material={fur} position={[0.62, 1.35, 0]} rotation={[0, 0, -0.7]}>
        <capsuleGeometry args={[0.13, 0.4, 6, 12]} />
      </mesh>
      <mesh material={fur} position={[0.88, 1.58, 0]} rotation={[0, 0, -1.4]} scale={[1, 1, 0.8]}>
        <capsuleGeometry args={[0.12, 0.3, 6, 12]} />
      </mesh>
      {[-0.06, 0.06].map((z) => (
        <mesh key={z} material={dark} position={[0.78, 1.82, z]} rotation={[z * 4, 0, 0.3]}>
          <coneGeometry args={[0.04, 0.24, 8]} />
        </mesh>
      ))}
      <mesh material={dark} position={[-0.68, 0.95, 0]} rotation={[0, 0, 0.5]}>
        <cylinderGeometry args={[0.02, 0.01, 0.5, 6]} />
      </mesh>
      {/* the pack: a cloth-wrapped board strapped on, and saddle bags */}
      <group position={[0, 1.42, 0]}>
        <RBox size={[0.6, 0.08, 0.5]} radius={0.02} material={std({color: '#8A2A22', roughness: 1})} position={[0, -0.04, 0]} />
        <RBox size={[0.62, 0.86, 0.12]} radius={0.04} material={std({color: '#D8C8A0', roughness: 1})} position={[0, 0.42, 0.0]} rotation={[0, 0, 0.05]} />
        {[-0.15, 0.15].map((x) => <RBox key={x} size={[0.05, 0.9, 0.14]} radius={0.01} material={std({color: '#4A3020', roughness: 0.8})} position={[x, 0.42, 0]} />)}
        {[-0.3, 0.3].map((z) => <RBox key={z} size={[0.34, 0.3, 0.12]} radius={0.04} material={std({color: '#5A4030', roughness: 0.9})} position={[0, -0.25, z]} />)}
      </group>
    </group>
  );
};
const Mountain = ({position, r, h, snow = 0.38, color = '#6A7480', seed = 1}) => {
  // a ridged peak: a cone with jagged, displaced vertices, flat-shaded; snow above a wobbly line
  const geo = useMemo(() => {
    const g = new THREE.ConeGeometry(r, h, 14, 8);
    const p = g.attributes.position, R = rng(seed);
    const cols = [];
    const base = new THREE.Color(color), snowC = new THREE.Color('#F4F4F6'), rockD = new THREE.Color(color).multiplyScalar(0.75);
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i), t = (y + h / 2) / h;
      if (t < 0.98) {
        const k = (1 - t) * r * 0.18;
        p.setX(i, p.getX(i) + (R() - 0.5) * k);
        p.setZ(i, p.getZ(i) + (R() - 0.5) * k);
        p.setY(i, y + (R() - 0.5) * h * 0.04 * (1 - t));
      }
      const line = 1 - snow + 0.06 * Math.sin(p.getX(i) * 0.5 + seed) + 0.05 * Math.cos(p.getZ(i) * 0.7);
      const c = t > line ? snowC : R() > 0.5 ? base : rockD;
      cols.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    g.computeVertexNormals();
    return g.toNonIndexed();
  }, []);
  return (
    <mesh geometry={geo} position={position} castShadow receiveShadow>
      <meshStandardMaterial vertexColors roughness={0.95} flatShading userData={{keep: true}} />
    </mesh>
  );
};
const Pine = ({position, s = 1}) => (
  <group position={position} scale={s}>
    <mesh material={std({color: '#4A3A2A', roughness: 1})} position={[0, 0.4, 0]}>
      <cylinderGeometry args={[0.06, 0.09, 0.8, 6]} />
    </mesh>
    {[0, 1, 2].map((k) => (
      <mesh key={k} material={std({color: ['#2A4A34', '#30543A', '#2E5038'][k], roughness: 0.95})} position={[0, 1.0 + k * 0.55, 0]} castShadow>
        <coneGeometry args={[0.7 - k * 0.18, 1.0, 8]} />
      </mesh>
    ))}
  </group>
);
const meadow = () =>
  tex('meadow', 512, 512, (c, w, h) => {
    const r = rng(51);
    c.fillStyle = '#7A8A54';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) {
      c.fillStyle = ['rgba(60,80,40,0.25)', 'rgba(150,150,90,0.2)', 'rgba(110,90,60,0.15)'][i % 3];
      const x = r() * w, y = r() * h;
      c.fillRect(x, y, 2, 4);
    }
  });
export const Alps1516 = () => {
  const M = useMemo(() => ({
    grass: std({map: rep(meadow(), 30, 30), roughness: 1}),
    path: std({color: '#A8946C', roughness: 1}),
    rock: std({color: '#7A7468', roughness: 0.95, flatShading: true}),
  }), []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={M.grass} receiveShadow>
        <planeGeometry args={[200, 200]} />
      </mesh>
      {/* the mountain path, winding away */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -10]} material={M.path} receiveShadow>
        <shapeGeometry args={[(() => {
          const s = new THREE.Shape();
          s.moveTo(-1.4, -14);
          s.bezierCurveTo(-1.0, -4, 4, 4, 1, 18);
          s.lineTo(1.8, 18);
          s.bezierCurveTo(5.2, 4, 0.2, -4, 1.2, -14);
          s.closePath();
          return s;
        })()]} />
      </mesh>
      {[[-6, 0, -40, 22, 30], [14, 0, -55, 26, 38], [-26, 0, -60, 30, 34], [34, 0, -48, 20, 26], [0, 0, -75, 34, 46], [-45, 0, -45, 18, 22]].map(([x, y, z, r, h], i) => (
        <Mountain key={i} seed={i + 3} position={[x, h / 2 - 1, z]} r={r} h={h} color={['#6A7480', '#5E6874', '#727C86', '#68727C', '#5A6470', '#707A84'][i]} />
      ))}
      {[[-4, -6, 1.3], [-6.5, -12, 1.6], [5.5, -9, 1.4], [7, -16, 1.8], [-9, -20, 2.0], [3.5, -3, 1.1], [-3, 2, 1.2], [6, 1, 1.3]].map(([x, z, s], i) => (
        <Pine key={i} position={[x, 0, z]} s={s} />
      ))}
      {[[3.2, 0.3, -0.6, 0.6], [-2.6, 0.25, -1.5, 0.5], [3.6, 0.4, -4, 0.8]].map(([x, y, z, r], i) => (
        <mesh key={i} material={M.rock} position={[x, y, z]} castShadow>
          <dodecahedronGeometry args={[r, 0]} />
        </mesh>
      ))}
      {/* a wooden way-marker pointing to France */}
      <group position={[-2.8, 0, 0.8]} rotation={[0, 0.4, 0]}>
        <mesh material={WOOD()} position={[0, 0.7, 0]}>
          <cylinderGeometry args={[0.05, 0.06, 1.4, 8]} />
        </mesh>
        <RBox size={[0.7, 0.18, 0.04]} radius={0.01} material={WOOD()} position={[0.25, 1.25, 0]} />
      </group>
      <Clouds y={14} z={-40} />
      {/* valley haze between the near meadow and the far peaks */}
      {[-22, -32].map((z) => (
        <mesh key={z} position={[0, 2.5, z]}>
          <planeGeometry args={[200, 10]} />
          <meshBasicMaterial color="#C8D8EC" transparent opacity={0.35} depthWrite={false} />
        </mesh>
      ))}
      {/* more pines on the slopes, a dry-stone wall along the path, wild flowers */}
      {Array.from({length: 26}).map((_, i) => {
        const R = rng(i + 70);
        const x = (R() - 0.5) * 50, z = -12 - R() * 14;
        return <Pine key={'p' + i} position={[x, 0, z]} s={1.2 + R() * 1.4} />;
      })}
      {Array.from({length: 14}).map((_, i) => (
        <mesh key={'w' + i} material={M.rock} position={[-2.0 + Math.sin(i * 0.5) * 0.3, 0.18, 2.5 - i * 0.75]} rotation={[i, i * 2, 0]} castShadow>
          <dodecahedronGeometry args={[0.22 + (i % 3) * 0.05, 0]} />
        </mesh>
      ))}
      {Array.from({length: 60}).map((_, i) => {
        const R = rng(i + 200);
        return (
          <mesh key={'f' + i} position={[(R() - 0.5) * 10, 0.05, 3 - R() * 9]}>
            <sphereGeometry args={[0.03, 6, 4]} />
            <meshBasicMaterial color={['#F2E46A', '#F2F2F2', '#C890D8', '#E86A5A'][i % 4]} />
          </mesh>
        );
      })}
      <Mule position={[0.0, 0, -0.4]} rotation={[0, 0.45, 0]} />
    </group>
  );
};

// ======================================================================================================
// M. Vincenzo's belief, as a sepia storybook picture: Napoleon's soldiers load paintings onto a cart in an Italian square
// ======================================================================================================
const palazzoTex = () =>
  tex('palazzo', 512, 512, (c, w, h) => {
    c.fillStyle = '#C8A47A';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(90,60,40,0.4)';
    c.lineWidth = 2;
    for (let y = 0; y < h; y += 32) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(w, y);
      c.stroke();
    }
    for (let x = 32; x < w; x += 128) {
      c.fillStyle = '#5A4030';
      c.beginPath();
      c.moveTo(x, h);
      c.lineTo(x, h - 160);
      c.arc(x + 32, h - 160, 32, Math.PI, 0);
      c.lineTo(x + 64, h);
      c.fill();
      c.fillStyle = '#4A3428';
      c.fillRect(x + 8, 120, 48, 90);
      c.fillStyle = '#E0C8A0';
      c.fillRect(x + 4, 214, 56, 8);
    }
  });
const Cart = ({position, rotation}) => {
  const wood = useMemo(WOOD, []);
  return (
    <group position={position} rotation={rotation}>
      <RBox size={[2.2, 0.1, 1.1]} radius={0.01} material={wood} position={[0, 0.75, 0]} />
      {[-0.55, 0.55].map((z) => <RBox key={z} size={[2.2, 0.35, 0.05]} radius={0.01} material={wood} position={[0, 0.95, z]} />)}
      {[-0.62, 0.62].map((z) => (
        <group key={z} position={[0.3, 0.55, z]}>
          <mesh material={wood} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.52, 0.05, 8, 24]} />
          </mesh>
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <mesh key={k} material={wood} rotation={[0, 0, (k * Math.PI) / 6]}>
              <boxGeometry args={[1.0, 0.04, 0.04]} />
            </mesh>
          ))}
        </group>
      ))}
      {[-0.35, 0.35].map((z) => <RBox key={z} size={[1.6, 0.06, 0.06]} radius={0.01} material={wood} position={[1.8, 0.7, z]} rotation={[0, 0, -0.12]} />)}
      {/* paintings stacked in the cart */}
      {['anne', 'rocks', 'raphael'].map((a, k) => (
        <OrnateFrame key={a} art={a} w={0.75} b={0.08} label={false} position={[-0.7 + k * 0.55, 1.3 + (k % 2) * 0.08, 0.1 - k * 0.05]} rotation={[-0.25, 0, (k - 1) * 0.1]} />
      ))}
    </group>
  );
};
export const Storybook = () => {
  const M = useMemo(() => ({
    palazzo: std({map: rep(palazzoTex(), 4, 1), roughness: 0.95}),
    stone: std({color: '#A89070', roughness: 1}),
  }), []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={M.stone} receiveShadow position={[0, 0, 2]}>
        <planeGeometry args={[30, 14]} />
      </mesh>
      <mesh position={[0, 3.5, -3]} material={M.palazzo} receiveShadow>
        <planeGeometry args={[18, 7]} />
      </mesh>
      <Cart position={[0.4, 0, 0.2]} rotation={[0, 0, 0]} />
      <OrnateFrame art="rubens" w={0.8} b={0.08} label={false} position={[-2.4, 1.15, 1.85]} rotation={[0, 0.1, 0]} />
      <Clouds y={14} z={-20} />
    </group>
  );
};

// ======================================================================================================
// N. today: her room now, a sea of phones, her small behind thick glass
// ======================================================================================================
export const TodayRoom = () => {
  const M = useMemo(() => ({
    wall: std({color: '#3A4652', roughness: 0.9}),
    floor: std({map: rep(darkWood(), 5, 5), color: '#8A6A50', roughness: 0.4}),
    ceil: std({color: '#E8E4DC', roughness: 0.9}),
    rail: std({color: '#C8B48A', roughness: 0.5}),
    glass: keep(new THREE.MeshPhysicalMaterial({color: '#E8F4F6', transparent: true, opacity: 0.2, roughness: 0.02})),
  }), []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={M.floor} receiveShadow position={[0, 0, 2]}>
        <planeGeometry args={[16, 14]} />
      </mesh>
      <mesh position={[0, 4, -3]} material={std({color: '#B8AE9C', roughness: 0.9})}>
        <planeGeometry args={[16, 8]} />
      </mesh>
      {/* the free-standing dark wall that holds her, the glass box, the curved wooden barrier */}
      <RBox size={[4.5, 4.2, 0.4]} radius={0.02} material={M.wall} position={[0, 2.1, -1.5]} />
      <mesh position={[0, 4, 8]} rotation={[0, Math.PI, 0]} material={std({color: '#B8AE9C', roughness: 0.9})}>
        <planeGeometry args={[16, 8]} />
      </mesh>
      <OrnateFrame art="cana" w={6} b={0.2} position={[0, 3.6, 7.95]} rotation={[0, Math.PI, 0]} label={false} />
      <OrnateFrame art="mona" w={1.02} h={1.3} b={0.17} position={[0, 2.0, -1.28]} label={false} />
      <mesh material={M.glass} position={[0, 2.0, -1.05]}>
        <boxGeometry args={[1.5, 1.8, 0.42]} />
      </mesh>
      <mesh material={M.rail} position={[0, 0.5, -0.5]} rotation={[0, 0, 0]}>
        <torusGeometry args={[2.6, 0.05, 8, 48, Math.PI]} />
      </mesh>
      {[-1, 1].map((sd) => (
        <mesh key={sd} material={M.rail} position={[sd * 2.6, 0.25, -0.5]}>
          <cylinderGeometry args={[0.04, 0.04, 0.5, 8]} />
        </mesh>
      ))}
      <group rotation={[Math.PI / 2, 0, 0]}>
        <mesh material={M.rail} position={[0, -0.5, -0.5]} rotation={[-Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.6, 0.03, 6, 48, Math.PI]} />
        </mesh>
      </group>
    </group>
  );
};

// ======================================================================================================
// views
// ======================================================================================================
const P = (spec, p, pose = {}, rot = 0) => <InkPerson3D key={p.join()} spec={spec} pose={{expr: 'neutral', armL: [12, 6], armR: [12, 6], ...pose}} position={p} rotY={rot} />;
const VIEWS = {
  dealer: {cam: {pos: [-1.6, 1.45, 2.3], tgt: [0.6, 1.0, -0.8], fov: 54}, bg: '#000'},
  letter: {cam: {pos: [0.7, 1.22, -0.32], tgt: [0.65, 0.77, -0.52], fov: 34}, dof: {focus: 0.5, range: 0.2, bokeh: 4}, bg: '#000', expo: 0.9},
  storeroom: {cam: {pos: [0.9, 1.25, 1.6], tgt: [0.1, 0.8, -0.5], fov: 52}, bg: '#000', expo: 1.0},
  storeMorning: {cam: {pos: [1.25, 1.35, 2.75], tgt: [-0.2, 1.0, 0.0], fov: 58}, bg: '#000'},
  gallery: {cam: {pos: [-2.4, 1.6, 2.6], tgt: [0.2, 1.1, -0.9], fov: 52}, bg: '#000'},
  galleryCrowd: {cam: {pos: [1.2, 2.3, 4.6], tgt: [0.3, 1.1, -0.9], fov: 56}, bg: '#000'},
  alps: {cam: {pos: [3.3, 1.35, 3.6], tgt: [-0.3, 1.25, -0.6], fov: 50}, bg: '#8CB0D8'},
  storybook: {cam: {pos: [0.6, 1.7, 7.0], tgt: [0.4, 1.4, -0.5], fov: 50}, bg: '#C8B08A', sepia: true},
  today: {cam: {pos: [0.3, 2.2, 5.6], tgt: [0, 1.8, -1.2], fov: 50}, dof: {focus: 6.6, range: 2.5, bokeh: 2}, bg: '#000'},
  todayPOV: {cam: {pos: [0, 1.85, -0.75], tgt: [0, 1.5, 3.5], fov: 54}, bg: '#000'},
};
const SET = {todayPOV: 'N', dealer: 'I', letter: 'I', storeroom: 'J', storeMorning: 'J', gallery: 'K', galleryCrowd: 'K', alps: 'L', storybook: 'M', today: 'N'};
const Lights = ({s, view}) => {
  if (s === 'I')
    return (
      <group>
        <hemisphereLight args={['#D8E0EA', '#4A3424', 0.55]} />
        {/* cold winter daylight through the shop window, warm lamp on the desk */}
        <directionalLight position={[8, 3.2, 0.5]} target-position={[0, 0, -0.5]} intensity={2.2} color="#DCE6F2" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} shadow-bias={-0.0004} />
        <pointLight position={[0, 2.6, 1.4]} color="#FFE4C4" intensity={4} distance={7} decay={1.5} />
      </group>
    );
  if (s === 'J')
    return view === 'storeroom' ? (
      <group>
        <hemisphereLight args={['#6A7A9A', '#1A140E', 0.12]} />
        {/* the night: only a sliver of light through the door crack, across his eyes */}
        <spotLight position={[1.6, 1.3, 0.5]} target-position={[0.1, 1.05, -0.2]} angle={0.06} penumbra={0.5} intensity={30} distance={6} color="#FFE6C0" castShadow />
        <pointLight position={[1.3, 1.1, 0.5]} color="#FFD8A0" intensity={0.6} distance={3} />
      </group>
    ) : (
      <group>
        <hemisphereLight args={['#DCE4EE', '#3A2E24', 0.35]} />
        <spotLight position={[2.8, 1.6, 0.5]} target-position={[0, 0.6, 0.3]} angle={0.7} penumbra={0.4} intensity={22} distance={10} color="#FFF0D8" castShadow />
      </group>
    );
  if (s === 'K')
    return (
      <group>
        <hemisphereLight args={['#E8ECF0', '#4A4440', 0.65]} />
        <directionalLight position={[-9, 5, 3]} target-position={[0.4, 0.5, -0.9]} intensity={2.4} color="#F2F0EA" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} shadow-bias={-0.0004} />
        <pointLight position={[0.5, 3.5, 1.5]} color="#FFF0DC" intensity={6} distance={9} decay={1.5} />
      </group>
    );
  if (s === 'L')
    return (
      <group>
        <hemisphereLight args={['#BCD4F0', '#5A6A3A', 0.8]} />
        {/* late golden afternoon over the pass */}
        <directionalLight position={[-14, 9, 6]} intensity={3.0} color="#FFDCA8" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={10} shadow-camera-bottom={-10} shadow-camera-far={60} shadow-bias={-0.0004} />
      </group>
    );
  if (s === 'M')
    return (
      <group>
        <hemisphereLight args={['#FFF0D8', '#6A5030', 0.8]} />
        <directionalLight position={[8, 10, 8]} intensity={2.6} color="#FFE8C8" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={10} shadow-camera-bottom={-10} shadow-bias={-0.0004} />
      </group>
    );
  return (
    <group>
      <hemisphereLight args={['#E0E6EE', '#3A3028', 0.6]} />
      {/* today: even gallery light, a spot on her through the glass */}
      <spotLight position={[0, 6, 2.5]} target-position={[0, 2, -1.3]} angle={0.35} penumbra={0.6} intensity={30} distance={14} color="#FFF4E4" castShadow />
      <pointLight position={[0, 4.5, 4]} color="#F2F2F2" intensity={8} distance={14} decay={1.4} />
    </group>
  );
};
const People = ({view}) => {
  if (view === 'dealer') return [P(INK_MONA.dealer, [0.6, 0, -0.05], {sit: 0.47, expr: 'neutral', armL: [30, -70], armR: [30, -70], reachL: 0.3, reachR: 0.3, propR: {kind: 'letter', ang: 0}, nod: 0.25}, Math.PI)];
  if (view === 'letter') return [];
  if (view === 'storeroom') return [P(INK_MONA.vincenzoSuit, [0.15, 0, -0.2], {sit: 0.42, expr: 'worried', armL: [14, 30], armR: [14, 30], reachL: 0.12, reachR: 0.12}, 0.35)];
  if (view === 'storeMorning') return [P(INK_MONA.vincenzo, [0.9, 0, 0.7], {expr: 'neutral', armL: [40, -90], armR: [40, -90]}, 0.5)];
  if (view === 'gallery')
    return [
      P(INK_MONA.boss, [-0.75, 0, -0.55], {expr: 'happy', armL: [20, 10], armR: [40, -60]}, 1.0),
      P(INK_MONA.dealer, [-1.45, 0, -0.05], {...MONA_POSES.dealer}, 0.9),
      P(CROWD[1], [1.55, 0, -0.45], {expr: 'happy'}, -1.0),
    ];
  if (view === 'galleryCrowd')
    return [
      P(INK_MONA.boss, [1.3, 0, -0.4], {expr: 'happy'}, -0.4),
      ...Array.from({length: 14}).map((_, k) => P(CROWD[k % CROWD.length], [-2.6 + (k % 7) * 0.85, 0, 1.1 + Math.floor(k / 7) * 0.8 + (k % 2) * 0.15], {expr: k % 3 === 0 ? 'happy' : k % 3 === 1 ? 'shocked' : 'neutral'}, Math.PI + (k % 5) * 0.08 - 0.15)),
    ];
  if (view === 'alps')
    return [
      P(EXTRA_CAST.leonardo, [1.3, 0, 0.9], {walk: 0.6, armR: [30, -40], propR: {kind: 'cane', ang: 0}, look: [0.3, 0.1]}, 0.75),
      P(EXTRA_CAST.pupil, [-1.3, 0, 0.3], {walk: 2.0, armL: [50, -30]}, 1.1),
    ];
  if (view === 'storybook')
    return [
      P(EXTRA_CAST.soldier, [-1.2, 0, 0.9], {expr: 'angry', armL: [60, -60], armR: [60, -60]}, 0.6),
      P(EXTRA_CAST.soldier, [2.4, 0, 1.0], {expr: 'angry', armR: [120, -20]}, -0.7),
      P(EXTRA_CAST.soldier, [-2.9, 0, 1.7], {expr: 'neutral', armL: [60, -60], armR: [60, -60]}, 1.4),
      P(EXTRA_CAST.soldier, [-1.9, 0, 2.0], {expr: 'neutral', armL: [60, -60], armR: [60, -60]}, -1.7),
    ];
  if (view === 'today' || view === 'todayPOV')
    return Array.from({length: 22}).map((_, k) => {
      const row = Math.floor(k / 6), col = k % 6;
      return P(MODERN[k % MODERN.length], [-2.4 + col * 0.95 + (row % 2) * 0.45, 0, 0.6 + row * 0.75], {expr: k % 4 === 0 ? 'happy' : 'neutral', armR: k % 3 !== 2 ? [160, 10] : [12, 6], reachR: 0.15, propR: k % 3 !== 2 ? {kind: 'smartphone', ang: 0} : null, look: [0, 0.3]}, Math.PI + (col - 2.5) * 0.06);
    });
  return null;
};
const Focus = ({dof}) => (dof ? <DepthOfField worldFocusDistance={dof.focus} worldFocusRange={dof.range} bokehScale={dof.bokeh} /> : null);
// the torn-paper edge of the storybook picture (drawn over the frame)
const TornEdge = () => (
  <svg width="1920" height="1080" style={{position: 'absolute', left: 0, top: 0}} viewBox="0 0 1920 1080">
    <defs>
      <filter id="rough">
        <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed="4" />
        <feDisplacementMap in="SourceGraphic" scale="40" />
      </filter>
    </defs>
    <path fillRule="evenodd" fill="#E8DCC0" filter="url(#rough)" d="M-60,-60 H1980 V1140 H-60 Z M110,90 H1810 V990 H110 Z" />
  </svg>
);
export const MonaSetV3 = ({view = 'dealer'}) => {
  const V = VIEWS[view];
  const s = SET[view];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ThreeCanvas width={1920} height={1080} shadows gl={{antialias: true, preserveDrawingBuffer: true, toneMappingExposure: V.expo || 1.05}} dpr={1.5}>
        <color attach="background" args={[V.bg]} />
        <Gate />
        <Cam {...V.cam} />
        <EnvLight intensity={s === 'J' && view === 'storeroom' ? 0.05 : 0.4} />
        <Lights s={s} view={view} />
        <ToonCtx.Provider value={false}>
          <LitWorld wear={false}>
            {s === 'I' && <DealerShop />}
            {s === 'J' && <Storeroom doorOpen={view === 'storeMorning'} />}
            {s === 'K' && <Gallery1913 crowd={view === 'galleryCrowd'} />}
            {s === 'L' && <Alps1516 />}
            {s === 'M' && <Storybook />}
            {s === 'N' && <TodayRoom />}
          </LitWorld>
        </ToonCtx.Provider>
        {s === 'I' && <LightShafts from={[3.6, 2.4, 0.3]} to={[-0.4, 0, -0.2]} n={3} spread={1.4} width={0.8} opacity={0.07} />}
        {view === 'storeMorning' && <LightShafts from={[2.2, 1.2, 0.5]} to={[-0.8, 0, 0.2]} n={3} spread={0.5} width={0.6} opacity={0.12} />}
        {s === 'K' && <LightShafts from={[-5.6, 3.2, 2.6]} to={[0, 0, 0.6]} n={3} spread={1.0} width={0.9} opacity={0.06} />}
        <People view={view} />
        <EffectComposer multisampling={0}>
          <N8AO aoRadius={0.6} intensity={2.4} distanceFalloff={0.6} halfRes quality="high" color="#24160E" />
          <Focus dof={V.dof} />
          <Bloom intensity={0.4} luminanceThreshold={0.88} mipmapBlur />
          <Knee />
          <HueSaturation saturation={V.sepia ? -1 : -0.25} />
          {V.sepia ? <Sepia intensity={0.85} /> : <BrightnessContrast brightness={0.02} contrast={0.04} />}
          <Vignette offset={0.32} darkness={V.sepia ? 0.6 : 0.42} />
        </EffectComposer>
      </ThreeCanvas>
      {V.sepia && <TornEdge />}
    </AbsoluteFill>
  );
};
