// @ts-nocheck
/**
 * Dan Saunders ("The Midnight ATM Bug") — 6 Complete 3D Rick's-Style Background Sets (DanSaundersSets.tsx)
 * Built strictly following `.agents/skills/ricks-sets-and-3d-vfx/`:
 *   1. WangarattaPubSet        (Act 1 · Mode A Warm Amber Tavern Diorama + Cobalt Night Window)
 *   2. MidnightAtmAlleySet     (Act 1 Twist · Mode B Electric Royal Cobalt Night + Hot Amber Sconce + Cyan ATM)
 *   3. ServerVaultCutawaySet   (Act 1-2 Tech Explainer · Mode B Indigo-Teal Data Vault + Thermal Heat-Shift VFX)
 *   4. PrivateJetTarmacSet     (Act 2 Luxury Spree · Mode A Cerulean-Apricot Tropical Sunset Tarmac + VIP Jet)
 *   5. LuxuryPenthouseLoungeSet(Act 2-3 Peak/Paranoia · Mode A/B Gilded Walnut & Crimson Suite + Midnight City Skyline)
 *   6. TherapySunbeamSet       (Act 3-4 Guilt & TV Confession · Mode B Mint Cinderblock Office + Golden Sunbeam Wedge)
 *
 * Every set stacks 3 depth planes (Foreground Anchor + Hero Stage + Rich Textured Architecture)
 * and accepts `showCast = true` so characters can be previewed in-set or toggled off for clean backplates.
 */
import * as THREE from 'three';
import React, {useMemo} from 'react';
import {RicksPerson, DAN_CAST, RicksInked, ricksToonMat, setRicksLight, PLUM_HEX} from './RicksThreeKit';
import {
  GlitchATM, PrivateJet, CocktailShakerProp, BeerPintProp,
  CashStackProp, GoldCardProp, AuditFolderProp, NewsMicProp, NotepadProp, HandcuffsProp,
} from './DanSaundersAssets';
import {
  makeBrickTex, makeCinderblockTex, makeWoodPlankTex, makeTileFloorTex, makeSkyTex,
  SunbeamWedge, LampLightCone, DustMotes, StarSparkle, GlintGoldBar,
  ThermalPipeVFX, WallClock3D, WallSconce3D, ImpactBurstLines, NeonSign3D,
} from './RicksSetVFX';

// Helper: Mode-B plum-outlined box & cylinder
const MBox = ({size, color, outline = 0.012, mat, ...p}) => {
  const g = useMemo(() => new THREE.BoxGeometry(...size), [size.join()]);
  const m = useMemo(() => mat || ricksToonMat(color), [color, mat]);
  return <RicksInked geo={g} mat={m} outline={outline} {...p} />;
};
const MCyl = ({args, color, outline = 0.010, mat, ...p}) => {
  const g = useMemo(() => new THREE.CylinderGeometry(...args), [args.join()]);
  const m = useMemo(() => mat || ricksToonMat(color), [color, mat]);
  return <RicksInked geo={g} mat={m} outline={outline} {...p} />;
};

