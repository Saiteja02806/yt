// @ts-nocheck
/**
 * నకిలీ తేదీ స్టాంప్ పేపర్ (The Backdated Stamp Paper) — Complete 89.5s Animated Short (StampPaperFilm.tsx)
 */
import React, {useLayoutEffect, useMemo} from 'react';
import {createRoot} from 'react-dom/client';
import {Canvas, useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {WeddingLight, lensPass} from '../village/WeddingFinish';
import {VillageSky2, Ground2, PaintedHouse, NeemTree, CoconutPalm} from '../village/VillageMore';
import {PaddyField} from '../village/VillageSets';
import {makeStampFrontTex, StampTime, StampActor, StampPaperProp} from './StampCast';
import {BanyanPanchayatSet, MoneylenderDeskSet, StampInspectionSet} from './StampSets';
import {spFilm} from './stamp-paper-plan.mjs';
import {cue, pulse} from '../village/wedding-motion.mjs';

function TornBond({split = 0}) {
  const halves=useMemo(()=>[-1,1].map(side=>{
    const tex=makeStampFrontTex();
    tex.repeat.x=.5; tex.offset.x=side<0?0:.5;
    return tex;
  }),[]);
  return <>{halves.map((tex,i)=>{
    const side=i?1:-1;
    return <mesh key={i} position={[side*(.074+.169*split),-.068*split,.016]} rotation={[0,0,-side*.31*split]}>
      <planeGeometry args={[.149,.413]}/><meshBasicMaterial map={tex} side={THREE.DoubleSide}/>
    </mesh>
  })}</>;
}

// The farmer reaches into the close-up from the near side of the desk.
function ThumbPress({s}){
 const approach=cue(s,23.28,.64),transfer=cue(s,24.17,.86),leave=cue(s,25.76,.66);
 const x=.37*(1-approach)-.188*approach+.28*transfer+.36*leave;
 const y=.863+.22*(1-approach)+.093*pulse(s,24.16,.88)-.025*transfer+.27*leave;
 const z=.14*(1-approach)-.30*approach-.08*transfer+.54*leave;
 return <group position={[x,y,z]} rotation={[.05, .28,0]}>
  <mesh position={[.022,.023,.57]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.079,.058,.84,24]}/><meshToonMaterial color="#638e33"/></mesh>
  <mesh position={[.02,.023,.152]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.061,.06,.026,24]}/><meshToonMaterial color="#e6ac50"/></mesh>
  {[0,1,2,3].map(k=><mesh key={k} position={[.038+.022*k,.004+.005*k,.011+.014*k]} rotation={[-.5,.08,0]} scale={[.017,.039,.037]}><sphereGeometry args={[1,16,10]}/><meshToonMaterial color="#cc8149"/></mesh>)}
  <mesh position={[0,.012,.22]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.045,.052,.39,24]}/><meshToonMaterial color="#bb703f"/></mesh>
  <mesh position={[0,.01,.061]} scale={[.062,.057,.081]}><sphereGeometry args={[1,24,16]}/><meshToonMaterial color="#da9059"/></mesh>
  <mesh scale={[.033,.045,.037]}><sphereGeometry args={[1,24,16]}/><meshToonMaterial color="#e5a06b"/></mesh>
  <mesh position={[0,.02,-.029]} scale={[.021,.019,.006]}><sphereGeometry/><meshToonMaterial color="#f2bd92"/></mesh>
 </group>;
}

