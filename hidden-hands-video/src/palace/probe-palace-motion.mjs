import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createPalacePreview, PALACE_PREVIEW_FPS, PALACE_PREVIEW_FRAMES, PALACE_CUTS, MIRROR_TIMING, KING_GAZE, MINISTER_SWALLOW} from './palace-preview-motion.mjs';
import {royalRimContact} from './royal-cast.mjs';

const preview = createPalacePreview();
const camera = new THREE.PerspectiveCamera(43, 480 / 854, 0.045, 42);
const point = new THREE.Vector3();
const doors = new Map();
const feet = new Map();
let maximumFingerGap = 0;
let minimumVisibleRice = Infinity;
let previousWheel;
let maximumRollingResidual = 0;
let firstNotice;
let firstKing;
let firstGrip;
let freezePose;
let freezeFrames = 0;
let maximumFreezeDrift = 0;
let heldGripFrames = 0;
let aloneFrames = 0;
let crownLookMinimum = Infinity;
let eyeLookMaximum = -Infinity;
let crownLookFrames = 0;
let eyeLookFrames = 0;
let peakThroatLift = 0;
let compressedMouth = Infinity;
let settledMouth = 0;

function inFrame(object, margin) {
  let maximum = 0;
  object.traverse((mesh) => {
    if (!mesh.isMesh) return;
    const count = mesh.geometry.attributes.position.count;
    for (let index = 0; index < count; index++) {
      mesh.getVertexPosition(index, point).applyMatrix4(mesh.matrixWorld).project(camera);
      assert(Number.isFinite(point.x + point.y + point.z), mesh.name);
      maximum = Math.max(maximum, Math.abs(point.x), Math.abs(point.y));
    }
  });
  assert(maximum < margin, `${object.name} extends to ${maximum.toFixed(3)}, limit ${margin}`);
}

function reflectionSightline(glass, feature) {
  const surface = glass.getWorldPosition(new THREE.Vector3());
  const normal = glass.getWorldDirection(new THREE.Vector3());
  const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(normal, surface);
  const actual = feature.getWorldPosition(new THREE.Vector3());
  const image = actual.clone().addScaledVector(normal, -2 * plane.distanceToPoint(actual));
  const direction = image.clone().sub(camera.position).normalize();
  const hit = new THREE.Ray(camera.position, direction).intersectPlane(plane, new THREE.Vector3());
  assert(hit, `${feature.name} has no mirror sightline`);
  return {actual, hit, direction, uv: glass.worldToLocal(hit.clone()), projected: image.project(camera)};
}

function reflectedFeature(glass, feature, scene, permitted) {
  const {actual, hit, direction, uv, projected} = reflectionSightline(glass, feature);
  const {width, height} = glass.geometry.parameters;
  assert(Math.abs(uv.x) < width / 2 - 0.018 && Math.abs(uv.y) < height / 2 - 0.018,
    `${feature.name} reflects past the glass edge`);
  assert(Math.abs(projected.x) < 0.88 && Math.abs(projected.y) < 0.88 && projected.z < 1,
    `${feature.name} reflection is outside the portrait framing`);
  const incident = new THREE.Raycaster(camera.position, direction, 0.045, hit.distanceTo(camera.position) - 0.012);
  const blocking = incident.intersectObject(scene, true)[0];
  assert(!blocking, `${blocking?.object.name} obscures the reflected ${feature.name}`);
  if (permitted) {
    const bounce = new THREE.Raycaster(hit, actual.clone().sub(hit).normalize(), 0.014, hit.distanceTo(actual) - 0.003);
    const first = bounce.intersectObject(scene, true)[0]?.object;
    assert(!first || first === feature || permitted.includes(first.name), `${first?.name} blocks ${feature.name} from the mirror`);
  }
}

function reflectedEyeOffset(glass, rig) {
  return rig.eyes.reduce((average, control) => {
    const eye = reflectionSightline(glass, control.eye).projected;
    const pupil = reflectionSightline(glass, control.pupil.getObjectByName('Pupil')).projected;
    return average.addScaledVector(pupil.sub(eye), 1 / rig.eyes.length);
  }, new THREE.Vector3());
}

