// @ts-nocheck
// Sets for the Brazil tunnel visual test, built to knowledge/visuals/backgrounds.md:
// bright (mean luma 100-115, saturation 23-27), no flat fill over 10% of frame, a landmark per place,
// practical lights with bloom, foreground elements, haze only far away, toon outlines on sets.
// Scale: a character is ~4.4 units tall (about 1.7 m), so 1 m is about 2.6 units.
import * as THREE from 'three';
import React, {useMemo} from 'react';
import {Part, canvasTex, INK, outlineMaterial} from './toon3d';
import {Toon4, LOOKS4} from './toon4';
import {pickaxeCycle, shovelCycle} from './Motion';

// ---------- helpers ----------
export const rng = (seed) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const TEX = {};
// soft cloud banks drawn onto a sky canvas (sphere UVs: the canvas middle is the horizon)
export const drawClouds = (c, w, h, seed, color, alpha, n = 26, y0 = 0.18, y1 = 0.47) => {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const cx = r() * w, cy = h * (y0 + r() * (y1 - y0)), len = 80 + r() * 260, th = 10 + r() * 34;
    for (let k = 0; k < 7; k++) {
      const x = cx + (r() - 0.5) * len, y = cy + (r() - 0.5) * th, rad = th * (0.8 + r() * 1.4);
      const g = c.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, `rgba(${color},${alpha * (0.6 + r() * 0.4)})`);
      g.addColorStop(1, `rgba(${color},0)`);
      c.fillStyle = g;
      c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
  }
};
export const tex = (key, w, h, draw, rep = [1, 1]) => {
  const k = key + rep.join('x');
  if (TEX[k]) return TEX[k];
  const t = canvasTex(w, h, draw);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rep[0], rep[1]);
  return (TEX[k] = t);
};
export const shade = (hex, k) => {
  const c = new THREE.Color(hex);
  c.multiplyScalar(k);
  return '#' + c.getHexString();
};

// a box with an even ink outline (scaled back-face hull: no gaps at the corners)
export const Box = ({size, position, rotation, color = '#ccc', map = null, line = 0.05, glow = 0, emissive = '#000', cast = true}) => {
  const geo = useMemo(() => new THREE.BoxGeometry(...size), [size.join(',')]);
  const hullScale = size.map((d) => (d + line * 2) / Math.max(d, 1e-3));
  const om = useMemo(() => new THREE.MeshBasicMaterial({color: INK, side: THREE.BackSide}), []);
  return (
    <group position={position} rotation={rotation}>
      <Part geo={geo} color={color} map={map} line={0} glow={glow} emissive={emissive} cast={cast} />
      {line > 0 && <mesh geometry={geo} material={om} scale={hullScale} />}
    </group>
  );
};

