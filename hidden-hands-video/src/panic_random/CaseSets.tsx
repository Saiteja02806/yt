import React, {useMemo} from 'react';
import {CaseActor} from './CaseCast';
import {Block, Plate, DemoRoom, CoinBoard} from './RandomSets';
import {FLOORS, LIFT_BUTTON_SIZE, floorButton, startsWithOne} from './caseLayout.mjs';
import {setRicksLight} from '../three/RicksThreeKit';
import {makeWoodPlankTex} from '../three/RicksSetVFX';
import {AccountsWall, DeskForeground, LiftTrim} from './SceneArt';
import {clerkPerformance} from './casePerformance.mjs';

const ink = '#292938';
const darkTeal = '#35575F';

export function AccountsDesk({insert = false, motion}: {insert?: boolean; motion?: {
  write: number; retract: number; clue: boolean; face: 'calm' | 'worried' | 'blink'; tilt: number; frame: number;
}}) {
  return <>
    <DemoRoom look={motion ? 'office' : undefined} />
    {motion && <AccountsWall />}
    {motion && <DeskForeground insert={insert} />}
    <Block at={[0, 0.818, 0.05]} size={[0.86, 0.014, 0.48]} color="#3A5457" />
    {motion && <>
      <Block at={[0, 0.823, 0.119]} size={[0.690, 0.005, 0.284]} color="#B19B75" bevel={0.002} />
      <Block at={[0, 0.827, 0.121]} size={[0.665, 0.003, 0.249]} color="#EBDBB4" bevel={0.001} />
      <Block at={[-0.080, 0.832, 0.225]} size={[0.390, 0.001, 0.002]} color="#967A53" />
      <Plate at={[0.227, 0.832, 0.225]} size={[0.119, 0.028]} text="NO. 018" flat fg="#654E3D" bg="#EBDBB4" />
      <Block at={[-0.31, 0.823, -0.155]} size={[0.27, 0.011, 0.13]} color="#405B6A" bevel={0.008} />
      <Block at={[-0.31, 0.829, -0.159]} size={[0.242, 0.003, 0.10]} color="#D7C4A4" bevel={0.001} />
      <Block at={[-0.31, 0.831, -0.148]} size={[0.17, 0.001, 0.003]} color="#A8947D" />
    </>}
    <Block at={[0, 0.825, 0.12]} size={[0.67, 0.009, 0.27]} color="#DDC797" />
    <Plate at={[0, 0.831, 0.056]} size={[0.57, 0.063]} text={motion ? 'BANK CHEQUE' : 'PAYMENT VOUCHER'} flat fg="#374A48" bg="#E5D7B2" />
    <Plate at={[0, 0.831, 0.153]} size={[0.57, 0.100]} text={motion ? '₹ 8,740'.slice(0, Math.floor(motion.write * 7)) : '₹ 8,740'} flat fg="#233849" bg="#F9EBD2" />
    {motion && insert && motion.retract < 1 && <group
      position={[-0.14 + motion.write * 0.30 + motion.retract * 0.69, 0.834 + motion.retract * 0.28, 0.16 - motion.retract * 0.09]}
      rotation={[0, 0, -0.53 - 0.32 * motion.retract]}>
      <mesh position={[0, 0.195, 0]} castShadow>
        <sphereGeometry args={[0.057, 20, 14]} />
        <meshStandardMaterial color="#2D1E28" roughness={0.82} />
      </mesh>
      <mesh position={[0.105, 0.288, -0.02]} rotation={[0.18, 0, -0.83]} castShadow>
        <capsuleGeometry args={[0.023, 0.25, 8, 16]} />
        <meshStandardMaterial color="#2D1E28" roughness={0.82} />
      </mesh>
      <Block at={[0, 0.14, 0]} size={[0.024, 0.23, 0.024]} color="#303B57" />
      <mesh position={[0, 0.015, 0]} rotation={[0, 0, Math.PI]}>
        <coneGeometry args={[0.013, 0.03, 12]} />
        <meshStandardMaterial color="#D4A755" />
      </mesh>
    </group>}
    {motion?.clue && <mesh position={[-0.033, 0.834, 0.153]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.028, 0.034, 40]} />
      <meshBasicMaterial color="#A13D35" />
    </mesh>}
    <Block at={[0.38, 0.85, -0.16]} size={[0.28, 0.08, 0.25]} color="#735252" />
    <Block at={[0.38, 0.897, -0.17]} size={[0.24, 0.015, 0.207]} color="#CFBA9A" />
    {insert ? null : <>
      <Block at={[-0.24, 0.17, -0.68]} size={[0.42, 0.34, 0.36]} color="#72513F" />
      <group position={motion ? [-0.23, 0.34, -0.67] : [-0.24, 0.34, -0.68]} scale={motion ? 1.09 : 1}>
        <CaseActor role="clerk" at={[0, 0, 0]} yaw={motion ? 12 + motion.tilt : 13} face={motion?.face ?? 'calm'}
          headTilt={motion?.tilt} {...(motion ? clerkPerformance(motion.frame) : {})} />
      </group>
    </>}
  </>;
}

