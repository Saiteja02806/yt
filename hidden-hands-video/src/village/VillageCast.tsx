// @ts-nocheck
// Village cast for "బావి అమ్మాను… నీళ్లు కాదు!" (8 Dec 2026). Built on the Hidden Hands Indian kit (hh_myth/FreshMyth*):
// each role reuses a built body (bodyKit) and head (headKit) with village colours, hats, hair and traits.
// Every role wears its job traits (user rule): farmer = head towel + red shoulder towel + bucket; moneylender = gold chain,
// loud silk, curled moustache, money pouch; elder = white turban, grey beard, walking stick; wife = cotton saree, pot.
import React from 'react';
import * as THREE from 'three';
import {VIJAYANAGARA_CAST} from '../hh_myth/HiddenHandsMythKit';

const INK = '#0A0807';
const C = VIJAYANAGARA_CAST;

// v2 (9 Dec 2026, user: "improve the characters"): every pair now differs in build, eyes, headwear and a held/worn trait
// (skill ricks-character-generator anti-clone rule + role-traits rule). Builds: wiry farmer, pot-bellied moneylender,
// tall thin elder, small round milkman, lanky young labourer.
export const VILLAGE_CAST = {
  ramayya: {   // poor farmer: wiry, sun-dark, head towel, red shoulder towel, carries the bucket
    ...C.tenali, key: 'ramayya', label: 'Ramayya (farmer)', teLabel: 'రామయ్య (రైతు)',
    bodyKit: 'tenali', headKit: 'tenali',
    articulatedHands: true,
    skin: '#A86D45', mark: 'none',
    build: {skin: '#A86D45', headD: 0.46, robeW: 0.38, robeH: 0.84, legH: 0.155, sleeveStyle: 'village_shirt'},
    garment: {base: '#578394', drape: '#A24436', trim: '#D9BD83', edge: '#415D67', lower: '#DED3BD', fabric: 'cotton', cut: 'farmer'},
    profile: {hair: 'under_hat', earrings: 'none', browStyle: 'playful', eyeShape: 'round'},
    hat: {shape: 'pandit', cloth: '#EFE8D8', lip: '#C9B48C', lean: -0.05},
    facialHair: 'guard',
  },
  subbayya: {  // greedy moneylender: wide pot belly, shrewd slit eyes, red tilak, gold chain + rings, red ledger book
    ...C.pandit, key: 'subbayya', label: 'Subbayya (seller)', teLabel: 'సుబ్బయ్య',
    bodyKit: 'pandit', headKit: 'pandit',
    articulatedHands: true,
    skin: '#C98E5E', mark: 'red_tilak',
    build: {skin: '#C98E5E', robeW: 0.6, robeH: 0.8, legH: 0.11, headD: 0.5, handOut: 1.38, sleeveStyle: 'village_shirt'},
    garment: {base: '#AE752C', drape: '#7D2D43', trim: '#DAB773', edge: '#542833', lower: '#CFC0A4', fabric: 'silk', cut: 'seller', goldChain: true, noBackTail: true},
    profile: {hair: 'side_sweep', hairCol: '#140C09', earrings: 'kundala', browStyle: 'thick', eyeShape: 'narrow'},
    hat: null, hairExtra: false,
    facialHair: 'pandit', bangles: true,
  },
  elder: {     // village elder: tall and thin, heavy wise lids, round spectacles, vibhuti, white turban, stick
    ...C.timmarusu, key: 'elder', label: 'Village elder', teLabel: 'పెద్దాయన',
    bodyKit: 'tatacharya', headKit: 'timmarusu',
    articulatedHands: true,
    skin: '#B4805C', mark: 'vibhuti',
    build: {skin: '#B4805C', robeW: 0.39, robeH: 1.0, legH: 0.165, headD: 0.47},
    garment: {base: '#D9CFBA', drape: '#536E53', trim: '#B49558', edge: '#87795E', lower: '#D4C9AD', fabric: 'cotton', cut: 'elder', noThread: true},
    profile: {earrings: 'none', eyeShape: 'droopy'},
    hat: {shape: 'timmarusu', cloth: '#F4F0E6', lip: '#CFC5AE', lean: 0.1},
    headExtras: ({headD}) => <Spectacles headD={headD} />,
  },
  lakshmi: {   // farmer's wife: jasmine in her hair, bottu, glass bangles, water pot
    ...C.sarada, key: 'lakshmi', label: 'Lakshmi (his wife)', teLabel: 'లక్ష్మి (భార్య)',
    bodyKit: 'sarada', headKit: 'sarada',
    articulatedHands: true,
    skin: '#B98260', mark: 'bottu',
    build: {skin: '#B98260', robeW: 0.4, legH: 0.13},
    garment: {base: '#37634A', drape: '#A14D38', trim: '#D5AA60', edge: '#713D35', lower: '#AB5236', fabric: 'saree', cut: 'saree'},
    profile: {eyeShape: 'round'},
    bangles: true,
    headExtras: ({headD}) => <Jasmine headD={headD} />,
  },
  villagerA: { // young labourer: lanky, small eyes, red checked head-cloth, sickle
    ...C.thief, key: 'villagerA', label: 'Labourer', teLabel: 'కూలీ',
    bodyKit: 'thief', headKit: 'thief', mark: 'none',
    articulatedHands: true,
    skin: '#9A6440', build: {skin: '#9A6440', robeW: 0.36, robeH: 0.92, legH: 0.175, headD: 0.43},
    garment: {base: '#5E7D4A', drape: '#A47C43', trim: '#8DA36A', edge: '#33452A', lower: '#3C5A8A', fabric: 'checked', cut: 'worker'},
    profile: {eyeShape: 'small', earrings: 'none'},
    hat: {shape: 'guard', cloth: '#B8322A', lip: '#F2E6D0', lean: 0.12},
  },
  villagerB: { // milkman: short and round, bald, namam, brass milk can
    ...C.tenali, key: 'villagerB', label: 'Milkman', teLabel: 'పాలవాడు',
    bodyKit: 'tenali', headKit: 'tatacharya', mark: 'namam',
    articulatedHands: true,
    skin: '#C4915F', build: {skin: '#C4915F', robeW: 0.5, robeH: 0.74, legH: 0.105, headD: 0.47, handOut: 1.2},
    garment: {base: '#CDBFA7', drape: '#745C85', trim: '#DEC991', edge: '#9A8662', lower: '#D5C8AC', fabric: 'cotton', cut: 'milkman'},
    profile: {hairCol: '#2A1C16', brow: '#0A0807', earrings: 'none', browStyle: 'playful', eyeShape: 'small'},
    hat: null, hairExtra: false,
  },
};

