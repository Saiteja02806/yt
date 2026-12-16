// @ts-nocheck
// Ink3D: the approved INK_BRIDGE character designs, built as REAL 3D models (user, 18 Nov 2026: "the characters
// have to be 3D"). Every part is a mesh lit by the scene, with a drawn ink outline (inverted hull):
//  - head: a 3D superellipsoid in the approved head shape (wide squircle, egg, round...), skin near-white
//  - face: the approved drawn face (InkCast drawFace) projected onto the front of the head as a crisp decal shell
//  - hair blobs, 3D hats (hard hat with ridge, brim, sticker)
//  - torso: a 3D bean with the approved garment painted on it (front from drawGarment, back as a plain back panel)
//  - arms and legs: ink-black tubes (Ricks stick limbs), ball hands, 3D shoes; props in the hand as 3D objects
// Units: metres, 1 px of the 2D design = 1 mm. Origin at the feet; the figure faces +z.
import * as THREE from 'three';
import React, {useMemo, useLayoutEffect, useState, useRef} from 'react';
import {AbsoluteFill, continueRender, delayRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import {EffectComposer, N8AO, Vignette, Bloom} from '@react-three/postprocessing';
import {drawFace, drawGarment, drawInk, INK_BRIDGE, CW, CH} from './InkCast';
import {EnvLight, RBox} from './materials4';
import {Knee} from './ShortEngine';

const INK = '#0B0A0A';
const LIMB = '#2A1A12'; // Ricks-style near-black brown limbs (21 Nov 2026)
const LEG_R = 0.024, ARM_R = 0.02;
const MM = 0.001;
const rad = (d) => (d * Math.PI) / 180;

// ---------- geometry helpers ----------
const superEllipsoid = (rx, ry, rz, e = 2.8, ws = 48, hs = 36, part = null) => {
  const g = part ? new THREE.SphereGeometry(1, ws, hs, ...part) : new THREE.SphereGeometry(1, ws, hs);
  const p = g.attributes.position;
  const f = (t) => Math.sign(t) * Math.pow(Math.abs(t), 2 / e);
  for (let i = 0; i < p.count; i++) p.setXYZ(i, f(p.getX(i)) * rx, f(p.getY(i)) * ry, f(p.getZ(i)) * rz);
  g.computeVertexNormals();
  return g;
};
// inverted hull: the same surface pushed out along its normals, drawn back-faces only in ink
const hullOf = (geo, t) => {
  const g = geo.clone();
  const p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * t, p.getY(i) + n.getY(i) * t, p.getZ(i) + n.getZ(i) * t);
  return g;
};
const INK_MAT = new THREE.MeshBasicMaterial({color: INK, side: THREE.BackSide});
const OUTLINE = 3.0;
const Inked = ({geo, mat, t = 0.008, position, rotation, scale, cast = true}) => {
  // Ricks look: a heavy, even ink outline on every shape (about 2.3x the old weight)
  const hull = useMemo(() => hullOf(geo, t * OUTLINE), [geo, t]);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={geo} material={mat} castShadow={cast} receiveShadow />
      <mesh geometry={hull} material={INK_MAT} />
    </group>
  );
};
const canvasTexture = (w, h, draw) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
// skin: near-white, soft shading only (Ricks heads read flat white with a faint shade)
const skinMat = (color = '#FFFFFF') => new THREE.MeshStandardMaterial({color, roughness: 0.85, emissive: color, emissiveIntensity: 0.06});
const clothMat = (map, color = '#FFFFFF') => new THREE.MeshStandardMaterial({map, color, roughness: 0.9, emissive: '#FFFFFF', emissiveMap: map, emissiveIntensity: 0.12});

// ---------- head with the projected face ----------
const Head3D = ({S, P}) => {
  const H = S.head;
  const rx = 290 * H.w * MM, ry = 255 * H.h * MM, rz = rx * 0.78;
  // hair is painted INTO the head's own texture (the sphere UVs: u = longitude, v = latitude), round the back and
  // down the sides as sideburns, with a soft wavy lower edge. v1 (separate mesh) read as a blindfold; v2 (vertex
  // colours) stair-stepped and went grey.
  // Ricks heads are near-perfect circles: the squareness is capped low for everyone
  const geo = useMemo(() => superEllipsoid(rx, ry, rz, Math.min(H.n || 2.8, 2.15), 96, 72), []);
  const skinMap = useMemo(
    () =>
      canvasTexture(2048, 1024, (c, w, h) => {
        c.fillStyle = S.skin || '#FFFFFF';
        c.fillRect(0, 0, w, h);
        if (!S.hair) return;
        const e = H.n || 2.8;
        const sm = (a, b, v) => {
          const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
          return t * t * (3 - 2 * t);
        };
        // for each column: the angle from the back of the head, then the lowest hair point in head units
        c.beginPath();
        c.moveTo(0, 0);
        for (let px = 0; px <= w; px += 4) {
          const phi = (px / w) * Math.PI * 2;
          const x = -Math.cos(phi), z = Math.sin(phi);
          const a = Math.abs(Math.atan2(x, -z));
          let low;
          // a clean nape line at the back rising to the temples, plus a rounded sideburn tab in front of each ear
          // the face: a hairline when bare-headed: a soft spiky fringe edge and a swoop that dips over one temple (Ricks)
          if (a > 1.98) low = S.hair.top ? (S.hair.line ?? 0.5) - 0.035 * Math.abs(Math.sin(phi * 13)) - 0.16 * Math.exp(-Math.pow((phi - Math.PI * 0.5 - 0.42) / 0.28, 2)) : 1.2;
          else low = -0.35 + 0.65 * sm(1.2, 1.8, a) - 0.55 * Math.exp(-Math.pow((a - 1.72) / 0.1, 2));
          // bare-headed: full hair round the back and over the sides down to the ears, then up to the front hairline
          if (S.hair.top && a <= 1.98) low = -0.32 + 0.3 * sm(1.0, 1.75, a) + ((S.hair.line ?? 0.5) + 0.02) * sm(1.75, 1.98, a);
          // head-space height -> latitude: y = f(cos theta) with f(t) = sign(t)|t|^(2/e)
          const ct = Math.sign(low) * Math.pow(Math.min(1, Math.abs(low)), e / 2);
          const theta = Math.acos(Math.max(-1, Math.min(1, ct)));
          c.lineTo(px, (theta / Math.PI) * h);
        }
        c.lineTo(w, 0);
        c.closePath();
        c.fillStyle = S.hair.color;
        c.fill();
        // a thick ink edge along the hairline, like a drawn shape
        c.strokeStyle = '#0B0A0A';
        c.lineWidth = 14;
        c.lineJoin = 'round';
        c.stroke();
        if (S.hair.fringe) {
          // a fringe across the forehead, under the cap: front columns (u ~ 0.25) down to just above the brows
          c.beginPath();
          c.moveTo(w * 0.1, 0);
          for (let k = 0; k <= 16; k++) c.lineTo(w * (0.1 + (k / 16) * 0.3), h * (k % 2 ? 0.33 : 0.27));
          c.lineTo(w * 0.4, 0);
          c.closePath();
          c.fill();
        }
        // a few darker strands, inside the hair only
        c.save();
        c.clip();
        // flat hair with a few lighter drawn strands (no dark noise)
        c.strokeStyle = 'rgba(255,255,255,0.16)';
        c.lineWidth = 6;
        for (let k = 0; k < 40; k++) {
          const px = (k / 40) * w;
          c.beginPath();
          c.moveTo(px, h * 0.12);
          c.quadraticCurveTo(px + 30, h * 0.2, px + 10, h * 0.3);
          c.stroke();
        }
        c.restore();
      }),
    [],
  );
  // face decal: the head's front drawn at 1 px = 1 mm on a square canvas spanning 2.5 rx
  const span = rx * 2.5;
  const face = useMemo(
    () =>
      canvasTexture(1024, 1024, (c) => {
        const k = 1024 / (span / MM);
        c.save();
        c.scale(k, k);
        const F = S.face || {};
        const small = {...S, head: {...S.head, face: (S.head.face || 1) * 1.0, n: Math.min(S.head.n || 2.8, 2.15)},
          face: {...F, eyes: F.eyes === 'big' || F.eyes === 'ring' ? 'oval' : F.eyes, eyeSize: Math.min(F.eyeSize || 1, 0.95)}};
        drawFace(c, small, {...P, facing: 0}, span / MM / 2, span / MM / 2);
        c.restore();
      }),
    [JSON.stringify(P.expr), S],
  );
  const decal = useMemo(() => {
    const g = hullOf(geo, 0.0015);
    const p = g.attributes.position;
    const uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) {
      const front = p.getZ(i) > rz * 0.05;
      uv[i * 2] = front ? 0.5 + p.getX(i) / span : -1;
      uv[i * 2 + 1] = front ? 0.5 + p.getY(i) / span : -1;
    }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    return g;
  }, [geo]);
  const faceMat = useMemo(() => {
    face.wrapS = face.wrapT = THREE.ClampToEdgeWrapping;
    return new THREE.MeshStandardMaterial({map: face, transparent: true, alphaTest: 0.05, roughness: 0.9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, toneMapped: false});
  }, [face]);
  const skin = useMemo(() => new THREE.MeshStandardMaterial({map: skinMap, roughness: 0.85, emissive: '#FFFFFF', emissiveMap: skinMap, emissiveIntensity: 0.05}), []);
  const hairMat = useMemo(() => new THREE.MeshStandardMaterial({color: S.hair?.color || '#3A2A1E', roughness: 0.8}), []);
  const hairGeo = useMemo(() => superEllipsoid(rx * 0.1, ry * 0.36, rz * 0.34, 2.2, 24, 18), []);
  const backHair = useMemo(() => superEllipsoid(rx * 1.03, ry * 1.02, rz * 1.03, Math.min(H.n || 2.8, 2.15), 40, 14, [Math.PI - 0.35, Math.PI + 0.7, 0.9, 0.78]), []);
  return (
    <group>
      <Inked geo={geo} mat={skin} t={0.011} />
      <mesh geometry={decal} material={faceMat} renderOrder={2} />
      {S.hat && <Hat3D hat={S.hat} rx={rx} ry={ry} rz={rz} down={P.goggles === 'down'} />}
    </group>
  );
};

