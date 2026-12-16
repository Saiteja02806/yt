import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const relaxed = [0.55, 0.63, 0.74, 0.81];
const grips = [1.34, 1.39, 1.44, 1.48];
const open = [0.18, 0.22, 0.29, 0.36];
const presets = {
  rest: [relaxed, 0.56, 0.60], hips: [relaxed, 0.62, 0.44], belly: [relaxed, 0.56, 0.44],
  show: [open, 0.29, 1], palms: [open, 0.26, 1], head: [open, 0.40, 0.82],
  face: [open, 0.53, 0.68], ground: [open, 0.36, 0.7], reach: [open, 0.4, 0.75],
  point: [[0.06, 1.62, 1.70, 1.77], 1.00, 0.4],
  finger: [[0.03, 1.57, 1.66, 1.73], 0.93, 0.38],
  mouth: [[1.02, 1.27, 1.42, 1.50], 1.45, 0.40],
  pray: [[0.05, 0.06, 0.08, 0.11], 0.43, 0.30],
  grip: [grips, 1.1, 0.32],
  ropeHi: [grips, 1.1, 0.32], ropeLo: [grips, 1.1, 0.32],
};

export function handArticulation(kind, hasProp, blend, gripAmount) {
  if (gripAmount != null) return handArticulation('grip', false, {from: 'reach', to: 'grip', u: gripAmount});
  if (hasProp) return presets.grip;
  const track = (key) => presets[key] ?? presets.rest;
  if (!blend) return track(kind);
  const [a, thumbA, spreadA] = track(blend.from);
  const [b, thumbB, spreadB] = track(blend.to ?? blend.from);
  const u = THREE.MathUtils.clamp(blend.u ?? 1, 0, 1);
  const mix = (x, y) => THREE.MathUtils.lerp(x, y, u);
  return [a.map((v, i) => mix(v, b[i])), mix(thumbA, thumbB), mix(spreadA, spreadB)];
}

const up = new THREE.Vector3(0, 1, 0);
const front = new THREE.Vector3(0, 0, 1);
const ropeUp = new THREE.Vector3();
export const ROPE_GRIP_CENTER = [0, 1.48, 0.66];

// +Y toward the fingers, +Z toward the curled palm. A stable palm roll keeps the
// index and thumb readable as the forearm turns. Rope grips lock the palm across the rope.
export function handOrientation(along, side, kind, ropeDirection, blend) {
  const poseDirection = (pose) => {
    if (pose === 'pray') return new THREE.Vector3(0, 1, 0.08);
    if (pose === 'finger') return new THREE.Vector3(side * 0.12, 1, 0.11);
    return new THREE.Vector3(...along);
  };
  const y = poseDirection(kind);
  const prayer = blend ? THREE.MathUtils.lerp(Number(blend.from === 'pray'),
    Number((blend.to ?? blend.from) === 'pray'), blend.u ?? 1) : Number(kind === 'pray');
  if (blend) y.copy(poseDirection(blend.from)).lerp(poseDirection(blend.to ?? blend.from), blend.u ?? 1);
  y.normalize();
  const z = front.clone();
  if (ropeDirection) {
    // The rope runs along the knuckles (+X). Fingers curl around it in the YZ plane.
    const x = ropeUp.clone().set(...ropeDirection).normalize();
    y.copy(front).addScaledVector(x, -front.dot(x)).normalize();
    z.crossVectors(x, y).normalize();
    return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  }
  if (prayer) z.lerp(new THREE.Vector3(-side, 0, 0), prayer);
  z.addScaledVector(y, -z.dot(y));
  if (z.lengthSq() < 1e-5) z.copy(up).addScaledVector(y, -up.dot(y));
  z.normalize();
  const x = y.clone().cross(z).normalize();
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
}

