// @ts-nocheck
/**
 * 11:26 PM డెలివరీ అలిబీ (The Decoy Delivery Alibi) — Modern Character Cast (DeliveryCast.tsx)
 * Plugs 4 distinct modern characters + custom headwear/uniforms/props cleanly into ModernPerson & ModernHead.
 */
import React from 'react';
import {Performance,act} from './DeliveryTiming.mjs';
import * as THREE from 'three';
import {MODERN_PROFILES, HEADWEAR_EXT, HEAD_TOON_RAMP} from '../panic_modern_test/ModernHead';
import {MODERN_CAST, TOP_PAINT_EXT, PROP_EXT, ModernPerson} from '../panic_modern_test/ModernPerson';

const INK = '#0A0807';

const PROP_RAMP = (() => {
  const t = new THREE.DataTexture(new Uint8Array([228, 252]), 2, 1, THREE.RedFormat);
  t.minFilter = THREE.NearestFilter;
  t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();

// ------------------------------------------------------------------ 1. Custom 3D Headwear (Police Cap & Delivery Cap)
HEADWEAR_EXT.police_cap = function PoliceCap() {
  return (
    <group position={[0, 0.25, 0.01]} rotation={[-0.08, 0, 0]}>
      {/* Peaked khaki crown */}
      <mesh position={[0, 0.14, -0.02]} scale={[1.06, 0.56, 1.04]} castShadow>
        <cylinderGeometry args={[0.52, 0.45, 0.34, 32]} />
        <meshToonMaterial color="#C8A668" gradientMap={HEAD_TOON_RAMP} />
      </mesh>
      <mesh position={[0, 0.14, -0.02]} scale={[1.12, 0.61, 1.10]}>
        <cylinderGeometry args={[0.52, 0.45, 0.34, 32]} />
        <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
      </mesh>
      {/* Navy-crimson police cap band */}
      <mesh position={[0, 0.04, 0]} castShadow>
        <cylinderGeometry args={[0.468, 0.468, 0.085, 32]} />
        <meshToonMaterial color="#1F2E4A" gradientMap={HEAD_TOON_RAMP} />
      </mesh>
      <mesh position={[0, 0.04, 0]} scale={[1.05, 1.15, 1.05]}>
        <cylinderGeometry args={[0.468, 0.468, 0.085, 32]} />
        <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
      </mesh>
      {/* Glossy dark visor brim */}
      <mesh position={[0, -0.01, 0.33]} rotation={[0.20, 0, 0]} scale={[0.92, 0.12, 0.62]} castShadow>
        <cylinderGeometry args={[0.42, 0.45, 0.18, 24]} />
        <meshToonMaterial color="#1D1B1C" gradientMap={HEAD_TOON_RAMP} />
      </mesh>
      <mesh position={[0, -0.01, 0.33]} rotation={[0.20, 0, 0]} scale={[0.99, 0.18, 0.69]}>
        <cylinderGeometry args={[0.42, 0.45, 0.18, 24]} />
        <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
      </mesh>
      {/* Brass police crest emblem on front */}
      <mesh position={[0, 0.12, 0.46]} scale={[0.075, 0.095, 0.032]}>
        <sphereGeometry args={[1, 16, 12]} />
        <meshToonMaterial color="#F2C249" gradientMap={HEAD_TOON_RAMP} />
      </mesh>
      <mesh position={[0, 0.12, 0.46]} scale={[0.095, 0.115, 0.042]}>
        <sphereGeometry args={[1, 16, 12]} />
        <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
      </mesh>
    </group>
  );
};

HEADWEAR_EXT.delivery_cap = function DeliveryCap() {
  return (
    <group position={[0, 0.24, 0.0]} rotation={[-0.06, 0, 0]}>
      {/* Orange delivery baseball cap dome */}
      <mesh position={[0, 0.06, 0]} scale={[1.03, 0.72, 1.03]} castShadow>
        <sphereGeometry args={[0.49, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
        <meshToonMaterial color="#EC5B24" gradientMap={HEAD_TOON_RAMP} />
      </mesh>
      <mesh position={[0, 0.06, 0]} scale={[1.09, 0.78, 1.09]}>
        <sphereGeometry args={[0.49, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
        <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
      </mesh>
      {/* Curved visor */}
      <mesh position={[0, 0.02, 0.34]} rotation={[0.16, 0, 0]} scale={[0.88, 0.11, 0.62]} castShadow>
        <cylinderGeometry args={[0.40, 0.43, 0.16, 22]} />
        <meshToonMaterial color="#C83E14" gradientMap={HEAD_TOON_RAMP} />
      </mesh>
      <mesh position={[0, 0.02, 0.34]} rotation={[0.16, 0, 0]} scale={[0.96, 0.17, 0.70]}>
        <cylinderGeometry args={[0.40, 0.43, 0.16, 22]} />
        <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
      </mesh>
      {/* White delivery badge dot on cap front */}
      <mesh position={[0, 0.16, 0.46]} scale={[0.08, 0.06, 0.025]}>
        <sphereGeometry args={[1, 14, 10]} />
        <meshToonMaterial color="#FFF6E8" gradientMap={HEAD_TOON_RAMP} />
      </mesh>
    </group>
  );
};

// ------------------------------------------------------------------ 2. Custom Shirt Paint (Police Uniform & Delivery Polo)
TOP_PAINT_EXT.police_uniform = (c, cfg, {px, py, W, H, LW, waistV, INK: ink}) => {
  // Khaki chest pockets with buttoned flaps
  [-0.145, 0.145].forEach((ux) => {
    const x = px(0.5 + ux);
    const y = py(0.68);
    const w = W * 0.105;
    const h = H * 0.115;
    c.fillStyle = '#B99659';
    c.strokeStyle = ink;
    c.lineWidth = LW * 0.85;
    c.fillRect(x - w / 2, y, w, h);
    c.strokeRect(x - w / 2, y, w, h);
    c.beginPath();
    c.moveTo(x - w / 2, y + h * 0.34);
    c.lineTo(x, y + h * 0.46);
    c.lineTo(x + w / 2, y + h * 0.34);
    c.stroke();
  });
  // Black name badge above right chest pocket
  c.fillStyle = '#19181A';
  c.fillRect(px(0.5 + 0.145) - W * 0.048, py(0.755), W * 0.096, H * 0.028);
  c.fillStyle = '#F6F2E8';
  c.fillRect(px(0.5 + 0.145) - W * 0.036, py(0.764), W * 0.072, H * 0.010);
  // Center shirt placket + buttons
  c.strokeStyle = ink;
  c.lineWidth = LW * 0.75;
  c.beginPath();
  c.moveTo(px(0.5), py(0.92));
  c.lineTo(px(0.5), py(waistV));
  c.stroke();
  // Sam Browne diagonal leather cross-belt
  c.strokeStyle = '#4B2818';
  c.lineWidth = W * 0.036;
  c.beginPath();
  c.moveTo(px(0.32), py(0.96));
  c.lineTo(px(0.66), py(waistV + 0.02));
  c.stroke();
  c.strokeStyle = ink;
  c.lineWidth = LW * 0.65;
  c.beginPath();
  c.moveTo(px(0.305), py(0.96));
  c.lineTo(px(0.645), py(waistV + 0.02));
  c.moveTo(px(0.335), py(0.96));
  c.lineTo(px(0.675), py(waistV + 0.02));
  c.stroke();
  // Shoulder epaulets w/ 2 silver Sub-Inspector stars!
  [-0.22, 0.22].forEach((ux) => {
    const x = px(0.5 + ux);
    const y = py(0.90);
    c.fillStyle = '#222F4A';
    c.fillRect(x - W * 0.04, y, W * 0.08, H * 0.042);
    c.fillStyle = '#F5F7FA';
    c.beginPath();
    c.arc(x - W * 0.016, y + H * 0.021, W * 0.009, 0, Math.PI * 2);
    c.arc(x + W * 0.016, y + H * 0.021, W * 0.009, 0, Math.PI * 2);
    c.fill();
  });
};

TOP_PAINT_EXT.delivery_polo = (c, cfg, {px, py, W, H, LW, waistV, INK: ink}) => {
  // White reflective safety stripe across chest & dark polo placket
  c.fillStyle = '#FFF6E8';
  c.fillRect(px(0.22), py(0.68), W * 0.56, H * 0.045);
  c.strokeStyle = ink;
  c.lineWidth = LW * 0.7;
  c.strokeRect(px(0.22), py(0.68), W * 0.56, H * 0.045);
  // Dark collar placket
  c.fillStyle = '#242226';
  c.fillRect(px(0.482), py(0.76), W * 0.036, H * 0.16);
  c.strokeRect(px(0.482), py(0.76), W * 0.036, H * 0.16);
};

// ------------------------------------------------------------------ 3. Custom Hand Props (Light 1-Hand Bag vs. Heavy 2-Hand Sagging Bag + Smartphone!)
// Both poses use the same carrier, with the folded side gussets expanding under load.
function Carrier({loaded=false}){
  const w=loaded?.336:.241, h=loaded?.292:.265, depth=loaded?.19:.046;
  const grip=.10268, drop=loaded?.098:.092;
  const shell=React.useMemo(()=>{
    const shape=new THREE.Shape();
    const x=w/2,y=h/2;
    shape.moveTo(-x+.018,y);shape.lineTo(x-.018,y);
    shape.quadraticCurveTo(x+.008,0,x,-y+.014);
    shape.quadraticCurveTo(0,-y-(loaded?.04:.01),-x,-y+.014);
    shape.quadraticCurveTo(-x-.008,0,-x+.018,y);
    return new THREE.ExtrudeGeometry(shape,{depth,bevelThickness:.009,bevelSize:.007,bevelSegments:3});
  },[loaded]);
  React.useEffect(()=>()=>shell.dispose(),[shell]);
  return <group name={loaded?'Two-hand carrier':'Flat carrier'} position={[loaded?-grip:0,0,0]}>
    {(loaded?[-grip,grip]:[0]).map(x=><group key={x} position={[x,0,0]} name="Carry loop">
      <mesh position={[0,-drop,0]} scale={[loaded?.05:.072,drop,.045]}>
        <torusGeometry args={[1,.132,10,36,Math.PI]}/><meshStandardMaterial color="#35221b"/>
      </mesh>
    </group>)}
    <group position={[0,-drop-h/2,0]}>
      <mesh castShadow geometry={shell} position={[0,0,-depth/2]}><meshStandardMaterial color="#efa759" roughness={.93}/></mesh>
      <mesh geometry={shell} scale={[1.045,1.052,1.09]} position={[0,0,-depth*.545]}><meshBasicMaterial side={THREE.BackSide} color={INK}/></mesh>
      {[-1,1].map(side=><group key={side} rotation={[0,side===1?0:Math.PI,0]} position={[0,0,side*(depth/2+.011)]}>
        <mesh position={[0,h*.37,0]}><planeGeometry args={[w*.91,.014]}/><meshBasicMaterial color="#a85a2c"/></mesh>
        <mesh><planeGeometry args={[w,.059]}/><meshBasicMaterial color="#d94918"/></mesh>
        <mesh position={[0,0,.002]}><circleGeometry args={[.043,32]}/><meshBasicMaterial color="#fff4cc"/></mesh>
        <mesh position={[0,.004,.003]}><circleGeometry args={[.029,24,Math.PI,Math.PI]}/><meshBasicMaterial color="#ce4618"/></mesh>
        {[-.011,0,.011].map(x=><mesh key={x} position={[x,.015,.004]}><planeGeometry args={[.005,.014]}/><meshBasicMaterial color="#ce4618"/></mesh>)}
      </group>)}
    </group>
  </group>
}
PROP_EXT.bag_light=()=> <Carrier/>;
PROP_EXT.bag_heavy=()=> <Carrier loaded/>;

export function CashStack(){
  return <group name="Banded cash">
    {[-1,0,1].map(i=><mesh key={i} position={[0,i*.015,0]} castShadow>
      <boxGeometry args={[.187,.014,.093]}/><meshStandardMaterial color={i===1?'#83aa98':'#b6cdbc'}/>
    </mesh>)}
    <mesh><boxGeometry args={[.038,.048,.096]}/><meshStandardMaterial color="#f7ce63"/></mesh>
    {[-.056,.056].map(x=><mesh key={x} position={[x,.0228,0]} rotation={[-Math.PI/2,0,0]}>
      <circleGeometry args={[.022,20]}/><meshBasicMaterial color="#d9e4c8"/>
    </mesh>)}
  </group>
}
PROP_EXT.alibi_notes=()=> <group position={[0,.006,.048]} rotation={[.27,0,-.12]}><CashStack/></group>;

PROP_EXT.phone_live = function LivePhone() {
  return (
    <group position={[0, 0.03, 0.04]} rotation={[-0.35, 0, 0]}>
      <mesh castShadow>
        <boxGeometry args={[0.088, 0.155, 0.014]} />
        <meshToonMaterial color="#181A20" gradientMap={PROP_RAMP} />
      </mesh>
      <mesh scale={[1.14, 1.08, 1.45]}>
        <boxGeometry args={[0.088, 0.155, 0.014]} />
        <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
      </mesh>
      {/* Glowing green/orange live delivery call screen */}
      <mesh position={[0, 0, 0.0085]}>
        <planeGeometry args={[0.074, 0.136]} />
        <meshBasicMaterial color="#25D366" toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.036, 0.0092]}>
        <planeGeometry args={[0.062, 0.028]} />
        <meshBasicMaterial color="#FFF6E8" toneMapped={false} />
      </mesh>
    </group>
  );
};

// ------------------------------------------------------------------ 4. Register All 4 Decoy Delivery Alibi Characters!
Object.assign(MODERN_PROFILES, {
  vikram: {
    // Flat 401 Slick Neighbor: sleek swept dark hair, sly narrow brows, trim goatee, confident smug eyes
    hair: 'quiff_wave', beard: 'goatee', hairCol: '#1C1615', brow: '#141010', iris: '#4A3628',
    eyeScale: 0.90, eyeShape: [1.08, 0.80], eyeGap: 0.96, restLid: 0.16, pupil: 'iris', mouthY: -0.40, mouthW: 0.95,
    browStyle: 'sly', lashes: false, glasses: null, headwear: 'none',
    mustache: 'trim', freckles: false, bandage: false, tiredLines: false,
  },
  subinspector: {
    // Young Telugu Sub-Inspector: peaked khaki police cap, sharp authoritative brows, crisp moustache, focused eyes
    hair: 'under_cap', beard: null, hairCol: '#1B1412', brow: '#140E0C', iris: '#3E2D22',
    eyeScale: 0.94, eyeShape: [1.0, 0.92], eyeGap: 1.0, restLid: 0.08, pupil: 'iris', mouthY: -0.45, mouthW: 0.92,
    browStyle: 'thick', lashes: false, glasses: null, headwear: 'police_cap',
    mustache: 'trim', freckles: false, bandage: false, tiredLines: false,
  },
  delivery: {
    // Fake Delivery Boy (Accomplice): bright orange delivery cap, youthful alert eyes, slight stubble/nervous look
    hair: 'under_cap', beard: null, hairCol: '#241914', brow: '#18100C', iris: '#563D2E',
    eyeScale: 1.00, eyeShape: [0.96, 1.06], eyeGap: 1.02, restLid: 0.0, pupil: 'iris', mouthY: -0.35, mouthW: 0.92,
    browStyle: 'friendly', lashes: false, glasses: null, headwear: 'delivery_cap',
    mustache: null, freckles: false, bandage: false, tiredLines: false,
  },
  owner402: {
    // Flat 402 Owner (Victim): older respectable neighbor with round glasses, balding side tufts, curled moustache
    hair: 'balding_tufts', beard: null, hairCol: '#4F443C', brow: '#3A3028', iris: '#4F392C',
    eyeScale: 0.72, eyeShape: [1.0, 0.96], eyeGap: 1.0, restLid: 0.06, pupil: 'dot', mouthY: -0.46, mouthW: 0.90,
    browStyle: 'jovial', lashes: false, glasses: 'round', headwear: 'none',
    mustache: 'curled', freckles: false, bandage: false, tiredLines: false,
  },
});

Object.assign(MODERN_CAST, {
  vikram: {
    label: 'Vikram (Flat 401)',
    sub: 'Slick Neighbor · Teal Hoodie · Smartwatch · Alibi Phone',
    headD: 0.455, torsoW: 0.395, torsoH: 0.54, legH: 0.48, skin: '#DDA072', belly: 0.0,
    topStyle: 'hoodie', shirtCol: '#2B5B6C', shirtDark: '#1E4352',
    pantsCol: '#232832', beltCol: null, tucked: false,
    sleeveType: 'long_rib', sleeveCol: '#2B5B6C', cuffCol: '#1E4352',
    outerType: 'hoodie_hood', tieCol: null, watch: '#181C24',
    pantStyle: 'chino', shoeType: 'sneaker', shoeCol: '#383E4C',
    seed: 0.5,
  },
  subinspector: {
    label: 'Sub-Inspector (Hero)',
    sub: 'Khaki Police Uniform · Peaked Cap · Cross-Belt · 2 Stars',
    headD: 0.460, torsoW: 0.415, torsoH: 0.56, legH: 0.50, skin: '#CF8F62', belly: 0.0,
    topStyle: 'police_uniform', shirtCol: '#C9A86B', shirtDark: '#B39154',
    pantsCol: '#B69458', beltCol: '#4B2818', tucked: true,
    sleeveType: 'short', sleeveCol: '#C9A86B', cuffCol: '#B39154',
    outerType: null, tieCol: null, watch: '#2E2620',
    pantStyle: 'slacks', shoeType: 'boot', shoeCol: '#3A2116',
    seed: 1.7,
  },
  delivery: {
    label: 'Decoy Delivery Boy',
    sub: 'Orange Delivery Polo & Cap · Jeans · Light/Heavy Bags',
    headD: 0.450, torsoW: 0.375, torsoH: 0.51, legH: 0.46, skin: '#C88556', belly: 0.0,
    topStyle: 'delivery_polo', shirtCol: '#EC5B24', shirtDark: '#C94414',
    pantsCol: '#273C5C', beltCol: '#26201C', tucked: false,
    sleeveType: 'rolled', sleeveCol: '#EC5B24', cuffCol: '#FFF6E8',
    outerType: null, tieCol: null, watch: null,
    pantStyle: 'cuffed_socks', shoeType: 'sneaker', shoeCol: '#EC5B24',
    seed: 2.9,
  },
  owner402: {
    label: 'Flat 402 Owner',
    sub: 'Home Shirt · Glasses · Beige Chinos · Shocked Victim',
    headD: 0.465, torsoW: 0.430, torsoH: 0.51, legH: 0.44, skin: '#E0A678', belly: 0.045,
    topStyle: 'work_shirt', shirtCol: '#4B6988', shirtDark: '#39526C',
    pantsCol: '#C8B28E', beltCol: '#5A3A24', tucked: true,
    sleeveType: 'rolled', sleeveCol: '#4B6988', cuffCol: '#39526C',
    outerType: null, tieCol: null, watch: '#D8AE52',
    pantStyle: 'chino', shoeType: 'leather', shoeCol: '#543522',
    seed: 3.4,
  },
});

// A different face, reflective jacket and open-face helmet make the real rider
// recognizable even if the screen is muted. The bowl emblem ties him to the order.
MODERN_PROFILES.alibiRider={...MODERN_PROFILES.delivery,skin:'#A66340',
  headwear:'alibi_helmet',mustache:'trim',eyeShape:[1.08,.88],eyeScale:.89,iris:'#392420',browStyle:'thick'};
MODERN_CAST.alibiRider={...MODERN_CAST.delivery,label:'Biryani rider',sub:'Main gate · order 8841',
  headD:.467,torsoW:.411,torsoH:.54,legH:.48,shirtCol:'#138779',shirtDark:'#09554f',
  sleeveType:'short',sleeveCol:'#138779',skin:'#af6849',pantsCol:'#243045',shoeCol:'#222735',seed:1.42};
HEADWEAR_EXT.alibi_helmet=function Helmet(){
  return <group>
    <mesh position={[0,.061,0]} castShadow>
      <sphereGeometry args={[.548,40,24,0,2*Math.PI,0,1.30]}/>
      <meshStandardMaterial color="#0a544e" roughness={.34}/>
    </mesh>
    {[.204,.249,.27].map((y,i)=><mesh key={i} position={[0,y,0]} rotation={[Math.PI/2,0,0]}>
      <torusGeometry args={[Math.sqrt(.548**2-(y-.061)**2),[.028,.018,.009][i],10,44]}/>
      <meshBasicMaterial color={['#181618','#ffc75a','#fff4cc'][i]}/>
    </mesh>)}
    {[-1,1].map(side=><group key={side} position={[side*.485,.065,0]}>
      <mesh scale={[.091,.25,.21]}><sphereGeometry args={[1,24,18]}/><meshStandardMaterial color="#0d494a"/></mesh>
      <mesh position={[side*.085,.025,.018]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.059,.059,.024,20]}/><meshStandardMaterial color="#b8c8c3"/></mesh>
    </group>)}
    <mesh position={[0,.208,.506]} scale={[.41,.03,.142]}><sphereGeometry args={[1,24,12]}/><meshStandardMaterial color="#102f34"/></mesh>
  </group>
};
PROP_EXT.alibi_meal=function SealedOrder(){
  return <group>
    <Carrier/>
    <mesh position={[0,-.118,.04]}><planeGeometry args={[.067,.075]}/><meshBasicMaterial color="#fff5d7"/></mesh>
    <mesh position={[0,-.112,.042]}><planeGeometry args={[.041,.014]}/><meshBasicMaterial color="#147461"/></mesh>
  </group>
};
PROP_EXT.alibi_ear=function EarPhone(){
  return <group position={[0,.057,.008]} rotation={[-.18,.72,-.1]}>
    <mesh castShadow><boxGeometry args={[.083,.176,.018]}/><meshBasicMaterial color="#131821"/></mesh>
    <mesh position={[0,0,.011]}><planeGeometry args={[.066,.151]}/><meshStandardMaterial color="#31405a"/></mesh>
    <mesh position={[-.017,.05,.014]}><circleGeometry args={[.011,18]}/><meshBasicMaterial color="#101019"/></mesh>
  </group>
};
export function DeliveryActor(props) {
  const pose={};
  for(const k of ['armL','armR']){
    const a=props[k], side=k==='armL'?-1:1;
    if(a==='hips')pose[k]='hip';
    if(a==='chest')pose[k]={at:[side*.05,.329,.198]};
    if(a==='phone')pose[k]={at:[side*.206,.315,.23]};
  }
  if(props.propR==='bag_heavy'){
    // The anchors share a torso transform, including when leaning or walking.
    for(const side of [-1,1])pose[side<0?'armL':'armR']={at:[side*.109,.232,.329],hint:[side,-.68,-.17]};
  }
  if(props.propR==='alibi_ear')pose.armR={at:[.245,.64,.145],hint:[1,-1,.4]};
  if(props.propL==='alibi_meal')pose.armL={at:[-.205,.244,.306],hint:[-1,-.65,-.2]};
  if(props.propR==='bag_light')pose.armR={at:[.173,.215,.26]};
  const cue=React.useContext(Performance);
  const acting=act(props,cue);
  return <ModernPerson {...props} {...acting} {...pose}/>;
}
