// @ts-nocheck
/**
 * High-CTR 9:16 YouTube Shorts Thumbnails for "8 Billion Robots" (robots-what-if)
 * Uses the EXACT approved 3D Three.js cast (Actor: yuva, robot_street, robot_factory, robot_home)
 * and world props (CrowdField, Building, ChargeHub rings) rendered on the NVIDIA RTX 4050 GPU,
 * paired with dramatic dual-tone lighting (warm amber human rim vs electric cyan robot army)
 * and mobile-safe bold Telugu typography!
 */
import * as THREE from 'three';
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {EffectComposer, Bloom} from '@react-three/postprocessing';
import {Actor, preloadCast} from './RobotsKit';
import {Gate, Cam, B} from './Stage';
import {Building} from './Sets';
import {emit, flat, Floor} from './SetKit';
import {setRicksLight} from '../three/RicksThreeKit';
import {ImpactBurstLines, DustMotes, StarSparkle} from '../three/RicksSetVFX';

// Endless glowing robot army silhouette behind the hero trio
const GlowingRobotArmy = ({rows = 12, cols = 14}) => {
  const {bodies, heads, visors, antennas} = useMemo(() => {
    const pts = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const z = -2.4 - r * 0.92;
        const spread = 1.0 + r * 0.14;
        const x = (c - (cols - 1) / 2) * 0.68 * spread + ((r % 2) * 0.34);
        // Leave narrow central corridor clear right behind Yuva's glow rim
        if (r === 0 && Math.abs(x) < 1.15) continue;
        pts.push([x, z, (r * 13 + c * 7) % 3]);
      }
    }
    const n = pts.length;
    const bGeo = new THREE.CapsuleGeometry(0.16, 0.30, 4, 12);
    const hGeo = new THREE.SphereGeometry(0.21, 14, 10);
    const vGeo = new THREE.BoxGeometry(0.26, 0.08, 0.04);
    const aGeo = new THREE.SphereGeometry(0.04, 10, 8);

    const bodies = new THREE.InstancedMesh(bGeo, new THREE.MeshStandardMaterial({color: '#2B3E78', roughness: 0.65}), n);
    const heads = new THREE.InstancedMesh(hGeo, new THREE.MeshStandardMaterial({color: '#415C9E', roughness: 0.55}), n);
    const visors = new THREE.InstancedMesh(vGeo, new THREE.MeshBasicMaterial({color: '#5CEEFF', toneMapped: false}), n);
    const antennas = new THREE.InstancedMesh(aGeo, new THREE.MeshBasicMaterial({color: '#6CF4FF', toneMapped: false}), n);

    const m = new THREE.Matrix4();
    const cArr = ['#5CEEFF', '#78FFBE', '#FFEC78'];
    const col = new THREE.Color();
    pts.forEach(([x, z, kind], i) => {
      // Gentle cinematic rise with depth so rows of glowing robot eyes fill the vista behind Yuva!
      const depthLift = Math.max(0, (-z - 2.4) * 0.14);
      m.makeTranslation(x, 0.64 + depthLift, z); bodies.setMatrixAt(i, m);
      m.makeTranslation(x, 1.06 + depthLift, z); heads.setMatrixAt(i, m);
      m.makeTranslation(x, 1.07 + depthLift, z + 0.19); visors.setMatrixAt(i, m);
      m.makeTranslation(x, 1.38 + depthLift, z); antennas.setMatrixAt(i, m);
      col.set(cArr[kind]);
      visors.setColorAt(i, col);
      antennas.setColorAt(i, col);
    });
    return {bodies, heads, visors, antennas};
  }, [rows, cols]);

  return (
    <group>
      <primitive object={bodies} />
      <primitive object={heads} />
      <primitive object={visors} />
      <primitive object={antennas} />
    </group>
  );
};

