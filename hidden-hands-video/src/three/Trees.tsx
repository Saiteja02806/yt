// @ts-nocheck
// Shared instanced vegetation for Episode 5 sets (metres). One draw call per kind.
// Pine: four stacked, slightly drooping tiers with a darker underside and lighter tips, a brown trunk, and a small
// random lean/rotation per tree so the forest never looks stamped. Bush: a cluster of three lumpy balls.
import * as THREE from 'three';
import React, {useMemo, useLayoutEffect, useRef} from 'react';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {rng} from './BrazilSets';

const tint = (geo, fn) => {
  const p = geo.attributes.position;
  const col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const k = fn(p.getX(i), p.getY(i), p.getZ(i));
    col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = k;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return geo;
};

// unit pine (height 1, base at y = 0)
export const pineGeometry = () => {
  const tiers = [
    [0.42, 0.5, 0.2],
    [0.34, 0.42, 0.38],
    [0.25, 0.34, 0.56],
    [0.15, 0.3, 0.74],
  ].map(([r, h, y], i) => {
    const g = new THREE.ConeGeometry(r, h, 9, 1, false);
    // droop: pull the rim down a little and jitter it so each tier is ragged, not a perfect cone
    const p = g.attributes.position;
    for (let j = 0; j < p.count; j++) {
      if (p.getY(j) < -h / 2 + 0.001) {
        const a = Math.atan2(p.getZ(j), p.getX(j));
        p.setY(j, p.getY(j) - 0.03 - 0.02 * Math.sin(a * 5 + i));
        p.setX(j, p.getX(j) * (1 + 0.08 * Math.sin(a * 7 + i * 2)));
        p.setZ(j, p.getZ(j) * (1 + 0.08 * Math.cos(a * 6 + i)));
      }
    }
    g.translate(0, y + h / 2 - 0.05, 0);
    // darker under each tier, lighter toward its tip
    return tint(g.toNonIndexed(), (x, yy) => 0.62 + 0.45 * Math.min(1, Math.max(0, (yy - y + 0.05) / h)));
  });
  const trunk = new THREE.CylinderGeometry(0.03, 0.045, 0.3, 7);
  trunk.translate(0, 0.15, 0);
  // trunk is tinted almost black-brown by its own vertex colour (instance colour still multiplies)
  tint(trunk.toNonIndexed ? trunk : trunk, () => 0.35);
  const parts = [...tiers, tint(trunk.toNonIndexed(), () => 0.3)];
  const g = mergeGeometries(parts, false);
  g.computeVertexNormals();
  return g;
};

export const bushGeometry = () => {
  const balls = [
    [0, 0.35, 0, 0.42],
    [0.35, 0.28, 0.1, 0.32],
    [-0.3, 0.26, -0.12, 0.3],
  ].map(([x, y, z, r]) => {
    const g = new THREE.IcosahedronGeometry(r, 1);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const n = 1 + 0.12 * Math.sin(p.getX(i) * 17 + p.getY(i) * 11 + p.getZ(i) * 13);
      p.setXYZ(i, p.getX(i) * n, p.getY(i) * n, p.getZ(i) * n);
    }
    g.translate(x, y, z);
    return tint(g.toNonIndexed(), (xx, yy) => 0.7 + 0.4 * Math.min(1, yy / 0.7));
  });
  const g = mergeGeometries(balls, false);
  g.computeVertexNormals();
  return g;
};

// instanced forest: n trees in `area` [x0,x1,z0,z1], standing on height(x,z); avoid(x,z) keeps clearings
export const Forest = ({n = 400, area = [-100, 100, -100, 100], height = () => 0, seed = 3, scale = 1, colors = ['#24452F', '#2C5537', '#33603E'], avoid = null, kind = 'pine'}) => {
  const ref = useRef();
  const geo = useMemo(() => (kind === 'bush' ? bushGeometry() : pineGeometry()), [kind]);
  const items = useMemo(() => {
    const r = rng(seed);
    const out = [];
    let guard = 0;
    while (out.length < n && guard++ < n * 20) {
      const x = area[0] + r() * (area[1] - area[0]), z = area[2] + r() * (area[3] - area[2]);
      if (avoid && avoid(x, z)) continue;
      out.push([x, z, (kind === 'bush' ? 0.8 + r() * 1.0 : 9 + r() * 12) * scale, r(), r(), r()]);
    }
    return out;
  }, [n, seed, kind]);
  useLayoutEffect(() => {
    const m = ref.current;
    const d = new THREE.Object3D();
    const col = new THREE.Color();
    items.forEach(([x, z, h, c, a, b], i) => {
      d.position.set(x, height(x, z) - 0.1, z);
      d.rotation.set((b - 0.5) * 0.08, a * Math.PI * 2, (a - 0.5) * 0.08);
      const w = kind === 'bush' ? h : h * (0.78 + b * 0.3);
      d.scale.set(w, h, w);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
      m.setColorAt(i, col.set(colors[Math.floor(c * colors.length)]));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [items]);
  return (
    <instancedMesh ref={ref} args={[geo, null, items.length]} frustumCulled={false} castShadow receiveShadow>
      <meshToonMaterial vertexColors />
    </instancedMesh>
  );
};
