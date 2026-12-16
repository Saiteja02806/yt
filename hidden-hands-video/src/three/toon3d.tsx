// @ts-nocheck
// Hidden Hands 3D character kit (v3). Real 3D in code: sphere heads, capsule bodies, sleeve arms,
// white cartoon gloves, stick legs, thick ink outlines (inverted hull), faces drawn as decals.
import * as THREE from 'three';
import React, {useMemo} from 'react';

export const INK = '#140F0B';

// ---------- materials ----------
export function outlineMaterial(t, color = INK) {
  return new THREE.ShaderMaterial({
    uniforms: {t: {value: t}, c: {value: new THREE.Color(color)}},
    vertexShader:
      'uniform float t; void main(){ vec3 p = position + normalize(normal) * t; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
    fragmentShader: 'uniform vec3 c; void main(){ gl_FragColor = vec4(c, 1.0); }',
    side: THREE.BackSide,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 4,
  });
}

// Toon mode (Celyxi look): inside <ToonCtx.Provider value={true}> every Part uses flat 3-step
// toon shading (matte, no specular hotspot) instead of the standard PBR material. Episode 1 is unchanged.
export const ToonCtx = React.createContext(false);
let _toonRamp = null;
export const toonRamp = () => {
  if (_toonRamp) return _toonRamp;
  const d = new Uint8Array([150, 150, 150, 255, 214, 214, 214, 255, 255, 255, 255, 255]);
  _toonRamp = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat);
  _toonRamp.minFilter = _toonRamp.magFilter = THREE.NearestFilter;
  _toonRamp.needsUpdate = true;
  return _toonRamp;
};

export const Part = ({geo, color = '#ffffff', rough = 0.8, metal = 0, map = null, line = 0.02, emissive = '#000000', glow = 0, opacity = 1, side = THREE.FrontSide, cast = true, basic = false, children = null, receive = true, ...rest}) => {
  const toon = React.useContext(ToonCtx);
  const mat = useMemo(() => {
    if (basic) return new THREE.MeshBasicMaterial({color, map, transparent: opacity < 1, opacity, side, toneMapped: false});
    if (toon) return new THREE.MeshToonMaterial({color, map, gradientMap: toonRamp(), emissive, emissiveIntensity: glow, transparent: opacity < 1, opacity, side});
    return new THREE.MeshStandardMaterial({color, roughness: rough, metalness: metal, map, emissive, emissiveIntensity: glow, transparent: opacity < 1, opacity, side});
  }, [color, rough, metal, map, emissive, glow, opacity, side, basic, toon]);
  const om = useMemo(() => (line > 0 ? outlineMaterial(line) : null), [line]);
  return (
    <group {...rest}>
      <mesh geometry={geo} material={mat} castShadow={cast} receiveShadow={receive} />
      {om && <mesh geometry={geo} material={om} />}
      {children}
    </group>
  );
};

export const canvasTex = (w, h, draw) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

// ---------- faces ----------
export const FACE_PHI = 2.0;
export const FACE_THETA = 1.8;
export const PX = 512; // canvas pixels per radian
const FW = FACE_PHI * PX;
const FH = Math.round(FACE_THETA * PX);

