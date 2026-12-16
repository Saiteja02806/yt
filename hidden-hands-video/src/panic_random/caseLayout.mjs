export const FLOORS = Array.from({length: 19}, (_, i) => i + 1);
export const LIFT_BUTTON_SIZE = 0.191;
export const floorButton = (floor) => [0.015 + ((floor - 1) % 4) * 0.22, 0.76 + Math.floor((floor - 1) / 4) * 0.225, -0.58];
export const startsWithOne = (floor) => String(floor).startsWith('1');
export const CASE_VIEWS = {
  accounts: {position: [0.30, 1.58, 2.03], target: [-0.08, 1.15, -0.18], fov: 53},
  cheque: {position: [0.38, 1.88, 1.26], target: [0, 0.84, 0.11], fov: 50},
  storefront: {position: [0.95, 1.77, 3.98], target: [0, 1.43, -1], fov: 53},
  elevator: {position: [0.22, 1.48, 2.55], target: [-0.015, 1.13, -0.57], fov: 54},
  elevatorProof: {position: [0.18, 1.42, 2.18], target: [-0.018, 1.19, -0.57], fov: 63},
  evidence: {position: [0.03, 2.49, 1.73], target: [0.02, 0.84, 0], fov: 66},
  interview: {position: [0.38, 1.69, 2.54], target: [0, 1.13, -0.22], fov: 56},
};