// Dramatic glowing cyan charging pads & power skyline
const NightCityAndPads = ({splitWarm = false}) => {
  const skyTex = useMemo(() => {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 1024;
    const c = cv.getContext('2d');
    const g = c.createLinearGradient(0, 0, 0, 1024);
    if (splitWarm) {
      g.addColorStop(0.0, '#071033');
      g.addColorStop(0.38, '#102A7A');
      g.addColorStop(0.68, '#184A9E');
      g.addColorStop(1.0, '#09163C');
    } else {
      g.addColorStop(0.0, '#050C28');
      g.addColorStop(0.35, '#0F256E');
      g.addColorStop(0.66, '#15429A');
      g.addColorStop(1.0, '#08143A');
    }
    c.fillStyle = g; c.fillRect(0, 0, 512, 1024);
    // Dramatic radial electric halo behind hero trio
    const rg = c.createRadialGradient(256, 560, 20, 256, 560, 280);
    rg.addColorStop(0, splitWarm ? 'rgba(255, 188, 66, 0.72)' : 'rgba(60, 232, 255, 0.65)');
    rg.addColorStop(0.45, 'rgba(36, 128, 255, 0.32)');
    rg.addColorStop(1, 'rgba(8, 20, 60, 0)');
    c.fillStyle = rg; c.fillRect(0, 0, 512, 1024);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, [splitWarm]);

  return (
    <group>
      {/* Sky backdrop plane */}
      <mesh position={[0, 5.2, -16]}>
        <planeGeometry args={[28, 24]} />
        <meshBasicMaterial map={skyTex} />
      </mesh>
      {/* Reflective cobalt night plaza floor */}
      <Floor size={34} colA="#142968" colB="#0E1F54" grout="#071238" tile={0.85} />

      {/* Continuous cinematic night skyline across horizon (no boxy gap!) */}
      <Building x={-6.4} y={13.5} w={2.8} d={2.6} h={9.8} wall="#101E4A" lit={0.35} night seed={11} />
      <Building x={-3.8} y={14.5} w={2.5} d={2.6} h={11.5} wall="#0D1A42" lit={0.28} night seed={22} />
      <Building x={-1.5} y={15.2} w={2.2} d={2.4} h={6.8} wall="#0B163C" lit={0.22} night seed={55} />
      <Building x={ 1.5} y={15.2} w={2.2} d={2.4} h={7.6} wall="#0B163C" lit={0.24} night seed={66} />
      <Building x={ 3.8} y={14.5} w={2.5} d={2.6} h={11.2} wall="#0D1A42" lit={0.30} night seed={33} />
      <Building x={ 6.4} y={13.5} w={2.8} d={2.6} h={9.4} wall="#101E4A" lit={0.38} night seed={44} />

      {/* Glowing cyan charging rings beneath the robots */}
      {[[-0.78, -0.58], [0.78, -0.58], [-1.52, -1.35], [1.52, -1.35], [0.0, -1.55]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.02, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.32, 0.44, 32]} />
          <meshBasicMaterial color={i === 1 ? '#FFEC78' : '#4EEBFF'} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
};

// Shared 3D Hero Scene for both variants (100% on-model with robots-what-if cast!)
const RoboThumbScene = ({variant = 'A'}) => {
  preloadCast(['yuva', 'robot_street', 'robot_factory', 'robot_home']);
  // Warm amber key on shocked Yuva + cool electric cobalt ambient fill!
  setRicksLight({dir: [-0.35, 0.68, 0.64], key: '#FFD28A', keyI: 1.15, amb: '#2C72FF', ambI: 0.56});

  const isB = variant === 'B';

  return (
    <>
      <Gate />
      <Cam pos={[0, 1.06, 2.75]} target={[0, 1.06, 0]} lens={34} />
      <color attach="background" args={['#071033']} />

      {/* Dual-tone dramatic thumbnail lighting */}
      <ambientLight intensity={0.45} color="#4B8BFF" />
      <hemisphereLight args={['#5CB8FF', '#121E4C', 0.85]} />
      <directionalLight position={[-2.2, 4.2, 3.8]} intensity={2.2} color="#FFD898" castShadow shadow-mapSize={[1024, 1024]} />
      {/* Rim backlight behind Yuva so his silhouette & hair glow off the robot army! */}
      <pointLight position={[0, 1.35, -0.35]} color={isB ? '#FFBC42' : '#3CEBFF'} intensity={6.5} distance={4.8} decay={1.6} />
      <pointLight position={[-1.4, 1.4, 0.6]} color="#3CEBFF" intensity={3.2} distance={4.2} />
      <pointLight position={[ 1.4, 1.4, 0.6]} color="#FFD64A" intensity={3.2} distance={4.2} />

      <NightCityAndPads splitWarm={isB} />
      <GlowingRobotArmy rows={11} cols={14} />

      {/* HERO FOREGROUND CENTER: Shocked Yuva (the 1 human surrounded by 800 Cr robots!) */}
      <Actor
        role="yuva"
        face="shock"
        position={[0, 0, 0.14]}
        rotY={0}
        armL="up"
        armR="up"
        legs="wide"
        lean={-5}
        headTilt={-4}
      />
      {/* Crisp upper-arc comic shock lines strictly ABOVE Yuva's crown (zero overlap on cheeks/robots!) */}
      <group position={[0, 1.24, 0.24]}>
        {[0.24, 0.37, 0.50, 0.63, 0.76].map((frac, i) => {
          const a = frac * Math.PI;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.38, Math.sin(a) * 0.38, 0]} rotation={[0, 0, a - Math.PI / 2]}>
              <boxGeometry args={[0.024, 0.17, 0.024]} />
              <meshBasicMaterial color="#FFE43D" toneMapped={false} />
            </mesh>
          );
        })}
      </group>

      {/* FLANKING HERO ROBOTS looming tight behind Yuva's shoulders staring straight at camera! */}
      <Actor
        role="robot_street"
        face="scan"
        position={[-0.64, 0.04, -0.42]}
        rotY={18}
        armL="hips"
        armR="point"
        headTurn={-14}
        headTilt={4}
      />
      <Actor
        role="robot_factory"
        face="idle"
        position={[0.64, 0.04, -0.42]}
        rotY={-18}
        armL="point"
        armR="hips"
        headTurn={14}
        headTilt={4}
      />

      {/* SECOND ROW ROBOTS filling left/right edges so the army feels unstoppable */}
      <Actor
        role="robot_home"
        face="scan"
        position={[-1.18, 0.02, -1.05]}
        rotY={24}
        armL="down"
        armR="show"
        headTurn={-16}
      />
      <Actor
        role="robot_street"
        face="idle"
        position={[1.18, 0.02, -1.05]}
        rotY={-24}
        armL="show"
        armR="down"
        headTurn={16}
      />

      {/* Glowing atmospheric sparks & star glints */}
      <DustMotes center={[0, 1.35, -0.5]} spread={[3.4, 2.2, 2.4]} count={30} color="#7DF4FF" size={0.013} />
      <StarSparkle position={[-0.64, 1.48, -0.35]} scale={0.21} color="#7CF4FF" />
      <StarSparkle position={[ 0.64, 1.48, -0.35]} scale={0.21} color="#FFF08A" />

      <EffectComposer>
        <Bloom luminanceThreshold={0.92} mipmapBlur intensity={0.48} />
      </EffectComposer>
    </>
  );
};

