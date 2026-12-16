// Shot-local blocking on the same clock as the voice edit.
const clamp = (value) => Math.max(0, Math.min(1, value));
const smooth = (value) => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};
const mix = (from, to, t) => from + (to - from) * t;

export const FORGER_BAR = [0.91, 1.003, 0.30];
export const FORGER_ACTOR = [0.70, 0.235, -0.44];
const BAR_RIM = 0.148;
const travel = (t, start, end) => smooth((t - start) / (end - start));

export function forgerAction(t) {
  // The verb cues are on the absolute Telugu clock: 38.86, 39.86, 41.44.
  const stage = t < 1.4 ? 'hollow' : t < 2.6 ? 'fill' : 'coat';
  const cavity = travel(t, 0.86, 1.22);
  const seating = travel(t, 1.86, 2.20);
  const coat = travel(t, 3.44, 3.78);
  const bitY = BAR_RIM + 0.082 * (1 - travel(t, 0.38, 0.86)) - 0.063 * cavity + 0.087 * travel(t, 1.17, 1.40);
  const coreY = mix(0.33, 0.20, travel(t, 1.44, 1.86)) - 0.098 * seating;
  const rollerX = 0.255 - 0.51 * coat;
  const rollerY = BAR_RIM + 0.046 + 0.135 * (1 - travel(t, 2.76, 3.44)) + 0.105 * travel(t, 3.81, 4);
  const hand = stage === 'hollow' ? [0.10, bitY + 0.222, -0.105]
    : stage === 'fill' ? [0.19, coreY + 0.045 + 0.145 * travel(t, 2.24, 2.56), -0.067]
      : [rollerX + 0.092, rollerY + 0.071, -0.145];
  const cameraFrom = {
    hollow: [1.48, 2.29, 2.25],
    fill: [0.56, 2.03, 2.08],
    coat: [1.15, 2.10, 2.20],
  }[stage];
  const slide = stage === 'hollow' ? t / 1.4 : stage === 'fill' ? (t - 1.4) / 1.2 : (t - 2.6) / 1.4;
  const cam = {
    pos: [cameraFrom[0] + 0.068 * slide, cameraFrom[1], cameraFrom[2] - 0.085 * slide],
    target: stage === 'hollow' ? [0.86, 1.40, 0.13] : [0.89, 1.32, 0.13],
    fov: {hollow: 46, fill: 48, coat: 45}[stage],
  };
  return {stage, cavity, bitY, coreY, coat, rollerX, rollerY, hand, cam};
}

const WALK_START = [1.10, 0, 1.12];
export const SUPPLIER_STOP = [0.66, 0, 0.95];
const WALK_SECONDS = 1.38;
const WALK_STEP = WALK_SECONDS / 3;
const WALK_YAW = Math.atan2(SUPPLIER_STOP[0] - WALK_START[0], SUPPLIER_STOP[2] - WALK_START[2]);

export function supplierEntrance(seconds, hipWidth) {
  const progress = clamp(seconds / WALK_SECONDS);
  const root = WALK_START.map((v, i) => mix(v, SUPPLIER_STOP[i], progress));
  const yaw = mix(WALK_YAW, -0.55, smooth((seconds - 1.23) / 0.50));
  const feet = [-1, 1].map((side) => {
    const lag = side < 0 ? 0 : WALK_STEP;
    const cycle = 2 * WALK_STEP;
    const swingStart = Math.floor((seconds - lag) / cycle) * cycle + lag;
    const swing = clamp((seconds - swingStart) / (WALK_STEP * 0.83));
    const start = clamp((swingStart - WALK_STEP) / WALK_SECONDS);
    const end = clamp((swingStart + WALK_STEP) / WALK_SECONDS);
    const advance = mix(start, end, smooth(swing));
    const lateral = side * hipWidth * 1.06;
    const yawBefore = mix(WALK_YAW, -0.55, smooth((swingStart - WALK_STEP - 1.23) / 0.50));
    const yawAfter = mix(WALK_YAW, -0.55, smooth((swingStart + WALK_STEP - 1.23) / 0.50));
    const plantedYaw = mix(yawBefore, yawAfter, smooth(swing));
    const x = mix(WALK_START[0], SUPPLIER_STOP[0], advance) + Math.cos(plantedYaw) * lateral;
    const z = mix(WALK_START[2], SUPPLIER_STOP[2], advance) - Math.sin(plantedYaw) * lateral;
    const dx = x - root[0];
    const dz = z - root[2];
    const lift = start !== end || yawBefore !== yawAfter ? 0.064 * Math.sin(Math.PI * swing) ** 2 : 0;
    return [dx * Math.cos(yaw) - dz * Math.sin(yaw), lift, dx * Math.sin(yaw) + dz * Math.cos(yaw), plantedYaw - yaw];
  });
  const walking = seconds < WALK_SECONDS;
  return {root, yaw: yaw * 180 / Math.PI, feet, walking};
}

