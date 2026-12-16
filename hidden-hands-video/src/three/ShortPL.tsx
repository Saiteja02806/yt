import {escapePose, escapeDoor, escapeCamera, escapePhoneRotation} from './plEscapeMotion.mjs';
// @ts-nocheck
// PANIC LAB Short 1: "the medicine in the yard" (9:16, Mike, 64.4 s). Shot plan: panic-lab/zombie-medicine-bag/shot-plan.md
// One continuous world driven by the narration clock t (seconds). Every actor's pose is a pure function of t,
// and each of the 23 shots is only a camera. Voice + Binance-style captions on top.
import * as THREE from 'three';
import React, {useLayoutEffect, useMemo, useRef, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import {Part, canvasTex} from './toon3d';
import {PanicToon, PL_LOOKS} from './PanicCast';
import {YardSet, MedBag, PL_T} from './PanicYard';
import {YARD_ZOMBIES} from './PanicYardScene';
import {Captions} from './ShortEngine';
import CUES from './pl_captions.json';
import CUES_STORY from './pl_captions_v1.json';   // the voice the shots were timed to (v2, 64.4 s)

const FPS = 30;
// The story clock: every pose and camera below is timed to the first locked voice (CUES_STORY).
// A re-voiced narration (CUES) is mapped onto that clock by matching the caption chunks in order, so each shot
// still lands on its word. Lines removed from the script (the "LAST NIGHT" flashback, story 6.38-9.18 s) are skipped.
const norm = (x) => x.toLowerCase().replace(/[^a-z0-9]/g, '');
const ANCHORS = (() => {
  const out = [];
  let j = 0;
  for (const [a, b, txt] of CUES) {
    let k = j;
    while (k < CUES_STORY.length && norm(CUES_STORY[k][2]) !== norm(txt)) k++;
    if (k < CUES_STORY.length) { out.push([a, CUES_STORY[k][0]], [b, CUES_STORY[k][1]]); j = k + 1; }
  }
  return out;
})();
const SKIP = [6.38, 9.18];
export const storyTime = (tv) => {
  const A = ANCHORS;
  if (!A.length || tv <= A[0][0]) return tv;
  for (let i = 0; i < A.length - 1; i++) {
    const [n0, o0] = A[i], [n1, o1] = A[i + 1];
    if (tv <= n1) {
      const o = n1 > n0 ? o0 + ((tv - n0) / (n1 - n0)) * (o1 - o0) : o1;
      return o > SKIP[0] && o < SKIP[1] ? SKIP[1] : o;
    }
  }
  const [nl, ol] = A[A.length - 1];
  return ol + (tv - nl);
};
export const PL_END = CUES[CUES.length - 1][1] + 0.2;
export const PL_FRAMES = Math.ceil(PL_END * FPS);
// Telugu re-release (26 Nov 2026): knots [teluguTime, videoTime], one per Telugu line, so each shot plays while its
// Telugu line is spoken. Built by panic-lab/zombie-medicine-bag/telugu/build_voice_te.py.
import PL_TE_WARP from './pl_te_warp.json';
export const PL_TE_FRAMES = Math.ceil(PL_TE_WARP.end * FPS);
const warpTime = (tt, knots) => { for (let i = 0; i < knots.length - 1; i++) { const [a, ea] = knots[i], [b, eb] = knots[i + 1]; if (tt <= b) return ea + (eb - ea) * Math.max(0, (tt - a) / (b - a)); } return knots[knots.length - 1][1] - 0.001; };

// ---------- small math ----------
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
const lerp = (a, b, k) => a + (b - a) * k;
const lerpV = (a, b, k) => a.map((x, i) => lerp(x, b[i], k));
const seg = (t, a, b) => ease((t - a) / (b - a));
const face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
const lerpAng = (a, b, k) => { const d = ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI; return a + d * k; };
// position along a polyline after travelling distance s; returns [x, y, z, heading]
const along = (pts, s) => {
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    const L = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1e-6;
    if (s <= L || i === pts.length - 2) {
      const k = clamp(s / L);
      return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), face(a[0], a[2], b[0], b[2])];
    }
    s -= L;
  }
};
const rotY = ([x, y, z], r) => [x * Math.cos(r) + z * Math.sin(r), y, -x * Math.sin(r) + z * Math.cos(r)];
const add = (a, b) => a.map((x, i) => x + b[i]);

