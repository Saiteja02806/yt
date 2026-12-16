// @ts-nocheck
// Hidden Hands character kit v4 (13 Nov 2026), built to the measured Celyxi references
// (knowledge/visuals/characters.md):
//   height ~4.4 units: head 28%, body 31%, legs 41%; head width ~ body width
//   face, measured down from the top of the head: brows 27-37%, eye dots at ~53% (8-10% of head width,
//   centres 25% apart), small mouth at ~70%, no nose. Half the face stays empty.
//   outlines: 3% of head width on the head, ~2% on clothes; matte 3-step toon shading, no shine.
//   costume = one saturated colour + one pattern + 1-2 trims; sides of the story colour-coded.
import * as THREE from 'three';
import React, {useMemo} from 'react';
import {Part, ToonCtx, toonRamp, canvasTex, INK, bodyProfile, Arm, ARM, Hair, outlineMaterial, FACE_PHI, FACE_THETA, PX} from './toon3d';

// skin: almost flat cream (references): two light steps only, so faces never go grey
let _skinRamp = null;
const skinRamp = () => {
  if (_skinRamp) return _skinRamp;
  const d = new Uint8Array([222, 222, 222, 255, 255, 255, 255, 255]);
  _skinRamp = new THREE.DataTexture(d, 2, 1, THREE.RGBAFormat);
  _skinRamp.minFilter = _skinRamp.magFilter = THREE.NearestFilter;
  _skinRamp.needsUpdate = true;
  return _skinRamp;
};

// small hats that sit on the crown (Celyxi), never over the face
const checkerTex = () => {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 48;
  const x = c.getContext('2d');
  for (let i = 0; i < 32; i++)
    for (let j = 0; j < 3; j++) {
      x.fillStyle = (i + j) % 2 ? '#F4F1E8' : '#1E3A7A';
      x.fillRect(i * 16, j * 16, 16, 16);
    }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
const Box4 = ({size, position, color}) => (
  <mesh position={position}>
    <boxGeometry args={size} />
    <meshBasicMaterial color={color} />
  </mesh>
);
const Hat4 = ({kind, r, color, band = false}) => {
  const bandTex = useMemo(() => (band ? checkerTex() : null), [band]);
  const g = useMemo(
    () => ({
      dome: new THREE.SphereGeometry(r * 0.8, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2),
      brim: new THREE.CylinderGeometry(r * 0.98, r * 0.98, r * 0.07, 40),
      visor: new THREE.CylinderGeometry(r * 0.5, r * 0.5, r * 0.06, 32, 1, false, -Math.PI / 2, Math.PI),
      lamp: new THREE.CylinderGeometry(r * 0.14, r * 0.14, r * 0.12, 20),
      hood: new THREE.SphereGeometry(r * 1.14, 40, 24, Math.PI * 0.78, Math.PI * 1.44, 0, Math.PI * 0.86),
      beanie: new THREE.SphereGeometry(r * 1.04, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.5),
      rim: new THREE.TorusGeometry(r * 1.0, r * 0.1, 12, 40),
      pom: new THREE.SphereGeometry(r * 0.2, 16, 12),
      band: new THREE.CylinderGeometry(r * 0.815, r * 0.815, r * 0.2, 48, 1, true),
      cook: new THREE.CylinderGeometry(r * 0.66, r * 0.7, r * 0.42, 40),
    }),
    [r]
  );
  return (
    kind === 'beanie' ? (
      <group position={[0, r * 0.12, 0]} rotation={[-0.15, 0, 0]}>
        <Part geo={g.beanie} color={color} line={0.022} />
        <Part geo={g.rim} color={color} line={0.018} rotation={[Math.PI / 2, 0, 0]} />
        <Part geo={g.pom} color="#F4F1E8" line={0.016} position={[0, r * 1.04, 0]} />
      </group>
    ) : kind === 'pilot' ? (
      // airline captain's cap: navy crown, black visor, gold braid band and a gold badge
      <group position={[0, r * 0.62, 0]} rotation={[-0.14, 0, 0]}>
        <Part geo={g.dome} color={color} line={0.022} scale={[1.08, 0.9, 1.08]} />
        <Part geo={g.visor} color="#121418" line={0.02} position={[0, 0.0, r * 0.66]} />
        <mesh position={[0, r * 0.08, 0]}>
          <cylinderGeometry args={[r * 0.875, r * 0.875, r * 0.12, 40, 1, true]} />
          <meshStandardMaterial color="#E6B43C" metalness={0.6} roughness={0.3} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, r * 0.38, r * 0.82]} rotation={[-0.3, 0, 0]}>
          <boxGeometry args={[r * 0.36, r * 0.24, r * 0.05]} />
          <meshStandardMaterial color="#E6B43C" metalness={0.6} roughness={0.3} />
        </mesh>
      </group>
    ) : kind === 'pillbox' ? (
      // 1970s stewardess pillbox hat worn back on the head, with a small gold emblem
      <group position={[r * 0.12, r * 0.9, -r * 0.1]} rotation={[-0.35, 0, -0.2]}>
        <mesh>
          <cylinderGeometry args={[r * 0.44, r * 0.46, r * 0.32, 32]} />
          <meshToonMaterial color={color} />
        </mesh>
        <mesh position={[0, 0, r * 0.45]}>
          <boxGeometry args={[r * 0.14, r * 0.14, r * 0.03]} />
          <meshStandardMaterial color="#E6B43C" metalness={0.6} roughness={0.3} />
        </mesh>
      </group>
    ) : kind === 'site' || kind === 'sitegoggles' ? (
      // construction helmet (2012): smooth dome, centre ridge, short front peak, narrow rim; no lamp
      <group position={[0, r * 0.6, 0]} rotation={[-0.12, 0, 0]}>
        <Part geo={g.dome} color={color} line={0.022} scale={[1.06, 1.0, 1.1]} />
        {/* centre ridge: an arch lying front-to-back on the dome */}
        <mesh rotation={[0, Math.PI / 2, 0]} scale={[1.1, 1.0, 1.06]}>
          <torusGeometry args={[r * 0.8, r * 0.045, 8, 32, Math.PI]} />
          <meshToonMaterial color={color} />
        </mesh>
        <Part geo={g.visor} color={color} line={0.018} position={[0, -r * 0.02, r * 0.66]} scale={[1.05, 1, 0.85]} />
        <mesh position={[0, -r * 0.03, 0]}>
          <cylinderGeometry args={[r * 0.9, r * 0.9, r * 0.05, 40]} />
          <meshToonMaterial color={color} />
        </mesh>
        {kind === 'sitegoggles' && (
          // welding goggles pushed up on the helmet front: two round dark lenses on a black strap
          <group position={[0, r * 0.28, r * 0.78]} rotation={[-0.55, 0, 0]}>
            {[-1, 1].map((sd) => (
              <group key={sd} position={[sd * r * 0.22, 0, r * 0.06]}>
                <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[r * 0.15, r * 0.15, r * 0.1, 24]} /><meshToonMaterial color="#2A2A30" /></mesh>
                <mesh position={[0, 0, r * 0.055]}><circleGeometry args={[r * 0.11, 24]} /><meshStandardMaterial color="#1E3A2A" metalness={0.3} roughness={0.15} /></mesh>
              </group>
            ))}
          </group>
        )}
      </group>
    ) : kind === 'peaked' ? (
      // police peaked cap: a raised, slightly wider crown, a coloured band, a black visor, a small silver badge
      <group position={[0, r * 0.66, 0]} rotation={[-0.1, 0, 0]}>
        <mesh position={[0, r * 0.12, 0]}><cylinderGeometry args={[r * 0.98, r * 0.84, r * 0.34, 40]} /><meshToonMaterial color={color} /></mesh>
        <mesh position={[0, r * 0.12, 0]} scale={[1.02, 1.02, 1.02]}><cylinderGeometry args={[r * 0.98, r * 0.84, r * 0.34, 40]} /><meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>
        <mesh position={[0, -r * 0.08, 0]}><cylinderGeometry args={[r * 0.845, r * 0.845, r * 0.16, 40, 1, true]} /><meshToonMaterial color={band ? '#C8323A' : '#141822'} side={THREE.DoubleSide} /></mesh>
        <Part geo={g.visor} color="#121418" line={0.018} position={[0, -r * 0.14, r * 0.58]} rotation={[0.18, 0, 0]} />
        <mesh position={[0, r * 0.06, r * 0.86]} rotation={[-0.15, 0, 0]}><circleGeometry args={[r * 0.12, 6]} /><meshStandardMaterial color="#C9CED6" metalness={0.8} roughness={0.25} /></mesh>
      </group>
    ) : kind === 'cook' ? (
      // white paper diner cap
      <group position={[0, r * 0.82, 0]} rotation={[-0.1, 0, 0.08]}>
        <Part geo={g.cook} color="#FBFAF5" line={0.02} />
        <Box4 size={[r * 1.36, r * 0.05, r * 0.2]} position={[0, r * 0.12, r * 0.6]} color="#C8323A" />
      </group>
    ) : kind === 'hood' ? (
      <group position={[0, -r * 0.05, -r * 0.04]}>
        <Part geo={g.hood} color={color} line={0.024} side={THREE.DoubleSide} />
      </group>
    ) : (
    <group position={[0, r * 0.62, 0]} rotation={[-0.12, 0, 0]}>
      <Part geo={g.dome} color={color} line={0.022} />
      {kind === 'hardhat' && <Part geo={g.brim} color={color} line={0.02} />}
      {kind === 'cap' && <Part geo={g.visor} color={color} line={0.02} position={[0, 0.0, r * 0.62]} />}
      {bandTex && (
        <mesh geometry={g.band} position={[0, r * 0.1, 0]}>
          <meshBasicMaterial map={bandTex} side={THREE.DoubleSide} />
        </mesh>
      )}
      {kind === 'hardhat' && (
        <mesh geometry={g.lamp} position={[0, r * 0.38, r * 0.74]} rotation={[Math.PI / 2 - 0.3, 0, 0]}>
          <meshBasicMaterial color="#FFF3C0" toneMapped={false} />
        </mesh>
      )}
    </group>
    )
  );
};