function drawFace(ctx, W, H, expr, extra = {}) {
  const cx = W / 2;
  const cy = H / 2;
  const ink = INK;
  const ey = cy + 0.05 * PX;
  const ex = 0.25 * PX;
  const by = cy - (extra.highBrows ? 0.29 : 0.155) * PX;
  const my = cy + 0.42 * PX;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;

  const brow = (side, dy, dIn, dOut, curve, w = 54) => {
    const s = side;
    const xi = cx + s * 58;
    const xo = cx + s * 215;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(xi, by + dy + dIn);
    ctx.quadraticCurveTo((xi + xo) / 2, by + dy + (dIn + dOut) / 2 + curve, xo, by + dy + dOut);
    ctx.stroke();
  };
  const dot = (x, y, rx = 34, ry = 46) => {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x + rx * 0.3, y - ry * 0.38, rx * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = ink;
  };
  const lidDot = (x, y, s) => {
    // half-closed eye: flat lid line on top
    ctx.beginPath();
    ctx.ellipse(x, y + 2, 34, 34, 0, 0, Math.PI);
    ctx.fill();
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.moveTo(x - 52, y - s * 4);
    ctx.lineTo(x + 52, y + s * 4);
    ctx.stroke();
  };
  const closedArc = (x, y) => {
    ctx.lineWidth = 21;
    ctx.beginPath();
    ctx.moveTo(x - 34, y + 12);
    ctx.quadraticCurveTo(x, y - 34, x + 34, y + 12);
    ctx.stroke();
  };
  const ring = (x, y) => {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(x, y + 4, 17, 0, Math.PI * 2);
    ctx.fill();
  };
  const mouthLine = (pts, w = 24) => {
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(pts[0], pts[1]);
    ctx.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]);
    ctx.stroke();
  };
  const sweat = (x, y) => {
    ctx.save();
    ctx.fillStyle = '#9ED8F5';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(x, y - 46);
    ctx.quadraticCurveTo(x + 30, y, x + 22, y + 16);
    ctx.arc(x, y + 14, 22, 0.1, Math.PI - 0.1);
    ctx.quadraticCurveTo(x - 30, y, x, y - 46);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(x - 8, y + 6, 6, 11, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  switch (expr) {
    case 'laugh': {
      brow(-1, -16, -4, 12, -22);
      brow(1, -16, -4, 12, -22);
      closedArc(cx - ex, ey);
      closedArc(cx + ex, ey);
      ctx.beginPath();
      ctx.moveTo(cx - 118, my - 34);
      ctx.quadraticCurveTo(cx, my - 46, cx + 118, my - 34);
      ctx.quadraticCurveTo(cx + 96, my + 110, cx, my + 112);
      ctx.quadraticCurveTo(cx - 96, my + 110, cx - 118, my - 34);
      ctx.fillStyle = '#5B1D19';
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = '#F6F2EA';
      ctx.fillRect(cx - 130, my - 60, 260, 46);
      ctx.fillStyle = '#D9675C';
      ctx.beginPath();
      ctx.ellipse(cx, my + 108, 70, 44, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.lineWidth = 12;
      ctx.strokeStyle = ink;
      ctx.stroke();
      ctx.fillStyle = ink;
      break;
    }
    case 'happy':
      brow(-1, -22, 0, 10, -18);
      brow(1, -22, 0, 10, -18);
      dot(cx - ex, ey);
      dot(cx + ex, ey);
      mouthLine([cx - 92, my - 6, cx, my + 60, cx + 92, my - 6], 16);
      break;
    case 'worried':
      brow(-1, -18, -40, 14, -6);
      brow(1, -18, -40, 14, -6);
      dot(cx - ex, ey + 4, 22, 28);
      dot(cx + ex, ey + 4, 22, 28);
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(cx - 70, my + 6);
      ctx.bezierCurveTo(cx - 35, my - 22, cx - 10, my + 26, cx + 20, my + 2);
      ctx.bezierCurveTo(cx + 40, my - 14, cx + 58, my + 4, cx + 72, my + 10);
      ctx.stroke();
      sweat(cx + 300, cy - 150);
      break;
    case 'shocked':
      brow(-1, -58, -14, 4, -16, 30);
      brow(1, -58, -14, 4, -16, 30);
      ring(cx - ex, ey);
      ring(cx + ex, ey);
      ctx.beginPath();
      ctx.ellipse(cx, my + 18, 32, 46, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#5B1D19';
      ctx.fill();
      ctx.lineWidth = 11;
      ctx.stroke();
      ctx.fillStyle = ink;
      sweat(cx - 300, cy - 140);
      break;
    case 'smug':
      brow(-1, 6, 8, 2, -6);
      brow(1, -38, -6, 20, -30);
      lidDot(cx - ex, ey, -1);
      lidDot(cx + ex, ey, 1);
      mouthLine([cx - 70, my + 8, cx + 20, my + 34, cx + 96, my - 24], 15);
      break;
    case 'angry':
      brow(-1, 0, 34, -14, 4, 38);
      brow(1, 0, 34, -14, 4, 38);
      dot(cx - ex, ey + 8);
      dot(cx + ex, ey + 8);
      ctx.fillStyle = '#F6F2EA';
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.roundRect(cx - 92, my - 10, 184, 64, 22);
      ctx.fill();
      ctx.stroke();
      ctx.lineWidth = 6;
      for (const k of [-46, 0, 46]) {
        ctx.beginPath();
        ctx.moveTo(cx + k, my - 8);
        ctx.lineTo(cx + k, my + 52);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(cx - 90, my + 22);
      ctx.lineTo(cx + 90, my + 22);
      ctx.stroke();
      ctx.fillStyle = ink;
      break;
    case 'focused':
      brow(-1, 10, 14, 0, -4);
      brow(1, 10, 14, 0, -4);
      dot(cx - ex, ey + 4);
      dot(cx + ex, ey + 4);
      mouthLine([cx - 54, my + 10, cx, my + 6, cx + 54, my + 10], 14);
      break;
    case 'sleepy':
      brow(-1, -6, -10, 16, -8);
      brow(1, -6, -10, 16, -8);
      lidDot(cx - ex, ey + 6, 0);
      lidDot(cx + ex, ey + 6, 0);
      ctx.lineWidth = 7;
      ctx.globalAlpha = 0.55;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx + s * ex - 30, ey + 52);
        ctx.quadraticCurveTo(cx + s * ex, ey + 66, cx + s * ex + 30, ey + 52);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      mouthLine([cx - 56, my + 24, cx, my - 2, cx + 56, my + 24], 14);
      break;
    case 'blink':
      brow(-1, 0, 2, 8, -14);
      brow(1, 0, 2, 8, -14);
      ctx.lineWidth = 16;
      for (const sx of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx + sx * ex - 34, ey + 4);
        ctx.quadraticCurveTo(cx + sx * ex, ey + 16, cx + sx * ex + 34, ey + 4);
        ctx.stroke();
      }
      mouthLine([cx - 60, my + 6, cx, my + 24, cx + 60, my + 6], 15);
      break;
    default:
      brow(-1, 0, 2, 8, -14);
      brow(1, 0, 2, 8, -14);
      dot(cx - ex, ey);
      dot(cx + ex, ey);
      mouthLine([cx - 60, my + 6, cx, my + 24, cx + 60, my + 6], 15);
  }

  if (extra.glasses) {
    ctx.save();
    ctx.strokeStyle = '#2A2420';
    ctx.lineWidth = 12;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(cx + s * ex, ey, 70, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(cx - ex + 66, ey - 12);
    ctx.quadraticCurveTo(cx, ey - 30, cx + ex - 66, ey - 12);
    ctx.stroke();
    ctx.restore();
  }
  if (extra.wrinkles) {
    ctx.save();
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 7;
    for (const k of [0, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx - 120 + k * 20, by - 80 - k * 34);
      ctx.quadraticCurveTo(cx, by - 96 - k * 34, cx + 120 - k * 20, by - 80 - k * 34);
      ctx.stroke();
    }
    ctx.restore();
  }
  if (extra.cheekLines) {
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 8;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * 128, my - 70);
      ctx.quadraticCurveTo(cx + s * 150, my - 30, cx + s * 132, my + 4);
      ctx.stroke();
    }
    ctx.restore();
  }
}

export const makeFace = (expr, extra) => canvasTex(FW, FH, (ctx, w, h) => drawFace(ctx, w, h, expr, extra));

// ---------- outfits (wrapped around the body lathe; front centre at x = W/2) ----------
function drawOutfit(ctx, W, H, L) {
  const cx = W / 2;
  const base = L.coat || '#222';
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, W, H);
  // soft vertical fold shading
  for (let i = 0; i < 18; i++) {
    ctx.fillStyle = `rgba(0,0,0,${0.025 + (i % 3) * 0.012})`;
    ctx.fillRect((i / 18) * W, 0, W / 36, H);
  }
  const stitch = (x1, y1, x2, y2, col = 'rgba(255,255,255,0.28)') => {
    ctx.save();
    ctx.setLineDash([10, 9]);
    ctx.lineWidth = 3;
    ctx.strokeStyle = col;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  };
  const hem = (col) => {
    ctx.fillStyle = col;
    ctx.fillRect(0, H - 46, W, 46);
    stitch(0, H - 50, W, H - 50);
  };

  if (L.outfit === 'leather') {
    // black tee in the V
    ctx.fillStyle = '#2B2D31';
    ctx.beginPath();
    ctx.moveTo(cx - 96, 0);
    ctx.lineTo(cx + 96, 0);
    ctx.lineTo(cx + 14, 250);
    ctx.lineTo(cx - 14, 250);
    ctx.closePath();
    ctx.fill();
    // lapels
    for (const s of [-1, 1]) {
      ctx.fillStyle = '#34373D';
      ctx.beginPath();
      ctx.moveTo(cx + s * 96, 0);
      ctx.lineTo(cx + s * 178, 0);
      ctx.lineTo(cx + s * 196, 96);
      ctx.lineTo(cx + s * 140, 126);
      ctx.lineTo(cx + s * 26, 262);
      ctx.lineTo(cx + s * 14, 250);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#6D727A';
      ctx.lineWidth = 5;
      ctx.stroke();
      stitch(cx + s * 106, 14, cx + s * 34, 236);
    }
    // zipper
    ctx.strokeStyle = '#C9CDD2';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx + 20, 258);
    ctx.lineTo(cx + 20, H - 46);
    ctx.stroke();
    ctx.fillStyle = '#E3E6EA';
    ctx.fillRect(cx + 12, 300, 16, 34);
    // diagonal zip pockets
    for (const s of [-1, 1]) {
      ctx.strokeStyle = '#B9BEC4';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(cx + s * 210, 300);
      ctx.lineTo(cx + s * 130, 380);
      ctx.stroke();
    }
    stitch(cx - 320, 60, cx - 220, 40);
    stitch(cx + 320, 60, cx + 220, 40);
    hem('#141518');
  } else if (L.outfit === 'suit' || L.outfit === 'blazer' || L.outfit === 'trench') {
    ctx.fillStyle = L.shirt || '#F2EEE4';
    ctx.beginPath();
    ctx.moveTo(cx - 88, 0);
    ctx.lineTo(cx + 88, 0);
    ctx.lineTo(cx, 280);
    ctx.closePath();
    ctx.fill();
    if (L.tie) {
      ctx.fillStyle = L.tie;
      ctx.beginPath();
      ctx.moveTo(cx - 22, 6);
      ctx.lineTo(cx + 22, 6);
      ctx.lineTo(cx + 15, 44);
      ctx.lineTo(cx - 15, 44);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx - 15, 44);
      ctx.lineTo(cx + 15, 44);
      ctx.lineTo(cx + 32, 230);
      ctx.lineTo(cx, 268);
      ctx.lineTo(cx - 32, 230);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.35)';
      ctx.lineWidth = 4;
      for (let k = 0; k < 5; k++) {
        ctx.beginPath();
        ctx.moveTo(cx - 24, 80 + k * 34);
        ctx.lineTo(cx + 24, 66 + k * 34);
        ctx.stroke();
      }
    }
    if (L.necklace) {
      ctx.fillStyle = '#E8C46A';
      for (let k = -4; k <= 4; k++) {
        ctx.beginPath();
        ctx.arc(cx + k * 16, 40 + k * k * 3.2, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    for (const s of [-1, 1]) {
      const lap = L.lapel || 'rgba(0,0,0,0.3)';
      ctx.fillStyle = lap;
      ctx.beginPath();
      ctx.moveTo(cx + s * 88, 0);
      ctx.lineTo(cx + s * 160, 0);
      ctx.lineTo(cx + s * 186, 110);
      ctx.lineTo(cx + s * 130, 140);
      ctx.lineTo(cx + s * 6, 300);
      ctx.lineTo(cx + s * 2, 282);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    for (const y of L.outfit === 'suit' ? [330, 410] : [340]) {
      ctx.beginPath();
      ctx.arc(cx, y, 11, 0, Math.PI * 2);
      ctx.fill();
    }
    if (L.pocketSquare) {
      ctx.fillStyle = L.pocketSquare;
      ctx.beginPath();
      ctx.moveTo(cx - 236, 170);
      ctx.lineTo(cx - 176, 170);
      ctx.lineTo(cx - 196, 140);
      ctx.lineTo(cx - 214, 150);
      ctx.closePath();
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 5;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * 140, 360);
      ctx.lineTo(cx + s * 230, 360);
      ctx.stroke();
    }
    if (L.outfit === 'trench') {
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(0, 300, W, 34);
      ctx.fillStyle = '#C9A24A';
      ctx.fillRect(cx - 26, 296, 52, 42);
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(cx - 12, 306, 24, 22);
    }
    hem('rgba(0,0,0,0.18)');
  } else if (L.outfit === 'sweater') {
    // knit diamonds
    ctx.strokeStyle = 'rgba(255,255,255,0.10)';
    ctx.lineWidth = 4;
    for (let x = -40; x < W + 40; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 90);
      ctx.lineTo(x + 32, 120);
      ctx.lineTo(x, 150);
      ctx.lineTo(x - 32, 120);
      ctx.closePath();
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(0, 0, W, 34);
    ctx.fillStyle = L.collar || '#F4F1EA';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx, 30);
      ctx.lineTo(cx + s * 70, 0);
      ctx.lineTo(cx + s * 58, 60);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(0, H - 50, W, 50);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 4;
    for (let x = 0; x < W; x += 14) {
      ctx.beginPath();
      ctx.moveTo(x, H - 50);
      ctx.lineTo(x, H);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 34);
      ctx.stroke();
    }
  }
}

