// @ts-nocheck
// Episode 7 (the Mona Lisa theft, 1911-1914): the cast, built in the approved 3D InkCast kit (Ink3D).
// Brief: episode-07-mona-lisa/cast-and-sets-brief.md. Period touch from real photos (moustaches, collars, hats, coats),
// never a likeness of a real face. Every character has their own face (character-design §5d).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {EffectComposer, N8AO, Vignette, Bloom} from '@react-three/postprocessing';
import {InkPerson3D, Gate, Cam, Studio, Drawing2D} from './Ink3D';
import {EnvLight} from './materials4';
import {Knee} from './ShortEngine';

const suit = (color, tie, extra = {}) => ({base: color, jacket: {color, shirt: '#FFFFFF', tie, buttons: [0.42, 0.58], ...extra}});

export const INK_MONA = {
  // the handyman and thief, at work: short and slim, neat dark side-parted hair, a big curled moustache, the long white work coat
  vincenzo: {
    head: {w: 0.98, h: 1.0, n: 2.6, face: 1.12},
    face: {eyes: 'oval', eyeSize: 0.85, gap: 0.95, brow: 'thin', mood: -0.4, mouth: 'frown', moustache: 'curly', moustacheColor: '#1E1612', nose: 'dot'},
    hair: {color: '#1E1612', top: true, line: 0.46, part: true, sides: true},
    outfit: {base: '#EEEAE0', jacket: {color: '#F4F1EA', shirt: '#FFFFFF', tie: '#3A3A5A', buttons: [0.36, 0.5, 0.64, 0.78], buttonColor: '#C8C2B4'}},
    body: {w: 1.2, h: 1.53, leg: 0.94},
  },
  // the same man in his own clothes: brown tweed suit, high white collar, a blue tie (his room, the hotel, the trial)
  vincenzoSuit: {
    head: {w: 0.98, h: 1.0, n: 2.6, face: 1.12},
    face: {eyes: 'oval', eyeSize: 0.85, gap: 0.95, brow: 'thin', mood: -0.4, mouth: 'frown', moustache: 'curly', moustacheColor: '#1E1612', nose: 'dot'},
    hair: {color: '#1E1612', top: true, line: 0.46, part: true, sides: true},
    outfit: {...suit('#2E8A7E', '#C8323A'), pattern: 'check', patternColor: 'rgba(40,28,18,0.28)'},
    body: {w: 1.2, h: 1.3, leg: 0.97},
  },
  // the artist who finds the empty wall: tall, full brown beard, wide wondering eyes, a beret, an ochre coat, his paint box
  artist: {
    head: {w: 1.0, h: 1.12, n: 2.4, face: 1.25},
    face: {eyes: 'big', brow: 'arch', mouth: 'smirk', pointBeard: true, beardColor: '#6A4A2A'},
    hair: {color: '#6A4A2A', sides: true},
    hat: {kind: 'beret', color: '#3A2E4A'},
    outfit: suit('#E6A62A', '#B8302A'),
    body: {w: 1.26, h: 1.37, leg: 1.36},
  },
  // the museum guard: stocky, sleepy, walrus moustache, red nose, navy uniform with brass buttons and a peaked cap
  guard: {
    head: {w: 1.1, h: 0.92, n: 3.0, face: 1.25},
    face: {eyes: 'lid', eyeSize: 0.8, brow: 'bushy', mouth: 'frown', moustache: 'walrus', moustacheColor: '#5A4030', nose: 'bulb'},
    hair: {color: '#5A4030', sides: true},
    hat: {kind: 'peaked', color: '#1E2440', band: '#B8302A', badge: '#C9A24A'},
    outfit: {base: '#2F4FA8', jacket: {color: '#2F4FA8', shirt: '#2F4FA8', buttons: [0.3, 0.45, 0.6, 0.75], buttonColor: '#C9A24A', belt: true}, belly: 20},
    body: {w: 1.57, h: 1.3, leg: 1.01},
  },
  // the police fingerprint man: thin and upright, sharp beady eyes, a grey pointed beard, a charcoal suit, a magnifying glass
  detective: {
    head: {w: 0.86, h: 1.12, n: 2.4, face: 1.25},
    face: {eyes: 'beady', eyeSize: 1.2, gap: 0.85, brow: 'thin', mood: 0.5, mouth: 'pinched', pointBeard: true, beardColor: '#B4B0A8'},
    hair: {color: '#B8B4AC', top: true, line: 0.64, sides: true},
    outfit: suit('#3E7A52', '#1A2A20'),
    body: {w: 1.18, h: 1.35, leg: 1.32},
  },
  // a young police officer: big eyes, raised brows, dark blue coat and cap
  policeYoung: {
    head: {w: 0.96, h: 1.0, n: 2.4, face: 1.25},
    face: {eyes: 'big', brow: 'arch', mouth: 'o', blush: true},
    hair: {color: '#3A2418', sides: true},
    hat: {kind: 'peaked', color: '#1F2E5A', band: '#1F2E5A', badge: '#D9DEE4'},
    outfit: {base: '#2A46A0', jacket: {color: '#2A46A0', shirt: '#2A46A0', buttons: [0.3, 0.5, 0.7], buttonColor: '#E8D070'}},
    body: {w: 1.26, h: 1.3, leg: 1.24},
  },
  // an older police officer: heavy lids, bushy brows, a dark brush moustache
  policeOld: {
    head: {w: 1.04, h: 0.96, n: 2.8, face: 1.25},
    face: {eyes: 'oval', eyeSize: 0.85, brow: 'bushy', mood: 0.6, mouth: 'frown', moustache: 'brush', moustacheColor: '#2A2018'},
    hair: {color: '#4A3020', sides: true},
    hat: {kind: 'peaked', color: '#1F2E5A', band: '#1F2E5A', badge: '#D9DEE4'},
    outfit: {base: '#2A46A0', jacket: {color: '#2A46A0', shirt: '#2A46A0', buttons: [0.3, 0.5, 0.7], buttonColor: '#E8D070', belt: true}, belly: 16},
    body: {w: 1.4, h: 1.3, leg: 1.12},
  },
  // the poet: big round head, small eyes, small moustache, a bowler, a plum waistcoat and jacket, round build
  poet: {
    head: {w: 1.18, h: 1.12, n: 2.0, face: 1.19},
    face: {eyes: 'beady', eyeSize: 0.8, gap: 0.9, brow: 'thin', mouth: 'smirk', moustache: 'brush', moustacheColor: '#3A2A20', blush: true},
    hair: {color: '#3A2A20', sides: true},
    hat: {kind: 'bowler', color: '#1E1C1C'},
    outfit: {...suit('#8A4AB8', '#F2D24A'), belly: 30},
    body: {w: 1.82, h: 1.37, leg: 1.0},
  },
  // the young painter (Picasso, age 30): dark fringe, huge intense black eyes, blue work jacket, red neckerchief
  picasso: {
    head: {w: 0.98, h: 1.0, n: 2.3, face: 1.31},
    face: {eyes: 'oval', eyeSize: 1.6, gap: 1.05, brow: 'thick', mood: 0.7, mouth: 'frown', nose: 'dot'},
    hair: {color: '#2E1E14', top: true, line: 0.32, fringe: true, sides: true},
    outfit: {base: '#2F86D8', jacket: {color: '#2F86D8', shirt: '#F4F0E6', buttons: [0.45, 0.62]}, scarf: '#C8323A'},
    body: {w: 1.2, h: 1.25, leg: 1.06},
  },
  // the plumber who holds the door: round and friendly, closed happy eyes, a big moustache, a flat cap, blue overalls, a wrench
  plumber: {
    head: {w: 1.1, h: 1.0, n: 2.2, face: 1.25},
    face: {eyes: 'closed', brow: 'bushy', mouth: 'grin', moustache: 'walrus', moustacheColor: '#7A4A2A', blush: true, nose: 'bulb'},
    hair: {color: '#7A4A2A', sides: true},
    hat: {kind: 'flatcap', color: '#6A6A70'},
    outfit: {base: '#E8E0CC', bib: {color: '#3A8CE0'}, belly: 18},
    body: {w: 1.57, h: 1.3, leg: 1.06},
  },
  // the Florence art dealer: tall and elegant, clever narrow eyes, a thin moustache, a bowler, a green-black coat, a cane
  dealer: {
    head: {w: 0.92, h: 1.06, n: 2.6, face: 1.25},
    face: {eyes: 'beady', eyeSize: 1.3, gap: 0.86, brow: 'arch', mouth: 'pinched', moustache: 'waxed', moustacheColor: '#1A1612'},
    hair: {color: '#3A2416', sides: true},
    hat: {kind: 'bowler', color: '#1A1A1A'},
    outfit: suit('#2E9A58', '#B8302A', {buttons: [0.4, 0.55, 0.7]}),
    body: {w: 1.23, h: 1.46, leg: 1.3},
  },
  // the Florence museum boss: tall, older, round glasses, tired eyes, grey walrus moustache, a homburg, a long black coat
  boss: {
    head: {w: 1.0, h: 1.1, n: 2.8, face: 1.25},
    face: {eyes: 'lid', glasses: true, bags: true, brow: 'thin', mouth: 'frown', moustache: 'walrus', moustacheColor: '#9A948C'},
    hair: {color: '#9A948C', sides: true},
    hat: {kind: 'homburg', color: '#3A3A3E'},
    outfit: suit('#A8322E', '#2A2A30', {buttons: [0.4, 0.6]}),
    body: {w: 1.34, h: 1.49, leg: 1.18},
  },
};

