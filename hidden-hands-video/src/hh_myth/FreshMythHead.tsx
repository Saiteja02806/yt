// @ts-nocheck
/**
 * Hidden Hands — Individualized Round-Head & Giant-Eye 3D Cartoon Head (FreshMythHead.tsx · v6)
 * Keeps the user's beloved reference grammar (round spherical head, giant black-ringed glossy eyes,
 * bold #0A0807 outlines, flat-matte shading) while giving ALL 8 characters unmistakable individuality:
 *   - Distinct eye proportions, outer eyelashes (Sarada), bushy grey elder brows (Tatacharya), stern brows (Guard)
 *   - Real 3D sculpted facial hair: curled imperial mustache (King), flowing pointed silver beard (Timmarusu),
 *     bold curled scholar mustache (Pandit), heavy square soldier jaw beard (Guard), reference U-cutout beard (Thief)
 *   - Distinct 3D hairstyles, headwear & earrings: side cowlick + rear sikha (Tenali), tall Kullayi + plume (King),
 *     bald dome + elder sikha (Tatacharya), pleated silk turban w/ side tail (Timmarusu), pleated turban + side puffs (Pandit),
 *     domed bronze helmet w/ nasal guard (Guard), framing bangs + jasmine bun + jhumka earrings (Sarada), shaggy waves (Thief)
 */
import React, {useEffect, useMemo} from 'react';
import * as THREE from 'three';

const INK = '#0A0807';
const roundSphere = new THREE.SphereGeometry(1, 24, 18);

const HEAD_TOON_RAMP = (() => {
  const t = new THREE.DataTexture(new Uint8Array([228, 255]), 2, 1, THREE.RedFormat);
  t.minFilter = THREE.NearestFilter;
  t.magFilter = THREE.NearestFilter;
  t.needsUpdate = true;
  return t;
})();

const PROFILES = {
  tenali: {
    hair: 'side_sweep', beard: null, hairCol: '#24150F', brow: '#0A0807', iris: '#5B4032',
    eyeScale: 1.03, browStyle: 'playful', lashes: false, earrings: 'kundala',
  },
  krishnadevaraya: {
    hair: 'under_hat', beard: 'royal_full', hairCol: '#20130E', brow: '#0A0807', iris: '#52382B',
    eyeScale: 0.96, browStyle: 'regal', lashes: false, earrings: 'kundala',
  },
  tatacharya: {
    hair: 'shaven', beard: null, hairCol: '#8C847E', brow: '#A49E98', iris: '#5C4438',
    eyeScale: 0.89, browStyle: 'bushy_grey', lashes: false, earrings: 'kundala',
  },
  timmarusu: {
    hair: 'under_hat', beard: 'elder_grey', hairCol: '#C4BEB8', brow: '#8E8882', iris: '#5E4B3E',
    eyeScale: 0.93, browStyle: 'elder', lashes: false, earrings: 'none',
  },
  pandit: {
    hair: 'under_hat', beard: null, hairCol: '#2A1A13', brow: '#0A0807', iris: '#5B4032',
    eyeScale: 0.97, browStyle: 'thick', lashes: false, earrings: 'kundala',
  },
  guard: {
    hair: 'under_hat', beard: 'soldier_full', hairCol: '#1E120D', brow: '#0A0807', iris: '#4B362C',
    eyeScale: 0.91, browStyle: 'stern', lashes: false, earrings: 'none',
  },
  sarada: {
    hair: 'woman_part', beard: null, hairCol: '#1C110D', brow: '#0A0807', iris: '#56392E',
    eyeScale: 1.02, browStyle: 'sleek', lashes: true, earrings: 'jhumka',
  },
  thief: {
    hair: 'wavy_full', beard: 'ref_u_cutout', hairCol: '#261710', brow: '#0A0807', iris: '#5B4032',
    eyeScale: 1.03, browStyle: 'playful', lashes: false, earrings: 'none',
  },
};

const EXPRESSIONS = {
  calm:      {eyeMode: 'open',  browTilt:  0.00, browLift:  0.00, mouth: 'smile',      gazeX:  0.00, gazeY:  0.00},
  blink:     {eyeMode: 'blink', browTilt:  0.00, browLift: -0.02, mouth: 'smile',      gazeX:  0.00, gazeY:  0.00},
  pleased:   {eyeMode: 'happy', browTilt:  0.02, browLift:  0.02, mouth: 'smile',      gazeX:  0.00, gazeY:  0.00},
  pleading:  {eyeMode: 'wide',  browTilt:  0.14, browLift:  0.04, mouth: 'wavy',       gazeX:  0.00, gazeY:  0.02},
  wit_smirk: {eyeMode: 'open',  browTilt: -0.04, browLift:  0.02, mouth: 'smirk',      gazeX:  0.03, gazeY:  0.01},
  smug:      {eyeMode: 'lid',   browTilt: -0.06, browLift: -0.02, mouth: 'smirk',      gazeX:  0.03, gazeY:  0.00},
  doubt:     {eyeMode: 'lid',   browTilt:  0.08, browLift:  0.00, mouth: 'wavy',       gazeX: -0.03, gazeY:  0.00},
  innocent:  {eyeMode: 'wide',  browTilt:  0.08, browLift:  0.03, mouth: 'smile',      gazeX:  0.00, gazeY:  0.02},
  idea:      {eyeMode: 'wide',  browTilt:  0.04, browLift:  0.05, mouth: 'grin',       gazeX:  0.03, gazeY:  0.03},
  laugh:     {eyeMode: 'happy', browTilt:  0.04, browLift:  0.03, mouth: 'laugh',      gazeX:  0.00, gazeY:  0.00},
  shock:     {eyeMode: 'shock', browTilt:  0.10, browLift:  0.06, mouth: 'open_o',     gazeX:  0.00, gazeY:  0.00},
  furious:   {eyeMode: 'angry', browTilt: -0.22, browLift: -0.03, mouth: 'anger',      gazeX:  0.00, gazeY: -0.01},
  royal:     {eyeMode: 'lid',   browTilt: -0.06, browLift: -0.01, mouth: 'level',      gazeX:  0.00, gazeY:  0.00},
  warning:   {eyeMode: 'angry', browTilt: -0.14, browLift: -0.01, mouth: 'determined', gazeX:  0.02, gazeY:  0.00},
  hesitate:  {eyeMode: 'open',  browTilt:  0.12, browLift:  0.02, mouth: 'wavy',       gazeX: -0.04, gazeY: -0.01},
  resolve:   {eyeMode: 'open',  browTilt: -0.08, browLift: -0.01, mouth: 'determined', gazeX:  0.00, gazeY:  0.00},
  worried:   {eyeMode: 'wide',  browTilt:  0.16, browLift:  0.03, mouth: 'wavy',       gazeX: -0.02, gazeY:  0.00},
  // village Short (9 Dec 2026): talking mouths, flipped with the base face on spoken words
  talk:      {eyeMode: 'open',  browTilt:  0.00, browLift:  0.00, mouth: 'open_o',     gazeX:  0.00, gazeY:  0.00},
  talk_smug: {eyeMode: 'lid',   browTilt: -0.06, browLift: -0.02, mouth: 'open_o',     gazeX:  0.03, gazeY:  0.00},
  talk_plead:{eyeMode: 'wide',  browTilt:  0.14, browLift:  0.04, mouth: 'open_o',     gazeX:  0.00, gazeY:  0.02},
  talk_warn: {eyeMode: 'angry', browTilt: -0.14, browLift: -0.01, mouth: 'open_o',     gazeX:  0.02, gazeY:  0.00},
  talk_royal:{eyeMode: 'lid',   browTilt: -0.06, browLift: -0.01, mouth: 'open_o',     gazeX:  0.00, gazeY:  0.00},
};

