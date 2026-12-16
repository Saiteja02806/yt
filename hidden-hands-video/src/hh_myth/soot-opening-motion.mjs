import * as THREE from 'three';

export const SOOT_OPENING_CUT = 6.5;
export const SOOT_OPENING_DURATION = 11.5;

const ease = (time, start, end) => THREE.MathUtils.smootherstep(time, start, end);
const mix = THREE.MathUtils.lerp;
const up = new THREE.Vector3(0, 1, 0);
const right = new THREE.Vector3(1, 0, 0);

const walkingStart = new THREE.Vector3(-0.76, -0.012, -0.48);
const stopped = new THREE.Vector3(-0.395, -0.012, -0.055);
const armRest = new THREE.Vector3(0.2276, 0.36, 0.016);
const carryingGrip = new THREE.Vector3(0.060, 0.59, 0.290);
const torsoY = 0.44 * 0.24 + 0.44 * 0.09 * 0.45 - 0.03;
const crouchLean = 0.74;
const crouchDrop = 0.18;

export function openingCamera(camera, shot, time) {
  const gate = shot === 'threshold';
  const progress = ease(time, 0, gate ? SOOT_OPENING_CUT : 5);
  const from = gate ? [1.50, 1.62, 5.00] : [1.60, 1.20, 3.78];
  const to = gate ? [1.39, 1.60, 4.75] : [1.39, 1.14, 3.55];
  const faceBeat = gate ? ease(time, 4.45, 6.15) : 0;
  const focus = gate ? [-0.06 + 0.035 * faceBeat, 1.06, 0.05] : [-0.08, 0.675, -0.22];
  camera.position.set(
    mix(from[0], to[0], progress) + 0.012 * Math.sin(time * 1.8),
    mix(from[1], to[1], progress) + 0.009 * Math.sin(time * 2.6),
    mix(from[2], to[2], progress),
  );
  camera.lookAt(...focus);
  camera.fov = gate ? 44 : 41;
  camera.near = 0.045;
  camera.far = 30;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}

export function doorwayMotion(time) {
  return {
    hinge: mix(0.46, 1.47, ease(time, 0.38, 2.20)),
    look: mix(-26, 17, ease(time, 3.75, 5.49)),
    nod: Math.sin(time * 2.0) * 1.2 + 5 * ease(time, 4.25, 4.9) * (1 - ease(time, 5.2, 6.1)),
    reaction: ease(time, 1.16, 2.35),
  };
}

function footStep(time, start, end, rootProgress) {
  const step = ease(time, start, end);
  const delta = stopped.clone().sub(walkingStart).multiplyScalar(step - rootProgress);
  delta.applyAxisAngle(up, -Math.PI / 4);
  delta.y = Math.sin(Math.PI * step) * 0.060;
  return delta.toArray();
}

export function roadsideMotion(time, base, knotOffset) {
  const walking = ease(time, 0.34, 2.18);
  const root = walkingStart.clone().lerp(stopped, walking);
  const crouch = ease(time, 2.28, 3.49);
  const lift = ease(time, 3.60, 4.74);
  const lean = crouchLean * crouch * (1 - lift) + 0.016 * Math.sin(time * 3) * (1 - crouch);
  const drop = crouchDrop * crouch * (1 - lift);
  const yaw = Math.PI / 4;
  const hip = new THREE.Vector3(0, torsoY - drop, 0);
  const groundKnot = base.clone().add(knotOffset);
  // Lock the local wrist at the crouched pose. Following the ground knot as the torso rises
  // would force the elbow past its reach and press the pouch back into the dirt.
  const grasp = groundKnot.clone().sub(stopped).applyAxisAngle(up, -yaw)
    .sub(new THREE.Vector3(0, torsoY - crouchDrop, 0)).applyAxisAngle(right, -crouchLean);
  const strideSwing = 0.068 * Math.sin(time * 5.8) * Math.sin(Math.PI * walking);
  const rest = armRest.clone().add(new THREE.Vector3(0, 0, strideSwing));
  const hand = rest.lerp(grasp, ease(time, 2.49, 3.58)).lerp(carryingGrip, lift);
  const grip = hand.clone().applyAxisAngle(right, lean).add(hip).applyAxisAngle(up, yaw).add(root);
  const held = time >= 3.60;
  const pouchYaw = held ? -0.14 * Math.sin(Math.PI * lift) + 0.18 * lift : 0;
  return {
    actor: {
      position: root.toArray(),
      rotY: 45,
      face: time > 1.55 && time < 1.67 ? 'blink' : time > 1.82 && time < 2.16 ? 'idea' : time > 4.15 ? 'wit_smirk' : 'calm',
      headYaw: mix(0, 9, ease(time, 0.55, 1.5)) * (1 - lift),
      headPitch: mix(2, 15, ease(time, 0.68, 1.48)) * (1 - lift) - 22 * crouch * (1 - lift),
      headRoll: -3 * ease(time, 1.1, 2.1) + lift * 2,
      motion: {
        lean, drop, rightHand: hand.toArray(),
        leftHand: [-0.2276, 0.36 + 0.09 * crouch, 0.016 - strideSwing - 0.064 * crouch * (1 - lift)],
        leftFoot: footStep(time, 0.42, 1.23, walking),
        rightFoot: footStep(time, 1.16, 2.18, walking),
      },
    },
    pouchYaw,
    pouch: held ? grip.clone().sub(knotOffset.clone().applyAxisAngle(up, pouchYaw)) : base,
    grip,
    held,
  };
}
