// @ts-nocheck
/**
 * WellnessAllyTest.tsx — RTX 4050 Visual Verification for Sketch #1 Floating Cloud Companion:
 *   1. WellnessAllySheet3D (1920x1080): Main floating speaking pose + 4 alive open-eyed expressions
 *   2. WellnessAllyHeroTest916 (1080x1920): Live 9:16 R04 Hook shot — Furious Hero + Floating Cloud Companion!
 */
import * as THREE from 'three';
import React, {useMemo, useLayoutEffect} from 'react';
import {AbsoluteFill, continueRender, delayRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {setRicksLight, RicksInked, ricksToonMat} from './RicksThreeKit';
import {makeCinderblockTex, makeWoodPlankTex, SunbeamWedge, DustMotes} from './RicksSetVFX';
import {MindPerson, MIND_CAST, GlowPhoneProp} from './MindCastKit';
import {WellnessAlly} from './WellnessAlly';

const RenderGate = () => {
  const {gl, scene, camera} = useThree();
  useLayoutEffect(() => {
    const h = delayRender('cloud-gpu-sync');
    gl.compile(scene, camera);
    const ctx = gl.getContext();
    const progs = gl.info?.programs || [];
    let tries = 0;
    const poll = () => {
      const allReady = progs.every((p) => !p?.program || ctx.getProgramParameter(p.program, ctx.LINK_STATUS));
      if (allReady || tries >= 25) {
        gl.render(scene, camera);
        continueRender(h);
      } else {
        tries += 1;
        requestAnimationFrame(poll);
      }
    };
    requestAnimationFrame(poll);
  }, [gl, scene, camera]);
  return null;
};

const CameraRig = ({pos, look, fov = 34}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    camera.fov = fov;
    camera.position.set(...pos);
    camera.lookAt(...look);
    camera.updateProjectionMatrix();
  }, [camera, pos.join(), look.join(), fov]);
  return null;
};

