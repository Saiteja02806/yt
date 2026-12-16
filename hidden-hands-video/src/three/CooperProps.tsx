// @ts-nocheck
// Episode 5 (D.B. Cooper) hero props: a 1971 Boeing 727-style jet with the rear airstair, plus story props
// (briefcase, note, money bag, parachutes). Spec: episode-04-atm style, episode-05-dbcooper/ep05-assets-and-shots.md.
// Modelled in METRES (place inside <group scale={PROP_SCALE}> next to the Toon4 cast). Jet nose points +x.
import * as THREE from 'three';
import React, {useMemo, useState, useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, continueRender, delayRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import {Part, ToonCtx, canvasTex, INK} from './toon3d';
import {Box, asphaltTex} from './BrazilSets';
import {PROP_SCALE} from './ATMProps';
import {Toon4, LOOKS4} from './toon4';

const SILVER = '#D9DEE4';
const BLUE = '#1F4E9A';
const RED = '#C8323A';
const GLASS = '#1E2A3E';

const extrudeXY = (pts, depth, bevel = 0.05) => {
  const s = new THREE.Shape();
  pts.forEach((p, i) => (i === 0 ? s.moveTo(p[0], p[1]) : s.lineTo(p[0], p[1])));
  const g = new THREE.ExtrudeGeometry(s, {depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2});
  g.translate(0, 0, -depth / 2);
  g.computeVertexNormals();
  return g;
};

// made-up airline emblem for the red tail (no real logos): a white circle with a swept arrow
const emblemTex = () =>
  canvasTex(256, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#FFFFFF';
    c.beginPath();
    c.arc(w / 2, h / 2, 100, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = RED;
    c.beginPath();
    c.moveTo(60, 160);
    c.lineTo(200, 90);
    c.lineTo(150, 150);
    c.lineTo(200, 175);
    c.closePath();
    c.fill();
  });

// 727-style jet. stairs 0..1 lowers the rear airstair from the belly under the tail; gear 0/1; lights 0..1
export const Jet727 = ({position, rotation, stairs = 0, gear = 1, lights = 1, cabinGlow = 0.6}) => {
  const R = 1.9; // fuselage radius
  const g = useMemo(() => {
    const body = new THREE.CylinderGeometry(R, R, 26, 40, 1, true);
    body.rotateZ(Math.PI / 2);
    const nose = new THREE.SphereGeometry(R, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2);
    nose.rotateZ(-Math.PI / 2);
    nose.scale(2.6, 1, 1);
    // tail cone: the small end points BACK (-x), so rotate the cylinder's +y to -x
    const tail = new THREE.CylinderGeometry(0.55, R, 8, 40, 1, false);
    tail.rotateZ(Math.PI / 2);
    // swept wing planform (x along the body, z out to the tip), seen from above
    const wing = extrudeXY([[3.5, 0], [-2.5, 0], [-9.5, 15.5], [-7.4, 15.5]], 0.35, 0.08);
    wing.rotateX(Math.PI / 2);
    // vertical fin (side profile), swept
    const fin = extrudeXY([[-12.5, 0], [-19.5, 0], [-22.2, 6.2], [-18.6, 6.2]], 0.35, 0.06);
    const stab = extrudeXY([[0, 0], [-3.6, 0], [-5.6, 5.4], [-4.0, 5.4]], 0.25, 0.05);
    stab.rotateX(Math.PI / 2);
    const nacelle = new THREE.CylinderGeometry(0.7, 0.62, 5.2, 28);
    nacelle.rotateZ(Math.PI / 2);
    const intake = new THREE.TorusGeometry(0.62, 0.08, 10, 28);
    intake.rotateY(Math.PI / 2);
    const wheel = new THREE.CylinderGeometry(0.55, 0.55, 0.35, 20);
    wheel.rotateX(Math.PI / 2);
    return {body, nose, tail, wing, fin, stab, nacelle, intake, wheel};
  }, []);
  const emblem = useMemo(emblemTex, []);
  const Y = 3.1; // fuselage centre height with gear down
  const sides = [1, -1];
  return (
    <group position={position} rotation={rotation}>
      <group position={[0, Y, 0]}>
        {/* fuselage: body, nose, upswept tail cone */}
        <Part geo={g.body} color={SILVER} line={0.035} />
        <Part geo={g.nose} color={SILVER} line={0.035} position={[13, 0, 0]} />
        <Part geo={g.tail} color={SILVER} line={0.035} position={[-17, 0.55, 0]} rotation={[0, 0, 0.07]} />
        {/* belly darker, blue cheat line with a thin red pinstripe */}
        {sides.map((s) => (
          <group key={s}>
            <Box size={[34, 0.35, 0.05]} position={[-1, 0.15, s * (R + 0.01)]} color={BLUE} line={0} />
            <Box size={[34, 0.08, 0.05]} position={[-1, -0.12, s * (R + 0.01)]} color={RED} line={0} />
            {/* passenger windows above the cheat line, warm when the cabin is lit */}
            {Array.from({length: 26}).map((_, i) => (
              <Box key={i} size={[0.28, 0.36, 0.04]} position={[9.8 - i * 0.98, 0.62, s * (R + 0.02)]} color={cabinGlow > 0 ? '#FFD88A' : GLASS} glow={cabinGlow} emissive="#FFC860" line={0.008} />
            ))}
            {/* front door outline */}
            <Box size={[0.9, 1.8, 0.04]} position={[11.2, 0.1, s * (R + 0.015)]} color={SILVER} line={0.012} />
          </group>
        ))}
        {/* cockpit windows */}
        {[-0.55, 0, 0.55].map((z, i) => (
          <Box key={i} size={[0.5, 0.42, 0.42]} position={[15.55, 0.75, z]} rotation={[0, 0, -0.35]} color={GLASS} line={0.01} />
        ))}
        {/* low swept wings with a red tip */}
        <Part geo={g.wing} color={SILVER} line={0.03} position={[1.5, -1.1, 0]} />
        <group scale={[1, 1, -1]}>
          <Part geo={g.wing} color={SILVER} line={0.03} position={[1.5, -1.1, 0]} side={THREE.DoubleSide} />
        </group>
        {/* fin with the airline's red tail and the made-up emblem, T-tail stabiliser on top */}
        <Part geo={g.fin} color={RED} line={0.03} position={[0, 1.6, 0]} />
        {sides.map((s) => (
          <mesh key={'em' + s} position={[-19.2, 4.6, s * 0.2]} rotation={[0, s > 0 ? 0 : Math.PI, 0]}>
            <planeGeometry args={[2.0, 2.0]} />
            <meshBasicMaterial map={emblem} transparent />
          </mesh>
        ))}
        <Part geo={g.stab} color={SILVER} line={0.025} position={[-18.4, 7.75, 0]} />
        <group scale={[1, 1, -1]}>
          <Part geo={g.stab} color={SILVER} line={0.025} position={[-18.4, 7.75, 0]} side={THREE.DoubleSide} />
        </group>
        {/* three rear engines: two side pods on pylons, one in the tail with the S-duct intake on top */}
        {sides.map((s) => (
          <group key={'eng' + s} position={[-14, 1.0, s * 2.85]}>
            <Part geo={g.nacelle} color="#C9CED6" line={0.025} />
            <mesh geometry={g.intake} position={[2.6, 0, 0]}>
              <meshToonMaterial color="#8A9098" />
            </mesh>
            <mesh position={[2.62, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
              <circleGeometry args={[0.6, 24]} />
              <meshBasicMaterial color="#141418" />
            </mesh>
            <Box size={[2.0, 0.25, 0.9]} position={[0, 0, -s * 0.85]} color={SILVER} line={0.01} />
          </group>
        ))}
        <Box size={[2.4, 1.0, 1.2]} position={[-15.6, 2.1, 0]} color="#C9CED6" line={0.02} />
        <mesh position={[-14.4, 2.15, 0]} rotation={[0, Math.PI / 2, 0]}>
          <circleGeometry args={[0.45, 22]} />
          <meshBasicMaterial color="#141418" />
        </mesh>
        {/* REAR AIRSTAIR: a ramp hinged at its front edge under the tail; stairs 1 = ~38 degrees (in flight).
            Parked with gear down, use stairs 0.6 so the end rests on the ground and never sinks into it. */}
        <group position={[-14.2, -R + 0.25, 0]} rotation={[0, 0, -stairs * 0.66]}>
          <Box size={[3.6, 0.18, 1.0]} position={[-1.8, 0, 0]} color="#B9BFC8" line={0.015} />
          {Array.from({length: 7}).map((_, i) => (
            <Box key={i} size={[0.08, 0.06, 0.9]} position={[-0.3 - i * 0.48, 0.12, 0]} color="#7A8088" line={0} />
          ))}
          {/* handrails */}
          {[0.48, -0.48].map((z) => (
            <Box key={z} size={[3.4, 0.05, 0.05]} position={[-1.8, 0.6, z]} color="#7A8088" line={0} />
          ))}
        </group>
        {/* the dark opening above the stairs shows once they start to drop */}
        {stairs > 0.02 && <Box size={[3.4, 0.05, 0.95]} position={[-16, -R + 0.32, 0]} color="#0E0E12" line={0} />}
        {/* nav lights: red left tip, green right tip, white tail; a red belly beacon */}
        <Box size={[0.3, 0.2, 0.2]} position={[-7.4, -1.05, -15.4]} color="#FF3030" glow={1.5 * lights} emissive="#FF2020" line={0} />
        <Box size={[0.3, 0.2, 0.2]} position={[-7.4, -1.05, 15.4]} color="#30FF60" glow={1.5 * lights} emissive="#20FF50" line={0} />
        <Box size={[0.25, 0.25, 0.25]} position={[0, -R - 0.1, 0]} color="#FF3030" glow={1.2 * lights} emissive="#FF2020" line={0} />
      </group>
      {/* landing gear */}
      {gear > 0 && (
        <group>
          <Box size={[0.25, Y - R + 0.2, 0.25]} position={[11.5, (Y - R) / 2, 0]} color="#5A5E66" line={0.01} />
          <mesh geometry={g.wheel} position={[11.5, 0.55, 0]}>
            <meshToonMaterial color="#1B1B1F" />
          </mesh>
          {sides.map((s) => (
            <group key={'mg' + s} position={[-1.8, 0, s * 2.9]}>
              <Box size={[0.3, Y - 0.6, 0.3]} position={[0, (Y - 0.6) / 2 + 0.3, 0]} color="#5A5E66" line={0.01} />
              <mesh geometry={g.wheel} position={[0.45, 0.55, 0]}>
                <meshToonMaterial color="#1B1B1F" />
              </mesh>
              <mesh geometry={g.wheel} position={[-0.45, 0.55, 0]}>
                <meshToonMaterial color="#1B1B1F" />
              </mesh>
            </group>
          ))}
        </group>
      )}
    </group>
  );
};

// ---------- story props (metres) ----------
export const Briefcase = ({open = 0}) => (
  <group>
    <Box size={[0.46, 0.08, 0.34]} position={[0, 0.04, 0]} color="#3A2A1E" line={0.006} />
    <group position={[0, 0.08, -0.17]} rotation={[-open * 1.8, 0, 0]}>
      <Box size={[0.46, 0.06, 0.34]} position={[0, 0.03, 0.17]} color="#3A2A1E" line={0.006} />
    </group>
    {open > 0.3 && (
      <group position={[0, 0.09, 0.02]}>
        {[-0.12, -0.04, 0.04, 0.12].map((x) => (
          <mesh key={x} position={[x, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 0.24, 12]} />
            <meshToonMaterial color={RED} />
          </mesh>
        ))}
        <Box size={[0.1, 0.05, 0.07]} position={[0.17, 0, -0.1]} color="#2A2A30" line={0.004} />
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[0.05 + i * 0.03, 0.04, -0.05]} rotation={[0, i, 0]}>
            <torusGeometry args={[0.07, 0.004, 6, 20]} />
            <meshBasicMaterial color={['#E0B030', '#2F64B5', RED][i]} />
          </mesh>
        ))}
      </group>
    )}
  </group>
);
export const MoneyBag = ({color = '#8C7A52', neck = '#6E5E3E'}) => (
  <group>
    <mesh position={[0, 0.28, 0]} scale={[1, 1.15, 0.8]}>
      <sphereGeometry args={[0.28, 20, 14]} />
      <meshToonMaterial color={color} />
    </mesh>
    <mesh position={[0, 0.6, 0]}>
      <cylinderGeometry args={[0.06, 0.12, 0.14, 12]} />
      <meshToonMaterial color={neck} />
    </mesh>
  </group>
);
export const Parachute = ({chest = false}) => (
  <group>
    <Box size={chest ? [0.36, 0.26, 0.18] : [0.4, 0.52, 0.2]} position={[0, chest ? 0.13 : 0.26, 0]} color={chest ? '#6E7A3E' : '#4E5A36'} line={0.008} />
    <Box size={[0.06, chest ? 0.3 : 0.6, 0.21]} position={[0.12, chest ? 0.13 : 0.26, 0]} color="#2A2A2E" line={0} />
    <Box size={[0.06, chest ? 0.3 : 0.6, 0.21]} position={[-0.12, chest ? 0.13 : 0.26, 0]} color="#2A2A2E" line={0} />
  </group>
);

