// @ts-nocheck
// Episode 7 sets (16:9, metres, persons at scale 1 = about 1.7 m tall). Brief: episode-07-mona-lisa/cast-and-sets-brief.md.
// Built from the real photos in episode-07-mona-lisa/references (the 1911 empty wall, Béroud's 1911 painting of the room,
// the 1913 Uffizi photo, the 1914 return), in the approved lit-world look: real materials, warm key light, soft shadows,
// Knee highlight roll-off. The Mona Lisa is our own drawn version (cartoon style), not a photo of the painting.
import * as THREE from 'three';
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {EffectComposer, N8AO, Vignette, Bloom, DepthOfField} from '@react-three/postprocessing';
import {InkPerson3D, Gate, Cam} from './Ink3D';
import {INK_MONA, MONA_POSES} from './MonaCast';
import {EnvLight, LitWorld, RBox} from './materials4';
import {ToonCtx} from './toon3d';
import {tex, rng} from './BrazilSets';
import {Knee} from './ShortEngine';
import {useImageTex} from './Sets3D';

// the real paintings (public domain, Wikimedia Commons; originals in episode-07-mona-lisa/references/paintings)
export const ART = {
  mona: {src: 'mona/mona-lisa.jpg', aspect: 1280 / 1908},
  correggio: {src: 'mona/correggio-mystic-marriage.jpg', aspect: 720 / 752},
  allegory: {src: 'mona/titian-allegory-davalos.jpg', aspect: 1280 / 1214},
  glove: {src: 'mona/titian-man-with-glove.jpg', aspect: 960 / 1077},
  raphael: {src: 'mona/raphael-belle-jardiniere.jpg', aspect: 960 / 1479},
  cana: {src: 'mona/veronese-wedding-cana.jpg', aspect: 1280 / 857},
};
// a real painting on a plane w x h, cover-cropped so it never stretches, with a slightly glossy varnish
export const PaintingImg = ({art, w, h, position = [0, 0, 0.02], rotation}) => {
  const t0 = useImageTex(ART[art].src);
  const t = useMemo(() => {
    if (!t0) return null;
    const t = t0.clone();
    const a = w / h, ai = ART[art].aspect;
    if (ai > a) { t.repeat.set(a / ai, 1); t.offset.set((1 - a / ai) / 2, 0); }
    else { t.repeat.set(1, ai / a); t.offset.set(0, (1 - ai / a) / 2); }
    t.needsUpdate = true;
    return t;
  }, [t0]);
  if (!t) return null;
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[w, h]} />
      <meshStandardMaterial map={t} roughness={0.42} userData={{keep: true}} />
    </mesh>
  );
};

const keep = (m) => {
  m.userData.keep = true;
  return m;
};
export const std = (o) => keep(new THREE.MeshStandardMaterial(o));

// ======================================================================================================
// textures
// ======================================================================================================
export const damask = (color, seed = 3) =>
  tex('damask' + color, 512, 512, (c, w, h) => {
    const r = rng(seed);
    c.fillStyle = color;
    c.fillRect(0, 0, w, h);
    // soft woven noise
    for (let i = 0; i < 6000; i++) {
      c.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.05)';
      c.fillRect(r() * w, r() * h, 2, 1);
    }
    // repeating damask flower: two staggered rows of a stylised lily
    const lily = (x, y) => {
      c.save();
      c.translate(x, y);
      c.fillStyle = 'rgba(0,0,0,0.14)';
      for (let k = 0; k < 4; k++) {
        c.rotate(Math.PI / 2);
        c.beginPath();
        c.ellipse(0, -26, 9, 24, 0, 0, Math.PI * 2);
        c.fill();
      }
      c.beginPath();
      c.arc(0, 0, 8, 0, Math.PI * 2);
      c.fill();
      c.restore();
    };
    for (let y = 0; y <= h; y += 128) for (let x = 0; x <= w; x += 128) {
      lily(x, y);
      lily(x + 64, y + 64);
    }
    // age: darker towards the bottom, a few stains
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,0.12)');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  }, [1, 1]);
export const parquet = () =>
  tex('parquet', 512, 512, (c, w, h) => {
    const r = rng(9);
    c.fillStyle = '#6A4428';
    c.fillRect(0, 0, w, h);
    // herringbone planks
    const pw = 32, pl = 128;
    for (let y = -pl; y < h + pl; y += pw * 2)
      for (let x = -pl; x < w + pl; x += pw * 2) {
        [[0, 0, 1], [pw, pw, -1]].forEach(([dx, dy, sgn]) => {
          c.save();
          c.translate(x + dx, y + dy);
          c.rotate((sgn * Math.PI) / 4);
          const v = 0.8 + r() * 0.4;
          c.fillStyle = `rgb(${Math.floor(118 * v)},${Math.floor(78 * v)},${Math.floor(46 * v)})`;
          c.fillRect(0, 0, pl, pw - 2);
          for (let k = 0; k < 5; k++) {
            c.strokeStyle = 'rgba(40,24,12,0.25)';
            c.lineWidth = 1;
            c.beginPath();
            c.moveTo(0, 4 + k * 5 + r() * 2);
            c.lineTo(pl, 4 + k * 5 + r() * 2);
            c.stroke();
          }
          c.restore();
        });
      }
    // polish sheen and wear
    for (let i = 0; i < 30; i++) {
      const x = r() * w, y = r() * h, rad = 30 + r() * 60;
      const g = c.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, 'rgba(255,230,190,0.06)');
      g.addColorStop(1, 'rgba(255,230,190,0)');
      c.fillStyle = g;
      c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
  }, [1, 1]);
export const darkWood = () =>
  tex('darkwood', 512, 256, (c, w, h) => {
    const r = rng(11);
    c.fillStyle = '#3A2418';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      c.strokeStyle = r() > 0.5 ? 'rgba(90,56,32,0.35)' : 'rgba(20,10,6,0.35)';
      c.lineWidth = 1 + r() * 2;
      const y = r() * h;
      c.beginPath();
      c.moveTo(0, y);
      c.bezierCurveTo(w * 0.3, y + 8 * (r() - 0.5), w * 0.7, y + 8 * (r() - 0.5), w, y);
      c.stroke();
    }
  }, [1, 1]);
export const stoneWall = () =>
  tex('stoneblocks', 512, 512, (c, w, h) => {
    const r = rng(21);
    c.fillStyle = '#8E867A';
    c.fillRect(0, 0, w, h);
    const bh = 64;
    for (let row = 0; row < h / bh; row++)
      for (let x = -((row % 2) * 64); x < w; x += 128) {
        const v = 0.85 + r() * 0.25;
        c.fillStyle = `rgb(${Math.floor(170 * v)},${Math.floor(162 * v)},${Math.floor(146 * v)})`;
        c.fillRect(x + 3, row * bh + 3, 122, bh - 6);
        for (let k = 0; k < 40; k++) {
          c.fillStyle = r() > 0.5 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.06)';
          c.fillRect(x + 3 + r() * 120, row * bh + 3 + r() * 56, 2 + r() * 3, 2);
        }
      }
    // damp shadow at the bottom
    const g = c.createLinearGradient(0, h * 0.7, 0, h);
    g.addColorStop(0, 'rgba(40,36,30,0)');
    g.addColorStop(1, 'rgba(40,36,30,0.3)');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  }, [1, 1]);
