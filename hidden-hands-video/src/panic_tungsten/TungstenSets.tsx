// @ts-nocheck
/**
 * Panic Lab — "The Gold Bars Filled With Tungsten"
 * 5 Walk-In 3D Sets + Hero Cutaway Mechanisms (TungstenSets.tsx)
 * Built to `.agents/skills/ricks-sets-and-3d-vfx/` Mode A & Mode B rules:
 *   - 3 depth planes (foreground anchor + hero stage + textured dual-tone backdrop)
 *   - Procedural diffuse + bump PBR surfaces (brick, cinderblock, wood, tile)
 *   - Signature Rick's 3D VFX (volumetric pendant cones, sunbeam, sparks, glint-gold, ultrasound waves)
 *   - Every set accepts `showCast = true` so clean backplates or populated frames render identically!
 */
import * as THREE from 'three';
import React, {useMemo} from 'react';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {RicksInked, PLUM_HEX, setRicksLight} from '../three/RicksThreeKit';
import {
  makeBrickTex, makeCinderblockTex, makeWoodPlankTex, makeTileFloorTex, makeSkyTex,
  SunbeamWedge, LampLightCone, DustMotes, StarSparkle,
  WallClock3D, WallSconce3D, ImpactBurstLines, NeonSign3D,
} from '../three/RicksSetVFX';
import {TungstenActor, matteToon} from './TungstenCast';
import {GoldBar as GlintGoldBar, goldMetal, studioEnv} from './goldMetal';
import {ASSAY_SUN, VAULT_KEY, VAULT_PROBE_GRIP} from './blocking.mjs';

// ------------------------------------------------------------------ v4 surface textures (Ricks texture pass, 2 Dec 2026)
const rnd = (seed) => { let x = seed; return () => { x = (x * 16807) % 2147483647; return x / 2147483647; }; };
const canvasTex = (w, h, draw, rep = [1, 1]) => {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 4; return t;
};
// painted cast iron: mottled red paint, chipped edges showing bare steel, dark grime in the corners
const paintedIronTex = (base = '#B02A26') => canvasTex(512, 512, (g, W, H) => {
  const r = rnd(7); g.fillStyle = base; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 2600; i++) { const v = r(); g.fillStyle = v < 0.5 ? 'rgba(60,8,8,0.10)' : 'rgba(255,140,110,0.07)'; g.fillRect(r() * W, r() * H, 2 + r() * 6, 2 + r() * 6); }
  const gr = g.createRadialGradient(W / 2, H / 2, W * 0.25, W / 2, H / 2, W * 0.75); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(30,6,6,0.45)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) {   // chips along the edges
    const e = Math.floor(r() * 4), u = r(); const x = e === 0 ? u * W : e === 1 ? W - r() * 22 : e === 2 ? u * W : r() * 22, y = e === 0 ? r() * 22 : e === 1 ? u * H : e === 2 ? H - r() * 22 : u * H;
    g.fillStyle = '#C9CED6'; g.beginPath(); g.ellipse(x, y, 3 + r() * 9, 2 + r() * 5, r() * 3, 0, 7); g.fill();
    g.strokeStyle = 'rgba(40,10,10,0.6)'; g.lineWidth = 1.5; g.stroke();
  }
  g.strokeStyle = 'rgba(255,230,220,0.18)'; g.lineWidth = 1; for (let i = 0; i < 40; i++) { const x = r() * W, y = r() * H; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20 + r() * 50, y + (r() - 0.5) * 12); g.stroke(); }
});
// counter front: light grey-blue laminate with a soft vertical brushed grain and a darker floor-grime band at the bottom
const laminateTex = () => canvasTex(512, 256, (g, W, H) => {
  const r = rnd(11); g.fillStyle = '#B4C1D2'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.5 ? 'rgba(70,90,120,0.06)' : 'rgba(255,255,255,0.07)'; g.fillRect(r() * W, 0, 1 + r() * 2, H); }
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(255,255,255,0.18)'); gr.addColorStop(0.55, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(40,50,80,0.35)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 25; i++) { g.strokeStyle = 'rgba(60,70,95,0.18)'; g.lineWidth = 1; const x = r() * W, y = H * (0.6 + r() * 0.35); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10 + r() * 40, y + (r() - 0.5) * 4); g.stroke(); }
});
// quilted dark-red velvet for the inside of the safe
const velvetQuiltTex = () => canvasTex(256, 256, (g, W, H) => {
  const r = rnd(5); g.fillStyle = '#6A2A2C'; g.fillRect(0, 0, W, H);
  const n = 4, c = W / n;
  for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) {
    const gr = g.createRadialGradient(i * c, j * c, 2, i * c, j * c, c * 0.72); gr.addColorStop(0, 'rgba(25,6,8,0.55)'); gr.addColorStop(1, 'rgba(255,170,150,0.10)');
    g.fillStyle = gr; g.beginPath(); g.arc(i * c, j * c, c * 0.72, 0, 7); g.fill();
    g.fillStyle = '#E8C070'; g.beginPath(); g.arc(i * c, j * c, 3, 0, 7); g.fill();
  }
  g.strokeStyle = 'rgba(30,8,10,0.5)'; g.lineWidth = 2; for (let k = -n; k <= 2 * n; k++) { g.beginPath(); g.moveTo(k * c, 0); g.lineTo(k * c + H, H); g.stroke(); g.beginPath(); g.moveTo(k * c, 0); g.lineTo(k * c - H, H); g.stroke(); }
  for (let i = 0; i < 1500; i++) { g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.06)' : 'rgba(255,200,190,0.05)'; g.fillRect(r() * W, r() * H, 2, 2); }
}, [2, 2]);
const assayFeltTex = () => canvasTex(256, 256, (g, width, height) => {
  const random = rnd(37);
  g.fillStyle = '#294E70';
  g.fillRect(0, 0, width, height);
  for (let i = 0; i < 4500; i++) {
    g.fillStyle = random() < 0.55 ? 'rgba(9,25,44,0.18)' : 'rgba(143,185,211,0.14)';
    g.fillRect(random() * width, random() * height, 1 + random() * 2, 1);
  }
}, [3, 2]);

const machinedMetalTex = () => canvasTex(256, 256, (g, width, height) => {
  const random = rnd(71);
  g.fillStyle = '#8593A7';
  g.fillRect(0, 0, width, height);
  for (let i = 0; i < 43; i++) {
    g.beginPath();
    g.arc(width / 2, height / 2, 3 + i * 2.9, 0, Math.PI * 2);
    g.strokeStyle = random() < 0.63 ? 'rgba(42,52,67,0.33)' : 'rgba(202,215,231,0.45)';
    g.lineWidth = 0.5 + random() * 1.3;
    g.stroke();
  }
});

// ------------------------------------------------------------------ Shared Set Primitives
const InkBox = ({p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0], c = '#888888', mat = null, ink = 0.011, bevel = 0}) => {
  const geo = useMemo(() => bevel > 0
    ? new RoundedBoxGeometry(s[0], s[1], s[2], 4, Math.min(bevel, Math.min(...s) * 0.45))
    : new THREE.BoxGeometry(s[0], s[1], s[2]), [s.join(), bevel]);
  const m = useMemo(() => mat || matteToon(c, {tint: 0.28, shadowLo: 0.78}), [c, mat]);
  return <RicksInked geo={geo} mat={m} outline={ink * 1.7} position={p} rotation={r} />;
};

const SunPatch = () => {
  const geo = useMemo(() => { const sh = new THREE.Shape(); sh.moveTo(-3.6, 0.9); sh.lineTo(-2.3, 0.9); sh.lineTo(0.2, 3.4); sh.lineTo(-1.1, 3.4); sh.closePath(); return new THREE.ShapeGeometry(sh); }, []);
  return <mesh geometry={geo} position={[0, 0, -2.485]}><meshBasicMaterial color="#FFE85A" transparent opacity={0.42} toneMapped={false} depthWrite={false} /></mesh>;
};

const AssaySunPatch = () => {
  const z = -2.485;
  const geometry = useMemo(() => {
    const {slope, depth, center, halfWidth} = ASSAY_SUN;
    const left = -2.04;
    const right = 1.28;
    const y = (x) => center + slope * x - depth * z;
    const strip = new THREE.Shape();
    strip.moveTo(left, y(left) - halfWidth);
    strip.lineTo(right, y(right) - halfWidth);
    strip.lineTo(right, y(right) + halfWidth);
    strip.lineTo(left, y(left) + halfWidth);
    strip.closePath();
    return new THREE.ShapeGeometry(strip);
  }, []);
  return (
    <mesh geometry={geometry} position={[0, 0, z]}>
      <meshBasicMaterial color="#F7D765" transparent opacity={0.40} toneMapped={false} depthWrite={false} />
    </mesh>
  );
};

const InkCyl = ({p = [0, 0, 0], rt = 0.2, rb = 0.2, h = 0.5, r = [0, 0, 0], c = '#888888', mat = null, ink = 0.010, seg = 28}) => {
  const geo = useMemo(() => new THREE.CylinderGeometry(rt, rb, h, seg), [rt, rb, h, seg]);
  const m = useMemo(() => mat || matteToon(c, {tint: 0.28, shadowLo: 0.78}), [c, mat]);
  return <RicksInked geo={geo} mat={m} outline={ink * 1.7} position={p} rotation={r} />;
};

// user rule (2 Dec 2026): no explainer labels on screen. A ScreenCard only draws when it is a real device screen (device).
const ScreenCard = ({p = [0, 0, 0], s = [0.6, 0.3], r = [0, 0, 0], title, sub = '', bg = '#0B1E14', border = '#2BF57E', fg = '#3CFFA0', subFg = '#E6FFF0', device = false}) => {
  if (!device) return null;
  return <ScreenCardBody p={p} s={s} r={r} title={title} sub={sub} bg={bg} border={border} fg={fg} subFg={subFg} />;
};
const ScreenCardBody = ({p, s, r, title, sub, bg, border, fg, subFg}) => {
  const tex = useMemo(() => {
    const cv = document.createElement('canvas');
    cv.width = 512; cv.height = Math.max(128, Math.round(512 * (s[1] / s[0])));
    const c = cv.getContext('2d');
    c.fillStyle = bg; c.fillRect(0, 0, cv.width, cv.height);
    c.strokeStyle = border; c.lineWidth = 14; c.strokeRect(10, 10, cv.width - 20, cv.height - 20);
    c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle';
    const fs = title.length > 14 ? 38 : (title.length > 10 ? 46 : (sub ? 56 : 66));
    c.font = `900 ${fs}px Arial`;
    c.fillText(title, cv.width / 2, sub ? cv.height * 0.40 : cv.height * 0.52);
    if (sub) {
      const sfs = sub.length > 17 ? 26 : 32;
      c.fillStyle = subFg; c.font = `bold ${sfs}px Arial`;
      c.fillText(sub, cv.width / 2, cv.height * 0.74);
    }
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  }, [title, sub, bg, border, fg, subFg, s.join()]);

  return (
    <group position={p} rotation={r}>
      <InkBox s={[s[0] + 0.05, s[1] + 0.05, 0.05]} c="#222530" ink={0.008} />
      <mesh position={[0, 0, 0.028]}>
        <planeGeometry args={s} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  );
};


