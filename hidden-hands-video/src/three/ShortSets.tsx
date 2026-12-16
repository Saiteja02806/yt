// @ts-nocheck
// Extra sets and props for the Brazil Short (9:16). Same rules as BrazilSets: toon outlines, textured
// surfaces, practical lights, faces readable, brightness ~100-115 (skill hidden-hands-3d-visuals).
import * as THREE from 'three';
import React, {useMemo} from 'react';
import {Part, INK} from './toon3d';
import {Toon4, LOOKS4} from './toon4';
import {Box, tex, plankTex, concreteTex, plasterTex, paveTex, asphaltTex, signTex, noteTex, CashStack, Pallet, Bag, Sky, Palm, Grass} from './BrazilSets';

// shared geometries (created once; never inside loops or conditions)
const GEO_0 = new THREE.CylinderGeometry(0.55, 0.55, 2.8, 18);
const GEO_1 = new THREE.CylinderGeometry(0.45, 0.45, 0.3, 18);
const GEO_2 = new THREE.SphereGeometry(0.42, 14, 10);
const GEO_3 = new THREE.CylinderGeometry(0.6, 0.6, 2.4, 20);
const GEO_4 = new THREE.CylinderGeometry(0.07, 0.07, 6.2, 8);
const GEO_5 = new THREE.CylinderGeometry(0.35, 0.35, 4.6, 16);

const clamp01 = (x) => Math.max(0, Math.min(1, x));

