// @ts-nocheck
/**
 * అద్దం పట్టిన దొంగ — The Stolen Coin Pouch (StolenCoinsFilm.tsx)
 * Complete 66.5s animated 3D Short locked to the user's Telugu voiceover (vo_raw.mp3).
 * Features:
 *   - Plump bold-outlined Gold Coin Pouches (1 / 2 / 4 on table + tucked behind Landlord's dhoti waist!)
 *   - Inside-bolted wooden door (గడియ) & Courtyard Window (కిటికీ)
 *   - Landlord's wooden chair (hides tucked pouch while sitting -> LIVE Mirror reveals it when he stands!)
 *   - Expressive v7 characters (blinks, prayers, shock, fury, empty-hand shakes, triumph!)
 */
import React, {useEffect, useLayoutEffect, useMemo} from 'react';
import {createRoot} from 'react-dom/client';
import {Canvas, useThree} from '@react-three/fiber';
import * as T from 'three';
import {Reflector} from 'three/examples/jsm/objects/Reflector.js';
import {HalfMoustachePerson} from './HalfMoustacheCast';
import {WeddingLight, Wood, Arch, lensPass} from './WeddingFinish';
import {Contact} from './BapuraoDetails';
import {VillageSky2, Ground2, PaintedHouse, NeemTree, CoconutPalm, Fence, Firewood} from './VillageMore';
import {ClayPots, Charpai} from './VillageSets';
import {scFilm} from './stolen-coins-plan.mjs';
import {cue, pulse} from './wedding-motion.mjs';

const wood = '#763b29';
const ink = '#0A0807';
const brass = '#e3a545';
const rose = '#aa2244';
const jade = '#096560';
const cream = '#ffe8b8';
const range = (n) => Array.from({length: n}, (_, i) => i);

const TOON_RAMP = (() => {
  const t = new T.DataTexture(new Uint8Array([224, 246]), 2, 1, T.RedFormat);
  t.minFilter = T.NearestFilter;
  t.magFilter = T.NearestFilter;
  t.needsUpdate = true;
  return t;
})();

function Box({p, s, c, r = [0, 0, 0]}) {
  if (c === wood || c === '#9b5632') return <Wood p={p} s={s} c={c} r={r} />;
  return (
    <mesh position={p} rotation={r} castShadow receiveShadow>
      <boxGeometry args={s} />
      <meshStandardMaterial color={c} />
    </mesh>
  );
}

function Lathe({p, h, a, b = a, c, r = [0, 0, 0]}) {
  return (
    <mesh position={p} rotation={r} castShadow receiveShadow>
      <cylinderGeometry args={[a, b, h, 24]} />
      <meshStandardMaterial color={c} metalness={c === brass ? 0.36 : 0} roughness={0.5} />
    </mesh>
  );
}

function Oval({p, s, c, r = [0, 0, 0]}) {
  return (
    <mesh position={p} scale={s} rotation={r} castShadow>
      <sphereGeometry args={[1, 20, 14]} />
      <meshStandardMaterial color={c} />
    </mesh>
  );
}

/** Bold-outlined Gold Coin Pouch (బంగారు నాణేల సంచి) — unmistakable silhouette on table & tucked in dhoti! */
function CoinPouch({position = [0, 0, 0], scale = 1, rotY = 0}) {
  return (
    <group position={position} rotation={[0, rotY, 0]} scale={[scale, scale, scale]}>
      {/* Plump tied cloth sack body */}
      <mesh position={[0, 0.088, 0]} scale={[1.05, 0.96, 1.0]} castShadow>
        <sphereGeometry args={[0.092, 22, 16]} />
        <meshToonMaterial color="#E6B242" gradientMap={TOON_RAMP} />
      </mesh>
      <mesh position={[0, 0.088, 0]} scale={[1.13, 1.04, 1.08]}>
        <sphereGeometry args={[0.092, 22, 16]} />
        <meshBasicMaterial color={ink} side={T.BackSide} toneMapped={false} />
      </mesh>
      {/* Crimson tie ribbon around pouch neck */}
      <mesh position={[0, 0.155, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.054, 0.015, 10, 22]} />
        <meshToonMaterial color="#B82238" gradientMap={TOON_RAMP} />
      </mesh>
      <mesh position={[0, 0.155, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.054, 0.022, 10, 22]} />
        <meshBasicMaterial color={ink} side={T.BackSide} toneMapped={false} />
      </mesh>
      {/* Flared sack top collar */}
      <mesh position={[0, 0.188, 0]} castShadow>
        <cylinderGeometry args={[0.068, 0.044, 0.055, 18]} />
        <meshToonMaterial color="#F2C85B" gradientMap={TOON_RAMP} />
      </mesh>
      <mesh position={[0, 0.188, 0]} scale={[1.14, 1.06, 1.14]}>
        <cylinderGeometry args={[0.068, 0.044, 0.055, 18]} />
        <meshBasicMaterial color={ink} side={T.BackSide} toneMapped={false} />
      </mesh>
      {/* Gleaming gold coins peeking out the top! */}
      {[-0.022, 0.022, 0].map((cx, i) => (
        <mesh key={i} position={[cx, 0.214 + (i === 2 ? 0.008 : 0), i === 2 ? 0.016 : -0.008]} rotation={[0.22 * (i - 1), 0, 0.18 * (i - 1)]}>
          <cylinderGeometry args={[0.028, 0.028, 0.011, 16]} />
          <meshStandardMaterial color="#FFD24A" metalness={0.48} roughness={0.32} />
        </mesh>
      ))}
    </group>
  );
}