// ---------------------------------------------------------------- worn traits (head space: head centre at 0, radius headD/2, face toward +z)
export const Spectacles = ({headD, y = 0.03, gap = 0.135, r = 0.105}) => {
  const R = headD / 2;
  return (
    <group position={[0, y * headD, R * 0.97]}>
      {[-1, 1].map((s) => <group key={s} position={[s * gap * headD, 0, 0]}>
        <mesh><torusGeometry args={[r * headD, 0.009 * headD * 2, 8, 32]} /><meshToonMaterial color="#3A2A1E" /></mesh>
        <mesh position={[0, 0, -0.002]}><circleGeometry args={[r * headD, 32]} /><meshBasicMaterial color="#DDEEF2" transparent opacity={0.18} depthWrite={false} /></mesh>
        <mesh position={[s * (r * headD + 0.06 * headD), 0, -0.16 * headD]} rotation={[0, s * 1.2, 0]}><boxGeometry args={[0.32 * headD, 0.012 * headD, 0.012 * headD]} /><meshToonMaterial color="#3A2A1E" /></mesh>
      </group>)}
      <mesh position={[0, 0.02 * headD, 0.004]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.008 * headD, 0.008 * headD, (gap * 2 - r * 2) * headD + 0.01, 6]} /><meshToonMaterial color="#3A2A1E" /></mesh>
    </group>
  );
};