// ---------- hats ----------
const hatMat = (color, gloss = 0.6) => new THREE.MeshPhysicalMaterial({color, roughness: 0.35, clearcoat: gloss, emissive: color, emissiveIntensity: 0.08});
const HardHat = ({hat, rx, ry, rz, down = false}) => {
  const M = useMemo(() => hatMat(hat.color), []);
  const dome = useMemo(() => {
    const g = new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2);
    g.scale(rx * 0.96, ry * 0.72, rz * 1.04);
    return g;
  }, []);
  const brim = useMemo(() => {
    const g = new THREE.CylinderGeometry(1, 1, 1, 48);
    g.scale(rx * 1.08, ry * 0.08, rz * 1.2);
    return g;
  }, []);
  const ridge = useMemo(() => {
    const g = new THREE.TorusGeometry(1, 0.06, 10, 40, Math.PI);
    g.rotateY(Math.PI / 2);
    g.scale(1, ry * 0.72 * 1.04, rz * 1.06);
    return g;
  }, []);
  // welding goggles pushed up on the front of the helmet, on a strap round the dome
  const strap = useMemo(() => {
    const g = new THREE.TorusGeometry(1, 0.035, 8, 64);
    g.rotateX(Math.PI / 2);
    g.scale(rx * 0.93, 1, rz * 1.01);
    return g;
  }, []);
  return (
    <group position={[0, ry * 0.62, 0]}>
      <Inked geo={dome} mat={M} t={0.01} />
      <Inked geo={brim} mat={M} t={0.008} position={[0, ry * 0.02, rz * 0.05]} />
      <mesh geometry={ridge} material={M} castShadow />
      {hat.sticker && (
        <mesh position={[rx * 0.38, ry * 0.36, rz * 0.86]} rotation={[-0.45, 0.4, 0]}>
          <boxGeometry args={[rx * 0.24, ry * 0.15, 0.006]} />
          <meshStandardMaterial color={hat.sticker} roughness={0.5} />
        </mesh>
      )}
      {hat.goggles && (
        <group>
          <mesh geometry={strap} position={[0, ry * 0.22, 0]}>
            <meshStandardMaterial color="#2A2420" roughness={0.7} />
          </mesh>
          {[-1, 1].map((sd) => (
            <group key={sd} position={down ? [sd * rx * 0.3, -ry * 0.64, rz * 0.98] : [sd * rx * 0.3, ry * 0.26, rz * 0.94]} rotation={down ? [0, sd * 0.25, 0] : [-0.35, sd * 0.3, 0]}>
              <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                <cylinderGeometry args={[rx * 0.16, rx * 0.17, 0.035, 28]} />
                <meshStandardMaterial color="#5A5048" metalness={0.4} roughness={0.5} />
              </mesh>
              <mesh position={[0, 0, 0.019]}>
                <circleGeometry args={[rx * 0.11, 28]} />
                <meshPhysicalMaterial color="#1E3A30" roughness={0.05} clearcoat={1} />
              </mesh>
            </group>
          ))}
        </group>
      )}
    </group>
  );
};
// police / railway peaked cap: a band, a crown wider than the band, a black glossy peak, a badge
const PeakedCap = ({hat, rx, ry, rz}) => {
  const M = useMemo(() => hatMat(hat.color, 0.2), []);
  const B = useMemo(() => hatMat(hat.band || '#121418', 0.2), []);
  const peakM = useMemo(() => new THREE.MeshStandardMaterial({color: '#121418', roughness: 0.55, metalness: 0.1}), []);
  const band = useMemo(() => {
    const g = new THREE.CylinderGeometry(1, 1, 1, 48);
    g.scale(rx * 0.9, ry * 0.2, rz * 1.0);
    return g;
  }, []);
  const crown = useMemo(() => {
    const g = new THREE.CylinderGeometry(1.18, 0.98, 1, 48);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0.49) p.setY(i, 0.5 + 0.12 * (1 - (p.getX(i) ** 2 + p.getZ(i) ** 2) / 1.4));
    g.computeVertexNormals();
    g.scale(rx * 0.92, ry * 0.34, rz * 1.02);
    return g;
  }, []);
  const peak = useMemo(() => {
    const g = new THREE.CylinderGeometry(1, 1, 1, 40, 1, false, -Math.PI * 0.42, Math.PI * 0.84);
    g.scale(rx * 0.86, 0.022, rz * 1.38);
    return g;
  }, []);
  return (
    <group position={[0, ry * 0.8, 0]} rotation={[-0.08, 0, 0]}>
      <Inked geo={band} mat={B} t={0.007} />
      <Inked geo={crown} mat={M} t={0.009} position={[0, ry * 0.27, -rz * 0.04]} />
      <group position={[0, -ry * 0.06, rz * 0.04]} rotation={[0.1, 0, 0]}>
        <Inked geo={peak} mat={peakM} t={0.006} />
      </group>
      <mesh position={[0, ry * 0.3, rz * 1.12]} rotation={[Math.PI / 2 - 0.12, 0, 0]}>
        <cylinderGeometry args={[rx * 0.1, rx * 0.1, 0.014, 6]} />
        <meshStandardMaterial color={hat.badge || '#D9DEE4'} metalness={0.8} roughness={0.3} />
      </mesh>
    </group>
  );
};
// knitted beanie: a ribbed dome, a turned-up cuff, a pom-pom
const ribTex = (color) =>
  canvasTexture(512, 256, (c, w, h) => {
    c.fillStyle = color;
    c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 12) {
      c.fillStyle = 'rgba(0,0,0,0.16)';
      c.fillRect(x, 0, 4, h);
      c.fillStyle = 'rgba(255,255,255,0.08)';
      c.fillRect(x + 6, 0, 3, h);
    }
  });
