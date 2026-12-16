import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {ClayPots, GrassTufts, Hills, canvasTex, rnd} from './VillageSets';

type V3 = [number, number, number];

const plank = new RoundedBoxGeometry(1.52, 0.132, 0.81, 3, 0.024);
const leg = new RoundedBoxGeometry(0.10, 0.65, 0.105, 2, 0.013);
const apron = new RoundedBoxGeometry(1.35, 0.145, 0.045, 2, 0.013);
const flag = new THREE.ShapeGeometry(new THREE.Shape([
  new THREE.Vector2(-0.097, 0), new THREE.Vector2(0.097, 0), new THREE.Vector2(0.012, -0.22),
]));
const buntingLine = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({length: 21}, (_, i) => {
  const x = (i - 10) * 0.178;
  return new THREE.Vector3(x, 0.20 * x * x, 0.21 * x);
})), 32, 0.008, 6, false);

let grain: THREE.CanvasTexture;
function tableGrain() {
  if (grain) return grain;
  grain = canvasTex(512, 256, (c: CanvasRenderingContext2D, width: number, height: number) => {
    for (let row = 0; row < 4; row++) {
      c.fillStyle = ['#aa704a', '#996545', '#b1784d', '#9e6945'][row];
      c.fillRect(0, row * height / 4, width, height / 4);
    }
    for (let line = 0; line < 110; line++) {
      const y = rnd(line + 7) * height;
      const offset = (rnd(line * 3) - 0.5) * 7;
      c.beginPath();
      c.strokeStyle = line % 3 ? 'rgba(63,32,21,0.23)' : 'rgba(238,171,99,0.29)';
      c.lineWidth = 0.6 + rnd(line + 91) * 2;
      c.moveTo(0, y);
      c.bezierCurveTo(163, y + offset, 338, y - offset, width, y + offset * 0.4);
      c.stroke();
    }
    c.fillStyle = 'rgba(70,38,25,0.46)';
    for (let row = 1; row < 4; row++) c.fillRect(0, row * height / 4, width, 1.7);
  });
  return grain;
}

export function VillageWorktable() {
  const wood = useMemo(tableGrain, []);
  return <group>
    <mesh geometry={plank} position={[0, 0.648, 0.18]} castShadow receiveShadow>
      <meshStandardMaterial map={wood} color="#c5a183" roughness={0.89} />
    </mesh>
    <mesh geometry={apron} position={[0, 0.562, 0.524]} castShadow>
      <meshStandardMaterial map={wood} color="#906748" roughness={0.94} />
    </mesh>
    {[-0.64, 0.64].flatMap((x) => [-0.138, 0.499].map((z) => <mesh key={`${x}/${z}`} geometry={leg}
      position={[x, 0.322, z]} castShadow receiveShadow>
      <meshStandardMaterial map={wood} color="#825631" roughness={0.94} />
    </mesh>))}
    {[-0.54, 0.54].map((x) => <mesh key={x} position={[x, 0.568, 0.550]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.012, 0.012, 0.007, 12]} /><meshStandardMaterial color="#bf9a5c" metalness={0.37} roughness={0.55} />
    </mesh>)}
  </group>;
}

const garland = Array.from({length: 27}, (_, i) => {
  const x = (i - 13) * 0.044;
  return new THREE.Vector3(x, 0.47 * x * x + 0.014 * Math.cos(i * 2), 0.018 * Math.sin(i * 2.1));
});

