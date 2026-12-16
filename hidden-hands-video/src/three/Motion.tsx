// @ts-nocheck
// Motion kit (skill hidden-hands-motion): tools gripped by ball hands, arms that follow the tool,
// three beats per action (wind-up, fast action, follow-through) and a reaction at contact.
// All coordinates are in a Toon4 body's space (origin at the hips, +z = the way the character faces).
import * as THREE from 'three';
import React, {useMemo} from 'react';
import {Part} from './toon3d';

const rng = (seed) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const smooth = (x) => x * x * (3 - 2 * x);
export const eIn = (x) => x * x * x;
export const eOut = (x) => 1 - Math.pow(1 - x, 3);
// keys: [[phase, value, easing?], ...]; the easing of a key applies to the segment that ends at it
export const track = (keys, p) => {
  for (let i = 0; i < keys.length - 1; i++) {
    const [p0, v0] = keys[i];
    const [p1, v1, fn] = keys[i + 1];
    if (p <= p1) return v0 + (v1 - v0) * (fn || smooth)(Math.max(0, Math.min(1, (p - p0) / (p1 - p0))));
  }
  return keys[keys.length - 1][1];
};
const add = (a, b, k = 1) => a.map((x, i) => x + b[i] * k);
// Arms are two fixed-length bones (upper arm and forearm). The elbow is solved from the shoulder
// (s * 0.4, 1.02, 0) to the hand (2-bone IK), bending outward, down and back, so arms never stretch
// or crumple. If the hand is out of reach the arm is straight and the hand stays on the handle.
export const UPPER = 0.68;
export const FORE = 0.68;
export const elbow = (s, W) => {
  const S = new THREE.Vector3(s * 0.4, 1.02, 0);
  const H = new THREE.Vector3(...W);
  const v = H.clone().sub(S);
  const dd = Math.max(1e-4, v.length());
  const u = v.clone().divideScalar(dd);
  if (dd >= UPPER + FORE - 1e-3) return S.clone().add(u.multiplyScalar(dd / 2)).toArray();
  const x = (UPPER * UPPER - FORE * FORE + dd * dd) / (2 * dd);
  const h = Math.sqrt(Math.max(0, UPPER * UPPER - x * x));
  const pref = new THREE.Vector3(s * 0.7, -0.5, -0.5);
  const bend = pref.sub(u.clone().multiplyScalar(pref.dot(u)));
  if (bend.lengthSq() < 1e-6) bend.set(s, 0, 0);
  bend.normalize();
  return S.clone().add(u.clone().multiplyScalar(x)).add(bend.multiplyScalar(h)).toArray();
};
// distance from a point to the handle line (P + d * k); used by the grip check
export const gripError = (W, P, d) => {
  const w = new THREE.Vector3(...W).sub(new THREE.Vector3(...P));
  const D = new THREE.Vector3(...d).normalize();
  return w.sub(D.multiplyScalar(w.dot(D))).length();
};
const toolQuat = (d) => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...d).normalize());

