// @ts-nocheck
// LookLab (17 Nov 2026): before/after stills for the look upgrade (knowledge/visuals/look-upgrade-2026-11.md).
// NEW FILE ONLY: it reads the shared Episode 5 cabin and cast without changing them. Registered in its own entry
// (src/looklab/index.ts), so Root.tsx is untouched.
//   look 'old' = the Episode 5 pipeline as published (toon set, ink on props, glowing default skin, bloom 0.72)
//   look 'new' = lit world: PBR set with no ink, environment light, soft shadows, N8AO, cream shaded skin, bloom 0.9
//   cam 'close' = Episode 5 shot 1 camera; cam 'medium' = the proposed default framing
//   props = the set-detail recipe on Cooper's row (tray table, drink, can, napkin, raincoat, briefcase, reading light)
import * as THREE from 'three';
import React, {useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import {EffectComposer, Bloom, N8AO, Vignette, HueSaturation, BrightnessContrast} from '@react-three/postprocessing';
import {ToonCtx} from './toon3d';
import {Toon4, LOOKS4} from './toon4';
import {CabinSet, ROW_X, SEAT_Z} from './CabinSet';
import {Briefcase} from './CooperProps';
import {PROP_SCALE} from './ATMProps';
import {EnvLight, LitWorld, M, RBox, canvasLabel, SpotKey} from './materials4';
import {SeatBlock4} from './CabinRow4';
import {CooperLayers, cooperLook4} from './CooperOutfit4';

const S = PROP_SCALE;
const CX = ROW_X(18), CZ = SEAT_Z.E;

const Gate = () => {
  const [h] = useState(() => delayRender('looklab draw'));
  const n = useRef(0);
  useFrame(() => {
    n.current += 1;
    if (n.current === 6) continueRender(h);
  });
  return null;
};
const Cam = ({pos, tgt, fov}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    camera.position.set(...pos.map((v) => v * S));
    camera.fov = fov;
    camera.near = 0.3;
    camera.far = 500;
    camera.lookAt(...tgt.map((v) => v * S));
    camera.updateProjectionMatrix();
  });
  return null;
};
const CAMS = {
  close: {pos: [CX + 1.4, 1.3, 0.7], tgt: [CX - 0.05, 1.14, 0.95], fov: 46}, // Ep 5 shot 1, u = 0
  medium: {pos: [CX + 0.45, 1.42, -1.5], tgt: [CX - 0.02, 0.8, 0.9], fov: 50},
  aisle: {pos: [CX + 2.4, 1.35, 0.05], tgt: [CX + 0.6, 1.0, 0], fov: 42}, // Cooper standing in the aisle, front on (outfit check)
};

// passengers around him, as in Episode 5
const SITTERS = ['dealer', 'neighbour', 'recruiter', 'engineerA', 'engineerC', 'fakeboss', 'owner', 'judge', 'fbi'];
const SEATED = (() => {
  let s = 12;
  const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const out = [];
  for (let row = 2; row <= 20; row++)
    for (const L of ['A', 'C', 'D', 'F'])
      if (r() < 0.38 && !(row >= 15 && row <= 20 && 'DF'.includes(L)) && !(row >= 15 && row <= 17 && 'C'.includes(L)) && row !== 18)
        out.push([row, L, SITTERS[Math.floor(r() * SITTERS.length)]]);
  return out;
})();

// cream, shaded skin (sampled targets: Ricks #FFEBDB, Shooting Star #EFD0C1); setting L.skin also drops the
// default-skin glow (toon4 emissive 0.28 -> 0.05)
const isNewLook = (l) => l === 'new';
const SKIN_NEW = '#E8D5C5'; // renders as about #EFD6C4 under the cabin lights (they lift toon colours ~1.3x)
const withSkin = (L, on) => (on && !L.skin ? {...L, skin: SKIN_NEW} : L);

