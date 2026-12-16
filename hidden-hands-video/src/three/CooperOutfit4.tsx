// @ts-nocheck
// Cooper's layered outfit (17 Nov 2026), built to skills hidden-hands-asset-design + hidden-hands-character-design.
// PROTOTYPE for LookLab: plugs into Toon4 through its `tool` slot (body space) and a look override, so toon4.tsx is
// untouched. Characters stay toon with ink (approved lit-world look); only the build of the clothes changes.
//
// Outfit spec (role: 1971 hijacker in a business suit; signature: wraparound dark glasses + black clip-on tie with a
// pearl tie pin, both from the case file)
//   layer 1 shirt: the Toon4 body itself in shirt white (#ECE8DF), 3D collar points either side of the knot
//   layer 2 tie: 3D knot + tapered blade, near-black, ink outline; pearl tie pin (small, mid-light: story prop)
//   layer 3 jacket: a shell 2.5% larger than the body, open V at the front showing shirt and tie;
//     charcoal wool with a fine pinstripe at real scale, painted notched lapels (lighter, ink-edged, shadow under
//     the edge), front edge line, two flap pockets + a breast pocket, side seams, waist folds, darker hem
//   details: 2 buttons (3D, a value lighter than the cloth so they read), pocket square peeking (pale blue-grey,
//     not white), shirt cuffs at the sleeve ends (Toon4 cuff)
//   glasses: rounded lenses in a thin frame, tinted 80% so the eyes still read, one glint each, temple arms
import * as THREE from 'three';
import React, {useMemo} from 'react';
import {Part, canvasTex, toonRamp, INK} from './toon3d';
import {LOOKS4} from './toon4';

// ---------- Toon4 body numbers (copied, read-only) ----------
const R_HEAD = 0.72, BODY_H = 1.5;
const bellR = (t) => {
  let r = 0.66 - 0.16 * Math.pow(t, 1.4);
  if (t < 0.08) r *= 0.9 + 0.1 * Math.sin((t / 0.08) * Math.PI * 0.5);
  if (t > 0.8) r *= Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.8) / 0.2, 2) * 0.85));
  return r;
};
const bellProfile = (k = 1) => {
  const pts = [new THREE.Vector2(0.0001, 0.02)];
  for (let j = 0; j <= 30; j++) {
    const t = j / 30;
    pts.push(new THREE.Vector2(Math.max(0.0001, bellR(t) * k), t * BODY_H));
  }
  pts.push(new THREE.Vector2(0.0001, BODY_H + 0.02));
  return pts;
};