// ponytail: a cap of hair plus a tail tied high at the back
const Ponytail = ({r, color}) => {
  const g = useMemo(() => {
    const tail = new THREE.SphereGeometry(r * 0.3, 20, 14);
    tail.scale(0.8, 1.9, 0.8);
    return {cap: new THREE.SphereGeometry(r * 1.06, 48, 24, 0, Math.PI * 2, 0, 1.0), tail, tie: new THREE.TorusGeometry(r * 0.15, r * 0.05, 8, 16)};
  }, [r]);
  return (
    <group>
      <Part geo={g.cap} color={color} line={0.02} rotation={[-0.35, 0, 0]} />
      <Part geo={g.tail} color={color} line={0.02} position={[r * 0.95, r * 0.05, -r * 0.55]} rotation={[0.3, 0, -0.45]} />
      <Part geo={g.tie} color="#D23A4A" line={0.01} position={[r * 0.78, r * 0.62, -r * 0.62]} rotation={[0.9, 0.4, 0]} />
    </group>
  );
};
// round glasses (Engineer A)
const RoundGlasses = ({r}) => {
  const g = useMemo(() => ({ring: new THREE.TorusGeometry(r * 0.2, r * 0.035, 10, 28), bridge: new THREE.CylinderGeometry(r * 0.025, r * 0.025, r * 0.16, 8)}), [r]);
  return (
    <group position={[0, -r * 0.04, r * 0.99]}>
      {[-1, 1].map((sg) => (
        <mesh key={sg} geometry={g.ring} position={[sg * r * 0.26, 0, -r * 0.02]} rotation={[0, sg * 0.27, 0]}><meshBasicMaterial color="#141414" /></mesh>
      ))}
      <mesh geometry={g.bridge} rotation={[0, 0, Math.PI / 2]}><meshBasicMaterial color="#141414" /></mesh>
    </group>
  );
};

const FW = FACE_PHI * PX;
const FH = Math.round(FACE_THETA * PX);