// ---------- the set-detail recipe on row 18 (metres) ----------
const RowProps = ({newRows = false}) => {
  const tray = M.plastic('#BBA98A');
  const glass = M.glass();
  const bourbon = M.liquid('#B5651D');
  const ice = M.glass('#F4FBFF');
  const can = M.carPaint('#2F8F4E');
  const canTop = M.brushed('#C9CED6');
  const napkin = M.paper(null, '#F7F4EA');
  const coat = M.fabric('#A88D62');
  const coatDark = M.fabric('#8C744E');
  const lens = M.glow('#FFF1C8');
  const label = canvasLabel('FIZZ', '#2F8F4E', '#F7F4EA');
  const tx = CX + 0.33; // tray table, folded down from 17E's seat back
  return (
    <group>
      <RBox size={[0.3, 0.022, 0.4]} radius={0.008} material={tray} position={[tx, 0.665, CZ]} />
      {/* the tray's two arms back to row 17's seat back (rebuilt rows only) */}
      {newRows && [-0.17, 0.17].map((dz) => <RBox key={dz} size={[0.14, 0.02, 0.018]} radius={0.006} material={M.brushed('#9AA0A8')} position={[tx + 0.2, 0.668, CZ + dz]} />)}
      <RBox size={[0.02, 0.06, 0.3]} radius={0.005} material={tray} position={[tx + 0.15, 0.69, CZ]} />
      {/* napkin, bourbon and water with ice, the soda can */}
      <RBox size={[0.11, 0.004, 0.11]} radius={0.001} material={napkin} position={[tx - 0.02, 0.678, CZ - 0.08]} rotation={[0, 0.3, 0]} />
      <group position={[tx - 0.02, 0.68, CZ - 0.08]}>
        <mesh material={glass} position={[0, 0.045, 0]} castShadow><cylinderGeometry args={[0.034, 0.03, 0.09, 24, 1, true]} /></mesh>
        <mesh material={glass} position={[0, 0.002, 0]}><cylinderGeometry args={[0.03, 0.03, 0.004, 24]} /></mesh>
        <mesh material={bourbon} position={[0, 0.026, 0]}><cylinderGeometry args={[0.031, 0.029, 0.045, 24]} /></mesh>
        <RBox size={[0.022, 0.022, 0.022]} radius={0.004} material={ice} position={[0.008, 0.05, 0.004]} rotation={[0.3, 0.5, 0.1]} />
        <RBox size={[0.02, 0.02, 0.02]} radius={0.004} material={ice} position={[-0.01, 0.052, -0.008]} rotation={[0.1, 1.1, 0.4]} />
      </group>
      <group position={[tx + 0.04, 0.678, CZ + 0.1]}>
        <mesh material={can} position={[0, 0.061, 0]} castShadow><cylinderGeometry args={[0.033, 0.033, 0.11, 28]} /></mesh>
        <mesh position={[0, 0.061, 0]} rotation={[0, 2.2, 0]}><cylinderGeometry args={[0.0335, 0.0335, 0.05, 28, 1, true, -0.9, 1.8]} /><meshStandardMaterial map={label} roughness={0.45} transparent /></mesh>
        <mesh material={canTop} position={[0, 0.119, 0]}><cylinderGeometry args={[0.028, 0.033, 0.008, 28]} /></mesh>
      </group>
      {/* raincoat folded over the empty aisle seat 18D, his attache case beside it */}
      <RBox size={[0.36, 0.05, 0.36]} radius={0.02} material={coat} position={[CX + 0.03, 0.535, SEAT_Z.D]} rotation={[0, 0.06, 0]} />
      <RBox size={[0.3, 0.045, 0.3]} radius={0.02} material={coatDark} position={[CX + 0.01, 0.575, SEAT_Z.D + 0.02]} rotation={[0, -0.1, 0.03]} />
      <group position={[CX + 0.2, 0.17, SEAT_Z.D + 0.2]} rotation={[0, 0.3, Math.PI / 2]}>
        <Briefcase />
      </group>
      {/* the reading light in the passenger service unit above 18E, and its real light */}
      <mesh material={lens} position={[CX + 0.05, 1.79, CZ]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[0.035, 24]} /></mesh>
    </group>
  );
};

const PostOld = () => (
  <EffectComposer multisampling={4}>
    <Bloom intensity={0.5} luminanceThreshold={0.72} luminanceSmoothing={0.2} mipmapBlur />
    <HueSaturation saturation={0.2} />
    <BrightnessContrast brightness={0} contrast={0.04} />
    <Vignette offset={0.32} darkness={0.4} />
  </EffectComposer>
);
const PostNew = () => (
  <EffectComposer multisampling={0}>
    <N8AO aoRadius={1.1} intensity={3} distanceFalloff={0.6} halfRes quality="high" color="#2A1C18" />
    <Bloom intensity={0.6} luminanceThreshold={0.9} luminanceSmoothing={0.15} mipmapBlur />
    <HueSaturation saturation={0.12} />
    <BrightnessContrast brightness={0.02} contrast={0.06} />
    <Vignette offset={0.3} darkness={0.45} />
  </EffectComposer>
);