export function CornerShop() {
  setRicksLight({dir: [-0.60, 0.66, 0.46], key: '#FFE1AC', keyI: 1.18, amb: '#9BC9F2', ambI: 0.57});
  return <>
    <color attach="background" args={['#82BDD3']} />
    <hemisphereLight args={['#D9F2FF', '#9F7B6A', 1.7]} />
    <directionalLight position={[-3.5, 5, 2.8]} color="#FFE0AF" intensity={2.5} castShadow />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[32, 24]} />
      <meshStandardMaterial color="#A9A0A0" roughness={0.92} />
    </mesh>
    <Block at={[0, 0.085, -0.83]} size={[7, 0.17, 0.81]} color="#D4B99D" />
    <Block at={[-2.56, 1.15, -2.26]} size={[2.15, 2.30, 0.52]} color="#A78377" />
    <Block at={[2.37, 1.36, -2.42]} size={[1.88, 2.72, 0.53]} color="#7F9893" />
    <Block at={[0, 1.45, -1.62]} size={[2.64, 2.86, 0.27]} color="#B18C6D" bevel={0.045} />
    <Block at={[0, 1.42, -1.45]} size={[2.32, 1.63, 0.115]} color={darkTeal} />
    <Block at={[-0.56, 1.41, -1.37]} size={[1.05, 1.29, 0.055]} color="#628E91" />
    <Block at={[0.62, 1.20, -1.37]} size={[0.62, 1.73, 0.060]} color="#47596A" />
    <Block at={[-0.56, 1.38, -1.33]} size={[1.09, 0.036, 0.055]} color="#D7B681" />
    <Block at={[0, 2.39, -1.35]} size={[2.42, 0.40, 0.28]} color="#A86351" />
    <Plate at={[0, 2.39, -1.201]} size={[1.80, 0.28]} text="CORNER MART" fg="#FFE7BA" bg="#613D42" />
    <Block at={[0, 0.077, -1.05]} size={[2.55, 0.15, 0.52]} color="#776C71" />
    <Block at={[-0.92, 0.13, 0.23]} size={[0.25, 0.25, 0.35]} color="#786047" />
    <CaseActor role="clerk" at={[0.46, 0, -0.67]} yaw={-17} face="calm" gesture="show" />
  </>;
}

