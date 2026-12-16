// @ts-nocheck
/**
 * Half a Moustache — Complete Character Redesign (HalfMoustacheCast.tsx · v7)
 * Dedicated clean cartoon character engine strictly for Half a Moustache:
 *   - ZERO drooping pear-egg stomachs, ZERO floating white neck shelves, ZERO muddy cloth self-shadows
 *   - Clean flat-matte 2-step toon shading + uniform bold #0A0807 black outlines on every silhouette
 *   - Giant expressive black-ringed glossy eyes + all 22 village expressions (including talk/blink/shock/smug/pleading)
 *   - Sculpted pleated turbans & knotted cotton head-cloths (zero flat marshmallow pancakes!)
 *   - Cohesive bold-outlined cartoon arms, rounded mitten/pointing/case-grip hands & clean sandals/mojri
 *   - Preserves 100% of HalfMoustache.tsx / WeddingCast.tsx / WeddingFilm.tsx props, motion blends, wrist anchors & barber-kit grip
 */
import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const INK = '#0A0807';
const TAU = Math.PI * 2;
const UP = new THREE.Vector3(0, 1, 0);
const mix = THREE.MathUtils.lerp;
const smooth = THREE.MathUtils.smoothstep;

const TOON_RAMP = (() => {
  const t = new THREE.DataTexture(new Uint8Array([224, 246]), 2, 1, THREE.RedFormat);
  t.minFilter = THREE.NearestFilter;
  t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();

const SKULL_GEO = new THREE.SphereGeometry(0.5, 52, 36);
const ROUND_SKULL_UV_GEO = new THREE.SphereGeometry(0.5, 52, 36, -Math.PI * 0.5, Math.PI * 2, 0, Math.PI);
const UNIT_SPHERE = new THREE.SphereGeometry(1, 20, 14);

function makeFrontDecalGeo() {
  const seg = 44;
  const maxTheta = 1.06;
  const maxPhi = 1.06;
  const positions = [];
  const uvs = [];
  const indices = [];
  const R = 0.508;
  for (let iy = 0; iy <= seg; iy++) {
    const v = iy / seg;
    const lat = (v - 0.5) * 2 * maxPhi;
    for (let ix = 0; ix <= seg; ix++) {
      const u = ix / seg;
      const lon = (u - 0.5) * 2 * maxTheta;
      const cosLat = Math.cos(lat);
      positions.push(R * cosLat * Math.sin(lon), R * Math.sin(lat), R * cosLat * Math.cos(lon));
      uvs.push(u, v);
      if (iy > 0 && ix > 0) {
        const a = (iy - 1) * (seg + 1) + (ix - 1);
        const b = a + 1;
        const c = iy * (seg + 1) + (ix - 1);
        const d = c + 1;
        indices.push(a, b, c, b, d, c);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}
const FACE_DECAL_GEO = makeFrontDecalGeo();

// ------------------------------------------------------------------ 1. All 6 Village Roles (Balanced Proportions, Zero Egg Belly!)
export const HM_CAST = {
  landlord: {
    label: 'Landlord',
    // Gently plump wealthy zamindar — clean smooth silhouette (NO drooping pear-egg bulge, NO white neck shelf!)
    headD: 0.485, robeW: 0.475, robeH: 0.855, legH: 0.135,
    shoulder: 0.48, chest: 0.515, waist: 0.525, hip: 0.555, hem: 0.575, depth: 0.76, belly: 0.048,
    skin: '#E6AE7E', hairCol: '#1C120E', iris: '#563A2C', eyeScale: 0.98, browStyle: 'thick',
    hair: 'side_sweep', beard: null, mark: 'red_tilak', mole: true, earrings: 'gold_ruby',
    headwear: 'none', glasses: false, bangles: true,
    shirtCol: '#F6E5BF', lowerCol: '#F8EBC9', drapeCol: '#9B1D36', trimCol: '#ECC054', sashCol: '#742032',
    shawlDir: 1, vest: false, necklace: 'gold_locket', checkedLungi: false,
    shoeType: 'mojri', shoeCol: '#6B2C28',
  },
  barber: {
    label: 'Barber',
    // Balanced agile village craftsman (NO tiny lollipop body!)
    headD: 0.460, robeW: 0.415, robeH: 0.875, legH: 0.145,
    shoulder: 0.45, chest: 0.475, waist: 0.425, hip: 0.505, hem: 0.540, depth: 0.71, belly: 0.0,
    skin: '#D39464', hairCol: '#211512', iris: '#583D2E', eyeScale: 1.03, browStyle: 'playful',
    hair: 'quiff_side', beard: null, mark: 'none', mole: false, earrings: 'none',
    headwear: 'none', glasses: false, bangles: false,
    shirtCol: '#278A84', lowerCol: '#F0E1C4', drapeCol: '#1E6D68', trimCol: '#98D4BE', sashCol: '#1E6B66',
    shawlDir: 0, vest: false, necklace: null, checkedLungi: false,
    shoeType: 'sandal', shoeCol: '#7B472E',
  },
  groom: {
    label: 'Groom',
    // Handsome youthful wedding build
    headD: 0.455, robeW: 0.420, robeH: 0.880, legH: 0.145,
    shoulder: 0.46, chest: 0.48, waist: 0.43, hip: 0.515, hem: 0.555, depth: 0.72, belly: 0.0,
    skin: '#DDA272', hairCol: '#1E1410', iris: '#56392C', eyeScale: 1.03, browStyle: 'friendly',
    hair: 'under_hat', beard: null, mark: 'red_tilak', mole: false, earrings: 'none',
    headwear: 'wedding_turban', glasses: false, bangles: false,
    shirtCol: '#FCD98B', lowerCol: '#FFF0CC', drapeCol: '#B62640', trimCol: '#E8A83E', sashCol: '#9B2436',
    shawlDir: 1, vest: false, necklace: null, checkedLungi: false,
    shoeType: 'mojri', shoeCol: '#9A2E28',
  },
  farmer: {
    label: 'Farmer',
    // Sturdy village worker w/ real folded wrapped head-cloth (zero white marshmallow!)
    headD: 0.460, robeW: 0.425, robeH: 0.865, legH: 0.145,
    shoulder: 0.47, chest: 0.49, waist: 0.45, hip: 0.52, hem: 0.555, depth: 0.73, belly: 0.015,
    skin: '#C68456', hairCol: '#221510', iris: '#52382B', eyeScale: 1.00, browStyle: 'thick',
    hair: 'under_hat', beard: 'farmer_tache', mark: 'none', mole: false, earrings: 'none',
    headwear: 'cotton_wrap', glasses: false, bangles: false,
    shirtCol: '#65803A', lowerCol: '#ECE2CE', drapeCol: '#AE4B2C', trimCol: '#DFC285', sashCol: '#48602A',
    shawlDir: 1, vest: false, necklace: null, checkedLungi: false,
    shoeType: 'sandal', shoeCol: '#74442C',
  },
  carpenter: {
    label: 'Carpenter',
    // Lean wiry craftsman w/ crimson bandanna + pencil behind ear + clean terracotta kurta & checkered lungi!
    headD: 0.450, robeW: 0.405, robeH: 0.885, legH: 0.155,
    shoulder: 0.46, chest: 0.475, waist: 0.425, hip: 0.50, hem: 0.535, depth: 0.71, belly: 0.0,
    skin: '#B9784C', hairCol: '#20130E', iris: '#4E3528', eyeScale: 1.00, browStyle: 'thick',
    hair: 'under_hat', beard: 'ref_u_cutout', mark: 'none', mole: false, earrings: 'none',
    headwear: 'bandanna_pencil', glasses: false, bangles: false,
    shirtCol: '#A84830', lowerCol: '#385070', drapeCol: '#883824', trimCol: '#88A6C4', sashCol: '#3C5430',
    shawlDir: 0, vest: false, necklace: null, checkedLungi: true,
    shoeType: 'sandal', shoeCol: '#6D3E28',
  },
  elder: {
    label: 'Elder',
    // Tall dignified village elder w/ sculpted pleated turban, neat rounded silver beard & clean round glasses!
    headD: 0.460, robeW: 0.395, robeH: 0.945, legH: 0.160,
    shoulder: 0.445, chest: 0.465, waist: 0.445, hip: 0.51, hem: 0.545, depth: 0.72, belly: 0.015,
    skin: '#CE9268', hairCol: '#C8C2BC', iris: '#584438', eyeScale: 0.88, browStyle: 'bushy_grey',
    hair: 'under_hat', beard: 'elder_round', mark: 'none', mole: false, earrings: 'none',
    headwear: 'elder_turban', glasses: true, bangles: false,
    shirtCol: '#8FB0AE', lowerCol: '#EAE0C8', drapeCol: '#3D486B', trimCol: '#C8AE76', sashCol: '#7A6C56',
    shawlDir: 1, vest: false, necklace: null, checkedLungi: false,
    shoeType: 'sandal', shoeCol: '#744830',
  },
  clever: {
    label: 'Clever Villager',
    // Sharp, witty village detective/friend — cobalt kurta, ochre-gold angavastram, clean dhoti, playful quiff!
    headD: 0.460, robeW: 0.415, robeH: 0.880, legH: 0.145,
    shoulder: 0.455, chest: 0.48, waist: 0.425, hip: 0.505, hem: 0.540, depth: 0.71, belly: 0.0,
    skin: '#D39464', hairCol: '#211512', iris: '#583D2E', eyeScale: 1.03, browStyle: 'playful',
    hair: 'quiff_side', beard: null, mark: 'none', mole: false, earrings: 'none',
    headwear: 'none', glasses: false, bangles: false,
    shirtCol: '#2A7696', lowerCol: '#F3E5C8', drapeCol: '#D6842A', trimCol: '#F2CA68', sashCol: '#1F566E',
    shawlDir: 1, vest: false, necklace: null, checkedLungi: false,
    shoeType: 'sandal', shoeCol: '#74442C',
  },
};

const EXPRESSIONS = {
  calm:       {eyeMode: 'open',  browTilt:  0.00, browLift:  0.00, mouth: 'smile',      gazeX:  0.00, gazeY:  0.00},
  blink:      {eyeMode: 'blink', browTilt:  0.00, browLift: -0.02, mouth: 'smile',      gazeX:  0.00, gazeY:  0.00},
  pleased:    {eyeMode: 'happy', browTilt:  0.02, browLift:  0.02, mouth: 'smile',      gazeX:  0.00, gazeY:  0.00},
  pleading:   {eyeMode: 'wide',  browTilt:  0.14, browLift:  0.04, mouth: 'wavy',       gazeX:  0.00, gazeY:  0.02, sweat: true},
  wit_smirk:  {eyeMode: 'open',  browTilt: -0.04, browLift:  0.02, mouth: 'smirk',      gazeX:  0.03, gazeY:  0.01},
  smug:       {eyeMode: 'lid',   browTilt: -0.06, browLift: -0.01, mouth: 'smirk',      gazeX:  0.03, gazeY:  0.00},
  doubt:      {eyeMode: 'lid',   browTilt:  0.08, browLift:  0.00, mouth: 'wavy',       gazeX: -0.03, gazeY:  0.00},
  innocent:   {eyeMode: 'wide',  browTilt:  0.08, browLift:  0.03, mouth: 'smile',      gazeX:  0.00, gazeY:  0.02},
  idea:       {eyeMode: 'wide',  browTilt:  0.04, browLift:  0.05, mouth: 'grin',       gazeX:  0.03, gazeY:  0.03},
  laugh:      {eyeMode: 'happy', browTilt:  0.04, browLift:  0.03, mouth: 'laugh',      gazeX:  0.00, gazeY:  0.00},
  shock:      {eyeMode: 'shock', browTilt:  0.12, browLift:  0.06, mouth: 'open_o',     gazeX:  0.00, gazeY:  0.00, sweat: true},
  furious:    {eyeMode: 'angry', browTilt: -0.22, browLift: -0.03, mouth: 'anger',      gazeX:  0.00, gazeY: -0.01},
  royal:      {eyeMode: 'lid',   browTilt: -0.06, browLift: -0.01, mouth: 'level',      gazeX:  0.00, gazeY:  0.00},
  warning:    {eyeMode: 'angry', browTilt: -0.14, browLift: -0.01, mouth: 'determined', gazeX:  0.02, gazeY:  0.00},
  hesitate:   {eyeMode: 'open',  browTilt:  0.12, browLift:  0.02, mouth: 'wavy',       gazeX: -0.04, gazeY: -0.01},
  resolve:    {eyeMode: 'open',  browTilt: -0.08, browLift: -0.01, mouth: 'determined', gazeX:  0.00, gazeY:  0.00},
  worried:    {eyeMode: 'wide',  browTilt:  0.16, browLift:  0.03, mouth: 'wavy',       gazeX: -0.02, gazeY:  0.00, sweat: true},
  talk:       {eyeMode: 'open',  browTilt:  0.00, browLift:  0.00, mouth: 'open_o',     gazeX:  0.00, gazeY:  0.00},
  talk_smug:  {eyeMode: 'lid',   browTilt: -0.06, browLift: -0.01, mouth: 'open_o',     gazeX:  0.03, gazeY:  0.00},
  talk_plead: {eyeMode: 'wide',  browTilt:  0.14, browLift:  0.04, mouth: 'open_o',     gazeX:  0.00, gazeY:  0.02},
  talk_warn:  {eyeMode: 'angry', browTilt: -0.14, browLift: -0.01, mouth: 'open_o',     gazeX:  0.02, gazeY:  0.00},
  talk_royal: {eyeMode: 'lid',   browTilt: -0.06, browLift: -0.01, mouth: 'open_o',     gazeX:  0.00, gazeY:  0.00},
};

// ------------------------------------------------------------------ 2. Shared Outlined Mesh / Tube Helpers
function OutlinedMesh({geo, color, outline = 1.08, position = [0, 0, 0], rotation = [0, 0, 0], scale = [1, 1, 1]}) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={geo} castShadow>
        <meshToonMaterial color={color} gradientMap={TOON_RAMP} />
      </mesh>
      <mesh geometry={geo} scale={[outline, outline, outline]}>
        <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
      </mesh>
    </group>
  );
}

function sweep(points, widths) {
  const segments = 18;
  const sides = 16;
  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal');
  const geometry = new THREE.TubeGeometry(curve, segments, 1, sides);
  const positions = geometry.attributes.position;
  const radial = new THREE.Vector3();
  for (let ring = 0; ring <= segments; ring++) {
    const t = ring / segments;
    const center = curve.getPointAt(t);
    const upper = mix(widths[0], widths[1], smooth(t, 0, 0.50));
    const radius = mix(upper, widths[2], smooth(t, 0.47, 1));
    for (let side = 0; side <= sides; side++) {
      const index = ring * (sides + 1) + side;
      radial.fromBufferAttribute(positions, index).sub(center).multiplyScalar(radius).add(center);
      positions.setXYZ(index, radial.x, radial.y, radial.z);
    }
  }
  geometry.computeVertexNormals();
  const normal = geometry.attributes.normal;
  const edge = new THREE.Vector3();
  const opposite = new THREE.Vector3();
  for (let ring = 0; ring <= segments; ring++) {
    const a = ring * (sides + 1);
    const b = a + sides;
    edge.fromBufferAttribute(normal, a).add(opposite.fromBufferAttribute(normal, b)).normalize();
    normal.setXYZ(a, edge.x, edge.y, edge.z);
    normal.setXYZ(b, edge.x, edge.y, edge.z);
  }
  return geometry;
}

function OutlinedTube({points, widths, color, outlineT = 0.0115}) {
  const key = points.map((p) => p.toArray().join(',')).join(':') + '_' + widths.join(',');
  const mainGeo = useMemo(() => sweep(points, widths), [key]);
  const hullGeo = useMemo(() => sweep(points, widths.map((w) => w + outlineT)), [key, outlineT]);
  useEffect(() => () => {
    mainGeo.dispose();
    hullGeo.dispose();
  }, [mainGeo, hullGeo]);
  return (
    <group>
      <mesh geometry={mainGeo} castShadow>
        <meshToonMaterial color={color} gradientMap={TOON_RAMP} />
      </mesh>
      <mesh geometry={hullGeo}>
        <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
      </mesh>
    </group>
  );
}

function OutlinedTaperTube({points, rStart, rMid, rEnd, color, outlineAdd = 0.017}) {
  const key = points.map((p) => p.join(',')).join('|') + `_${rStart}_${rMid}_${rEnd}_${outlineAdd}`;
  const {mainGeo, hullGeo} = useMemo(() => {
    const build = (add) => {
      const segs = 20;
      const sides = 12;
      const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
      const g = new THREE.TubeGeometry(curve, segs, 1, sides, false);
      const pos = g.attributes.position;
      const tmp = new THREE.Vector3();
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const c0 = curve.getPointAt(t);
        const r = (t < 0.5 ? mix(rStart, rMid, t * 2) : mix(rMid, rEnd, (t - 0.5) * 2)) + add;
        for (let j = 0; j <= sides; j++) {
          const idx = i * (sides + 1) + j;
          tmp.fromBufferAttribute(pos, idx).sub(c0).multiplyScalar(Math.max(0.004, r)).add(c0);
          pos.setXYZ(idx, tmp.x, tmp.y, tmp.z);
        }
      }
      g.computeVertexNormals();
      return g;
    };
    return {mainGeo: build(0), hullGeo: build(outlineAdd)};
  }, [key]);
  useEffect(() => () => {
    mainGeo.dispose();
    hullGeo.dispose();
  }, [mainGeo, hullGeo]);
  return (
    <group>
      <mesh geometry={mainGeo}>
        <meshToonMaterial color={color} gradientMap={TOON_RAMP} />
      </mesh>
      <mesh geometry={hullGeo}>
        <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
      </mesh>
    </group>
  );
}

// ------------------------------------------------------------------ 3. Bold-Outlined Hero Curled Moustache (Full / Half / Clean!)
function BoldCurl({side}) {
  return (
    <OutlinedTaperTube
      color="#1F1215"
      rStart={0.044}
      rMid={0.040}
      rEnd={0.012}
      outlineAdd={0.017}
      points={[
        [-side * 0.012, -0.108, 0.506],
        [side * 0.095, -0.118, 0.500],
        [side * 0.215, -0.140, 0.468],
        [side * 0.305, -0.118, 0.425],
        [side * 0.335, -0.056, 0.408],
        [side * 0.295, -0.032, 0.424],
      ]}
    />
  );
}

export function BoldMoustache({headD, state = 'half'}) {
  if (state === 'clean') return null;
  return (
    <group scale={headD}>
      <BoldCurl side={-1} />
      {state === 'full' && <BoldCurl side={1} />}
    </group>
  );
}

// ------------------------------------------------------------------ 4. Expressive Head, Giant Eyes & Sculpted Village Headwear
const _wrapCache = new Map();
function paintHMWrap360(id, cfg) {
  const key = `hmv7_${id}`;
  if (_wrapCache.has(key)) return _wrapCache.get(key);

  const W = 1024, H = 512;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const c = cv.getContext('2d');

  c.fillStyle = cfg.skin;
  c.fillRect(0, 0, W, H);

  const uv = (u, v) => [u * W, (1 - v) * H];
  const drawClosedWave = (pts, fillCol, strokeW = 10) => {
    c.fillStyle = fillCol;
    c.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? c.moveTo(x, y) : c.lineTo(x, y)));
    c.closePath();
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = strokeW;
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.stroke();
  };

  const N = 160;
  // Hairline
  const pts = [[0, 0], [W, 0]];
  for (let i = N; i >= 0; i--) {
    const u = i / N;
    const frontAmt = Math.pow(Math.max(0, Math.cos((u - 0.5) * TAU)), 1.4);
    const sideAmt = Math.pow(Math.abs(Math.sin((u - 0.5) * TAU)), 1.6);
    let v;
    if (cfg.hair === 'side_sweep') {
      const notch = Math.exp(-Math.pow((u - 0.42) / 0.032, 2)) * 0.048;
      const bias = Math.sin((u - 0.44) * Math.PI * 5) * 0.020 * frontAmt;
      v = 0.36 + 0.36 * frontAmt + 0.16 * sideAmt + notch + bias;
    } else if (cfg.hair === 'quiff_side') {
      const scallop = Math.cos((u - 0.5) * Math.PI * 16) * 0.020 * frontAmt;
      const bias = Math.sin((u - 0.43) * Math.PI * 4) * 0.022 * frontAmt;
      v = 0.35 + 0.345 * frontAmt + 0.16 * sideAmt + scallop + bias;
    } else {
      v = 0.38 + 0.34 * frontAmt + 0.15 * sideAmt;
    }
    pts.push(uv(u, v));
  }
  drawClosedWave(pts, cfg.hairCol, 10);

  // Clean Rounded U-Cutout Beards (Carpenter dark beard & Elder neat rounded silver beard — ZERO chest bib!)
  if (cfg.beard === 'ref_u_cutout' || cfg.beard === 'elder_round') {
    const bPts = [[0, H], [W, H]];
    for (let i = N; i >= 0; i--) {
      const u = i / N;
      const distFront = Math.abs(u - 0.5);
      let v;
      if (distFront < 0.072) {
        const t = distFront / 0.072;
        v = 0.245 + (1 - Math.sqrt(Math.max(0, 1 - t * t))) * 0.145;
      } else if (distFront < 0.28) {
        v = 0.39 - ((distFront - 0.072) / 0.208) * 0.10;
      } else {
        v = 0.29 - ((distFront - 0.28) / 0.22) * 0.15;
      }
      bPts.push(uv(u, v));
    }
    drawClosedWave(bPts, cfg.hairCol, 10);
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  _wrapCache.set(key, tex);
  return tex;
}

const _faceCache = new Map();
export function paintHMFace(id, cfg, exprKey) {
  const key = `hmv7_${id}_${exprKey}`;
  if (_faceCache.has(key)) return _faceCache.get(key);

  const [pose,mode,lip]=exprKey.split(':');
  const basePose=EXPRESSIONS[pose] ?? EXPRESSIONS.calm;
  const expr = mode==='blink'?{...basePose,eyeMode:'blink'}:mode==='speak'?{...basePose,mouth:'open_o'}:basePose;
  const S = lip ? 512 : 1024;
  const cv = document.createElement('canvas');
  cv.width = S; cv.height = S;
  const c = cv.getContext('2d');
  c.clearRect(0, 0, S, S);

  const P = (x, y) => [(x * 0.5 + 0.5) * S, (0.5 - y * 0.5) * S];
  const px = (r) => r * 0.5 * S;
  const strokePath = (pts, lw, col = INK) => {
    c.strokeStyle = col;
    c.lineWidth = px(lw);
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.beginPath();
    pts.forEach(([x, y], i) => {
      const [sx, sy] = P(x, y);
      i === 0 ? c.moveTo(sx, sy) : c.lineTo(sx, sy);
    });
    c.stroke();
  };

  // Warm healthy cheek blush
  for (const side of [-1, 1]) {
    const [cx, cy] = P(side * 0.44, -0.15);
    c.fillStyle = 'rgba(220, 110, 82, 0.15)';
    c.beginPath(); c.ellipse(cx, cy, px(0.105), px(0.060), 0, 0, TAU); c.fill();
  }

  // Landlord's signature cheek mole!
  if (cfg.mole) {
    const [mx, my] = P(0.38, -0.26);
    c.fillStyle = '#381B14';
    c.beginPath(); c.arc(mx, my, px(0.022), 0, TAU); c.fill();
  }

  // ---- GIANT EXPRESSIVE BLACK-RINGED GLOSSY EYES (All 6 characters!)
  const es = cfg.eyeScale ?? 1.0;
  const EX = cfg.glasses ? 0.275 : 0.265 * (0.94 + es * 0.06);
  const EY = cfg.glasses ? 0.095 : 0.088;
  const baseER = (expr.eyeMode === 'wide' ? 0.236 : expr.eyeMode === 'shock' ? 0.244 : 0.226) * es;

  for (const side of [-1, 1]) {
    const cx = side * EX;
    const [sx, sy] = P(cx, EY);

    if (expr.eyeMode === 'blink') {
      c.strokeStyle = INK; c.lineWidth = px(0.038); c.lineCap = 'round';
      c.beginPath(); c.arc(sx, sy - px(0.02), px(baseER * 0.78), 0.16 * Math.PI, 0.84 * Math.PI); c.stroke();
    } else if (expr.eyeMode === 'happy') {
      c.strokeStyle = INK; c.lineWidth = px(0.042); c.lineCap = 'round';
      c.beginPath(); c.arc(sx, sy + px(0.08), px(baseER * 0.78), 1.15 * Math.PI, 1.85 * Math.PI); c.stroke();
    } else {
      c.fillStyle = '#FAF5EC';
      c.beginPath(); c.arc(sx, sy, px(baseER), 0, TAU); c.fill();

      c.save();
      c.beginPath(); c.arc(sx, sy, px(baseER - 0.008), 0, TAU); c.clip();

      const gx = expr.gazeX || 0;
      const gy = expr.gazeY || 0;
      const [px0, py0] = P(cx + gx, EY + gy - 0.01);
      const irisR = expr.eyeMode === 'shock' ? baseER * 0.48 : baseER * 0.68;
      const pupilR = expr.eyeMode === 'shock' ? baseER * 0.34 : baseER * 0.52;

      c.fillStyle = cfg.iris;
      c.beginPath(); c.arc(px0, py0, px(irisR), 0, TAU); c.fill();

      c.fillStyle = '#B8A89A';
      c.beginPath(); c.arc(px0, py0 + px(irisR * 0.20), px(irisR * 0.72), 0.15 * Math.PI, 0.85 * Math.PI); c.fill();

      c.fillStyle = '#110B09';
      c.beginPath(); c.arc(px0, py0 - px(irisR * 0.06), px(pupilR), 0, TAU); c.fill();

      c.fillStyle = '#FFFFFF';
      c.beginPath(); c.arc(px0 + px(irisR * 0.32), py0 - px(irisR * 0.30), px(irisR * 0.25), 0, TAU); c.fill();
      c.beginPath(); c.arc(px0 - px(irisR * 0.34), py0 + px(irisR * 0.24), px(irisR * 0.11), 0, TAU); c.fill();

      if (expr.eyeMode === 'lid' || expr.eyeMode === 'angry') {
        const drop = expr.eyeMode === 'angry' ? 0.24 : 0.21;
        const tilt = expr.eyeMode === 'angry' ? 0.14 : 0;
        c.fillStyle = cfg.skin;
        c.beginPath();
        c.moveTo(sx - px(baseER * 1.2), sy - px(baseER * 1.2));
        c.lineTo(sx + px(baseER * 1.2), sy - px(baseER * 1.2));
        c.lineTo(sx + px(baseER * 1.2), sy - px(baseER * (1 - drop * 2) + tilt * side));
        c.lineTo(sx - px(baseER * 1.2), sy - px(baseER * (1 - drop * 2) - tilt * side));
        c.closePath();
        c.fill();
        c.strokeStyle = INK; c.lineWidth = px(0.032);
        c.beginPath();
        c.moveTo(sx - px(baseER * 1.1), sy - px(baseER * (1 - drop * 2) - tilt * side));
        c.lineTo(sx + px(baseER * 1.1), sy - px(baseER * (1 - drop * 2) + tilt * side));
        c.stroke();
      }
      c.restore();

      c.strokeStyle = INK; c.lineWidth = px(0.036);
      c.beginPath(); c.arc(sx, sy, px(baseER), 0, TAU); c.stroke();
    }

    // ---- Expressive Eyebrows
    const bLift = (expr.browLift || 0) + (cfg.glasses ? 0.085 : 0);
    const bTilt = expr.browTilt || 0;
    const innerX = side * (EX - baseER * 0.65);
    const midX = side * (EX + baseER * 0.12);
    const outerX = side * (EX + baseER * 1.12);
    const baseY = EY + baseER + 0.050 + bLift;
    const innerY = baseY + bTilt * 0.55;
    const midY = baseY + 0.064;
    const outerY = baseY - 0.130 - bTilt * 0.25;

    const [b0x, b0y] = P(innerX, innerY);
    const [b1x, b1y] = P(midX, midY);
    const [b2x, b2y] = P(outerX, outerY);

    if (cfg.browStyle === 'bushy_grey') {
      c.lineCap = 'round';
      c.strokeStyle = INK; c.lineWidth = px(0.080);
      c.beginPath(); c.moveTo(b0x, b0y); c.quadraticCurveTo(b1x, b1y, b2x, b2y); c.stroke();
      c.strokeStyle = '#D0CAC2'; c.lineWidth = px(0.048);
      c.beginPath(); c.moveTo(b0x, b0y); c.quadraticCurveTo(b1x, b1y, b2x, b2y); c.stroke();
    } else {
      c.strokeStyle = INK;
      c.lineWidth = px(cfg.browStyle === 'thick' ? 0.046 : 0.038);
      c.lineCap = 'round';
      c.beginPath(); c.moveTo(b0x, b0y); c.quadraticCurveTo(b1x, b1y, b2x, b2y); c.stroke();
    }
  }

  // Clean comic sweat drop on shock / worried / pleading!
  if (expr.sweat) {
    const [wx, wy] = P(0.62, 0.34);
    c.fillStyle = '#9CE4FF';
    c.strokeStyle = INK;
    c.lineWidth = px(0.020);
    c.beginPath();
    c.moveTo(wx, wy - px(0.085));
    c.quadraticCurveTo(wx + px(0.055), wy + px(0.02), wx, wy + px(0.055));
    c.quadraticCurveTo(wx - px(0.055), wy + px(0.02), wx, wy - px(0.085));
    c.fill(); c.stroke();
  }

  // ---- Compact Expressive Mouth
  const MY = exprKey.endsWith(':stamp') ? -.457 : lip!==undefined && id==='landlord' ? -.425 : -.35;
  const m = expr.mouth;
  if (lip==='seal') {
    strokePath([[-.115,MY],[0,MY-.008],[.115,MY]],.042);
  } else if (lip) {
    const [w,h]={round:[.081,.099],wide:[.156,.064],open:[.148,.128],mid:[.133,.087],small:[.108,.037]}[lip];
    const [x,y]=P(0,MY+.046-h*.68);
    c.save();
    c.beginPath(); c.ellipse(x,y,px(w),px(h),0,0,TAU);
    c.fillStyle='#471522'; c.fill(); c.save(); c.clip();
    if(lip!=='round' && lip!=='small'){
      c.fillStyle='#fff6df';
      c.fillRect(x-px(w),y-px(h),px(2*w),px(h*.59));
    }
    if(h>.07){
      c.beginPath(); c.ellipse(x,y+px(h),px(.82*w),px(.51*h),0,0,TAU);
      c.fillStyle='#e06765'; c.fill();
    }
    c.restore();
    if(exprKey.endsWith(':stamp')){c.beginPath();c.ellipse(x,y,px(w),px(h),0,0,TAU)}
    c.strokeStyle=INK;c.lineWidth=px(.031);c.stroke();c.restore();
  } else if (m === 'wavy') {
    const wPts = [
      [-0.135, MY + 0.015], [-0.09, MY + 0.055], [-0.045, MY - 0.015],
      [0.0, MY + 0.045], [0.045, MY - 0.015], [0.09, MY + 0.055], [0.135, MY + 0.015],
    ];
    c.strokeStyle = INK; c.lineWidth = px(0.038); c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath();
    const [x0, y0] = P(wPts[0][0], wPts[0][1]); c.moveTo(x0, y0);
    for (let i = 1; i < wPts.length - 1; i++) {
      const [xc, yc] = P(wPts[i][0], wPts[i][1]);
      const [xn, yn] = P((wPts[i][0] + wPts[i + 1][0]) * 0.5, (wPts[i][1] + wPts[i + 1][1]) * 0.5);
      c.quadraticCurveTo(xc, yc, xn, yn);
    }
    const [xl, yl] = P(wPts[wPts.length - 1][0], wPts[wPts.length - 1][1]); c.lineTo(xl, yl);
    c.stroke();
  } else if (m === 'smile') {
    const [mx, my] = P(0, MY + 0.09);
    c.strokeStyle = INK; c.lineWidth = px(0.038); c.lineCap = 'round';
    c.beginPath(); c.arc(mx, my, px(0.132), 0.18 * Math.PI, 0.82 * Math.PI); c.stroke();
  } else if (m === 'smirk') {
    c.strokeStyle = INK; c.lineWidth = px(0.038); c.lineCap = 'round';
    const [p0x, p0y] = P(-0.11, MY - 0.01);
    const [p1x, p1y] = P(0.02, MY - 0.03);
    const [p2x, p2y] = P(0.13, MY + 0.055);
    c.beginPath(); c.moveTo(p0x, p0y); c.quadraticCurveTo(p1x, p1y, p2x, p2y); c.stroke();
  } else if (m === 'level' || m === 'determined') {
    strokePath([[-0.11, MY], [0.0, MY + (m === 'determined' ? 0.018 : 0)], [0.11, MY]], 0.038);
  } else if (m === 'open_o') {
    const [mx, my] = P(0, MY);
    c.fillStyle = '#4B151A'; c.strokeStyle = INK; c.lineWidth = px(0.036);
    c.beginPath(); c.ellipse(mx, my, px(0.072), px(0.092), 0, 0, TAU); c.fill(); c.stroke();
  } else if (m === 'grin' || m === 'laugh') {
    const [mx, my] = P(0, MY + 0.03);
    const r = m === 'laugh' ? 0.138 : 0.115;
    c.fillStyle = '#5C1820'; c.strokeStyle = INK; c.lineWidth = px(0.036);
    c.beginPath(); c.arc(mx, my, px(r), 0.05 * Math.PI, 0.95 * Math.PI); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#FFF9F0';
    c.fillRect(mx - px(r * 0.82), my + px(0.005), px(r * 1.64), px(r * 0.34));
    c.beginPath(); c.arc(mx, my, px(r), 0.05 * Math.PI, 0.95 * Math.PI); c.closePath(); c.stroke();
  } else if (m === 'anger') {
    const [mx, my] = P(0, MY - 0.08);
    c.strokeStyle = INK; c.lineWidth = px(0.040); c.lineCap = 'round';
    c.beginPath(); c.arc(mx, my, px(0.125), 1.18 * Math.PI, 1.82 * Math.PI); c.stroke();
  }

  // Forehead Tilak (Landlord & Groom!)
  if (cfg.mark === 'red_tilak') {
    const [tx, ty] = P(0, 0.44);
    c.fillStyle = '#C81E2B'; c.strokeStyle = INK; c.lineWidth = px(0.016);
    c.beginPath(); c.ellipse(tx, ty, px(0.030), px(0.076), 0, 0, TAU); c.fill(); c.stroke();
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  _faceCache.set(key, tex);
  return tex;
}

// ------------------------------------------------------------------ Sculpted Pleated Turbans & Wrapped Cotton Head-Cloths (ZERO Marshmallows!)
function makeTurbanTex(cloth, band, stripe) {
  const W = 512, H = 256;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  c.fillStyle = cloth;
  c.fillRect(0, 0, W, H);
  // Crisp diagonal woven turban wrap fold lines so turbans look like REAL wrapped cloth!
  c.strokeStyle = INK;
  c.lineWidth = 5;
  for (let i = -3; i <= 6; i++) {
    c.beginPath();
    c.moveTo(i * 92, H);
    c.lineTo(i * 92 + 120, 0);
    c.stroke();
  }
  // Subtle warm woven cloth highlight bands
  c.strokeStyle = stripe;
  c.lineWidth = 8;
  c.beginPath(); c.moveTo(0, H * 0.78); c.lineTo(W, H * 0.78); c.stroke();
  c.fillStyle = band;
  c.fillRect(0, H * 0.84, W, H * 0.16);
  c.strokeStyle = INK; c.lineWidth = 6;
  c.beginPath(); c.moveTo(0, H * 0.84); c.lineTo(W, H * 0.84); c.stroke();
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function buildLatheTurban(points, lean) {
  const g = new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), 40);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    p.setX(i, p.getX(i) + Math.max(0, y - 0.30) * lean);
  }
  g.computeVertexNormals();
  return g;
}