export const wallpaper = (base, stripe, seed = 5) =>
  tex('wallpaperV2' + base, 512, 512, (c, w, h) => {
    // a period paper: soft double stripes, small leafy sprigs on a half-drop repeat (seamless), aged and stained
    const r = rng(seed);
    c.fillStyle = base;
    c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 128) {
      c.fillStyle = stripe;
      c.globalAlpha = 0.55;
      c.fillRect(x, 0, 10, h);
      c.fillRect(x + 16, 0, 4, h);
      c.globalAlpha = 1;
    }
    const sprig = (x, y) => {
      c.strokeStyle = 'rgba(96,82,52,0.45)';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x, y + 12);
      c.quadraticCurveTo(x + 3, y, x, y - 12);
      c.stroke();
      c.fillStyle = 'rgba(110,96,60,0.4)';
      [[-6, -4, -0.6], [6, 0, 0.6], [-5, 6, -0.7]].forEach(([dx, dy, a]) => {
        c.beginPath();
        c.ellipse(x + dx, y + dy, 6, 3, a, 0, Math.PI * 2);
        c.fill();
      });
      c.fillStyle = 'rgba(150,70,60,0.35)';
      c.beginPath();
      c.arc(x, y - 13, 3.5, 0, Math.PI * 2);
      c.fill();
    };
    for (let y = 0; y < h; y += 64)
      for (let x = 0; x < w; x += 64) sprig(x + 64 / 2 + ((y / 64) % 2) * 32 - 16 + 32, y + 32);
    // fine paper fibre noise
    for (let i = 0; i < 6000; i++) {
      c.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.04)';
      c.fillRect(r() * w, r() * h, 2, 1);
    }
  }, [1, 1]);
export const boards = () =>
  tex('floorboards', 512, 512, (c, w, h) => {
    const r = rng(31);
    for (let x = 0; x < w; x += 64) {
      const v = 0.8 + r() * 0.35;
      c.fillStyle = `rgb(${Math.floor(140 * v)},${Math.floor(104 * v)},${Math.floor(70 * v)})`;
      c.fillRect(x, 0, 62, h);
      for (let k = 0; k < 8; k++) {
        c.strokeStyle = 'rgba(60,36,20,0.25)';
        c.beginPath();
        c.moveTo(x + 6 + r() * 50, 0);
        c.lineTo(x + 6 + r() * 50, h);
        c.stroke();
      }
      c.fillStyle = 'rgba(30,18,10,0.6)';
      c.fillRect(x + 62, 0, 2, h);
      c.fillStyle = 'rgba(30,18,10,0.6)';
      c.fillRect(x, r() * h, 64, 2);
    }
  }, [1, 1]);

// a generic old-master painting (our own, not a copy). kind: 0 portrait, 1 landscape, 2 group scene, 3 still life
const oldMaster = (seed, kind = 0) =>
  tex('oldmaster' + seed + '_' + kind, 384, 480, (c, w, h) => {
    const r = rng(seed);
    const fig = (x, y, s, robe, skin = '#D8A878') => {
      // a draped figure: robe, head, a lit fold
      c.fillStyle = robe;
      c.beginPath();
      c.moveTo(x - s * 0.5, y + s * 1.6);
      c.quadraticCurveTo(x - s * 0.55, y + s * 0.3, x, y + s * 0.15);
      c.quadraticCurveTo(x + s * 0.55, y + s * 0.3, x + s * 0.5, y + s * 1.6);
      c.fill();
      c.fillStyle = 'rgba(255,240,200,0.18)';
      c.beginPath();
      c.moveTo(x - s * 0.1, y + s * 0.4);
      c.quadraticCurveTo(x - s * 0.25, y + s, x - s * 0.15, y + s * 1.6);
      c.lineTo(x - s * 0.3, y + s * 1.6);
      c.fill();
      c.fillStyle = skin;
      c.beginPath();
      c.ellipse(x, y, s * 0.17, s * 0.21, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = 'rgba(40,24,12,0.8)';
      c.beginPath();
      c.ellipse(x, y - s * 0.1, s * 0.19, s * 0.13, 0, Math.PI, 0);
      c.fill();
    };
    if (kind === 1) {
      // landscape: sky with clouds, blue hills, dark trees, a river
      let g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#6A8AA8');
      g.addColorStop(0.5, '#D8C49A');
      g.addColorStop(0.52, '#5A6A48');
      g.addColorStop(1, '#2A2A18');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 5; i++) {
        c.fillStyle = 'rgba(245,235,215,0.55)';
        c.beginPath();
        c.ellipse(r() * w, h * (0.1 + r() * 0.25), 40 + r() * 50, 14 + r() * 10, 0, 0, Math.PI * 2);
        c.fill();
      }
      c.fillStyle = '#7A90A0';
      c.beginPath();
      c.moveTo(0, h * 0.52);
      for (let x = 0; x <= w; x += 32) c.lineTo(x, h * (0.42 + 0.06 * Math.sin(x * 0.02 + seed)));
      c.lineTo(w, h * 0.52);
      c.fill();
      c.fillStyle = '#C8C0A0';
      c.beginPath();
      c.moveTo(w * 0.35, h);
      c.quadraticCurveTo(w * 0.6, h * 0.7, w * 0.45, h * 0.53);
      c.lineTo(w * 0.5, h * 0.53);
      c.quadraticCurveTo(w * 0.75, h * 0.72, w * 0.6, h);
      c.fill();
      for (let i = 0; i < 4; i++) {
        const x = i < 2 ? w * (0.05 + r() * 0.2) : w * (0.75 + r() * 0.2), y = h * (0.55 + r() * 0.15);
        c.fillStyle = '#1E2A16';
        c.fillRect(x - 3, y, 6, h * 0.25);
        c.beginPath();
        c.ellipse(x, y, 30 + r() * 20, 50 + r() * 20, 0, 0, Math.PI * 2);
        c.fill();
      }
    } else if (kind === 2) {
      // group scene: three robed figures under an arch, warm ground
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#3A2E22');
      g.addColorStop(1, '#1A120A');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#8A9AA8';
      c.beginPath();
      c.arc(w / 2, h * 0.35, w * 0.32, Math.PI, 0);
      c.lineTo(w * 0.82, h * 0.6);
      c.lineTo(w * 0.18, h * 0.6);
      c.fill();
      fig(w * 0.25, h * 0.42, 150, '#8A2A22');
      fig(w * 0.5, h * 0.36, 170, '#2A4A7A');
      fig(w * 0.75, h * 0.44, 145, '#C8A040');
      c.fillStyle = 'rgba(255,220,120,0.4)';
      c.beginPath();
      c.arc(w * 0.5, h * 0.33, 24, 0, Math.PI * 2);
      c.fill();
    } else if (kind === 3) {
      // still life: a table, a jug, fruit, a cloth
      c.fillStyle = '#20180E';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#5A3A1E';
      c.fillRect(0, h * 0.62, w, h * 0.38);
      c.fillStyle = '#E8E0CC';
      c.beginPath();
      c.moveTo(w * 0.1, h * 0.62);
      c.lineTo(w * 0.7, h * 0.62);
      c.lineTo(w * 0.6, h * 0.9);
      c.lineTo(w * 0.15, h * 0.85);
      c.fill();
      c.fillStyle = '#7A8A9A';
      c.beginPath();
      c.ellipse(w * 0.62, h * 0.48, 50, 80, 0, 0, Math.PI * 2);
      c.fill();
      [['#C83A22', 0.3], ['#D89A2A', 0.42], ['#6A8A2A', 0.36], ['#7A2A4A', 0.24]].forEach(([col, x], i) => {
        c.fillStyle = col;
        c.beginPath();
        c.arc(w * x, h * (0.6 - (i % 2) * 0.03), 26, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = 'rgba(255,255,230,0.35)';
        c.beginPath();
        c.arc(w * x - 8, h * (0.6 - (i % 2) * 0.03) - 8, 7, 0, Math.PI * 2);
        c.fill();
      });
    } else {
      // portrait: a dark ground, one figure in rich clothes, a lit face
      const g = c.createRadialGradient(w * 0.5, h * 0.3, 10, w * 0.5, h * 0.5, h * 0.7);
      g.addColorStop(0, '#5A4A32');
      g.addColorStop(1, '#140E08');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      fig(w * 0.5, h * 0.3, 260, ['#5A1A1A', '#1A2A3A', '#3A2A1A'][seed % 3]);
      c.fillStyle = '#F2EEE0';
      c.beginPath();
      c.ellipse(w * 0.5, h * 0.42, 50, 12, 0, 0, Math.PI * 2);
      c.fill();
    }
    // varnish: warm glaze, darker edges, fine cracks
    c.fillStyle = 'rgba(150,110,40,0.18)';
    c.fillRect(0, 0, w, h);
    const v = c.createRadialGradient(w / 2, h / 2, w * 0.3, w / 2, h / 2, w * 0.8);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(0,0,0,0.45)');
    c.fillStyle = v;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(0,0,0,0.1)';
    for (let i = 0; i < 150; i++) {
      const x = r() * w, y = r() * h;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + (r() - 0.5) * 18, y + (r() - 0.5) * 18);
      c.stroke();
    }
  });