const Beanie = ({hat, rx, ry, rz}) => {
  const M = useMemo(() => {
    const t = ribTex(hat.color);
    t.wrapS = THREE.RepeatWrapping;
    t.repeat.set(3, 1);
    return new THREE.MeshStandardMaterial({map: t, roughness: 0.95, emissive: hat.color, emissiveIntensity: 0.06});
  }, []);
  const pomM = useMemo(() => new THREE.MeshStandardMaterial({color: hat.pom || '#F4F1E8', roughness: 1}), []);
  const dome = useMemo(() => superEllipsoid(rx * 0.99, ry * 0.95, rz * 1.03, 2.4, 48, 24, [0, Math.PI * 2, 0, Math.PI / 2]), []);
  const cuff = useMemo(() => {
    const g = new THREE.CylinderGeometry(1, 1.02, 1, 48, 1, true);
    g.scale(rx * 1.03, ry * 0.28, rz * 1.07);
    return g;
  }, []);
  const pom = useMemo(() => lumpyBall(rx * 0.2), []);
  return (
    <group position={[0, ry * 0.42, 0]}>
      <Inked geo={dome} mat={M} t={0.009} />
      <Inked geo={cuff} mat={M} t={0.008} position={[0, ry * 0.1, 0]} />
      <Inked geo={pom} mat={pomM} t={0.007} position={[0, ry * 0.98, 0]} />
    </group>
  );
};
const lumpyBall = (r) => {
  const g = new THREE.SphereGeometry(r, 24, 18);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const n = 1 + 0.08 * Math.sin(p.getX(i) * 300 + p.getY(i) * 200) * Math.sin(p.getZ(i) * 260);
    p.setXYZ(i, p.getX(i) * n, p.getY(i) * n, p.getZ(i) * n);
  }
  g.computeVertexNormals();
  return g;
};
// a hat crown on a brim: profile (array of [radius, y] from brim up) turned on a lathe, brim as a flat ring
const latheGeo = (pts, segs = 48) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), segs);
const Bowler = ({hat, rx, ry, rz}) => {
  const M = useMemo(() => new THREE.MeshStandardMaterial({color: hat.color || '#1E1C1C', roughness: 0.82, emissive: hat.color || '#1E1C1C', emissiveIntensity: 0.06}), []);
  const B = useMemo(() => hatMat(hat.band || '#0E0E10', 0.2), []);
  const crown = useMemo(() => {
    const k = hat.kind === 'homburg' ? 1 : 0;
    const pts = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const r = k ? 1 - 0.12 * t * t : Math.cos(t * Math.PI * 0.5) ** 0.7;
      const y = k ? t * 0.95 - (t > 0.85 ? 0 : 0) : Math.sin(t * Math.PI * 0.5) * 0.95;
      pts.push([Math.max(0.001, r), y]);
    }
    const g = latheGeo(pts);
    if (k) {
      // the homburg's centre dent along the top
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) if (p.getY(i) > 0.8) p.setY(i, p.getY(i) - 0.07 * Math.exp(-(p.getX(i) ** 2) / 0.12) * Math.min(1, (p.getY(i) - 0.8) / 0.15));
      g.computeVertexNormals();
    }
    g.scale(rx * 0.86, ry * 0.62, rz * 0.98);
    return g;
  }, []);
  const brim = useMemo(() => {
    const curl = hat.kind === 'homburg' ? 0.12 : 0.2;
    const g = latheGeo([[0.8, 0.0], [1.12, 0.01], [1.3, curl], [1.31, curl + 0.03]], 48);
    g.scale(rx * 0.86, ry * 0.3, rz * 0.98);
    return g;
  }, []);
  const band = useMemo(() => {
    const g = new THREE.CylinderGeometry(1.01, 1.03, 1, 48, 1, true);
    g.scale(rx * 0.86, ry * 0.12, rz * 0.98);
    return g;
  }, []);
  return (
    <group position={[0, ry * 0.68, 0]} rotation={[-0.06, 0, 0]}>
      <Inked geo={crown} mat={M} t={0.009} />
      <Shine rx={rx} ry={ry} rz={rz} y={0.42} />
      <Inked geo={brim} mat={M} t={0.007} />
      <mesh geometry={band} material={B} position={[0, ry * 0.07, 0]} />
    </group>
  );
};
const TopHat = ({hat, rx, ry, rz}) => {
  const M = useMemo(() => hatMat(hat.color || '#141416', 0.7), []);
  const B = useMemo(() => hatMat(hat.band || '#2A2224', 0.2), []);
  const crown = useMemo(() => {
    const g = latheGeo([[0.001, 1.6], [0.98, 1.6], [1.02, 1.55], [0.94, 0.8], [0.92, 0.0]]);
    g.scale(rx * 0.84, ry * 0.66, rz * 0.96);
    return g;
  }, []);
  const brim = useMemo(() => {
    const g = latheGeo([[0.85, 0.0], [1.2, 0.02], [1.34, 0.14], [1.35, 0.17]]);
    g.scale(rx * 0.84, ry * 0.3, rz * 0.96);
    return g;
  }, []);
  return (
    <group position={[0, ry * 0.7, 0]} rotation={[-0.05, 0, 0]}>
      <Inked geo={crown} mat={M} t={0.009} />
      <Shine rx={rx} ry={ry} rz={rz} y={0.62} />
      <Inked geo={brim} mat={M} t={0.007} />
      <mesh position={[0, ry * 0.12, 0]} material={B} scale={[rx * 0.79, ry * 0.15, rz * 0.9]}>
        <cylinderGeometry args={[1, 1, 1, 48, 1, true]} />
      </mesh>
    </group>
  );
};
const stripeTex = (color, lines = 14, ribs = false) => {
  const t = canvasTexture(512, 256, (c, w, h) => {
    const base = new THREE.Color(color), light = base.clone().lerp(new THREE.Color('#FFFFFF'), 0.55);
    for (let k = 0; k < lines * 2; k++) {
      c.fillStyle = '#' + (k % 2 ? light : base).getHexString();
      c.fillRect((k * w) / (lines * 2), 0, w / (lines * 2) + 1, h);
    }
    c.strokeStyle = 'rgba(10,10,10,0.55)';
    c.lineWidth = ribs ? 5 : 3;
    for (let k = 0; k <= lines * 2; k++) {
      c.beginPath();
      c.moveTo((k * w) / (lines * 2), 0);
      c.lineTo((k * w) / (lines * 2), h);
      c.stroke();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};
// a white shine streak on a hard hat crown (Ricks bowlers have one): flat, no real reflection
const Shine = ({rx, ry, rz, y = 0.42}) => (
  <mesh position={[-rx * 0.38, ry * y, rz * 0.74]} rotation={[-0.35, -0.45, 0.5]} scale={[rx * 0.2, ry * 0.05, 0.003]}>
    <sphereGeometry args={[1, 16, 8]} />
    <meshBasicMaterial color="#FFFFFF" transparent opacity={0.85} />
  </mesh>
);
const FlatCap = ({hat, rx, ry, rz}) => {
  const M = useMemo(() => {
    const t = canvasTexture(256, 256, (c, w, h) => {
      c.fillStyle = hat.color;
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 1600; i++) {
        c.fillStyle = Math.random() > 0.5 ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.08)';
        c.fillRect(Math.random() * w, Math.random() * h, 2, 2);
      }
      c.strokeStyle = 'rgba(0,0,0,0.18)';
      c.lineWidth = 3;
      for (let x = 0; x < w; x += 16) {
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x + 30, h);
        c.stroke();
      }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    // Ricks: bold stripes on the soft cap
    return new THREE.MeshStandardMaterial({map: stripeTex(hat.color, 12), roughness: 0.95});
  }, []);
  const top = useMemo(() => {
    const g = superEllipsoid(rx * 1.04, ry * 0.36, rz * 1.12, 2.6, 40, 20, [0, Math.PI * 2, 0, Math.PI / 2]);
    return g;
  }, []);
  const peak = useMemo(() => {
    const g = new THREE.CylinderGeometry(1, 1, 1, 40, 1, false, -Math.PI * 0.4, Math.PI * 0.8);
    g.scale(rx * 0.8, 0.02, rz * 1.3);
    return g;
  }, []);
  return (
    <group position={[0, ry * 0.74, 0]} rotation={[0.06, 0, 0]}>
      <Inked geo={top} mat={M} t={0.008} position={[0, 0, rz * 0.06]} />
      <group position={[0, ry * 0.02, rz * 0.1]} rotation={[0.08, 0, 0]}>
        <Inked geo={peak} mat={M} t={0.006} />
      </group>
      <mesh position={[0, ry * 0.36, rz * 0.12]}>
        <sphereGeometry args={[rx * 0.06, 12, 10]} />
        <meshStandardMaterial color={hat.color} roughness={0.9} />
      </mesh>
    </group>
  );
};
const Beret = ({hat, rx, ry, rz}) => {
  const M = useMemo(() => new THREE.MeshStandardMaterial({map: stripeTex(hat.color, 18, true), roughness: 1}), []);
  const disc = useMemo(() => {
    const g = superEllipsoid(rx * 1.18, ry * 0.26, rz * 1.15, 2.2, 40, 20);
    return g;
  }, []);
  return (
    <group position={[rx * 0.12, ry * 0.86, -rz * 0.02]} rotation={[0.05, 0, -0.18]}>
      <Inked geo={disc} mat={M} t={0.008} />
      <mesh position={[0, ry * 0.26, 0]}>
        <cylinderGeometry args={[rx * 0.03, rx * 0.04, ry * 0.12, 10]} />
        <meshStandardMaterial color={hat.color} roughness={1} />
      </mesh>
    </group>
  );
};
// a wide-brimmed 1910s lady's hat: a low crown, a broad brim, a band and a flower
const WideHat = ({hat, rx, ry, rz}) => {
  const M = useMemo(() => new THREE.MeshStandardMaterial({color: hat.color, roughness: 0.85, emissive: hat.color, emissiveIntensity: 0.06}), []);
  const crown = useMemo(() => {
    const g = latheGeo([[0.001, 0.6], [0.72, 0.6], [0.8, 0.52], [0.84, 0.0]]);
    g.scale(rx * 0.86, ry * 0.62, rz * 0.98);
    return g;
  }, []);
  const brim = useMemo(() => {
    const g = latheGeo([[0.8, 0.0], [1.7, 0.03], [1.9, 0.1], [1.92, 0.13]]);
    g.scale(rx * 0.86, ry * 0.4, rz * 0.98);
    return g;
  }, []);
  return (
    <group position={[0, ry * 0.7, -rz * 0.04]} rotation={[-0.1, 0, 0.08]}>
      <Inked geo={crown} mat={M} t={0.008} />
      <Inked geo={brim} mat={M} t={0.007} />
      <mesh position={[0, ry * 0.08, 0]} scale={[rx * 0.74, ry * 0.1, rz * 0.85]}>
        <cylinderGeometry args={[1, 1, 1, 40, 1, true]} />
        <meshStandardMaterial color={hat.band || '#2A2A2A'} roughness={0.7} side={THREE.DoubleSide} />
      </mesh>
      {hat.flower && (
        <mesh position={[rx * 0.62, ry * 0.18, rz * 0.3]}>
          <sphereGeometry args={[rx * 0.16, 14, 12]} />
          <meshStandardMaterial color={hat.flower} roughness={0.8} />
        </mesh>
      )}
    </group>
  );
};
const HATS = {wide: WideHat, hardhat: HardHat, peaked: PeakedCap, beanie: Beanie, bowler: Bowler, homburg: Bowler, tophat: TopHat, flatcap: FlatCap, beret: Beret};
const Hat3D = ({hat, rx, ry, rz, down = false}) => {
  const H = HATS[hat.kind];
  return H ? <H hat={hat} rx={rx} ry={ry} rz={rz} down={down} /> : null;
};

// ---------- torso with the painted garment (front panel from the approved drawing, plain back) ----------
const Torso3D = ({S}) => {
  const G = S.outfit;
  const tw = 380 * (S.body.w || 1) * MM, th = 440 * (S.body.h || 1) * MM;
  const rx = tw * 0.5, ry = th * 0.5, rz = tw * 0.36;
  const geo = useMemo(() => {
    const g = superEllipsoid(rx, ry, rz, 3.0, 48, 36);
    // narrower shoulders, a belly in front and low
    const p = g.attributes.position;
    const belly = (G.belly || 0) * MM;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const t = Math.min(1, Math.max(0, (y + ry) / (2 * ry))); // 0 bottom .. 1 top (clamped: pow of a tiny negative is NaN)
      const sh = 1 - 0.22 * Math.pow(t, 2.2);
      const b = z > 0 ? belly * 2.2 * Math.exp(-Math.pow((t - 0.35) / 0.3, 2)) * (z / rz) : 0;
      p.setXYZ(i, x * sh, y, z * sh + b);
    }
    g.computeVertexNormals();
    // atlas UVs: front half (z >= 0) planar into the left half, back into the right half
    const uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) {
      const u = 0.5 + p.getX(i) / (rx * 2.4), v = 0.5 + p.getY(i) / (ry * 2.2);
      const back = p.getZ(i) < 0;
      uv[i * 2] = back ? 0.5 + (1 - u) * 0.5 : u * 0.5;
      uv[i * 2 + 1] = v;
    }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    return g;
  }, []);
  const map = useMemo(
    () =>
      canvasTexture(2048, 1024, (c) => {
        // the front: the approved garment drawing, scaled so the torso fills the panel
        const wpx = tw / MM, hpx = th / MM;
        const kx = 1024 / (wpx * 1.2), ky = 1024 / (hpx * 1.1);
        c.fillStyle = G.base;
        c.fillRect(0, 0, 2048, 1024);
        c.save();
        c.scale(kx, ky);
        const cx = (wpx * 1.2) / 2, y0 = hpx * 0.05;
        drawGarment(c, S, cx, y0, wpx, hpx);
        c.restore();
        // Ricks-style drawn details on the front panel (x 0..1024): stitched seams beside the buttons, a stitched
        // pocket, and a darker trouser band under a belt line (all as flat ink drawing)
        c.save();
        c.strokeStyle = 'rgba(10,10,10,0.55)';
        c.lineWidth = 5;
        c.setLineDash([16, 12]);
        [512 - 70, 512 + 70].forEach((x) => {
          c.beginPath();
          c.moveTo(x, 120);
          c.lineTo(x, 760);
          c.stroke();
        });
        if (!G.bib) {
          c.strokeRect(250, 420, 120, 110);
          c.setLineDash([]);
          c.lineWidth = 7;
          c.strokeStyle = '#0B0A0A';
          c.beginPath();
          c.moveTo(244, 420);
          c.lineTo(376, 420);
          c.stroke();
        }
        c.restore();
        
        // the back: the shirt, the vest across the whole back with its reflective bands
        c.save();
        c.translate(1024, 0);
        c.fillStyle = G.base;
        c.fillRect(0, 0, 1024, 1024);
        if (G.pattern === 'stripes') {
          c.fillStyle = G.patternColor || 'rgba(255,255,255,0.7)';
          for (let x = 0; x < 1024; x += 34 * kx) c.fillRect(x, 0, 12 * kx, 1024);
        }
        if (G.pattern === 'check') {
          c.strokeStyle = G.patternColor || 'rgba(0,0,0,0.3)';
          c.lineWidth = 9 * kx;
          for (let x = 0; x < 1024; x += 46 * kx) {
            c.beginPath();
            c.moveTo(x, 0);
            c.lineTo(x, 1024);
            c.stroke();
          }
          for (let y = 0; y < 1024; y += 46 * ky) {
            c.beginPath();
            c.moveTo(0, y);
            c.lineTo(1024, y);
            c.stroke();
          }
        }
        const backText = (txt, col, y) => {
          c.fillStyle = col;
          // sized to fit the visible middle of the back (the panel's outer thirds wrap round the sides)
          let fs = 120;
          c.font = `900 ${fs}px Arial`;
          const tw0 = c.measureText(txt).width;
          if (tw0 > 520) fs = Math.floor((fs * 520) / tw0);
          c.font = `900 ${fs}px Arial`;
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText(txt, 512, y);
        };
        if (G.vest) {
          c.fillStyle = G.vest.color;
          c.fillRect(0, 0, 1024, 1024);
          [0.53, 0.77].forEach((v) => {
            c.fillStyle = '#C9CED6';
            c.fillRect(0, v * 1024, 1024, 22 * ky);
            c.fillStyle = 'rgba(255,255,255,0.6)';
            c.fillRect(0, v * 1024 + 2, 1024, 7 * ky);
          });
          if (G.vest.text) backText(G.vest.text, '#1E2A44', 300);
        }
        if (G.jacket) {
          const J = G.jacket;
          c.fillStyle = J.color;
          c.fillRect(0, 0, 1024, 1024);
          // a centre back seam and a yoke
          c.strokeStyle = 'rgba(0,0,0,0.25)';
          c.lineWidth = 5;
          c.beginPath();
          c.moveTo(512, 260);
          c.lineTo(512, 1024);
          c.moveTo(0, 240);
          c.quadraticCurveTo(512, 290, 1024, 240);
          c.stroke();
          if (J.band) {
            c.fillStyle = J.band;
            c.fillRect(0, 560, 1024, 70 * ky);
            c.fillStyle = '#C9CED6';
            c.fillRect(0, 560 + 22 * ky, 1024, 18 * ky);
          }
          if (J.patch) backText(J.patch, J.band || '#F4F1E8', 400);
          if (J.piping) {
            c.fillStyle = J.piping;
            c.fillRect(0, 900, 1024, 8 * ky);
          }
          if (J.belt) {
            c.fillStyle = '#121418';
            c.fillRect(0, 930, 1024, 60 * ky);
          }
        }
        if (G.bib) {
          // overall straps crossing over the shirt, the seat of the overalls below
          c.strokeStyle = G.bib.color;
          c.lineWidth = 70 * kx;
          c.beginPath();
          c.moveTo(250, 0);
          c.lineTo(640, 760);
          c.moveTo(774, 0);
          c.lineTo(384, 760);
          c.stroke();
          c.fillStyle = G.bib.color;
          c.fillRect(0, 740, 1024, 284);
          c.fillStyle = '#C9A24A';
          [[440, 740], [584, 740]].forEach(([x, y]) => c.fillRect(x - 14, y - 14, 28, 28));
          c.strokeStyle = 'rgba(240,220,170,0.6)';
          c.lineWidth = 4;
          c.setLineDash([12, 10]);
          c.beginPath();
          c.moveTo(0, 760);
          c.lineTo(1024, 760);
          c.stroke();
          c.setLineDash([]);
        }
        if (G.apron) {
          // the leather apron's neck and waist straps across the back of the shirt
          c.strokeStyle = G.apron;
          c.lineWidth = 34 * kx;
          c.beginPath();
          c.moveTo(220, 0);
          c.lineTo(320, 300);
          c.moveTo(804, 0);
          c.lineTo(704, 300);
          c.moveTo(0, 620);
          c.lineTo(1024, 620);
          c.stroke();
        }
        c.restore();
        // trouser band and belt across front and back (drawn last so the back panel keeps it)
        const trouser = G.trousers || '#3A2C26';
        c.fillStyle = trouser;
        c.fillRect(0, 790, 2048, 234);
        c.fillStyle = '#0B0A0A';
        c.fillRect(0, 782, 2048, 12);
        c.fillStyle = '#C9A24A';
        c.fillRect(470, 778, 84, 22);
      }),
    [],
  );
  const mat = useMemo(() => clothMat(map), [map]);
  return <Inked geo={geo} mat={mat} t={0.008} />;
};