// ------------------------------------------------------------------ 1. 3D STUDIO CHARACTER SHEET (1920x1080)
export const WellnessAllySheet3D = () => {
  useMemo(() => { setRicksLight([0.52, 0.78, 0.50]); }, []);
  return (
    <AbsoluteFill style={{background: '#CFEAE4'}}>
      <ThreeCanvas
        width={1920}
        height={1080}
        shadows
        gl={{antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.02}}
        dpr={1}
      >
        <RenderGate />
        <CameraRig pos={[0.12, 0.06, 5.45]} look={[0.12, 0.00, 0]} fov={34} />
        <color attach="background" args={['#CFEAE4']} />
        <ambientLight intensity={0.72} color="#FFFBF4" />
        <directionalLight position={[2.8, 4.2, 3.6]} intensity={0.95} color="#FFF4E0" />

        {/* Left: Main Floating Speaking Pose (Sketch #1 Silhouette!) */}
        <WellnessAlly
          position={[-1.42, 0.05, 0.15]}
          rotY={12}
          scale={1.08}
          expr="speaking"
          talkOpen={0.62}
          breath={0.60}
          t={0.4}
          lookX={0.18}
          headTilt={-3}
          showShadow
          shadowY={-0.78}
        />

        {/* Top-Middle: Speaking Open Mouth */}
        <WellnessAlly
          position={[0.42, 0.66, 0.0]}
          rotY={6}
          scale={0.66}
          expr="speaking"
          talkOpen={0.85}
          breath={0.65}
          t={0.2}
          lookX={0}
          showShadow={false}
        />

        {/* Top-Right: Listening Attentively */}
        <WellnessAlly
          position={[1.82, 0.66, 0.0]}
          rotY={-8}
          scale={0.66}
          expr="listening"
          talkOpen={0}
          breath={0.40}
          t={0.7}
          lookX={-0.24}
          headTilt={7}
          showShadow={false}
        />

        {/* Bottom-Middle: Empathetic Concern */}
        <WellnessAlly
          position={[0.42, -0.58, 0.0]}
          rotY={5}
          scale={0.66}
          expr="empathetic"
          talkOpen={0}
          breath={0.45}
          t={1.1}
          lookX={0.08}
          headTilt={-4}
          showShadow={false}
        />

        {/* Bottom-Right: Calm Reassuring Smile */}
        <WellnessAlly
          position={[1.82, -0.58, 0.0]}
          rotY={-5}
          scale={0.66}
          expr="calm"
          talkOpen={0}
          breath={0.90}
          t={1.5}
          lookX={0}
          headTilt={2}
          showShadow={false}
        />
      </ThreeCanvas>

      <div style={{
        position: 'absolute', top: 26, left: 40, fontFamily: '"Segoe UI", Arial, sans-serif',
        color: '#223634', fontWeight: 800, fontSize: 30, letterSpacing: '0.01em',
      }}>
        Cute Pocket Cloud Companion (v3) — Matched MindCastKit Style
      </div>
      {[
        {text: 'MAIN SPEAKING POSE', x: '22%', y: '86%'},
        {text: 'SPEAKING', x: '56%', y: '48%'},
        {text: 'LISTENING', x: '84%', y: '48%'},
        {text: 'EMPATHETIC', x: '56%', y: '93%'},
        {text: 'CALM SMILE', x: '84%', y: '93%'},
      ].map((lbl) => (
        <div key={lbl.text} style={{
          position: 'absolute', left: lbl.x, top: lbl.y, transform: 'translate(-50%, -50%)',
          fontFamily: '"Segoe UI", Arial, sans-serif', fontWeight: 800, fontSize: 18,
          color: '#233836', background: 'rgba(255,255,255,0.86)', padding: '6px 16px',
          borderRadius: 999, border: '2px solid #2D1E28',
        }}>
          {lbl.text}
        </div>
      ))}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ 2. LIVE 9:16 REEL CHEMISTRY TEST (1080x1920)
const RoomCornerBg = () => {
  const {wallMat, floorMat, baseMat, couchMat} = useMemo(() => {
    setRicksLight([0.55, 0.72, 0.42]);
    const brickTex = makeCinderblockTex('#6D9282', '#476659', [4, 2.5]);
    const woodTex = makeWoodPlankTex('#9C6032', '#693B1A', [4, 4]);
    return {
      wallMat: new THREE.MeshStandardMaterial({map: brickTex.map, bumpMap: brickTex.bumpMap, bumpScale: 0.024, roughness: 0.88}),
      floorMat: new THREE.MeshStandardMaterial({map: woodTex.map, bumpMap: woodTex.bumpMap, bumpScale: 0.018, roughness: 0.80}),
      baseMat: new THREE.MeshStandardMaterial({color: '#EAE0CC', roughness: 0.85}),
      couchMat: ricksToonMat('#445A76'),
    };
  }, []);

  const couchGeo = useMemo(() => new THREE.BoxGeometry(2.6, 0.56, 0.85), []);
  const backGeo = useMemo(() => new THREE.BoxGeometry(2.6, 0.78, 0.24), []);

  return (
    <group>
      <mesh position={[0, 2.3, -1.65]} material={wallMat} receiveShadow>
        <planeGeometry args={[9.5, 6.2]} />
      </mesh>
      <mesh position={[0, 0.16, -1.61]} material={baseMat}>
        <boxGeometry args={[9.5, 0.32, 0.06]} />
      </mesh>
      <mesh position={[0, 0, 0.6]} rotation={[-Math.PI / 2, 0, 0]} material={floorMat} receiveShadow>
        <planeGeometry args={[9.5, 7.5]} />
      </mesh>
      <group position={[-0.65, 0, -1.05]} rotation={[0, 0.12, 0]}>
        <RicksInked geo={couchGeo} mat={couchMat} outline={0.014} position={[0, 0.28, 0]} />
        <RicksInked geo={backGeo} mat={couchMat} outline={0.014} position={[0, 0.72, -0.32]} />
      </group>
      <SunbeamWedge position={[-1.4, 2.6, -1.2]} rotation={[0, 0.2, -0.45]} length={4.8} width={2.2} color="#FFE4A8" opacity={0.18} />
    </group>
  );
};

export const WellnessAllyHeroTest916 = () => {
  const heroAngrySpec = useMemo(() => ({
    ...MIND_CAST.hero,
    faces: {
      ...MIND_CAST.hero.faces,
      furious: {eyes: 'ring', brows: 'angry', mouth: 'gritted', vein: true, sweat: true},
    },
  }), []);

  return (
    <AbsoluteFill style={{background: '#2B423D'}}>
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        gl={{antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.04}}
        dpr={1}
      >
        <RenderGate />
        {/* Tight 3/4 RicksClips mobile framing — Furious Hero + Floating Cloud Companion 100% cohesive! */}
        <CameraRig pos={[0.04, 1.54, 4.35]} look={[0.02, 1.38, 0.0]} fov={36} />
        <color attach="background" args={['#3A544E']} />
        <ambientLight intensity={0.56} color="#FFF6E8" />
        <hemisphereLight args={['#FFF2DC', '#4F6C84', 0.45]} />
        <directionalLight position={[2.6, 4.2, 3.2]} intensity={1.12} color="#FFE8C2" castShadow />
        <directionalLight position={[-2.8, 2.0, 2.2]} intensity={0.40} color="#9AC0F0" />

        <RoomCornerBg />

        {/* Left-Center: Furious Hero gripping glowing phone */}
        <MindPerson
          role="hero_r04_cloud_test"
          spec={heroAngrySpec}
          face="furious"
          position={[-0.44, 0, 0.0]}
          rotY={24}
          armL="hips"
          armR="hold"
          propR={<GlowPhoneProp />}
          lean={4}
          headTurn={16}
          headTilt={-4}
        />

        {/* Right: Smaller, adorable pocket-sized Floating Cloud Buddy hovering right beside Hero's head! */}
        <WellnessAlly
          position={[0.32, 1.66, 0.14]}
          rotY={-12}
          scale={0.38}
          expr="speaking"
          talkOpen={0.65}
          breath={0.75}
          t={0.45}
          lookX={-0.36}
          lookY={-0.24}
          headTilt={-5}
          showShadow={false}
        />
      </ThreeCanvas>

      {/* Clean RicksClips caption cleanly below both faces */}
      <div style={{
        position: 'absolute', top: '75%', left: '50%',
        transform: 'translate(-50%, -50%)', textAlign: 'center', width: '86%', pointerEvents: 'none',
      }}>
        <span style={{
          fontFamily: '"Segoe UI", "Arial Rounded MT Bold", Arial, sans-serif',
          fontWeight: 800, fontSize: 52, lineHeight: 1.12, color: '#FFFFFF',
          WebkitTextStroke: '10px #1A1218', paintOrder: 'stroke fill',
          filter: 'drop-shadow(0 5px 10px rgba(0, 0, 0, 0.55))',
        }}>
          “Whatever you do… don’t vent.”
        </span>
      </div>
    </AbsoluteFill>
  );
};