// ---------- jacket cloth (1024 x 512 around the body; front centre at x = 512; top = shoulders) ----------
const V_BOTTOM = 232; // px from the top where the lapels meet (first button)
let _jacket = null;
const jacketTex = (coat = '#2B2E36') => {
  if (_jacket) return _jacket;
  _jacket = canvasTex(1024, 512, (c, W, H) => {
    const fx = W / 2;
    let s = 7;
    const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    c.fillStyle = coat;
    c.fillRect(0, 0, W, H);
    // wool: fine noise, then a fine pinstripe (about 1.5 cm apart at character scale)
    for (let i = 0; i < 9000; i++) {
      c.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.06)';
      c.fillRect(r() * W, r() * H, 2, 2);
    }
    c.strokeStyle = 'rgba(200,205,215,0.13)';
    c.lineWidth = 1.5;
    for (let x = 0; x < W; x += 14) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, H);
      c.stroke();
    }
    // darker hem band and a soft shade toward the bottom
    const gr = c.createLinearGradient(0, H * 0.7, 0, H);
    gr.addColorStop(0, 'rgba(0,0,0,0)');
    gr.addColorStop(1, 'rgba(0,0,0,0.22)');
    c.fillStyle = gr;
    c.fillRect(0, H * 0.7, W, H * 0.3);
    // side seams (dashed) and the centre back seam
    c.setLineDash([10, 8]);
    c.strokeStyle = 'rgba(0,0,0,0.45)';
    c.lineWidth = 3;
    [W * 0.25, W * 0.75, 0, W].forEach((x) => {
      c.beginPath();
      c.moveTo(x, 40);
      c.lineTo(x, H);
      c.stroke();
    });
    c.setLineDash([]);
    // waist folds near the sides of the front
    c.strokeStyle = 'rgba(0,0,0,0.3)';
    c.lineWidth = 4;
    [[-1, 0], [1, 0]].forEach(([sd]) => {
      for (let k = 0; k < 2; k++) {
        c.beginPath();
        c.moveTo(fx + sd * (170 + k * 26), 270 + k * 18);
        c.quadraticCurveTo(fx + sd * (205 + k * 26), 300 + k * 18, fx + sd * (240 + k * 22), 292 + k * 14);
        c.stroke();
      }
    });
    // front edge below the V (single-breasted, wearer's right over left) + a shadow beside it
    c.fillStyle = 'rgba(0,0,0,0.25)';
    c.fillRect(fx + 2, V_BOTTOM, 8, H - V_BOTTOM);
    c.strokeStyle = INK;
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(fx, V_BOTTOM);
    c.lineTo(fx - 6, H);
    c.stroke();
    // lapels: lighter cloth band along each V edge, notch near the top, ink edges, shadow under the outer edge
    const lapel = (sd) => {
      const a = [fx + sd * 98, 0]; // collar top at the shoulder seam
      const b = [fx, V_BOTTOM]; // where the lapels meet
      const w = 46;
      c.beginPath();
      c.moveTo(a[0], a[1]);
      c.lineTo(b[0] + sd * 2, b[1]);
      c.lineTo(b[0] + sd * (w + 20), b[1] - 70);
      c.lineTo(fx + sd * (98 + w + 22), 70); // lapel peak
      c.lineTo(fx + sd * (98 + w - 6), 56); // the notch
      c.lineTo(fx + sd * (98 + w), 0);
      c.closePath();
      c.fillStyle = 'rgba(0,0,0,0.28)';
      c.save();
      c.translate(sd * 6, 4);
      c.fill();
      c.restore();
      c.fillStyle = '#383C47';
      c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.08)';
      c.lineWidth = 1.5;
      for (let k = 1; k < 4; k++) {
        c.beginPath();
        c.moveTo(fx + sd * (98 + k * 9), 4);
        c.lineTo(fx + sd * (6 + k * 12), V_BOTTOM - 20);
        c.stroke();
      }
      c.strokeStyle = INK;
      c.lineWidth = 5;
      c.stroke();
    };
    lapel(-1);
    lapel(1);
    // pockets: two flap pockets at the hips, a welt breast pocket on the wearer's left (+x, viewer's right)
    const flap = (x, y, w, h) => {
      c.fillStyle = 'rgba(0,0,0,0.25)';
      c.fillRect(x - w / 2 + 3, y + 4, w, h);
      c.fillStyle = '#323640';
      c.fillRect(x - w / 2, y, w, h);
      c.strokeStyle = INK;
      c.lineWidth = 4;
      c.strokeRect(x - w / 2, y, w, h);
    };
    flap(fx - 150, 352, 112, 26);
    flap(fx + 150, 352, 112, 26);
    flap(fx + 128, 142, 70, 12);
    // the V itself is cut out (transparent) so the shirt layer shows
    c.globalCompositeOperation = 'destination-out';
    c.beginPath();
    c.moveTo(fx - 98, -2);
    c.lineTo(fx, V_BOTTOM);
    c.lineTo(fx + 98, -2);
    c.closePath();
    c.fill();
    c.globalCompositeOperation = 'source-over';
  });
  return _jacket;
};

// a point on the body front: t = 0 (hip) .. 1 (top), ang = radians round from the front toward +x
const onBody = (t, ang, bw, bh, lift = 0) => {
  const rr = bellR(t) * bw * 1.025 + lift;
  return [Math.sin(ang) * rr, t * BODY_H * bh, Math.cos(ang) * rr];
};
// surface tilt (lean back) at t, for things lying on the chest
const tilt = (t, bw, bh) => {
  const d = 0.02;
  return Math.atan2(bellR(t + d) * bw - bellR(t - d) * bw, 2 * d * BODY_H * bh);
};