// ---------- review stills ----------
const Gate = () => {
  const [h] = useState(() => delayRender('ep5 draw'));
  const n = useRef(0);
  useFrame(() => {
    n.current += 1;
    if (n.current === 4) continueRender(h);
  });
  return null;
};
const Cam = ({pos, tgt, fov}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    camera.position.set(...pos);
    camera.fov = fov;
    camera.near = 0.3;
    camera.far = 900;
    camera.lookAt(...tgt);
    camera.updateProjectionMatrix();
  });
  return null;
};
const S = PROP_SCALE;
const VIEWS = {
  jet34: {pos: [120, 45, 130], tgt: [-4, 8, 0], fov: 36},
  jetSide: {pos: [0, 14, 200], tgt: [-4, 9, 0], fov: 32},
  jetRear: {pos: [-140, 16, 70], tgt: [-25, 8, 0], fov: 36},
  stairs: {pos: [-62, 3.0, 24], tgt: [-38, 3.8, 0], fov: 42},
};
export const CooperProps = ({view = 'jet34'}) => {
  const V = VIEWS[view];
  const night = false;
  return (
    <AbsoluteFill style={{background: '#22325F'}}>
      <ThreeCanvas width={1080} height={1920} shadows gl={{antialias: true, preserveDrawingBuffer: true}} dpr={1.5}>
        <Gate />
        <color attach="background" args={[night ? '#141C3A' : '#8FB6E0']} />
        <Cam {...V} />
        <hemisphereLight args={[night ? '#6A7CC0' : '#E6F0FF', '#5A4636', night ? 0.5 : 1.2]} />
        <directionalLight position={[60, 90, 70]} intensity={night ? 0.4 : 2.2} color="#FFE8C8" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-80} shadow-camera-right={80} shadow-camera-top={80} shadow-camera-bottom={-80} />
        <ToonCtx.Provider value={true}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[400, 400]} />
            <meshToonMaterial map={asphaltTex([30, 30])} />
          </mesh>
          <group scale={S}>
            <Jet727 stairs={view === 'jetRear' || view === 'stairs' ? 0.6 : 0} />
          </group>
          {/* scale check: Cooper and the attendant beside the plane / at the foot of the stairs */}
          <Toon4 look={LOOKS4.cooper} expr="neutral" position={view === 'stairs' ? [-44, 0, 3.5] : [30, 0, 9]} rotation={[0, view === 'stairs' ? 0.6 : 0.4, 0]} t={3} />
          <Toon4 look={LOOKS4.attendant} expr="worried" position={view === 'stairs' ? [-40, 0, 5] : [24, 0, 10]} rotation={[0, 0.3, 0]} t={20} />
        </ToonCtx.Provider>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