// ---------- props ----------
export const Car = ({position, rotation, color = '#D9443A', wheels = true}) => {
  const g = useMemo(() => ({w: new THREE.CylinderGeometry(0.42, 0.42, 0.3, 18)}), []);
  return (
    <group position={position} rotation={rotation}>
      <Box size={[4.2, 1.0, 1.9]} position={[0, 0.85, 0]} color={color} line={0.04} />
      <Box size={[2.3, 0.85, 1.7]} position={[-0.2, 1.75, 0]} color={color} line={0.04} />
      <Box size={[2.1, 0.62, 1.74]} position={[-0.2, 1.78, 0]} color="#BFE3F2" line={0.02} />
      <Box size={[0.08, 0.25, 0.4]} position={[2.12, 0.95, 0.6]} color="#FFF4C8" glow={1} emissive="#FFF4C8" line={0.01} />
      <Box size={[0.08, 0.25, 0.4]} position={[2.12, 0.95, -0.6]} color="#FFF4C8" glow={1} emissive="#FFF4C8" line={0.01} />
      {wheels &&
        [
          [1.3, 0.95],
          [1.3, -0.95],
          [-1.3, 0.95],
          [-1.3, -0.95],
        ].map(([x, z], i) => <Part key={i} geo={g.w} color="#1E1E22" line={0.02} position={[x, 0.42, z]} rotation={[Math.PI / 2, 0, 0]} />)}
    </group>
  );
};
export const PoliceCar = (p) => (
  <group>
    <Car {...p} color="#F2F2F0" />
    <group position={p.position} rotation={p.rotation}>
      <Box size={[0.9, 0.22, 0.5]} position={[-0.2, 2.3, 0]} color="#3D7BE0" glow={1.2} emissive="#3D7BE0" line={0.02} />
      <Box size={[4.25, 0.25, 1.95]} position={[0, 0.9, 0]} color="#22344A" line={0.02} />
    </group>
  </group>
);
// car transporter: cab + two decks of cars
export const Transporter = ({position, rotation}) => (
  <group position={position} rotation={rotation}>
    <Box size={[3, 3.2, 2.6]} position={[8.5, 1.9, 0]} color="#E6B43C" line={0.05} />
    <Box size={[1.4, 1.2, 2.5]} position={[9.6, 2.6, 0]} color="#BFE3F2" line={0.03} />
    <Box size={[16, 0.3, 2.6]} position={[-0.6, 1.1, 0]} color="#4A4E55" line={0.04} />
    <Box size={[16, 0.25, 2.6]} position={[-0.6, 3.9, 0]} color="#4A4E55" line={0.04} />
    {[-6, -1.2, 3.6].map((x, i) => (
      <group key={i}>
        <Car position={[x, 1.25, 0]} color={['#3E7BD6', '#F2C230', '#E58E5A'][i]} />
        <Car position={[x, 4.05, 0]} color={['#4FAE45', '#D9443A', '#B9A3E3'][i]} />
      </group>
    ))}
    {[-7, 0, 8.5].map((x) => (
      <Part key={x} geo={GEO_0} color="#1E1E22" line={0.02} position={[x, 0.55, 0]} rotation={[Math.PI / 2, 0, 0]} />
    ))}
  </group>
);
export const Van = ({position, rotation, open = false}) => (
  <group position={position} rotation={rotation}>
    <Box size={[5, 2.6, 2.3]} position={[0, 1.7, 0]} color="#E9E6DE" line={0.05} />
    <Box size={[1.4, 1.6, 2.2]} position={[2.9, 1.2, 0]} color="#E9E6DE" line={0.04} />
    <Box size={[0.1, 0.9, 1.9]} position={[3.62, 1.6, 0]} color="#BFE3F2" line={0.02} />
    {open && <Box size={[0.1, 2.3, 2.1]} position={[-2.55, 1.7, 0]} color="#2A2A30" line={0.02} />}
    {[-1.6, 2.4].map((x) =>
      [-1.1, 1.1].map((z) => <Part key={x + '' + z} geo={GEO_1} color="#1E1E22" line={0.02} position={[x, 0.45, z]} rotation={[Math.PI / 2, 0, 0]} />)
    )}
  </group>
);
export const Pickup = ({position, rotation, load = 0}) => (
  <group position={position} rotation={rotation}>
    <Car position={[0, 0, 0]} color="#3E9B4F" />
    <Box size={[2.2, 0.6, 1.85]} position={[-1.1, 1.65, 0]} color="#2F7A3C" line={0.03} />
    {Array.from({length: load}, (_, i) => (
      <Part key={i} geo={GEO_2} color="#C9A66B" line={0.02} position={[-1.7 + (i % 3) * 0.6, 2.1 + Math.floor(i / 3) * 0.3, -0.4 + (i % 2) * 0.7]} scale={[1, 0.7, 1]} />
    ))}
  </group>
);
// big industrial scale; the needle sweeps to `value` (0..1)
export const Scale = ({position, value = 0, label = '3.5 TONNES'}) => {
  const face = useMemo(
    () =>
      tex('scale' + label, 512, 512, (c, w, h) => {
        c.fillStyle = '#F7F3E8';
        c.beginPath();
        c.arc(w / 2, h / 2, 240, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = INK;
        c.lineWidth = 14;
        c.stroke();
        c.lineWidth = 6;
        for (let i = 0; i <= 10; i++) {
          const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
          c.beginPath();
          c.moveTo(w / 2 + Math.cos(a) * 190, h / 2 + Math.sin(a) * 190);
          c.lineTo(w / 2 + Math.cos(a) * 225, h / 2 + Math.sin(a) * 225);
          c.stroke();
        }
        c.fillStyle = '#C8423A';
        c.font = 'bold 64px Oswald, Impact, sans-serif';
        c.textAlign = 'center';
        c.fillText(label, w / 2, h / 2 + 140);
      }),
    [label]
  );
  const a = Math.PI * 0.75 + value * Math.PI * 1.5;
  return (
    <group position={position}>
      <Box size={[6, 0.5, 4]} position={[0, 0.25, 0]} color="#8D959C" line={0.05} />
      <Box size={[0.5, 4.5, 0.5]} position={[3.4, 2.4, 0]} color="#8D959C" line={0.04} />
      <group position={[3.4, 5.2, 0.3]}>
        <mesh>
          <circleGeometry args={[1.5, 40]} />
          <meshBasicMaterial map={face} />
        </mesh>
        {/* needle pivots at the dial centre and points at the same tick the dial art uses
            (dial angle a is measured in canvas space, y down, so its 3D direction is (cos a, -sin a)) */}
        <group position={[0, 0, 0.03]} rotation={[0, 0, Math.atan2(-Math.cos(a), -Math.sin(a))]}>
          <mesh position={[0, 0.55, 0]}>
            <boxGeometry args={[0.09, 1.1, 0.02]} />
            <meshBasicMaterial color="#C8423A" />
          </mesh>
        </group>
        <mesh position={[0, 0, 0.05]}>
          <circleGeometry args={[0.12, 20]} />
          <meshBasicMaterial color={INK} />
        </mesh>
      </group>
    </group>
  );
};
// wall calendar: each page is torn off in turn. For page k (k = 0..n-2), during its slot the page
// curls down from the top (first half), then rips free and falls with a spin (second half),
// revealing the next page underneath. u runs 0..1 over the whole shot.
const calPage = (label) =>
  tex('calpg_' + label, 300, 360, (c, w, h) => {
    c.fillStyle = '#F7F3E8';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#C8423A';
    c.fillRect(0, 0, w, 96);
    c.strokeStyle = INK;
    c.lineWidth = 10;
    c.strokeRect(5, 5, w - 10, h - 10);
    c.textAlign = 'center';
    const year = /^\d+$/.test(label);
    c.fillStyle = '#F7F3E8';
    c.font = 'bold 54px Oswald, Impact, sans-serif';
    c.fillText(year ? 'YEAR' : label, w / 2, 70);
    c.fillStyle = INK;
    if (year) {
      c.font = 'bold 120px Oswald, Impact, sans-serif';
      c.fillText(label, w / 2, 260);
    } else {
      // a small grid of days so it reads as a month page
      c.lineWidth = 3;
      for (let r = 0; r < 5; r++) for (let q = 0; q < 7; q++) c.strokeRect(22 + q * 37, 120 + r * 44, 33, 38);
    }
    // binding holes at the top
    c.fillStyle = INK;
    [70, 150, 230].forEach((x) => {
      c.beginPath();
      c.arc(x, 14, 7, 0, Math.PI * 2);
      c.fill();
    });
  });
export const Calendar = ({position, pages = ['MAY', 'JUNE', 'JULY', 'AUGUST'], u = 0, big = 1}) => {
  const n = pages.length;
  const slots = n - 1;
  const x = Math.min(slots - 1e-6, Math.max(0, u * slots));
  const k = Math.floor(x); // page being torn off
  const p = x - k; // progress of this tear
  const top = pages[k];
  const under = pages[Math.min(n - 1, k + 1)];
  const curl = Math.min(1, p / 0.5);
  const fall = Math.max(0, (p - 0.5) / 0.5);
  const done = u >= 0.999;
  return (
    <group position={position} scale={big}>
      {/* backing board and the page underneath */}
      <Box size={[2.9, 3.5, 0.12]} position={[0, -0.05, -0.08]} color="#7A5A3E" line={0.03} />
      <mesh position={[0, 0, 0]}>
        <planeGeometry args={[2.6, 3.1]} />
        <meshToonMaterial map={calPage(done ? pages[n - 1] : under)} />
      </mesh>
      {/* the page being torn off: hinged at the top edge */}
      {!done && (
        <group position={[0, 1.55 - fall * 3.2, 0.03 + fall * 0.6]} rotation={[-curl * 0.9 - fall * 0.6, 0, fall * (k % 2 ? -1.2 : 1.2)]}>
          <mesh position={[0, -1.55, 0]}>
            <planeGeometry args={[2.6, 3.1]} />
            <meshToonMaterial map={calPage(top)} side={THREE.DoubleSide} />
          </mesh>
        </group>
      )}
    </group>
  );
};
export const WallClock = ({position, h = 8, m = 0}) => {
  const face = tex('clockface', 256, 256, (c, w) => {
    c.fillStyle = '#F7F3E8';
    c.beginPath();
    c.arc(128, 128, 120, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 12;
    c.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      c.lineWidth = 6;
      c.beginPath();
      c.moveTo(128 + Math.sin(a) * 90, 128 - Math.cos(a) * 90);
      c.lineTo(128 + Math.sin(a) * 108, 128 - Math.cos(a) * 108);
      c.stroke();
    }
  });
  const hand = (len, a, wdt) => (
    <mesh position={[(Math.sin(a) * len) / 2, (Math.cos(a) * len) / 2, 0.03]} rotation={[0, 0, -a]}>
      <boxGeometry args={[wdt, len, 0.02]} />
      <meshBasicMaterial color={INK} />
    </mesh>
  );
  return (
    <group position={position}>
      <mesh>
        <circleGeometry args={[1.2, 40]} />
        <meshBasicMaterial map={face} />
      </mesh>
      {hand(0.6, ((h % 12) / 12) * Math.PI * 2 + (m / 60) * (Math.PI / 6), 0.1)}
      {hand(0.9, (m / 60) * Math.PI * 2, 0.06)}
    </group>
  );
};
export const Desk = ({position, rotation, w = 4, color = '#9C6B3E'}) => (
  <group position={position} rotation={rotation}>
    <Box size={[w, 0.2, 1.8]} position={[0, 2.1, 0]} color={color} map={plankTex([1, 1], color)} line={0.04} />
    <Box size={[w, 2.0, 0.15]} position={[0, 1.0, 0.8]} color={color} line={0.04} />
    {[-1, 1].map((s) => (
      <Box key={s} size={[0.15, 2.0, 1.7]} position={[s * (w / 2 - 0.1), 1.0, 0]} color={color} line={0.04} />
    ))}
  </group>
);
export const Chair = ({position, rotation, color = '#C8423A'}) => (
  <group position={position} rotation={rotation}>
    <Box size={[1.2, 0.18, 1.2]} position={[0, 1.2, 0]} color={color} line={0.03} />
    <Box size={[1.2, 1.3, 0.16]} position={[0, 1.9, -0.55]} color={color} line={0.03} />
    {[
      [-0.5, -0.5],
      [0.5, -0.5],
      [-0.5, 0.5],
      [0.5, 0.5],
    ].map(([x, z], i) => (
      <Box key={i} size={[0.12, 1.2, 0.12]} position={[x, 0.6, z]} color="#4A3424" line={0.02} />
    ))}
  </group>
);
// a price-tag style label living in the world (numbers belong on objects)
export const Tag = ({position, text, color = '#F2C230', w = 3.2, h = 1.1, rotation}) => {
  const map = tex('tag' + text + color, 512, Math.round((512 * h) / w), (c, W, H) => {
    c.fillStyle = color;
    c.fillRect(0, 0, W, H);
    c.strokeStyle = INK;
    c.lineWidth = 14;
    c.strokeRect(7, 7, W - 14, H - 14);
    c.fillStyle = INK;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    let fs = 130;
    c.font = `bold ${fs}px Oswald, Impact, sans-serif`;
    while (c.measureText(text).width > W - 50 && fs > 20) c.font = `bold ${(fs -= 6)}px Oswald, Impact, sans-serif`;
    c.fillText(text, W / 2, H / 2 + 4);
  });
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={map} toneMapped={false} />
    </mesh>
  );
};