export function LiftCabin({highlight = false, litFloors, acting, cinematic = false}: {
  highlight?: boolean;
  litFloors?: readonly number[];
  cinematic?: boolean;
  acting?: {yaw: number; lean: number; headTilt: number; headTurn: number; gesture: string; face: 'curious' | 'reveal' | 'blink';
    reachL?: [number, number, number]; reachR?: [number, number, number]; weightShift?: number};
}) {
  const wood = useMemo(() => cinematic
    ? makeWoodPlankTex('#F0CCA1', '#C99B72', [1, 1], 5)
    : makeWoodPlankTex('#A87658', '#573F49', [1, 2], 5), [cinematic]);
  setRicksLight({dir: [-0.38, 0.66, 0.64], key: '#FFE1B4', keyI: cinematic ? 1.32 : 1.20,
    amb: '#9DC8F1', ambI: cinematic ? 0.72 : 0.62});
  return <>
    <color attach="background" args={['#263748']} />
    <hemisphereLight args={cinematic ? ['#F5FCFF', '#F0CBAF', 2.43] : ['#E3ECF7', '#95716A', 1.55]} />
    <directionalLight position={cinematic ? [-1.4, 4, 2.25] : [0.2, 4, 2.25]} color="#FFDCAC"
      intensity={cinematic ? 3.15 : 2.45} castShadow shadow-normalBias={0.018} />
    <pointLight position={[-0.98, 1.97, -0.54]} color="#6BD4EE" intensity={3.6} distance={3.1} />
    <pointLight position={[0.83, 2.12, 0.35]} color="#FFC17D" intensity={2.1} distance={3.5} />
    {cinematic && <pointLight position={[0.08, 1.78, 1.25]} color="#FFF1D8" intensity={3.2} distance={4.5} />}
    <Block at={[0, -0.055, 0.4]} size={[3.5, 0.11, 3.9]} color={cinematic ? '#E0CDB5' : '#776960'}
      texture={cinematic ? undefined : wood} />
    <Block at={[0.13, 1.39, -1.09]} size={[3.4, 2.78, 0.23]} color={cinematic ? '#FFE2BA' : '#A47C63'} texture={wood} />
    <Block at={[-0.65, 1.29, -0.93]} size={[0.90, 2.43, 0.12]} color="#644657" />
    <Block at={[-0.65, 1.29, -0.846]} size={[0.75, 2.28, 0.068]} color="#678594" />
    <Block at={[-0.65, 1.20, -0.804]} size={[0.022, 2.08, 0.01]} color="#394B62" />
    <Block at={[-0.66, 1.97, -0.80]} size={[0.65, 0.22, 0.02]} color="#8ED0DE" />
    <mesh position={[-0.66, 1.97, -0.787]}>
      <planeGeometry args={[0.59, 0.16]} />
      <meshBasicMaterial color="#81C9DA" />
    </mesh>
    <Block at={[-0.66, 0.49, -0.77]} size={[0.78, 0.053, 0.14]} color="#D6A271" />
    <Block at={[0.345, 1.26, -0.81]} size={[1.00, 1.47, 0.25]} color="#593E48" bevel={0.059} />
    <Block at={[0.345, 1.26, -0.674]} size={[0.94, 1.40, 0.08]} color="#B98050" bevel={0.040} />
    <Block at={[0.345, 1.25, -0.622]} size={[0.90, 1.32, 0.028]} color="#364454" />
    <Plate at={[0.345, 1.849, -0.605]} size={[0.73, 0.135]} text="FLOORS" bg="#364454" />
    <Block at={[0.345, 0.557, -0.641]} size={[0.97, 0.030, 0.075]} color="#E6BC7D" />
    <Block at={[1.08, 1.26, -0.70]} size={[0.14, 2.64, 0.40]} color="#755063" />
    <Block at={[1.04, 0.72, -0.46]} size={[0.11, 0.067, 0.45]} color="#C79358" />
    {cinematic && <LiftTrim />}
    {FLOORS.map(floor => {
      const [x, y, z] = floorButton(floor);
      const active = litFloors ? litFloors.includes(floor) : highlight && startsWithOne(floor);
      return <group key={floor}>
        <Block at={[x, y, z - 0.014]} size={[0.207, 0.207, 0.030]} color={active ? '#E8AA52' : '#6B8290'} />
        <Block at={[x, y, z]} size={[LIFT_BUTTON_SIZE, LIFT_BUTTON_SIZE, 0.035]} color={active ? '#FFD481' : ink} />
        <Plate at={[x, y, z + 0.019]} size={[0.173, 0.169]} text={String(floor)}
          bg={active ? '#FFD481' : ink} fg={active ? '#302430' : '#FFF6E2'} />
      </group>;
    })}
    <group position={cinematic ? [-0.53, 0, -0.23] : [-0.43, 0, -0.41]} scale={cinematic ? 1.21 : 1}>
      <CaseActor role="examiner" at={[0, 0, 0]} yaw={25} face={highlight ? 'reveal' : 'curious'}
        gesture="show" {...acting} />
    </group>
  </>;
}

export function EvidenceBench() {
  return <><DemoRoom /><CoinBoard stage="result" /></>;
}

export function InterviewRoom() {
  return <>
    <DemoRoom />
    <Block at={[0, 1.79, -1.94]} size={[1.53, 0.72, 0.12]} color="#353948" />
    <Block at={[0, 1.79, -1.863]} size={[1.39, 0.58, 0.025]} color="#566474" />
    <Block at={[0, 0.824, 0.13]} size={[0.44, 0.025, 0.27]} color="#B79051" />
    <Plate at={[0, 0.838, 0.13]} size={[0.38, 0.11]} text="CASE FILE" flat fg="#3E302E" bg="#D7BB7B" />
    {[-0.42, 0.42].map(x => <Block key={x} at={[x, 0.125, -0.60]} size={[0.39, 0.25, 0.34]} color="#594B57" />)}
    <CaseActor role="examiner" at={[-0.42, 0.25, -0.60]} yaw={18} face="curious" clipboard />
    <CaseActor role="clerk" at={[0.42, 0.25, -0.60]} yaw={-18} face="worried" />
  </>;
}