function HMHeadAccessories({id, cfg, state}) {
  const turbanData = useMemo(() => {
    if (cfg.headwear === 'wedding_turban') {
      return {
        geo: buildLatheTurban([[0, 0.24], [0.47, 0.24], [0.51, 0.29], [0.525, 0.37], [0.495, 0.46], [0.39, 0.53], [0.20, 0.58], [0, 0.60]], -0.08),
        tex: makeTurbanTex('#F9D482', '#A82636', '#E4A842'),
      };
    }
    if (cfg.headwear === 'cotton_wrap') {
      return {
        geo: buildLatheTurban([[0, 0.26], [0.47, 0.26], [0.51, 0.31], [0.515, 0.38], [0.46, 0.45], [0.34, 0.50], [0.16, 0.53], [0, 0.54]], 0.08),
        tex: makeTurbanTex('#EAE0C8', '#A6462C', '#D4C29E'),
      };
    }
    if (cfg.headwear === 'elder_turban') {
      return {
        geo: buildLatheTurban([[0, 0.24], [0.47, 0.24], [0.515, 0.30], [0.53, 0.39], [0.50, 0.48], [0.39, 0.55], [0.20, 0.59], [0, 0.61]], 0.12),
        tex: makeTurbanTex('#ECE5D4', '#4A5674', '#D6CCB4'),
      };
    }
    return null;
  }, [cfg.headwear]);

  useEffect(() => () => {
    turbanData?.geo.dispose();
    turbanData?.tex.dispose();
  }, [turbanData]);

  return (
    <group>
      {/* Sculpted Pleated Turban / Wrapped Cotton Head-Cloth */}
      {turbanData && (
        <group>
          <mesh geometry={turbanData.geo} castShadow>
            <meshToonMaterial map={turbanData.tex} gradientMap={TOON_RAMP} />
          </mesh>
          <mesh geometry={turbanData.geo} scale={[1.06, 1.05, 1.06]}>
            <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
          </mesh>
          {/* Wedding Turban Ruby Crest Jewel + Pearl Swag for Groom! */}
          {cfg.headwear === 'wedding_turban' && (
            <group position={[0, 0.34, 0.495]}>
              <OutlinedMesh geo={UNIT_SPHERE} color="#EAB84A" scale={[0.078, 0.088, 0.036]} outline={1.26} />
              <mesh geometry={UNIT_SPHERE} position={[0, 0, 0.034]} scale={[0.048, 0.056, 0.016]}>
                <meshBasicMaterial color="#B81C34" toneMapped={false} />
              </mesh>
              {[-1, 1].map((s) =>
                [1, 2, 3, 4].map((k) => (
                  <OutlinedMesh
                    key={`${s}_${k}`}
                    geo={UNIT_SPHERE}
                    color="#FFF4DA"
                    position={[s * (0.085 + k * 0.058), -0.025 * Math.sin(k * 0.7), -k * k * 0.011]}
                    scale={[0.024, 0.024, 0.024]}
                    outline={1.45}
                  />
                )),
              )}
            </group>
          )}
          {/* Hanging Wrapped Cloth Tail for Farmer & Elder! */}
          {(cfg.headwear === 'cotton_wrap' || cfg.headwear === 'elder_turban') && (
            <OutlinedTaperTube
              color={cfg.headwear === 'cotton_wrap' ? '#EAE0C8' : '#ECE5D4'}
              rStart={0.046} rMid={0.042} rEnd={0.024} outlineAdd={0.018}
              points={[[-0.46, 0.28, -0.05], [-0.51, 0.10, -0.10], [-0.49, -0.10, -0.12]]}
            />
          )}
        </group>
      )}

      {/* Carpenter: Knotted Crimson Cloth Bandanna + Yellow Pencil tucked behind ear! */}
      {cfg.headwear === 'bandanna_pencil' && (
        <group>
          <group position={[0, 0.23, 0]} rotation={[Math.PI / 2 - 0.06, 0, 0]}>
            <mesh castShadow>
              <torusGeometry args={[0.455, 0.060, 12, 36]} />
              <meshToonMaterial color="#BA2E28" gradientMap={TOON_RAMP} />
            </mesh>
            <mesh>
              <torusGeometry args={[0.455, 0.078, 12, 36]} />
              <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
            </mesh>
          </group>
          {/* Bandanna knot at back */}
          <OutlinedMesh geo={UNIT_SPHERE} color="#BA2E28" position={[0, 0.21, -0.49]} scale={[0.09, 0.075, 0.065]} outline={1.25} />
          {/* Carpenter's signature yellow pencil tucked cleanly behind right ear! */}
          <group position={[0.485, 0.07, 0.06]} rotation={[-0.78, 0, -0.10]}>
            <mesh castShadow><cylinderGeometry args={[0.024, 0.024, 0.44, 10]} /><meshToonMaterial color="#F8BD2C" gradientMap={TOON_RAMP} /></mesh>
            <mesh scale={[1.42, 1.04, 1.42]}><cylinderGeometry args={[0.024, 0.024, 0.44, 10]} /><meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} /></mesh>
            <mesh position={[0, 0.23, 0]}><cylinderGeometry args={[0.025, 0.025, 0.06, 10]} /><meshToonMaterial color="#E6645C" gradientMap={TOON_RAMP} /></mesh>
          </group>
        </group>
      )}

      {/* Barber: Playful sculpted swept side hair lock (zero flat dome!) */}
      {cfg.hair === 'quiff_side' && (
        <OutlinedTaperTube
          color={cfg.hairCol} rStart={0.070} rMid={0.056} rEnd={0.018} outlineAdd={0.020}
          points={[[-0.08, 0.46, 0.16], [0.14, 0.51, 0.15], [0.34, 0.44, 0.12]]}
        />
      )}

      {/* Landlord: Gold & Ruby Kundala Earrings + Iconic Bold-Outlined 3D Curled Moustache! */}
      {cfg.earrings === 'gold_ruby' && (
        <group>
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.495, -0.11, 0.05]}>
              <OutlinedMesh geo={UNIT_SPHERE} color="#F2C04E" scale={[0.048, 0.052, 0.045]} outline={1.36} />
              <OutlinedMesh geo={UNIT_SPHERE} color="#B41D32" position={[0, -0.065, 0]} scale={[0.032, 0.042, 0.030]} outline={1.45} />
            </group>
          ))}
        </group>
      )}
      {id === 'landlord' && <BoldMoustache headD={1} state={state} />}

      {/* Farmer: Friendly bold 3D moustache */}
      {cfg.beard === 'farmer_tache' && (
        <group>
          {[-1, 1].map((s) => (
            <OutlinedTaperTube
              key={s} color={cfg.hairCol} rStart={0.036} rMid={0.030} rEnd={0.014} outlineAdd={0.016}
              points={[[-s * 0.014, -0.11, 0.502], [s * 0.09, -0.12, 0.494], [s * 0.17, -0.13, 0.464]]}
            />
          ))}
        </group>
      )}

      {/* Elder: Neat silver moustache + clean thin bronze round glasses (ZERO overlap w/ brows!) */}
      {cfg.beard === 'elder_round' && (
        <group>
          {[-1, 1].map((s) => (
            <OutlinedTaperTube
              key={s} color={cfg.hairCol} rStart={0.032} rMid={0.028} rEnd={0.013} outlineAdd={0.015}
              points={[[-s * 0.014, -0.11, 0.500], [s * 0.085, -0.125, 0.492], [s * 0.15, -0.165, 0.468]]}
            />
          ))}
        </group>
      )}
      {cfg.glasses && (
        <group position={[0, 0.052, 0.522]}>
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.152, 0, -0.024]} rotation={[0, s * 0.24, 0]}>
              <mesh><torusGeometry args={[0.145, 0.011, 10, 30]} /><meshBasicMaterial color="#4A3422" toneMapped={false} /></mesh>
              <mesh position={[0, 0, -0.004]}><circleGeometry args={[0.140, 28]} /><meshBasicMaterial color="#E8F6FF" transparent opacity={0.14} depthWrite={false} /></mesh>
            </group>
          ))}
          <mesh position={[0, 0.012, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.009, 0.009, 0.045, 8]} />
            <meshBasicMaterial color="#4A3422" toneMapped={false} />
          </mesh>
        </group>
      )}
    </group>
  );
}