// ---------- key places (world units; characters are ~4.2 tall) ----------
const WINDOW_SPOT = [5.2, 0.6, -2.2];     // hero inside at the lookout window
const DOORWAY = [0, 0.6, 0.4];
const PATH_TOP = [0, 0, 2.6];              // bottom of the porch steps
const BAG_SPOT = [1.0, 0, 11.2];           // where she stands to grab the bag
const BAG_GROUND = [1.6, 0, 12];
const PHONE_LAND = [3.0, 2.62, 36.3];   // lying on top of the hedge, screen up
const BIRD_SPOT = [-6, 2.55, 22];
const LEG = 1.72;

// ---------- the hero ----------
const heroPose = (t) => {
  const P = {look: PL_LOOKS.hero, pos: WINDOW_SPOT, rot: 0, expr: 'worried', armL: 'down', armR: 'down', walk: null, lean: 0, head: [0, 0, 0], carry: false, phone: false, visible: true};
  if (t < 6.38) return {...P, look: PL_LOOKS.fever, expr: t > 4.28 ? 'worried' : 'fever', head: [0.12, 0, 0.1], shiver: 1};
  if (t < 9.18) {
    // FLASHBACK (last night): running in from the gate with the bag; it slips out of her hand halfway
    const s = (t - 6.38) * 9.0;
    const [x, y, z, h] = along([[0.3, 0, 22.5], [0.3, 0, 3.2], [0, 0.6, 0.6], [0, 0.6, -1.4]], s);
    return {...P, pos: [x, y, z], rot: h, expr: 'panic', walk: t * 11, lean: 0.25, armL: 'down', armR: 'down', carry: t < 7.3, visible: t < 8.9};
  }
  if (t < 21.27) {
    const expr = t > 19.9 ? 'idea' : t > 19.14 ? 'worried' : t > 4.28 ? 'worried' : 'fever';
    return {...P, look: PL_LOOKS.fever, expr, head: t > 19.14 ? [0.1, -0.15, 0] : [0.12, 0, 0.1]};
  }
  if (t < 24.76) {
    // the blanket comes off; she takes the phone and sets the timer (phone held up in front of her)
    return {...P, expr: t < 22.6 ? 'idea' : 'determined', armR: {E: [0.42, 0.78, 0.36], W: [0.16, 1.12, 0.62], hand: 'grip'}, armL: 'hug', phone: true, head: [0.25, 0, 0]};
  }
  if (t < 27.28) {
    // the throw: wind-up, release at 25.6, follow-through
    const wind = {E: [0.44, 1.25, -0.25], W: [0.52, 1.78, -0.5]};
    const rel = {E: [0.36, 1.32, 0.46], W: [0.3, 1.66, 0.98]};
    const fol = {E: [0.3, 0.86, 0.46], W: [0.08, 0.56, 0.8]};
    let arm;
    if (t < 25.35) { const k = seg(t, 24.76, 25.35); arm = {E: lerpV([0.42, 0.78, 0.36], wind.E, k), W: lerpV([0.16, 1.12, 0.62], wind.W, k)}; }
    else if (t < 25.6) { const k = seg(t, 25.35, 25.6); arm = {E: lerpV(wind.E, rel.E, k), W: lerpV(wind.W, rel.W, k)}; }
    else { const k = seg(t, 25.6, 26.3); arm = {E: lerpV(rel.E, fol.E, k), W: lerpV(rel.W, fol.W, k)}; }
    return {...P, expr: 'determined', armR: {...arm, hand: 'grip'}, armL: 'down', lean: t > 25.35 && t < 26.2 ? 0.18 : 0, phone: t < 25.6};
  }
  if (t < 36.34) return {...P, expr: t > 34.62 ? 'hopeful' : t > 29.76 ? 'determined' : 'worried', armL: 'hug', armR: 'hug', head: [0.05, 0, 0]};
  if (t < 37.75) {
    // the door opens; she steps into the doorway, low
    const k = seg(t, 36.6, 37.7);
    return {...P, pos: lerpV([0.4, 0.6, -1.6], DOORWAY, k), rot: 0, expr: 'worried', lean: 0.2, armL: 'ready', armR: 'ready', walk: k > 0 && k < 1 ? t * 4 : null};
  }
  if (t < 42.5) {
    // the sneak: down the steps and along the path, crouched; she reaches the bag at 41.2 and grabs it
    const s = clamp((t - 37.75) / (41.2 - 37.75)) * 11.0;
    const [x, y, z] = along([DOORWAY, [0, 0.6, 1.3], PATH_TOP, BAG_SPOT], s);
    const grab = seg(t, 41.0, 41.5);
    const armR = grab > 0 ? {E: lerpV([0.48, 0.64, 0.14], [0.42, 0.46, 0.46], grab), W: lerpV([0.34, 0.4, 0.4], [0.4, 0.02, 0.72], grab), hand: 'grip'} : 'ready';
    return {...P, pos: [x, y, z], rot: 0.05, expr: t > 41.4 ? 'hopeful' : 'worried', lean: 0.3 + grab * 0.3, armL: 'ready', armR, walk: t < 41.2 ? t * 4.5 : null, carry: t > 41.5};
  }
  if (t < 51.98) {
    // frozen in the open with the bag; one small foot shift on "you" (48.9)
    const sh = seg(t, 48.8, 49.1) * 0.12;
    return {...P, pos: add(BAG_SPOT, [0, 0, -sh]), rot: 0.2, expr: t > 44.9 ? 'terrified' : t > 43.3 ? 'scared' : 'hopeful', armL: 'hug', armR: 'down', carry: true, head: [0, t > 49.9 ? 0.5 : 0.25, 0], lean: 0.05, tremble: t > 44.9 ? 1 : 0};
  }
  if (t < 57.77) {
    // the run back: path, steps, and a dive through the doorway
    const s = clamp((t - 52.3) / (56.97 - 52.3)) * 11.0;
    const [x, y, z] = along([BAG_SPOT, PATH_TOP, [0, 0.6, 1.3], DOORWAY], s);
    const dive = seg(t, 56.97, 57.6);
    const p = dive > 0 ? lerpV(DOORWAY, [0, 0.6, -1.7], dive) : [x, y, z];
    return {...P, pos: p, rot: Math.PI, expr: 'panic', armL: 'down', armR: 'down', walk: t > 52.3 && t < 57.0 ? t * 10 : null, lean: 0.22 + dive * 0.5, carry: true};
  }
  if (t < 62.31) {
    // inside, back pressed to the door while hands hit the other side
    return {...P, pos: [0.1, 0.6, -1.1], rot: Math.PI, expr: t < 59.2 ? 'panic' : 'terrified', armL: 'hug', armR: 'hug', carry: true, lean: -0.08, head: [0.1, 0, 0], tremble: 0.6, breath: 1};
  }
  // she slides down the door, hugging the bag, and breathes out
  const k = seg(t, 62.31, 63.4);
  return {...P, pos: [0.1, 0.6 - k * 1.25, -1.1], rot: Math.PI, expr: t < 62.9 ? 'terrified' : 'relieved', armL: 'hug', armR: 'hug', carry: true, lean: -0.08, head: [0.15 - k * 0.1, 0, 0], breath: 1};
};

