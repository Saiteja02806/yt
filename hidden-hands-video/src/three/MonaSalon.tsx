// @ts-nocheck
// Episode 7, set A v2: the Salon Carré rebuilt to the long-form frame bar (knowledge/visuals/longform-frame-bar.md).
// From the 1911 photos and paintings (Castiglione's view of the room, Béroud's painting of her wall in 1911):
// a tall room with a gilded coved ceiling and a skylight, dark red walls hung three rows deep with real old masters in
// deep carved gold frames, a dark carved wainscot, a round velvet seat, a copyist's easel, a doorway into the Grand
// Gallery for depth, warm top light falling in shafts. Her wall in Béroud's order: Titian's Allegory, her, Correggio.
import * as THREE from 'three';
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {EffectComposer, N8AO, Vignette, Bloom, DepthOfField, HueSaturation, BrightnessContrast} from '@react-three/postprocessing';
import {InkPerson3D, Gate, Cam} from './Ink3D';
import {INK_MONA, MONA_POSES, CROWD} from './MonaCast';
import {EnvLight, LitWorld, RBox} from './materials4';
import {ToonCtx} from './toon3d';
import {tex, rng} from './BrazilSets';
import {Knee} from './ShortEngine';
import {ART, PaintingImg, std, darkWood, parquet, IRON} from './MonaSets';

Object.assign(ART, {
  castiglione: {src: 'mona/raphael-castiglione.jpg', aspect: 960 / 1194},
  entombment: {src: 'mona/titian-entombment.jpg', aspect: 960 / 597},
  francis: {src: 'mona/titian-francis-i.jpg', aspect: 960 / 1168},
  charles: {src: 'mona/vandyck-charles-i.jpg', aspect: 960 / 1234},
  philosopher: {src: 'mona/rembrandt-philosopher.jpg', aspect: 960 / 797},
  rocks: {src: 'mona/leonardo-virgin-rocks.jpg', aspect: 960 / 1522},
  anne: {src: 'mona/leonardo-saint-anne.jpg', aspect: 960 / 1287},
  michael: {src: 'mona/raphael-saint-michael.jpg', aspect: 850 / 994},
  erasmus: {src: 'mona/holbein-erasmus.jpg', aspect: 960 / 1271},
  rolin: {src: 'mona/vaneyck-rolin.jpg', aspect: 960 / 968},
  oldman: {src: 'mona/ghirlandaio-old-man.jpg', aspect: 960 / 1308},
  rubens: {src: 'mona/rubens-helene-children.jpg', aspect: 960 / 1289},
  emmaus: {src: 'mona/titian-emmaus.jpg', aspect: 960 / 650},
  monaPrint: {src: 'mona/mona-print.jpg', aspect: 640 / 954},
});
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

