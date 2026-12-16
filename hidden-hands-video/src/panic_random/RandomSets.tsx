import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {makeCinderblockTex, makeTileFloorTex, makeWoodPlankTex} from '../three/RicksSetVFX';
import {RicksInked, setRicksLight} from '../three/RicksThreeKit';
import {stampedMetal} from './boardMaterials';
import {
  COIN_CHANCE_DENOMINATOR, COIN_RADIUS, COIN_SEQUENCES, COIN_THICKNESS,
  COIN_SURFACE, DIGITS, EQUAL_DIGIT_CHANCE, SEVEN_STUDY_CHANCE, TABLE_TOP,
  coinCenter, digitCenter,
} from './layout.mjs';

type V = [number, number, number];
const palette = {ink: '#24273A', cream: '#FFF1D5', mint: '#9AD8C2', teal: '#274D51',
  blue: '#243D54', brass: '#E8AF58', copper: '#B6704C'};

export function Block({at, size, color, bevel = 0.025, texture, outline = 0.007}: {
  at: V; size: V; color: string; bevel?: number;
  texture?: {map: THREE.Texture; bumpMap: THREE.Texture}; outline?: number;
}) {
  const [w, h, d] = size;
  const geo = useMemo(() => new RoundedBoxGeometry(w, h, d, 3, Math.min(bevel, w / 3, h / 3, d / 3)), [w, h, d, bevel]);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({
    color, map: texture?.map, bumpMap: texture?.bumpMap, bumpScale: 0.014, roughness: 0.79,
  }), [color, texture]);
  return <RicksInked geo={geo} mat={mat} outline={outline} position={at} />;
}

export function Plate({at, size, text, flat = false, fg = palette.cream, bg = palette.ink, coinFace, imprint = false}: {
  at: V; size: [number, number]; text?: string; flat?: boolean; fg?: string; bg?: string; coinFace?: 'head' | 'tail';
  imprint?: boolean;
}) {
  const [w, h] = size;
  const map = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(128, Math.round(w / h * 180));
    canvas.height = 180;
    const ctx = canvas.getContext('2d')!;
    if (!imprint) {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.fillStyle = fg;
    if (coinFace === 'head') {
      ctx.beginPath();
      ctx.ellipse(canvas.width * 0.47, 70, 33, 39, -0.10, 0, 2 * Math.PI);
      ctx.moveTo(canvas.width * 0.37, 94);
      ctx.lineTo(canvas.width * 0.63, 64);
      ctx.lineTo(canvas.width * 0.70, 83);
      ctx.lineTo(canvas.width * 0.60, 90);
      ctx.lineTo(canvas.width * 0.58, 112);
      ctx.lineTo(canvas.width * 0.67, 136);
      ctx.lineTo(canvas.width * 0.27, 136);
      ctx.lineTo(canvas.width * 0.38, 111);
      ctx.closePath();
      ctx.fill();
    } else if (coinFace === 'tail') {
      ctx.beginPath();
      for (let point = 0; point < 10; point++) {
        const angle = point * Math.PI / 5 - Math.PI / 2;
        const radius = point % 2 === 0 ? 57 : 25;
        ctx.lineTo(canvas.width / 2 + radius * Math.cos(angle), 90 + radius * Math.sin(angle));
      }
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.font = 'bold 116px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text ?? '', canvas.width / 2, 92, canvas.width * 0.90);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
  }, [w, h, fg, bg, text, coinFace, imprint]);
  React.useEffect(() => () => map.dispose(), [map]);
  return <mesh position={at} rotation={[flat ? -Math.PI / 2 : 0, 0, 0]}>
    <planeGeometry args={size} />
    {imprint
      ? <meshStandardMaterial map={map} color="#F6BC64" alphaTest={0.42} roughness={0.47} metalness={0.22} />
      : <meshBasicMaterial map={map} toneMapped={false} />}
  </mesh>;
}