const SKULL_GEO = new THREE.SphereGeometry(0.5, 56, 40);
const ROUND_SKULL_UV_GEO = new THREE.SphereGeometry(0.5, 56, 40, -Math.PI * 0.5, Math.PI * 2, 0, Math.PI);

function makeFrontDecalGeo() {
  const seg = 48;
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

// ------------------------------------------------------------------ 360° Head Hair & Beard Base Wrap
const _wrapCache = new Map();
function paintHeadWrap360(role, profile, skin) {
  const key = `v6_${role}_${skin}_${profile.hair}_${profile.beard}_${profile.hairCol}`;
  if (_wrapCache.has(key)) return _wrapCache.get(key);

  const W = 1024, H = 512;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const c = cv.getContext('2d');

  c.fillStyle = skin;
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

  // ---- 1. Distinct Per-Role Hairlines
  const hairCol = profile.hairCol;
  if (profile.hair !== 'shaven') {
    const pts = [[0, 0], [W, 0]];
    const N = 160;
    for (let i = N; i >= 0; i--) {
      const u = i / N;
      const frontAmt = Math.pow(Math.max(0, Math.cos((u - 0.5) * Math.PI * 2)), 1.4);
      const sideAmt = Math.pow(Math.abs(Math.sin((u - 0.5) * Math.PI * 2)), 1.6);
      let v;
      if (profile.hair === 'wavy_full') {
        // Shaggy scalloped wavy hair fringe (Thief — reference signature!)
        const scallop = Math.cos((u - 0.5) * Math.PI * 20) * 0.026 * frontAmt;
        v = 0.34 + 0.33 * frontAmt + 0.16 * sideAmt + scallop;
      } else if (profile.hair === 'side_sweep') {
        // Tenali: asymmetric swept side-parted youthful hairline (noticeably different from Thief!)
        const partBias = Math.sin((u - 0.44) * Math.PI * 6) * 0.025 * frontAmt;
        const partNotch = Math.exp(-Math.pow((u - 0.42) / 0.032, 2)) * 0.048;
        v = 0.38 + 0.35 * frontAmt + 0.16 * sideAmt + partBias + partNotch;
      } else if (profile.hair === 'woman_part') {
        // Sarada: graceful low sweeping center-parted hairline framing both temples cleanly
        const partNotch = Math.exp(-Math.pow((u - 0.5) / 0.044, 2)) * 0.062;
        const templeSweep = -Math.exp(-Math.pow((Math.abs(u - 0.5) - 0.16) / 0.075, 2)) * 0.095;
        v = 0.22 + 0.45 * frontAmt + 0.16 * sideAmt + partNotch + templeSweep;
      } else {
        // Under-hat hairline (peeks neatly around back & temples)
        const scallop = Math.cos((u - 0.5) * Math.PI * 16) * 0.014 * frontAmt;
        v = 0.38 + 0.32 * frontAmt + 0.14 * sideAmt + scallop;
      }
      pts.push(uv(u, v));
    }
    drawClosedWave(pts, hairCol, 10);
  } else {
    // Tatacharya: gleaming clean-shaven bald front + subtle elder tuft root patch at back (u=0/1)
    for (const cu of [0.0, 1.0]) {
      const [cx, cy] = uv(cu, 0.58);
      c.fillStyle = hairCol;
      c.strokeStyle = INK;
      c.lineWidth = 8;
      c.beginPath();
      c.ellipse(cx, cy, 52, 38, 0, 0, Math.PI * 2);
      c.fill();
      c.stroke();
    }
  }

  // ---- 2. Distinct Beard Contours (Paired with 3D Sculpted Mustaches & Chin Beards!)
  if (profile.beard) {
    const bCol = profile.beard === 'elder_grey' ? '#C4BEB8' : '#24150F';
    const pts = [[0, H], [W, H]];
    const N = 160;
    for (let i = N; i >= 0; i--) {
      const u = i / N;
      const distFront = Math.abs(u - 0.5);
      let v;
      if (profile.beard === 'ref_u_cutout') {
        // Thief: Iconic reference continuous cheek beard with rounded U-cutout around mouth
        if (distFront < 0.068) {
          const t = distFront / 0.068;
          v = 0.255 + (1 - Math.sqrt(Math.max(0, 1 - t * t))) * 0.140;
        } else if (distFront < 0.28) {
          const t = (distFront - 0.068) / (0.28 - 0.068);
          v = 0.395 - t * 0.10;
        } else {
          const t = (distFront - 0.28) / 0.22;
          v = 0.295 - t * 0.15;
        }
      } else if (profile.beard === 'royal_full') {
        // Krishnadevaraya: Trim groomed royal jawline beard + neat chin framing (pairs with 3D curled imperial mustache!)
        if (distFront < 0.085) {
          const t = distFront / 0.085;
          v = 0.22 + (1 - Math.sqrt(Math.max(0, 1 - t * t))) * 0.135;
        } else if (distFront < 0.27) {
          const t = (distFront - 0.085) / (0.27 - 0.085);
          v = 0.355 - t * 0.09;
        } else {
          const t = (distFront - 0.27) / 0.23;
          v = 0.265 - t * 0.14;
        }
      } else if (profile.beard === 'elder_grey') {
        // Timmarusu: Dignified flowing silver-grey cheek-to-chin beard (pairs with 3D pointed elder chin beard!)
        if (distFront < 0.078) {
          const t = distFront / 0.078;
          v = 0.235 + (1 - Math.sqrt(Math.max(0, 1 - t * t))) * 0.145;
        } else if (distFront < 0.28) {
          const t = (distFront - 0.078) / (0.28 - 0.078);
          v = 0.38 - t * 0.11;
        } else {
          const t = (distFront - 0.28) / 0.22;
          v = 0.27 - t * 0.15;
        }
      } else {
        // Guard: Heavy squared-off soldier jawline beard (higher sideburns!)
        if (distFront < 0.072) {
          v = 0.245;
        } else if (distFront < 0.29) {
          v = 0.405 - ((distFront - 0.072) / 0.218) * 0.07;
        } else {
          v = 0.335 - ((distFront - 0.29) / 0.21) * 0.18;
        }
      }
      pts.push(uv(u, v));
    }
    drawClosedWave(pts, bCol, 10);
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

// ------------------------------------------------------------------ High-Res Front Face Painter
const _faceCache = new Map();
function paintReferenceFace(role, profile, spec, exprKey) {
  const key = `v7_${spec.profile?.eyeShape || ''}_${spec.key || role}_${role}_${exprKey}_${spec.mark || 'none'}_${spec.skin || ''}`;
  if (_faceCache.has(key)) return _faceCache.get(key);

  // 'talk:<face>' = that face with the mouth open (same eyes and brows, so only the mouth moves while speaking)
  // lip sync (9 Dec 2026): 'lipN:<face>' = that face (same eyes, brows) with mouth opening N = 0 closed .. 3 wide, or 'O' rounded
  const lipM = typeof exprKey === 'string' ? /^lip([0-3O]):(.*)$/.exec(exprKey) : null;
  const expr = lipM
    ? {...(EXPRESSIONS[lipM[2]] ?? EXPRESSIONS.calm), ...(lipM[1] === '0' ? {} : {mouth: 'lip' + lipM[1]})}
    : typeof exprKey === 'string' && exprKey.startsWith('talk:')
      ? {...(EXPRESSIONS[exprKey.slice(5)] ?? EXPRESSIONS.calm), mouth: 'open_o'}
      : (EXPRESSIONS[exprKey] ?? EXPRESSIONS.calm);
  const S = 1024;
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

  // ---- A. GIANT EXPRESSIVE REFERENCE EYES (Character-tuned scale, lashes & brows!)
  const es = profile.eyeScale ?? 1.0;
  const EX = 0.265 * (0.94 + es * 0.06);
  const EY = 0.088;
  // village cast (9 Dec 2026): eye shapes so every person is not the same big round eye
  //   round (default) | small (beady, 0.72) | narrow (shrewd slit, squashed to 0.62 high) | droopy (heavy resting lid)
  const eyeShape = profile.eyeShape ?? 'round';
  const shapeScale = eyeShape === 'small' ? 0.72 : eyeShape === 'narrow' ? 0.9 : 1;
  const eyeSquash = eyeShape === 'narrow' ? 0.62 : 1;
  const baseER = (expr.eyeMode === 'wide' ? 0.238 : (expr.eyeMode === 'shock' ? 0.246 : 0.228)) * es * shapeScale;

  for (const side of [-1, 1]) {
    const cx = side * EX;
    const [sx, sy] = P(cx, EY);

    if (expr.eyeMode === 'blink') {
      c.strokeStyle = INK;
      c.lineWidth = px(0.038);
      c.lineCap = 'round';
      c.beginPath();
      c.arc(sx, sy - px(0.02), px(baseER * 0.78), 0.16 * Math.PI, 0.84 * Math.PI);
      c.stroke();
    } else if (expr.eyeMode === 'happy') {
      c.strokeStyle = INK;
      c.lineWidth = px(0.042);
      c.lineCap = 'round';
      c.beginPath();
      c.arc(sx, sy + px(0.08), px(baseER * 0.78), 1.15 * Math.PI, 1.85 * Math.PI);
      c.stroke();
    } else {
      c.save();
      if (eyeSquash !== 1) { c.translate(sx, sy); c.scale(1, eyeSquash); c.translate(-sx, -sy); }
      // 1. Warm off-white sclera circle
      c.fillStyle = '#F7F0E4';
      c.beginPath();
      c.arc(sx, sy, px(baseER), 0, Math.PI * 2);
      c.fill();

      c.save();
      c.beginPath();
      c.arc(sx, sy, px(baseER - 0.008), 0, Math.PI * 2);
      c.clip();

      // 2. Soulful iris + dark pupil + double white catchlights + lower crescent
      const gx = expr.gazeX || 0;
      const gy = expr.gazeY || 0;
      const [px0, py0] = P(cx + gx, EY + gy - 0.01);
      const irisR = expr.eyeMode === 'shock' ? baseER * 0.48 : baseER * 0.68;
      const pupilR = expr.eyeMode === 'shock' ? baseER * 0.34 : baseER * 0.52;

      c.fillStyle = profile.iris;
      c.beginPath();
      c.arc(px0, py0, px(irisR), 0, Math.PI * 2);
      c.fill();

      c.fillStyle = '#B8A89A';
      c.beginPath();
      c.arc(px0, py0 + px(irisR * 0.20), px(irisR * 0.72), 0.15 * Math.PI, 0.85 * Math.PI);
      c.fill();

      c.fillStyle = '#110B09';
      c.beginPath();
      c.arc(px0, py0 - px(irisR * 0.06), px(pupilR), 0, Math.PI * 2);
      c.fill();

      c.fillStyle = '#FFFFFF';
      c.beginPath();
      c.arc(px0 + px(irisR * 0.32), py0 - px(irisR * 0.30), px(irisR * 0.25), 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.arc(px0 - px(irisR * 0.34), py0 + px(irisR * 0.24), px(irisR * 0.11), 0, Math.PI * 2);
      c.fill();

      // Character-distinct resting lid + expression lid (shrewd Tatacharya, regal King, stern Guard)
      const roleLid = eyeShape === 'droopy' ? 0.2 : profile.browStyle === 'bushy_grey' ? 0.17 : profile.browStyle === 'stern' ? 0.15 : 0;
      if (expr.eyeMode === 'lid' || expr.eyeMode === 'angry' || roleLid > 0) {
        const drop = expr.eyeMode === 'angry' ? 0.34 : expr.eyeMode === 'lid' ? 0.24 : roleLid;
        const tilt = expr.eyeMode === 'angry' ? side * 0.16 : profile.browStyle === 'stern' ? side * 0.06 : 0;
        c.fillStyle = spec.skin ?? '#D89F6E';
        c.beginPath();
        c.moveTo(sx - px(baseER * 1.2), sy - px(baseER * 1.2));
        c.lineTo(sx + px(baseER * 1.2), sy - px(baseER * 1.2));
        c.lineTo(sx + px(baseER * 1.2), sy - px(baseER * (1 - drop * 2) - tilt * side));
        c.lineTo(sx - px(baseER * 1.2), sy - px(baseER * (1 - drop * 2) + tilt * side));
        c.closePath();
        c.fill();
        c.strokeStyle = INK;
        c.lineWidth = px(0.032);
        c.beginPath();
        c.moveTo(sx - px(baseER * 1.1), sy - px(baseER * (1 - drop * 2) + tilt * side));
        c.lineTo(sx + px(baseER * 1.1), sy - px(baseER * (1 - drop * 2) - tilt * side));
        c.stroke();
      }
      c.restore();

      // Bold circular black outline around eye
      c.strokeStyle = INK;
      c.lineWidth = px(0.036);
      c.beginPath();
      c.arc(sx, sy, px(baseER), 0, Math.PI * 2);
      c.stroke();
      c.restore();

      // Graceful curved outer eyelashes for Sarada!
      if (profile.lashes) {
        const lx1 = cx + side * baseER * 0.86;
        const ly1 = EY + baseER * 0.44;
        strokePath([[lx1, ly1], [lx1 + side * 0.075, ly1 + 0.055]], 0.024, INK);
        const lx2 = cx + side * baseER * 0.96;
        const ly2 = EY + baseER * 0.18;
        strokePath([[lx2, ly2], [lx2 + side * 0.070, ly2 + 0.032]], 0.022, INK);
      }

      // Soft wise elder under-eye smile crease for Timmarusu
      if (profile.browStyle === 'elder') {
        const [ux, uy] = P(cx + side * 0.02, EY - baseER - 0.025);
        c.strokeStyle = '#7A543B';
        c.lineWidth = px(0.015);
        c.lineCap = 'round';
        c.beginPath();
        c.arc(ux, uy - px(0.05), px(baseER * 0.42), 0.25 * Math.PI, 0.75 * Math.PI);
        c.stroke();
      }
    }

    // ---- B. CHARACTER-DISTINCT EYEBROWS
    const bLift = expr.browLift || 0;
    const bTilt = expr.browTilt || 0;
    const innerX = side * (EX - baseER * 0.65);
    const midX = side * (EX + baseER * 0.12);
    const outerX = side * (EX + baseER * 1.12);
    const baseY = EY + baseER + 0.048 + bLift;
    const sternBias = profile.browStyle === 'stern' ? -0.06 : 0;
    const innerY = baseY + bTilt * 0.55 + sternBias;
    const midY = baseY + (profile.browStyle === 'stern' ? 0.02 : 0.065);
    const outerY = baseY - (profile.browStyle === 'stern' ? 0.06 : 0.135) - bTilt * 0.25;

    const [b0x, b0y] = P(innerX, innerY);
    const [b1x, b1y] = P(midX, midY);
    const [b2x, b2y] = P(outerX, outerY);

    if (profile.browStyle === 'bushy_grey') {
      // Tatacharya: unmistakable thick bushy silver-grey elder eyebrows outlined in black!
      c.lineCap = 'round';
      c.strokeStyle = INK;
      c.lineWidth = px(0.088);
      c.beginPath(); c.moveTo(b0x, b0y); c.quadraticCurveTo(b1x, b1y, b2x, b2y); c.stroke();
      c.strokeStyle = '#BEB8B0';
      c.lineWidth = px(0.054);
      c.beginPath(); c.moveTo(b0x, b0y); c.quadraticCurveTo(b1x, b1y, b2x, b2y); c.stroke();
    } else if (profile.browStyle === 'elder') {
      c.lineCap = 'round';
      c.strokeStyle = INK;
      c.lineWidth = px(0.062);
      c.beginPath(); c.moveTo(b0x, b0y); c.quadraticCurveTo(b1x, b1y, b2x, b2y); c.stroke();
      c.strokeStyle = '#C8C2BC';
      c.lineWidth = px(0.036);
      c.beginPath(); c.moveTo(b0x, b0y); c.quadraticCurveTo(b1x, b1y, b2x, b2y); c.stroke();
    } else {
      const lw =
        profile.browStyle === 'regal' || profile.browStyle === 'stern' ? 0.052 :
        profile.browStyle === 'thick' ? 0.048 :
        profile.browStyle === 'sleek' ? 0.028 : 0.038;
      c.strokeStyle = profile.brow;
      c.lineWidth = px(lw);
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(b0x, b0y);
      c.quadraticCurveTo(b1x, b1y, b2x, b2y);
      c.stroke();
    }
  }

  // ---- C. COMPACT CENTERED EXPRESSIVE MOUTH (Positioned cleanly beneath eyes & any mustache!)
  const MY = -0.35;
  const m = expr.mouth;
  if (m === 'wavy') {
    const wPts = [
      [-0.135, MY + 0.015], [-0.09, MY + 0.055], [-0.045, MY - 0.015],
      [0.0, MY + 0.045], [0.045, MY - 0.015], [0.09, MY + 0.055], [0.135, MY + 0.015],
    ];
    c.strokeStyle = INK;
    c.lineWidth = px(0.038);
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.beginPath();
    const [x0, y0] = P(wPts[0][0], wPts[0][1]);
    c.moveTo(x0, y0);
    for (let i = 1; i < wPts.length - 1; i++) {
      const [xc, yc] = P(wPts[i][0], wPts[i][1]);
      const [xn, yn] = P((wPts[i][0] + wPts[i + 1][0]) * 0.5, (wPts[i][1] + wPts[i + 1][1]) * 0.5);
      c.quadraticCurveTo(xc, yc, xn, yn);
    }
    const [xl, yl] = P(wPts[wPts.length - 1][0], wPts[wPts.length - 1][1]);
    c.lineTo(xl, yl);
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
    strokePath([[-0.11, MY], [0.0, MY + (m === 'determined' ? 0.018 : 0.0)], [0.11, MY]], 0.038);
  } else if (m === 'lip1' || m === 'lip2' || m === 'lip3' || m === 'lipO') {
    // speaking mouths: dark mouth with upper teeth and tongue, sized by how loud the syllable is
    const [mx, my] = P(0, MY + 0.005);
    const [w, h] = m === 'lip1' ? [0.105, 0.030] : m === 'lip2' ? [0.110, 0.058] : m === 'lip3' ? [0.118, 0.088] : [0.066, 0.078];
    c.save();
    c.beginPath(); c.ellipse(mx, my, px(w), px(h), 0, 0, Math.PI * 2); c.closePath();
    c.fillStyle = '#4B151A'; c.fill();
    c.clip();
    if (m !== 'lip1') {
      c.fillStyle = '#FFF9F0'; c.fillRect(mx - px(w), my - px(h), px(w * 2), px(h * 0.42));          // upper teeth
      c.fillStyle = '#D8646A'; c.beginPath(); c.ellipse(mx, my + px(h * 0.85), px(w * 0.62), px(h * 0.5), 0, 0, Math.PI * 2); c.fill();   // tongue
    }
    c.restore();
    c.strokeStyle = INK; c.lineWidth = px(0.034);
    c.beginPath(); c.ellipse(mx, my, px(w), px(h), 0, 0, Math.PI * 2); c.stroke();
  } else if (m === 'open_o') {
    const [mx, my] = P(0, MY);
    c.fillStyle = '#4B151A';
    c.strokeStyle = INK; c.lineWidth = px(0.036);
    c.beginPath(); c.ellipse(mx, my, px(0.072), px(0.090), 0, 0, Math.PI * 2); c.fill(); c.stroke();
  } else if (m === 'grin' || m === 'laugh') {
    const [mx, my] = P(0, MY + 0.03);
    const r = m === 'laugh' ? 0.138 : 0.112;
    c.fillStyle = '#5C1820';
    c.strokeStyle = INK; c.lineWidth = px(0.036);
    c.beginPath(); c.arc(mx, my, px(r), 0.05 * Math.PI, 0.95 * Math.PI); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#FFF9F0';
    c.fillRect(mx - px(r * 0.82), my + px(0.005), px(r * 1.64), px(r * 0.34));
    c.beginPath(); c.arc(mx, my, px(r), 0.05 * Math.PI, 0.95 * Math.PI); c.closePath(); c.stroke();
  } else if (m === 'anger') {
    const [mx, my] = P(0, MY - 0.08);
    c.strokeStyle = INK; c.lineWidth = px(0.040); c.lineCap = 'round';
    c.beginPath(); c.arc(mx, my, px(0.125), 1.18 * Math.PI, 1.82 * Math.PI); c.stroke();
  }

  // ---- D. AUTHENTIC SACRED FOREHEAD MARKS
  const mark = spec.mark || 'none';
  if (mark === 'bottu') {
    const [bx, by] = P(0, 0.34);
    c.fillStyle = '#C81D2B'; c.strokeStyle = INK; c.lineWidth = px(0.016);
    c.beginPath(); c.arc(bx, by, px(0.048), 0, Math.PI * 2); c.fill(); c.stroke();
  } else if (mark.startsWith('namam')) {
    const w = mark === 'namam_bold' ? 0.072 : 0.050;
    const lw = mark === 'namam_bold' ? 0.036 : 0.025;
    const pts = [[-w, 0.56], [-w * 0.82, 0.38], [0, 0.34], [w * 0.82, 0.38], [w, 0.56]];
    strokePath(pts, lw + 0.016, INK);
    strokePath(pts, lw, '#FFFFFF');
    strokePath([[0, 0.56], [0, 0.38]], lw * 0.58, '#D21E28');
  } else if (mark === 'vibhuti') {
    for (const vy of [0.36, 0.43, 0.50]) {
      strokePath([[-0.125, vy], [0, vy + 0.014], [0.125, vy]], 0.026, INK);
      strokePath([[-0.125, vy], [0, vy + 0.014], [0.125, vy]], 0.016, '#FAF6EE');
    }
    const [kx, ky] = P(0, 0.43);
    c.fillStyle = '#D21E28'; c.beginPath(); c.arc(kx, ky, px(0.028), 0, Math.PI * 2); c.fill();
  } else if (mark === 'royal_tilak' || mark === 'sandal_tilak' || mark === 'red_tilak') {
    const col = mark === 'sandal_tilak' ? '#E4BE6A' : '#C81E2B';
    const [tx, ty] = P(0, 0.44);
    c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = px(0.016);
    c.beginPath(); c.ellipse(tx, ty, px(0.028), px(0.072), 0, 0, Math.PI * 2); c.fill(); c.stroke();
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  _faceCache.set(key, tex);
  return tex;
}

// ------------------------------------------------------------------ Shared 3D Outlined Sculpt Helpers
function OutlinedMesh({geo, color, outline = 1.075, position = [0, 0, 0], rotation = [0, 0, 0], scale = [1, 1, 1]}) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshToonMaterial color={color} gradientMap={HEAD_TOON_RAMP} />
      </mesh>
      <mesh geometry={geo} scale={[outline, outline, outline]}>
        <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
      </mesh>
    </group>
  );
}

function OutlinedTaperTube({points, rStart, rMid, rEnd, color, outlineAdd = 0.020}) {
  const key = points.map((p) => p.join(',')).join('|') + `_${rStart}_${rMid}_${rEnd}_${outlineAdd}`;
  const {mainGeo, hullGeo} = useMemo(() => {
    const build = (add) => {
      const segs = 16;
      const sides = 12;
      const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
      const g = new THREE.TubeGeometry(curve, segs, 1, sides, false);
      const pos = g.attributes.position;
      const tmp = new THREE.Vector3();
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const c0 = curve.getPointAt(t);
        const r = (t < 0.5
          ? THREE.MathUtils.lerp(rStart, rMid, t * 2)
          : THREE.MathUtils.lerp(rMid, rEnd, (t - 0.5) * 2)) + add;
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
      <mesh geometry={mainGeo} castShadow>
        <meshToonMaterial color={color} gradientMap={HEAD_TOON_RAMP} />
      </mesh>
      <mesh geometry={hullGeo}>
        <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
      </mesh>
    </group>
  );
}

// ------------------------------------------------------------------ 3D Sculpted Facial Hair (Mustaches & Pointed Beards!)
function RoleFacialHair3D({role, hairCol}) {
  // Emperor Krishnadevaraya: Bold 3D upturned curled imperial handlebar mustache!
  if (role === 'krishnadevaraya') {
    return (
      <group>
        {[-1, 1].map((s) => (
          <OutlinedTaperTube
            key={s}
            color="#20130E"
            rStart={0.038} rMid={0.031} rEnd={0.011} outlineAdd={0.018}
            points={[
              [-s * 0.014, -0.105, 0.504],
              [s * 0.085, -0.118, 0.495],
              [s * 0.165, -0.115, 0.468],
              [s * 0.215, -0.072, 0.440],
            ]}
          />
        ))}
      </group>
    );
  }

  // Visiting Pandit: Bold 3D curled-up scholar mustache (clean chin — instantly distinct!)
  if (role === 'pandit') {
    return (
      <group>
        {[-1, 1].map((s) => (
          <OutlinedTaperTube
            key={s}
            color="#22140E"
            rStart={0.044} rMid={0.036} rEnd={0.013} outlineAdd={0.018}
            points={[
              [-s * 0.014, -0.108, 0.504],
              [s * 0.095, -0.122, 0.494],
              [s * 0.185, -0.112, 0.462],
              [s * 0.228, -0.068, 0.432],
            ]}
          />
        ))}
      </group>
    );
  }

  // Mahamantri Timmarusu: Dignified 3D flowing pointed silver-grey elder beard + wise drooping mustache!
  if (role === 'timmarusu') {
    return (
      <group>
        {/* Drooping wise silver-grey mustache */}
        {[-1, 1].map((s) => (
          <OutlinedTaperTube
            key={s}
            color="#C4BEB8"
            rStart={0.036} rMid={0.030} rEnd={0.014} outlineAdd={0.017}
            points={[
              [-s * 0.014, -0.105, 0.502],
              [s * 0.085, -0.125, 0.492],
              [s * 0.155, -0.175, 0.465],
            ]}
          />
        ))}
        {/* Pointed flowing 3D elder chin beard extending below the round chin! */}
        <group position={[0, -0.455, 0.155]} rotation={[0.25, 0, 0]}>
          <mesh castShadow>
            <coneGeometry args={[0.175, 0.26, 20]} />
            <meshToonMaterial color="#C4BEB8" gradientMap={HEAD_TOON_RAMP} />
          </mesh>
          <mesh scale={[1.14, 1.09, 1.14]}>
            <coneGeometry args={[0.175, 0.26, 20]} />
            <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
          </mesh>
        </group>
      </group>
    );
  }

  // Palace Guard: Thick stern flat soldier handlebar mustache
  if (role === 'guard') {
    return (
      <group>
        {[-1, 1].map((s) => (
          <OutlinedTaperTube
            key={s}
            color="#1E120D"
            rStart={0.042} rMid={0.036} rEnd={0.018} outlineAdd={0.018}
            points={[
              [-s * 0.014, -0.105, 0.504],
              [s * 0.095, -0.112, 0.495],
              [s * 0.180, -0.122, 0.462],
            ]}
          />
        ))}
      </group>
    );
  }

  return null;
}

// ------------------------------------------------------------------ 3D Gold Earrings (Kundala & Jhumka)
function RoleEarrings({type}) {
  if (type === 'kundala') {
    return (
      <group>
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.495, -0.075, 0.02]} rotation={[0, Math.PI / 2, 0]}>
            <mesh castShadow>
              <torusGeometry args={[0.056, 0.018, 10, 20]} />
              <meshToonMaterial color="#EDC054" gradientMap={HEAD_TOON_RAMP} />
            </mesh>
            <mesh>
              <torusGeometry args={[0.056, 0.031, 10, 20]} />
              <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
            </mesh>
          </group>
        ))}
      </group>
    );
  }
  if (type === 'jhumka') {
    return (
      <group>
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.495, -0.095, 0.03]}>
            {/* Upper gold stud */}
            <OutlinedMesh geo={roundSphere} color="#F2C85B" scale={[0.032, 0.032, 0.032]} outline={1.45} />
            {/* Cute dangling bell-shaped jhumka dome */}
            <group position={[0, -0.062, 0]}>
              <mesh castShadow>
                <coneGeometry args={[0.052, 0.085, 16]} />
                <meshToonMaterial color="#EDC054" gradientMap={HEAD_TOON_RAMP} />
              </mesh>
              <mesh scale={[1.26, 1.18, 1.26]}>
                <coneGeometry args={[0.052, 0.085, 16]} />
                <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
              </mesh>
            </group>
            {/* Pearl drop underneath */}
            <OutlinedMesh geo={roundSphere} color="#FFF6E6" position={[0, -0.115, 0]} scale={[0.024, 0.024, 0.024]} outline={1.55} />
          </group>
        ))}
      </group>
    );
  }
  return null;
}

