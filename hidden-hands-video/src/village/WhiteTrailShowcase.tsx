// @ts-nocheck
import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {HalfMoustachePerson, HM_CAST} from './HalfMoustacheCast';

const INK = '#0A0807';
const GL = {antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.NoToneMapping};

const Cam = ({pos, target, fov = 38}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    camera.position.set(...pos);
    camera.fov = fov;
    camera.near = 0.05;
    camera.far = 300;
    camera.lookAt(...target);
    camera.updateProjectionMatrix();
  }, [pos.join(), target.join(), fov]);
  return null;
};

const OutlinedBox = ({size, pos = [0, 0, 0], rot = [0, 0, 0], color, outline = 1.035}) => (
  <group position={pos} rotation={rot}>
    <mesh castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshToonMaterial color={color} />
    </mesh>
    <mesh scale={[outline, outline, outline]}>
      <boxGeometry args={size} />
      <meshBasicMaterial color={INK} side={THREE.BackSide} />
    </mesh>
  </group>
);

const NightSkyBackdrop = () => (
  <group>
    {/* Crescent Moon */}
    <mesh position={[-3.2, 5.8, -14]}>
      <circleGeometry args={[0.55, 24]} />
      <meshBasicMaterial color="#FFF6D6" />
    </mesh>
    <mesh position={[-2.98, 5.92, -13.9]}>
      <circleGeometry args={[0.48, 24]} />
      <meshBasicMaterial color="#0A1226" />
    </mesh>
    {/* Stars */}
    {[
      [-5.5, 6.8, -16], [-1.2, 7.2, -16], [1.8, 6.4, -16], [4.5, 7.0, -16],
      [-4.2, 4.9, -16], [0.4, 5.5, -16], [3.2, 5.1, -16], [5.8, 6.1, -16],
    ].map(([sx, sy, sz], i) => (
      <mesh key={i} position={[sx, sy, sz]}>
        <circleGeometry args={[0.045, 8]} />
        <meshBasicMaterial color="#DDE9FF" />
      </mesh>
    ))}
    {/* Distant Palm Silhouettes */}
    {[-5.2, -2.4, 3.8, 6.2].map((px, i) => (
      <group key={i} position={[px, 0, -9.5 - (i % 2) * 1.5]}>
        <mesh position={[0, 1.9, 0]} rotation={[0, 0, (i % 2 === 0 ? 0.08 : -0.07)]}>
          <cylinderGeometry args={[0.08, 0.14, 3.8, 7]} />
          <meshBasicMaterial color="#10182B" />
        </mesh>
        {[0, 1.1, 2.2, 3.3, 4.4, 5.4].map((a, j) => (
          <mesh key={j} position={[Math.cos(a) * 0.65, 3.65, Math.sin(a) * 0.65]} rotation={[0.4, a, 0.4]}>
            <boxGeometry args={[1.3, 0.06, 0.25]} />
            <meshBasicMaterial color="#10182B" />
          </mesh>
        ))}
      </group>
    ))}
  </group>
);

const NightLighting = ({moonIntensity = 1.25, sky = '#0A1226'}) => (
  <>
    <color attach="background" args={[sky]} />
    <fog attach="fog" args={[sky, 11, 30]} />
    <ambientLight intensity={0.68} color="#8BA6DB" />
    <directionalLight
      position={[-5, 9, 6]}
      intensity={moonIntensity}
      color="#CFE0FF"
      castShadow
      shadow-mapSize-width={1024}
      shadow-mapSize-height={1024}
    />
    <directionalLight position={[4, 5, -5]} intensity={0.55} color="#5473A8" />
  </>
);

const TorchProp = ({spotTarget = null}) => {
  const targetObj = useMemo(() => {
    const o = new THREE.Object3D();
    if (spotTarget) o.position.set(...spotTarget);
    return o;
  }, [spotTarget?.join()]);
  return (
    <group position={[0, 0.02, 0.09]} rotation={[Math.PI / 2, 0, 0]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.032, 0.026, 0.22, 10]} />
        <meshToonMaterial color="#232832" />
      </mesh>
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.044, 0.034, 0.045, 10]} />
        <meshBasicMaterial color="#FFE694" />
      </mesh>
      {/* Soft short lens flare only (no ugly polygon cone) */}
      <mesh position={[0, 0.24, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.14, 0.24, 16, 1, true]} />
        <meshBasicMaterial color="#FFF0B8" transparent opacity={0.14} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      {spotTarget && <primitive object={targetObj} />}
      {spotTarget && (
        <spotLight
          position={[0, 0.14, 0]}
          target={targetObj}
          angle={0.48}
          penumbra={0.75}
          intensity={4.5}
          distance={9}
          color="#FFE396"
        />
      )}
    </group>
  );
};

