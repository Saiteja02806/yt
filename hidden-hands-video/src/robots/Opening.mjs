// Frame zero is the first frame of the Telugu mix. The word "robot" lands at frame 71.
const smooth = (t) => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); };
const beat = (f, start, end) => smooth((f - start) / (end - start));
const mix = (a, b, t) => a + (b - a) * t;
const radians = Math.PI / 180;
const angle = (degrees) => (degrees + 540) % 360 - 180;

// Integrate a linearly braking stride. The root keeps travelling through the foot plant.
function travel(f, brakeAt, duration) {
  const u = Math.max(0, Math.min(duration, f - brakeAt));
  return Math.min(f, brakeAt) + u - u * u / (2 * duration);
}

// dx and dy are offsets in the street; each robot tracks the boy's moving position.
const neighbours = [
  ['robot_street', 0.20, 0.57, 43, 15, 0.3],
  ['robot_home', 0.60, -0.55, 68, 16, 2.7],
  ['robot_factory', 1.14, 0.23, 73, 18, 1.4],
  ['crowd_a', 1.58, -0.88, 80, 14, 3.4],
  ['robot_street', 2.08, 0.95, 76, 19, 4.8],
  ['office', 2.85, -0.38, 84, 16, 1.9],
  ['robot_home', 3.25, 0.63, 78, 18, 3.9],
  ['robot_street', 3.66, -1.20, 81, 17, 5.5],
];

// Keep the soles in street space while the hips move and the shoulders turn.
// The rig expects points in actor space (Three.js Y is up, local +Z is forward).
function toStreet(point, x, y, yaw) {
  const c = Math.cos(yaw * radians), s = Math.sin(yaw * radians);
  return [x + c * point[0] + s * point[2], y + s * point[0] - c * point[2], point[1]];
}

function toActor(point, x, y, yaw) {
  const c = Math.cos(yaw * radians), s = Math.sin(yaw * radians);
  const dx = point[0] - x, dz = y - point[1];
  return [c * dx - s * dz, point[2], s * dx + c * dz];
}

function feetAtCue(hipSpacing) {
  const f = 70, distance = travel(f, 56, 20);
  const phase = distance / 66 * 6 * Math.PI;
  const recoil = beat(f, 69, 81);
  return [-1, 1].map(sx => {
    const ph = phase + (sx > 0 ? Math.PI : 0);
    const ankle = [sx * (hipSpacing + 0.015), 0.022 + Math.max(0, Math.sin(ph)) * 0.06,
      Math.cos(ph) * mix(0.146, 0.080, beat(f, 57, 75))];
    const toe = [ankle[0] + sx * 0.03, Math.max(0.018, ankle[1] - 0.004), ankle[2] + 0.088];
    const street = p => toStreet(p, 3 - distance * 0.034 + 0.042 * recoil, 0.12 - 0.044 * recoil, -98);
    return {ankle: street(ankle), toe: street(toe)};
  });
}

const startingFeet = feetAtCue(0.44 * 0.7 * 0.24);

function recoilStep(f, x, y, yaw, walk, crouch) {
  const reach = beat(f, 71, 84);
  const swing = Math.pow(Math.max(0, Math.sin(Math.PI * reach)), 1.2);
  const heelRise = beat(f, 76, 82) - beat(f, 84, 88);
  const incoming = 1 - beat(f, 70, 77);
  const feet = startingFeet.map((foot, side) => {
    const target = (p, ground, lift) => toActor(side === 0 ? p : [
      p[0] + 0.32 * reach, p[1] - 0.17 * reach,
      ground + (p[2] - ground) * incoming + lift,
    ], x, y, yaw);
    return {
      ankle: target(foot.ankle, 0.022, 0.13 * swing + 0.024 * heelRise),
      toe: target(foot.toe, 0.018, 0.102 * swing),
      // Open the knees as the hips drop, keeping their bends distinct in the front view.
      bend: [side ? 0.12 + 2.15 * crouch : -0.12 - 0.72 * crouch, 0, 1],
    };
  });
  const load = beat(f, 70, 76) - beat(f, 77, 84);
  const catchWeight = beat(f, 77, 86) - 0.18 * beat(f, 88, 99);
  const legLength = 0.44 * 1.02 * 1.18 + 0.025;
  const standingHip = legLength + Math.abs(Math.cos(walk)) * 0.012 - 0.006;
  const hipCeiling = Math.min(...feet.map(({ankle: [u, h, w]}, k) => {
    const hipX = (k * 2 - 1) * 0.44 * 0.70 * 0.24;
    return h + Math.sqrt(Math.max(0, legLength ** 2 - (hipX-u) ** 2 - w ** 2));
  }));
  return {feet, hipDrop: Math.max(0.070 * load + 0.098 * catchWeight + 0.218 * crouch, standingHip - hipCeiling)};
}