// ------------------------------------------------------------------ 5. Clean Smooth Village Clothes (ZERO Bulging Egg Stomach, ZERO Neck Shelf!)
function motionDrape(height, lean, sway, drop, anchoredHem = false) {
  if (anchoredHem) {
    // Cancel the torso transform at the hem and leg sockets. Blend into
    // the original torso above the woven border, for both signs of drop.
    const inverse = new THREE.Quaternion().setFromEuler(new THREE.Euler(lean, 0, sway)).invert();
    return (point) => {
      const weight = 1 - smooth(point.y / height, .25, .52);
      if (weight === 0) return point;
      const fixed = point.clone();
      fixed.y += drop;
      return point.lerp(fixed.applyQuaternion(inverse), weight);
    };
  }
  if (drop <= 0) return (p) => p;
  const joint = height * 0.65;
  const torso = new THREE.Quaternion().setFromEuler(new THREE.Euler(lean, 0, sway));
  const inverse = torso.clone().invert();
  const top = new THREE.Vector3(0, joint, 0).applyQuaternion(torso);
  const hem = new THREE.Vector3(0, drop, 0);
  const spine = new THREE.CubicBezierCurve3(
    hem,
    hem.clone().addScaledVector(UP, joint * 0.23),
    top.clone().addScaledVector(UP.clone().applyQuaternion(torso), -joint * 0.29),
    top,
  );
  const bank = new THREE.Quaternion();
  const tangent = new THREE.Vector3();
  const center = new THREE.Vector3();
  return (point) => {
    if (point.y >= joint) return point;
    const along = Math.max(0, point.y / joint);
    spine.getPoint(along, center);
    bank.setFromUnitVectors(UP, spine.getTangent(along, tangent));
    return point.setY(0).applyQuaternion(bank).add(center).applyQuaternion(inverse);
  };
}