// tools are modelled along +z: the grip end at z < 0, the working end at z > 0
export const PickaxeTool = ({at, d}) => {
  const g = useMemo(() => ({h: new THREE.CylinderGeometry(0.055, 0.06, 1.75, 10), bar: new THREE.BoxGeometry(0.13, 1.05, 0.16), tip: new THREE.ConeGeometry(0.075, 0.3, 8)}), []);
  return (
    <group position={at} quaternion={toolQuat(d)}>
      <Part geo={g.h} color="#A0703F" line={0.02} position={[0, 0, 0.55]} rotation={[Math.PI / 2, 0, 0]} />
      <Part geo={g.bar} color="#8D959C" line={0.022} position={[0, 0.05, 1.42]} />
      <Part geo={g.tip} color="#AEB5BB" line={0.02} position={[0, 0.7, 1.42]} />
      <Part geo={g.tip} color="#AEB5BB" line={0.02} position={[0, -0.62, 1.42]} rotation={[Math.PI, 0, 0]} />
    </group>
  );
};
export const ShovelTool = ({at, d, load}) => {
  const g = useMemo(() => {
    const m = new THREE.SphereGeometry(0.26, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    m.scale(1, 0.6, 1.1);
    return {h: new THREE.CylinderGeometry(0.05, 0.05, 2.3, 10), blade: new THREE.BoxGeometry(0.46, 0.05, 0.5), grip: new THREE.TorusGeometry(0.1, 0.035, 8, 16), mound: m};
  }, []);
  return (
    <group position={at} quaternion={toolQuat(d)}>
      <Part geo={g.h} color="#A0703F" line={0.02} position={[0, 0, 0.65]} rotation={[Math.PI / 2, 0, 0]} />
      <Part geo={g.grip} color="#3A2A1E" line={0.015} position={[0, 0, -0.55]} />
      <Part geo={g.blade} color="#9AA3AA" line={0.022} position={[0, 0, 2.02]} />
      {load && <Part geo={g.mound} color="#7A4E2C" line={0.02} position={[0, 0.03, 2.02]} />}
    </group>
  );
};

// flying earth: deterministic chunks (same frame, same result)
export const Particles = ({origin, t, n = 14, seed = 3, spread = 1, up = 1.6, fwd = 1, size = 0.09, color = '#7A4E2C', life = 0.6}) => {
  const geo = useMemo(() => new THREE.DodecahedronGeometry(1, 0), []);
  if (t < 0 || t > life) return null;
  const r = rng(seed);
  return (
    <group>
      {Array.from({length: n}, (_, i) => {
        const v = [(r() - 0.5) * 2.4 * spread, up * (0.6 + r() * 0.9), fwd * (0.4 + r() * 1.4)];
        const sz = size * (0.5 + r());
        const p = [origin[0] + v[0] * t, origin[1] + v[1] * t * 2.2 - 11 * t * t, origin[2] + v[2] * t];
        return <Part key={i} geo={geo} color={color} line={0.01} position={p} scale={sz} rotation={[t * 9 + i, t * 7, 0]} />;
      })}
    </group>
  );
};
export const Puff = ({at, t, life = 0.45}) => {
  const geo = useMemo(() => new THREE.SphereGeometry(1, 16, 10), []);
  if (t < 0 || t > life) return null;
  const k = t / life;
  return (
    <mesh geometry={geo} position={at} scale={0.25 + k * 0.9}>
      <meshToonMaterial color="#C9A27A" transparent opacity={0.55 * (1 - k)} depthWrite={false} />
    </mesh>
  );
};

// pickaxe, 42-frame cycle: wind-up 40% (slow, lean back) -> strike 12% (fast, lean in) ->
// contact (dirt burst, dust puff, bob) -> recoil -> recover
// yaw turns the swing plane to the character's left (+) or right (-), so he can face the camera
// while striking something beside him
export const pickaxeCycle = (f, period = 42, yaw = 0) => {
  const p = (((f % period) + period) % period) / period;
  // raise (eased) -> hold at the top (anticipation) -> fast strike -> small recoil -> hold -> smooth recovery
  const th = track([[0, 1.3], [0.3, -0.15, eOut], [0.4, -0.3], [0.5, 2.0, eIn], [0.56, 1.86, eOut], [0.66, 1.9], [1, 1.3]], p);
  const lean = track([[0, 0], [0.3, -0.08], [0.4, -0.1], [0.5, 0.2, eIn], [0.66, 0.16], [1, 0]], p);
  const bob = track([[0, 0], [0.48, 0], [0.54, -0.09, eOut], [0.7, 0], [1, 0]], p);
  const P = [0.75, 1.0, 0.35]; // swing plane out beside the body, so the arc and both arms stay visible
  const d = [Math.sin(yaw) * Math.sin(th), Math.cos(th), Math.cos(yaw) * Math.sin(th)];
  // hands spread along the handle (rear 0.3, front 0.7): the arms reach out instead of bunching at the chest
  // the tool owns its grip points: each hand sits exactly on the handle
  const WR = add(P, d, 0.3);
  const WL = add(P, d, 0.7);
  const tImp = ((p - 0.5) * period) / 30;
  const impact = add(P, [Math.sin(yaw) * Math.sin(2.0), Math.cos(2.0), Math.cos(yaw) * Math.sin(2.0)], 1.45);
  return {
    armR: {E: elbow(1, WR), W: WR, hand: 'grip'},
    armL: {E: elbow(-1, WL), W: WL, hand: 'grip'},
    grip: {P, d, hands: [WR, WL]},
    lean,
    bob,
    tool: (
      <group>
        <PickaxeTool at={P} d={d} />
        <Particles origin={impact} t={tImp} seed={((f / period) | 0) + 1} />
        <Puff at={impact} t={tImp} />
      </group>
    ),
  };
};

// shovel, 54-frame cycle: push the blade in low -> lift the load -> swing to the bucket and toss -> return
export const SHOVEL_BUCKET = [1.6, -1.15, 1.0]; // where the clump lands, in body space (bucket rim)
export const shovelCycle = (f, period = 54) => {
  const p = (((f % period) + period) % period) / period;
  const al = track([[0, 0.95], [0.3, 0.88], [0.5, 0.15], [0.7, -0.05], [0.8, -0.02], [1, 0.95]], p);
  const be = track([[0, 0], [0.5, 0.05], [0.7, 0.9, eOut], [0.8, 0.9], [1, 0]], p);
  const lean = track([[0, 0.16], [0.3, 0.2], [0.5, -0.04], [0.7, 0.02], [1, 0.16]], p);
  const bob = track([[0, -0.04], [0.3, -0.06], [0.5, 0.02], [0.7, 0], [1, -0.04]], p);
  const P = [0.05, 0.5, 0.2];
  const d = [Math.cos(al) * Math.sin(be), -Math.sin(al), Math.cos(al) * Math.cos(be)];
  const WR = add(P, d, -0.3);
  const WL = add(P, d, 0.38);
  const tossT = ((p - 0.7) * period) / 30;
  const from = add(P, [Math.cos(-0.05) * Math.sin(0.9), Math.sin(0.05), Math.cos(-0.05) * Math.cos(0.9)], 2.05);
  const to = SHOVEL_BUCKET;
  const k = Math.max(0, Math.min(1, tossT / 0.3));
  const clump = [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k + Math.sin(k * Math.PI) * 0.5, from[2] + (to[2] - from[2]) * k];
  return {
    armR: {E: elbow(1, WR), W: WR, hand: 'grip'},
    armL: {E: elbow(-1, WL), W: WL, hand: 'grip'},
    grip: {P, d, hands: [WR, WL]},
    lean,
    bob,
    tool: (
      <group>
        <ShovelTool at={P} d={d} load={p > 0.32 && p < 0.7} />
        {tossT > 0 && tossT < 0.3 && <Particles origin={clump} t={0.02} n={6} seed={5} size={0.12} life={1} up={0} fwd={0} spread={0.15} />}
        <Particles origin={add(P, d, 2.0)} t={((p - 0.02) * period) / 30} n={6} seed={9} size={0.06} up={0.8} fwd={0.4} life={0.3} />
      </group>
    ),
  };
};
