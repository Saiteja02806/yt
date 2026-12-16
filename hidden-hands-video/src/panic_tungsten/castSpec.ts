// @ts-nocheck
/**
 * Panic Lab — "The Gold Bars Filled With Tungsten"
 * 5-character anti-clone cast spec (every pair differs across 4+ of 6 axes:
 * build, headwear/hair, eyewear/signature, 360° matte costume, role traits, expressions).
 * Zero shiny cloth glare; every role reads instantly from silhouette + 3D job traits.
 */

export const TUNGSTEN_CAST = {
  dealer: {
    label: 'THE DEALER',
    sub: 'Gold Shop Owner (Hero)',
    W: 0.45, hh: 0.96, bw: 0.74, bh: 1.03, leg: 1.14,
    coat: '#1F4D3C', // Deep matte emerald jeweler waistcoat
    costume: 'cardigan',
    hair_style: 'part_classic',
    hair_col: '#3A2518',
    hat: 'none',
    glasses: true,
    traits: ['loupe', 'gold_pin'],
    defaultProp: 'xrf_gun',
    faces: {
      calm:    {eyes: 'dot',    brows: 'flat',    mouth: 'smile'},
      doubt:   {eyes: 'sleepy', brows: 'worried', mouth: 'flat'},
      happy:   {eyes: 'happy',  brows: 'raised',  mouth: 'grin'},
      shock:   {eyes: 'ring',   brows: 'raised',  mouth: 'o',       sweat: true, multi_sweat: true},
      grim:    {eyes: 'small',  brows: 'angry',   mouth: 'gritted', sweat: true},
      blink:   {eyes: 'blink',  brows: 'flat',    mouth: 'flat'},
    },
  },
  supplier: {
    label: 'THE SUPPLIER',
    sub: 'Slick Bullion Seller',
    W: 0.43, hh: 0.99, bw: 0.62, bh: 1.12, leg: 1.28,
    coat: '#2C303D', // Matte charcoal pinstripe suit
    costume: 'pinstripe_suit',
    tie: '#9E2432',
    hair_style: 'swoop',
    hair_col: '#1B1920',
    hat: 'bowler',
    hatCol: '#201F28',
    band: '#D9A432',
    glasses: false,
    tache: ['brush', '#1B1920'],
    traits: ['gold_pin'],
    defaultProp: 'briefcase',
    faces: {
      smug:   {eyes: 'sleepy', brows: 'flat',   mouth: 'smirk'},
      calm:   {eyes: 'dot',    brows: 'flat',   mouth: 'smile'},
      scheme: {eyes: 'small',  brows: 'angry',  mouth: 'grin'},
      blink:  {eyes: 'blink',  brows: 'flat',   mouth: 'smirk'},
    },
  },
  scammer: {
    label: 'THE FORGER',
    sub: 'Backroom Tungsten Driller',
    W: 0.46, hh: 0.94, bw: 0.80, bh: 1.00, leg: 1.04,
    coat: '#4A433D', // Matte workshop apron over rugged flannel
    costume: 'bartender',
    hair_style: 'sides',
    hair_col: '#26201D',
    hat: 'beanie',
    hatCol: '#383B44',
    band: '#262830',
    glasses: false,
    traits: ['goggles'],
    defaultProp: 'tungsten_rod',
    faces: {
      scheme: {eyes: 'small',  brows: 'angry',  mouth: 'smirk'},
      grin:   {eyes: 'dot',    brows: 'raised', mouth: 'grin'},
      calm:   {eyes: 'dot',    brows: 'flat',   mouth: 'flat'},
      blink:  {eyes: 'blink',  brows: 'flat',   mouth: 'flat'},
    },
  },
  neighbor: {
    label: 'STREET DEALER',
    sub: '47th St Neighbor & Rumor',
    W: 0.46, hh: 0.95, bw: 0.78, bh: 0.98, leg: 1.02,
    coat: '#8C6842', // Warm matte tweed jacket
    costume: 'flannel',
    hair_style: 'sides',
    hair_col: '#9C9690',
    hat: 'none',
    glasses: true,
    traits: ['bowtie'],
    defaultProp: 'assay_card',
    faces: {
      happy:   {eyes: 'happy',  brows: 'raised',  mouth: 'smile'},
      whisper: {eyes: 'small',  brows: 'worried', mouth: 'wavy', sweat: true},
      shock:   {eyes: 'ring',   brows: 'raised',  mouth: 'o',    sweat: true},
      calm:    {eyes: 'dot',    brows: 'flat',    mouth: 'smile'},
      blink:   {eyes: 'blink',  brows: 'flat',    mouth: 'flat'},
    },
  },
  vault_tech: {
    label: 'VAULT INSPECTOR',
    sub: 'Bank Ultrasound Specialist',
    W: 0.44, hh: 0.97, bw: 0.67, bh: 1.08, leg: 1.22,
    coat: '#EEF2F6', // white lab coat: bank testing technician (was a police look)
    costume: 'cardigan',
    hair_style: 'spiky',
    hair_col: '#4C3320',
    hat: 'none',
    hatCol: '#1E335A',
    band: '#35C8D6',
    glasses: true,
    traits: ['badge', 'headset'],
    defaultProp: 'ultrasound_probe',
    faces: {
      calm:    {eyes: 'dot',    brows: 'flat',   mouth: 'smile'},
      focused: {eyes: 'small',  brows: 'flat',   mouth: 'flat'},
      smirk:   {eyes: 'sleepy', brows: 'raised', mouth: 'smirk'},
      blink:   {eyes: 'blink',  brows: 'flat',   mouth: 'flat'},
    },
  },
};

export const CAST_ORDER = ['dealer', 'supplier', 'scammer', 'neighbor', 'vault_tech'];