function makeHull(geometry, margin) {
  const hull = geometry.clone();
  if (hull.attributes.uv) hull.deleteAttribute('uv');
  const pos = hull.attributes.position;
  const norm = hull.attributes.normal;
  for (let i = 0; i < pos.count; i++) {
    pos.setXYZ(i, pos.getX(i) + norm.getX(i) * margin, pos.getY(i) + norm.getY(i) * margin, pos.getZ(i) + norm.getZ(i) * margin);
  }
  return hull;
}

function buildClothStrip3D(cols, rows, samplePoint, thickness, closedU = false) {
  const positions = [];
  const indices = [];
  const stride = cols + 1;
  for (let row = 0; row <= rows; row++) {
    const v = row / rows;
    const pillow = Math.sin(Math.PI * v) * thickness;
    for (let col = 0; col <= cols; col++) {
      const u = col / cols;
      const edgeTaper = closedU ? 1 : Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, u))), 0.25);
      const p = samplePoint(u, v, pillow * edgeTaper);
      positions.push(p.x, p.y, p.z);
      if (row < rows && col < cols) {
        const a = row * stride + col;
        const b = a + stride;
        indices.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setIndex(indices);
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.computeVertexNormals();
  if (closedU) {
    const n = g.attributes.normal;
    const avg = new THREE.Vector3();
    const opp = new THREE.Vector3();
    for (let row = 0; row <= rows; row++) {
      const a = row * stride;
      const b = a + cols;
      avg.fromBufferAttribute(n, a).add(opp.fromBufferAttribute(n, b)).normalize();
      n.setXYZ(a, avg.x, avg.y, avg.z);
      n.setXYZ(b, avg.x, avg.y, avg.z);
    }
  }
  return g;
}

