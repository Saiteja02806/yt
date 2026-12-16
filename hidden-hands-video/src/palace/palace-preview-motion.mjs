import * as THREE from 'three';
import {createPalaceSet} from './palace-sets.mjs';
import {royalRimContact} from './royal-cast.mjs';

export const PALACE_PREVIEW_FPS = 30;
export const PALACE_PREVIEW_FRAMES = 348;
export const PALACE_CUTS = [66, 165];
export const PALACE_RAIL_INSERT = [112, 139];
export const MIRROR_TIMING = {enter: 0.48, arrived: 1.57, notice: 1.84, still: 2.02, reach: 2.38, hover: 2.86, grip: 3.01};
export const KING_GAZE = {lift: 3.08, crown: 3.25, glanceDown: 3.67, eyes: 3.83};
export const MINISTER_SWALLOW = {press: 3.91, rise: 4.01, peak: 4.14, release: 4.31, settle: 4.51};

const [mechanismCut, revealCut] = PALACE_CUTS.map((frame) => frame / PALACE_PREVIEW_FPS);
const smooth = (time, start, end) => THREE.MathUtils.smoothstep(time, start, end);
const mix = THREE.MathUtils.lerp;
const vector = (x, y, z) => new THREE.Vector3(x, y, z);
const up = vector(0, 1, 0);
const blink = (t, center, duration = 0.145) => 1 - 0.92 * Math.max(0, 1 - Math.abs(t - center) * 2 / duration) ** 1.35;
const pulse = (t, start, peak, end) => smooth(t, start, peak) * (1 - smooth(t, peak, end));

function moveBody(rig, x, y, z, tilt, yaw, roll) {
  const home = vector(0, 0.451, 0);
  rig.body.rotation.set(tilt, yaw, roll);
  rig.body.position.copy(home).sub(home.clone().applyQuaternion(rig.body.quaternion)).add(vector(x, y, z));
}

function face(rig, {x, y, openness, eyebrow, mouth = 0, asymmetry = 0}) {
  for (const [index, control] of rig.eyes.entries()) {
    const side = index === 0 ? -1 : 1;
    control.pupil.position.set(x, y, 0);
    control.eye.scale.y = openness * (1 + side * asymmetry);
    control.eyebrow.position.y = eyebrow * (index ? 0.72 : 1) + side * asymmetry * 0.053;
  }
  if (rig.mouth) {
    const jaw = THREE.MathUtils.clamp(mouth, 0, 1);
    rig.mouth.scale.set(mix(0.038, 0.043, jaw), mix(0.005, 0.031, jaw), 0.019);
  }
}

function poseFoot(control, body, offset, height, pitch, sideways = 0) {
  const {foot, shin, home} = control;
  foot.position.copy(home).add(vector(sideways, height, offset));
  foot.rotation.x = pitch;
  const ankle = foot.position.clone().add(vector(0, 0.075, 0));
  const socket = vector(home.x, 0.406, home.z).applyMatrix4(body.matrix);
  shin.position.copy(socket).lerp(ankle, 0.5);
  const axis = socket.sub(ankle);
  shin.quaternion.setFromUnitVectors(up, axis.clone().normalize());
  shin.scale.y = axis.length() * 0.63;
}

function actKing(actor, t) {
  const rig = actor.royalRig;
  const footfalls = [[MIRROR_TIMING.enter, 0.76, 1.03, 1.29], [0.77, 1.02, 1.30, MIRROR_TIMING.arrived]];
  const steps = footfalls.map(([a, b, c, d]) => ({
    distance: 0.5 * (smooth(t, a, b) + smooth(t, c, d)),
    height: 0.056 * Math.max(pulse(t, a, mix(a, b, 0.44), b), pulse(t, c, mix(c, d, 0.46), d)),
  }));
  const progress = (steps[0].distance + steps[1].distance) / 2;
  const entrance = vector(1.21, 0, -0.53);
  actor.position.set(-0.89 + entrance.x * progress, 0, 1.49 + entrance.z * progress);
  const gait = Math.sin(progress * Math.PI * 4);
  const settled = smooth(t, MIRROR_TIMING.arrived, 1.91);
  const look = smooth(t, 1.39, 2.16);
  const breath = Math.sin(t * 2.3) * 0.005 * settled;
  moveBody(rig, 0, breath + 0.024 * Math.max(steps[0].height, steps[1].height) / 0.056,
    0.016 * look, 0.015 + 0.023 * look, -0.075 * look, 0.035 * gait * (1 - settled));
  rig.head.rotation.set(0.028 + 0.028 * pulse(t, 3.79, 4.04, 4.35), -0.07 - 0.21 * look, -0.024 * look);
  face(rig, {x: -0.002 - 0.014 * look, y: -0.004, openness: Math.min(blink(t, 2.92), blink(t, 5.13)), eyebrow: 0.013 * look});
  rig.body.updateMatrix();
  const localEntrance = entrance.clone().applyQuaternion(actor.quaternion.clone().invert());
  for (const [i, foot] of rig.feet.entries()) {
    const offset = localEntrance.clone().multiplyScalar(steps[i].distance - progress);
    poseFoot(foot, rig.body, offset.z, steps[i].height, 0, offset.x);
  }
  rig.arms[0].set(vector(-0.476, 0.482, 0.12 + 0.095 * gait * (1 - settled)));
  rig.arms[1].set(vector(0.487, 0.480 + 0.023 * settled, 0.12 - 0.079 * gait * (1 - settled)), {open: 0.23});
}