// ---------- limbs, hands, shoes ----------
const Tube = ({pts, r = 0.013, color = INK}) => {
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 24, r, 10, false), [JSON.stringify(pts)]);
  return (
    <mesh geometry={geo} castShadow>
      <meshStandardMaterial color={color} roughness={0.7} />
    </mesh>
  );
};
const Ball = ({p, r, color = INK}) => (
  <mesh position={p} castShadow>
    <sphereGeometry args={[r, 20, 16]} />
    <meshStandardMaterial color={color} roughness={0.6} />
  </mesh>
);

// ---------- props as 3D objects ----------
// the fake contract: a work order to remove the bridge for a new cycle path (made-up text, no real organisation)
const planPaper = () =>
  canvasTexture(512, 704, (c, w, h) => {
    c.fillStyle = '#F6F2E6';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#1A1A1A';
    c.font = 'bold 34px Arial';
    c.textAlign = 'center';
    c.fillText('SMLOUVA O DÍLO', w / 2, 56);
    c.font = '22px Arial';
    c.fillText('Demontáž mostu  •  km 14,2', w / 2, 92);
    c.fillText('Nová cyklostezka', w / 2, 122);
    // the plan: river, the bridge crossed out, the new cycle path in green with a bicycle
    c.fillStyle = '#E8EEE0';
    c.fillRect(40, 150, w - 80, 330);
    c.strokeStyle = '#6A9AC8';
    c.lineWidth = 22;
    c.beginPath();
    c.moveTo(w / 2 + 10, 150);
    c.bezierCurveTo(w / 2 - 40, 260, w / 2 + 50, 360, w / 2 - 10, 480);
    c.stroke();
    c.strokeStyle = '#5A4A3E';
    c.lineWidth = 12;
    c.beginPath();
    c.moveTo(60, 300);
    c.lineTo(w - 60, 300);
    c.stroke();
    c.strokeStyle = '#C8323A';
    c.lineWidth = 9;
    c.beginPath();
    c.moveTo(w / 2 - 50, 270);
    c.lineTo(w / 2 + 50, 330);
    c.moveTo(w / 2 + 50, 270);
    c.lineTo(w / 2 - 50, 330);
    c.stroke();
    c.strokeStyle = '#2F8A3C';
    c.lineWidth = 10;
    c.setLineDash([22, 14]);
    c.beginPath();
    c.moveTo(60, 420);
    c.quadraticCurveTo(w / 2, 360, w - 60, 420);
    c.stroke();
    c.setLineDash([]);
    // bicycle icon
    c.strokeStyle = '#2F8A3C';
    c.lineWidth = 7;
    [[200, 420], [300, 420]].forEach(([x, y]) => {
      c.beginPath();
      c.arc(x, y - 30, 28, 0, Math.PI * 2);
      c.stroke();
    });
    c.beginPath();
    c.moveTo(200, 390);
    c.lineTo(240, 350);
    c.lineTo(290, 350);
    c.lineTo(300, 390);
    c.moveTo(240, 350);
    c.lineTo(250, 390);
    c.lineTo(290, 350);
    c.stroke();
    // typed lines, a signature, the round red stamp
    c.fillStyle = 'rgba(40,40,48,0.55)';
    for (let k = 0; k < 4; k++) c.fillRect(50, 512 + k * 26, w - 100 - (k % 2) * 120, 8);
    c.strokeStyle = '#1F2A6A';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(60, 650);
    c.bezierCurveTo(90, 610, 120, 680, 150, 630);
    c.bezierCurveTo(170, 600, 190, 670, 230, 640);
    c.stroke();
    c.strokeStyle = '#C8323A';
    c.lineWidth = 7;
    c.beginPath();
    c.arc(390, 630, 50, 0, Math.PI * 2);
    c.stroke();
    c.beginPath();
    c.arc(390, 630, 38, 0, Math.PI * 2);
    c.stroke();
    c.fillStyle = '#C8323A';
    c.font = 'bold 18px Arial';
    c.fillText('SCHVÁLENO', 390, 637);
  });
