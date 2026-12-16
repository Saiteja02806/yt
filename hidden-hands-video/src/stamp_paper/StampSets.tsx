// @ts-nocheck
/**
 * నకిలీ తేదీ స్టాంప్ పేపర్ (The Backdated Stamp Paper) — 3 Dedicated Village Sets (StampSets.tsx)
 *   1. Village Banyan Tree Panchayat (మర్రిచెట్టు రచ్చబండ): gnarled banyan tree, aerial roots, stone platform, huts, paddy
 *   2. Moneylender's Verandah Desk: wooden ledger table, brass inkpot, pen, COFFEE CUP clue, stamp paper stack
 *   3. Hero 2-Sided ₹100 Stamp Paper Close-Up (Front 2021 Forgery vs. Back 2026 Stamp Vendor Seal)
 */
import React from 'react';
import {VillageSky2, Ground2, PaintedHouse, NeemTree, CoconutPalm, Fence} from '../village/VillageMore';
import {ClayPots, PaddyField} from '../village/VillageSets';
import {StampPaperProp} from './StampCast';

const wood = '#763b29';
const brass = '#e3a545';
const range = (n) => Array.from({length: n}, (_, i) => i);

/** Giant Sacred Village Banyan Tree + Raised Stone Panchayat Platform (రచ్చబండ) */
export function BanyanPanchayatSet() {
  return (
    <>
      <VillageSky2 />
      <Ground2 />
      {/* Distant green hills & paddy backdrop */}
      {[
        [-7, -10, 5, 2.1],
        [-1, -13, 6, 2.2],
        [6, -11, 6, 1.9],
      ].map(([x, z, r, h]) => (
        <mesh key={x} position={[x, -0.18, z]} scale={[r, h, r * 0.54]}>
          <sphereGeometry args={[1, 20, 14]} />
          <meshStandardMaterial color="#729466" />
        </mesh>
      ))}
      <PaddyField position={[-4.5, 0, -6.5]} size={[4.2, 3.2]} rows={7} cols={10} />
      <PaintedHouse position={[-4.4, 0, -5.2]} wall="#e3ac70" band="#884834" rotY={0.35} />
      <PaintedHouse position={[4.6, 0, -5.6]} wall="#d48c58" band="#6d3a2c" rotY={-0.38} />
      <CoconutPalm position={[3.8, 0, -4.2]} h={5.2} seed={7} />
      <NeemTree position={[-4.2, 0, -2.5]} seed={14} s={0.9} />
      <Fence from={[-6, -3.2]} to={[6, -3.2]} n={14} />

      {/* Circular Raised Brick & Stone Panchayat Platform (రచ్చబండ) */}
      <group position={[0, 0, -1.65]}>
        <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[2.35, 2.48, 0.32, 36]} />
          <meshStandardMaterial color="#B96E4B" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.33, 0]} receiveShadow>
          <cylinderGeometry args={[2.28, 2.28, 0.04, 36]} />
          <meshStandardMaterial color="#D8C29D" roughness={0.75} />
        </mesh>
        {/* Giant Banyan Trunk + Flared Buttress Roots */}
        <mesh position={[0, 1.65, -0.35]} castShadow>
          <cylinderGeometry args={[0.42, 0.68, 2.75, 20]} />
          <meshStandardMaterial color="#5A3E2C" roughness={0.95} />
        </mesh>
        {[-0.45, 0.45, -0.22, 0.25].map((rx, i) => (
          <mesh key={i} position={[rx, 0.65, -0.35 + (i % 2 ? 0.22 : -0.18)]} rotation={[0, 0, rx * 0.45]} castShadow>
            <cylinderGeometry args={[0.10, 0.22, 0.85, 12]} />
            <meshStandardMaterial color="#4D3424" roughness={0.95} />
          </mesh>
        ))}
        {/* Hanging Banyan Aerial Roots (ఊడలు) */}
        {[-1.35, -0.85, 0.85, 1.42].map((ax, i) => (
          <mesh key={i} position={[ax, 1.65, -0.15 + (i % 2) * 0.25]} castShadow>
            <cylinderGeometry args={[0.025, 0.035, 2.2, 8]} />
            <meshStandardMaterial color="#6B4C36" />
          </mesh>
        ))}
        {/* Lush Multi-Cluster Banyan Canopy */}
        {[
          [0, 3.25, -0.25, 2.4, 1.15, 2.1, '#366E2E'],
          [-1.35, 2.95, 0.05, 1.4, 0.95, 1.3, '#448236'],
          [1.38, 2.98, 0.0, 1.45, 0.95, 1.35, '#3E7932'],
          [0, 3.65, -0.1, 1.65, 0.85, 1.45, '#54963C'],
        ].map(([x, y, z, sx, sy, sz, col], i) => (
          <mesh key={i} position={[x, y, z]} scale={[sx, sy, sz]} castShadow>
            <sphereGeometry args={[1, 20, 14]} />
            <meshStandardMaterial color={col} roughness={0.9} />
          </mesh>
        ))}
        {/* Woven Panchayat Mat + Brass Pot */}
        <mesh position={[0, 0.355, 0.85]} receiveShadow>
          <boxGeometry args={[1.95, 0.02, 1.05]} />
          <meshStandardMaterial color="#C84638" />
        </mesh>
      </group>
      <ClayPots position={[2.25, 0, -0.65]} />
    </>
  );
}