// ======================================================================================================
// textures
// ======================================================================================================
// carved gilt ornament (acanthus scrolls, beads): colour map with dark recesses and a matching bump map
const ornament = (bump) =>
  tex('ornament2' + bump, 256, 256, (c, w, h) => {
    const base = bump ? '#707070' : '#C29A44', hi = bump ? '#E8E8E8' : '#F0CE76', lo = bump ? '#202020' : '#5A3E16';
    c.fillStyle = base;
    c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 64) {
      // bead row
      for (let x = 4; x < w; x += 16) {
        c.fillStyle = lo;
        c.beginPath();
        c.arc(x + 1, y + 7, 6, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = hi;
        c.beginPath();
        c.arc(x, y + 6, 4.5, 0, Math.PI * 2);
        c.fill();
      }
      // acanthus leaves, alternating, with a dark vein
      for (let x = 0; x < w; x += 32) {
        c.save();
        c.translate(x + 16, y + 34);
        c.rotate(((x / 32) % 2 ? 1 : -1) * 0.5);
        c.fillStyle = hi;
        c.beginPath();
        c.ellipse(0, 0, 9, 17, 0, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = lo;
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(0, -14);
        c.quadraticCurveTo(3, 0, 0, 14);
        c.stroke();
        c.restore();
        c.fillStyle = lo;
        c.beginPath();
        c.ellipse(x, y + 34, 4, 12, 0, 0, Math.PI * 2);
        c.fill();
      }
      // egg-and-dart
      for (let x = 0; x < w; x += 21.33) {
        c.fillStyle = lo;
        c.beginPath();
        c.ellipse(x + 10, y + 57, 8, 6, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = hi;
        c.beginPath();
        c.ellipse(x + 10, y + 56, 6, 4.5, 0, 0, Math.PI * 2);
        c.fill();
      }
    }
    if (!bump) {
      const r = rng(103);
      for (let i = 0; i < 700; i++) {
        c.fillStyle = r() > 0.6 ? 'rgba(130,60,24,0.14)' : 'rgba(30,20,8,0.12)';
        c.fillRect(r() * w, r() * h, 2 + r() * 3, 2 + r() * 3);
      }
    }
  });
// dark red wall: mottled like Béroud's painting, a faint damask, darker near the floor, sun-faded where light falls
const wallRed = () =>
  tex('wallRed3', 512, 512, (c, w, h) => {
    const r = rng(111);
    c.fillStyle = '#5E3226';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 4000; i++) {
      const v = r();
      c.fillStyle = v > 0.5 ? `rgba(140,80,58,${0.04 + r() * 0.05})` : `rgba(30,12,8,${0.05 + r() * 0.06})`;
      const s = 4 + r() * 18, x = r() * w, y = r() * h, e = s * (0.4 + r()), a = r() * 3;
      for (const dx of [-w, 0, w])
        for (const dy of [-h, 0, h]) {
          c.beginPath();
          c.ellipse(x + dx, y + dy, s, e, a, 0, Math.PI * 2);
          c.fill();
        }
    }
    c.fillStyle = 'rgba(20,8,4,0.12)';
    for (let y = 0; y <= h; y += 128)
      for (let x = 0; x <= w; x += 128)
        [[x, y], [x + 64, y + 64]].forEach(([px, py]) => {
          c.save();
          c.translate(px, py);
          for (let k = 0; k < 4; k++) {
            c.rotate(Math.PI / 2);
            c.beginPath();
            c.ellipse(0, -22, 7, 20, 0, 0, Math.PI * 2);
            c.fill();
          }
          c.restore();
        });
  });
// painted cove: cream panels in gold frames with sky scenes (suggested, not copied), like the vault in the 1860s view
const covePaint = () =>
  tex('cove2', 1024, 256, (c, w, h) => {
    const r = rng(121);
    c.fillStyle = '#D8C49A';
    c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 256) {
      // gold frame band
      c.fillStyle = '#B8903C';
      c.fillRect(x + 8, 14, 240, h - 28);
      c.fillStyle = '#8A6A2A';
      c.fillRect(x + 18, 24, 220, h - 48);
      // painted sky panel with clouds and two drifting figures
      const g = c.createLinearGradient(0, 30, 0, h - 30);
      g.addColorStop(0, '#9AB4CC');
      g.addColorStop(1, '#E8D8B8');
      c.fillStyle = g;
      c.fillRect(x + 26, 32, 204, h - 64);
      for (let k = 0; k < 5; k++) {
        c.fillStyle = 'rgba(250,244,230,0.45)';
        c.beginPath();
        c.ellipse(x + 40 + r() * 170, 60 + r() * 130, 30 + r() * 30, 14 + r() * 10, 0, 0, Math.PI * 2);
        c.fill();
      }
      // gilded scrollwork in the corners of each panel
      c.strokeStyle = '#C9A24A';
      c.lineWidth = 5;
      [[x + 30, 36, 1, 1], [x + 226, 36, -1, 1], [x + 30, h - 36, 1, -1], [x + 226, h - 36, -1, -1]].forEach(([px, py, sx, sy]) => {
        c.beginPath();
        c.moveTo(px, py + sy * 40);
        c.quadraticCurveTo(px, py, px + sx * 40, py);
        c.stroke();
        c.beginPath();
        c.arc(px + sx * 14, py + sy * 14, 8, 0, Math.PI * 2);
        c.stroke();
      });
      // gilded cartouche between panels
      c.fillStyle = '#C9A24A';
      c.beginPath();
      c.ellipse(x + 2, h / 2, 18, 40, 0, 0, Math.PI * 2);
      c.fill();
    }
  });
