// @ts-nocheck
/**
 * Dan Saunders ("The Midnight ATM Bug") — Three.js Hero 3D Assets & Hand Props (DanSaundersAssets.tsx)
 * Built in True-Ricks Mode A/B aesthetic (plum #2D1E28 outlines, rich Canvas2D screens/signs,
 * saturated glint-gold + tight bloom emitters, zero washed-out cream!).
 */
import * as THREE from 'three';
import React, {useMemo} from 'react';
import {RicksInked, ricksToonMat, PLUM_HEX, PLUM_BASIC} from './RicksThreeKit';

const _tCache = {};
const cTex = (k, w, h, fn) => {
  if (_tCache[k]) return _tCache[k];
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  fn(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true;
  return (_tCache[k] = t);
};

// Reusable Box with plum outline
const OBox = ({size, color, outline = 0.012, mat, ...p}) => {
  const g = useMemo(() => new THREE.BoxGeometry(...size), [size.join()]);
  const m = useMemo(() => mat || ricksToonMat(color), [color, mat]);
  return <RicksInked geo={g} mat={m} outline={outline} {...p} />;
};

const OCyl = ({args, color, outline = 0.010, mat, ...p}) => {
  const g = useMemo(() => new THREE.CylinderGeometry(...args), [args.join()]);
  const m = useMemo(() => mat || ricksToonMat(color), [color, mat]);
  return <RicksInked geo={g} mat={m} outline={outline} {...p} />;
};

// ------------------------------------------------------------------ A. Small Hand-Held Character Props
export const CocktailShakerProp = () => (
  <group position={[0, 0.06, 0.02]}>
    <OCyl args={[0.032, 0.044, 0.17, 20]} color="#DCE2EC" outline={0.006} />
    <OCyl args={[0.020, 0.032, 0.045, 20]} color="#BCC6D4" outline={0.005} position={[0, 0.105, 0]} />
    <OCyl args={[0.022, 0.022, 0.026, 18]} color="#E6B230" outline={0.005} position={[0, 0.138, 0]} />
  </group>
);

export const GoldCardProp = () => (
  <group position={[0, 0.02, 0.04]} rotation={[0.2, 0.15, -0.1]}>
    <OBox size={[0.16, 0.10, 0.012]} color="#E6B230" outline={0.006} />
    <mesh position={[-0.04, 0.01, 0.008]}><boxGeometry args={[0.036, 0.026, 0.004]} /><meshBasicMaterial color="#FFF3B8" /></mesh>
  </group>
);

export const CashStackProp = ({count = 1}) => (
  <group>
    {Array.from({length: count}).map((_, i) => (
      <group key={i} position={[0, i * 0.042, 0]} rotation={[0, (i % 2 ? 0.12 : -0.08), 0]}>
        <OBox size={[0.16, 0.038, 0.078]} color="#5EA85C" outline={0.006} />
        <mesh position={[0, 0, 0]}><boxGeometry args={[0.036, 0.041, 0.081]} /><meshBasicMaterial color="#F2DF98" /></mesh>
      </group>
    ))}
  </group>
);

export const BeerPintProp = () => (
  <group position={[0, 0.05, 0.02]}>
    <OCyl args={[0.046, 0.036, 0.14, 20]} color="#E89A24" outline={0.006} />
    <OCyl args={[0.048, 0.048, 0.034, 20]} color="#FCF8EE" outline={0.005} position={[0, 0.082, 0]} />
  </group>
);

export const AuditFolderProp = () => {
  const lbl = useMemo(() => cTex('audit_lbl', 256, 128, (c, W, H) => {
    c.fillStyle = '#FCF6E8'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#2D1E28'; c.lineWidth = 8; c.strokeRect(4, 4, W - 8, H - 8);
    c.fillStyle = '#B82020'; c.font = 'bold 48px Arial'; c.textAlign = 'center';
    c.fillText('AUDIT', W / 2, 74);
    c.fillStyle = '#2D1E28'; c.fillRect(42, 92, W - 84, 10);
  }), []);
  return (
    <group position={[0, 0.06, 0.03]} rotation={[0.15, 0, 0]}>
      <OBox size={[0.20, 0.26, 0.028]} color="#C8342E" outline={0.007} />
      <mesh position={[0, 0.02, 0.016]}><planeGeometry args={[0.15, 0.08]} /><meshBasicMaterial map={lbl} /></mesh>
    </group>
  );
};

export const NewsMicProp = () => (
  <group position={[0, 0.09, 0.03]} rotation={[0.35, 0, 0]}>
    <OCyl args={[0.014, 0.014, 0.22, 16]} color="#22202A" outline={0.005} />
    <OBox size={[0.068, 0.062, 0.068]} color="#D62839" outline={0.006} position={[0, 0.06, 0]} />
    <mesh position={[0, 0.13, 0]}><sphereGeometry args={[0.034, 18, 14]} /><meshBasicMaterial color="#2D1E28" /></mesh>
  </group>
);

export const NotepadProp = () => {
  const pg = useMemo(() => cTex('notes_pg', 192, 256, (c, W, H) => {
    c.fillStyle = '#FDF8EB'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#384664';
    for (let y = 44; y < H - 24; y += 30) c.fillRect(20, y, W - 40 - (y % 60 === 14 ? 36 : 0), 7);
    c.fillStyle = '#C8342E'; c.fillRect(20, 18, 72, 12);
  }), []);
  return (
    <group position={[0, 0.06, 0.03]} rotation={[0.25, 0, 0]}>
      <OBox size={[0.18, 0.24, 0.018]} color="#8C5628" outline={0.006} />
      <OBox size={[0.07, 0.026, 0.024]} color="#B8C4D4" outline={0.004} position={[0, 0.115, 0.008]} />
      <mesh position={[0, -0.005, 0.012]}><planeGeometry args={[0.15, 0.195]} /><meshBasicMaterial map={pg} /></mesh>
    </group>
  );
};

export const HandcuffsProp = () => (
  <group position={[0, -0.02, 0.04]}>
    {[-0.066, 0.066].map((x, i) => (
      <mesh key={i} position={[x, 0, 0]}><torusGeometry args={[0.044, 0.011, 12, 24]} /><meshStandardMaterial color="#D8E2F0" metalness={0.45} roughness={0.28} /></mesh>
    ))}
    {/* Center connecting chain bar */}
    <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.009, 0.009, 0.048, 10]} />
      <meshStandardMaterial color="#C0CCE0" metalness={0.5} roughness={0.3} />
    </mesh>
  </group>
);