// ------------------------------------------------------------------ Added props (2 Dec 2026 set upgrade)
// Telugu shop sign: canvas matches the board's shape, drawn with a Telugu font (no stretching = no broken letters)
const TeluguSign = ({p = [0, 0, 0], w = 2.2, h = 0.46, text, bg = '#1A1410', fg = '#FFD86A', frame = '#C99A3A'}) => {
  const tex = useMemo(() => {
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = Math.round(1024 * h / w);
    const c = cv.getContext('2d'); c.fillStyle = bg; c.fillRect(0, 0, cv.width, cv.height);
    c.strokeStyle = frame; c.lineWidth = 16; c.strokeRect(10, 10, cv.width - 20, cv.height - 20);
    let px = cv.height * 0.56; c.font = `bold ${px}px Nirmala UI, Gautami, sans-serif`;
    const tw = c.measureText(text).width; if (tw > cv.width * 0.86) { px *= (cv.width * 0.86) / tw; c.font = `bold ${px}px Nirmala UI, Gautami, sans-serif`; }
    c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, cv.width / 2, cv.height * 0.54);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }, [text, w, h, bg, fg, frame]);
  return (
    <group position={p}>
      <InkBox s={[w + 0.08, h + 0.08, 0.06]} c="#2A2018" ink={0.009} />
      <mesh position={[0, 0, 0.035]}><planeGeometry args={[w, h]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
    </group>
  );
};
const _gold = () => new THREE.MeshStandardMaterial({color: '#F2B230', emissive: '#7A4A00', emissiveIntensity: 0.25, metalness: 0.75, roughness: 0.25});
// a gold necklace hanging on a small velvet bust
const NecklaceBust = ({p = [0, 0, 0], s = 1, velvet = '#5A1424'}) => {
  const gm = useMemo(_gold, []);
  return (
    <group position={p} scale={s}>
      <InkCyl p={[0, 0.05, 0]} rt={0.07} rb={0.09} h={0.1} c="#2A1A14" ink={0.005} />
      <InkCyl p={[0, 0.22, 0]} rt={0.05} rb={0.11} h={0.26} c={velvet} ink={0.006} />
      <mesh position={[0, 0.25, 0.06]} rotation={[0.35, 0, 0]} material={gm}><torusGeometry args={[0.085, 0.012, 8, 28, Math.PI]} /></mesh>
      <mesh position={[0, 0.17, 0.095]} material={gm}><sphereGeometry args={[0.022, 12, 10]} /></mesh>
    </group>
  );
};
const Bangles = ({p = [0, 0, 0], n = 4}) => {
  const gm = useMemo(_gold, []);
  return <group position={p}>{Array.from({length: n}).map((_, k) => <mesh key={k} position={[0, 0.018 + k * 0.026, 0]} rotation={[Math.PI / 2, 0, 0]} material={gm}><torusGeometry args={[0.06, 0.011, 8, 24]} /></mesh>)}</group>;
};
// glass jewellery showcase: lit glass box on a wooden base, necklaces + bangles inside
const JewelleryCase = ({p = [0, 0, 0], w = 1.2}) => {
  const glass = useMemo(() => new THREE.MeshStandardMaterial({color: '#CFEFF6', transparent: true, opacity: 0.22, roughness: 0.08}), []);
  return (
    <group position={p}>
      <InkBox p={[0, 0.42, 0]} s={[w, 0.84, 0.62]} c="#5A3220" ink={0.010} />
      <InkBox p={[0, 0.86, 0]} s={[w + 0.04, 0.04, 0.66]} c="#2E1A10" ink={0.008} />
      <InkBox p={[0, 0.9, 0]} s={[w - 0.08, 0.03, 0.54]} c="#6E1830" ink={0} />
      <mesh position={[0, 1.1, 0]} material={glass}><boxGeometry args={[w - 0.04, 0.42, 0.6]} /></mesh>
      <pointLight position={[0, 1.25, 0]} color="#FFE2A0" intensity={1.2} distance={1.4} decay={2} />
      {Array.from({length: Math.max(2, Math.round(w / 0.38))}).map((_, k, arr) => {
        const x = -w / 2 + (k + 0.5) * w / arr.length;
        return k % 2 === 0 ? <NecklaceBust key={k} p={[x, 0.91, -0.08]} s={0.9} /> : <Bangles key={k} p={[x, 0.92, 0.06]} n={3} />;
      })}
    </group>
  );
};
// ultrasound monitor: two LIVE animated traces, the echo on the fake bar comes back EARLY (left), the real one later (right).
const EchoMonitor = ({p = [0, 0, 0], w = 1.0, h = 0.6, T = 0}) => {
  const tex = useMemo(() => {
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = Math.round(1024 * h / w); const c = cv.getContext('2d');
    const H = cv.height; c.fillStyle = '#06121A'; c.fillRect(0, 0, 1024, H);
    c.strokeStyle = 'rgba(80,150,180,0.22)'; c.lineWidth = 2;
    for (let x = 0; x < 1024; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
    for (let y = 0; y < H; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(1024, y); c.stroke(); }
    const trace = (y0, echoX, col) => {
      c.strokeStyle = col; c.lineWidth = 7; c.beginPath();
      for (let x = 30; x < 1000; x += 3) {
        const pulse = Math.exp(-Math.pow((x - 90) / 14, 2)) * 0.9, echo = Math.exp(-Math.pow((x - echoX) / 16, 2)) * 0.85;
        const y = y0 - (pulse + echo) * H * 0.22 * Math.sin(x * 0.35); x === 30 ? c.moveTo(x, y) : c.lineTo(x, y);
      }
      c.stroke(); c.fillStyle = col; c.beginPath(); c.arc(echoX, y0 + H * 0.16, 15, 0, 7); c.fill();
    };
    trace(H * 0.30, 790, '#38F2FF');   // real gold: echo comes back later
    trace(H * 0.74, 440, '#FF4A5C');   // tungsten inside: echo comes back early
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, [w, h]);
  const sweep = ((T * 0.65) % 1) - 0.5;
  const flash = 0.6 + 0.4 * Math.sin(T * 14);
  return (
    <group position={p}>
      <InkBox s={[w + 0.1, h + 0.1, 0.08]} c="#1A222C" ink={0.010} />
      <mesh position={[0, 0, 0.045]}><planeGeometry args={[w, h]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      {/* Live vertical radar sweep line + pulsing red early-echo ping marker */}
      <mesh position={[sweep * w * 0.92, 0, 0.049]}>
        <planeGeometry args={[0.014, h * 0.94]} />
        <meshBasicMaterial color="#9CFFFF" transparent opacity={0.55} toneMapped={false} depthWrite={false} />
      </mesh>
      <mesh position={[-0.07 * w, -0.24 * h, 0.050]} scale={[1 + flash * 0.35, 1 + flash * 0.35, 1]}>
        <ringGeometry args={[0.025, 0.042, 24]} />
        <meshBasicMaterial color="#FF4A5C" transparent opacity={0.85} toneMapped={false} depthWrite={false} />
      </mesh>
      <InkBox p={[0, -h / 2 - 0.22, -0.02]} s={[0.08, 0.36, 0.08]} c="#1A222C" ink={0.008} />
      <InkBox p={[0, -h / 2 - 0.4, 0]} s={[0.4, 0.04, 0.26]} c="#1A222C" ink={0.008} />
    </group>
  );
};
// bench drill press: base, column, head with motor, animated feed handle, spinning chuck + bit
const DrillPress = ({p = [0, 0, 0], bitTip = 0.23, spin = 0, handleRot = 0}) => {
  const steel = useMemo(() => new THREE.MeshStandardMaterial({color: '#9BA5B6', metalness: 0.78, roughness: 0.28}), []);
  const painted = useMemo(() => new THREE.MeshStandardMaterial({map: paintedIronTex('#C8322A'), roughness: 0.48, metalness: 0.18}), []);
  return (
    <group position={p}>
      <InkBox p={[0, -0.07, -0.4]} s={[0.42, 0.06, 0.34]} c="#2E3A48" ink={0.008} />
      <InkCyl p={[0, 0.42, -0.42]} rt={0.035} rb={0.035} h={1.0} mat={steel} ink={0.006} />
      <InkBox p={[0, 0.86, -0.2]} s={[0.26, 0.24, 0.5]} mat={painted} ink={0.010} bevel={0.012} />
      <InkCyl p={[0, 1.06, -0.36]} rt={0.1} rb={0.1} h={0.2} c="#2A2E38" ink={0.008} />
      <InkCyl p={[0.18, 0.84, -0.12]} rt={0.012} rb={0.012} h={0.3} r={[0, 0, Math.PI / 2]} mat={steel} ink={0.004} />
      <group position={[0.33, 0.84, -0.12]} rotation={[handleRot, 0, 0]}>
        {[0, 1, 2].map((k) => <InkCyl key={k} p={[0, Math.sin(k * 2.09) * 0.1, Math.cos(k * 2.09) * 0.1]} rt={0.01} rb={0.01} h={0.2} r={[k * 2.09, 0, 0]} mat={steel} ink={0.004} />)}
      </group>
      <group rotation={[0, spin, 0]}>
        <InkCyl p={[0, 0.66, 0]} rt={0.05} rb={0.04} h={0.16} c="#2A2E38" ink={0.007} />
        <InkCyl p={[0, (0.58 + bitTip) / 2, 0]} rt={0.013} rb={0.009} h={0.58 - bitTip} mat={steel} ink={0.004} />
      </group>
    </group>
  );
};

// 3D Spark Burst (vibrant orange-white streaks bursting from drill bit!)
const SparkBurst3D = ({position = [0, 0, 0], count = 20, scale = 1}) => {
  const rays = useMemo(() => {
    const out = [];
    for (let i = 0; i < count; i++) {
      const a1 = (i / count) * Math.PI * 2 + (i % 3) * 0.17;
      const elev = 0.25 + ((i * 37) % 10) * 0.08;
      const len = (0.14 + ((i * 19) % 7) * 0.038) * scale;
      const dist = (0.06 + ((i * 13) % 5) * 0.03) * scale;
      const dx = Math.cos(a1) * Math.cos(elev);
      const dy = Math.sin(elev);
      const dz = Math.sin(a1) * Math.cos(elev);
      out.push({
        pos: [dx * dist, dy * dist, dz * dist],
        dir: new THREE.Vector3(dx, dy, dz).normalize(),
        len,
        col: i % 3 === 0 ? '#FFF9CC' : (i % 2 === 0 ? '#FFB830' : '#FF5A1F'),
      });
    }
    return out;
  }, [count, scale]);

  return (
    <group position={position}>
      <mesh>
        <sphereGeometry args={[0.055 * scale, 14, 10]} />
        <meshBasicMaterial color="#FFF8C4" toneMapped={false} />
      </mesh>
      <StarSparkle position={[0, 0.04 * scale, 0.05 * scale]} scale={0.45 * scale} color="#FFD15C" />
      {rays.map((r, i) => {
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), r.dir);
        return (
          <mesh key={i} position={r.pos} quaternion={q}>
            <cylinderGeometry args={[0.004 * scale, 0.011 * scale, r.len, 6]} />
            <meshBasicMaterial color={r.col} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

// Hero Sliced Gold Bar Cutaway exposing 6 cylindrical dark-grey Tungsten rods inside!
export const SlicedTungstenBar = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, showLabel = false}) => {
  const goldMat = goldMetal('polished');
  const cutGoldMat = goldMetal('brushed');
  const tungstenMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#A3ABB8', metalness: 0.45, roughness: 0.42,
  }), []);
  const tungstenEndMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#BCC3CE', metalness: 0.45, roughness: 0.36,
  }), []);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Left intact solid-looking half of gold bar */}
      <InkBox p={[-0.36, 0, 0]} s={[0.42, 0.24, 0.44]} mat={goldMat} ink={0.010} bevel={0.012} />
      {/* Thin real-gold shell wrapping back, top, bottom, and right end of cutaway half */}
      <InkBox p={[0.18, 0, -0.195]} s={[0.68, 0.24, 0.05]} mat={goldMat} ink={0.008} bevel={0.012} />
      <InkBox p={[0.18, 0.10, 0]} s={[0.68, 0.04, 0.44]} mat={cutGoldMat} ink={0.008} bevel={0.012} />
      <InkBox p={[0.18, -0.10, 0]} s={[0.68, 0.04, 0.44]} mat={cutGoldMat} ink={0.008} bevel={0.012} />
      <InkBox p={[0.50, 0, 0]} s={[0.05, 0.24, 0.44]} mat={goldMat} ink={0.008} bevel={0.012} />
      {/* 6 tightly packed cylindrical dark-grey TUNGSTEN RODS exposed in cutaway cavity! */}
      {[-0.042, 0.042].map((ry, ri) =>
        [-0.09, 0.015, 0.12].map((rz, ci) => (
          <group key={`${ri}_${ci}`} position={[0.17, ry, rz]} rotation={[0, 0, Math.PI / 2]}>
            <InkCyl rt={0.038} rb={0.038} h={0.62} mat={tungstenMat} ink={0.005} seg={20} />
            <mesh position={[0, 0.312, 0]} material={tungstenEndMat}>
              <cylinderGeometry args={[0.034, 0.034, 0.006, 20]} />
            </mesh>
          </group>
        ))
      )}
      {/* Top stamp gleaming highlight */}
      <mesh position={[-0.36, 0.124, 0]}>
        <boxGeometry args={[0.30, 0.008, 0.24]} />
        <meshBasicMaterial color="#FFF0A8" toneMapped={false} />
      </mesh>
      {showLabel && (
        <ScreenCard p={[-0.36, 0.40, 0.08]} s={[0.68, 0.17]} title="REAL GOLD SHELL" bg="#2E2008" border="#F5B82E" fg="#FFE47A" />
      )}
    </group>
  );
};

