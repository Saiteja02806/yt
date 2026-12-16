// Episode-local overrides. Do not mutate the original Well or Growing Stick cast.
export function makeBapuraoCast(village) {
  function role(source, key, label, teLabel, changes) {
    const base = village[source];
    return {
      ...base, ...changes, key: 'bapurao-' + key, label, teLabel,
      build: {...base.build, ...changes.build},
      bangles: false,
      profile: {...base.profile, ...changes.profile, earrings: 'none'},
      garment: {...base.garment, ...changes.garment, plainCloth: true},
    };
  }
  return {
    bapurao: role('ramayya', 'lead', 'Bapurao', 'బాపూరావు', {
      hat: null, hairExtra: false,
      profile: {hair: 'side_sweep', hairCol: '#201514', eyeScale: 0.88, iris: '#4b342e', browStyle: 'thick'},
      garment: {base: '#343969', drape: '#a03d35', edge: '#252945', lower: '#f2e6ce', trim: '#8e5448'},
    }),
    sangita: role('lakshmi', 'sangita', 'Sangita', 'సంగీత', {
      headExtras: undefined,
      profile: {eyeScale: 0.89, iris: '#69402a'},
      garment: {base: '#e6a139', drape: '#166368', lower: '#15585b', edge: '#123f45', trim: '#558780', fabric: 'cotton'},
    }),
    owner: role('subbayya', 'owner', 'Well owner', 'బావి యజమాని', {
      mark: 'none', bangles: false, hat: {shape: 'pandit', cloth: '#f8f1de', lip: '#d6cbbb', lean: 0},
      profile: {hair: 'under_hat', earrings: 'none', eyeScale: 0.95, iris: '#633825'},
      garment: {base: '#eee2c9', drape: '#cfbfa5', lower: '#f7efdf', edge: '#907e6b', trim: '#b09a7b', fabric: 'cotton', goldChain: false},
    }),
    neighbor: role('villagerA', 'neighbor', 'Neighbor', 'పొరుగింటి యువకుడు', {
      hat: null, profile: {eyeScale: 0.91, iris: '#593b2f'},
      garment: {base: '#ab5043', lower: '#424352', drape: '#783934', edge: '#613b34'},
    }),
    auntie: role('lakshmi', 'auntie', 'Auntie', 'పెద్దమ్మ', {
      headExtras: undefined, build: {robeW: 0.46, legH: 0.115},
      profile: {hairCol: '#95897e', brow: '#64544e', eyeScale: 0.82, iris: '#46312a'},
      garment: {base: '#f1d7ad', drape: '#774587', lower: '#663779', trim: '#8ebe9b', edge: '#422c50'},
    }),
    girl: role('lakshmi', 'girl', 'Girl', 'పాప', {
      mark: 'none', headExtras: undefined, bangles: false, bodyKit: 'tenali',
      build: {headD: 0.51, robeW: 0.39, robeH: 0.67, legH: 0.17, sleeveStyle: 'village_shirt'},
      profile: {earrings: 'none', eyeScale: 1.02, iris: '#492c20'},
      garment: {base: '#efae2e', drape: '#f5bb44', trim: '#fff0bc', lower: '#ffce65', edge: '#bb7124', fabric: 'cotton', cut: 'milkman'},
    }),
  };
}