function eyeCenter(rig) {
  return rig.eyes[0].eye.getWorldPosition(new THREE.Vector3())
    .lerp(rig.eyes[1].eye.getWorldPosition(new THREE.Vector3()), 0.5);
}

function lookThroughMirror(king, minister, glass, t) {
  const lift = smooth(t, KING_GAZE.lift, KING_GAZE.crown);
  if (lift === 0) return;
  const eyeContact = smooth(t, KING_GAZE.glanceDown, KING_GAZE.eyes);
  const crownBeat = lift * (1 - eyeContact);
  const headLift = smooth(t, 3.15, 3.34) * (1 - smooth(t, 3.73, 3.96));
  const rig = king.royalRig;
  // Let the pupils lead the chin, then aim through the glass at the reflected eye line.
  rig.head.rotation.x -= 0.062 * headLift;
  rig.head.rotation.y += 0.11 * smooth(t, KING_GAZE.lift, 3.43);
  rig.head.rotation.z += 0.029 * headLift;
  rig.head.rotation.x += 0.025 * smooth(t, 3.85, 4.01);
  const center = glass.getWorldPosition(new THREE.Vector3());
  const normal = glass.getWorldDirection(new THREE.Vector3());
  const mirrorImage = (position) => position.addScaledVector(normal, -2 * normal.dot(position.clone().sub(center)));
  const crown = minister.getObjectByName('Square ruby').getWorldPosition(new THREE.Vector3());
  const ministerEyes = eyeCenter(minister.royalRig);
  const target = mirrorImage(crown.lerp(ministerEyes, eyeContact));
  const localEyeCenter = rig.head.worldToLocal(eyeCenter(rig));
  const aim = rig.head.worldToLocal(target).sub(localEyeCenter).normalize();
  const clamp = THREE.MathUtils.clamp;
  for (const {pupil, eyebrow} of rig.eyes) {
    pupil.position.x = mix(pupil.position.x, clamp(aim.x * 0.23, -0.028, 0.028), lift);
    pupil.position.y = mix(pupil.position.y, clamp((aim.y - 0.095) * 0.23 + 0.022 * crownBeat - 0.007 * eyeContact, -0.024, 0.029), lift);
    eyebrow.position.y += 0.017 * crownBeat;
  }
}

function swallowNervously(rig, t) {
  const {press, rise, peak, release, settle} = MINISTER_SWALLOW;
  const lipPress = smooth(t, press, rise) * (1 - smooth(t, release, settle));
  const throat = pulse(t, rise, peak, release);
  const tighten = pulse(t, press, peak + 0.025, settle);
  // Move the soft lower-face parts independently of the head that carries the crown.
  rig.neck.position.y = 1.45 + 0.028 * throat;
  rig.neck.scale.z = 0.126 + 0.019 * throat;
  rig.goatee.position.y = -0.273 + 0.018 * throat;
  rig.goatee.position.z = 0.210 - 0.005 * throat;
  rig.mouth.position.y = -0.167 + 0.007 * lipPress;
  rig.mouth.scale.x *= 1 - 0.12 * lipPress;
  rig.mouth.scale.y *= 1 - 0.74 * lipPress;
  for (const [index, {eye, eyebrow}] of rig.eyes.entries()) {
    eye.scale.y *= 1 - 0.13 * tighten;
    eyebrow.position.y += (index ? 0.002 : 0.009) * tighten;
  }
}