// ------------------------------------------------------------------ B. HERO 3D ASSET 1: The 1:00 AM Glitching ATM Machine
export const GlitchATM = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => {
  const screenTex = useMemo(() => cTex('atm_glitch_scr', 512, 384, (c, W, H) => {
    c.fillStyle = '#081F2E'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#38F2B0'; c.lineWidth = 8; c.strokeRect(10, 10, W - 20, H - 20);
    // Top bar
    c.fillStyle = '#E8263C'; c.fillRect(22, 22, W - 44, 54);
    c.fillStyle = '#FFFFFF'; c.font = 'bold 30px Arial'; c.textAlign = 'center';
    c.fillText('01:02 AM  ·  OFFLINE SYNC', W / 2, 58);
    // Main balance glitch readout
    c.fillStyle = '#52FF9E'; c.font = 'bold 64px monospace';
    c.fillText('+$200,000', W / 2, 168);
    c.fillStyle = '#FFE45E'; c.font = 'bold 34px monospace';
    c.fillText('DEDUCTED: $0.00', W / 2, 234);
    // Glitch bars
    c.fillStyle = 'rgba(255,60,120,0.45)'; c.fillRect(36, 272, 260, 14);
    c.fillStyle = 'rgba(60,240,255,0.45)'; c.fillRect(190, 298, 280, 12);
    c.fillStyle = '#B8F8E0'; c.font = 'bold 26px Arial';
    c.fillText('[ TRANSFER APPROVED ]', W / 2, 348);
  }), []);

  const headerTex = useMemo(() => cTex('atm_hdr', 512, 128, (c, W, H) => {
    c.fillStyle = '#12388A'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#FFD447'; c.font = 'bold 68px Arial'; c.textAlign = 'center';
    c.fillText('ATM  24/7', W / 2, 88);
  }), []);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Main kiosk cabinet */}
      <OBox size={[0.92, 1.88, 0.72]} color="#2F405C" outline={0.016} position={[0, 0.94, 0]} />
      {/* Illuminated top marquee */}
      <OBox size={[0.88, 0.24, 0.76]} color="#163E96" outline={0.012} position={[0, 1.86, 0.02]} />
      <mesh position={[0, 1.86, 0.405]}>
        <planeGeometry args={[0.78, 0.19]} />
        <meshBasicMaterial map={headerTex} toneMapped={false} />
      </mesh>
      {/* Screen hood + glowing cyan glitch monitor */}
      <OBox size={[0.78, 0.56, 0.14]} color="#1B2536" outline={0.010} position={[0, 1.36, 0.34]} />
      <mesh position={[0, 1.36, 0.415]}>
        <planeGeometry args={[0.64, 0.46]} />
        <meshBasicMaterial map={screenTex} toneMapped={false} />
      </mesh>
      {/* Sloped keypad console */}
      <OBox size={[0.78, 0.12, 0.36]} color="#4B5B73" outline={0.010} position={[0, 0.98, 0.44]} rotation={[0.25, 0, 0]} />
      {/* Flashing green card slot */}
      <OBox size={[0.16, 0.05, 0.04]} color="#141820" outline={0.005} position={[0.24, 1.06, 0.56]} />
      <mesh position={[0.24, 1.06, 0.585]}><boxGeometry args={[0.12, 0.016, 0.01]} /><meshBasicMaterial color="#38FF8C" toneMapped={false} /></mesh>
      {/* Glowing cash dispenser spitting green cash fan! */}
      <OBox size={[0.48, 0.10, 0.06]} color="#141820" outline={0.008} position={[-0.08, 0.78, 0.36]} />
      {[-0.10, 0, 0.10].map((dx, i) => (
        <group key={i} position={[-0.08 + dx * 0.4, 0.78 - i * 0.012, 0.44]} rotation={[0.22, dx * 1.4, 0]}>
          <OBox size={[0.16, 0.014, 0.22]} color="#56BA62" outline={0.004} />
        </group>
      ))}
      {/* Hanging receipt */}
      <mesh position={[0.24, 0.75, 0.38]} rotation={[-0.18, 0, 0]}>
        <planeGeometry args={[0.09, 0.20]} />
        <meshBasicMaterial color="#FFFDF5" side={THREE.DoubleSide} />
      </mesh>
      {/* Subtle cyan screen bounce light */}
      <pointLight position={[0, 1.36, 0.75]} color="#42F5C8" intensity={1.8} distance={3.0} />
    </group>
  );
};