export const makeOutfit = (look) => canvasTex(1024, 512, (ctx, w, h) => drawOutfit(ctx, w, h, look));

const strandTex = (col, hi) =>
  canvasTex(512, 256, (ctx, w, h) => {
    ctx.fillStyle = col;
    ctx.fillRect(0, 0, w, h);
    const gr = ctx.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, 'rgba(255,255,255,0.18)');
    gr.addColorStop(1, 'rgba(0,0,0,0.25)');
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) {
      const x = (i / 46) * w + ((i * 37) % 9);
      ctx.globalAlpha = 0.55;
      ctx.strokeStyle = i % 3 === 0 ? hi : 'rgba(0,0,0,0.2)';
      ctx.lineWidth = i % 3 === 0 ? 3 : 2;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + 6, h * 0.3, x - 6, h * 0.6, x + 3, h);
      ctx.stroke();
    }
  });

// ---------- geometry helpers ----------
export const bodyProfile = (H = 1.28, R = 0.54) => {
  const pts = [new THREE.Vector2(0.0001, 0)];
  const N = 28;
  for (let j = 0; j <= N; j++) {
    const t = j / N;
    const y = t * H;
    // rounded base, slight waist, wide shoulders, dome top
    let r = R * (0.92 + 0.08 * Math.sin(Math.min(1, t * 6) * Math.PI * 0.5)) * (1 - 0.04 * Math.sin(t * Math.PI));
    if (t > 0.78) {
      const k = (t - 0.78) / 0.22;
      r *= Math.sqrt(Math.max(0, 1 - k * k * 0.92));
    }
    pts.push(new THREE.Vector2(Math.max(0.0001, r), y));
  }
  pts.push(new THREE.Vector2(0.0001, H + 0.02));
  return pts;
};

