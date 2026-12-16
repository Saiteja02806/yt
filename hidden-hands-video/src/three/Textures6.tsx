// @ts-nocheck
// Episode 6 rich surface textures (user, 18 Nov 2026: "the texture was still not good… in Ricks the texture was so
// rich"). Every surface gets a colour map AND a bump map drawn from the same marks, so grain, cracks, pits and
// pebble edges catch the light. All materials are marked userData.keep so LitWorld never replaces them.
// Close-up target: Ricks railway frame (rick (2).mp4 @ 55 s): pale bleached sleepers with grain and cracks, a rusty
// rail web under a polished head, bolted joint plates, a dense bed of rounded multicoloured pebbles with dark gaps.
import * as THREE from 'three';
import {rng} from './BrazilSets';

const make = (w, h, draw) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const b = document.createElement('canvas');
  b.width = w;
  b.height = h;
  draw(c.getContext('2d'), b.getContext('2d'), w, h);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  const bump = new THREE.CanvasTexture(b);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  return {map, bump};
};
const keep = (m) => {
  m.userData.keep = true;
  return m;
};
const C = {};
const once = (k, f) => C[k] || (C[k] = f());

// ---------- weathered sleeper wood: grain along the length, cracks, end splits, bleached grey-brown ----------
// rotate = true draws the grain across the canvas width (for faces whose length runs along u)
const woodSet = (seed, rotate) =>
  make(rotate ? 1024 : 256, rotate ? 256 : 1024, (c, b, w, h) => {
    const r = rng(seed);
    const L = rotate ? w : h, Wd = rotate ? h : w;
    const at = (along, across) => (rotate ? [along, across] : [across, along]);
    c.fillStyle = '#9A8C7A';
    c.fillRect(0, 0, w, h);
    b.fillStyle = '#808080';
    b.fillRect(0, 0, w, h);
    // broad tone bands along the grain
    for (let i = 0; i < 14; i++) {
      const a = r() * Wd, bw = 6 + r() * 30;
      c.fillStyle = r() > 0.5 ? 'rgba(70,58,46,0.18)' : 'rgba(200,190,170,0.16)';
      const [x, y] = at(0, a);
      rotate ? c.fillRect(0, a, L, bw) : c.fillRect(a, 0, bw, L);
    }
    // fine grain lines, gently wavy
    for (let i = 0; i < 70; i++) {
      const a0 = r() * Wd, amp = 2 + r() * 6, f = 0.004 + r() * 0.01, ph = r() * 6;
      const col = r() > 0.4 ? 'rgba(60,48,38,0.35)' : 'rgba(225,215,195,0.25)';
      c.strokeStyle = col;
      c.lineWidth = 1 + r() * 1.6;
      b.strokeStyle = 'rgba(40,40,40,0.5)';
      b.lineWidth = 1.5;
      c.beginPath();
      b.beginPath();
      for (let s = 0; s <= L; s += 8) {
        const q = a0 + Math.sin(s * f + ph) * amp;
        const [x, y] = at(s, q);
        s ? (c.lineTo(x, y), b.lineTo(x, y)) : (c.moveTo(x, y), b.moveTo(x, y));
      }
      c.stroke();
      b.stroke();
    }
    // knots
    for (let i = 0; i < 2; i++) {
      const [x, y] = at(r() * L, r() * Wd);
      for (let k = 5; k > 0; k--) {
        c.strokeStyle = `rgba(60,44,32,${0.12 * k})`;
        c.lineWidth = 2;
        c.beginPath();
        c.ellipse(x, y, k * 4 * (rotate ? 1.8 : 1), k * 4 * (rotate ? 1 : 1.8), 0, 0, Math.PI * 2);
        c.stroke();
      }
    }
    // deep cracks (dark in colour, low in bump) and end splits
    for (let i = 0; i < 6; i++) {
      const a0 = r() * Wd, s0 = r() * L * 0.8, len = L * (0.1 + r() * 0.35);
      c.strokeStyle = 'rgba(30,22,16,0.75)';
      c.lineWidth = 1.5 + r() * 2.5;
      b.strokeStyle = '#202020';
      b.lineWidth = 3;
      c.beginPath();
      b.beginPath();
      for (let s = 0; s <= len; s += 10) {
        const [x, y] = at(s0 + s, a0 + (r() - 0.5) * 3);
        s ? (c.lineTo(x, y), b.lineTo(x, y)) : (c.moveTo(x, y), b.moveTo(x, y));
      }
      c.stroke();
      b.stroke();
    }
    // grime toward the ends and dark rail-plate stains
    for (let i = 0; i < 40; i++) {
      const [x, y] = at(r() * L, r() * Wd);
      c.fillStyle = 'rgba(50,40,30,0.12)';
      c.beginPath();
      c.arc(x, y, 3 + r() * 12, 0, 6.3);
      c.fill();
    }
  });
