// @ts-nocheck
// Episode 6 sets B, C and D (approval stills), built to hidden-hands-world-design + asset-design and the set A lessons:
//   B  the police car pulled up at the work site (in the set A valley), the two officers walking over
//   C  the railway office: desk, phone, file stacks, a wall map of the lines, "DUBEN 2012" calendar, filing cabinet,
//      a window onto a station; the inspector on the phone
//   D  the scrapyard: rusty scrap piles (with the bridge's own spray-marked beams on top), a weighbridge reading
//      "10 040 kg", a hand-painted "VÝKUP KOVŮ" sign, a magnet crane, skips, a chain-link fence; the foreman with cash
// Metres inside <group scale={S}>; the drawn people stand in world units (x * S), height 4.8 = 2 m.
import * as THREE from 'three';
import React, {useMemo, useRef, useLayoutEffect} from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {EffectComposer, Bloom, N8AO, Vignette, HueSaturation, BrightnessContrast, DepthOfField} from '@react-three/postprocessing';
import {ToonCtx} from './toon3d';
import {tex, rng, signTex} from './BrazilSets';
import {EnvLight, LitWorld, RBox} from './materials4';
import {Knee} from './ShortEngine';
import {INK_BRIDGE} from './InkCast';
import {InkPerson3D, faceTo} from './Ink3D';
import {S, BridgeValley, Gate, Expo, Sky, SceneFog, grassTex, dirtTex, woodTex, steelMat, sprayTex, mudTex, Flatbed, hT} from './BridgeSet';
import {PineForest, BirchForest, Rocks, GrassTufts, Shrubs, Ballast} from './ValleyKit';
import {PoliceCar} from './PoliceCar';

const Cam = ({pos, tgt, fov}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    camera.position.set(...pos.map((v) => v * S));
    camera.fov = fov;
    camera.near = 0.2;
    camera.far = 1400;
    camera.lookAt(...tgt.map((v) => v * S));
    camera.updateProjectionMatrix();
  });
  return null;
};
const keep = (m) => {
  m.userData.keep = true;
  return m;
};

// ======================================================================================================
// C. THE RAILWAY OFFICE
// ======================================================================================================
const wallTex = () =>
  tex('officeWall', 512, 512, (c, w, h) => {
    const r = rng(101);
    // cream upper wall, dark green gloss-paint dado below 1.1 m (wall is 3 m tall: dado = lower 37%)
    c.fillStyle = '#E6DCC2';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 30; i++) {
      const x = r() * w, y = r() * h * 0.6, rad = 20 + r() * 60;
      const g = c.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, 'rgba(170,150,110,0.18)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g;
      c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    const d = h * 0.63;
    c.fillStyle = '#3E5E4C';
    c.fillRect(0, d, w, h - d);
    c.fillStyle = 'rgba(255,255,255,0.08)';
    c.fillRect(0, d + 6, w, 8);
    c.fillStyle = '#2A3E32';
    c.fillRect(0, d - 6, w, 8);
    for (let i = 0; i < 40; i++) {
      c.fillStyle = 'rgba(20,30,24,0.25)';
      c.fillRect(r() * w, d + r() * (h - d), 2 + r() * 10, 1 + r() * 2);
    }
    // skirting
    c.fillStyle = '#5A4232';
    c.fillRect(0, h - 14, w, 14);
  });
const floorTex = () =>
  tex('officeFloor', 512, 512, (c, w, h) => {
    const r = rng(102);
    const n = 8, s = w / n;
    for (let i = 0; i < n; i++)
      for (let k = 0; k < n; k++) {
        const v = (i + k) % 2 ? 176 : 142;
        const j = r() * 10;
        c.fillStyle = `rgb(${v + j},${v - 8 + j},${v - 22 + j})`;
        c.fillRect(i * s, k * s, s, s);
      }
    c.strokeStyle = 'rgba(60,50,40,0.25)';
    c.lineWidth = 2;
    for (let i = 0; i <= n; i++) {
      c.beginPath();
      c.moveTo(i * s, 0);
      c.lineTo(i * s, h);
      c.moveTo(0, i * s);
      c.lineTo(w, i * s);
      c.stroke();
    }
    for (let i = 0; i < 25; i++) {
      c.fillStyle = 'rgba(80,60,40,0.12)';
      c.beginPath();
      c.ellipse(r() * w, r() * h, 20 + r() * 50, 8 + r() * 20, r() * 3, 0, Math.PI * 2);
      c.fill();
    }
  });
// the view out of the window: a small country station
const stationTex = () =>
  tex('stationView', 1024, 640, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#6E9ACB');
    g.addColorStop(0.55, '#BFD2E2');
    g.addColorStop(0.56, '#7E9A5A');
    g.addColorStop(1, '#6A7E4A');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    // far trees
    c.fillStyle = '#4E6E48';
    for (let x = 0; x < w; x += 22) {
      const th = 40 + ((x * 37) % 50);
      c.beginPath();
      c.moveTo(x, h * 0.56);
      c.lineTo(x + 11, h * 0.56 - th);
      c.lineTo(x + 22, h * 0.56);
      c.fill();
    }
    // station building: cream walls, red tiled roof, a sign
    c.fillStyle = '#E8DCC0';
    c.fillRect(w * 0.08, h * 0.32, w * 0.36, h * 0.28);
    c.fillStyle = '#9A3A2A';
    c.beginPath();
    c.moveTo(w * 0.05, h * 0.33);
    c.lineTo(w * 0.26, h * 0.18);
    c.lineTo(w * 0.47, h * 0.33);
    c.fill();
    c.fillStyle = '#3A4A5A';
    for (let i = 0; i < 4; i++) c.fillRect(w * (0.11 + i * 0.085), h * 0.4, w * 0.04, h * 0.1);
    c.fillStyle = '#F4F1E8';
    c.fillRect(w * 0.17, h * 0.34, w * 0.18, h * 0.04);
    c.fillStyle = '#1F4E9A';
    c.font = 'bold 22px Arial';
    c.textAlign = 'center';
    c.fillText('DOLNÍ LOKVICE', w * 0.26, h * 0.372);
    // platform and rails
    c.fillStyle = '#9A958A';
    c.fillRect(0, h * 0.6, w, h * 0.07);
    c.fillStyle = '#5A4A3E';
    c.fillRect(0, h * 0.72, w, h * 0.03);
    c.fillStyle = '#8A8478';
    c.fillRect(0, h * 0.73, w, 4);
    c.fillRect(0, h * 0.745, w, 4);
    // a red-and-cream rail car at the platform
    c.fillStyle = '#B8302A';
    c.fillRect(w * 0.5, h * 0.42, w * 0.46, h * 0.26);
    c.fillStyle = '#EDE4CC';
    c.fillRect(w * 0.5, h * 0.42, w * 0.46, h * 0.1);
    c.fillStyle = '#2E3A46';
    for (let i = 0; i < 6; i++) c.fillRect(w * (0.53 + i * 0.07), h * 0.44, w * 0.045, h * 0.065);
    c.fillStyle = '#2A2A2E';
    c.fillRect(w * 0.5, h * 0.68, w * 0.46, h * 0.03);
  });