const coffer = () =>
  tex('coffer', 256, 256, (c, w, h) => {
    c.fillStyle = '#C8B48A';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#B8903C';
    for (let k = 0; k <= w; k += 128) {
      c.fillRect(k - 8, 0, 16, h);
      c.fillRect(0, k - 8, w, 16);
    }
    c.fillStyle = '#E8DCC0';
    [[64, 64], [192, 64], [64, 192], [192, 192]].forEach(([x, y]) => {
      c.beginPath();
      c.arc(x, y, 26, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#C9A24A';
      c.beginPath();
      c.arc(x, y, 12, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#E8DCC0';
    });
  });
// soft light beam: bright core fading to the edges and towards the floor
const beamTex = () =>
  tex('beam', 64, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.5, 'rgba(255,255,255,1)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    const v = c.createLinearGradient(0, 0, 0, h);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(0.75, 'rgba(0,0,0,0.35)');
    v.addColorStop(1, 'rgba(0,0,0,1)');
    c.globalCompositeOperation = 'destination-out';
    c.fillStyle = v;
    c.fillRect(0, 0, w, h);
  });

// ======================================================================================================
// a deep, carved gilt frame: bevelled outer moulding, carved ornament band, a dark inner sight edge, corner shells
// ======================================================================================================
const GILT = {};
const giltMats = () => {
  if (!GILT.m) {
    const map = rep(ornament(false), 1, 1), bump = rep(ornament(true), 1, 1);
    map.anisotropy = bump.anisotropy = 16;
    bump.minFilter = THREE.LinearMipmapLinearFilter;
    GILT.m = keep(new THREE.MeshStandardMaterial({color: '#E2B85A', map, bumpMap: bump, bumpScale: 0.35, metalness: 0.7, roughness: 0.55}));
    GILT.lip = keep(new THREE.MeshStandardMaterial({color: '#3A2A14', metalness: 0.4, roughness: 0.6}));
    GILT.plain = keep(new THREE.MeshStandardMaterial({color: '#D4AA50', metalness: 0.9, roughness: 0.3}));
  }
  return GILT;
};
const ringGeo = (w, h, b, depth, bevel) => {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, -h / 2);
  s.lineTo(w / 2, -h / 2);
  s.lineTo(w / 2, h / 2);
  s.lineTo(-w / 2, h / 2);
  s.lineTo(-w / 2, -h / 2);
  const hole = new THREE.Path();
  hole.moveTo(-w / 2 + b, -h / 2 + b);
  hole.lineTo(-w / 2 + b, h / 2 - b);
  hole.lineTo(w / 2 - b, h / 2 - b);
  hole.lineTo(w / 2 - b, -h / 2 + b);
  hole.lineTo(-w / 2 + b, -h / 2 + b);
  s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, {depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 4});
  // world-size UVs: one ornament tile every 0.22 m
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 0.3, uv.getY(i) / 0.3);
  return g;
};
export const OrnateFrame = ({art, w, h: h0, b = 0.16, position, rotation, empty = false, label = true}) => {
  const G = giltMats();
  const h = art && !h0 ? (w - b * 2) / ART[art].aspect + b * 2 : h0;
  const outer = useMemo(() => ringGeo(w, h, b * 0.45, 0.05, 0.025), [w, h, b]);
  const carved = useMemo(() => ringGeo(w - b * 0.7, h - b * 0.7, b * 0.38, 0.05, 0.012), [w, h, b]);
  const sight = useMemo(() => ringGeo(w - b * 1.5, h - b * 1.5, b * 0.12, 0.03, 0.006), [w, h, b]);
  const iw = w - b * 2, ih = h - b * 2;
  return (
    <group position={position} rotation={rotation}>
      <mesh geometry={outer} material={G.m} castShadow />
      <mesh geometry={carved} material={G.m} position={[0, 0, 0.05]} />
      <mesh geometry={sight} material={G.plain} position={[0, 0, 0.035]} />
      {/* the dark recess between the frame and the canvas */}
      <mesh position={[0, 0, 0.012]}>
        <planeGeometry args={[iw + 0.04, ih + 0.04]} />
        <primitive object={G.lip} attach="material" />
      </mesh>
      {/* corner shells and a crest at top centre */}
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy], i) => (
        <mesh key={i} material={G.m} position={[sx * (w / 2 - b * 0.42), sy * (h / 2 - b * 0.42), 0.1]} scale={[b * 0.48, b * 0.48, b * 0.22]}>
          <sphereGeometry args={[1, 14, 10]} />
        </mesh>
      ))}
      {w > 1.2 && (
        <mesh material={G.m} position={[0, h / 2 - b * 0.2, 0.1]} scale={[b * 1.1, b * 0.55, b * 0.25]}>
          <sphereGeometry args={[1, 18, 12]} />
        </mesh>
      )}
      {!empty && art && <PaintingImg art={art} w={iw} h={ih} position={[0, 0, 0.018]} />}
      {/* the small brass name plate under the frame */}
      {label && (
        <mesh position={[0, -h / 2 - 0.09, 0.01]} material={G.plain}>
          <boxGeometry args={[Math.min(0.34, w * 0.25), 0.07, 0.012]} />
        </mesh>
      )}
    </group>
  );
};

