// @ts-nocheck
/**
 * Rick's Background Sets & 3D VFX Kit for Three.js (RicksSetVFX.tsx)
 * Direct Three.js port of `.agents/skills/ricks-sets-and-3d-vfx/`:
 *   - Tactile procedural Canvas2D PBR textures (diffuse + bump maps) for Mode A & Mode B sets
 *   - 5 Dual-Tone Rick's Lighting Moods (warm amber vs electric cobalt, mint sunbeam, sunset tarmac, thermal vault)
 *   - Signature 3D VFX: SunbeamWedge, LampLightCone, DustMotes, GlintGoldBar + StarSparkle,
 *     ThermalPipeVFX, ImpactBurstLines, WallClock3D, WallSconce3D, StenciledCrate3D, NeonSign3D
 */
import * as THREE from 'three';
import React, {useMemo} from 'react';
import {RicksInked, ricksToonMat, PLUM_HEX, PLUM_BASIC} from './RicksThreeKit';

// ------------------------------------------------------------------ 1. Cached Procedural PBR Textures (Diffuse + Bump)
const _cache = {};
const makeTex = (key, w, h, drawFn, {repeat = [1, 1], srgb = true} = {}) => {
  const fullKey = `${key}_${repeat.join('x')}_${srgb}`;
  if (_cache[fullKey]) return _cache[fullKey];
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  drawFn(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = 8;
  t.needsUpdate = true;
  _cache[fullKey] = t;
  return t;
};

// Deterministic hash so procedural textures never flicker across frames
const h2 = (x, y) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
};

/** Brick / Terracotta / Cobalt Facade Wall (returns {map, bumpMap}) */
export const makeBrickTex = (baseHex, mortarHex, repeat = [3, 2], toneVar = 18) => {
  const bc = new THREE.Color(baseHex).convertLinearToSRGB();
  const r0 = Math.round(bc.r * 255), g0 = Math.round(bc.g * 255), b0 = Math.round(bc.b * 255);
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));

  const map = makeTex(`brick_m_${baseHex}_${mortarHex}_${toneVar}`, 512, 512, (c, W, H) => {
    c.fillStyle = mortarHex;
    c.fillRect(0, 0, W, H);
    const rows = 8, cols = 4, rh = H / rows, cw = W / cols, gap = 6;
    for (let r = 0; r < rows; r++) {
      const ox = (r % 2) * (cw * 0.5);
      for (let col = -1; col <= cols; col++) {
        const n = (h2(col + r * 13, r * 7) - 0.5) * 2 * toneVar;
        const x = col * cw + ox + gap * 0.5;
        const y = r * rh + gap * 0.5;
        const bw = cw - gap, bh = rh - gap;
        c.fillStyle = `rgb(${clamp(r0 + n)},${clamp(g0 + n * 0.85)},${clamp(b0 + n * 0.75)})`;
        c.fillRect(x, y, bw, bh);
        // Subtle top bevel highlight + bottom shadow for tactile 3D relief
        c.fillStyle = 'rgba(255,248,235,0.12)';
        c.fillRect(x, y, bw, 4);
        c.fillStyle = 'rgba(18,10,20,0.18)';
        c.fillRect(x, y + bh - 5, bw, 5);
        // Subtle surface speckle
        for (let k = 0; k < 14; k++) {
          const sx = x + h2(col * 31 + k, r * 19) * bw;
          const sy = y + h2(r * 23 + k, col * 17) * bh;
          c.fillStyle = k % 2 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)';
          c.fillRect(sx, sy, 4, 3);
        }
      }
    }
  }, {repeat, srgb: true});

  const bumpMap = makeTex(`brick_b_${baseHex}`, 512, 512, (c, W, H) => {
    c.fillStyle = '#222222';
    c.fillRect(0, 0, W, H);
    const rows = 8, cols = 4, rh = H / rows, cw = W / cols, gap = 6;
    for (let r = 0; r < rows; r++) {
      const ox = (r % 2) * (cw * 0.5);
      for (let col = -1; col <= cols; col++) {
        const x = col * cw + ox + gap * 0.5;
        const y = r * rh + gap * 0.5;
        const lum = 195 + Math.round((h2(col + 3, r + 5) - 0.5) * 40);
        c.fillStyle = `rgb(${lum},${lum},${lum})`;
        c.fillRect(x, y, cw - gap, rh - gap);
      }
    }
  }, {repeat, srgb: false});

  return {map, bumpMap};
};