// world position of the right hand for a pose (shoulder + wrist in torso space, hips at LEG)
const handWorld = (H, wrist) => add(H.pos, rotY([wrist[0], LEG + wrist[1], wrist[2]], H.rot));

// ---------- the eight yard zombies ----------
const zombiePose = (Z, i, t, hero) => {
  let [x, , z] = Z.pos;
  let rot = Z.rot, walk = null, armL = Z.arms[0], armR = Z.arms[1], head = [0, 0, 0], expr = Z.expr;
  // the bird on the fence (16.6): every head snaps to it, a small step toward it, then back
  if (t > 16.55 && t < 19.9) {
    const k = seg(t, 16.55 + (i % 4) * 0.04, 16.8) * (1 - seg(t, 19.2, 19.9));
    rot = lerpAng(Z.rot, face(x, z, BIRD_SPOT[0], BIRD_SPOT[2]), k);
    head = [-0.1 * k, 0, 0];
    if (k > 0.3) expr = 'zombie_listen';
  }
  // the phone rings (29.76) -> at 31.04 they turn and shuffle out of the gate toward the sound
  const gate = [(i % 3 - 1) * 0.7, 0, 23];
  const target = [PHONE_LAND[0] + ((i % 4) - 1.5) * 1.8, 0, 31 + (i % 3) * 1.3];
  const out = [[x, 0, z], gate, target];
  if (t > PL_T.turn) {
    const s = Math.max(0, Math.min(t, PL_T.stop) - (PL_T.turn + 0.45 + (i % 5) * 0.08)) * 3.1;
    const [px, , pz, h] = along(out, s);
    const k = seg(t, PL_T.turn + (i % 6) * 0.06, PL_T.turn + 0.45);
    rot = lerpAng(Z.rot, h, k);
    x = px; z = pz;
    if (t < PL_T.stop && s > 0 && Math.hypot(px - target[0], pz - target[2]) > 0.2) walk = t * 3.6 + i;
    armL = 'reach'; armR = i % 2 ? 'dangle' : 'reach';
    expr = t < PL_T.stop ? 'zombie_listen' : 'zombie_shut';
  }
  // silence (43.3): frozen. "Every zombie turns around" (49.97): they turn toward her, one after another
  if (t > PL_T.back) {
    rot = lerpAng(rot, face(x, z, hero.pos[0], hero.pos[2]), seg(t, PL_T.back + (i % 8) * 0.15, PL_T.back + 0.45 + (i % 8) * 0.15));
    expr = 'zombie_hungry';
  }
  // "And they run" (51.98): back through the gate after her; the first one reaches the door just as it slams
  if (t > PL_T.run) {
    const speed = i === 0 ? 4.6 : 3.4 + (i % 3) * 0.25;
    const stopAt = [((i % 4) - 1.5) * 1.3, 0, 1.6 + Math.floor(i / 4) * 1.4];
    const back = [[x, 0, z], [gate[0], 0, 22.6], stopAt];
    const s = (t - PL_T.run - (i % 4) * 0.1) * speed;
    const [px, , pz, h] = along(back, Math.max(0, s));
    const tot = Math.hypot(gate[0] - x, 22.6 - z) + Math.hypot(stopAt[0] - gate[0], stopAt[2] - 22.6);
    x = px; z = pz;
    rot = s > 0.2 ? h : rot;
    walk = s < tot ? t * 9 + i : null;
    armL = 'reach'; armR = 'reach';
  }
  return {pos: [x, 0, z], rot, walk, armL, armR, head, expr};
};