/** Pay Table displaying 1, 2, or 4 animated Gold Coin Pouches + Ledger Book */
function PouchTable({pouches = 2, dropU = [1, 1, 1, 1]}) {
  const slots = [
    [-0.02, 0.60, 0.06],
    [0.24, 0.60, 0.05],
    [0.44, 0.60, -0.05],
    [0.14, 0.60, -0.11],
  ];
  return (
    <group>
      <Box p={[0, 0.56, 0]} s={[1.32, 0.083, 0.62]} c={wood} />
      {[-1, 1].map((x) =>
        [-1, 1].map((z) => <Box key={x * 2 + z} p={[x * 0.56, 0.27, z * 0.23]} s={[0.075, 0.54, 0.075]} c="#381f29" />),
      )}
      {/* Red ledger book on left */}
      <Box p={[-0.38, 0.64, 0.02]} s={[0.36, 0.072, 0.39]} c="#882333" />
      <Box p={[-0.38, 0.646, 0.029]} s={[0.35, 0.04, 0.395]} c={cream} />
      <Box p={[-0.388, 0.681, 0.02]} s={[0.034, 0.012, 0.398]} c={brass} />
      {/* Gold Coin Pouches */}
      {slots.slice(0, pouches).map(([px, py, pz], idx) => {
        const d = dropU[idx] ?? 1;
        const lift = (1 - d) * 0.52;
        const squash = d > 0.85 && d < 1 ? 1 + 0.14 * Math.sin(((d - 0.85) / 0.15) * Math.PI) : 1;
        return (
          <group key={idx} position={[px, py + lift, pz]} scale={[squash, 2 - squash, squash]}>
            <CoinPouch scale={1.06} rotY={idx * 0.6} />
          </group>
        );
      })}
    </group>
  );
}

/** Landlord's carved wooden chair (backrest conceals the tucked pouch while seated -> stands up to reveal!) */
function LandlordChair({position = [-0.14, 0.08, -0.52]}) {
  return (
    <group position={position}>
      {/* Seat */}
      <Box p={[0, 0.44, 0]} s={[0.66, 0.08, 0.56]} c={wood} />
      <Box p={[0, 0.49, 0]} s={[0.60, 0.05, 0.50]} c="#9B1D36" />
      {/* 4 Legs */}
      {[-0.27, 0.27].map((x) =>
        [-0.22, 0.22].map((z) => <Lathe key={`${x}-${z}`} p={[x, 0.22, z]} a={0.032} h={0.44} c={wood} />),
      )}
      {/* Carved backrest (sits cleanly at y=0.48..1.02 so standing up exposes waist!) */}
      {[-0.27, 0.27].map((x) => (
        <Lathe key={x} p={[x, 0.76, -0.24]} a={0.032} h={0.62} c={wood} />
      ))}
      <Box p={[0, 0.96, -0.24]} s={[0.62, 0.12, 0.06]} c={wood} />
      <Box p={[0, 0.72, -0.24]} s={[0.56, 0.26, 0.045]} c="#9b5632" />
      {/* Carved backrest finials (armless royal chair — ZERO armrest-vs-sleeve clipping!) */}
      {[-0.27, 0.27].map((x) => (
        <Oval key={x} p={[x, 1.07, -0.24]} s={[0.044, 0.056, 0.044]} c={brass} />
      ))}
    </group>
  );
}

