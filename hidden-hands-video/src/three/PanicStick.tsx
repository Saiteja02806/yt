// @ts-nocheck
// PANIC LAB kit v2 (15 Nov 2026): CLEAN LINE BODIES. Channel 2 only.
// The user wanted the clean, simple look of the "Zombie Outbreak" reference stickmen. We take the STYLE
// (big white round head, single black lines for the body, arms and legs, detail kept for the world)
// but NOT their characters: our own signature items.
//   hero    = blonde high ponytail + red scarf            (theirs: mustard beanie + grey scarf)
//   fever   = hero + plaid blanket over the shoulders + flushed cheeks
//   zombies = darker green heads, angry brows, teeth, a scar; one item each: loose tie / torn cap / work apron
// Use PanicStick + STICK_LOOKS for everything new. PanicToon (PanicCast.tsx, hoodie bodies) is kept for reference.
import * as THREE from 'three';
import React, {useMemo} from 'react';
import {Part, ToonCtx, outlineMaterial, FACE_PHI, FACE_THETA} from './toon3d';
import {R, LEG, skinRamp, facePL, v3, HeroHair, Blanket} from './PanicCast';
import {BoyHair} from './PanicBoy';

const BODY = 1.18;   // length of the body line from the hips to the neck
const LINE = 0.05;   // radius of the body, arm and leg lines
const BLACK = '#141414';

export const STICK_LOOKS = {
  hero: {kind: 'hero', skin: '#F7F2E8', hair: '#F2B630', hairDark: '#C98A14', scarf: '#D8261E', scarfDark: '#A8170F'},
  fever: {kind: 'hero', skin: '#F7F2E8', hair: '#F2B630', hairDark: '#C98A14', scarf: '#D8261E', scarfDark: '#A8170F', blanket: true},
  zTie: {kind: 'zombie', skin: '#4E7A3E', item: 'tie', lh: 1.1, bh: 1.06, hunch: 0.3},
  zCap: {kind: 'zombie', skin: '#4E7A3E', item: 'cap', lh: 1.0, bh: 1.0, hunch: 0.24},
  zApron: {kind: 'zombie', skin: '#4E7A3E', item: 'apron', lh: 0.9, bh: 0.94, hunch: 0.36, wide: 1.25},
};

// arm poses for line bodies: [elbow, wrist] in body coordinates (y up from the hips, +z = facing)
export const STICK_ARM = {
  down: (s) => [[s * 0.22, 0.62, 0.02], [s * 0.28, 0.22, 0.06]],
  ready: (s) => [[s * 0.30, 0.66, 0.14], [s * 0.20, 0.42, 0.40]],
  hug: (s) => [[s * 0.28, 0.70, 0.24], [s * 0.06, 0.92, 0.36]],
  wave: (s) => [[s * 0.50, 1.30, 0.08], [s * 0.56, 1.80, 0.10]],
  point: (s) => [[s * 0.36, 1.00, 0.34], [s * 0.56, 1.10, 0.84]],
  hush: (s) => [[s * 0.26, 0.80, 0.36], [s * 0.02, 1.62, 0.60]],
  reach: (s) => [[s * 0.18, 0.98, 0.46], [s * 0.16, 0.88, 0.98]],
  dangle: (s) => [[s * 0.20, 0.72, 0.36], [s * 0.18, 0.36, 0.62]],
};

const lineMat = () => new THREE.MeshBasicMaterial({color: BLACK});

const LineArm = ({s, pose, bh}) => {
  const [E, W] = typeof pose === 'object' ? [pose.E, pose.W] : (STICK_ARM[pose] || STICK_ARM.down)(s);
  const S = [s * 0.03, BODY * bh - 0.16, 0];
  const key = E.concat(W).map((v) => v.toFixed(3)).join(',') + bh;
  const g = useMemo(() => ({tube: new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v3(S), v3(E), v3(W)]), 28, LINE * 0.9, 8, false), end: new THREE.SphereGeometry(LINE * 1.15, 12, 10)}), [key, s]);
  const m = useMemo(lineMat, []);
  return (
    <group>
      <mesh geometry={g.tube} material={m} castShadow />
      <mesh geometry={g.end} material={m} position={W} />
    </group>
  );
};

