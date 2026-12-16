// @ts-nocheck
// PANIC LAB: the new main character, a BOY (user, 16 Nov 2026), offered in variations from a pure stickman to
// fully clothed, so the user can choose. Built on the existing kits: PanicStick (line bodies) and PanicToon (clothed).
import * as THREE from 'three';
import React, {useMemo} from 'react';
import {Part, canvasTex, INK} from './toon3d';
import {R} from './PanicCast';

// ---------- boy hair: short, messy, a few spiky tufts; optional cap ----------
export const BoyHair = ({color = '#3A2618', cap = null, capColor = '#2F5FA8'}) => {
  const g = useMemo(() => {
    const top = new THREE.SphereGeometry(R * 1.08, 40, 20, 0, Math.PI * 2, 0, 1.45);
    const tuft = new THREE.ConeGeometry(R * 0.16, R * 0.42, 8);
    const dome = new THREE.SphereGeometry(R * 1.07, 40, 18, 0, Math.PI * 2, 0, Math.PI * 0.45);
    const brim = new THREE.SphereGeometry(1, 28, 12);   // a flattened oval brim that sticks out in front
    const lock = new THREE.SphereGeometry(1, 16, 12);
    return {top, tuft, dome, brim};
  }, []);
  // messy tufts over the forehead and crown (rotation [x, z] tilts each one outward)
  // spiky tufts on the crown, plus a chunky messy fringe over the forehead so the hair reads from the front
  const tufts = [[-0.3, 0.95, 0.25, -0.4, 0.5], [0.0, 1.02, 0.2, -0.5, 0.0], [0.3, 0.95, 0.22, -0.4, -0.5], [0.55, 0.78, 0.15, -0.2, -0.95], [-0.58, 0.76, 0.12, -0.2, 0.95], [0.05, 0.95, -0.35, 0.4, 0.0]];
  const fringe = [[-0.46, 0.55, 0.74, 0.2], [-0.17, 0.6, 0.83, 0.22], [0.14, 0.6, 0.83, 0.22], [0.43, 0.55, 0.74, 0.2]];
  return (
    <group>
      <Part geo={g.top} color={color} line={0.03} rotation={[-0.62, 0, 0]} scale={[1.04, 1.06, 1.04]} />
      {!cap && fringe.map(([x, y, z, r], i) => (
        <Part key={'f' + i} geo={g.lock} color={color} line={0.016} position={[x * R, y * R, z * R]} scale={[r * R * 1.1, r * R * 0.8, r * R * 0.7]} rotation={[-0.5, 0, (i - 1.5) * 0.25]} />
      ))}
      {!cap && tufts.map(([x, y, z, rx, rz], i) => (
        <Part key={i} geo={g.tuft} color={color} line={0.018} position={[x * R, y * R, z * R]} rotation={[rx, 0, rz]} />
      ))}
      {cap && (
        <group rotation={[-0.12, cap === 'back' ? Math.PI : 0, 0]}>
          <Part geo={g.dome} color={capColor} line={0.03} />
          <Part geo={g.brim} color={capColor} line={0.02} position={[0, R * 0.42, R * 0.98]} scale={[R * 0.58, R * 0.1, R * 0.5]} rotation={[0.45, 0, 0]} />
        </group>
      )}
    </group>
  );
};

// ---------- outfits for the boy (1024 x 512 around the torso; front centre at x = 512) ----------
const OUT = {};
export const boyOutfit = (kind) =>
  OUT[kind] ||
  (OUT[kind] = canvasTex(1024, 512, (c, W, H) => {
    const fx = W / 2;
    const fill = (col) => { c.fillStyle = col; c.fillRect(0, 0, W, H); };
    if (kind === 'hoodieGreen' || kind === 'hoodieNavy' || kind === 'hoodieOrange') {
      const base = {hoodieGreen: '#3E8E5A', hoodieNavy: '#2C3E66', hoodieOrange: '#E07A24'}[kind];
      const dark = {hoodieGreen: '#2E6E44', hoodieNavy: '#1E2C4C', hoodieOrange: '#B85E14'}[kind];
      fill(base);
      c.fillStyle = dark; c.fillRect(0, H * 0.9, W, H * 0.1);                       // ribbed hem
      c.strokeStyle = 'rgba(0,0,0,0.12)'; c.lineWidth = 3;
      for (let x = 0; x < W; x += 9) { c.beginPath(); c.moveTo(x, H * 0.9); c.lineTo(x, H); c.stroke(); }
      c.beginPath(); c.moveTo(fx - 140, H * 0.6); c.lineTo(fx + 140, H * 0.6); c.lineTo(fx + 170, H * 0.84); c.lineTo(fx - 170, H * 0.84); c.closePath();
      c.fillStyle = dark; c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke();
      c.fillStyle = '#F4F1E8';
      [-1, 1].forEach((s) => { c.fillRect(fx + s * 32 - 5, 10, 10, 120); c.beginPath(); c.arc(fx + s * 32, 134, 10, 0, Math.PI * 2); c.fill(); });
    } else if (kind === 'teeStripe') {
      fill('#2FA3A0');
      c.fillStyle = '#F4F1E8'; c.fillRect(0, H * 0.34, W, 46);                          // chest stripe
      c.fillStyle = '#1F7C79'; c.fillRect(0, 0, W, 22);                                  // collar
    } else if (kind === 'jacket') {
      fill('#6B7A3A');                                                                   // olive field jacket
      c.strokeStyle = INK; c.lineWidth = 6;
      c.beginPath(); c.moveTo(fx, 0); c.lineTo(fx, H); c.stroke();                       // zip
      c.fillStyle = '#C9C2A8'; c.fillRect(fx - 4, 0, 8, H);
      [[-1, 0.3], [1, 0.3], [-1, 0.62], [1, 0.62]].forEach(([s, y]) => {                // four pockets
        c.fillStyle = '#5A6830'; c.fillRect(fx + s * 150 - 70, H * y, 140, 90);
        c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(fx + s * 150 - 70, H * y, 140, 90);
      });
      c.fillStyle = '#E8DFC6'; c.fillRect(0, 0, W, 18);                                  // a light collar lining
    }
  }));