/** Heavy carved wooden room door with brass bolt (గడియ) visibly locked from inside! */
function LockedDoor({position = [-3.35, 0.08, -1.35]}) {
  return (
    <group position={position} rotation={[0, Math.PI / 4, 0]}>
      {/* Wall frame */}
      <Box p={[0, 1.35, -0.08]} s={[1.75, 2.7, 0.16]} c="#e3ac70" />
      <Box p={[0, 1.24, 0.02]} s={[1.18, 2.36, 0.10]} c="#4d261a" />
      {/* Double door panels */}
      {[-0.26, 0.26].map((x) => (
        <group key={x}>
          <Box p={[x, 1.22, 0.06]} s={[0.48, 2.18, 0.07]} c="#683322" />
          <Box p={[x, 1.72, 0.10]} s={[0.34, 0.65, 0.03]} c="#7d402a" />
          <Box p={[x, 0.78, 0.10]} s={[0.34, 0.65, 0.03]} c="#7d402a" />
        </group>
      ))}
      {/* Prominent Brass Inside Bolt (గడియ) — unmistakable closed lock! */}
      <Box p={[0, 1.18, 0.12]} s={[0.44, 0.075, 0.045]} c={brass} />
      <Box p={[-0.18, 1.18, 0.13]} s={[0.09, 0.13, 0.05]} c="#b88024" />
      <Box p={[0.18, 1.18, 0.13]} s={[0.09, 0.13, 0.05]} c="#b88024" />
      <Oval p={[0.06, 1.18, 0.16]} s={[0.035, 0.055, 0.035]} c="#ffd24a" />
      {/* Brass stud rows */}
      {[-0.36, 0.36].map((x) =>
        [0.55, 1.0, 1.5, 1.95].map((y) => <Oval key={`${x}-${y}`} p={[x, y, 0.11]} s={[0.024, 0.024, 0.015]} c={brass} />),
      )}
    </group>
  );
}

/** Carved village courtyard window (కిటికీ) where Clever Boy & villagers gather! */
function CourtyardWindow({position = [3.35, 0.08, -1.10]}) {
  return (
    <group position={position} rotation={[0, -Math.PI / 3.4, 0]}>
      {/* Wall surrounding window */}
      <Box p={[0, 0.45, 0]} s={[2.1, 0.9, 0.18]} c="#e3ac70" />
      <Box p={[0, 2.30, 0]} s={[2.1, 0.72, 0.18]} c="#e3ac70" />
      <Box p={[-0.86, 1.42, 0]} s={[0.38, 1.08, 0.18]} c="#e3ac70" />
      <Box p={[0.86, 1.42, 0]} s={[0.38, 1.08, 0.18]} c="#e3ac70" />
      {/* Window timber frame & wooden vertical bars */}
      <Box p={[0, 0.92, 0.04]} s={[1.42, 0.09, 0.22]} c={wood} />
      <Box p={[0, 1.94, 0.04]} s={[1.42, 0.09, 0.22]} c={wood} />
      {[-0.66, 0.66].map((x) => (
        <Box key={x} p={[x, 1.43, 0.04]} s={[0.09, 1.08, 0.22]} c={wood} />
      ))}
      {[-0.40, -0.14, 0.14, 0.40].map((x) => (
        <Lathe key={x} p={[x, 1.43, 0.02]} a={0.02} h={0.98} c="#381f29" />
      ))}
      {/* Open wooden shutters */}
      {[-0.86, 0.86].map((x) => (
        <Box key={x} p={[x, 1.43, 0.12]} s={[0.34, 0.98, 0.05]} c={jade} />
      ))}
    </group>
  );
}

/** Giant Ornate Courtyard Mirror — Real Three.js Reflector facing +Z */
function CourtyardMirror({position = [0, 1.24, -1.42]}) {
  const obj = useMemo(
    () =>
      new Reflector(new T.PlaneGeometry(1.56, 1.36), {
        textureWidth: 1536,
        textureHeight: 1536,
        color: 0xf0e6d8,
        clipBias: 0.002,
      }),
    [],
  );
  useEffect(
    () => () => {
      obj.geometry.dispose();
      obj.dispose();
    },
    [obj],
  );
  return (
    <group position={position}>
      <primitive object={obj} />
      <Box p={[0, 0, -0.055]} s={[1.76, 1.56, 0.085]} c={wood} />
      {[-1, 1].map((j) => (
        <group key={j}>
          <Box p={[j * 0.82, 0, 0.012]} s={[0.085, 1.54, 0.058]} c={wood} />
          <Box p={[0, j * 0.72, 0.014]} s={[1.72, 0.085, 0.062]} c={wood} />
          <Box p={[j * 0.775, 0, 0.038]} s={[0.018, 1.38, 0.018]} c={brass} />
          <Box p={[0, j * 0.678, 0.038]} s={[1.57, 0.018, 0.018]} c={brass} />
          <Lathe p={[j * 0.92, -0.18, 0]} h={1.96} a={0.044} c={wood} />
          <Box p={[j * 0.92, -1.12, 0.04]} s={[0.16, 0.12, 0.56]} c={wood} />
          <Oval p={[j * 0.92, 0.86, 0]} s={[0.064, 0.092, 0.064]} c={brass} />
        </group>
      ))}
      {[-1, 1].map((x) =>
        [-1, 1].map((y) => (
          <group key={2 * x + y} position={[x * 0.82, y * 0.72, 0.055]}>
            <Box p={[0, 0, 0]} s={[0.115, 0.115, 0.016]} c={brass} r={[0, 0, 0.785]} />
            <Oval p={[0, 0, 0.014]} s={[0.036, 0.036, 0.018]} c={rose} />
          </group>
        )),
      )}
      {range(13).map((j) => (
        <Box key={j} p={[(j - 6) * 0.105, 0.72, 0.048]} s={[0.03, 0.03, 0.008]} r={[0, 0, 0.785]} c={brass} />
      ))}
    </group>
  );
}