// red scarf: a ring around the neck and two ends hanging down the front
const Scarf = ({L, y}) => {
  const g = useMemo(() => {
    const tail = new THREE.BoxGeometry(0.17, 0.5, 0.06);
    tail.translate(0, -0.25, 0);
    return {ring: new THREE.TorusGeometry(0.17, 0.085, 12, 28), tail, stripe: new THREE.BoxGeometry(0.175, 0.05, 0.065)};
  }, []);
  return (
    <group position={[0, y, 0]}>
      <Part geo={g.ring} color={L.scarf} line={0.014} rotation={[Math.PI / 2, 0, 0]} />
      <group position={[0.07, -0.02, 0.17]} rotation={[0.18, 0, 0.12]}>
        <Part geo={g.tail} color={L.scarf} line={0.012} />
        <Part geo={g.stripe} color={L.scarfDark} line={0} position={[0, -0.36, 0]} />
        <Part geo={g.stripe} color={L.scarfDark} line={0} position={[0, -0.44, 0]} />
      </group>
      <group position={[-0.06, -0.02, 0.16]} rotation={[0.1, 0, -0.05]}>
        <Part geo={g.tail} color={L.scarf} line={0.012} scale={[1, 0.7, 1]} />
      </group>
    </group>
  );
};

// ---------- zombie items (one each) ----------
const LooseTie = ({y}) => {
  const g = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(-0.05, 0);
    sh.lineTo(0.05, 0);
    sh.lineTo(0.09, -0.52);
    sh.lineTo(0, -0.62);
    sh.lineTo(-0.09, -0.52);
    sh.closePath();
    return {tie: new THREE.ExtrudeGeometry(sh, {depth: 0.03, bevelEnabled: false}), knot: new THREE.SphereGeometry(0.07, 12, 10), collar: new THREE.TorusGeometry(0.11, 0.035, 8, 20)};
  }, []);
  return (
    <group position={[0, y, 0.04]}>
      <Part geo={g.collar} color="#E6E3D6" line={0.01} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.02, -0.04]} />
      <Part geo={g.knot} color="#9E1C26" line={0.012} position={[0.02, -0.06, 0.03]} />
      <group position={[0.04, -0.1, 0.02]} rotation={[0.25, 0, 0.32]}>
        <Part geo={g.tie} color="#B51F2A" line={0.012} />
      </group>
    </group>
  );
};
const TornCap = () => {
  const g = useMemo(() => {
    const brim = new THREE.CylinderGeometry(R * 0.6, R * 0.6, R * 0.07, 32, 1, false, -Math.PI * 0.42, Math.PI * 0.7);   // part of the brim torn away
    return {dome: new THREE.SphereGeometry(R * 1.03, 40, 18, 0, Math.PI * 2, 0, Math.PI * 0.42), brim, button: new THREE.SphereGeometry(R * 0.07, 10, 8)};
  }, []);
  return (
    <group rotation={[-0.15, 0.5, 0.12]}>
      <Part geo={g.dome} color="#4A6488" line={0.02} />
      <Part geo={g.brim} color="#3A5070" line={0.014} position={[0, R * 0.5, R * 0.86]} rotation={[0.3, 0, 0]} />
      <Part geo={g.button} color="#3A5070" line={0.008} position={[0, R * 1.03, 0]} />
    </group>
  );
};
const WorkApron = ({bh}) => {
  const g = useMemo(() => {
    const bib = new THREE.BoxGeometry(0.5, 0.95, 0.03);
    bib.translate(0, -0.475, 0);
    return {bib, pocket: new THREE.BoxGeometry(0.3, 0.16, 0.035), strap: new THREE.TorusGeometry(0.16, 0.025, 6, 20)};
  }, []);
  return (
    <group>
      <group position={[0, BODY * bh - 0.12, 0.09]} rotation={[0.08, 0, 0]}>
        <Part geo={g.bib} color="#6E5232" line={0.016} />
        <Part geo={g.pocket} color="#5A4228" line={0.01} position={[0, -0.52, 0.01]} />
      </group>
      <Part geo={g.strap} color="#6E5232" line={0.008} position={[0, BODY * bh - 0.04, 0]} rotation={[Math.PI / 2 - 0.3, 0, 0]} />
    </group>
  );
};