// our own drawn Mona Lisa: dark figure, folded hands, soft smile, hazy winding landscape behind
const monaTex = () =>
  tex('monaDrawn', 512, 768, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#9AA88A');
    g.addColorStop(0.35, '#6E7A5A');
    g.addColorStop(1, '#3A3A28');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    // hazy blue-green mountains and a winding road on each side
    c.fillStyle = 'rgba(120,140,130,0.6)';
    c.beginPath();
    c.moveTo(0, h * 0.32);
    c.quadraticCurveTo(w * 0.15, h * 0.22, w * 0.3, h * 0.34);
    c.lineTo(w * 0.3, h * 0.5);
    c.lineTo(0, h * 0.5);
    c.fill();
    c.beginPath();
    c.moveTo(w, h * 0.3);
    c.quadraticCurveTo(w * 0.85, h * 0.2, w * 0.7, h * 0.32);
    c.lineTo(w * 0.7, h * 0.5);
    c.lineTo(w, h * 0.5);
    c.fill();
    c.strokeStyle = 'rgba(190,150,100,0.6)';
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(w * 0.05, h * 0.55);
    c.quadraticCurveTo(w * 0.2, h * 0.45, w * 0.12, h * 0.4);
    c.stroke();
    // shoulders and dark dress
    c.fillStyle = '#2A2014';
    c.beginPath();
    c.moveTo(w * 0.12, h);
    c.quadraticCurveTo(w * 0.16, h * 0.58, w * 0.5, h * 0.5);
    c.quadraticCurveTo(w * 0.84, h * 0.58, w * 0.88, h);
    c.fill();
    // neckline and chest
    c.fillStyle = '#C89A64';
    c.beginPath();
    c.ellipse(w * 0.5, h * 0.55, w * 0.13, h * 0.05, 0, 0, Math.PI);
    c.fill();
    // folded hands
    c.fillStyle = '#C8925A';
    c.beginPath();
    c.ellipse(w * 0.46, h * 0.86, w * 0.16, h * 0.04, -0.2, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.ellipse(w * 0.56, h * 0.88, w * 0.14, h * 0.035, 0.1, 0, Math.PI * 2);
    c.fill();
    // dark hair: parted in the middle, falling in long waves past the shoulders (not a hood)
    c.fillStyle = '#2A1C10';
    [-1, 1].forEach((sd) => {
      c.beginPath();
      c.moveTo(w * 0.5, h * 0.2);
      c.quadraticCurveTo(w * (0.5 + sd * 0.17), h * 0.21, w * (0.5 + sd * 0.15), h * 0.36);
      c.quadraticCurveTo(w * (0.5 + sd * 0.19), h * 0.47, w * (0.5 + sd * 0.2), h * 0.55);
      c.lineTo(w * (0.5 + sd * 0.12), h * 0.53);
      c.quadraticCurveTo(w * (0.5 + sd * 0.1), h * 0.4, w * 0.5, h * 0.24);
      c.fill();
    });
    const fg = c.createRadialGradient(w * 0.48, h * 0.31, 4, w * 0.5, h * 0.33, w * 0.13);
    fg.addColorStop(0, '#E2B47A');
    fg.addColorStop(1, '#B07A48');
    c.fillStyle = fg;
    c.beginPath();
    c.ellipse(w * 0.5, h * 0.33, w * 0.11, h * 0.115, 0, 0, Math.PI * 2);
    c.fill();
    // the thin dark veil line across the forehead
    c.strokeStyle = 'rgba(30,20,10,0.5)';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(w * 0.5, h * 0.33, w * 0.105, Math.PI * 1.15, Math.PI * 1.85);
    c.stroke();
    // eyes, nose, the famous small smile
    c.fillStyle = '#3A2414';
    [-1, 1].forEach((sd) => {
      c.beginPath();
      c.ellipse(w * (0.5 + sd * 0.045), h * 0.315, 7, 4, 0, 0, Math.PI * 2);
      c.fill();
    });
    c.strokeStyle = '#7A4A2A';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(w * 0.5, h * 0.32);
    c.lineTo(w * 0.495, h * 0.355);
    c.stroke();
    c.strokeStyle = '#6A3A22';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(w * 0.465, h * 0.382);
    c.quadraticCurveTo(w * 0.5, h * 0.39, w * 0.535, h * 0.378);
    c.stroke();
    // old varnish: warm yellow glaze and fine cracks
    c.fillStyle = 'rgba(160,120,40,0.14)';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(0,0,0,0.08)';
    c.lineWidth = 1;
    const r = rng(77);
    for (let i = 0; i < 200; i++) {
      const x = r() * w, y = r() * h;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + (r() - 0.5) * 20, y + (r() - 0.5) * 20);
      c.stroke();
    }
  });