// ======================================================================================
// SET 1: WANGARATTA PUB BAR (Act 1 · Mode A Warm Amber Timber & Brick + Cobalt Window)
// ======================================================================================
export const WangarattaPubSet = ({showCast = true}) => {
  setRicksLight({dir: [-0.45, 0.72, 0.55], key: '#FFC982', keyI: 1.08, amb: '#4D78D8', ambI: 0.42});
  const brick = useMemo(() => makeBrickTex('#A44A2B', '#4B2316', [4.5, 2.5], 22), []);
  const wood = useMemo(() => makeWoodPlankTex('#8F4D22', '#3B1C0B', [3, 2], 7), []);
  const floor = useMemo(() => makeWoodPlankTex('#6E3A1A', '#2B1307', [5, 5], 8), []);
  const bottleColors = ['#29B864', '#F08C1C', '#E0343C', '#38A6E8', '#F2C632', '#9C42D6', '#2CC474', '#E66A18'];

  const chalkTex = useMemo(() => {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 320;
    const c = cv.getContext('2d');
    c.fillStyle = '#1E2C24'; c.fillRect(0, 0, 256, 320);
    c.strokeStyle = '#9E6630'; c.lineWidth = 14; c.strokeRect(7, 7, 242, 306);
    c.fillStyle = '#FFE488'; c.font = 'bold 30px Georgia'; c.textAlign = 'center';
    c.fillText('TONIGHT', 128, 62);
    c.fillStyle = '#FFFFFF'; c.font = 'bold 24px Arial';
    c.fillText('PINTS · $6', 128, 122);
    c.fillText('LAST CALL', 128, 178);
    c.fillStyle = '#FF7E66'; c.font = 'bold 34px monospace';
    c.fillText('1:00 AM', 128, 232);
    c.fillStyle = '#B8E8CC'; c.font = '20px Arial';
    c.fillText('CASH ONLY', 128, 282);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, []);

  return (
    <group>
      {/* Dual-Tone Tavern Lighting: blazing amber pub pendants vs cool cobalt window bounce */}
      <ambientLight intensity={0.42} color="#6888D8" />
      <hemisphereLight args={['#FFD699', '#382218', 0.65]} />
      <directionalLight position={[-3.2, 4.8, 3.6]} intensity={1.75} color="#FFD28A" castShadow shadow-mapSize={[1024, 1024]} />
      <pointLight position={[2.6, 2.4, -1.6]} color="#3A7BFF" intensity={3.2} distance={6.5} />

      {/* Floor (Mode A tactile timber planks — NO outline on floor/walls!) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 9]} />
        <meshStandardMaterial map={floor.map} bumpMap={floor.bumpMap} bumpScale={0.03} roughness={0.58} metalness={0.08} />
      </mesh>
      {/* Back Warm Terracotta Brick Wall + Lower Oak Wainscoting */}
      <mesh position={[0, 2.4, -2.5]} receiveShadow>
        <planeGeometry args={[12, 5.2]} />
        <meshStandardMaterial map={brick.map} bumpMap={brick.bumpMap} bumpScale={0.05} roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.68, -2.44]} receiveShadow>
        <boxGeometry args={[12, 1.36, 0.12]} />
        <meshStandardMaterial map={wood.map} bumpMap={wood.bumpMap} bumpScale={0.03} roughness={0.68} />
      </mesh>
      {/* Side brick wall left for rich corner enclosure */}
      <mesh position={[-4.2, 2.4, 0.5]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[7, 5.2]} />
        <meshStandardMaterial map={brick.map} bumpMap={brick.bumpMap} bumpScale={0.05} roughness={0.85} />
      </mesh>

      {/* Recessed Cobalt Night Window on right wall (warm-vs-cool contrast!) */}
      <group position={[2.75, 2.25, -2.42]}>
        <mesh><boxGeometry args={[1.68, 1.88, 0.12]} /><meshStandardMaterial color="#4A2410" roughness={0.7} /></mesh>
        <mesh position={[0, 0, 0.068]}><planeGeometry args={[1.44, 1.64]} /><meshBasicMaterial color="#1D48B8" /></mesh>
        {/* Glowing moon + distant town lights + stars through pub window */}
        <mesh position={[0.32, 0.44, 0.075]}><circleGeometry args={[0.17, 20]} /><meshBasicMaterial color="#E6F2FF" toneMapped={false} /></mesh>
        {[-0.45, -0.15, 0.18, 0.48].map((wx, i) => (
          <mesh key={i} position={[wx, -0.52, 0.075]}><boxGeometry args={[0.20, 0.36 + (i % 2) * 0.22, 0.01]} /><meshBasicMaterial color="#0D1F58" /></mesh>
        ))}
        {/* Mullion bars sitting cleanly in front of glass */}
        <mesh position={[0, 0, 0.092]}><boxGeometry args={[1.52, 0.07, 0.04]} /><meshStandardMaterial color="#3B1B0C" /></mesh>
        <mesh position={[0, 0, 0.092]}><boxGeometry args={[0.07, 1.72, 0.04]} /><meshStandardMaterial color="#3B1B0C" /></mesh>
      </group>

      {/* Back Bar Liquor Cabinet + Glowing Backlit Bottle Shelves */}
      <group position={[-0.65, 0, -2.18]}>
        <mesh position={[0, 1.85, -0.10]} castShadow receiveShadow>
          <boxGeometry args={[3.45, 2.1, 0.32]} />
          <meshStandardMaterial map={wood.map} roughness={0.55} />
        </mesh>
        {/* Warm mirror/amber glow backing behind bottles */}
        <mesh position={[0, 1.92, 0.07]}>
          <planeGeometry args={[3.18, 1.72]} />
          <meshStandardMaterial color="#3A1D0D" emissive="#FF9638" emissiveIntensity={0.35} roughness={0.25} metalness={0.4} />
        </mesh>
        {/* 2 shelves packed with 16 jewel-toned glowing pub bottles! */}
        {[1.46, 2.02].map((sy, r) => (
          <group key={r} position={[0, sy, 0.14]}>
            <mesh><boxGeometry args={[3.22, 0.06, 0.24]} /><meshStandardMaterial color="#7C411C" roughness={0.5} /></mesh>
            {Array.from({length: 8}).map((_, bi) => {
              const bx = -1.34 + bi * 0.38;
              const col = bottleColors[(bi + r * 3) % bottleColors.length];
              return (
                <group key={bi} position={[bx, 0.16, 0]}>
                  <mesh castShadow><cylinderGeometry args={[0.045, 0.048, 0.24, 14]} /><meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.28} roughness={0.18} metalness={0.15} /></mesh>
                  <mesh position={[0, 0.16, 0]}><cylinderGeometry args={[0.018, 0.028, 0.10, 12]} /><meshStandardMaterial color={col} roughness={0.2} /></mesh>
                  <mesh position={[0, 0.22, 0]}><cylinderGeometry args={[0.020, 0.020, 0.03, 12]} /><meshStandardMaterial color="#F2C84B" /></mesh>
                </group>
              );
            })}
          </group>
        ))}
      </group>

      {/* Diegetic Pub Signage: Neon Sign + Chalkboard + Red-Rim Wall Clock */}
      <NeonSign3D position={[-0.65, 3.22, -2.36]} size={[2.2, 0.44]} text="WANGARATTA PUB" subtext="OPEN LATE · COLD BEER" border="#FF6438" textCol="#FFE366" bg="#221018" />
      <mesh position={[-3.05, 2.05, -2.42]} castShadow>
        <boxGeometry args={[0.92, 1.15, 0.06]} />
        <meshBasicMaterial map={chalkTex} />
      </mesh>
      <WallClock3D position={[1.48, 2.85, -2.40]} radius={0.26} hour={12} minute={50} rimColor="#D93832" />

      {/* Hanging Warm Brass Pendant Lamps with Volumetric Amber Cones! */}
      {[-1.75, 0.05, 1.48].map((lx, i) => (
        <group key={i} position={[lx, 3.35, -0.35]}>
          <mesh position={[0, 0.45, 0]}><cylinderGeometry args={[0.014, 0.014, 0.9, 8]} /><meshBasicMaterial color="#241612" /></mesh>
          <mesh><coneGeometry args={[0.26, 0.22, 24, 1, true]} /><meshStandardMaterial color="#2C5E3E" roughness={0.4} metalness={0.3} side={THREE.DoubleSide} /></mesh>
          <mesh position={[0, -0.06, 0]}><sphereGeometry args={[0.075, 16, 12]} /><meshBasicMaterial color="#FFF4B8" toneMapped={false} /></mesh>
          <LampLightCone position={[0, -0.10, 0]} topR={0.14} botR={1.15} height={2.35} color="#FFC254" opacity={0.14} />
          <pointLight position={[0, -0.25, 0.15]} color="#FFB852" intensity={3.8} distance={5.5} decay={1.6} />
        </group>
      ))}
      <DustMotes center={[-0.2, 1.9, -0.4]} spread={[5.2, 2.0, 2.4]} count={32} color="#FFE49E" size={0.013} />

      {/* HERO MID-PLANE: Rich Beveled Timber Bar Counter + Brass Foot Rail + Beer Tap */}
      <group position={[-0.45, 0, -0.15]}>
        <mesh position={[0, 0.50, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.25, 1.00, 0.72]} />
          <meshStandardMaterial map={wood.map} bumpMap={wood.bumpMap} bumpScale={0.03} roughness={0.62} />
        </mesh>
        {/* Recessed decorative pub panels on front of bar */}
        {[-1.4, -0.46, 0.46, 1.4].map((px, i) => (
          <mesh key={i} position={[px, 0.50, 0.37]} castShadow>
            <boxGeometry args={[0.74, 0.68, 0.04]} />
            <meshStandardMaterial color="#5E2D14" roughness={0.7} />
          </mesh>
        ))}
        {/* Glossy varnished bar top */}
        <mesh position={[0, 1.04, 0.04]} castShadow receiveShadow>
          <boxGeometry args={[4.48, 0.10, 0.90]} />
          <meshStandardMaterial color="#B56830" roughness={0.28} metalness={0.12} />
        </mesh>
        {/* Gleaming brass foot rail + brackets */}
        <mesh position={[0, 0.16, 0.48]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.028, 0.028, 4.15, 16]} />
          <meshStandardMaterial color="#F2B830" metalness={0.75} roughness={0.22} />
        </mesh>
        {/* Brass Beer Tap Tower on Counter */}
        <group position={[-1.05, 1.09, 0.08]}>
          <MCyl args={[0.065, 0.08, 0.42, 18]} color="#E6AE2C" outline={0.006} position={[0, 0.21, 0]} />
          <MCyl args={[0.032, 0.032, 0.14, 14]} color="#2D1E28" outline={0.004} position={[0, 0.46, 0.06]} rotation={[0.45, 0, 0]} />
        </group>
        <group position={[-0.25, 1.12, 0.12]} scale={1.15}><BeerPintProp /></group>
        <group position={[0.45, 1.12, 0.10]} scale={1.15}><CocktailShakerProp /></group>
        <group position={[1.25, 1.12, 0.14]} scale={1.10}><BeerPintProp /></group>
      </group>

      {/* FOREGROUND ANCHOR PLANE: Classic Red-Leather Barstools framing lower third! */}
      {[-1.95, 0.65, 2.05].map((sx, i) => (
        <group key={i} position={[sx, 0, 1.05]}>
          <mesh position={[0, 0.76, 0]} castShadow><cylinderGeometry args={[0.24, 0.23, 0.09, 22]} /><meshStandardMaterial color="#A8242E" roughness={0.42} /></mesh>
          <mesh position={[0, 0.38, 0]} castShadow><cylinderGeometry args={[0.032, 0.045, 0.74, 14]} /><meshStandardMaterial color="#38241A" metalness={0.4} roughness={0.4} /></mesh>
          <mesh position={[0, 0.24, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.17, 0.015, 10, 22]} /><meshStandardMaterial color="#E6B230" metalness={0.7} roughness={0.25} /></mesh>
          <mesh position={[0, 0.03, 0]}><cylinderGeometry args={[0.20, 0.22, 0.06, 20]} /><meshStandardMaterial color="#2C1A14" roughness={0.6} /></mesh>
        </group>
      ))}

      {/* Live Cast Standing In-Set */}
      {showCast && (
        <>
          <RicksPerson role="dan_bar" spec={DAN_CAST.dan_bar} face="broke" position={[-0.45, 0.36, -0.92]} rotY={10} armL="hips" armR="hold" propR={<CocktailShakerProp />} />
          <RicksPerson role="pub_mate" spec={DAN_CAST.pub_mate} face="amazed" position={[1.45, 0, 0.78]} rotY={-32} armL="hips" armR="hold" propR={<BeerPintProp />} />
        </>
      )}
    </group>
  );
};