const endGrain = () =>
  once('endgrain', () =>
    make(256, 256, (c, b, w, h) => {
      const r = rng(77);
      c.fillStyle = '#8A7A66';
      c.fillRect(0, 0, w, h);
      b.fillStyle = '#808080';
      b.fillRect(0, 0, w, h);
      for (let k = 14; k > 0; k--) {
        c.strokeStyle = k % 2 ? 'rgba(60,46,34,0.35)' : 'rgba(190,175,150,0.25)';
        c.lineWidth = 3;
        c.beginPath();
        c.ellipse(w * 0.4, h * 0.6, k * 14, k * 10, 0.2, 0, Math.PI * 2);
        c.stroke();
      }
      c.strokeStyle = 'rgba(25,18,12,0.8)';
      c.lineWidth = 3;
      b.strokeStyle = '#202020';
      b.lineWidth = 4;
      for (let i = 0; i < 3; i++) {
        const a = r() * 6.3;
        c.beginPath();
        b.beginPath();
        c.moveTo(w * 0.4, h * 0.6);
        b.moveTo(w * 0.4, h * 0.6);
        c.lineTo(w * 0.4 + Math.cos(a) * 120, h * 0.6 + Math.sin(a) * 90);
        b.lineTo(w * 0.4 + Math.cos(a) * 120, h * 0.6 + Math.sin(a) * 90);
        c.stroke();
        b.stroke();
      }
    }),
  );
// four sleeper looks (tints and seeds) as material arrays in BoxGeometry face order: +x, -x, +y, -y, +z, -z
const TINTS = ['#FFFFFF', '#E8E2D8', '#D6CCBC', '#F2EEE6'];
export const sleeperMats = (k) =>
  once('sleeper' + k, () => {
    const along = woodSet(11 + k * 7, false); // grain along v (top/bottom: v runs along the 2.5 m length)
    const side = woodSet(31 + k * 7, true); // grain along u (the long side faces)
    const end = endGrain();
    const m = (set, rough = 0.92) => keep(new THREE.MeshStandardMaterial({map: set.map, bumpMap: set.bump, bumpScale: 0.025, color: TINTS[k % 4], roughness: rough}));
    const top = m(along), sd = m(side), en = m(end);
    // a material ARRAY must itself be marked kept, or LitWorld rebuilds it into a broken shader
    return Object.assign([sd, sd, top, top, en, en], {userData: {keep: true}});
  });

// ---------- rail steel: dark steel, a rusty web and foot with streaks and pits; a polished head ----------
const railSteel = () =>
  once('railsteel', () =>
    make(1024, 128, (c, b, w, h) => {
      const r = rng(5);
      c.fillStyle = '#4A4440';
      c.fillRect(0, 0, w, h);
      b.fillStyle = '#808080';
      b.fillRect(0, 0, w, h);
      for (let i = 0; i < 90; i++) {
        const x = r() * w, y = r() * h, rw = 20 + r() * 90, rh = 6 + r() * 30;
        const g = c.createRadialGradient(x, y, 0, x, y, rw);
        g.addColorStop(0, r() > 0.4 ? 'rgba(150,80,40,0.55)' : 'rgba(110,60,34,0.5)');
        g.addColorStop(1, 'rgba(110,60,34,0)');
        c.fillStyle = g;
        c.fillRect(x - rw, y - rh, rw * 2, rh * 2);
      }
      for (let i = 0; i < 900; i++) {
        const x = r() * w, y = r() * h, s = 1 + r() * 2.5;
        c.fillStyle = r() > 0.5 ? 'rgba(30,24,20,0.5)' : 'rgba(170,100,50,0.45)';
        c.fillRect(x, y, s, s);
        b.fillStyle = r() > 0.5 ? '#5A5A5A' : '#A0A0A0';
        b.fillRect(x, y, s, s);
      }
      for (let i = 0; i < 60; i++) {
        const x = r() * w;
        c.strokeStyle = 'rgba(120,64,30,0.35)';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x + (r() - 0.5) * 6, h);
        c.stroke();
      }
    }),
  );