// ------------------------------------------------------------------ SET 01: GOLD SHOP COUNTER (Lines 1-8)
export const GoldShopSet = ({showCast = true, safeFill = 8, bare = false, entrance = false, assay = false}) => {
  setRicksLight(assay
    ? {dir: [-0.68, 0.5, 0.53], key: '#FFD29B', keyI: 1.05, amb: '#6F9CDF', ambI: 0.39}
    : {dir: [-0.4, 0.78, 0.48], key: '#FFD294', keyI: 1.08, amb: '#4E82A8', ambI: 0.46});
  const wallTex = useMemo(() => makeCinderblockTex('#7FCCA6', '#5CA584', [7, 3.5]), []);
  const woodTex = useMemo(() => makeWoodPlankTex('#734124', '#4B2814', [2, 1]), []);
  const floorTex = useMemo(() => makeTileFloorTex('#6A9BE0', '#5A8AD4', '#3E64A8', [8, 8]), []);

  const wallMat = useMemo(() => new THREE.MeshStandardMaterial({map: wallTex.map, bumpMap: wallTex.bumpMap, bumpScale: 0.012, roughness: 0.85}), [wallTex]);
  const panelMat = useMemo(() => matteToon('#AEBBCB', {tint: 0.3, shadowLo: 0.72}), []);
  const lamMat = useMemo(() => new THREE.MeshStandardMaterial({map: laminateTex(), roughness: 0.62, metalness: 0.05}), []);
  const quiltMat = useMemo(() => new THREE.MeshStandardMaterial({map: velvetQuiltTex(), roughness: 0.95}), []);
  const seamMat = useMemo(() => matteToon('#7E8DA2', {tint: 0.2}), []);
  const topMat = useMemo(() => matteToon('#F2F4F6', {tint: 0.18, shadowLo: 0.84}), []);
  const woodMat = useMemo(() => new THREE.MeshStandardMaterial({map: woodTex.map, bumpMap: woodTex.bumpMap, bumpScale: 0.025, roughness: 0.78}), [woodTex]);
  const floorMat = useMemo(() => new THREE.MeshStandardMaterial({map: floorTex.map, roughness: 0.85}), [floorTex]);
  const glassMat = useMemo(() => new THREE.MeshStandardMaterial({color: '#B8E4EE', transparent: true, opacity: 0.30, roughness: 0.15}), []);
  const velvetMat = useMemo(() => new THREE.MeshStandardMaterial({map: assayFeltTex(), roughness: 0.98}), []);
  const safeMat = useMemo(() => new THREE.MeshStandardMaterial({color: '#2B313E', metalness: 0.55, roughness: 0.45}), []);
  const chromeMat = useMemo(() => new THREE.MeshStandardMaterial({color: '#C6D0DC', metalness: 0.75, roughness: 0.25}), []);
  const cashMat = useMemo(() => matteToon('#4E8E52', {tint: 0.22}), []);

  return (
    <group>
      <color attach="background" args={['#8FCB9C']} />
      <hemisphereLight args={['#BDDDF9', '#594635', assay ? 0.36 : 0.66]} />
      <directionalLight position={[-3.5, 6, 4.5]} color="#FFE2AA" intensity={assay ? 1.24 : 1.66} castShadow
        shadow-mapSize-width={2048} shadow-mapSize-height={2048}
        shadow-camera-left={-4.2} shadow-camera-right={4.2} shadow-camera-top={4.2} shadow-camera-bottom={-4.2}
        shadow-normalBias={0.015} />
      <pointLight position={[-1.6, 2.67, 0.36]} color="#FFC778" intensity={3.2} distance={5} decay={2} />
      <pointLight position={[1.85, 1.35, 0.9]} color="#8ABEF7" intensity={1.15} distance={4} decay={2} />

      {/* Floor & Back/Side Walls */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow material={floorMat}>
        <planeGeometry args={[14, 12]} />
      </mesh>
      <mesh position={[0, 2.4, -2.5]} receiveShadow material={wallMat}>
        <planeGeometry args={[12, 5.2]} />
      </mesh>
      <mesh position={[-4.2, 2.4, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow material={wallMat}>
        <planeGeometry args={[10, 5.2]} />
      </mesh>
      {assay && (
        <>
          <InkBox p={[-1.62, 1.5, -2.23]} s={[0.12, 3, 0.48]} mat={woodMat} ink={0.008} bevel={0.014} />
          <InkBox p={[1.42, 1.5, -2.28]} s={[0.10, 3, 0.40]} mat={woodMat} ink={0.008} bevel={0.012} />
          <pointLight position={[-0.98, 2.0, -1.4]} color="#FFCD8C" intensity={5.2} distance={2.8} decay={2} />
          <pointLight position={[1.0, 1.55, -1.48]} color="#7296EB" intensity={3.4} distance={2.7} decay={2} />
          <group position={[-0.77, 1.024, 0.59]} rotation={[0, -0.22, 0]}>
            <InkBox s={[0.34, 0.038, 0.23]} c="#32476C" ink={0.005} bevel={0.009} />
            <InkBox p={[0, 0.023, -0.013]} s={[0.29, 0.013, 0.18]} c="#EADEBA" ink={0.003} />
            <InkBox p={[-0.12, 0.03, 0.0]} s={[0.035, 0.015, 0.22]} c="#A56A36" ink={0.002} />
          </group>
        </>
      )}
      {entrance && (
        <group>
          <InkBox p={[1.42, 1.31, 1.34]} s={[0.16, 2.62, 0.20]} mat={woodMat} ink={0.008} bevel={0.020} />
          <InkBox p={[1.329, 1.32, 1.41]} s={[0.028, 2.58, 0.035]} c="#C3924F" ink={0} bevel={0.007} />
          <InkBox p={[1.09, 0.0002, 1.23]} s={[1.36, 0.0004, 0.77]} mat={velvetMat} ink={0} />
        </group>
      )}
      {/* Walnut Wainscoting Trim */}
      <InkBox p={[0, 0.47, -2.42]} s={[11, 0.94, 0.10]} mat={panelMat} ink={0.010} />
      <InkBox p={[0, 0.94, -2.34]} s={[11, 0.055, 0.12]} mat={seamMat} ink={0.005} bevel={0.009} />
      {assay ? <AssaySunPatch /> : <SunPatch />}

      {/* Backplane Hero Props: Sign, Clock, Open Wall Safe full of Gold! */}
      <TeluguSign p={[-0.08, 2.46, -2.4]} w={2.05} h={0.44} text="GOLD SHOP" />
      <WallClock3D position={[-2.15, 2.38, -2.42]} radius={0.26} hour={2} minute={15} />

      {/* Open Steel Wall Safe on right back wall */}
      <group position={[1.95, 1.22, -2.02]}>
        <pointLight position={[0, 0.1, 0.55]} color="#FFD670" intensity={3.2} distance={3.0} decay={1.5} />
        {/* hollow safe body: back, sides, top, bottom, shelves */}
        <InkBox p={[0, 0, -0.34]} s={[1.15, 1.38, 0.04]} mat={safeMat} ink={0.010} />
        <InkBox p={[0, 0, -0.315]} s={[1.05, 1.28, 0.01]} mat={quiltMat} ink={0} />
        <pointLight position={[0, 0.25, 0.05]} color="#FFD9A0" intensity={1.6} distance={1.3} decay={2} />
        <InkBox p={[-0.555, 0, 0]} s={[0.04, 1.38, 0.72]} mat={safeMat} ink={0.010} />
        <InkBox p={[0.555, 0, 0]} s={[0.04, 1.38, 0.72]} mat={safeMat} ink={0.010} />
        <InkBox p={[0, 0.67, 0]} s={[1.15, 0.04, 0.72]} mat={safeMat} ink={0.010} />
        <InkBox p={[0, -0.67, 0]} s={[1.15, 0.04, 0.72]} mat={safeMat} ink={0.010} />
        <InkBox p={[0, -0.41, 0.0]} s={[1.07, 0.03, 0.64]} mat={safeMat} ink={0.006} />
        {/* Open heavy safe door swinging right */}
        <group position={[0.58, 0, 0.36]} rotation={[0, -1.05, 0]}>
          <InkBox p={[0.45, 0, 0]} s={[0.92, 1.24, 0.12]} mat={safeMat} ink={0.010} />
          <InkCyl p={[0.56, 0, 0.09]} rt={0.14} rb={0.14} h={0.05} r={[Math.PI / 2, 0, 0]} mat={chromeMat} ink={0.006} />
        </group>
        {/* Glowing Gold Bar Pyramid + Stocked Velvet Top Shelf inside Safe */}
        <InkBox p={[0, -0.39, 0.04]} s={[1.02, 0.025, 0.58]} c="#5E1824" ink={0} />
        <InkBox p={[0, 0.105, 0.12]} s={[0.90, 0.025, 0.46]} c="#5E1824" ink={0} />
        {/* Ledger + Velvet Boxes on top shelf so safe NEVER looks empty or flat */}
        <InkBox p={[-0.36, 0.19, 0.06]} s={[0.18, 0.14, 0.24]} c="#1E3A5A" ink={0.005} />
        <InkBox p={[0.34, 0.18, 0.04]} s={[0.20, 0.12, 0.20]} c="#7A1830" ink={0.005} />
        <Bangles p={[0.34, 0.24, 0.06]} n={3} />
        {[[-0.22, -0.32], [0.04, -0.32], [0.28, -0.32], [-0.08, -0.20], [0.18, -0.20], [0.05, -0.08], [-0.10, 0.18], [0.14, 0.18]].slice(0, safeFill).map(([bx, by], bi) => (
          <GlintGoldBar key={'sb' + bi} position={[bx, by, 0.14]} scale={by > 0 ? 0.92 : 0.95} />
        ))}
        <InkBox p={[0, 0.08, 0.12]} s={[0.92, 0.04, 0.50]} mat={safeMat} ink={0.006} />
      </group>

      {/* Twin Hanging Warm Amber Brass Pendant Lamps */}
      {[-1.15, 0.95].map((lx, i) => (
        <group key={i} position={[lx, 3.15, 0.15]}>
          <InkCyl p={[0, 0.45, 0]} rt={0.018} rb={0.018} h={0.9} c="#262228" ink={0.005} />
          <InkCyl p={[0, 0, 0]} rt={0.10} rb={0.28} h={0.22} c="#C88E2B" ink={0.009} />
          <mesh position={[0, -0.08, 0]}>
            <sphereGeometry args={[0.08, 16, 12]} />
            <meshBasicMaterial color="#FFF6C8" toneMapped={false} />
          </mesh>
        </group>
      ))}

      <JewelleryCase p={[-0.45, 0, -1.95]} w={1.7} />
      <JewelleryCase p={[-2.55, 0, -1.0]} w={1.0} />
      <group position={[-1.75, 1.55, -2.36]}>
        {[0, 0.5].map((dy, i) => <InkBox key={i} p={[0, dy, 0]} s={[1.5, 0.05, 0.28]} c="#5A3220" ink={0.008} />)}
        {[-0.5, -0.1, 0.3].map((x, i) => <InkBox key={'b' + i} p={[x, 0.11, 0.02]} s={[0.24, 0.16, 0.18]} c={['#7A1830', '#1E4A6A', '#6A1E5A'][i]} ink={0.006} />)}
        {[-0.45, 0.05, 0.45].map((x, i) => <NecklaceBust key={'n' + i} p={[x, 0.53, 0.02]} s={0.75} velvet={['#1E3A5A', '#5A1424', '#2E4A2A'][i]} />)}
      </group>
      {/* Mid-Plane Hero Walnut & Brass Paneled Bullion Counter (Rich Wood Grain + Brass Trim, ZERO flat grey slab!) */}
      <group position={[0, 0, 0.25]}>
        <InkBox p={[0, 0.46, 0]} s={[3.4, 0.92, 0.92]} mat={woodMat} ink={0.010} bevel={0.023} />
        <pointLight position={[0, 0.30, 1.15]} color="#FFC87A" intensity={2.2} distance={2.4} decay={1.8} />
        {/* 3 Recessed Framed Wood Panels + Brushed Brass Trim Molding */}
        {[-1.08, 0, 1.08].map((px, pi) => (
          <group key={pi} position={[px, 0.48, 0.465]}>
            <InkBox p={[0, 0, 0]} s={[0.94, 0.62, 0.038]} c="#4A2714" ink={0.006} bevel={0.012} />
            <InkBox p={[0, 0, 0.026]} s={[0.84, 0.52, 0.035]} mat={woodMat} ink={0.005} bevel={0.013} />
          </group>
        ))}
        <InkBox p={[0, 0.86, 0.472]} s={[3.44, 0.045, 0.035]} c="#D6A238" ink={0.005} />
        <InkBox p={[0, 0.07, 0.472]} s={[3.42, 0.14, 0.03]} c="#28160E" ink={0.006} />
        <InkBox p={[0, 0.94, 0]} s={[3.52, 0.07, 1.00]} mat={woodMat} ink={0.010} bevel={0.019} />
        {/* Leave clearance from the felt top at y=1.010, including the ink hull. */}
        <InkBox p={[0, 0.985, 0.04]} s={[2.21, 0.031, 0.72]} c="#1A303C" ink={0} bevel={0.010} />
        <InkBox p={[0, 1.002, 0.04]} s={[2.15, 0.016, 0.68]} mat={velvetMat} ink={0} bevel={0.004} />

        {/* Hero Test 1: Precision Digital Scale (EXACT) */}
        {!bare && <group position={[-0.78, 1.05, 0.08]}>
          <InkBox p={[0, 0, 0]} s={[0.46, 0.08, 0.40]} c="#D6DCE4" ink={0.008} />
          <InkCyl p={[0, 0.06, -0.02]} rt={0.16} rb={0.16} h={0.03} mat={chromeMat} ink={0.006} />
          <GlintGoldBar position={[0, 0.125, -0.02]} scale={0.95} />
          <ScreenCard p={[0, 0.04, 0.21]} s={[0.36, 0.12]} r={[-0.45, 0, 0]} title="311.0 g" bg="#0B2014" border="#2BF57E" fg="#3CFFA0" device />
        </group>}

        {/* Hero Test 2: Center Gold Bar + Green XRF Laser Dot + Floating PURE GOLD Screen! */}
        {!bare && <group position={[0.04, 1.06, 0.04]}>
          <GlintGoldBar position={[0, 0.02, 0]} scale={1.18} />
          {/* Glowing green X-ray surface scan ring */}
          <mesh position={[0, 0.085, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.035, 0.068, 24]} />
            <meshBasicMaterial color="#30FF88" toneMapped={false} side={THREE.DoubleSide} />
          </mesh>
          <InkBox p={[0.02, 0.12, -0.32]} s={[0.5, 0.24, 0.1]} c="#1C2630" ink={0.008} />
          <ScreenCard p={[0.02, 0.13, -0.26]} s={[0.42, 0.17]} title="PURE GOLD" bg="#082414" border="#2BF57E" fg="#44FFA0" device />
        </group>}

        {/* Hero Test 3: Horseshoe Magnet + $18K Cash Stack */}
        {!bare && <group position={[0.72, 1.06, 0.06]}>
          <InkBox p={[-0.08, 0.03, -0.12]} s={[0.14, 0.08, 0.07]} c="#D62E2E" ink={0.007} />
          <InkBox p={[-0.08, 0.03, 0.06]} s={[0.14, 0.08, 0.07]} c="#D62E2E" ink={0.007} />
          <InkBox p={[-0.14, 0.03, -0.03]} s={[0.07, 0.08, 0.25]} c="#D62E2E" ink={0.007} />
          <InkBox p={[0.01, 0.03, -0.12]} s={[0.05, 0.08, 0.07]} mat={chromeMat} ink={0.006} />
          <InkBox p={[0.01, 0.03, 0.06]} s={[0.05, 0.08, 0.07]} mat={chromeMat} ink={0.006} />
          {/* Cash Bundles */}
          {[0, 0.055, 0.11].map((cy, ci) => (
            <group key={ci} position={[0.28, cy + 0.02, 0.02]} rotation={[0, ci * 0.12, 0]}>
              <InkBox s={[0.24, 0.048, 0.12]} mat={cashMat} ink={0.006} />
              <InkBox s={[0.06, 0.052, 0.124]} c="#E8C652" ink={0.004} />
            </group>
          ))}
        </group>}
      </group>

      {/* Cast Staging */}
      {showCast && (
        <>
          <TungstenActor role="dealer" face="happy" position={[-0.48, 0.22, -0.52]} rotY={16} armL="hips" armR="hold" propR="xrf_gun" />
          <TungstenActor role="supplier" face="smug" position={[1.18, 0, 1.02]} rotY={-142} armL="hips" armR="carry" propR="briefcase" />
        </>
      )}
    </group>
  );
};

// ------------------------------------------------------------------ SET 02: DIAMOND DISTRICT BULLION STREET (Lines 9-11)
export const DiamondStreetSet = ({showCast = true}) => {
  setRicksLight({dir: [-0.52, 0.72, 0.45], key: '#FFE2A8', keyI: 1.12, amb: '#689AE8', ambI: 0.48});
  const brickLeft = useMemo(() => makeBrickTex('#A8523A', '#5E2E22', [3, 3]), []);
  const brickRight = useMemo(() => makeBrickTex('#3D546B', '#233242', [3, 3]), []);
  const paveTex = useMemo(() => makeTileFloorTex('#C8BEB0', '#BAB0A2', '#8B8175', [8, 8]), []);
  const skyTex = useMemo(() => makeSkyTex(['#4688D8', '#8CC4EE', '#FFE0B4'], [0.18, 0.25, 0.12, '#FFF2BA'], false), []);

  const matLeft = useMemo(() => new THREE.MeshStandardMaterial({map: brickLeft.map, bumpMap: brickLeft.bumpMap, bumpScale: 0.03, roughness: 0.88}), [brickLeft]);
  const matRight = useMemo(() => new THREE.MeshStandardMaterial({map: brickRight.map, bumpMap: brickRight.bumpMap, bumpScale: 0.03, roughness: 0.88}), [brickRight]);
  const paveMat = useMemo(() => new THREE.MeshStandardMaterial({map: paveTex.map, roughness: 0.90}), [paveTex]);

  return (
    <group>
      <color attach="background" args={['#6DA8E0']} />
      <hemisphereLight args={['#D6EAFF', '#7B6852', 1.15]} />
      <directionalLight position={[-5, 8, 5]} color="#FFE8B8" intensity={2.3} castShadow />

      {/* Sky Backdrop + Distant City Skyline Behind Alley Gap (Zero Empty Horizon!) */}
      <mesh position={[0, 4.2, -9]}>
        <planeGeometry args={[26, 12]} />
        <meshBasicMaterial map={skyTex} />
      </mesh>
      <group position={[0, 0, -6.8]}>
        <InkBox p={[-0.25, 2.4, 0]} s={[2.2, 4.8, 1.4]} c="#4B6688" ink={0.010} />
        <InkBox p={[1.6, 3.1, -0.8]} s={[2.4, 6.2, 1.4]} c="#3A5070" ink={0.010} />
        <InkBox p={[-2.4, 2.9, -0.6]} s={[2.2, 5.8, 1.4]} c="#5D7494" ink={0.010} />
        {[-0.7, -0.25, 0.2].map((wx, wi) =>
          [1.2, 2.1, 3.0, 3.9].map((wy, hi) => (
            <mesh key={`${wi}_${hi}`} position={[wx, wy, 0.72]}>
              <planeGeometry args={[0.26, 0.42]} />
              <meshBasicMaterial color={(wi + hi) % 3 === 0 ? '#FFE6A0' : '#9CC4E8'} />
            </mesh>
          ))
        )}
      </group>

      {/* Sidewalk + Road */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow material={paveMat}>
        <planeGeometry args={[18, 8]} />
      </mesh>
      <InkBox p={[0, 0.05, 2.25]} s={[18, 0.12, 0.22]} c="#DCD4C6" ink={0.008} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 5.2]} receiveShadow>
        <planeGeometry args={[18, 6]} />
        <meshStandardMaterial color="#383C46" roughness={0.92} />
      </mesh>
      {[-4.2, -1.4, 1.4, 4.2].map((dx, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[dx, 0.0, 4.6]}>
          <planeGeometry args={[1.4, 0.14]} />
          <meshBasicMaterial color="#F2D262" />
        </mesh>
      ))}

      {/* Left Storefront: GOLD EXCHANGE (Warm Terracotta Brick + Emerald Awning + Detailed Paneled Door & Glass Window) */}
      <group position={[-2.15, 0, -2.4]}>
        <InkBox p={[0, 2.5, 0]} s={[3.5, 5.0, 2.4]} mat={matLeft} ink={0.012} />
        <InkBox p={[0, 5.08, 0]} s={[3.7, 0.22, 2.6]} c="#6B372A" ink={0.012} />
        <InkBox p={[0, 2.15, 1.55]} s={[3.35, 0.14, 0.85]} r={[0.26, 0, 0]} c="#1F6F52" ink={0.010} />
        <TeluguSign p={[0, 2.66, 1.26]} w={2.3} h={0.44} text="GOLD EXCHANGE" />
        {/* Display Window with Glass Sheen + Warm Interior Glow */}
        <InkBox p={[-0.45, 1.18, 1.21]} s={[1.65, 1.32, 0.08]} c="#2B221E" ink={0.010} />
        <mesh position={[-0.45, 1.18, 1.255]}><planeGeometry args={[1.5, 1.18]} /><meshBasicMaterial color="#4A321C" toneMapped={false} /></mesh>
        <mesh position={[-0.72, 1.22, 1.262]} rotation={[0, 0, -0.35]}><planeGeometry args={[0.22, 1.25]} /><meshBasicMaterial color="#D8F2FF" transparent opacity={0.22} depthWrite={false} /></mesh>
        <pointLight position={[-0.45, 1.5, 1.6]} color="#FFE2A0" intensity={1.8} distance={2.2} decay={2} />
        <InkBox p={[-0.45, 0.66, 1.4]} s={[1.4, 0.06, 0.3]} c="#5A1424" ink={0.006} />
        {[-0.95, -0.45, 0.05].map((x, i) => <NecklaceBust key={i} p={[x, 0.69, 1.4]} s={1.1} />)}
        {/* Detailed Paneled Shop Door with Glass Pane & Brass Handle */}
        <group position={[1.02, 1.05, 1.22]}>
          <InkBox p={[0, 0, 0]} s={[0.84, 2.08, 0.08]} c="#5A331E" ink={0.010} />
          <mesh position={[0, 0.42, 0.045]}><planeGeometry args={[0.56, 0.78]} /><meshBasicMaterial color="#F8D894" toneMapped={false} /></mesh>
          <InkBox p={[0, -0.44, 0.045]} s={[0.56, 0.62, 0.025]} c="#442414" ink={0.005} />
          <InkBox p={[0, -0.94, 0.048]} s={[0.74, 0.14, 0.02]} c="#D6A238" ink={0.004} />
          <InkCyl p={[-0.28, -0.02, 0.065]} rt={0.025} rb={0.025} h={0.14} c="#E8B842" ink={0.004} />
        </group>
      </group>

      {/* Right Storefront: WE BUY GOLD (Slate Blue Brick + Burgundy Awning + Detailed Paneled Door & Glass Window) */}
      <group position={[1.95, 0, -2.4]}>
        <InkBox p={[0, 2.75, 0]} s={[3.3, 5.5, 2.4]} mat={matRight} ink={0.012} />
        <InkBox p={[0, 5.58, 0]} s={[3.5, 0.22, 2.6]} c="#273647" ink={0.012} />
        <InkBox p={[0, 2.15, 1.55]} s={[3.15, 0.14, 0.85]} r={[0.26, 0, 0]} c="#8E2634" ink={0.010} />
        <TeluguSign p={[0, 2.66, 1.26]} w={2.2} h={0.44} text="WE BUY GOLD" bg="#22141E" />
        <InkBox p={[0.35, 1.18, 1.21]} s={[1.55, 1.32, 0.08]} c="#1E2838" ink={0.010} />
        <mesh position={[0.35, 1.18, 1.255]}><planeGeometry args={[1.42, 1.18]} /><meshBasicMaterial color="#362A3E" toneMapped={false} /></mesh>
        <mesh position={[0.12, 1.22, 1.262]} rotation={[0, 0, -0.35]}><planeGeometry args={[0.22, 1.25]} /><meshBasicMaterial color="#D8F2FF" transparent opacity={0.20} depthWrite={false} /></mesh>
        <pointLight position={[0.35, 1.5, 1.6]} color="#FFE2A0" intensity={1.8} distance={2.2} decay={2} />
        <InkBox p={[0.35, 0.66, 1.4]} s={[1.34, 0.06, 0.3]} c="#1E2A4A" ink={0.006} />
        {[-0.05, 0.35, 0.75].map((x, i) => (i === 1 ? <NecklaceBust key={i} p={[x, 0.69, 1.4]} s={1.1} velvet="#1E3A5A" /> : <Bangles key={i} p={[x, 0.69, 1.42]} n={4} />))}
        {/* Detailed Paneled Shop Door with Warm Window & Brass Handle */}
        <group position={[-0.95, 1.05, 1.22]}>
          <InkBox p={[0, 0, 0]} s={[0.80, 2.08, 0.08]} c="#442E26" ink={0.010} />
          <mesh position={[0, 0.42, 0.045]}><planeGeometry args={[0.52, 0.78]} /><meshBasicMaterial color="#F2CC82" toneMapped={false} /></mesh>
          <InkBox p={[0, -0.44, 0.045]} s={[0.52, 0.62, 0.025]} c="#32201A" ink={0.005} />
          <InkBox p={[0, -0.94, 0.048]} s={[0.70, 0.14, 0.02]} c="#D6A238" ink={0.004} />
          <InkCyl p={[0.26, -0.02, 0.065]} rt={0.025} rb={0.025} h={0.14} c="#E8B842" ink={0.004} />
        </group>
      </group>

      {/* Classic Street Lamp + Volumetric Golden Sunbeam across Street */}
      <group position={[-3.3, 0, 1.85]}>
        <InkCyl p={[0, 1.75, 0]} rt={0.045} rb={0.075} h={3.5} c="#262B36" ink={0.008} />
        <InkBox p={[0.35, 3.45, 0]} s={[0.75, 0.07, 0.07]} c="#262B36" ink={0.008} />
        <mesh position={[0.68, 3.30, 0]}>
          <sphereGeometry args={[0.14, 18, 12]} />
          <meshBasicMaterial color="#FFF3C4" toneMapped={false} />
        </mesh>
      </group>

      {/* Whisper Rumor Callout on right side */}
      

      {/* Cast Staging */}
      {showCast && (
        <>
          <TungstenActor role="supplier" face="smug" position={[-1.12, 0, 0.78]} rotY={38} armL="hips" armR="carry" propR="briefcase" legs="step" />
          <TungstenActor role="neighbor" face="whisper" position={[0.72, 0, 0.55]} rotY={38} armL="hips" armR="show" propR="assay_card" lean={6} />
          <TungstenActor role="dealer" face="doubt" position={[1.58, 0, 0.65]} rotY={-42} armL="hips" armR="hips" propR={null} />
        </>
      )}
    </group>
  );
};

// ------------------------------------------------------------------ SET 03: BACKROOM DRILL BENCH (Lines 1, 12-14)
const DrilledGoldBar = ({exposesTungsten, inspect = false}) => {
  const top = 0.229;
  const cutFloor = exposesTungsten ? 0.182 : 0.200;
  const rim = 0.056;
  const shell = useMemo(() => {
    const silhouette = new THREE.Shape();
    silhouette.moveTo(-0.153, -0.080);
    silhouette.lineTo(0.153, -0.080);
    silhouette.lineTo(0.153, 0.080);
    silhouette.lineTo(-0.153, 0.080);
    silhouette.closePath();
    const aperture = new THREE.Path();
    aperture.absarc(0, 0, rim, 0, 2 * Math.PI, true);
    silhouette.holes.push(aperture);
    const geo = new THREE.ExtrudeGeometry(silhouette, {
      depth: 0.071, bevelEnabled: true, bevelThickness: 0.005,
      bevelSize: 0.005, bevelSegments: 3, curveSegments: 32,
    });
    return geo.rotateX(-Math.PI / 2).translate(0, 0.153, 0);
  }, []);
  const core = useMemo(() => {
    const map = machinedMetalTex();
    return new THREE.MeshStandardMaterial(inspect ? {
      map, color: '#DDE0DD', emissive: '#959997', emissiveMap: map, emissiveIntensity: 0.14,
      metalness: 0.29, roughness: 0.48,
    } : {map, metalness: 0.64, roughness: 0.42, envMap: studioEnv(), envMapIntensity: 0.70});
  }, [inspect]);
  const liner = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#392719', side: THREE.BackSide, metalness: 0.35, roughness: 0.56,
    envMap: studioEnv(), envMapIntensity: 0.28,
  }), []);
  return (
    <group>
      <InkBox p={[0, 0.106, 0]} s={[0.379, 0.10, 0.175]} mat={goldMetal('polished')} bevel={0.015} ink={0.005} />
      <mesh geometry={shell} material={goldMetal('polished')} castShadow receiveShadow />
      <mesh position={[0, (top + cutFloor) / 2, 0]} material={liner}>
        <cylinderGeometry args={[rim + 0.001, rim - 0.002, top - cutFloor, 48, 1, true]} />
      </mesh>
      <mesh position={[0, cutFloor, 0]} rotation={[-Math.PI / 2, 0, 0]}
        material={exposesTungsten ? core : goldMetal('brushed')} receiveShadow>
        <circleGeometry args={[rim + 0.004, 48]} />
      </mesh>
      <mesh position={[0, top - 0.002, 0]} rotation={[Math.PI / 2, 0, 0]} material={goldMetal('brushed')}>
        <torusGeometry args={[rim + 0.005, 0.003, 10, 48]} />
      </mesh>
    </group>
  );
};