// ---------- sets ----------
const Lights = ({sky = '#FFF4E2', ground = '#9C7B58', hemi = 1.15, key = 1.6, keyPos = [6, 14, 10], bg = '#BFD6E6'}) => (
  <>
    <color attach="background" args={[bg]} />
    <hemisphereLight args={[sky, ground, hemi]} />
    <directionalLight position={keyPos} intensity={key} color="#FFFFFF" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-18} shadow-camera-right={18} shadow-camera-top={18} shadow-camera-bottom={-18} />
  </>
);
const Room = ({W = 18, D = 14, H = 8, wall = '#E9D7B8', floor = '#C49A64', floorMap, wallMap}) => (
  <group>
    <Box size={[W, 0.4, D]} position={[0, -0.2, -D / 2 + 5]} color="#ffffff" map={floorMap || plankTex([4, 3], floor)} line={0} />
    <Box size={[W, H, 0.5]} position={[0, H / 2, -D + 5]} color="#ffffff" map={wallMap || plasterTex(wall, [3, 1.5])} line={0.06} />
    {[-1, 1].map((s) => (
      <Box key={s} size={[0.5, H, D]} position={[(s * W) / 2, H / 2, -D / 2 + 5]} color="#ffffff" map={wallMap || plasterTex(wall, [3, 1.5])} line={0.06} />
    ))}
    <Box size={[W, 0.6, 0.12]} position={[0, 0.3, -D + 5.3]} color="#7A5A3E" line={0.02} />
  </group>
);