// ---------- face ----------
// face = identity (17 Nov 2026, user: "in Ricks every character's face is different"):
//   eyes 'dot' | 'tall' | 'small' | 'beady' | 'sleepy' | 'shiny';  eyeSize, eyeGap, eyeY;  brow 'normal' | 'angled' | 'arch' | 'bushy' | 'thin' | 'unibrow';
//   nose 'curve' | 'none' | 'big' | 'dot' | 'long';  mouth (neutral) 'flat' | 'smirk' | 'frown' | 'buck' | 'pout' | 'pinched';
//   blush (bool);  extras: 'freckles' | 'bags' | 'wrinkles' | 'scar' | 'cheekline' | 'jowls'
function drawFace4(c, W, H, expr, beard = null, face = null) {
  const F = face || {};
  const ES = F.eyeSize || 1;
  const cx = W / 2;
  const cy = H / 2;
  const ey = cy + (0.06 + (F.eyeY || 0)) * PX; // eyes ~53% down the head
  const ex = 0.25 * PX * (F.eyeGap || 1); // centres 25% of head width apart
  const by = cy - 0.33 * PX; // brows ~32% down
  const my = cy + 0.4 * PX; // mouth ~70% down
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.strokeStyle = INK;
  c.fillStyle = INK;
  // brows normally ink; on a dark ski mask ('mask:<colour>') they take the mask's accent colour so they still read
  const browCol = beard && beard.startsWith('mask:') ? beard.slice(5) : INK;
  const brow = (s, dIn, dOut, w = 66) => {
    // s = -1 left, +1 right; dIn/dOut move the inner/outer end down (+) or up (-)
    if (F.brow === 'none') return;
    if (F.brow === 'angled') { dIn += 30; dOut -= 16; }
    const arch = F.brow === 'arch' ? 58 : 26;
    const bw = w * (F.brow === 'bushy' ? 1.55 : F.brow === 'thin' ? 0.5 : F.brow === 'unibrow' ? 1.2 : 1);
    const inner = F.brow === 'unibrow' ? 4 : F.brow === 'thin' ? 70 : 44;
    c.strokeStyle = browCol;
    c.lineWidth = bw;
    c.beginPath();
    c.moveTo(cx + s * inner, by + dIn);
    c.quadraticCurveTo(cx + s * 135, by + (dIn + dOut) / 2 - arch, cx + s * 232, by + dOut + 6);
    c.stroke();
    c.strokeStyle = INK;
  };
  const dot = (x, y, rx = 66, ry = 80) => {
    c.beginPath();
    c.ellipse(x, y, rx * ES, ry * ES, 0, 0, Math.PI * 2);
    c.fill();
  };
  // the character's own resting eyes (neutral, focused, grin)
  const eyes = () =>
    [-1, 1].forEach((sd) => {
      const x = cx + sd * ex, y = ey, t = F.eyes || 'dot';
      if (t === 'sleepy') lid(x, y);
      else if (t === 'tall') dot(x, y, 44, 98);
      else if (t === 'small') dot(x, y, 40, 46);
      else if (t === 'beady') dot(x, y, 26, 28);
      else if (t === 'shiny') {
        dot(x, y, 70, 86);
        c.fillStyle = '#FFFFFF';
        c.beginPath();
        c.arc(x + 20 * ES, y - 28 * ES, 20 * ES, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = INK;
      } else dot(x, y);
    });
  const arc = (x, y, up = true) => {
    c.lineWidth = 20;
    c.beginPath();
    if (up) {
      c.moveTo(x - 40, y + 12);
      c.quadraticCurveTo(x, y - 38, x + 40, y + 12);
    } else {
      c.moveTo(x - 40, y);
      c.lineTo(x + 40, y);
    }
    c.stroke();
  };
  const ring = (x, y) => {
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.arc(x, y, 80, 0, Math.PI * 2);
    c.fill();
    c.lineWidth = 11;
    c.stroke();
    c.fillStyle = INK;
    dot(x, y + 4, 22, 24);
  };
  const lid = (x, y) => {
    // half-closed (smug / tired): dot with a flat lid on top
    c.save();
    c.beginPath();
    c.rect(x - 60, y - 6, 120, 80);
    c.clip();
    dot(x, y);
    c.restore();
    c.lineWidth = 16;
    c.beginPath();
    c.moveTo(x - 50, y - 6);
    c.lineTo(x + 50, y - 6);
    c.stroke();
  };
  const mouth = (pts, w = 16) => {
    c.lineWidth = w;
    c.beginPath();
    c.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 4) c.quadraticCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3]);
    c.stroke();
  };
  const sweat = (x, y, s = 1) => {
    c.fillStyle = '#8FD3F4';
    c.strokeStyle = INK;
    c.lineWidth = 7;
    c.beginPath();
    c.moveTo(x, y - 40 * s);
    c.quadraticCurveTo(x + 26 * s, y, x, y + 18 * s);
    c.quadraticCurveTo(x - 26 * s, y, x, y - 40 * s);
    c.fill();
    c.stroke();
    c.fillStyle = INK;
  };

  if (beard && beard.startsWith('mask')) {
    const hole = (x, y, rx, ry) => {
      c.fillStyle = SKIN;
      c.beginPath();
      c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = 'rgba(0,0,0,0.45)';
      c.lineWidth = 16;
      c.stroke();
      c.strokeStyle = INK;
      c.lineWidth = 7;
      c.stroke();
    };
    hole(cx - ex, ey, 118, 112);
    hole(cx + ex, ey, 118, 112);
    hole(cx, my + 4, 112, 74);
    c.strokeStyle = INK;
    c.fillStyle = INK;
  }
  switch (expr) {
    case 'strain': // lifting something heavy: brows crushed down, eyes squeezed shut, gritted teeth, sweat
      brow(-1, 34, -14, 48);
      brow(1, 34, -14, 48);
      c.lineWidth = 18;
      [-1, 1].forEach((s) => {
        c.beginPath();
        c.moveTo(cx + s * ex - 46, ey - 18);
        c.lineTo(cx + s * ex + 46 * 0 + s * 0, ey + 6);
        c.lineTo(cx + s * ex + 46, ey - 18);
        c.stroke();
      });
      c.fillStyle = '#FFFFFF';
      c.beginPath();
      c.roundRect(cx - 70, my - 22, 140, 52, 14);
      c.fill();
      c.lineWidth = 9;
      c.stroke();
      c.beginPath();
      c.moveTo(cx - 70, my + 4);
      c.lineTo(cx + 70, my + 4);
      [-35, 0, 35].forEach((x) => {
        c.moveTo(cx + x, my - 22);
        c.lineTo(cx + x, my + 30);
      });
      c.stroke();
      c.fillStyle = INK;
      sweat(cx + 270, by + 50, 1.4);
      sweat(cx - 275, by + 90, 1.1);
      break;
    case 'focused': // effort: brows pulled down at the centre, mouth pressed
      brow(-1, 26, -8, 44);
      brow(1, 26, -8, 44);
      eyes();
      mouth([cx - 46, my + 4, cx, my - 2, cx + 46, my + 4]);
      break;
    case 'happy':
      brow(-1, -14, 0);
      brow(1, -14, 0);
      arc(cx - ex, ey);
      arc(cx + ex, ey);
      mouth([cx - 56, my - 8, cx, my + 36, cx + 56, my - 8], 17);
      break;
    case 'grin': // Ricks grin: brows up, eye dots, a wide mouth showing one row of white teeth
      brow(-1, -10, -20);
      brow(1, -10, -20);
      eyes();
      {
        const mw = 130, mh = 62, mx0 = cx - mw, mt = my - 20;
        c.fillStyle = '#FFFFFF';
        c.beginPath();
        c.moveTo(mx0, mt);
        c.quadraticCurveTo(cx, mt - 16, cx + mw, mt);
        c.quadraticCurveTo(cx + mw * 0.85, mt + mh * 1.3, cx, mt + mh * 1.15);
        c.quadraticCurveTo(cx - mw * 0.85, mt + mh * 1.3, mx0, mt);
        c.fill();
        c.lineWidth = 14;
        c.stroke();
        c.lineWidth = 8;
        for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(cx + k * 44, mt - 6); c.lineTo(cx + k * 44, mt + mh * 1.0); c.stroke(); }
        c.beginPath(); c.moveTo(mx0 + 18, mt + mh * 0.55); c.lineTo(cx + mw - 18, mt + mh * 0.55); c.stroke();
        c.fillStyle = INK;
      }
      break;
    case 'smug':
      brow(-1, 6, 6);
      brow(1, -6, -26);
      lid(cx - ex, ey);
      lid(cx + ex, ey);
      mouth([cx - 40, my + 8, cx + 10, my + 14, cx + 54, my - 12], 16);
      break;
    case 'worried':
      brow(-1, -22, 14);
      brow(1, -22, 14);
      dot(cx - ex, ey, 38, 46);
      dot(cx + ex, ey, 38, 46);
      mouth([cx - 50, my + 6, cx - 25, my - 10, cx, my + 4, cx + 25, my + 18, cx + 50, my + 2], 14);
      sweat(cx + 265, by + 40, 1.5);
      break;
    case 'shocked':
      brow(-1, -50, -40);
      brow(1, -50, -40);
      ring(cx - ex - 8, ey - 6);
      ring(cx + ex + 8, ey - 6);
      c.beginPath();
      c.ellipse(cx, my + 14, 26, 34, 0, 0, Math.PI * 2);
      c.fill();
      sweat(cx - 280, by + 30, 1.5);
      sweat(cx + 285, by + 70, 1.7);
      break;
    case 'blink':
      brow(-1, 0, 0);
      brow(1, 0, 0);
      arc(cx - ex, ey + 4, false);
      arc(cx + ex, ey + 4, false);
      mouth([cx - 40, my, cx, my + 4, cx + 40, my]);
      break;
    default: // neutral / deadpan: the character's own resting mouth
      brow(-1, 0, 0);
      brow(1, 0, 0);
      eyes();
      if (F.mouth === 'smirk') mouth([cx - 46, my + 8, cx + 6, my + 14, cx + 58, my - 14], 16);
      else if (F.mouth === 'frown') mouth([cx - 48, my + 16, cx, my - 12, cx + 48, my + 16], 16);
      else if (F.mouth === 'pinched') mouth([cx - 22, my, cx, my + 2, cx + 22, my], 14);
      else if (F.mouth === 'pout') { c.beginPath(); c.ellipse(cx, my + 4, 18, 14, 0, 0, Math.PI * 2); c.fill(); }
      else if (F.mouth === 'buck') {
        mouth([cx - 54, my, cx, my + 10, cx + 54, my], 15);
        c.fillStyle = '#FFFFFF';
        c.lineWidth = 7;
        [-1, 1].forEach((sd) => { c.beginPath(); c.rect(cx + (sd < 0 ? -30 : 0), my + 6, 30, 34); c.fill(); c.stroke(); });
        c.fillStyle = INK;
      } else mouth([cx - 40, my, cx, my + 4, cx + 40, my]);
  }
  // nose (identity): a small curve by default
  c.strokeStyle = INK;
  const ny = cy + 0.2 * PX;
  if (!F.nose || F.nose === 'curve') {
    c.lineWidth = 15;
    c.beginPath();
    c.moveTo(cx - 20, ny);
    c.quadraticCurveTo(cx, ny + 0.07 * PX, cx + 20, ny);
    c.stroke();
  } else if (F.nose === 'big') {
    c.fillStyle = 'rgba(232,170,150,0.55)';
    c.beginPath(); c.ellipse(cx, ny + 8, 52, 42, 0, 0, Math.PI * 2); c.fill();
    c.lineWidth = 12; c.stroke();
    c.fillStyle = INK;
  } else if (F.nose === 'dot') {
    c.beginPath(); c.ellipse(cx, ny + 6, 13, 10, 0, 0, Math.PI * 2); c.fill();
  } else if (F.nose === 'long') {
    c.lineWidth = 13;
    c.beginPath(); c.moveTo(cx - 4, ey - 10); c.lineTo(cx + 22, ny + 18); c.lineTo(cx - 8, ny + 24); c.stroke();
  }
  // soft warm cheeks
  c.fillStyle = 'rgba(240,135,120,0.28)';
  if (!(beard && beard.startsWith('mask')) && F.blush !== false)
    [-1, 1].forEach((s) => {
      c.beginPath();
      c.ellipse(cx + s * 0.45 * PX, cy + 0.27 * PX, 56, 40, 0, 0, Math.PI * 2);
      c.fill();
    });
  // identity extras
  const X = F.extras || [];
  c.lineCap = 'round';
  if (X.includes('freckles')) {
    c.fillStyle = 'rgba(150,90,60,0.55)';
    [-1, 1].forEach((sd) => [[0.36, 0.2], [0.44, 0.26], [0.52, 0.19], [0.4, 0.31], [0.5, 0.3]].forEach(([fx, fy]) => { c.beginPath(); c.arc(cx + sd * fx * PX, cy + fy * PX, 9, 0, Math.PI * 2); c.fill(); }));
    c.fillStyle = INK;
  }
  if (X.includes('bags')) {
    c.strokeStyle = 'rgba(30,24,20,0.6)'; c.lineWidth = 9;
    [-1, 1].forEach((sd) => { const x = cx + sd * ex; c.beginPath(); c.moveTo(x - 50, ey + 92 * ES); c.quadraticCurveTo(x, ey + 122 * ES, x + 50, ey + 92 * ES); c.stroke(); });
  }
  if (X.includes('wrinkles')) {
    c.strokeStyle = 'rgba(30,24,20,0.55)'; c.lineWidth = 9;
    [0, 1].forEach((k) => { c.beginPath(); c.moveTo(cx - 120 + k * 30, by - 90 - k * 40); c.quadraticCurveTo(cx, by - 110 - k * 40, cx + 120 - k * 30, by - 90 - k * 40); c.stroke(); });
  }
  if (X.includes('scar')) {
    c.strokeStyle = 'rgba(150,60,60,0.9)'; c.lineWidth = 10;
    const x = cx + 0.42 * PX, y = cy + 0.1 * PX;
    c.beginPath(); c.moveTo(x - 30, y - 50); c.lineTo(x + 20, y + 40); c.stroke();
    c.lineWidth = 6;
    [-20, 0, 20].forEach((k) => { c.beginPath(); c.moveTo(x - 20 + k * 0.6, y + k - 12); c.lineTo(x + 14 + k * 0.6, y + k - 22); c.stroke(); });
  }
  if (X.includes('cheekline')) {
    c.strokeStyle = 'rgba(30,24,20,0.6)'; c.lineWidth = 10;
    [-1, 1].forEach((sd) => { c.beginPath(); c.moveTo(cx + sd * 90, my - 40); c.quadraticCurveTo(cx + sd * 118, my, cx + sd * 92, my + 34); c.stroke(); });
  }
  if (X.includes('jowls')) {
    c.strokeStyle = 'rgba(30,24,20,0.5)'; c.lineWidth = 10;
    [-1, 1].forEach((sd) => { c.beginPath(); c.moveTo(cx + sd * 150, my + 30); c.quadraticCurveTo(cx + sd * 120, my + 90, cx + sd * 60, my + 100); c.stroke(); });
  }
  c.strokeStyle = INK;
  // character facial hair: bold shapes that make faces recognisable at Shorts size
  c.fillStyle = INK;
  c.strokeStyle = INK;
  if (beard === 'lady') {
    // one clean lash flick at the outer corner of each eye, and red lips
    c.strokeStyle = INK;
    c.lineWidth = 14;
    c.lineCap = 'round';
    [-1, 1].forEach((s) => {
      const x = cx + s * (0.25 * PX + 52), y = cy + 0.06 * PX - 18;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + s * 18, y - 8, x + s * 30, y - 30);
      c.stroke();
    });
    c.fillStyle = '#D23A4A';
    c.beginPath();
    c.ellipse(cx, cy + 0.42 * PX, 46, 22, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = INK;
  }
  if (beard === 'mustache') {
    c.lineWidth = 40;
    [-1, 1].forEach((s) => {
      c.beginPath();
      c.moveTo(cx + s * 8, cy + 0.31 * PX);
      c.quadraticCurveTo(cx + s * 80, cy + 0.27 * PX, cx + s * 150, cy + 0.38 * PX);
      c.stroke();
    });
  } else if (beard === 'goatee') {
    c.beginPath();
    c.moveTo(cx - 30, my + 40);
    c.lineTo(cx + 30, my + 40);
    c.lineTo(cx, my + 140);
    c.fill();
  } else if (beard === 'stubble') {
    c.fillStyle = 'rgba(60,40,30,0.4)';
    for (let i = 0; i < 70; i++) {
      const a = Math.PI * (0.15 + (0.7 * ((i * 37) % 70)) / 70);
      const rr = 0.42 * PX + ((i * 53) % 60);
      c.beginPath();
      c.arc(cx + Math.cos(a) * rr * 0.95, cy + 0.12 * PX + Math.sin(a) * rr * 0.62, 5, 0, Math.PI * 2);
      c.fill();
    }
  }
}
const FACE_CACHE = {};
const face4 = (expr, beard = null, face = null) => {
  const k = expr + '|' + beard + '|' + (face ? JSON.stringify(face) : '');
  return FACE_CACHE[k] || (FACE_CACHE[k] = canvasTex(FW, FH, (c, w, h) => drawFace4(c, w, h, expr, beard, face)));
};