function Festoon({x = 0, y, z, w, count = 36}) {
  return (
    <group position={[x, y, z]}>
      {range(count + 1).map((i) => {
        const t = i / count;
        const h = -0.28 * Math.abs(Math.sin(t * Math.PI * 3));
        return (
          <group key={i} position={[(t - 0.5) * w, h, 0]}>
            <Oval p={[0, 0, 0]} s={[(w / count) * 0.64, 0.065, 0.058]} c={i % 6 === 0 ? rose : i % 2 ? '#ffbf24' : '#e76818'} />
            {i % 2 === 0 && <Oval p={[0, -0.105, 0]} s={[0.042, 0.108, 0.02]} r={[0, 0, 0.3]} c="#41662a" />}
          </group>
        );
      })}
    </group>
  );
}

function Pillar({x, z}) {
  return (
    <group position={[x, 0, z]}>
      <Lathe p={[0, 1.35, 0]} a={0.104} b={0.14} h={2.7} c={jade} />
      {[0.11, 0.27, 2.44, 2.61].map((y, i) => (
        <Lathe key={y} p={[0, y, 0]} a={i % 2 ? 0.168 : 0.19} h={i % 2 ? 0.095 : 0.18} c={i % 2 ? brass : wood} />
      ))}
      <Box p={[0, 0.08, 0]} s={[0.46, 0.16, 0.46]} c="#9d6651" />
    </group>
  );
}