const CrowbarProp = () => (
  <group position={[0, 0.02, 0.15]} rotation={[Math.PI / 2, 0, 0.18]}>
    <mesh castShadow>
      <cylinderGeometry args={[0.018, 0.018, 0.56, 8]} />
      <meshToonMaterial color="#4A5462" />
    </mesh>
    <mesh position={[0, 0.28, 0.04]} rotation={[0.7, 0, 0]}>
      <boxGeometry args={[0.032, 0.11, 0.032]} />
      <meshToonMaterial color="#C0392B" />
    </mesh>
  </group>
);

// Clean spherical bandana mask + knit cap fitted flush to HalfMoustachePerson's exact headD
const RobberWrapper = ({id = 'carpenter', face = 'angry', rotY = 0, armL = 'rest', armR = 'rest', propR = null}) => {
  const cfg = HM_CAST[id] ?? HM_CAST.carpenter;
  const r = cfg.headD * 0.506;
  const headY = cfg.legH - cfg.robeH * 0.085 + 0.008 + cfg.robeH + cfg.headD * 0.42;
  const headZ = cfg.robeW * cfg.depth * 0.035;
  return (
    <group>
      <HalfMoustachePerson id={id} state="full" face={face} rotY={rotY} armL={armL} armR={armR} propR={propR} />
      <group position={[0, headY, headZ]} rotation={[0, THREE.MathUtils.degToRad(rotY), 0]}>
        {/* Lower-face dark cloth scarf covering nose/mouth cleanly below eyes */}
        <mesh>
          <sphereGeometry args={[r, 28, 16, 0, Math.PI * 2, Math.PI * 0.53, Math.PI * 0.42]} />
          <meshToonMaterial color="#1A1D24" />
        </mesh>
        {/* Snug dark knit cap sitting flush on crown above forehead */}
        <mesh>
          <sphereGeometry args={[r * 1.015, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.36]} />
          <meshToonMaterial color="#14171D" />
        </mesh>
      </group>
    </group>
  );
};

const SteelTrunk = ({pos = [0, 0, 0], rotY = 0, open = false, bricks = false, limeDust = false}) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <OutlinedBox size={[0.84, 0.36, 0.46]} pos={[0, 0.18, 0]} color="#4B6075" outline={1.03} />
    {/* Ribbed metal bands + corner brackets */}
    <OutlinedBox size={[0.04, 0.37, 0.47]} pos={[-0.28, 0.18, 0]} color="#354454" outline={1.02} />
    <OutlinedBox size={[0.04, 0.37, 0.47]} pos={[0.28, 0.18, 0]} color="#354454" outline={1.02} />
    {/* Brass front latch */}
    <OutlinedBox size={[0.1, 0.12, 0.04]} pos={[0, 0.28, 0.24]} color="#D4A438" outline={1.05} />
    {/* Side handles */}
    <OutlinedBox size={[0.05, 0.09, 0.16]} pos={[-0.44, 0.22, 0]} color="#232830" outline={1.05} />
    <OutlinedBox size={[0.05, 0.09, 0.16]} pos={[0.44, 0.22, 0]} color="#232830" outline={1.05} />
    {open ? (
      <OutlinedBox size={[0.86, 0.06, 0.48]} pos={[0, 0.48, -0.22]} rot={[-1.08, 0, 0]} color="#3D4E60" outline={1.03} />
    ) : (
      <OutlinedBox size={[0.86, 0.06, 0.48]} pos={[0, 0.38, 0]} color="#3D4E60" outline={1.03} />
    )}
    {bricks && (
      <group position={[0, 0.34, 0]}>
        {[
          [-0.22, 0.04, -0.05, 0.12],
          [0.02, 0.05, 0.06, -0.22],
          [0.24, 0.04, -0.04, 0.28],
          [-0.1, 0.12, -0.01, -0.1],
          [0.14, 0.12, 0.04, 0.16],
        ].map(([bx, by, bz, ry], i) => (
          <OutlinedBox key={i} size={[0.2, 0.09, 0.11]} pos={[bx, by, bz]} rot={[0, ry, 0]} color="#B84B2E" outline={1.04} />
        ))}
      </group>
    )}
    {limeDust && (
      <group position={[0, 0.012, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.18, 16]} />
          <meshBasicMaterial color="#F2F4F7" transparent opacity={0.92} />
        </mesh>
        <mesh position={[0.18, 0.002, 0.12]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.09, 12]} />
          <meshBasicMaterial color="#F2F4F7" transparent opacity={0.85} />
        </mesh>
      </group>
    )}
  </group>
);