// ---------- props ----------
const PHONE_TEX = {};
const phoneTex = (label) =>
  PHONE_TEX[label] ||
  (PHONE_TEX[label] = canvasTex(128, 256, (c, w, h) => {
    const ring = label === 'RING';
    c.fillStyle = ring ? '#1F6B3A' : '#0E1A2A';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#F2F2F2';
    c.textAlign = 'center';
    if (ring) {
      c.font = 'bold 30px Arial';
      c.fillText('ALARM', w / 2, h / 2 - 34);
      c.beginPath();                     // a simple bell
      c.arc(w / 2, h / 2 + 26, 26, Math.PI, 0);
      c.lineTo(w / 2 + 32, h / 2 + 44);
      c.lineTo(w / 2 - 32, h / 2 + 44);
      c.closePath();
      c.fill();
      c.beginPath();
      c.arc(w / 2, h / 2 + 52, 7, 0, Math.PI * 2);
      c.fill();
    } else {
      c.font = '20px Arial';
      c.fillText('TIMER', w / 2, h / 2 - 50);
      c.font = 'bold 52px Arial';
      c.fillText(label, w / 2, h / 2 + 10);
    }
  }));
// what the screen shows at time t: 0:00 -> set to 0:10 on "ten seconds", counts down from the throw, rings at 0
const phoneLabel = (t) => {
  if (t < 23.43) return '0:00';
  if (t < 24.9) return '0:10';
  if (t < 29.76) {
    const n = Math.max(0, Math.ceil(10 * (1 - (t - 24.9) / (29.76 - 24.9))));
    return n >= 10 ? '0:10' : '0:0' + n;
  }
  return 'RING';
};
const Phone = ({position, rotation = [0, 0, 0], lit = true, scale = 1, label = '0:10'}) => {
  const g = useMemo(() => ({body: new THREE.BoxGeometry(0.42, 0.8, 0.07), screen: new THREE.PlaneGeometry(0.36, 0.7)}), []);
  const tex = phoneTex(label);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <Part geo={g.body} color="#1A1A1E" line={0.012} />
      <mesh geometry={g.screen} position={[0, 0, 0.037]}>
        <meshBasicMaterial map={tex} color={lit ? '#ffffff' : '#222222'} toneMapped={false} />
      </mesh>
    </group>
  );
};
// sound rings around the ringing phone (sound you can see)
const Rings = ({position, t}) => {
  const geo = useMemo(() => new THREE.TorusGeometry(1, 0.05, 6, 40), []);
  return (
    <group position={position}>
      {[0, 1, 2].map((k) => {
        const ph = ((t * 1.1 + k / 3) % 1);
        return (
          <mesh key={k} geometry={geo} scale={0.3 + ph * 3.2}>
            <meshBasicMaterial color="#FFF2C2" transparent opacity={(1 - ph) * 0.8} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};
const Bird = ({t}) => {
  const g = useMemo(() => ({body: new THREE.SphereGeometry(0.22, 12, 10), wing: new THREE.PlaneGeometry(0.5, 0.22), beak: new THREE.ConeGeometry(0.06, 0.16, 6)}), []);
  if (t < 15.9 || t > 18.6) return null;
  const land = seg(t, 15.9, 16.55), leave = seg(t, 17.4, 18.6);
  const p = [lerp(-14, BIRD_SPOT[0], land) + leave * 6, lerp(9, BIRD_SPOT[1], land) + leave * 9, BIRD_SPOT[2] - leave * 2];
  const flap = t < 16.55 || t > 17.4 || (t > 16.6 && t < 17.0) ? Math.sin(t * 40) * 0.9 : 0.1;
  return (
    <group position={p} rotation={[0, 1.2, 0]}>
      <Part geo={g.body} color="#1C1C22" line={0.01} scale={[1, 0.9, 1.4]} />
      <Part geo={g.body} color="#1C1C22" line={0.01} position={[0, 0.2, 0.25]} scale={0.6} />
      <Part geo={g.beak} color="#E0A030" line={0} position={[0, 0.2, 0.45]} rotation={[Math.PI / 2, 0, 0]} />
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.15, 0.08, 0]} rotation={[0, 0, s * flap]}>
          <mesh geometry={g.wing} position={[s * 0.25, 0, 0]} rotation={[Math.PI / 2, 0, 0]}><meshBasicMaterial color="#1C1C22" side={THREE.DoubleSide} /></mesh>
        </group>
      ))}
    </group>
  );
};
// 20 footprints from the steps to the bag: they appear on "twenty steps", light up as she steps, count down as she runs
const Footprints = ({t, hero}) => {
  const geo = useMemo(() => new THREE.CircleGeometry(0.22, 16), []);
  const show = (t > 9.3 && t < 12.6) || (t > 37.75 && t < 42.6) || (t > 52.0 && t < 57.0);
  if (!show) return null;
  const prints = Array.from({length: 20}, (_, i) => {
    const k = i / 19;
    return {p: [lerp(0.2, 1.0, k) + (i % 2 ? 0.28 : -0.28), 0.03, lerp(3.0, 11.0, k)], i};
  });
  return (
    <group>
      {prints.map(({p, i}) => {
        let vis = 1, lit = false;
        if (t < 12.6) vis = clamp((t - 9.3 - i * 0.11) / 0.15);
        else if (t < 42.6) lit = hero.pos[2] >= p[2] - 0.4;
        else lit = hero.pos[2] <= p[2] + 0.4 ? false : true;
        if (vis <= 0) return null;
        return (
          <mesh key={i} geometry={geo} position={p} rotation={[-Math.PI / 2, 0, 0]} scale={[0.8, 1.35, 1]}>
            <meshBasicMaterial color={lit ? '#FFE07A' : '#2A2A20'} transparent opacity={(lit ? 0.95 : 0.55) * vis} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

// ---------- the 23 shots: [start, cameraFn(t, world) -> {pos, look, fov}] ----------
const K = (a, b, t, t0, t1) => lerpV(a, b, seg(t, t0, t1));
const SHOTS = [
  [0.0, (t) => ({pos: K([0, 58, 62], [0, 38, 44], t, 0, 2.6), look: K([0, 0, 8], [0, 2, 5], t, 0, 2.6), fov: 52})],
  [2.6, (t) => ({pos: K([6.6, 4.7, 4.6], [6.2, 4.5, 3.6], t, 2.6, 4.28), look: [5.2, 4.1, -1.5], fov: 34})],
  [4.28, (t) => ({pos: K([4.55, 5.25, -3.2], [4.6, 5.15, -3.0], t, 4.28, 6.38), look: K([2.6, 1.4, 10], [1.6, 0.6, 12], t, 4.28, 6.38), fov: 42})],
  [6.38, (t, w) => ({pos: [w.hero.pos[0] + 6.5, 2.4, Math.max(w.hero.pos[2] + 1.0, 7.5)], look: [w.hero.pos[0], 2.2, Math.max(w.hero.pos[2] - 0.5, 0.5)], fov: 46})],
  [9.18, (t) => ({pos: K([0.5, 1.7, 1.5], [0.7, 1.5, 3.4], t, 9.18, 12.44), look: [1.4, 0.4, 12], fov: 50})],
  [12.44, (t) => ({pos: K([-1.6, 3.8, 12.6], [-2.4, 3.7, 11.6], t, 12.44, 16.37), look: [-4.5, 3.5, 9.0], fov: 34})],
  [16.37, () => ({pos: [-1.5, 4.2, 28.5], look: [-6, 2.4, 20], fov: 42})],
  [19.14, (t) => ({pos: K([6.4, 4.5, 3.6], [5.9, 4.4, 2.1], t, 19.14, 21.27), look: [5.2, 4.1, -2], fov: 32})],
  [21.27, (t, w) => { const h = w.phonePos; return {pos: K([h[0] + 0.7, h[1] + 0.45, h[2] + 1.6], [h[0] + 0.55, h[1] + 0.35, h[2] + 1.2], t, 21.27, 24.76), look: h, fov: 28}; }],
  [24.76, (t, w) => ({pos: K([6.4, 2.0, 9.5], [6.6, 1.6, 10.5], t, 24.76, 27.28), look: t < 25.6 ? [5.3, 4.0, -0.5] : lerpV([5.3, 4.0, -0.5], [w.phonePos[0], w.phonePos[1], Math.min(w.phonePos[2], 6)], seg(t, 25.6, 26.3)), fov: 42})],
  [26.7, (t) => ({pos: K([5.2, 5.2, 29.0], [4.4, 4.6, 30.6], t, 26.7, 31.04), look: PHONE_LAND, fov: 34})],
  [31.04, (t) => ({pos: K([-4, 38, -11], [-3, 41, -8], t, 31.04, 34.62), look: [0, 0, 24], fov: 48})],
  [34.62, () => ({pos: [12, 6.5, 19], look: [0, 1, 9], fov: 48})],
  [36.34, () => ({pos: [1.8, 3.1, 7.0], look: [0, 2.9, -0.4], fov: 40})],
  [37.75, (t, w) => { const p = w.hero.pos; return {pos: [p[0] + 4.4, p[1] + 2.6, p[2] + 1.0], look: [p[0], p[1] + 2.2, p[2] + 0.6], fov: 48}; }],
  [42.5, () => ({pos: [4.2, 4.4, 33.2], look: PHONE_LAND, fov: 26})],
  [44.99, () => ({pos: [2.2, 8.5, 3.0], look: [2.0, 1.0, 24], fov: 52})],
  [47.09, (t, w) => { const p = w.hero.pos; return {pos: K([p[0] + 1.5, 3.7, p[2] + 3.6], [p[0] + 1.2, 3.7, p[2] + 3.1], t, 47.09, 49.97), look: [p[0], 2.75, p[2]], fov: 32}; }],
  [49.97, () => ({pos: [6.5, 4.3, 39], look: [1, 2, 13], fov: 40})],
  [51.98, () => ({pos: [10, 2.6, 25], look: [2, 2, 31], fov: 50})],
  [52.89, (t, w) => { const p = w.hero.pos; return {pos: [p[0] + 2.0, p[1] + 2.6, p[2] - 5.0], look: [p[0], p[1] + 2.2, p[2]], fov: 46}; }],
  [53.97, (t, w) => { const p = w.hero.pos; return {pos: [p[0] + 0.9, p[1] + 2.9, p[2] - 4.6], look: [p[0], p[1] + 2.2, p[2] + 2], fov: 50}; }],
  [55.4, (t, w) => ({pos: K([9.5, 3.6, 9.5], [8.8, 3.4, 8.2], t, 55.4, 56.97), look: [w.hero.pos[0], 2.6, w.hero.pos[2]], fov: 46})],
  [56.97, () => ({pos: [4.6, 3.6, -3.2], look: [0, 2.7, 0.2], fov: 62})],
  [59.2, () => ({pos: [4.6, 3.4, -3.2], look: [0, 2.9, -0.4], fov: 54})],
  [62.31, (t, w) => { const y = w.hero.pos[1] + 3.5; return {pos: K([1.1, y + 0.2, -3.3], [1.7, y + 0.4, -3.35], t, 62.31, 64.4), look: [0.1, y - 0.1, -1.1], fov: 40}; }],
];
const shotAt = (t) => { let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1][0]) i++; return i; };

const Cam = ({c, shake}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    const p = add(c.pos, shake);
    camera.position.set(...p);
    camera.fov = c.fov;
    camera.near = 0.08;
    camera.far = 900;
    camera.lookAt(...c.look);
    camera.updateProjectionMatrix();
  }, [c.pos.join(), c.look.join(), c.fov, shake.join()]);
  return null;
};
const DrawGate = () => {
  const [h] = useState(() => delayRender('3D first draw'));
  const n = useRef(0);
  useFrame(() => {
    n.current += 1;
    if (n.current === 4) continueRender(h);
  });
  return null;
};

// ---------- the world at time t ----------
const World = ({t, telugu = false}) => {
  const base = heroPose(t);
  const hero = telugu ? escapePose(t, base) : base;
  const door = t < 36.34 ? 0 : t < 37.2 ? seg(t, 36.34, 37.2) * 1.3 : t < 57.77 ? 1.3 : (1 - seg(t, 57.77, 58.37)) * 1.3;
  const thuds = [59.3, 59.9, 60.5, 61.2];
  const shake = (t > 58.37 && t < 58.7 ? 1 - seg(t, 58.37, 58.7) : 0) + thuds.reduce((a, s) => a + (t > s && t < s + 0.25 ? 1 - (t - s) / 0.25 : 0), 0);
  // the phone: in her hand, then the throw arc, then lying in the hedge
  const W = typeof hero.armR === 'object' ? hero.armR.W : [0.46, 0.18, 0.08];
  const inHand = handWorld(hero, W);
  let phonePos = add(inHand, rotY([0, 0.42, 0.06], hero.rot)), phoneRot = [0.15, hero.rot, 0];
  if (t >= 25.6) {
    const k = clamp((t - 25.6) / (27.84 - 25.6));
    phonePos = [lerp(inHand[0], PHONE_LAND[0], k), lerp(inHand[1], PHONE_LAND[1], k) + Math.sin(Math.PI * k) * 12, lerp(inHand[2], PHONE_LAND[2], k)];
    phoneRot = [t * 9, t * 4, 0];
  }
  if (t >= 27.84) { phonePos = PHONE_LAND; phoneRot = [-1.45, 0, 0.25]; }
  if (telugu && t >= 21.27 && t < 27.84) {
    if (t < 25.6) phonePos = add(inHand,[0,.29,.04]);
    else {
      const k=clamp((t-25.6)/(27.84-25.6));
      const origin=add(WINDOW_SPOT,[.96,LEG+1.33+.29,.97+.04]);
      phonePos=lerpV(origin,PHONE_LAND,k);
      phonePos[1]+=12*Math.sin(Math.PI*k);
      phoneRot=escapePhoneRotation(t);
    }
  }
  const ringing = t > 29.76 && t < 43.3;
  // the bag: on the grass until she grabs it, then in her right hand (and in the flashback)
  const carryPos = add(handWorld(hero, [0.46, 0.18 - 0.85, 0.08]), [0, 0, 0]);
  const bagOnGround = !hero.carry && !(t >= 6.38 && t < 9.18 && t < 7.3);
  const flashDrop = t >= 7.3 && t < 9.18;
  const zombies = YARD_ZOMBIES.map((Z, i) => zombiePose(Z, i, t, hero));
  const flash = t >= 6.38 && t < 9.18;
  return {hero, door: telugu ? escapeDoor(t,door) : door, shake, phonePos, phoneRot, ringing, carryPos, bagOnGround, flashDrop, zombies, flash};
};

export const ShortPL = ({withAudio = true, withCaptions = true, tAt = null, telugu = false}) => {   // Telugu: withAudio false, withCaptions false, telugu true
  const f = useCurrentFrame();
  const t = tAt !== null ? tAt : storyTime(telugu ? warpTime(f / FPS, PL_TE_WARP.knots) : f / FPS);
  const w = World({t,telugu});
  const si = shotAt(t);
  const originalCamera = SHOTS[si][1](t,w);
  const cam = telugu ? escapeCamera(t,w,originalCamera) : originalCamera;
  const sh = w.shake * 0.12;
  const shake = [Math.sin(t * 90) * sh, Math.sin(t * 77 + 1) * sh, 0];
  const H = w.hero;
  const handBag = telugu && H.carry && t>=41.50;
  const handPhone = telugu && H.phone;
  const held = handPhone || handBag ? <group position={H.armR.W}>
    {handPhone ? <Phone position={[0,.29,.04]} rotation={[.12,0,0]} label={phoneLabel(t)} /> :
      <group rotation={[H.bagPitch ?? -H.lean,H.bagYaw ?? 0,0]}><MedBag position={[0,-.81,0]} rotation={[0,0,0]} /></group>}
  </group> : null;
  const inFlashback = w.flash;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ThreeCanvas width={1080} height={1920} shadows gl={{antialias: true, preserveDrawingBuffer: true}} dpr={1}>
        <DrawGate />
        <Cam c={cam} shake={shake} />
        <YardSet house={{door: w.door, shake: w.shake, lookoutOpen: true}} crowdT={t}>
          {/* the bag: lying in the yard / carried */}
          {(w.bagOnGround || w.flashDrop) && !H.carry && <MedBag position={BAG_GROUND} />}
          {H.carry && !handBag && H.visible && <MedBag position={w.carryPos} rotation={[0, H.rot, 0]} />}
          {/* the hero */}
          {H.visible && (
            <PanicToon look={H.look} expr={H.expr} motion={H.motion} held={held} armL={H.armL} armR={H.armR}
              position={add(H.pos, [(H.shiver ? Math.sin(t * 38) * 0.025 : 0) + (H.tremble ? Math.sin(t * 52) * 0.02 * H.tremble : 0), 0, 0])}
              rotation={[0, H.rot, 0]}
              headTurn={[H.head[0] + (H.breath ? Math.sin(t * 5.5) * 0.05 : 0), H.head[1], H.head[2] + (H.shiver ? Math.sin(t * 31) * 0.04 : 0) + (H.tremble ? Math.sin(t * 47) * 0.03 * H.tremble : 0)]}
              lean={H.lean + (H.breath ? Math.sin(t * 5.5) * 0.03 : 0)} walk={H.walk} t={f} />
          )}
          {/* the yard zombies (not in last night's flashback) */}
          {!inFlashback && YARD_ZOMBIES.map((Z, i) => {
            const P = w.zombies[i];
            return <PanicToon key={i} look={PL_LOOKS[Z.look]} expr={P.expr} armL={P.armL} armR={P.armR} position={P.pos} rotation={[0, P.rot, 0]} scale={Z.scale || 1} headTurn={P.head} walk={P.walk} drag={Z.drag || 0} t={f + i * 13} />;
          })}
          {/* the phone and its sound rings */}
          {((H.phone && !handPhone) || t >= 25.6) && <Phone position={w.phonePos} rotation={w.phoneRot} lit={t < 43.3} scale={telugu ? 1+.7*seg(t,25.6,26.5) : t < 25.6 ? 1 : 1.7} label={phoneLabel(t)} />}
          {w.ringing && <Rings position={add(PHONE_LAND, [0, 0.4, 0])} t={t} />}
          <Bird t={t} />
          <Footprints t={t} hero={H} />
        </YardSet>
      </ThreeCanvas>
      {/* last night: a cool blue grade and a small label on the picture (no black cards in a Short) */}
      {inFlashback && (
        <>
          <AbsoluteFill style={{background: 'rgba(40,70,160,0.32)', mixBlendMode: 'multiply'}} />
          <AbsoluteFill style={{boxShadow: 'inset 0 0 260px 90px rgba(0,0,0,0.75)'}} />
          <div style={{position: 'absolute', top: 160, left: 0, right: 0, textAlign: 'center', fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 700, fontSize: 46, color: '#DDE6FF', letterSpacing: 6, WebkitTextStroke: '6px #000', paintOrder: 'stroke fill'}}>LAST NIGHT</div>
        </>
      )}
      {withAudio && <Audio src={staticFile('panic/narration.mp3')} />}
      {withCaptions && <Captions cues={CUES} fps={FPS} />}
    </AbsoluteFill>
  );
};

// check strip: frame i = the middle of shot i (render as an image sequence, no audio or captions)
export const PL_CHECK_TIMES = SHOTS.map((s, i) => (s[0] + (i + 1 < SHOTS.length ? SHOTS[i + 1][0] : PL_END)) / 2)
  .concat([3.4, 5.6, 20.6, 23.9, 24.95, 27.0, 47.6, 48.8, 53.0, 54.6, 60.4, 63.9]);
export const ShortPLCheck = () => {
  const f = useCurrentFrame();
  return <ShortPL tAt={PL_CHECK_TIMES[Math.min(f, PL_CHECK_TIMES.length - 1)]} withAudio={false} withCaptions={false} />;
};