// wall map of the region's lines, with our dead branch line and the bridge marked
const mapTex = () =>
  tex('railMap', 1024, 640, (c, w, h) => {
    const r = rng(104);
    c.fillStyle = '#EFE8D2';
    c.fillRect(0, 0, w, h);
    // rivers and woods
    c.fillStyle = 'rgba(120,160,90,0.25)';
    for (let i = 0; i < 14; i++) {
      c.beginPath();
      c.ellipse(r() * w, r() * h, 40 + r() * 90, 20 + r() * 50, r() * 3, 0, Math.PI * 2);
      c.fill();
    }
    c.strokeStyle = '#6A9AC8';
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(w * 0.55, 0);
    c.bezierCurveTo(w * 0.45, h * 0.3, w * 0.62, h * 0.6, w * 0.5, h);
    c.stroke();
    // main lines (black-white dashes) and the dead branch (grey, dotted)
    const railLine = (pts, dead = false) => {
      c.lineCap = 'round';
      c.strokeStyle = dead ? '#8A8478' : '#1A1A1A';
      c.lineWidth = dead ? 6 : 10;
      c.setLineDash(dead ? [4, 10] : []);
      c.beginPath();
      pts.forEach(([x, y], i) => (i ? c.lineTo(x * w, y * h) : c.moveTo(x * w, y * h)));
      c.stroke();
      if (!dead) {
        c.strokeStyle = '#F4F1E8';
        c.lineWidth = 4;
        c.setLineDash([18, 18]);
        c.stroke();
      }
      c.setLineDash([]);
    };
    railLine([[0.02, 0.2], [0.3, 0.3], [0.55, 0.28], [0.98, 0.15]]);
    railLine([[0.1, 0.95], [0.3, 0.3]]);
    railLine([[0.55, 0.28], [0.7, 0.55], [0.95, 0.9]]);
    railLine([[0.3, 0.3], [0.42, 0.62], [0.62, 0.7], [0.85, 0.66]], true);
    // stations
    const st = [[0.3, 0.3, 'Kamenec'], [0.55, 0.28, 'Lokvice'], [0.7, 0.55, 'Brod'], [0.42, 0.62, 'Horní Ves'], [0.85, 0.66, 'Dolany']];
    c.font = 'bold 24px Arial';
    st.forEach(([x, y, n]) => {
      c.fillStyle = '#F4F1E8';
      c.beginPath();
      c.arc(x * w, y * h, 11, 0, 6.3);
      c.fill();
      c.strokeStyle = '#1A1A1A';
      c.lineWidth = 4;
      c.stroke();
      c.fillStyle = '#1A1A1A';
      c.fillText(n, x * w + 16, y * h - 12);
    });
    // the bridge on the dead line: a red pin
    c.fillStyle = '#C8323A';
    c.beginPath();
    c.arc(w * 0.535, h * 0.675, 14, 0, 6.3);
    c.fill();
    c.strokeStyle = '#1A1A1A';
    c.lineWidth = 3;
    c.stroke();
    c.strokeStyle = '#5A4232';
    c.lineWidth = 14;
    c.strokeRect(0, 0, w, h);
  });
const calendarTex = () =>
  tex('calDuben', 512, 768, (c, w, h) => {
    c.fillStyle = '#F6F2E6';
    c.fillRect(0, 0, w, h);
    // picture: an old steam engine on a hill line (our drawing)
    c.fillStyle = '#8DB2D8';
    c.fillRect(20, 20, w - 40, 300);
    c.fillStyle = '#6E8E45';
    c.fillRect(20, 230, w - 40, 90);
    c.fillStyle = '#1A1A1A';
    c.fillRect(110, 170, 220, 70);
    c.fillRect(300, 130, 60, 110);
    c.fillRect(140, 120, 30, 50);
    c.fillStyle = '#C8323A';
    c.fillRect(110, 236, 250, 10);
    c.fillStyle = '#2A2A2E';
    [150, 220, 290].forEach((x) => {
      c.beginPath();
      c.arc(x, 260, 26, 0, 6.3);
      c.fill();
    });
    c.fillStyle = 'rgba(240,240,240,0.8)';
    c.beginPath();
    c.ellipse(170, 95, 40, 22, 0, 0, 6.3);
    c.fill();
    // month
    c.fillStyle = '#C8323A';
    c.font = '900 64px Arial';
    c.textAlign = 'center';
    c.fillText('DUBEN 2012', w / 2, 400);
    c.fillStyle = '#1A1A1A';
    c.font = 'bold 30px Arial';
    const days = ['Po', 'Út', 'St', 'Čt', 'Pá', 'So', 'Ne'];
    days.forEach((d, i) => c.fillText(d, 50 + i * 68, 450));
    c.font = '28px Arial';
    for (let d = 1; d <= 30; d++) {
      const col = (d + 5) % 7, row = Math.floor((d + 5) / 7);
      c.fillStyle = col >= 5 ? '#C8323A' : '#1A1A1A';
      c.fillText(String(d), 50 + col * 68, 500 + row * 50);
      if (d < 17) {
        c.strokeStyle = 'rgba(40,40,140,0.7)';
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(30 + col * 68, 480 + row * 50);
        c.lineTo(70 + col * 68, 505 + row * 50);
        c.stroke();
      }
    }
  });
const clockTex = () =>
  tex('officeClock', 256, 256, (c, w, h) => {
    c.fillStyle = '#F6F4EE';
    c.beginPath();
    c.arc(128, 128, 120, 0, 6.3);
    c.fill();
    c.strokeStyle = '#1A1A1A';
    c.lineWidth = 6;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.283;
      c.beginPath();
      c.moveTo(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96);
      c.lineTo(128 + Math.sin(a) * 110, 128 - Math.cos(a) * 110);
      c.stroke();
    }
    c.lineWidth = 8;
    c.beginPath();
    c.moveTo(128, 128);
    c.lineTo(128 + 50, 128 - 30);
    c.moveTo(128, 128);
    c.lineTo(128 - 10, 128 - 85);
    c.stroke();
  });