// ======================================================================================================
// props
// ======================================================================================================
export const GOLD = std({color: '#C9A24A', metalness: 0.85, roughness: 0.32});
export const GOLD_DARK = std({color: '#8A6A2A', metalness: 0.8, roughness: 0.45});
// an ornate gilded frame (outer w x h metres) with a picture inside; `empty` shows the wall through it
export const GildedFrame = ({w, h: h0, depth = 0.08, border = 0.12, map, art, position, rotation, empty = false}) => {
  const h = art && !h0 ? (w - border * 2) / ART[art].aspect + border * 2 : h0;
  return (
  <group position={position} rotation={rotation}>
    {[
      [0, h / 2 - border / 2, w, border],
      [0, -h / 2 + border / 2, w, border],
      [-w / 2 + border / 2, 0, border, h],
      [w / 2 - border / 2, 0, border, h],
    ].map(([x, y, bw, bh], i) => (
      <group key={i}>
        <RBox size={[bw, bh, depth]} radius={0.02} material={GOLD} position={[x, y, depth / 2]} />
        <RBox size={[bw * (bw > bh ? 0.92 : 0.55), bh * (bh > bw ? 0.92 : 0.55), 0.02]} radius={0.008} material={GOLD_DARK} position={[x, y, depth + 0.006]} />
      </group>
    ))}
    {/* ornaments: small bosses along the frame */}
    {Array.from({length: 12}).map((_, i) => {
      const t = i / 12, side = Math.floor(t * 4), u = (t * 4) % 1;
      const p = side === 0 ? [-w / 2 + u * w, h / 2 - border / 2] : side === 1 ? [w / 2 - border / 2, h / 2 - u * h] : side === 2 ? [w / 2 - u * w, -h / 2 + border / 2] : [-w / 2 + border / 2, -h / 2 + u * h];
      return (
        <mesh key={'o' + i} position={[p[0], p[1], depth + 0.02]} material={GOLD}>
          <sphereGeometry args={[border * 0.22, 12, 10]} />
        </mesh>
      );
    })}
    {!empty && art && <PaintingImg art={art} w={w - border * 2} h={h - border * 2} />}
    {!empty && !art && (
      <mesh position={[0, 0, 0.02]}>
        <planeGeometry args={[w - border * 2, h - border * 2]} />
        <meshStandardMaterial map={map} roughness={0.55} />
      </mesh>
    )}
  </group>
  );
};
// the real 1911 fixing: the painting hung on four metal hooks (two above, two below)
const HOOK = std({color: '#1C1A18', metalness: 0.75, roughness: 0.35});
const Hooks = ({w, h, position}) => (
  <group position={position}>
    {[[-w * 0.32, h / 2 + 0.03, 1], [w * 0.32, h / 2 + 0.03, 1], [-w * 0.32, -h / 2 - 0.03, -1], [w * 0.32, -h / 2 - 0.03, -1]].map(([x, y, up], i) => (
      <group key={i} position={[x, y, 0]}>
        {/* the plate screwed to the wall */}
        <RBox size={[0.07, 0.09, 0.012]} radius={0.004} material={HOOK} position={[0, 0, 0.006]} />
        {/* the hook: out from the wall, then bent towards the painting */}
        <mesh material={HOOK} position={[0, 0, 0.05]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.014, 0.014, 0.09, 10]} />
        </mesh>
        <mesh material={HOOK} position={[0, -up * 0.03, 0.095]}>
          <cylinderGeometry args={[0.013, 0.013, 0.07, 10]} />
        </mesh>
      </group>
    ))}
  </group>
);
const VELVET = std({color: '#7A1E22', roughness: 0.95});
const Bench = ({position, rotation}) => (
  <group position={position} rotation={rotation}>
    <RBox size={[1.6, 0.14, 0.5]} radius={0.06} material={VELVET} position={[0, 0.46, 0]} />
    {[[-0.7, -0.18], [0.7, -0.18], [-0.7, 0.18], [0.7, 0.18]].map(([x, z], i) => (
      <mesh key={i} position={[x, 0.2, z]} material={GOLD_DARK}>
        <cylinderGeometry args={[0.03, 0.022, 0.4, 10]} />
      </mesh>
    ))}
  </group>
);
// the low brass rail in front of the wall (seen in the 1911 empty-wall photo)
const Rail = ({x0, x1, z, y = 0.62}) => (
  <group>
    {Array.from({length: Math.round((x1 - x0) / 1.2) + 1}).map((_, i) => (
      <mesh key={i} position={[x0 + i * 1.2, y / 2, z]} material={GOLD_DARK}>
        <cylinderGeometry args={[0.02, 0.03, y, 10]} />
      </mesh>
    ))}
    <mesh position={[(x0 + x1) / 2, y, z]} rotation={[0, 0, Math.PI / 2]} material={GOLD}>
      <cylinderGeometry args={[0.018, 0.018, x1 - x0, 10]} />
    </mesh>
  </group>
);