// ------------------------------------------------------------------ C. HERO 3D ASSET 2: Midnight Banking Server Glitch Cutaway
export const ServerRackGlitch = ({position = [0, 0, 0], scale = 1}) => {
  const lblA = useMemo(() => cTex('srv_a', 256, 80, (c, W, H) => {
    c.fillStyle = '#141B2D'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#FF6BF0'; c.font = 'bold 26px Arial'; c.textAlign = 'center'; c.fillText('CREDIT SERVER', W / 2, 50);
  }), []);
  const lblB = useMemo(() => cTex('srv_b', 256, 80, (c, W, H) => {
    c.fillStyle = '#141B2D'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#FFE44D'; c.font = 'bold 26px Arial'; c.textAlign = 'center'; c.fillText('SAVINGS VAULT', W / 2, 50);
  }), []);

  return (
    <group position={position} scale={scale}>
      {[[-0.62, lblA, '#C44DFF'], [0.62, lblB, '#FFD93D']].map(([x, tx, led], i) => (
        <group key={i} position={[x, 0, 0]}>
          <OBox size={[0.58, 1.56, 0.46]} color="#1D2436" outline={0.014} position={[0, 0.78, 0]} />
          <mesh position={[0, 1.42, 0.236]}><planeGeometry args={[0.50, 0.14]} /><meshBasicMaterial map={tx} toneMapped={false} /></mesh>
          {[0.32, 0.56, 0.80, 1.04, 1.24].map((y, j) => (
            <group key={j} position={[0, y, 0.236]}>
              <mesh><boxGeometry args={[0.46, 0.12, 0.02]} /><meshBasicMaterial color="#101522" /></mesh>
              <mesh position={[-0.16, 0, 0.015]}><sphereGeometry args={[0.020, 10, 8]} /><meshBasicMaterial color={j === 2 ? '#FF384C' : led} toneMapped={false} /></mesh>
              <mesh position={[-0.08, 0, 0.015]}><sphereGeometry args={[0.020, 10, 8]} /><meshBasicMaterial color="#38FF9C" toneMapped={false} /></mesh>
            </group>
          ))}
        </group>
      ))}
      {/* Glowing Neon Thermal Transfer Pipe pulsing purple -> yellow (OFFLINE GLITCH!) */}
      <mesh position={[0, 0.95, 0.05]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.048, 0.048, 0.72, 20]} />
        <meshBasicMaterial color="#FFE047" toneMapped={false} />
      </mesh>
      {/* Floating glowing glitch energy ring at midpoint */}
      <mesh position={[0, 0.95, 0.05]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.14, 0.022, 12, 24]} />
        <meshBasicMaterial color="#D946FF" toneMapped={false} />
      </mesh>
      <pointLight position={[0, 0.95, 0.45]} color="#FFD447" intensity={2.2} distance={3.2} />
    </group>
  );
};