const Folder = ({p, rot = 0, color, h = 0.04}) => (
  <group position={p} rotation={[0, rot, 0]}>
    <mesh castShadow receiveShadow>
      <boxGeometry args={[0.32, h, 0.24]} />
      <meshStandardMaterial color={color} roughness={0.8} />
    </mesh>
    <mesh position={[0.005, h * 0.1, 0]}>
      <boxGeometry args={[0.31, h * 0.7, 0.236]} />
      <meshStandardMaterial color="#F2EEE2" roughness={0.9} />
    </mesh>
  </group>
);
const FileStack = ({p, n = 8, seed = 1}) => {
  const r = rng(seed);
  const cols = ['#C8B48A', '#8A6E4A', '#2F64B5', '#B8302A', '#D8C8A0', '#5A7A4A'];
  let y = 0;
  return (
    <group position={p}>
      {Array.from({length: n}).map((_, i) => {
        const h = 0.025 + r() * 0.035;
        const el = <Folder key={i} p={[(r() - 0.5) * 0.04, y + h / 2, (r() - 0.5) * 0.03]} rot={(r() - 0.5) * 0.2} color={cols[Math.floor(r() * cols.length)]} h={h} />;
        y += h;
        return el;
      })}
    </group>
  );
};
const DeskPhone = ({p, rot = 0, offHook = true}) => {
  const body = useMemo(() => new THREE.MeshPhysicalMaterial({color: '#D8D0BC', roughness: 0.45, clearcoat: 0.4}), []);
  return (
    <group position={p} rotation={[0, rot, 0]}>
      <RBox size={[0.22, 0.07, 0.2]} radius={0.03} material={body} position={[0, 0.035, 0]} />
      <RBox size={[0.12, 0.02, 0.1]} radius={0.01} material={new THREE.MeshStandardMaterial({color: '#3A3A40'})} position={[0.02, 0.075, 0.02]} />
      {!offHook && <RBox size={[0.24, 0.05, 0.06]} radius={0.025} material={body} position={[0, 0.1, -0.06]} />}
    </group>
  );
};
const Lamp = ({p}) => (
  <group position={p}>
    <mesh position={[0, 0.01, 0]}>
      <cylinderGeometry args={[0.08, 0.09, 0.02, 20]} />
      <meshStandardMaterial color="#B88A3A" metalness={0.8} roughness={0.3} />
    </mesh>
    <mesh position={[0, 0.2, 0]}>
      <cylinderGeometry args={[0.01, 0.01, 0.38, 8]} />
      <meshStandardMaterial color="#B88A3A" metalness={0.8} roughness={0.3} />
    </mesh>
    <mesh position={[0, 0.4, 0.04]} rotation={[0.3, 0, 0]}>
      <cylinderGeometry args={[0.06, 0.14, 0.12, 24, 1, true]} />
      <meshStandardMaterial color="#2F6A4A" roughness={0.3} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, 0.37, 0.05]}>
      <sphereGeometry args={[0.035, 12, 10]} />
      <meshBasicMaterial color={new THREE.Color(3, 2.6, 1.8)} toneMapped={false} />
    </mesh>
    <pointLight position={[0, 0.33, 0.1]} color="#FFD8A0" intensity={3} distance={4 * S} decay={2} />
  </group>
);
export const RailOffice = () => {
  const M = useMemo(
    () => ({
      wall: keep(new THREE.MeshStandardMaterial({map: wallTex(), roughness: 0.85})),
      floor: keep(new THREE.MeshStandardMaterial({map: floorTex(), roughness: 0.55})),
      ceil: keep(new THREE.MeshStandardMaterial({color: '#EDE8DC', roughness: 0.9})),
      wood: keep(new THREE.MeshStandardMaterial({map: woodTex([2, 1]), color: '#C89A6A', roughness: 0.6})),
      frame: keep(new THREE.MeshStandardMaterial({color: '#F2EEE4', roughness: 0.5})),
      metal: keep(new THREE.MeshStandardMaterial({color: '#8A9298', metalness: 0.5, roughness: 0.45})),
      dark: keep(new THREE.MeshStandardMaterial({color: '#2A2A2E', roughness: 0.6})),
    }),
    [],
  );
  // window opening in the back wall: x 0.9..2.3, y 1.0..2.3
  const WX0 = 0.9, WX1 = 2.3, WY0 = 1.0, WY1 = 2.3, BZ = -2.5;
  return (
    <group>
      {/* floor, ceiling */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.25]} material={M.floor} receiveShadow>
        <planeGeometry args={[6.4, 5.6]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3, 0.25]} material={M.ceil}>
        <planeGeometry args={[6.4, 5.6]} />
      </mesh>
      {/* back wall built around the window */}
      {[
        [(-3.2 + WX0) / 2, 1.5, WX0 + 3.2, 3],
        [(WX1 + 3.2) / 2, 1.5, 3.2 - WX1, 3],
        [(WX0 + WX1) / 2, WY0 / 2, WX1 - WX0, WY0],
        [(WX0 + WX1) / 2, (WY1 + 3) / 2, WX1 - WX0, 3 - WY1],
      ].map(([x, y, w, h], i) => (
        <mesh key={i} position={[x, y, BZ]} receiveShadow castShadow>
          <boxGeometry args={[w, h, 0.2]} />
          <meshStandardMaterial
            map={(() => {
              const t = wallTex().clone();
              t.wrapS = t.wrapT = THREE.RepeatWrapping;
              t.repeat.set(w / 3, h / 3);
              t.offset.set((x - w / 2) / 3, (y - h / 2) / 3);
              t.needsUpdate = true;
              return t;
            })()}
            roughness={0.85}
          />
        </mesh>
      ))}
      {/* side walls */}
      {[-3.2, 3.2].map((x) => (
        <mesh key={x} position={[x, 1.5, 0.25]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]} receiveShadow>
          <planeGeometry args={[5.6, 3]} />
          <meshStandardMaterial
            map={(() => {
              const t = wallTex().clone();
              t.wrapS = t.wrapT = THREE.RepeatWrapping;
              t.repeat.set(5.6 / 3, 1);
              t.needsUpdate = true;
              return t;
            })()}
            roughness={0.85}
          />
        </mesh>
      ))}
      {/* window: frame, sill, cross bars, glass, the station outside */}
      <group position={[(WX0 + WX1) / 2, (WY0 + WY1) / 2, BZ]}>
        {[
          [0, (WY1 - WY0) / 2, WX1 - WX0 + 0.12, 0.08],
          [0, -(WY1 - WY0) / 2, WX1 - WX0 + 0.12, 0.08],
          [-(WX1 - WX0) / 2, 0, 0.08, WY1 - WY0],
          [(WX1 - WX0) / 2, 0, 0.08, WY1 - WY0],
          [0, 0, 0.05, WY1 - WY0],
          [0, 0.15, WX1 - WX0, 0.05],
        ].map(([x, y, w, h], i) => (
          <mesh key={i} position={[x, y, 0.06]} material={M.frame} castShadow>
            <boxGeometry args={[w, h, 0.1]} />
          </mesh>
        ))}
        <RBox size={[WX1 - WX0 + 0.3, 0.05, 0.3]} radius={0.015} material={M.frame} position={[0, -(WY1 - WY0) / 2 - 0.04, 0.14]} />
        <mesh position={[0, 0, -0.02]}>
          <planeGeometry args={[WX1 - WX0, WY1 - WY0]} />
          <meshPhysicalMaterial color="#DDE8F0" transparent opacity={0.12} roughness={0.05} />
        </mesh>
      </group>
      <mesh position={[1.6, 1.4, -9]}>
        <planeGeometry args={[11, 6.9]} />
        <meshBasicMaterial map={stationTex()} toneMapped={false} color="#E8EEF2" />
      </mesh>
      {/* wall map, calendar, clock */}
      <group position={[-1.55, 1.85, BZ + 0.11]}>
        <mesh>
          <planeGeometry args={[2.4, 1.5]} />
          <meshStandardMaterial map={mapTex()} roughness={0.7} />
        </mesh>
      </group>
      <mesh position={[0.55, 1.6, BZ + 0.11]}>
        <planeGeometry args={[0.5, 0.75]} />
        <meshStandardMaterial map={calendarTex()} roughness={0.8} />
      </mesh>
      <mesh position={[0.2, 2.55, BZ + 0.13]}>
        <circleGeometry args={[0.18, 32]} />
        <meshStandardMaterial map={clockTex()} roughness={0.5} />
      </mesh>
      <mesh position={[0.2, 2.55, BZ + 0.11]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.2, 0.2, 0.03, 32]} />
        <meshStandardMaterial color="#2A2A2E" />
      </mesh>
      {/* filing cabinet under the calendar */}
      <group position={[2.65, 0, BZ + 0.45]}>
        <RBox size={[0.5, 1.3, 0.62]} radius={0.02} material={M.metal} position={[0, 0.65, 0]} />
        {[0.25, 0.55, 0.85, 1.15].map((y) => (
          <group key={y}>
            <RBox size={[0.46, 0.27, 0.02]} radius={0.01} material={M.metal} position={[0, y, 0.31]} />
            <RBox size={[0.14, 0.025, 0.03]} radius={0.01} material={M.dark} position={[0, y + 0.06, 0.33]} />
            <mesh position={[0, y + 0.1, 0.322]}>
              <planeGeometry args={[0.1, 0.04]} />
              <meshStandardMaterial color="#F2EEE2" />
            </mesh>
          </group>
        ))}
        <FileStack p={[0, 1.3, 0]} n={6} seed={5} />
      </group>
      {/* the desk: wooden top, drawer pedestal, modesty panel */}
      <group position={[-0.3, 0, -0.7]}>
        <RBox size={[1.7, 0.05, 0.85]} radius={0.015} material={M.wood} position={[0, 0.76, 0]} />
        <RBox size={[0.5, 0.73, 0.8]} radius={0.01} material={M.wood} position={[0.55, 0.365, 0]} />
        {[0.15, 0.38, 0.6].map((y) => (
          <group key={y}>
            <RBox size={[0.46, 0.2, 0.02]} radius={0.008} material={M.wood} position={[0.55, y, 0.41]} />
            <RBox size={[0.1, 0.02, 0.03]} radius={0.008} material={M.metal} position={[0.55, y + 0.04, 0.43]} />
          </group>
        ))}
        <RBox size={[0.04, 0.73, 0.8]} radius={0.01} material={M.wood} position={[-0.82, 0.365, 0]} />
        <RBox size={[1.2, 0.5, 0.03]} radius={0.01} material={M.wood} position={[-0.2, 0.48, -0.38]} />
        {/* on the desk */}
        <group position={[0, 0.785, 0]}>
          <FileStack p={[-0.68, 0, -0.2]} n={11} seed={1} />
          <FileStack p={[-0.68, 0, 0.12]} n={6} seed={2} />
          <DeskPhone p={[0.35, 0, -0.15]} rot={-0.3} offHook />
          <Lamp p={[-0.36, 0, -0.3]} />
          {/* open ledger, loose papers, a mug, a rubber stamp and ink pad, a pen pot */}
          <RBox size={[0.42, 0.015, 0.3]} radius={0.004} material={keep(new THREE.MeshStandardMaterial({color: '#F4F0E4', roughness: 0.9}))} position={[0.05, 0.008, 0.15]} />
          <mesh position={[0.05, 0.017, 0.15]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.4, 0.28]} />
            <meshStandardMaterial map={tex('ledger', 256, 180, (c, w, h) => { c.fillStyle = '#F4F0E4'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(40,40,120,0.5)'; c.lineWidth = 2; for (let y = 16; y < h; y += 12) { c.beginPath(); c.moveTo(10, y); c.lineTo(w / 2 - 10, y); c.moveTo(w / 2 + 10, y); c.lineTo(w - 10, y); c.stroke(); } c.fillStyle = 'rgba(60,40,30,0.5)'; c.fillRect(w / 2 - 2, 0, 4, h); })} />
          </mesh>
          {[[-0.25, 0.25, 0.3], [-0.12, 0.3, -0.2]].map(([x, z, r], i) => (
            <mesh key={i} position={[x, 0.004 + i * 0.002, z]} rotation={[-Math.PI / 2, 0, r]}>
              <planeGeometry args={[0.21, 0.29]} />
              <meshStandardMaterial color="#F6F2E6" roughness={0.9} />
            </mesh>
          ))}
          <mesh position={[0.48, 0.05, 0.22]}>
            <cylinderGeometry args={[0.04, 0.035, 0.1, 20]} />
            <meshStandardMaterial color="#2F64B5" roughness={0.4} />
          </mesh>
          <RBox size={[0.12, 0.02, 0.08]} radius={0.008} material={keep(new THREE.MeshStandardMaterial({color: '#2A2A40'}))} position={[-0.42, 0.01, 0.28]} />
          <group position={[-0.28, 0, 0.3]}>
            <mesh position={[0, 0.03, 0]}>
              <boxGeometry args={[0.06, 0.02, 0.04]} />
              <meshStandardMaterial color="#B8302A" />
            </mesh>
            <mesh position={[0, 0.075, 0]}>
              <cylinderGeometry args={[0.015, 0.015, 0.07, 10]} />
              <meshStandardMaterial color="#6A4A2E" />
            </mesh>
            <mesh position={[0, 0.12, 0]}>
              <sphereGeometry args={[0.025, 12, 10]} />
              <meshStandardMaterial color="#6A4A2E" />
            </mesh>
          </group>
          <mesh position={[0.62, 0.06, 0.15]}>
            <cylinderGeometry args={[0.035, 0.035, 0.12, 16]} />
            <meshStandardMaterial color="#5A6A5A" />
          </mesh>
          {/* nameplate */}
          <mesh position={[-0.05, 0.035, 0.36]} rotation={[-0.4, 0, 0]}>
            <planeGeometry args={[0.32, 0.06]} />
            <meshBasicMaterial map={signTex('INSPEKTOR TRATI', '#2A2A2E', '#E8D8A8', 1024, 192, 110)} />
          </mesh>
        </group>
      </group>
      {/* office chair pushed back */}
      <group position={[-0.25, 0, -1.55]} rotation={[0, 0.3, 0]}>
        <RBox size={[0.5, 0.08, 0.48]} radius={0.04} material={M.dark} position={[0, 0.48, 0]} />
        <RBox size={[0.46, 0.55, 0.07]} radius={0.04} material={M.dark} position={[0, 0.82, -0.22]} />
        <mesh position={[0, 0.24, 0]} material={M.metal}>
          <cylinderGeometry args={[0.03, 0.03, 0.46, 10]} />
        </mesh>
      </group>
      {/* bookshelf of binders on the left wall */}
      <group position={[-2.95, 0, 0.6]} rotation={[0, Math.PI / 2, 0]}>
        <RBox size={[1.6, 2.0, 0.36]} radius={0.01} material={M.wood} position={[0, 1.0, 0]} />
        {[0.45, 1.0, 1.55].map((y, k) => (
          <group key={y}>
            {Array.from({length: 12}).map((_, i) => {
              const r = rng(200 + k * 20 + i);
              const col = ['#2F64B5', '#B8302A', '#5A7A4A', '#C8B48A', '#3A3A40'][Math.floor(r() * 5)];
              return (
                <RBox key={i} size={[0.08, 0.32 + r() * 0.06, 0.28]} radius={0.01} material={keep(new THREE.MeshStandardMaterial({color: col, roughness: 0.6}))} position={[-0.66 + i * 0.12, y + 0.17, 0.05]} />
              );
            })}
          </group>
        ))}
      </group>
      {/* coat stand with the inspector's railway cap and coat, a rubber plant */}
      <group position={[-2.55, 0, -1.9]}>
        <mesh position={[0, 0.9, 0]} material={M.dark}>
          <cylinderGeometry args={[0.025, 0.03, 1.8, 10]} />
        </mesh>
        <mesh position={[0, 1.83, 0]} material={keep(new THREE.MeshStandardMaterial({color: '#1F3A6A'}))}>
          <cylinderGeometry args={[0.13, 0.12, 0.08, 24]} />
        </mesh>
        <mesh position={[0, 1.79, 0]} material={keep(new THREE.MeshStandardMaterial({color: '#B8302A'}))}>
          <cylinderGeometry args={[0.122, 0.122, 0.03, 24]} />
        </mesh>
        <RBox size={[0.42, 0.9, 0.18]} radius={0.06} material={keep(new THREE.MeshStandardMaterial({color: '#2A3A5A', roughness: 0.9}))} position={[0.05, 1.3, 0.06]} />
      </group>
      <group position={[1.65, 0, BZ + 0.4]}>
        <mesh position={[0, 0.15, 0]}>
          <cylinderGeometry args={[0.16, 0.12, 0.3, 20]} />
          <meshStandardMaterial color="#A8583A" roughness={0.8} />
        </mesh>
        {Array.from({length: 7}).map((_, i) => (
          <mesh key={i} position={[Math.cos(i) * 0.12, 0.45 + i * 0.07, Math.sin(i) * 0.12]} rotation={[0.6 * Math.cos(i), i, 0.6 * Math.sin(i)]}>
            <sphereGeometry args={[0.12, 12, 8]} />
            <meshStandardMaterial color="#3E6A3A" roughness={0.6} />
          </mesh>
        ))}
      </group>
      {/* fluorescent ceiling fittings */}
      {[[-1, 0], [1.4, -0.6]].map(([x, z], i) => (
        <group key={i} position={[x, 2.96, z]}>
          <RBox size={[1.3, 0.06, 0.25]} radius={0.02} material={M.frame} />
          <mesh position={[0, -0.035, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.2, 0.16]} />
            <meshBasicMaterial color={new THREE.Color(2.2, 2.2, 2.0)} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

// ======================================================================================================
// D. THE SCRAPYARD
// ======================================================================================================
const yardTex = () =>
  tex('yardGround', 512, 512, (c, w, h) => {
    const r = rng(301);
    c.fillStyle = '#6E5E4C';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 5000; i++) {
      c.fillStyle = ['rgba(150,130,108,0.5)', 'rgba(70,58,46,0.5)', 'rgba(110,96,80,0.5)', 'rgba(150,80,40,0.35)'][i % 4];
      c.fillRect(r() * w, r() * h, 2 + r() * 2, 2 + r() * 2);
    }
    for (let i = 0; i < 14; i++) {
      const x = r() * w, y = r() * h, rad = 20 + r() * 60;
      const g = c.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, 'rgba(30,26,24,0.55)');
      g.addColorStop(1, 'rgba(30,26,24,0)');
      c.fillStyle = g;
      c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    c.strokeStyle = 'rgba(50,40,30,0.3)';
    c.lineWidth = 16;
    [140, 330].forEach((y) => {
      c.beginPath();
      c.moveTo(0, y);
      c.bezierCurveTo(w * 0.3, y + 30, w * 0.6, y - 30, w, y + 10);
      c.stroke();
    });
  });
const rustyTex = () =>
  tex('scrapRust', 256, 256, (c, w, h) => {
    const r = rng(302);
    c.fillStyle = '#7A4A2E';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 400; i++) {
      c.fillStyle = ['rgba(160,90,44,0.5)', 'rgba(70,40,26,0.5)', 'rgba(120,110,96,0.35)', 'rgba(190,120,60,0.35)'][i % 4];
      c.beginPath();
      c.ellipse(r() * w, r() * h, 2 + r() * 14, 2 + r() * 8, r() * 3, 0, 6.3);
      c.fill();
    }
  });
// one scrap pile: a rusty mound with hundreds of METAL pieces thrown on it: thin rusty plates and angles, painted
// panels (old car doors, blue/red/green/cream), galvanised sheet, pipes, tyres and drums. Thin and varied so it never
// reads as a pile of wooden logs (v1 did: thick rust-textured boxes look like planks).
const PILE_KINDS = 5;
const ScrapPile = ({p, radius = 5, height = 3.2, seed = 1}) => {
  const refs = [useRef(), useRef(), useRef(), useRef(), useRef()];
  const geos = useMemo(
    () => [new THREE.BoxGeometry(1, 1, 1), new THREE.BoxGeometry(1, 1, 1), new THREE.CylinderGeometry(1, 1, 1, 14, 1, true), new THREE.TorusGeometry(1, 0.3, 8, 20), new THREE.CylinderGeometry(1, 1, 1, 18)],
    [],
  );
  const mats = useMemo(() => {
    const base = rustyTex();
    return [
      keep(new THREE.MeshStandardMaterial({map: base, color: '#C8B8A8', roughness: 0.8, metalness: 0.45})),
      keep(new THREE.MeshStandardMaterial({map: mudTex(), roughness: 0.45, metalness: 0.35})),
      keep(new THREE.MeshStandardMaterial({color: '#9AA0A6', roughness: 0.4, metalness: 0.75, side: THREE.DoubleSide})),
      keep(new THREE.MeshStandardMaterial({color: '#232120', roughness: 0.9})),
      keep(new THREE.MeshStandardMaterial({map: base, color: '#9AA8BA', roughness: 0.55, metalness: 0.4})),
    ];
  }, []);
  const PAL = [
    ['#FFFFFF', '#E8D8C8', '#C8B0A0', '#D8C8C0'],
    ['#3E6A9A', '#B8423A', '#4E7A4A', '#E8E0C8', '#C8CCD0', '#2A4A6A', '#D89A3A'],
    ['#FFFFFF', '#C8B090', '#8A8E94'],
    ['#FFFFFF'],
    ['#FFFFFF', '#B8423A', '#3E6A9A'],
  ];
  const sets = useMemo(() => {
    const r = rng(seed);
    const out = [[], [], [], [], []];
    const on = (rr) => height * Math.pow(Math.max(0, 1 - rr / radius), 0.8);
    const n = Math.floor(120 + radius * radius * 14);
    for (let i = 0; i < n; i++) {
      const a = r() * 6.283, rr = Math.sqrt(r()) * radius, x = Math.cos(a) * rr, z = Math.sin(a) * rr;
      const y = on(rr) - 0.1 + r() * 0.15;
      const t = r();
      const c = (k) => Math.floor(r() * PAL[k].length);
      if (t < 0.4) out[0].push({x, y, z, sx: 0.5 + r() * 2.2, sy: 0.02 + r() * 0.05, sz: 0.2 + r() * 0.9, rx: (r() - 0.5) * 1.4, ry: r() * 6, rz: (r() - 0.5) * 1.2, c: c(0)});
      else if (t < 0.6) out[1].push({x, y, z, sx: 0.6 + r() * 1.2, sy: 0.03, sz: 0.5 + r() * 0.7, rx: (r() - 0.5) * 1.6, ry: r() * 6, rz: (r() - 0.5) * 1.4, c: c(1)});
      else if (t < 0.8) out[2].push({x, y, z, sx: 0.05 + r() * 0.1, sy: 0.8 + r() * 2.4, sz: 0.05 + r() * 0.1, rx: Math.PI / 2 + (r() - 0.5) * 0.9, ry: r() * 6, rz: (r() - 0.5) * 0.9, c: c(2)});
      else if (t < 0.88) out[3].push({x, y, z, sx: 0.3, sy: 0.3, sz: 0.3, rx: r() * 3, ry: r() * 6, rz: r() * 3, c: 0});
      else out[4].push({x, y, z, sx: 0.28, sy: 0.85, sz: 0.28, rx: (r() - 0.5) * 2.5, ry: r() * 6, rz: (r() - 0.5) * 2.5, c: c(4)});
    }
    return out;
  }, []);
  useLayoutEffect(() => {
    const d = new THREE.Object3D();
    const col = new THREE.Color();
    sets.forEach((items, k) => {
      const m = refs[k].current;
      if (!m) return;
      items.forEach((it, i) => {
        d.position.set(it.x, it.y, it.z);
        d.rotation.set(it.rx, it.ry, it.rz);
        d.scale.set(it.sx, it.sy, it.sz);
        d.updateMatrix();
        m.setMatrixAt(i, d.matrix);
        m.setColorAt(i, col.set(PAL[k][it.c]));
      });
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    });
  }, [sets]);
  const mound = useMemo(() => {
    const g = new THREE.ConeGeometry(radius, height, 40, 8);
    const pp = g.attributes.position;
    for (let i = 0; i < pp.count; i++) {
      const x = pp.getX(i), y = pp.getY(i), z = pp.getZ(i);
      const nn = 1 + 0.12 * Math.sin(x * 2.3 + z * 1.7 + seed) + 0.08 * Math.sin(x * 5 - z * 4);
      pp.setXYZ(i, x * nn, y, z * nn);
    }
    g.translate(0, height / 2 - 0.2, 0);
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <group position={p}>
      <mesh geometry={mound} castShadow receiveShadow>
        <meshStandardMaterial map={rustyTex()} color="#7A6050" roughness={0.95} metalness={0.2} />
      </mesh>
      {sets.map((items, k) => (
        <instancedMesh key={k} ref={refs[k]} args={[geos[k], mats[k], items.length]} castShadow receiveShadow frustumCulled={false} />
      ))}
    </group>
  );
};
// I-beams from the bridge, still carrying the crew's orange spray marks
const BridgeBeam = ({p, rot = [0, 0, 0], len = 2.5, n = 3}) => {
  const m = steelMat(len);
  return (
    <group position={p} rotation={rot}>
      <mesh position={[0, 0.17, 0]} material={m} castShadow>
        <boxGeometry args={[len, 0.06, 0.32]} />
      </mesh>
      <mesh position={[0, -0.17, 0]} material={m} castShadow>
        <boxGeometry args={[len, 0.06, 0.32]} />
      </mesh>
      <mesh material={m} castShadow>
        <boxGeometry args={[len, 0.3, 0.05]} />
      </mesh>
      <mesh position={[0, 0, 0.03]}>
        <planeGeometry args={[0.6, 0.28]} />
        <meshStandardMaterial map={sprayTex(n)} transparent />
      </mesh>
      {/* bright torch-cut ends */}
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[sd * (len / 2 + 0.002), 0, 0]} rotation={[0, sd * Math.PI / 2, 0]}>
          <planeGeometry args={[0.32, 0.4]} />
          <meshStandardMaterial color="#C8C0B4" metalness={0.8} roughness={0.35} />
        </mesh>
      ))}
    </group>
  );
};
const handSignTex = () =>
  tex('vykup', 1024, 320, (c, w, h) => {
    const r = rng(303);
    c.fillStyle = '#F2EEE2';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
      c.fillStyle = 'rgba(120,100,70,0.12)';
      c.fillRect(r() * w, r() * h, 30 + r() * 120, 3);
    }
    c.fillStyle = '#C8323A';
    c.font = '900 150px Impact, Arial Black, Arial';
    c.textAlign = 'center';
    c.save();
    c.translate(w / 2, h * 0.62);
    c.rotate(-0.02);
    c.fillText('VÝKUP KOVŮ', 0, 0);
    c.restore();
    c.fillStyle = '#1A1A1A';
    c.font = 'bold 44px Arial';
    c.fillText('ŽELEZO • MĚĎ • HLINÍK', w / 2, h * 0.88);
    // drips of paint
    c.fillStyle = '#C8323A';
    for (let i = 0; i < 6; i++) c.fillRect(160 + r() * 700, h * 0.62, 5, 14 + r() * 26);
    c.strokeStyle = '#5A4232';
    c.lineWidth = 12;
    c.strokeRect(0, 0, w, h);
  });