export const DrillBenchSet = ({showCast = true, stage = 2, cartoonFx = false, T = 0, bitDepth = null}) => {  // stage 0: bar only, 1: drilling + gold curls, 2: grey metal + sparks, 3: retracted inspect
  setRicksLight({dir: [0.22, 0.85, 0.48], key: '#FFBD62', keyI: 1.15, amb: '#2E56C4', ambI: 0.52});
  const wallTex = useMemo(() => makeCinderblockTex('#223D78', '#13244C', [5, 3]), []);
  const woodTex = useMemo(() => makeWoodPlankTex('#7E4D2B', '#4D2C16', [3, 1.5]), []);

  const wallMat = useMemo(() => new THREE.MeshStandardMaterial({map: wallTex.map, bumpMap: wallTex.bumpMap, bumpScale: 0.028, roughness: 0.90}), [wallTex]);
  const woodMat = useMemo(() => new THREE.MeshStandardMaterial({map: woodTex.map, bumpMap: woodTex.bumpMap, bumpScale: 0.03, roughness: 0.80}), [woodTex]);
  const viseMat = useMemo(() => new THREE.MeshStandardMaterial({map: paintedIronTex(), roughness: 0.55, metalness: 0.15}), []);
  const steelMat = useMemo(() => new THREE.MeshStandardMaterial({color: '#9BA5B6', metalness: 0.78, roughness: 0.28}), []);
  const goldCurlMat = goldMetal('polished');
  const activeTip = bitDepth ?? (stage === 0 ? 0.34 : stage === 3 ? 0.44 : 0.215);
  const spin = (stage === 1 || stage === 2) ? T * 28 : 0;
  const handleRot = stage === 0 ? -0.25 : stage === 3 ? -0.35 : 0.45;

  return (
    <group>
      <color attach="background" args={['#0E1A3A']} />
      <hemisphereLight args={['#5882E0', '#382418', 0.85]} />
      <directionalLight position={[1.5, 5.5, 3.2]} color="#FFC878" intensity={2.2} castShadow />
      <pointLight position={[0.1, 1.38, 0.38]} color="#FF8A28" intensity={stage === 2 ? 2.4 : stage === 3 ? 0.18 : 1.2} distance={5} decay={1.7} />

      {/* Cobalt Mode B Cinderblock Backroom */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 10]} />
        <meshStandardMaterial color="#1E2842" roughness={0.92} />
      </mesh>
      <mesh position={[0, 2.3, -2.1]} receiveShadow material={wallMat}>
        <planeGeometry args={[11, 5.2]} />
      </mesh>

      {/* Pegboard Tool Rack, Workshop Storage Shelf & Sconce */}
      <InkBox p={[-1.55, 2.02, -2.02]} s={[1.75, 1.15, 0.06]} c="#3A312C" ink={0.010} />
      {[-2.05, -1.65, -1.25, -0.95].map((tx, i) => (
        <InkCyl key={i} p={[tx, 2.02, -1.94]} rt={0.032} rb={0.032} h={0.58 - (i % 2) * 0.14} mat={steelMat} ink={0.006} />
      ))}
      {/* Left Backroom Metal Shelf with Supply Crates */}
      <group position={[-2.45, 0, -1.65]}>
        <InkBox p={[0, 0.72, 0]} s={[1.05, 0.06, 0.55]} mat={steelMat} ink={0.008} />
        <InkBox p={[0, 1.38, 0]} s={[1.05, 0.06, 0.55]} mat={steelMat} ink={0.008} />
        <InkBox p={[-0.24, 1.56, 0]} s={[0.42, 0.28, 0.36]} c="#A86E34" ink={0.008} />
        <InkBox p={[0.24, 1.54, 0]} s={[0.38, 0.24, 0.34]} c="#384C6E" ink={0.008} />
      </group>
      <WallSconce3D position={[2.05, 2.35, -2.0]} coneHeight={0.01} color="#FFBE5C" />

      {/* Overhead Industrial Shop Lamp Focusing Directly on Vise & Drill! */}
      <group position={[0.05, 2.95, 0.28]}>
        <InkCyl p={[0, 0.45, 0]} rt={0.02} rb={0.02} h={0.9} c="#22242C" ink={0.005} />
        <InkCyl p={[0, 0, 0]} rt={0.12} rb={0.34} h={0.24} c="#2D4A3E" ink={0.010} />
        <mesh position={[0, -0.09, 0]}>
          <sphereGeometry args={[0.09, 16, 12]} />
          <meshBasicMaterial color="#FFF6C0" toneMapped={false} />
        </mesh>
      </group>

      {/* Heavy Oak Workbench */}
      <group position={[0, 0, 0.25]}>
        <InkBox p={[0, 0.92, 0]} s={[3.1, 0.12, 1.05]} mat={woodMat} ink={0.010} bevel={0.024} />
        {[[-1.35, -0.42], [1.35, -0.42], [-1.35, 0.42], [1.35, 0.42]].map(([lx, lz], i) => (
          <InkBox key={i} p={[lx, 0.44, lz]} s={[0.14, 0.88, 0.14]} c="#3A261A" ink={0.009} />
        ))}

        {/* Cast-Iron Bench Vise with Chipped Iron Paint + Machined Steel Jaw Plates */}
        <group position={[0.05, 1.09, 0.06]}>
          <InkBox p={[0, -0.05, 0]} s={[0.48, 0.10, 0.42]} mat={viseMat} ink={0.009} bevel={0.012} />
          <InkBox p={[0, 0.08, -0.15]} s={[0.42, 0.20, 0.12]} mat={viseMat} ink={0.009} bevel={0.012} />
          <InkBox p={[0, 0.08, 0.15]} s={[0.42, 0.20, 0.12]} mat={viseMat} ink={0.009} bevel={0.012} />
          {/* Machined Brushed-Steel Vise Jaw Grips */}
          <InkBox p={[0, 0.13, -0.095]} s={[0.40, 0.09, 0.022]} mat={steelMat} ink={0.005} />
          <InkBox p={[0, 0.13, 0.095]} s={[0.40, 0.09, 0.022]} mat={steelMat} ink={0.005} />
          <InkCyl p={[0, 0.05, 0.26]} rt={0.03} rb={0.03} h={0.22} r={[Math.PI / 2, 0, 0]} mat={steelMat} ink={0.006} />
          <InkCyl p={[0, 0.05, 0.36]} rt={0.018} rb={0.018} h={0.38} r={[0, 0, Math.PI / 2]} mat={steelMat} ink={0.005} />

          {/* Clamped Hero Gold Bar + TRUE 3D RECESSED DRILLED CAVITY exposing Grey Tungsten Core! */}
          {stage === 0
            ? <GlintGoldBar position={[0, 0.14, 0]} scale={1.45} />
            : <DrilledGoldBar exposesTungsten={stage >= 2} inspect={stage === 3} />}
          {/* Animated Curled Yellow Gold Shavings coiled around drilled hole */}
          {stage >= 1 && [[-0.10, 0.04], [0.10, -0.05], [-0.07, -0.08], [0.11, 0.06]].map(([cx, cz], ci) => (
            <mesh key={ci} position={[cx, 0.232, cz]} rotation={[0.45, ci * 1.2 + (stage === 1 ? T * 3 : 0), 0.65]} material={goldCurlMat}>
              <torusGeometry args={[0.026, 0.007, 8, 16, Math.PI * 1.45]} />
            </mesh>
          ))}

          {/* Bench drill press coming down onto the bar */}
          <DrillPress p={[0, 0, 0]} bitTip={activeTip} spin={spin} handleRot={handleRot} />
          {stage === 3 && <pointLight position={[0.03, 0.43, 0.09]} color="#EDF2FF" intensity={0.63} distance={0.75} decay={2} />}

          {/* Explosive Orange-White Spark Burst + Rick's Impact Lines */}
          {stage === 2 && cartoonFx && <SparkBurst3D position={[0, 0.24, 0.03]} count={24} scale={1.25} />}
          {stage === 2 && cartoonFx && <ImpactBurstLines position={[0, 0.42, 0.12]} radius={0.38} count={7} color="#FFE466" />}
        </group>

        {/* Diegetic Readout Badge */}
        
      </group>

      {/* Cast Staging */}
      {showCast && (
        <TungstenActor role="dealer" face="shock" position={[-0.92, 0.24, -0.56]} rotY={24} armL="up" armR="hold" propR={null} lean={6} />
      )}
    </group>
  );
};