const _garmentTexCache = new Map();
function paintHMCloth360(id, cfg) {
  const key = `hmc7_${id}`;
  if (_garmentTexCache.has(key)) return _garmentTexCache.get(key);

  const W = 1024, H = 1024;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  const px = (u) => u * W;
  const py = (v) => (1 - v) * H;
  const LW = 9;
  const inkLine = (pts, lw = LW) => {
    c.strokeStyle = INK; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath();
    pts.forEach(([u, v], i) => (i === 0 ? c.moveTo(px(u), py(v)) : c.lineTo(px(u), py(v))));
    c.stroke();
  };

  // Upper kurta/shirt & lower pancha/lungi
  c.fillStyle = cfg.shirtCol;
  c.fillRect(0, 0, W, H);
  c.fillStyle = cfg.lowerCol;
  c.fillRect(0, py(0.49), W, py(0) - py(0.49));

  // Crisp checkered lungi weave for Carpenter!
  if (cfg.checkedLungi) {
    c.strokeStyle = 'rgba(200, 224, 245, 0.34)';
    c.lineWidth = 7;
    for (let x = 0; x < W; x += 48) { c.beginPath(); c.moveTo(x, py(0.48)); c.lineTo(x, H); c.stroke(); }
    for (let y = py(0.48); y < H; y += 48) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  }

  // Subtle vertical fold depth shadows on lower pancha/dhoti
  c.fillStyle = 'rgba(24, 14, 10, 0.075)';
  for (let i = 0; i < 5; i++) {
    const uc = (i + 0.5) / 5;
    c.fillRect(px(uc - 0.014), py(0.46), px(0.028), py(0.06) - py(0.46));
  }

  // Traditional woven hem border
  if (!cfg.checkedLungi) {
    c.fillStyle = cfg.sashCol;
    c.fillRect(0, py(0.135), W, py(0.082) - py(0.135));
    c.fillStyle = cfg.trimCol;
    c.fillRect(0, py(0.118), W, py(0.098) - py(0.118));
    inkLine([[0, 0.135], [1, 0.135]], LW * 0.85);
    inkLine([[0, 0.082], [1, 0.082]], LW * 0.85);
  }

  // Crisp pancha front pleats
  inkLine([[0.468, 0.47], [0.450, 0.135]], LW * 0.8);
  inkLine([[0.505, 0.47], [0.515, 0.135]], LW * 0.8);
  inkLine([[0.545, 0.47], [0.578, 0.135]], LW * 0.72);

  // Clean shirt placket & folded collar for Barber / Farmer / Carpenter; clean Kurta V-neck for Landlord / Groom / Elder!
  if (id === 'barber' || id === 'farmer') {
    inkLine([[0.50, 0.84], [0.50, 0.49]], LW * 0.75);
    c.fillStyle = cfg.skin;
    c.beginPath();
    c.moveTo(px(0.44), py(0.99)); c.lineTo(px(0.56), py(0.99)); c.lineTo(px(0.50), py(0.84)); c.closePath();
    c.fill(); c.strokeStyle = INK; c.lineWidth = LW; c.stroke();
    for (const s of [-1, 1]) {
      c.fillStyle = cfg.shirtCol; c.strokeStyle = INK; c.lineWidth = LW * 0.85; c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(px(0.50 + s * 0.004), py(0.85));
      c.lineTo(px(0.50 + s * 0.080), py(0.78));
      c.lineTo(px(0.50 + s * 0.108), py(0.89));
      c.lineTo(px(0.50 + s * 0.068), py(0.975));
      c.closePath(); c.fill(); c.stroke();
    }
  } else {
    // Clean V-neck / scooped kurta opening (NO giant floating white dish under chin!)
    c.fillStyle = cfg.skin;
    c.beginPath();
    c.moveTo(px(0.435), py(0.99));
    c.lineTo(px(0.565), py(0.99));
    c.lineTo(px(0.50), py(0.855));
    c.closePath();
    c.fill();
    c.strokeStyle = INK; c.lineWidth = LW; c.stroke();
    if (id === 'landlord' || id === 'groom') {
      c.strokeStyle = cfg.trimCol; c.lineWidth = 6; c.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  _garmentTexCache.set(key, tex);
  return tex;
}

// Barber's checkered shoulder towel (Tundu) — snug & bold-outlined!
function BarberCheckTowel({width, height, depth}) {
  const {geo, hull, map} = useMemo(() => {
    const path = new THREE.CatmullRomCurve3(
      [[0.46, 0.56], [0.51, 0.78], [0.40, 0.945], [0.02, 0.992], [-0.36, 0.935], [-0.47, 0.76], [-0.46, 0.54]].map(
        ([z, y]) => new THREE.Vector3(-width * 0.29, height * y, depth * z),
      ),
    );
    const g = new THREE.PlaneGeometry(1, 1, 18, 32);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i);
      const v = 0.5 - p.getY(i);
      const c0 = path.getPointAt(v);
      const tan = path.getTangentAt(v);
      const wave = 0.007 * Math.sin(14 * u + v * 2);
      p.setXYZ(i, c0.x + u * width * 0.28, c0.y - tan.z * wave, c0.z + tan.y * wave);
    }
    g.computeVertexNormals();
    const h = makeHull(g, 0.0095);

    const cv = document.createElement('canvas');
    cv.width = 128; cv.height = 256;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#F7E7C8';
    ctx.fillRect(0, 0, 128, 256);
    ctx.fillStyle = '#C45A38';
    for (let x = 0; x < 128; x += 26) ctx.fillRect(x, 0, 7, 256);
    for (let y = 0; y < 256; y += 26) ctx.fillRect(0, y, 128, 7);
    ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.strokeRect(2, 2, 124, 252);
    const m = new THREE.CanvasTexture(cv);
    m.colorSpace = THREE.SRGBColorSpace;
    m.needsUpdate = true;
    return {geo: g, hull: h, map: m};
  }, [width, height, depth]);

  useEffect(() => () => { geo.dispose(); hull.dispose(); map.dispose(); }, [geo, hull, map]);
  return (
    <group>
      <mesh geometry={geo} castShadow><meshToonMaterial map={map} side={THREE.DoubleSide} gradientMap={TOON_RAMP} /></mesh>
      <mesh geometry={hull}><meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} /></mesh>
    </group>
  );
}