const v3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);

export const ARM = {
  down: (s) => [[s * 0.62, 0.62, 0.05], [s * 0.66, 0.2, 0.12]],
  wave: (s) => [[s * 0.92, 1.25, 0.1], [s * 1.02, 1.82, 0.16]],
  up: (s) => [[s * 0.84, 1.22, 0.18], [s * 0.86, 1.72, 0.24]],
  hold: (s) => [[s * 0.7, 0.62, 0.2], [s * 0.42, 0.86, 0.66]],
  present: (s) => [[s * 0.8, 0.72, 0.14], [s * 1.16, 0.84, 0.36]],
  hips: (s) => [[s * 0.96, 0.66, -0.04], [s * 0.58, 0.42, 0.16]],
  point: (s) => [[s * 0.8, 1.0, 0.3], [s * 1.08, 1.18, 0.74]],
  chin: (s) => [[s * 0.58, 0.62, 0.48], [s * 0.2, 1.1, 0.66]],
  desk: (s) => [[s * 0.66, 0.6, 0.36], [s * 0.34, 0.6, 0.8]],
  fold: (s) => [[s * 0.66, 0.6, 0.3], [s * -0.18, 0.72, 0.6]],
};

const Glove = ({at, dir, s, color = '#FAFAF7'}) => {
  const g = useMemo(() => {
    const palm = new THREE.SphereGeometry(0.11, 24, 16);
    palm.scale(1, 1.1, 0.62);
    return {
      palm,
      finger: new THREE.CapsuleGeometry(0.034, 0.075, 4, 10),
      thumb: new THREE.CapsuleGeometry(0.034, 0.05, 4, 10),
      cuff: new THREE.CylinderGeometry(0.1, 0.085, 0.07, 18),
    };
  }, []);
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()), [dir.x, dir.y, dir.z]);
  return (
    <group position={at} quaternion={q}>
      <Part geo={g.cuff} color={color} rough={0.6} line={0.012} position={[0, 0.02, 0]} />
      <Part geo={g.palm} color={color} rough={0.6} line={0.014} position={[0, 0.13, 0]} rotation={[0, s * 0.3, 0]}>
        {[-1, 0, 1].map((k) => (
          <Part key={k} geo={g.finger} color={color} rough={0.6} line={0.012} position={[k * 0.058, 0.13, 0]} rotation={[0, 0, -k * 0.18]} />
        ))}
        <Part geo={g.thumb} color={color} rough={0.6} line={0.012} position={[s * 0.1, 0.04, 0.03]} rotation={[0, 0, s * 0.9]} />
      </Part>
    </group>
  );
};

// ---------- hands v2 (13 Nov 2026, from the Celyxi reference) ----------
// A flat cartoon hand cut from one outline (like a cookie cutter), then given a little thickness:
// five digits (four fingers + thumb), slim fingers with round tips and uneven lengths, a narrow
// wrist that disappears into the sleeve, faint palm creases, one even ink outline. Matte, no shine.
// The palm always turns toward the camera, so the hand reads as a clear silhouette.
const HAND_SHAPES = {
  // f: per finger [angle (rad, + leans toward the pinky side), length]; thumb [angle, length]
  // split: how far up the fingers stay joined (webbing); below it, an ink line marks each finger
  open: {f: [[0.2, 0.13], [0.07, 0.165], [-0.03, 0.178], [-0.13, 0.16]], thumb: [-0.95, 0.115], split: 0.016},
  relaxed: {f: [[0.05, 0.125], [0.02, 0.155], [0, 0.166], [-0.02, 0.15]], thumb: [-0.5, 0.105], split: 0.1},
  point: {f: [[0.04, 0.05], [0.015, 0.056], [0, 0.058], [-0.06, 0.17]], thumb: [-0.75, 0.095], split: 0.03, curl: true},
  fist: {f: [[0.04, 0.054], [0.015, 0.06], [0, 0.062], [-0.015, 0.058]], thumb: [-0.3, 0.085], split: 0.034, curl: true},
};
const POSE_HAND = {wave: 'open', up: 'open', point: 'point', hold: 'fist', desk: 'relaxed', fold: 'fist', present: 'open', chin: 'relaxed', hips: 'fist', down: 'relaxed'};

