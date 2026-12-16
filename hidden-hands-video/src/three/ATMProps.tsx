// @ts-nocheck
// Episode 4 (the empty ATM) hero props: a 1993 Cadillac DeVille-style sedan and an early-2000s freestanding ATM.
// Spec: episode-04-atm/ep04-assets-and-shots.md. Units are metres. Car faces +x; ATM faces +z.
import * as THREE from 'three';
import React, {useMemo, useState, useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import {Part, ToonCtx, canvasTex, INK} from './toon3d';
import {Box, signTex, asphaltTex} from './BrazilSets';

// PROP_SCALE: the props are modelled in real metres; the Toon4 cast stands ~4.5 units for a 1.75 m adult,
// so every real-size prop goes in the scene as <group scale={PROP_SCALE}>. ATM ~4.5 units, car roof ~3.5.
export const PROP_SCALE = 2.4;
const BURGUNDY = '#7A1E33';
const CHROME = '#E4E9F0';
const CHROME_D = '#9AA3AE';
const GLASS = '#22324A';
const VINYL = '#E9DFC6';

// side profile -> extruded body (centred on z)
const extrude = (pts, depth, bevel = 0.05, holes = null) => {
  const s = new THREE.Shape();
  pts.forEach((p, i) => (p.arc ? s.absarc(p.arc[0], p.arc[1], p.arc[2], Math.PI, 0, true) : i === 0 ? s.moveTo(p[0], p[1]) : s.lineTo(p[0], p[1])));
  const g = new THREE.ExtrudeGeometry(s, {depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 20});
  g.translate(0, 0, -depth / 2);
  g.computeVertexNormals();
  return g;
};

const plateTex = () =>
  canvasTex(512, 256, (c, w, h) => {
    c.fillStyle = '#F4F1E6';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#1F3B7A';
    c.lineWidth = 12;
    c.strokeRect(8, 8, w - 16, h - 16);
    c.fillStyle = '#1F3B7A';
    c.textAlign = 'center';
    c.font = 'bold 50px Arial';
    c.fillText('TENNESSEE', w / 2, 66);
    c.fillStyle = '#1A1A1A';
    c.font = 'bold 120px Arial';
    c.fillText('MXK 482', w / 2, 200);
  });

// made-up crest badge (not the real logo): a small shield with a wreath line
const Crest = ({position, rotation, s = 1}) => (
  <group position={position} rotation={rotation} scale={s}>
    <Box size={[0.03, 0.13, 0.11]} color="#D9B44A" line={0.006} />
    <Box size={[0.035, 0.06, 0.05]} position={[0, 0.02, -0.025]} color="#B3263A" line={0} />
    <Box size={[0.035, 0.06, 0.05]} position={[0, -0.03, 0.025]} color="#1F3B7A" line={0} />
  </group>
);

const Wheel = ({position, side, spin = 0}) => {
  const g = useMemo(
    () => ({
      tyre: new THREE.CylinderGeometry(0.36, 0.36, 0.24, 32),
      wall: new THREE.CylinderGeometry(0.29, 0.29, 0.25, 32),
      inner: new THREE.CylinderGeometry(0.25, 0.25, 0.255, 32),
      cover: new THREE.CylinderGeometry(0.21, 0.21, 0.26, 32),
      cap: new THREE.CylinderGeometry(0.06, 0.06, 0.28, 16),
    }),
    []
  );
  return (
    <group position={position} rotation={[Math.PI / 2, spin, 0]}>
      <Part geo={g.tyre} color="#1B1B1F" line={0.015} />
      <Part geo={g.wall} color="#F4F2EA" line={0} />
      <Part geo={g.inner} color="#1B1B1F" line={0} />
      <Part geo={g.cover} color={CHROME} line={0} />
      {Array.from({length: 14}).map((_, i) => (
        <group key={i} rotation={[0, (i / 14) * Math.PI * 2, 0]}>
          <Box size={[0.012, 0.012, 0.19]} position={[0, side * 0.135, 0.09]} color={CHROME_D} line={0} />
        </group>
      ))}
      <Part geo={g.cap} color="#D9B44A" line={0.006} />
    </group>
  );
};

// rear door (the one the ATM sticks out of), hinged at its front edge
const RearDoor = ({side, open, color = BURGUNDY}) => {
  const z = side * 1.0;
  const winShape = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.0, 0);
    s.lineTo(0, 0.36);
    s.lineTo(-0.74, 0.36);
    s.lineTo(-0.86, 0);
    return new THREE.ShapeGeometry(s);
  }, []);
  return (
    <group position={[-0.12, 0, z]} rotation={[0, side * open * 1.2, 0]}>
      <Box size={[1.0, 0.6, 0.04]} position={[-0.5, 0.67, 0]} color={color} line={0.012} />
      <Box size={[1.0, 0.035, 0.03]} position={[-0.5, 0.62, side * 0.03]} color={CHROME} line={0} />
      <Box size={[0.14, 0.03, 0.03]} position={[-0.2, 0.86, side * 0.03]} color={CHROME} line={0.004} />
      <Box size={[0.98, 0.04, 0.035]} position={[-0.5, 0.985, 0]} color={CHROME_D} line={0} />
      <Trim pts={[[-0.03, 1.0], [-0.03, 1.36], [-0.77, 1.36], [-0.89, 1.0]]} z={side * 0.012} />
      <mesh geometry={winShape} position={[-0.03, 1.0, side * 0.01]} rotation={[0, side > 0 ? 0 : Math.PI, 0]} scale={[side > 0 ? 1 : -1, 1, 1]}>
        <meshBasicMaterial color={GLASS} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

// thin chrome trim along a polyline drawn in the car's side plane (x, y) at depth z
const Trim = ({pts, z, t = 0.028, color = CHROME}) => (
  <group>
    {pts.slice(1).map((q, i) => {
      const p = pts[i];
      const dx = q[0] - p[0], dy = q[1] - p[1];
      const L = Math.hypot(dx, dy);
      return <Box key={i} size={[L + t, t, 0.025]} position={[(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, z]} rotation={[0, 0, Math.atan2(dy, dx)]} color={color} line={0} />;
    })}
  </group>
);

export const Cadillac = ({position, rotation, rearDoor = 0, rearDoorL = 0, sink = 0, spin = 0, lights = 0, brake = 0, color = BURGUNDY, vinyl = true, roofColor = VINYL}) => {
  const g = useMemo(() => {
    // 1989-93 DeVille profile: long flat hood, long flat deck, wheel arches, soft rounded edges
    const body = extrude(
      [
        [-2.6, 0.3],
        [-2.14, 0.3],
        {arc: [-1.62, 0.3, 0.52]},
        [1.03, 0.3],
        {arc: [1.55, 0.3, 0.52]},
        [2.6, 0.3],
        [2.65, 0.5],
        [2.65, 0.84],
        [2.58, 0.93],
        [0.95, 0.97],
        [-1.5, 0.97],
        [-2.52, 0.95],
        [-2.62, 0.88],
      ],
      1.8,
      0.09
    );
    const cabin = extrude(
      [
        [0.9, 0.98],
        [0.15, 1.38],
        [-1.2, 1.4],
        [-1.4, 0.98],
      ],
      1.5,
      0.08
    );
    // padded half-roof over the rear and the wide formal C-pillar
    const vinyl = extrude(
      [
        [-0.3, 1.44],
        [-1.23, 1.44],
        [-1.45, 0.99],
        [-1.06, 0.99],
        [-0.98, 1.41],
      ],
      1.62,
      0.05
    );
    const fwin = new THREE.Shape();
    fwin.moveTo(0.8, 1.0);
    fwin.lineTo(0.18, 1.35);
    fwin.lineTo(-0.08, 1.36);
    fwin.lineTo(-0.08, 1.0);
    return {
      body,
      cabin,
      vinyl,
      fwin: new THREE.ShapeGeometry(fwin),
      under: new THREE.BoxGeometry(4.6, 0.3, 1.6),
      lip: new THREE.TorusGeometry(0.52, 0.02, 8, 28, Math.PI),
      wreath: new THREE.TorusGeometry(0.05, 0.009, 8, 24),
    };
  }, []);
  const plate = useMemo(plateTex, []);
  const sides = [1, -1];
  return (
    <group position={position} rotation={rotation}>
      {sides.map((s) => (
        <Wheel key={'f' + s} position={[1.55, 0.36, s * 0.82]} side={s} spin={spin} />
      ))}
      {sides.map((s) => (
        <Wheel key={'r' + s} position={[-1.62, 0.36, s * 0.82]} side={s} spin={spin} />
      ))}
      {/* body sags at the back when the ATM goes in */}
      <group position={[0, -sink * 0.06, 0]} rotation={[0, 0, sink * 0.035]}>
        <mesh geometry={g.under} position={[0, 0.45, 0]}>
          <meshBasicMaterial color="#121214" />
        </mesh>
        <Part geo={g.body} color={color} line={0.025} />
        <Part geo={g.cabin} color={color} line={0.02} />
        {vinyl && <Part geo={g.vinyl} color={roofColor} line={0.018} />}
        {/* raised hood centre running into the grille */}
        <Box size={[1.55, 0.035, 0.5]} position={[1.85, 1.075, 0]} color={color} line={0.01} />
        {/* glass: windshield and back light */}
        <Box size={[0.88, 0.02, 1.4]} position={[0.57, 1.24, 0]} rotation={[0, 0, Math.atan2(-0.4, 0.75)]} color={GLASS} line={0.012} />
        <Box size={[0.46, 0.02, 1.32]} position={[-1.36, 1.22, 0]} rotation={[0, 0, Math.atan2(0.42, 0.2)]} color={GLASS} line={0.012} />
        {sides.map((s) => (
          <group key={'side' + s}>
            <mesh geometry={g.fwin} position={[0, 0, s * 0.85]} rotation={[0, s > 0 ? 0 : Math.PI, 0]} scale={[s > 0 ? 1 : -1, 1, 1]}>
              <meshBasicMaterial color={GLASS} side={THREE.DoubleSide} />
            </mesh>
            {/* chrome window frame, drip rail, belt trim */}
            <Trim pts={[[0.8, 1.0], [0.18, 1.35], [-0.08, 1.36], [-0.08, 1.0]]} z={s * 0.862} />
            <Trim pts={[[0.95, 1.0], [0.17, 1.42], [-1.22, 1.44]]} z={s * 0.9} t={0.03} />
            <Box size={[1.0, 0.04, 0.035]} position={[0.42, 0.985, s * 0.995]} color={CHROME} line={0} />
            <Box size={[0.9, 0.04, 0.035]} position={[-1.9, 0.985, s * 0.99]} color={CHROME} line={0} />
            {/* door seams and handle */}
            {[0.92, -0.1].map((x) => (
              <Box key={x} size={[0.015, 0.6, 0.01]} position={[x, 0.66, s * 0.995]} color={INK} line={0} />
            ))}
            <Box size={[0.14, 0.03, 0.03]} position={[0.1, 0.86, s * 1.0]} color={CHROME} line={0.004} />
            {/* full-length body-side moulding (chrome over black rubber) and bright rocker */}
            <Box size={[2.55, 0.06, 0.03]} position={[1.3, 0.62, s * 1.0]} color="#1E1E22" line={0} />
            <Box size={[2.55, 0.02, 0.035]} position={[1.3, 0.62, s * 1.003]} color={CHROME} line={0} />
            <Box size={[1.3, 0.06, 0.03]} position={[-1.9, 0.62, s * 1.0]} color="#1E1E22" line={0} />
            <Box size={[1.3, 0.02, 0.035]} position={[-1.9, 0.62, s * 1.003]} color={CHROME} line={0} />
            <Box size={[2.0, 0.08, 0.03]} position={[-0.05, 0.3, s * 0.97]} color={CHROME} line={0.004} />
            {/* wheel arch lips */}
            {[1.55, -1.62].map((x) => (
              <mesh key={'lip' + x} geometry={g.lip} position={[x, 0.3, s * 0.99]}>
                <meshBasicMaterial color="#2A1016" />
              </mesh>
            ))}
            {/* the door opening (dark interior + tan bench seat) shows when the rear door swings out */}
            <Box size={[0.98, 0.95, 0.01]} position={[-0.62, 0.86, s * 0.982]} color="#17120F" line={0} />
            <Box size={[0.8, 0.4, 0.012]} position={[-0.66, 0.74, s * 0.987]} color="#B89A72" line={0.004} />
            <RearDoor side={s} open={s > 0 ? rearDoor : rearDoorL} color={color} />
            {/* opera lamp on the padded C-pillar */}
            <Box size={[0.12, 0.04, 0.02]} position={[-1.2, 1.2, s * 0.87]} color="#F2C66A" glow={0.6} emissive="#F2C66A" line={0.005} />
            {/* side mirror */}
            <Box size={[0.1, 0.1, 0.16]} position={[0.72, 1.07, s * 1.02]} color={CHROME} line={0.008} />
            {/* rust and a scrape: it's an old car */}
            <Box size={[0.22, 0.08, 0.01]} position={[-2.15, 0.45, s * 0.995]} color="#8A4A22" line={0} />
            <Box size={[0.12, 0.05, 0.01]} position={[0.95, 0.42, s * 0.995]} color="#7A4020" line={0} />
            {/* front: wide composite headlamp in chrome, corner lamp wrapping round the side */}
            <Box size={[0.04, 0.2, 0.46]} position={[2.755, 0.78, s * 0.56]} color={CHROME} line={0.008} />
            <Box size={[0.03, 0.15, 0.4]} position={[2.775, 0.78, s * 0.56]} color="#FFF6D8" glow={0.2 + lights * 2.2} emissive="#FFF2C0" line={0} />
            <Box size={[0.04, 0.15, 0.13]} position={[2.745, 0.78, s * 0.86]} color="#F2A33A" glow={0.4 + lights} emissive="#F2A33A" line={0.005} />
            <Box size={[0.26, 0.15, 0.03]} position={[2.6, 0.78, s * 0.995]} color="#F2A33A" glow={0.3 + lights} emissive="#F2A33A" line={0.005} />
            {/* rear: little fins at the fender tips carrying the thin vertical tail lamps */}
            <Box size={[0.14, 0.58, 0.2]} position={[-2.66, 0.66, s * 0.82]} color={color} line={0.01} />
            <Box size={[0.03, 0.5, 0.14]} position={[-2.745, 0.66, s * 0.82]} color="#C8202E" glow={0.35 + brake * 1.5} emissive="#E0303A" line={0.006} />
          </group>
        ))}
        {/* tall, narrow waterfall grille: chrome frame, fine vertical bars, top cap rolling onto the hood */}
        <Box size={[0.05, 0.44, 0.54]} position={[2.755, 0.76, 0]} color="#121215" line={0.01} />
        {Array.from({length: 13}).map((_, i) => (
          <Box key={'gb' + i} size={[0.03, 0.42, 0.016]} position={[2.785, 0.76, -0.24 + i * (0.48 / 12)]} color={CHROME} line={0} />
        ))}
        <Box size={[0.06, 0.46, 0.04]} position={[2.775, 0.76, 0.28]} color={CHROME} line={0.005} />
        <Box size={[0.06, 0.46, 0.04]} position={[2.775, 0.76, -0.28]} color={CHROME} line={0.005} />
        <Box size={[0.2, 0.05, 0.6]} position={[2.68, 1.0, 0]} color={CHROME} line={0.006} />
        <Crest position={[2.79, 0.9, 0]} s={0.8} />
        {/* stand-up wreath-and-crest hood ornament */}
        <group position={[2.45, 1.16, 0]} rotation={[0, Math.PI / 2, 0]}>
          <mesh geometry={g.wreath}>
            <meshStandardMaterial color={CHROME} metalness={0.6} roughness={0.25} />
          </mesh>
          <Box size={[0.02, 0.05, 0.04]} position={[0, 0, 0]} color="#D9B44A" line={0} />
          <Box size={[0.02, 0.06, 0.02]} position={[0, -0.06, 0]} color={CHROME} line={0} />
        </group>
        {/* body-colour bumpers with a chrome strip over black rubber */}
        {[2.83, -2.81].map((x) => (
          <group key={'bump' + x}>
            <Box size={[0.18, 0.24, 1.92]} position={[x, 0.42, 0]} color={color} line={0.012} />
            <Box size={[0.19, 0.06, 1.93]} position={[x, 0.43, 0]} color="#1E1E22" line={0} />
            <Box size={[0.195, 0.025, 1.935]} position={[x, 0.43, 0]} color={CHROME} line={0} />
          </group>
        ))}
        {/* rear: chrome deck trim, lamp panel, Tennessee plate */}
        <Box size={[0.03, 0.05, 1.3]} position={[-2.72, 0.9, 0]} color={CHROME} line={0} />
        <Box size={[0.03, 0.18, 1.3]} position={[-2.715, 0.72, 0]} color="#2A1A1E" line={0.006} />
        <mesh position={[-2.74, 0.56, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[0.34, 0.17]} />
          <meshBasicMaterial map={plate} />
        </mesh>
        {/* antenna */}
        <Box size={[0.01, 0.6, 0.01]} position={[-2.2, 1.3, -0.8]} color="#2A2A2E" line={0} />
      </group>
    </group>
  );
};

// ---------------- ATM ----------------
const atmSign = () => signTex('ATM', '#55657F', '#2B3446', 512, 160, 110);
const logosTex = () =>
  canvasTex(256, 128, (c, w, h) => {
    c.fillStyle = '#EDE6D2';
    c.fillRect(0, 0, w, h);
    const cols = ['#C8323A', '#2F6FB5', '#E8A32E', '#3C9A5A'];
    cols.forEach((col, i) => {
      c.fillStyle = col;
      c.beginPath();
      c.roundRect(12 + (i % 2) * 120, 12 + Math.floor(i / 2) * 58, 110, 48, 8);
      c.fill();
    });
  });

const Bolt = ({position, out = 0}) => (
  <group position={position} rotation={[out * 0.5, 0, out * 0.35]}>
    <group position={[0, out * 0.12, 0]}>
      <Box size={[0.075, 0.045, 0.075]} position={[0, 0.022, 0]} color="#C9CED6" line={0.006} />
      {out > 0.05 && <Box size={[0.026, 0.16 * out, 0.026]} position={[0, -0.08 * out, 0]} color="#D9DDE3" line={0.003} />}
    </group>
  </group>
);

export const ATM = ({position, rotation, bolts = [0, 0, 0, 0], door = 0, cord = true, dust = true}) => {
  const sign = useMemo(atmSign, []);
  const logos = useMemo(logosTex, []);
  const cordGeo = useMemo(() => {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.25, 0.2, -0.32),
      new THREE.Vector3(0.3, 0.05, -0.55),
      new THREE.Vector3(0.1, 0.015, -0.9),
      new THREE.Vector3(0.35, 0.015, -1.3),
      new THREE.Vector3(0.2, 0.015, -1.6),
    ]);
    return new THREE.TubeGeometry(c, 40, 0.012, 8);
  }, []);
  const BEIGE = '#D9CBA6';
  return (
    <group position={position} rotation={rotation}>
      {/* plinth with steel feet; bolts pop out as `bolts` go 0 -> 1 */}
      <Box size={[0.8, 0.12, 0.7]} position={[0, 0.06, 0]} color="#3C3D44" line={0.012} />
      {/* steel feet stick out past the plinth so the floor bolts can be seen (and pop out) */}
      {[
        [-0.47, 0.41],
        [0.47, 0.41],
        [-0.47, -0.41],
        [0.47, -0.41],
      ].map(([x, z], i) => (
        <group key={i}>
          <Box size={[0.2, 0.025, 0.2]} position={[x * 0.92, 0.013, z * 0.92]} color="#7A7E86" line={0.005} />
          <Bolt position={[x, 0.026, z]} out={bolts[i]} />
        </group>
      ))}
      {/* safe: walls so the front door can open onto the empty inside */}
      <Box size={[0.74, 0.9, 0.04]} position={[0, 0.57, -0.29]} color={BEIGE} line={0.012} />
      <Box size={[0.04, 0.9, 0.62]} position={[-0.35, 0.57, 0]} color={BEIGE} line={0.012} />
      <Box size={[0.04, 0.9, 0.62]} position={[0.35, 0.57, 0]} color={BEIGE} line={0.012} />
      <Box size={[0.74, 0.04, 0.62]} position={[0, 0.14, 0]} color={BEIGE} line={0.01} />
      <Box size={[0.66, 0.84, 0.01]} position={[0, 0.57, -0.265]} color="#2A2A30" line={0} />
      {/* two empty cash cassettes and dust */}
      {[0.38, 0.72].map((y) => (
        <group key={y}>
          <Box size={[0.56, 0.2, 0.46]} position={[0, y, -0.02]} color="#6F747C" line={0.006} />
          <Box size={[0.5, 0.02, 0.4]} position={[0, y + 0.105, -0.02]} color="#2E3036" line={0} />
        </group>
      ))}
      {dust && <Box size={[0.3, 0.004, 0.2]} position={[0.08, 0.165, 0.1]} color="#8C8577" line={0} />}
      {/* safe door, hinged on the left edge */}
      <group position={[-0.37, 0.57, 0.31]} rotation={[0, -door * 1.9, 0]}>
        <Box size={[0.74, 0.9, 0.04]} position={[0.37, 0, 0]} color={BEIGE} line={0.012} />
        <Box size={[0.6, 0.72, 0.01]} position={[0.37, -0.02, 0.025]} color="#CDBE97" line={0.005} />
        <Box size={[0.06, 0.06, 0.03]} position={[0.62, 0.0, 0.04]} color="#5A5D64" line={0.004} />
        {/* cash slot with chrome lip */}
        <Box size={[0.34, 0.06, 0.02]} position={[0.37, 0.34, 0.035]} color="#141416" line={0.004} />
        <Box size={[0.36, 0.015, 0.03]} position={[0.37, 0.375, 0.04]} color={CHROME} line={0} />
        {/* scuffs */}
        <Box size={[0.1, 0.03, 0.005]} position={[0.2, -0.3, 0.025]} color="#A89A78" line={0} />
        <Box size={[0.06, 0.02, 0.005]} position={[0.5, -0.36, 0.025]} color="#A89A78" line={0} />
      </group>
      {/* keypad shelf */}
      <Box size={[0.78, 0.08, 0.76]} position={[0, 1.06, 0.06]} color="#4A4B53" line={0.01} />
      {Array.from({length: 12}).map((_, i) => (
        <Box key={'k' + i} size={[0.055, 0.02, 0.045]} position={[-0.08 + (i % 3) * 0.07, 1.11, 0.16 + Math.floor(i / 3) * 0.055]} color={i % 3 === 2 && i > 8 ? '#3C9A5A' : '#C9CCD2'} line={0.003} />
      ))}
      {/* upper unit: dark bezel, dead screen, side buttons, card and receipt slots */}
      <Box size={[0.74, 0.55, 0.5]} position={[0, 1.37, -0.06]} color={BEIGE} line={0.012} />
      <Box size={[0.64, 0.46, 0.02]} position={[0, 1.38, 0.2]} color="#26272C" line={0.006} />
      <Box size={[0.36, 0.27, 0.02]} position={[0, 1.4, 0.215]} color="#1C2E25" line={0.004} />
      <Box size={[0.1, 0.27, 0.005]} position={[-0.06, 1.4, 0.226]} color="#2A4034" line={0} />
      {[-1, 1].map((sd) =>
        [0, 1, 2, 3].map((j) => <Box key={sd + '_' + j} size={[0.05, 0.035, 0.02]} position={[sd * 0.25, 1.5 - j * 0.065, 0.215]} color="#9EA3AB" line={0.003} />)
      )}
      <Box size={[0.1, 0.03, 0.03]} position={[0.22, 1.18, 0.21]} color="#2F8A4A" line={0.004} />
      <Box size={[0.1, 0.02, 0.03]} position={[-0.22, 1.18, 0.21]} color="#141416" line={0.004} />
      {/* card-logo sticker on the side */}
      <mesh position={[0.372, 1.37, -0.06]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[0.3, 0.15]} />
        <meshBasicMaterial map={logos} />
      </mesh>
      {/* topper sign, switched off (the machine is dead) */}
      <Box size={[0.74, 0.22, 0.46]} position={[0, 1.76, -0.06]} color="#4A5670" line={0.012} />
      <mesh position={[0, 1.76, 0.172]}>
        <planeGeometry args={[0.66, 0.18]} />
        <meshBasicMaterial map={sign} color="#9AA6BA" />
      </mesh>
      {/* the unplugged power cord trailing behind, plug at the end */}
      {cord && (
        <group>
          <mesh geometry={cordGeo}>
            <meshBasicMaterial color="#141416" />
          </mesh>
          <Box size={[0.05, 0.035, 0.07]} position={[0.2, 0.02, -1.63]} color="#1E1E22" line={0.004} />
          <Box size={[0.008, 0.008, 0.03]} position={[0.19, 0.02, -1.68]} color="#C9A24A" line={0} />
          <Box size={[0.008, 0.008, 0.03]} position={[0.21, 0.02, -1.68]} color="#C9A24A" line={0} />
        </group>
      )}
    </group>
  );
};