/** Mode B Graphic Cinderblock / Painted Tile Wall (like Rick's Mint Office!) */
export const makeCinderblockTex = (baseHex, groutHex = '#2D5A44', repeat = [4, 2.5]) => {
  const bc = new THREE.Color(baseHex).convertLinearToSRGB();
  const r0 = Math.round(bc.r * 255), g0 = Math.round(bc.g * 255), b0 = Math.round(bc.b * 255);
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));

  const map = makeTex(`cinder_m_${baseHex}_${groutHex}`, 512, 512, (c, W, H) => {
    c.fillStyle = groutHex;
    c.fillRect(0, 0, W, H);
    const rows = 8, cols = 4, rh = H / rows, cw = W / cols, gap = 5;
    for (let r = 0; r < rows; r++) {
      const ox = (r % 2) * (cw * 0.5);
      for (let col = -1; col <= cols; col++) {
        const n = (h2(col * 9 + r, r * 11) - 0.5) * 14;
        const x = col * cw + ox + gap * 0.5;
        const y = r * rh + gap * 0.5;
        c.fillStyle = `rgb(${clamp(r0 + n)},${clamp(g0 + n)},${clamp(b0 + n)})`;
        c.fillRect(x, y, cw - gap, rh - gap);
        c.fillStyle = 'rgba(255,255,255,0.09)';
        c.fillRect(x, y, cw - gap, 3);
      }
    }
  }, {repeat, srgb: true});

  const bumpMap = makeTex(`cinder_b`, 512, 512, (c, W, H) => {
    c.fillStyle = '#303030';
    c.fillRect(0, 0, W, H);
    const rows = 8, cols = 4, rh = H / rows, cw = W / cols, gap = 5;
    for (let r = 0; r < rows; r++) {
      const ox = (r % 2) * (cw * 0.5);
      for (let col = -1; col <= cols; col++) {
        c.fillStyle = '#D8D8D8';
        c.fillRect(col * cw + ox + gap * 0.5, r * rh + gap * 0.5, cw - gap, rh - gap);
      }
    }
  }, {repeat, srgb: false});

  return {map, bumpMap};
};

/** Rich Warm Wood Planks (Mode A Pub / Floors / Wainscot / Bar Counter) */
export const makeWoodPlankTex = (baseHex = '#8C4E22', seamHex = '#381B0A', repeat = [2, 2], rows = 6) => {
  const bc = new THREE.Color(baseHex).convertLinearToSRGB();
  const r0 = Math.round(bc.r * 255), g0 = Math.round(bc.g * 255), b0 = Math.round(bc.b * 255);
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));

  const map = makeTex(`wood_m_${baseHex}_${rows}`, 512, 512, (c, W, H) => {
    c.fillStyle = seamHex;
    c.fillRect(0, 0, W, H);
    const rh = H / rows;
    for (let r = 0; r < rows; r++) {
      const n = (h2(r * 7, 11) - 0.5) * 28;
      const y = r * rh + 3;
      const bh = rh - 6;
      c.fillStyle = `rgb(${clamp(r0 + n)},${clamp(g0 + n * 0.72)},${clamp(b0 + n * 0.45)})`;
      c.fillRect(0, y, W, bh);
      // Organic wood grain streaks
      for (let g = 0; g < 16; g++) {
        const gy = y + h2(r * 19 + g, g * 5) * bh;
        c.fillStyle = g % 2 ? 'rgba(255,215,155,0.11)' : 'rgba(35,14,4,0.14)';
        c.fillRect(0, gy, W, 2 + h2(g, r) * 3);
      }
      // Subtle board end joints
      const jx = ((r * 173 + 90) % (W - 80)) + 40;
      c.fillStyle = seamHex;
      c.fillRect(jx, y, 4, bh);
      // Warm top chamfer gleam
      c.fillStyle = 'rgba(255,232,190,0.14)';
      c.fillRect(0, y, W, 2.5);
    }
  }, {repeat, srgb: true});

  const bumpMap = makeTex(`wood_b_${rows}`, 512, 512, (c, W, H) => {
    c.fillStyle = '#252525';
    c.fillRect(0, 0, W, H);
    const rh = H / rows;
    for (let r = 0; r < rows; r++) {
      c.fillStyle = '#CCCCCC';
      c.fillRect(0, r * rh + 3, W, rh - 6);
      for (let g = 0; g < 14; g++) {
        c.fillStyle = g % 2 ? '#E2E2E2' : '#AEAEAE';
        c.fillRect(0, r * rh + 4 + (g / 14) * (rh - 8), W, 2);
      }
    }
  }, {repeat, srgb: false});

  return {map, bumpMap};
};