// bank lobby: desk, guard, rows of empty chairs
export const LobbySet = ({f, guard = true, chairs = true}) => (
  <group>
    <Lights bg="#D9E4EE" />
    <Room W={20} D={16} wall="#DCE6EC" floorMap={concreteTex([5, 4], '#E8E2D4')} />
    <Box size={[10, 1.6, 0.2]} position={[0, 6.4, -10.7]} color="#1E4F86" line={0.04} />
    <Tag position={[0, 6.4, -10.55]} text="CENTRAL BANK" color="#1E4F86" w={9.6} h={1.4} />
    {guard && (
      <>
        <Desk position={[0, 0, -3]} w={5} />
        <Toon4 look={LOOKS4.guard} expr="smug" armL="present" armR="hips" position={[0.2, 0, -4.6]} t={f} />
      </>
    )}
    {chairs &&
      [-6, -3.6, -1.2, 1.2, 3.6, 6].map((x) =>
        [-2, -5].map((z) => <Chair key={x + '' + z} position={[x, 0, z]} color={z === -2 ? '#C8423A' : '#E58E5A'} />)
      )}
    <pointLight position={[0, 7, -2]} color="#FFF4E0" intensity={6} distance={24} decay={1.3} />
  </group>
);

// inside the grass shop: counter, grass samples, rug over the hole, ladder, calendar
export const ShopSet = ({f, rug = 1, hole = true, cal = 0, calPages, calYear, empty = false, officer = false, boss = false, night = false, dust = false, extra = null}) => (
  <group>
    <Lights bg={night ? '#1C2436' : '#E7D8BC'} hemi={night ? 0.55 : 1.1} key={night ? 0.5 : 1.5} />
    <Room W={18} D={14} wall="#F2C94C" />
    {/* counter and grass rolls: the cover story */}
    {!empty && (
      <>
        <Desk position={[5, 0, -6]} w={5} color="#7A9E4A" />
        {[-7, -5.6, -4.2].map((x, i) => (
          <group key={x} position={[x, 0.6, -7.5]} rotation={[0, 0, Math.PI / 2]}>
            <Part geo={GEO_3} color={i % 2 ? '#4FAE45' : '#3E9B3A'} line={0.03} />
          </group>
        ))}
      </>
    )}
    <Tag position={[0, 6.2, -8.7]} text="ARTIFICIAL GRASS" color="#2F7A3C" w={8} h={1.3} />
    <Calendar position={[-6.5, 4.6, -8.7]} pages={calPages || ['MAY', 'JUNE', 'JULY', 'AUGUST']} u={cal} />
    {/* rug, hole and ladder */}
    {hole && (
      <group position={[0, 0.02, -1]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.4, 2.4]} />
          <meshBasicMaterial color="#120C08" />
        </mesh>
        {[0, 1, 2].map((i) => (
          <Box key={i} size={[1.9, 0.12, 0.12]} position={[0, -0.3 - i * 0.7, -0.9]} color="#C49A64" line={0.02} />
        ))}
      </group>
    )}
    <group position={[(1 - rug) * -3.2, 0.06, -1 + (1 - rug) * 0.4]} rotation={[0, (1 - rug) * 0.4, 0]}>
      <Box size={[3.6, 0.1, 3]} position={[0, 0, 0]} color="#C8423A" map={tex('rug', 256, 256, (c, w, h) => {
        c.fillStyle = '#C8423A';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#F2C230';
        c.lineWidth = 10;
        c.strokeRect(16, 16, w - 32, h - 32);
        c.fillStyle = '#F2C230';
        for (let i = 0; i < 4; i++) {
          c.beginPath();
          c.moveTo(w / 2, 50 + i * 40);
          c.lineTo(w / 2 + 30, 70 + i * 40);
          c.lineTo(w / 2, 90 + i * 40);
          c.lineTo(w / 2 - 30, 70 + i * 40);
          c.fill();
        }
      })} line={0.03} />
    </group>
    {boss && <Toon4 look={LOOKS4.boss} expr="smug" armR="present" armL="hips" position={[2.8, 0, -2.2]} rotation={[0, -0.5, 0]} t={f} />}
    {officer && (
      <>
        <Desk position={[-2.5, 0, -4]} w={4.5} color="#9C6B3E" />
        {dust && (
          <mesh position={[-2.5, 2.22, -4]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[4.3, 1.6]} />
            <meshToonMaterial color="#F4F1EA" transparent opacity={0.9} />
          </mesh>
        )}
        <Toon4 look={LOOKS4.police} expr="worried" armR={{E: [0.9, 0.9, 0.5], W: [0.6 + 0.25 * Math.sin(f * 0.5), 0.75, 0.95], hand: 'grip'}} armL="hips" position={[-2.5, 0, -5.6]} rotation={[0, 0, 0]} lean={0.25} t={f} />
      </>
    )}
    <pointLight position={[0, 7, -2]} color={night ? '#FFD08A' : '#FFF4E0'} intensity={night ? 5 : 6} distance={22} decay={1.3} />
    {extra}
  </group>
);