const railHead = () =>
  once('railhead', () =>
    make(1024, 64, (c, b, w, h) => {
      const r = rng(9);
      c.fillStyle = '#B8BCC0';
      c.fillRect(0, 0, w, h);
      b.fillStyle = '#808080';
      b.fillRect(0, 0, w, h);
      // a bright running band, darker oxidised edges, fine longitudinal scratches
      c.fillStyle = 'rgba(90,80,72,0.55)';
      c.fillRect(0, 0, w, h * 0.18);
      c.fillRect(0, h * 0.82, w, h * 0.18);
      for (let i = 0; i < 260; i++) {
        const y = r() * h, x = r() * w, l = 20 + r() * 160;
        c.strokeStyle = r() > 0.5 ? 'rgba(255,255,255,0.35)' : 'rgba(80,80,84,0.3)';
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + l, y + (r() - 0.5));
        c.stroke();
      }
    }),
  );
const RAILS = {};
export const railMats = (len) => {
  const k = Math.max(1, Math.round(len / 1.5));
  if (!RAILS[k]) {
    const rep = (set) => {
      const m = set.map.clone(), b = set.bump.clone();
      [m, b].forEach((t) => {
        t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.repeat.set(k, 1);
        t.needsUpdate = true;
      });
      return {map: m, bump: b};
    };
    const s = rep(railSteel()), hd = rep(railHead());
    RAILS[k] = {
      steel: keep(new THREE.MeshStandardMaterial({map: s.map, bumpMap: s.bump, bumpScale: 0.02, metalness: 0.65, roughness: 0.6})),
      head: keep(new THREE.MeshStandardMaterial({map: hd.map, bumpMap: hd.bump, bumpScale: 0.01, metalness: 0.9, roughness: 0.3})),
    };
  }
  return RAILS[k];
};
export const fishplateMat = () => once('fishplate', () => keep(new THREE.MeshStandardMaterial({map: railSteel().map, bumpMap: railSteel().bump, bumpScale: 0.03, color: '#E0B8A0', metalness: 0.6, roughness: 0.6})));
export const boltMat = () => once('bolt', () => keep(new THREE.MeshStandardMaterial({color: '#5A4A40', metalness: 0.7, roughness: 0.5})));

// ---------- the ballast bed beneath the stones: tightly packed pebbles with dark crevices ----------
export const pebbleBed = () =>
  once('pebblebed', () => {
    const s = make(512, 512, (c, b, w, h) => {
      const r = rng(23);
      c.fillStyle = '#3A3530';
      c.fillRect(0, 0, w, h);
      b.fillStyle = '#202020';
      b.fillRect(0, 0, w, h);
      const pal = ['#B8B2A8', '#8E8A84', '#6E6A66', '#A86A50', '#C8B8A0', '#D8D4CC', '#7A5E4E', '#5A5E64', '#9A9086'];
      for (let i = 0; i < 1400; i++) {
        const x = r() * w, y = r() * h, rx = 5 + r() * 9, ry = 4 + r() * 7, a = r() * 3;
        const col = pal[Math.floor(r() * pal.length)];
        c.fillStyle = col;
        c.beginPath();
        c.ellipse(x, y, rx, ry, a, 0, 6.3);
        c.fill();
        c.fillStyle = 'rgba(255,255,255,0.18)';
        c.beginPath();
        c.ellipse(x - rx * 0.3, y - ry * 0.3, rx * 0.45, ry * 0.4, a, 0, 6.3);
        c.fill();
        const g = b.createRadialGradient(x, y, 0, x, y, rx);
        g.addColorStop(0, '#E0E0E0');
        g.addColorStop(1, '#404040');
        b.fillStyle = g;
        b.beginPath();
        b.ellipse(x, y, rx, ry, a, 0, 6.3);
        b.fill();
      }
    });
    return s;
  });
export const pebbleBedMat = (repX, repY = 1) => {
  const k = 'bedmat' + Math.round(repX) + 'x' + repY;
  return once(k, () => {
    const s = pebbleBed();
    const m = s.map.clone(), b = s.bump.clone();
    [m, b].forEach((t) => {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(repX, repY);
      t.needsUpdate = true;
    });
    return keep(new THREE.MeshStandardMaterial({map: m, bumpMap: b, bumpScale: 0.04, roughness: 1}));
  });
};
// granite speckle for the 3D stones (their instance colour tints it)
export const stoneSpeckle = () =>
  once('speckle', () =>
    make(128, 128, (c, b, w, h) => {
      const r = rng(41);
      c.fillStyle = '#D8D4CE';
      c.fillRect(0, 0, w, h);
      b.fillStyle = '#808080';
      b.fillRect(0, 0, w, h);
      for (let i = 0; i < 700; i++) {
        const x = r() * w, y = r() * h, s = 1 + r() * 2;
        c.fillStyle = ['rgba(60,56,52,0.45)', 'rgba(255,255,255,0.5)', 'rgba(150,110,90,0.4)'][i % 3];
        c.fillRect(x, y, s, s);
        b.fillStyle = r() > 0.5 ? '#606060' : '#A8A8A8';
        b.fillRect(x, y, s, s);
      }
    }),
  );