// ======================================================================================================
// props
// ======================================================================================================
const VELVET = keep(new THREE.MeshStandardMaterial({color: '#7E2026', roughness: 0.92, sheen: 1}));
const BRASS = keep(new THREE.MeshStandardMaterial({color: '#C9A24A', metalness: 0.85, roughness: 0.3}));
// the round velvet seat in the middle of the room, buttoned, with a column back
const Ottoman = ({position}) => (
  <group position={position}>
    <mesh material={VELVET} position={[0, 0.24, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[1.25, 1.18, 0.42, 40]} />
    </mesh>
    <mesh material={VELVET} position={[0, 0.45, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[1.12, 0.1, 12, 48]} />
    </mesh>
    <mesh material={VELVET} position={[0, 0.85, 0]} castShadow>
      <cylinderGeometry args={[0.42, 0.62, 0.8, 32]} />
    </mesh>
    <mesh material={BRASS} position={[0, 1.27, 0]}>
      <cylinderGeometry args={[0.46, 0.42, 0.06, 32]} />
    </mesh>
    {Array.from({length: 18}).map((_, i) => {
      const a = (i / 18) * Math.PI * 2;
      return (
        <mesh key={i} material={BRASS} position={[Math.cos(a) * 0.53, 0.7, Math.sin(a) * 0.53]}>
          <sphereGeometry args={[0.022, 8, 6]} />
        </mesh>
      );
    })}
    <mesh material={BRASS} position={[0, 0.03, 0]}>
      <cylinderGeometry args={[1.2, 1.22, 0.06, 40]} />
    </mesh>
  </group>
);
// a brass post-and-rope barrier
const RopeBarrier = ({x0, x1, z}) => {
  const n = Math.round((x1 - x0) / 1.6);
  const posts = Array.from({length: n + 1}).map((_, i) => x0 + (i * (x1 - x0)) / n);
  return (
    <group>
      {posts.map((x) => (
        <group key={x} position={[x, 0, z]}>
          <mesh material={BRASS} position={[0, 0.02, 0]}>
            <cylinderGeometry args={[0.14, 0.16, 0.04, 20]} />
          </mesh>
          <mesh material={BRASS} position={[0, 0.48, 0]}>
            <cylinderGeometry args={[0.022, 0.03, 0.92, 12]} />
          </mesh>
          <mesh material={BRASS} position={[0, 0.96, 0]}>
            <sphereGeometry args={[0.045, 12, 10]} />
          </mesh>
        </group>
      ))}
      {posts.slice(1).map((x, i) => {
        const a = posts[i];
        const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(a, 0.9, z), new THREE.Vector3((a + x) / 2, 0.62, z), new THREE.Vector3(x, 0.9, z));
        return (
          <mesh key={'r' + i} material={VELVET}>
            <tubeGeometry args={[curve, 20, 0.018, 8, false]} />
          </mesh>
        );
      })}
    </group>
  );
};
// the copyist's easel with a half-finished copy and an open paint box on a stool
export const Easel = ({position, rotation}) => {
  const wood = useMemo(() => std({map: darkWood(), color: '#B08458', roughness: 0.6}), []);
  return (
    <group position={position} rotation={rotation}>
      {[[-0.32, 0.12], [0.32, 0.12]].map(([x, z], i) => (
        <mesh key={i} material={wood} position={[x, 0.9, z]} rotation={[-0.12, 0, x > 0 ? -0.08 : 0.08]} castShadow>
          <boxGeometry args={[0.04, 1.85, 0.04]} />
        </mesh>
      ))}
      <mesh material={wood} position={[0, 0.85, -0.25]} rotation={[0.3, 0, 0]}>
        <boxGeometry args={[0.04, 1.8, 0.04]} />
      </mesh>
      <mesh material={wood} position={[0, 0.78, 0.17]}>
        <boxGeometry args={[0.8, 0.04, 0.08]} />
      </mesh>
      {/* the canvas: a copy in progress (the underpainting) */}
      <group position={[0, 1.2, 0.2]} rotation={[-0.12, 0, 0]}>
        <mesh material={wood}>
          <boxGeometry args={[0.62, 0.84, 0.03]} />
        </mesh>
        <PaintingImg art="monaPrint" w={0.58} h={0.8} position={[0, 0, 0.017]} />
      </group>
      {/* stool with the open paint box */}
      <group position={[0.55, 0, 0.55]}>
        <mesh material={wood} position={[0, 0.5, 0]}>
          <cylinderGeometry args={[0.2, 0.2, 0.05, 20]} />
        </mesh>
        {[0, 2.1, 4.2].map((a) => (
          <mesh key={a} material={wood} position={[Math.cos(a) * 0.13, 0.25, Math.sin(a) * 0.13]}>
            <cylinderGeometry args={[0.018, 0.022, 0.5, 8]} />
          </mesh>
        ))}
        <mesh material={wood} position={[0, 0.56, 0]}>
          <boxGeometry args={[0.34, 0.06, 0.24]} />
        </mesh>
        {['#C8323A', '#2F64B5', '#E8C02A', '#3E8A4A', '#F2EEE6'].map((col, k) => (
          <mesh key={col} position={[-0.12 + k * 0.06, 0.6, 0.03]}>
            <sphereGeometry args={[0.018, 8, 6]} />
            <meshStandardMaterial color={col} roughness={0.4} />
          </mesh>
        ))}
      </group>
    </group>
  );
};
// light shafts from the skylight with dust in them
export const LightShafts = ({from, to, n = 5, spread = 2.4, width = 1.0, opacity = 0.09}) => {
  const t = useMemo(() => beamTex(), []);
  const mat = useMemo(() => keep(new THREE.MeshBasicMaterial({map: t, color: '#FFE2B0', transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false})), []);
  const beams = useMemo(() => {
    const r = rng(131);
    const d = new THREE.Vector3(...to).sub(new THREE.Vector3(...from));
    const L = d.length();
    d.normalize();
    const q0 = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), d);
    return Array.from({length: n}).map((_, i) => {
      const off = new THREE.Vector3((i / (n - 1) - 0.5) * spread, 0, (r() - 0.5) * spread * 0.6);
      const mid = new THREE.Vector3(...from).add(off).addScaledVector(d, L / 2);
      return {mid, q0, L, w: width * (0.6 + r() * 0.8), spin: r() * Math.PI};
    });
  }, []);
  const dot = useMemo(() => tex('dot', 32, 32, (c, w, h) => {
    const g = c.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  }), []);
  const dust = useMemo(() => {
    const r = rng(141);
    const pts = [];
    for (let i = 0; i < 500; i++) {
      const b = beams[Math.floor(r() * beams.length)];
      const s = (r() - 0.5) * b.L * 0.8;
      const d = new THREE.Vector3(0, -1, 0).applyQuaternion(b.q0);
      pts.push(b.mid.x + d.x * s + (r() - 0.5) * b.w, b.mid.y + d.y * s, b.mid.z + d.z * s + (r() - 0.5) * b.w);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);
  return (
    <group>
      {beams.map((b, i) => (
        <group key={i} position={b.mid} quaternion={b.q0}>
          {[0, Math.PI / 2].map((a) => (
            <mesh key={a} material={mat} rotation={[0, b.spin + a, 0]}>
              <planeGeometry args={[b.w, b.L]} />
            </mesh>
          ))}
        </group>
      ))}
      <points geometry={dust}>
        <pointsMaterial map={dot} color="#FFF0D0" size={0.012} transparent opacity={0.55} alphaTest={0.05} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} userData={{keep: true}} />
      </points>
    </group>
  );
};