// Crowds (Paris 1911, Florence 1913-14): period hats and coats, 10 different faces (brief §11). Women wear wide hats.
const dress = (color, trim) => ({base: color, jacket: {color, shirt: trim, buttons: [0.4, 0.52, 0.64]}});
export const CROWD = [
  {head: {w: 1.0, h: 1.05, n: 2.4, face: 1.2}, face: {eyes: 'oval', eyeSize: 1.0, brow: 'thick', mouth: 'frown', moustache: 'walrus', moustacheColor: '#5A3A22'}, hair: {color: '#5A3A22', sides: true}, hat: {kind: 'bowler', color: '#2A2624'}, outfit: suit('#C8503A', '#7A2A2A'), body: {w: 1.4, h: 1.37, leg: 1.18}},
  {head: {w: 0.92, h: 1.1, n: 2.8, face: 1.2}, face: {eyes: 'lid', glasses: true, brow: 'thin', mouth: 'pinched', moustache: 'brush', moustacheColor: '#8A8480'}, hair: {color: '#8A8480', sides: true}, hat: {kind: 'tophat', color: '#141416'}, outfit: suit('#3A6AB8', '#4A4A5A'), body: {w: 1.26, h: 1.49, leg: 1.3}},
  {head: {w: 0.94, h: 1.0, n: 2.2, face: 1.25}, face: {eyes: 'big', eyeSize: 1.1, brow: 'arch', mouth: 'smirk', blush: true}, hair: {color: '#6A3A1E', sides: true, top: true, line: 0.45}, hat: {kind: 'wide', color: '#5A3A5A', band: '#2A1A2A', flower: '#E8C8D8'}, outfit: dress('#B84A8A', '#F0E6E0'), body: {w: 1.26, h: 1.4, leg: 1.12}},
  {head: {w: 1.06, h: 0.98, n: 2.1, face: 1.25}, face: {eyes: 'closed', brow: 'bushy', mouth: 'grin', stubble: true}, hair: {color: '#3A2A1A', sides: true}, hat: {kind: 'flatcap', color: '#6A5A44'}, outfit: suit('#D89A2A', '#2A2A2A'), body: {w: 1.47, h: 1.3, leg: 1.09}},
  {head: {w: 0.9, h: 1.02, n: 2.4, face: 1.25}, face: {eyes: 'oval', eyeSize: 1.2, brow: 'thin', mouth: 'o', blush: true}, hair: {color: '#C89A5A', sides: true, top: true, line: 0.45}, hat: {kind: 'wide', color: '#E8DCC0', band: '#2A3A5A', flower: '#C83A3A'}, outfit: dress('#2E8A8A', '#F4F0E8'), body: {w: 1.23, h: 1.38, leg: 1.12}},
  {head: {w: 0.96, h: 1.12, n: 2.6, face: 1.2}, face: {eyes: 'beady', eyeSize: 1.2, brow: 'bushy', mouth: 'frown', goatee: true}, hair: {color: '#4A3626', sides: true}, hat: {kind: 'homburg', color: '#5A4A3A'}, outfit: suit('#7A9A3A', '#2A4A3A'), body: {w: 1.33, h: 1.43, leg: 1.24}},
  {head: {w: 0.9, h: 0.92, n: 2.2, face: 1.3}, face: {eyes: 'big', eyeSize: 1.2, brow: 'arch', mouth: 'grin', freckles: true}, hair: {color: '#A85A2A', sides: true}, hat: {kind: 'flatcap', color: '#4A4A50'}, outfit: suit('#E07A3A', '#A83A2A'), body: {w: 1.12, h: 1.1, leg: 0.89}},
  {head: {w: 1.12, h: 1.04, n: 2.2, face: 1.2}, face: {eyes: 'lid', bags: true, brow: 'thick', mouth: 'frown', nose: 'bulb', moustache: 'walrus', moustacheColor: '#B0AAA2'}, hair: {color: '#B0AAA2', sides: true}, hat: {kind: 'bowler', color: '#3A3430'}, outfit: suit('#5A5AB8', '#5A2A2A'), body: {w: 1.61, h: 1.37, leg: 1.06}},
  {head: {w: 0.92, h: 1.06, n: 2.6, face: 1.25}, face: {eyes: 'lid', brow: 'arch', mouth: 'smirk'}, hair: {color: '#5A3A22', sides: true, top: true, line: 0.45}, hat: {kind: 'wide', color: '#3A5A3A', band: '#1A2A1A', flower: '#F2E6A0'}, outfit: dress('#D8B030', '#F2EEE6'), body: {w: 1.2, h: 1.43, leg: 1.18}},
  {head: {w: 1.0, h: 1.0, n: 2.4, face: 1.25}, face: {eyes: 'oval', eyeSize: 0.9, brow: 'thick', mouth: 'wavy', stubble: true}, hair: {color: '#3A2416', sides: true}, hat: {kind: 'beret', color: '#2A2A3A'}, outfit: suit('#9A3A5A', '#E8C02A'), body: {w: 1.33, h: 1.3, leg: 1.12}},
];
// the three judges (Florence, 1914): black robes, white collar bands, black caps, three different faces
const robe = {base: '#141416', jacket: {color: '#141416', shirt: '#FFFFFF', tie: '#F4F0E8', buttons: []}};
export const JUDGES = [
  {head: {w: 1.0, h: 1.1, n: 2.6, face: 1.2}, face: {eyes: 'lid', brow: 'thick', mouth: 'frown', moustache: 'walrus', moustacheColor: '#C8C2BA', bags: true}, hair: {color: '#C8C2BA', sides: true}, hat: {kind: 'beret', color: '#141416'}, outfit: robe, body: {w: 1.47, h: 1.43, leg: 1.18}},
  {head: {w: 0.92, h: 1.14, n: 2.8, face: 1.2}, face: {eyes: 'beady', eyeSize: 1.2, glasses: true, brow: 'thin', mouth: 'pinched', goatee: true}, hair: {color: '#7A746C', sides: true}, hat: {kind: 'beret', color: '#141416'}, outfit: robe, body: {w: 1.33, h: 1.43, leg: 1.18}},
  {head: {w: 1.1, h: 1.0, n: 2.2, face: 1.2}, face: {eyes: 'oval', eyeSize: 0.9, brow: 'bushy', mouth: 'wavy', moustache: 'brush', moustacheColor: '#3A2A20'}, hair: {color: '#3A2A20', sides: true}, hat: {kind: 'beret', color: '#141416'}, outfit: robe, body: {w: 1.54, h: 1.3, leg: 1.12}},
];
// new roles for the flashbacks and today (shot plan v1, 21 Nov 2026)
export const EXTRA_CAST = {
  // Leonardo, old, 1516: a long white sage's beard, long hair, a soft dark cap, a long red-brown robe
  leonardo: {head: {w: 0.98, h: 1.14, n: 2.4, face: 1.2}, face: {eyes: 'lid', bags: true, brow: 'bushy', mouth: 'none', pointBeard: 'long', beardColor: '#E4E0D8'}, hair: {color: '#E4E0D8', sides: true}, hat: {kind: 'beret', color: '#2A2228'}, outfit: {base: '#7A3A2A', jacket: {color: '#7A3A2A', shirt: '#E8DCC0', buttons: []}}, body: {w: 1.4, h: 1.56, leg: 1.0}},
  // his assistant on the journey
  pupil: {head: {w: 0.94, h: 1.0, n: 2.4, face: 1.25}, face: {eyes: 'oval', eyeSize: 1.0, brow: 'arch', mouth: 'smirk'}, hair: {color: '#8A5A2A', top: true, line: 0.4, sides: true}, outfit: {base: '#3A5A7A', jacket: {color: '#3A5A7A', shirt: '#E8DCC0', buttons: [0.45, 0.6]}}, body: {w: 1.26, h: 1.3, leg: 1.18}},
  // Vincenzo's imagined Napoleonic soldiers (sepia storybook): blue coats, white cross-straps, tall caps
  soldier: {head: {w: 0.96, h: 1.04, n: 2.4, face: 1.25}, face: {eyes: 'beady', eyeSize: 1.1, brow: 'thick', mouth: 'frown', moustache: 'brush', moustacheColor: '#2A2018'}, hair: {color: '#4A3020', sides: true}, hat: {kind: 'tophat', color: '#1A1A22'}, outfit: {base: '#2A3A6A', jacket: {color: '#2A3A6A', shirt: '#F2EEE6', tie: '#F2EEE6', buttons: [0.35, 0.5, 0.65], buttonColor: '#D8C070', belt: true}}, body: {w: 1.33, h: 1.37, leg: 1.18}},
  // Italian police, 1913: black uniform, red trim, peaked cap
  carabiniere: {head: {w: 0.98, h: 1.06, n: 2.6, face: 1.25}, face: {eyes: 'oval', eyeSize: 0.95, brow: 'thick', mouth: 'pinched', moustache: 'waxed', moustacheColor: '#1A1612'}, hair: {color: '#3A2416', sides: true}, hat: {kind: 'peaked', color: '#16161C', band: '#A8201A', badge: '#D8C070'}, outfit: {base: '#16161C', jacket: {color: '#16161C', shirt: '#16161C', buttons: [0.3, 0.5, 0.7], buttonColor: '#D8C070', belt: true}}, body: {w: 1.33, h: 1.4, leg: 1.24}},
};
// today's visitors: no hats, bright casual colours, phones up
export const MODERN = [
  {head: {w: 0.95, h: 1.0, n: 2.4, face: 1.25}, face: {eyes: 'oval', eyeSize: 1.0, brow: 'arch', mouth: 'o'}, hair: {color: '#5A3A22', top: true, line: 0.42, sides: true}, outfit: {base: '#D84A3A'}, body: {w: 1.26, h: 1.3, leg: 1.18}},
  {head: {w: 1.0, h: 0.98, n: 2.2, face: 1.25}, face: {eyes: 'big', eyeSize: 1.0, brow: 'thin', mouth: 'smirk'}, hair: {color: '#C8A060', top: true, line: 0.45, sides: true}, outfit: {base: '#3A7AB8'}, body: {w: 1.23, h: 1.3, leg: 1.12}},
  {head: {w: 1.04, h: 1.04, n: 2.6, face: 1.25}, face: {eyes: 'beady', eyeSize: 1.2, brow: 'thick', mouth: 'grin', glasses: true}, hair: {color: '#3A2416', top: true, line: 0.38, sides: true}, outfit: {base: '#E8C040'}, body: {w: 1.4, h: 1.3, leg: 1.18}},
  {head: {w: 0.92, h: 1.06, n: 2.4, face: 1.25}, face: {eyes: 'lid', brow: 'arch', mouth: 'pinched'}, hair: {color: '#6A3A1E', top: true, line: 0.45, sides: true}, outfit: {base: '#4A8A5A'}, body: {w: 1.2, h: 1.35, leg: 1.18}},
  {head: {w: 0.98, h: 1.0, n: 2.2, face: 1.25}, face: {eyes: 'oval', eyeSize: 1.1, brow: 'thick', mouth: 'o', stubble: true, beardColor: '#3A2A1E'}, hair: {color: '#3A2A1E', top: true, line: 0.4, sides: true}, outfit: {base: '#2A2A30'}, body: {w: 1.37, h: 1.33, leg: 1.18}},
  {head: {w: 0.9, h: 0.96, n: 2.2, face: 1.3}, face: {eyes: 'big', eyeSize: 1.2, brow: 'arch', mouth: 'grin', freckles: true}, hair: {color: '#A85A2A', top: true, line: 0.42, sides: true}, outfit: {base: '#B84A8A'}, body: {w: 1.12, h: 1.17, leg: 0.94}},
];
// acting poses for the cast sheet only (21 Nov 2026: characters must look alive, as in Ricks)
export const SHEET_POSES = {
  vincenzo: {expr: 'neutral', armR: [40, -112], armL: [14, 8], tilt: 7, look: [0.3, 0.2]},
  vincenzoSuit: {expr: 'happy', armL: [150, 15], armR: [14, 8], tilt: -5},
  artist: {expr: 'shocked', armL: [70, -30], armR: [30, -70], propR: {kind: 'paintbox', ang: 0}},
  guard: {expr: 'neutral', armL: [48, 92], armR: [48, 92], tilt: 4},
  detective: {expr: 'angry', armL: [14, 8], armR: [40, -95], propR: {kind: 'magnifier', ang: 10}, look: [0.4, 0]},
  policeYoung: {expr: 'happy', armR: [112, -140], armL: [12, 6]},
  policeOld: {expr: 'angry', armL: [62, -112], armR: [62, -112]},
  poet: {expr: 'happy', armR: [100, -50], armL: [40, 90], tilt: -7},
  picasso: {expr: 'angry', armL: [28, -38], armR: [28, -38], tilt: 5},
  plumber: {expr: 'happy', armL: [150, 20], armR: [30, -70], propR: {kind: 'wrench', ang: 0}},
  dealer: {expr: 'neutral', armL: [48, 92], armR: [20, -20], propR: {kind: 'cane', ang: 0}, tilt: 6, look: [-0.3, 0]},
  boss: {expr: 'neutral', armL: [40, -118], armR: [14, 8], look: [0, 0.2]},
};
export const MONA_POSES = {
  vincenzo: {expr: 'neutral', armL: [12, 6], armR: [12, 6]},
  vincenzoSuit: {expr: 'worried', armL: [12, 6], armR: [12, 6]},
  artist: {expr: 'shocked', armL: [12, 6], armR: [30, -70], propR: {kind: 'paintbox', ang: 0}},
  guard: {expr: 'neutral', armL: [14, 8], armR: [14, 8]},
  detective: {expr: 'neutral', armL: [12, 6], armR: [40, -95], propR: {kind: 'magnifier', ang: 10}},
  policeYoung: {expr: 'neutral', armL: [10, 4], armR: [10, 4]},
  policeOld: {expr: 'angry', armL: [14, 8], armR: [14, 8]},
  poet: {expr: 'neutral', armL: [14, 8], armR: [14, 8]},
  picasso: {expr: 'angry', armL: [10, 4], armR: [10, 4]},
  plumber: {expr: 'happy', armL: [14, 8], armR: [30, -70], propR: {kind: 'wrench', ang: 0}},
  dealer: {expr: 'neutral', armL: [12, 6], armR: [20, -20], propR: {kind: 'cane', ang: 0}},
  boss: {expr: 'neutral', armL: [12, 6], armR: [12, 6]},
};
const LABELS = {
  vincenzo: 'Vincenzo (work coat)', vincenzoSuit: 'Vincenzo (own suit)', artist: 'The artist', guard: 'The guard', detective: 'Fingerprint detective',
  policeYoung: 'Police (young)', policeOld: 'Police (old)', poet: 'The poet', picasso: 'Picasso', plumber: 'The plumber', dealer: 'The art dealer', boss: 'The museum boss',
};