export function FestivalDress({time}: {time: number}) {
  const rope = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(garland), 30, 0.014, 6, false), []);
  return <>
    <group position={[-0.86, 2.12, -2.148]}>
      <mesh geometry={rope}><meshStandardMaterial color="#5f6a35" roughness={0.94} /></mesh>
      {garland.map((p, i) => <mesh key={i} position={p} scale={[1, 0.92, 0.84]} castShadow>
        <icosahedronGeometry args={[0.036 + 0.006 * rnd(i + 101), 1]} />
        <meshStandardMaterial color={['#ed9027', '#ffc746', '#e56b23'][i % 3]} roughness={0.79} />
      </mesh>)}
    </group>
    {[-1, 1].map((side) => <group key={side} position={[-0.86 + 1.12 * side, 0, -1.38]}>
      <mesh position={[0, 0.12, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.19, 0.24, 20]} /><meshStandardMaterial color="#ba6240" roughness={0.91} />
      </mesh>
      <mesh position={[0, 0.248, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.146, 0.019, 7, 20]} /><meshStandardMaterial color="#d28c56" roughness={0.87} />
      </mesh>
      {Array.from({length: 11}, (_, i) => <mesh key={i} position={[
        0.10 * Math.sin(i * 2.4), 0.249 + 0.04 * rnd(i + 14), 0.10 * Math.cos(i * 2.4),
      ]}>
        <icosahedronGeometry args={[0.047, 1]} /><meshStandardMaterial color={i % 2 ? '#ee8030' : '#ffc04d'} roughness={0.82} />
      </mesh>)}
    </group>)}
    <group position={[-0.70, 2.82, -1.46]}>
      <mesh geometry={buntingLine}><meshStandardMaterial color="#795e40" roughness={0.96} /></mesh>
      {[-1.78, 1.78].map((x) => <mesh key={x} position={[x, -1.067, 0.21 * x]} castShadow>
        <cylinderGeometry args={[0.022, 0.037, 3.506, 8]} /><meshStandardMaterial color="#8f6943" roughness={0.91} />
      </mesh>)}
      {Array.from({length: 15}, (_, i) => {
        const x = (i - 7) * 0.24;
        return <mesh key={i} geometry={flag} position={[x, 0.20 * x * x, 0.21 * x]}
          rotation={[Math.sin(time * 2 + i * 0.47) * 0.19, -0.19, x * 0.31]}>
          <meshStandardMaterial side={THREE.DoubleSide} roughness={0.92}
            color={['#d55836', '#dfa947', '#42877a', '#a55748'][i % 4]} />
        </mesh>;
      })}
    </group>
  </>;
}

export function VillageFraming({festival}: {festival: boolean}) {
  return <>
    <Hills />
    <group scale={[1, 0.44, 1]}>
      <GrassTufts n={38} area={[-5.6, -2.0, -3.1, 2.6]} seed={11} />
      <GrassTufts n={42} area={[2.0, 5.2, -2.8, 2.45]} seed={31} />
    </group>
    {!festival && <ClayPots position={[-2.86, 0, -0.94]} />}
  </>;
}

export function VillageSun({morning}: {morning: boolean}) {
  return <>
    <hemisphereLight args={['#bdd9ff', '#ad8057', 0.94]} />
    <directionalLight position={morning ? [-4.2, 3.1, 3.6] : [-3.5, 6.2, 4.5]} color={morning ? '#ffd3a7' : '#ffdfb5'}
      intensity={2.12} castShadow shadow-mapSize={[1536, 1536]} shadow-normalBias={0.014}
      shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} />
    <directionalLight position={[2.3, 4.1, -5.3]} color="#accbff" intensity={0.99} />
    <ambientLight color="#ffe8db" intensity={0.14} />
  </>;
}

export function OilLamp({position}: {position: V3}) {
  return <group position={position}>
    <mesh position={[0, 0.04, 0]} castShadow>
      <cylinderGeometry args={[0.112, 0.074, 0.077, 16]} /><meshStandardMaterial color="#97543b" roughness={0.86} />
    </mesh>
    <mesh position={[0, 0.107, 0]} scale={[0.020, 0.048, 0.020]}>
      <sphereGeometry args={[1, 12, 10]} /><meshBasicMaterial color="#ffbf58" />
    </mesh>
    <mesh position={[0, 0.097, 0.012]} scale={[0.011, 0.025, 0.011]}>
      <sphereGeometry args={[1, 10, 8]} /><meshBasicMaterial color="#fff5ac" />
    </mesh>
    <pointLight position={[0, 0.15, 0.13]} color="#ffc271" intensity={2.25} distance={2.1} />
  </group>;
}