// ------------------------------------------------------------------ 3D Indian Headwear & Distinct Sculpted Hair Locks
function ridgeHat(points, lean) {
  const g = new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), 48);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    p.setX(i, p.getX(i) + Math.max(0, y - 0.34) * lean);
  }
  g.computeVertexNormals();
  return g;
}

const HATS = {
  krishnadevaraya: {
    cloth: '#862E42', lip: '#E5AE44', lean: -0.24, ring: 0.480,
    points: [[0, 0.28], [0.46, 0.28], [0.49, 0.31], [0.47, 0.38], [0.41, 0.48], [0.33, 0.61], [0.22, 0.74], [0.10, 0.82], [0, 0.85]],
  },
  timmarusu: {
    cloth: '#E0D0B6', lip: '#B88D56', lean: 0.14, ring: 0.512,
    points: [[0, 0.23], [0.47, 0.23], [0.52, 0.29], [0.535, 0.37], [0.515, 0.45], [0.42, 0.52], [0.24, 0.57], [0, 0.59]],
  },
  pandit: {
    cloth: '#D06830', lip: '#ECC06A', lean: -0.12, ring: 0.505,
    points: [[0, 0.23], [0.48, 0.23], [0.53, 0.30], [0.555, 0.39], [0.525, 0.48], [0.41, 0.55], [0.22, 0.60], [0, 0.62]],
  },
  guard: {
    cloth: '#4A6474', lip: '#CFA052', lean: 0.00, ring: 0.496,
    points: [[0, 0.24], [0.48, 0.24], [0.505, 0.28], [0.485, 0.37], [0.41, 0.48], [0.25, 0.56], [0, 0.59]],
  },
};

