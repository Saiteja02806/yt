import React from 'react';
import {RicksPerson} from '../three/RicksThreeKit';
import {Block} from './RandomSets';

const cast = {
  clerk: {
    W: 0.46, hh: 0.94, bw: 0.82, bh: 0.92, leg: 1.04,
    hair_style: 'part_classic', hair_col: '#372723', hat: 'none', coat: '#A95C38',
    costume: 'pinstripe_suit', tie: '#CB9660',
    faces: {
      calm: {eyes: 'small', brows: 'flat', mouth: 'smirk'},
      worried: {eyes: 'ring', brows: 'worried', mouth: 'wavy'},
      surprise: {eyes: 'ring', brows: 'raised', mouth: 'o'},
      blink: {eyes: 'blink', brows: 'flat', mouth: 'flat'},
    },
  },
  examiner: {
    W: 0.42, hh: 1.04, bw: 0.66, bh: 1.09, leg: 1.20,
    hair_style: 'sides', hair_col: '#502B35', hat: 'bun', hatCol: '#502B35',
    glasses: true, coat: '#356D75', costume: 'reporter',
    faces: {
      calm: {eyes: 'dot', brows: 'flat', mouth: 'flat'},
      curious: {eyes: 'dot', brows: 'raised', mouth: 'flat'},
      reveal: {eyes: 'happy', brows: 'raised', mouth: 'smirk'},
      blink: {eyes: 'blink', brows: 'flat', mouth: 'flat'},
    },
  },
} as const;

export function CaseActor<R extends keyof typeof cast>({role, at, yaw = 0, face, gesture = 'hold', clipboard = false,
  lean = 0, headTilt = 0, headTurn = 0, reachL, reachR, weightShift}: {
  role: R; at: [number, number, number]; yaw?: number;
  face: keyof (typeof cast)[R]['faces']; gesture?: string; clipboard?: boolean;
  lean?: number; headTilt?: number; headTurn?: number;
  reachL?: [number, number, number]; reachR?: [number, number, number]; weightShift?: number;
}) {
  return <RicksPerson role={`random-case-${role}`} spec={cast[role]} position={at} rotY={yaw}
    face={String(face)} armL="hips" armR={gesture} lean={lean} headTilt={headTilt} headTurn={headTurn}
    reachL={reachL} reachR={reachR} weightShift={weightShift}
    propR={clipboard ? <group rotation={[0.23, -0.22, -0.18]}>
      <Block at={[0.045, 0.055, 0.045]} size={[0.15, 0.21, 0.025]} color="#704D3D" />
      <Block at={[0.045, 0.055, 0.060]} size={[0.122, 0.168, 0.006]} color="#EED7A9" />
      <Block at={[0.045, 0.140, 0.064]} size={[0.057, 0.023, 0.012]} color="#B7A485" />
    </group> : null} />;
}