const priceTex = () =>
  tex('prices', 512, 512, (c, w, h) => {
    c.fillStyle = '#1E2A22';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#F4F1E8';
    c.font = 'bold 46px Arial';
    c.fillText('CENÍK  Kč/kg', 40, 70);
    c.font = '40px Arial';
    [['Železo', '4,50'], ['Měď', '140'], ['Hliník', '28'], ['Mosaz', '85'], ['Nerez', '22']].forEach(([a, b], i) => {
      c.fillText(a, 40, 150 + i * 70);
      c.fillText(b, 360, 150 + i * 70);
    });
  });
const ledTex = () =>
  tex('weighLed', 512, 160, (c, w, h) => {
    c.fillStyle = '#140808';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#FF3A20';
    c.shadowColor = '#FF3A20';
    c.shadowBlur = 14;
    c.font = 'bold 96px Courier New, monospace';
    c.textAlign = 'right';
    c.fillText('10 040', w - 110, h * 0.7);
    c.font = 'bold 48px Arial';
    c.fillText('kg', w - 24, h * 0.7);
  });
const fenceTex = () =>
  tex('chainlink', 256, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.strokeStyle = 'rgba(150,156,160,0.95)';
    c.lineWidth = 3;
    for (let i = -h; i < w + h; i += 24) {
      c.beginPath();
      c.moveTo(i, 0);
      c.lineTo(i + h, h);
      c.moveTo(i, h);
      c.lineTo(i + h, 0);
      c.stroke();
    }
  });