export function DemoRoom({bench = true, look}: {bench?: boolean; look?: 'office' | 'coins'}) {
  setRicksLight({dir: [-0.60, 0.66, 0.46], key: '#FFDDA4', keyI: look ? 1.25 : 1.12, amb: '#8BABE7', ambI: look ? 0.68 : 0.53});
  const surfaces = useMemo(() => ({
    wall: makeCinderblockTex(look === 'office' ? '#6CADE0' : look === 'coins' ? '#5D8296' : '#355B65',
      look === 'office' ? '#669993' : look === 'coins' ? '#4E6D82' : '#233B4F', [4, 3]),
    wood: look ? makeWoodPlankTex('#B97751', '#946046', [1, 1], 5) : makeWoodPlankTex('#BA8258', '#6D4B3D', [2, 2], 7),
    floor: look ? makeTileFloorTex('#638EAA', '#7CA8B7', '#50718D', [6, 5]) : makeTileFloorTex('#495B6C', '#506779', '#2A3B4B', [6, 5]),
  }), [look]);
  return <>
    <color attach="background" args={['#294859']} />
    <hemisphereLight args={look ? ['#C8E9FF', '#B18C75', 1.65] : ['#A8CBEC', '#725449', 1.25]} />
    <directionalLight position={look ? [-2.3, 4.3, 2.6] : [-3.5, 5, 2.8]} intensity={look ? 2.65 : 2.2} color="#FFDEA8" castShadow
      shadow-mapSize={[1024, 1024]} shadow-camera-left={-3} shadow-camera-right={3}
      shadow-camera-top={3} shadow-camera-bottom={-3} shadow-normalBias={look ? 0.009 : 0.02} />
    <pointLight position={[2.0, 2.0, 0.8]} color="#A8CFFF" intensity={2.2} distance={6} />
    <mesh position={[0, 1.9, -2.18]} receiveShadow>
      <planeGeometry args={[8, 3.8]} />
      <meshStandardMaterial map={surfaces.wall.map} bumpMap={surfaces.wall.bumpMap} bumpScale={0.016} roughness={0.93} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[14, 11]} />
      <meshStandardMaterial map={surfaces.floor.map} roughness={0.9} />
    </mesh>
    <Block at={[0, 0.085, -2.145]} size={[7.0, 0.17, 0.09]} color="#243B4C" />
    {/* Warm shadow box, fixed window and layered trim establish the room at portrait scale. */}
    <Block at={[1.07, 2.03, -2.10]} size={[1.58, 1.16, 0.13]} color="#DBC0A0" />
    <Block at={[1.07, 2.03, -2.016]} size={[1.43, 0.99, 0.035]} color="#75AEB8" />
    {[0.624, 1.515].map(x => <Block key={x} at={[x, 2.03, -1.99]} size={[0.026, 0.99, 0.03]} color="#E6CBA4" />)}
    <Block at={[1.07, 2.04, -1.99]} size={[1.44, 0.038, 0.03]} color="#E6CBA4" />
    <Block at={[1.07, 1.45, -1.94]} size={[1.68, 0.077, 0.26]} color="#C59668" texture={surfaces.wood} />
    {look && <>
      <pointLight position={[1.1, 2.15, -0.78]} color="#C7F8F2" intensity={3.1} distance={3.7} />
      {[1.68, 1.77, 1.86, 1.95, 2.04, 2.13, 2.22, 2.31, 2.40, 2.49].map(y => 
        <Block key={y} at={[1.07, y, -1.948]} size={[1.41, 0.025, 0.035]} color="#F1D5B1" outline={0.002} />)}
    </>}
    <mesh position={[-1.08, 2.41, -1.86]} rotation={[Math.PI, 0, 0]}>
      <cylinderGeometry args={[0.17, 0.078, 0.19, 30]} />
      <meshStandardMaterial color="#AC5B3F" roughness={0.66} />
    </mesh>
    <pointLight position={[-1.08, 2.27, -1.80]} color="#FFBE7A" intensity={look ? 2.30 : 4} distance={4.2} />
    <Block at={[-1.21, 1.12, -1.89]} size={[1.14, 0.08, 0.30]} color="#C09168" texture={surfaces.wood} />
    <Block at={[-1.38, 1.26, -1.94]} size={[0.34, 0.21, 0.22]} color="#9F5849" />
    <Block at={[-1.04, 1.21, -1.90]} size={[0.22, 0.10, 0.16]} color="#507D7B" />
    {bench && <>
      <Block at={[0, TABLE_TOP - 0.06, 0]} size={[1.79, 0.12, 1.04]} color="#FFFFFF" bevel={0.052} texture={surfaces.wood} />
      <Block at={[0, 0.62, 0.369]} size={[1.64, 0.19, 0.10]} color="#72513F" texture={surfaces.wood} />
      {[-0.72, 0.72].map(x => <Block key={x} at={[x, 0.36, 0.26]} size={[0.103, 0.72, 0.22]} color="#705640" />)}
    </>}
  </>;
}