function roundedDigit(points, radius, pieces) {
  const path = new THREE.CatmullRomCurve3(points);
  const lengthSegments = 10, radialSegments = 7;
  const tube = new THREE.TubeGeometry(path, lengthSegments, radius, radialSegments, false);
  const centers = path.getSpacedPoints(lengthSegments);
  const vertices = tube.attributes.position;
  const point = new THREE.Vector3();
  for (let ring = 0; ring <= lengthSegments; ring++) {
    const t = ring / lengthSegments;
    const taper = t <= 0.7 ? 1 - 0.26 * t : Math.max(0.05, 0.818 * Math.sqrt(Math.max(0, 1 - ((t - 0.7) / 0.3) ** 2)));
    for (let j = 0; j <= radialSegments; j++) {
      const i = ring * (radialSegments + 1) + j;
      point.fromBufferAttribute(vertices, i).lerp(centers[ring], 1 - taper);
      vertices.setXYZ(i, point.x, point.y, point.z);
    }
  }
  pieces.push(tube);
}

export function makeVillageHand(radius, side, [curl, thumb, spread], ropeGrip = null) {
  const r = radius;
  const palm = new THREE.SphereGeometry(1, 16, 12);
  palm.scale(r * 1.13, r * 0.92, r * 0.62);
  palm.translate(0, r * 0.57, 0);
  const parts = [palm];
  let indexTip;
  [1.42, 1.58, 1.46, 1.13].forEach((length, i) => {
    const x = (i - 1.5) * 0.55 * side;
    const f = curl[i];
    const tipSpread = x * 0.35 * spread;
    const points = [new THREE.Vector3(x * r, (1.20 - Math.abs(i - 1) * 0.08) * r, 0)];
    [0.44, 0.34, 0.22].forEach((ratio, joint) => {
      const theta = f * [0.38, 1.02, 1.58][joint];
      points.push(points.at(-1).clone().add(new THREE.Vector3(
        tipSpread * ratio * r, Math.cos(theta) * length * ratio * r, Math.sin(theta) * length * ratio * r,
      )));
    });
    if (ropeGrip) {
      const [, cy, cz] = ROPE_GRIP_CENTER;
      const arc = [0, 1, 2].map(j => {
        const theta = [-0.72, 0.38, 1.94 + i * 0.09][j];
        const ring = ropeGrip.radius / r + (j === 0 ? 0.35 : 0.352);
        return new THREE.Vector3(x*r, (cy + Math.cos(theta)*ring)*r, (cz + Math.sin(theta)*ring)*r);
      });
      arc.forEach((p, j) => points[j+1].lerp(p, ropeGrip.clench));
    }
    if (i === 0) indexTip = points.at(-1);
    roundedDigit(points, r * (i === 3 ? 0.19 : 0.22), parts);
  });
  const pinch = THREE.MathUtils.clamp((thumb - 1.1) / 0.35, 0, 1);
  const thumbTip = new THREE.Vector3(-side * (1.39 - 0.74 * thumb) * r, r * (1.02 + 0.30 * thumb), r * (0.28 + 0.58 * thumb));
  thumbTip.lerp(indexTip.clone().add(new THREE.Vector3(-side * 0.025 * r, -0.018 * r, 0)), pinch);
  const thumbPoints = [
    new THREE.Vector3(-side * 0.68 * r, 0.43 * r, 0.03 * r),
    new THREE.Vector3(-side * (1.07 + (1 - thumb) * 0.24) * r, 0.77 * r, r * (0.22 + 0.39 * thumb)),
    thumbTip,
  ];
  if (ropeGrip) {
    const [, cy, cz] = ROPE_GRIP_CENTER;
    const edge = ropeGrip.radius / r + 0.27;
    thumbPoints[1].lerp(new THREE.Vector3(-side * 1.17 * r, (cy-edge)*r, (cz+0.02)*r), ropeGrip.clench);
    thumbPoints[2].lerp(new THREE.Vector3(-side * 0.76 * r, (cy-edge*0.77)*r, (cz+edge*0.68)*r), ropeGrip.clench);
  }
  roundedDigit(thumbPoints, r * 0.27, parts);
  const geometry = mergeGeometries(parts);
  parts.forEach(part => part.dispose());
  geometry.computeBoundingSphere();
  return geometry;
}