const toonMat = (color) => new THREE.MeshToonMaterial({color, gradientMap: toonRamp()});

const Tie = ({bw, bh}) => {
  const blade = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.04, 0);
    s.lineTo(0.04, 0);
    s.lineTo(0.075, -0.5);
    s.lineTo(0, -0.57);
    s.lineTo(-0.075, -0.5);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, {depth: 0.02, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2});
  }, []);
  const knot = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.055, 0.045);
    s.lineTo(0.055, 0.045);
    s.lineTo(0.035, -0.045);
    s.lineTo(-0.035, -0.045);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, {depth: 0.03, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2});
  }, []);
  const collar = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0.02, 0.02);
    s.lineTo(0.14, 0.05);
    s.lineTo(0.06, -0.12);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, {depth: 0.012, bevelEnabled: false});
  }, []);
  const pearl = useMemo(() => new THREE.SphereGeometry(0.016, 16, 12), []);
  const tk = 0.86, tb = 0.835;
  const pk = onBody(tk, 0, bw, bh, 0.012), pb = onBody(tb, 0, bw, bh, -0.004);
  return (
    <group>
      {/* shirt collar points, either side of the knot */}
      {[-1, 1].map((sd) => (
        <group key={sd} position={[0, pk[1] + 0.02, pk[2] + 0.004]} rotation={[tilt(tk, bw, bh), 0, 0]} scale={[sd, 1, 1]}>
          <Part geo={collar} color="#ECE8DF" line={0.008} />
        </group>
      ))}
      <group position={[0, pk[1], pk[2] + 0.01]} rotation={[tilt(tk, bw, bh), 0, 0]}>
        <Part geo={knot} color="#16161A" line={0.01} />
      </group>
      <group position={[0, pb[1], pb[2] + 0.012]} rotation={[tilt(0.7, bw, bh) - 0.03, 0, 0]}>
        <Part geo={blade} color="#16161A" line={0.008} />
        {/* tie clip: a thin gold bar with a small mother-of-pearl centre (from the case file) */}
        <mesh position={[0, -0.2, 0.034]} material={toonMat('#C9A44A')}><boxGeometry args={[0.13, 0.016, 0.01]} /></mesh>
        <mesh geometry={pearl} position={[0, -0.2, 0.04]} scale={0.7} material={toonMat('#D9D2C4')} />
      </group>
    </group>
  );
};

const Jacket = ({bw, bh}) => {
  const geo = useMemo(() => new THREE.LatheGeometry(bellProfile(1.025), 64, Math.PI, Math.PI * 2), []);
  const mat = useMemo(() => new THREE.MeshToonMaterial({map: jacketTex(), gradientMap: toonRamp(), alphaTest: 0.5, side: THREE.DoubleSide}), []);
  const btn = useMemo(() => new THREE.CylinderGeometry(0.03, 0.03, 0.014, 20), []);
  const sq = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.05, 0);
    s.lineTo(-0.03, 0.06);
    s.lineTo(-0.005, 0.015);
    s.lineTo(0.02, 0.07);
    s.lineTo(0.05, 0);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, {depth: 0.01, bevelEnabled: false});
  }, []);
  const vT = 1 - V_BOTTOM / 512; // body height fraction at the first button
  const pocketAng = (128 / 1024) * Math.PI * 2;
  const pocketT = 1 - 142 / 512;
  const pp = onBody(pocketT, pocketAng, bw, bh, 0.004);
  return (
    <group>
      <mesh geometry={geo} material={mat} scale={[bw, bh, bw]} castShadow />
      {[vT - 0.02, vT - 0.2].map((t, i) => {
        const p = onBody(t, -0.02, bw, bh, 0.006);
        return (
          <group key={i} position={p} rotation={[Math.PI / 2 - tilt(t, bw, bh), 0, 0]}>
            <Part geo={btn} color="#4A4E58" line={0.006} />
          </group>
        );
      })}
      <group position={pp} rotation={[-tilt(pocketT, bw, bh), pocketAng, 0]}>
        <Part geo={sq} color="#BFCAD6" line={0.006} />
      </group>
    </group>
  );
};