// ======================================================================================================
// A. the Salon Carré: the Mona Lisa's wall (with her, or the four empty hooks)
// ======================================================================================================
export const SalonCarre = ({empty = false}) => {
  const M = useMemo(
    () => ({
      wall: std({map: damask('#5A2420'), roughness: 0.92}),
      wain: std({map: darkWood(), roughness: 0.6}),
      floor: std({map: (() => { const t = parquet().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 4); t.needsUpdate = true; return t; })(), roughness: 0.45}),
      ceil: std({color: '#E8DCC0', roughness: 0.9}),
      glass: keep(new THREE.MeshBasicMaterial({color: new THREE.Color(1.6, 1.55, 1.4), toneMapped: false})),
    }),
    [],
  );
  const wallTex = useMemo(() => { const t = damask('#5A2420').clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(7, 3); t.needsUpdate = true; return t; }, []);
  const W = 14, H = 7, D = 10;
  return (
    <group>
      {/* floor, back wall, side walls, cornice, skylight */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={M.floor} receiveShadow position={[0, 0, D / 2 - 1]}>
        <planeGeometry args={[W, D]} />
      </mesh>
      <mesh position={[0, H / 2, -1]} receiveShadow>
        <planeGeometry args={[W, H]} />
        <meshStandardMaterial map={wallTex} roughness={0.92} userData={{keep: true}} />
      </mesh>
      {[-W / 2, W / 2].map((x) => (
        <mesh key={x} position={[x, H / 2, D / 2 - 1]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]} receiveShadow>
          <planeGeometry args={[D, H]} />
          <meshStandardMaterial map={wallTex} roughness={0.92} userData={{keep: true}} />
        </mesh>
      ))}
      {/* carved dark wainscot along the bottom of the wall, with panels */}
      <RBox size={[W, 0.95, 0.12]} radius={0.01} material={M.wain} position={[0, 0.475, -0.94]} />
      {Array.from({length: 10}).map((_, i) => (
        <RBox key={i} size={[1.1, 0.6, 0.03]} radius={0.01} material={M.wain} position={[-6.3 + i * 1.4, 0.48, -0.87]} />
      ))}
      <RBox size={[W, 0.08, 0.18]} radius={0.02} material={GOLD_DARK} position={[0, 0.98, -0.92]} />
      <RBox size={[W, 0.3, 0.4]} radius={0.04} material={GOLD_DARK} position={[0, H - 0.15, -0.8]} />
      <mesh position={[0, H, D / 2 - 1]} rotation={[Math.PI / 2, 0, 0]} material={M.ceil}>
        <planeGeometry args={[W, D]} />
      </mesh>
      <mesh position={[0, H - 0.01, 2.5]} rotation={[Math.PI / 2, 0, 0]} material={M.glass}>
        <planeGeometry args={[8, 4]} />
      </mesh>
      {/* the paintings on her wall: big gilded neighbours each side, smaller ones above */}
      <GildedFrame w={2.3} art="correggio" position={[-2.75, 2.75, -1]} />
      <GildedFrame w={2.2} art="glove" position={[2.75, 2.75, -1]} />
      <GildedFrame w={3.4} art="cana" border={0.14} position={[0, 5.35, -1]} />
      <GildedFrame w={2.3} art="allegory" position={[-5.7, 2.85, -1]} />
      <GildedFrame w={1.7} art="raphael" position={[5.6, 3.0, -1]} />
      {/* her: a small painting in a gilded frame on four hooks, or just the four hooks */}
      <Hooks w={0.98} h={1.26} position={[0, 2.3, -1]} />
      {!empty && <GildedFrame w={0.98} h={1.26} border={0.11} art="mona" position={[0, 2.3, -1]} />}
      {empty && (
        // the faint lighter rectangle where she hung for years
        <mesh position={[0, 2.3, -0.995]}>
          <planeGeometry args={[0.98, 1.26]} />
          <meshStandardMaterial color="#C89080" transparent opacity={0.12} roughness={0.9} />
        </mesh>
      )}
      <Rail x0={-3.6} x1={3.6} z={-0.2} />
      <Bench position={[0, 0, 2.4]} />
    </group>
  );
};

// ======================================================================================================
// B. the workers' back staircase: narrow stone stairs, the frame and glass left on the steps, the locked door
// ======================================================================================================
export const IRON = std({color: '#2A2A2E', metalness: 0.7, roughness: 0.45});
export const BackStairs = () => {
  const M = useMemo(
    () => ({
      stone: std({map: stoneWall(), roughness: 0.95}),
      step: std({color: '#A8A090', roughness: 0.9}),
      door: std({map: darkWood(), color: '#C89A70', roughness: 0.7}),
      win: keep(new THREE.MeshBasicMaterial({color: new THREE.Color(1.3, 1.4, 1.5), toneMapped: false})),
    }),
    [],
  );
  const steps = 12;
  return (
    <group>
      {/* the stairs come down towards the camera, from the gallery at the top to the door at the bottom */}
      {Array.from({length: steps}).map((_, i) => (
        <RBox key={i} size={[1.6, 0.18, 0.32]} radius={0.015} material={M.step} position={[0, 0.09 + i * 0.18, -i * 0.32]} />
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 2]} material={M.step} receiveShadow>
        <planeGeometry args={[4, 6]} />
      </mesh>
      {[-0.85, 0.85].map((x) => (
        <mesh key={x} position={[x, 2.4, 0.1]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]} receiveShadow>
          <planeGeometry args={[12, 5]} />
          <meshStandardMaterial map={(() => { const t = stoneWall().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(9, 5); t.needsUpdate = true; return t; })()} color="#9A9488" roughness={0.95} userData={{keep: true}} />
        </mesh>
      ))}
      {/* the landing at the top: a wall closes the view, a ceiling over the stairs */}
      <mesh position={[0, 3.6, -4.0]} receiveShadow>
        <planeGeometry args={[1.8, 3.2]} />
        <meshStandardMaterial map={(() => { const t = stoneWall().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); t.needsUpdate = true; return t; })()} color="#8A8478" roughness={0.95} userData={{keep: true}} />
      </mesh>
      <RBox size={[1.6, 0.18, 1.2]} radius={0.01} material={M.step} position={[0, 0.09 + 11 * 0.18, -4.0 + 0.6]} />
      <mesh position={[0, 4.9, -1.4]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.8, 9]} />
        <meshStandardMaterial color="#6A645A" roughness={1} />
      </mesh>
      {/* a small window high on the left wall */}
      <mesh position={[-0.84, 3.4, -2.2]} rotation={[0, Math.PI / 2, 0]} material={M.win}>
        <planeGeometry args={[0.6, 0.9]} />
      </mesh>
      {/* the door at the bottom (on the right, at floor level near the camera): wood, iron straps and handle */}
      <group position={[0.84, 0, 1.2]} rotation={[0, -Math.PI / 2, 0]}>
        <RBox size={[1.0, 2.1, 0.08]} radius={0.02} material={M.door} position={[0, 1.05, 0]} />
        {[[0.55, 0.62], [1.55, 0.62]].map(([y, hh]) => (
          <RBox key={'p' + y} size={[0.7, hh, 0.03]} radius={0.01} material={M.door} position={[0, y, 0.05]} />
        ))}
        <RBox size={[1.12, 2.2, 0.06]} radius={0.01} material={std({color: '#4A4440', roughness: 0.9})} position={[0, 1.08, -0.03]} />
        {/* the lock: a keyhole plate (the door was locked) */}
        <RBox size={[0.06, 0.14, 0.02]} radius={0.005} material={IRON} position={[-0.38, 0.88, 0.07]} />
        {[0.5, 1.6].map((y) => (
          <RBox key={y} size={[0.95, 0.06, 0.02]} radius={0.005} material={IRON} position={[0, y, 0.05]} />
        ))}
        <mesh material={IRON} position={[-0.38, 1.0, 0.08]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.05, 0.012, 8, 16]} />
        </mesh>
      </group>
      {/* the gilded frame and the glass box, left leaning on the steps */}
      <group position={[0.25, 0.36 + 0.18 * 2, -0.75]} rotation={[-0.5, 0.15, 0.02]}>
        <GildedFrame w={0.98} h={1.26} border={0.11} empty position={[0, 0.5, 0]} />
      </group>
      <group position={[-0.35, 0.18 * 4 + 0.36, -1.35]} rotation={[-0.55, -0.2, 0]}>
        <mesh position={[0, 0.5, 0.04]}>
          <boxGeometry args={[0.9, 1.15, 0.08]} />
          <meshPhysicalMaterial color="#DDEEF2" transparent opacity={0.25} roughness={0.05} userData={{keep: true}} />
        </mesh>
      </group>
    </group>
  );
};