// ---------------- turntable stills for review ----------------
const Gate = () => {
  const [h] = useState(() => delayRender('props draw'));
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
    camera.near = 0.1;
    camera.far = 200;
    camera.lookAt(...tgt);
    camera.updateProjectionMatrix();
  });
  return null;
};
const VIEWS = {
  car34: {pos: [8.8, 2.6, 7.2], tgt: [0, 0.75, 0], fov: 42},
  carSide: {pos: [0, 1.4, 13.5], tgt: [0, 0.8, 0], fov: 30},
  carRear: {pos: [-8.6, 2.5, 6.0], tgt: [0, 0.75, 0], fov: 42},
  carFront: {pos: [9.5, 1.4, 3.0], tgt: [0.4, 0.75, 0], fov: 30},
  atm: {pos: [1.9, 1.7, 2.6], tgt: [0, 1.0, 0], fov: 40},
  atmOpen: {pos: [1.6, 1.4, 2.4], tgt: [0, 0.8, 0], fov: 40},
  carATM: {pos: [3.4, 2.2, 6.8], tgt: [-0.6, 0.95, 1.1], fov: 40},
  flashTest: {pos: [2.0, 4.2, 12.5], tgt: [-0.2, 2.6, 0], fov: 46},
  scaleTest: {pos: [-1.0, 6.0, 26], tgt: [-1.0, 2.6, 0], fov: 44},
};
export const ATMProps = ({view = 'car34'}) => {
  const V = VIEWS[view];
  const atmOnly = view.startsWith('atm');
  void atmOnly;
  return (
    <AbsoluteFill style={{background: '#1C2A5A'}}>
      <ThreeCanvas width={1080} height={1920} shadows gl={{antialias: true, preserveDrawingBuffer: true}} dpr={1.5}>
        <Gate />
        <color attach="background" args={['#22325F']} />
        <Cam {...V} />
        <hemisphereLight args={['#A9BEF0', '#5A4636', view === 'flashTest' ? 0.25 : 1.1]} />
        <directionalLight position={[6, 9, 7]} intensity={view === 'flashTest' ? 0.15 : 2.2} color="#FFE2B8" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-16} shadow-camera-right={16} shadow-camera-top={16} shadow-camera-bottom={-16} />
        <pointLight position={[-4, 3, -4]} intensity={30} color="#6F8CFF" distance={20} decay={1.5} />
        <ToonCtx.Provider value={true}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[40, 40]} />
            <meshToonMaterial map={asphaltTex([8, 8])} />
          </mesh>
          {view === 'scaleTest' ? (
            <>
              <group scale={PROP_SCALE} position={[3.2, 0, -3.4]}>
                <Cadillac rearDoor={0.9} />
              </group>
              <group scale={PROP_SCALE} position={[-6.2, 0, 0.6]} rotation={[0, 0.5, 0]}>
                <ATM />
              </group>
              <Toon4 look={LOOKS4.leader} expr="smug" armR="hold" armL="hips" position={[-3.4, 0, 1.6]} rotation={[0, -0.3, 0]} t={3} propR={<Crowbar rotation={[0.2, 0, -0.5]} />} />
              <Toon4 look={LOOKS4.muscle} expr="neutral" position={[-1.2, 0, 2.2]} t={20} />
              <Toon4 look={LOOKS4.lookout} expr="worried" position={[1.0, 0, 2.6]} t={40} />
            </>
          ) : view === 'flashTest' ? (
            <>
              <group scale={PROP_SCALE} position={[1.8, 0, -0.8]} rotation={[0, -0.5, 0]}>
                <ATM />
              </group>
              <Toon4 look={LOOKS4.lookout} expr="worried" armR="hold" armL="down" position={[-2.6, 0, 0.8]} rotation={[0, 1.15, 0]} t={10} propR={<Flashlight aim={[1.8, 2.3, -0.8]} power={40} />} />
            </>
          ) : atmOnly ? (
            <ATM position={[0, 0, 0]} door={view === 'atmOpen' ? 1 : 0} bolts={view === 'atmOpen' ? [1, 1, 0.6, 1] : [0, 0, 0, 0]} />
          ) : (
            <>
              <Cadillac position={[0, 0, 0]} rearDoor={view === 'carATM' ? 1.25 : 0} sink={view === 'carATM' ? 1 : 0} lights={1} />
              {view === 'carATM' && <group position={[-0.72, 0.97, 0.05]} rotation={[0.12, 0, -0.05]}><ATM rotation={[Math.PI / 2, Math.PI / 2, 0]} cord={false} /></group>}
            </>
          )}
        </ToonCtx.Provider>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};