export function DigitBoard() {
  return <>
    <Block at={[0, TABLE_TOP + 0.019, 0.01]} size={[1.45, 0.038, 0.63]} color={palette.teal} />
    {DIGITS.map(digit => {
      const [x, y, z] = digitCenter(digit);
      return <group key={digit}>
        <Block at={[x, y, z]} size={[0.222, 0.032, 0.211]} color="#D8AE7F" />
        <Plate at={[x, y + 0.017, z]} size={[0.185, 0.161]} text={String(digit)} flat />
      </group>;
    })}
  </>;
}

export function DigitResultBoard() {
  const bottom = 1.16;
  const scale = 0.019;
  const bars = [
    {x: -0.30, value: EQUAL_DIGIT_CHANCE, color: '#659AB3', label: '10%'},
    {x: 0.30, value: SEVEN_STUDY_CHANCE, color: palette.brass, label: '28.4%'},
  ];
  return <>
    <Block at={[0, 1.52, -0.19]} size={[1.40, 1.04, 0.105]} color={palette.ink} />
    <Block at={[0, 0.97, -0.22]} size={[0.21, 0.33, 0.22]} color="#735239" />
    <Block at={[0, 0.835, -0.20]} size={[0.76, 0.05, 0.35]} color="#53463E" />
    {bars.map(({x, value, color, label}) => {
      const h = value * scale;
      return <group key={label}>
        <Block at={[x, bottom + h / 2, -0.091]} size={[0.32, h, 0.064]} color={color} />
        <Plate at={[x, bottom + h + 0.071, -0.049]} size={[0.42, 0.104]} text={label} fg={color} />
      </group>;
    })}
    <Plate at={[0.30, 1.073, -0.129]} size={[0.144, 0.118]} text="7" />
  </>;
}

const coinReeds = (() => {
  let map: THREE.CanvasTexture | undefined;
  return () => {
    if (map) return map;
    const canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 24;
    const context = canvas.getContext('2d')!;
    context.fillStyle = '#A46735';
    context.fillRect(0, 0, 512, 24);
    for (let x = 0; x < 512; x += 8) {
      context.fillStyle = '#E7B875'; context.fillRect(x + 1, 2, 3, 20);
      context.fillStyle = '#7C4C31'; context.fillRect(x + 5, 2, 1, 20);
    }
    map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    return map;
  };
})();