// ---------- outfits (1024 x 512, front centre at x = 512, top of body at y = 0) ----------
function drawOutfit4(c, W, H, L) {
  const fx = W / 2;
  if (L.outfit === 'crew') {
    // the gang's cover: a landscaping company uniform. Green polo, pinstripes, leaf logo, khaki trousers.
    c.fillStyle = L.coat || '#3E9B4F';
    c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(0,0,0,0.16)';
    c.lineWidth = 7;
    for (let x = 0; x < W; x += 28) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, H);
      c.stroke();
    }
    // collar placket + white undershirt V
    c.fillStyle = '#F4F1E8';
    c.beginPath();
    c.moveTo(fx - 58, 0);
    c.lineTo(fx, 92);
    c.lineTo(fx + 58, 0);
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 7;
    c.stroke();
    c.fillStyle = '#2F7A3C';
    c.fillRect(fx - 10, 92, 20, 70);
    [118, 146].forEach((y) => {
      c.fillStyle = '#F4F1E8';
      c.beginPath();
      c.arc(fx, y, 6, 0, Math.PI * 2);
      c.fill();
    });
    // logo patch: white disc with a leaf, on the chest
    c.fillStyle = '#F7F3E6';
    c.beginPath();
    c.arc(fx + 120, 120, 40, 0, Math.PI * 2);
    c.fill();
    c.lineWidth = 6;
    c.strokeStyle = INK;
    c.stroke();
    c.fillStyle = '#3E9B4F';
    c.beginPath();
    c.moveTo(fx + 100, 140);
    c.quadraticCurveTo(fx + 98, 92, fx + 142, 98);
    c.quadraticCurveTo(fx + 146, 142, fx + 100, 140);
    c.fill();
    c.stroke();
    // one-piece coverall (Celyxi robes are one colour to the hem): dark belt, gold buckle, yellow hem trim
    c.fillStyle = '#2B2219';
    c.fillRect(0, H * 0.56, W, 34);
    c.fillStyle = '#E6B43C';
    c.fillRect(fx - 32, H * 0.56 - 6, 64, 46);
    c.strokeStyle = INK;
    c.lineWidth = 7;
    c.strokeRect(fx - 32, H * 0.56 - 6, 64, 46);
    c.fillStyle = '#F2C230';
    c.fillRect(0, H * 0.92, W, 22);
    // dirt smudges for the diggers
    if (L.dirty) {
      c.fillStyle = 'rgba(92,60,34,0.35)';
      for (let i = 0; i < 18; i++) {
        c.beginPath();
        c.ellipse(fx - 300 + ((i * 137) % 600), 200 + ((i * 71) % 280), 18 + (i % 4) * 8, 10 + (i % 3) * 6, i, 0, Math.PI * 2);
        c.fill();
      }
    }
  } else if (L.outfit === 'pilot') {
    // 1971 airline captain: navy double-breasted jacket, white shirt and black tie, gold wings, name bar,
    // two rows of gold buttons, darker trousers below the jacket hem
    c.fillStyle = L.coat || '#1C2540';
    c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(0,0,0,0.22)';
    c.fillRect(0, H * 0.64, W, H * 0.36);
    c.strokeStyle = 'rgba(255,255,255,0.08)';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(0, H * 0.64);
    c.lineTo(W, H * 0.64);
    c.stroke();
    // shirt V and tie
    c.fillStyle = '#F4F1E8';
    c.beginPath();
    c.moveTo(fx - 70, 0);
    c.lineTo(fx, 110);
    c.lineTo(fx + 70, 0);
    c.fill();
    c.fillStyle = '#121418';
    c.beginPath();
    c.moveTo(fx - 12, 18);
    c.lineTo(fx + 12, 18);
    c.lineTo(fx + 15, 104);
    c.lineTo(fx, 120);
    c.lineTo(fx - 15, 104);
    c.fill();
    // lapels
    c.strokeStyle = INK;
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(fx - 70, 0);
    c.lineTo(fx - 8, 150);
    c.moveTo(fx + 70, 0);
    c.lineTo(fx + 8, 150);
    c.stroke();
    // double row of gold buttons
    [170, 230, 290].forEach((y) =>
      [-1, 1].forEach((sg) => {
        c.fillStyle = '#E6B43C';
        c.beginPath();
        c.arc(fx + sg * 46, y, 11, 0, Math.PI * 2);
        c.fill();
        c.lineWidth = 3;
        c.strokeStyle = INK;
        c.stroke();
      })
    );
    // gold wings on the left chest, a name bar on the right
    c.fillStyle = '#E6B43C';
    c.beginPath();
    c.ellipse(fx + 150, 96, 16, 12, 0, 0, Math.PI * 2);
    c.fill();
    [-1, 1].forEach((sg) => {
      c.beginPath();
      c.moveTo(fx + 150 + sg * 14, 92);
      c.quadraticCurveTo(fx + 150 + sg * 50, 74, fx + 150 + sg * 74, 84);
      c.lineTo(fx + 150 + sg * 70, 96);
      c.quadraticCurveTo(fx + 150 + sg * 44, 92, fx + 150 + sg * 14, 104);
      c.fill();
    });
    c.fillStyle = '#E6B43C';
    c.fillRect(fx - 200, 120, 76, 18);
  } else if (L.outfit === 'stewardess') {
    // 1971 flight attendant: fitted jacket in the airline's colour with a white collar, a knotted neck scarf,
    // gold wings, a name tag, a belt, and a matching skirt with a navy hem stripe
    c.fillStyle = L.coat || '#C8323A';
    c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(0,0,0,0.12)';
    c.fillRect(0, H * 0.58, W, H * 0.42);
    // white collar
    c.fillStyle = '#F7F4EC';
    [-1, 1].forEach((sg) => {
      c.beginPath();
      c.moveTo(fx + sg * 8, 0);
      c.lineTo(fx + sg * 110, 0);
      c.lineTo(fx + sg * 60, 70);
      c.closePath();
      c.fill();
      c.lineWidth = 5;
      c.strokeStyle = INK;
      c.stroke();
    });
    // neck scarf knot and tails
    c.fillStyle = L.scarf || '#1F4E9A';
    c.beginPath();
    c.ellipse(fx, 40, 24, 18, 0, 0, Math.PI * 2);
    c.fill();
    [-1, 1].forEach((sg) => {
      c.beginPath();
      c.moveTo(fx + sg * 6, 50);
      c.lineTo(fx + sg * 34, 120);
      c.lineTo(fx + sg * 10, 116);
      c.closePath();
      c.fill();
    });
    // front opening with three gold buttons
    c.strokeStyle = 'rgba(0,0,0,0.35)';
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(fx, 120);
    c.lineTo(fx, H * 0.58);
    c.stroke();
    [160, 210, 260].forEach((y) => {
      c.fillStyle = '#E6B43C';
      c.beginPath();
      c.arc(fx + 16, y, 9, 0, Math.PI * 2);
      c.fill();
    });
    // gold wings (left chest) and a white name tag (right chest)
    c.fillStyle = '#E6B43C';
    [-1, 1].forEach((sg) => {
      c.beginPath();
      c.moveTo(fx + 150 + sg * 6, 100);
      c.quadraticCurveTo(fx + 150 + sg * 36, 86, fx + 150 + sg * 56, 92);
      c.lineTo(fx + 150 + sg * 52, 102);
      c.quadraticCurveTo(fx + 150 + sg * 32, 100, fx + 150 + sg * 6, 108);
      c.fill();
    });
    c.fillStyle = '#F7F4EC';
    c.fillRect(fx - 210, 98, 80, 26);
    c.strokeStyle = INK;
    c.lineWidth = 3;
    c.strokeRect(fx - 210, 98, 80, 26);
    // belt and the skirt's navy hem stripe
    c.fillStyle = '#2A1C1C';
    c.fillRect(0, H * 0.56, W, 22);
    c.fillStyle = '#E6B43C';
    c.fillRect(fx - 20, H * 0.56 - 3, 40, 28);
    c.fillStyle = L.scarf || '#1F4E9A';
    c.fillRect(0, H * 0.9, W, 18);
  } else if (L.outfit === 'guard') {
    // bank side: navy uniform with a fine diamond pattern, gold badge and buckle, light-blue collar
    c.fillStyle = L.coat || '#2D4C8F';
    c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(255,255,255,0.07)';
    c.lineWidth = 3;
    for (let x = -H; x < W; x += 34) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x + H, H);
      c.stroke();
      c.beginPath();
      c.moveTo(x + H, 0);
      c.lineTo(x, H);
      c.stroke();
    }
    c.fillStyle = '#BFD9F2';
    c.beginPath();
    c.moveTo(fx - 64, 0);
    c.lineTo(fx, 80);
    c.lineTo(fx + 64, 0);
    c.fill();
    c.fillStyle = '#1B2B4F';
    c.beginPath();
    c.moveTo(fx - 12, 30);
    c.lineTo(fx + 12, 30);
    c.lineTo(fx + 16, 190);
    c.lineTo(fx, 214);
    c.lineTo(fx - 16, 190);
    c.fill();
    // badge
    c.fillStyle = '#E6B43C';
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const rr = i % 2 ? 16 : 34;
      c.lineTo(fx - 130 + Math.cos(a) * rr, 130 + Math.sin(a) * rr);
    }
    c.closePath();
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 5;
    c.stroke();
    // gold trim at the hem, belt
    c.fillStyle = '#E6B43C';
    c.fillRect(0, H * 0.9, W, 12);
    c.fillStyle = '#15171C';
    c.fillRect(0, H * 0.66, W, 30);
    c.fillStyle = '#E6B43C';
    c.fillRect(fx - 26, H * 0.66 - 4, 52, 38);
  } else if (L.outfit === 'hoodie') {
    // hoodie: one colour, kangaroo pocket, drawstrings, ribbed hem; optional lanyard with an ID badge
    c.fillStyle = L.coat || '#E8C33A';
    c.fillRect(0, 0, W, H);
    const dk = L.dark || 'rgba(0,0,0,0.18)';
    c.fillStyle = dk;
    c.fillRect(0, H * 0.9, W, H * 0.1);
    c.strokeStyle = INK;
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(fx - 150, H * 0.62);
    c.lineTo(fx + 150, H * 0.62);
    c.lineTo(fx + 175, H * 0.84);
    c.lineTo(fx - 175, H * 0.84);
    c.closePath();
    c.fillStyle = dk;
    c.fill();
    c.stroke();
    c.fillStyle = '#F4F1E8';
    [-1, 1].forEach((sg) => {
      c.fillRect(fx + sg * 34 - 5, 20, 10, 130);
      c.beginPath();
      c.arc(fx + sg * 34, 154, 10, 0, Math.PI * 2);
      c.fill();
    });
    if (L.lanyard) {
      c.strokeStyle = L.lanyard;
      c.lineWidth = 12;
      c.beginPath();
      c.moveTo(fx - 70, 0);
      c.lineTo(fx, 170);
      c.lineTo(fx + 70, 0);
      c.stroke();
      c.fillStyle = '#F7F3E8';
      c.fillRect(fx - 42, 170, 84, 110);
      c.strokeStyle = INK;
      c.lineWidth = 5;
      c.strokeRect(fx - 42, 170, 84, 110);
      c.fillStyle = L.lanyard;
      c.fillRect(fx - 42, 170, 84, 26);
    }
  } else if (L.outfit === 'suit' || L.outfit === 'robe') {
    // suit: jacket with lapels, white shirt, tie; robe: plain gown with a white collar band
    c.fillStyle = L.coat || '#3B4A63';
    c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(255,255,255,0.06)';
    c.lineWidth = 4;
    for (let x = 0; x < W; x += 30) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, H);
      c.stroke();
    }
    c.fillStyle = '#F4F1E8';
    c.beginPath();
    c.moveTo(fx - 70, 0);
    c.lineTo(fx, L.outfit === 'robe' ? 60 : 150);
    c.lineTo(fx + 70, 0);
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 6;
    c.stroke();
    if (L.outfit === 'suit') {
      c.fillStyle = L.tie || '#C8423A';
      c.beginPath();
      c.moveTo(fx - 12, 20);
      c.lineTo(fx + 12, 20);
      c.lineTo(fx + 16, 130);
      c.lineTo(fx, 150);
      c.lineTo(fx - 16, 130);
      c.fill();
      c.fillStyle = '#E6B43C';
      [210, 280].forEach((y) => {
        c.beginPath();
        c.arc(fx + 40, y, 9, 0, Math.PI * 2);
        c.fill();
      });
    }
  } else {
    c.fillStyle = L.coat || '#8A5A9E';
    c.fillRect(0, 0, W, H);
  }
}
const OUTFIT_CACHE = {};
const outfit4 = (L) => {
  const k = JSON.stringify([L.outfit, L.coat, L.pants, L.dirty]);
  return OUTFIT_CACHE[k] || (OUTFIT_CACHE[k] = canvasTex(1024, 512, (c, w, h) => drawOutfit4(c, w, h, L)));
};

