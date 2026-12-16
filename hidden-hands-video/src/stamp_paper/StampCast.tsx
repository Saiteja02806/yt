// @ts-nocheck
/**
 * నకిలీ తేదీ స్టాంప్ పేపర్ (The Backdated Stamp Paper) — Dedicated Cast & Stamp Props (StampCast.tsx)
 * 4 Distinct Village Characters:
 *   1. Farmer (existing v7 Farmer — olive kurta, wrapped cotton turban, dhoti)
 *   2. Farmer's College Daughter (NEW: braided hair + red ribbon, college kurti + dupatta + sling bag)
 *   3. Greedy Moneylender (NEW distinct villain: mustard-grey kurta, maroon vest/shawl, thin glasses, sharp goatee)
 *   4. Panchayat Elder (v7 Elder — tall, silver beard, pleated turban, round glasses)
 * Plus 2-Sided Hero ₹100 Stamp Paper prop (Front: 2021 forged loan + thumbprint; Back: 2026 Vendor Seal!)
 */
import {perform,ease} from './acting';
import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {HM_CAST, HalfMoustachePerson} from '../village/HalfMoustacheCast';
import {ModernPerson, MODERN_CAST, PROP_EXT} from '../panic_modern_test/ModernPerson';
import {MODERN_PROFILES, HEADWEAR_EXT, HEAD_TOON_RAMP} from '../panic_modern_test/ModernHead';
import {Contact} from '../village/BapuraoDetails';

const INK = '#0A0807';