// ------------------------------------------------------------------ D. HERO 3D ASSET 3: Chartered Private Jet (VIP Act 2!)
export const PrivateJet = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => {
  const noseGeo = useMemo(() => { const g = new THREE.SphereGeometry(0.28, 28, 18); g.scale(1.0, 0.95, 2.1); return g; }, []);
  const fuseGeo = useMemo(() => { const g = new THREE.CylinderGeometry(0.28, 0.24, 1.55, 28); g.rotateX(Math.PI / 2); return g; }, []);
  const whiteM = useMemo(() => ricksToonMat('#F8F4EC', {shadowLo: 0.84}), []);
  const stripeM = useMemo(() => ricksToonMat('#C82230'), []);
  const goldM = useMemo(() => ricksToonMat('#E6B230'), []);
  const engM = useMemo(() => ricksToonMat('#3B465E'), []);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Sleek fuselage + nose */}
      <RicksInked geo={fuseGeo} mat={whiteM} outline={0.015} position={[0, 0.48, 0]} />
      <RicksInked geo={noseGeo} mat={whiteM} outline={0.015} position={[0, 0.48, 0.74]} />
      {/* Gold & crimson VIP cheatline stripes */}
      <OBox size={[0.58, 0.06, 1.48]} mat={stripeM} outline={0} position={[0, 0.45, 0]} />
      <OBox size={[0.585, 0.025, 1.48]} mat={goldM} outline={0} position={[0, 0.40, 0]} />
      {/* Swept main wings */}
      {[-1, 1].map((sx) => (
        <OBox key={sx} size={[1.15, 0.045, 0.42]} mat={whiteM} outline={0.012} position={[sx * 0.68, 0.36, -0.05]} rotation={[0, -sx * 0.36, -sx * 0.06]} />
      ))}
      {/* T-Tail vertical & horizontal stabilizers */}
      <OBox size={[0.05, 0.62, 0.42]} mat={stripeM} outline={0.012} position={[0, 0.84, -0.78]} rotation={[-0.28, 0, 0]} />
      <OBox size={[0.82, 0.04, 0.26]} mat={whiteM} outline={0.010} position={[0, 1.12, -0.88]} />
      {/* Twin rear turbofan engines */}
      {[-1, 1].map((sx) => (
        <OCyl key={sx} args={[0.10, 0.11, 0.48, 20]} mat={engM} outline={0.010} position={[sx * 0.36, 0.56, -0.58]} rotation={[Math.PI / 2, 0, 0]} />
      ))}
      {/* Glowing warm golden cabin windows */}
      {[-0.35, -0.10, 0.15, 0.40].map((z, i) => (
        <React.Fragment key={i}>
          <mesh position={[0.282, 0.54, z]} rotation={[0, Math.PI / 2, 0]}><circleGeometry args={[0.055, 16]} /><meshBasicMaterial color="#FFE680" toneMapped={false} /></mesh>
          <mesh position={[-0.282, 0.54, z]} rotation={[0, -Math.PI / 2, 0]}><circleGeometry args={[0.055, 16]} /><meshBasicMaterial color="#FFE680" toneMapped={false} /></mesh>
        </React.Fragment>
      ))}
      {/* Cockpit windshield */}
      <mesh position={[0, 0.57, 0.96]} rotation={[0.35, 0, 0]}><boxGeometry args={[0.32, 0.14, 0.16]} /><meshBasicMaterial color="#182B4D" /></mesh>
      {/* Landing gear wheels */}
      {[[0, 0.10, 0.65], [-0.36, 0.10, -0.10], [0.36, 0.10, -0.10]].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.08, 0.08, 0.06, 16]} /><meshBasicMaterial color={PLUM_HEX} /></mesh>
      ))}
    </group>
  );
};

