import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import * as THREE from 'three';
import {ROPE_GRIP_CENTER, handArticulation, makeVillageHand} from '../hh_myth/village-hands.mjs';
import {CAPTION_CLEARANCE, CUT_FRAME, CUT_LENGTH, SHOTS, SHORT_FRAMES, STICK_LENGTH, THIEF, captionAt, searchStride, shotAt, stickRow} from './growing-stick-timing.mjs';
import {CUT_X, HANDLE_RADIUS, PALM_RADIUS, TABLE_Y, nightToolPose} from './growing-stick-grip.mjs';
import {MOUTH_LEVEL} from './growing-stick-voice.mjs';

const parser = createRequire(import.meta.url)('@babel/parser');
const parse = (path) => parser.parse(readFileSync(new URL(path, import.meta.url), 'utf8'), {sourceType: 'module', plugins: ['typescript', 'jsx']});
parse('../growing_stick_index.tsx');
const source = parse('./GrowingStickShort.tsx');
const cameraBlock = source.program.body.flatMap((node) => node.declarations ?? []).find((node) => node.id.name === 'cameras').init;
const key = (node) => node.key.name ?? node.key.value;
const number = (node) => node.type === 'UnaryExpression' ? -node.argument.value : node.value;
const cameras = Object.fromEntries(cameraBlock.properties.map((view) => [key(view),
  Object.fromEntries(view.value.properties.map((prop) => [key(prop), prop.value.elements?.map(number) ?? number(prop.value)]))]));

assert.equal(MOUTH_LEVEL.length, SHORT_FRAMES);
assert(/^[0-3]+$/.test(MOUTH_LEVEL));
assert.equal(shotAt(CUT_FRAME).name, 'cut');
assert(stickRow(false).every(({length}) => length === STICK_LENGTH));
assert.deepEqual(stickRow(true).filter(({length}) => length < STICK_LENGTH).map(({owner, length}) => [owner, length]),
  [[THIEF, STICK_LENGTH - CUT_LENGTH]]);
const ownerFrame = SHOTS.find((shot) => shot.name === 'owner').frame;
assert(!captionAt(ownerFrame - 1).includes('వీరయ్య'));
assert(captionAt(ownerFrame).includes('వీరయ్య') && captionAt(ownerFrame + 1).includes('వీరయ్య'));

let furthest = 0;
let lowest = 0;
let stanceDrift = 0;
let gripFrames = 0;
let lowestHand = Infinity;
let priorStride;
const handPoses = new Map();
const vertex = new THREE.Vector3();
const camera = new THREE.PerspectiveCamera(45, 1080 / 1920, 0.05, 400);
for (let frame = 0; frame < SHORT_FRAMES; frame++) {
  const {name, progress} = shotAt(frame);
  const view = cameras[name];
  assert(view && captionAt(frame).split('\n').length <= 2);
  if (name === 'search') {
    const stride = searchStride(progress);
    const swinging = ['leftFoot', 'rightFoot'].filter((foot) => stride[foot][1] > 1e-7);
    assert(swinging.length < 2, `Both feet are airborne at frame ${frame}`);
    for (const foot of ['leftFoot', 'rightFoot']) {
      if (!priorStride || stride[foot][1] > 1e-7 || priorStride[foot][1] > 1e-7) continue;
      stanceDrift = Math.max(stanceDrift, Math.abs((stride[foot][2] + stride.travel) - (priorStride[foot][2] + priorStride.travel)));
    }
    priorStride = stride;
  }
  if (!['lineup', 'short-stick', 'sickle', 'cut'].includes(name)) continue;
  camera.fov = view.fov;
  camera.updateProjectionMatrix();
  camera.position.set(...view.from).lerp(new THREE.Vector3(...view.to), 0.055 * THREE.MathUtils.smoothstep(progress, 0, 1));
  camera.lookAt(...view.to);
  camera.updateMatrixWorld();
  if (name === 'sickle' || name === 'cut') {
    const pose = nightToolPose(frame, name === 'cut');
    for (const landmark of [pose.handle, pose.edge]) {
      const screen = landmark.clone().project(camera);
      assert(Math.max(Math.abs(screen.x), Math.abs(screen.y)) < 0.96, `Tool grip or edge cropped at frame ${frame}`);
    }
    if (pose.clench === 1) {
      const sealedGrip = new THREE.Vector3(...ROPE_GRIP_CENTER).multiplyScalar(PALM_RADIUS)
        .applyQuaternion(pose.palmRotation).add(pose.palm);
      assert(sealedGrip.distanceTo(pose.handle) < 1e-7, `Grip leaves the handle at frame ${frame}`);
      assert(pose.palm.y - PALM_RADIUS * 0.70 > 0.714, `Palm touches the table at frame ${frame}`);
      gripFrames++;
    }
    if (pose.visible) {
      const clench = Math.round(pose.clench * 16) / 16;
      if (!handPoses.has(clench)) handPoses.set(clench, makeVillageHand(PALM_RADIUS, 1,
        handArticulation('grip', false, undefined, clench), {radius: HANDLE_RADIUS, clench}));
      const vertices = handPoses.get(clench).attributes.position;
      for (let i = 0; i < vertices.count; i++) {
        vertex.fromBufferAttribute(vertices, i).applyQuaternion(pose.palmRotation).add(pose.palm);
        if (Math.abs(vertex.x) <= 0.76 && vertex.z >= -0.225 && vertex.z <= 0.585) {
          lowestHand = Math.min(lowestHand, vertex.y);
          assert(vertex.y >= 0.714, `Hand mesh touches the table at frame ${frame}`);
        }
      }
    }
    if (frame === CUT_FRAME) {
      assert(pose.edge.distanceTo(new THREE.Vector3(CUT_X, TABLE_Y + 0.022, 0.18)) < 1e-7, 'Blade misses the stick on the cut frame');
    }
    continue;
  }
  for (const {x, length} of stickRow(true)) {
    for (const y of [0, length]) {
      const point = new THREE.Vector3(x, y, 0).applyAxisAngle(new THREE.Vector3(1, 0, 0), -0.16)
        .add(new THREE.Vector3(0, 0.71, 0.32)).project(camera);
      furthest = Math.max(furthest, Math.abs(point.x), Math.abs(point.y));
      lowest = Math.max(lowest, (1 - point.y) / 2);
    }
  }
}
assert(furthest < 0.95, `Five-stick row exceeds camera bounds: ${furthest.toFixed(3)}`);
assert(lowest < CAPTION_CLEARANCE, `Stick row base is below the caption clearance: ${lowest.toFixed(3)}`);
assert(stanceDrift < 1e-6, `Search foot slides in stance: ${stanceDrift}`);
console.log(`${SHORT_FRAMES} frames checked. All five endpoints stay in frame. Lowest stick endpoint is ${(lowest * 100).toFixed(1)}% down the portrait.`);
console.log('Search stride retains a planted foot throughout, with no planted-foot translation in the pose calculations.');
console.log(`${gripFrames} closed-grip frames remain locked to the handle. Both tool landmarks stay in frame and blade contact matches the cut frame.`);
console.log(`The lowest hand mesh vertex over the worktop clears it by ${((lowestHand - 0.714) * 1000).toFixed(1)} model millimetres.`);
for (const geometry of handPoses.values()) geometry.dispose();