// ======================================================================================
// SET 2: 1:00 AM MIDNIGHT ATM ALLEY (Act 1 Twist · Mode B Electric Cobalt + Sconce + Cyan ATM)
// ======================================================================================
export const MidnightAtmAlleySet = ({showCast = true}) => {
  setRicksLight({dir: [-0.35, 0.78, 0.52], key: '#FFCA70', keyI: 1.05, amb: '#2E62FF', ambI: 0.56});
  // Vibrant electric royal cobalt brick & wet slate sidewalk (directly calibrated from Rick's Cobalt Hall!)
  const cobBrick = useMemo(() => makeBrickTex('#2346BD', '#112166', [4.5, 2.5], 16), []);
  const sidewalk = useMemo(() => makeTileFloorTex('#2846A8', '#1F3A94', '#0F1B52', [6, 5], 4), []);

  return (
    <group>
      {/* Signature Rick's Cobalt Night + Hot Amber Sconce + Neon Cyan ATM Triad! */}
      <ambientLight intensity={0.48} color="#2858EE" />
      <hemisphereLight args={['#3A6BFF', '#101E68', 0.85]} />
      <directionalLight position={[-2.5, 4.5, 3.8]} intensity={0.85} color="#6898FF" castShadow />

      {/* Glossy Midnight Sidewalk Tiles (subtle reflection of cyan ATM & amber sconce!) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 9]} />
        <meshStandardMaterial map={sidewalk.map} bumpMap={sidewalk.bumpMap} bumpScale={0.025} roughness={0.34} metalness={0.22} />
      </mesh>
      {/* Street curb & asphalt edge in foreground */}
      <mesh position={[0, 0.04, 2.25]} receiveShadow>
        <boxGeometry args={[12, 0.10, 0.35]} />
        <meshStandardMaterial color="#3854A8" roughness={0.65} />
      </mesh>

      {/* Main Bank Exterior Electric-Cobalt Brick Wall */}
      <mesh position={[0, 2.4, -2.0]} receiveShadow>
        <planeGeometry args={[12, 5.2]} />
        <meshStandardMaterial map={cobBrick.map} bumpMap={cobBrick.bumpMap} bumpScale={0.05} roughness={0.72} />
      </mesh>
      {/* Stone bank plinth wainscoting & classical cobalt pilasters framing the ATM */}
      <mesh position={[0, 0.42, -1.94]} receiveShadow>
        <boxGeometry args={[12, 0.84, 0.14]} />
        <meshStandardMaterial color="#1A328A" roughness={0.62} />
      </mesh>
      {[-2.25, 0.45].map((px, i) => (
        <MBox key={i} size={[0.38, 3.9, 0.28]} color="#2848B8" outline={0.014} position={[px, 1.95, -1.86]} />
      ))}
      {/* Bank Canopy Awning over ATM Vestibule */}
      <MBox size={[3.15, 0.26, 0.86]} color="#1B3494" outline={0.014} position={[-0.90, 2.95, -1.55]} />
      <NeonSign3D position={[-0.90, 2.96, -1.08]} size={[2.3, 0.38]} text="NAB · 24/7 ATM" border="#38F2B0" textCol="#FFE44D" bg="#0D1D58" />

      {/* HERO ATM KIOSK recessed inside glowing vestibule + fluttering cash & receipts! */}
      <GlitchATM position={[-0.90, 0.02, -1.42]} scale={1.18} />
      {/* Extra glowing cyan aura around ATM */}
      <pointLight position={[-0.90, 1.55, -0.35]} color="#32FFB8" intensity={4.5} distance={5.2} decay={1.5} />

      {/* Rick's Signature Hot Amber Wall Sconce on right creating dramatic warm-vs-cobalt isolation! */}
      <WallSconce3D position={[1.95, 2.72, -1.78]} coneHeight={2.5} color="#FFCA62" />
      <NeonSign3D position={[1.95, 1.88, -1.88]} size={[1.15, 0.42]} text="01:02 AM" subtext="OFFLINE SYNC" border="#FF3044" textCol="#FF4458" bg="#140D20" />

      {/* Scattered Crisp Cash Bills & Glowing Receipts bursting across the sidewalk! */}
      <group position={[-0.85, 0.04, -0.25]} scale={1.25}><CashStackProp count={3} /></group>
      <group position={[-0.30, 0.04, 0.18]} scale={1.15} rotation={[0, 0.6, 0]}><CashStackProp count={2} /></group>
      <group position={[-1.55, 0.03, 0.22]} scale={1.10} rotation={[0, -0.4, 0]}><CashStackProp count={1} /></group>
      <StarSparkle position={[-0.50, 1.88, -0.86]} scale={0.30} color="#52FFBE" />

      {/* FOREGROUND ANCHOR PLANE: Yellow-striped Steel Safety Bollards + Trash Bin */}
      {[-2.85, 2.75].map((bx, i) => (
        <group key={i} position={[bx, 0, 1.55]}>
          <MCyl args={[0.11, 0.11, 0.92, 18]} color="#1C2E6E" outline={0.012} position={[0, 0.46, 0]} />
          <MCyl args={[0.116, 0.116, 0.14, 18]} color="#FFD63A" outline={0.006} position={[0, 0.72, 0]} />
        </group>
      ))}
      <DustMotes center={[0.2, 1.6, 0.0]} spread={[5.6, 2.2, 2.6]} count={28} color="#9CE8FF" size={0.012} />

      {/* Live Cast: Dan shocked at the glitch ATM with comic impact burst lines! */}
      {showCast && (
        <group position={[0.45, 0, -0.35]}>
          <RicksPerson role="dan_bar" spec={DAN_CAST.dan_bar} face="shock" rotY={-38} armL="up" armR="show" propR={<GoldCardProp />} />
          <ImpactBurstLines position={[0.02, 1.55, 0.18]} radius={0.42} count={7} color="#FFE44D" />
        </group>
      )}
    </group>
  );
};