// ------------------------------------------------------------------ E. HERO 3D ASSET 4: Wangaratta Pub Bar Counter (Mode A Warm Wood!)
export const PubBarCounter = ({position = [0, 0, 0], scale = 1}) => {
  const neonTex = useMemo(() => cTex('pub_neon', 256, 112, (c, W, H) => {
    c.fillStyle = '#181018'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#FF5A36'; c.lineWidth = 8; c.strokeRect(8, 8, W - 16, H - 16);
    c.fillStyle = '#FFD24D'; c.font = 'bold 54px Arial'; c.textAlign = 'center'; c.fillText('PUB BAR', W / 2, 74);
  }), []);

  return (
    <group position={position} scale={scale}>
      {/* Rich wood bar base + glossy bar top */}
      <OBox size={[1.75, 0.92, 0.64]} color="#6E3B1E" outline={0.014} position={[0, 0.46, 0]} />
      <OBox size={[1.86, 0.09, 0.76]} color="#9A582C" outline={0.012} position={[0, 0.95, 0]} />
      {/* Brass foot rail */}
      <OCyl args={[0.022, 0.022, 1.72, 16]} color="#E6B230" outline={0.005} position={[0, 0.14, 0.38]} rotation={[0, 0, Math.PI / 2]} />
      {/* Glowing Neon BAR sign */}
      <OBox size={[0.66, 0.28, 0.06]} color="#221822" outline={0.008} position={[0, 1.56, -0.25]} />
      <mesh position={[0, 1.56, -0.215]}><planeGeometry args={[0.60, 0.23]} /><meshBasicMaterial map={neonTex} toneMapped={false} /></mesh>
      {/* Brass beer tap + bottles + cocktail shaker on bar */}
      <OCyl args={[0.045, 0.055, 0.34, 18]} color="#E6B230" outline={0.007} position={[-0.48, 1.16, 0.04]} />
      <OCyl args={[0.038, 0.038, 0.24, 16]} color="#2E8A44" outline={0.006} position={[0.35, 1.12, -0.06]} />
      <OCyl args={[0.036, 0.036, 0.22, 16]} color="#C86420" outline={0.006} position={[0.48, 1.11, -0.02]} />
      <group position={[0.06, 1.02, 0.08]} scale={1.15}><CocktailShakerProp /></group>
      <group position={[-0.22, 1.02, 0.12]} scale={1.15}><BeerPintProp /></group>
    </group>
  );
};

// ------------------------------------------------------------------ F. HERO 3D ASSET 5: Luxury Wealth Pack (Cash Pyramid + Glint Gold Bars + Champagne)
export const LuxuryWealthPack = ({position = [0, 0, 0], scale = 1}) => {
  const goldM = useMemo(() => new THREE.MeshBasicMaterial({color: '#FFB822', toneMapped: false}), []);
  return (
    <group position={position} scale={scale}>
      {/* Velvet display plinth */}
      <OBox size={[1.45, 0.14, 0.88]} color="#5C1828" outline={0.012} position={[0, 0.07, 0]} />
      {/* Cash stacks pyramid */}
      <group position={[-0.36, 0.18, 0.06]} scale={1.45}><CashStackProp count={5} /></group>
      <group position={[-0.10, 0.18, -0.06]} scale={1.45}><CashStackProp count={3} /></group>
      {/* Glowing Gold Bars + Giant VIP Gold Card */}
      {[[-0.08, 0.18, 0.22], [0.20, 0.18, 0.22], [0.06, 0.26, 0.22]].map(([x, y, z], i) => (
        <OBox key={i} size={[0.24, 0.08, 0.12]} mat={goldM} outline={0.008} position={[x, y, z]} rotation={[0, 0.15, 0]} />
      ))}
      <group position={[0.42, 0.32, 0.16]} scale={1.8} rotation={[-0.25, -0.25, 0]}><GoldCardProp /></group>
      {/* Champagne Ice Bucket + Golden Bottle */}
      <OCyl args={[0.14, 0.10, 0.26, 22]} color="#D6DEE8" outline={0.009} position={[0.42, 0.27, -0.14]} />
      <OCyl args={[0.045, 0.055, 0.36, 18]} color="#1E5C32" outline={0.008} position={[0.44, 0.44, -0.14]} rotation={[0, 0, -0.22]} />
      <OCyl args={[0.022, 0.026, 0.09, 14]} color="#E6B230" outline={0.005} position={[0.48, 0.62, -0.14]} rotation={[0, 0, -0.22]} />
      <pointLight position={[0.1, 0.6, 0.5]} color="#FFCB52" intensity={1.8} distance={2.8} />
    </group>
  );
};