export function openingPose(f) {
  const distance = travel(f, 56, 20);
  const recoil = beat(f, 69, 81) - 0.45 * beat(f, 82, 96);
  const checkLeft = beat(f, 47, 59);
  const checkRight = beat(f, 73, 85);
  const baseX = 3 - distance * 0.034 + 0.042 * recoil;
  const loading = beat(f, 70, 75) - beat(f, 75, 82);
  // Start moving back with the swing and finish taking weight after the heel lands.
  const transfer = 0.54 * beat(f, 74, 87) + 0.46 * beat(f, 84, 96);
  const boyX = baseX + 0.287 * transfer;
  const boyY = 0.12 - 0.044 * recoil + 0.038 * loading - 0.136 * transfer;
  const liftHand = beat(f, 60, 76) - 0.38 * beat(f, 83, 99);
  const phase = distance / 66 * (6 * Math.PI);
  // Begin on the first syllable, absorb the landing, then rise partway for the cut.
  const crouch = 0.86 * beat(f, 71, 82) + 0.14 * beat(f, 83, 89) - 0.38 * beat(f, 92, 101);
  const fold = beat(f, 73, 84) - 0.51 * beat(f, 92, 101);
  const boy = {
    role: 'yuva', x: boyX, y: boyY, z: 0.12,
    rot: -90 - 8 * beat(f, 53, 67) + 13 * beat(f, 78, 91),
    face: f < 45 ? (f === 23 || f === 24 ? 'blink' : 'calm') : f < 73 ? 'curious' : f < 90 ? 'shock' : 'worried',
    walk: phase, stride: mix(0.146, 0.080, beat(f, 57, 75)),
    breathe: f * 0.11, lean: 3.4 - 3 * checkLeft - 10 * recoil - 5 * loading + 4 * beat(f, 84, 94) + 30 * fold,
    side: 1.4 * Math.sin(phase) - 4.4 * checkLeft + 7.2 * checkRight + 4.5 * loading - 8.5 * transfer - 13 * fold,
    headTurn: 3 * Math.sin(f * 0.09) * (1 - checkLeft) - 32 * checkLeft + 71 * checkRight - 7 * beat(f, 88, 100),
    headTilt: 2 * Math.cos(phase) * (1 - checkLeft) - 5 * checkLeft - 4 * recoil + 5 * checkRight - 6 * fold,
    bob: 0.010 * Math.sin(phase) - 0.031 * recoil,
    armL: [0.153 - 0.065 * liftHand, 0.08 + 0.265 * liftHand, -0.066 * Math.cos(phase) + 0.215 * liftHand],
    armR: [0.153 + 0.104 * recoil + 0.045 * loading + 0.065 * crouch, 0.08 + 0.036 * recoil + 0.07 * loading + 0.17 * crouch, 0.066 * Math.cos(phase) + 0.050 * recoil + 0.065 * fold],
  };
  if (f >= 70) boy.legs = recoilStep(f, boyX, boyY, boy.rot, phase, crouch);
  const actors = neighbours.map(([role, dx, dy, cue, duration, seed], i) => {
    const robotic = role.startsWith('robot');
    const ground = travel(f, 57 + i % 4 * 2, 16);
    const x = 3 + dx - 0.034 * ground;
    const y = 0.12 + dy;
    const target = angle(Math.atan2(boyX - x, y - boyY) / radians + 90);
    const neck = beat(f, cue, cue + duration);
    const shoulder = beat(f, cue + 4, cue + duration + 5);
    const overshoot = beat(f, cue + 6, cue + duration) - beat(f, cue + duration, cue + duration + 6);
    const bodyTurn = target * (robotic ? 0.28 : 0.12) * shoulder;
    const idle = 5.5 * Math.sin(seed + f * 0.065);
    // Finish a distinct half-stride at a two-foot contact rather than freezing a raised foot.
    const steps = i % 2 ? 7 : 6;
    const finish = 57 + i % 4 * 2 + 8;
    const walk = seed + (steps * Math.PI - seed) * ground / finish;
    return {
      role, x, y, z: 0.12, rot: -90 + bodyTurn, walk, stride: mix(0.14, 0.058, shoulder),
      face: robotic ? (f >= cue + 2 ? 'idle' : 'off') : (role === 'office' ? 'calm' : 'normal'),
      headTurn: robotic ? mix(idle, target, neck) - bodyTurn + Math.sign(target) * 3 * overshoot : idle + target * 0.28 * neck,
      headTilt: 1.5 * Math.sin(seed + walk) * (1 - neck) + (robotic ? 3 : -2) * neck
        + (robotic ? neck * Math.atan2(0.218 * crouch, Math.hypot(boyX - x, boyY - y)) / radians : 0),
      lean: 2.6 * (1 - shoulder) + (i === 0 ? 4.2 : 1.5) * neck,
      side: 1.6 * Math.sin(walk) * (1 - shoulder), breathe: seed + f * 0.10,
    };
  });
  const push = 0.30 * beat(f, 28, 64) + 0.70 * beat(f, 65, 91);
  const cam = {
    pos: [baseX - mix(2.39, 2.05, push), mix(-0.42, -0.32, push), 1.29 + 0.034 * push],
    target: [baseX + 0.24, 0.13, mix(0.95, 1.12, push) - 0.055 * transfer], lens: 32,
  };
  return {cam, boy, actors};
}

export function drawOpening(h, Shot, StreetSet, Actor, f) {
  const {cam, boy, actors} = openingPose(f);
  return h(Shot, {mood: 'day_street', cam, shadow: 18, sun: [-8, 12, 6]},
    h(StreetSet), h(Actor, boy), ...actors.map((pose, i) => h(Actor, {...pose, key: i})));
}