export const ForgerWorkpiece = ({position, actorPosition, action, time}) => {
  const {stage, cavity, bitY, coreY, coat, rollerX, rollerY, hand} = action;
  const gold = goldMetal('polished');
  const brushed = goldMetal('brushed');
  const steel = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#A2ADBC', metalness: 0.52, roughness: 0.35, envMap: studioEnv(), envMapIntensity: 0.48,
  }), []);
  const opening = useMemo(() => {
    const outline = (path, x, z) => {
      path.moveTo(-x, -z); path.lineTo(x, -z); path.lineTo(x, z); path.lineTo(-x, z); path.closePath();
      return path;
    };
    const rim = outline(new THREE.Shape(), 0.324, 0.180);
    rim.holes.push(outline(new THREE.Path(), 0.254, 0.126));
    const geometry = new THREE.ExtrudeGeometry(rim, {depth: 0.08, bevelSize: 0.009, bevelThickness: 0.009, bevelSegments: 3});
    geometry.rotateX(-Math.PI / 2);
    return geometry;
  }, []);
  const remainingGold = 0.255 * (1 - cavity);
  const lid = stage === 'hollow'
    ? (cavity === 0 ? [[0, 0.51]] : [[-0.255 + remainingGold / 2, remainingGold], [0.255 - remainingGold / 2, remainingGold]])
    : [[0.255 * (1 - coat), 0.51 * coat]];

  return (
    <group position={position}>
      <InkBox p={[actorPosition[0] - position[0], actorPosition[1] / 2 - position[1], actorPosition[2] - position[2]]}
        s={[0.63, actorPosition[1], 0.35]} c="#37434D" ink={0.006} bevel={0.022} />
      <InkBox p={[0, 0.002, 0]} s={[0.87, 0.038, 0.53]} c="#243747" ink={0.004} bevel={0.011} />
      <InkBox p={[0, 0.042, 0]} s={[0.66, 0.054, 0.368]} mat={brushed} ink={0.003} bevel={0.013} />
      <mesh geometry={opening} material={gold} position={[0, 0.058, 0]} castShadow receiveShadow />
      <InkBox p={[0, 0.069, 0]} s={[0.482, 0.016, 0.232]} c="#654516" ink={0.001} bevel={0.005} />
      {lid.map(([x, width], index) => width > 0.0001 && (
        <mesh key={index} position={[x, 0.147, 0]} material={gold} castShadow receiveShadow>
          <boxGeometry args={[width, 0.010, 0.253]} />
        </mesh>
      ))}
      {stage !== 'hollow' && (
        <group position={[0, coreY, 0]}>
          <InkBox s={[0.475, 0.049, 0.224]} mat={steel} ink={0.002} bevel={0.012} />
          {[-0.066, 0, 0.066].map((z) => <InkCyl key={z} p={[0, 0.012, z]} rt={0.024} rb={0.024} h={0.448}
            r={[0, 0, Math.PI / 2]} mat={steel} ink={0.0015} seg={16} />)}
        </group>
      )}
      {stage === 'hollow' && (
        <group position={[0, bitY, 0]}>
          <InkBox p={[0, 0.203, 0.019]} s={[0.145, 0.104, 0.201]} c="#BA472F" bevel={0.024} ink={0.004} />
          <InkBox p={[0.079, 0.218, -0.073]} s={[0.104, 0.122, 0.054]} r={[0.30, 0, -0.45]} c="#333B49" bevel={0.015} ink={0.003} />
          <InkCyl p={[0, 0.133, 0]} rt={0.048} rb={0.029} h={0.05} c="#28323E" ink={0.003} />
          <group rotation={[0, time * 31, 0]}>
            <InkCyl p={[0, 0.056, 0]} rt={0.018} rb={0.009} h={0.112} mat={steel} ink={0.002} />
            <mesh position={[0.012, 0.063, 0]} rotation={[0, 0, 0.13]} material={steel}>
              <boxGeometry args={[0.016, 0.082, 0.006]} />
            </mesh>
          </group>
        </group>
      )}
      {stage === 'coat' && (
        <group position={[rollerX, rollerY, 0]}>
          <InkCyl rt={0.043} rb={0.043} h={0.252} r={[Math.PI / 2, 0, 0]} mat={brushed} ink={0.002} />
          <InkBox p={[0.033, 0.012, -0.141]} s={[0.108, 0.017, 0.017]} r={[0, 0, 0.40]} mat={steel} ink={0.002} />
          <InkBox p={[hand[0] - rollerX, hand[1] - rollerY, hand[2]]} s={[0.042, 0.110, 0.049]} r={[0, 0, -0.24]}
            c="#82422C" bevel={0.010} ink={0.003} />
        </group>
      )}
    </group>
  );
};

