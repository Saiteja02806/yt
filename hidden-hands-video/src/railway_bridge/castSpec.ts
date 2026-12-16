// @ts-nocheck
// Stolen-bridge Short cast (2 Dec 2026). Every pair differs in build, headwear, costume, trait and face.
// Job traits read at once (user rule): hi-vis + white hard hat + clipboard (boss), welding visor + cutter (torch),
// yellow hard hat + red ear defenders (crane driver), police caps + belly/notebook (sergeant), thin + big eyes (young
// officer), maroon railway cap + waistcoat + rubber stamp (inspector).
const E = (eyes, brows, mouth, extra = {}) => ({eyes, brows, mouth, ...extra});

export const BRIDGE_CAST = {
  boss: {
    label: 'Boss thief', W: 0.46, hh: 0.95, bw: 0.80, bh: 1.02, leg: 1.08,
    coat: '#6A3A2A', costume: 'flannel', vest: '#FF7A1A',
    hair_style: 'none', hair_col: '#2A1C14', hat: 'none', traits: ['hardhat'],
    defaultProp: 'clipboard',
    faces: {
      grin:   E('happy', 'raised', 'grin'),
      smug:   E('sleepy', 'raised', 'smirk'),
      calm:   E('dot', 'flat', 'smile'),
      frozen: E('ring', 'raised', 'flat', {sweat: true}),
      blink:  E('blink', 'raised', 'grin'),
    },
  },
  torch: {
    label: 'Torch man', W: 0.44, hh: 1.0, bw: 0.66, bh: 1.06, leg: 1.2,
    coat: '#3B4B5E', costume: 'bartender',
    hair_style: 'none', hair_col: '#5A3A1E', hat: 'beanie', hatCol: '#C8482A', band: '#8A2A1A', traits: [],
    defaultProp: 'gas_cutter',
    faces: {
      focus:  E('small', 'angry', 'gritted'),
      scared: E('ring', 'worried', 'wavy', {sweat: true}),
      calm:   E('dot', 'flat', 'flat'),
    },
  },
  driver: {
    label: 'Crane driver', W: 0.47, hh: 0.92, bw: 0.86, bh: 0.96, leg: 0.98,
    coat: '#2F5A3A', costume: 'flannel', vest: '#E8D81E',
    hair_style: 'none', hair_col: '#1A1414', hat: 'none', traits: ['hardhat_y', 'earmuffs'],
    defaultProp: null, blush: true,
    faces: {
      happy:  E('dot', 'raised', 'grin', {blush: true}),
      scared: E('ring', 'worried', 'o', {sweat: true}),
      calm:   E('dot', 'flat', 'smile'),
    },
  },
  sergeant: {
    label: 'Sergeant', W: 0.48, hh: 0.93, bw: 0.92, bh: 1.0, leg: 0.98,
    coat: '#22377A', costume: 'police',
    hair_style: 'sides', hair_col: '#7A7680', hat: 'police_cap', hatCol: '#1A2A5E', band: '#E8C24A',
    glasses: true, traits: ['badge'], defaultProp: null,
    faces: {
      stern:   E('small', 'angry', 'flat'),
      talk:    E('small', 'angry', 'o'),
      read:    E('sleepy', 'flat', 'flat'),
      satisfy: E('sleepy', 'raised', 'smile'),
      calm:    E('dot', 'flat', 'smile'),
    },
  },
  young: {
    label: 'Young officer', W: 0.42, hh: 1.02, bw: 0.6, bh: 1.1, leg: 1.3,
    coat: '#2A4590', costume: 'police',
    hair_style: 'sides', hair_col: '#C88A3A', hat: 'police_cap', hatCol: '#1A2A5E', band: '#D4DCE8',
    traits: [], defaultProp: null, blush: true,
    faces: {
      curious: E('ring', 'raised', 'smile'),
      happy:   E('happy', 'raised', 'grin', {blush: true}),
      calm:    E('dot', 'raised', 'flat'),
    },
  },
  inspector: {
    label: 'Railway inspector', W: 0.45, hh: 0.98, bw: 0.72, bh: 1.08, leg: 1.12,
    coat: '#5A1E2A', costume: 'pinstripe_suit', tie: '#E0B040',
    hair_style: 'none', hair_col: '#3A2A20', hat: 'peaked', hatCol: '#6A1626', band: '#E0B040',
    traits: ['gold_pin'], defaultProp: 'stamp',
    faces: {
      whistle: E('happy', 'raised', 'o'),
      shock:   E('ring', 'raised', 'o', {sweat: true, multi_sweat: true}),
      doubt:   E('small', 'worried', 'frown'),
      angry:   E('small', 'angry', 'gritted'),
    },
  },
};