function handShape(kind) {
  const H = HAND_SHAPES[kind] || HAND_SHAPES.relaxed;
  const r = 0.016; // finger radius
  const xs = [-0.0645, -0.0215, 0.0215, 0.0645]; // pinky, ring, middle, index: real gaps, wider than the bevel, so ink shows between fingers
  const ys = [0.118, 0.136, 0.142, 0.136];
  const sh = new THREE.Shape();
  const lines = []; // ink lines drawn on the palm texture: [x1, y1, x2, y2]
  const geo = (i) => {
    const [a, L] = H.f[i];
    return {a, L, d: [-Math.sin(a), Math.cos(a)], n: [Math.cos(a), Math.sin(a)], b: [xs[i], ys[i]]};
  };
  const at = (F, side, h) => [F.b[0] + side * F.n[0] * r + F.d[0] * h, F.b[1] + side * F.n[1] * r + F.d[1] * h];
  // one finger: up the left side, round tip, down the right side to height hR
  const finger = (F, rr, hR) => {
    const k = Math.max(0.001, F.L - rr);
    const top = [F.b[0] - F.n[0] * rr + F.d[0] * k, F.b[1] - F.n[1] * rr + F.d[1] * k];
    sh.lineTo(top[0], top[1]);
    const start = Math.atan2(-F.n[1], -F.n[0]);
    sh.absarc(F.b[0] + F.d[0] * k, F.b[1] + F.d[1] * k, rr, start, start - Math.PI, true);
    const end = [F.b[0] + F.n[0] * rr + F.d[0] * hR, F.b[1] + F.n[1] * rr + F.d[1] * hR];
    sh.lineTo(end[0], end[1]);
    return end;
  };
  const split = (i) => Math.min(H.split, H.f[i][1] - r - 0.004);
  // wrist (hidden in the sleeve) -> pinky side of the palm
  sh.moveTo(-0.046, -0.05);
  sh.lineTo(-0.05, 0.02);
  const p0 = at(geo(0), -1, 0);
  sh.quadraticCurveTo(-0.082, 0.06, p0[0], p0[1]);
  for (let i = 0; i < 4; i++) {
    const F = geo(i);
    const hR = i < 3 ? Math.min(split(i), split(i + 1)) : 0;
    const end = finger(F, r, hR);
    if (i < 3) {
      const G = geo(i + 1);
      const nxt = at(G, -1, hR);
      const mid = [(end[0] + nxt[0]) / 2, (end[1] + nxt[1]) / 2];
      sh.quadraticCurveTo(mid[0], mid[1] - 0.006, nxt[0], nxt[1]);
      // the line between two joined fingers, from the notch down to the knuckles
      const low = [(F.b[0] + G.b[0]) / 2, (F.b[1] + G.b[1]) / 2 + 0.004];
      if (hR > 0.025) lines.push([mid[0], mid[1] - 0.003, low[0], low[1]]);
    }
  }
  // index side of the palm down to the thumb, thumb, then back to the wrist
  const [ta, tl] = H.thumb;
  const T = {a: ta, L: tl, d: [-Math.sin(ta), Math.cos(ta)], n: [Math.cos(ta), Math.sin(ta)], b: [0.06, 0.045]};
  const tr = 0.021;
  const tTop = [T.b[0] - T.n[0] * tr, T.b[1] - T.n[1] * tr];
  sh.quadraticCurveTo(0.08, 0.1, tTop[0], tTop[1]);
  const tEnd = finger(T, tr, 0);
  sh.quadraticCurveTo(Math.min(tEnd[0], 0.06), 0.0, 0.05, -0.01);
  sh.lineTo(0.046, -0.05);
  sh.lineTo(-0.046, -0.05);

  // ink outline: a fatter copy of the hand (each finger and the thumb as a capsule W wider, plus the
  // palm), laid flat just behind it. It shows as an even line around the hand and fills the gaps
  // between the fingers with ink, like the reference.
  const W = 0.0095;
  const ink = [];
  const capsule = (F, k, R) => {
    const c = new THREE.Shape();
    const start = Math.atan2(-F.n[1], -F.n[0]);
    c.moveTo(F.b[0] - F.n[0] * R, F.b[1] - F.n[1] * R);
    c.lineTo(F.b[0] - F.n[0] * R + F.d[0] * k, F.b[1] - F.n[1] * R + F.d[1] * k);
    c.absarc(F.b[0] + F.d[0] * k, F.b[1] + F.d[1] * k, R, start, start - Math.PI, true);
    c.lineTo(F.b[0] + F.n[0] * R, F.b[1] + F.n[1] * R);
    c.absarc(F.b[0], F.b[1], R, start - Math.PI, start - 2 * Math.PI, true);
    ink.push(c);
  };
  for (let i = 0; i < 4; i++) capsule(geo(i), Math.max(0.001, H.f[i][1] - r), r + W);
  capsule(T, Math.max(0.001, tl - tr), tr + W);
  const F3 = geo(3);
  const palm = new THREE.Shape();
  palm.moveTo(-0.046 - W, -0.06);
  palm.lineTo(-0.05 - W, 0.02);
  palm.quadraticCurveTo(-0.082 - W, 0.06, p0[0] - W, p0[1]);
  palm.lineTo(F3.b[0] + F3.n[0] * (r + W), F3.b[1] + F3.n[1] * (r + W));
  palm.quadraticCurveTo(0.08 + W * 0.7, 0.1 + W * 0.7, tTop[0] - T.n[0] * W, tTop[1] - T.n[1] * W);
  palm.lineTo(T.b[0] + T.n[0] * (tr + W), T.b[1] + T.n[1] * (tr + W));
  palm.quadraticCurveTo(0.06 + W, 0.0, 0.05 + W, -0.01);
  palm.lineTo(0.046 + W, -0.06);
  palm.lineTo(-0.046 - W, -0.06);
  ink.push(palm);
  return {sh, lines, curl: !!H.curl, ink};
}

const TEX_X0 = -0.15, TEX_Y0 = -0.06, TEX_W = 0.3, TEX_H = 0.42;
const HAND_TEX = {};
const handTex = (kind, lines, curl) => {
  if (HAND_TEX[kind]) return HAND_TEX[kind];
  // the cap UVs are the shape's own x/y; the texture covers x -0.15..0.15, y -0.06..0.36
  const t = canvasTex(TEX_W * 1000, TEX_H * 1000, (c, w, h) => {
    c.fillStyle = '#ffffff';
    c.fillRect(0, 0, w, h);
    const X = (x) => (x - TEX_X0) * 1000;
    const Y = (y) => h - (y - TEX_Y0) * 1000;
    c.lineCap = 'round';
    // ink lines between joined fingers and around the thumb
    c.strokeStyle = INK;
    c.lineWidth = 4;
    lines.forEach(([a, b, x2, y2]) => {
      c.beginPath();
      c.moveTo(X(a), Y(b));
      c.lineTo(X(x2), Y(y2));
      c.stroke();
    });
    if (curl) {
      // curled fingers: the fingertips tuck in along one curved line
      c.beginPath();
      c.moveTo(X(-0.074), Y(0.128));
      c.quadraticCurveTo(X(0), Y(0.114), X(0.04), Y(0.13));
      c.stroke();
      return;
    }
    // soft palm creases (heart, head and life lines)
    c.strokeStyle = 'rgba(110,110,120,0.5)';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(X(-0.064), Y(0.098));
    c.quadraticCurveTo(X(-0.01), Y(0.082), X(0.04), Y(0.104));
    c.stroke();
    c.beginPath();
    c.moveTo(X(-0.058), Y(0.07));
    c.quadraticCurveTo(X(0.0), Y(0.058), X(0.034), Y(0.076));
    c.stroke();
    c.lineWidth = 2.6;
    c.beginPath();
    c.moveTo(X(0.04), Y(0.082));
    c.quadraticCurveTo(X(0.012), Y(0.04), X(0.02), Y(0.0));
    c.stroke();
  });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  t.repeat.set(1 / TEX_W, 1 / TEX_H);
  t.offset.set(-TEX_X0 / TEX_W, -TEX_Y0 / TEX_H);
  return (HAND_TEX[kind] = t);
};

