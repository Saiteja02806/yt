// @ts-nocheck
// Real polished-gold metal for the tungsten Short (user, 2 Dec 2026: "gold bars have to literally look like metal, with shine";
// "remove the high glows"). No emissive glow, no painted glint strip, no sparkle sprites: the shine comes from
// reflections of a warm studio environment (bright softboxes over a dim shop) + the scene's own lights.
import * as THREE from 'three';
import React, {useMemo} from 'react';
import {RicksInked} from '../three/RicksThreeKit';

let ENV = null;
export const studioEnv = () => {
  if (ENV) return ENV;
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const g = c.getContext('2d');
  const sky = g.createLinearGradient(0, 0, 0, 512);
  sky.addColorStop(0.0, '#E2CFAE'); sky.addColorStop(0.45, '#A08664'); sky.addColorStop(0.5, '#FFF0D2');
  sky.addColorStop(0.53, '#7A6046'); sky.addColorStop(1.0, '#4A3626');
  g.fillStyle = sky; g.fillRect(0, 0, 1024, 512);
  const box = (x, y, w, h, col, blur = 18) => { g.save(); g.filter = `blur(${blur}px)`; g.fillStyle = col; g.fillRect(x, y, w, h); g.restore(); };
  box(380, 30, 260, 90, '#FFFFFF', 10);       // big key softbox overhead
  box(90, 120, 70, 170, '#FFF4DC', 8);         // left strip
  box(830, 110, 55, 160, '#FFE6BC', 8);        // right strip
  box(520, 180, 120, 40, '#FFF0D0', 12);       // front fill
  box(0, 246, 1024, 10, '#F2D8B0', 6);         // horizon line (crisp edge streak)
  const t = new THREE.CanvasTexture(c);
  t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true;
  ENV = t; return t;
};

const MATS = {};
export const goldMetal = (kind = 'polished') => {
  if (MATS[kind]) return MATS[kind];
  const p = {
    polished: {color: '#FFCB45', roughness: 0.18},
    brushed: {color: '#F7BE40', roughness: 0.34},   // cut faces / inside of the shell
  }[kind];
  MATS[kind] = new THREE.MeshPhysicalMaterial({
    color: p.color, metalness: 1.0, roughness: p.roughness, envMap: studioEnv(), envMapIntensity: 1.9,
    clearcoat: kind === 'polished' ? 0.35 : 0, clearcoatRoughness: 0.12,
  });
  return MATS[kind];
};

// Bullion bar: trapezoid with soft rounded bevels and a recessed stamp panel on top. Same props as GlintGoldBar.
export const GoldBar = ({position = [0, 0, 0], rotation = [0, 0, 0], scale = 1}) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.13, -0.045); s.lineTo(0.13, -0.045); s.lineTo(0.10, 0.045); s.lineTo(-0.10, 0.045); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {depth: 0.10, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.011, bevelSegments: 6, curveSegments: 4});
    g.center(); g.computeVertexNormals(); return g;
  }, []);
  const stamp = useMemo(() => new THREE.BoxGeometry(0.15, 0.006, 0.07), []);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <RicksInked geo={geo} mat={goldMetal('polished')} outline={0.006} />
      <mesh geometry={stamp} position={[0, 0.0575, 0]} material={goldMetal('brushed')} />
    </group>
  );
};
