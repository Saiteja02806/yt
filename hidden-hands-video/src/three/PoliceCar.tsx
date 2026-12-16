// @ts-nocheck
// Episode 6 set B: the patrol car, our own design (no real force livery, no logos).
// A 2012-style estate car built from extruded side profiles (lower body + glass cabin), so the silhouette reads
// like a real car rather than stacked boxes. Metres; origin on the ground at the car's centre; +x is the front.
// Livery (white, blue band, neon-yellow stripe, mud on the sills) is painted on the side caps, whose UVs are in metres;
// the lettering is separate decals so it reads the right way round on both sides.
import * as THREE from 'three';
import React, {useMemo} from 'react';
import {tex, signTex, rng} from './BrazilSets';
import {RBox} from './materials4';

const L0 = -2.32, L1 = 2.32, SILL = 0.32, BELT = 0.98, W = 1.78;
const liveryTex = () =>
  tex('polLivery', 2048, 512, (c, w, h) => {
    const r = rng(52);
    const X = (x) => ((x - L0) / (L1 - L0)) * w;
    const Y = (y) => h - ((y - SILL) / (BELT - SILL)) * h;
    c.fillStyle = '#F2F3F0';
    c.fillRect(0, 0, w, h);
    // blue band with a neon-yellow stripe under it
    c.fillStyle = '#1F4E9A';
    c.fillRect(0, Y(0.78), w, Y(0.6) - Y(0.78));
    c.fillStyle = '#D8E83A';
    c.fillRect(0, Y(0.6), w, Y(0.54) - Y(0.6));
    // panel gaps: doors, fuel flap
    c.strokeStyle = 'rgba(40,44,52,0.55)';
    c.lineWidth = 5;
    [1.2, -0.12, -1.3].forEach((x) => {
      c.beginPath();
      c.moveTo(X(x), Y(0.95));
      c.lineTo(X(x - 0.04), Y(0.36));
      c.stroke();
    });
    c.beginPath();
    c.moveTo(X(-1.3), Y(0.36));
    c.lineTo(X(1.2), Y(0.36));
    c.stroke();
    // door handles
    c.fillStyle = 'rgba(60,64,70,0.8)';
    [0.75, -0.6].forEach((x) => c.fillRect(X(x), Y(0.86), 70, 14));
    // mud: a dirty sill and splashes behind the wheels
    const g = c.createLinearGradient(0, Y(0.5), 0, h);
    g.addColorStop(0, 'rgba(120,92,62,0)');
    g.addColorStop(1, 'rgba(120,92,62,0.75)');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    [-1.45, 1.45].forEach((wx) => {
      for (let i = 0; i < 260; i++) {
        const a = Math.PI * (0.55 + r() * 0.9), rr = 0.36 + r() * 0.3;
        c.fillStyle = `rgba(104,78,52,${0.2 + r() * 0.45})`;
        c.beginPath();
        c.arc(X(wx + Math.cos(a) * rr * 1.3), Y(0.32 + Math.abs(Math.sin(a)) * rr * 0.7), 2 + r() * 5, 0, 6.3);
        c.fill();
      }
    });
  });

// side profiles (x along the car, y up)
const lowerShape = () => {
  // outline with the wheel arches cut into the bottom edge (holes that touch the outline break triangulation)
  const s = new THREE.Shape();
  s.moveTo(L0 + 0.05, SILL);
  [-1.45, 1.45].forEach((wx) => {
    s.lineTo(wx - 0.42, SILL);
    s.absarc(wx, SILL, 0.42, Math.PI, 0, true);
  });
  s.lineTo(L1 - 0.12, SILL);
  s.quadraticCurveTo(L1 + 0.02, SILL + 0.05, L1, 0.55);
  s.quadraticCurveTo(L1 - 0.02, 0.8, 2.05, 0.84);
  s.lineTo(1.3, BELT);
  s.lineTo(-2.2, BELT);
  s.quadraticCurveTo(L0, BELT - 0.04, L0, 0.75);
  s.lineTo(L0, SILL + 0.1);
  s.quadraticCurveTo(L0, SILL, L0 + 0.05, SILL);
  return s;
};
const cabinShape = () => {
  const s = new THREE.Shape();
  s.moveTo(-2.15, BELT - 0.02);
  s.lineTo(1.28, BELT - 0.02);
  s.quadraticCurveTo(0.9, 1.25, 0.5, 1.43);
  s.lineTo(-1.95, 1.46);
  s.quadraticCurveTo(-2.12, 1.42, -2.18, 1.2);
  s.lineTo(-2.15, BELT - 0.02);
  return s;
};
const extrude = (shape, depth, bevel) => {
  const g = new THREE.ExtrudeGeometry(shape, {depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 24});
  g.translate(0, 0, -depth / 2);
  return g;
};