const RustedBucket = ({pos = [0, 0, 0]}) => (
  <group position={pos}>
    <mesh position={[0, 0.19, 0]} castShadow>
      <cylinderGeometry args={[0.19, 0.14, 0.38, 12]} />
      <meshToonMaterial color="#8A4B30" />
    </mesh>
    <mesh position={[0, 0.38, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.19, 0.015, 6, 16]} />
      <meshToonMaterial color="#5E3320" />
    </mesh>
    {/* Cash bundles peeking out */}
    <OutlinedBox size={[0.15, 0.055, 0.08]} pos={[-0.04, 0.38, 0.02]} rot={[0.25, 0.4, 0.1]} color="#5CA36E" outline={1.05} />
    <OutlinedBox size={[0.15, 0.055, 0.08]} pos={[0.05, 0.39, -0.03]} rot={[-0.2, -0.3, -0.1]} color="#76BD87" outline={1.05} />
  </group>
);

const HangingLantern = ({pos = [0, 2.25, -1.2]}) => (
  <group position={pos}>
    <mesh position={[0, 0.25, 0]}>
      <cylinderGeometry args={[0.012, 0.012, 0.5, 6]} />
      <meshToonMaterial color="#23262E" />
    </mesh>
    <mesh position={[0, 0, 0]}>
      <cylinderGeometry args={[0.08, 0.1, 0.18, 8]} />
      <meshBasicMaterial color="#FFD578" />
    </mesh>
    <mesh position={[0, 0.11, 0]}>
      <coneGeometry args={[0.14, 0.08, 8]} />
      <meshToonMaterial color="#3A281E" />
    </mesh>
    <pointLight position={[0, -0.05, 0.1]} intensity={1.6} distance={7.5} decay={1.6} color="#FFB85C" />
  </group>
);

const NavaruCot = ({pos = [0, 0, 0], rotY = 0}) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    {[[-0.72, -0.36], [0.72, -0.36], [-0.72, 0.36], [0.72, 0.36]].map(([lx, lz], i) => (
      <mesh key={i} position={[lx, 0.21, lz]} castShadow>
        <cylinderGeometry args={[0.045, 0.04, 0.42, 8]} />
        <meshToonMaterial color="#6B3E26" />
      </mesh>
    ))}
    <OutlinedBox size={[1.56, 0.07, 0.8]} pos={[0, 0.44, 0]} color="#7D4A2D" outline={1.03} />
    <OutlinedBox size={[1.42, 0.04, 0.68]} pos={[0, 0.48, 0]} color="#E8DCC4" outline={1.02} />
    <mesh position={[-0.52, 0.56, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.09, 0.09, 0.48, 12]} />
      <meshToonMaterial color="#C94A4A" />
    </mesh>
  </group>
);

// ---- 1. Cast Lineup (1920x1080) ----
const CAST_LIST = [
  {id: 'farmer', label: 'నారాయణ (రైతు)', sub: 'Narayana · Smart Farmer', face: 'wit_smirk', x: -1.65, rotY: 16, armR: 'hold', propR: <TorchProp />},
  {id: 'carpenter', label: 'ముసుగు దొంగ 1', sub: 'Robber 1 · Crowbar', robber: true, face: 'angry', x: -0.55, rotY: 6, armR: 'hold', propR: <CrowbarProp />},
  {id: 'clever', label: 'ముసుగు దొంగ 2', sub: 'Robber 2 · Trunk Carrier', robber: true, face: 'smug', x: 0.55, rotY: -6, armL: 'hips', armR: 'rest'},
  {id: 'elder', label: 'ఊరి పెద్ద', sub: 'Village Elder · Witness', face: 'shocked', x: 1.65, rotY: -16, armR: 'hold', propR: <TorchProp />},
];