function RoleHeadwear({role, hairCol, hatSpec, hairExtra = true, plainBun = false}) {
  // hatSpec (village cast): null = no hat; {shape, cloth, lip} = reuse a hat shape in new colours (8 Dec 2026)
  const custom = hatSpec !== undefined;
  const hat = hatSpec === null ? null : hatSpec ? {...HATS[hatSpec.shape ?? role], ...hatSpec} : HATS[role];
  if (custom) role = hatSpec ? '__custom' : (hairExtra ? role : '__none');
  const hatGeo = useMemo(() => (hat ? ridgeHat(hat.points, hat.lean) : null), [hat]);
  useEffect(() => () => hatGeo?.dispose(), [hatGeo]);

  if (hat && hatGeo) {
    const y = hat.points[2][1] + 0.015;
    return (
      <group>
        <OutlinedMesh geo={hatGeo} color={hat.cloth} outline={1.06} />
        <group position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh castShadow>
            <torusGeometry args={[hat.ring, 0.025, 10, 36]} />
            <meshToonMaterial color={hat.lip} gradientMap={HEAD_TOON_RAMP} />
          </mesh>
          <mesh>
            <torusGeometry args={[hat.ring, 0.041, 10, 36]} />
            <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
          </mesh>
        </group>

        {/* Krishnadevaraya: Gold finial, ruby crest brooch + sweeping royal white-gold feather kalgi */}
        {role === 'krishnadevaraya' && (
          <>
            <OutlinedMesh geo={roundSphere} color="#E8B244" position={[-0.10, 0.85, 0.01]} scale={[0.06, 0.065, 0.06]} outline={1.28} />
            <OutlinedMesh geo={roundSphere} color="#E2A83C" position={[-0.02, 0.42, 0.46]} scale={[0.072, 0.098, 0.036]} outline={1.22} />
            <mesh geometry={roundSphere} position={[-0.02, 0.425, 0.496]} scale={[0.042, 0.060, 0.016]}>
              <meshBasicMaterial color="#B82A46" />
            </mesh>
            {/* Royal swept crest plume (kalgi) */}
            <OutlinedTaperTube
              color="#FFF2D6" rStart={0.024} rMid={0.056} rEnd={0.018} outlineAdd={0.020}
              points={[[-0.02, 0.48, 0.44], [-0.04, 0.68, 0.42], [0.05, 0.86, 0.34]]}
            />
          </>
        )}

        {/* Timmarusu: Draped silk turban pleat band + hanging left-side cloth tail */}
        {role === 'timmarusu' && (
          <>
            <OutlinedTaperTube
              color="#D4C2A5" rStart={0.048} rMid={0.042} rEnd={0.024} outlineAdd={0.020}
              points={[[-0.48, 0.28, -0.04], [-0.52, 0.08, -0.10], [-0.50, -0.14, -0.12]]}
            />
            <OutlinedMesh geo={roundSphere} color="#D8AA58" position={[0.0, 0.41, 0.47]} scale={[0.065, 0.055, 0.03]} outline={1.25} />
          </>
        )}

        {/* Pandit: Pleated saffron turban cross-wrap + two cute dark 3D side hair puffs peeking out! */}
        {role === 'pandit' && (
          <>
            {[-1, 1].map((s) => (
              <OutlinedMesh
                key={s}
                geo={roundSphere}
                color={hairCol}
                position={[s * 0.485, 0.145, 0.06]}
                scale={[0.085, 0.095, 0.085]}
                outline={1.24}
              />
            ))}
            <OutlinedTaperTube
              color="#E8B666" rStart={0.024} rMid={0.028} rEnd={0.024} outlineAdd={0.016}
              points={[[-0.36, 0.32, 0.36], [0.0, 0.44, 0.48], [0.36, 0.50, 0.30]]}
            />
          </>
        )}

        {/* Guard: Helmet top spike + curved bronze nasal guard */}
        {role === 'guard' && (
          <>
            <OutlinedMesh geo={roundSphere} color="#D4A454" position={[0, 0.62, 0]} scale={[0.048, 0.105, 0.048]} outline={1.28} />
            <OutlinedTaperTube
              color="#C89B54" rStart={0.026} rMid={0.022} rEnd={0.018} outlineAdd={0.015}
              points={[[0, 0.31, 0.49], [0, 0.19, 0.515], [0, 0.10, 0.51]]}
            />
          </>
        )}
      </group>
    );
  }

  // Tenali Ramakrishna: Playful 3D swept side hair cowlick + rear braided sikha topknot!
  if (role === 'tenali') {
    return (
      <group>
        {/* Playful swept side cowlick lock breaking the circle silhouette! */}
        <OutlinedTaperTube
          color={hairCol} rStart={0.068} rMid={0.052} rEnd={0.018} outlineAdd={0.022}
          points={[[0.12, 0.47, 0.18], [0.28, 0.51, 0.16], [0.40, 0.45, 0.14]]}
        />
        <group position={[0.02, 0.32, -0.44]}>
          <OutlinedMesh geo={roundSphere} color={hairCol} scale={[0.115, 0.10, 0.115]} outline={1.18} />
          <OutlinedMesh geo={roundSphere} color={hairCol} position={[0.02, -0.02, -0.085]} scale={[0.08, 0.125, 0.08]} rotation={[0.35, 0, -0.18]} outline={1.20} />
        </group>
      </group>
    );
  }

  // Rajaguru Tatacharya: Longer orthodox elder rear silver-grey sikha ponytail!
  if (role === 'tatacharya') {
    return (
      <group position={[0.0, 0.28, -0.45]}>
        <OutlinedMesh geo={roundSphere} color={hairCol} scale={[0.115, 0.105, 0.115]} outline={1.20} />
        <OutlinedTaperTube
          color={hairCol} rStart={0.068} rMid={0.056} rEnd={0.022} outlineAdd={0.022}
          points={[[0, 0, -0.04], [0.02, -0.08, -0.16], [0.05, -0.24, -0.18]]}
        />
      </group>
    );
  }

  // Sarada: Soft 3D framing cheek hair locks + sculpted rear jasmine koppu bun!
  if (role === 'sarada') {
    return (
      <group>
        {/* Cute sculpted side hair waves framing her round face */}
        {[-1, 1].map((s) => (
          <OutlinedTaperTube
            key={s}
            color={hairCol} rStart={0.064} rMid={0.056} rEnd={0.036} outlineAdd={0.020}
            points={[
              [s * 0.34, 0.36, 0.20],
              [s * 0.46, 0.14, 0.14],
              [s * 0.47, -0.12, 0.04],
            ]}
          />
        ))}
        {/* Full rear koppu bun ringed with white jasmine flowers (mallepulu) */}
        <group position={[0, -0.03, -0.49]}>
          <OutlinedMesh geo={roundSphere} color={hairCol} scale={[0.21, 0.195, 0.175]} outline={1.12} />
          {!plainBun && Array.from({length: 8}, (_, i) => {
            const a = (i * Math.PI) / 4;
            return (
              <OutlinedMesh
                key={i}
                geo={roundSphere}
                color="#FFF5E2"
                position={[Math.cos(a) * 0.17, Math.sin(a) * 0.155, -0.082]}
                scale={[0.038, 0.038, 0.030]}
                outline={1.30}
              />
            );
          })}
        </group>
      </group>
    );
  }

  // Thief: Subtle shaggy dark hair crown tufts matching the tousled reference look!
  if (role === 'thief') {
    return (
      <group>
        <OutlinedMesh geo={roundSphere} color={hairCol} position={[-0.14, 0.475, 0.06]} scale={[0.14, 0.075, 0.12]} outline={1.22} />
        <OutlinedMesh geo={roundSphere} color={hairCol} position={[0.12, 0.48, 0.04]} scale={[0.15, 0.078, 0.12]} outline={1.22} />
      </group>
    );
  }
  return null;
}