const HAND_CACHE = {};
const handGeo = (kind) => {
  if (HAND_CACHE[kind]) return HAND_CACHE[kind];
  const {sh, lines, curl, ink} = handShape(kind);
  // a small bevel rounds the edges without fattening the fingers into each other
  const geo = new THREE.ExtrudeGeometry(sh, {depth: 0.012, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.0028, bevelSegments: 4, curveSegments: 12});
  geo.translate(0, 0, -0.006); // thin like the reference, so the ink just behind it lines up from any angle
  const inkGeo = new THREE.ShapeGeometry(ink, 12);
  inkGeo.translate(0, 0, -0.0135);
  return (HAND_CACHE[kind] = {geo, inkGeo, tex: handTex(kind, lines, curl)});
};

const Hand = ({at, dir, s, kind, color = '#FAFAF7', size = 1.55}) => {
  const {geo, inkGeo, tex} = handGeo(kind);
  const q = useMemo(() => {
    const y = dir.clone().normalize();
    let z = new THREE.Vector3(0, 0, 1).sub(y.clone().multiplyScalar(y.z));
    if (z.lengthSq() < 1e-4) z = new THREE.Vector3(0, 1, 0).sub(y.clone().multiplyScalar(y.y));
    z.normalize();
    const x = new THREE.Vector3().crossVectors(y, z);
    return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  }, [dir.x, dir.y, dir.z]);
  const mats = useMemo(() => {
    const isWhite = color.toUpperCase() === '#FAFAF7';
    // matte and self-lit a little, so a white hand stays white in any set (reference: flat white)
    // the emissive map keeps the ink lines dark while the white glows slightly
    const cap = new THREE.MeshStandardMaterial({color, roughness: 1, map: isWhite ? tex : null, emissive: isWhite ? '#FFFFFF' : '#000000', emissiveMap: isWhite ? tex : null, emissiveIntensity: 0.45});
    const side = new THREE.MeshStandardMaterial({color: isWhite ? '#E4E4E8' : color, roughness: 1, emissive: isWhite ? '#FFFFFF' : '#000000', emissiveIntensity: 0.3});
    return [cap, side];
  }, [color, tex]);
  const om = useMemo(() => new THREE.MeshBasicMaterial({color: INK, side: THREE.DoubleSide}), []);
  return (
    <group position={at} quaternion={q} scale={[-s * size, size, size]}>
      <mesh geometry={geo} material={mats} castShadow userData={{part: 'hand', r: 0.09}} />
      <mesh geometry={inkGeo} material={om} />
    </group>
  );
};

// Ball hand: a small white ball with an ink outline. Used at rest and whenever the hand grips something
// (references: Celyxi crowds, Ricks soldiers on the drill). Full gloves are only for gestures.
const BALL_GEO = new THREE.SphereGeometry(0.135, 20, 14);
const BallHand = ({at, color = '#FAFAF7'}) => {
  const mat = useMemo(() => new THREE.MeshToonMaterial({color, gradientMap: toonRamp(), emissive: color === '#FAFAF7' ? '#FFFFFF' : '#000000', emissiveIntensity: 0.35}), [color]);
  const om = useMemo(() => outlineMaterial(0.022), []);
  return (
    <group position={at}>
      <mesh geometry={BALL_GEO} material={mat} castShadow userData={{part: 'hand', r: 0.135}} />
      <mesh geometry={BALL_GEO} material={om} />
    </group>
  );
};
const GESTURE = {wave: 1, up: 1, point: 1, present: 1};

// pose: a name from ARM, or {E, W, hand} (elbow and wrist in body coordinates) so arms can follow a tool.
// hands: 'v2' (glove, Episode 1), 'v1' (old glove), 'auto' (glove for gestures, ball hand otherwise).
export const Arm = ({s, pose, color, cuff, glove = '#FAFAF7', hands = 'v2'}) => {
  const custom = typeof pose === 'object' && pose !== null;
  const [E, W] = custom ? [pose.E, pose.W] : (ARM[pose] || ARM.down)(s);
  const S = [s * 0.4, 1.02, 0];
  const key = custom ? E.concat(W).map((v) => v.toFixed(3)).join(',') : pose;
  const {tube, cuffGeo, dir, wrist} = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([v3(S), v3(E), v3(W)]);
    const tube = new THREE.TubeGeometry(curve, 28, 0.112, 14, false);
    const dir = v3(W).sub(v3(E)).normalize();
    return {tube, cuffGeo: new THREE.CylinderGeometry(0.122, 0.122, 0.07, 18), dir, wrist: v3(W)};
  }, [key, s]);
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir), [dir]);
  const handAt = wrist.clone().add(dir.clone().multiplyScalar(0.03));
  const kind = custom ? pose.hand || 'ball' : hands === 'auto' ? (GESTURE[pose] ? POSE_HAND[pose] : 'ball') : POSE_HAND[pose] || 'relaxed';
  return (
    <group>
      <Part geo={tube} color={color} rough={0.7} line={0.018} />
      {cuff && <Part geo={cuffGeo} color={cuff} rough={0.7} line={0.012} position={wrist} quaternion={q} />}
      {hands === 'v1' ? (
        <Glove at={handAt} dir={dir} s={s} color={glove} />
      ) : kind === 'grip' ? (
        // gripping a tool: the fist is centred exactly on the grip point, so the handle runs through it
        <BallHand at={wrist} color={glove} />
      ) : kind === 'ball' ? (
        <BallHand at={wrist.clone().add(dir.clone().multiplyScalar(0.06))} color={glove} />
      ) : (
        <Hand at={wrist.clone().add(dir.clone().multiplyScalar(-0.02))} dir={dir} s={s} kind={kind} color={glove} />
      )}
    </group>
  );
};