export const WhiteTrailCast = () => (
  <AbsoluteFill>
    <ThreeCanvas width={1920} height={1080} shadows dpr={1} gl={GL}>
      <Cam pos={[0, 1.12, 4.35]} target={[0, 0.88, 0]} fov={36} />
      <NightLighting moonIntensity={1.55} />
      <NightSkyBackdrop />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[28, 28]} />
        <meshToonMaterial color="#524335" />
      </mesh>
      <OutlinedBox size={[9.0, 1.15, 0.35]} pos={[0, 0.57, -2.2]} color="#473A2F" outline={1.02} />
      {CAST_LIST.map((c) => (
        <group key={c.label} position={[c.x, 0, 0]}>
          {c.robber ? (
            <RobberWrapper id={c.id} face={c.face} rotY={c.rotY} armL={c.armL} armR={c.armR} propR={c.propR} />
          ) : (
            <HalfMoustachePerson id={c.id} state="full" face={c.face} rotY={c.rotY} armR={c.armR} propR={c.propR} />
          )}
        </group>
      ))}
    </ThreeCanvas>
    <div style={{position: 'absolute', bottom: 0, left: 0, right: 0, height: 92, background: 'rgba(10,16,32,0.95)', display: 'flex', justifyContent: 'space-around', alignItems: 'center', padding: '0 120px'}}>
      {CAST_LIST.map((c) => (
        <div key={c.label} style={{textAlign: 'center'}}>
          <div style={{font: '700 24px "Nirmala UI"', color: '#F6E2B8'}}>{c.label}</div>
          <div style={{font: '600 15px Arial', color: '#9EB2D8', marginTop: 4}}>{c.sub}</div>
        </div>
      ))}
    </div>
  </AbsoluteFill>
);

// ---- 2. Set 1: Narayana's Night Cottage (1080x1920) ----
export const WhiteTrailSetCottage = () => (
  <AbsoluteFill>
    <ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={GL}>
      <Cam pos={[0.25, 1.72, 4.45]} target={[-0.25, 0.78, -0.5]} fov={46} />
      <NightLighting moonIntensity={0.7} sky="#1A1512" />
      <HangingLantern pos={[-1.4, 2.25, -1.25]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 12]} />
        <meshToonMaterial color="#75573E" />
      </mesh>
      {/* Plaster mud walls + wooden roof beam + shelf with brass/clay pots */}
      <OutlinedBox size={[6.4, 2.9, 0.25]} pos={[0, 1.45, -2.2]} color="#BD9F7B" outline={1.01} />
      <OutlinedBox size={[6.4, 0.16, 0.24]} pos={[0, 2.65, -2.02]} color="#5C3822" outline={1.02} />
      <OutlinedBox size={[0.25, 2.9, 5.2]} pos={[-2.9, 1.45, 0.2]} color="#A48663" outline={1.01} />
      <OutlinedBox size={[1.15, 0.08, 0.34]} pos={[-1.55, 1.65, -1.96]} color="#6E4226" outline={1.03} />
      <mesh position={[-1.8, 1.82, -1.94]}><sphereGeometry args={[0.14, 12, 10]} /><meshToonMaterial color="#B85D3B" /></mesh>
      <mesh position={[-1.32, 1.8, -1.94]}><cylinderGeometry args={[0.1, 0.08, 0.22, 10]} /><meshToonMaterial color="#D4A438" /></mesh>
      {/* Barred Window showing moonlit night */}
      <OutlinedBox size={[0.95, 0.95, 0.14]} pos={[1.05, 1.55, -2.05]} color="#132245" outline={1.03} />
      {/* Navaru Cot + Steel Trunk dragged out + Rusted Bucket w/ real cash */}
      <NavaruCot pos={[-0.1, 0, -1.0]} rotY={0.08} />
      <SteelTrunk pos={[-0.05, 0, 0.25]} rotY={0.22} limeDust />
      <RustedBucket pos={[-1.75, 0, -1.45]} />
      <group position={[-0.95, 0, 0.45]}>
        <RobberWrapper id="carpenter" face="smug" rotY={50} armR="reach" />
      </group>
      <group position={[0.85, 0, 0.42]}>
        <RobberWrapper id="clever" face="angry" rotY={-45} armL="reach" />
      </group>
    </ThreeCanvas>
  </AbsoluteFill>
);