const Fence = ({a, b, h = 2.2}) => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const t = useMemo(() => {
    const x = fenceTex().clone();
    x.wrapS = x.wrapT = THREE.RepeatWrapping;
    x.repeat.set(len / 0.8, h / 0.8);
    x.needsUpdate = true;
    return x;
  }, []);
  return (
    <group position={[(a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2]} rotation={[0, -ang, 0]}>
      <mesh position={[0, h / 2, 0]}>
        <planeGeometry args={[len, h]} />
        <meshStandardMaterial map={t} alphaTest={0.4} side={THREE.DoubleSide} metalness={0.5} roughness={0.5} />
      </mesh>
      {Array.from({length: Math.floor(len / 3) + 1}).map((_, i) => (
        <mesh key={i} position={[-len / 2 + i * 3, h / 2, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.04, h + 0.1, 8]} />
          <meshStandardMaterial color="#7A8086" metalness={0.6} roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
};
const Skip = ({p, rot = 0, color = '#3E5E7A'}) => {
  const m = useMemo(() => keep(new THREE.MeshStandardMaterial({color, map: mudTex(), roughness: 0.7, metalness: 0.2})), []);
  return (
    <group position={p} rotation={[0, rot, 0]}>
      {[[0, 0.6, 1.0, 3.6, 1.2, 0.08], [0, 0.6, -1.0, 3.6, 1.2, 0.08]].map(([x, y, z, w, h, d], i) => (
        <RBox key={i} size={[w, h, d]} radius={0.02} material={m} position={[x, y, z]} />
      ))}
      <RBox size={[0.08, 1.2, 2.0]} radius={0.02} material={m} position={[1.8, 0.6, 0]} />
      <RBox size={[0.08, 1.2, 2.0]} radius={0.02} material={m} position={[-1.8, 0.6, 0]} />
      <RBox size={[3.6, 0.08, 2.0]} radius={0.02} material={m} position={[0, 0.06, 0]} />
      <ScrapPile p={[0, 0.6, 0]} radius={1.6} height={0.9} seed={77} />
    </group>
  );
};
// tracked material handler with a lifting magnet
const MagnetCrane = ({p, rot = 0}) => {
  const M = useMemo(
    () => ({
      paint: keep(new THREE.MeshPhysicalMaterial({color: '#D8A82A', map: mudTex(), roughness: 0.45, clearcoat: 0.4})),
      dark: keep(new THREE.MeshStandardMaterial({color: '#26262A', roughness: 0.75})),
      glass: keep(new THREE.MeshPhysicalMaterial({color: '#1E2A36', roughness: 0.05, metalness: 0.2, clearcoat: 1})),
      steel: keep(new THREE.MeshStandardMaterial({color: '#8A8E94', metalness: 0.8, roughness: 0.35})),
    }),
    [],
  );
  return (
    <group position={p} rotation={[0, rot, 0]}>
      {[-1.1, 1.1].map((z) => (
        <RBox key={z} size={[4.2, 0.9, 0.7]} radius={0.3} material={M.dark} position={[0, 0.45, z]} />
      ))}
      <RBox size={[3.4, 0.6, 2.4]} radius={0.1} material={M.paint} position={[0, 1.2, 0]} />
      <RBox size={[1.6, 1.8, 1.2]} radius={0.12} material={M.paint} position={[0.6, 2.3, 0.55]} />
      <RBox size={[0.05, 1.0, 1.0]} radius={0.02} material={M.glass} position={[1.42, 2.55, 0.55]} />
      <RBox size={[1.2, 1.0, 0.05]} radius={0.02} material={M.glass} position={[0.6, 2.55, 1.16]} />
      <RBox size={[1.4, 1.2, 2.2]} radius={0.1} material={M.dark} position={[-1.1, 2.0, 0]} />
      {/* boom up, stick down */}
      <group position={[0.8, 1.8, -0.5]} rotation={[0, 0, 0.75]}>
        <RBox size={[6.5, 0.55, 0.5]} radius={0.06} material={M.paint} position={[3.25, 0, 0]} />
        <group position={[6.4, 0, 0]} rotation={[0, 0, -2.1]}>
          <RBox size={[4.2, 0.42, 0.4]} radius={0.05} material={M.paint} position={[2.1, 0, 0]} />
          {/* magnet hangs from the stick tip on chains */}
          <group position={[4.2, 0, 0]} rotation={[0, 0, 2.1 - 0.75]}>
            {[-0.25, 0.25].map((x) => (
              <mesh key={x} position={[x, -0.6, 0]} material={M.steel}>
                <cylinderGeometry args={[0.025, 0.025, 1.2, 6]} />
              </mesh>
            ))}
            <mesh position={[0, -1.35, 0]} material={M.dark} castShadow>
              <cylinderGeometry args={[0.75, 0.75, 0.32, 32]} />
            </mesh>
            <mesh position={[0, -1.18, 0]} material={M.paint}>
              <cylinderGeometry args={[0.35, 0.5, 0.1, 24]} />
            </mesh>
            {/* scrap clinging to the magnet */}
            <ScrapPile p={[0, -1.85, 0]} radius={0.7} height={0.35} seed={91} />
          </group>
        </group>
      </group>
    </group>
  );
};
const WeighDisplay = ({p}) => (
  <group position={p}>
    <mesh position={[0, 1.0, 0]}>
      <cylinderGeometry args={[0.06, 0.06, 2, 10]} />
      <meshStandardMaterial color="#5A5E64" metalness={0.6} roughness={0.5} />
    </mesh>
    <RBox size={[1.0, 0.4, 0.18]} radius={0.03} material={keep(new THREE.MeshStandardMaterial({color: '#2A2A2E'}))} position={[0, 2.1, 0]} />
    <mesh position={[0, 2.1, 0.095]}>
      <planeGeometry args={[0.9, 0.3]} />
      <meshBasicMaterial map={ledTex()} toneMapped={false} />
    </mesh>
  </group>
);
// weighbridge: a steel deck flush with the yard, painted edges, a red LED readout on a post
const Weighbridge = ({p, rot = 0}) => {
  const plate = useMemo(
    () =>
      keep(
        new THREE.MeshStandardMaterial({
          map: tex('checker', 256, 256, (c, w, h) => {
            c.fillStyle = '#7A7E82';
            c.fillRect(0, 0, w, h);
            c.fillStyle = 'rgba(200,204,208,0.45)';
            for (let y = 0; y < h; y += 32)
              for (let x = 0; x < w; x += 32) {
                c.save();
                c.translate(x + ((y / 32) % 2) * 16 + 8, y + 8);
                c.rotate(((x + y) / 32) % 2 ? 0.8 : -0.8);
                c.fillRect(-9, -2, 18, 4);
                c.restore();
              }
            c.fillStyle = 'rgba(110,70,40,0.35)';
            c.fillRect(0, 0, w, h);
          }, [6, 2]),
          metalness: 0.6,
          roughness: 0.5,
        }),
      ),
    [],
  );
  return (
    <group position={p} rotation={[0, rot, 0]}>
      <mesh position={[0, 0.06, 0]} material={plate} receiveShadow>
        <boxGeometry args={[9, 0.12, 3.2]} />
      </mesh>
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[0, 0.07, sd * 1.62]}>
          <boxGeometry args={[9, 0.12, 0.06]} />
          <meshStandardMaterial map={tex('hazardEdge', 512, 32, (c, w, h) => { c.fillStyle = '#E8B42A'; c.fillRect(0, 0, w, h); c.fillStyle = '#1A1A1A'; for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 16, h); })} />
        </mesh>
      ))}
    </group>
  );
};
// the yard office: a container cabin with a door, a window, the hand-painted sign on its roof and a price board
const YardCabin = ({p, rot = 0}) => {
  const m = useMemo(() => keep(new THREE.MeshStandardMaterial({color: '#5A7A8A', map: mudTex(), roughness: 0.6, metalness: 0.3})), []);
  return (
    <group position={p} rotation={[0, rot, 0]}>
      <RBox size={[6, 2.6, 2.4]} radius={0.04} material={m} position={[0, 1.3, 0]} />
      {/* ribbing */}
      {Array.from({length: 14}).map((_, i) => (
        <RBox key={i} size={[0.06, 2.4, 0.04]} radius={0.01} material={m} position={[-2.8 + i * 0.43, 1.3, 1.22]} />
      ))}
      <RBox size={[0.9, 2.0, 0.06]} radius={0.02} material={keep(new THREE.MeshStandardMaterial({color: '#E8E4DA', roughness: 0.5}))} position={[-1.8, 1.05, 1.25]} />
      <RBox size={[1.4, 0.9, 0.06]} radius={0.02} material={keep(new THREE.MeshPhysicalMaterial({color: '#1E2A36', roughness: 0.05, clearcoat: 1}))} position={[0.6, 1.6, 1.25]} />
      <mesh position={[2.2, 1.45, 1.27]}>
        <planeGeometry args={[1.2, 1.2]} />
        <meshStandardMaterial map={priceTex()} roughness={0.6} />
      </mesh>
      {/* the sign board on posts on the roof */}
      {[-2.2, 2.2].map((x) => (
        <mesh key={x} position={[x, 3.0, 0.6]}>
          <boxGeometry args={[0.1, 0.9, 0.1]} />
          <meshStandardMaterial color="#5A4232" />
        </mesh>
      ))}
      <mesh position={[0, 3.6, 0.66]} castShadow>
        <boxGeometry args={[5.4, 1.7, 0.08]} />
        <meshStandardMaterial color="#5A4232" />
      </mesh>
      <mesh position={[0, 3.6, 0.705]}>
        <planeGeometry args={[5.3, 1.6]} />
        <meshStandardMaterial map={handSignTex()} roughness={0.8} />
      </mesh>
    </group>
  );
};
const yardH = (x, z) => {
  const r = Math.hypot(x, z);
  const t = Math.max(0, Math.min(1, (r - 45) / 90));
  return t * t * (3 - 2 * t) * (12 + 8 * Math.sin(Math.atan2(z, x) * 3 + 1) + 4 * Math.sin(x * 0.05));
};
export const Scrapyard = () => {
  const ground = useMemo(() => {
    const g = new THREE.PlaneGeometry(500, 500, 160, 160);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, yardH(p.getX(i), p.getZ(i)));
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <group>
      <mesh geometry={ground} receiveShadow>
        <meshStandardMaterial map={grassTex([100, 100])} roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
        <circleGeometry args={[34, 64]} />
        <meshStandardMaterial map={yardTex()} roughness={0.95} />
      </mesh>
      {/* the sign cabin straight behind the foreman, heaps either side, the bridge beams on a small pile beside him */}
      <YardCabin p={[1.5, 0, -10]} rot={0} />
      <ScrapPile p={[-6.5, 0, -10]} radius={6.5} height={6.5} seed={1} />
      <ScrapPile p={[9, 0, -11]} radius={6} height={6} seed={2} />
      {/* scrap scattered in the foreground */}
      <ScrapPile p={[-2.4, 0, 1.6]} radius={1.1} height={0.35} seed={5} />
      <ScrapPile p={[2.8, 0, 2.3]} radius={1.2} height={0.4} seed={6} />
      <ScrapPile p={[-4.2, 0, -4.5]} radius={3} height={1.8} seed={3} />
      <ScrapPile p={[2.4, 0, -2.6]} radius={1.8} height={0.8} seed={4} />
      <BridgeBeam p={[2.2, 0.78, -2.2]} rot={[0.05, -0.15, 0.08]} n={1} />
      <BridgeBeam p={[2.6, 1.1, -2.5]} rot={[-0.04, 0.12, -0.06]} n={2} />
      <BridgeBeam p={[1.9, 1.38, -2.3]} rot={[0.03, 0.25, 0.1]} n={3} len={2.2} />
      <WeighDisplay p={[2.0, 0, -5.6]} />
      <Weighbridge p={[7.5, 0, -4]} rot={-0.3} />
      <Flatbed position={[7.2, 0.12, -4]} rot={-0.3} loaded />
      <MagnetCrane p={[-3, 0, -18]} rot={-0.4} />
      <Skip p={[5, 0, -9]} rot={-0.2} />
      <Skip p={[-12, 0, 6]} rot={0.9} color="#7A3A2A" />
      <Fence a={[-25, -22]} b={[25, -22]} />
      <Fence a={[-25, -22]} b={[-25, 18]} />
      <Fence a={[25, -22]} b={[25, 18]} />
      <Rocks items={Array.from({length: 40}).map((_, i) => { const r = rng(400 + i); const a = r() * 6.28, d = 20 + r() * 12; return {x: Math.cos(a) * d, y: 0, z: Math.sin(a) * d, sx: 0.3 + r() * 0.5, sy: 0.25 + r() * 0.3, sz: 0.3 + r() * 0.5, ry: r() * 6, c: Math.floor(r() * 4)}; })} />
      <GrassTufts n={900} area={[-34, 34, -34, 34]} height={() => 0.02} seed={41} avoid={(x, z) => Math.hypot(x, z) < 22 && !(Math.abs(x) > 23 || z < -20)} />
      <PineForest n={900} area={[-250, 250, -250, 250]} ring={[50, 250]} height={yardH} seed={42} />
      <BirchForest n={260} area={[-250, 250, -250, 250]} ring={[40, 200]} height={yardH} seed={43} />
    </group>
  );
};