const SHOP_CAMERAS = {
  hook: {duration: 1.5, start: [-0.51, 1.70, 2.64], end: [-0.39, 1.57, 2.40], target: [-0.26, 1.33, -0.12], fov: 53},
  owner: {duration: 1.9, start: [-0.80, 1.66, 1.49], end: [-0.63, 1.61, 1.38], target: [-0.125, 1.24, -0.45], fov: 36},
  arrival: {duration: 2.9, start: [0.62, 1.64, 4.04], end: [0.47, 1.51, 3.67], target: [0.36, 1.13, 0.24], targetStart: [0.56, 1.13, 0.24], fov: 56, hold: 0.26},
  weighing: {duration: 3.5, start: [-1.02, 1.58, 1.86], end: [-0.86, 1.48, 1.67], target: [-0.71, 1.22, 0.15], fov: 45, hold: 0.36},
  sale: {duration: 2.4, start: [0.79, 1.49, 3.40], end: [0.64, 1.48, 3.30], target: [0.33, 1.08, 0.29], fov: 55},
  bore: {duration: 2.0, start: [0.34, 1.69, 1.06], end: [0.21, 1.81, 0.91], target: [0.05, 1.319, 0.31], fov: 30, hold: 0.20},
  balance: {duration: 3.0, start: [-0.67, 1.63, 2.54], end: [-0.41, 1.53, 2.03], targetStart: [-0.15, 1.36, -0.05], target: [-0.09, 1.36, 0.22], fov: 52, hold: 0.30},
  coating: {duration: 3.6, start: [0.63, 1.54, 1.67], end: [0.19, 1.43, 1.55], target: [0.03, 1.17, 0.26], fov: 54, hold: 0.32},
  core: {duration: 4.4, start: [-0.51, 1.65, 2.37], end: [0.56, 1.51, 1.99], targetStart: [-0.06, 1.37, 0.01], target: [-0.05, 1.32, 0.22], fov: 52, hold: 0.45},
  contact: {duration: 2.3, start: [-1.82, 1.72, 2.44], end: [-1.38, 1.70, 2.04], targetStart: [-1.12, 1.34, 0.17], target: [-1.19, 1.40, 0.23], fov: 53, hold: 0.18},
  echo: {duration: 2.1, start: [-0.61, 1.88, 2.20], end: [-0.24, 1.73, 1.76], target: [0.015, 1.50, -0.06], fov: 59, hold: 0.16},
  alarm: {duration: 1.85, start: [1.76, 1.53, 2.58], end: [1.31, 1.69, 2.14], target: [0.76, 1.30, 0.22], fov: 55, hold: 0.18},
};

// The transducer remains mounted to the gold sample. The technician's grip
// and the cable depart from this same world-space position.
export const VAULT_PROBE_GRIP = [-0.86, 1.43, 0.43];
export const VAULT_TECH = [-1.36, 0, 0.08];
export const ASSAY_SUN = {slope: 0.52, depth: 0.14, center: 1.64, halfWidth: 0.32};
export const VAULT_KEY = [-1.80, 2.18, 0.80];

export function vaultProbePose(seconds) {
  const reach = smooth((seconds - 0.47) / 0.57);
  const release = smooth((seconds - 1.68) / 0.46);
  const down = reach * (1 - release);
  return {
    hand: VAULT_PROBE_GRIP.map((v, i) => mix([-1.075, 1.275, 0.35][i], v, down)),
    down,
    notice: smooth((seconds - 1.37) / 0.46),
  };
}

export function tungstenCamera(shot, seconds) {
  const {duration, start, end, target, targetStart = target, fov, hold = 0} = SHOP_CAMERAS[shot];
  const progress = smooth((seconds - hold) / (duration - hold));
  return {
    pos: start.map((v, i) => mix(v, end[i], progress)),
    target: targetStart.map((v, i) => mix(v, target[i], progress)),
    fov,
  };
}
