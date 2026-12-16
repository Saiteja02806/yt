// @ts-nocheck
// Set building blocks (Ricks Mode B: outlined graphic world). Ported from robots-what-if/design/sets.py.
// All positions in these helpers are THREE coords (y up). Use B(x,y,z) from Stage to convert Blender numbers.
import * as THREE from 'three';
import React, {useMemo} from 'react';
import {getInkMat, getHullGeo, PLUM_HEX} from '../three/RicksThreeKit';

const _m = {};
export const flat = (hex, rough = 0.8) => (_m['f' + hex + rough] ||= new THREE.MeshStandardMaterial({color: hex, roughness: rough, metalness: 0}));
export const emit = (hex, k = 1) => (_m['e' + hex + k] ||= new THREE.MeshBasicMaterial({color: new THREE.Color(hex).multiplyScalar(k)}));
const _g = {};
const boxGeo = (w, h, d) => (_g[`b${w},${h},${d}`] ||= new THREE.BoxGeometry(w, h, d, 1, 1, 1));

// box: size given as [w (x), h (y), d (z)] in three axes
export const Box = ({p, s, c, m, r = [0, 0, 0], ink = 0.012, cast = true, recv = true}) => {
  const geo = boxGeo(...s);
  const mat = m || flat(c);
  return (
    <group position={p} rotation={r}>
      <mesh geometry={geo} material={mat} castShadow={cast} receiveShadow={recv} />
      {ink > 0 && <mesh geometry={getHullGeo(geo)} material={getInkMat(ink)} />}
    </group>
  );
};
// Blender-style box: loc and size in Blender (x, y, z) axes -> three
export const BBox = ({loc, size, c, m, rz = 0, rx = 0, ry = 0, ink = 0.012}) => (
  <Box p={[loc[0], loc[2], -loc[1]]} s={[size[0], size[2], size[1]]} c={c} m={m} r={[rx, rz, ry]} ink={ink} />
);
export const Cyl = ({p, r, h, c, m, rot = [0, 0, 0], ink = 0.012, seg = 32}) => {
  const geo = useMemo(() => new THREE.CylinderGeometry(r, r, h, seg), [r, h, seg]);
  return (
    <group position={p} rotation={rot}>
      <mesh geometry={geo} material={m || flat(c)} castShadow receiveShadow />
      {ink > 0 && <mesh geometry={getHullGeo(geo)} material={getInkMat(ink)} />}
    </group>
  );
};
export const Sph = ({p, r, c, m, scale = [1, 1, 1], ink = 0.012}) => {
  const geo = useMemo(() => new THREE.SphereGeometry(r, 32, 16), [r]);
  return (
    <group position={p} scale={scale}>
      <mesh geometry={geo} material={m || flat(c)} castShadow receiveShadow />
      {ink > 0 && <mesh geometry={getHullGeo(geo)} material={getInkMat(ink)} />}
    </group>
  );
};

const tileTex = (a, b, grout, cells, rep) => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 512;
  const x = cv.getContext('2d'); const n = cells; const s = 512 / n;
  x.fillStyle = grout; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i + j) % 2 ? a : b; x.fillRect(i * s + 3, j * s + 3, s - 6, s - 6); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 8;
  return t;
};
export const Floor = ({size = 30, colA = '#C8BBAA', colB = '#BBAE9C', grout = '#8E8274', y = 0, cells = 4, tile = 1.0, plain = false, color}) => {
  const mat = useMemo(() => plain ? flat(color) : new THREE.MeshStandardMaterial({map: tileTex(colA, colB, grout, cells, size / (tile * cells)), roughness: 0.85}), [colA, colB, size, plain, color]);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]} receiveShadow material={mat}>
      <planeGeometry args={[size, size]} />
    </mesh>
  );
};
export const Wall = ({pos, size, color, rotY = 0, map}) => (
  <mesh position={pos} rotation={[0, rotY, 0]} receiveShadow>
    <planeGeometry args={size} />
    {map ? <meshStandardMaterial map={map} roughness={0.9} /> : <meshStandardMaterial color={color} roughness={0.9} />}
  </mesh>
);
export const brickTex = (base = '#3E6E54', mortar = '#24402F', rep = [6, 3]) => {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const x = cv.getContext('2d');
  x.fillStyle = mortar; x.fillRect(0, 0, 512, 256);
  const rows = 8, rh = 256 / rows, bw = 64;
  for (let r = 0; r < rows; r++) for (let c = -1; c < 9; c++) {
    const off = (r % 2) * bw / 2; const sh = ((r * 7 + c * 13) % 5) * 4 - 8;
    const col = new THREE.Color(base); col.offsetHSL(0, 0, sh / 255);
    x.fillStyle = '#' + col.getHexString(); x.fillRect(c * bw + off + 2, r * rh + 2, bw - 4, rh - 4);
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep);
  return t;
};

// text sign drawn on a canvas plane
export const Sign = ({p, w = 1, h = 0.4, text, fg = '#FFFFFF', bg = null, size = 120, rot = [0, 0, 0], font = 'bold', strike = null}) => {
  const mat = useMemo(() => {
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = Math.round(1024 * h / w); const x = cv.getContext('2d');
    if (bg) { x.fillStyle = bg; x.fillRect(0, 0, cv.width, cv.height); x.strokeStyle = PLUM_HEX; x.lineWidth = 14; x.strokeRect(7, 7, cv.width - 14, cv.height - 14); }
    x.fillStyle = fg; x.font = `${font} ${size}px Arial`; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(text, cv.width / 2, cv.height / 2);
    if (strike) { x.strokeStyle = strike; x.lineWidth = size * 0.12; x.beginPath(); x.moveTo(cv.width * 0.12, cv.height * 0.62); x.lineTo(cv.width * 0.88, cv.height * 0.38); x.stroke(); }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return new THREE.MeshBasicMaterial({map: t, transparent: !bg});
  }, [text, fg, bg, size, w, h, strike]);
  return <mesh position={p} rotation={rot} material={mat}><planeGeometry args={[w, h]} /></mesh>;
};