for (let frame = 0; frame < PALACE_PREVIEW_FRAMES; frame++) {
  const sampled = preview.sample(frame, camera);
  const {scene, beat, contact, wristReachError} = sampled;
  camera.updateMatrixWorld(true);
  scene.updateMatrixWorld(true);
  if (beat === 'lock-and-rice' || beat === 'turntable' || beat === 'wheels-on-rail') {
    const door = scene.getObjectByName('FIXED locked teal doorway');
    const locked = doors.get(scene) ?? door.matrixWorld.clone();
    assert(locked.equals(door.matrixWorld), `The locked door moved at ${frame}`);
    doors.set(scene, locked);
    if (beat === 'lock-and-rice') {
      inFrame(door.getObjectByName('Brass padlock body'), 0.95);
      for (const name of ['Rice on the fixed floor', 'Rice riding the inside of the seam']) {
        const rice = scene.getObjectByName(name);
        const instance = new THREE.Matrix4();
        let visible = 0;
        for (let i = 0; i < rice.count; i++) {
          rice.getMatrixAt(i, instance);
          point.setFromMatrixPosition(instance).applyMatrix4(rice.matrixWorld).project(camera);
          if (Math.abs(point.x) < 0.98 && Math.abs(point.y) < 0.98) visible++;
        }
        minimumVisibleRice = Math.min(minimumVisibleRice, visible);
        assert(visible > 35, `${name} is mostly outside the shot at ${frame}`);
      }
    }
    if (beat === 'turntable') {
      inFrame(door, 0.98);
      inFrame(scene.getObjectByName('ROTATES as a single rigid inner chamber'), 0.98);
    }
    if (beat !== 'lock-and-rice') {
      const wheel = scene.getObjectByName('Load wheel on annular rail');
      const center = wheel.getWorldPosition(new THREE.Vector3());
      if (previousWheel && center.distanceTo(previousWheel.center) > 0.002) {
        const projectedContact = wheel.localToWorld(previousWheel.bottom.clone());
        const residual = projectedContact.distanceTo(previousWheel.contact) / center.distanceTo(previousWheel.center);
        maximumRollingResidual = Math.max(maximumRollingResidual, residual);
        assert(residual < 0.24, `Wheel rotates against its travel at ${frame}`);
      }
      const bottom = center.clone().add(new THREE.Vector3(0, -0.121, 0));
      previousWheel = {center, contact: bottom.clone(), bottom: wheel.worldToLocal(bottom)};
    }
  } else {
    const king = scene.getObjectByName('Palace king');
    const minister = scene.getObjectByName('Palace minister');
    const rightHand = minister.royalRig.arms[1].hand;
    const time = (frame - PALACE_CUTS[1]) / PALACE_PREVIEW_FPS;
    for (const actor of time >= MIRROR_TIMING.arrived ? [king, minister] : [minister]) {
      for (const {foot} of actor.royalRig.feet) {
        const locked = feet.get(foot) ?? foot.matrixWorld.clone();
        assert(locked.equals(foot.matrixWorld), `${actor.name} ${foot.name} shifted at ${frame}`);
        feet.set(foot, locked);
      }
    }
    if (sampled.notice > 0.005 && firstNotice === undefined) firstNotice = frame;
    const glass = scene.getObjectByName('Live mirror reflection');
    const ruby = minister.getObjectByName('Square ruby');
    const kingEyes = king.royalRig.eyes.map((eye) => eye.pupil.getObjectByName('Pupil'));
    const ministerEyes = minister.royalRig.eyes.map((eye) => eye.pupil.getObjectByName('Pupil'));
    reflectedFeature(glass, ruby, scene);
    if (beat === 'mirror-first') {
      assert(kingEyes.every((eye) => reflectionSightline(glass, eye).uv.x < -glass.geometry.parameters.width / 2),
        'The king is already visible before stepping into the mirror');
      aloneFrames++;
    }
    if (time >= MIRROR_TIMING.arrived) {
      if (firstKing === undefined) firstKing = frame;
      for (const eye of kingEyes) reflectedFeature(glass, eye, scene, ['Catchlight', 'Brown iris']);
    }
    if (time >= MIRROR_TIMING.arrived && time < MIRROR_TIMING.reach) {
      for (const eye of ministerEyes) reflectedFeature(glass, eye, scene, ['Catchlight', 'Brown iris']);
      reflectedFeature(glass, ruby, scene, []);
    }
    if (beat === 'minister-freezes') {
      assert(contact === 0, 'The hand must remain down until the freeze ends');
      if (time >= MIRROR_TIMING.still) {
        const controls = [minister.royalRig.head, minister.royalRig.body, rightHand];
        const points = controls.map((object) => object.localToWorld(new THREE.Vector3(0, 0.17, 0.11)));
        freezePose ??= points.map((point) => point.clone());
        const drift = Math.max(...points.map((point, index) => point.distanceTo(freezePose[index])));
        maximumFreezeDrift = Math.max(maximumFreezeDrift, drift);
        assert(drift < 0.012, `The caught-breath hold drifts at frame ${frame}`);
        freezeFrames++;
      }
    }
    assert(wristReachError < 0.012, `Wrist exceeds arm reach at ${frame}`);
    if (contact > 0.995) {
      if (firstGrip === undefined) firstGrip = frame;
      heldGripFrames++;
      assert(sampled.contactDistance < 0.005, `The leading fingertip slides off the crown at ${frame}`);
      reflectedFeature(glass, rightHand, scene);
      const crown = minister.getObjectByName('Minister decoy crown');
      const worldRim = royalRimContact(crown, 0.59, scene);
      const vertices = rightHand.geometry.attributes.position.count;
      let closest = Infinity;
      for (let index = 0; index < vertices; index++) {
        rightHand.getVertexPosition(index, point).applyMatrix4(rightHand.matrixWorld);
        closest = Math.min(closest, point.distanceTo(worldRim));
      }
      maximumFingerGap = Math.max(maximumFingerGap, closest);
      assert(closest < 0.031, `Hand misses the crown rim by ${closest.toFixed(3)} at ${frame}`);
    }
    const crownLook = time >= KING_GAZE.crown && time < KING_GAZE.glanceDown;
    const eyeLook = time >= KING_GAZE.eyes + 0.13 && time < 5;
    if (crownLook || eyeLook) {
      const kingLook = reflectedEyeOffset(glass, king.royalRig);
      // Pixel-space along the viewer's mirror image: the king looks right and the minister looks left.
      assert(kingLook.x * 240 > 1.5, `The king's eyes turn away from the minister at ${frame}`);
      assert(contact > 0.995, `The minister's grip should be seated during the look at ${frame}`);
      if (crownLook) {
        crownLookMinimum = Math.min(crownLookMinimum, kingLook.y * 427);
        crownLookFrames++;
      } else {
        const ministerLook = reflectedEyeOffset(glass, minister.royalRig);
        assert(ministerLook.x * 240 < -3, `The minister's reflected gaze loses the king at ${frame}`);
        eyeLookMaximum = Math.max(eyeLookMaximum, kingLook.y * 427);
        eyeLookFrames++;
      }
    }
    const {rise, peak, release, settle} = MINISTER_SWALLOW;
    const throatLift = minister.royalRig.neck.position.y - 1.45;
    if (time >= rise && time < release) {
      peakThroatLift = Math.max(peakThroatLift, throatLift);
      if (Math.abs(time - peak) < 0.07) compressedMouth = Math.min(compressedMouth, minister.royalRig.mouth.scale.y);
      assert(time > KING_GAZE.eyes && contact > 0.995 && sampled.contactDistance < 0.005,
        `The swallow must follow eye contact while the hand remains seated at ${frame}`);
    } else {
      assert(Math.abs(throatLift) < 0.000001, `Residual throat lift at ${frame}`);
      if (time > settle && time < settle + 0.2) settledMouth = Math.max(settledMouth, minister.royalRig.mouth.scale.y);
    }
  }
}