// 16:9 sheets: 'lineup' (all 12 in two rows of 6), 'heads' (neutral faces, two rows: the face-identity check), 'vincenzo' (turnaround)
const Row = ({keys, heads = false}) => {
  const gap = heads ? 1.62 : 1.86, x0 = -((keys.length - 1) * gap) / 2;
  const pose = (k) => (heads ? {...MONA_POSES[k], expr: 'neutral', propR: null} : SHEET_POSES[k] || MONA_POSES[k]);
  return (
    <AbsoluteFill style={{height: 540}}>
      <ThreeCanvas width={1920} height={540} shadows gl={{antialias: true, preserveDrawingBuffer: true}} dpr={1.5}>
        <Gate />
        {heads ? <Cam pos={[0, 1.42, 6.4]} tgt={[0, 1.36, 0]} fov={24} /> : <Cam pos={[0, 0.9, 8.6]} tgt={[0, 0.8, 0]} fov={22} />}
        <EnvLight intensity={0.35} />
        <Studio />
        {keys.map((k, i) => (
          <InkPerson3D key={k} spec={INK_MONA[k]} pose={pose(k)} position={[x0 + i * gap, 0, 0]} rotY={heads ? 0 : -0.3} />
        ))}
        <EffectComposer multisampling={0}>
          <N8AO aoRadius={0.3} intensity={2} distanceFalloff={0.6} halfRes quality="high" color="#2A1C18" />
          <Bloom intensity={0.3} luminanceThreshold={0.95} mipmapBlur />
          <Knee />
          <Vignette offset={0.3} darkness={0.25} />
        </EffectComposer>
      </ThreeCanvas>
      <div style={{position: 'absolute', left: 0, right: 0, ...(heads ? {top: 18} : {bottom: 14}), display: 'flex', justifyContent: 'center'}}>
        {keys.map((k) => (
          <div key={k} style={{width: 1920 / 6, textAlign: 'center', font: '700 22px Arial', color: '#2A2420'}}>{LABELS[k]}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
export const MonaCastSheet = ({view = 'lineup'}) => {
  const keys = Object.keys(INK_MONA);
  if (view !== 'vincenzo')
    return (
      <AbsoluteFill style={{background: '#DCD6CA'}}>
        <AbsoluteFill style={{top: 0, height: 540}}>
          <Row keys={keys.slice(0, 6)} heads={view === 'heads'} />
        </AbsoluteFill>
        <AbsoluteFill style={{top: 540, height: 540}}>
          <Row keys={keys.slice(6)} heads={view === 'heads'} />
        </AbsoluteFill>
      </AbsoluteFill>
    );
  return (
    <AbsoluteFill style={{background: '#DCD6CA'}}>
      <ThreeCanvas width={1920} height={1080} shadows gl={{antialias: true, preserveDrawingBuffer: true}} dpr={1.5}>
        <Gate />
        <Cam pos={[0, 0.95, 11]} tgt={[0, 0.72, 0]} fov={19} />
        <EnvLight intensity={0.35} />
        <Studio />
        <InkPerson3D spec={INK_MONA.vincenzo} pose={MONA_POSES.vincenzo} position={[-2.6, 0, 0]} rotY={Math.PI} />
        <InkPerson3D spec={INK_MONA.vincenzo} pose={MONA_POSES.vincenzo} position={[-1.3, 0, 0]} />
        <InkPerson3D spec={INK_MONA.vincenzo} pose={MONA_POSES.vincenzo} position={[0, 0, 0]} rotY={-0.65} />
        <InkPerson3D spec={INK_MONA.vincenzo} pose={MONA_POSES.vincenzo} position={[1.25, 0, 0]} rotY={-Math.PI / 2} />
        <InkPerson3D spec={INK_MONA.vincenzoSuit} pose={MONA_POSES.vincenzoSuit} position={[2.5, 0, 0]} rotY={-0.3} />
        <EffectComposer multisampling={0}>
          <N8AO aoRadius={0.3} intensity={2} distanceFalloff={0.6} halfRes quality="high" color="#2A1C18" />
          <Bloom intensity={0.3} luminanceThreshold={0.95} mipmapBlur />
          <Knee />
          <Vignette offset={0.3} darkness={0.3} />
        </EffectComposer>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