// ------------------------------------------------------------------ G. HERO 3D ASSET 6: 01:00 AM Glitch Clock + TV Studio Camera + Handcuffs
export const MidnightMotifPack = ({position = [0, 0, 0], scale = 1}) => {
  const clkTex = useMemo(() => cTex('clk_1am', 512, 200, (c, W, H) => {
    c.fillStyle = '#0D0C12'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#FF2A3C'; c.lineWidth = 10; c.strokeRect(10, 10, W - 20, H - 20);
    c.fillStyle = '#FF3044'; c.font = 'bold 116px monospace'; c.textAlign = 'center';
    c.fillText('01:00', W / 2, 134);
    c.fillStyle = '#FF8A94'; c.font = 'bold 28px Arial'; c.fillText('AM  ·  GLITCH WINDOW OPEN', W / 2, 178);
  }), []);

  return (
    <group position={position} scale={scale}>
      {/* Glowing Red 01:00 AM Digital LED Clock */}
      <OBox size={[0.88, 0.38, 0.24]} color="#1B1A24" outline={0.012} position={[-0.24, 0.88, 0]} />
      <mesh position={[-0.24, 0.88, 0.125]}><planeGeometry args={[0.80, 0.31]} /><meshBasicMaterial map={clkTex} toneMapped={false} /></mesh>
      {/* TV News Camera for Act 3 Viral Interview */}
      <group position={[0.46, 0.56, 0.08]} rotation={[0, -0.35, 0]}>
        <OBox size={[0.44, 0.26, 0.24]} color="#4B5B78" outline={0.011} />
        <OBox size={[0.16, 0.06, 0.06]} color="#D62839" outline={0.005} position={[0, 0.16, 0]} />
        <OCyl args={[0.090, 0.068, 0.22, 20]} color="#7F90AE" outline={0.009} position={[-0.28, 0, 0]} rotation={[0, 0, Math.PI / 2]} />
        <mesh position={[-0.396, 0, 0]} rotation={[0, -Math.PI / 2, 0]}><circleGeometry args={[0.072, 18]} /><meshBasicMaterial color="#42C8FF" toneMapped={false} /></mesh>
        <mesh position={[0.14, 0.17, 0.08]}><sphereGeometry args={[0.028, 12, 10]} /><meshBasicMaterial color="#FF2A3C" toneMapped={false} /></mesh>
        {/* Tripod legs */}
        {[-0.24, 0, 0.24].map((dz, i) => (
          <OCyl key={i} args={[0.020, 0.020, 0.62, 10]} color="#687894" outline={0.004} position={[i === 1 ? -0.14 : 0.10, -0.36, dz * 0.6]} rotation={[dz * 0.8, 0, i === 1 ? -0.25 : 0.2]} />
        ))}
      </group>
      {/* Outlined Handcuffs + News Mic resting in front */}
      <group position={[-0.30, 0.22, 0.28]} scale={2.1} rotation={[Math.PI / 2, 0, 0.2]}><HandcuffsProp /></group>
      <group position={[0.08, 0.28, 0.28]} scale={1.45} rotation={[0, 0, -0.45]}><NewsMicProp /></group>
      <pointLight position={[0.25, 0.85, 0.85]} color="#8FB8FF" intensity={1.4} distance={3.2} />
      <pointLight position={[-0.24, 0.88, 0.55]} color="#FF3044" intensity={1.8} distance={2.6} />
    </group>
  );
};
