// @ts-nocheck
/**
 * 11:26 PM డెలివరీ అలిబీ (The Decoy Delivery Alibi) — 4 Dedicated Night-Thriller Apartment Sets (DeliverySets.tsx)
 * Sets:
 *   1. 4th Floor Apartment Corridor (Flat 401 & 402 Doors w/ Brass Plaques + Elevator w/ Red '4' + Ceiling CCTV Dome)
 *   2. Security CCTV Control Desk (Dual Monitors w/ Side-by-Side 11:26 Light Bag vs 11:27 Heavy Bag HUD!)
 *   3. Shared 4th-Floor Night Balcony (401 <-> 402 3-foot Concrete Divider Ledge + City Night Skyline + AC Unit)
 *   4. Flat 401 Living Room & Live Phone-Call Reveal (Sofa, Coffee Table, Unopened Biryani Box, Floor Lamp, Wall Art)
 */
import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';

const range = (n) => Array.from({length: n}, (_, i) => i);

function makeLabelTex(bg, fg, text, sub = '', fontSize = 110) {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 256;
  const c = cv.getContext('2d');
  c.fillStyle = bg;
  c.fillRect(0, 0, 512, 256);
  c.strokeStyle = '#0A0807';
  c.lineWidth = 14;
  c.strokeRect(10, 10, 492, 236);
  c.fillStyle = fg;
  c.font = `bold ${fontSize}px Arial, sans-serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(text, 256, sub ? 105 : 132);
  if (sub) {
    c.font = 'bold 42px Arial, sans-serif';
    c.fillStyle = '#FFD25A';
    c.fillText(sub, 256, 196);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Crisp CCTV Monitor Canvas (shows 11:26 Light 1-Hand Bag vs 11:27 Heavy 2-Hand Bag!) */
function makeCctvScreenTex(mode = 'compare') {
  const cv = document.createElement('canvas');
  cv.width = 768;
  cv.height = 448;
  const c = cv.getContext('2d');
  // Grainy dark-emerald CCTV tint
  c.fillStyle = '#0D1916';
  c.fillRect(0, 0, 768, 448);
  // Subtle scanlines
  c.fillStyle = 'rgba(0,0,0,0.22)';
  for (let y = 0; y < 448; y += 6) c.fillRect(0, y, 768, 2);

  // Split-screen comparison frame
  c.strokeStyle = '#38F29A';
  c.lineWidth = 4;
  c.strokeRect(14, 14, 740, 420);
  c.beginPath();
  c.moveTo(384, 14);
  c.lineTo(384, 434);
  c.stroke();

  // Left panel: 23:26 IN (1-hand light flat bag)
  c.fillStyle = '#182C26';
  c.fillRect(24, 68, 350, 290);
  c.fillStyle = '#38F29A';
  c.font = 'bold 26px Consolas, monospace';
  c.fillText('● REC  CAM-04  23:26:12', 30, 50);
  c.fillStyle = '#FFD866';
  c.font = 'bold 28px Arial, sans-serif';
  c.fillText('IN: 1-HAND FLAT BAG', 54, 405);
  // Stylized figure + small flat bag in left monitor
  c.fillStyle = '#D2EFE2';
  c.beginPath(); c.arc(198, 155, 34, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#EC6E3A';
  c.fillRect(168, 192, 60, 88);
  c.fillStyle = '#7AA896';
  c.fillRect(172, 280, 22, 62);
  c.fillRect(202, 280, 22, 62);
  // Tiny flat bag on right hand + green highlight circle
  c.fillStyle = '#F5C468';
  c.fillRect(236, 232, 28, 36);
  c.strokeStyle = '#38F29A';
  c.lineWidth = 4;
  c.beginPath(); c.arc(250, 250, 32, 0, Math.PI * 2); c.stroke();

  // Right panel: 23:27 OUT (2-hand heavy sagging bag!)
  c.fillStyle = '#182C26';
  c.fillRect(394, 68, 350, 290);
  c.fillStyle = '#FF5C5C';
  c.font = 'bold 26px Consolas, monospace';
  c.fillText('● REC  CAM-04  23:27:04', 402, 50);
  c.fillStyle = '#FF6B6B';
  c.font = 'bold 28px Arial, sans-serif';
  c.fillText('OUT: 2-HAND HEAVY BAG!', 406, 405);
  // Stylized figure hunched slightly gripping big bulging bag w/ BOTH hands!
  c.fillStyle = '#D2EFE2';
  c.beginPath(); c.arc(568, 158, 34, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#EC6E3A';
  c.fillRect(538, 195, 60, 86);
  c.fillStyle = '#7AA896';
  c.fillRect(542, 281, 22, 62);
  c.fillRect(572, 281, 22, 62);
  // HUGE sagging cash bag + pulsing red alert ring!
  c.fillStyle = '#F5C468';
  c.beginPath(); c.ellipse(568, 258, 44, 38, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#FF4B4B';
  c.lineWidth = 5;
  c.beginPath(); c.arc(568, 258, 54, 0, Math.PI * 2); c.stroke();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Crisp Live Smartphone Call Screen ("Real Biryani Rider Waiting at Main Gate!") */
function makePhoneCallTex() {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 896;
  const c = cv.getContext('2d');
  c.fillStyle = '#121822';
  c.fillRect(0, 0, 512, 896);
  // Top green incoming call banner
  c.fillStyle = '#1DA855';
  c.fillRect(0, 0, 512, 168);
  c.fillStyle = '#FFFFFF';
  c.font = 'bold 38px Arial, sans-serif';
  c.textAlign = 'center';
  c.fillText('INCOMING CALL · 11:36 PM', 256, 76,456);
  c.font = 'bold 30px Arial, sans-serif';
  c.fillStyle = '#D8FFE6';
  c.fillText('LIVE FOOD ORDER #8841', 256, 130);
  // Orange rider avatar badge
  c.fillStyle = '#EC5B24';
  c.beginPath(); c.arc(256, 330, 96, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#FFFFFF';
  c.font = 'bold 46px Arial, sans-serif';
  c.fillText('RIDER', 256, 344);
  // Main status text
  c.fillStyle = '#FFFFFF';
  c.font = 'bold 44px Arial, sans-serif';
  c.fillText('Delivery partner', 256, 495, 452);
  c.fillStyle = '#FFD24A';
  c.font = 'bold 36px Arial, sans-serif';
  c.fillText('Chicken biryani', 256, 560);
  c.fillStyle = '#A8B8CC';
  c.font = 'bold 28px Arial, sans-serif';
  c.fillText('Ordered 11:00 PM', 256, 625);
  // Green answer & red decline buttons
  c.fillStyle = '#25D366';
  c.beginPath(); c.arc(150, 765, 58, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#E53935';
  c.beginPath(); c.arc(362, 765, 58, 0, Math.PI * 2); c.fill();
  c.fillStyle='#fff'; c.font='bold 30px Arial'; c.fillText('Accept',150,860); c.fillText('Decline',362,860);
  for(const [x,r] of [[150,.73],[362,0]]){
    c.save();c.translate(x,765);c.rotate(r);c.strokeStyle='white';c.lineCap='round';c.lineWidth=11;
    c.beginPath();c.moveTo(-24,5);c.quadraticCurveTo(0,-21,24,5);c.stroke();
    c.fillRect(-29,0,16,13);c.fillRect(13,0,16,13);c.restore();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Dramatic Warm-Cool Night Thriller Lighting */
export function NightThrillerLight({mood = 'corridor'}) {
  if (mood === 'cctv') {
    return (
      <>
        <color attach="background" args={['#0B1018']} />
        <ambientLight intensity={0.45} color="#9ec5ff" />
        <directionalLight position={[2, 4, 3]} intensity={1.15} color="#c4e0ff" castShadow />
        <pointLight position={[0, 1.4, -0.5]} intensity={1.6} color="#58f2a8" distance={6} />
      </>
    );
  }
  if (mood === 'balcony') {
    return (
      <>
        <color attach="background" args={['#0D1528']} />
        <ambientLight intensity={0.48} color="#8ab0e8" />
        <directionalLight position={[-4, 7, 4]} intensity={1.25} color="#a8cbff" castShadow />
        <pointLight position={[1.4, 1.8, -1.6]} intensity={2.2} color="#ffbe6b" distance={7} />
        <pointLight position={[-1.4, 1.8, -1.6]} intensity={1.8} color="#ffd088" distance={7} />
      </>
    );
  }
  if (mood === 'studio') {
    return (
      <>
        <color attach="background" args={['#262B38']} />
        <ambientLight intensity={0.85} color="#ffffff" />
        <directionalLight position={[3, 5, 4]} intensity={1.85} color="#fff6e6" castShadow />
        <directionalLight position={[-3, 3, -2]} intensity={0.85} color="#b8d6ff" />
      </>
    );
  }
  return (
    <>
      <color attach="background" args={['#141924']} />
      <ambientLight intensity={0.62} color="#d6e2f5" />
      <directionalLight position={[2.5, 5.5, 4.5]} intensity={1.55} color="#fff0d4" castShadow />
      <pointLight position={[-1.5, 2.55, 0.2]} intensity={1.4} color="#ffe3b5" distance={8} />
      <pointLight position={[1.5, 2.55, 0.2]} intensity={1.4} color="#ffe3b5" distance={8} />
    </>
  );
}

/** SET 1: Modern 4th-Floor Apartment Corridor (Flat 401 & 402 Side-by-Side + Elevator + Ceiling CCTV Dome!) */
export function CorridorSet({liftOpen=false}={}) {
  const tex401 = useMemo(() => makeLabelTex('#1D2430', '#F8D474', '401', 'VIKRAM'), []);
  const tex402 = useMemo(() => makeLabelTex('#1D2430', '#F8D474', '402', ''), []);
  const texLift = useMemo(() => makeLabelTex('#10141A', '#FF3B3B', '4', 'FLOOR', 120), []);
  useEffect(() => () => { tex401.dispose(); tex402.dispose(); texLift.dispose(); }, [tex401, tex402, texLift]);

  return (
    <group>
      {/* Polished ceramic corridor floor w/ subtle grout grid */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 8]} />
        <meshStandardMaterial color="#D6CFC4" roughness={0.45} />
      </mesh>
      {range(11).map((i) => (
        <mesh key={`g-${i}`} position={[(i - 5) * 1.0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.02, 8]} />
          <meshBasicMaterial color="#9E9689" polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-1} />
        </mesh>
      ))}
      {/* Back wall + Ceiling + Baseboards */}
      <mesh position={[0, 1.5, -1.45]} receiveShadow>
        <boxGeometry args={[12, 3.0, 0.2]} />
        <meshStandardMaterial color="#E6DFD3" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.10, -1.34]}>
        <boxGeometry args={[12, 0.20, 0.04]} />
        <meshStandardMaterial color="#4A3B32" />
      </mesh>
      <mesh position={[0, 2.95, 0]}>
        <boxGeometry args={[12, 0.14, 8]} />
        <meshStandardMaterial color="#CFC9BE" />
      </mesh>
      {/* Warm recessed ceiling corridor spotlights */}
      {[-2.2, 0, 2.2].map((x) => (
        <mesh key={x} position={[x, 2.86, -0.2]}>
          <cylinderGeometry args={[0.18, 0.18, 0.04, 20]} />
          <meshBasicMaterial color="#FFF4D2" />
        </mesh>
      ))}

      {/* FLAT 401 & FLAT 402 HEAVY TEAK DOORS SIDE-BY-SIDE */}
      {[
        {x: -1.15, tex: tex401, mat: '#6D3E26'},
        {x: 1.15, tex: tex402, mat: '#6D3E26'},
      ].map(({x, tex, mat}, idx) => (
        <group key={idx} position={[x, 0, -1.33]}>
          {/* Dark teak doorframe */}
          <mesh position={[0, 1.12, 0]} castShadow>
            <boxGeometry args={[1.18, 2.24, 0.12]} />
            <meshStandardMaterial color="#3A2218" />
          </mesh>
          {/* Door slab + inset panels */}
          <mesh position={[0, 1.10, 0.04]} castShadow receiveShadow>
            <boxGeometry args={[1.02, 2.12, 0.07]} />
            <meshStandardMaterial color={mat} roughness={0.6} />
          </mesh>
          <mesh position={[0, 1.56, 0.082]}>
            <boxGeometry args={[0.72, 0.64, 0.025]} />
            <meshStandardMaterial color="#804B30" />
          </mesh>
          <mesh position={[0, 0.64, 0.082]}>
            <boxGeometry args={[0.72, 0.64, 0.025]} />
            <meshStandardMaterial color="#804B30" />
          </mesh>
          {/* Brass door handle & digital smart lock */}
          <mesh position={[0.36, 1.02, 0.11]}>
            <boxGeometry args={[0.08, 0.24, 0.04]} />
            <meshStandardMaterial color="#23262E" metalness={0.5} />
          </mesh>
          <mesh position={[0.31, 1.00, 0.135]}>
            <boxGeometry args={[0.14, 0.032, 0.03]} />
            <meshStandardMaterial color="#E6B84C" metalness={0.6} />
          </mesh>
          {/* Crisp Brass Door Number Plaque (401 / 402) */}
          <mesh position={[0, 1.88, 0.095]}>
            <planeGeometry args={[0.42, 0.21]} />
            <meshBasicMaterial map={tex} toneMapped={false} />
          </mesh>
          {/* Welcome doormat */}
          <mesh position={[0, 0.015, 0.42]} receiveShadow>
            <boxGeometry args={[0.82, 0.025, 0.44]} />
            <meshStandardMaterial color={idx === 0 ? '#364A5E' : '#7A3832'} />
          </mesh>
        </group>
      ))}

      {/* STAINLESS-STEEL ELEVATOR ON LEFT WALL (x = -3.35) */}
      <group position={[-3.35, 0, -0.35]} rotation={[0, Math.PI / 2, 0]}>
        {liftOpen&&<>
          {/* Solid raised cabin floor slab (top y=0.026, strictly above corridor y=0 & grout y=0.005 — ZERO Z-fighting!) */}
          <mesh position={[0,1.202,-.56]}><boxGeometry args={[1.65,2.316,1.14]}/><meshStandardMaterial color="#616c7a" side={THREE.BackSide}/></mesh>
          <mesh position={[0,0.018,-.56]} receiveShadow><boxGeometry args={[1.64,0.016,1.12]}/><meshStandardMaterial color="#586370" roughness={0.6}/></mesh>
          <mesh position={[0,2.25,-.55]}><boxGeometry args={[1.18,.045,.63]}/><meshBasicMaterial color="#f1fcff"/></mesh>
          <pointLight position={[0,2.06,-.24]} color="#c0e6ff" intensity={1.8} distance={3}/>
          <mesh position={[0,.86,-1.06]}><boxGeometry args={[1.44,.046,.08]}/><meshStandardMaterial color="#c6d1d4"/></mesh>
          {[-.74,.74].map(x=><mesh key={x} position={[x,1.18,0]}><boxGeometry args={[.1,2.36,.1]}/><meshStandardMaterial color="#232934"/></mesh>)}
        </>}
        <mesh visible={!liftOpen} position={[0, 1.18, -0.06]}>
          <boxGeometry args={[1.56, 2.36, 0.14]} />
          <meshStandardMaterial color="#343A46" metalness={0.5} roughness={0.4} />
        </mesh>
        {[-0.34, 0.34].map((x) => (
          <mesh key={x} position={[liftOpen?x*2.56:x, 1.12, liftOpen?.045:.02]} receiveShadow>
            <boxGeometry args={[0.66, 2.22, 0.06]} />
            <meshStandardMaterial color="#AEB7C2" metalness={0.65} roughness={0.32} />
          </mesh>
        ))}
        {/* Glowing Red Digital Floor Display ('4') */}
        <mesh position={[0, 2.48, 0.04]}>
          <planeGeometry args={[0.44, 0.22]} />
          <meshBasicMaterial map={texLift} toneMapped={false} />
        </mesh>
      </group>

      {/* MOUNTED CEILING CCTV DOME CAMERA w/ BLINKING RED LED (centered above 401/402!) */}
      <group position={[0, 2.74, -1.10]}>
        <mesh>
          <cylinderGeometry args={[0.16, 0.18, 0.10, 24]} />
          <meshStandardMaterial color="#EAECEF" />
        </mesh>
        <mesh position={[0, -0.09, 0]}>
          <sphereGeometry args={[0.13, 20, 14]} />
          <meshStandardMaterial color="#141820" metalness={0.7} roughness={0.18} />
        </mesh>
        {/* Glowing Red Recording LED */}
        <mesh position={[0.07, -0.05, 0.11]}>
          <sphereGeometry args={[0.022, 12, 10]} />
          <meshBasicMaterial color="#FF2A2A" toneMapped={false} />
        </mesh>
      </group>

      {/* Potted corridor plant between 401 & 402 */}
      <group position={[0, 0, -1.05]}>
        <mesh position={[0, 0.22, 0]} castShadow>
          <cylinderGeometry args={[0.20, 0.14, 0.44, 18]} />
          <meshStandardMaterial color="#B86B43" />
        </mesh>
        {range(6).map((i) => (
          <mesh key={i} position={[Math.sin(i * 1.1) * 0.12, 0.62 + (i % 2) * 0.10, Math.cos(i * 1.1) * 0.10]} rotation={[0.3 * Math.cos(i), i * 1.0, 0.45 * Math.sin(i)]} scale={[0.10, 0.34, 0.04]}>
            <sphereGeometry args={[1, 12, 10]} />
            <meshStandardMaterial color={i % 2 ? '#347A42' : '#4E9A4E'} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/** SET 2: Dark Security CCTV Monitor Desk (Side-by-Side 23:26 Light Bag vs 23:27 Heavy Bag!) */
export function CctvRoomSet({replay=null,monitorY=1.38}) {
  const screenTex = useMemo(() => makeCctvScreenTex(), []);
  useEffect(() => () => screenTex.dispose(), [screenTex]);

  return (
    <group>
      {/* Dark tiled security room floor & acoustic wall */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[10, 8]} />
        <meshStandardMaterial color="#1C222C" roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.5, -1.6]}>
        <boxGeometry args={[10, 3.2, 0.2]} />
        <meshStandardMaterial color="#181F2B" />
      </mesh>
      {/* Heavy security desk */}
      <mesh position={[0, 0.72, -0.78]} castShadow receiveShadow>
        <boxGeometry args={[2.8, 0.08, 0.92]} />
        <meshStandardMaterial color="#3A2D26" />
      </mesh>
      {[-1.25, 1.25].map((x) => (
        <mesh key={x} position={[x, 0.36, -0.78]}>
          <boxGeometry args={[0.10, 0.72, 0.80]} />
          <meshStandardMaterial color="#23262E" />
        </mesh>
      ))}
      {/* HERO LARGE CCTV MONITOR BEZEL + LIVE COMPARISON SCREEN */}
      <group position={[0, monitorY, -1.02]}>
        <mesh castShadow>
          <boxGeometry args={[1.88, 1.14, 0.08]} />
          <meshStandardMaterial color="#151921" />
        </mesh>
        <mesh position={[0, 0, 0.045]}>
          <planeGeometry args={[1.76, 1.02]} />
          <meshBasicMaterial map={replay??screenTex} toneMapped={false} />
        </mesh>
        {/* Monitor stand */}
        <mesh position={[0, (.76-monitorY-.54)/2, -0.02]}>
          <boxGeometry args={[0.18, monitorY-1.29, 0.12]} />
          <meshStandardMaterial color="#232833" />
        </mesh>
      </group>
      {/* Keyboard + coffee mug */}
      <mesh position={[0, 0.78, -0.56]}>
        <boxGeometry args={[0.58, 0.03, 0.20]} />
        <meshStandardMaterial color="#202530" />
      </mesh>
      <mesh position={[0.68, 0.83, -0.58]}>
        <cylinderGeometry args={[0.055, 0.05, 0.13, 18]} />
        <meshStandardMaterial color="#E6E2D8" />
      </mesh>
    </group>
  );
}

/** SET 3: Shared 4th-Floor Night Balcony (401 <-> 402 Adjacent 3-Foot Divider Wall + City Skyline!) */
export function BalconySet() {
  const labels=useMemo(()=>['401','402'].map(n=>makeLabelTex('#152235','#ffe399',n,'',150)),[]);
  useEffect(()=>()=>labels.forEach(t=>t.dispose()),[labels]);
  return (
    <group>
      {/* Deep night sky + distant glowing city apartment blocks */}
      {[
        [-4.2, 2.2, -7.5, 1.6, 5.2],
        [-1.8, 2.6, -8.8, 1.9, 6.2],
        [1.2, 2.0, -8.2, 1.7, 4.8],
        [3.9, 2.8, -7.8, 1.8, 6.4],
      ].map(([x, y, z, w, h], i) => (
        <group key={i} position={[x, y, z]}>
          <mesh>
            <boxGeometry args={[w, h, 1.2]} />
            <meshStandardMaterial color="#162036" />
          </mesh>
          {range(4).map((r) =>
            [-0.36, 0.36].map((wx) => (
              <mesh key={`${r}-${wx}`} position={[wx, -1.2 + r * 0.95, 0.62]}>
                <planeGeometry args={[0.32, 0.28]} />
                <meshBasicMaterial color={(r + i) % 3 === 0 ? '#FFE18A' : '#263858'} toneMapped={false} />
              </mesh>
            )),
          )}
        </group>
      ))}

      {/* Balcony concrete slab & outer safety parapet */}
      <mesh position={[0, 0, 0]} receiveShadow>
        <boxGeometry args={[6.4, 0.14, 2.6]} />
        <meshStandardMaterial color="#6D727E" roughness={0.8} />
      </mesh>
      {/* Front iron safety railing along z = -1.2 */}
      <mesh position={[0, 0.98, -1.22]}>
        <boxGeometry args={[6.4, 0.06, 0.06]} />
        <meshStandardMaterial color="#232833" metalness={0.5} />
      </mesh>
      {range(17).map((i) => (
        <mesh key={i} position={[(i - 8) * 0.38, 0.50, -1.22]}>
          <cylinderGeometry args={[0.02, 0.02, 0.96, 8]} />
          <meshStandardMaterial color="#2A303D" />
        </mesh>
      ))}

      {/* SHORT 3-FOOT CONCRETE DIVIDER WALL BETWEEN FLAT 401 (LEFT) & FLAT 402 (RIGHT) — climbable ledge! */}
      <mesh position={[0, 0.56, -0.05]} castShadow receiveShadow>
        <boxGeometry args={[0.18, 0.98, 2.35]} />
        <meshStandardMaterial color="#B8B2A6" />
      </mesh>
      <mesh position={[0, 1.07, -0.05]}>
        <boxGeometry args={[0.24, 0.06, 2.40]} />
        <meshStandardMaterial color="#4A4E58" />
      </mesh>

      {/* Apartment exterior back wall w/ glowing sliding glass doors for 401 & 402 */}
      <mesh position={[0, 1.55, 1.25]}>
        <boxGeometry args={[6.4, 3.1, 0.22]} />
        <meshStandardMaterial color="#D4C9B8" />
      </mesh>
      {[-1.55, 1.55].map((x, idx) => (
        <group key={idx} position={[x, 1.15, 1.12]}>
          <mesh rotation={[0,Math.PI,0]} position={[idx===0?.55:-.55,.90,-.067]}>
            <planeGeometry args={[.52,.26]}/><meshBasicMaterial map={labels[idx]} toneMapped={false}/>
          </mesh>
          {[-.67,0,.67].map(t=><mesh key={t} position={[t,-.01,-.058]}><boxGeometry args={[.027,1.98,.012]}/><meshStandardMaterial color="#314056"/></mesh>)}
          <mesh>
            <boxGeometry args={[1.65, 2.15, 0.08]} />
            <meshStandardMaterial color="#232833" />
          </mesh>
          <mesh rotation={[0,Math.PI,0]} position={[0, 0, -0.05]}>
            <planeGeometry args={[1.48, 1.98]} />
            <meshBasicMaterial color={idx === 0 ? '#405f87' : '#ffd28c'} toneMapped={false} />
          </mesh>
        </group>
      ))}

      <mesh position={[0,2.45,1.055]}><boxGeometry args={[6.4,.12,.28]}/><meshStandardMaterial color="#384358"/></mesh>
      {[-1.55,1.55].map((x,i)=><group key={i} position={[x,2.36,.97]}>
        <pointLight intensity={.46} distance={2.2} color={i?'#ffca72':'#98c4ff'} position={[0,-.06,-.22]}/>
        <mesh><boxGeometry args={[.44,.041,.08]}/><meshBasicMaterial color="#ffe4a1"/></mesh>
      </group>)}
      {/* Outdoor AC Compressor Unit on Flat 401 wall */}
      <mesh position={[-2.55, 0.55, 0.85]} castShadow>
        <boxGeometry args={[0.72, 0.54, 0.32]} />
        <meshStandardMaterial color="#DCE0E6" />
      </mesh>
    </group>
  );
}

/** SET 4: Flat 401 Modern Living Room + Giant Hero Live Phone Call Display */
export function LivingRoomSet({showPhoneHero = true,phonePosition=[.62,1.12,.48]}) {
  const phoneTex = useMemo(() => makePhoneCallTex(), []);
  useEffect(() => () => phoneTex.dispose(), [phoneTex]);

  return (
    <group>
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[10, 8]} />
        <meshStandardMaterial color="#C8B69E" roughness={0.65} />
      </mesh>
      <mesh position={[0, 1.5, -1.75]} receiveShadow>
        <boxGeometry args={[10, 3.2, 0.2]} />
        <meshStandardMaterial color="#344254" />
      </mesh>
      {/* Modern sofa */}
      <group position={[-0.45, 0, -1.05]}>
        <mesh position={[0, 0.28, 0]} castShadow>
          <boxGeometry args={[2.1, 0.42, 0.82]} />
          <meshStandardMaterial color="#C9A87C" />
        </mesh>
        {/* Upholstery inset by 4mm on every seam so ZERO coplanar faces exist anywhere on the sofa! */}
        <mesh position={[0, 0.704, -0.32]} castShadow>
          <boxGeometry args={[2.092, 0.42, 0.214]} />
          <meshStandardMaterial color="#B89468" />
        </mesh>
        {[-0.958, 0.958].map((x) => (
          <mesh key={x} position={[x, 0.590, 0.102]} castShadow>
            <boxGeometry args={[0.174, 0.192, 0.608]} />
            <meshStandardMaterial color="#B89468" />
          </mesh>
        ))}
      </group>
      {/* Coffee table */}
      <mesh position={[-0.45, 0.40, 0.08]} castShadow receiveShadow>
        <boxGeometry args={[1.18, 0.07, 0.62]} />
        <meshStandardMaterial color="#5A3624" />
      </mesh>
      {[-0.5, 0.5].map((x) =>
        [-0.24, 0.24].map((z) => (
          <mesh key={`${x}-${z}`} position={[-0.45 + x, 0.20, 0.08 + z]}>
            <cylinderGeometry args={[0.025, 0.025, 0.40, 10]} />
            <meshStandardMaterial color="#23262E" />
          </mesh>
        )),
      )}
      <pointLight position={[-1.78,1.67,-.88]} color="#ffbd67" intensity={2.8} distance={3.2}/>
      {/* Warm modern standing floor lamp */}
      <group position={[-1.95, 0, -1.15]}>
        <mesh position={[0, 0.85, 0]}>
          <cylinderGeometry args={[0.025, 0.03, 1.70, 12]} />
          <meshStandardMaterial color="#23262E" />
        </mesh>
        <mesh position={[0, 1.75, 0]}>
          <cylinderGeometry args={[0.16, 0.26, 0.34, 20]} />
          <meshBasicMaterial color="#FFE6A8" toneMapped={false} />
        </mesh>
      </group>
      {/* Hero Close-Up Smartphone Screen floating cleanly in right foreground for the Mic-Drop Call Reveal */}
      {showPhoneHero && (
        <group position={phonePosition} rotation={[0, -0.22, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.50, 0.88, 0.045]} />
            <meshStandardMaterial color="#12161E" />
          </mesh>
          <mesh position={[0, 0, 0.026]}>
            <planeGeometry args={[0.44, 0.78]} />
            <meshBasicMaterial map={phoneTex} toneMapped={false} />
          </mesh>
        </group>
      )}
    </group>
  );
}
