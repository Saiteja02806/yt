// @ts-nocheck
/**
 * అద్దం పట్టిన దొంగ — The Stolen Coin Stack (StolenCoins.tsx)
 * Dedicated character wrappers, hidden-coin prop, and Courtyard + Real Mirror Mystery Set.
 * 100% reuses our polished v7 HalfMoustacheCast characters and village architecture!
 */
import React, {useEffect, useMemo} from 'react';
import * as T from 'three';
import {Reflector} from 'three/examples/jsm/objects/Reflector.js';
import {HalfMoustachePerson} from './HalfMoustacheCast';
import {WeddingLight, Wood, Arch, PortraitFloor} from './WeddingFinish';
import {Contact} from './BapuraoDetails';
import {VillageSky2, Ground2, PaintedHouse, NeemTree, CoconutPalm, Fence, Firewood} from './VillageMore';
import {ClayPots, Charpai} from './VillageSets';
import {PayTable} from './HalfMoustache';

const wood = '#763b29';
const ink = '#381f29';
const brass = '#e3a545';
const rose = '#aa2244';
const jade = '#096560';
const cream = '#ffe8b8';
const range = (n) => Array.from({length: n}, (_, i) => i);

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

/** Bold-outlined 5-coin gold stack prop (held behind Landlord's back & reflected live in the mirror!) */
export function HeldCoinStack({position = [0, 0.04, 0]}) {
  return (
    <group position={position} name="stolen-stack">
      {range(5).map((j) => (
        <group key={j} position={[0, j * 0.029, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.078, 0.078, 0.026, 28]} />
            <meshStandardMaterial color="#efb538" metalness={0.35} roughness={0.42} />
          </mesh>
          <mesh scale={[1.10, 1.18, 1.10]}>
            <cylinderGeometry args={[0.078, 0.078, 0.026, 28]} />
            <meshBasicMaterial color="#0A0807" side={T.BackSide} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Stolen-Coins character wrapper (always full moustache for Landlord, zero barber towel for Clever Villager) */
export function SCPlayer({
  id,
  x = 0,
  z = 0,
  yaw = 0,
  face,
  armL,
  armR,
  headPitch = 0,
  headYaw = 0,
  headRoll = 0,
  motion,
  holdingCoins = false,
}) {
  const defaults = {
    landlord: ['smug', 'hips', 'show'],
    clever: ['wit_smirk', 'hips', 'finger'],
    carpenter: ['worried', 'hips', 'rest'],
    farmer: ['worried', 'rest', 'palms'],
    elder: ['doubt', 'rest', 'belly'],
  };
  const [f, l, r] = defaults[id] || ['calm', 'rest', 'rest'];
  const baseMotion = {
    leftFoot: [-0.01, 0, -0.02],
    rightFoot: [0.014, 0, 0.036],
    // When Landlord secretly hides the stolen coin stack behind his back, tuck his right hand cleanly behind him
    // so it is invisible from the front yet gleaming in the courtyard mirror behind him!
    ...(holdingCoins ? {rightHand: [0.06, 0.56, -0.26]} : {}),
  };
  const merged = {...baseMotion, ...(motion || {})};
  return (
    <group position={[x, 0, z]}>
      <Contact />
      <HalfMoustachePerson
        id={id}
        state="full"
        face={face || f}
        rotY={yaw}
        armL={armL || l}
        armR={armR || r}
        headPitch={headPitch}
        headYaw={headYaw}
        headRoll={headRoll}
        motion={merged}
        propR={holdingCoins ? <HeldCoinStack position={[0, 0.03, -0.02]} /> : undefined}
      />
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

/** Hero Giant Ornate Courtyard Mirror — Real Three.js Reflector facing +Z */
function CourtyardMirror({position = [0, 1.18, -1.45]}) {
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
      {/* Backing board & heavy carved wood + brass frame */}
      <Box p={[0, 0, -0.055]} s={[1.76, 1.56, 0.085]} c={wood} />
      {[-1, 1].map((j) => (
        <group key={j}>
          <Box p={[j * 0.82, 0, 0.012]} s={[0.085, 1.54, 0.058]} c={wood} />
          <Box p={[0, j * 0.72, 0.014]} s={[1.72, 0.085, 0.062]} c={wood} />
          <Box p={[j * 0.775, 0, 0.038]} s={[0.018, 1.38, 0.018]} c={brass} />
          <Box p={[0, j * 0.678, 0.038]} s={[1.57, 0.018, 0.018]} c={brass} />
          {/* Tall side stand posts + brass finials */}
          <Lathe p={[j * 0.92, -0.18, 0]} h={1.96} a={0.044} c={wood} />
          <Box p={[j * 0.92, -1.12, 0.04]} s={[0.16, 0.12, 0.56]} c={wood} />
          <Oval p={[j * 0.92, 0.86, 0]} s={[0.064, 0.092, 0.064]} c={brass} />
        </group>
      ))}
      {/* Ornate corner brass & ruby medallions */}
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

/** Wooden treasure chest + low courtyard threshold rail showing clearly that workers never stepped inside! */
function CourtyardProps({stacks = 2}) {
  return (
    <group>
      {/* Raised warm stone verandah plinth under Landlord, Mirror & PayTable */}
      <Box p={[0, 0.04, -0.75]} s={[6.2, 0.08, 3.3]} c="#c49468" />
      <Box p={[0, 0.085, 0.90]} s={[6.24, 0.035, 0.14]} c="#9d6651" />

      {/* Low wooden threshold railing at z = 1.05 with open center gap */}
      {[-1, 1].map((j) => (
        <group key={j}>
          <Box p={[j * 2.05, 0.42, 1.02]} s={[2.0, 0.06, 0.07]} c={wood} />
          <Box p={[j * 2.05, 0.22, 1.02]} s={[2.0, 0.05, 0.06]} c={wood} />
          {[1.1, 2.05, 2.98].map((x) => (
            <Lathe key={x} p={[j * x, 0.30, 1.02]} a={0.04} h={0.56} c={wood} />
          ))}
        </group>
      ))}

      {/* Hero PayTable right in front of the Landlord & Giant Mirror */}
      <group position={[0, 0.08, 0.34]}>
        <PayTable stacks={stacks} />
      </group>

      {/* Ornate Brass Standing Oil Lamps flanking the mirror */}
      {[-1.32, 1.32].map((x) => (
        <group key={x} position={[x, 0.08, -1.25]}>
          <Lathe p={[0, 0.42, 0]} a={0.032} b={0.058} h={0.82} c={brass} />
          <Lathe p={[0, 0.05, 0]} a={0.14} b={0.18} h={0.08} c={brass} />
          <Lathe p={[0, 0.84, 0]} a={0.13} b={0.08} h={0.07} c={brass} />
          <Oval p={[0, 0.94, 0]} s={[0.038, 0.085, 0.038]} c="#ffba2e" />
        </group>
      ))}

      {/* Landlord's brass-bound wooden coin chest beside the table */}
      <group position={[-1.42, 0.08, 0.12]} rotation={[0, 0.32, 0]}>
        <Box p={[0, 0.21, 0]} s={[0.64, 0.42, 0.42]} c={wood} />
        <Box p={[0, 0.43, 0]} s={[0.68, 0.08, 0.46]} c="#9b5632" />
        <Box p={[0, 0.34, 0.22]} s={[0.10, 0.11, 0.025]} c={brass} />
        {[-0.22, 0.22].map((x) => (
          <Box key={x} p={[x, 0.22, 0]} s={[0.045, 0.46, 0.45]} c={brass} />
        ))}
      </group>

      {/* Courtyard Rangoli right where the workers stand outside the threshold */}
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
    </group>
  );
}

/** Complete Stolen Coin Stack Courtyard & Mansion Mystery Set */
export function StolenCoinsCourtyard({stacks = 2}) {
  return (
    <>
      <VillageSky2 />
      <Ground2 />
      {/* Soft distant hills & lush village foliage */}
      {[
        [-7, -10, 5, 2.1],
        [-1, -13, 6, 2.2],
        [6, -11, 6, 1.9],
        [11, -6, 5, 2.3],
      ].map(([x, z, r, h]) => (
        <Oval key={x} p={[x, -0.18, z]} s={[r, h, r * 0.54]} c="#729466" />
      ))}
      <NeemTree position={[3.6, 0, -4.8]} seed={6} s={0.92} />
      <NeemTree position={[-4.5, 0, -2.6]} seed={12} s={0.95} />
      <CoconutPalm position={[4.1, 0, -3.9]} h={5.4} seed={3} />
      <PaintedHouse position={[-5.1, 0, -7.8]} wall="#ce986d" rotY={0.36} />
      <PaintedHouse position={[5.2, 0, -7.5]} wall="#e5a76e" rotY={-0.32} />

      {/* Landlord's Decorated Mansion Verandah behind the Mirror */}
      <Arch />
      <PaintedHouse position={[0, 0, -5.25]} w={7.8} wall="#e3ac70" band="#884834" door="#183e44" verandah={false} />
      <PaintedHouse position={[0, 2.25, -5.45]} w={5.5} wall="#f3cf95" band="#97503b" door={jade} verandah={false} kolam={false} />
      <Box p={[0, 2.67, -2.6]} s={[8.1, 0.25, 2.45]} c={wood} />
      <Box p={[0, 2.59, -1.35]} s={[8.18, 0.085, 0.075]} c={brass} />
      {[-3.54, -1.78, 1.78, 3.54].map((x) => (
        <Pillar key={x} x={x} z={-1.72} />
      ))}
      <Festoon y={2.52} z={-1.29} w={7.9} count={60} />

      {/* Outer courtyard props (charpai, clay pots, fence, houses behind camera for rich mirror reflections!) */}
      <Charpai position={[-2.65, 0, 1.9]} rotY={0.42} />
      <ClayPots position={[2.25, 0, 1.65]} />
      <Firewood position={[2.85, 0, 2.65]} />
      <Fence from={[-7, 6.8]} to={[6.25, 6.8]} n={15} />
      <NeemTree position={[-3.55, 0, 7.15]} seed={21} s={0.86} />
      <PaintedHouse position={[-5.2, 0, 9.8]} rotY={Math.PI + 0.28} wall="#e29b76" door="#76392c" />
      <PaintedHouse position={[0.4, 0, 9.5]} rotY={Math.PI} wall="#e7ad66" door={jade} />

      {/* Hero Courtyard Mirror + PayTable + Threshold */}
      <CourtyardMirror position={[0, 1.24, -1.42]} />
      <CourtyardProps stacks={stacks} />
    </>
  );
}

/** Board preview views for cast.jpg & sets.jpg */
export const SC_VIEWS = {
  portrait: [[0, 1.06, 3.13], [0, 0.749, 0], 32],
  hook_full: [[0.35, 1.28, 2.15], [0.08, 0.88, -0.35], 40],
  hook_gone: [[0.35, 1.28, 2.15], [0.08, 0.88, -0.35], 40],
  courtyard_wide: [[2.55, 1.85, 5.15], [0, 0.95, 0.45], 42],
  accusation: [[1.95, 1.48, 3.55], [-0.15, 0.95, 0.35], 40],
  mirror_reveal: [[-0.58, 1.16, 1.02], [-0.08, 0.92, -1.42], 38],
  payoff: [[0.08, 1.62, 5.35], [0, 0.95, 0.65], 44],
};

export function SCDesign({view, role = 'landlord', angle = 0}) {
  if (view === 'portrait') {
    return (
      <>
        <WeddingLight studio />
        <PortraitFloor />
        <SCPlayer
          id={role}
          yaw={angle}
          holdingCoins={role === 'landlord' && angle > 90}
          face={
            role === 'landlord'
              ? angle > 90
                ? 'smug'
                : 'warning'
              : role === 'clever'
                ? 'wit_smirk'
                : role === 'elder'
                  ? 'doubt'
                  : 'worried'
          }
        />
      </>
    );
  }

  return (
    <>
      <WeddingLight />
      <StolenCoinsCourtyard stacks={view === 'hook_full' || view === 'payoff' ? 2 : 1} />

      {/* Hook with 2 stacks: Landlord standing smugly behind table, Mirror gleaming behind him */}
      {view === 'hook_full' && (
        <group position={[0, 0.08, 0]}>
          <SCPlayer id="landlord" x={-0.18} z={-0.42} yaw={8} face="smug" armL="hips" armR="show" />
        </group>
      )}

      {/* Hook after 1 stack vanishes: Landlord hiding stolen stack behind his back (visible in mirror!) */}
      {view === 'hook_gone' && (
        <group position={[0, 0.08, 0]}>
          <SCPlayer id="landlord" x={-0.18} z={-0.42} yaw={14} face="shock" armL="hips" armR="rest" holdingCoins />
        </group>
      )}

      {/* Courtyard Wide: Landlord on verandah, 3 workers clearly outside the threshold! */}
      {view === 'courtyard_wide' && (
        <>
          <group position={[0, 0.08, 0]}>
            <SCPlayer id="landlord" x={-0.15} z={-0.40} yaw={12} face="furious" armL="hips" armR="show" holdingCoins />
          </group>
          <SCPlayer id="carpenter" x={-0.95} z={2.05} yaw={158} face="worried" armL="palms" armR="palms" />
          <SCPlayer id="farmer" x={0.05} z={2.25} yaw={180} face="pleading" armL="palms" armR="palms" />
          <SCPlayer id="elder" x={1.02} z={2.02} yaw={-155} face="doubt" armL="rest" armR="show" />
        </>
      )}

      {/* Accusation + Clever Villager arriving & pointing at Mirror */}
      {view === 'accusation' && (
        <>
          <group position={[0, 0.08, 0]}>
            <SCPlayer id="landlord" x={-0.18} z={-0.40} yaw={22} face="furious" armL="hips" armR="show" holdingCoins />
          </group>
          <SCPlayer id="clever" x={0.85} z={1.32} yaw={-148} face="wit_smirk" armL="hips" armR="finger" />
          <SCPlayer id="carpenter" x={-1.08} z={1.72} yaw={138} face="worried" armL="palms" armR="palms" />
          <SCPlayer id="farmer" x={-0.25} z={1.92} yaw={172} face="pleading" armL="palms" armR="palms" />
        </>
      )}

      {/* Mirror Reveal: Camera looks past Landlord's shoulder directly into the live Reflector Mirror! */}
      {view === 'mirror_reveal' && (
        <>
          <group position={[0, 0.08, 0]}>
            <SCPlayer id="landlord" x={0.26} z={-0.38} yaw={-24} face="shock" headYaw={42} armL="hips" armR="rest" holdingCoins />
          </group>
          <SCPlayer id="clever" x={-1.22} z={0.42} yaw={128} face="wit_smirk" armL="hips" armR="finger" />
        </>
      )}

      {/* Payoff: Both stacks back on PayTable, Landlord sheepish, all 3 workers + Clever Villager cheering! */}
      {view === 'payoff' && (
        <>
          <group position={[0, 0.08, 0]}>
            <SCPlayer id="landlord" x={-0.12} z={-0.42} yaw={6} face="pleading" headPitch={12} armL="pray" armR="pray" />
          </group>
          <SCPlayer id="carpenter" x={-1.02} z={1.78} yaw={20} face="laugh" armL="up" armR="up" />
          <SCPlayer id="farmer" x={-0.34} z={1.95} yaw={6} face="pleased" armL="up" armR="up" />
          <SCPlayer id="elder" x={0.38} z={1.92} yaw={-8} face="laugh" armL="up" armR="up" />
          <SCPlayer id="clever" x={1.06} z={1.72} yaw={-22} face="wit_smirk" armL="hips" armR="finger" />
        </>
      )}
    </>
  );
}