export function DemoCoin({side, at, spin = 0, detailed = false}: {side: string; at: V; spin?: number; detailed?: boolean}) {
  return <group position={at} rotation={[(side === 'H' ? 0 : Math.PI) + spin, 0, 0]}>
    <mesh castShadow receiveShadow>
      <cylinderGeometry args={[COIN_RADIUS, COIN_RADIUS, COIN_THICKNESS, 48]} />
      <meshStandardMaterial color={detailed ? '#E7A13E' : palette.brass} metalness={detailed ? 0.28 : 0.48} roughness={0.39} />
    </mesh>
    {detailed && <mesh>
      <cylinderGeometry args={[COIN_RADIUS + 0.0006, COIN_RADIUS + 0.0006, COIN_THICKNESS * 0.72, 48, 1, true]} />
      <meshStandardMaterial map={coinReeds()} metalness={0.38} roughness={0.46} />
    </mesh>}
    {['H', 'T'].map((face, index) => (
      <group key={face} rotation={[index * Math.PI, 0, 0]}>
        {detailed && <mesh position={[0, COIN_THICKNESS / 2 + 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.095, 0.0032, 6, 48]} />
          <meshStandardMaterial color={face === 'H' ? '#F9CF70' : '#C4905B'} metalness={0.30} roughness={0.30} />
        </mesh>}
        <mesh position={[0, COIN_THICKNESS / 2 + 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.092, 40]} />
          <meshStandardMaterial color={detailed ? '#FFFFFF' : face === 'H' ? palette.brass : palette.copper}
            map={detailed ? stampedMetal(face === 'H') : null} metalness={detailed ? 0.16 : 0.22} roughness={detailed ? 0.42 : 0.37} />
        </mesh>
        <Plate at={[0, COIN_THICKNESS / 2 + 0.002, 0]} size={[0.122, 0.107]}
          coinFace={face === 'H' ? 'head' : 'tail'} fg={detailed ? '#895230' : '#291C1C'} bg={face === 'H' ? palette.brass : palette.copper}
          flat imprint={detailed} />
      </group>
    ))}
  </group>;
}

export function CoinBoard({stage, motion}: {
  stage: 'quiz' | 'result' | 'finish';
  motion?: {drops: number[]; finalFlip: number; odds: boolean; handled?: boolean};
}) {
  const finish = stage === 'finish';
  return <>
    <Block at={[0, TABLE_TOP + 0.0075, 0]} size={[1.62, 0.015, 0.80]} color={motion ? '#375C61' : palette.blue} />
    <Block at={[0, COIN_SURFACE + 0.002, 0]} size={[1.48, 0.004, 0.013]} color={motion ? '#A18A57' : '#73919A'} />
    {motion && <>
      <Block at={[0, COIN_SURFACE + 0.001, -0.375]} size={[1.48, 0.003, 0.007]} color="#65808E" />
      <Block at={[0, COIN_SURFACE + 0.001, 0.375]} size={[1.48, 0.003, 0.007]} color="#65808E" />
      {[-0.75, 0.75].map(x => <Block key={x} at={[x, COIN_SURFACE + 0.001, 0]} size={[0.007, 0.003, 0.75]} color="#65808E" />)}
      {[-0.19, 0.18].slice(0, finish ? 1 : 2).map((z, row) => <group key={z}>
        {Array.from({length: 4}, (_, col) => {
          const [x] = coinCenter(row, col);
          return <mesh key={col} position={[x, COIN_SURFACE + 0.001, z]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.112, 0.116, 32]} />
            <meshBasicMaterial color="#788365" />
          </mesh>;
        })}
      </group>)}
    </>}
    {(finish ? COIN_SEQUENCES.slice(0, 1) : COIN_SEQUENCES).map((sequence, row) => (
      <group key={sequence}>
        {Array.from(sequence, (side, column) => {
          if (motion?.handled && (!finish || column === 3)) return null;
          const p = motion ? finish ? column === 3 ? motion.finalFlip : 1 : motion.drops[row * 4 + column] : 1;
          if (p <= 0) return null;
          const [x, y, z] = coinCenter(row, column);
          const spin = 2 * Math.PI * (1 - p);
          const arc = finish ? 0.32 * 4 * p * (1 - p) : 0.12 * (1 - p) ** 2;
          const clearance = COIN_RADIUS * Math.abs(Math.sin(spin));
          return <DemoCoin key={column} side={side} at={[x, y + arc + clearance, z]} spin={spin} detailed={!!motion} />;
        })}
        {(motion ? motion.odds : stage === 'result') && <Plate at={[0.603, COIN_SURFACE + 0.003, coinCenter(row, 0)[2]]}
          size={[0.28, 0.108]} text={`1 / ${COIN_CHANCE_DENOMINATOR}`} flat fg={palette.mint} />}
      </group>
    ))}
  </>;
}