// ---------------- thieves' hand props (placed at the wrist via Toon4 propR / propL) ----------------
export const Crowbar = ({rotation = [0, 0, 0]}) => {
  const hook = useMemo(() => new THREE.TorusGeometry(0.09, 0.022, 8, 16, Math.PI * 1.1), []);
  return (
    <group rotation={rotation}>
      <Box size={[0.045, 0.95, 0.045]} position={[0, 0.25, 0.04]} color="#B8262E" line={0.008} />
      <mesh geometry={hook} position={[0.09, 0.72, 0.04]} rotation={[0, 0, 0.1]}>
        <meshToonMaterial color="#5A5E66" />
      </mesh>
      <Box size={[0.05, 0.1, 0.03]} position={[0.0, -0.25, 0.04]} rotation={[0, 0, 0.3]} color="#5A5E66" line={0.006} />
    </group>
  );
};
// flashlight: a beam that fades with distance (three nested cones, additive, gradient alpha) plus a real
// spotlight so the circle of light lands on whatever it points at (the ATM, a face, the floor)
const beamAlpha = () =>
  canvasTex(8, 256, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h);
    // canvas top = cone tip (at the lens): bright there, fading to nothing at the far end
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.5, 'rgba(255,255,255,0.4)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = gr;
    c.fillRect(0, 0, w, h);
  });