// the glasses follow the head: the same transform Toon4 gives its head group, rebuilt in body (tool) space
const Glasses = ({headRot, headY, invBreathe}) => {
  const r = R_HEAD;
  const frame = useMemo(() => {
    const rr = (w, h, rad) => {
      const s = new THREE.Shape();
      s.moveTo(-w / 2 + rad, -h / 2);
      s.lineTo(w / 2 - rad, -h / 2);
      s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + rad);
      s.lineTo(w / 2, h / 2 - rad);
      s.quadraticCurveTo(w / 2, h / 2, w / 2 - rad, h / 2);
      s.lineTo(-w / 2 + rad, h / 2);
      s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - rad);
      s.lineTo(-w / 2, -h / 2 + rad);
      s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + rad, -h / 2);
      return s;
    };
    const outer = rr(r * 0.44, r * 0.3, r * 0.1);
    const hole = rr(r * 0.37, r * 0.23, r * 0.08);
    outer.holes.push(hole);
    return {
      ring: new THREE.ExtrudeGeometry(outer, {depth: r * 0.03, bevelEnabled: false}),
      lens: new THREE.ShapeGeometry(rr(r * 0.38, r * 0.24, r * 0.08)),
    };
  }, []);
  const lensMat = useMemo(() => new THREE.MeshBasicMaterial({color: '#15110E', transparent: true, opacity: 0.93, depthWrite: true}), []);
  const frameMat = useMemo(() => toonMat('#141414'), []);
  const glint = useMemo(() => new THREE.MeshBasicMaterial({color: '#FFFFFF', transparent: true, opacity: 0.75}), []);
  return (
    <group position={[0, headY, 0]} scale={[1, invBreathe, 1]}>
      <group rotation={headRot}>
        <group position={[0, -r * 0.03, r * 1.05]}>
          {[-1, 1].map((sg) => (
            <group key={sg} position={[sg * r * 0.25, 0, -Math.abs(sg) * r * 0.02]} rotation={[0, sg * 0.3, 0]}>
              <mesh geometry={frame.ring} material={frameMat} position={[0, 0, -r * 0.015]} />
              <mesh geometry={frame.lens} material={lensMat} position={[0, 0, r * 0.005]} renderOrder={5} />
              <mesh material={glint} position={[-r * 0.07, r * 0.03, r * 0.012]} rotation={[0, 0, 0.7]}>
                <planeGeometry args={[r * 0.035, r * 0.16]} />
              </mesh>
            </group>
          ))}
          <mesh material={frameMat} position={[0, r * 0.05, 0]}>
            <boxGeometry args={[r * 0.12, r * 0.03, r * 0.03]} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

// ---------- public: the look override + the layers for Toon4's `tool` slot ----------
export const cooperLook4 = (skin) => ({...LOOKS4.cooper, outfit: 'shirt', coat: '#ECE8DF', cuff: '#ECE8DF', shades: false, skin});

// Same idle formulas as Toon4 (so the glasses sit on the moving head); pass Toon4's t, position and headTurn.
export const CooperLayers = ({t = 0, position = [0, 0, 0], headTurn = [0, 0, 0]}) => {
  const L = LOOKS4.cooper;
  const bw = L.bw || 1, bh = L.bh || 1;
  const ph = (position[0] || 0) * 1.7 + (position[2] || 0) * 0.9;
  const breathe = 1 + 0.012 * Math.sin(t * 0.11);
  const headRot = [headTurn[0] + 0.025 * Math.sin(t * 0.06 + ph), headTurn[1] + 0.07 * Math.sin(t * 0.035 + ph + 2), headTurn[2] + 0.05 * Math.sin(t * 0.045 + ph + 1)];
  const headY = (BODY_H * bh * breathe + R_HEAD * 0.7) / breathe;
  return (
    <group>
      <Jacket bw={bw} bh={bh} />
      <Tie bw={bw} bh={bh} />
      <Glasses headRot={headRot} headY={headY} invBreathe={1 / breathe} />
    </group>
  );
};