// ---------- the line-body character (same props as PanicToon) ----------
export const PanicStick = ({look, expr = 'neutral', armL = 'down', armR = 'down', position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, headTurn = [0, 0, 0], lean = 0, walk = null, drag = 0, t = 0}) => {
  const L = look;
  const zombie = L.kind === 'zombie';
  const lh = L.lh || 1, bh = L.bh || 1, wide = L.wide || 1;
  const leg = LEG * lh;
  const body = BODY * bh;
  const g = useMemo(
    () => ({
      head: new THREE.SphereGeometry(R, 64, 48),
      face: new THREE.SphereGeometry(R * 1.004, 64, 48, Math.PI / 2 - FACE_PHI / 2, FACE_PHI, Math.PI / 2 - FACE_THETA / 2, FACE_THETA),
      line: new THREE.CylinderGeometry(LINE, LINE, 1, 10),
      joint: new THREE.SphereGeometry(LINE, 12, 10),
      foot: (() => { const f = new THREE.SphereGeometry(0.09, 14, 10); f.scale(0.9, 0.55, 1.6); return f; })(),
    }),
    []
  );
  const m = useMemo(lineMat, []);
  const skinMat = useMemo(() => new THREE.MeshToonMaterial({color: L.skin, gradientMap: skinRamp(), emissive: L.skin, emissiveIntensity: zombie ? 0.08 : 0.3}), [L.skin]);
  const faceMat = useMemo(() => new THREE.MeshToonMaterial({map: facePL(expr), gradientMap: skinRamp(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4}), [expr]);
  const headLine = useMemo(() => outlineMaterial(0.045), []);
  const step = walk === null ? 0 : Math.sin(walk);
  const bob = walk === null ? 0 : (zombie ? 0.04 : 0.07) * Math.abs(Math.cos(walk));
  const legSwing = (s) => (walk === null ? 0 : s * step * (zombie ? 0.3 : 0.42));
  const ph = (position[0] || 0) * 1.7 + (position[2] || 0) * 0.9;
  const sway = (zombie ? 0.05 : 0.018) * Math.sin(t * (zombie ? 0.07 : 0.055) + ph);
  const loll = zombie ? 0.12 * Math.sin(t * 0.05 + ph + 1) : 0.05 * Math.sin(t * 0.045 + ph + 1);
  const nod = 0.025 * Math.sin(t * 0.06 + ph);
  return (
    <ToonCtx.Provider value={true}>
      <group position={position} rotation={rotation} scale={scale}>
        {/* legs: single lines from the hips, a small foot so the line sits on the floor */}
        {[-1, 1].map((s) => {
          const trail = zombie && s === 1 ? drag : 0;
          return (
            <group key={s} position={[s * 0.07 * wide, leg + bob, 0]} rotation={[legSwing(s) - trail, 0, s * 0.03]}>
              <mesh geometry={g.line} material={m} position={[0, -leg / 2 + 0.04, 0]} scale={[1, leg - 0.08, 1]} castShadow />
              <mesh geometry={g.joint} material={m} />
              <mesh geometry={g.foot} material={m} position={[0, -leg + 0.05, 0.06]} rotation={[trail * 0.6, 0, 0]} castShadow />
            </group>
          );
        })}
        {/* upper body pivots at the hips: one black line, arms from just under the neck */}
        <group position={[0, leg + bob, 0]} rotation={[lean + (L.hunch || 0), 0, sway]}>
          <mesh geometry={g.line} material={m} position={[0, body / 2, 0]} scale={[wide, body, wide]} castShadow />
          <mesh geometry={g.joint} material={m} />
          {!L.blanket && <LineArm s={-1} pose={armL} bh={bh} />}
          {!L.blanket && <LineArm s={1} pose={armR} bh={bh} />}
          {L.blanket && (
            <group scale={[0.62, 0.86, 0.62]} position={[0, -0.02, 0]}>
              <Blanket />
            </group>
          )}
          {!zombie && !L.noScarf && <Scarf L={L} y={body + 0.02} />}
          {L.item === 'tie' && <LooseTie y={body} />}
          {L.item === 'apron' && <WorkApron bh={bh} />}
          <group position={[0, body + R * 0.92, 0]} rotation={[headTurn[0] + nod + (zombie ? 0.18 : 0), headTurn[1], headTurn[2] + loll]}>
            <mesh geometry={g.head} material={skinMat} castShadow />
            <mesh geometry={g.head} material={headLine} />
            <mesh geometry={g.face} material={faceMat} />
            {!zombie && (L.boy ? <BoyHair color={L.hair} cap={L.cap} capColor={L.capColor} /> : <HeroHair L={L} />)}
            {L.item === 'cap' && <TornCap />}
          </group>
        </group>
      </group>
    </ToonCtx.Provider>
  );
};