function actMinister(actor, t) {
  const rig = actor.royalRig;
  const inspection = pulse(t, 0.03, 0.52, 1.39);
  const eyeLead = smooth(t, MIRROR_TIMING.notice, 1.95);
  const inhale = smooth(t, 1.88, MIRROR_TIMING.still);
  const exhale = smooth(t, 3.19, 3.68);
  const caught = inhale * (1 - exhale);
  const alarm = eyeLead * (1 - 0.69 * exhale);
  const lift = smooth(t, MIRROR_TIMING.reach, MIRROR_TIMING.hover);
  const contact = smooth(t, MIRROR_TIMING.hover, MIRROR_TIMING.grip);
  const close = smooth(t, MIRROR_TIMING.grip - 0.018, 3.18);
  const brace = pulse(t, MIRROR_TIMING.reach, 2.73, 3.67);
  const settle = smooth(t, 3.32, 4.46);
  const glance = pulse(t, 3.37, 3.68, 4.08);
  const breathClock = Math.min(t, 1.89) + 0.11 * Math.max(0, t - MIRROR_TIMING.still)
    + 0.89 * Math.max(0, t - 3.42);
  const breath = Math.sin(breathClock * 2.30) * 0.005;
  const tremor = Math.sin((t - 2.02) * 7.1) * 0.0032 * caught;

  // A tiny chin tuck and shoulder rise catch the breath. The feet and reaching wrist stay planted for the hold.
  moveBody(rig, -0.017 * caught + 0.031 * brace, breath + 0.020 * caught - 0.027 * brace, -0.017 * caught - 0.047 * brace,
    -0.016 - 0.026 * caught - 0.050 * brace, -0.61 + 0.035 * caught + 0.11 * lift + 0.16 * settle, -0.026 * brace);
  rig.head.rotation.set(-0.023 - 0.047 * inspection + 0.048 * caught - 0.068 * brace + 0.027 * glance + tremor,
    -0.94 + 0.047 * caught + 0.17 * lift + 0.13 * settle, -0.013 * inspection - 0.016 * caught + 0.028 * lift - 0.018 * glance);
  const openness = (0.80 + 0.22 * alarm) * Math.min(blink(t, 0.23), blink(t, 3.48), blink(t, 5.49));
  face(rig, {x: 0.004 + 0.041 * eyeLead - 0.016 * glance, y: 0.011 * inspection + 0.006 * alarm + 0.017 * glance,
    openness, eyebrow: 0.021 * inspection + 0.027 * alarm, asymmetry: 0.07 * alarm,
    mouth: 0.51 * alarm + 0.17 * exhale * (1 - settle)});
  swallowNervously(rig, t);

  rig.body.updateMatrix();
  poseFoot(rig.feet[0], rig.body, 0, 0, 0);
  poseFoot(rig.feet[1], rig.body, 0, 0, 0);

  // The right hand is driven from the same scallop as the crown geometry, through the head transform.
  const crown = rig.head.getObjectByName('Minister decoy crown');
  // The crown yields only as the fingers seat on its lip, then returns with the hand still attached.
  const give = pulse(t, MIRROR_TIMING.grip - 0.02, 3.095, 3.38);
  crown.rotation.set(-0.013 * give, 0.018 * give, -0.032 * give);
  const anchor = royalRimContact(crown, 0.59, rig.body);
  const inward = vector(-0.81, 0.13, -0.41).normalize();
  inward.applyQuaternion(rig.head.quaternion);
  const fingerAxis = vector(-0.15, 0.97, 0.15).applyQuaternion(rig.head.quaternion).normalize();
  inward.addScaledVector(fingerAxis, -inward.dot(fingerAxis)).normalize();
  const palmBasis = vector(0, 0, 0).crossVectors(fingerAxis, inward).normalize();
  const grasp = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(palmBasis, fingerAxis, inward));
  const open = 0.21 + 0.57 * smooth(t, 2.50, MIRROR_TIMING.hover) - 0.56 * close;
  const curl = 0.65 * close;
  const hand = rig.arms[1];
  const pad = hand.fingerPad(open, curl);
  const graspWrist = anchor.clone().sub(pad.clone().applyQuaternion(grasp));
  const hover = graspWrist.clone().addScaledVector(inward, -0.064).add(vector(0, -0.037, 0.033));
  const approach = new THREE.CubicBezierCurve3(vector(0.381, 0.505, 0.105), vector(0.49, 0.73, 0.147),
    hover.clone().add(vector(0.095, -0.27, 0.047)), hover);
  const wrist = approach.getPoint(lift).lerp(graspWrist, contact);
  const palmTurn = smooth(t, 2.51, 2.84);
  const right = hand.set(wrist, {elevation: 0.055 * lift + 0.016 * brace, orientation: {quaternion: grasp, weight: palmTurn}, open, curl});
  const counter = pulse(t, 2.51, 2.84, 3.55);
  rig.arms[0].set(vector(-0.384 - 0.054 * counter, 0.49 + 0.093 * counter, 0.10 + 0.061 * counter),
    {open: 0.19 + 0.32 * counter, curl: 0.10 * caught});
  const distance = right.wrist.clone().add(pad.applyQuaternion(hand.hand.quaternion)).distanceTo(anchor);
  return {wristReachError: right.error, contact, contactDistance: distance, notice: eyeLead};
}