// ======================================================================================================
// the room. x -7..7, back wall (her wall) at z = -1, doorway to the Grand Gallery in the left wall
// ======================================================================================================
const W = 14, H = 7, Z0 = -1, Z1 = 11, CH = 8.5;
export const SalonRoom = ({empty = false, paintbox = false}) => {
  const M = useMemo(
    () => ({
      wall: std({map: rep(wallRed(), 6, 3), roughness: 0.93}),
      wallS: std({map: rep(wallRed(), 5, 3), roughness: 0.93}),
      wain: std({map: rep(darkWood(), 3, 1), color: '#6A4A34', roughness: 0.5}),
      floor: std({map: rep(parquet(), 3.5, 3), color: '#B89878', roughness: 0.3}),
      cove: std({map: rep(covePaint(), 3, 1), roughness: 0.8}),
      coveS: std({map: rep(covePaint(), 2.6, 1), roughness: 0.8}),
      ceil: std({map: rep(coffer(), 6, 4), roughness: 0.8}),
      gold: keep(new THREE.MeshStandardMaterial({color: '#C9A24A', metalness: 0.8, roughness: 0.35})),
      sky: keep(new THREE.MeshBasicMaterial({color: new THREE.Color(1.55, 1.5, 1.35), toneMapped: false})),
      far: keep(new THREE.MeshBasicMaterial({color: new THREE.Color(1.25, 1.15, 0.95), toneMapped: false})),
    }),
    [],
  );
  const ghost = useMemo(
    () =>
      tex('ghost', 128, 160, (c, w, h) => {
        c.clearRect(0, 0, w, h);
        for (let k = 0; k < 14; k++) {
          const m = k * 1.6;
          c.fillStyle = `rgba(255,255,255,${0.05 + k * 0.011})`;
          c.beginPath();
          c.roundRect(m, m, w - 2 * m, h - 2 * m, 10);
          c.fill();
        }
      }),
    [],
  );
  const wainscot = (len) => (
    <group>
      <RBox size={[len, 1.0, 0.12]} radius={0.01} material={M.wain} position={[0, 0.5, 0.06]} />
      {Array.from({length: Math.floor(len / 1.3)}).map((_, i, arr) => (
        <RBox key={i} size={[1.0, 0.55, 0.03]} radius={0.01} material={M.wain} position={[-((arr.length - 1) * 1.3) / 2 + i * 1.3, 0.48, 0.13]} />
      ))}
      <RBox size={[len, 0.07, 0.2]} radius={0.02} material={M.gold} position={[0, 1.02, 0.1]} />
      <RBox size={[len, 0.12, 0.16]} radius={0.02} material={M.wain} position={[0, 0.06, 0.12]} />
    </group>
  );
  const cornice = (len) => (
    <group>
      <RBox size={[len, 0.22, 0.3]} radius={0.03} material={M.gold} position={[0, -0.11, 0.15]} />
      <RBox size={[len, 0.12, 0.42]} radius={0.03} material={M.gold} position={[0, 0.06, 0.21]} />
    </group>
  );
  const coveFace = (len, mat) => (
    <mesh material={mat} position={[0, 0.75, 0.75]} rotation={[Math.PI / 4, 0, 0]}>
      <planeGeometry args={[len, 2.12]} />
    </mesh>
  );
  // where the paintings hang (x along the wall, y centre, width)
  const back = [
    ['allegory', -1.95, 2.35, 1.95], ['correggio', 1.95, 2.35, 1.8],
    ['cana', 0, 5.15, 4.4], ['castiglione', -4.45, 2.3, 1.35], ['francis', -4.45, 4.75, 1.25],
    ['glove', 4.4, 2.3, 1.4], ['erasmus', 4.4, 4.75, 1.15], ['rubens', -6.05, 2.7, 1.2], ['oldman', 6.1, 2.6, 1.1],
  ];
  const left = [['charles', 1.5, 2.9, 1.7], ['michael', 1.5, 5.4, 1.3], ['philosopher', 8.6, 2.5, 1.7], ['anne', 8.6, 4.85, 1.35], ['rolin', 10.3, 2.4, 0.95]];
  const right = [['entombment', 3.2, 2.6, 3.2], ['emmaus', 3.2, 5.0, 3.0], ['rocks', 7.0, 3.2, 1.6], ['raphael', 9.0, 2.6, 1.1]];
  return (
    <group>
      {/* floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={M.floor} receiveShadow position={[0, 0, (Z0 + Z1) / 2]}>
        <planeGeometry args={[W, Z1 - Z0]} />
      </mesh>
      {/* back wall: her wall */}
      <group position={[0, 0, Z0]}>
        <mesh position={[0, H / 2, 0]} material={M.wall} receiveShadow>
          <planeGeometry args={[W, H]} />
        </mesh>
        {wainscot(W)}
        <group position={[0, H, 0]}>{cornice(W)}</group>
        <group position={[0, H, 0]}>{coveFace(W, M.cove)}</group>
        {back.map(([art, x, y, w]) => (
          <OrnateFrame key={art} art={art} w={w} position={[x, y, 0.01]} />
        ))}
        {/* her: on four iron hooks, slightly lower, in her deep frame; or the four empty hooks */}
        {[[-0.3, 1], [0.3, 1], [-0.3, -1], [0.3, -1]].map(([x, s], i) => (
          <group key={i} position={[x, 2.25 + s * 0.66, 0.02]}>
            <RBox size={[0.09, 0.12, 0.014]} radius={0.004} material={IRON} position={[0, 0, 0]} />
            {[-0.035, 0.035].map((sy) => (
              <mesh key={sy} material={BRASS} position={[0, sy, 0.009]}>
                <cylinderGeometry args={[0.008, 0.008, 0.006, 8]} />
              </mesh>
            ))}
            <mesh material={IRON} position={[0, 0, 0.06]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.017, 0.017, 0.11, 10]} />
            </mesh>
            <mesh material={IRON} position={[0, -s * 0.035, 0.115]}>
              <cylinderGeometry args={[0.016, 0.016, 0.08, 10]} />
            </mesh>
          </group>
        ))}
        {!empty && <OrnateFrame art="mona" w={1.02} h={1.3} b={0.17} position={[0, 2.25, 0.03]} />}
        {empty && (
          // the mark she left: wall paper less faded where her frame kept the light off, soft at the edges
          <mesh position={[0, 2.25, 0.004]}>
            <planeGeometry args={[1.1, 1.38]} />
            <meshStandardMaterial map={ghost} color="#A86A50" transparent opacity={0.5} roughness={0.9} depthWrite={false} userData={{keep: true}} />
          </mesh>
        )}
      </group>
      {/* left wall with the doorway into the Grand Gallery (z 3.9..6.1) */}
      <group position={[-W / 2, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        {/* in this group: local x runs along the wall towards -z... use local x = -(world z) */}
        {[[-(Z0 + 3.9) / 2 - 0.0, 3.9 - Z0], [-(6.1 + Z1) / 2, Z1 - 6.1]].map(([cx, len], i) => (
          <group key={i} position={[cx, 0, 0]}>
            <mesh position={[0, H / 2, 0]} material={M.wallS} receiveShadow>
              <planeGeometry args={[len, H]} />
            </mesh>
            {wainscot(len)}
          </group>
        ))}
        <mesh position={[-5, 5.6, 0]} material={M.wallS}>
          <planeGeometry args={[2.2, 2.8]} />
        </mesh>
        <group position={[0, H, 0]}>
          <group position={[-(Z0 + Z1) / 2, 0, 0]}>{cornice(Z1 - Z0)}</group>
          <group position={[-(Z0 + Z1) / 2, 0, 0]}>{coveFace(Z1 - Z0, M.coveS)}</group>
        </group>
        {/* the door surround: a gilded architrave and a pediment */}
        <group position={[-5, 0, 0.02]}>
          {[-1.25, 1.25].map((x) => (
            <RBox key={x} size={[0.3, 4.3, 0.18]} radius={0.03} material={M.gold} position={[x, 2.15, 0]} />
          ))}
          <RBox size={[2.9, 0.34, 0.24]} radius={0.03} material={M.gold} position={[0, 4.35, 0]} />
          <RBox size={[1.6, 0.5, 0.12]} radius={0.05} material={M.gold} position={[0, 4.8, 0]} />
        </group>
        {left.map(([art, z, y, w]) => (
          <OrnateFrame key={art} art={art} w={w} position={[-z, y, 0.01]} />
        ))}
      </group>
      {/* the Grand Gallery beyond the doorway: a long lit corridor of paintings, for depth */}
      <group position={[-W / 2, 0, 5]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} material={M.floor} position={[-9, 0.001, 0]}>
          <planeGeometry args={[18, 2.2]} />
        </mesh>
        {[-1.06, 1.06].map((z) => (
          <mesh key={z} position={[-9, 2.2, z]} rotation={[0, z < 0 ? 0 : Math.PI, 0]} material={M.wallS}>
            <planeGeometry args={[18, 4.4]} />
          </mesh>
        ))}
        <mesh position={[-9, 4.4, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.ceil}>
          <planeGeometry args={[18, 2.2]} />
        </mesh>
        <mesh position={[-17.9, 2.2, 0]} rotation={[0, Math.PI / 2, 0]} material={M.far}>
          <planeGeometry args={[2.2, 4.4]} />
        </mesh>
        {[-2.5, -5, -7.5, -10, -12.5, -15].map((x, k) =>
          [-1.08, 1.08].map((z) => (
            <OrnateFrame key={x + '' + z} art={['charles', 'rubens', 'oldman', 'francis', 'anne', 'castiglione'][(k + (z > 0 ? 3 : 0)) % 6]} w={0.9} position={[x, 2.1, z]} rotation={[0, z < 0 ? 0 : Math.PI, 0]} label={false} />
          )),
        )}
      </group>
      {/* right wall */}
      <group position={[W / 2, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <group position={[(Z0 + Z1) / 2, 0, 0]}>
          <mesh position={[0, H / 2, 0]} material={M.wallS} receiveShadow>
            <planeGeometry args={[Z1 - Z0, H]} />
          </mesh>
          {wainscot(Z1 - Z0)}
          <group position={[0, H, 0]}>{cornice(Z1 - Z0)}</group>
          <group position={[0, H, 0]}>{coveFace(Z1 - Z0, M.coveS)}</group>
        </group>
        {right.map(([art, z, y, w]) => (
          <OrnateFrame key={art} art={art} w={w} position={[z, y, 0.01]} />
        ))}
      </group>
      {/* front wall (behind the wide camera) so reflections and bounce are right */}
      <group position={[0, 0, Z1]} rotation={[0, Math.PI, 0]}>
        <mesh position={[0, H / 2, 0]} material={M.wall}>
          <planeGeometry args={[W, H]} />
        </mesh>
        <group position={[0, H, 0]}>{coveFace(W, M.cove)}</group>
      </group>
      {/* the ceiling: coffered, with a big skylight in the middle, its iron glazing bars and the bright glass above */}
      {[
        [0, Z0 + 1.5 + 1.75, W - 3, 3.5],
        [0, Z1 - 1.5 - 1.75, W - 3, 3.5],
        [-(W - 3) / 2 + 1, 5, 2, 2.0],
        [(W - 3) / 2 - 1, 5, 2, 2.0],
      ].map(([x, z, w, d], i) => (
        <mesh key={i} position={[x, CH, z]} rotation={[Math.PI / 2, 0, 0]} material={M.ceil}>
          <planeGeometry args={[w, d]} />
        </mesh>
      ))}
      <mesh position={[0, CH + 0.5, 5]} rotation={[Math.PI / 2, 0, 0]} material={M.sky}>
        <planeGeometry args={[7.5, 2.4]} />
      </mesh>
      {Array.from({length: 9}).map((_, i) => (
        <RBox key={'gx' + i} size={[0.05, 0.08, 2.0]} radius={0.005} material={IRON} position={[-3.5 + i * 0.875, CH + 0.1, 5]} />
      ))}
      {[4.3, 5, 5.7].map((z) => (
        <RBox key={'gz' + z} size={[7.0, 0.08, 0.05]} radius={0.005} material={IRON} position={[0, CH + 0.1, z]} />
      ))}
      <RBox size={[7.4, 0.2, 0.25]} radius={0.03} material={M.gold} position={[0, CH - 0.05, 3.95]} />
      <RBox size={[7.4, 0.2, 0.25]} radius={0.03} material={M.gold} position={[0, CH - 0.05, 6.05]} />
      {/* the artist's open paint box on the wainscot ledge, as in Béroud's own painting of this wall */}
      {paintbox && (
        <group position={[1.0, 1.06, Z0 + 0.2]} rotation={[0, -0.25, 0]}>
          <RBox size={[0.42, 0.07, 0.3]} radius={0.01} material={M.wain} position={[0, 0.035, 0]} />
          <group position={[0, 0.07, -0.15]} rotation={[-1.9, 0, 0]}>
            <RBox size={[0.42, 0.02, 0.3]} radius={0.008} material={M.wain} position={[0, 0, 0.15]} />
            <mesh position={[0, 0.012, 0.15]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.36, 0.25]} />
              <meshStandardMaterial color="#D8C8A8" roughness={0.9} />
            </mesh>
          </group>
          {['#C8323A', '#2F64B5', '#E8C02A', '#3E8A4A', '#F2EEE6', '#7A4A2A'].map((col, k) => (
            <mesh key={col} position={[-0.15 + k * 0.06, 0.085, 0.06]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.012, 0.012, 0.07, 8]} />
              <meshStandardMaterial color={col} roughness={0.4} />
            </mesh>
          ))}
          {[0, 1, 2].map((k) => (
            <mesh key={'b' + k} material={M.wain} position={[-0.05 + k * 0.05, 0.08, -0.06]} rotation={[0, 0.2 * k, Math.PI / 2]}>
              <cylinderGeometry args={[0.006, 0.006, 0.36, 6]} />
            </mesh>
          ))}
        </group>
      )}
      {/* furniture */}
      <Ottoman position={[0.5, 0, 5.2]} />
      <RopeBarrier x0={-3.2} x1={3.2} z={Z0 + 0.75} />
      <LightShafts from={[0.5, CH + 0.4, 5]} to={[-1.2, 0, 1.6]} n={6} spread={5.5} width={1.1} opacity={0.07} />
    </group>
  );
};

// ======================================================================================================
// approval stills
// ======================================================================================================
const P = (spec, p, pose = {}, rot = 0) => <InkPerson3D key={p.join()} spec={spec} pose={{expr: 'neutral', armL: [12, 6], armR: [12, 6], ...pose}} position={p} rotY={rot} />;
const VIEWS = {
  // the room: a low wide from the corner, her wall and the doorway, the vault and the skylight, visitors, the copyist
  wide: {cam: {pos: [5.6, 1.35, 9.6], tgt: [-1.8, 3.1, -0.2], fov: 58}, dof: null},
  // her wall in Béroud's order, as the artist sees it: the Allegory, her, the Correggio; the paint box in the foreground
  wall: {cam: {pos: [0.7, 1.45, 3.4], tgt: [-0.05, 2.1, Z0], fov: 46}, dof: {focus: 4.3, range: 1.4, bokeh: 3}},
  // Tuesday morning: four hooks; the artist stares, the guard comes
  empty: {cam: {pos: [0.2, 1.45, 4.9], tgt: [0, 1.95, Z0], fov: 46}, dof: {focus: 4.2, range: 1.6, bokeh: 2.5}},
  // insert: the four empty hooks, close, the room soft behind
  hooks: {cam: {pos: [0.45, 2.2, 0.85], tgt: [0, 2.25, Z0], fov: 52}, dof: {focus: 1.9, range: 0.5, bokeh: 4}},
};
const Focus = ({dof}) => {
  if (!dof) return null;
  return <DepthOfField worldFocusDistance={dof.focus} worldFocusRange={dof.range} bokehScale={dof.bokeh} />;
};
export const MonaSalon = ({view = 'wide'}) => {
  const V = VIEWS[view];
  const empty = view === 'empty' || view === 'hooks';
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ThreeCanvas width={1920} height={1080} shadows gl={{antialias: true, preserveDrawingBuffer: true, toneMappingExposure: 1.05}} dpr={1.5}>
        <Gate />
        <Cam {...V.cam} />
        <EnvLight intensity={0.45} />
        <hemisphereLight args={['#FFF2DC', '#4A2A1E', 0.75]} />
        {/* sun through the skylight, warm, from high up: it lights her wall and makes the shafts */}
        <directionalLight position={[3.5, 22, 13]} target-position={[-1.2, 0, 1.6]} intensity={3.0} color="#FFE6BC" castShadow
          shadow-mapSize={[4096, 4096]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} shadow-camera-far={60} shadow-bias={-0.0003} />
        {/* skylight fill: soft top light across the room */}
        {[[-2.5, 3.6], [2.5, 3.6], [-2.5, 6.4], [2.5, 6.4]].map(([x, z]) => (
          <pointLight key={x + '' + z} position={[x, CH - 0.6, z]} color="#FFE9C8" intensity={14} distance={16} decay={1.6} />
        ))}
        {/* a warm wash on the lower walls so the paintings read */}
        <pointLight position={[0, 3.2, 3]} color="#FFDAB0" intensity={8} distance={10} decay={1.5} />
        <ToonCtx.Provider value={false}>
          <LitWorld wear={false}>
            <SalonRoom empty={empty} paintbox={view === 'wall' || view === 'empty' || view === 'hooks'} />
            {view === 'wide' && <Easel position={[1.75, 0, 1.15]} rotation={[0, Math.PI + 0.35, 0]} />}
            {view === 'empty' && <Easel position={[2.6, 0, 1.6]} rotation={[0, -0.55, 0]} />}
          </LitWorld>
        </ToonCtx.Provider>
        {view === 'wide' && [
          P(CROWD[2], [-0.9, 0, 0.6], {look: [0, 0.4]}, Math.PI + 0.15),
          P(CROWD[1], [-2.3, 0, 0.9], {}, Math.PI - 0.2),
          P(CROWD[4], [-4.3, 0, 1.4], {expr: 'happy'}, Math.PI - 0.5),
          P(CROWD[0], [-5.6, 0, 3.6], {}, -1.2),
          P(INK_MONA.guard, [-5.9, 0, 6.6], MONA_POSES.guard, 1.25),
          P(INK_MONA.artist, [2.3, 0, 1.75], {expr: 'happy', armR: [40, -80]}, Math.PI + 0.45),
          P(CROWD[7], [1.45, 0, 5.95], {sit: 0.47, armL: [14, 30], armR: [14, 30], reachL: 0.12, reachR: 0.12}, 0.9),
        ]}
        {view === 'empty' && [
          P(INK_MONA.artist, [0.95, 0, 1.0], {...MONA_POSES.artist, look: [-0.4, 0.2]}, -0.45),
          P(INK_MONA.guard, [-1.15, 0, 1.5], {...MONA_POSES.guard, expr: 'worried', armL: [60, -40], armR: [60, -40]}, 0.55),
        ]}
        <EffectComposer multisampling={0}>
          <N8AO aoRadius={0.7} intensity={2.2} distanceFalloff={0.6} halfRes quality="high" color="#24140E" />
          <Focus dof={V.dof} />
          <Bloom intensity={0.45} luminanceThreshold={0.88} mipmapBlur />
          <Knee />
          {/* grade: pull the red-gold glow back towards the references' muted palette (saturation 20-25) */}
          <HueSaturation saturation={-0.3} />
          <BrightnessContrast brightness={0.02} contrast={0.04} />
          <Vignette offset={0.32} darkness={0.42} />
        </EffectComposer>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