export const Jasmine = ({headD}) => {   // మల్లెపూలు: a string of white buds around the back of the bun, with orange kanakambaram
  const R = headD / 2;
  return (
    <group position={[0, 0.06 * headD, -0.06 * headD]}>
      {Array.from({length: 17}, (_, i) => { const t = -1.35 + (i / 16) * 2.7; const orange = i % 4 === 2;
        return <mesh key={i} position={[Math.sin(t) * R * 1.03, Math.sin(i * 1.7) * 0.012 * headD, -Math.cos(t) * R * 1.03]} castShadow>
          <sphereGeometry args={[(orange ? 0.042 : 0.036) * headD, 8, 6]} /><meshToonMaterial color={orange ? '#F08A24' : '#FFFFFF'} /></mesh>; })}
      {[-1, 1].map((s) => Array.from({length: 4}, (_, i) => <mesh key={s + '_' + i} position={[s * R * 0.98, -i * 0.07 * headD, -0.18 * headD]}><sphereGeometry args={[0.034 * headD, 8, 6]} /><meshToonMaterial color="#FFFFFF" /></mesh>))}
    </group>
  );
};

// ---------------------------------------------------------------- props (held in the kit's hands)
const Outlined = ({children, s = 1.08, ...p}) => <group {...p}>{children}</group>;
const inkMat = <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />;

export const BucketProp = ({rope = true}) => (   // బొక్కెన: tin bucket with a rope handle
  <group position={[0, -0.13, 0.03]}>
    <mesh castShadow><cylinderGeometry args={[0.085, 0.065, 0.12, 20, 1, true]} /><meshToonMaterial color="#9AA3A6" side={THREE.DoubleSide} /></mesh>
    <mesh scale={[1.1, 1.06, 1.1]}><cylinderGeometry args={[0.085, 0.065, 0.12, 20]} />{inkMat}</mesh>
    <mesh position={[0, -0.059, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.065, 20]} /><meshToonMaterial color="#6E777A" /></mesh>
    <mesh position={[0, 0.06, 0]} rotation={[0, 0, 0]}><torusGeometry args={[0.085, 0.008, 6, 24, Math.PI]} /><meshToonMaterial color="#3B302A" /></mesh>
    {rope && <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.006, 0.006, 0.12, 6]} /><meshToonMaterial color="#B89A64" /></mesh>}
  </group>
);

export const StickProp = () => (   // elder's walking stick
  <group>
    <mesh position={[0, -0.32, 0.02]} castShadow><cylinderGeometry args={[0.016, 0.02, 1.0, 8]} /><meshToonMaterial color="#6B4426" /></mesh>
    <mesh position={[0, -0.32, 0.02]} scale={[1.6, 1.01, 1.6]}><cylinderGeometry args={[0.016, 0.02, 1.0, 8]} />{inkMat}</mesh>
    <mesh position={[0, 0.18, 0.02]}><sphereGeometry args={[0.028, 10, 8]} /><meshToonMaterial color="#5A381E" /></mesh>
  </group>
);

export const PaperProp = () => (   // the sale paper (folded)
  <group position={[0.02, 0.16, 0.07]} rotation={[0.2, 0, 0.1]}>   {/* pinched at its bottom edge, not pierced */}
    <mesh castShadow><boxGeometry args={[0.2, 0.26, 0.006]} /><meshToonMaterial color="#F2E8CC" /></mesh>
    <mesh scale={[1.08, 1.06, 2.6]}><boxGeometry args={[0.2, 0.26, 0.006]} />{inkMat}</mesh>
    {[0.07, 0.03, -0.01, -0.05].map((y) => <mesh key={y} position={[-0.01, y, 0.004]}><planeGeometry args={[0.14, 0.008]} /><meshBasicMaterial color="#5A4A3A" /></mesh>)}
  </group>
);

export const PouchProp = () => (   // moneylender's money pouch
  <group position={[0, -0.06, 0.04]}>
    <mesh castShadow scale={[1, 1.1, 0.9]}><sphereGeometry args={[0.08, 14, 12]} /><meshToonMaterial color="#7A2A22" /></mesh>
    <mesh scale={[1.12, 1.22, 1.02]}><sphereGeometry args={[0.08, 14, 12]} />{inkMat}</mesh>
    <mesh position={[0, 0.085, 0]}><cylinderGeometry args={[0.025, 0.04, 0.04, 10]} /><meshToonMaterial color="#5C1E18" /></mesh>
    <mesh position={[0, 0.07, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.035, 0.007, 6, 16]} /><meshToonMaterial color="#E8B443" /></mesh>
  </group>
);