// Groom's Bold-Outlined Festive Marigold & Rose Garland (Danda)!
function GroomGarland({width, height, depth}) {
  const beads = useMemo(() => {
    const out = [];
    for (const side of [-1, 1]) {
      for (let i = 0; i < 11; i++) {
        const t = i / 10;
        out.push({
          pos: [side * width * (0.055 + 0.30 * Math.sqrt(t)), height * (0.56 + 0.38 * t), depth * (0.58 - 0.32 * t) + 0.032],
          col: i % 5 < 2 ? '#BA2240' : i % 5 === 3 ? '#F6AE28' : '#FFF2CC',
        });
      }
    }
    return out;
  }, [width, height, depth]);
  return (
    <group>
      {beads.map((b, i) => (
        <OutlinedMesh key={i} geo={UNIT_SPHERE} color={b.col} position={b.pos} scale={[0.030, 0.032, 0.030]} outline={1.32} />
      ))}
    </group>
  );
}

function HMGarment({id, cfg, lean, sway, drop, anchoredHem}) {
  const width = cfg.robeW;
  const height = cfg.robeH;
  const depth = width * cfg.depth;

  const pieces = useMemo(() => {
    const pose = motionDrape(height, lean, sway, drop, anchoredHem);
    const lift = 0.085;
    const levels = [0.00, 0.015, 0.045, 0.16, 0.34, 0.47, 0.51, 0.56, 0.72, 0.89, 0.96, 0.99, 1.00];
    const radii = [
      0.00,
      cfg.hem * 0.76,
      cfg.hem * 0.98,
      cfg.hem,
      cfg.hip,
      mix(cfg.waist, cfg.hip, 0.32),
      cfg.waist,
      mix(cfg.waist, cfg.chest, 0.72),
      cfg.chest,
      cfg.shoulder,
      cfg.shoulder * 0.90,
      cfg.shoulder * 0.56,
      0.00,
    ];
    const sampleR = (v) => {
      const c = THREE.MathUtils.clamp(v, 0, 1);
      const next = Math.max(1, levels.findIndex((lv) => lv >= c));
      const low = next - 1;
      const step = (c - levels[low]) / (levels[next] - levels[low]);
      return mix(radii[low], radii[next], mix(step, step * step * (3 - 2 * step), 0.42));
    };

    // Smooth, gentle, natural cartoon silhouette — ZERO abrupt stomach bulge or neck shelf!
    const surf = (angle, v, standOff = 0) => {
      const lowerWaveAmt = smooth(v, 0.02, 0.14) * (1 - smooth(v, 0.36, 0.52));
      const ripple = Math.sin(angle * 5 + 0.4) * 0.018 * lowerWaveAmt;
      const bellyCurve = cfg.belly * smooth(v, 0.28, 0.52) * (1 - smooth(v, 0.62, 0.88)) * Math.max(0, Math.cos(angle));
      const rBase = (sampleR(v) + ripple) * width;
      const rx = rBase + standOff;
      const rz = rBase * cfg.depth + bellyCurve * width + standOff;
      const y = mix(lift, 1.0, v) * height;
      const hemWave = (1 - smooth(v, 0.0, 0.14)) * (-0.010 * height * Math.cos(angle));
      return pose(new THREE.Vector3(Math.sin(angle) * rx, y + hemWave, Math.cos(angle) * rz));
    };

    const list = [];
    const outlineM = 0.0145;
    const detailM = 0.0105;

    // 1. Main body garment shell
    const cols = 56, rows = 48;
    const positions = [], uvs = [], indices = [];
    for (let row = 0; row <= rows; row++) {
      const v = row / rows;
      for (let col = 0; col <= cols; col++) {
        const u = col / cols;
        const p = surf((u - 0.5) * TAU, v, 0);
        positions.push(p.x, p.y, p.z);
        uvs.push(u, v);
        if (row < rows && col < cols) {
          const a = row * (cols + 1) + col;
          const b = a + (cols + 1);
          indices.push(a, a + 1, b, b, a + 1, b + 1);
        }
      }
    }
    const shell = new THREE.BufferGeometry();
    shell.setIndex(indices);
    shell.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    shell.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    shell.computeVertexNormals();
    const n = shell.attributes.normal;
    const avg = new THREE.Vector3(), opp = new THREE.Vector3();
    for (let row = 0; row <= rows; row++) {
      const a = row * (cols + 1), b = a + cols;
      avg.fromBufferAttribute(n, a).add(opp.fromBufferAttribute(n, b)).normalize();
      n.setXYZ(a, avg.x, avg.y, avg.z); n.setXYZ(b, avg.x, avg.y, avg.z);
    }
    for (const row of [0, rows]) {
      const st = row * (cols + 1);
      avg.set(0, 0, 0);
      for (let col = 0; col < cols; col++) avg.add(opp.fromBufferAttribute(n, st + col));
      avg.normalize();
      for (let col = 0; col <= cols; col++) n.setXYZ(st + col, avg.x, avg.y, avg.z);
    }
    list.push({geo: shell, hull: makeHull(shell, outlineM), color: '#ffffff', map: paintHMCloth360(id, cfg)});

    const add = (geo, color, m = detailM) => list.push({geo, hull: makeHull(geo, m), color});

    // 2. Clean 3D Wrapped Waist Sash + Front Knot!
    const belt = buildClothStrip3D(
      52, 6,
      (u, v, lift_) => {
        const ang = (u - 0.5) * TAU;
        const vv = 0.495 + (v - 0.5) * 0.068 - Math.cos(ang) * 0.008;
        return surf(ang, vv, width * 0.028 + lift_);
      },
      width * 0.026,
      true,
    );
    add(belt, cfg.sashCol, detailM * 0.85);

    const trimPipe = buildClothStrip3D(
      52, 4,
      (u, v, lift_) => {
        const ang = (u - 0.5) * TAU;
        const vv = 0.495 + (v - 0.5) * 0.022 - Math.cos(ang) * 0.008;
        return surf(ang, vv, width * 0.050 + lift_);
      },
      width * 0.011,
      true,
    );
    add(trimPipe, cfg.trimCol, detailM * 0.48);

    // Cute waist knot + short hanging tie!
    const knotA = id === 'landlord' ? 0.26 : -0.24;
    const knot = new THREE.SphereGeometry(width * 0.052, 12, 10);
    const kp = surf(knotA, 0.49, width * 0.054);
    knot.translate(kp.x, kp.y, kp.z);
    add(knot, cfg.sashCol, detailM * 0.65);

    // 3. Real 3D Diagonal Shawl / Angavastram (Landlord, Groom, Farmer, Elder — cleanly tucked into waist sash!)
    if (cfg.shawlDir) {
      const bandW = id === 'landlord' ? 0.165 : 0.145;
      const evalShawl = (u, v, lift_, edgeOnly) => {
        const angle = mix(-0.74, 1.16, u);
        const vCenter = mix(0.905, 0.535, u) - Math.sin(u * Math.PI) * 0.042;
        const taper = 1 - 0.24 * smooth(u, 0.72, 1.0);
        if (edgeOnly) {
          const eo = (-bandW * 0.40 + (v - 0.5) * (bandW * 0.16)) * taper;
          return surf(angle, Math.max(0.505, vCenter + eo), width * 0.042 + lift_);
        }
        const spread = (v - 0.5) * bandW * (0.86 + 0.16 * Math.sin(u * Math.PI)) * taper;
        return surf(angle, Math.max(0.500, vCenter + spread), width * 0.026 + lift_);
      };
      add(buildClothStrip3D(32, 8, (u, v, l) => evalShawl(u, v, l, false), width * 0.026, false), cfg.drapeCol, detailM);
      add(buildClothStrip3D(32, 4, (u, v, l) => evalShawl(u, v, l, true), width * 0.010, false), cfg.trimCol, detailM * 0.46);
    }

    // 4. Landlord's Bold-Outlined 3D Gold Chain & Pendant Locket (cleanly IN FRONT of shawl!)
    if (cfg.necklace === 'gold_locket') {
      const cord = buildClothStrip3D(
        22, 4,
        (u, v, lift_) => {
          const t = u * 2 - 1;
          const ang = t * 0.42;
          const bv = 0.735 + Math.pow(Math.abs(t), 1.7) * 0.165 + (v - 0.5) * 0.015;
          return surf(ang, bv, width * 0.060 + lift_);
        },
        width * 0.010,
        false,
      );
      add(cord, '#F2C04E', detailM * 0.45);
      const locket = new THREE.SphereGeometry(width * 0.062, 16, 12);
      locket.scale(1, 1.05, 0.45);
      const lp = surf(0, 0.725, width * 0.072);
      locket.translate(lp.x, lp.y, lp.z);
      add(locket, '#F4C652', detailM * 0.62);
    }

    return list;
  }, [id, cfg, width, height, lean, sway, drop, anchoredHem]);

  useEffect(() => () => pieces.forEach(({geo, hull}) => { geo.dispose(); hull?.dispose(); }), [pieces]);

  return (
    <group>
      {pieces.map(({geo, hull, color, map}, idx) => (
        <group key={idx}>
          <mesh geometry={geo} castShadow>
            <meshToonMaterial color={color} map={map} side={THREE.DoubleSide} gradientMap={TOON_RAMP} />
          </mesh>
          {hull && (
            <mesh geometry={hull}>
              <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
            </mesh>
          )}
        </group>
      ))}
      {id === 'barber' && <BarberCheckTowel width={width} height={height} depth={depth} />}
      {id === 'groom' && <GroomGarland width={width} height={height} depth={depth} />}
    </group>
  );
}