// under the vault: the slab from below, a hydraulic jack pushing up; u drives cracks and the chunk
export const UnderVaultSet = ({f, u = 0, label = true}) => {
  const crack = clamp01((u - 0.3) / 0.4);
  const fall = clamp01((u - 0.7) / 0.3);
  return (
    <group>
      <color attach="background" args={['#1A120C']} />
      <hemisphereLight args={['#FFD9A8', '#3A2416', 0.6]} />
      <pointLight position={[2, 1.5, 3]} color="#FFD08A" intensity={8} distance={20} decay={1.3} />
      <pointLight position={[-2, 5, 2]} color="#DDEFFF" intensity={3} distance={14} decay={1.3} />
      {/* slab: 1 m of concrete with rebar ends showing */}
      <Box size={[14, 2.6, 6]} position={[0, 6.3, -2]} color="#ffffff" map={concreteTex([3, 1], '#AEB6B1')} line={0.06} />
      {Array.from({length: 9}, (_, i) => -5.6 + i * 1.4).map((x) => (
        <Part key={x} geo={GEO_4} color="#8A5A3C" line={0.015} position={[x, 5.6, -2]} rotation={[Math.PI / 2, 0, 0]} />
      ))}
      {label && <Tag position={[5.2, 6.3, 1.05]} text="1 METRE" color="#F2C230" w={2.6} h={0.9} />}
      {/* cracks spreading */}
      {crack > 0 &&
        [0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} position={[(i - 2) * 0.5 * crack, 5.0, 1.02]} rotation={[0, 0, (i - 2) * 0.6]}>
            <planeGeometry args={[0.08, 2.2 * crack]} />
            <meshBasicMaterial color={INK} />
          </mesh>
        ))}
      {/* the jack and drill pushing up */}
      <Box size={[1.6, 0.5, 1.6]} position={[0, 0.25, -1]} color="#C8423A" line={0.04} />
      <Part geo={GEO_5} color="#9AA3AA" line={0.03} position={[0, 2.8 + 0.25 * crack, -1]} />
      <Box size={[1.2, 0.35, 1.2]} position={[0, 5.0 + 0.25 * crack, -1]} color="#8D959C" line={0.03} />
      {fall > 0 && <Box size={[1.4, 0.8, 1.2]} position={[0.6 + fall * 1.2, 4.8 - fall * 4.2, 0]} rotation={[fall * 2, 0, fall * 1.4]} color="#AEB6B1" line={0.04} />}
      <Toon4 look={LOOKS4.digger1} expr="focused" armR={{E: [0.7, 0.8, 0.4], W: [0.22, 1.35 + 0.1 * crack, 0.95], hand: 'grip'}} armL={{E: [-0.7, 0.8, 0.4], W: [-0.22, 1.0 + 0.1 * crack, 0.95], hand: 'grip'}} lean={0.12} position={[1.3, 0, -0.75]} rotation={[0, -1.6, 0]} t={f} bob={-0.04 * Math.abs(Math.sin(f * 0.9))} />
    </group>
  );
};