function chamberAngle(time) {
  const takeup = 0.185 * smooth(time, 0.32, 2.20);
  return takeup + 1.01 * smooth(time, 1.80, 4.39) - 0.047 * smooth(time, 4.39, 5.01);
}

export function createPalacePreview() {
  const vault = createPalaceSet('vault');
  const cutaway = createPalaceSet('cutaway');
  const reveal = createPalaceSet('reveal', {animate: true});
  const mirror = reveal.getObjectByName('Hinged brass mirror reveals the passage');
  const glass = mirror.getObjectByName('Live mirror reflection');
  const king = reveal.getObjectByName('Palace king');
  const minister = reveal.getObjectByName('Palace minister');
  // The minister starts angled toward the glass. His feet stay in this space through the cut.
  king.rotation.y = -2.95;
  minister.rotation.set(0, -1.18, 0);
  minister.position.set(0.93, 0.001, -0.91);
  const deckName = 'ROTATES as a single rigid inner chamber';
  const vaultDeck = vault.getObjectByName(deckName), cutDeck = cutaway.getObjectByName(deckName);
  const wheels = [];
  cutDeck.traverse((object) => {
    if (object.name === 'Load wheel on annular rail') wheels.push([object, object.quaternion.clone()]);
  });
  return {
    scenes: [vault, cutaway, reveal],
    sample(frame, camera) {
      const time = frame / PALACE_PREVIEW_FPS;
      const angle = chamberAngle(time);
      if (time < mechanismCut) {
        const drift = smooth(time, 0.08, mechanismCut);
        vaultDeck.rotation.y = angle;
        camera.position.set(mix(-0.60, -0.49, drift), mix(1.76, 1.62, drift), mix(8.32, 8.09, drift));
        camera.lookAt(-1.62, 1.09, 0.41);
        camera.fov = 55;
        camera.updateProjectionMatrix();
        return {scene: vault, beat: 'lock-and-rice', angle};
      }
      if (time < revealCut) {
        cutDeck.rotation.y = angle;
        for (const [wheel, original] of wheels) {
          wheel.quaternion.copy(original);
          wheel.rotateY(angle * 2.06 / 0.121);
        }
        const insert = frame >= PALACE_RAIL_INSERT[0] && frame < PALACE_RAIL_INSERT[1];
        if (insert) {
          camera.position.set(2.77, 0.91, 4.36);
          camera.lookAt(1.02, 0.42, 1.51);
          camera.fov = 33;
        } else {
          camera.position.set(3.16, 7.00, 12.28);
          camera.lookAt(-0.94, 1.10, 0.16);
          camera.fov = 55;
        }
        camera.updateProjectionMatrix();
        return {scene: cutaway, beat: insert ? 'wheels-on-rail' : 'turntable', angle};
      }
      const t = time - revealCut;
      mirror.rotation.y = -0.10;
      actKing(king, t);
      const contact = actMinister(minister, t);
      lookThroughMirror(king, minister, glass, t);
      const push = smooth(t, 1.57, 5.80);
      const tighten = smooth(t, 3.06, 3.86);
      camera.position.set(mix(-0.21, -0.18, push), mix(1.72, 1.79, push), mix(0.23, -0.03, push) - 0.11 * tighten);
      camera.lookAt(mix(0.68, 0.56, push) - 0.055 * tighten, mix(1.48, 1.69, push) + 0.12 * tighten, -2.34);
      camera.fov = mix(55, 51, push) - 8.0 * tighten;
      camera.updateProjectionMatrix();
      const beat = t < MIRROR_TIMING.enter ? 'mirror-first' : t < MIRROR_TIMING.notice ? 'king-enters-mirror'
        : t < MIRROR_TIMING.reach ? 'minister-freezes' : 'mirror-grab';
      return {scene: reveal, beat, ...contact};
    },
  };
}