export const BALLAST_COLORS = ['#B8B2A8', '#8E8A84', '#6E6A66', '#B07058', '#C8B8A0', '#DCD8D0', '#7A5E4E', '#5A5E64', '#9A9086', '#A8826A'];

// ---------- orange spray marks on sleepers (the crew marked what to take) ----------
export const sprayMark = (seed) =>
  once('spraymark' + seed, () => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d');
    const r = rng(seed);
    g.strokeStyle = 'rgba(255,106,26,0.9)';
    g.shadowColor = 'rgba(255,106,26,0.7)';
    g.shadowBlur = 8;
    g.lineWidth = 16;
    g.lineCap = 'round';
    if (seed % 2) {
      g.beginPath();
      g.moveTo(50, 50);
      g.lineTo(206, 206);
      g.moveTo(206, 50);
      g.lineTo(50, 206);
      g.stroke();
    } else {
      g.beginPath();
      g.moveTo(40, 128);
      g.lineTo(216, 128);
      g.moveTo(170, 84);
      g.lineTo(216, 128);
      g.lineTo(170, 172);
      g.stroke();
    }
    for (let i = 0; i < 60; i++) {
      g.fillStyle = 'rgba(255,106,26,0.5)';
      g.fillRect(r() * 256, r() * 256, 2, 2);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return keep(new THREE.MeshStandardMaterial({map: t, transparent: true, depthWrite: false, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2}));
  });

// ---------- relief maps for the bridge, the stone bases and the ground ----------
// steel members: raised rivet rows along both flanges, paint-chip edges, pitting
export const steelBump = () =>
  once('steelbump', () => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const g = c.getContext('2d');
    const r = rng(61);
    g.fillStyle = '#808080';
    g.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 1600; i++) {
      g.fillStyle = r() > 0.5 ? '#6A6A6A' : '#949494';
      g.fillRect(r() * 512, r() * 256, 2, 2);
    }
    for (let i = 0; i < 18; i++) {
      const x = r() * 512, y = r() * 256, rw = 20 + r() * 50, rh = 10 + r() * 24;
      g.strokeStyle = '#B0B0B0';
      g.lineWidth = 3;
      g.beginPath();
      g.ellipse(x, y, rw, rh, r() * 3, 0, 6.3);
      g.stroke();
      g.fillStyle = '#707070';
      g.beginPath();
      g.ellipse(x, y, rw - 3, rh - 3, 0, 0, 6.3);
      g.fill();
    }
    for (let x = 10; x < 512; x += 22)
      [12, 244].forEach((y) => {
        const gr = g.createRadialGradient(x, y, 0, x, y, 6);
        gr.addColorStop(0, '#FFFFFF');
        gr.addColorStop(1, '#808080');
        g.fillStyle = gr;
        g.beginPath();
        g.arc(x, y, 6, 0, 6.3);
        g.fill();
      });
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  });
// dressed stone blocks: raised faces, sunken mortar joints, chisel marks
export const stoneBump = () =>
  once('stonebump', () => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d');
    const r = rng(62);
    g.fillStyle = '#303030';
    g.fillRect(0, 0, 512, 512);
    for (let row = 0; row < 8; row++)
      for (let col = 0; col < 6; col++) {
        const x = col * 104 + (row % 2) * 52 - 52, y = row * 64;
        const gr = g.createLinearGradient(x, y, x, y + 58);
        gr.addColorStop(0, '#C8C8C8');
        gr.addColorStop(1, '#989898');
        g.fillStyle = gr;
        g.fillRect(x + 4, y + 4, 96, 56);
        for (let k = 0; k < 30; k++) {
          g.fillStyle = r() > 0.5 ? '#888888' : '#D8D8D8';
          g.fillRect(x + 6 + r() * 90, y + 6 + r() * 50, 3, 2);
        }
      }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(1, 2);
    return t;
  });
// ground: clumps and blades so the grass catches the low sun
export const grassBump = () =>
  once('grassbump', () => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d');
    const r = rng(63);
    g.fillStyle = '#808080';
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 9000; i++) {
      const x = r() * 512, y = r() * 512;
      g.strokeStyle = r() > 0.5 ? '#B8B8B8' : '#505050';
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (r() - 0.5) * 4, y - 5 - r() * 6);
      g.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(130, 130);
    return t;
  });