// ======================================================================================================
// D. Vincenzo's attic room: sloping ceiling, iron bed, washstand, the wooden trunk
// ======================================================================================================
export const Trunk = ({position, rotation, open = false, withPainting = false}) => {
  const M = useMemo(() => ({wood: std({map: darkWood(), color: '#A87A50', roughness: 0.7}), band: IRON, lining: std({color: '#6A3A2A', roughness: 0.95})}), []);
  return (
    <group position={position} rotation={rotation}>
      <RBox size={[0.95, 0.5, 0.55]} radius={0.03} material={M.wood} position={[0, 0.25, 0]} />
      {[-0.32, 0.32].map((x) => (
        <RBox key={x} size={[0.05, 0.52, 0.57]} radius={0.01} material={M.band} position={[x, 0.25, 0]} />
      ))}
      {open && <RBox size={[0.88, 0.04, 0.48]} radius={0.01} material={M.lining} position={[0, 0.48, 0]} />}
      <group position={[0, 0.5, -0.27]} rotation={[open ? -1.9 : 0, 0, 0]}>
        <RBox size={[0.95, 0.06, 0.55]} radius={0.03} material={M.wood} position={[0, 0.03, 0.27]} />
      </group>
      {open && withPainting && (
        <PaintingImg art="mona" w={0.53} h={0.77} position={[0, 0.505, 0.02]} rotation={[-Math.PI / 2, 0, 0]} />
      )}
    </group>
  );
};
export const AtticRoom = () => {
  const M = useMemo(
    () => ({
      wall: std({map: (() => { const t = wallpaper('#C8B890', '#B8A478').clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2); t.needsUpdate = true; return t; })(), roughness: 0.95}),
      floor: std({map: (() => { const t = boards().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); t.needsUpdate = true; return t; })(), roughness: 0.8}),
      ceil: std({color: '#D8CDB0', roughness: 0.95}),
      blanket: std({color: '#6A6E7A', roughness: 1}),
      sheet: std({color: '#E8E2D4', roughness: 1}),
      china: std({color: '#F2EEE6', roughness: 0.3}),
      win: keep(new THREE.MeshBasicMaterial({color: new THREE.Color(1.4, 1.45, 1.55), toneMapped: false})),
    }),
    [],
  );
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={M.floor} receiveShadow position={[0, 0, 0.5]}>
        <planeGeometry args={[4.4, 4]} />
      </mesh>
      {/* back wall and left wall; a low knee wall on the right, the roof slopes down to it */}
      <mesh position={[0, 1.4, -1.5]} material={M.wall} receiveShadow>
        <planeGeometry args={[4.4, 2.8]} />
      </mesh>
      <mesh position={[-2.2, 1.4, 0.5]} rotation={[0, Math.PI / 2, 0]} material={M.wall} receiveShadow>
        <planeGeometry args={[4, 2.8]} />
      </mesh>
      <mesh position={[2.2, 0.6, 0.5]} rotation={[0, -Math.PI / 2, 0]} material={M.wall} receiveShadow>
        <planeGeometry args={[4, 1.2]} />
      </mesh>
      <RBox size={[2.6, 0.06, 4.4]} radius={0.01} material={M.ceil} position={[-0.9, 2.83, 0.5]} />
      <group position={[1.3, 2.0, 0.5]} rotation={[0, 0, -0.727]}>
        <RBox size={[2.42, 0.06, 4.4]} radius={0.01} material={M.ceil} position={[0, 0, 0]} />
        {/* roof beams */}
        {[-1.4, -0.2, 1.0].map((z) => (
          <RBox key={z} size={[2.42, 0.12, 0.1]} radius={0.01} material={std({map: darkWood(), color: '#A87A50', roughness: 0.8})} position={[0, -0.08, z]} />
        ))}
        {/* the small roof window, grey daylight */}
        <mesh position={[0.1, -0.035, -0.6]} rotation={[Math.PI / 2, 0, 0]} material={M.win}>
          <planeGeometry args={[0.6, 0.5]} />
        </mesh>
      </group>
      {/* iron bed against the back wall */}
      <group position={[-0.9, 0, -1.0]}>
        <RBox size={[1.9, 0.25, 0.9]} radius={0.06} material={M.blanket} position={[0, 0.5, 0]} />
        <RBox size={[0.45, 0.12, 0.7]} radius={0.05} material={M.sheet} position={[-0.68, 0.68, 0]} />
        {[-0.95, 0.95].map((x) => (
          <group key={x}>
            <mesh material={IRON} position={[x, x < 0 ? 0.6 : 0.45, -0.42]}>
              <cylinderGeometry args={[0.022, 0.022, x < 0 ? 1.2 : 0.9, 8]} />
            </mesh>
            <mesh material={IRON} position={[x, x < 0 ? 0.6 : 0.45, 0.42]}>
              <cylinderGeometry args={[0.022, 0.022, x < 0 ? 1.2 : 0.9, 8]} />
            </mesh>
            <mesh material={IRON} position={[x, x < 0 ? 1.15 : 0.86, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.018, 0.018, 0.84, 8]} />
            </mesh>
            {[-0.28, -0.14, 0, 0.14, 0.28].map((z) => (
              <mesh key={z} material={IRON} position={[x, x < 0 ? 0.85 : 0.7, z]}>
                <cylinderGeometry args={[0.01, 0.01, x < 0 ? 0.6 : 0.32, 6]} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
      {/* washstand with a basin and jug */}
      <group position={[-1.9, 0, 0.9]}>
        <RBox size={[0.5, 0.8, 0.6]} radius={0.02} material={std({map: darkWood(), color: '#A87A50', roughness: 0.7})} position={[0, 0.4, 0]} />
        <mesh material={M.china} position={[0, 0.86, 0]}>
          <cylinderGeometry args={[0.2, 0.12, 0.1, 20]} />
        </mesh>
        <mesh material={M.china} position={[0.05, 1.0, -0.1]}>
          <cylinderGeometry args={[0.06, 0.08, 0.26, 16]} />
        </mesh>
      </group>
      {/* the trunk at the foot of the bed: where the most wanted painting in the world was hidden */}
      <Trunk position={[-0.15, 0, 0.2]} rotation={[0, 0.25, 0]} />
    </group>
  );
};

// ======================================================================================================
// F. the Florence hotel room: striped wallpaper, a bed, the trunk open on it, shutters onto the roofs
// ======================================================================================================
const florenceView = () =>
  tex('florenceView', 512, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#9CC0E0');
    g.addColorStop(0.6, '#E8D8C0');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    const r = rng(41);
    // far hills
    c.fillStyle = '#A8B49A';
    c.beginPath();
    c.moveTo(0, h * 0.62);
    c.quadraticCurveTo(w * 0.3, h * 0.52, w * 0.6, h * 0.6);
    c.quadraticCurveTo(w * 0.85, h * 0.66, w, h * 0.56);
    c.lineTo(w, h);
    c.lineTo(0, h);
    c.fill();
    // the cathedral: a long body, then the octagonal drum, then the ribbed dome, then the small white lantern
    const dx = w * 0.6, base = h * 0.6;
    c.fillStyle = '#E2D2B4';
    c.fillRect(dx - 150, base, 300, h - base);
    c.fillStyle = '#D8C6A4';
    c.fillRect(dx - 62, base - 46, 124, 50);
    c.fillStyle = 'rgba(80,60,40,0.35)';
    for (let k = -2; k <= 2; k++) c.fillRect(dx + k * 24 - 5, base - 36, 10, 20);
    const dg = c.createLinearGradient(dx - 60, 0, dx + 60, 0);
    dg.addColorStop(0, '#D06A44');
    dg.addColorStop(1, '#9A4026');
    c.fillStyle = dg;
    c.beginPath();
    c.moveTo(dx - 60, base - 44);
    c.bezierCurveTo(dx - 58, base - 110, dx - 22, base - 132, dx, base - 136);
    c.bezierCurveTo(dx + 22, base - 132, dx + 58, base - 110, dx + 60, base - 44);
    c.closePath();
    c.fill();
    c.strokeStyle = '#F2EEE6';
    c.lineWidth = 3;
    [-0.6, 0, 0.6].forEach((k) => {
      c.beginPath();
      c.moveTo(dx + k * 60, base - 44);
      c.quadraticCurveTo(dx + k * 40, base - 110, dx, base - 136);
      c.stroke();
    });
    c.fillStyle = '#F2EEE6';
    c.fillRect(dx - 8, base - 156, 16, 22);
    c.beginPath();
    c.moveTo(dx - 9, base - 156);
    c.lineTo(dx, base - 172);
    c.lineTo(dx + 9, base - 156);
    c.fill();
    // the bell tower beside it
    c.fillStyle = '#EAE0CC';
    c.fillRect(dx - 150, base - 120, 34, 160);
    c.fillStyle = '#B85A3A';
    c.fillRect(dx - 152, base - 124, 38, 6);
    // near houses with red-tile roofs, in front of the cathedral base
    for (let i = 0; i < 9; i++) {
      const x = i * 62 - 20 + r() * 20, bw = 70 + r() * 30, bh = 70 + r() * 70;
      c.fillStyle = ['#D8B890', '#E8CCA0', '#C8A070'][i % 3];
      c.fillRect(x, h - bh, bw, bh);
      c.fillStyle = 'rgba(60,40,30,0.5)';
      for (let k = 0; k < 2; k++) c.fillRect(x + 14 + k * 30, h - bh + 22, 10, 16);
      c.fillStyle = '#B85A3A';
      c.beginPath();
      c.moveTo(x - 6, h - bh);
      c.lineTo(x + bw / 2, h - bh - 20);
      c.lineTo(x + bw + 6, h - bh);
      c.fill();
    }
  });
export const HotelRoom = () => {
  const M = useMemo(
    () => ({
      wall: std({map: (() => { const t = wallpaper('#D8CC9A', '#C2B47A', 7).clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 2); t.needsUpdate = true; return t; })(), roughness: 0.95}),
      floor: std({color: '#9A5A3A', roughness: 0.7}),
      tile: std({map: tex('tilesV2', 256, 256, (c, w, h) => { for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 32) { c.fillStyle = (x + y) % 64 ? '#8E7462' : '#6E5A4E'; c.fillRect(x, y, 31, 31); c.fillStyle = 'rgba(255,240,220,0.05)'; c.fillRect(x + 3, y + 3, 12, 6); } }), roughness: 0.6}),
      bed: std({color: '#EDE6D6', roughness: 1}),
      wood: std({map: darkWood(), color: '#9A6A40', roughness: 0.6}),
      shutter: std({color: '#3E6A4A', roughness: 0.8}),
    }),
    [],
  );
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, 0, 0.6]}>
        <planeGeometry args={[5, 4.2]} />
        <meshStandardMaterial map={(() => { const t = M.tile.map.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 5); t.needsUpdate = true; return t; })()} roughness={0.6} userData={{keep: true}} />
      </mesh>
      <mesh position={[0, 1.6, -1.5]} material={M.wall} receiveShadow>
        <planeGeometry args={[5, 3.2]} />
      </mesh>
      <mesh position={[2.5, 1.6, 0.6]} rotation={[0, -Math.PI / 2, 0]} material={M.wall} receiveShadow>
        <planeGeometry args={[4.2, 3.2]} />
      </mesh>
      <mesh position={[-2.5, 1.6, 0.6]} rotation={[0, Math.PI / 2, 0]} material={M.wall} receiveShadow>
        <planeGeometry args={[4.2, 3.2]} />
      </mesh>
      <RBox size={[5, 0.12, 0.04]} radius={0.01} material={M.wood} position={[0, 0.06, -1.48]} />
      {/* tall window with green shutters open, the city behind */}
      <group position={[1.35, 1.55, -1.49]} rotation={[0, 0, 0]}>
        <mesh position={[0, 0, 0.012]}>
          <planeGeometry args={[1.0, 1.8]} />
          <meshBasicMaterial map={florenceView()} toneMapped={false} />
        </mesh>
        {[-1, 1].map((sd) => (
          <RBox key={sd} size={[0.5, 1.8, 0.04]} radius={0.01} material={M.shutter} position={[sd * 0.82, 0, 0.04]} />
        ))}
        <RBox size={[1.16, 0.06, 0.14]} radius={0.01} material={M.wood} position={[0, -0.93, 0.06]} />
        <RBox size={[1.16, 0.06, 0.06]} radius={0.01} material={M.wood} position={[0, 0.93, 0.03]} />
        {[-0.55, 0.55].map((x) => <RBox key={x} size={[0.06, 1.9, 0.06]} radius={0.01} material={M.wood} position={[x, 0, 0.03]} />)}
        <RBox size={[0.03, 1.8, 0.03]} radius={0.005} material={M.wood} position={[0, 0, 0.03]} />
      </group>
      {/* the bed, a wooden headboard */}
      <group position={[-0.7, 0, -0.5]}>
        {[[-0.68, -0.9], [0.68, -0.9], [-0.68, 0.9], [0.68, 0.9]].map(([x, z]) => (
          <mesh key={x + '' + z} material={M.wood} position={[x, 0.15, z]}>
            <boxGeometry args={[0.07, 0.3, 0.07]} />
          </mesh>
        ))}
        <RBox size={[1.4, 0.26, 1.9]} radius={0.06} material={M.bed} position={[0, 0.4, 0]} />
        <RBox size={[1.44, 0.08, 1.2]} radius={0.04} material={std({color: '#7A2E2A', roughness: 1})} position={[0, 0.55, 0.3]} />
        <RBox size={[1.1, 0.14, 0.38]} radius={0.06} material={M.bed} position={[0, 0.6, -0.7]} />
        <RBox size={[1.5, 1.2, 0.08]} radius={0.02} material={M.wood} position={[0, 0.6, -0.98]} />
      </group>
      {/* the trunk, open on the bed: the Mona Lisa inside */}
      <Trunk position={[-0.7, 0.59, -0.15]} rotation={[0, 0, 0]} open withPainting />
      {/* a small table, a lamp */}
      <RBox size={[0.6, 0.05, 0.5]} radius={0.01} material={M.wood} position={[-2.0, 0.75, -1.1]} />
      <mesh position={[-2.0, 0.37, -1.1]} material={M.wood}>
        <cylinderGeometry args={[0.04, 0.06, 0.74, 10]} />
      </mesh>
      <mesh position={[-2.0, 1.0, -1.1]}>
        <cylinderGeometry args={[0.1, 0.16, 0.2, 16, 1, true]} />
        <meshStandardMaterial color="#E8D8A8" side={THREE.DoubleSide} emissive="#FFD890" emissiveIntensity={0.6} />
      </mesh>
      <pointLight position={[-2.0, 1.0, -1.0]} color="#FFD8A0" intensity={2} distance={4} />
    </group>
  );
};