// ------------------------------------------------------------------ 6. Cohesive Bold-Outlined Cartoon Arms, Hands, Legs & Sandals/Mojri
function wristPose(kind, side, width, height, depth, headD) {
  const x = side * width * 0.57;
  const hy = height + headD * 0.425;
  switch (kind) {
    case 'hips':   return [x + side * 0.035, height * 0.53, depth * 0.16];
    case 'belly':  return [x * 0.52, height * 0.57, depth * 0.66];
    case 'hold':   return [x + side * 0.065, height * 0.60, depth * 0.54];
    case 'show':   return [x + side * 0.14, height * 0.67, depth * 0.44];
    case 'up':     return [x + side * 0.13, height * 0.94, depth * 0.28];
    case 'finger': return [x + side * 0.14, height * 0.96, depth * 0.34];
    case 'face':   return [side * headD * 0.58, hy - headD * 0.05, depth * 0.62];
    case 'pray':   return [side * 0.058, height * 0.68, depth * 0.68];
    case 'palms':  return [x + side * 0.10, height * 0.78, depth * 0.85];
    case 'reach':  return [x * 0.80, height * 0.62, depth * 0.96];
    default:       return [x + side * 0.032, height * 0.40, depth * 0.05];
  }
}

function blendWrist(blend, side, width, height, depth, headD) {
  if (!blend) return null;
  const a = wristPose(blend.from, side, width, height, depth, headD);
  const b = wristPose(blend.to ?? blend.from, side, width, height, depth, headD);
  const u = THREE.MathUtils.clamp(blend.u ?? 1, 0, 1);
  const off = blend.off ?? [0, 0, 0];
  return [mix(a[0], b[0], u) + off[0], mix(a[1], b[1], u) + off[1], mix(a[2], b[2], u) + off[2]];
}

function elbowFor(shoulder, wrist, length, neutral, side) {
  const dir = wrist.clone().sub(shoulder);
  const halfSpan = Math.min(length, dir.length() * 0.5);
  dir.normalize();
  const pole = new THREE.Vector3(side * (neutral ? 0.22 : 0.54), neutral ? 0 : -0.52, neutral ? -0.35 : 0.12);
  pole.addScaledVector(dir, -dir.dot(pole)).normalize();
  return shoulder.clone().lerp(wrist, 0.5).addScaledVector(pole, Math.sqrt(Math.max(0, length * length - halfSpan * halfSpan)));
}

function HMArm({side, kind, blend, target, prop, cfg}) {
  const width = cfg.robeW;
  const height = cfg.robeH;
  const depth = width * cfg.depth;
  const headD = cfg.headD;

  const shoulder = new THREE.Vector3(side * width * 0.46, height * 0.885, depth * 0.015);
  const resolvedTarget = target ?? blendWrist(blend, side, width, height, depth, headD) ?? wristPose(kind, side, width, height, depth, headD);
  const wrist = new THREE.Vector3(...resolvedTarget);
  const isResting = kind === 'rest' && !blend && !target;
  const elbow = elbowFor(shoulder, wrist, height * 0.255, isResting, side);

  const radius = headD * 0.058;
  const outlineT = 0.0112;
  const handR = radius * 1.44;
  const along = wrist.clone().sub(elbow).normalize();
  const handQuat = new THREE.Quaternion().setFromUnitVectors(UP, along);
  const upperDir = elbow.clone().sub(shoulder).normalize();
  const upperQuat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), upperDir);
  const cuffPos = wrist.clone().lerp(elbow, 0.14);
  const cuffQuat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), along);

  const sleeveEnd = shoulder.clone().lerp(elbow, 0.65);
  const sleeveMid = shoulder.clone().lerp(sleeveEnd, 0.50);
  const carryCase = prop?.props?.grip === 'case';
  const activeKind = blend ? (blend.u > 0.5 ? blend.to : blend.from) : kind;
  const isPointing = activeKind === 'finger';

  return (
    <group name="Gesture">
      {/* Rounded sleeved shoulder */}
      <mesh position={shoulder.toArray()} castShadow>
        <sphereGeometry args={[radius * 1.38, 16, 12]} />
        <meshToonMaterial color={cfg.shirtCol} gradientMap={TOON_RAMP} />
      </mesh>
      <mesh position={shoulder.toArray()}>
        <sphereGeometry args={[radius * 1.38 + outlineT, 16, 12]} />
        <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
      </mesh>

      {/* Skin-toned bold-outlined tubular arm */}
      <OutlinedTube points={[shoulder, elbow, wrist]} widths={[radius * 1.02, radius * 0.92, radius * 0.85]} color={cfg.skin} outlineT={outlineT} />

      {/* Crisp village half-sleeve + neat cuff rim */}
      <OutlinedTube points={[shoulder, sleeveMid, sleeveEnd]} widths={[radius * 1.40, radius * 1.42, radius * 1.24]} color={cfg.shirtCol} outlineT={outlineT} />
      <group position={sleeveEnd.toArray()} quaternion={upperQuat.toArray()}>
        <mesh castShadow><torusGeometry args={[radius * 1.25, radius * 0.20, 8, 20]} /><meshToonMaterial color={cfg.trimCol} gradientMap={TOON_RAMP} /></mesh>
        <mesh><torusGeometry args={[radius * 1.25, radius * 0.20 + 0.0065, 8, 20]} /><meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} /></mesh>
      </group>

      {/* Landlord's gold wrist kada bangle */}
      {cfg.bangles && (
        <group position={cuffPos.toArray()} quaternion={cuffQuat.toArray()}>
          <mesh castShadow><torusGeometry args={[radius * 0.96, radius * 0.22, 10, 20]} /><meshToonMaterial color="#F2C24E" gradientMap={TOON_RAMP} /></mesh>
          <mesh><torusGeometry args={[radius * 0.96, radius * 0.22 + 0.0065, 10, 20]} /><meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} /></mesh>
        </group>
      )}

      {/* Chunky Bold-Outlined Cartoon Hand (with pointing finger & clean case-handle grip!) */}
      <group name={side === 1 ? 'Right wrist anchor' : 'Left wrist anchor'} position={wrist.toArray()}>
        <group quaternion={handQuat.toArray()}>
          <mesh position={[0, radius * 0.42, 0]} scale={[1.02, 1.08, 0.92]} castShadow>
            <sphereGeometry args={[handR, 20, 14]} />
            <meshToonMaterial color={cfg.skin} gradientMap={TOON_RAMP} />
          </mesh>
          <mesh position={[0, radius * 0.42, 0]} scale={[1.02, 1.08, 0.92]}>
            <sphereGeometry args={[handR + outlineT, 20, 14]} />
            <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
          </mesh>
          {/* Cute stylized thumb */}
          {(!isResting || prop) && (
            <group position={[-side * handR * 0.68, radius * 0.16, handR * 0.24]} rotation={[0.10, 0, side * 0.30]} scale={[0.72, 1.15, 0.80]}>
              <mesh castShadow><sphereGeometry args={[handR * 0.48, 14, 10]} /><meshToonMaterial color={cfg.skin} gradientMap={TOON_RAMP} /></mesh>
              <mesh><sphereGeometry args={[handR * 0.48 + outlineT * 0.85, 14, 10]} /><meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} /></mesh>
            </group>
          )}
          {/* Expressive cartoon pointing index finger when Barber says "pay them first!" */}
          {isPointing && (
            <group position={[-side * handR * 0.14, handR * 1.52, handR * 0.10]} rotation={[0.06, 0, -side * 0.06]}>
              <mesh castShadow><capsuleGeometry args={[handR * 0.28, handR * 1.45, 8, 12]} /><meshToonMaterial color={cfg.skin} gradientMap={TOON_RAMP} /></mesh>
              <mesh scale={[1.42, 1.10, 1.42]}><capsuleGeometry args={[handR * 0.28, handR * 1.45, 8, 12]} /><meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} /></mesh>
            </group>
          )}
        </group>
        {/* Barber's wooden case hangs cleanly right under the rounded cartoon fist! */}
        {carryCase ? <group position={[0, -handR * 0.55, 0.015]} rotation={[0, side * Math.PI / 2, 0]}>{prop}</group> : prop}
      </group>
    </group>
  );
}

