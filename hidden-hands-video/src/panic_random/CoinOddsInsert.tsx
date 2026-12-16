import React, {useMemo} from 'react';
import {Block, DemoCoin, Plate} from './RandomSets';
import {boardFelt} from './boardMaterials';
import {COIN_CHANCE_DENOMINATOR} from './layout.mjs';
import {ODDS_BOARD_SIZE, ODDS_FOCUS_ROW, ODDS_ROWS, oddsCoinX, oddsPointingPose, oddsRowZ} from './coinOddsLayout.mjs';
import {Link} from './CoinHandling';
import {makeWoodPlankTex} from '../three/RicksSetVFX';

const BRASS = '#D5A366';
const OTHER_ROW = 3;
const PLUM = '#302331';
type Vector = [number, number, number];

function InvestigatorPoint({elapsed}: {elapsed: number}) {
  const pose = oddsPointingPose(elapsed);
  if (!pose) return null;
  const tip = pose.tip as Vector;
  const index = pose.index as Vector;
  const palm = pose.palm as Vector;
  const wrist = pose.wrist as Vector;
  const cuff = pose.cuff as Vector;
  const elbow = pose.elbow as Vector;
  return <>
    <Link a={pose.shoulder as Vector} b={elbow} radius={0.055} color="#356D75" />
    <mesh position={elbow} castShadow>
      <sphereGeometry args={[0.048, 20, 12]} />
      <meshStandardMaterial color="#356D75" roughness={0.76} />
    </mesh>
    <Link a={elbow} b={cuff} radius={0.046} color="#356D75" />
    <Link a={cuff} b={wrist} radius={0.044} color="#E3C7A4" />
    <Link a={wrist} b={palm} radius={0.029} color={PLUM} />
    <mesh position={palm} scale={[1.10, 0.85, 1.13]} castShadow>
      <sphereGeometry args={[0.040, 22, 14]} />
      <meshStandardMaterial color={PLUM} roughness={0.70} />
    </mesh>
    <Link a={palm} b={index} radius={0.018} color={PLUM} />
    <Link a={index} b={tip} radius={0.013} color={PLUM} />
    <mesh position={tip} castShadow>
      <sphereGeometry args={[0.013, 16, 10]} />
      <meshStandardMaterial color={PLUM} roughness={0.70} />
    </mesh>
    <Link a={palm} b={[palm[0] + 0.027, palm[1] - 0.008, palm[2] + 0.025]} radius={0.019} color={PLUM} />
  </>;
}

function GoldAccent({x, z, gain}: {x: number; z: number; gain: number}) {
  return <group position={[x, 0.112, z]} rotation={[-Math.PI / 2, 0, 0]}>
    <mesh>
      <ringGeometry args={[0.055, 0.063, 48, 1, Math.PI * 0.17, Math.PI * 0.53]} />
      <meshBasicMaterial color="#FFF0A0" transparent opacity={0.35 + gain * 0.48} depthWrite={false} />
    </mesh>
    {gain >= 0.01 && <group position={[-0.042, 0.043, 0.002]} rotation={[0, 0, Math.PI / 4]}>
      <mesh scale={[1, gain, 1]}><planeGeometry args={[0.0034, 0.049]} />
        <meshBasicMaterial color="#FFF7D2" transparent opacity={gain} depthWrite={false} /></mesh>
      <mesh scale={[gain, 1, 1]}><planeGeometry args={[0.032, 0.0034]} />
        <meshBasicMaterial color="#FFF7D2" transparent opacity={gain} depthWrite={false} /></mesh>
    </group>}
  </group>;
}