// rows rebuilt with CabinRow4 in the new look (both sides), replacing CabinSet's box seats there
const NEW_ROWS = [15, 16, 17, 18, 19, 20];
const SKIP_NEW = NEW_ROWS.flatMap((r) => [r + '_-1', r + '_1']);
const NewRows = () => (
  <>
    {NEW_ROWS.map((r) =>
      [-1, 1].map((sd) => (
        <SeatBlock4 key={r + '_' + sd} x={ROW_X(r)} side={sd} row={r} trayDown={r === 17 && sd > 0 ? ['E'] : []} belts={r === 18 ? (sd > 0 ? ['F'] : ['A', 'B', 'C']) : []} />
      ))
    )}
  </>
);

export const LookLab = ({look = 'new', cam = 'medium', props = true, rows = true, outfit = false}) => {
  const standing = cam === 'aisle';
  const cPos = standing ? [(CX + 0.6) * S, 0, 0] : [(CX - 0.05) * S, 0, CZ * S];
  const cTurn = cam === 'medium' ? [0, 0.75, 0] : [0, 0, 0];
  const cLook = isNewLook(look) && outfit ? cooperLook4(SKIN_NEW) : withSkin(LOOKS4.cooper, isNewLook(look));
  const isNew = look === 'new';
  const newRows = isNew && rows;
  const set = <CabinSet glow={isNew ? 0.42 : 0.7} skip={newRows ? SKIP_NEW : []} />;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ThreeCanvas width={1080} height={1920} shadows gl={{antialias: true, preserveDrawingBuffer: true}} dpr={1.5}>
        <Gate />
        <Cam {...CAMS[cam]} />
        {isNew && <EnvLight intensity={0.35} />}
        {isNew ? (
          <ToonCtx.Provider value={false}>
            <LitWorld>
              {set}
              {newRows && <group scale={S}><NewRows /></group>}
              {props && <group scale={S}><RowProps newRows={newRows} /></group>}
            </LitWorld>
          </ToonCtx.Provider>
        ) : (
          <ToonCtx.Provider value={true}>
            {set}
            {props && <group scale={S}><RowProps /></group>}
          </ToonCtx.Provider>
        )}
        {/* the cast stays drawn: toon shading and ink, outside the lit-world upgrade */}
        <ToonCtx.Provider value={true}>
          {SEATED.map(([row, L, lk], i) => (
            <Toon4 key={i} look={withSkin(LOOKS4[lk], isNew)} expr={i % 4 ? 'neutral' : 'worried'} seated position={[(ROW_X(row) - 0.05) * S, 0, SEAT_Z[L] * S]} rotation={[0, Math.PI / 2, 0]} scale={0.92} t={i * 13} />
          ))}
          <Toon4 look={cLook} expr="neutral" seated={!standing} position={cPos} rotation={[0, Math.PI / 2, 0]} scale={0.92} armR={standing ? 'down' : 'desk'} armL={standing ? 'down' : 'desk'} t={5} headTurn={cTurn}
            tool={isNewLook(look) && outfit ? <CooperLayers t={5} position={cPos} headTurn={cTurn} /> : null} />
        </ToonCtx.Provider>
        {/* key light on his face (Ep 5 shot 1 values); in the new look it is a shadow-casting reading light */}
        <pointLight position={[(CX + 0.8) * S, 1.6 * S, 0.6 * S]} color="#FFE2B8" intensity={isNew ? 3.5 : 9} distance={14} decay={1.3} />
        {isNew && (
          <SpotKey position={[(CX + 0.3) * S, 1.78 * S, CZ * S]} target={[(CX + 0.4) * S, 0.6 * S, CZ * S]} angle={0.45} penumbra={0.8} color="#FFD9A0" intensity={12} distance={8} decay={1.2} castShadow shadow-mapSize={[2048, 2048]} shadow-radius={6} shadow-bias={-0.0005} />
        )}
        {isNew ? <PostNew /> : <PostOld />}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
