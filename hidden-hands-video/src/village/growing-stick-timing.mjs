export const FPS = 30;
export const VOICE_SECONDS = 50.364063;
export const VOICE_RATE = 1.125;
export const SHORT_FRAMES = Math.ceil(VOICE_SECONDS / VOICE_RATE * FPS);
export const CAPTION_CLEARANCE = 0.77;

// Starts on the supplied MP3 clock. Matched to the supplied script using detected pauses.
export const SHOTS = [
  ['hook', 0], ['hook-hands', 3.741], ['festival', 7.491], ['bangle', 8.54], ['missing', 9.685], ['suspects', 11.046], ['search', 15.489],
  ['handout', 18.721], ['received', 20.36], ['rule', 21.666], ['night', 26.371], ['sickle', 29.805],
  ['cut', 34.106], ['lineup', 37.596], ['short-stick', 40.065], ['owner', 44.32],
  ['elder', 45.909],
].map(([name, sourceTime]) => ({name, frame: Math.round(sourceTime / VOICE_RATE * FPS)}));

export const SUSPECTS = ['ramayya', 'lakshmi', 'villagerB', 'villagerA', 'subbayya'];
export const THIEF = 'villagerB';
export const STICK_LENGTH = 0.81;
export const CUT_LENGTH = 0.115;
export const CUT_FRAME = Math.round(36.18 / VOICE_RATE * FPS);

const captions = [
  [0, 3.288, 'ఈ కర్ర రాత్రికి రాత్రే పెరిగితే…\nనువ్వే దొంగ.'],
  [3.741, 5.543, 'ఐదుగురి చేతుల్లో ఐదు కర్రలు.'],
  [5.787, 7.115, 'దొంగ మాత్రం ఒక్కడే.'],
  [7.491, 10.797, 'జాతర రోజు, బంగారు గాజు ఉన్న\nమూట మాయమైంది.'],
  [11.046, 13.359, 'ఆ సమయంలో దగ్గర ఉన్నది\nఈ ఐదుగురే.'],
  [13.614, 15.228, 'అందరూ “నేను కాదు” అన్నారు.'],
  [15.489, 18.472, 'వీరయ్య అయితే అందరికంటే ముందు\nవెతకడం మొదలుపెట్టాడు.'],
  [18.721, 21.365, 'పెద్దాయన ఐదుగురికీ\nఒకే పొడవు కర్రలు ఇచ్చాడు.'],
  [21.666, 22.649, '“ఇవి గుడి కర్రలు.”'],
  [22.905, 26.044, '“రేపు పొద్దున్నకి దొంగ కర్ర\nఒక వేలంత పెరుగుతుంది.”'],
  [26.371, 28.320, 'ఆ రాత్రి ఊరంతా నిద్రపోయింది.'],
  [28.565, 29.494, 'ఒక్కడికి తప్ప.'],
  [29.805, 31.960, 'చీకట్లో ఒక చేయి\nకొడవలి తీసింది.'],
  [32.223, 33.854, 'పెరిగితే దొరికిపోతానని భయం.'],
  [34.106, 37.331, 'అందుకే ముందే…\nసరిగ్గా ఒక వేలంత కోసేశాడు.'],
  [37.596, 39.816, 'పొద్దున్న ఐదు కర్రలు\nవరుసగా పెట్టారు.'],
  [40.065, 42.497, 'నాలుగు సమానం.\nఒక్కటి మాత్రం పొట్టి.'],
  [42.771, 44.32, 'అది… అందరికంటే ముందు వెతికిన'],
  [44.32, 45.606, 'వీరయ్య కర్ర.'],
  [45.909, 47.485, '“ఏ కర్రా పెరగదు వీరయ్యా.”'],
  [47.669, VOICE_SECONDS, '“పెరుగుతుందని భయపడింది…\nదొంగ ఒక్కడే.”'],
];

export function captionAt(frame) {
  const sourceTime = frame / FPS * VOICE_RATE;
  return captions.findLast(([start, end]) => sourceTime >= start && sourceTime < end + 0.08)?.[2] ?? '';
}

export function stickRow(trimmed) {
  return SUSPECTS.map((owner, index) => ({
    owner,
    x: (index - 2) * 0.23,
    length: STICK_LENGTH - (trimmed && owner === THIEF ? CUT_LENGTH : 0),
  }));
}

export function searchStride(progress) {
  const step = (start, end) => {
    const u = Math.max(0, Math.min(1, (progress - start) / (end - start)));
    return u * u * (3 - 2 * u);
  };
  const left = step(0.10, 0.34);
  const right = step(0.36, 0.62);
  const leftTravel = 0.19 * left;
  const rightTravel = 0.28 * right;
  const travel = (leftTravel + rightTravel) / 2;
  return {
    travel,
    leftFoot: [0, 0.045 * Math.sin(Math.PI * left), leftTravel - travel],
    rightFoot: [0, 0.050 * Math.sin(Math.PI * right), rightTravel - travel],
    weight: Math.sin(Math.PI * right) - Math.sin(Math.PI * left),
    armSwing: Math.sin(Math.PI * right),
  };
}

export function shotAt(frame) {
  const index = SHOTS.findLastIndex((shot) => shot.frame <= frame);
  const shot = SHOTS[index];
  const end = SHOTS[index + 1]?.frame ?? SHORT_FRAMES;
  return {...shot, progress: Math.max(0, Math.min(1, (frame - shot.frame) / (end - shot.frame)))};
}