// Flat-soled bold-outlined cartoon sandal / wedding mojri (ZERO uncanny 5-toe feet!)
function buildFootGeo(length, width, height) {
  const base = new THREE.SphereGeometry(1, 24, 16);
  const pos = base.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const toeFlare = 1 + 0.15 * THREE.MathUtils.clamp(z, -0.5, 1);
    pos.setXYZ(i, x * width * 0.5 * toeFlare, y < 0 ? Math.max(0, (y + 0.08) * height * 0.14) : y * height, (z + 0.28) * length * 0.5);
  }
  const merged = mergeVertices(base, 1e-4);
  base.dispose();
  merged.computeVertexNormals();
  const hull = merged.clone();
  const hp = hull.attributes.position, hn = hull.attributes.normal;
  const m = 0.0112;
  for (let i = 0; i < hp.count; i++) {
    const py = hp.getY(i), ny = hn.getY(i);
    hp.setXYZ(i, hp.getX(i) + hn.getX(i) * m, py < 0.004 && ny < -0.2 ? -0.003 : py + ny * m, hp.getZ(i) + hn.getZ(i) * m);
  }
  return {main: merged, hull};
}

function HMLeg({side, offset, socket, cfg}) {
  const [dx, dy, dz] = offset;
  const headD = cfg.headD;
  const width = cfg.robeW;
  const footLen = headD * 0.255;
  const footWid = headD * 0.158;
  const footHgt = headD * 0.098;
  const ankleR = headD * 0.056;
  const footGeo = useMemo(() => buildFootGeo(footLen, footWid, footHgt), [footLen, footWid, footHgt]);
  useEffect(() => () => { footGeo.main.dispose(); footGeo.hull.dispose(); }, [footGeo]);

  const ankleX = side * width * 0.195 + dx;
  const ankle = new THREE.Vector3(ankleX, footHgt * 0.66 + dy, 0.008 + dz);
  const mid = socket.clone().lerp(ankle, 0.52);
  mid.z += 0.008 + Math.max(0, dy) * 0.35;
  const isMojri = cfg.shoeType === 'mojri';

  return (
    <group>
      <OutlinedTube points={[socket, mid, ankle]} widths={[ankleR * 1.08, ankleR, ankleR * 0.94]} color={cfg.skin} outlineT={0.011} />
      <group position={[ankleX + side * 0.012, dy, 0.015 + dz]} rotation={[0, side * 0.26, 0]}>
        <mesh geometry={footGeo.main} castShadow>
          <meshToonMaterial color={isMojri ? cfg.shoeCol : cfg.skin} gradientMap={TOON_RAMP} />
        </mesh>
        <mesh geometry={footGeo.hull}>
          <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
        </mesh>
        {/* Crisp leather sandal strap across foot OR festive gold mojri tip! */}
        {isMojri ? (
          <group position={[0, footHgt * 0.44, footLen * 0.66]} rotation={[-0.42, 0, 0]}>
            <mesh><coneGeometry args={[footWid * 0.22, footLen * 0.28, 12]} /><meshToonMaterial color="#EAB850" gradientMap={TOON_RAMP} /></mesh>
            <mesh scale={[1.30, 1.15, 1.30]}><coneGeometry args={[footWid * 0.22, footLen * 0.28, 12]} /><meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} /></mesh>
          </group>
        ) : (
          <group position={[0, footHgt * 0.56, footLen * 0.24]} rotation={[0.18, 0, 0]}>
            <mesh scale={[1.05, 0.68, 0.55]}><torusGeometry args={[footWid * 0.46, 0.010, 8, 18, Math.PI]} /><meshToonMaterial color={cfg.shoeCol} gradientMap={TOON_RAMP} /></mesh>
            <mesh scale={[1.12, 0.78, 0.68]}><torusGeometry args={[footWid * 0.46, 0.015, 8, 18, Math.PI]} /><meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} /></mesh>
          </group>
        )}
      </group>
    </group>
  );
}

// ------------------------------------------------------------------ 7. Unified HalfMoustachePerson Export
export function HalfMoustachePerson({
  id = 'landlord',
  state = 'half',
  face = 'calm',
  rotY = 0,
  armL = 'rest',
  armR = 'rest',
  propL,
  propR,
  headPitch = 0,
  headYaw = 0,
  headRoll = 0,
  motion,
}) {
  const cfg = HM_CAST[id] ?? HM_CAST.landlord;
  const {lean = 0, drop = 0, sway = 0, leftFoot = [0, 0, 0], rightFoot = [0, 0, 0]} = motion ?? {};
  const height = cfg.robeH;
  const width = cfg.robeW;
  const depth = width * cfg.depth;
  const torsoY = cfg.legH - height * 0.085 + 0.008 - drop;
  const torsoRot = new THREE.Euler(lean, 0, sway);
  const socketLevel = 0.085 + 0.08 / height;
  const socketFor = (side) =>
    motionDrape(height, lean, sway, drop, motion?.anchoredHem)(new THREE.Vector3(side * width * 0.195, height * socketLevel, 0))
      .applyEuler(torsoRot)
      .add(new THREE.Vector3(0, torsoY, 0));

  const wrapMap = useMemo(() => paintHMWrap360(id, cfg), [id, cfg]);
  const faceMap = useMemo(() => paintHMFace(id, cfg, face), [id, cfg, face]);

  return (
    <group name={`HM · ${cfg.label}`} rotation={[0, THREE.MathUtils.degToRad(rotY), 0]}>
      <HMLeg side={-1} offset={leftFoot} socket={socketFor(-1)} cfg={cfg} />
      <HMLeg side={1} offset={rightFoot} socket={socketFor(1)} cfg={cfg} />
      <group position={[0, torsoY, 0]} rotation={[lean, 0, sway]}>
        <HMGarment id={id} cfg={cfg} lean={lean} sway={sway} drop={drop} anchoredHem={motion?.anchoredHem} />
        <HMArm side={-1} kind={armL} blend={motion?.armL} target={motion?.leftHand} prop={propL} cfg={cfg} />
        <HMArm side={1} kind={armR} blend={motion?.armR} target={motion?.rightHand} prop={propR} cfg={cfg} />

        {/* Completely round 1:1 head seated cleanly atop the kurta collar (ZERO floating white neck shelf!) */}
        <group
          position={[0, height + cfg.headD * 0.42, depth * 0.035]}
          rotation={[headPitch, headYaw, headRoll].map(THREE.MathUtils.degToRad)}
        >
          <group scale={[cfg.headD, cfg.headD, cfg.headD]}>
            <mesh geometry={ROUND_SKULL_UV_GEO} castShadow>
              <meshToonMaterial map={wrapMap} gradientMap={TOON_RAMP} />
            </mesh>
            <mesh geometry={SKULL_GEO} scale={[1.064, 1.064, 1.064]}>
              <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
            </mesh>
            <mesh geometry={FACE_DECAL_GEO}>
              <meshBasicMaterial map={faceMap} transparent alphaTest={0.05} toneMapped={false} depthWrite={false} />
            </mesh>
            <HMHeadAccessories id={id} cfg={cfg} state={state} />
          </group>
        </group>
      </group>
    </group>
  );
}