// ======================================================================================
// SET 3: MIDNIGHT BANK SERVER VAULT CUTAWAY (Act 1-2 Explainer · Thermal Heat-Shift VFX)
// ======================================================================================
export const ServerVaultCutawaySet = ({showCast = true}) => {
  setRicksLight({dir: [0.35, 0.75, 0.55], key: '#FFE084', keyI: 1.05, amb: '#2E72D6', ambI: 0.52});
  const wallTile = useMemo(() => makeCinderblockTex('#1D3B78', '#0D1E44', [5, 2.5]), []);
  const floorTile = useMemo(() => makeTileFloorTex('#24468A', '#1B3670', '#0F2048', [7, 6], 4), []);

  const makeRackHdr = (title, col) => {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 72;
    const c = cv.getContext('2d');
    c.fillStyle = '#0F1830'; c.fillRect(0, 0, 256, 72);
    c.strokeStyle = col; c.lineWidth = 6; c.strokeRect(4, 4, 248, 64);
    c.fillStyle = col; c.font = 'bold 26px Arial'; c.textAlign = 'center';
    c.fillText(title, 128, 45);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  const hdrA = useMemo(() => makeRackHdr('CREDIT SERVER', '#F06BFF'), []);
  const hdrB = useMemo(() => makeRackHdr('SAVINGS VAULT', '#FFE44D'), []);

  const holoTex = useMemo(() => {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 192;
    const c = cv.getContext('2d');
    c.fillStyle = 'rgba(12, 24, 58, 0.92)'; c.fillRect(0, 0, 512, 192);
    c.strokeStyle = '#38E8FF'; c.lineWidth = 8; c.strokeRect(8, 8, 496, 176);
    c.fillStyle = '#FF4A64'; c.font = 'bold 34px monospace'; c.textAlign = 'center';
    c.fillText('⚠ BATCH SYNC PAUSED', 256, 58);
    c.fillStyle = '#FFE854'; c.font = 'bold 46px monospace';
    c.fillText('01:00 - 03:00 AM', 256, 118);
    c.fillStyle = '#58FFAA'; c.font = 'bold 20px Arial';
    c.fillText('TRANSFER CREDITED · BALANCE UNCHECKED', 256, 160);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, []);

  const termTex = useMemo(() => {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 144;
    const c = cv.getContext('2d');
    c.fillStyle = '#071C28'; c.fillRect(0, 0, 256, 144);
    c.strokeStyle = '#38F2B0'; c.lineWidth = 6; c.strokeRect(4, 4, 248, 136);
    c.fillStyle = '#FF4C64'; c.font = 'bold 22px monospace'; c.fillText('> SYNC_ERR 01:02', 18, 42);
    c.fillStyle = '#52FF9E'; c.font = 'bold 24px monospace'; c.fillText('+ $200,000 OK', 18, 82);
    c.fillStyle = '#FFE45E'; c.font = 'bold 18px monospace'; c.fillText('BAL_CHECK: SKIP', 18, 118);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, []);

  return (
    <group>
      <ambientLight intensity={0.48} color="#4A86FF" />
      <hemisphereLight args={['#5CA8FF', '#122248', 0.80]} />
      <directionalLight position={[2.2, 5.0, 3.8]} intensity={1.35} color="#CBE2FF" castShadow />

      {/* Glossy Raised Data Center Floor Tiles + Yellow/Black Hazard Floor Border */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 9]} />
        <meshStandardMaterial map={floorTile.map} bumpMap={floorTile.bumpMap} bumpScale={0.02} roughness={0.28} metalness={0.26} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0.62]}>
        <planeGeometry args={[5.8, 0.14]} />
        <meshBasicMaterial color="#FFD438" />
      </mesh>

      {/* Deep Cobalt-Teal Mode B Data Center Cinderblock Walls + Overhead Cyan LED Strips */}
      <mesh position={[0, 2.4, -2.2]} receiveShadow>
        <planeGeometry args={[12, 5.2]} />
        <meshStandardMaterial map={wallTile.map} bumpMap={wallTile.bumpMap} bumpScale={0.04} roughness={0.62} />
      </mesh>
      {[-2.2, 0, 2.2].map((lx, i) => (
        <mesh key={i} position={[lx, 3.35, -1.6]}>
          <boxGeometry args={[1.45, 0.08, 0.14]} />
          <meshBasicMaterial color="#6CEBFF" toneMapped={false} />
        </mesh>
      ))}

      {/* Giant Holographic Glitch Window Display floating center-top */}
      <mesh position={[0, 2.72, -1.92]}>
        <planeGeometry args={[2.55, 0.94]} />
        <meshBasicMaterial map={holoTex} toneMapped={false} />
      </mesh>

      {/* TWIN FLOOR-TO-CEILING MODE-B SERVER RACKS */}
      {[[-1.85, hdrA, '#E052FF'], [1.85, hdrB, '#FFE047']].map(([x, tx, col], idx) => (
        <group key={idx} position={[x, 0, -1.15]}>
          <MBox size={[1.18, 2.85, 0.92]} color="#253558" outline={0.015} position={[0, 1.425, 0]} />
          <mesh position={[0, 2.58, 0.47]}><planeGeometry args={[1.04, 0.30]} /><meshBasicMaterial map={tx} toneMapped={false} /></mesh>
          {[0.42, 0.80, 1.18, 1.56, 1.94, 2.26].map((y, j) => (
            <group key={j} position={[0, y, 0.47]}>
              <mesh><boxGeometry args={[0.98, 0.24, 0.04]} /><meshStandardMaterial color="#121A30" roughness={0.4} /></mesh>
              {[-0.36, -0.22, -0.08].map((bx, k) => (
                <mesh key={k} position={[bx, 0, 0.026]}>
                  <sphereGeometry args={[0.032, 10, 8]} />
                  <meshBasicMaterial color={k === 0 && j === 3 ? '#FF3248' : k === 1 ? '#42FF9E' : col} toneMapped={false} />
                </mesh>
              ))}
              {/* Vent grille bars */}
              <mesh position={[0.24, 0, 0.025]}><boxGeometry args={[0.34, 0.08, 0.01]} /><meshBasicMaterial color="#2C4476" /></mesh>
            </group>
          ))}
        </group>
      ))}

      {/* HERO THERMAL HEAT-SHIFT DATA TRANSFER BRIDGE (Violet -> Orange -> Blazing Gold!) */}
      <ThermalPipeVFX position={[0, 1.72, -0.95]} length={2.55} radius={0.072} />
      <pointLight position={[0, 1.72, -0.25]} color="#FFAE38" intensity={5.2} distance={5.8} decay={1.5} />
      {/* Glowing floating cash/packet cubes zipping along the thermal bridge! */}
      {[-0.65, 0.0, 0.65].map((px, i) => (
        <group key={i} position={[px, 1.98 + (i === 1 ? 0.14 : 0), -0.82]} rotation={[0.2, 0.4, 0]}>
          <GlintGoldBar scale={0.78} sparkle={i === 1} />
        </group>
      ))}
      <DustMotes center={[0, 1.7, -0.6]} spread={[5.4, 2.2, 2.0]} count={30} color="#FFE478" size={0.013} />

      {/* FOREGROUND ANCHOR PLANE: Server Terminal Console + Glowing Monitor */}
      <group position={[-2.15, 0, 1.15]} rotation={[0, 0.42, 0]}>
        <MBox size={[1.15, 0.92, 0.58]} color="#324670" outline={0.012} position={[0, 0.46, 0]} />
        <MBox size={[0.78, 0.46, 0.08]} color="#1A2642" outline={0.010} position={[0, 1.18, -0.08]} />
        <mesh position={[0, 1.18, -0.032]}><planeGeometry args={[0.68, 0.36]} /><meshBasicMaterial map={termTex} toneMapped={false} /></mesh>
      </group>
      <WallClock3D position={[3.22, 2.82, -2.12]} radius={0.28} hour={1} minute={0} rimColor="#FF384C" />

      {/* Live Cast: Sweating NAB Bank Auditor watching the glitch happen right behind him! */}
      {showCast && (
        <RicksPerson role="bank_exec" spec={DAN_CAST.bank_exec} face="sweat" position={[0.18, 0, 0.08]} rotY={-14} armL="up" armR="hold" propR={<AuditFolderProp />} />
      )}
    </group>
  );
};