export const PotProp = () => (   // clay water pot (kunda)
  <group position={[0, -0.08, 0.05]}>
    <mesh castShadow scale={[1, 0.95, 1]}><sphereGeometry args={[0.12, 16, 12]} /><meshToonMaterial color="#B5582F" /></mesh>
    <mesh scale={[1.08, 1.03, 1.08]}><sphereGeometry args={[0.12, 16, 12]} />{inkMat}</mesh>
    <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.055, 0.045, 0.05, 14]} /><meshToonMaterial color="#A44D28" /></mesh>
    <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.118, 0.006, 6, 30]} /><meshToonMaterial color="#E9D2A0" /></mesh>
  </group>
);

export const LedgerProp = () => (   // moneylender's red cloth-bound account book (khata)
  <group position={[0, 0.02, 0.05]} rotation={[0.1, 0.3, 0.05]}>
    <mesh castShadow><boxGeometry args={[0.16, 0.22, 0.05]} /><meshToonMaterial color="#9E1E24" /></mesh>
    <mesh scale={[1.1, 1.07, 1.3]}><boxGeometry args={[0.16, 0.22, 0.05]} />{inkMat}</mesh>
    <mesh position={[0.081, 0, 0]}><boxGeometry args={[0.004, 0.2, 0.04]} /><meshToonMaterial color="#F2E8CC" /></mesh>
    <mesh position={[0, 0, 0.026]}><planeGeometry args={[0.1, 0.03]} /><meshBasicMaterial color="#E8B443" /></mesh>
  </group>
);

export const SickleProp = () => (   // కొడవలి: wooden handle + curved blade
  <group position={[0, 0.02, 0.03]} rotation={[0, 0, -0.3]}>
    <mesh castShadow position={[0, -0.04, 0]}><cylinderGeometry args={[0.018, 0.02, 0.16, 8]} /><meshToonMaterial color="#7A4E2A" /></mesh>
    <mesh position={[0, -0.04, 0]} scale={[1.5, 1.04, 1.5]}><cylinderGeometry args={[0.018, 0.02, 0.16, 8]} />{inkMat}</mesh>
    <mesh position={[0.09, 0.08, 0]} rotation={[0, 0, 0.2]} castShadow><torusGeometry args={[0.1, 0.012, 6, 24, Math.PI * 1.1]} /><meshToonMaterial color="#B9C2C6" /></mesh>
    <mesh position={[0.09, 0.08, 0]} rotation={[0, 0, 0.2]}><torusGeometry args={[0.1, 0.02, 6, 24, Math.PI * 1.1]} />{inkMat}</mesh>
  </group>
);

export const MilkCanProp = () => (   // brass milk can with a lid
  <group position={[0, -0.14, 0.04]}>
    <mesh castShadow><cylinderGeometry args={[0.07, 0.085, 0.2, 18]} /><meshToonMaterial color="#D9A441" /></mesh>
    <mesh scale={[1.1, 1.05, 1.1]}><cylinderGeometry args={[0.07, 0.085, 0.2, 18]} />{inkMat}</mesh>
    <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.045, 0.07, 0.05, 18]} /><meshToonMaterial color="#C8923A" /></mesh>
    <mesh position={[0, 0.16, 0]}><cylinderGeometry args={[0.05, 0.05, 0.025, 18]} /><meshToonMaterial color="#E4B456" /></mesh>
    <mesh position={[0, 0.2, 0]} rotation={[0, 0, 0]}><torusGeometry args={[0.04, 0.006, 6, 18, Math.PI]} /><meshToonMaterial color="#5A4630" /></mesh>
    {[-0.05, 0.04].map((y) => <mesh key={y} position={[0, y, 0]}><torusGeometry args={[0.08, 0.004, 6, 30]} /><meshToonMaterial color="#A77A2A" /></mesh>)}
  </group>
);