const PROP_RAMP = (() => {
  const t = new THREE.DataTexture(new Uint8Array([228, 252]), 2, 1, THREE.RedFormat);
  t.minFilter = THREE.NearestFilter;
  t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();

// Register Daughter's braided hair ribbon & Moneylender's sleek parted hair in ModernHead
HEADWEAR_EXT.braid_ribbon = function BraidRibbon() {
  return (
    <group position={[0, 0.04, -0.46]} rotation={[0.18, 0, 0]}>
      {/* Thick braided ponytail hanging cleanly down the back */}
      {[0, 1, 2, 3].map((i) => (
        <group key={i} position={[0, -0.08 - i * 0.11, -0.02 * i]}>
          <mesh scale={[0.11 - i * 0.012, 0.09, 0.095 - i * 0.01]} castShadow>
            <sphereGeometry args={[1, 14, 12]} />
            <meshToonMaterial color="#1F120E" gradientMap={HEAD_TOON_RAMP} />
          </mesh>
          <mesh scale={[0.125 - i * 0.012, 0.105, 0.11 - i * 0.01]}>
            <sphereGeometry args={[1, 14, 12]} />
            <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
          </mesh>
        </group>
      ))}
      {/* Bright crimson hair ribbon bow at braid tip */}
      <mesh position={[0, -0.42, -0.06]} scale={[0.12, 0.055, 0.04]}>
        <sphereGeometry args={[1, 12, 10]} />
        <meshToonMaterial color="#D62839" gradientMap={HEAD_TOON_RAMP} />
      </mesh>
    </group>
  );
};

// Crisp 2-Sided ₹100 Stamp Paper Texture Pair (Front: 2021 Forged Loan + Thumbprint; Back: 2026 Vendor Sale Seal!)
export function makeStampFrontTex(aged = true, printed = true) {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 704;
  const c = cv.getContext('2d');
  // Coffee-stained yellowed look vs fresh white
  c.fillStyle = aged ? '#E7CFA0' : '#FAF6EB';
  c.fillRect(0, 0, 512, 704);
  if (aged) {
    c.fillStyle = 'rgba(155, 108, 48, 0.22)';
    c.beginPath(); c.arc(95, 580, 90, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(410, 120, 75, 0, Math.PI * 2); c.fill();
  }
  c.strokeStyle = INK;
  c.lineWidth = 10;
  c.strokeRect(8, 8, 496, 688);
  // Official green/gold ₹100 Non-Judicial Stamp header
  c.fillStyle = '#1E6B4B';
  c.fillRect(28, 28, 456, 155);
  c.strokeStyle = '#D4A843';
  c.lineWidth = 6;
  c.strokeRect(36, 36, 440, 139);
  c.fillStyle = '#FFF7DE';
  c.font = 'bold 54px Arial, sans-serif';
  c.textAlign = 'center';
  c.fillText('₹100 STAMP', 256, 98);
  c.font = 'bold 26px Arial, sans-serif';
  c.fillStyle = '#FFD97D';
  c.fillText('NON-JUDICIAL · INDIA', 256, 146);

  // Handwritten forged loan lines ("2021 · ₹2,00,000")
  c.fillStyle = '#1C2440';
  c.textAlign = 'left';
  c.font = 'bold 34px Georgia, serif';
  if(aged)c.fillText('DATE: 12-04-2021', 42, 245);
  c.fillStyle = '#B81D2A';
  c.font = 'bold 38px Georgia, serif';
  if(aged)c.fillText('LOAN: ₹2,00,000/-', 42, 305);
  c.strokeStyle = '#384664';
  c.lineWidth = 4;
  [360, 415, 470].forEach((y) => {
    c.beginPath(); c.moveTo(42, y); c.lineTo(468, y); c.stroke();
  });

  if(printed){
  // Prominent Blue-Ink Farmer Thumbprint on bottom right!
  c.fillStyle = '#1D3E8A';
  c.beginPath();
  c.ellipse(375, 575, 48, 62, 0.15, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = '#0F2254';
  c.lineWidth = 3;
  [14, 26, 38].forEach((r) => {
    c.beginPath(); c.ellipse(375, 575, r, r * 1.28, 0.15, 0, Math.PI * 2); c.stroke();
  });
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeStampBackTex() {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 704;
  const c = cv.getContext('2d');
  c.fillStyle = '#E8D2A4';
  c.fillRect(0, 0, 512, 704);
  c.strokeStyle = INK;
  c.lineWidth = 10;
  c.strokeRect(8, 8, 496, 688);

  // Bold Rectangular Purple/Red Stamp Vendor Issue Seal (UNMISTAKABLE!)
  c.save();
  c.translate(256, 315);
  c.rotate(-0.08);
  c.fillStyle = '#FFFDF5';
  c.fillRect(-205, -135, 410, 270);
  c.strokeStyle = '#9E1B32';
  c.lineWidth = 10;
  c.strokeRect(-205, -135, 410, 270);
  c.fillStyle = '#9E1B32';
  c.font = 'bold 34px Arial, sans-serif';
  c.textAlign = 'center';
  c.fillText('STAMP VENDOR SEAL', 0, -76);
  c.fillStyle = '#141824';
  c.font = 'bold 30px Arial, sans-serif';
  c.fillText('SOLD DATE:', 0, -24);
  c.fillStyle = '#D61C2E';
  c.font = 'bold 88px Arial, sans-serif';
  c.fillText('2026', 0, 70);
  c.restore();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** 2-Sided 3D ₹100 Stamp Paper Prop (showBack flips it to expose the 2026 Vendor Seal!) */
export function StampPaperProp({aged = true, showBack = false, scale = 1, printed=true}) {
  const frontTex = useMemo(() => makeStampFrontTex(aged,printed), [aged,printed]);
  const backTex = useMemo(() => makeStampBackTex(), []);
  useEffect(() => () => { frontTex.dispose(); backTex.dispose(); }, [frontTex, backTex]);

  return (
    <group scale={[scale, scale, scale]} rotation={[0, showBack ? Math.PI : 0, 0]}>
      <mesh castShadow>
        <boxGeometry args={[0.24, 0.33, 0.008]} />
        <meshStandardMaterial color={aged ? '#E7CFA0' : '#FAF6EB'} />
      </mesh>
      <mesh position={[0, 0, 0.005]}>
        <planeGeometry args={[0.232, 0.322]} />
        <meshBasicMaterial map={frontTex} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, -0.005]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.232, 0.322]} />
        <meshBasicMaterial map={backTex} toneMapped={false} />
      </mesh>
    </group>
  );
}

const ActingTime=React.createContext(null);
export const StampTime=ActingTime.Provider;
PROP_EXT.stamp_turn=function Turn(){
 const t=React.useContext(ActingTime);
 return <group position={[-.055,.086,.052]} rotation={[-.12,.14+Math.PI*ease((t-57.03)/.74),-.05]}><StampPaperProp scale={.91}/></group>
};
PROP_EXT.stamp_front = () => <group position={[0, 0.14, 0.05]} rotation={[-0.2, 0, 0]}><StampPaperProp aged scale={0.95} /></group>;
PROP_EXT.stamp_back = () => <group position={[0, 0.14, 0.05]} rotation={[-0.2, 0, 0]}><StampPaperProp aged showBack scale={0.95} /></group>;

// Register Farmer's Daughter (modern village college girl) & Greedy Moneylender in ModernPerson
Object.assign(MODERN_PROFILES, {
  daughter: {
    hair: 'smooth_bob', beard: null, hairCol: '#1F120E', brow: '#140B08', iris: '#3E2B22',
    eyeScale: 1.02, eyeShape: [0.94, 1.12], eyeGap: 0.98, restLid: 0.0, pupil: 'iris', mouthY: -0.34, mouthW: 0.86,
    browStyle: 'sleek', lashes: true, glasses: null, headwear: 'braid_ribbon',
    mustache: null, freckles: false, bandage: false, tiredLines: false,
  },
});

Object.assign(MODERN_CAST, {
  daughter: {
    label: "Farmer's Daughter (Hero)",
    sub: 'College Kurti · Maroon Dupatta · Braided Hair · Sharp Clue-Finder',
    headD: 0.440, torsoW: 0.345, torsoH: 0.49, legH: 0.45, skin: '#D49566', belly: 0.0,
    topStyle: 'vest_shirt', shirtCol: '#1D7A74', shirtDark: '#145C58', vestCol: '#A8263C',
    pantsCol: '#EEDDB8', beltCol: null, tucked: false,
    sleeveType: 'long_rib', sleeveCol: '#1D7A74', cuffCol: '#A8263C',
    outerType: 'crossbody', tieCol: null, watch: '#D4A843',
    pantStyle: 'chino', shoeType: 'leather', shoeCol: '#6B3B28',
    seed: 1.1,
  },
});

// Add Greedy Moneylender (వడ్డీ వ్యాపారి) into HM_CAST cleanly (distinct from Landlord!)
if (!HM_CAST.moneylender) {
  HM_CAST.moneylender = {
    label: 'Moneylender (వడ్డీ వ్యాపారి)',
    sub: 'Mustard Kurta · Maroon Shawl · Thin Specs · Goatee',
    headD: 0.460, robeW: 0.415, robeH: 0.870, legH: 0.145,
    shoulder: 0.455, chest: 0.475, waist: 0.455, hip: 0.505, hem: 0.535, depth: 0.72, belly: 0.025,
    skin: '#DFAA7A', hairCol: '#363230', iris: '#463428', eyeScale: 0.84, browStyle: 'thick',
    hair: 'side_sweep', beard: 'elder_round', mark: 'none', mole: false, earrings: 'none',
    headwear: 'none', glasses: true, bangles: true,
    shirtCol: '#D8A23E', lowerCol: '#F3EAD4', drapeCol: '#681E2E', trimCol: '#E8C468', sashCol: '#4B1622',
    shawlDir: 1, vest: false, necklace: null, checkedLungi: false,
    shoeType: 'sandal', shoeCol: '#4D2B1E',
  };
}

/** Unified Actor Component for all 4 Backdated Stamp Paper Characters */
export function StampActor({
  id = 'farmer',
  position = [0, 0, 0],
  yaw = 0,
  face = 'calm',
  armL = 'rest',
  armR = 'rest',
  propR = null,
  headPitch = 0,
  headYaw = 0,
  headRoll = 0,
  t = 0,
}) {
  const time=React.useContext(ActingTime);
  const a=time==null?null:perform(id,time,face,armL,armR);
  if(a){face=a.face;headPitch+=a.pitch;headYaw+=a.yaw;headRoll+=a.roll;}
  if (id === 'daughter') {
    return (
      <ModernPerson
        role="daughter"
        position={position}
        rotY={yaw}
        face={face}
        armL={a?.L??armL}
        armR={a?.R??armR} walk={a?.walk} stride={.68} lean={a?.lean??0}
        propR={propR}
        headPitch={headPitch}
        headYaw={headYaw}
        headRoll={headRoll}
        t={t}
      />
    );
  }
  const propNode =
    propR === 'stamp_front' ? <StampPaperProp aged scale={0.95} /> :
    propR === 'stamp_back' ? <StampPaperProp aged showBack scale={0.95} /> :
    undefined;
  return (
    <group position={position}>
      <Contact />
      <HalfMoustachePerson
        id={id}
        state="full" motion={a?.motion}
        face={face}
        rotY={yaw}
        armL={a?.L??armL}
        armR={a?.R??armR} walk={a?.walk} stride={.68} lean={a?.lean??0}
        propR={propNode}
        headPitch={headPitch}
        headYaw={headYaw}
        headRoll={headRoll}
      />
    </group>
  );
}