const linesPaper = () =>
  canvasTexture(256, 352, (c, w, h) => {
    c.fillStyle = '#F6F2E6';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(40,40,48,0.6)';
    c.lineWidth = 6;
    for (let k = 0; k < 8; k++) {
      c.beginPath();
      c.moveTo(24, 50 + k * 30);
      c.lineTo(220 - (k % 3) * 40, 50 + k * 30);
      c.stroke();
    }
    c.strokeStyle = '#C8323A';
    c.lineWidth = 8;
    c.beginPath();
    c.arc(180, 300, 34, 0, 6.3);
    c.stroke();
  });
const PAPERS = {};
const paperMat = (kind) => PAPERS[kind] || (PAPERS[kind] = new THREE.MeshStandardMaterial({map: kind === 'plan' ? planPaper() : linesPaper(), roughness: 0.9}));
const CLIP = {};
const clipMats = () =>
  CLIP.board ||
  Object.assign(CLIP, {
    board: new THREE.MeshStandardMaterial({color: '#A87A48', roughness: 0.7}),
    clip: new THREE.MeshStandardMaterial({color: '#C9CED6', metalness: 0.8, roughness: 0.3}),
  }).board;
const Clipboard3D = ({paper = 'lines', size = 1}) => {
  clipMats();
  return (
    <group scale={size}>
      <RBox size={[0.14, 0.19, 0.012]} radius={0.006} material={CLIP.board} position={[0, 0, 0]} />
      <mesh position={[0, -0.008, 0.0065]} material={paperMat(paper)}>
        <planeGeometry args={[0.112, 0.152]} />
      </mesh>
      <RBox size={[0.06, 0.028, 0.02]} radius={0.006} material={CLIP.clip} position={[0, 0.09, 0.008]} />
    </group>
  );
};
const Torch3D = () => {
  // brass handle, an angled nozzle with a small blue flame, red and blue hoses hanging from the butt
  const brass = useMemo(() => new THREE.MeshStandardMaterial({color: '#B88A3A', metalness: 0.85, roughness: 0.3}), []);
  return (
    <group>
      <mesh position={[0, 0.01, 0]} castShadow material={brass}>
        <cylinderGeometry args={[0.014, 0.016, 0.13, 14]} />
      </mesh>
      <mesh position={[0.012, 0.1, 0]} rotation={[0, 0, -0.35]} castShadow material={brass}>
        <cylinderGeometry args={[0.005, 0.006, 0.09, 10]} />
      </mesh>
      <mesh position={[0.03, 0.165, 0]} rotation={[0, 0, -0.35]}>
        <coneGeometry args={[0.012, 0.06, 14]} />
        <meshBasicMaterial color={new THREE.Color(0.6, 1.4, 3.0)} toneMapped={false} transparent opacity={0.85} />
      </mesh>
      <Tube pts={[[-0.006, -0.06, 0], [-0.03, -0.18, 0.02], [-0.04, -0.4, 0.06]]} r={0.006} color="#C8323A" />
      <Tube pts={[[0.006, -0.06, 0], [-0.005, -0.2, 0.03], [-0.015, -0.42, 0.07]]} r={0.006} color="#2F64B5" />
    </group>
  );
};
const Phone3D = () => (
  <group>
    <RBox size={[0.05, 0.2, 0.04]} radius={0.018} material={new THREE.MeshStandardMaterial({color: '#3A3A40', roughness: 0.4})} position={[0, 0.06, 0]} />
  </group>
);
const Cash3D = () => (
  <group>
    {Array.from({length: 5}).map((_, k) => (
      <mesh key={k} position={[0, 0.07, 0.002 * k]} rotation={[0, 0, -0.4 + k * 0.2]} castShadow>
        <boxGeometry args={[0.07, 0.15, 0.002]} />
        <meshStandardMaterial color={k % 2 ? '#B9C89A' : '#CAD6AA'} roughness={0.8} />
      </mesh>
    ))}
  </group>
);
const Papers3D = () => (
  <mesh position={[0, 0.1, 0]}>
    <boxGeometry args={[0.15, 0.2, 0.004]} />
    <meshStandardMaterial color="#F6F2E6" roughness={0.9} />
  </mesh>
);
const RAILM = new THREE.MeshStandardMaterial({color: '#57524E', metalness: 0.75, roughness: 0.5});
const Rail3D = ({n = 1}) => (
  <group>
    {Array.from({length: n}).map((_, k) => (
      <mesh key={k} position={[0, 0.02 + k * 0.075, 0]} rotation={[Math.PI / 2, 0, k * 0.04]} material={RAILM} castShadow>
        <boxGeometry args={[0.1, 2.6, 0.07]} />
      </mesh>
    ))}
  </group>
);
const BREAD = new THREE.MeshStandardMaterial({color: '#E0B870', roughness: 0.85});
const Sandwich3D = () => (
  <group position={[0, 0.03, 0.02]} rotation={[0.3, 0, 0]}>
    <mesh position={[0, 0.02, 0]} material={BREAD}>
      <boxGeometry args={[0.1, 0.022, 0.08]} />
    </mesh>
    <mesh position={[0, 0.0, 0]}>
      <boxGeometry args={[0.104, 0.012, 0.084]} />
      <meshStandardMaterial color="#5E9A3A" roughness={0.8} />
    </mesh>
    <mesh position={[0, -0.018, 0]} material={BREAD}>
      <boxGeometry args={[0.1, 0.022, 0.08]} />
    </mesh>
  </group>
);
const WOOD = new THREE.MeshStandardMaterial({color: '#8A5A32', roughness: 0.7});
const BRASS = new THREE.MeshStandardMaterial({color: '#C9A24A', metalness: 0.85, roughness: 0.3});
const IRON = new THREE.MeshStandardMaterial({color: '#4A4A50', metalness: 0.8, roughness: 0.4});
const PaintBox3D = () => (
  <group position={[0, 0.02, 0.05]}>
    <RBox size={[0.34, 0.07, 0.24]} radius={0.01} material={WOOD} position={[0, 0, 0]} />
    <RBox size={[0.06, 0.03, 0.02]} radius={0.008} material={BRASS} position={[0, 0.035, 0.12]} />
    {[['#C8323A', -0.1], ['#2F64B5', -0.03], ['#E8C02A', 0.04], ['#3E8A4A', 0.11]].map(([c, x]) => (
      <mesh key={x} position={[x, 0.04, -0.06]}>
        <sphereGeometry args={[0.018, 10, 8]} />
        <meshStandardMaterial color={c} roughness={0.5} />
      </mesh>
    ))}
  </group>
);
const Wrench3D = () => (
  <group rotation={[0, 0, 0.2]}>
    <mesh material={IRON} position={[0, 0.1, 0]} castShadow>
      <boxGeometry args={[0.03, 0.26, 0.015]} />
    </mesh>
    <mesh material={IRON} position={[0, 0.24, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.035, 0.014, 8, 16, Math.PI * 1.5]} />
    </mesh>
  </group>
);
const Magnifier3D = () => (
  <group>
    <mesh material={WOOD} position={[0, 0.05, 0]}>
      <cylinderGeometry args={[0.012, 0.014, 0.12, 10]} />
    </mesh>
    <mesh material={BRASS} position={[0, 0.16, 0]}>
      <torusGeometry args={[0.05, 0.008, 8, 28]} />
    </mesh>
    <mesh position={[0, 0.16, 0]}>
      <circleGeometry args={[0.046, 28]} />
      <meshPhysicalMaterial color="#DDEEF4" transparent opacity={0.35} roughness={0.05} side={THREE.DoubleSide} />
    </mesh>
  </group>
);
const Cane3D = () => (
  <group position={[0, -0.32, 0.02]}>
    <mesh material={WOOD}>
      <cylinderGeometry args={[0.012, 0.012, 0.8, 8]} />
    </mesh>
    <mesh material={BRASS} position={[0, 0.41, 0]}>
      <sphereGeometry args={[0.022, 12, 10]} />
    </mesh>
  </group>
);
const Letter3D = () => (
  <mesh position={[0, 0.08, 0.01]} rotation={[0, 0, 0.1]}>
    <boxGeometry args={[0.13, 0.17, 0.003]} />
    <meshStandardMaterial color="#F2EAD8" roughness={0.9} />
  </mesh>
);
// an open newspaper held up to read: a made-up masthead, a big headline, a picture box, columns of print
const NEWS_TEX = {};
const Newspaper3D = () => {
  const t = useMemo(() => {
    if (!NEWS_TEX.t)
      NEWS_TEX.t = canvasTexture(256, 340, (c, w, h) => {
        c.fillStyle = '#EDE6D2';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#1A1714';
        c.font = 'bold 22px serif';
        c.textAlign = 'center';
        c.fillText('THE GAZETTE', w / 2, 30);
        c.fillRect(12, 38, w - 24, 2);
        c.font = 'bold 26px serif';
        c.fillText('MONA LISA', w / 2, 72);
        c.fillText('STOLEN!', w / 2, 100);
        c.fillStyle = '#6A6258';
        c.fillRect(70, 112, 116, 120);
        c.fillStyle = '#3A342C';
        c.beginPath();
        c.ellipse(128, 160, 22, 28, 0, 0, Math.PI * 2);
        c.fill();
        c.fillRect(96, 186, 64, 46);
        c.fillStyle = 'rgba(26,23,20,0.55)';
        for (let col = 0; col < 3; col++) for (let y = 246; y < h - 12; y += 7) c.fillRect(14 + col * 78, y, 70, 3);
      });
    return NEWS_TEX.t;
  }, []);
  return (
    <group position={[0, 0.12, 0.08]}>
      <mesh rotation={[0, -0.18, 0]} position={[-0.11, 0, 0]}>
        <planeGeometry args={[0.22, 0.3]} />
        <meshStandardMaterial map={t} roughness={0.95} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation={[0, 0.18, 0]} position={[0.11, 0, 0]}>
        <planeGeometry args={[0.22, 0.3]} />
        <meshStandardMaterial color="#E4DCC6" roughness={0.95} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};
// a modern smartphone held up to film: a thin black slab with a lit screen facing the holder and a camera dot facing out
const Smartphone3D = () => (
  <group position={[0, 0.09, 0.02]}>
    <RBox size={[0.075, 0.15, 0.01]} radius={0.008} material={new THREE.MeshStandardMaterial({color: '#141418', roughness: 0.3, metalness: 0.4})} position={[0, 0, 0]} />
    <mesh position={[0, 0, -0.0055]} rotation={[0, Math.PI, 0]}>
      <planeGeometry args={[0.066, 0.138]} />
      <meshBasicMaterial color={new THREE.Color(0.9, 1.0, 1.25)} toneMapped={false} />
    </mesh>
    <mesh position={[0.02, 0.055, 0.0055]}>
      <circleGeometry args={[0.007, 12]} />
      <meshBasicMaterial color="#2A3A4A" />
    </mesh>
  </group>
);
const PROPS = {smartphone: Smartphone3D, newspaper: Newspaper3D, paintbox: PaintBox3D, wrench: Wrench3D, magnifier: Magnifier3D, cane: Cane3D, letter: Letter3D, clipboard: Clipboard3D, torch: Torch3D, phone: Phone3D, cash: Cash3D, papers: Papers3D, rail: Rail3D, sandwich: Sandwich3D};

// a passer-by for the road: round head, red beanie, green jacket (an extra, not in the main cast)
export const WALKER = {
  head: {w: 0.98, h: 1.0, n: 2.4, face: 1.0},
  face: {eyes: 'ring', eyeSize: 0.9, brow: 'thin', mouth: 'smirk', blush: true},
  hair: {color: '#B8783A', sides: true},
  hat: {kind: 'beanie', color: '#C8323A', pom: '#F4F1E8'},
  outfit: {base: '#3E6A4A', jacket: {color: '#3E6A4A', shirt: '#E8E0C8', buttons: [0.42, 0.6]}},
  body: {w: 0.9, h: 1.0, leg: 1.05},
};

// ---------- placement helpers ----------
// the tip of a held prop (e.g. the torch flame) in the person's own space (metres, unrotated), for sparks and contact
export const propTip = (S, P, k = 'R', tip = [0.04, 0.19, 0]) => {
  const tw = 380 * (S.body.w || 1) * MM, th = 440 * (S.body.h || 1) * MM;
  const legLen = 500 * (S.body.leg || 1) * MM;
  const torsoTop = legLen + 0.03 + th * 0.92;
  const sd = k === 'R' ? 1 : -1;
  const a = P['arm' + k] || [12, 6];
  const u = 200 * (S.body.arm || 1) * MM, l = 185 * (S.body.arm || 1) * MM;
  const ex = sd * tw * 0.44 + sd * Math.sin(rad(a[0])) * u, ey = torsoTop - th * 0.16 - Math.cos(rad(a[0])) * u;
  const hx = ex + sd * Math.sin(rad(a[0] + a[1])) * l, hy = ey - Math.cos(rad(a[0] + a[1])) * l;
  const g = rad((P['prop' + k] || {}).ang || 0);
  return [hx + tip[0] * Math.cos(g) - tip[1] * Math.sin(g), hy + 0.07 + tip[0] * Math.sin(g) + tip[1] * Math.cos(g), 0.145 + (P['reach' + k] || 0) + tip[2]];
};
// the y rotation that turns a person at p to face the point c (both [x, y, z]), plus an extra turn
export const faceTo = (p, c, extra = 0) => Math.atan2(c[0] - p[0], c[2] - p[2]) + extra;

// Ricks look: flat colour with one hard shadow step (no soft 3D gradients). Two tones: shadow 74%, light 100%.
const TOON_RAMP = (() => {
  const d = new Uint8Array([188, 188, 255, 255]);
  const t = new THREE.DataTexture(d, 4, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.needsUpdate = true;
  return t;
})();
const TOONED = new WeakMap();
const toonOf = (m) => {
  if (!m || m.isMeshBasicMaterial || m.isMeshToonMaterial || m.isPointsMaterial) return m;
  if (TOONED.has(m)) return TOONED.get(m);
  const t = new THREE.MeshToonMaterial({
    color: m.color ? m.color.clone() : new THREE.Color('#FFFFFF'),
    map: m.map || null,
    gradientMap: TOON_RAMP,
    transparent: m.transparent,
    opacity: m.opacity,
    alphaTest: m.alphaTest,
    side: m.side,
    depthWrite: m.depthWrite,
    polygonOffset: m.polygonOffset,
    polygonOffsetFactor: m.polygonOffsetFactor,
    polygonOffsetUnits: m.polygonOffsetUnits,
  });
  // metal and glass keep a little of their look: brighten a touch instead of shining
  if (m.metalness > 0.5 && t.color) t.color.multiplyScalar(1.12);
  TOONED.set(m, t);
  return t;
};
const ToonPass = ({children}) => {
  const ref = useRef();
  useLayoutEffect(() => {
    ref.current &&
      ref.current.traverse((o) => {
        if (!o.isMesh) return;
        o.material = Array.isArray(o.material) ? o.material.map(toonOf) : toonOf(o.material);
      });
  });
  return <group ref={ref}>{children}</group>;
};
// walk phase from distance walked (metres) so the planted foot moves exactly with the ground: one cycle = stride / 0.6
export const walkPhase = (dist, spec) => {
  const legLen = 500 * ((spec && spec.body.leg) || 1) * MM;
  return (Math.PI * 2 * dist * 0.6) / (legLen * 0.62);
};
// ---------- the whole person ----------
export const InkPerson3D = ({spec: S, pose: P = {}, position = [0, 0, 0], rotY = 0, scale = 1}) => {
  const tw = 380 * (S.body.w || 1) * MM, th = 440 * (S.body.h || 1) * MM;
  const legLen = 500 * (S.body.leg || 1) * MM;
  const hipY = legLen + 0.03;
  const torsoCY = hipY + th * 0.92 - th / 2; // the 2D torso spans hip-0.92th .. hip+0.08th
  const torsoTop = torsoCY + th / 2;
  const headY = torsoTop + 255 * S.head.h * 0.66 * MM; // Ricks: the head sits down into the top of the body (no neck)
  // walk cycle (P.walk = phase in radians; use walkPhase(distance) so feet never slide):
  // stance 60% of the cycle (the foot moves back at body speed, flat on the ground), swing 40% (lifts, swings forward)
  const stride = legLen * 0.62;
  const footAt = (phase) => {
    const sN = (((phase / (Math.PI * 2)) % 1) + 1) % 1;
    if (sN < 0.6) return {z: stride * (0.5 - sN / 0.6), y: 0};
    const t = (sN - 0.6) / 0.4;
    const e = t * t * (3 - 2 * t);
    return {z: stride * (-0.5 + e), y: Math.sin(Math.PI * t) * legLen * 0.16};
  };
  const walking = P.walk != null && P.sit == null;
  const feet = {L: walking ? footAt(P.walk) : {z: 0, y: 0}, R: walking ? footAt(P.walk + Math.PI) : {z: 0, y: 0}};
  const step = walking ? feet.R.z / (stride / 2) : 0; // +1 when the right foot is forward
  // the body is lowest when both feet are down and highest as one leg passes under it
  const bob = walking ? 0.018 * (0.5 - 0.5 * Math.cos(2 * P.walk + Math.PI)) : 0;
  // sitting: the upper body drops so the hips rest on the seat; thighs forward, shins straight down
  const sitY = P.sit != null ? P.sit + 0.035 : null;
  const dy = sitY != null ? sitY - hipY : 0;
  const thigh = Math.min(0.34, legLen * 0.55);
  const limbs = [['L', -1], ['R', 1]].map(([k, sd]) => {
    const a0 = P['arm' + k] || [12, 6];
    // walking swings each arm against its leg (not an arm that holds or carries something)
    const free = walking && !P['hold' + k] && !P['prop' + k];
    const fwd = free ? -(k === 'L' ? feet.L.z : feet.R.z) / (stride / 2) : 0; // arm opposite to the same-side leg
    const a = [a0[0], a0[1]];
    const u = 200 * (S.body.arm || 1) * MM, l = 185 * (S.body.arm || 1) * MM;
    const s = [sd * tw * 0.44, torsoTop - th * 0.16, 0.02];
    const reach = P['reach' + k] || 0;
    const e = [s[0] + sd * Math.sin(rad(a[0])) * u, s[1] - Math.cos(rad(a[0])) * u, 0.07 + reach * 0.45 + fwd * 0.09];
    const h = [e[0] + sd * Math.sin(rad(a[0] + a[1])) * l, e[1] - Math.cos(rad(a[0] + a[1])) * l + Math.abs(fwd) * 0.02, 0.12 + reach + fwd * 0.17];
    return {k, sd, s, e, h};
  });
  return (
    <group position={position} rotation={[0, rotY, 0]} scale={scale}>
      <ToonPass>
      <group position={[0, bob, 0]}>
      {/* legs and shoes */}
      {sitY != null && [-1, 1].map((sd) => {
        const hx = sd * tw * 0.2;
        return (
          <group key={'sit' + sd}>
            <Tube pts={[[hx, sitY, 0], [hx, sitY + 0.01, thigh * 0.5], [hx, sitY, thigh]]} r={LEG_R} color={LIMB} />
            <Tube pts={[[hx, sitY, thigh], [hx, sitY * 0.5, thigh + 0.01], [hx, 0.05, thigh + 0.02]]} r={LEG_R} color={LIMB} />
            <mesh position={[hx + sd * 0.012, 0.027, thigh + 0.05]} scale={[0.04, 0.028, 0.062]} castShadow>
              <sphereGeometry args={[1, 20, 14]} />
              <meshStandardMaterial color={S.shoes || '#2A1E18'} roughness={0.5} />
            </mesh>
          </group>
        );
      })}
      {sitY == null && [-1, 1].map((sd) => {
        const hx = sd * tw * 0.18;
        const ft = sd < 0 ? feet.L : feet.R;
        const hip = [hx, hipY - bob, 0], ank = [hx, 0.06 + ft.y - bob, ft.z];
        const L = hipY - 0.06 + 0.012; // slightly longer than the gap: a soft knee even when standing
        const dyz = [ank[1] - hip[1], ank[2] - hip[2]], d = Math.hypot(dyz[0], dyz[1]);
        const bend = Math.sqrt(Math.max(0, (L / 2) ** 2 - (d / 2) ** 2));
        // perpendicular in the y-z plane, pointing forward (+z)
        let px = -dyz[1] / d, pz = dyz[0] / d;
        if (pz < 0) { px = -px; pz = -pz; }
        const knee = [hx, (hip[1] + ank[1]) / 2 + px * bend, (hip[2] + ank[2]) / 2 + pz * bend];
        return (
          <group key={sd}>
            <Tube pts={[hip, knee, ank]} r={LEG_R} color={LIMB} />
            {/* the shoe: flat on the ground in stance, toe up a little as it lifts */}
            <mesh position={[hx + sd * 0.01, ank[1] - 0.035, ank[2] + 0.035]} rotation={[ft.y > 0.005 ? -0.25 : 0, 0, 0]} scale={[0.045, 0.03, 0.072]} castShadow>
              <sphereGeometry args={[1, 20, 14]} />
              <meshStandardMaterial color={S.shoes || '#2A1E18'} roughness={0.5} />
            </mesh>
          </group>
        );
      })}
      <group position={[0, dy, 0]}>
      {/* torso */}
      <group position={[0, torsoCY, 0]}>
        <Torso3D S={S} />
      </group>
      {/* arms, ball hands, props */}
      {limbs.map(({k, sd, s, e, h}) => {
        const prop = P['prop' + k];
        const Prop = prop && PROPS[prop.kind];
        return (
          <group key={k}>
            <Tube pts={[s, e, h]} r={ARM_R} color={LIMB} />
            <Ball p={h} r={0.031} color={S.hands || INK} />
            {Prop && (
              <group position={[h[0] + sd * 0.05, h[1] + 0.07, h[2] + 0.05]} rotation={[0, 0, rad(prop.ang || 0)]}>
                <Prop {...prop} />
              </group>
            )}
          </group>
        );
      })}
      {/* head */}
      <group position={[0, headY, 0]} rotation={[P.nod || 0, P.yaw || 0, rad(-(P.tilt || 0))]}>
        <Head3D S={S} P={P} />
        {S.face && S.face.pointBeard === 'long' && (
          // a long sage's beard hanging below the chin, in 3D (the face decal can't draw past the head)
          <group position={[0, -255 * S.head.h * MM * 0.55, 290 * S.head.w * MM * 0.42]} rotation={[0.25, 0, 0]}>
            <mesh position={[0, -0.09, 0]} scale={[0.115, 0.17, 0.07]} castShadow>
              <sphereGeometry args={[1, 18, 14]} />
              <meshStandardMaterial color={S.face.beardColor || '#E4E0D8'} roughness={1} />
            </mesh>
            <mesh position={[0, -0.24, 0.01]} rotation={[Math.PI, 0, 0]} scale={[1, 1, 0.6]}>
              <coneGeometry args={[0.07, 0.16, 14]} />
              <meshStandardMaterial color={S.face.beardColor || '#E4E0D8'} roughness={1} />
            </mesh>
          </group>
        )}
      </group>
      </group>
      </group>
      </ToonPass>
    </group>
  );
};

// ======================================================================================================
// turnaround sheet: the approved 2D drawing, then the 3D model front, 3/4, side and back, plus a face close-up
// ======================================================================================================
export const Gate = () => {
  const [h] = useState(() => delayRender('ink3d'));
  const n = useRef(0);
  useFrame(() => {
    n.current += 1;
    if (n.current === 8) continueRender(h);
  });
  return null;
};
export const Cam = ({pos, tgt, fov}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    camera.position.set(...pos);
    camera.fov = fov;
    camera.near = 0.05;
    camera.far = 100;
    camera.lookAt(...tgt);
    camera.updateProjectionMatrix();
  });
  return null;
};
export const Drawing2D = ({spec, pose, position}) => {
  const t = useMemo(() => canvasTexture(CW, CH, (c) => drawInk(c, spec, pose)), []);
  const h = 2.0;
  return (
    <mesh position={[position[0], h / 2 - 0.02, position[2]]}>
      <planeGeometry args={[(h * CW) / CH, h]} />
      <meshBasicMaterial map={t} transparent alphaTest={0.4} toneMapped={false} />
    </mesh>
  );
};
export const Studio = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[40, 40]} />
      <meshStandardMaterial color="#CFC8BC" roughness={0.95} />
    </mesh>
    <mesh position={[0, 6, -3]} receiveShadow>
      <planeGeometry args={[40, 12]} />
      <meshStandardMaterial color="#DCD6CA" roughness={0.95} />
    </mesh>
    <hemisphereLight args={['#F4F0E8', '#8A7A66', 0.7]} />
    <directionalLight position={[-3, 5, 6]} intensity={2.2} color="#FFF0DC" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} shadow-bias={-0.0004} />
    <directionalLight position={[4, 3, -4]} intensity={1.0} color="#DDE8F8" />
  </group>
);
const POSES = {
  foreman: {expr: 'happy', armL: [28, 40], armR: [40, -70], propR: {kind: 'clipboard', ang: -8}},
  torchman: {expr: 'neutral', armL: [10, 4], armR: [30, -80], propR: {kind: 'torch', ang: 10}},
  lifter: {expr: 'neutral', armL: [22, 30], armR: [22, 30]},
  officer1: {expr: 'neutral', armL: [14, 8], armR: [40, -95]},
  officer2: {expr: 'neutral', armL: [10, 4], armR: [10, 4]},
  inspector: {expr: 'neutral', armL: [12, 6], armR: [12, 6]},
};
export const Cast3D = ({who = 'foreman', view = 'turn'}) => {
  const S = INK_BRIDGE[who];
  const pose = POSES[who];
  const still = {expr: 'neutral', armL: [14, 8], armR: [14, 8]};
  return (
    <AbsoluteFill style={{background: '#DCD6CA'}}>
      <ThreeCanvas width={1920} height={1080} shadows gl={{antialias: true, preserveDrawingBuffer: true}} dpr={1.5}>
        <Gate />
        {view === 'turn' ? <Cam pos={[0, 0.95, 11]} tgt={[0, 0.72, 0]} fov={19} /> : view === 'cast' ? <Cam pos={[0, 1.0, 11.5]} tgt={[0, 0.78, 0]} fov={20} /> : <Cam pos={[0.55, 1.12, 1.35]} tgt={[0, 1.0, 0]} fov={30} />}
        <EnvLight intensity={0.35} />
        <Studio />
        {view === 'turn' ? (
          <group>
            <Drawing2D spec={S} pose={pose} position={[-2.6, 0, 0]} />
            <InkPerson3D spec={S} pose={pose} position={[-1.3, 0, 0]} />
            <InkPerson3D spec={S} pose={still} position={[0, 0, 0]} rotY={-0.65} />
            <InkPerson3D spec={S} pose={still} position={[1.25, 0, 0]} rotY={-Math.PI / 2} />
            <InkPerson3D spec={S} pose={still} position={[2.5, 0, 0]} rotY={Math.PI} />
          </group>
        ) : view === 'cast' ? (
          <group>
            {Object.keys(INK_BRIDGE).map((k, i) => (
              <InkPerson3D key={k} spec={INK_BRIDGE[k]} pose={POSES[k]} position={[-3.1 + i * 1.24, 0, 0]} rotY={-0.35} />
            ))}
          </group>
        ) : (
          <InkPerson3D spec={S} pose={pose} position={[0, 0, 0]} rotY={0.25} />
        )}
        <EffectComposer multisampling={0}>
          <N8AO aoRadius={0.3} intensity={2} distanceFalloff={0.6} halfRes quality="high" color="#2A1C18" />
          <Bloom intensity={0.3} luminanceThreshold={0.95} mipmapBlur />
          <Knee />
          <Vignette offset={0.3} darkness={0.3} />
        </EffectComposer>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