const Tyre = ({x, z}) => (
  <group position={[x, 0.33, z]} rotation={[Math.PI / 2, 0, 0]}>
    <mesh castShadow>
      <cylinderGeometry args={[0.33, 0.33, 0.24, 28]} />
      <meshStandardMaterial color="#1C1C1E" roughness={0.95} />
    </mesh>
    {[1, -1].map((sd) => (
      <group key={sd} position={[0, sd * 0.121, 0]}>
        <mesh>
          <cylinderGeometry args={[0.2, 0.2, 0.01, 24]} />
          <meshStandardMaterial color="#AEB3B8" metalness={0.85} roughness={0.3} />
        </mesh>
        {Array.from({length: 5}).map((_, k) => (
          <mesh key={k} position={[Math.cos((k / 5) * 6.283) * 0.11, sd * 0.004, Math.sin((k / 5) * 6.283) * 0.11]} rotation={[0, -(k / 5) * 6.283, 0]}>
            <boxGeometry args={[0.13, 0.012, 0.035]} />
            <meshStandardMaterial color="#5A5E64" metalness={0.7} roughness={0.4} />
          </mesh>
        ))}
        <mesh position={[0, sd * 0.006, 0]}>
          <cylinderGeometry args={[0.045, 0.045, 0.012, 16]} />
          <meshStandardMaterial color="#2A2A2E" />
        </mesh>
      </group>
    ))}
  </group>
);
const Decal = ({text, pos, rotY, w, h, fg = '#FFFFFF', bg = 'rgba(0,0,0,0)', font = 140}) => (
  <mesh position={pos} rotation={[0, rotY, 0]}>
    <planeGeometry args={[w, h]} />
    <meshStandardMaterial
      map={tex('decal' + text + fg, 1024, 256, (c, cw, ch) => {
        c.fillStyle = bg;
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = fg;
        c.font = `900 ${font}px Arial`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(text, cw / 2, ch / 2 + 6);
      })}
      transparent
      roughness={0.4}
      polygonOffset
      polygonOffsetFactor={-2}
    />
  </mesh>
);