assert(aloneFrames >= 14 && firstKing < firstNotice && firstNotice < firstGrip && freezeFrames >= 10 && heldGripFrames >= 60,
  'Expected a mirror entrance, a freeze, then a crown grab');
assert(crownLookFrames >= 10 && eyeLookFrames >= 25 && crownLookMinimum - eyeLookMaximum >= 3.3,
  'Expected clearly separated crown and eye-level looks in the mirror');
assert(peakThroatLift > 0.025 && compressedMouth < 0.004 && settledMouth > 0.008,
  'The minister must press his lips, swallow, and return to a resting expression');
console.log(`Checked ${PALACE_PREVIEW_FRAMES} frames. Fixed doors and planted feet were stable.`);
console.log(`${aloneFrames} solo-reflection frames; king's face visible from frame ${firstKing} through the grab; notice on ${firstNotice}, ${freezeFrames} held frames, grip on ${firstGrip}.`);
console.log(`Maximum caught-breath hold drift: ${maximumFreezeDrift.toFixed(4)}. Verified ${heldGripFrames} held grip frames.`);
console.log(`Rice in frame: at least ${minimumVisibleRice}/92 centers per group. Maximum crown-rim to hand-surface gap during the hold: ${maximumFingerGap.toFixed(4)}.`);
console.log(`Maximum per-frame wheel contact displacement relative to the axle: ${maximumRollingResidual.toFixed(3)}.`);
console.log(`Gaze check: ${crownLookFrames} crown-look frames, ${eyeLookFrames} eye-contact frames, minimum ${
  (crownLookMinimum - eyeLookMaximum).toFixed(2)} px between the two vertical pupil positions.`);
console.log(`Swallow check: ${(peakThroatLift * 1000).toFixed(1)} thousandths of a scene unit of throat rise. Mouth closes and releases after eye contact.`);