// ---------- hair ----------
export const Hair = ({style, r, color, hi}) => {
  const tex = useMemo(() => (style === 'jensen' || style === 'bob' ? strandTex(color, hi || 'rgba(255,255,255,0.35)') : null), [style, color, hi]);
  const geo = useMemo(() => {
    if (style === 'jensen') {
      const quiff = new THREE.SphereGeometry(r * 0.56, 40, 24);
      quiff.scale(1.42, 0.55, 1.0);
      return {cap: new THREE.SphereGeometry(r * 1.05, 64, 32, 0, Math.PI * 2, 0, 1.22), quiff};
    }
    if (style === 'bob') {
      return {
        cap: new THREE.SphereGeometry(r * 1.07, 64, 32, 0, Math.PI * 2, 0, 1.02),
        shell: new THREE.SphereGeometry(r * 1.1, 64, 40, Math.PI / 2 + 0.92, Math.PI * 2 - 1.84, 0.5, 1.62),
      };
    }
    if (style === 'sides') {
      return {shell: new THREE.SphereGeometry(r * 1.05, 64, 24, Math.PI / 2 + 0.95, Math.PI * 2 - 1.9, 1.08, 0.72)};
    }
    if (style === 'sideburn') {
      // Ricks: a small tuft of hair showing under a hat at each side, not a band round the head
      const t = new THREE.SphereGeometry(r * 0.3, 20, 14);
      t.scale(0.45, 1.0, 0.8);
      return {tuft: t};
    }
    if (style === 'curly') {
      return {ball: new THREE.SphereGeometry(r * 0.24, 20, 14)};
    }
    return {};
  }, [style, r]);

  if (style === 'jensen')
    return (
      <group>
        <Part geo={geo.cap} color="#ffffff" map={tex} rough={0.5} line={0.02} rotation={[-0.52, 0, 0]} />
        <Part geo={geo.quiff} color="#ffffff" map={tex} rough={0.45} line={0.02} position={[0, r * 0.8, r * 0.4]} rotation={[-0.55, 0, 0]} />
      </group>
    );
  if (style === 'bob')
    return (
      <group>
        <Part geo={geo.cap} color="#ffffff" map={tex} rough={0.5} line={0.02} rotation={[-0.12, 0, 0]} />
        <Part geo={geo.shell} color="#ffffff" map={tex} rough={0.5} line={0.02} side={THREE.DoubleSide} />
      </group>
    );
  if (style === 'sides') return <Part geo={geo.shell} color={color} rough={0.7} line={0.018} side={THREE.DoubleSide} />;
  if (style === 'sideburn')
    return (
      <group>
        {[-1, 1].map((sd) => <Part key={sd} geo={geo.tuft} color={color} rough={0.7} line={0.016} position={[sd * r * 0.9, r * 0.12, -r * 0.18]} rotation={[0.25, 0, sd * 0.15]} />)}
      </group>
    );
  if (style === 'curly') {
    const pts = [];
    const n = 34;
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / (n - 1)) * 1.25;
      const rad = Math.sqrt(Math.max(0, 1 - y * y));
      const th = i * 2.399963;
      const p = [Math.cos(th) * rad, y, Math.sin(th) * rad];
      if (p[1] > 0.12 && !(p[2] > 0.55 && p[1] < 0.62)) pts.push(p);
    }
    return (
      <group>
        {pts.map((p, i) => (
          <Part key={i} geo={geo.ball} color={i % 4 === 0 ? hi || color : color} rough={0.75} line={0.016} position={[p[0] * r * 0.98, p[1] * r * 0.98, p[2] * r * 0.98]} />
        ))}
      </group>
    );
  }
  return null;
};

// ---------- the character ----------
// thick 3D glasses (Jensen's kit trait), sitting on the sphere over the decal eyes
const Glasses3D = ({r}) => {
  const g = useMemo(() => {
    const rim = new THREE.TorusGeometry(r * 0.25, r * 0.055, 12, 4);
    rim.rotateZ(Math.PI / 4);
    rim.scale(1.05, 0.82, 1);
    const lens = new THREE.CircleGeometry(r * 0.25, 4);
    lens.rotateZ(Math.PI / 4);
    lens.scale(1.05, 0.82, 1);
    return {rim, lens, bridge: new THREE.CylinderGeometry(r * 0.04, r * 0.04, r * 0.12, 10), arm: new THREE.BoxGeometry(r * 0.05, r * 0.05, r * 0.7)};
  }, [r]);
  const a = 0.27;
  const dy = -0.06;
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * Math.sin(a) * r * 1.07, Math.sin(dy) * r, Math.cos(a) * r * 1.07]} rotation={[0, s * a, 0]}>
          <Part geo={g.rim} color="#141414" rough={0.35} line={0} />
          <mesh geometry={g.lens}>
            <meshStandardMaterial color="#DDEBF2" transparent opacity={0.16} roughness={0.05} />
          </mesh>
        </group>
      ))}
      <mesh geometry={g.bridge} position={[0, Math.sin(dy) * r + r * 0.05, r * 1.09]} rotation={[0, 0, Math.PI / 2]}>
        <meshStandardMaterial color="#141414" roughness={0.4} />
      </mesh>
    </group>
  );
};