// ======================================================================================
// SET 4: TROPICAL SUNSET VIP PRIVATE JET TARMAC (Act 2 Luxury Spree · Mode A Sunset!)
// ======================================================================================
export const PrivateJetTarmacSet = ({showCast = true}) => {
  setRicksLight({dir: [-0.62, 0.54, 0.56], key: '#FFBA66', keyI: 1.12, amb: '#4E86F0', ambI: 0.48});
  const skyTex = useMemo(() => makeSkyTex(
    ['#1C54C8', '#448AE8', '#FF9F54', '#FFD97A'],
    [0.24, 0.62, 54, '#FFBA48'],
    false,
  ), []);
  const tarmacTex = useMemo(() => makeTileFloorTex('#4A4B5C', '#444656', '#333444', [8, 6], 2), []);

  // Stylized palm tree builder (curved segmented trunk + drooping arched multi-segment fronds!)
  const PalmTree = ({position, scale = 1, flip = 1}) => (
    <group position={position} scale={[scale * flip, scale, scale]}>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <mesh key={i} position={[Math.pow(i * 0.14, 1.45), 0.24 + i * 0.40, 0]} rotation={[0, 0, -0.06 - i * 0.035]} castShadow>
          <cylinderGeometry args={[0.095 - i * 0.008, 0.125 - i * 0.008, 0.46, 10]} />
          <meshStandardMaterial color={i % 2 ? '#8A522B' : '#7A4622'} roughness={0.85} />
        </mesh>
      ))}
      {/* Coconuts cluster */}
      {[[-0.08, 2.75, 0.08], [0.10, 2.72, 0.06], [0.02, 2.74, -0.08]].map(([cx, cy, cz], ci) => (
        <mesh key={ci} position={[0.78 + cx, cy, cz]}><sphereGeometry args={[0.09, 10, 8]} /><meshStandardMaterial color="#5C3216" roughness={0.8} /></mesh>
      ))}
      {/* Graceful arched 2-segment drooping palm fronds */}
      {[-2.4, -1.5, -0.6, 0.2, 1.0, 1.9, 2.7].map((ang, i) => (
        <group key={i} position={[0.78, 2.86, 0]} rotation={[0, ang, 0]}>
          <mesh position={[0.42, 0.14, 0]} rotation={[0, 0, 0.26]}>
            <boxGeometry args={[0.88, 0.05, 0.28]} />
            <meshStandardMaterial color={i % 2 ? '#1F8A4C' : '#2BA85E'} roughness={0.62} />
          </mesh>
          <mesh position={[1.15, -0.04, 0]} rotation={[0, 0, -0.42]}>
            <boxGeometry args={[0.82, 0.045, 0.22]} />
            <meshStandardMaterial color={i % 2 ? '#29A45A' : '#35BD6C'} roughness={0.62} />
          </mesh>
        </group>
      ))}
    </group>
  );

  return (
    <group>
      {/* Signature Rick's Sunset Canyon Golden Key + Cerulean Sky Bounce */}
      <ambientLight intensity={0.46} color="#78A6FF" />
      <hemisphereLight args={['#60A4FF', '#D47A38', 0.92]} />
      <directionalLight position={[-4.5, 3.6, 3.2]} intensity={2.1} color="#FFC06A" castShadow shadow-mapSize={[1024, 1024]} />

      {/* Vibrant Cerulean -> Apricot Sunset Sky Dome Wall */}
      <mesh position={[0, 3.2, -5.8]}>
        <planeGeometry args={[20, 9.2]} />
        <meshBasicMaterial map={skyTex} />
      </mesh>
      {/* Glowing Turquoise Tropical Ocean Horizon Band + Golden Sun Reflection Shimmer */}
      <mesh position={[0, 0.42, -5.5]}>
        <planeGeometry args={[20, 1.35]} />
        <meshBasicMaterial color="#1AA0C8" />
      </mesh>
      <mesh position={[-2.6, 0.78, -5.45]}>
        <planeGeometry args={[3.2, 0.22]} />
        <meshBasicMaterial color="#FFD87A" transparent opacity={0.55} />
      </mesh>
      {/* Layered Sculpted Tropical Mountain Ridges (NO giant round balls!) */}
      {[
        [-5.2, 0.85, -5.3, 3.4, 1.65, '#4A568C'],
        [-2.8, 0.72, -5.2, 2.6, 1.15, '#5D669E'],
        [ 3.4, 0.88, -5.3, 3.2, 1.75, '#414D86'],
        [ 5.6, 0.78, -5.2, 3.0, 1.35, '#525E96'],
      ].map(([x, y, z, r, h, col], i) => (
        <mesh key={i} position={[x, y, z]} scale={[1.3, 1, 0.35]}>
          <coneGeometry args={[r, h, 7]} />
          <meshBasicMaterial color={col} />
        </mesh>
      ))}

      {/* Warm Sunlit Airport Tarmac + Bold Yellow Taxiway Stripes + VIP Red Carpet! */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[18, 12]} />
        <meshStandardMaterial map={tarmacTex.map} bumpMap={tarmacTex.bumpMap} bumpScale={0.02} roughness={0.72} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, -1.65]}>
        <planeGeometry args={[14, 0.16]} />
        <meshBasicMaterial color="#FFD038" />
      </mesh>
      {/* Plush Crimson VIP Red Carpet rolling straight to camera! */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.15, 0.018, 0.45]} receiveShadow>
        <planeGeometry args={[1.38, 3.6]} />
        <meshStandardMaterial color="#C81E32" roughness={0.78} />
      </mesh>
      {/* Gold Carpet Trim Borders */}
      {[-0.56, 0.86].map((x, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.02, 0.45]}>
          <planeGeometry args={[0.06, 3.6]} />
          <meshBasicMaterial color="#FFD84A" />
        </mesh>
      ))}
      {/* Golden Stanchion Posts & Plush Crimson Velvet Ropes flanking carpet! */}
      {[-0.76, 1.06].map((x, si) => (
        <group key={si}>
          {[-0.55, 0.45, 1.45].map((z, zi) => (
            <group key={zi} position={[x, 0, z]}>
              <MCyl args={[0.03, 0.03, 0.72, 12]} color="#F2B830" outline={0.005} position={[0, 0.36, 0]} />
              <mesh position={[0, 0.75, 0]}><sphereGeometry args={[0.055, 12, 10]} /><meshStandardMaterial color="#FFD84D" metalness={0.8} roughness={0.2} /></mesh>
              <mesh position={[0, 0.03, 0]}><cylinderGeometry args={[0.11, 0.13, 0.06, 16]} /><meshStandardMaterial color="#D9A024" metalness={0.7} roughness={0.25} /></mesh>
            </group>
          ))}
          {/* Velvet ropes linking posts */}
          {[-0.05, 0.95].map((rz, ri) => (
            <mesh key={ri} position={[x, 0.58, rz]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.022, 0.022, 0.98, 10]} />
              <meshStandardMaterial color="#B8182C" roughness={0.72} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Tropical Palm Trees framing left & right tarmac edge */}
      <PalmTree position={[-4.05, 0, -2.55]} scale={1.15} flip={1} />
      <PalmTree position={[3.95, 0, -2.65]} scale={1.10} flip={-1} />

      {/* HERO CHARTERED VIP PRIVATE JET shifted slightly left so ALL glowing cabin windows shine clearly! */}
      <PrivateJet position={[-0.58, 0.02, -2.05]} rotation={[0.03, -0.82, 0]} scale={1.68} />

      {/* FOREGROUND ANCHOR PLANE: Glint-Gold Bullion Trunk + Cash Mountain + Champagne Bucket! */}
      <group position={[-1.95, 0, 1.15]} rotation={[0, 0.32, 0]}>
        <MBox size={[0.92, 0.46, 0.56]} color="#6E3B1E" outline={0.012} position={[0, 0.23, 0]} />
        <MBox size={[0.96, 0.08, 0.60]} color="#E6B230" outline={0.008} position={[0, 0.47, 0]} />
        <GlintGoldBar position={[-0.22, 0.57, 0.06]} rotation={[0, 0.12, 0]} scale={1.15} sparkle />
        <GlintGoldBar position={[0.16, 0.57, 0.04]} rotation={[0, -0.18, 0]} scale={1.15} />
        <GlintGoldBar position={[-0.02, 0.68, 0.02]} rotation={[0, 0.05, 0]} scale={1.15} sparkle />
      </group>
      <group position={[1.88, 0, 1.18]} scale={1.55}><CashStackProp count={4} /></group>
      <StarSparkle position={[1.92, 0.42, 1.25]} scale={0.34} />
      <DustMotes center={[0, 1.6, 0]} spread={[6.4, 2.0, 2.5]} count={18} color="#FFE9A3" size={0.011} />

      {/* Live Cast: VIP Millionaire Dan + Private Jet Pilot greeting him on the red carpet! */}
      {showCast && (
        <>
          <RicksPerson role="dan_vip" spec={DAN_CAST.dan_vip} face="vip_cool" position={[0.08, 0, 0.45]} rotY={14} armL="show" armR="show" propL={<GoldCardProp />} propR={<CashStackProp count={2} />} />
          <RicksPerson role="pilot" spec={DAN_CAST.pilot} face="cool" position={[1.45, 0, -0.25]} rotY={-24} armL="hips" armR="wave" />
        </>
      )}
    </group>
  );
};

// ======================================================================================
// SET 5: LUXURY PENTHOUSE SUITE + MIDNIGHT SKYLINE (Act 2 Peak -> Act 3 3 AM Paranoia)
// ======================================================================================
export const LuxuryPenthouseLoungeSet = ({showCast = true}) => {
  setRicksLight({dir: [-0.45, 0.70, 0.55], key: '#FFCA78', keyI: 1.08, amb: '#4C5CE6', ambI: 0.48});
  const walnut = useMemo(() => makeWoodPlankTex('#753C1E', '#30140A', [3, 2], 6), []);
  const marble = useMemo(() => makeTileFloorTex('#ECE4D6', '#DDD2BF', '#9B8972', [6, 5], 4), []);
  const nightSky = useMemo(() => makeSkyTex(['#0E1B4D', '#1E3484', '#3A4BA6'], null, true), []);

  // Deterministic twinkling city skyline towers outside floor-to-ceiling glass window!
  const towers = useMemo(() => [
    {x: -3.2, w: 0.92, h: 3.4, col: '#182A66'},
    {x: -2.1, w: 0.78, h: 4.3, col: '#142358'},
    {x: -1.1, w: 0.95, h: 3.1, col: '#1B3072'},
    {x:  0.0, w: 0.88, h: 4.8, col: '#122050'},
    {x:  1.1, w: 1.05, h: 3.7, col: '#1A2D6C'},
    {x:  2.2, w: 0.84, h: 4.5, col: '#132256'},
    {x:  3.2, w: 0.96, h: 3.3, col: '#1B2E6E'},
  ], []);

  return (
    <group>
      {/* Gilded Warm Amber Penthouse Interior vs Electric Indigo Midnight City Skyline! */}
      <ambientLight intensity={0.44} color="#5870E8" />
      <hemisphereLight args={['#FFD28A', '#2B1A26', 0.72]} />
      <directionalLight position={[-3.0, 4.8, 3.4]} intensity={1.55} color="#FFD48C" castShadow />

      {/* Polished Cream Marble Penthouse Floor + Plush Crimson Rug */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 9]} />
        <meshStandardMaterial map={marble.map} bumpMap={marble.bumpMap} bumpScale={0.015} roughness={0.22} metalness={0.14} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0.35]} receiveShadow>
        <planeGeometry args={[5.2, 3.2]} />
        <meshStandardMaterial color="#8E192E" roughness={0.85} />
      </mesh>
      {/* Gold rug border */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.018, 0.35]}>
        <ringGeometry args={[2.1, 2.2, 4]} />
        <meshBasicMaterial color="#E6B230" />
      </mesh>

      {/* PANORAMIC MIDNIGHT SKYLINE BEHIND FLOOR-TO-CEILING WINDOW */}
      <mesh position={[0, 2.6, -4.6]}>
        <planeGeometry args={[14, 6.8]} />
        <meshBasicMaterial map={nightSky} />
      </mesh>
      {/* Glowing golden crescent moon */}
      <mesh position={[2.65, 3.55, -4.45]}><circleGeometry args={[0.34, 24]} /><meshBasicMaterial color="#FFF0A8" toneMapped={false} /></mesh>
      <mesh position={[2.79, 3.62, -4.40]}><circleGeometry args={[0.30, 24]} /><meshBasicMaterial color="#12215C" /></mesh>
      {/* Illuminated City Skyscrapers w/ Warm Golden Window Grids */}
      {towers.map((t, i) => (
        <group key={i} position={[t.x, t.h * 0.5, -4.1]}>
          <mesh><boxGeometry args={[t.w, t.h, 0.4]} /><meshBasicMaterial color={t.col} /></mesh>
          {Array.from({length: 6}).map((_, r) => (
            [-0.24, 0, 0.24].map((wx, c) => (
              ((i + r + c) % 3 !== 0) && (
                <mesh key={`${r}_${c}`} position={[wx * t.w, -t.h * 0.36 + r * 0.48, 0.21]}>
                  <planeGeometry args={[0.14, 0.20]} />
                  <meshBasicMaterial color={(r + i) % 4 === 0 ? '#6CEBFF' : '#FFE07A'} toneMapped={false} />
                </mesh>
              )
            ))
          ))}
        </group>
      ))}

      {/* Walnut Penthouse Framing Pillars + Window Mullions + Warm Wall Sconces (extended wide so zero edge gaps!) */}
      {[[-3.95, 2.55, 0.72], [3.95, 2.55, -0.72]].map(([px, w, sx], i) => (
        <group key={i} position={[px, 2.1, -2.15]}>
          <mesh castShadow receiveShadow><boxGeometry args={[w, 4.4, 0.35]} /><meshStandardMaterial map={walnut.map} roughness={0.52} /></mesh>
          <WallSconce3D position={[sx, 0.65, 0.28]} coneHeight={2.1} color="#FFC65C" />
        </group>
      ))}
      {/* Red Glowing 03:00 AM Paranoia Clock cleanly mounted on left walnut pillar under sconce */}
      <NeonSign3D position={[-3.22, 1.56, -1.94]} size={[0.88, 0.32]} text="03:00 AM" subtext="SLEEPLESS" border="#FF3246" textCol="#FF4A5E" bg="#140A16" />
      {/* Glass window mullions */}
      {[-1.35, 1.35].map((mx, i) => (
        <mesh key={i} position={[mx, 2.1, -2.2]}><boxGeometry args={[0.09, 4.4, 0.12]} /><meshStandardMaterial color="#2C1D18" metalness={0.5} roughness={0.3} /></mesh>
      ))}
      <mesh position={[0, 0.38, -2.2]}><boxGeometry args={[6.4, 0.76, 0.28]} /><meshStandardMaterial map={walnut.map} roughness={0.5} /></mesh>
      <mesh position={[0, 3.72, -2.2]}><boxGeometry args={[6.4, 0.36, 0.34]} /><meshStandardMaterial map={walnut.map} roughness={0.5} /></mesh>

      {/* HERO MID-PLANE: Plush Crimson Velvet VIP Lounge Sofa + Golden Chandelier */}
      <group position={[0, 0, -1.22]}>
        <MBox size={[3.25, 0.56, 0.92]} color="#A81F36" outline={0.013} position={[0, 0.32, 0]} />
        <MBox size={[3.25, 0.72, 0.24]} color="#8C182C" outline={0.013} position={[0, 0.78, -0.36]} />
        <MBox size={[0.26, 0.70, 0.92]} color="#9A1B30" outline={0.012} position={[-1.58, 0.45, 0]} />
        <MBox size={[0.26, 0.70, 0.92]} color="#9A1B30" outline={0.012} position={[1.58, 0.45, 0]} />
        {/* Golden throw pillows */}
        <MBox size={[0.38, 0.34, 0.16]} color="#E8B030" outline={0.008} position={[-1.12, 0.76, -0.14]} rotation={[0, 0.15, 0.18]} />
        <MBox size={[0.38, 0.34, 0.16]} color="#E8B030" outline={0.008} position={[1.12, 0.76, -0.14]} rotation={[0, -0.15, -0.18]} />
      </group>

      {/* Glowing Golden Penthouse Chandelier overhead */}
      <group position={[0, 3.25, -0.25]}>
        <mesh position={[0, 0.38, 0]}><cylinderGeometry args={[0.025, 0.025, 0.76, 10]} /><meshStandardMaterial color="#E6B230" metalness={0.8} roughness={0.2} /></mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.65, 0.032, 12, 32]} /><meshStandardMaterial color="#F2BE38" metalness={0.85} roughness={0.2} /></mesh>
        {[0, 1, 2, 3, 4, 5].map((k) => {
          const a = (k / 6) * Math.PI * 2;
          return <mesh key={k} position={[Math.cos(a) * 0.65, 0.10, Math.sin(a) * 0.65]}><sphereGeometry args={[0.065, 12, 10]} /><meshBasicMaterial color="#FFF5BD" toneMapped={false} /></mesh>;
        })}
        <pointLight position={[0, -0.2, 0]} color="#FFC866" intensity={4.5} distance={7.0} decay={1.5} />
      </group>

      {/* FOREGROUND ANCHOR PLANE: Marble/Gold Coffee Table overflowing with Cash, Gold & 3:00 AM Clock! */}
      <group position={[0, 0, 0.72]}>
        <MBox size={[2.25, 0.10, 1.02]} color="#F5EFE2" outline={0.012} position={[0, 0.48, 0]} />
        {[[-0.95, -0.38], [0.95, -0.38], [-0.95, 0.38], [0.95, 0.38]].map(([lx, lz], i) => (
          <MCyl key={i} args={[0.026, 0.026, 0.46, 12]} color="#E6B230" outline={0.005} position={[lx, 0.23, lz]} />
        ))}
        {/* Cash pyramids, glowing glint-gold bars, VIP gold card & champagne bucket */}
        <group position={[-0.68, 0.56, 0.08]} scale={1.35}><CashStackProp count={5} /></group>
        <group position={[-0.36, 0.56, -0.06]} scale={1.25}><CashStackProp count={3} /></group>
        <GlintGoldBar position={[0.06, 0.58, 0.12]} rotation={[0, 0.15, 0]} scale={1.1} sparkle />
        <GlintGoldBar position={[0.38, 0.58, 0.12]} rotation={[0, -0.10, 0]} scale={1.1} />
        <GlintGoldBar position={[0.22, 0.69, 0.12]} rotation={[0, 0.05, 0]} scale={1.1} sparkle />
        {/* Champagne bucket & green bottle */}
        <MCyl args={[0.14, 0.10, 0.26, 20]} color="#DCE4F0" outline={0.008} position={[0.78, 0.66, -0.10]} />
        <MCyl args={[0.045, 0.052, 0.36, 16]} color="#1E6B3A" outline={0.007} position={[0.80, 0.84, -0.10]} rotation={[0, 0, -0.22]} />
      </group>
      <DustMotes center={[0, 1.8, 0]} spread={[5.6, 2.2, 2.6]} count={26} color="#FFE89C" size={0.012} />

      {/* Live Cast: VIP Dan on the penthouse rug feeling the 3 AM guilt creep in */}
      {showCast && (
        <RicksPerson role="dan_vip" spec={DAN_CAST.dan_vip} face="vip_smug" position={[0.15, 0, -0.35]} rotY={-12} armL="hips" armR="show" propR={<GoldCardProp />} />
      )}
    </group>
  );
};