// car dealer lot (sunny): shiny cars with SOLD tags, dealer, the thief with cash
export const DealerSet = ({f, sold = 0, thief = true, dealerExpr = 'happy', phone = false, slap = 0}) => (
  <group>
    <Sky />
    <hemisphereLight args={['#CFE9FF', '#9B7650', 1.3]} />
    <directionalLight position={[-20, 30, 25]} intensity={2.4} color="#FFF1D8" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-25} shadow-camera-right={25} shadow-camera-top={25} shadow-camera-bottom={-25} />
    <Box size={[80, 0.3, 60]} position={[0, -0.15, -15]} color="#ffffff" map={asphaltTex([8, 6])} line={0} />
    <Tag position={[0, 8.2, -16]} text="FORTALEZA CARS" color="#F2C230" w={10} h={1.8} />
    {[-10, -5, 0, 5, 10].map((x, i) => (
      <group key={x}>
        <Car position={[x, 0, -10]} rotation={[0, Math.PI / 2, 0]} color={['#D9443A', '#3E7BD6', '#F2C230', '#4FAE45', '#E58E5A'][i]} />
        {i < sold && <Tag position={[x, 3.4, -9]} text="SOLD" color="#C8423A" w={2.2} h={0.8} />}
      </group>
    ))}
    {[-14, 14].map((x) => (
      <Palm key={x} position={[x, 0, -14]} seed={x > 0 ? 4 : 9} />
    ))}
    {/* counter */}
    <Desk position={[0, 0, -2]} w={4.5} color="#E9E6DE" />
    {slap > 0 && <CashStack position={[0.2, 2.25, -2]} nx={2} ny={Math.ceil(slap * 3)} nz={2} />}
    <Toon4 look={LOOKS4.dealer} expr={dealerExpr} armR={phone ? 'chin' : 'present'} armL="hips" position={[0.4, 0, -3.8]} t={f} />
    {thief && <Toon4 look={LOOKS4.thief} expr="smug" armR="hold" armL="hips" position={[2.6, 0, 0.4]} rotation={[0, Math.PI - 0.6, 0]} t={f} />}
  </group>
);