/** Glossy Checkered / Grid Floor Tiles (Bank Lobby, Data Center, Sidewalk, Penthouse) */
export const makeTileFloorTex = (colA, colB, groutHex = '#1A2438', repeat = [6, 6], cells = 4) => {
  const map = makeTex(`tile_m_${colA}_${colB}_${cells}`, 512, 512, (c, W, H) => {
    c.fillStyle = groutHex;
    c.fillRect(0, 0, W, H);
    const s = W / cells, gap = 5;
    for (let r = 0; r < cells; r++) {
      for (let col = 0; col < cells; col++) {
        const x = col * s + gap * 0.5, y = r * s + gap * 0.5;
        c.fillStyle = (r + col) % 2 === 0 ? colA : colB;
        c.fillRect(x, y, s - gap, s - gap);
        c.fillStyle = 'rgba(255,255,255,0.08)';
        c.fillRect(x, y, s - gap, 4);
      }
    }
  }, {repeat, srgb: true});

  const bumpMap = makeTex(`tile_b_${cells}`, 512, 512, (c, W, H) => {
    c.fillStyle = '#2A2A2A';
    c.fillRect(0, 0, W, H);
    const s = W / cells, gap = 5;
    for (let r = 0; r < cells; r++) {
      for (let col = 0; col < cells; col++) {
        c.fillStyle = '#E0E0E0';
        c.fillRect(col * s + gap * 0.5, r * s + gap * 0.5, s - gap, s - gap);
      }
    }
  }, {repeat, srgb: false});

  return {map, bumpMap};
};

/** Sky Gradient Backdrop Texture (Sunset Tarmac / Midnight Cobalt / Tropical Dusk) */
export const makeSkyTex = (stops, sun = null, stars = false) =>
  makeTex(`sky_${stops.join('_')}_${sun ? sun.join('_') : 'no'}_${stars}`, 1024, 512, (c, W, H) => {
    const grd = c.createLinearGradient(0, 0, 0, H);
    stops.forEach((hex, idx) => grd.addColorStop(idx / Math.max(1, stops.length - 1), hex));
    c.fillStyle = grd;
    c.fillRect(0, 0, W, H);
    if (stars) {
      for (let i = 0; i < 140; i++) {
        const sx = h2(i * 13, 5) * W;
        const sy = h2(i * 7, 19) * H * 0.55;
        const sr = 0.8 + h2(i, 31) * 1.8;
        c.fillStyle = `rgba(255,248,220,${0.35 + h2(i, 41) * 0.65})`;
        c.beginPath();
        c.arc(sx, sy, sr, 0, Math.PI * 2);
        c.fill();
      }
    }
    if (sun) {
      const [ux, uy, r, col] = sun;
      const gx = ux * W, gy = uy * H;
      const rg = c.createRadialGradient(gx, gy, r * 0.15, gx, gy, r * 3.5);
      rg.addColorStop(0, '#FFFCE0');
      rg.addColorStop(0.25, col);
      rg.addColorStop(1, 'rgba(255,160,70,0)');
      c.fillStyle = rg;
      c.fillRect(0, 0, W, H);
    }
  }, {repeat: [1, 1], srgb: true});

// ------------------------------------------------------------------ 2. Signature Rick's 3D VFX Components

/** Volumetric Golden Sunbeam Wedge (exact Three.js port of Rick's Office Sunbeam!) */
export const SunbeamWedge = ({position = [0, 2, -1], rotation = [0, 0, -0.32], size = [4.6, 1.45], color = '#FFE366', opacity = 0.34}) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      col: {value: new THREE.Color(color)},
      op: {value: opacity},
    },
    vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform vec3 col; uniform float op; varying vec2 vUv;