// ---------- textures ----------
export const dirtTex = (rep = [1, 1], base = '#8A5A35') =>
  tex('dirt' + base, 512, 512, (c, w, h) => {
    const r = rng(7);
    c.fillStyle = base;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      c.fillStyle = shade(base, 0.78 + r() * 0.42);
      c.globalAlpha = 0.55;
      c.beginPath();
      c.ellipse(r() * w, r() * h, 10 + r() * 40, 6 + r() * 22, r() * 3, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
    for (let i = 0; i < 46; i++) {
      // pebbles with a little ink rim
      const x = r() * w, y = r() * h, a = 4 + r() * 11;
      c.fillStyle = ['#A39484', '#8C7B6A', '#B9A792', '#6E5D4E'][i % 4];
      c.beginPath();
      c.ellipse(x, y, a * 1.3, a, r() * 3, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = 'rgba(20,15,11,0.55)';
      c.lineWidth = 2;
      c.stroke();
    }
    c.strokeStyle = 'rgba(60,36,20,0.45)';
    c.lineWidth = 3;
    for (let i = 0; i < 10; i++) {
      // roots
      let x = r() * w, y = r() * h;
      c.beginPath();
      c.moveTo(x, y);
      for (let j = 0; j < 4; j++) c.lineTo((x += (r() - 0.5) * 50), (y += 10 + r() * 20));
      c.stroke();
    }
  }, rep);

export const plankTex = (rep = [1, 1], base = '#B98450') =>
  tex('plank' + base, 512, 512, (c, w, h) => {
    const r = rng(11);
    const n = 6;
    for (let i = 0; i < n; i++) {
      const y = (i * h) / n;
      c.fillStyle = shade(base, 0.85 + r() * 0.3);
      c.fillRect(0, y, w, h / n);
      c.strokeStyle = 'rgba(70,40,18,0.35)';
      c.lineWidth = 2;
      for (let g = 0; g < 6; g++) {
        c.beginPath();
        const gy = y + 8 + r() * (h / n - 16);
        c.moveTo(0, gy);
        c.bezierCurveTo(w * 0.3, gy + (r() - 0.5) * 10, w * 0.6, gy + (r() - 0.5) * 10, w, gy);
        c.stroke();
      }
      c.fillStyle = INK;
      c.fillRect(0, y, w, 4);
      [40, w - 40].forEach((x) => {
        c.beginPath();
        c.arc(x, y + h / n / 2, 5, 0, Math.PI * 2);
        c.fill();
      });
    }
  }, rep);

export const concreteTex = (rep = [1, 1], base = '#C9CFC9') =>
  tex('conc' + base, 512, 512, (c, w, h) => {
    const r = rng(5);
    c.fillStyle = base;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) {
      c.fillStyle = shade(base, 0.9 + r() * 0.16);
      c.globalAlpha = 0.5;
      c.beginPath();
      c.ellipse(r() * w, r() * h, 20 + r() * 60, 10 + r() * 30, 0, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
    c.strokeStyle = 'rgba(40,44,42,0.45)';
    c.lineWidth = 4;
    c.strokeRect(2, 2, w - 4, h - 4);
    c.fillStyle = 'rgba(40,44,42,0.5)';
    [
      [30, 30],
      [w - 30, 30],
      [30, h - 30],
      [w - 30, h - 30],
    ].forEach(([x, y]) => {
      c.beginPath();
      c.arc(x, y, 7, 0, Math.PI * 2);
      c.fill();
    });
    // grime at the bottom
    const gr = c.createLinearGradient(0, h * 0.7, 0, h);
    gr.addColorStop(0, 'rgba(70,60,50,0)');
    gr.addColorStop(1, 'rgba(70,60,50,0.28)');
    c.fillStyle = gr;
    c.fillRect(0, 0, w, h);
  }, rep);

export const plasterTex = (base, rep = [1, 1]) =>
  tex('plaster' + base, 512, 512, (c, w, h) => {
    const r = rng(3);
    c.fillStyle = base;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i++) {
      c.fillStyle = shade(base, 0.92 + r() * 0.14);
      c.globalAlpha = 0.6;
      c.beginPath();
      c.ellipse(r() * w, r() * h, 20 + r() * 50, 12 + r() * 30, 0, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
    const gr = c.createLinearGradient(0, h * 0.75, 0, h);
    gr.addColorStop(0, 'rgba(80,60,40,0)');
    gr.addColorStop(1, 'rgba(80,60,40,0.3)');
    c.fillStyle = gr;
    c.fillRect(0, 0, w, h);
  }, rep);

export const paveTex = (rep) =>
  tex('pave', 512, 512, (c, w, h) => {
    // Brazilian wave pavement (calçada), black and cream stones
    c.fillStyle = '#EFE7D6';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#2B2622';
    for (let k = -1; k < 3; k++) {
      c.beginPath();
      const y0 = k * 256 + 40;
      c.moveTo(0, y0);
      for (let x = 0; x <= w; x += 8) c.lineTo(x, y0 + Math.sin((x / w) * Math.PI * 2) * 60);
      for (let x = w; x >= 0; x -= 8) c.lineTo(x, y0 + 90 + Math.sin((x / w) * Math.PI * 2) * 60);
      c.fill();
    }
    c.strokeStyle = 'rgba(120,110,95,0.35)';
    c.lineWidth = 2;
    for (let x = 0; x < w; x += 22) for (let y = 0; y < h; y += 22) c.strokeRect(x + ((y / 22) % 2) * 11, y, 22, 22);
  }, rep);

export const asphaltTex = (rep) =>
  tex('asph', 512, 256, (c, w, h) => {
    const r = rng(9);
    c.fillStyle = '#55595E';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      c.fillStyle = r() > 0.5 ? '#61666B' : '#4A4E52';
      c.fillRect(r() * w, r() * h, 3, 3);
    }
    c.fillStyle = '#F2C230';
    for (let x = 20; x < w; x += 160) c.fillRect(x, h / 2 - 6, 90, 12);
  }, rep);

export const roofTex = (rep) =>
  tex('roof', 512, 256, (c, w, h) => {
    const r = rng(4);
    for (let y = 0; y < h; y += 32)
      for (let x = (y / 32) % 2 ? -24 : 0; x < w; x += 48) {
        c.fillStyle = shade('#C8653A', 0.85 + r() * 0.3);
        c.beginPath();
        c.ellipse(x + 24, y + 16, 26, 18, 0, 0, Math.PI);
        c.fill();
        c.strokeStyle = 'rgba(20,15,11,0.5)';
        c.lineWidth = 2;
        c.stroke();
      }
  }, rep);

export const skyTex = () =>
  tex('sky', 1024, 512, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#3E9BE0');
    gr.addColorStop(0.55, '#8FCBF2');
    gr.addColorStop(0.75, '#D6EEF9');
    gr.addColorStop(1, '#F3E7CF');
    c.fillStyle = gr;
    c.fillRect(0, 0, w, h);
    const r = rng(21);
    for (let i = 0; i < 9; i++) {
      // toon clouds: white puffs, light grey bellies, ink edge
      const x = r() * w, y = 60 + r() * 170, s = 0.6 + r() * 0.9;
      c.fillStyle = '#FFFFFF';
      c.strokeStyle = 'rgba(60,80,110,0.35)';
      c.lineWidth = 3;
      c.beginPath();
      [
        [0, 0, 46],
        [44, -16, 40],
        [86, 2, 44],
        [40, 14, 46],
        [-38, 10, 32],
        [120, 14, 30],
      ].forEach(([dx, dy, rr]) => {
        c.moveTo(x + dx * s + rr * s, y + dy * s);
        c.arc(x + dx * s, y + dy * s, rr * s, 0, Math.PI * 2);
      });
      c.fill();
      c.stroke();
      c.fillStyle = 'rgba(190,210,230,0.55)';
      c.fillRect(x - 70 * s, y + 22 * s, 220 * s, 28 * s);
    }
  });

export const signTex = (text, bg, fg, w = 1024, h = 256, font = 150, sub = null) =>
  tex('sign' + text + bg, w, h, (c) => {
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = INK;
    c.lineWidth = 14;
    c.strokeRect(7, 7, w - 14, h - 14);
    c.fillStyle = fg;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = `bold ${font}px Oswald, Impact, Arial Black, sans-serif`;
    c.fillText(text, w / 2, sub ? h * 0.42 : h / 2);
    if (sub) {
      c.font = `bold ${font * 0.36}px Oswald, Impact, sans-serif`;
      c.fillText(sub, w / 2, h * 0.8);
    }
  });

export const noteTex = () =>
  tex('note50', 256, 128, (c, w, h) => {
    // a stylised R$50 bundle (brown-orange notes, white paper band); not a copy of the real note
    c.fillStyle = '#E07A2E';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#F09A45';
    c.fillRect(8, 8, w - 16, h - 16);
    c.strokeStyle = 'rgba(110,60,25,0.6)';
    c.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      c.beginPath();
      c.arc(60, 64, 12 + i * 7, 0, Math.PI * 2);
      c.stroke();
    }
    c.fillStyle = '#7A4520';
    c.font = 'bold 52px Arial Black, sans-serif';
    c.fillText('50', 150, 84);
    c.fillStyle = '#FBF6EA';
    c.fillRect(w / 2 - 20, 0, 40, h);
    c.strokeStyle = INK;
    c.lineWidth = 6;
    c.strokeRect(3, 3, w - 6, h - 6);
  });

// ---------- grass: instanced blades, dark root to light tip, swaying in the wind ----------
export const Grass = ({area, count = 6000, t = 0, height = 0.9, seed = 1, colors = ['#3F8F2E', '#57A83A', '#6CBF45', '#4C9A33']}) => {
  const {geo, mat, inst} = useMemo(() => {
    const geo = new THREE.PlaneGeometry(0.14, 1, 1, 4); // wider blades shimmer less
    geo.translate(0, 0.5, 0);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * (1 - p.getY(i) * 0.85)); // taper to a tip
    const mat = new THREE.MeshLambertMaterial({side: THREE.DoubleSide});
    mat.userData.u = {uTime: {value: 0}};
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = mat.userData.u.uTime;
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime; varying float vH;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
           vH = uv.y;
           vec4 ip = instanceMatrix * vec4(0.0,0.0,0.0,1.0);
           float sway = sin(uTime*1.6 + ip.x*0.45 + ip.z*0.3) * 0.18 + sin(uTime*3.1 + ip.x*1.3) * 0.05;
           transformed.x += sway * uv.y * uv.y;`
        );
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vH;')
        .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= mix(0.45, 1.25, vH);');
    };
    const r = rng(seed);
    const [x0, x1, z0, z1, y] = area;
    const inst = [];
    for (let i = 0; i < count; i++) inst.push({x: x0 + r() * (x1 - x0), z: z0 + r() * (z1 - z0), y, h: height * (0.6 + r() * 0.8), ry: r() * Math.PI, lean: (r() - 0.5) * 0.5, c: colors[(r() * colors.length) | 0]});
    return {geo, mat, inst};
  }, [area.join(','), count, seed]);
  mat.userData.u.uTime.value = t / 30;
  const ref = React.useRef();
  React.useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const col = new THREE.Color();
    inst.forEach((b, i) => {
      q.setFromEuler(new THREE.Euler(b.lean, b.ry, b.lean * 0.5));
      m.compose(new THREE.Vector3(b.x, b.y, b.z), q, new THREE.Vector3(1, b.h, 1));
      ref.current.setMatrixAt(i, m);
      ref.current.setColorAt(i, col.set(b.c));
    });
    ref.current.instanceMatrix.needsUpdate = true;
    ref.current.instanceColor.needsUpdate = true;
  }, [inst]);
  return <instancedMesh ref={ref} args={[geo, mat, inst.length]} receiveShadow frustumCulled={false} />;
};

export const Sky = () => {
  const geo = useMemo(() => new THREE.SphereGeometry(400, 32, 16), []);
  return (
    <mesh geometry={geo}>
      <meshBasicMaterial map={skyTex()} side={THREE.BackSide} toneMapped={false} />
    </mesh>
  );
};

export const Palm = ({position, s = 1, seed = 1}) => {
  const g = useMemo(() => {
    const r = rng(seed);
    const lean = (r() - 0.5) * 0.8;
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(lean * 1.5, 5, 0), new THREE.Vector3(lean * 3.2, 10, 0.4)]);
    const leaf = new THREE.ConeGeometry(0.9, 6, 4, 1);
    leaf.scale(1, 1, 0.18);
    leaf.translate(0, 3, 0);
    return {trunk: new THREE.TubeGeometry(curve, 20, 0.36, 10), leaf, top: curve.getPoint(1)};
  }, [seed]);
  return (
    <group position={position} scale={s}>
      <Part geo={g.trunk} color="#9A7550" line={0.06} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <group key={i} position={g.top} rotation={[0, (i / 7) * Math.PI * 2, 1.25 + (i % 2) * 0.25]}>
          <Part geo={g.leaf} color={i % 2 ? '#3E9B3A' : '#4FAE45'} line={0.05} />
        </group>
      ))}
    </group>
  );
};

export const StringLights = ({from, to, n = 8, color = '#FFD78A', lights = 3, power = 30}) => {
  const pts = useMemo(() => Array.from({length: n}, (_, i) => from.map((a, j) => a + ((to[j] - a) * i) / (n - 1))), [from.join(','), to.join(',')]);
  const bulb = useMemo(() => new THREE.SphereGeometry(0.16, 14, 10), []);
  return (
    <group>
      {pts.map((p, i) => (
        <mesh key={i} geometry={bulb} position={[p[0], p[1] - 0.15 - 0.12 * Math.sin((i / (n - 1)) * Math.PI), p[2]]}>
          <meshBasicMaterial color="#FFF0C2" toneMapped={false} />
        </mesh>
      ))}
      {Array.from({length: lights}, (_, i) => {
        const p = pts[Math.round(((i + 0.5) / lights) * (n - 1))];
        return <pointLight key={i} position={[p[0], p[1] - 0.6, p[2]]} color={color} intensity={power} distance={18} decay={1.6} />;
      })}
    </group>
  );
};

export const CashStack = ({position, nx = 4, ny = 4, nz = 3, rotation}) => {
  const geo = useMemo(() => new THREE.BoxGeometry(0.62, 0.24, 0.32), []);
  const items = [];
  for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) for (let z = 0; z < nz; z++) items.push([x * 0.66 - (nx * 0.66) / 2 + 0.33, y * 0.25 + 0.12, z * 0.36 - (nz * 0.36) / 2 + 0.18]);
  const map = noteTex();
  return (
    <group position={position} rotation={rotation}>
      {items.map((p, i) => (
        <Part key={i} geo={geo} color="#ffffff" map={map} line={0.012} position={p} />
      ))}
    </group>
  );
};

export const Pallet = ({position, rotation}) => (
  <group position={position} rotation={rotation}>
    <Box size={[3, 0.18, 1.6]} position={[0, 0.3, 0]} color="#C49A64" map={plankTex([1, 1], '#C49A64')} line={0.03} />
    {[-1.3, 0, 1.3].map((x) => (
      <Box key={x} size={[0.3, 0.22, 1.6]} position={[x, 0.11, 0]} color="#A97F4C" line={0.03} />
    ))}
  </group>
);

// ---------- props ----------
export const Pickaxe = ({rot = 0}) => {
  const g = useMemo(() => ({h: new THREE.CylinderGeometry(0.05, 0.05, 1.6, 8), head: new THREE.TorusGeometry(0.42, 0.06, 6, 16, Math.PI)}), []);
  return (
    <group rotation={[rot, 0, 0]}>
      <Part geo={g.h} color="#A0703F" line={0.02} position={[0, 0.5, 0.2]} />
      <Part geo={g.head} color="#8D959C" line={0.02} position={[0, 1.25, 0.2]} rotation={[0, Math.PI / 2, 0]} />
    </group>
  );
};
export const Shovel = ({rot = 0}) => {
  const g = useMemo(() => ({h: new THREE.CylinderGeometry(0.05, 0.05, 1.8, 8), blade: new THREE.BoxGeometry(0.42, 0.5, 0.05)}), []);
  return (
    <group rotation={[rot, 0, 0.2]}>
      <Part geo={g.h} color="#A0703F" line={0.02} position={[0, 0.2, 0.25]} />
      <Part geo={g.blade} color="#9AA3AA" line={0.02} position={[0, -0.85, 0.25]} />
    </group>
  );
};
export const Bucket = ({position, full = true}) => {
  const g = useMemo(() => ({b: new THREE.CylinderGeometry(0.42, 0.34, 0.7, 20, 1, true), d: new THREE.SphereGeometry(0.4, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2)}), []);
  return (
    <group position={position}>
      <Part geo={g.b} color="#E2563A" line={0.025} position={[0, 0.35, 0]} side={THREE.DoubleSide} />
      {full && <Part geo={g.d} color="#7A4E2C" line={0.02} position={[0, 0.62, 0]} scale={[1, 0.5, 1]} />}
    </group>
  );
};
export const Bag = ({position, rotation}) => {
  const g = useMemo(() => {
    const s = new THREE.SphereGeometry(0.55, 20, 14);
    s.scale(1, 1.15, 0.85);
    return s;
  }, []);
  return (
    <group position={position} rotation={rotation}>
      <Part geo={g} color="#4F6B3A" line={0.03} />
      <Part geo={useMemo(() => new THREE.TorusGeometry(0.16, 0.05, 8, 16), [])} color="#C9A66B" line={0.015} position={[0, 0.66, 0]} rotation={[Math.PI / 2, 0, 0]} />
    </group>
  );
};

// =====================================================================
// SHOT 1: the street, then down through the ground (cutaway diorama)
// =====================================================================
export const SLAB = {x0: -60, x1: 60, yb: -26};
export const TUN = {x0: -23, x1: 21, y0: -12.8, y1: -8.6, d: 3.2}; // tunnel channel in the cut face
export const SHAFT = {x0: -25.5, x1: -22.2}; // from the shop floor down to the tunnel
export const VAULT = {x0: 16, x1: 28, y0: -8, y1: -2.6}; // under the bank

export const cutFaceTex = () =>
  tex('cutface', 2400, 520, (c, w, h) => {
    const X = (x) => ((x - SLAB.x0) / (SLAB.x1 - SLAB.x0)) * w;
    const Y = (y) => (-y / -SLAB.yb) * h;
    const r = rng(13);
    // soil strata: topsoil, red clay, sand, grey rock
    const bands = [
      [0, 1.2, '#5E3B22'],
      [1.2, 6, '#A8592F'],
      [6, 13, '#C98A4B'],
      [13, 19, '#B7764A'],
      [19, 26, '#8C8076'],
    ];
    bands.forEach(([a, b, col]) => {
      c.fillStyle = col;
      c.fillRect(0, (a / 26) * h, w, ((b - a) / 26) * h + 1);
    });
    for (let i = 0; i < 2600; i++) {
      const x = r() * w, y = r() * h;
      const band = bands.find(([a, b]) => (y / h) * 26 >= a && (y / h) * 26 < b) || bands[0];
      c.fillStyle = shade(band[2], 0.78 + r() * 0.4);
      c.globalAlpha = 0.5;
      c.beginPath();
      c.ellipse(x, y, 4 + r() * 16, 2 + r() * 8, 0, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;
    for (let i = 0; i < 260; i++) {
      const x = r() * w, y = 30 + r() * (h - 30), a = 2 + r() * 6;
      c.fillStyle = ['#B4A592', '#8C7B6A', '#D2C3AE'][i % 3];
      c.beginPath();
      c.ellipse(x, y, a * 1.4, a, r() * 3, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = 'rgba(20,15,11,0.6)';
      c.lineWidth = 1.5;
      c.stroke();
    }
    // wavy ink lines between strata
    c.strokeStyle = 'rgba(20,15,11,0.5)';
    c.lineWidth = 3;
    bands.slice(1).forEach(([a]) => {
      c.beginPath();
      for (let x = 0; x <= w; x += 20) c.lineTo(x, (a / 26) * h + Math.sin(x * 0.01 + a) * 4);
      c.stroke();
    });
    // cut out the tunnel, the shaft and the vault (they are built as recessed rooms behind)
    c.globalCompositeOperation = 'destination-out';
    c.fillRect(X(TUN.x0), Y(TUN.y1), X(TUN.x1) - X(TUN.x0), Y(TUN.y0) - Y(TUN.y1));
    c.fillRect(X(SHAFT.x0), Y(0) - 2, X(SHAFT.x1) - X(SHAFT.x0), Y(TUN.y1) - Y(0) + 4);
    c.fillRect(X(VAULT.x0), Y(VAULT.y1), X(VAULT.x1) - X(VAULT.x0), Y(VAULT.y0) - Y(VAULT.y1));
    c.fillRect(X(18.2), Y(VAULT.y0) - 2, X(20.6) - X(18.2), Y(TUN.y1) - Y(VAULT.y0) + 4); // the hole up into the vault
    c.globalCompositeOperation = 'source-over';
    // ink rims around the openings
    c.strokeStyle = INK;
    c.lineWidth = 6;
    c.strokeRect(X(TUN.x0), Y(TUN.y1), X(TUN.x1) - X(TUN.x0), Y(TUN.y0) - Y(TUN.y1));
    c.strokeRect(X(VAULT.x0), Y(VAULT.y1), X(VAULT.x1) - X(VAULT.x0), Y(VAULT.y0) - Y(VAULT.y1));
    c.strokeRect(X(SHAFT.x0), Y(0), X(SHAFT.x1) - X(SHAFT.x0), Y(TUN.y1) - Y(0));
    c.lineWidth = 10;
    c.beginPath();
    c.moveTo(0, 2);
    c.lineTo(w, 2);
    c.stroke();
  });

export const House = ({position, color, w = 12, h = 8, d = 9, sign = null, roof = true}) => (
  <group position={position}>
    <Box size={[w, h, d]} position={[0, h / 2, 0]} color="#ffffff" map={plasterTex(color, [1.5, 1])} line={0.08} />
    {/* door, windows with frames and shutters */}
    <Box size={[2.2, 3.8, 0.3]} position={[-w * 0.22, 1.9, d / 2 + 0.1]} color="#2F6E8E" line={0.05} />
    {[-1, 1].map((s) => (
      <group key={s}>
        <Box size={[2.2, 2.2, 0.25]} position={[w * 0.18 + s * 1.4 + 1, h * 0.62, d / 2 + 0.1]} color="#BFE3F2" line={0.05} />
        <Box size={[0.8, 2.4, 0.3]} position={[w * 0.18 + s * 1.4 + 1 + s * 1.5, h * 0.62, d / 2 + 0.15]} color="#2F6E8E" line={0.04} />
      </group>
    ))}
    <Box size={[w + 0.6, 0.5, d + 0.6]} position={[0, h + 0.25, 0]} color="#F4EEE2" line={0.05} />
    {roof && <Box size={[w + 1.2, 0.4, d + 1.4]} position={[0, h + 1.0, 0]} rotation={[0.18, 0, 0]} color="#ffffff" map={roofTex([2, 2])} line={0.06} />}
    {sign && (
      <mesh position={[0, h - 1.2, d / 2 + 0.32]}>
        <planeGeometry args={[w * 0.82, (w * 0.82) / 4]} />
        <meshToonMaterial map={sign} />
      </mesh>
    )}
  </group>
);

export const Bank = ({position}) => (
  <group position={position}>
    <Box size={[22, 16, 14]} position={[0, 8, 0]} color="#ffffff" map={concreteTex([3, 2], '#E3E0D6')} line={0.1} />
    {[3.5, 7.5, 11.5].map((y) => (
      <Box key={y} size={[21, 2.2, 0.3]} position={[0, y, 7.05]} color="#5FA8D3" line={0.06} />
    ))}
    {[-7, 0, 7].map((x) => (
      <Box key={x} size={[0.5, 12.6, 0.4]} position={[x, 6.3, 7.2]} color="#CFC9BA" line={0.05} />
    ))}
    <mesh position={[0, 14.4, 7.25]}>
      <planeGeometry args={[16, 2.4]} />
      <meshToonMaterial map={signTex('CENTRAL BANK', '#1E4F86', '#F4EEE2', 1600, 240, 150)} />
    </mesh>
    {/* flag pole with a simple green-yellow flag (landmark) */}
    <Box size={[0.25, 10, 0.25]} position={[12.5, 5, 6]} color="#D8D8D8" line={0.04} />
    <Box size={[3, 2, 0.08]} position={[14, 9, 6]} color="#2F9E44" line={0.04} />
    <Box size={[1.6, 1.0, 0.1]} position={[14, 9, 6]} rotation={[0, 0, Math.PI / 4]} color="#F2C230" line={0.03} />
  </group>
);

export const StreetSet = ({f, dur, extra = null, diggers = true}) => {
  const face = cutFaceTex();
  return (
    <group>
      <Sky />
      <fog attach="fog" args={['#CFE8F6', 90, 260]} />
      <hemisphereLight args={['#CFE9FF', '#9B7650', 1.25]} />
      <directionalLight position={[-30, 50, 40]} intensity={2.6} color="#FFF1D8" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-60} shadow-camera-right={60} shadow-camera-top={40} shadow-camera-bottom={-30} />
      {/* ground surface: verge grass at the cut edge, road, pavement, lots */}
      <Box size={[120, 0.3, 2]} position={[0, -0.15, -1]} color="#5E9E3A" line={0} />
      <Box size={[120, 0.3, 7]} position={[0, -0.12, -5.5]} color="#ffffff" map={asphaltTex([10, 1])} line={0} />
      <Box size={[120, 0.4, 4]} position={[0, 0.05, -11]} color="#ffffff" map={paveTex([24, 1])} line={0.03} />
      <Box size={[120, 0.3, 30]} position={[0, -0.15, -28]} color="#8FB65A" line={0} />
      <Grass area={[-60, 60, -1.95, 0.05, 0]} count={9000} t={f} height={1.1} seed={3} />
      <Grass area={[-34, -14, -24, -13.2, 0]} count={2600} t={f} height={0.7} seed={5} />
      {/* the shop (the gang's landscaping front) and its neighbours */}
      <House position={[-24, 0, -19]} color="#F2C94C" w={13} h={8.5} sign={signTex('ARTIFICIAL GRASS', '#2F7A3C', '#F4EEE2', 1024, 256, 104, 'LANDSCAPING')} />
      <House position={[-40, 0, -19]} color="#7FC8C0" w={12} h={7} />
      <House position={[-6, 0, -19]} color="#F08A6C" w={11} h={9} roof={false} />
      <Bank position={[22, 0, -21]} />
      <House position={[45, 0, -19]} color="#B9A3E3" w={12} h={7.5} />
      {/* rolls of artificial grass outside the shop: the cover story */}
      {[-29, -27.2, -25.4].map((x, i) => (
        <group key={x} position={[x, 0.6, -13.5]} rotation={[0, 0, Math.PI / 2]}>
          <Part geo={useMemo(() => new THREE.CylinderGeometry(0.6, 0.6, 2.4, 20), [])} color={i % 2 ? '#4FAE45' : '#3E9B3A'} line={0.03} />
        </group>
      ))}
      <Palm position={[-14, 0, -12]} seed={2} />
      <Palm position={[8, 0, -12]} seed={5} s={1.1} />
      <Palm position={[36, 0, -12]} seed={8} />
      {/* the cut face of the ground */}
      {/* the cut face sits 0.1 in FRONT of the ground boxes and room edges (they ended on the same plane and z-fought: the flickering strip under the grass) */}
      <mesh position={[0, SLAB.yb / 2, 0.1]}>
        <planeGeometry args={[SLAB.x1 - SLAB.x0, -SLAB.yb]} />
        <meshToonMaterial map={face} transparent alphaTest={0.5} side={THREE.DoubleSide} />
      </mesh>
      <Box size={[120, 26, 1]} position={[0, -13, -TUN.d - 1.2]} color="#7A4A2A" line={0} />
      {/* tunnel channel */}
      <group>
        <Box size={[TUN.x1 - TUN.x0, 0.3, TUN.d]} position={[(TUN.x0 + TUN.x1) / 2, TUN.y0 - 0.15, -TUN.d / 2]} color="#ffffff" map={plankTex([12, 1], '#B98450')} line={0} />
        <Box size={[TUN.x1 - TUN.x0, 0.3, TUN.d]} position={[(TUN.x0 + TUN.x1) / 2, TUN.y1 + 0.15, -TUN.d / 2]} color="#6E4428" line={0} />
        <Box size={[TUN.x1 - TUN.x0, TUN.y1 - TUN.y0, 0.3]} position={[(TUN.x0 + TUN.x1) / 2, (TUN.y0 + TUN.y1) / 2, -TUN.d]} color="#ffffff" map={dirtTex([10, 1], '#8A5A35')} line={0} />
        {Array.from({length: 11}, (_, i) => TUN.x0 + 2 + i * 4).map((x) => (
          <group key={x}>
            <Box size={[0.3, TUN.y1 - TUN.y0, 0.3]} position={[x, (TUN.y0 + TUN.y1) / 2, -TUN.d + 0.4]} color="#B07A44" line={0.03} />
            <Box size={[0.3, 0.3, TUN.d - 0.4]} position={[x, TUN.y1 - 0.2, -TUN.d / 2]} color="#B07A44" line={0.03} />
          </group>
        ))}
        <StringLights from={[TUN.x0 + 1, TUN.y1 - 0.4, -1.4]} to={[TUN.x1 - 1, TUN.y1 - 0.4, -1.4]} n={22} lights={4} power={5} />
        <pointLight position={[0, -9, 10]} color="#FFE6C4" intensity={10} distance={40} decay={1} />
        {/* shaft from the shop floor */}
        <Box size={[SHAFT.x1 - SHAFT.x0, -TUN.y1, 0.3]} position={[(SHAFT.x0 + SHAFT.x1) / 2, TUN.y1 / 2, -TUN.d]} color="#ffffff" map={dirtTex([1, 4], '#8A5A35')} line={0} />
        {Array.from({length: 7}, (_, i) => -1 - i * 1.1).map((y) => (
          <Box key={y} size={[SHAFT.x1 - SHAFT.x0 - 0.4, 0.14, 0.14]} position={[(SHAFT.x0 + SHAFT.x1) / 2, y, -1.6]} color="#C49A64" line={0.02} />
        ))}
        {/* the vault under the bank, with the cash */}
        <Box size={[VAULT.x1 - VAULT.x0, VAULT.y1 - VAULT.y0, 0.3]} position={[(VAULT.x0 + VAULT.x1) / 2, (VAULT.y0 + VAULT.y1) / 2, -TUN.d]} color="#ffffff" map={concreteTex([3, 1], '#BFC7C2')} line={0} />
        <Box size={[VAULT.x1 - VAULT.x0, 0.3, TUN.d]} position={[(VAULT.x0 + VAULT.x1) / 2, VAULT.y0 + 0.15, -TUN.d / 2]} color="#9EA6A2" line={0} />
        <Box size={[VAULT.x1 - VAULT.x0, 0.3, TUN.d]} position={[(VAULT.x0 + VAULT.x1) / 2, VAULT.y1 - 0.15, -TUN.d / 2]} color="#9EA6A2" line={0} />
        <pointLight position={[22, VAULT.y1 - 0.8, -1.2]} color="#E6F4FF" intensity={22} distance={14} decay={1.4} />
        <Box size={[4, 0.12, 0.5]} position={[22, VAULT.y1 - 0.4, -1.4]} color="#F2FAFF" glow={1.6} emissive="#F2FAFF" line={0.02} />
        <CashStack position={[24.5, VAULT.y0 + 0.3, -1.6]} nx={5} ny={7} nz={3} />
        <CashStack position={[20.8, VAULT.y0 + 0.3, -1.8]} nx={3} ny={5} nz={3} />
        {/* two small diggers in the tunnel */}
        {diggers && <Toon4 look={LOOKS4.digger1} expr="focused" armR="hold" position={[4 + f * 0.04, TUN.y0, -1.6]} rotation={[0, Math.PI / 2, 0]} scale={0.82} t={f} walk={f * 0.42} propR={<Bag position={[0, -0.2, 0.4]} />} />}
        {diggers && <Toon4 look={LOOKS4.digger2} expr="neutral" armR="hold" position={[-6 - f * 0.04, TUN.y0, -1.6]} rotation={[0, -Math.PI / 2, 0]} scale={0.82} t={f + 40} walk={f * 0.42 + 1.5} propR={<Bucket position={[0, -0.6, 0.3]} />} />}
      </group>
      {extra}
    </group>
  );
};

// =====================================================================
// SHOT 2: inside the tunnel, two diggers by lamplight
// =====================================================================
export const TunnelSet = ({f, extra = null, diggers = true}) => {
  const W = 5.6;
  const H = 5.6;
  const L = 44;
  return (
    <group>
      <color attach="background" args={['#120C08']} />
      <fog attach="fog" args={['#2A1A10', 18, 46]} />
      <hemisphereLight args={['#FFD9A8', '#3A2416', 0.35]} />
      {/* floor of boards, dirt walls lined with planks at the bottom, dirt ceiling */}
      <Box size={[W, 0.3, L]} position={[0, -0.15, -L / 2 + 6]} color="#ffffff" map={plankTex([2, 14], '#B98450')} line={0} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box size={[0.4, H, L]} position={[s * (W / 2 + 0.2), H / 2, -L / 2 + 6]} color="#ffffff" map={dirtTex([8, 1.4], '#93603A')} line={0} />
          <Box size={[0.2, 1.8, L]} position={[s * (W / 2 - 0.05), 0.9, -L / 2 + 6]} color="#ffffff" map={plankTex([10, 1], '#C49A64')} line={0.02} />
        </group>
      ))}
      <Box size={[W + 0.8, 0.4, L]} position={[0, H + 0.2, -L / 2 + 6]} color="#ffffff" map={dirtTex([2, 8], '#7E5233')} line={0} />
      {/* timber frames every 4 units */}
      {Array.from({length: 10}, (_, i) => 4 - i * 4).map((z) => (
        <group key={z}>
          {[-1, 1].map((s) => (
            <Box key={s} size={[0.42, H, 0.42]} position={[s * (W / 2 - 0.25), H / 2, z]} color="#B07A44" map={plankTex([0.3, 1], '#B07A44')} line={0.04} />
          ))}
          <Box size={[W, 0.42, 0.5]} position={[0, H - 0.25, z]} color="#B07A44" line={0.04} />
        </group>
      ))}
      {/* ventilation duct and lights along the ceiling */}
      <group position={[W / 2 - 0.9, H - 0.75, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <Part geo={useMemo(() => new THREE.CylinderGeometry(0.32, 0.32, L, 18, 24), [])} color="#B9C0C4" line={0.03} position={[0, -L / 2 + 6 + L / 2 - 6, 0]} />
      </group>
      <StringLights from={[-0.8, H - 0.5, 5]} to={[-0.8, H - 0.5, -34]} n={18} lights={5} power={4} />
      {/* dig face at the end, buckets of earth, a wheelbarrow of dirt, tools */}
      <Box size={[W + 1, H + 1, 0.6]} position={[0, H / 2, -18.6]} color="#ffffff" map={dirtTex([2, 2], '#8F5C37')} line={0} />
      {/* a dirt mound with a boulder for the pickaxe; a pile of loose earth and a bucket for the shovel */}
      <Part geo={useMemo(() => new THREE.SphereGeometry(1.6, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), [])} color="#7E5233" line={0.03} position={[-2.4, 0, -11.8]} scale={[0.7, 1.15, 0.9]} />
      <Part geo={useMemo(() => new THREE.DodecahedronGeometry(0.55, 1), [])} color="#9C8C7A" line={0.035} position={[-2.25, 2.0, -11.8]} />
      <Part geo={useMemo(() => new THREE.SphereGeometry(1.0, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), [])} color="#8A5A35" line={0.03} position={[2.35, 0, -9.1]} scale={[1, 0.55, 1]} />
      <Bucket position={[0.52, 0, -9.04]} />
      <Bucket position={[-2.2, 0, -5.8]} />
      <Bag position={[2, 0.5, -2]} />
      {/* digger 1: pickaxe (wind-up, strike, dirt burst, recoil); digger 2: shovel (scoop, lift, toss into the bucket).
          Both grip with ball hands; the arms follow the tool (skill hidden-hands-motion). */}
      {diggers && (<>
      {(() => {
        const c = pickaxeCycle(f, 42, 1.5);
        return <Toon4 look={LOOKS4.digger1} expr="focused" armR={c.armR} armL={c.armL} tool={c.tool} lean={c.lean} bob={c.bob} position={[0, 0, -10.5]} rotation={[0, Math.PI - 0.35, 0]} t={f} />;
      })()}
      {(() => {
        const c = shovelCycle(f + 10);
        return <Toon4 look={LOOKS4.digger2} expr="worried" armR={c.armR} armL={c.armL} tool={c.tool} lean={c.lean} bob={c.bob} position={[1.6, 0, -7.5]} rotation={[0, Math.PI - 0.4, 0]} t={f + 30} />;
      })()}
      </>)}
      {extra}
      {/* warm rim from behind the diggers (night rule: faces stay readable) */}
      <pointLight position={[0, 3.8, -16]} color="#FFC98A" intensity={5} distance={14} decay={1.4} />
      <pointLight position={[0.5, 3.6, -7]} color="#FFE2B0" intensity={5} distance={16} decay={1.4} />
    </group>
  );
};

// =====================================================================
// SHOTS 3 & 4: the vault (full on the weekend, empty on Monday)
// =====================================================================
export const VaultSet = ({f, empty = false, cast = true, cash = true, extra = null}) => {
  const W = 20;
  const D = 17;
  const H = 8;
  const hole = [-3, 0, 3];
  return (
    <group>
      <color attach="background" args={['#9FAAA6']} />
      <hemisphereLight args={['#F4FBFF', '#8E9894', 0.7]} />
      <directionalLight position={[6, 14, 10]} intensity={0.7} color="#FFFFFF" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-16} shadow-camera-right={16} shadow-camera-top={16} shadow-camera-bottom={-16} />
      {/* floor tiles, concrete walls with panel seams, painted safety stripe */}
      <Box size={[W, 0.4, D]} position={[0, -0.2, -D / 2 + 6]} color="#ffffff" map={concreteTex([6, 5], '#C9BFA9')} line={0} />
      <Box size={[W, H, 0.5]} position={[0, H / 2, -D + 6]} color="#ffffff" map={concreteTex([5, 2], '#BFD6CC')} line={0.06} />
      <Box size={[W, 0.4, D]} position={[0, H + 0.2, -D / 2 + 6]} color="#ffffff" map={concreteTex([5, 4], '#C9D3CF')} line={0} />
      {[-1, 1].map((s) => (
        <Box key={s} size={[0.5, H, D]} position={[s * W / 2, H / 2, -D / 2 + 6]} color="#ffffff" map={concreteTex([4, 2], '#B7D0C6')} line={0.06} />
      ))}
      <Box size={[W, 0.8, 0.1]} position={[0, 1.2, -D + 6.3]} color="#F2C230" line={0.03} />
      {/* fluorescent panels: practical lights */}
      {[-6, 0, 6].map((x) => (
        <group key={x}>
          <Box size={[3.6, 0.15, 0.8]} position={[x, H - 0.3, -4]} color="#F7FCFF" emissive="#F7FCFF" glow={2} line={0.03} />
          <pointLight position={[x, H - 1.2, -4]} color="#EEF7FF" intensity={5} distance={22} decay={1.3} />
        </group>
      ))}
      {/* the round vault door: the landmark of this room */}
      <group position={[0, 4.2, -D + 6.35]}>
        <Part geo={useMemo(() => new THREE.CylinderGeometry(3.4, 3.4, 0.6, 48), [])} color="#9DA7AE" line={0.06} rotation={[Math.PI / 2, 0, 0]} />
        <Part geo={useMemo(() => new THREE.TorusGeometry(2.6, 0.18, 10, 40), [])} color="#C3CBD0" line={0.03} position={[0, 0, 0.35]} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Part key={i} geo={useMemo(() => new THREE.CylinderGeometry(0.1, 0.1, 1.6, 8), [])} color="#E6B43C" line={0.02} position={[0, 0, 0.5]} rotation={[0, 0, (i / 6) * Math.PI]} />
        ))}
      </group>
      {/* pallets of cash (or empty pallets on Monday) */}
      {[
        [-6.5, -4],
        [-6.5, -8],
        [6.5, -4.6],
        [6.5, -8.4],
        [-2.2, -9.4],
        [2.2, -9.4],
      ].map(([x, z], i) => (
        <group key={i}>
          <Pallet position={[x, 0, z]} />
          {!empty && cash && <CashStack position={[x, 0.42, z]} nx={4} ny={7 + (i % 3) * 2} nz={4} />}
        </group>
      ))}
      {empty &&
        [
          [-2, -3],
          [1.6, -6.2],
          [5.5, -2.4],
        ].map(([x, z], i) => (
          <group key={i} position={[x, 0.03, z]} rotation={[-Math.PI / 2, 0, i * 0.9]}>
            <mesh>
              <planeGeometry args={[0.62, 0.32]} />
              <meshToonMaterial map={noteTex()} />
            </mesh>
          </group>
        ))}
      {/* the hole they came up through: broken concrete, rebar, darkness below */}
      <group position={hole}>
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.5, 24]} />
          <meshBasicMaterial color="#120C08" />
        </mesh>
        {Array.from({length: 11}, (_, i) => (i / 11) * Math.PI * 2).map((a, i) => (
          <Box key={i} size={[0.7 + (i % 3) * 0.2, 0.35, 0.55]} position={[Math.cos(a) * 1.75, 0.1, Math.sin(a) * 1.75]} rotation={[0.2 * (i % 2), a, 0.15]} color="#AEB6B1" line={0.03} />
        ))}
        {[0.6, 2.2, 3.9, 5.2].map((a, i) => (
          <Part key={i} geo={useMemo(() => new THREE.CylinderGeometry(0.05, 0.05, 1.3, 6), [])} color="#7A5A44" line={0.015} position={[Math.cos(a) * 1.45, 0.4, Math.sin(a) * 1.45]} rotation={[0.5 * Math.sin(a), 0, 0.5 * Math.cos(a)]} />
        ))}
      </group>
      {!cast ? null : !empty ? (
        <>
          {/* digger 1 climbs out of the hole (waist-deep), digger 2 fills a bag with cash */}
          <Toon4 look={LOOKS4.digger1} expr="happy" armL="up" armR="wave" position={[hole[0], -2.6, hole[2]]} rotation={[0, 0.4, 0]} t={f} />
          <Toon4 look={LOOKS4.digger2} expr="smug" armR="hold" armL="hold" position={[4.2, 0, -1.6]} rotation={[0, -0.7, 0]} t={f + 20} />
          <Bag position={[1.6, 0.6, 1.2]} rotation={[0, 0.4, 0]} />
          <Bag position={[0.4, 0.6, 2.2]} rotation={[0, -0.3, 0.1]} />
          <Bag position={[2.6, 0.6, 2.4]} rotation={[0, 0.8, 0]} />
        </>
      ) : (
        <>
          {/* Monday: the guard finds it */}
          <Toon4 look={LOOKS4.guard} expr="shocked" armL="up" armR="up" position={[2.6, 0, 0.2]} rotation={[0, -0.35, 0]} t={f} />
          <mesh position={[-6.8, 5.4, -D + 6.3]}>
            <planeGeometry args={[2.6, 3.0]} />
            <meshToonMaterial map={tex('cal', 260, 300, (c, w, h) => {
              c.fillStyle = '#F7F3E8';
              c.fillRect(0, 0, w, h);
              c.fillStyle = '#C8423A';
              c.fillRect(0, 0, w, 80);
              c.strokeStyle = INK;
              c.lineWidth = 8;
              c.strokeRect(4, 4, w - 8, h - 8);
              c.fillStyle = '#F7F3E8';
              c.textAlign = 'center';
              c.font = 'bold 44px Oswald, Impact, sans-serif';
              c.fillText('AUGUST', w / 2, 58);
              c.fillStyle = INK;
              c.font = 'bold 130px Oswald, Impact, sans-serif';
              c.fillText('8', w / 2, 210);
              c.font = 'bold 40px Oswald, Impact, sans-serif';
              c.fillText('MONDAY', w / 2, 270);
            })} />
          </mesh>
        </>
      )}
      {extra}
    </group>
  );
};

// =====================================================================
// shot registry: camera keyframes [frame, position, target, fov] and post settings
// =====================================================================
export const SETS_BR = {
  street: {
    C: StreetSet,
    // the bank and the shop by day, then the camera sinks below the ground to the cutaway
    cam: (d) => [
      [0, [-6, 14, 62], [-2, 5, -16], 34],
      [40, [-4, 12, 58], [0, 4, -16], 34],
      [Math.round(d * 0.8), [2, -3.5, 66], [1.5, -6.8, -2], 34],
      [d, [2.5, -3.8, 63], [1.5, -7, -2], 34],
    ],
    post: {bloom: 0.6, bright: 0.04, sat: 0.08},
  },
  tunnel: {
    C: TunnelSet,
    // low push along the tunnel toward the dig face, slight drift sideways
    cam: (d) => [
      [0, [1.6, 3.0, -17.6], [0, 2.8, -4], 44],
      [d, [-0.6, 2.7, -17.2], [0.4, 3.0, -4], 40],
    ],
    post: {focus: 6.5, range: 6, bokeh: 3, bloom: 0.5, bright: 0, sat: 0.1},
  },
  vault: {
    C: VaultSet,
    cam: (d) => [
      [0, [-8, 6, 12.5], [-1.5, 1.8, -1.5], 40],
      [d, [-3.5, 6, 12.5], [0.5, 1.6, -2], 38],
    ],
    post: {focus: 12, range: 10, bokeh: 2, bloom: 0.5, bright: -0.03, sat: 0.5},
  },
  monday: {
    C: (p) => <VaultSet {...p} empty />,
    cam: (d) => [
      [0, [-5, 4.2, 11], [0, 3, -4], 42],
      [d, [0.8, 4.0, 6.8], [2.4, 4.0, 0], 34],
    ],
    post: {focus: 6.5, range: 6, bokeh: 2.5, bloom: 0.45, bright: -0.02, sat: 0.5},
  },
};