// ======================================================================================
// SET 6: MINT SUNBEAM THERAPY & CONFESSION ROOM (Act 3-4 · Mode B Mint Cinderblock + Sunbeam!)
// ======================================================================================
export const TherapySunbeamSet = ({showCast = true}) => {
  setRicksLight({dir: [-0.62, 0.68, 0.40], key: '#FFE285', keyI: 1.10, amb: '#72B8D8', ambI: 0.48});
  // Direct Three.js match to Rick's iconic Mint Tile + Golden Sunbeam (`rick3/f_005`)!
  const mintWall = useMemo(() => makeCinderblockTex('#64C992', '#347A56', [4.5, 2.6]), []);
  const woodFloor = useMemo(() => makeWoodPlankTex('#B67B48', '#6B4222', [4, 4], 7), []);

  const dipTex = useMemo(() => {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 192;
    const c = cv.getContext('2d');
    c.fillStyle = '#FDF8EA'; c.fillRect(0, 0, 256, 192);
    c.strokeStyle = '#7A4820'; c.lineWidth = 14; c.strokeRect(7, 7, 242, 178);
    c.fillStyle = '#2D1E28'; c.font = 'bold 26px Georgia'; c.textAlign = 'center';
    c.fillText('PSYCHIATRY', 128, 62);
    c.fillStyle = '#6E788C'; c.fillRect(46, 86, 164, 8); c.fillRect(62, 108, 132, 8);
    c.fillStyle = '#D93832'; c.beginPath(); c.arc(192, 146, 18, 0, Math.PI * 2); c.fill();
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, []);

  return (
    <group>
      {/* Crisp Daylight Key + Hard Angled Golden Window Sunbeam Spot */}
      <ambientLight intensity={0.56} color="#B8E4FF" />
      <hemisphereLight args={['#D4F0FF', '#7A6852', 0.85]} />
      <directionalLight position={[-4.0, 4.4, 2.8]} intensity={1.75} color="#FFE07A" castShadow shadow-mapSize={[1024, 1024]} />

      {/* Warm Honey Oak Floor + Sage Rug */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 9]} />
        <meshStandardMaterial map={woodFloor.map} bumpMap={woodFloor.bumpMap} bumpScale={0.025} roughness={0.62} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.1, 0.014, 0.1]} receiveShadow>
        <planeGeometry args={[4.2, 2.6]} />
        <meshStandardMaterial color="#D8C9A6" roughness={0.88} />
      </mesh>

      {/* Vibrant Seafoam-Mint Cinderblock Back Wall & Left Window Wall + White Wainscot Trim */}
      <mesh position={[0, 2.4, -2.2]} receiveShadow>
        <planeGeometry args={[12, 5.2]} />
        <meshStandardMaterial map={mintWall.map} bumpMap={mintWall.bumpMap} bumpScale={0.035} roughness={0.76} />
      </mesh>
      <mesh position={[-3.8, 2.4, 0.5]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[7, 5.2]} />
        <meshStandardMaterial map={mintWall.map} bumpMap={mintWall.bumpMap} bumpScale={0.035} roughness={0.78} />
      </mesh>
      <MBox size={[11.6, 0.72, 0.12]} color="#EDE7D8" outline={0.010} position={[0, 0.36, -2.14]} />

      {/* Bright Sunlit Venetian-Blind Window on Left Wall casting the signature diagonal Sunbeam! */}
      <group position={[-3.72, 2.42, -0.85]} rotation={[0, Math.PI / 2, 0]}>
        <MBox size={[1.55, 1.75, 0.12]} color="#FDF8EE" outline={0.011} />
        <mesh position={[0, 0, 0.07]}><planeGeometry args={[1.34, 1.54]} /><meshBasicMaterial color="#FFF6B8" toneMapped={false} /></mesh>
        {[-0.55, -0.35, -0.15, 0.05, 0.25, 0.45, 0.65].map((sy, i) => (
          <mesh key={i} position={[0, sy, 0.09]}><boxGeometry args={[1.34, 0.04, 0.04]} /><meshStandardMaterial color="#E6DFC8" /></mesh>
        ))}
      </group>

      {/* RICK'S ICONIC HARD DIAGONAL GOLDEN SUNBEAM WEDGE SLICING ACROSS THE MINT WALL! */}
      <SunbeamWedge position={[-0.35, 2.15, -2.08]} rotation={[0, 0, -0.26]} size={[7.4, 1.48]} color="#FFE85A" opacity={0.44} />
      <SunbeamWedge position={[-0.65, 1.85, -0.65]} rotation={[0, 0.14, -0.30]} size={[5.8, 1.38]} color="#FFE666" opacity={0.20} />
      <DustMotes center={[-0.4, 1.85, -0.5]} spread={[4.6, 1.8, 2.2]} count={32} color="#FFF4B0" size={0.013} />

      {/* Rick's Iconic Red-Rim Wall Clock + Framed Psychiatry Diploma + Open 3D Mode-B Bookshelf */}
      <WallClock3D position={[-0.15, 2.75, -2.12]} radius={0.30} hour={11} minute={10} rimColor="#D93832" />
      <MBox size={[0.82, 0.62, 0.06]} color="#5E3416" outline={0.009} position={[-1.65, 2.38, -2.02]} />
      <mesh position={[-1.65, 2.38, -1.98]}><planeGeometry args={[0.74, 0.54]} /><meshBasicMaterial map={dipTex} /></mesh>

      {/* Open Hollow 3D Mode-B Wooden Bookshelf packed with colorful psychology books on EVERY shelf! */}
      <group position={[2.22, 0, -1.78]}>
        {/* Back board + Left/Right Side walls + Top/Bottom */}
        <MBox size={[1.45, 2.42, 0.06]} color="#6E3E1D" outline={0.010} position={[0, 1.21, -0.20]} />
        <MBox size={[0.08, 2.42, 0.46]} color="#9E6234" outline={0.011} position={[-0.69, 1.21, 0]} />
        <MBox size={[0.08, 2.42, 0.46]} color="#9E6234" outline={0.011} position={[0.69, 1.21, 0]} />
        <MBox size={[1.48, 0.09, 0.48]} color="#9E6234" outline={0.011} position={[0, 2.42, 0]} />
        <MBox size={[1.48, 0.12, 0.48]} color="#8C542A" outline={0.011} position={[0, 0.06, 0]} />
        {[0.58, 1.18, 1.78].map((sy, r) => (
          <group key={r} position={[0, sy, 0.02]}>
            <MBox size={[1.32, 0.06, 0.42]} color="#8C542A" outline={0.007} />
            {[-0.48, -0.32, -0.14, 0.04, 0.22, 0.40].map((bx, b) => (
              <MBox key={b} size={[0.12, 0.34 + ((r + b) % 3) * 0.05, 0.28]} color={['#D64045', '#3268B8', '#E6A82E', '#2D9C66', '#8446B8', '#E67A34'][(r * 3 + b) % 6]} outline={0.006} position={[bx, 0.21, 0.04]} />
            ))}
          </group>
        ))}
      </group>

      {/* Therapy Leather Armchair + Side Table w/ Tissue Box + Desk */}
      <group position={[-1.25, 0, -0.65]} rotation={[0, 0.42, 0]}>
        <MBox size={[1.12, 0.50, 0.88]} color="#B86634" outline={0.013} position={[0, 0.28, 0]} />
        <MBox size={[1.12, 0.72, 0.24]} color="#9E5226" outline={0.013} position={[0, 0.72, -0.34]} />
        <MBox size={[0.20, 0.56, 0.88]} color="#A85A2C" outline={0.011} position={[-0.50, 0.42, 0]} />
        <MBox size={[0.20, 0.56, 0.88]} color="#A85A2C" outline={0.011} position={[0.50, 0.42, 0]} />
      </group>
      {/* Side table with blue Kleenex box */}
      <group position={[0.05, 0, -0.82]}>
        <MBox size={[0.62, 0.62, 0.52]} color="#8C542B" outline={0.011} position={[0, 0.31, 0]} />
        <MBox size={[0.28, 0.14, 0.16]} color="#3E92D6" outline={0.007} position={[0, 0.69, 0]} />
        <mesh position={[0, 0.80, 0]} rotation={[0, 0, 0.22]}><planeGeometry args={[0.12, 0.14]} /><meshBasicMaterial color="#FFFFFF" side={THREE.DoubleSide} /></mesh>
      </group>

      {/* FOREGROUND ANCHOR PLANE: TV Interview Broadcast Camera + Detective Handcuffs Preview! */}
      <group position={[1.92, 0, 1.12]} rotation={[0, -0.62, 0]}>
        <MBox size={[0.62, 0.36, 0.34]} color="#4B5B78" outline={0.012} position={[0, 1.05, 0]} />
        <MBox size={[0.22, 0.08, 0.08]} color="#D62839" outline={0.006} position={[0, 1.27, 0]} />
        <MCyl args={[0.11, 0.085, 0.28, 20]} color="#8A9BB8" outline={0.009} position={[-0.38, 1.05, 0]} rotation={[0, 0, Math.PI / 2]} />
        <mesh position={[-0.53, 1.05, 0]} rotation={[0, -Math.PI / 2, 0]}><circleGeometry args={[0.085, 18]} /><meshBasicMaterial color="#42C8FF" toneMapped={false} /></mesh>
        <mesh position={[0.18, 1.28, 0.11]}><sphereGeometry args={[0.032, 12, 10]} /><meshBasicMaterial color="#FF2838" toneMapped={false} /></mesh>
        {[-0.28, 0, 0.28].map((dz, i) => (
          <MCyl key={i} args={[0.024, 0.024, 1.12, 10]} color="#687894" outline={0.005} position={[i === 1 ? -0.18 : 0.12, 0.50, dz * 0.7]} rotation={[dz * 0.6, 0, i === 1 ? -0.22 : 0.18]} />
        ))}
      </group>
      {/* Foreground Desk Corner on bottom-left anchoring Rick's 3-plane depth */}
      <group position={[-2.25, 0, 1.35]} rotation={[0, 0.24, 0]}>
        <MBox size={[1.45, 0.86, 0.85]} color="#C8D0DC" outline={0.013} position={[0, 0.43, 0]} />
        <group position={[0.22, 0.94, 0.08]} scale={1.45} rotation={[Math.PI / 2, 0, 0.3]}><HandcuffsProp /></group>
      </group>

      {/* Live Cast: Guilty Dan confessing to the Psychiatrist under the golden sunbeam! */}
      {showCast && (
        <>
          <RicksPerson role="dan_bar" spec={DAN_CAST.dan_bar} face="guilt" position={[-0.78, 0, 0.05]} rotY={24} armL="belly" armR="belly" />
          <RicksPerson role="therapist" spec={DAN_CAST.therapist} face="listen" position={[0.88, 0, -0.15]} rotY={-26} armL="hips" armR="hold" propR={<NotepadProp />} />
        </>
      )}
    </group>
  );
};
