import React from 'react';
import {Block, Plate} from './RandomSets';
import {boardFelt} from './boardMaterials';

export function DeskForeground({insert}: {insert: boolean}) {
  return <>
    <group position={[-0.60, 0.82, 0.18]} rotation={[0, 0.20, 0]}>
      <Block at={[0, 0.025, 0]} size={[0.30, 0.049, 0.38]} color="#93534A" bevel={0.014} />
      <Block at={[0.018, 0.027, 0.009]} size={[0.274, 0.026, 0.342]} color="#DAC496" bevel={0.004} outline={0.002} />
      <Block at={[0, 0.052, -0.005]} size={[0.30, 0.013, 0.38]} color="#AB6553" bevel={0.006} outline={0.004} />
      <Plate at={[0.034, 0.060, -0.041]} size={[0.159, 0.071]} text="LEDGER" fg="#593F37" bg="#D7AA71" flat />
    </group>
    <group position={[0.54, 0.82, 0.33]} rotation={[0, -0.26, 0]}>
      <Block at={[0, 0.016, 0]} size={[0.19, 0.032, 0.13]} color="#543C3E" bevel={0.012} />
      <mesh position={[0, 0.072, 0]} castShadow>
        <cylinderGeometry args={[0.037, 0.050, 0.11, 20]} />
        <meshStandardMaterial color="#A3594C" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.134, 0]} castShadow>
        <sphereGeometry args={[0.048, 18, 12]} />
        <meshStandardMaterial color="#AA6453" roughness={0.52} />
      </mesh>
    </group>
    {!insert && <Plate at={[0.20, 0.659, 0.428]} size={[0.35, 0.070]} text="CASH DESK" fg="#49352E" bg="#DBB071" />}
  </>;
}

export function AccountsWall() {
  const folders = ['#D3A863', '#805469', '#C5815B', '#54868F', '#D9BB87'];
  return <>
    <Block at={[0, 0.91, -2.148]} size={[4.50, 1.50, 0.042]} color="#568B91" bevel={0.015} outline={0.003} />
    <Block at={[0, 1.67, -2.10]} size={[4.50, 0.062, 0.08]} color="#DFB880" />
    <Block at={[-0.16, 2.23, -2.083]} size={[0.61, 0.45, 0.080]} color="#81574C" />
    <Block at={[-0.16, 2.23, -2.034]} size={[0.56, 0.39, 0.024]} color="#E7C891" />
    <Plate at={[-0.16, 2.275, -2.02]} size={[0.46, 0.10]} text="ACCOUNTS" bg="#E7C891" fg="#583E41" />
    <Plate at={[-0.16, 2.174, -2.02]} size={[0.35, 0.050]} text="CASH OFFICE" bg="#E7C891" fg="#695555" />
    <Block at={[0.56, 1.00, -1.61]} size={[0.85, 0.72, 0.45]} color="#755552" bevel={0.055} />
    <Block at={[0.56, 1.38, -1.61]} size={[0.92, 0.06, 0.52]} color="#D5A976" />
    {folders.map((color, i) => <group key={color} position={[0.225 + i * 0.13, 1.54 + 0.012 * (i % 3), -1.60]}
      rotation={[0, 0, i === 4 ? -0.13 : 0]}>
      <Block at={[0, 0, 0]} size={[0.105, 0.275, 0.27]} color={color} outline={0.003} />
      <Block at={[0, 0.037, 0.137]} size={[0.068, 0.067, 0.009]} color="#E6CFA0" outline={0} />
    </group>)}
  </>;
}

export function LiftTrim() {
  return <>
    <Block at={[0.12, 2.76, 0.25]} size={[3.37, 0.16, 2.55]} color="#C5A38B" bevel={0.015} outline={0.003} />
    <Block at={[0.12, 2.67, -0.92]} size={[3.35, 0.042, 0.095]} color="#E0AB74" outline={0.003} />
    {[0.18, 0.42, 2.10, 2.35].map(y => <Block key={y} at={[0.54, y, -0.945]}
      size={[1.27, 0.016, 0.026]} color="#B78454" outline={0.002} />)}
    {[-1.16, -0.13, 0.92].map(x => <React.Fragment key={x}>
      <Block at={[x, 1.37, -0.949]} size={[0.027, 2.68, 0.033]} color="#A97048" outline={0.002} />
      <Block at={[x + 0.022, 1.37, -0.93]} size={[0.008, 2.57, 0.012]} color="#ECC185" outline={0} />
    </React.Fragment>)}
    <Block at={[-0.65, 1.28, -0.806]} size={[0.71, 1.22, 0.010]} color="#A9CFCC" outline={0} />
    <mesh position={[-0.65, 1.24, -0.798]}>
      <planeGeometry args={[0.68, 1.10]} />
      <meshBasicMaterial color="#ADD8D3" />
    </mesh>
    <Block at={[-0.65, 1.29, -0.789]} size={[0.013, 1.12, 0.008]} color="#6FA7AC" outline={0} />
    <Block at={[-0.65, 0.68, -0.744]} size={[0.75, 0.040, 0.119]} color="#E7AE72" outline={0.003} />
    <Plate at={[-0.66, 1.97, -0.784]} size={[0.51, 0.115]} text="↑   UP" fg="#205862" bg="#81C9DA" />
    <Block at={[0.345, 1.982, -0.593]} size={[0.75, 0.018, 0.05]} color="#EAB669" outline={0.002} />
    <Block at={[0.345, 0.555, -0.59]} size={[0.84, 0.025, 0.028]} color="#F0BA72" outline={0.002} />
    <Block at={[0.61, 0.18, -0.94]} size={[1.52, 0.060, 0.10]} color="#DCAE78" outline={0.004} />
    <Block at={[-1.28, 1.35, -0.23]} size={[0.16, 2.70, 0.18]} color="#E9CD9F" bevel={0.03} />
    <Block at={[1.24, 1.34, -0.23]} size={[0.13, 2.68, 0.16]} color="#CF9B6C" bevel={0.025} />
    <Block at={[0.00, 0.009, 0.19]} size={[2.30, 0.014, 0.024]} color="#BD8657" outline={0} />
  </>;
}

export function CoinStudyDetails({finish}: {finish: boolean}) {
  const cloth = boardFelt();
  return <>
    <mesh position={[0, 0.8251, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[1.53, 0.75]} />
      <meshStandardMaterial map={cloth} roughness={0.94} />
    </mesh>
    {[-0.384, 0.384].map(z => <Block key={z} at={[0, 0.829, z]} size={[1.55, 0.012, 0.019]} color="#E5AA61" outline={0.002} />)}
    {[-0.775, 0.775].map(x => <Block key={x} at={[x, 0.829, 0]} size={[0.019, 0.012, 0.78]} color="#E5AA61" outline={0.002} />)}
    <Plate at={[-0.32, 0.828, -0.337]} size={[0.46, 0.046]} text={finish ? 'NEXT TOSS' : 'FOUR HEADS'}
      flat imprint fg="#F5DBA9" />
    {!finish && <Plate at={[-0.32, 0.828, 0.023]} size={[0.46, 0.046]} text="ALTERNATING"
      flat imprint fg="#F5DBA9" />}
  </>;
}