// highway: transporter pulled over, police car with lights, officers
export const HighwaySet = ({f, open = 0, cuffs = false, siren = true}) => {
  const blink = Math.floor(f / 6) % 2;
  return (
    <group>
      <Sky />
      <fog attach="fog" args={['#D6EEF9', 60, 220]} />
      <hemisphereLight args={['#CFE9FF', '#9B7650', 1.3]} />
      <directionalLight position={[-20, 30, 25]} intensity={2.3} color="#FFF1D8" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={25} shadow-camera-bottom={-25} />
      <Box size={[200, 0.3, 14]} position={[0, -0.15, 0]} color="#ffffff" map={asphaltTex([16, 1])} line={0} />
      <Box size={[200, 0.3, 80]} position={[0, -0.2, -47]} color="#7FB05A" line={0} />
      <Grass area={[-40, 40, -12, -7.2, 0]} count={6000} t={f} height={0.9} seed={7} />
      <Transporter position={[-2, 0, -2.5]} />
      <PoliceCar position={[16, 0, -1.5]} rotation={[0, Math.PI, 0]} />
      {siren && <pointLight position={[16.2, 2.7, -1.5]} color={blink ? '#3D7BE0' : '#E04848'} intensity={10} distance={14} decay={1.4} />}
      {/* the opened car door with cash inside */}
      {open > 0 && <CashStack position={[3.6, 1.6, 1.0]} nx={2} ny={2} nz={2} />}
      <Toon4 look={LOOKS4.police} expr={open > 0 ? 'shocked' : 'focused'} armR={open > 0 ? 'up' : 'point'} armL="hips" position={[8, 0, 3]} rotation={[0, -0.7, 0]} t={f} />
      {cuffs &&
        [0, 1].map((i) => (
          <Toon4 key={i} look={i ? LOOKS4.digger2 : LOOKS4.boss} expr="worried" armR={{E: [0.5, 0.5, -0.4], W: [0.15, 0.25, -0.55], hand: 'grip'}} armL={{E: [-0.5, 0.5, -0.4], W: [-0.15, 0.25, -0.55], hand: 'grip'}} position={[2 + i * 2.2, 0, 3.5]} rotation={[0, -0.25, 0]} t={f + i * 30} />
        ))}
    </group>
  );
};

// courtroom: judge's bench, defendants' benches filling up, a board for the sentence
export const CourtSet = ({f, people = 0, board = null, gavel = 0, leader = false}) => {
  const n = Math.round(people);
  return (
    <group>
      <Lights bg="#E5D6BC" hemi={1.1} key={1.4} />
      <Room W={22} D={18} wall="#D9B98C" floorMap={plankTex([5, 4], '#A87A4E')} />
      {/* judge's bench */}
      <Box size={[8, 3.2, 2]} position={[0, 1.6, -9.5]} color="#7A4E2C" map={plankTex([2, 1], '#7A4E2C')} line={0.06} />
      <Toon4 look={LOOKS4.judge} expr="focused" armR={gavel > 0 ? 'up' : 'desk'} armL="desk" position={[0, 0.9, -10.6]} t={f} />
      {gavel > 0 && <Box size={[0.3, 0.3, 0.9]} position={[1.0, 3.6 + 0.6 * Math.abs(Math.sin(gavel * Math.PI * 2)), -9.3]} color="#5A3A20" line={0.02} />}
      {board && <Tag position={[-4.2, 6.4, -12.6]} text={board} color="#F7F3E8" w={4.6} h={1.5} />}
      {/* benches with defendants (backs to us, faces toward the judge) */}
      {[-2, 1, 4].map((z, row) => (
        <group key={z}>
          <Box size={[16, 0.3, 1]} position={[0, 1.1, z]} color="#9C6B3E" line={0.04} />
          {Array.from({length: 7}, (_, i) => i + row * 7)
            .filter((k) => k < n)
            .map((k) => (
              <Toon4 key={k} look={[LOOKS4.digger1, LOOKS4.digger2, LOOKS4.boss, LOOKS4.thief][k % 4]} expr="worried" position={[-6.6 + (k % 7) * 2.2, 0, z + 0.4]} rotation={[0, Math.PI, 0]} scale={0.9} t={f + k * 13} />
            ))}
        </group>
      ))}
      {leader && <Toon4 look={{...LOOKS4.boss, hat: 'cap', hatColor: '#1E1A16'}} expr="neutral" armR={{E: [0.5, 0.5, -0.4], W: [0.15, 0.25, -0.55], hand: 'grip'}} armL={{E: [-0.5, 0.5, -0.4], W: [-0.15, 0.25, -0.55], hand: 'grip'}} position={[0, 0, 3]} rotation={[0, Math.PI, 0]} t={f} />}
      <pointLight position={[0, 8, -4]} color="#FFF0D0" intensity={7} distance={26} decay={1.3} />
    </group>
  );
};