// ------------------------------------------------------------------ SET 04: SECRET FORGER'S CUTAWAY LAB (Lines 15-19)
export const CutawayRevealSet = ({showCast = true}) => {
  setRicksLight({dir: [-0.35, 0.80, 0.48], key: '#FFE2AE', keyI: 1.10, amb: '#4A74D8', ambI: 0.48});
  const floorTex = useMemo(() => makeTileFloorTex('#1D2B4C', '#172340', '#0F1830', [10, 10]), []);
  const floorMat = useMemo(() => new THREE.MeshStandardMaterial({map: floorTex.map, roughness: 0.85}), [floorTex]);
  const goldMat = goldMetal('polished');
  const tungstenMat = useMemo(() => new THREE.MeshStandardMaterial({color: '#A3ABB8', metalness: 0.45, roughness: 0.42}), []);
  const brassMat = useMemo(() => new THREE.MeshStandardMaterial({color: '#D8A236', metalness: 0.68, roughness: 0.28}), []);
  const foamMat = useMemo(() => matteToon('#F06A54', {tint: 0.22}), []);

  return (
    <group>
      <color attach="background" args={['#101A36']} />
      <hemisphereLight args={['#8CB4F8', '#2C2234', 0.95]} />
      <directionalLight position={[-3.2, 6.5, 5.0]} color="#FFE6B8" intensity={2.2} castShadow />
      <pointLight position={[0, 2.8, 1.2]} color="#FFD688" intensity={3.8} distance={9} decay={1.5} />

      {/* Deep Explainer Stage Floor & Subtle Radial Backdrop */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow material={floorMat}>
        <planeGeometry args={[18, 14]} />
      </mesh>
      <mesh position={[0, 2.8, -3.5]}>
        <planeGeometry args={[18, 8]} />
        <meshStandardMaterial color="#132248" roughness={0.95} />
      </mesh>

      

      {/* PEDESTAL 1 (LEFT): Balance Scale (Gold == Tungsten) + Floating Foam Bowling Ball Gag! */}
      <group position={[-1.95, 0, -0.35]}>
        <InkCyl p={[0, 0.45, 0]} rt={0.56} rb={0.62} h={0.90} c="#1E305C" ink={0.012} />
        {/* Brass Balance Scale (Perfectly Level!) */}
        <group position={[0, 0.92, 0]}>
          <InkCyl p={[0, 0.32, 0]} rt={0.04} rb={0.06} h={0.64} mat={brassMat} ink={0.008} />
          <InkBox p={[0, 0.62, 0]} s={[0.92, 0.045, 0.05]} mat={brassMat} ink={0.007} />
          {/* Left Pan: Gold */}
          <InkCyl p={[-0.42, 0.48, 0]} rt={0.18} rb={0.14} h={0.035} mat={brassMat} ink={0.006} />
          <InkBox p={[-0.42, 0.56, 0]} s={[0.16, 0.12, 0.16]} mat={goldMat} ink={0.007} bevel={0.012} />
          {/* Right Pan: Tungsten */}
          <InkCyl p={[0.42, 0.48, 0]} rt={0.18} rb={0.14} h={0.035} mat={brassMat} ink={0.006} />
          <InkBox p={[0.42, 0.56, 0]} s={[0.16, 0.12, 0.16]} mat={tungstenMat} ink={0.007} />
        </group>
        <ScreenCard p={[0, 0.54, 0.64]} s={[0.98, 0.24]} title="SAME WEIGHT" sub="GOLD ≈ TUNGSTEN" bg="#142238" border="#F5B82E" fg="#FFE478" />
      </group>

      {/* PEDESTAL 2 (CENTER HERO): Giant Sliced Gold Bar with 6 Dark-Grey Tungsten Rods! */}
      <group position={[0, 0, 0.12]}>
        <InkCyl p={[0, 0.54, 0]} rt={0.78} rb={0.86} h={1.08} c="#243868" ink={0.014} />
        <SlicedTungstenBar position={[0, 1.38, 0.05]} rotation={[0.20, -0.22, 0]} scale={1.38} />
        <ScreenCard p={[0, 0.54, 0.88]} s={[1.12, 0.25]} title="TUNGSTEN RODS" sub="HOLLOWED & FILLED" bg="#1A2232" border="#9EB0CA" fg="#E8F0FA" />
      </group>

      {/* PEDESTAL 3 (RIGHT): X-Ray Hair-Thin Surface Blind-Spot Cutaway! */}
      <group position={[1.95, 0, -0.35]}>
        <InkCyl p={[0, 0.45, 0]} rt={0.56} rb={0.62} h={0.90} c="#1E305C" ink={0.012} />
        {/* Side Cross-Section Slab: Thin Gold Top Skin + Thick Grey Tungsten Base */}
        <group position={[0, 1.08, 0]}>
          <InkBox p={[0, 0, 0]} s={[0.84, 0.28, 0.34]} mat={tungstenMat} ink={0.009} />
          {/* Glowing razor-thin outer gold skin layer */}
          <InkBox p={[0, 0.165, 0]} s={[0.86, 0.045, 0.36]} mat={goldMat} ink={0.007} bevel={0.012} />
          <mesh position={[0, 0.192, 0.182]}>
            <planeGeometry args={[0.84, 0.022]} />
            <meshBasicMaterial color="#3CFFA0" toneMapped={false} />
          </mesh>
          {/* Floating XRF Gun Beam Stopping Dead at the Hair-Thin Top Skin! */}
          <InkBox p={[0, 0.72, 0]} s={[0.26, 0.16, 0.16]} c="#E8A628" ink={0.008} />
          <LampLightCone position={[0, 0.64, 0]} topR={0.04} botR={0.28} height={0.44} color="#3CFFA0" opacity={0.42} />
        </group>
        <ScreenCard p={[0, 0.54, 0.64]} s={[0.98, 0.24]} title="X-RAY BLIND" sub="< 1 HAIR DEEP" bg="#0B2418" border="#2BF57E" fg="#42FFA0" />
      </group>

      {/* Cast Staging */}
      {showCast && (
        <TungstenActor role="scammer" face="scheme" position={[1.05, 0.42, -1.05]} rotY={-20} armL="hips" armR="show" propR="tungsten_rod" />
      )}
    </group>
  );
};

// ------------------------------------------------------------------ SET 05: BANK ULTRASOUND VAULT (Lines 20-22)
export const UltrasoundVaultSet = ({showCast = true, T = 0, inspection = false}) => {
  setRicksLight(inspection
    ? {dir: [-0.50, 0.65, 0.53], key: '#FFD7A6', keyI: 1.10, amb: '#738BDB', ambI: 0.46}
    : {dir: [0.35, 0.80, 0.48], key: '#D8F6FF', keyI: 1.05, amb: '#26649E', ambI: 0.50});
  const floorTex = useMemo(() => makeTileFloorTex('#233246', '#1C293B', '#121B28', [8, 8]), []);
  const floorMat = useMemo(() => new THREE.MeshStandardMaterial({map: floorTex.map, roughness: 0.78}), [floorTex]);
  const wallTileTex = useMemo(() => makeTileFloorTex('#3A5878', '#30496A', '#1E3048', [10, 4]), []);
  const wallTileMat = useMemo(() => new THREE.MeshStandardMaterial({map: wallTileTex.map, roughness: 0.7, metalness: 0.1}), [wallTileTex]);
  const steelMat = useMemo(() => new THREE.MeshStandardMaterial({color: '#4F6078', metalness: 0.68, roughness: 0.36}), []);
  const chromeMat = useMemo(() => new THREE.MeshStandardMaterial({color: '#C8D6E4', metalness: 0.80, roughness: 0.22}), []);
  const goldMat = goldMetal('polished');
  const tungstenMat = useMemo(() => new THREE.MeshStandardMaterial({color: '#A3ABB8', metalness: 0.45, roughness: 0.42}), []);
  const cableGeometry = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(
    [VAULT_PROBE_GRIP, [-0.85, 1.44, 0.27], [-0.79, 1.12, 0.12], [-0.64, 0.95, 0.06],
      [-0.39, 0.947, -0.02], [-0.31, 1.02, -0.06]].map((p) => new THREE.Vector3(...p)),
  ), 29, 0.009, 7, false), []);

  return (
    <group>
      <color attach="background" args={['#101B2C']} />
      <hemisphereLight args={['#8CD8FF', '#1C283A', inspection ? 0.50 : 0.95]} />
      <directionalLight position={inspection ? [-3, 4.0, 3.8] : [3, 6.5, 4.5]}
        color={inspection ? '#FFE5BF' : '#E6F8FF'} intensity={inspection ? 1.55 : 2.1} castShadow />
      <pointLight position={[-0.9, 1.8, 0.8]} color="#38F2FF" intensity={inspection ? 0.85 : 4.0} distance={6} decay={1.6} />
      <pointLight position={[0.90, 1.60, 0.66]} color="#FF5361" intensity={inspection ? 0.7 + Math.sin(T * 7) ** 8 * 1.6 : 4.5} distance={inspection ? 1.75 : 6} decay={1.6} />

      {/* Polished Vault Floor & Back Steel Wall */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow material={floorMat}>
        <planeGeometry args={[16, 14]} />
      </mesh>
      <mesh position={[0, 2.6, -2.7]} receiveShadow material={wallTileMat}>
        <planeGeometry args={[16, 6]} />
      </mesh>
      {inspection && (
        <>
          <mesh position={[-2.9, 2.4, -1.0]} rotation={[0, Math.PI / 2, 0]} receiveShadow material={wallTileMat}>
            <planeGeometry args={[3.4, 4.8]} />
          </mesh>
          <InkBox p={[-2.72, 1.58, -2.38]} s={[0.18, 3.16, 0.46]} mat={steelMat} ink={0.012} bevel={0.028} />
          <InkBox p={[2.69, 1.58, -2.38]} s={[0.18, 3.16, 0.46]} mat={steelMat} ink={0.012} bevel={0.028} />
          <WallSconce3D position={[-1.87, 2.43, -2.34]} coneHeight={0.01} color="#FFC777" />
          <pointLight position={[-1.82, 2.20, -2.12]} color="#FFBD76" intensity={5.8} distance={3.1} decay={2} />
          <pointLight position={VAULT_KEY} color="#FFE1B5" intensity={0.82} distance={2.25} decay={2} />
          <pointLight position={[1.67, 1.95, -0.90]} color="#4668FF" intensity={4.1} distance={2.9} decay={2} />
          <group position={[-1.67, 0.07, 1.24]} rotation={[0, 0.16, 0]}>
            <InkBox s={[0.93, 0.13, 0.60]} c="#253348" ink={0.008} bevel={0.024} />
            <InkBox p={[0, 0.068, 0]} s={[0.90, 0.012, 0.57]} c="#374D67" ink={0} bevel={0.004} />
          </group>
          <mesh geometry={cableGeometry} castShadow>
            <meshStandardMaterial color="#1A263C" roughness={0.69} />
          </mesh>
          <InkBox p={[-0.25, 0.99, -0.06]} s={[0.23, 0.16, 0.18]} c="#384761" ink={0.007} bevel={0.022} />
          <InkBox p={[-0.25, 1.079, -0.03]} s={[0.15, 0.018, 0.061]} c="#A8D5DF" ink={0.003} bevel={0.004} />
        </>
      )}

      {/* Massive Circular 3D Steel Bank Vault Door in Background */}
      <group position={[0, 1.68, -2.55]}>
        <InkCyl p={[0, 0, 0]} rt={1.42} rb={1.42} h={0.22} r={[Math.PI / 2, 0, 0]} mat={steelMat} ink={0.015} seg={36} />
        <InkCyl p={[0, 0, 0.13]} rt={1.18} rb={1.18} h={0.12} r={[Math.PI / 2, 0, 0]} mat={chromeMat} ink={0.012} seg={36} />
        {/* Spoked Chrome Locking Wheel */}
        <mesh position={[0, 0, 0.25]}>
          <torusGeometry args={[0.48, 0.052, 14, 32]} />
          <meshStandardMaterial color="#D8E2EE" metalness={0.85} roughness={0.20} />
        </mesh>
        {[0, 1, 2, 3].map((k) => (
          <InkCyl key={k} p={[0, 0, 0.25]} rt={0.030} rb={0.030} h={0.96} r={[0, 0, (k * Math.PI) / 4]} mat={chromeMat} ink={0.005} />
        ))}
      </group>

      

      {/* Flanking Steel Bullion Racks stacked with VISIBLE Glinting Gold Bars on Left & Right Vault Walls */}
      {[-2.45, 2.45].map((rx, ri) => (
        <group key={ri} position={[rx, 0, -1.85]} rotation={[0, ri === 0 ? 0.32 : -0.32, 0]}>
          <InkBox p={[0, 1.45, -0.18]} s={[1.25, 2.9, 0.26]} mat={steelMat} ink={0.010} />
          <InkBox p={[-0.58, 1.45, 0.08]} s={[0.08, 2.9, 0.56]} mat={steelMat} ink={0.008} />
          <InkBox p={[0.58, 1.45, 0.08]} s={[0.08, 2.9, 0.56]} mat={steelMat} ink={0.008} />
          {[0.65, 1.35, 2.05].map((sy, si) => (
            <group key={si} position={[0, sy, 0.14]}>
              <InkBox p={[0, -0.08, 0]} s={[1.08, 0.05, 0.46]} mat={chromeMat} ink={0.006} />
              <GlintGoldBar position={[-0.28, 0.02, 0.06]} scale={0.95} />
              <GlintGoldBar position={[0.0, 0.02, 0.06]} scale={0.95} />
              <GlintGoldBar position={[0.28, 0.02, 0.06]} scale={0.95} />
              <GlintGoldBar position={[-0.14, 0.13, 0.06]} scale={0.92} />
              <GlintGoldBar position={[0.14, 0.13, 0.06]} scale={0.92} />
            </group>
          ))}
        </group>
      ))}

      {/* Hero Foreground Titanium Inspection Table with Twin Split-Screen Bars! */}
      <group position={[0, 0, 0.35]}>
        <EchoMonitor p={[0, 1.62, -0.42]} w={1.05} h={0.6} T={T} />
        <InkBox p={[0, 0.86, 0]} s={[3.2, 0.10, 1.10]} mat={steelMat} ink={0.012} bevel={inspection ? 0.028 : 0} />
        {[[-1.4, -0.42], [1.4, -0.42], [-1.4, 0.42], [1.4, 0.42]].map(([lx, lz], i) => (
          <InkBox key={i} p={[lx, 0.42, lz]} s={[0.12, 0.84, 0.12]} c="#263244" ink={0.008} />
        ))}

        {/* LEFT BAR: REAL PURE GOLD (True Travelling Cyan Ultrasound Wavefront!) */}
        <group position={[-0.86, 1.08, 0.08]}>
          <InkBox p={[0, 0, 0]} s={[0.84, 0.34, 0.38]} mat={goldMat} ink={0.010} bevel={0.012} />
          <InkCyl p={[0, 0.26, 0]} rt={0.065} rb={0.08} h={0.18} mat={chromeMat} ink={0.008} />
          {/* Travelling volumetric cyan sonar wavefront sweeping DOWN & UP slowly */}
          {(() => {
            const ph = (T * 0.55) % 1;
            const down = ph < 0.5;
            const u = down ? ph * 2 : (1 - ph) * 2;
            const wy = 0.14 - u * 0.28;
            return (
              <group position={[0, wy, 0.196]}>
                <mesh>
                  <planeGeometry args={[0.72, 0.036]} />
                  <meshBasicMaterial color="#38F2FF" toneMapped={false} transparent opacity={0.92} depthWrite={false} />
                </mesh>
                <mesh position={[0, down ? 0.035 : -0.035, 0]}>
                  <planeGeometry args={[0.64, 0.055]} />
                  <meshBasicMaterial color="#38F2FF" toneMapped={false} transparent opacity={0.28} blending={THREE.AdditiveBlending} depthWrite={false} />
                </mesh>
              </group>
            );
          })()}
          <ScreenCard p={[0, 0.56, -0.14]} s={[0.88, 0.26]} title="REAL GOLD" sub="NORMAL ECHO" bg="#08242C" border="#38F2FF" fg="#74F8FF" />
        </group>

        {/* RIGHT BAR: TUNGSTEN-FILLED FAKE (True Travelling Crimson Wavefront Racing ~2X FASTER!) */}
        <group position={[0.86, 1.08, 0.08]}>
          {/* Cutaway shell showing dark grey tungsten core inside */}
          <InkBox p={[0, 0.15, 0]} s={[0.86, 0.05, 0.40]} mat={goldMat} ink={0.007} bevel={0.012} />
          <InkBox p={[0, -0.15, 0]} s={[0.86, 0.05, 0.40]} mat={goldMat} ink={0.007} bevel={0.012} />
          <InkBox p={[-0.40, 0, 0]} s={[0.06, 0.34, 0.40]} mat={goldMat} ink={0.007} bevel={0.012} />
          <InkBox p={[0.40, 0, 0]} s={[0.06, 0.34, 0.40]} mat={goldMat} ink={0.007} bevel={0.012} />
          <InkBox p={[0, 0, -0.02]} s={[0.74, 0.25, 0.34]} mat={tungstenMat} ink={0.007} />
          {/* Transducer Probe on top with live red alarm LED ring */}
          <InkCyl p={[0, 0.26, 0]} rt={0.065} rb={0.08} h={0.18} mat={chromeMat} ink={0.008} />
          {(() => {
            const ph = (T * 1.15) % 1;
            const down = ph < 0.5;
            const u = down ? ph * 2 : (1 - ph) * 2;
            const wy = 0.12 - u * 0.24;
            const bounce = Math.abs(ph - 0.5) < 0.12;
            const hitTop = ph > 0.88 || ph < 0.08;
            const col = down ? '#FFE258' : '#FF344A';
            return (
              <group>
                {/* Luminous horizontal pulse wavefront slicing straight through the tungsten core */}
                <group position={[0, wy, 0.165]}>
                  <mesh>
                    <planeGeometry args={[0.72, 0.044]} />
                    <meshBasicMaterial color={col} toneMapped={false} transparent opacity={0.96} depthWrite={false} />
                  </mesh>
                  <mesh position={[0, down ? 0.045 : -0.045, 0]}>
                    <planeGeometry args={[0.70, 0.08]} />
                    <meshBasicMaterial color={col} toneMapped={false} transparent opacity={0.34} blending={THREE.AdditiveBlending} depthWrite={false} />
                  </mesh>
                </group>
                {/* Bottom bounce flash + top early-echo alarm ring at transducer */}
                {bounce && (
                  <mesh position={[0, -0.115, 0.172]}>
                    <planeGeometry args={[0.74, 0.06]} />
                    <meshBasicMaterial color="#FFFFFF" toneMapped={false} transparent opacity={0.85} blending={THREE.AdditiveBlending} depthWrite={false} />
                  </mesh>
                )}
                {hitTop && (
                  <mesh position={[0, 0.19, 0]} rotation={[Math.PI / 2, 0, 0]}>
                    <torusGeometry args={[0.105, 0.018, 10, 28]} />
                    <meshBasicMaterial color="#FF344A" toneMapped={false} />
                  </mesh>
                )}
              </group>
            );
          })()}
          <ScreenCard p={[0, 0.56, -0.14]} s={[0.96, 0.26]} title="2X FAST ECHO" sub="FAKE · GREY METAL!" bg="#2E0A12" border="#FF384C" fg="#FF707E" subFg="#FFE878" />
        </group>
      </group>

      {/* Cast Staging */}
      {showCast && (
        <TungstenActor role="vault_tech" face="smirk" position={[0.02, 0.16, -0.58]} rotY={6} armL="hips" armR="hold" propR="ultrasound_probe" />
      )}
    </group>
  );
};
