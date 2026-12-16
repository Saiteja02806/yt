// @ts-nocheck
// Look upgrade (17 Nov 2026, knowledge/visuals/look-upgrade-2026-11.md §8): the material library and the
// "lit world, drawn people" switch. PROTOTYPE: used only by LookLab.tsx until the user approves the stills.
// Sets render PBR (MeshStandard / MeshPhysical, environment reflections, no ink outline); the Toon4 cast keeps
// its toon shading and outlines.
import * as THREE from 'three';
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {useThree} from '@react-three/fiber';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {canvasTex} from './toon3d';

// seeded random, so every frame draws the same texture
export const rand = (seed) => {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
};

// ---------- environment light: three's built-in room, no download ----------
export const EnvLight = ({intensity = 0.6}) => {
  const {gl, scene} = useThree();
  useLayoutEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = intensity;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    return () => {
      scene.environment = null;
      env.dispose();
      pm.dispose();
    };
  }, [gl, scene, intensity]);
  return null;
};

// ---------- surface detail: fine grain used as a bump map on every set surface ----------
const GRAIN = {};
export const grainTex = (kind = 'fabric') => {
  if (GRAIN[kind]) return GRAIN[kind];
  const t = canvasTex(256, 256, (c, w, h) => {
    const r = rand(kind.length * 97);
    c.fillStyle = '#808080';
    c.fillRect(0, 0, w, h);
    if (kind === 'fabric') {
      // woven threads: alternating light and dark ticks
      for (let y = 0; y < h; y += 4)
        for (let x = 0; x < w; x += 4) {
          c.fillStyle = (x / 4 + y / 4) % 2 ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.35)';
          c.fillRect(x, y, 4, 2);
        }
    }
    for (let i = 0; i < 5000; i++) {
      c.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.18)';
      c.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2);
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 3);
  return (GRAIN[kind] = t);
};