// Shared vignette frame keeping top text razor-readable & bottom Shorts UI clean
const ThumbFrame = ({children, variant}) => (
  <AbsoluteFill style={{background: '#050C28', overflow: 'hidden'}}>
    <ThreeCanvas
      width={1080}
      height={1920}
      shadows
      dpr={1}
      gl={{antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.06}}
    >
      <RoboThumbScene variant={variant} />
    </ThreeCanvas>

    {/* Top radial contrast wash so bold Telugu typography pops 100% */}
    <div style={{
      position: 'absolute', top: 0, left: 0, right: 0, height: 640,
      background: 'linear-gradient(180deg, rgba(4,9,32,0.92) 0%, rgba(7,16,52,0.68) 58%, rgba(7,16,52,0) 100%)',
      pointerEvents: 'none',
    }} />
    {/* Bottom safe vignette for YouTube Shorts UI title/views overlay */}
    <div style={{
      position: 'absolute', bottom: 0, left: 0, right: 0, height: 420,
      background: 'linear-gradient(0deg, rgba(4,8,26,0.92) 0%, rgba(4,8,26,0.45) 50%, rgba(4,8,26,0) 100%)',
      pointerEvents: 'none',
    }} />

    {children}
  </AbsoluteFill>
);

// ------------------------------------------------------------------ VARIANT A: "800 కోట్ల రోబోలు వస్తే?" (Giant Number + Telugu Curiosity Hook!)
export const RoboThumbA = () => (
  <ThumbFrame variant="A">
    <div style={{
      position: 'absolute', top: 108, left: 40, right: 40,
      display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center',
    }}>
      {/* Glowing numeric counter pill matching the video's viral billboard */}
      <div style={{
        background: 'linear-gradient(90deg, #0D205A, #15358A, #0D205A)',
        border: '4px solid #52F0FF',
        borderRadius: 20,
        padding: '10px 34px',
        boxShadow: '0 0 34px rgba(82,240,255,0.65), 0 10px 24px rgba(0,0,0,0.65)',
        fontFamily: 'Impact, "Arial Black", sans-serif',
        fontSize: 54,
        letterSpacing: 3,
        color: '#6CF6FF',
        textShadow: '0 0 16px rgba(82,240,255,0.85)',
        marginBottom: 22,
      }}>
        8,00,00,00,000
      </div>

      {/* Giant 2-Line Bold Telugu Hook */}
      <div style={{
        fontFamily: '"Nirmala UI", "Segoe UI", sans-serif',
        fontWeight: 900,
        fontSize: 122,
        lineHeight: 1.08,
        color: '#FFE53B',
        WebkitTextStroke: '5px #140B24',
        paintOrder: 'stroke fill',
        textShadow: '0 10px 0 #140B24, 0 18px 36px rgba(0,0,0,0.85), 0 0 42px rgba(255,224,59,0.55)',
      }}>
        800 కోట్ల
      </div>
      <div style={{
        fontFamily: '"Nirmala UI", "Segoe UI", sans-serif',
        fontWeight: 900,
        fontSize: 112,
        lineHeight: 1.12,
        color: '#FFFFFF',
        WebkitTextStroke: '5px #140B24',
        paintOrder: 'stroke fill',
        textShadow: '0 10px 0 #140B24, 0 18px 36px rgba(0,0,0,0.9), 0 0 36px rgba(82,240,255,0.5)',
        marginTop: 6,
      }}>
        రోబోలు వస్తే?
      </div>
    </div>

    {/* High-contrast lower-center shock badge ABOVE YouTube Shorts bottom UI safe zone */}
    <div style={{
      position: 'absolute', bottom: 295, left: '50%', transform: 'translateX(-50%) rotate(-2deg)',
      background: 'linear-gradient(90deg, #D91E32, #FF3B2E)',
      border: '5px solid #FFE84A',
      borderRadius: 18,
      padding: '12px 42px',
      boxShadow: '0 10px 30px rgba(0,0,0,0.78), 0 0 28px rgba(255,59,46,0.68)',
      whiteSpace: 'nowrap',
      display: 'flex', alignItems: 'center', gap: 14,
      fontFamily: '"Nirmala UI", sans-serif',
      fontWeight: 900,
      fontSize: 52,
      color: '#FFFFFF',
      textShadow: '0 4px 0 #660812',
    }}>
      <span>మనిషికి పని ఉండదా?</span>
      <svg width="36" height="46" viewBox="0 0 24 32" fill="#FFE84A" style={{filter: 'drop-shadow(0 3px 0 #660812)'}}>
        <polygon points="14,0 0,18 10,18 8,32 24,12 13,12" />
      </svg>
    </div>
  </ThumbFrame>
);