// ======================================================================================================
// the approval stills
// ======================================================================================================
const VIEWS = {
  // B: the patrol car pulled up on the gravel at the site, the officers walking over (shots 14-15)
  police: {pos: [-35, 1.25, 1.4], tgt: [-40, 1.1, -3.0], fov: 44, focus: 7, range: 6, bokeh: 3, expo: 0.9},
  // C: the railway office, the inspector on the phone behind his desk (shot 21)
  office: {pos: [1.25, 1.5, 2.7], tgt: [0.35, 1.45, -1.5], fov: 58, focus: 9.5, range: 5, bokeh: 2.5, expo: 0.85},
  // D: the scrapyard, the foreman with the cash in front of the beams (shot 23)
  scrap: {pos: [0.6, 0.95, 5.0], tgt: [0.2, 1.95, -3], fov: 52, focus: 11, range: 7, bokeh: 2.5, expo: 0.9},
};
export const OfficeLight = () => (
  <group>
    <hemisphereLight args={['#F2EAD8', '#5A4A38', 0.35]} />
    {/* daylight through the window, from behind the desk */}
    <directionalLight position={[1.6 * S, 2.2 * S, -9 * S]} intensity={1.3} color="#DDE8F4" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-20} shadow-camera-right={20} shadow-camera-top={20} shadow-camera-bottom={-20} shadow-bias={-0.0004} />
    {/* fluorescent tubes */}
    <pointLight position={[-1 * S, 2.8 * S, 0]} color="#FFF4DC" intensity={14} distance={12 * S} decay={1.6} castShadow />
    <pointLight position={[1.4 * S, 2.8 * S, -0.6 * S]} color="#FFF4DC" intensity={10} distance={12 * S} decay={1.6} />
    <pointLight position={[0.5 * S, 1.6 * S, 2.6 * S]} color="#FFE8C8" intensity={5} distance={10 * S} decay={1.6} />
  </group>
);
export const YardLight = () => (
  <group>
    <Sky rot={Math.PI * 0.5} />
    <SceneFog color="#B4C8DC" near={100} far={900} />
    <hemisphereLight args={['#A8C8EC', '#6E6040', 0.95]} />
    <directionalLight position={[120, 110, 160]} intensity={3.0} color="#FFDDB0" castShadow shadow-mapSize={[4096, 4096]} shadow-camera-left={-90} shadow-camera-right={90} shadow-camera-top={90} shadow-camera-bottom={-90} shadow-camera-far={600} shadow-bias={-0.0003} shadow-normalBias={0.04} />
  </group>
);
export const SetBridgeBCD = ({view = 'police'}) => {
  const V = VIEWS[view];
  // 3D people turned to the camera (plus a small personal turn so nobody stands square-on like a card)
  const person = (k, p, pose, extra = 0.25) => <InkPerson3D key={k} spec={INK_BRIDGE[k]} pose={pose} position={p.map((v) => v * S)} rotY={faceTo(p, V.pos, extra)} scale={S} />;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ThreeCanvas width={1080} height={1920} shadows gl={{antialias: true, preserveDrawingBuffer: true}} dpr={1.5}>
        <Gate />
        <Cam {...V} />
        <Expo v={V.expo} />
        <EnvLight intensity={view === 'office' ? 0.25 : 0.3} />
        {view === 'police' && (
          <BridgeValley missing={[0, 1, 2]} crane={{boomDeg: 30, slew: 0.1, cable: 6}} police={{position: [-40.5, 0, -3.2], rot: 0.5, lights: 1}}>
            {person('officer1', [-37.46, 0.3, -1.23], {expr: 'neutral', armL: [14, 8], armR: [40, -95], walk: 0.6})}
            {person('officer2', [-39.4, 0.3, -1.36], {expr: 'neutral', armL: [10, 4], armR: [10, 4], walk: -0.4})}
            {person('foreman', [-31.0, 0.3, 0.6], {expr: 'happy', armL: [28, 40], armR: [40, -70], propR: {kind: 'clipboard', ang: -8}})}
          </BridgeValley>
        )}
        {view === 'office' && (
          <group>
            <OfficeLight />
            <ToonCtx.Provider value={false}>
              <LitWorld wear={false}>
                <group scale={S}>
                  <RailOffice />
                </group>
              </LitWorld>
            </ToonCtx.Provider>
            {person('inspector', [0.0, 0, -1.4], {expr: 'worried', armL: [12, 6], armR: [150, -150], propR: {kind: 'phone', ang: 170}})}
          </group>
        )}
        {view === 'scrap' && (
          <group>
            <YardLight />
            <ToonCtx.Provider value={false}>
              <LitWorld wear={false}>
                <group scale={S}>
                  <Scrapyard />
                </group>
              </LitWorld>
            </ToonCtx.Provider>
            {person('foreman', [0.1, 0.02, 0.3], {expr: 'happy', armL: [28, 40], armR: [70, -70], propR: {kind: 'cash', ang: 0}})}
            {person('lifter', [-1.1, 0.02, -3.6], {expr: 'happy', armL: [22, 30], armR: [22, 30]})}
          </group>
        )}
        <EffectComposer multisampling={0}>
          <N8AO aoRadius={view === 'office' ? 0.6 : 1.1} intensity={3} distanceFalloff={0.6} halfRes quality="high" color="#2A1C18" />
          {V.focus ? <DepthOfField worldFocusDistance={V.focus} worldFocusRange={V.range} bokehScale={V.bokeh} /> : <></>}
          <Bloom intensity={0.55} luminanceThreshold={0.9} luminanceSmoothing={0.15} mipmapBlur />
          <HueSaturation saturation={0.1} />
          <BrightnessContrast brightness={-0.02} contrast={0.04} />
          <Knee />
          <Vignette offset={0.3} darkness={0.4} />
        </EffectComposer>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