void main() {
  float xFade = smoothstep(0.0, 0.12, vUv.x) * (1.0 - smoothstep(0.55, 1.0, vUv.x));
  float yEdge = smoothstep(0.0, 0.06, vUv.y) * (1.0 - smoothstep(0.94, 1.0, vUv.y));
  // Subtle Venetian blind streaks inside beam
  float slats = 0.86 + 0.14 * sin(vUv.y * 28.0);
  gl_FragColor = vec4(col, op * xFade * yEdge * slats);
#include <colorspace_fragment>
}`,
  }), [color, opacity]);

  return (
    <mesh position={position} rotation={rotation} material={mat}>
      <planeGeometry args={size} />
    </mesh>
  );
};

/** Soft Volumetric Lamp / Sconce / Pendant Light Cone (zero noisy fog!) */
export const LampLightCone = ({position = [0, 2, 0], topR = 0.12, botR = 1.25, height = 2.2, color = '#FFBE55', opacity = 0.22}) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {col: {value: new THREE.Color(color)}, op: {value: opacity}},
    vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform vec3 col; uniform float op; varying vec2 vUv;
void main() {
  float y = clamp(vUv.y, 0.001, 1.0);
  float fade = pow(y, 1.35) * smoothstep(0.0, 0.24, y);
  gl_FragColor = vec4(col, op * fade);
#include <colorspace_fragment>
}`,
  }), [color, opacity]);

  return (
    <mesh position={[position[0], position[1] - height * 0.5, position[2]]} material={mat}>
      <cylinderGeometry args={[topR, botR, height, 28, 1, true]} />
    </mesh>
  );
};

/** Floating Golden Dust Motes inside sunbeams & lanterns */
export const DustMotes = ({center = [0, 1.4, 0], spread = [3.6, 2.0, 2.0], count = 38, color = '#FFE9A3', size = 0.022}) => {
  const pts = useMemo(() => {
    const out = [];
    for (let i = 0; i < count; i++) {
      out.push([
        center[0] + (h2(i * 11, 3) - 0.5) * spread[0],
        center[1] + (h2(i * 17, 7) - 0.5) * spread[1],
        center[2] + (h2(i * 23, 13) - 0.5) * spread[2],
        0.55 + h2(i, 29) * 0.9,
      ]);
    }
    return out;
  }, [center.join(), spread.join(), count]);

  return (
    <group>
      {pts.map(([x, y, z, s], i) => (
        <mesh key={i} position={[x, y, z]}>
          <sphereGeometry args={[size * s, 8, 6]} />
          <meshBasicMaterial color={color} transparent opacity={0.52} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
};

/** 4-Point Crisp Rick's Star Sparkle Sprite (for gold bullion, VIP bling, ATM glint!) */
export const StarSparkle = ({position = [0, 0, 0], scale = 0.28, color = '#FFF3B0'}) => {
  const tex = useMemo(() => makeTex(`star_${color}`, 128, 128, (c, W, H) => {
    const cx = W / 2, cy = H / 2;
    const rg = c.createRadialGradient(cx, cy, 2, cx, cy, W * 0.34);
    rg.addColorStop(0, '#FFFFFF');
    rg.addColorStop(0.35, color);
    rg.addColorStop(1, 'rgba(255,220,100,0)');
    c.fillStyle = rg;
    c.fillRect(0, 0, W, H);
    // Crisp 4-point diamond spikes
    c.fillStyle = '#FFFFFF';
    for (const ang of [0, Math.PI / 2]) {
      c.save();
      c.translate(cx, cy);
      c.rotate(ang);
      c.beginPath();
      c.moveTo(0, -W * 0.46);
      c.lineTo(5, 0);
      c.lineTo(0, W * 0.46);
      c.lineTo(-5, 0);
      c.closePath();
      c.fill();
      c.restore();
    }
  }, {repeat: [1, 1], srgb: true}), [color]);

  return (
    <sprite position={position} scale={[scale, scale, 1]}>
      <spriteMaterial map={tex} transparent blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
    </sprite>
  );
};

/** Saturated Rick's Glint-Gold Bullion Bar (rich amber front + blazing bevel gleam, NEVER washed-out cream!) */
export const GlintGoldBar = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, sparkle = false}) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.13, -0.045); s.lineTo(0.13, -0.045);
    s.lineTo(0.10, 0.045); s.lineTo(-0.10, 0.045); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {depth: 0.10, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.010, bevelSegments: 3});
    g.center();
    return g;
  }, []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#F59B0B',
    emissive: '#D87400',
    emissiveIntensity: 0.42,
    metalness: 0.72,
    roughness: 0.22,
  }), []);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <RicksInked geo={geo} mat={mat} outline={0.006} />
      {/* Thin glowing top edge glint */}
      <mesh position={[0, 0.052, 0]}>
        <boxGeometry args={[0.17, 0.008, 0.075]} />
        <meshBasicMaterial color="#FFF0A0" toneMapped={false} />
      </mesh>
      {sparkle && <StarSparkle position={[0.09, 0.08, 0.06]} scale={0.28} />}
    </group>
  );
};