export const LOOKS4 = {
  groundcrew: {outfit: 'crew', coat: '#F07A20', sleeve: '#F07A20', cuff: '#F4F1E8', hat: 'cap', hatColor: '#F07A20', hair: 'sides', hairColor: '#2A2420', beard: 'stubble', bw: 1.08},
  searcher: {outfit: 'hoodie', coat: '#F2C230', sleeve: '#F2C230', cuff: '#C8A020', hat: 'hood', hatColor: '#F2C230', beard: 'stubble', bw: 1.05},
  mom: {outfit: 'robe', coat: '#2F8A7A', sleeve: '#2F8A7A', cuff: '#F4F1E8', hair: 'curly', hairColor: '#8A5A2A', beard: 'lady', earrings: true, bw: 0.92},
  // Episode 5 (D.B. Cooper, 1971): the hijacker, flight attendant, captain, FBI agent, the boy (1980)
  cooper: {outfit: 'suit', coat: '#2B2E36', sleeve: '#2B2E36', tie: '#141414', hair: 'jensen', hairColor: '#2A2420', shades: true, bw: 1.0, bh: 1.04, lh: 1.04},
  attendant: {outfit: 'stewardess', coat: '#C8323A', sleeve: '#C8323A', cuff: '#F7F4EC', scarf: '#1F4E9A', hat: 'pillbox', hatColor: '#C8323A', hair: 'bob', hairColor: '#8A4A2A', beard: 'lady', earrings: true, glove: '#F7F4EC', bw: 0.86, bh: 1.0, lh: 1.08},
  pilot: {outfit: 'pilot', coat: '#1C2540', sleeve: '#1C2540', cuff: '#E6B43C', hat: 'pilot', hatColor: '#1C2540', hair: 'sides', hairColor: '#4A3424', beard: 'mustache', bw: 1.08},
  fbi: {outfit: 'suit', coat: '#5A5E68', sleeve: '#5A5E68', tie: '#6E1A2C', hair: 'curly', hairColor: '#7A7672', glasses: true, bw: 1.05, bh: 1.0, lh: 0.98},
  boy: {outfit: 'hoodie', coat: '#E8C33A', sleeve: '#E8C33A', cuff: '#C8323A', hair: 'curly', hairColor: '#6B4A2E', bw: 0.82, bh: 0.78, lh: 0.62},
  // Episode 4 (the empty ATM): three masked thieves, the officer and the restaurant owner
  leader: {outfit: 'robe', coat: '#2B2D35', sleeve: '#2B2D35', cuff: '#1A1B20', beard: 'mask:#E0404A', skin: '#1E1F24', maskStripe: '#C8323A', glove: '#1A1A1E', bw: 0.86, bh: 1.12, lh: 1.14},
  muscle: {outfit: 'hoodie', coat: '#E8782A', sleeve: '#E8782A', cuff: '#B8561A', beard: 'mask', skin: '#3E7A44', glove: '#1A1A1E', bw: 1.38, bh: 0.92, lh: 0.78},
  lookout: {outfit: 'hoodie', coat: '#2E8F8A', sleeve: '#2E8F8A', cuff: '#F4F1E8', beard: 'mask', skin: '#7C8088', pompom: '#C8323A', glove: '#1A1A1E', hunch: 0.12, bw: 0.82, bh: 1.06, lh: 1.16},
  officer: {outfit: 'guard', coat: '#1F2E4A', sleeve: '#1F2E4A', cuff: '#E6B43C', hat: 'cap', hatColor: '#16223A', capBand: true, hair: 'sides', hairColor: '#2A2420', beard: 'mustache', bw: 1.1},
  owner: {outfit: 'robe', coat: '#F4F1E8', sleeve: '#F4F1E8', cuff: '#D9D3C4', hat: 'cook', hatColor: '#FBFAF5', beard: 'mustache', bw: 1.3, bh: 0.95, lh: 0.88},
  // Episode 3 (Binance) cast v2: different builds, faces and hair
  engineer: {outfit: 'hoodie', coat: '#E8C33A', sleeve: '#E8C33A', lanyard: '#2B2B33', hair: 'curly', hairColor: '#3A2A1E', headphones: true},
  recruiter: {outfit: 'suit', coat: '#D9567A', sleeve: '#D9567A', tie: '#F4F1E8', hair: 'ponytail', hairColor: '#5A2E1A', beard: 'lady', earrings: true, bw: 0.9, bh: 1.02},
  fakeboss: {outfit: 'suit', coat: '#2E3440', sleeve: '#2E3440', tie: '#C8423A', hair: 'jensen', hairColor: '#17140F', beard: 'mustache', shades: true, bw: 1.22, bh: 0.95, lh: 0.9},
  hacker: {outfit: 'hoodie', coat: '#1C1F27', sleeve: '#1C1F27', dark: 'rgba(0,0,0,0.35)', hat: 'hood', hatColor: '#1C1F27', skin: '#5C6888', hunch: 0.14, bw: 0.95},
  engineerA: {outfit: 'suit', coat: '#3E7BD6', sleeve: '#3E7BD6', tie: '#F2C230', hair: 'jensen', hairColor: '#6B4A2E', glasses: true, bw: 0.86, bh: 1.12, lh: 1.08},
  engineerC: {outfit: 'hoodie', coat: '#4FAE45', sleeve: '#4FAE45', lanyard: '#2B2B33', hat: 'beanie', hatColor: '#E2563A', bw: 1.05, bh: 0.92, lh: 0.88},
  dealer: {outfit: 'suit', coat: '#6E7B8F', sleeve: '#6E7B8F', tie: '#E6B43C', hair: 'sides', hairColor: '#3A2A1E'},
  police: {outfit: 'guard', coat: '#3E5A7A', sleeve: '#3E5A7A', hat: 'cap', hatColor: '#22344A', hair: 'sides', hairColor: '#2A2420'},
  judge: {outfit: 'robe', coat: '#24242C', sleeve: '#24242C', hair: 'sides', hairColor: '#B9B3AA', beard: 'goatee'},
  neighbour: {outfit: 'suit', coat: '#E58E5A', sleeve: '#E58E5A', tie: '#F4F1E8', hair: 'curly', hairColor: '#4A3424'},
  thief: {outfit: 'crew', sleeve: '#3E9B4F', hair: 'sides', hairColor: '#1E1A16', shades: true, beard: 'goatee'},
  digger1: {outfit: 'crew', sleeve: '#3E9B4F', hat: 'hardhat', hatColor: '#F2C230', hair: 'sides', hairColor: '#2A1E16'},
  digger2: {outfit: 'crew', coat: '#46A659', sleeve: '#46A659', hat: 'hardhat', hatColor: '#F28C28', hair: 'curly', hairColor: '#3A2A1E', beard: 'stubble'},
  boss: {outfit: 'crew', sleeve: '#3E9B4F', hat: 'cap', hatColor: '#2F7A3C', hair: 'sides', hairColor: '#1E1A16', beard: 'mustache'},
  guard: {outfit: 'guard', sleeve: '#2D4C8F', hat: 'cap', hatColor: '#1B2B4F', hair: 'sides', hairColor: '#2A2420', beard: 'mustache'},
};