export const Flashlight = ({rotation = [0, 0, 0], on = 1, length = 6, power = 18, aim = null}) => {
  const holder = useRef();
  const g = useMemo(
    () => ({
      body: new THREE.CylinderGeometry(0.045, 0.045, 0.32, 16),
      head: new THREE.CylinderGeometry(0.075, 0.05, 0.1, 18),
      beams: [0.07, 0.13, 0.2].map((r) => new THREE.ConeGeometry(r, 1, 32, 1, true)),
    }),
    []
  );
  const alpha = useMemo(beamAlpha, []);
  const target = useMemo(() => new THREE.Object3D(), []);
  const beam = useRef();
  const spot = useRef();
  const {scene} = useThree();
  const ray = useMemo(() => new THREE.Raycaster(), []);
  // every frame: cast a ray from the lens and stop the beam at the first solid surface it meets,
  // so it never pokes through the ATM, a wall or a person (no hard rings where it crosses them)
  useFrame(() => {
    if (!beam.current) return;
    // aim: a world point the torch turns to (Object3D.lookAt points +z at it, through any parent rotation)
    if (aim && holder.current) {
      holder.current.parent.updateWorldMatrix(true, false);
      holder.current.lookAt(aim[0], aim[1], aim[2]);
    }
    // measure in the beam's own frame (world matrices are fresh after the first draw)
    beam.current.scale.set(1, 1, 1);
    beam.current.updateWorldMatrix(true, false);
    const o = beam.current.localToWorld(new THREE.Vector3(0, 0, 0));
    const p1 = beam.current.localToWorld(new THREE.Vector3(0, 0, 1));
    const ws = p1.distanceTo(o) || 1;
    const dir = p1.sub(o).normalize();
    ray.set(o, dir);
    ray.far = length * ws;
    const hits = ray.intersectObjects(scene.children, true).filter((h) => h.object.isMesh && !h.object.userData.beam && h.object.visible && !(h.object.material && h.object.material.transparent));
    const d = Math.max(0.3, (hits.length ? hits[0].distance : length * ws) / ws);
    beam.current.scale.set(d, d, d);
    target.position.set(0, 0, 0.36 + d);
    if (spot.current) spot.current.distance = d * 1.6 + 1;
  });
  return (
    <group ref={holder} rotation={rotation}>
      <Part geo={g.body} color="#1E1F24" line={0.008} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.1]} />
      <Part geo={g.head} color="#2A2B30" line={0.008} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.3]} />
      <mesh position={[0, 0, 0.356]} userData={{beam: true}}>
        <circleGeometry args={[0.07, 20]} />
        <meshBasicMaterial color="#FFF6D0" toneMapped={false} />
      </mesh>
      {on > 0 && (
        <group>
          {/* unit-length cones from the lens forward; the group is scaled to the hit distance (keeps the cone angle) */}
          <group ref={beam} position={[0, 0, 0.36]}>
            {g.beams.map((geo, i) => (
              <mesh key={i} geometry={geo} position={[0, 0, 0.5]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={10 + i} userData={{beam: true}}>
                <meshBasicMaterial color="#FFE9A8" transparent opacity={[0.22, 0.12, 0.07][i] * on} alphaMap={alpha} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
              </mesh>
            ))}
          </group>
          <primitive object={target} position={[0, 0, 0.36 + length]} />
          <spotLight ref={spot} position={[0, 0, 0.36]} target={target} color="#FFE6A0" intensity={power * on} distance={length * 1.6} angle={0.3} penumbra={0.55} decay={1.4} />
        </group>
      )}
    </group>
  );
};
export const TapeMeasure = ({rotation = [0, 0, 0], out = 0.25}) => (
  <group rotation={rotation}>
    <Box size={[0.12, 0.12, 0.06]} position={[0, 0, 0.06]} color="#F2C230" line={0.006} />
    <Box size={[0.05, 0.05, 0.065]} position={[0, 0, 0.06]} color="#1E1F24" line={0} />
    <Box size={[out, 0.02, 0.004]} position={[0.06 + out / 2, -0.04, 0.06]} color="#F6E27A" line={0.003} />
  </group>
);