/** Rick's Signature Thermal Heat-Shift Transfer Pipe (Violet -> Hot Orange -> Blazing Yellow!) */
export const ThermalPipeVFX = ({position = [0, 0, 0], length = 1.6, radius = 0.055}) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec2 vUv;
void main() {
  float t = vUv.y;
  vec3 c1 = vec3(0.78, 0.16, 1.00); // Neon violet
  vec3 c2 = vec3(1.00, 0.46, 0.06); // Hot orange
  vec3 c3 = vec3(1.00, 0.94, 0.24); // Blazing yellow
  vec3 col = t < 0.5 ? mix(c1, c2, t * 2.0) : mix(c2, c3, (t - 0.5) * 2.0);
  // Bright energy pulse bands (clamped away from 0 to avoid D3D11 pow(0) NaN!)
  float pulse = 0.85 + 0.35 * pow(max(0.5 + 0.5 * sin(t * 25.0), 0.001), 4.0);
  gl_FragColor = vec4(col * pulse * 1.25, 1.0);
}`,
  }), []);

  return (
    <group position={position}>
      <mesh rotation={[0, 0, -Math.PI / 2]} material={mat}>
        <cylinderGeometry args={[radius, radius, length, 24]} />
      </mesh>
      {/* Glowing data energy rings along pipe */}
      {[-0.45, 0.0, 0.45].map((x, i) => (
        <mesh key={i} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[radius * 2.4, 0.018, 12, 24]} />
          <meshBasicMaterial color={i === 0 ? '#D946FF' : i === 1 ? '#FF8826' : '#FFEE44'} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
};

/** Rick's Iconic Red-Rimmed Mode B Wall Clock (settable hour/minute!) */
export const WallClock3D = ({position = [0, 2.2, -1], radius = 0.26, hour = 1, minute = 2, rimColor = '#D93832'}) => {
  const faceTex = useMemo(() => makeTex(`clock_${hour}_${minute}`, 256, 256, (c, W, H) => {
    const cx = W / 2, cy = H / 2, R = W * 0.46;
    c.fillStyle = '#FDFBF4';
    c.beginPath(); c.arc(cx, cy, R, 0, Math.PI * 2); c.fill();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      c.strokeStyle = PLUM_HEX;
      c.lineWidth = i % 3 === 0 ? 7 : 4;
      c.beginPath();
      c.moveTo(cx + Math.cos(a) * R * 0.78, cy + Math.sin(a) * R * 0.78);
      c.lineTo(cx + Math.cos(a) * R * 0.92, cy + Math.sin(a) * R * 0.92);
      c.stroke();
    }
    // Hour & Minute hands
    const ha = ((hour % 12) + minute / 60) / 12 * Math.PI * 2 - Math.PI / 2;
    const ma = (minute / 60) * Math.PI * 2 - Math.PI / 2;
    c.lineCap = 'round';
    c.strokeStyle = PLUM_HEX; c.lineWidth = 10;
    c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(ha) * R * 0.52, cy + Math.sin(ha) * R * 0.52); c.stroke();
    c.lineWidth = 7;
    c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(ma) * R * 0.76, cy + Math.sin(ma) * R * 0.76); c.stroke();
    // Red second hand
    c.strokeStyle = '#D93832'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(0.7) * R * 0.80, cy + Math.sin(0.7) * R * 0.80); c.stroke();
    c.fillStyle = PLUM_HEX; c.beginPath(); c.arc(cx, cy, 9, 0, Math.PI * 2); c.fill();
  }, {repeat: [1, 1], srgb: true}), [hour, minute]);

  const rimGeo = useMemo(() => { const g = new THREE.CylinderGeometry(radius, radius, 0.06, 32); g.rotateX(Math.PI / 2); return g; }, [radius]);
  const rimMat = useMemo(() => ricksToonMat(rimColor), [rimColor]);

  return (
    <group position={position}>
      <RicksInked geo={rimGeo} mat={rimMat} outline={0.011} />
      <mesh position={[0, 0, 0.032]}>
        <circleGeometry args={[radius * 0.84, 32]} />
        <meshBasicMaterial map={faceTex} />
      </mesh>
    </group>
  );
};

/** Rick's Signature Glowing Wall Sconce (casts hot amber focal pool on cobalt or wood walls!) */
export const WallSconce3D = ({position = [0, 2.3, -1], coneHeight = 2.0, color = '#FFCA66'}) => {
  const shadeGeo = useMemo(() => new THREE.CylinderGeometry(0.11, 0.21, 0.22, 24), []);
  const shadeMat = useMemo(() => ricksToonMat('#FFF0C8', {tint: 0.15, shadowLo: 0.90}), []);
  return (
    <group position={position}>
      <RicksInked geo={shadeGeo} mat={shadeMat} outline={0.009} />
      <mesh position={[0, -0.07, 0]}>
        <sphereGeometry args={[0.075, 16, 12]} />
        <meshBasicMaterial color="#FFF6C4" toneMapped={false} />
      </mesh>
      <LampLightCone position={[0, -0.08, 0.08]} topR={0.14} botR={1.15} height={coneHeight} color={color} opacity={0.26} />
      <pointLight position={[0, -0.18, 0.35]} color="#FFBE5C" intensity={4.8} distance={6.0} decay={1.6} />
    </group>
  );
};

/** 3D Radiating Comic Shock / Impact Burst Lines (exact Rick's shock accent!) */
export const ImpactBurstLines = ({position = [0, 1.5, 0], radius = 0.55, count = 7, color = PLUM_HEX}) => {
  const lines = useMemo(() => {
    const out = [];
    for (let i = 0; i < count; i++) {
      const a = -Math.PI * 0.15 + (i / (count - 1)) * (Math.PI * 1.3);
      out.push(a);
    }
    return out;
  }, [count]);

  return (
    <group position={position}>
      {lines.map((a, i) => (
        <mesh key={i} position={[Math.cos(a) * radius, Math.sin(a) * radius, 0]} rotation={[0, 0, a - Math.PI / 2]}>
          <boxGeometry args={[0.022, 0.20, 0.022]} />
          <meshBasicMaterial color={color} />
        </mesh>
      ))}
    </group>
  );
};

/** Diegetic Glowing Neon / Framed 3D Sign */
export const NeonSign3D = ({position = [0, 2, -1], size = [1.4, 0.42], text, subtext = '', border = '#FF5A36', textCol = '#FFE066', bg = '#150F1A', rotation = [0, 0, 0]}) => {
  const tex = useMemo(() => makeTex(`neon_${text}_${subtext}_${border}`, 512, 180, (c, W, H) => {
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    c.strokeStyle = border; c.lineWidth = 10; c.strokeRect(10, 10, W - 20, H - 20);
    const fs = text.length > 11 ? (subtext ? 44 : 50) : (subtext ? 54 : 64);
    c.fillStyle = textCol; c.font = `bold ${fs}px Arial`; c.textAlign = 'center';
    c.fillText(text, W / 2, subtext ? 92 : 112);
    if (subtext) {
      c.fillStyle = '#FFFFFF'; c.font = 'bold 26px Arial';
      c.fillText(subtext, W / 2, 144);
    }
  }, {repeat: [1, 1], srgb: true}), [text, subtext, border, textCol, bg]);

  const boxGeo = useMemo(() => new THREE.BoxGeometry(size[0] + 0.08, size[1] + 0.08, 0.09), [size.join()]);
  const boxMat = useMemo(() => ricksToonMat('#221A2A'), []);

  return (
    <group position={position} rotation={rotation}>
      <RicksInked geo={boxGeo} mat={boxMat} outline={0.008} />
      <mesh position={[0, 0, 0.05]}>
        <planeGeometry args={size} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  );
};
