export const DIGITS = Array.from({length: 10}, (_, digit) => digit);
export const EQUAL_DIGIT_CHANCE = 10;
export const SEVEN_STUDY_CHANCE = 28.4;
export const COIN_SEQUENCES = ['HHHH', 'HTHT'];
export const COIN_CHANCE_DENOMINATOR = 2 ** COIN_SEQUENCES[0].length;
export const TABLE_TOP = 0.81;
export const COIN_RADIUS = 0.108;
export const COIN_THICKNESS = 0.036;
export const COIN_SURFACE = TABLE_TOP + 0.015;
export const digitCenter = (digit) => [(digit % 5 - 2) * 0.265, TABLE_TOP + 0.049, digit < 5 ? -0.13 : 0.15];
export const coinCenter = (row, column) => [(column - 1.5) * 0.29 - 0.098, COIN_SURFACE + COIN_THICKNESS / 2, row === 0 ? -0.19 : 0.18];

export const RANDOM_VIEWS = {
  lineup: {position: [0.20, 0.87, 3.15], target: [0, 0.66, 0], fov: 38},
  room: {position: [0.46, 1.91, 3.62], target: [0.035, 1.24, -0.48], fov: 61},
  digitPick: {position: [0.22, 1.74, 2.34], target: [0, 0.94, -0.10], fov: 61},
  digitResult: {position: [0.22, 1.38, 2.72], target: [0, 1.45, -0.20], fov: 54},
  coinQuiz: {position: [0.03, 2.49, 1.73], target: [-0.09, 0.84, 0], fov: 58},
  coinResult: {position: [0.03, 2.49, 1.73], target: [0.02, 0.84, 0], fov: 63},
  coinFinish: {position: [0.27, 2.05, 1.62], target: [-0.10, 0.87, -0.16], fov: 56},
};