function StoryScene({plan, s}) {
  const {n, t} = plan;
  const u = (a, d) => cue(t, a, d);
  const p = (a, d) => pulse(t, a, d);

  // Shot 1 & 7: Tight Hero Stamp Paper Front (2021 Forged Loan + Thumbprint)
  if (n === 1 || n === 7) {
    return (
      <>
        <color attach="background" args={['#1F1924']} />
        <ambientLight intensity={0.95} />
        <directionalLight position={[2, 4, 4]} intensity={1.3} />
        <group position={[0, 1.0, 0]} rotation={[0.04 * Math.sin(t * 2), -0.10 + 0.14 * u(0.2, 2.2), 0]}>
          <StampPaperProp aged scale={1.85} />
        </group>
      </>
    );
  }

  // Shot 2: Farmer beside green paddy field
  if (n === 2) {
    return (
      <>
        <VillageSky2 />
        <Ground2 />
        <PaddyField position={[0, 0, -3.5]} size={[5.5, 4.0]} rows={8} cols={12} />
        <CoconutPalm position={[-2.6, 0, -4.5]} h={4.8} seed={4} />
        <NeemTree position={[2.8, 0, -3.8]} seed={9} s={0.95} />
        <PaintedHouse position={[2.6, 0, -6.2]} wall="#e3ac70" band="#884834" />
        <StampActor id="farmer" position={[0, 0, 0]} yaw={6} face="worried" armL="rest" armR="palms" t={s} />
      </>
    );
  }

  // Shot 4 & 5 & 16: Flashback at Moneylender's Verandah Desk (fresh paper, thumbprint, coffee-stain reveal!)
  if (n === 4 || n === 5 || n === 16) {
    return (
      <>
        <MoneylenderDeskSet time={s}/>{n===5&&<ThumbPress s={s}/>}
        {n === 4 && (
          <>
            <StampActor id="moneylender" position={[-0.22, 0.10, -1.05]} yaw={12} face="smug" armL="hips" armR="show" t={s} />
            <StampActor id="farmer" position={[0.62, 0, 0.55]} yaw={152} face="worried" armL="rest" armR="show" t={s} />
          </>
        )}
        {n === 5 && (
          <StampActor id="moneylender" position={[-0.22, 0.10, -1.05]} yaw={8} face="smug" armL="hips" armR="reach" t={s} />
        )}
        {n === 16 && (
          <>
            {/* Coffee-stain flash: yellowed paper dipping right beside the coffee cup! */}
            <group position={[0.19+.16*p(.34,3.51), 1.075-.113*p(.34,3.51), -.49]} rotation={[-0.22, 0.12, -.14-.63*p(.34,3.51)]}>
              <StampPaperProp aged={t>2} scale={1.15} />
              <mesh position={[-.095,.24,-.037]}><sphereGeometry args={[.072,24,18]}/><meshToonMaterial color="#dfaa7a"/></mesh>
              <mesh position={[-.079,.184,.018]} rotation={[0,0,-.47]} scale={[.032,.066,.025]}><sphereGeometry/><meshToonMaterial color="#dfaa7a"/></mesh>
              <mesh position={[-.11,.454,-.065]} rotation={[-.14,0,.08]}><cylinderGeometry args={[.085,.052,.43,24]}/><meshToonMaterial color="#dfaa7a"/></mesh>
              <mesh position={[-.129,.7,-.092]}><cylinderGeometry args={[.116,.095,.56,24]}/><meshToonMaterial color="#d8a23e"/></mesh>
            </group>
            <StampActor id="moneylender" position={[-0.22, 0.10, -1.05]} yaw={18} face="wit_smirk" armL="hips" armR="reach" t={s} />
          </>
        )}
      </>
    );
  }

  // Shot 13: HERO CLOSE-UP on STAMP VENDOR SEAL · SOLD DATE: 2026!
  if (n === 13) {
    const flip = 1;
    return (
      <>
        <color attach="background" args={['#1A1520']} />
        <ambientLight intensity={0.95} />
        <directionalLight position={[2, 4, 4]} intensity={1.35} />
        <group position={[0, 1.05, 0]} rotation={[0, Math.PI * (1 - flip), 0]}>
          <StampPaperProp aged showBack scale={1.95} />
        </group>
      </>
    );
  }

  // Shot 17: Dual-Side Comparison (2021 Front vs 2026 Back!)
  if (n === 17) {
    return <StampInspectionSet />;
  }

  // All remaining shots take place at the Village Banyan Tree Panchayat (రచ్చబండ)!
  const mlFace =
    n === 0 || n === 8 ? 'smug' :
    n === 15 ? 'shock' :
    n === 18 || n === 19 ? 'furious' : 'smug';
  const mlArmR = n === 0 || n === 6 || n === 8 ? 'show' : 'rest';
  const mlPropR = n === 0 || n === 6 || n === 8 ? 'stamp_front' : null;

  const fFace =
    n === 3 || n === 6 ? 'worried' :
    n === 9 ? 'pleading' :
    n === 18 || n === 19 ? 'laugh' : 'worried';

  const dFace =
    n === 6 || n === 10 ? 'doubt' :
    n === 11 || n === 12 || n === 14 ? 'determined' :
    n === 18 || n === 19 ? 'pleased' : 'calm';

  const eFace =
    n === 10 ? 'doubt' :
    n === 18 ? 'furious' :
    n === 19 ? 'pleased' : 'calm';

  return (
    <>
      <BanyanPanchayatSet />

      {/* Panchayat Elder on raised banyan platform */}
      <StampActor
        id="elder"
        position={[[11,12,14].includes(n)?1.88:0, 0.35, -1.12]}
        yaw={0}
        face={eFace}
        armL={n === 18 ? 'show' : 'rest'}
        armR={n === 18 ? 'show' : 'rest'}
        t={s}
      />

      {/* Torn forged bond flying apart in Shot 18! */}
      {n === 18 && (
        <group position={[0, 1.04, -.67]}>
          <TornBond split={u(.75,.42)} />
        </group>
      )}

      {/* Moneylender (exits right in Shot 19!) */}
      <StampActor
        id="moneylender"
        position={[-0.78 - (n === 19 ? 0.86 * u(.4, 3.5) : 0), 0, 0.92]}
        yaw={n === 19 ? 24-114*u(.02,.45) : n===8?14:28}
        face={mlFace}
        armL="hips"
        armR={mlArmR}
        propR={mlPropR}
        headYaw={n === 15 ? -6 + 9*u(.35,.68) : 0}
        t={s}
      />

      {/* Farmer (hidden in Shots 11/12/14 so Daughter steps cleanly front-and-center with zero head overlap!) */}
      {![10,11,12,14,18].includes(n) && (
        <StampActor
          id="farmer"
          position={[0.28, 0, 1.10]}
          yaw={n === 9 ? 2 : n === 19 ? 8 : -16}
          face={fFace}
          armL={n === 19 ? 'up' : 'rest'}
          armR={n === 9 ? 'palms' : n === 19 ? 'up' : 'rest'}
          t={s}
        />
      )}

      {/* Farmer's College Daughter */}
      {![0,8,9,15,18].includes(n) && (
        <StampActor
          id="daughter"
          position={[n === 11 || n === 12 || n === 14 ? 0.08 : 0.92, 0, n===11?1.015+.37*u(0,1.69):n===12||n===14?1.385:1.05]}
          yaw={n === 11 || n === 12 || n === 14 ? -9 : -26}
          face={dFace}
          armL="hips"
          armR={n === 11 || n === 12 || n === 14 ? 'point' : n === 19 ? 'up' : 'rest'}
          propR={[11,12,14].includes(n) ? 'stamp_turn' : null}
          t={s}
        />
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
    if(req.probe){
      camera.updateMatrixWorld();scene.updateMatrixWorld(true);
      const fr=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
      let seen=0;
      scene.traverseVisible(o=>{if(o.isMesh){
        if(!o.matrixWorld.elements.every(Number.isFinite)) throw Error('bad pose '+req.s);
        if(fr.intersectsObject(o))seen++;
      }});
      if(!seen)req.reject(Error('empty shot '+req.s));else req.resolve(seen);
      return;
    }
    const id = requestAnimationFrame(() => {
      try {
        const g = gl.getContext();
        const gpu = g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL);
        if (!gpu.includes('4050')) throw Error(gpu);
        camera.userData.focus = camera.position.distanceTo(new THREE.Vector3(...target));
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
window.frame = ([s, w, h, probe=false]) =>
  new Promise((resolve, reject) => {
    const plan = spFilm(s);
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
          <StampTime value={s}><StoryScene plan={plan} s={s} /></StampTime>
          <Capture req={{resolve, reject, s,probe}} plan={plan} />
        </Canvas>
      </div>,
    );
  });