export function FreshMythHead({role, spec, face, width, height, depth}) {
  const base = PROFILES[role] ?? PROFILES.tenali;
  const profile = useMemo(() => (spec?.profile ? {...base, ...spec.profile} : base), [base, spec?.profile]);
  const skin = spec?.skin ?? '#D89F6E';
  const D = Math.min(width, height);

  const wrapMap = useMemo(() => paintHeadWrap360(role, profile, skin), [role, profile, skin]);
  const faceMap = useMemo(() => paintReferenceFace(role, profile, spec ?? {}, face ?? 'calm'), [role, profile, spec, face]);

  return (
    <group scale={[D, D, D]}>
      <mesh geometry={ROUND_SKULL_UV_GEO} name="Round head" castShadow receiveShadow>
        <meshToonMaterial map={wrapMap} gradientMap={HEAD_TOON_RAMP} />
      </mesh>
      <mesh geometry={SKULL_GEO} scale={[1.064, 1.064, 1.064]}>
        <meshBasicMaterial color={INK} side={THREE.BackSide} toneMapped={false} />
      </mesh>
      <mesh geometry={FACE_DECAL_GEO} name="Expressive reference face">
        <meshBasicMaterial map={faceMap} transparent alphaTest={0.05} toneMapped={false} depthWrite={false} />
      </mesh>
      <RoleFacialHair3D role={spec?.facialHair ?? role} hairCol={profile.hairCol} />
      <RoleEarrings type={profile.earrings} />
      <RoleHeadwear plainBun={spec?.garment?.plainCloth === true} role={role} hairCol={profile.hairCol} hatSpec={spec?.hat} hairExtra={spec?.hairExtra ?? true} />
    </group>
  );
}