// ======================================================================================================
// approval stills (16:9)
// ======================================================================================================
const person = (k, p, pose, rot = 0) => <InkPerson3D key={k + p.join()} spec={INK_MONA[k]} pose={pose || MONA_POSES[k]} position={p} rotY={rot} />;
const VIEWS = {
  // A1: the room with her on the wall, the artist arriving with his paint box
  salon: {cam: {pos: [1.6, 1.7, 6.6], tgt: [0, 2.0, -1], fov: 40}, expo: 0.95},
  // A2: four empty hooks; the artist stares, the guard shrugs
  empty: {cam: {pos: [0.7, 1.55, 5.6], tgt: [0, 1.75, -1], fov: 40}, expo: 0.95},
  // B: the back stairs, the frame left on the steps, the plumber opening the locked door for Vincenzo
  stairs: {cam: {pos: [-0.25, 1.45, 4.3], tgt: [0.05, 1.3, -1.0], fov: 50}, expo: 1.0},
  // D: the attic room, the police asking questions next to the trunk
  attic: {cam: {pos: [0.2, 1.45, 3.6], tgt: [-0.3, 0.95, -0.6], fov: 50}, expo: 1.0},
  // F: the Florence hotel room, the trunk open on the bed, the museum boss studying her
  hotel: {cam: {pos: [0.0, 1.7, 3.5], tgt: [-0.4, 0.95, -0.5], fov: 50}, expo: 1.0},
};
export const MonaSet = ({view = 'salon'}) => {
  const V = VIEWS[view];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ThreeCanvas width={1920} height={1080} shadows gl={{antialias: true, preserveDrawingBuffer: true, toneMappingExposure: V.expo}} dpr={1.5}>
        <Gate />
        <Cam {...V.cam} />
        <EnvLight intensity={0.3} />
        {(view === 'salon' || view === 'empty') && (
          <group>
            <hemisphereLight args={['#FFF0D8', '#5A3A28', 0.55]} />
            {/* soft daylight from the skylight above, warm */}
            <directionalLight position={[1.5, 9, 4]} intensity={2.4} color="#FFE8C8" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-bias={-0.0004} />
            <pointLight position={[0, 4.5, 2]} color="#FFE0B0" intensity={12} distance={12} />
          </group>
        )}
        {view === 'stairs' && (
          <group>
            <hemisphereLight args={['#DDE6F0', '#4A4036', 0.45]} />
            <directionalLight position={[-3, 5, -3]} intensity={1.8} color="#DCE8F8" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-bias={-0.0004} />
            <pointLight position={[0, 2.4, 2]} color="#FFE0B0" intensity={6} distance={7} />
          </group>
        )}
        {view === 'attic' && (
          <group>
            <hemisphereLight args={['#E8EEF4', '#5A4A38', 0.5]} />
            <directionalLight position={[3, 5, 1]} intensity={2.0} color="#E6EEF8" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} shadow-bias={-0.0004} />
            <pointLight position={[0, 2.2, 1.5]} color="#FFE0B0" intensity={4} distance={6} />
          </group>
        )}
        {view === 'hotel' && (
          <group>
            <hemisphereLight args={['#FFF4E0', '#6A4A30', 0.5]} />
            <directionalLight position={[6, 4, 0.5]} intensity={2.6} color="#FFE6C0" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} shadow-bias={-0.0004} />
            <pointLight position={[0, 2.4, 1.5]} color="#FFE0B0" intensity={3} distance={6} />
          </group>
        )}
        <ToonCtx.Provider value={false}>
          <LitWorld wear={false}>
            {view === 'salon' && <SalonCarre />}
            {view === 'empty' && <SalonCarre empty />}
            {view === 'stairs' && <BackStairs />}
            {view === 'attic' && <AtticRoom />}
            {view === 'hotel' && <HotelRoom />}
          </LitWorld>
        </ToonCtx.Provider>
        {view === 'salon' && [person('artist', [1.3, 0, 1.5], {...MONA_POSES.artist, expr: 'happy'}, -0.6)]}
        {view === 'empty' && [person('artist', [0.9, 0, 1.2], MONA_POSES.artist, -0.4), person('guard', [-1.1, 0, 1.0], {...MONA_POSES.guard, expr: 'worried', armL: [60, -40], armR: [60, -40]}, 0.45)]}
        {view === 'stairs' && [person('plumber', [0.3, 0, 2.2], {...MONA_POSES.plumber, armR: [70, -20], propR: null}, -0.9), person('vincenzo', [-0.3, 0, 1.3], {...MONA_POSES.vincenzo, expr: 'worried'}, 0.5)]}
        {view === 'attic' && [person('policeOld', [0.75, 0, 0.55], {...MONA_POSES.policeOld, expr: 'neutral'}, -0.7), person('policeYoung', [1.35, 0, 0.0], MONA_POSES.policeYoung, -0.8), person('vincenzoSuit', [-1.15, 0, 0.75], {...MONA_POSES.vincenzoSuit, expr: 'neutral'}, 0.5)]}
        {view === 'hotel' && [person('boss', [0.35, 0, 0.3], {...MONA_POSES.boss, expr: 'shocked'}, -0.9), person('dealer', [1.1, 0, 0.75], MONA_POSES.dealer, -0.6), person('vincenzoSuit', [-1.75, 0, 0.55], {...MONA_POSES.vincenzoSuit, expr: 'happy'}, 0.6)]}
        <EffectComposer multisampling={0}>
          <N8AO aoRadius={0.6} intensity={2.5} distanceFalloff={0.6} halfRes quality="high" color="#2A1C18" />
          <Bloom intensity={0.35} luminanceThreshold={0.92} mipmapBlur />
          <Knee />
          <Vignette offset={0.3} darkness={0.4} />
        </EffectComposer>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
