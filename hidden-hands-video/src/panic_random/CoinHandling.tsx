import React, {useMemo} from 'react';
import * as THREE from 'three';
import {DemoCoin, Block, Plate} from './RandomSets';
import {coinHandling, coinSupply} from './coinHandling.mjs';
import {makeWoodPlankTex} from '../three/RicksSetVFX';

type V = [number, number, number];
type Grip = {side: number; tip: V; spin: number; opening: number};
const plum = '#302331';

export function Link({a, b, radius, color}: {a: V; b: V; radius: number; color: string}) {
  const start = new THREE.Vector3(...a);
  const delta = new THREE.Vector3(...b).sub(start);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.clone().normalize());
  return <mesh position={start.addScaledVector(delta, 0.5)} quaternion={q} scale={[1, delta.length(), 1]} castShadow>
    <cylinderGeometry args={[radius, radius, 1, 12]} />
    <meshStandardMaterial color={color} roughness={0.72} />
  </mesh>;
}

function CoinGrip({side, tip, spin, opening}: Grip) {
  const [x, y, z] = tip;
  const palm: V = [x + side * 0.079, y + 0.024, z + 0.008];
  const wrist: V = [x + side * 0.125, y + 0.035, z + 0.022];
  const cuff: V = [x + side * 0.177, y + 0.055, z + 0.039];
  const elbow: V = [side * Math.max(0.91, Math.abs(cuff[0]) + 0.074), Math.max(y + 0.09, 1.11), 0.52];
  const shoulder: V = [side * 1.54, 1.25, 0.68];
  const gap = 0.022 + opening * 0.030;
  const fingers = [-1, 1].map(sign => {
    const h = sign * gap;
    return [x, y + h * Math.cos(spin), z + h * Math.sin(spin)] as V;
  });
  return <>
    <Link a={shoulder} b={elbow} radius={0.039} color={plum} />
    <mesh position={elbow}><sphereGeometry args={[0.038, 12, 10]} /><meshStandardMaterial color={plum} /></mesh>
    <Link a={elbow} b={cuff} radius={0.035} color="#356D75" />
    <Link a={cuff} b={wrist} radius={0.038} color="#E3C7A4" />
    <Link a={wrist} b={palm} radius={0.029} color={plum} />
    <mesh position={palm} castShadow><sphereGeometry args={[0.038, 16, 12]} /><meshStandardMaterial color={plum} /></mesh>
    {fingers.map((point, i) => <React.Fragment key={i}>
      <Link a={palm} b={point} radius={0.014} color={plum} />
      <mesh position={point} castShadow><sphereGeometry args={[0.014, 12, 8]} /><meshStandardMaterial color={plum} /></mesh>
    </React.Fragment>)}
  </>;
}

export function TossedCoins({frame, finish}: {frame: number; finish: boolean}) {
  const takes = coinHandling(frame, finish);
  return <>
    {takes.map(take => <React.Fragment key={take.id}>
      <DemoCoin at={take.at as V} spin={take.spin} side={take.face} detailed />
      {take.hand && <CoinGrip {...take.hand} tip={take.hand.tip as V} />}
    </React.Fragment>)}
  </>;
}

export function CoinForeground({finish}: {finish: boolean}) {
  const timber = useMemo(() => makeWoodPlankTex('#B97E5A', '#775242', [1, 1], 5), []);
  React.useEffect(() => () => {
    timber.map.dispose();
    timber.bumpMap.dispose();
  }, [timber]);
  return <>
    <Block at={[0, 0.755, 0.565]} size={[1.8, 0.105, 0.23]} color="#E9C4A1" texture={timber} bevel={0.030} />
    <Block at={[0, 0.815, 0.565]} size={[1.69, 0.013, 0.185]} color="#77545B" bevel={0.013} outline={0.002} />
    <Block at={[0, 0.749, -0.58]} size={[1.80, 0.12, 0.25]} color="#D7AD8B" texture={timber} bevel={0.029} />
    <Block at={[0, 0.832, -0.54]} size={[1.38, 0.05, 0.20]} color="#624851" bevel={0.022} />
    <Block at={[0, 0.859, -0.535]} size={[1.34, 0.015, 0.16]} color="#967058" bevel={0.007} outline={0.002} />
    {[-0.48, -0.24, 0, 0.24, 0.48].map((x, i) => <group key={x} position={[x, 0.87, -0.535]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.053, 0.061, 32]} />
        <meshBasicMaterial color="#D8AC73" />
      </mesh>
      <Plate at={[0, 0.001, 0]} size={[0.066, 0.056]} text={String(i + 1)} fg="#F9E4BD" bg="#765749" flat />
    </group>)}
    <group position={[-0.15, 0.839, 0.58]} rotation={[0, 0.18, 0]}>
      <Block at={[0, 0, 0]} size={[0.55, 0.023, 0.18]} color="#81505A" bevel={0.012} />
      <Block at={[0.01, 0.018, 0]} size={[0.51, 0.014, 0.163]} color="#DBC498" bevel={0.003} outline={0.002} />
      <Plate at={[0.016, 0.026, -0.026]} size={[0.39, 0.058]} text={finish ? 'NEXT FLIP' : 'TRIAL NOTES'}
        fg="#594344" bg="#EBDCBA" flat />
      {[0.018, 0.037, 0.056].map(z => <Block key={z} at={[0.01, 0.026, z]} size={[0.37, 0.002, 0.003]} color="#A78D75" outline={0} />)}
      <Plate at={[0.082, 0.028, 0.038]} size={[0.19, 0.030]} text={finish ? 'H   H   H   ?' : 'H   T   H   T'} fg="#735752" bg="#DBC498" flat />
      <Block at={[-0.215, 0.029, -0.065]} size={[0.06, 0.014, 0.023]} color="#CB9C66" outline={0.001} />
    </group>
    <group position={[0.31, 0.836, 0.590]} rotation={[0, -0.46, 0]}>
      <Block at={[0, 0, 0]} size={[0.24, 0.018, 0.02]} color="#BC754E" bevel={0.007} outline={0.002} />
      <Block at={[-0.113, 0, 0]} size={[0.031, 0.018, 0.02]} color="#A85356" bevel={0.004} outline={0.002} />
      <mesh position={[0.131, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.01, 0.031, 12]} /><meshStandardMaterial color="#B79B76" />
      </mesh>
    </group>
    <group position={[0.49, 0.826, 0.58]} rotation={[0, -0.29, 0]}>
      <Block at={[0, 0.017, 0]} size={[0.14, 0.036, 0.10]} color="#DDC4A1" bevel={0.014} />
      <Block at={[0.014, 0.016, 0.004]} size={[0.065, 0.037, 0.103]} color="#975F63" bevel={0.011} outline={0.002} />
    </group>
    {[-1, 1].map(side => {
      const [x, , z] = coinSupply(side);
      return <group key={side} position={[x, 0.829, z]}>
        <mesh castShadow receiveShadow><cylinderGeometry args={[0.119, 0.111, 0.025, 40]} />
          <meshStandardMaterial color="#AD7450" metalness={0.26} roughness={0.47} /></mesh>
        <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.109, 0.0075, 8, 40]} /><meshStandardMaterial color="#DCAD69" metalness={0.26} roughness={0.43} />
        </mesh>
      </group>;
    })}
  </>;
}