/** Moneylender's Verandah Desk w/ Ledger, Inkpot, Coffee Cup Clue & Stamp Papers */
export function MoneylenderDeskSet({time=99}={}) {
  return (
    <>
      <VillageSky2 />
      <Ground2 />
      <PaintedHouse position={[0, 0, -3.2]} w={6.5} wall="#E6B278" band="#7D3E2E" door="#3A2218" verandah={false} />
      {/* Raised Verandah Plinth */}
      <mesh position={[0, 0.05, -0.8]} receiveShadow>
        <boxGeometry args={[5.2, 0.10, 2.6]} />
        <meshStandardMaterial color="#C6966A" />
      </mesh>
      {/* Heavy Wooden Moneylender Desk */}
      <group position={[0, 0.10, -0.45]}>
        <mesh position={[0, 0.64, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.55, 0.08, 0.72]} />
          <meshStandardMaterial color={wood} />
        </mesh>
        {[-0.68, 0.68].map((x) =>
          [-0.28, 0.28].map((z) => (
            <mesh key={`${x}-${z}`} position={[x, 0.31, z]}>
              <boxGeometry args={[0.08, 0.62, 0.08]} />
              <meshStandardMaterial color="#381F29" />
            </mesh>
          )),
        )}
        {/* Red Ledger Book */}
        <mesh position={[-0.45, 0.71, 0.04]} castShadow>
          <boxGeometry args={[0.38, 0.06, 0.44]} />
          <meshStandardMaterial color="#8A2232" />
        </mesh>
        {/* Brass Inkpad for Thumbprint */}
        <mesh position={[-.188, 0.70, 0.15]} castShadow>
          <boxGeometry args={[0.16, 0.035, 0.12]} />
          <meshStandardMaterial color="#1D3E8A" />
        </mesh>
        {/* Coffee Cup Clue beside the blank ₹100 Stamp Paper! */}
        <group position={[0.48, 0.74, -0.06]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.055, 0.045, 0.11, 18]} />
            <meshStandardMaterial color="#F2EDE0" />
          </mesh>
          <mesh position={[0, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.048, 16]} />
            <meshBasicMaterial color="#4A2814" />
          </mesh>
        </group>
        {/* Blank ₹100 Stamp Paper lying on the desk */}
        <group position={[0.02, 0.69, -0.05]} rotation={[-Math.PI / 2, 0, 0.06]}>
          <StampPaperProp aged={false} printed={time>=25.22} scale={1.15} />
        </group>
      </group>
    </>
  );
}

/** Dramatic Dual-Side Stamp Paper Inspection Set (Front 2021 Forgery vs Back 2026 Vendor Seal!) */
export function StampInspectionSet() {
  return (
    <>
      <color attach="background" args={['#1C1722']} />
      <ambientLight intensity={0.9} />
      <directionalLight position={[2, 4, 4]} intensity={1.4} />
      <group position={[-0.24, 1.05, 0]} rotation={[0.05, 0.16, 0]}>
        <StampPaperProp aged scale={1.55} />
      </group>
      <group position={[0.24, 1.05, 0]} rotation={[0.05, -0.16, 0]}>
        <StampPaperProp aged showBack scale={1.55} />
      </group>
    </>
  );
}