// Celyxi body: a bell-shaped robe, narrower at the shoulders, wider at the hem, with a rounded hem edge
const bellProfile = (H = 1.5) => {
  const pts = [new THREE.Vector2(0.0001, 0.02)];
  const N = 30;
  for (let j = 0; j <= N; j++) {
    const t = j / N;
    let r = 0.66 - 0.16 * Math.pow(t, 1.4);
    if (t < 0.08) r *= 0.9 + 0.1 * Math.sin((t / 0.08) * Math.PI * 0.5);
    if (t > 0.8) r *= Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.8) / 0.2, 2) * 0.85));
    pts.push(new THREE.Vector2(Math.max(0.0001, r), t * H));
  }
  pts.push(new THREE.Vector2(0.0001, H + 0.02));
  return pts;
};

const SKIN = '#F9E0C4'; // cream, the lightest value in every frame (references)

// Living arms: named poses get small purposeful motion instead of freezing.
//  wave: the forearm swings at the elbow; present/point: a slow small sway; down + walking: arms swing
//  opposite the legs. Custom {E, W} poses (tool grips) are left exactly as given.
const rotX = (v, o, a) => {
  const y = v[1] - o[1], z = v[2] - o[2];
  return [v[0], o[1] + y * Math.cos(a) - z * Math.sin(a), o[2] + y * Math.sin(a) + z * Math.cos(a)];
};
const rotZ = (v, o, a) => {
  const x = v[0] - o[0], y = v[1] - o[1];
  return [o[0] + x * Math.cos(a) - y * Math.sin(a), o[1] + x * Math.sin(a) + y * Math.cos(a), v[2]];
};
// grip socket: where a held prop's origin goes. The hand drawn by Arm sits at wrist + 0.06 along the forearm
// (ball hand radius 0.135). `grip` says which side of the hand the prop's grip point touches:
// 'front' (toward the body's front, +z), 'out' (away from the body side), 'up', 'down', or 'center' (a handle through the fist).
export const HAND_R = 0.135;
export const gripAt = (p, s, grip) => {
  const [E, W] = typeof p === 'string' ? (ARM[p] || ARM.down)(s) : [p.E, p.W];
  const d = [W[0] - E[0], W[1] - E[1], W[2] - E[2]];
  const n = Math.hypot(d[0], d[1], d[2]) || 1;
  const c = [W[0] + (d[0] / n) * 0.06, W[1] + (d[1] / n) * 0.06, W[2] + (d[2] / n) * 0.06];
  const g = HAND_R + 0.012;
  const off = grip === 'front' ? [0, 0, g] : grip === 'out' ? [s * g, 0, 0] : grip === 'up' ? [0, g, 0] : grip === 'down' ? [0, -g, 0] : [0, 0, 0];
  return [c[0] + off[0], c[1] + off[1], c[2] + off[2]];
};
export const animPose = (p, s, t, walk) => {
  if (typeof p !== 'string') return p;
  const base = ARM[p];
  if (!base) return p;
  const [E, W] = base(s);
  const S = [s * 0.4, 1.02, 0];
  if (p === 'wave') return {E, W: rotZ(W, E, Math.sin(t * 0.45) * 0.38), hand: 'open'};
  if (p === 'present' || p === 'point') {
    const a = Math.sin(t * 0.12) * 0.06;
    return {E: rotX(E, S, a), W: rotX(W, S, a), hand: p === 'point' ? 'point' : 'open'};
  }
  if (p === 'down' && walk !== null) {
    const a = -s * Math.sin(walk) * 0.4;
    return {E: rotX(E, S, a), W: rotX(W, S, a), hand: 'ball'};
  }
  return p;
};