// ---------------- cast lineup for review ----------------
import {Toon4, LOOKS4} from './toon4';
const SETS = {
  lineup: [
    ['leader', 'smug', 'hold', 'hips', 'crowbar'],
    ['muscle', 'strain', 'up', 'up'],
    ['lookout', 'worried', 'hold', 'down', 'flash'],
    ['officer', 'neutral', 'point', 'hips'],
    ['owner', 'happy', 'wave', 'down'],
  ],
  faces: [
    ['leader', 'smug', 'hips', 'down'],
    ['leader', 'neutral', 'down', 'down'],
    ['leader', 'shocked', 'up', 'up'],
    ['muscle', 'strain', 'up', 'up'],
    ['muscle', 'shocked', 'down', 'down'],
    ['lookout', 'worried', 'down', 'down'],
    ['lookout', 'shocked', 'point', 'down'],
  ],
};
export const CastATM = ({set = 'lineup'}) => {
  const C = SETS[set];
  const sp = set === 'lineup' ? 2.7 : 2.3;
  return (
    <AbsoluteFill style={{background: '#22325F'}}>
      <ThreeCanvas width={1920} height={1080} shadows gl={{antialias: true, preserveDrawingBuffer: true}} dpr={1}>
        <Gate />
        <color attach="background" args={['#22325F']} />
        <Cam pos={[0, 2.6, set === 'lineup' ? 19 : 18]} tgt={[0, 2.4, 0]} fov={32} />
        <hemisphereLight args={['#C9D6F5', '#5A4636', 1.2]} />
        <directionalLight position={[4, 8, 7]} intensity={2.0} color="#FFE2B8" castShadow />
        <pointLight position={[-6, 4, -3]} intensity={25} color="#6F8CFF" distance={20} decay={1.5} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[40, 40]} />
          <meshToonMaterial map={asphaltTex([8, 8])} />
        </mesh>
        {C.map(([k, e, aR, aL, prop], i) => (
          <Toon4
            key={i}
            look={LOOKS4[k]}
            expr={e}
            armR={aR}
            armL={aL}
            position={[(i - (C.length - 1) / 2) * sp, 0, 0]}
            t={i * 17}
            propR={prop === 'crowbar' ? <Crowbar rotation={[0.2, 0, -0.5]} /> : prop === 'flash' ? <Flashlight rotation={[0.1, -0.4, 0]} /> : prop === 'tape' ? <TapeMeasure /> : null}
          />
        ))}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