/** Complete Animated Courtyard Environment */
function CourtyardSet({pouches = 2, dropU}) {
  return (
    <>
      <VillageSky2 />
      <Ground2 />
      {[
        [-7, -10, 5, 2.1],
        [-1, -13, 6, 2.2],
        [6, -11, 6, 1.9],
        [11, -6, 5, 2.3],
      ].map(([x, z, r, h]) => (
        <Oval key={x} p={[x, -0.18, z]} s={[r, h, r * 0.54]} c="#729466" />
      ))}
      <NeemTree position={[4.2, 0, -4.8]} seed={6} s={0.92} />
      <NeemTree position={[-4.7, 0, -2.6]} seed={12} s={0.95} />
      <CoconutPalm position={[4.6, 0, -3.9]} h={5.4} seed={3} />
      <PaintedHouse position={[-5.4, 0, -7.8]} wall="#ce986d" rotY={0.36} />
      <PaintedHouse position={[5.4, 0, -7.5]} wall="#e5a76e" rotY={-0.32} />

      {/* Mansion verandah */}
      <Arch />
      <PaintedHouse position={[0, 0, -5.25]} w={7.8} wall="#e3ac70" band="#884834" door="#183e44" verandah={false} />
      <PaintedHouse position={[0, 2.25, -5.45]} w={5.5} wall="#f3cf95" band="#97503b" door={jade} verandah={false} kolam={false} />
      <Box p={[0, 2.67, -2.6]} s={[8.1, 0.25, 2.45]} c={wood} />
      <Box p={[0, 2.59, -1.35]} s={[8.18, 0.085, 0.075]} c={brass} />
      {[-3.54, -1.78, 1.78, 3.54].map((x) => (
        <Pillar key={x} x={x} z={-1.72} />
      ))}
      <Festoon y={2.52} z={-1.29} w={7.9} count={60} />

      {/* Courtyard stone plinth + threshold rail + rangoli */}
      <Box p={[0, 0.04, -0.75]} s={[6.4, 0.08, 3.3]} c="#c49468" />
      <Box p={[0, 0.085, 0.90]} s={[6.44, 0.035, 0.14]} c="#9d6651" />
      {[-1, 1].map((j) => (
        <group key={j}>
          <Box p={[j * 2.15, 0.42, 1.02]} s={[2.0, 0.06, 0.07]} c={wood} />
          <Box p={[j * 2.15, 0.22, 1.02]} s={[2.0, 0.05, 0.06]} c={wood} />
          {[1.18, 2.15, 3.08].map((x) => (
            <Lathe key={x} p={[j * x, 0.30, 1.02]} a={0.04} h={0.56} c={wood} />
          ))}
        </group>
      ))}

      {/* Hero Props: Mirror, Locked Door, Courtyard Window, PayTable, Chair, Lamps, Chest */}
      <CourtyardMirror position={[0, 1.24, -1.42]} />
      <LockedDoor position={[-3.35, 0.08, -1.35]} />
      <CourtyardWindow position={[3.35, 0.08, -1.10]} />
      <LandlordChair position={[-0.14, 0.08, -0.56]} />
      <group position={[0, 0.08, 0.34]}>
        <PouchTable pouches={pouches} dropU={dropU} />
      </group>
      {[-1.32, 1.32].map((x) => (
        <group key={x} position={[x, 0.08, -1.25]}>
          <Lathe p={[0, 0.42, 0]} a={0.032} b={0.058} h={0.82} c={brass} />
          <Lathe p={[0, 0.05, 0]} a={0.14} b={0.18} h={0.08} c={brass} />
          <Lathe p={[0, 0.84, 0]} a={0.13} b={0.08} h={0.07} c={brass} />
          <Oval p={[0, 0.94, 0]} s={[0.038, 0.085, 0.038]} c="#ffba2e" />
        </group>
      ))}
      <group position={[-1.46, 0.08, 0.12]} rotation={[0, 0.32, 0]}>
        <Box p={[0, 0.21, 0]} s={[0.64, 0.42, 0.42]} c={wood} />
        <Box p={[0, 0.43, 0]} s={[0.68, 0.08, 0.46]} c="#9b5632" />
        <Box p={[0, 0.34, 0.22]} s={[0.10, 0.11, 0.025]} c={brass} />
        {[-0.22, 0.22].map((x) => (
          <Box key={x} p={[x, 0.22, 0]} s={[0.045, 0.46, 0.45]} c={brass} />
        ))}
      </group>

      {/* Rangoli + background village houses behind camera so the Mirror reflection looks rich */}
      <group position={[0, 0.008, 2.08]} rotation={[-Math.PI / 2, 0, 0]}>
        {[0.18, 0.56, 0.62].map((r) => (
          <mesh key={r}>
            <ringGeometry args={[r, r + 0.014, 64]} />
            <meshBasicMaterial color="#ffedca" />
          </mesh>
        ))}
        {range(12).map((i) => (
          <group key={i} rotation={[0, 0, (i * Math.PI) / 6]}>
            <mesh position={[0, 0.37, 0.002]} scale={[0.068, 0.16, 1]}>
              <ringGeometry args={[0.84, 1, 24]} />
              <meshBasicMaterial color={cream} />
            </mesh>
            <mesh position={[0, 0.37, 0.003]}>
              <circleGeometry args={[0.03, 16]} />
              <meshBasicMaterial color={i % 2 ? rose : '#ffb934'} />
            </mesh>
          </group>
        ))}
      </group>
      <Charpai position={[-2.75, 0, 2.15]} rotY={0.42} />
      <ClayPots position={[2.35, 0, 1.85]} />
      <Firewood position={[2.95, 0, 2.75]} />
      <Fence from={[-7, 6.8]} to={[6.25, 6.8]} n={15} />
      <NeemTree position={[-3.55, 0, 7.15]} seed={21} s={0.86} />
      <PaintedHouse position={[-5.2, 0, 9.8]} rotY={Math.PI + 0.28} wall="#e29b76" door="#76392c" />
      <PaintedHouse position={[0.4, 0, 9.5]} rotY={Math.PI} wall="#e7ad66" door={jade} />
    </>
  );
}

/** Animated actor wrapper with natural breathing + optional hidden gold pouch tucked into Landlord's dhoti waist! */
function Actor({
  id,
  x = 0,
  y = 0,
  z = 0,
  yaw = 0,
  face = 'calm',
  armL = 'rest',
  armR = 'rest',
  headPitch = 0,
  headYaw = 0,
  headRoll = 0,
  motion,
  clock = 0,
  tuckedPouch = false,
}) {
  const merged = {
    leftFoot: [-0.01, 0, -0.02],
    rightFoot: [0.014, 0, 0.036],
    ...(motion || {}),
    drop: 0,
  };
  return (
    <group position={[x, y, z]}>
      <Contact />
      <group rotation={[0, T.MathUtils.degToRad(yaw), 0]}>
        <HalfMoustachePerson
          id={id}
          state="full"
          face={face}
          rotY={0}
          armL={armL}
          armR={armR}
          headPitch={headPitch}
          headYaw={headYaw}
          headRoll={headRoll}
          motion={merged}
        />
        {/* Stolen Gold Coin Pouch tucked visibly right into the back of Landlord's dhoti waist! */}
        {tuckedPouch && (
          <group position={[0.05, 0.45 - (merged.drop || 0), -0.22]} rotation={[-0.22, 0.15, 0.12]}>
            <CoinPouch scale={0.94} />
          </group>
        )}
      </group>
    </group>
  );
}