// hats carry identity (Celyxi / Ricks): fedora, cowboy, hard hat, cap
export const Hat3D = ({kind, r, color}) => {
  const g = useMemo(() => {
    if (kind === 'hardhat') return {dome: new THREE.SphereGeometry(r * 1.1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), brim: new THREE.CylinderGeometry(r * 1.24, r * 1.24, r * 0.06, 48), lamp: new THREE.CylinderGeometry(r * 0.16, r * 0.16, r * 0.14, 24)};
    if (kind === 'cap') return {dome: new THREE.SphereGeometry(r * 1.07, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), visor: new THREE.CylinderGeometry(r * 0.62, r * 0.62, r * 0.05, 32, 1, false, -Math.PI / 2, Math.PI)};
    const wide = kind === 'cowboy';
    return {crown: new THREE.CylinderGeometry(r * 0.66, r * 0.8, r * (wide ? 0.62 : 0.55), 40), brim: new THREE.CylinderGeometry(r * (wide ? 1.6 : 1.3), r * (wide ? 1.6 : 1.3), r * 0.06, 48), band: new THREE.CylinderGeometry(r * 0.805, r * 0.805, r * 0.12, 40, 1, true)};
  }, [kind, r]);
  if (kind === 'hardhat')
    return (
      <group position={[0, r * 0.18, 0]}>
        <Part geo={g.dome} color={color} rough={0.35} line={0.02} />
        <Part geo={g.brim} color={color} rough={0.35} line={0.02} />
        <mesh geometry={g.lamp} position={[0, r * 0.55, r * 0.98]} rotation={[Math.PI / 2, 0, 0]}>
          <meshBasicMaterial color="#FFF6C8" toneMapped={false} />
        </mesh>
      </group>
    );
  if (kind === 'cap')
    return (
      <group position={[0, r * 0.15, 0]} rotation={[-0.12, 0, 0]}>
        <Part geo={g.dome} color={color} rough={0.7} line={0.02} />
        <Part geo={g.visor} color={color} rough={0.7} line={0.02} position={[0, 0, r * 0.75]} />
      </group>
    );
  return (
    <group position={[0, r * 0.62, 0]} rotation={[-0.08, 0, kind === 'cowboy' ? 0.06 : 0]}>
      <Part geo={g.brim} color={color} rough={0.75} line={0.02} />
      <Part geo={g.crown} color={color} rough={0.75} line={0.02} position={[0, r * 0.3, 0]} />
      <mesh geometry={g.band} position={[0, r * 0.08, 0]}>
        <meshStandardMaterial color="#14100C" roughness={0.6} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

export const SKIN3 = {light: '#F6E3CF', warm: '#F1D3B3', tan: '#D9A97E', brown: '#A9744E', dark: '#6E4A33', cream: '#F7EFE3'};

export const Toon3D = ({look, expr = 'neutral', armL = 'down', armR = 'down', position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, headTurn = [0, 0, 0], t = 0, propR = null, propL = null, silhouette = false, seated = false, hands = 'v2'}) => {
  const r = 0.62;
  const legLen = seated ? 0.0 : 0.95;
  const L = look;
  const skin = silhouette ? '#07080A' : SKIN3[L.skin] || L.skin || SKIN3.light;
  const g = useMemo(
    () => ({
      body: new THREE.LatheGeometry(bodyProfile(), 64, Math.PI, Math.PI * 2),
      head: new THREE.SphereGeometry(r, 64, 48),
      face: new THREE.SphereGeometry(r * 1.004, 64, 48, Math.PI / 2 - FACE_PHI / 2, FACE_PHI, Math.PI / 2 - FACE_THETA / 2, FACE_THETA),
      leg: new THREE.CylinderGeometry(0.036, 0.036, 0.95, 10),
      foot: (() => {
        const f = new THREE.SphereGeometry(0.1, 16, 12);
        f.scale(0.9, 0.5, 1.35);
        return f;
      })(),
      collar: new THREE.TorusGeometry(0.3, 0.06, 12, 32),
    }),
    []
  );
  const blinking = ['neutral', 'focused', 'worried', 'happy', 'smug', 'angry'].includes(expr) && ((t % 113) + 113) % 113 < 4;
  const eShow = blinking ? (expr === 'neutral' || expr === 'happy' ? 'blink' : expr) : expr;
  const faceTex = useMemo(() => (silhouette ? null : makeFace(eShow, {glasses: L.glasses, wrinkles: L.wrinkles, cheekLines: L.cheekLines, highBrows: L.glasses3d})), [eShow, silhouette, L.glasses, L.wrinkles, L.cheekLines]);
  const fitTex = useMemo(() => (silhouette ? null : makeOutfit(L)), [L, silhouette]);
  const faceMat = useMemo(() => (faceTex ? new THREE.MeshStandardMaterial({map: faceTex, transparent: true, roughness: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4}) : null), [faceTex]);
  const breathe = 1 + 0.012 * Math.sin(t * 0.11);
  const sleeve = silhouette ? '#07080A' : L.sleeve || L.coat;
  const cuff = silhouette ? null : L.outfit === 'suit' || L.outfit === 'blazer' ? L.shirt : null;
  const hatCol = silhouette ? '#07080A' : L.hatColor || '#2A2420';

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {!seated &&
        [-1, 1].map((s) => (
          <group key={s}>
            <mesh geometry={g.leg} position={[s * 0.19, 0.475, 0]} castShadow>
              <meshStandardMaterial color="#121212" roughness={0.6} />
            </mesh>
            <mesh geometry={g.foot} position={[s * 0.2, 0.04, 0.05]} castShadow>
              <meshStandardMaterial color="#121212" roughness={0.5} />
            </mesh>
          </group>
        ))}
      <group position={[0, legLen, 0]} scale={[1, breathe, 1]}>
        <Part geo={g.body} color={silhouette ? '#07080A' : '#ffffff'} map={fitTex} rough={L.outfit === 'leather' ? 0.34 : 0.78} line={0.03} />
        <Arm s={-1} pose={armL} color={sleeve} cuff={cuff} glove={silhouette ? '#07080A' : undefined} hands={hands} />
        <Arm s={1} pose={armR} color={sleeve} cuff={cuff} glove={silhouette ? '#07080A' : undefined} hands={hands} />
        {propR && <group position={(ARM[armR] || ARM.down)(1)[1]}>{propR}</group>}
        {propL && <group position={(ARM[armL] || ARM.down)(-1)[1]}>{propL}</group>}
      </group>
      <group position={[0, legLen + 1.28 * breathe + r * 0.74, 0]} rotation={headTurn}>
        <Part geo={g.head} color={skin} rough={0.72} line={0.034} />
        {faceMat && <mesh geometry={g.face} material={faceMat} />}
        {L.glasses3d && !silhouette && <Glasses3D r={r} />}
        {L.hat && <Hat3D kind={L.hat} r={r} color={hatCol} />}
        {!silhouette && <Hair style={L.hair} r={r} color={L.hairColor} hi={L.hairHi} />}
        {silhouette && <Hair style={L.hair} r={r} color="#07080A" hi="#07080A" />}
      </group>
    </group>
  );
};