// cast lineup + story props
export const CastCooper = () => (
  <AbsoluteFill style={{background: '#22325F'}}>
    <ThreeCanvas width={1920} height={1080} shadows gl={{antialias: true, preserveDrawingBuffer: true}} dpr={1}>
      <Gate />
      <color attach="background" args={['#2C3A66']} />
      <Cam pos={[0, 2.8, 20]} tgt={[0, 2.3, 0]} fov={32} />
      <hemisphereLight args={['#E6ECFF', '#5A4636', 1.25]} />
      <directionalLight position={[4, 8, 7]} intensity={2.0} color="#FFE2B8" castShadow />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshToonMaterial color="#5A5E68" />
      </mesh>
      {[
        ['cooper', 'smug', 'hold', 'down', <group scale={S} position={[0, -0.05, 0.1]}><Briefcase open={1} /></group>],
        ['attendant', 'shocked', 'up', 'down', null],
        ['pilot', 'worried', 'hips', 'down', null],
        ['fbi', 'focused', 'down', 'hips', <group scale={S} position={[0, -0.6, 0.2]}><MoneyBag /></group>],
        ['boy', 'happy', 'up', 'up', null],
      ].map(([k, e, aR, aL, prop], i) => (
        <Toon4 key={k} look={LOOKS4[k]} expr={e} armR={aR} armL={aL} position={[(i - 2) * 2.7, 0, 0]} t={i * 17} propR={prop} />
      ))}
      {/* the four parachutes on the floor in front, two back packs and two chest packs */}
      <group scale={S} position={[0, 0, 2.2]}>
        <group position={[-0.9, 0, 0]}><Parachute /></group>
        <group position={[-0.3, 0, 0]}><Parachute /></group>
        <group position={[0.3, 0, 0]}><Parachute chest /></group>
        <group position={[0.9, 0, 0]}><Parachute chest /></group>
      </group>
    </ThreeCanvas>
  </AbsoluteFill>
);