// Inside the tunnel, at its end: the concrete underside of the vault floor in the tunnel roof.
// u drives the break-through: the jack pushes, cracks spread, a chunk falls, light pours down from the vault.
// Used with TunnelSet (diggers off) so the scene is clearly the same tunnel.
export const BreakThrough = ({f, u = 0, label = false}) => {
  const crack = clamp01((u - 0.25) / 0.45);
  const fall = clamp01((u - 0.68) / 0.32);
  const open = fall > 0;
  const z = -6;
  return (
    <group>
      {/* the slab: concrete patch set into the dirt roof, with rebar ends */}
      <Box size={[5.4, 0.7, 4]} position={[0, 5.25, z]} color="#ffffff" map={concreteTex([1.5, 1], '#B9C1BC')} line={0.05} />
      {[-1.8, -0.6, 0.6, 1.8].map((x) => (
        <Box key={x} size={[0.09, 0.09, 4.1]} position={[x, 4.88, z]} color="#8A5A3C" line={0.01} />
      ))}
      {label && <Tag position={[0, 4.2, z + 2.05]} text="1 METRE OF CONCRETE" color="#F2C230" w={3.6} h={0.7} />}
      {/* cracks on the underside, spreading from the jack */}
      {crack > 0 &&
        [0, 1, 2, 3, 4, 5].map((i) => (
          <mesh key={i} position={[0, 4.88, z]} rotation={[-Math.PI / 2, 0, (i / 6) * Math.PI * 2]}>
            <planeGeometry args={[0.07, 2.4 * crack]} />
            <meshBasicMaterial color={INK} />
          </mesh>
        ))}
      {/* the hole and the light from the vault above */}
      {open && (
        <>
          <mesh position={[0, 4.87, z]} rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.75 * fall + 0.05, 24]} />
            <meshBasicMaterial color="#FFF7E0" toneMapped={false} />
          </mesh>
          <mesh position={[0, 2.5, z]}>
            <cylinderGeometry args={[0.75 * fall + 0.05, 1.3 * fall + 0.1, 4.8, 24, 1, true]} />
            <meshBasicMaterial color="#FFF3D0" transparent opacity={0.22 * fall} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
          </mesh>
          <pointLight position={[0, 4.2, z]} color="#FFF4DA" intensity={5 * fall} distance={14} decay={1.3} />
          <Box size={[0.9, 0.5, 0.8]} position={[0.5 + fall * 0.8, 4.6 - fall * 4.3, z + 0.3]} rotation={[fall * 2.4, 0, fall * 1.6]} color="#AEB6B1" line={0.03} />
        </>
      )}
      {/* hydraulic jack from the tunnel floor up to the slab */}
      <Box size={[1.2, 0.4, 1.2]} position={[0, 0.2, z]} color="#C8423A" line={0.04} />
      <Part geo={GEO_JACK} color="#9AA3AA" line={0.03} position={[0, 2.5 + 0.12 * crack, z]} />
      <Box size={[0.9, 0.3, 0.9]} position={[0, 4.75, z]} color="#8D959C" line={0.03} />
      {/* the digger pumps the jack with both hands on it (grip), face three-quarters to the camera */}
      <Toon4 look={LOOKS4.digger1} expr={open ? 'happy' : 'focused'} armR={{E: [0.75, 0.75, 0.35], W: [0.12, 0.95 + 0.16 * Math.sin(f * 0.5), 1.08], hand: 'grip'}} armL={{E: [-0.65, 0.75, 0.35], W: [0.36, 0.75 + 0.16 * Math.sin(f * 0.5), 1.1], hand: 'grip'}} lean={0.1 + 0.05 * Math.sin(f * 0.5)} position={[-1.25, 0, z - 0.6]} rotation={[0, 0.95, 0]} t={f} />
    </group>
  );
};
const GEO_JACK = new THREE.CylinderGeometry(0.28, 0.28, 4.6, 16);