export function CoinOddsInsert({elapsed, showOdds}: {elapsed: number; showOdds: boolean}) {
  const timber = useMemo(() => makeWoodPlankTex('#BB7C4F', '#785241', [1, 1], 6), []);
  React.useEffect(() => () => {
    timber.map.dispose();
    timber.bumpMap.dispose();
  }, [timber]);
  const sweep = Math.max(0, Math.min(3, (elapsed - 11) / 4.5));
  const focusZ = oddsRowZ(ODDS_FOCUS_ROW);
  const [width, depth] = ODDS_BOARD_SIZE;
  return <>
    <color attach="background" args={['#59463F']} />
    <hemisphereLight args={['#F4F0D9', '#6E5B57', 1.32]} />
    <directionalLight position={[-1.4, 3.5, -1.1]} intensity={2.27} color="#FFE1A7" castShadow
      shadow-mapSize={[1024, 1024]} shadow-camera-left={-1.4} shadow-camera-right={1.4}
      shadow-camera-top={1.4} shadow-camera-bottom={-1.4} shadow-normalBias={0.004} />
    <pointLight position={[oddsCoinX(sweep), 0.34, focusZ - 0.023]} intensity={0.64} distance={0.50} color="#FFCC6C" />
    <Block at={[0, -0.095, 0]} size={[4, 0.15, 4]} color="#CB9E81" texture={timber} bevel={0.025} outline={0} />
    <Block at={[0, 0.025, 0]} size={[width, 0.095, depth]} color="#AF754A" texture={timber} bevel={0.036} />
    <mesh position={[0, 0.075, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[width - 0.070, depth - 0.075]} />
      <meshStandardMaterial map={boardFelt()} roughness={0.97} />
    </mesh>
    {[-0.593, 0.593].map(x => <Block key={x} at={[x, 0.087, 0]} size={[0.022, 0.026, depth - 0.04]} color={BRASS} outline={0.001} />)}
    {[-1.086, 1.086].map(z => <Block key={z} at={[0, 0.087, z]} size={[1.21, 0.026, 0.024]} color={BRASS} outline={0.001} />)}
    <Plate at={[0, 0.083, -0.978]} size={[0.82, 0.085]} text="FOUR COIN FLIPS" flat fg="#FFF0C8" bg="#3B4837" />
    <Plate at={[0, 0.082, 0.979]} size={[0.79, 0.067]} text="EXAMPLE SEQUENCES" flat fg="#E9CCA0" bg="#3B4837" />
    <Block at={[0.296, 0.081, 0]} size={[0.006, 0.008, 1.836]} color="#8C825D" outline={0} />
    {ODDS_ROWS.map((sequence, row) => {
      const z = oddsRowZ(row);
      const focus = row === ODDS_FOCUS_ROW;
      const compared = focus || row === OTHER_ROW;
      return <group key={sequence}>
        {compared && <>
          <mesh position={[-0.122, 0.078, z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[0.808, 0.208]} />
            <meshStandardMaterial color={focus ? '#667045' : '#495743'} roughness={0.94} />
          </mesh>
          {[-0.106, 0.106].map(dz => <mesh key={dz} position={[-0.122, 0.080, z + dz]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.812, focus ? 0.009 : 0.004]} />
            <meshBasicMaterial color={focus ? '#F4C570' : '#9D9364'} />
          </mesh>)}
          {[-0.526, 0.282].map(x => <mesh key={x} position={[x, 0.081, z]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[focus ? 0.009 : 0.004, 0.216]} />
            <meshBasicMaterial color={focus ? '#F4C570' : '#9D9364'} />
          </mesh>)}
        </>}
        {Array.from(sequence, (side, col) => {
          const x = oddsCoinX(col);
          const pulse = Math.max(0, 1 - Math.abs(elapsed - (11 + col * 4.5)) / 4);
          return <group key={col}>
            <mesh position={[x, 0.081, z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <circleGeometry args={[0.085, 36]} />
              <meshStandardMaterial color="#303C2D" roughness={0.91} />
            </mesh>
            <mesh position={[x, 0.082, z]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.080, 0.084, 40]} />
              <meshBasicMaterial color={focus ? '#C8A26A' : '#827553'} />
            </mesh>
            <group position={[x, 0.096, z]} scale={0.69}>
              <DemoCoin at={[0, 0, 0]} side={side} detailed />
            </group>
            {focus && <GoldAccent x={x} z={z} gain={pulse} />}
          </group>;
        })}
        {compared && <>
          <Block at={[0.438, 0.086, z]} size={[0.234, 0.023, 0.163]} color={focus ? '#C29256' : '#A98457'} bevel={0.013} outline={0.002} />
          <Plate at={[0.438, 0.1, z - 0.040]} size={[0.211, 0.045]} text={focus ? 'FOUR HEADS' : 'ALTERNATING'}
            flat fg="#FFF1C3" bg="#354432" />
          <Plate at={[0.438, 0.1, z + 0.029]} size={[0.198, 0.077]} text={showOdds ? `1 / ${COIN_CHANCE_DENOMINATOR}` : '?'}
            flat fg="#FFF3C7" bg="#354432" />
        </>}
      </group>;
    })}
    {[-0.555, 0.555].map(x => [-1.018, 1.018].map(z => <mesh key={`${x},${z}`} position={[x, 0.084, z]} castShadow>
      <cylinderGeometry args={[0.016, 0.016, 0.020, 16]} />
      <meshStandardMaterial color="#C79758" metalness={0.37} roughness={0.38} />
    </mesh>))}
    <InvestigatorPoint elapsed={elapsed} />
  </>;
}