// ---- 3. Set 2: Pitch-Black Village Mud Lane & Organic White Lime Trail (1080x1920) ----
export const WhiteTrailSetTrail = () => (
  <AbsoluteFill>
    <ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={GL}>
      <Cam pos={[0.05, 1.98, 5.1]} target={[0, 0.78, -2.0]} fov={46} />
      <NightLighting moonIntensity={1.05} />
      <NightSkyBackdrop />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[28, 34]} />
        <meshToonMaterial color="#3A2E24" />
      </mesh>
      {/* Organic continuous dusted white lime-powder trail (ribbon + scattered dust flecks) */}
      {Array.from({length: 48}, (_, i) => 1.3 - i * 0.17).map((tz, i) => {
        const tx = Math.sin(i * 0.15) * 0.34;
        return (
          <group key={i} position={[tx, 0.012, tz]}>
            <mesh rotation={[-Math.PI / 2, 0, i * 0.6]}>
              <circleGeometry args={[0.085 + (i % 3) * 0.02, 10]} />
              <meshBasicMaterial color="#F4F6FA" transparent opacity={0.94} />
            </mesh>
            <mesh position={[((i % 2) * 2 - 1) * 0.09, 0.002, 0.03]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.032, 8]} />
              <meshBasicMaterial color="#E6EBF2" transparent opacity={0.75} />
            </mesh>
          </group>
        );
      })}
      {/* Mud walls, wooden gate posts & grass tufts */}
      <OutlinedBox size={[0.35, 1.05, 5.8]} pos={[-2.2, 0.52, -1.6]} color="#5C4939" outline={1.02} />
      <OutlinedBox size={[0.35, 1.05, 5.8]} pos={[2.25, 0.52, -1.8]} color="#5C4939" outline={1.02} />
      {[-1.55, 1.65].map((fx, idx) => (
        <mesh key={idx} position={[fx, 0.48, -0.4]} castShadow>
          <cylinderGeometry args={[0.08, 0.09, 0.96, 8]} />
          <meshToonMaterial color="#4D3726" />
        </mesh>
      ))}
      <group position={[-0.85, 0, 1.45]}>
        <HalfMoustachePerson id="farmer" state="full" face="wit_smirk" rotY={152} armR="hold" propR={<TorchProp spotTarget={[0, -1.2, 3.2]} />} />
      </group>
      <group position={[0.9, 0, 1.6]}>
        <HalfMoustachePerson id="elder" state="full" face="shocked" rotY={-148} armR="hold" propR={<TorchProp spotTarget={[0, -1.2, 3.4]} />} />
      </group>
    </ThreeCanvas>
  </AbsoluteFill>
);

// ---- 4. Set 3: Abandoned Village Rice Mill (1080x1920) ----
export const WhiteTrailSetMill = () => (
  <AbsoluteFill>
    <ThreeCanvas width={1080} height={1920} shadows dpr={1} gl={GL}>
      <Cam pos={[0.2, 1.75, 4.45]} target={[0, 0.85, -0.8]} fov={46} />
      <NightLighting moonIntensity={0.85} sky="#141820" />
      <HangingLantern pos={[0.0, 2.55, -0.6]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <meshToonMaterial color="#463E36" />
      </mesh>
      {/* Corrugated tin back wall with vertical ribs */}
      <OutlinedBox size={[6.2, 3.4, 0.25]} pos={[0, 1.7, -2.4]} color="#58606B" outline={1.01} />
      {[-2.4, -1.8, -1.2, -0.6, 0, 0.6, 1.2, 1.8, 2.4].map((rx, i) => (
        <mesh key={i} position={[rx, 1.7, -2.26]}>
          <boxGeometry args={[0.08, 3.3, 0.06]} />
          <meshToonMaterial color="#464D57" />
        </mesh>
      ))}
      {/* Rusty Rice-Hulling Machine (Hopper + Funnel + Flywheel) */}
      <group position={[-1.85, 0, -1.6]}>
        <OutlinedBox size={[1.15, 1.1, 0.95]} pos={[0, 0.55, 0]} color="#6E4936" outline={1.02} />
        <mesh position={[0, 1.48, 0]} castShadow>
          <cylinderGeometry args={[0.48, 0.22, 0.72, 8]} />
          <meshToonMaterial color="#8A5B42" />
        </mesh>
        <mesh position={[0.62, 0.65, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.32, 0.05, 8, 18]} />
          <meshToonMaterial color="#3A3F47" />
        </mesh>
      </group>
      {/* Stacked Burlap Paddy Sacks */}
      <OutlinedBox size={[0.72, 0.42, 0.5]} pos={[1.75, 0.21, -1.55]} color="#94826B" outline={1.03} />
      <OutlinedBox size={[0.7, 0.4, 0.48]} pos={[1.65, 0.62, -1.6]} rot={[0, 0.25, 0]} color="#A39077" outline={1.03} />
      {/* Open Steel Trunk overflowing with RED BRICKS + spilled white lime */}
      <SteelTrunk pos={[0.05, 0, -0.35]} rotY={0.14} open bricks limeDust />
      {/* 2 Masked Robbers caught shocked */}
      <group position={[-0.95, 0, -0.45]}>
        <RobberWrapper id="carpenter" face="shocked" rotY={32} armL="up" armR="up" />
      </group>
      <group position={[1.05, 0, -0.4]}>
        <RobberWrapper id="clever" face="shocked" rotY={-32} armL="up" armR="hold" propR={<CrowbarProp />} />
      </group>
    </ThreeCanvas>
  </AbsoluteFill>
);