export const Toon4 = ({look, expr = 'neutral', armL = 'down', armR = 'down', position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, headTurn = [0, 0, 0], t = 0, propR = null, propL = null, bob = 0, lean = 0, tool = null, walk = null, seated = false, seatH = 1.08, gripR = null, gripL = null, who = null}) => {
  const r = 0.72; // Celyxi heads are a little wider than the robe
  const legLen = 1.68;
  const bodyH = 1.5;
  const L = look;
  // build: body width (bw), body height (bh) and leg length (lh) per character, so the cast is not one doll
  const bw = L.bw || 1, bh = L.bh || 1, lh = L.lh || 1;
  const legLenL = legLen * lh;
  const bodyHL = bodyH * bh;
  const g = useMemo(
    () => ({
      body: new THREE.LatheGeometry(bellProfile(bodyH), 64, Math.PI, Math.PI * 2),
      head: new THREE.SphereGeometry(r, 64, 48),
      face: new THREE.SphereGeometry(r * 1.004, 64, 48, Math.PI / 2 - FACE_PHI / 2, FACE_PHI, Math.PI / 2 - FACE_THETA / 2, FACE_THETA),
      leg: new THREE.CylinderGeometry(0.04, 0.04, legLen, 10),
      foot: (() => {
        const f = new THREE.SphereGeometry(0.11, 16, 12);
        f.scale(0.9, 0.5, 1.4);
        return f;
      })(),
    }),
    []
  );
  // blink for ~4 frames every ~3.8 s on calm faces
  const blink = ['neutral', 'focused'].includes(expr) && ((t + (position[0] * 7) | 0) % 113 + 113) % 113 < 4;
  const faceMat = useMemo(
    () => new THREE.MeshToonMaterial({map: face4(blink ? 'blink' : expr, L.beard || null, L.face || null), gradientMap: skinRamp(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4}),
    [expr, blink, L.beard, L.face]
  );
  const inkMat = useMemo(() => new THREE.MeshBasicMaterial({color: INK}), []);
  const skinCol = L.skin || SKIN;
  const skinMat = useMemo(() => new THREE.MeshToonMaterial({color: skinCol, gradientMap: skinRamp(), emissive: skinCol, emissiveIntensity: L.skin ? 0.05 : 0.28}), [skinCol]);
  const headLine = useMemo(() => outlineMaterial(0.047), []);
  const fit = useMemo(() => outfit4(L), [L]);
  const breathe = 1 + 0.012 * Math.sin(t * 0.11);
  // walk cycle (skill hidden-hands-motion): walk = phase in radians, advance ~0.42 per frame.
  // Legs swing from the hip, arms swing opposite the legs, the body bobs twice per stride.
  const step = walk === null ? 0 : Math.sin(walk);
  const walkBob = walk === null ? 0 : 0.07 * Math.abs(Math.cos(walk));
  const legSwing = (s) => (walk === null ? 0 : s * step * 0.42);
  const pose = (p, s) => animPose(p, s, t, walk);
  // idle life (slow, small: 3-5 s periods): weight shift, a head tilt and small looks; never a jitter
  const ph = (position[0] || 0) * 1.7 + (position[2] || 0) * 0.9;
  const idleSway = walk === null ? 0.018 * Math.sin(t * 0.055 + ph) : 0;
  const idleTilt = 0.05 * Math.sin(t * 0.045 + ph + 1);
  const idleTurn = 0.07 * Math.sin(t * 0.035 + ph + 2);
  const idleNod = 0.025 * Math.sin(t * 0.06 + ph);
  // contrasting sleeve cuffs (Celyxi sleeves end in a coloured band)
  const cuffCol = L.cuff || (L.outfit === 'crew' ? '#F2C230' : L.outfit === 'guard' ? '#E6B43C' : L.outfit === 'robe' ? '#F4F1E8' : '#F4F1E8');
  return (
    <ToonCtx.Provider value={true}>
      <group position={seated ? [position[0], position[1] + seatH - legLenL, position[2]] : position} rotation={rotation} scale={scale}>
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.2 * bw, legLenL + walkBob, 0]} rotation={[seated ? -1.5 : legSwing(s), 0, 0]}>
            <mesh geometry={g.leg} material={inkMat} position={[0, -legLenL / 2, 0]} scale={[1, lh, 1]} castShadow />
            <mesh geometry={g.foot} material={inkMat} position={[s * 0.01, -legLenL + 0.05, 0.05]} castShadow />
          </group>
        ))}
        {/* upper body pivots at the hips so it can lean into an action */}
        <group position={[0, legLenL + walkBob, 0]} rotation={[lean + (L.hunch || 0), 0, idleSway]}>
        <group position={[0, bob, 0]} scale={[1, breathe, 1]}>
          <Part geo={g.body} color="#ffffff" map={fit} line={0.036} scale={[bw, bh, bw]} receive={false} userData={{part: 'body', who, seated}} />
          <Arm s={-1} pose={pose(armL, -1)} color={L.sleeve} cuff={cuffCol} hands="auto" glove={L.glove || '#FAFAF7'} />
          <Arm s={1} pose={pose(armR, 1)} color={L.sleeve} cuff={cuffCol} hands="auto" glove={L.glove || '#FAFAF7'} />
          {tool}
          {propR && <group position={gripR ? gripAt(pose(armR, 1), 1, gripR) : (ARM[armR] || ARM.down)(1)[1]} userData={{prop: 'held', grip: gripR, name: 'held by ' + (who || 'R')}}>{propR}</group>}
          {propL && <group position={gripL ? gripAt(pose(armL, -1), -1, gripL) : (ARM[armL] || ARM.down)(-1)[1]} userData={{prop: 'held', grip: gripL, name: 'held by ' + (who || 'L')}}>{propL}</group>}
        </group>
        <group position={[0, bob + bodyHL * breathe + r * 0.7, 0]} rotation={[headTurn[0] + idleNod, headTurn[1] + idleTurn, headTurn[2] + idleTilt]} scale={L.headShape || 1}>
          {/* head: flat cream, never receives shadows (no shadow across the face) */}
          <mesh geometry={g.head} material={skinMat} castShadow userData={{part: 'head', who, r}} />
          <mesh geometry={g.head} material={headLine} />
          <mesh geometry={g.face} material={faceMat} />
          {L.hat && <Hat4 kind={L.hat} r={r} color={L.hatColor} band={!!L.capBand} />}
          {L.beard && L.beard.startsWith('mask') && (
            <group>
              <mesh position={[0, -r * 0.78, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[r * 0.6, r * 0.09, 10, 40]} />
                <meshToonMaterial color={L.skin} gradientMap={skinRamp()} />
              </mesh>
              {L.maskStripe && (
                <mesh position={[0, r * 0.72, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[r * 0.71, r * 0.07, 10, 48]} />
                  <meshToonMaterial color={L.maskStripe} gradientMap={skinRamp()} />
                </mesh>
              )}
              {L.pompom && (
                <mesh position={[0, r * 1.05, 0]}>
                  <sphereGeometry args={[r * 0.24, 20, 14]} />
                  <meshToonMaterial color={L.pompom} gradientMap={skinRamp()} />
                </mesh>
              )}
            </group>
          )}
          {L.shades && (
            // big wraparound sunglasses: two dark lenses, a bridge, a white shine streak on each lens
            <group position={[0, -r * 0.03, r * 1.0]} rotation={[0, 0, 0]}>
              {[-1, 1].map((sg) => (
                <group key={sg} position={[sg * r * 0.27, 0, 0]}>
                  <mesh rotation={[0, sg * 0.28, 0]}><boxGeometry args={[r * 0.42, r * 0.28, r * 0.06]} /><meshBasicMaterial color="#0E0F12" /></mesh>
                  <mesh position={[-r * 0.08, r * 0.05, r * 0.035]} rotation={[0, 0, 0.6]}><boxGeometry args={[r * 0.05, r * 0.2, r * 0.01]} /><meshBasicMaterial color="#FFFFFF" /></mesh>
                </group>
              ))}
              <mesh position={[0, r * 0.06, 0]}><boxGeometry args={[r * 0.2, r * 0.06, r * 0.05]} /><meshBasicMaterial color="#0E0F12" /></mesh>
            </group>
          )}
          {L.glasses && <RoundGlasses r={r} />}
          {L.headphones && (
            // headphones resting around the neck: the engineer's signature
            <group position={[0, -r * 0.8, r * 0.12]} rotation={[0.45, 0, 0]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[r * 0.66, r * 0.07, 10, 32, Math.PI]} /><meshBasicMaterial color="#2B2B33" /></mesh>
              {[-1, 1].map((sg) => (
                <mesh key={sg} position={[sg * r * 0.66, 0, r * 0.08]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[r * 0.24, r * 0.24, r * 0.16, 20]} /><meshBasicMaterial color="#C8423A" /></mesh>
              ))}
            </group>
          )}
          {L.earrings &&
            [-1, 1].map((sg) => (
              <mesh key={sg} position={[sg * r * 0.98, -r * 0.18, r * 0.05]}><sphereGeometry args={[r * 0.07, 12, 10]} /><meshBasicMaterial color="#E6B43C" /></mesh>
            ))}
          {L.hair === 'ponytail' && <Ponytail r={r} color={L.hairColor} />}
          {L.hair && L.hair !== 'ponytail' && (!L.hat || L.hat === 'pillbox' || (L.hair === 'sideburn' && !!L.hat)) && <Hair style={L.hair} r={r} color={L.hairColor} />}
        </group>
        </group>
      </group>
    </ToonCtx.Provider>
  );
};