export const PoliceCar = ({position, rot = 0, lights = 0}) => {
  const M = useMemo(() => {
    const t = liveryTex().clone();
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    t.repeat.set(1 / (L1 - L0), 1 / (BELT - SILL));
    t.offset.set(-L0 / (L1 - L0), -SILL / (BELT - SILL));
    t.needsUpdate = true;
    const paintSide = new THREE.MeshPhysicalMaterial({map: t, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.15});
    const paint = new THREE.MeshPhysicalMaterial({color: '#F2F3F0', roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.15});
    [paintSide, paint].forEach((m) => (m.userData.keep = true));
    // LitWorld must not rebuild a material ARRAY (it would make a broken material): mark the array itself as kept
    const body = Object.assign([paintSide, paint], {userData: {keep: true}});
    return {
      body,
      paint,
      glass: Object.assign(new THREE.MeshPhysicalMaterial({color: '#1A2430', roughness: 0.04, metalness: 0.3, clearcoat: 1}), {userData: {keep: true}}),
      dark: new THREE.MeshStandardMaterial({color: '#202226', roughness: 0.7}),
      chrome: new THREE.MeshStandardMaterial({color: '#C8CCD0', metalness: 0.9, roughness: 0.2}),
      lamp: new THREE.MeshBasicMaterial({color: '#FFF6E0'}),
      tail: new THREE.MeshStandardMaterial({color: '#C02028', roughness: 0.3, emissive: '#600808'}),
      blueOn: new THREE.MeshBasicMaterial({color: new THREE.Color(0.3, 0.6, 3.0), toneMapped: false}),
      blueOff: new THREE.MeshPhysicalMaterial({color: '#1E3A8A', roughness: 0.1, transmission: 0, clearcoat: 1}),
    };
  }, []);
  const lower = useMemo(() => extrude(lowerShape(), W - 0.12, 0.06), []);
  const cabin = useMemo(() => extrude(cabinShape(), W - 0.36, 0.05), []);
  return (
    <group position={position} rotation={[0, rot, 0]}>
      <mesh geometry={lower} material={M.body} castShadow receiveShadow />
      <mesh geometry={cabin} material={M.glass} castShadow />
      {/* roof skin and pillars in body paint over the glass cabin */}
      <RBox size={[2.5, 0.06, W - 0.3]} radius={0.03} material={M.paint} position={[-0.72, 1.49, 0]} />
      {[-0.14, -1.32].map((x) => [-1, 1].map((sd) => <RBox key={x + '_' + sd} size={[0.12, 0.5, 0.04]} radius={0.015} material={M.paint} position={[x, 1.23, sd * (W / 2 - 0.12)]} />))}
      {[-1, 1].map((sd) => (
        <group key={'a' + sd}>
          <mesh position={[0.89, 1.2, sd * (W / 2 - 0.13)]} rotation={[0, 0, -0.52]} material={M.paint}>
            <boxGeometry args={[0.9, 0.08, 0.05]} />
          </mesh>
          <RBox size={[0.08, 0.42, 0.05]} radius={0.015} material={M.paint} position={[-2.12, 1.2, sd * (W / 2 - 0.13)]} />
          {/* wing mirror */}
          <RBox size={[0.14, 0.12, 0.2]} radius={0.04} material={M.paint} position={[1.12, 1.05, sd * (W / 2 + 0.08)]} />
          {/* lettering on both sides, the right way round */}
          <Decal text="POLICIE" pos={[0.05, 0.69, sd * (W / 2 + 0.002)]} rotY={sd > 0 ? 0 : Math.PI} w={1.7} h={0.2} font={180} />
          <Decal text="158" pos={[-1.75, 0.69, sd * (W / 2 + 0.002)]} rotY={sd > 0 ? 0 : Math.PI} w={0.5} h={0.2} font={170} />
        </group>
      ))}
      {/* front: grille, lamps, bumper, plate, bonnet lettering */}
      <RBox size={[0.06, 0.16, 0.8]} radius={0.02} material={M.dark} position={[L1 + 0.02, 0.62, 0]} />
      {[-1, 1].map((sd) => (
        <RBox key={'h' + sd} size={[0.06, 0.12, 0.34]} radius={0.03} material={M.lamp} position={[L1 - 0.02, 0.72, sd * 0.6]} />
      ))}
      <RBox size={[0.12, 0.16, W - 0.1]} radius={0.05} material={M.dark} position={[L1 + 0.02, 0.4, 0]} />
      <mesh position={[L1 + 0.09, 0.42, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[0.52, 0.11]} />
        <meshBasicMaterial map={signTex('2AB 4512', '#F4F1E8', '#1A1A1A', 512, 112, 80)} />
      </mesh>
      <mesh position={[1.75, 0.885, 0]} rotation={[-Math.PI / 2 + 0.18, 0, -Math.PI / 2]}>
        <planeGeometry args={[1.0, 0.24]} />
        <meshStandardMaterial map={tex('bonnetPol', 1024, 256, (c, w, h) => { c.fillStyle = '#1F4E9A'; c.font = '900 170px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('POLICIE', w / 2, h / 2); })} transparent polygonOffset polygonOffsetFactor={-2} />
      </mesh>
      {/* rear: tail lamps, bumper, plate */}
      {[-1, 1].map((sd) => (
        <RBox key={'t' + sd} size={[0.06, 0.24, 0.2]} radius={0.03} material={M.tail} position={[L0 - 0.02, 0.86, sd * 0.72]} />
      ))}
      <RBox size={[0.12, 0.16, W - 0.1]} radius={0.05} material={M.dark} position={[L0 - 0.02, 0.42, 0]} />
      {/* light bar */}
      <RBox size={[0.32, 0.08, 1.3]} radius={0.03} material={M.dark} position={[-0.4, 1.56, 0]} />
      {[-1, 1].map((sd) => (
        <RBox key={'l' + sd} size={[0.28, 0.12, 0.5]} radius={0.04} material={lights && sd > 0 ? M.blueOn : M.blueOff} position={[-0.4, 1.66, sd * 0.33]} />
      ))}
      <RBox size={[0.28, 0.1, 0.12]} radius={0.03} material={M.chrome} position={[-0.4, 1.65, 0]} />
      {/* antenna */}
      <mesh position={[-1.7, 1.75, 0.2]} rotation={[0, 0, 0.15]} material={M.dark}>
        <cylinderGeometry args={[0.006, 0.01, 0.5, 6]} />
      </mesh>
      {/* tyres sit inside the arches; dark wheel-well liners hide the empty arch */}
      {[-1.45, 1.45].map((x) => (
        <group key={x}>
          {[-1, 1].map((sd) => <Tyre key={sd} x={x} z={sd * (W / 2 - 0.2)} />)}
          <mesh position={[x, SILL, 0]} rotation={[Math.PI / 2, 0, 0]} material={M.dark}>
            <cylinderGeometry args={[0.41, 0.41, W - 0.2, 24, 1, true, Math.PI / 2, Math.PI]} />
          </mesh>
        </group>
      ))}
      {/* the underbody shadow-catcher */}
      <mesh position={[0, 0.2, 0]} material={M.dark}>
        <boxGeometry args={[4.2, 0.2, W - 0.3]} />
      </mesh>
    </group>
  );
};
