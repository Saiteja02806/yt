// @ts-nocheck
// Episode 3 Short (9:16): "He went to a job interview. His company lost six billion dollars."
// 29 shots, each starting on its cue word (episode-03-binance/ep03-shot-plan.md). Two worlds intercut:
// his (warm) and the hackers' (dark blue).
import React from 'react';
import {makeShort} from './ShortEngine';
import {HomeSet, ScreenSet, OfficeSet, TowerSet, CoinVaultSet, HackerSet, typing} from './BinanceSets';
import CAPTIONS from './bn_captions.json';

const c01 = (x) => Math.max(0, Math.min(1, x));
const q = (u, n) => Math.min(n, Math.floor(u * (n + 1))); // step a value 0..n over the shot

// 20-minute timer in the corner while the money leaves (numbers are shown, not just said)
const Timer = ({u}) => {
  const m = Math.min(20, Math.round(u * 1.25 * 20));
  return (
    <div style={{position: 'absolute', top: 250, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
      <div style={{fontFamily: 'Consolas, monospace', fontWeight: 700, fontSize: 110, color: '#FF3B3B', background: 'rgba(10,10,14,0.85)', border: '8px solid #FF3B3B', borderRadius: 18, padding: '4px 34px'}}>
        {String(m).padStart(2, '0')}:00
      </div>
    </div>
  );
};
const Dramatized = () => (
  <div style={{position: 'absolute', top: 200, right: 40, fontFamily: 'Arial', fontWeight: 700, fontSize: 30, color: '#FFFFFF', background: 'rgba(0,0,0,0.55)', padding: '6px 14px', borderRadius: 8, letterSpacing: 2}}>DRAMATIZED</div>
);

// camera keys: [u, position, target, fov]
const HOME_OVER = [[0, [-3.4, 4.4, 4.6], [0.1, 3.0, 1.0], 52], [1, [-3.0, 4.3, 4.1], [0.1, 3.0, 1.0], 50]];
const HOME_FACE = [[0, [0.9, 3.9, -2.4], [0, 3.3, 2.35], 46], [1, [0.7, 3.85, -1.9], [0, 3.3, 2.35], 44]];
const SCREEN = [[0, [0, 0.85, 2.4], [0, 0.56, -0.64], 40], [1, [0, 0.8, 2.15], [0, 0.56, -0.64], 40]];
const SCREEN_CLOSE = [[0, [-0.25, 0.68, 1.1], [-0.2, 0.6, -0.64], 40], [1, [-0.25, 0.66, 0.95], [-0.2, 0.6, -0.64], 40]];
const VAULT_WIDE = [[0, [0, 4.6, 10], [0, 2.2, -5], 52], [1, [0, 5.2, 12], [0, 2.0, -5], 54]];
const HACK_FACE = [[0, [1.4, 3.9, -5.1], [0, 2.9, -1.4], 70], [1, [1.2, 3.85, -4.9], [0, 2.95, -1.4], 66]];
const HACK_SCREEN = [[0, [1.6, 3.7, -0.4], [0, 3.4, -5], 48], [1, [1.3, 3.6, -1.0], [0, 3.4, -5], 44]];

const CFG = [
  /* 1 He attended a job interview */ {S: HomeSet, p: (u, f) => ({screen: 'call', eng: {expr: 'happy', armR: 'wave'}}), cam: HOME_OVER},
  /* 2 that made his company */ {S: CoinVaultSet, p: () => ({level: 1}), cam: [[0, [0, 3.0, 7], [0, 2.4, -5], 50], [1, [0, 3.4, 8.5], [0, 2.2, -5], 52]]},
  /* 3 lose six billion dollars. */ {S: CoinVaultSet, p: (u) => ({level: 1 - u, drain: u}), cam: [[0, [0, 3.6, 9], [0, 2.0, -5], 52], [1, [0, 5.0, 12], [0, 1.6, -4], 56]]},
  /* 4 He's an engineer at Binance, */ {S: OfficeSet, p: () => ({}), cam: [[0, [0.9, 3.9, 5.6], [0, 3.3, 0.4], 46], [1, [0.6, 3.8, 4.8], [0, 3.35, 0.4], 44]]},
  /* 5 the biggest crypto exchange in the world. */ {S: TowerSet, p: () => ({}), cam: [[0, [0, 3, 40], [0, 14, -18], 58], [1, [0, 10, 44], [0, 30, -18], 60]]},
  /* 6 One day, a recruiter from another company */ {S: ScreenSet, p: () => ({screen: 'chat'}), cam: SCREEN},
  /* 7 offers him a dream job. */ {S: HomeSet, p: () => ({screen: 'chat', eng: {expr: 'happy'}}), cam: HOME_FACE},
  /* 8 She's friendly. */ {S: ScreenSet, p: () => ({screen: 'call'}), cam: SCREEN},
  /* 9 She even shares her personal photos, */ {S: ScreenSet, p: (u) => ({screen: 'photos', sp: q(u * 1.3, 3)}), cam: SCREEN},
  /* 10 so he'll trust her. */ {S: HackerSet, p: () => ({main: 'photos', mp: 3, hackerExpr: 'smug'}), cam: HACK_FACE},
  /* 11 The first interview goes great. */ {S: HomeSet, p: () => ({screen: 'call', eng: {expr: 'happy', armR: 'wave', armL: 'wave'}}), cam: HOME_FACE},
  /* 12 In the second, they give him a small coding test. */ {S: ScreenSet, p: (u) => ({screen: 'boss', sp: u > 0.45 ? 1 : 0}), cam: SCREEN},
  /* 13 "Just run this file." */ {S: ScreenSet, p: () => ({screen: 'boss', sp: 1}), cam: SCREEN_CLOSE, over: () => <Dramatized />},
  /* 14 So he runs it, */ {S: ScreenSet, p: (u) => ({screen: 'run', sp: Math.round(c01(u * 1.2) * 10) / 10}), cam: SCREEN, cut: true},
  /* 15 on the laptop Binance gave him for work. */ {S: HomeSet, p: () => ({screen: 'desktop', eng: {expr: 'focused'}}), cam: [[0, [0.9, 3.4, -3.2], [0, 2.9, 1.6], 46], [1, [0.7, 3.3, -2.8], [0, 2.95, 1.6], 44]]},
  /* 16 Then he closes it and waits for the job offer. */ {S: HomeSet, p: (u) => ({screen: 'desktop', open: 1 - c01((u - 0.05) / 0.3), eng: {expr: 'happy', armR: u < 0.35 ? {E: [0.62, 0.7, 0.42], W: [0.25, 0.9, 0.95], hand: 'ball'} : 'hips', armL: 'hips'}}), cam: [[0, [-2.6, 4.2, -2.6], [0, 3.0, 2.0], 50], [1, [-2.3, 4.1, -2.2], [0, 3.05, 2.0], 48]]},
  /* 17 What he doesn't know */ {S: HackerSet, p: () => ({main: 'code', mp: 1}), cam: [[0, [4.2, 4.8, 3.6], [0, 3.2, -3], 52], [1, [3.6, 4.6, 2.6], [0, 3.3, -3], 50]]},
  /* 18 is that the recruiter is a hacker. */ {S: HackerSet, p: (u) => ({main: 'flip', mp: u > 0.35 ? 1 : 0}), cam: HACK_SCREEN},
  /* 19 And that file just gave the hackers control of his laptop. */ {S: HackerSet, p: (u) => ({main: 'remote', mp: Math.round(u * 12) / 12}), cam: [[0, [1.5, 4.5, 0.4], [0, 3.4, -5], 46], [1, [1.2, 4.3, -0.2], [0, 3.4, -5], 44]]},
  /* 20 The hackers wait for weeks. */ {S: HackerSet, p: (u) => ({main: 'remote', mp: 1, cal: c01((u - 0.1) * 1.3)}), cam: [[0, [-2.4, 4.4, 1.2], [-4.6, 3.8, -5.35], 48], [1, [-2.6, 4.4, 0.6], [-4.8, 3.8, -5.35], 46]]},
  /* 21 From his laptop, they break into two more engineers' computers. */ {S: HackerSet, p: (u) => ({main: 'map', mp: Math.round(c01(u * 1.15) * 10) / 10, cal: 1}), cam: HACK_SCREEN},
  /* 22 On one of them, they find a digital key. */ {S: OfficeSet, p: () => ({night: true, keyScreen: true}), cam: [[0, [-2.0, 3.2, 2.2], [-2.5, 2.7, -1.0], 44], [1, [-2.2, 3.0, 1.4], [-2.5, 2.7, -1.0], 42]]},
  /* 23 A key that can move Binance's money. */ {S: CoinVaultSet, p: (u) => ({level: 1, keyFly: c01(u * 1.2), unlock: u > 0.8 ? 1 : 0}), cam: [[0, [3, 4.8, 8], [-3, 4, -7], 50], [1, [1.5, 4.6, 6], [-5, 4.2, -9], 48]]},
  /* 24 Then, one Thursday afternoon, they use it. */ {S: HackerSet, p: (u) => ({main: 'key', mp: 0, press: u > 0.6 ? u : 0, thursday: true, cal: 1}), cam: HACK_FACE},
  /* 25 About twenty minutes later, */ {S: CoinVaultSet, p: (u) => ({level: 1 - u * 0.95, drain: u, unlock: 1}), cam: VAULT_WIDE, over: (u) => <Timer u={u} />},
  /* 26 six billion dollars is gone. */ {S: CoinVaultSet, p: (u) => ({level: 0, lastCoin: u, unlock: 1}), cam: [[0, [0.4, 1.3, 4.2], [0, 0.4, 0.6], 44], [1, [0.3, 1.1, 3.6], [0, 0.4, 0.6], 40]]},
  /* 27 The biggest crypto theft ever recorded. */ {S: OfficeSet, p: () => ({alert: true, shocked: true}), cam: [[0, [0, 5.4, 9.5], [0, 3.2, -3], 54], [1, [0, 5.0, 8.5], [0, 3.3, -3], 52]]},
  /* 28 Binance paid for the loss itself, */ {S: CoinVaultSet, p: (u) => ({level: c01(u * 1.1), refill: u, unlock: 1}), cam: VAULT_WIDE},
  /* 29 so no customer lost money. */ {S: TowerSet, p: () => ({customer: true}), cam: [[0, [3.6, 3.8, 11.5], [2.2, 2.8, 4.4], 46], [1, [3.4, 3.7, 10.5], [2.2, 2.85, 4.4], 44]]},
];
CFG.forEach((c) => { if (!c.post) c.post = {bloom: 0.25}; });
const STARTS = [0, 1.49, 2.25, 3.89, 5.42, 7.72, 9.53, 11.13, 11.94, 13.61, 14.67, 16.65, 19.2, 20.45, 21.39, 23.62, 26.22, 27.4, 29.23, 32.41, 34.24, 37.35, 39.57, 41.96, 44.47, 45.72, 47.7, 49.99, 51.83];

const built = makeShort({CFG, starts: STARTS, end: 53.6, audio: 'ep03/narration.m4a', captions: CAPTIONS});
export const ShortBN = built.Short;
export const BN_SHORT_FRAMES = built.TOTAL;