// ------------------------------------------------------------------ VARIANT B: "మీ పక్కనే రోబో అయితే?" (Exact Opening Hook Line + Warm/Cyan Contrast!)
export const RoboThumbB = () => (
  <ThumbFrame variant="B">
    <div style={{
      position: 'absolute', top: 118, left: 36, right: 36,
      display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center',
    }}>
      <div style={{
        background: '#FF2D3E',
        border: '4px solid #FFFFFF',
        borderRadius: 16,
        padding: '8px 30px',
        boxShadow: '0 8px 24px rgba(0,0,0,0.65)',
        fontFamily: 'Impact, "Arial Black", sans-serif',
        fontSize: 44,
        letterSpacing: 2,
        color: '#FFFFFF',
        marginBottom: 20,
      }}>
        WHAT IF · 8 BILLION ROBOTS
      </div>

      <div style={{
        fontFamily: '"Nirmala UI", "Segoe UI", sans-serif',
        fontWeight: 900,
        fontSize: 114,
        lineHeight: 1.08,
        color: '#FFFFFF',
        WebkitTextStroke: '5px #140B24',
        paintOrder: 'stroke fill',
        textShadow: '0 10px 0 #140B24, 0 18px 36px rgba(0,0,0,0.88)',
      }}>
        ప్రతి ఒక్కరూ
      </div>
      <div style={{
        fontFamily: '"Nirmala UI", "Segoe UI", sans-serif',
        fontWeight: 900,
        fontSize: 126,
        lineHeight: 1.1,
        color: '#52F4FF',
        WebkitTextStroke: '5px #0E1532',
        paintOrder: 'stroke fill',
        textShadow: '0 10px 0 #0E1532, 0 18px 40px rgba(0,0,0,0.9), 0 0 46px rgba(82,244,255,0.75)',
        marginTop: 6,
      }}>
        రోబో అయితే?
      </div>
    </div>

    <div style={{
      position: 'absolute', bottom: 270, left: '50%', transform: 'translateX(-50%)',
      background: 'rgba(10, 18, 48, 0.92)',
      border: '4px solid #FFE44A',
      borderRadius: 18,
      padding: '12px 34px',
      boxShadow: '0 10px 28px rgba(0,0,0,0.8)',
      whiteSpace: 'nowrap',
      fontFamily: '"Nirmala UI", sans-serif',
      fontWeight: 900,
      fontSize: 48,
      color: '#FFE44A',
    }}>
      800 కోట్లు vs మనుషులు!
    </div>
  </ThumbFrame>
);

// ------------------------------------------------------------------ CLEAN BASE (Zero text overlay — reusable for any custom text/A-B test!)
export const RoboThumbClean = () => <ThumbFrame variant="A" />;