/** 18-Shot Story Choreography synced to vo_raw.mp3 */
function StoryScene({plan, s}) {
  const {n, t} = plan;
  const u = (a, d) => cue(t, a, d);
  const p = (a, d) => pulse(t, a, d);

  // Determine how many pouches sit on the PayTable for each shot
  let pouches = 1;
  let dropU = [1, 1, 1, 1];
  if (n === 0) pouches = t < 1.85 ? 2 : 1;
  else if (n === 3 || n === 4) pouches = 2;
  else if (n === 16) {
    pouches = 4;
    dropU = [1, u(0.25, 0.42), u(1.25, 0.42), u(1.85, 0.42)];
  } else if (n === 17) pouches = 4;

  // Landlord sitting vs standing (seated y=-0.06 tucked against chair; stands up & steps fully clear of chair in Shot 15!)
  const standUp = n < 15 ? 0 : n === 15 ? u(0.85, 0.95) : 1;
  const landlordY = 0.08 - 0.08 * (1 - standUp);
  const landlordZ = n === 15 ? -0.46 + 0.14 * standUp : n >= 16 ? -0.34 : -0.46;
  const landlordX = n === 15 ? -0.14 + 0.84 * u(0.95, 1.05) : -0.14;
  // Stolen pouch is tucked into Landlord's dhoti from Shot 0 (t>=1.85) through Shot 15!
  const hasTucked = (n === 0 && t >= 1.85) || [1, 2, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].includes(n);

  // Landlord acting per shot
  let lFace = 'smug', lYaw = 10, lPitch = 0, lHeadYaw = 0, lRoll = 0, lArmL = 'hips', lArmR = 'show', lMotion = {};
  if (n === 0) {
    lFace = t < 1.6 ? 'smug' : t < 1.9 ? 'blink' : 'shock';
    lArmR = t < 1.85 ? 'show' : 'hips';
    lMotion = {drop: 0.03 * p(1.85, 0.45)};
  } else if (n === 2) {
    lFace = 'doubt';
    lHeadYaw = -12 + 24 * u(0.2, 1.1);
  } else if (n === 4) {
    lFace = t < 1.2 ? 'smug' : t < 3.4 ? 'talk_smug' : 'smug';
    lHeadYaw = -10 + 22 * Math.sin(t * 1.4);
    lMotion = {armR: {from: 'show', to: 'up', u: p(0.8, 2.2)}};
  } else if (n === 5) {
    lFace = 'shock';
    lArmL = 'hips'; lArmR = 'show';
    lMotion = {drop: 0.035 * p(0.2, 0.5)};
  } else if (n === 6) {
    lFace = t < 0.8 ? 'furious' : t < 2.9 ? 'talk_warn' : 'furious';
    lPitch = -6 + 10 * Math.sin(t * 7.5);
    lHeadYaw = -14 + 28 * Math.sin(t * 2.8);
    lMotion = {lean: 0.09 * p(0.3, 2.6), armR: {from: 'hips', to: 'finger', u: u(0.2, 0.5)}};
  } else if (n === 7) {
    lFace = t < 2.2 ? 'talk_warn' : 'warning';
    lHeadYaw = 10 - 20 * u(0.4, 1.8);
    lMotion = {lean: 0.07, armL: {from: 'hips', to: 'show', u: u(0.2, 0.6)}, armR: {from: 'finger', to: 'up', u: u(0.8, 0.8)}};
  } else if (n === 12) {
    lFace = 'talk_smug';
    lHeadYaw = -8 + 16 * u(0.2, 1.1);
    lMotion = {lean: -0.05, armR: {from: 'hips', to: 'belly', u: u(0.15, 0.6)}};
  } else if (n === 14) {
    lFace = t < 1.5 ? 'shock' : t < 3.1 ? 'worried' : 'pleading';
    lHeadYaw = Math.sin(t * 6.5) * 14 * p(1.4, 2.0);
    lPitch = 4 + 6 * u(0.5, 1.5);
    lMotion = {sway: 0.028 * Math.sin(t * 7), armL: 'hips', armR: 'belly'};
  } else if (n === 15) {
    lFace = t < 2.4 ? 'worried' : 'shock';
    lYaw = 10 - 38 * u(1.2, 1.3);
    lHeadYaw = 42 * u(2.4, 1.1);
    lArmL = 'hips'; lArmR = 'hips';
    lMotion = {lean: -0.06 * p(1.1, 1.2)};
  } else if (n === 16) {
    lFace = 'pleading';
    lPitch = 14;
    lArmL = 'pray'; lArmR = 'pray';
    lMotion = {lean: 0.08};
  } else if (n === 17) {
    lFace = t < 2.8 ? 'talk_warn' : 'furious';
    lHeadYaw = -8 + 18 * Math.sin(t * 5);
    lMotion = {lean: 0.08 * p(0.2, 2.6), armR: {from: 'hips', to: 'finger', u: u(0.2, 0.5)}};
  }

  // Workers acting — tightly clustered at x = -0.58, 0, +0.58 so ALL 3 fit 100% inside 9:16!
  const faceFront = [3, 8, 9, 16].includes(n);
  const workers = [
    {id: 'carpenter', x: -0.58, z: 1.82, yaw: faceFront ? 14 : 168},
    {id: 'farmer', x: 0.0, z: 1.94, yaw: faceFront ? 0 : 180},
    {id: 'elder', x: 0.58, z: 1.82, yaw: faceFront ? -14 : -168},
  ];

  // Clever Boy placement (at window w/ crowd in Shot 10, cleanly centered in Shots 11, 13, 17b!)
  const showClever = n >= 10;
  const cleverPos =
    n === 10
      ? {x: 3.16, y: 0.0, z: -0.78, yaw: -58}
      : n === 17 && t >= 3.0
        ? {x: 0.24, y: 0.0, z: 1.06, yaw: 16}
        : n === 16
          ? {x: 1.08, y: 0.0, z: 1.62, yaw: -22}
          : {x: 0.42, y: 0.0, z: 1.08, yaw: n === 11 || n === 13 ? -10 : -148};

  // Hide workers in close-up shots where they'd overlap Clever Boy or clip behind camera!
  const showWorkers = ![0, 5, 11, 13, 15].includes(n) && !(n === 16 && t < 2.6) && !(n === 17 && t >= 3.0);
  // Hide Landlord in Shot 4 (front-on 3-worker prayer shot) so he doesn't clip the camera at z=-0.78!
  const showLandlord = n !== 4;

  let cFace = 'wit_smirk', cArmL = 'hips', cArmR = 'finger', cYaw = cleverPos.yaw, cHeadYaw = 0, cMotion = {};
  if (n === 10) {
    cFace = 'idea';
    cMotion = {lean: 0.08, armR: {from: 'rest', to: 'show', u: u(0.6, 1.0)}};
  } else if (n === 11) {
    cFace = t < 1.2 ? 'wit_smirk' : t < 4.2 ? 'talk_smug' : 'wit_smirk';
    cHeadYaw = -10 + 18 * Math.sin(t * 1.8);
    cMotion = {sway: 0.03 * Math.sin(t * 3), armR: {from: 'show', to: 'finger', u: u(0.8, 0.7)}};
  } else if (n === 13) {
    cFace = t < 1.6 ? 'talk_smug' : 'wit_smirk';
    cHeadYaw = -14 + 26 * u(0.3, 1.2);
    cMotion = {armR: {from: 'show', to: 'finger', u: u(0.2, 0.6)}};
  } else if (n === 16) {
    cFace = 'laugh';
    cArmR = 'up'; cArmL = 'hips';
  } else if (n === 17) {
    cFace = t < 3.0 ? 'wit_smirk' : t < 5.8 ? 'talk_smug' : 'laugh';
    cHeadYaw = t >= 3.0 ? -12 + 22 * Math.sin((t - 3.0) * 1.6) : 0;
    cMotion = {
      sway: 0.035 * Math.sin(t * 3.5),
      armR: {from: 'hips', to: 'finger', u: u(3.2, 0.6)},
      armL: {from: 'hips', to: 'show', u: u(4.4, 0.7)},
    };
  }

  return (
    <>
      <CourtyardSet pouches={pouches} dropU={dropU} />

      {/* Landlord */}
      {showLandlord && (
        <Actor
          id="landlord"
          x={landlordX}
          y={landlordY}
          z={landlordZ}
          yaw={lYaw}
          face={lFace}
          headPitch={lPitch}
          headYaw={lHeadYaw}
          headRoll={lRoll}
          armL={lArmL}
          armR={lArmR}
          motion={lMotion}
          clock={s}
          tuckedPouch={hasTucked}
        />
      )}

      {/* 3 Workers (all 3 clustered cleanly inside 9:16; hidden only when camera is tight on table/boy/mirror) */}
      {showWorkers &&
        workers.map((w, j) => {
          let wFace = 'worried', wArmL = 'rest', wArmR = 'rest', wMotion = {}, wPitch = 0, wHeadYaw = 0;
          if (n === 3) {
            wFace = j === 1 ? 'laugh' : 'pleased';
            wArmL = 'show'; wArmR = 'up';
            wMotion = {sway: 0.022 * Math.sin(s * 2.6 + j)};
          } else if (n === 4) {
            const pray = u(1.2 + j * 0.2, 0.9);
            wFace = t < 1.3 + j * 0.2 ? 'calm' : 'blink';
            wPitch = 14 * pray;
            wMotion = {armL: {from: 'rest', to: 'pray', u: pray}, armR: {from: 'rest', to: 'pray', u: pray}, lean: 0.06 * pray};
          } else if (n === 5) {
            wFace = 'shock';
            wMotion = {armL: 'palms', armR: 'palms'};
          } else if (n === 8) {
            wFace = j === 2 ? 'pleading' : 'worried';
            wHeadYaw = Math.sin(t * 7 + j) * 14;
            wMotion = {
              sway: 0.035 * Math.sin(t * 6 + j),
              armL: {from: 'show', to: 'palms', u: 0.5 + 0.5 * Math.sin(t * 8 + j)},
              armR: {from: 'show', to: 'palms', u: 0.5 - 0.5 * Math.sin(t * 8 + j)},
            };
          } else if (n === 9) {
            wFace = 'worried';
            wPitch = 16;
            wMotion = {lean: 0.06, armL: 'belly', armR: 'belly'};
          } else if (n === 16) {
            const cheer = u(2.4 + j * 0.15, 0.5);
            wFace = t < 2.3 ? 'idea' : j === 1 ? 'pleased' : 'laugh';
            wMotion = {
              sway: 0.028 * Math.sin(t * 5 + j),
              armL: {from: 'show', to: 'up', u: cheer},
              armR: {from: 'show', to: 'up', u: cheer},
            };
          } else if (n === 17) {
            wFace = 'pleased';
            wArmL = 'hips'; wArmR = 'show';
          }
          return (
            <Actor
              key={w.id}
              id={w.id}
              x={w.x}
              z={w.z}
              yaw={w.yaw}
              face={wFace}
              headPitch={wPitch}
              headYaw={wHeadYaw}
              armL={wArmL}
              armR={wArmR}
              motion={wMotion}
              clock={s}
            />
          );
        })}

      {/* Clever Boy + Extra Villagers peering through the window together in Shot 10 ("ఊరంతా కిటికీ దగ్గర చేరింది") */}
      {showClever && n !== 15 && (
        <Actor
          id="clever"
          x={cleverPos.x}
          y={cleverPos.y}
          z={cleverPos.z}
          yaw={cYaw}
          face={cFace}
          headYaw={cHeadYaw}
          armL={cArmL}
          armR={cArmR}
          motion={cMotion}
          clock={s}
        />
      )}
      {n === 10 && (
        <>
          <Actor id="barber" x={3.62} y={0.0} z={-1.32} yaw={-62} face="shock" armL="hips" armR="show" clock={s} />
          <Actor id="groom" x={3.65} y={0.0} z={-0.38} yaw={-64} face="doubt" armL="rest" armR="hips" clock={s} />
        </>
      )}
    </>
  );
}

