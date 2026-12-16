import React from 'react';
import {RicksPerson} from '../three/RicksThreeKit';

const cast = {
  host: {
    W: 0.43, hh: 0.99, bw: 0.70, bh: 1.08, leg: 1.20,
    hair_style: 'swoop', hair_col: '#38233B', hat: 'none', glasses: true,
    coat: '#B94858', costume: 'reporter',
    faces: {
      calm: {eyes: 'dot', brows: 'flat', mouth: 'smile'},
      curious: {eyes: 'dot', brows: 'raised', mouth: 'o'},
      reveal: {eyes: 'happy', brows: 'raised', mouth: 'grin'},
      blink: {eyes: 'blink', brows: 'flat', mouth: 'smile'},
    },
  },
  participant: {
    W: 0.46, hh: 0.94, bw: 0.82, bh: 0.93, leg: 1.03,
    hair_style: 'sides', hair_col: '#38291F', hat: 'beanie', hatCol: '#687952', band: '#B4A879',
    coat: '#386E68', costume: 'flannel',
    faces: {
      calm: {eyes: 'small', brows: 'flat', mouth: 'smile'},
      curious: {eyes: 'ring', brows: 'worried', mouth: 'flat'},
      surprise: {eyes: 'ring', brows: 'raised', mouth: 'o'},
      reveal: {eyes: 'happy', brows: 'raised', mouth: 'grin'},
      blink: {eyes: 'blink', brows: 'flat', mouth: 'smile'},
    },
  },
} as const;

type Vector = [number, number, number];
type Face<R extends keyof typeof cast> = keyof (typeof cast)[R]['faces'];

export function RandomActor<R extends keyof typeof cast>({
  role, position, yaw = 0, face, right = 'hold', left = 'down', nod = 0,
}: {
  role: R; position: Vector; yaw?: number; face: Face<R>;
  right?: string; left?: string; nod?: number;
}) {
  return <RicksPerson role={`random-${role}`} spec={cast[role]} position={position}
    rotY={yaw} face={String(face)} armR={right} armL={left} headTilt={nod}
    lean={nod / 3} />;
}
