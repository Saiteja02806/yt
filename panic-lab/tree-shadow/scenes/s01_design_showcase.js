import { shot } from '../engine.js';
import {
  buildVillageGround,
  buildMangoTree,
  buildLandlordHouse,
  buildNavaruCot,
  buildToonGoat
} from '../models.js';

function buildVillageSet(S, lightKind = 'day') {
  S.light(lightKind);
  buildVillageGround(S, lightKind === 'sunset' ? '#f6b87e' : '#87ceeb');
  const tree = buildMangoTree(S, [-2.2, -1.5]);
  const house = buildLandlordHouse(S, [2.3, -2.5], -0.35);
  const cot = buildNavaruCot(S, [1.55, -0.95], -0.35, 0.36);
  const goat1 = buildToonGoat(S, [0.45, -0.05], 0.55, '#f4efe6');
  const goat2 = buildToonGoat(S, [2.75, 0.15], -0.65, '#8c6239');
  return { tree, house, cot, goat1, goat2 };
}

function spawnCast(S) {
  const farmer = S.char({
    name: 'Raju (Farmer)',
    body: 'regular',
    skin: 'tan',
    hair: { type: 'short', color: '#1b1b1b' },
    top: { type: 'tee', color: '#d97706' },
    bottom: { type: 'pants', color: '#f3efe6' },
    shoes: '#5c3a21'
  }, { at: [-0.85, 0.55], ry: 0.35, face: 'smug', pose: 'hips' });

  const landlord = S.char({
    name: 'Dora (Landlord)',
    body: 'round',
    skin: 'light',
    hair: { type: 'side', color: '#4a4a4a' },
    top: { type: 'shirt', color: '#faf6ee' },
    bottom: { type: 'pants', color: '#d4a843' },
    shoes: '#222222'
  }, { at: [0.75, 0.45], ry: -0.45, face: 'angry', pose: 'point' });

  const elder = S.char('walt', {
    at: [-1.85, -0.25],
    ry: 0.55,
    face: 'surprised',
    pose: 'chin'
  });

  return { farmer, landlord, elder };
}

// ---- 1: Character Lineup Showcase ----
shot({
  t0: 0,
  captions: false,
  build(S) {
    const set = buildVillageSet(S, 'day');
    const cast = spawnCast(S);
    const tea = S.prop('mug', { fill: 'tea', print: 'none' });
    cast.farmer.hold(tea, 'L');
    const cash = S.prop('money_stack', { count: 2 });
    cast.landlord.hold(cash, 'R');
    S.camera('creep', { on: [-0.15, 1.05, 0.35], frame: 3.8, yaw: 14, creep: 0.04 });
    return { ...set, ...cast, tea, cash };
  }
});

// ---- 2: Full Village BG Set Showcase ----
shot({
  t0: 2.5,
  captions: false,
  build(S) {
    const set = buildVillageSet(S, 'sunset');
    const cast = spawnCast(S);
    cast.farmer.place(1.45, -0.92, -0.35, 0.36);
    cast.farmer.sit([1.45, 0.72, -0.92], S.t0 - 1, { ry: -0.35, face: 'smug', pose: 'lounge' });
    cast.landlord.place(2.35, 0.35, -0.8);
    cast.landlord.stand('armsUp');
    cast.landlord.face('furious');
    S.camera('creep', { on: [0.1, 1.45, -1.2], frame: 6.4, yaw: 20, creep: 0.03 });
    return { ...set, ...cast };
  }
});