function Capture({req, plan}) {
  const {gl, scene, camera} = useThree();
  const paint = useMemo(lensPass, []);
  useLayoutEffect(() => {
    const [eye, target, fov] = plan.camera;
    camera.position.set(...eye);
    camera.lookAt(...target);
    Object.assign(camera, {near: 0.026, far: 350, fov});
    camera.updateProjectionMatrix();
    const id = requestAnimationFrame(() => {
      try {
        const g = gl.getContext();
        const gpu = g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL);
        if (!gpu.includes('4050')) throw Error(gpu);
        camera.userData.focus = camera.position.distanceTo(new T.Vector3(...target));
        paint(gl, scene, camera, req.s);
        req.resolve([gpu, gl.domElement.toDataURL('image/jpeg', 0.955).split(',')[1]]);
      } catch (e) {
        req.reject(e);
      }
    });
    return () => cancelAnimationFrame(id);
  }, [req]);
  return null;
}

const root = createRoot(document.getElementById('app')!);
window.frame = ([s, w, h]) =>
  new Promise((resolve, reject) => {
    const plan = scFilm(s);
    root.render(
      <div style={{width: w, height: h}}>
        <Canvas
          flat
          shadows
          dpr={1}
          frameloop="never"
          gl={{preserveDrawingBuffer: true, powerPreference: 'high-performance', antialias: true}}
        >
          <WeddingLight />
          <StoryScene plan={plan} s={s} />
          <Capture req={{resolve, reject, s}} plan={plan} />
        </Canvas>
      </div>,
    );
  });
