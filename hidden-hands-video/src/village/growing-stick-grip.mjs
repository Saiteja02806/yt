import * as THREE from 'three';
import {ROPE_GRIP_CENTER} from '../hh_myth/village-hands.mjs';
import {CUT_FRAME, CUT_LENGTH, FPS, STICK_LENGTH} from './growing-stick-timing.mjs';

const {smoothstep, lerp} = THREE.MathUtils;
const xAxis = new THREE.Vector3(1, 0, 0);
const zAxis = new THREE.Vector3(0, 0, 1);

export const HANDLE_RADIUS = 0.020;
export const PALM_RADIUS = 0.040;
export const TABLE_Y = 0.738;
export const CUT_X = STICK_LENGTH / 2 - CUT_LENGTH;
export const TOOL_HEAD_ROTATION = -0.30;
export const TOOL_ROOT_OFFSET = new THREE.Vector3(0, 0.02, 0.03);
export const HANDLE_CONTACT = new THREE.Vector3(0, -0.049, 0);

const handleAxis = new THREE.Vector3(0, 1, 0).applyAxisAngle(zAxis, TOOL_HEAD_ROTATION);
const handDirection = new THREE.Vector3(-handleAxis.y, handleAxis.x, 0);
const handBasis = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(handleAxis, handDirection, zAxis));
const handleLocal = HANDLE_CONTACT.clone().applyAxisAngle(zAxis, TOOL_HEAD_ROTATION).add(TOOL_ROOT_OFFSET);
const gripCenter = new THREE.Vector3(...ROPE_GRIP_CENTER).multiplyScalar(PALM_RADIUS);
const edgeLocal = new THREE.Vector3(0.1 * Math.cos(2.95), 0.1 * Math.sin(2.95), 0)
  .applyAxisAngle(zAxis, 0.20).add(new THREE.Vector3(0.09, 0.08, 0)).applyAxisAngle(zAxis, TOOL_HEAD_ROTATION).add(TOOL_ROOT_OFFSET);

export function nightToolPose(frame, cutting) {
  const time = frame / FPS;
  const sinceCut = (frame - CUT_FRAME) / FPS;
  const hit = cutting ? smoothstep(sinceCut, -0.28, 0) : 0;
  const release = cutting ? smoothstep(sinceCut, 0.025, 0.45) : 0;
  const lift = cutting ? 1 : smoothstep(time, 27.12, 28.33);
  const reach = cutting ? 1 : smoothstep(time, 26.62, 27.24);
  const clench = cutting ? 1 : smoothstep(time, 26.96, 27.31);
  const settle = cutting ? 0 : 0.015 * Math.sin((time - 28.33) * 4.3) * smoothstep(time, 28.25, 28.45);
  const swing = lerp(0.35, 0.80 + 1.78 * hit - 1.38 * release, lift) + settle;
  const toolRotation = new THREE.Quaternion().setFromAxisAngle(zAxis, swing)
    .multiply(new THREE.Quaternion().setFromAxisAngle(xAxis, (1 - lift) * 1.65));
  const edgeTarget = new THREE.Vector3(CUT_X + 0.045 * release, TABLE_Y + 0.022 + 0.33 * (1 - hit) + 0.15 * release, 0.18);
  const tool = new THREE.Vector3(0.405, TABLE_Y + 0.043, 0.355)
    .lerp(edgeTarget.clone().sub(edgeLocal.clone().applyQuaternion(toolRotation)), lift);
  const palmRotation = toolRotation.clone().multiply(handBasis);
  const handle = handleLocal.clone().applyQuaternion(toolRotation).add(tool);
  const approach = new THREE.Vector3(0.37, 0.065, 0.036).multiplyScalar(1 - reach);
  const palm = handle.clone().sub(gripCenter.clone().applyQuaternion(palmRotation)).add(approach);
  return {tool, toolRotation, palm, palmRotation, handle, edge: edgeLocal.clone().applyQuaternion(toolRotation).add(tool),
    clench, visible: time >= 26.56, cut: cutting && sinceCut >= 0, tip: cutting ? smoothstep(sinceCut, 0, 0.35) : 0};
}