// soft wear map multiplied into the base colour: big blotches + medium grime + fine speckle, 0.84-1.0
let _wear = null;
export const wearTex = () => {
  if (_wear) return _wear;
  const t = canvasTex(512, 512, (c, w, h) => {
    const r = rand(77);
    c.fillStyle = '#FFFFFF';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {
      const x = r() * w, y = r() * h, rad = 30 + r() * 110;
      const g = c.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, `rgba(140,130,118,${0.16 + r() * 0.18})`);
      g.addColorStop(1, 'rgba(150,140,128,0)');
      c.fillStyle = g;
      c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    // only soft, large stains: fine speckle repeated densely on thin or metre-UV parts and read as knitting (v9)
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1, 1);
  return (_wear = t);
};

// ---------- traversal upgrade of an existing code set (no change to the set's own file) ----------
// - hides the inverted-hull ink outlines (props and sets are not outlined in the references)
// - toon or plain materials become MeshStandard with roughness, grain bump and environment reflections
// - everything casts and receives soft shadows
export const LitWorld = ({children, rough = 0.78, env = 0.55, bump = 0.012, wear = true}) => {
  const ref = useRef();
  useLayoutEffect(() => {
    const g = ref.current;
    if (!g) return;
    const done = new Map();
    g.traverse((o) => {
      if (!o.isMesh) return;
      const m = o.material;
      if (m && m.isShaderMaterial && m.uniforms && m.uniforms.t) {
        o.visible = false; // ink outline
        return;
      }
      if (m && m.isMeshBasicMaterial && m.side === THREE.BackSide && !m.map) {
        o.visible = false; // ink hull of BrazilSets Box (sky domes have a map and stay)
        return;
      }
      if (!m || m.isMeshBasicMaterial) return; // signs, screens, glows stay as drawn
      if (m.userData && m.userData.keep) return; // designed library materials (M.*) stay as built
      // extruded shapes (wings, fins, tail planes) have texture coordinates in metres, so the wear map would tile
      // every metre into a pattern: they get their own copy without wear
      const metreUV = o.geometry && o.geometry.type === 'ExtrudeGeometry';
      const dkey = metreUV ? 'mUV' : 'std';
      if (!done.has(dkey)) done.set(dkey, new Map());
      const cache = done.get(dkey);
      if (cache.has(m)) {
        o.material = cache.get(m);
      } else {
        const n = new THREE.MeshStandardMaterial({
          color: m.color ? m.color.clone() : new THREE.Color('#ffffff'),
          map: m.map || (wear && !metreUV ? wearTex() : null),
          emissive: m.emissive ? m.emissive.clone() : new THREE.Color('#000000'),
          emissiveIntensity: m.emissiveIntensity || 0,
          transparent: m.transparent,
          opacity: m.opacity,
          side: m.side,
          roughness: m.roughness !== undefined && !m.isMeshToonMaterial ? Math.max(m.roughness, 0.35) : rough,
          metalness: m.metalness || 0,
          // plain grain everywhere: the woven 'fabric' bump made wings, tanks and money look knitted (v9)
          bumpMap: grainTex('plain'),
          bumpScale: bump,
          envMapIntensity: env,
        });
        n.userData.keep = true; // converted once; later frames reuse it
        cache.set(m, n);
        o.material = n;
      }
      o.castShadow = true;
      o.receiveShadow = true;
    });
  });
  return <group ref={ref}>{children}</group>;
};

// ---------- material library (real-scale recipes) ----------
const keep = (m) => ((m.userData.keep = true), m);
const M0 = {
  carPaint: (color) => new THREE.MeshPhysicalMaterial({color, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.08}),
  chrome: () => new THREE.MeshStandardMaterial({color: '#E8EBEF', metalness: 1, roughness: 0.15}),
  brushed: (color = '#B9BFC8') => new THREE.MeshStandardMaterial({color, metalness: 0.9, roughness: 0.42}),
  glass: (tint = '#E8F2F4') => new THREE.MeshPhysicalMaterial({color: tint, roughness: 0.04, transmission: 0.85, thickness: 0.02, ior: 1.45, transparent: true, opacity: 0.55}),
  liquid: (color) => new THREE.MeshPhysicalMaterial({color, roughness: 0.1, transmission: 0.4, transparent: true, opacity: 0.85}),
  rubber: () => new THREE.MeshStandardMaterial({color: '#1C1C1E', roughness: 0.95}),
  plastic: (color) => new THREE.MeshPhysicalMaterial({color, roughness: 0.5, clearcoat: 0.3}),
  fabric: (color, map = null) => new THREE.MeshPhysicalMaterial({color, map, roughness: 0.9, sheen: 0.6, sheenColor: new THREE.Color('#FFFFFF'), sheenRoughness: 0.6, bumpMap: grainTex('fabric'), bumpScale: 0.02}),
  paper: (map = null, color = '#F4EFE2') => new THREE.MeshStandardMaterial({color, map, roughness: 0.92}),
  glow: (color) => new THREE.MeshBasicMaterial({color, toneMapped: false}),
};
// every library material is flagged so LitWorld leaves it alone; cached per arguments
const MCACHE = {};
export const M = Object.fromEntries(
  Object.entries(M0).map(([k, f]) => [k, (...a) => {
    const key = k + JSON.stringify(a.map((x) => (x && x.uuid) || x));
    return MCACHE[key] || (MCACHE[key] = keep(f(...a)));
  }])
);

// rounded-edge box (bevel radius in the same units as size) so edges catch a highlight line
export const RBox = ({size, radius = 0.01, material, position, rotation, cast = true}) => {
  const geo = useMemo(() => new RoundedBoxGeometry(size[0], size[1], size[2], 3, Math.min(radius, Math.min(...size) / 2 - 1e-4)), [size.join(','), radius]);
  return <mesh geometry={geo} material={material} position={position} rotation={rotation} castShadow={cast} receiveShadow />;
};

// printed label (story text on a prop), drawn once
const LABELS = {};
export const canvasLabel = (text, bg, fg) => {
  const k = text + bg + fg;
  if (LABELS[k]) return LABELS[k];
  return (LABELS[k] = canvasTex(256, 128, (c, w, h) => {
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);
    c.fillStyle = fg;
    c.font = 'bold 72px Arial';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(text, w / 2, h / 2 + 4);
    c.fillRect(0, 10, w, 6);
    c.fillRect(0, h - 16, w, 6);
  }));
};

// spot light with its target in the scene (so the aim is right on the first frame)
export const SpotKey = ({position, target, ...rest}) => {
  const l = useRef();
  const t = useRef();
  useLayoutEffect(() => {
    if (l.current && t.current) {
      l.current.target = t.current;
      t.current.updateMatrixWorld();
    }
  });
  return (
    <>
      <object3D ref={t} position={target} />
      <spotLight ref={l} position={position} {...rest} />
    </>
  );
};
