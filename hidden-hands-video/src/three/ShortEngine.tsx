// @ts-nocheck
// Shared engine for Hidden Hands Shorts (9:16): shots grouped by set, continuous camera runs (Hermite,
// no stop-and-whip), persistent props (keep:true), supersampling, draw gate, WebGL release, captions.
import * as THREE from 'three';
import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useFrame, useThree} from '@react-three/fiber';
import {EffectComposer, Bloom, DepthOfField, Vignette, BrightnessContrast, HueSaturation, N8AO, wrapEffect} from '@react-three/postprocessing';
import {Effect} from 'postprocessing';

// Highlight roll-off (17 Nov 2026). The composer renders without tone mapping, so any surface lit above 1.0
// clipped to pure white: lit halves of faces, paper, headrests (13-15% of the frame, references 0.4-5.7%).
// Each channel above `start` (linear) is compressed smoothly toward `top`; below it nothing changes.
class KneeEffect extends Effect {
  constructor({start = 0.5, top = 0.86} = {}) {
    super(
      'Knee',
      `uniform float start; uniform float top;
       void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
         vec3 c = inputColor.rgb;
         vec3 k = start + (top - start) * (1.0 - exp(-max(c - start, 0.0) / (top - start)));
         outputColor = vec4(mix(c, k, step(start, c)), inputColor.a);
       }`,
      {uniforms: new Map([['start', new THREE.Uniform(start)], ['top', new THREE.Uniform(top)]])}
    );
  }
}
export const Knee = wrapEffect(KneeEffect);
import {ToonCtx} from './toon3d';
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js';

// Blender bridge: when exportUrl is set, every rendered frame is also sent as a .glb (plus the camera as
// JSON) to a local receiver (blender/receiver.py). Outline hulls (ShaderMaterial) are swapped to black
// basic material for the export and named OUTLINE_<thickness> so Blender can rebuild them.
const SceneExporter = ({url, frame}) => {
  const {scene, camera} = useThree();
  const st = useRef({h: null, n: 0, busy: false});
  useEffect(() => {
    st.current = {h: delayRender('export ' + frame, {timeoutInMilliseconds: 120000}), n: 0, busy: false};
  }, [frame]);
  useFrame(() => {
    const s = st.current;
    if (s.h === null || s.busy) return;
    s.n += 1;
    if (s.n < 3) return;
    s.busy = true;
    const swaps = [];
    const black = new THREE.MeshBasicMaterial({color: '#000000'});
    scene.traverse((o) => {
      if (o.isMesh && o.material && o.material.isShaderMaterial) {
        const t = o.material.uniforms && o.material.uniforms.t ? o.material.uniforms.t.value : 0.02;
        swaps.push([o, o.material, o.name]);
        o.material = black;
        o.name = 'OUTLINE_' + t.toFixed(4);
      } else if (o.isMesh && o.material && o.material.side === THREE.BackSide) {
        // glTF cannot say "draw the back side only" (scaled ink shells, sky domes): tag it for Blender
        swaps.push([o, o.material, o.name]);
        o.name = 'BACKSIDE_' + (o.name || 'mesh');
      }
    });
    const tag = String(frame).padStart(4, '0');
    const done = () => {
      swaps.forEach(([o, m, n]) => { o.material = m; o.name = n; });
      const h = s.h;
      s.h = null;
      continueRender(h);
    };
    // lights in their own three.js units (glTF drops hemisphere/ambient lights and rescales the rest)
    const lights = [];
    scene.traverse((o) => {
      if (!o.isLight) return;
      let vis = true;
      for (let p = o; p; p = p.parent) if (!p.visible) vis = false;
      if (!vis) return;
      o.updateWorldMatrix(true, false);
      const pos = new THREE.Vector3().setFromMatrixPosition(o.matrixWorld);
      const L = {type: o.type, color: o.color.getHexString(), intensity: o.intensity, pos: pos.toArray(), distance: o.distance || 0, decay: o.decay || 0, shadow: !!o.castShadow};
      if (o.isHemisphereLight) L.ground = o.groundColor.getHexString();
      if (o.isDirectionalLight || o.isSpotLight) {
        o.target.updateWorldMatrix(true, false);
        L.target = new THREE.Vector3().setFromMatrixPosition(o.target.matrixWorld).toArray();
      }
      if (o.isSpotLight) { L.angle = o.angle; L.penumbra = o.penumbra; }
      lights.push(L);
    });
    const bg = scene.background && scene.background.isColor ? scene.background.getHexString() : null;
    const fog = scene.fog ? {color: scene.fog.color.getHexString(), near: scene.fog.near, far: scene.fog.far, density: scene.fog.density} : null;
    const cam = {frame, matrixWorld: camera.matrixWorld.elements, fov: camera.fov, aspect: camera.aspect, near: camera.near, far: camera.far, lights, bg, fog};
    new GLTFExporter().parse(
      scene,
      async (buf) => {
        try {
          await fetch(url + '?name=frame_' + tag + '.glb', {method: 'POST', headers: {'Content-Type': 'text/plain'}, body: buf});
          await fetch(url + '?name=frame_' + tag + '.json', {method: 'POST', headers: {'Content-Type': 'text/plain'}, body: JSON.stringify(cam)});
        } catch (e) {
          console.error('export failed', e);
        }
        done();
      },
      (err) => { console.error(err); done(); },
      {binary: true, onlyVisible: true, maxTextureSize: 1024}
    );
  });
  return null;
};

// ---------- 3D overlap audit (video-logic-check) ----------
// With auditUrl set, every frame measures each prop (anything under a group with userData.prop: held props and
// a shot's `extra`) against every tagged hand (sphere), head (sphere) and body (ellipsoid), and props against
// each other, then POSTs the overlaps as JSON to a local collector (audit.py). Numbers, not pictures.
const _v = new THREE.Vector3();
const _w = new THREE.Vector3();
const visibleChain = (o) => {
  for (let p = o; p; p = p.parent) if (!p.visible) return false;
  return true;
};
const propOf = (o) => {
  let name = null, root = null;
  for (let p = o; p; p = p.parent) {
    const u = p.userData || {};
    if (!name && u.name) name = u.name;
    if (u.prop) {
      root = p;
      break;
    }
  }
  return root ? {root, name: name || root.userData.name || root.userData.prop, through: root.userData.grip === 'center'} : null;
};
const samplePoints = (mesh, cap = 1500) => {
  const g = mesh.geometry;
  const pos = g.attributes.position;
  const idx = g.index;
  const tri = (idx ? idx.count : pos.count) / 3;
  const stride = Math.max(1, Math.floor(tri / cap));
  const out = [];
  const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
  for (let t = 0; t < tri; t += stride) {
    const i0 = idx ? idx.getX(t * 3) : t * 3, i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1, i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
    A.fromBufferAttribute(pos, i0).applyMatrix4(mesh.matrixWorld);
    B.fromBufferAttribute(pos, i1).applyMatrix4(mesh.matrixWorld);
    C.fromBufferAttribute(pos, i2).applyMatrix4(mesh.matrixWorld);
    // corners, edge midpoints, centre and a 3x3 interior grid: a flat note crossing a hand is caught even with no vertex inside
    out.push(A.clone(), B.clone(), C.clone());
    for (const [a, b, c] of [[0.5, 0.5, 0], [0, 0.5, 0.5], [0.5, 0, 0.5], [1 / 3, 1 / 3, 1 / 3], [0.6, 0.2, 0.2], [0.2, 0.6, 0.2], [0.2, 0.2, 0.6]])
      out.push(new THREE.Vector3().addScaledVector(A, a).addScaledVector(B, b).addScaledVector(C, c));
  }
  return out;
};
const PROFILES = {};
const bodyProfileOf = (geo) => {
  if (PROFILES[geo.uuid]) return PROFILES[geo.uuid];
  if (!geo.boundingBox) geo.computeBoundingBox();
  const bb = geo.boundingBox, pos = geo.attributes.position, N = 24;
  const y0 = bb.min.y, y1 = bb.max.y, cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2;
  const r = new Array(N).fill(0);
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i), k = Math.min(N - 1, Math.max(0, Math.floor(((y - y0) / (y1 - y0 || 1)) * N)));
    r[k] = Math.max(r[k], Math.hypot(pos.getX(i) - cx, pos.getZ(i) - cz));
  }
  return (PROFILES[geo.uuid] = {y0, y1, cx, cz, r, N});
};
// how deep a point (in body-local space) is inside the bell: 0 = on the surface, 1 = on the axis; <0 = outside
const insideBell = (P, l) => {
  if (l.y < P.y0 || l.y > P.y1) return -1;
  const k = Math.min(P.N - 1, Math.floor(((l.y - P.y0) / (P.y1 - P.y0)) * P.N));
  const R = P.r[k] || 1e-6;
  return 1 - Math.hypot(l.x - P.cx, l.z - P.cz) / R;
};
const solidOf = (o) => {
  for (let p = o; p; p = p.parent) if (p.userData && p.userData.solid) return p.userData.solid;
  return null;
};
const auditScene = (scene) => {
  scene.updateMatrixWorld(true);
  const hands = [], heads = [], bodies = [], props = [], solids = [];
  scene.traverse((o) => {
    if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return;
    if (o.material && (o.material.isShaderMaterial || o.material.side === THREE.BackSide)) return; // outline hulls
    if (!visibleChain(o)) return;
    const tag = o.userData && o.userData.part ? o.userData : o.parent && o.parent.userData && o.parent.userData.part ? o.parent.userData : null;
    if (tag) {
      o.getWorldPosition(_v);
      o.getWorldScale(_w);
      const sc = Math.abs(_w.x);
      if (tag.part === 'hand') hands.push({c: _v.clone(), r: tag.r * sc, who: tag.who || null});
      else if (tag.part === 'head') heads.push({c: _v.clone(), r: tag.r * sc, who: tag.who || null});
      else if (tag.part === 'body') {
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        const bb = o.geometry.boundingBox;
        bodies.push({inv: o.matrixWorld.clone().invert(), c: bb.getCenter(new THREE.Vector3()), h: bb.getSize(new THREE.Vector3()).multiplyScalar(0.5 * 0.92), prof: bodyProfileOf(o.geometry), who: tag.who || null, seated: !!tag.seated});
      }
      return;
    }
    const pr = propOf(o);
    if (pr) props.push({mesh: o, root: pr.root, name: pr.name, through: pr.through});
    else {
      const sd = solidOf(o);
      if (sd) solids.push({mesh: o, name: sd});
    }
  });
  const hits = {};
  const add = (k, depth, extra) => {
    if (!hits[k] || hits[k].depth < depth) hits[k] = {depth: +depth.toFixed(3), ...extra};
  };
  const pts = props.map((p) => samplePoints(p.mesh));
  props.forEach((p, i) => {
    for (const q of pts[i]) {
      for (const h of heads) {
        const d = h.r - q.distanceTo(h.c);
        if (d > 0.03) add(`head|${p.name}|${h.who}`, d, {kind: 'prop inside head', prop: p.name, who: h.who});
      }
      for (const h of hands) {
        if (p.through) break; // a handle through the fist is the intended grip
        const d = h.r - q.distanceTo(h.c);
        if (d > h.r * 0.35) add(`hand|${p.name}|${h.who}`, d / h.r, {kind: 'prop through hand (depth as share of hand radius)', prop: p.name, who: h.who});
      }
      for (const b of bodies) {
        const d = insideBell(b.prof, q.clone().applyMatrix4(b.inv));
        if (d > 0.12) add(`body|${p.name}|${b.who}`, d, {kind: 'prop inside body (share of body radius)', prop: p.name, who: b.who});
      }
    }
  });
  // standing / walking people against set solids (seats): a body passing into a seat. Seated people are skipped.
  const standing = bodies.filter((b) => !b.seated);
  if (standing.length) {
    for (const so of solids) {
      if (!so.mesh.geometry.boundingSphere) so.mesh.geometry.computeBoundingSphere();
      const bs = so.mesh.geometry.boundingSphere;
      const wc = bs.center.clone().applyMatrix4(so.mesh.matrixWorld);
      const near = standing.filter((b) => {
        const l = wc.clone().applyMatrix4(b.inv).sub(b.c);
        return l.length() < Math.max(b.h.x, b.h.y, b.h.z) * 3 + bs.radius * 4;
      });
      if (!near.length) continue;
      for (const q of samplePoints(so.mesh, 400)) {
        for (const b of near) {
          const d = insideBell(b.prof, q.clone().applyMatrix4(b.inv));
          if (d > 0.04) add(`solid|${so.name}|${b.who}`, d, {kind: 'body inside set (share of body radius)', prop: so.name, who: b.who});
        }
      }
    }
  }
  // hands against set solids (a hand through a seat back): the hand sphere's centre inside a solid's box, shrunk 10%
  if (hands.length && solids.length) {
    for (const so of solids) {
      if (!so.mesh.geometry.boundingBox) so.mesh.geometry.computeBoundingBox();
      if (!so.mesh.geometry.boundingSphere) so.mesh.geometry.computeBoundingSphere();
      _w.setFromMatrixScale(so.mesh.matrixWorld);
      const wc = so.mesh.geometry.boundingSphere.center.clone().applyMatrix4(so.mesh.matrixWorld);
      const wr = so.mesh.geometry.boundingSphere.radius * Math.max(_w.x, _w.y, _w.z);
      const bb = so.mesh.geometry.boundingBox, c = bb.getCenter(new THREE.Vector3()), h = bb.getSize(new THREE.Vector3()).multiplyScalar(0.45);
      let inv = null;
      for (const hd of hands) {
        if (hd.c.distanceTo(wc) > wr + hd.r) continue;
        if (!inv) inv = so.mesh.matrixWorld.clone().invert();
        const l = hd.c.clone().applyMatrix4(inv).sub(c);
        const m = Math.max(Math.abs(l.x) / (h.x || 1e-6), Math.abs(l.y) / (h.y || 1e-6), Math.abs(l.z) / (h.z || 1e-6));
        if (m < 1) add(`handset|${so.name}|${hd.who}`, 1 - m, {kind: 'hand inside set', prop: so.name, who: hd.who});
      }
    }
  }
  // props against set solids (a notepad inside a seat back): prop points inside a solid part's own box, shrunk 10%
  if (props.length && solids.length) {
    const sinfo = solids.map((so) => {
      if (!so.mesh.geometry.boundingSphere) so.mesh.geometry.computeBoundingSphere();
      if (!so.mesh.geometry.boundingBox) so.mesh.geometry.computeBoundingBox();
      const bs = so.mesh.geometry.boundingSphere;
      _w.setFromMatrixScale(so.mesh.matrixWorld);
      return {so, c: bs.center.clone().applyMatrix4(so.mesh.matrixWorld), r: bs.radius * Math.max(_w.x, _w.y, _w.z), inv: null};
    });
    props.forEach((p, i) => {
      for (const si of sinfo) {
        let close = false;
        for (const q of pts[i]) if (q.distanceTo(si.c) < si.r) { close = true; break; }
        if (!close) continue;
        if (!si.inv) si.inv = si.so.mesh.matrixWorld.clone().invert();
        const bb = si.so.mesh.geometry.boundingBox, c = bb.getCenter(new THREE.Vector3()), h = bb.getSize(new THREE.Vector3()).multiplyScalar(0.45);
        let worst = 0;
        for (const q of pts[i]) {
          const l = q.clone().applyMatrix4(si.inv).sub(c);
          const m = Math.max(Math.abs(l.x) / (h.x || 1e-6), Math.abs(l.y) / (h.y || 1e-6), Math.abs(l.z) / (h.z || 1e-6));
          if (m < 1) worst = Math.max(worst, 1 - m);
        }
        if (worst > 0.05) add(`propset|${p.name}|${si.so.name}`, worst, {kind: 'prop inside set', prop: p.name, other: si.so.name});
      }
    });
  }
  // props against props (different prop objects only): sample points of A inside B's own box, shrunk 8%
  for (let i = 0; i < props.length; i++) {
    const A = props[i];
    if (!A.mesh.geometry.boundingSphere) A.mesh.geometry.computeBoundingSphere();
    for (let j = 0; j < props.length; j++) {
      const B = props[j];
      if (i === j || A.root === B.root) continue;
      if (!B.mesh.geometry.boundingBox) B.mesh.geometry.computeBoundingBox();
      const bb = B.mesh.geometry.boundingBox;
      const size = bb.getSize(new THREE.Vector3());
      if (Math.max(size.x, size.y, size.z) > 6) continue; // skip big set pieces (jets, terrain)
      const inv = B.mesh.matrixWorld.clone().invert();
      const c = bb.getCenter(new THREE.Vector3());
      const h = size.multiplyScalar(0.46);
      let worst = 0;
      for (const q of pts[i]) {
        const l = q.clone().applyMatrix4(inv).sub(c);
        const m = Math.max(Math.abs(l.x) / (h.x || 1e-6), Math.abs(l.y) / (h.y || 1e-6), Math.abs(l.z) / (h.z || 1e-6));
        if (m < 1) worst = Math.max(worst, 1 - m);
      }
      if (worst > 0.05) add(`prop|${A.name}|${B.name}`, worst, {kind: 'prop inside prop', prop: A.name, other: B.name});
    }
  }
  return Object.values(hits);
};
const AuditReporter = ({url, frame}) => {
  const {scene} = useThree();
  const st = useRef({h: null, n: 0, busy: false});
  useEffect(() => {
    st.current = {h: delayRender('audit ' + frame, {timeoutInMilliseconds: 120000}), n: 0, busy: false};
  }, [frame]);
  useFrame(() => {
    const s = st.current;
    if (s.h === null || s.busy) return;
    s.n += 1;
    if (s.n < 3) return;
    s.busy = true;
    let v = [];
    try {
      v = auditScene(scene);
    } catch (e) {
      v = [{kind: 'audit error', prop: String(e)}];
    }
    fetch(url, {method: 'POST', headers: {'Content-Type': 'text/plain'}, body: JSON.stringify({frame, v})})
      .catch(() => {})
      .finally(() => {
        const h = s.h;
        s.h = null;
        continueRender(h);
      });
  });
  return null;
};

const SS = 1.5;
const W = 1080;
const H = 1920;
const sm = (x) => x * x * (3 - 2 * x);
const c01 = (x) => Math.max(0, Math.min(1, x));
const GLRelease = () => {
  const gl = useThree((st) => st.gl);
  useEffect(
    () => () => {
      setTimeout(() => {
        try {
          gl.dispose();
          gl.forceContextLoss();
        } catch (e) {}
      }, 0);
    },
    [gl]
  );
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
// camera keys: [u (0..1 of the shot), position, target, fov]; smooth, continuous
const camPose = (keys, u) => {
  let i = 0;
  while (i < keys.length - 2 && u > keys[i + 1][0]) i++;
  const a = keys[i];
  const b = keys[Math.min(i + 1, keys.length - 1)];
  const k = b[0] === a[0] ? 0 : sm(c01((u - a[0]) / (b[0] - a[0])));
  const L = (p, q) => p.map((x, j) => x + (q[j] - x) * k);
  return {pos: L(a[1], b[1]), tgt: L(a[2], b[2]), fov: a[3] + (b[3] - a[3]) * k};
};
const mixPose = (A, B, w) => ({
  pos: A.pos.map((x, j) => x + (B.pos[j] - x) * w),
  tgt: A.tgt.map((x, j) => x + (B.tgt[j] - x) * w),
  fov: A.fov + (B.fov - A.fov) * w,
});
const CamPose = ({pose, near = 0.3, far = 500}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    camera.position.set(...pose.pos);
    camera.fov = pose.fov;
    // near 0.3 / far 500: about 3x more depth precision than 0.1 / 800, so close surfaces stop z-fighting
    camera.near = near;
    // far 500 is fine for rooms; open landscapes need more or distant trees pop in as the camera moves (Ep 6)
    camera.far = far;
    camera.lookAt(...pose.tgt);
    camera.updateProjectionMatrix();
  });
  return null;
};
// lit: the USER-APPROVED lit-world post (skill hidden-hands-asset-design section 0)
const Post = ({focus, range = 8, bokeh = 2.5, bloom = 0.5, bright = 0, sat = 0.2, lit = false}) =>
  lit ? (
    <EffectComposer multisampling={0}>
      <N8AO aoRadius={1.1} intensity={3} distanceFalloff={0.6} halfRes quality="high" color="#2A1C18" />
      {focus ? <DepthOfField worldFocusDistance={focus} worldFocusRange={range} bokehScale={bokeh} /> : <></>}
      <Bloom intensity={bloom} luminanceThreshold={0.9} luminanceSmoothing={0.15} mipmapBlur />
      <HueSaturation saturation={sat} />
      <BrightnessContrast brightness={bright} contrast={0} />
      <Knee />
      <Vignette offset={0.3} darkness={0.45} />
    </EffectComposer>
  ) : (
  <EffectComposer multisampling={4}>
    {focus ? <DepthOfField worldFocusDistance={focus} worldFocusRange={range} bokehScale={bokeh} /> : <></>}
    <Bloom intensity={bloom} luminanceThreshold={0.72} luminanceSmoothing={0.2} mipmapBlur />
    <HueSaturation saturation={sat} />
    <BrightnessContrast brightness={bright} contrast={0.04} />
    <Vignette offset={0.32} darkness={0.4} />
  </EffectComposer>
);

const sub = (a, b) => a.map((x, i) => x - b[i]);
const len3 = (a) => Math.hypot(a[0], a[1], a[2]);
const bigChange = (A, B) => {
  const da = sub(A.tgt, A.pos), db = sub(B.tgt, B.pos);
  const cos = (da[0] * db[0] + da[1] * db[1] + da[2] * db[2]) / (len3(da) * len3(db) + 1e-9);
  const ang = (Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI;
  return ang > 22 || len3(sub(A.pos, B.pos)) > 0.45 * len3(da) || Math.abs(A.fov - B.fov) > 10;
};
const buildRuns = (CFG, ids, starts, len) => {
  const ends = ids.map((_, j) => (j + 1 < ids.length ? starts[j + 1] : len));
  const runs = [];
  let cur = null;
  ids.forEach((k, j) => {
    const keys = CFG[k].cam.map(([u, pos, tgt, fov, cut]) => ({t: starts[j] + u * (ends[j] - starts[j]), pos, tgt, fov, cut: !!cut}));
    const startsNew = !cur || bigChange(camPose(CFG[ids[j - 1]].cam, 1), camPose(CFG[k].cam, 0));
    if (startsNew) {
      cur = {from: starts[j], shots: [j], pts: keys};
      runs.push(cur);
    } else {
      const last = cur.pts.pop();
      const first = keys[0];
      cur.pts.push({t: first.t, pos: last.pos.map((x, i) => (x + first.pos[i]) / 2), tgt: last.tgt.map((x, i) => (x + first.tgt[i]) / 2), fov: (last.fov + first.fov) / 2}, ...keys.slice(1));
      cur.shots.push(j);
    }
  });
  runs.forEach((r, i) => (r.to = i + 1 < runs.length ? runs[i + 1].from : len));
  return runs;
};
const hermite = (pts, t) => {
  if (pts.length === 1) return pts[0];
  let i = 0;
  while (i < pts.length - 2 && t > pts[i + 1].t) i++;
  const A = pts[i], B = pts[i + 1];
  // a cut key: hold the previous pose until the cut, then jump (tangents never reach across a cut)
  if (B.cut && t < B.t) return {pos: A.pos, tgt: A.tgt, fov: A.fov};
  const h = Math.max(1e-6, B.t - A.t);
  const s = Math.max(0, Math.min(1, (t - A.t) / h));
  const tan = (k, key) => {
    const P = pts[k].cut ? pts[k] : pts[Math.max(0, k - 1)];
    const N = k + 1 < pts.length && pts[k + 1].cut ? pts[k] : pts[Math.min(pts.length - 1, k + 1)];
    const dt = Math.max(1e-6, N.t - P.t);
    return key === 'fov' ? (N.fov - P.fov) / dt : N[key].map((x, c) => (x - P[key][c]) / dt);
  };
  const h00 = 2 * s ** 3 - 3 * s ** 2 + 1, h10 = s ** 3 - 2 * s ** 2 + s, h01 = -2 * s ** 3 + 3 * s ** 2, h11 = s ** 3 - s ** 2;
  const mix = (key) => {
    const ma = tan(i, key), mb = tan(i + 1, key);
    return A[key].map((x, c) => h00 * x + h10 * h * ma[c] + h01 * B[key][c] + h11 * h * mb[c]);
  };
  const fa = tan(i, 'fov'), fb = tan(i + 1, 'fov');
  return {pos: mix('pos'), tgt: mix('tgt'), fov: h00 * A.fov + h10 * h * fa + h01 * B.fov + h11 * h * fb};
};

const Group = ({CFG, ids, starts, len, exportUrl, auditUrl = null, base = 0, overlayOnly = false, w = W, h = H}) => {
  const f = useCurrentFrame();
  const runs = React.useMemo(() => buildRuns(CFG, ids, starts, len), [ids.join(','), len]);
  let j = 0;
  while (j < ids.length - 1 && f >= starts[j + 1]) j++;
  const k = ids[j];
  const s0 = starts[j];
  const dur = (j + 1 < ids.length ? starts[j + 1] : len) - s0;
  const lf = f - s0;
  const u = c01(lf / Math.max(1, dur - 1));
  const C = CFG[k];
  const run = runs.find((r) => f >= r.from && f < r.to) || runs[runs.length - 1];
  const pose = hermite(run.pts, f);
  const props = C.p ? C.p(u, lf) : {};
  // keep:true extras of the other shots in this run stay in the world (clamped to their own time)
  const kept = run.shots
    .filter((jj) => jj !== j && CFG[ids[jj]].keep)
    .map((jj) => {
      const sj = starts[jj];
      const dj = (jj + 1 < ids.length ? starts[jj + 1] : len) - sj;
      const lj = Math.max(0, Math.min(dj - 1, f - sj));
      return <group key={jj}>{CFG[ids[jj]].p(c01(lj / Math.max(1, dj - 1)), lj).extra}</group>;
    });
  const extra = (
    <group userData={{prop: 'extra'}}>
      {props.extra}
      {kept}
    </group>
  );
  const post = typeof C.post === 'function' ? C.post(u) : C.post || {};
  const S = C.S;
  if (overlayOnly) return <AbsoluteFill>{C.over && C.over(u)}</AbsoluteFill>;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ThreeCanvas width={w} height={h} shadows gl={{antialias: true, preserveDrawingBuffer: true}} dpr={(C.ss || SS) * (typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1)}>
        <GLRelease />
        <DrawGate />
        <CamPose pose={pose} near={C.near || 0.3} far={C.far || 500} />
        <ToonCtx.Provider value={true}>
          <S f={f} dur={dur} {...props} extra={extra} />
        </ToonCtx.Provider>
        <Post {...post} />
        {exportUrl && <SceneExporter url={exportUrl} frame={base + f} />}
        {auditUrl && <AuditReporter url={auditUrl} frame={base + f} />}
      </ThreeCanvas>
      {C.over && C.over(u)}
    </AbsoluteFill>
  );
};

// Captions burned in for Shorts: 1-3 words, Arial Bold 64 px, white with a black outline, lower-middle
export const Captions = ({cues, fps = 30}) => {
  const f = useCurrentFrame();
  const t = f / fps;
  const c = cues.find(([a, b], i) => t >= a && t < (i + 1 < cues.length ? Math.max(b, cues[i + 1][0]) : b + 0.4));
  if (!c) return null;
  return (
    <div style={{position: 'absolute', top: 1320, left: 0, right: 0, textAlign: 'center', fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 700, fontSize: 64, color: '#FFFFFF', WebkitTextStroke: '10px #000', paintOrder: 'stroke fill', letterSpacing: 0.5}}>
      {c[2]}
    </div>
  );
};

// starts: start time (s) of each shot; CFG: one entry per shot {S, p, cam, post, over, keep, cut}
// width/height: 1080x1920 for Shorts (default); pass 1920x1080 for long-form
export const makeShort = ({CFG, starts: startSec, end, audio, captions, fps = 30, width = W, height = H}) => {
  const TOTAL = Math.round(end * fps);
  const Short = ({from = 0, to = CFG.length - 1, withAudio = true, withCaptions = true, exportUrl = null, auditUrl = null, overlayOnly = false}) => {
    const starts = startSec.map((t, i) => (i === 0 ? 0 : Math.round(t * fps)));
    const groups = [];
    CFG.forEach((c, i) => {
      if (i < from || i > to) return;
      const g = groups[groups.length - 1];
      if (g && CFG[g[g.length - 1]].S === c.S && g[g.length - 1] === i - 1 && !c.cut) g.push(i);
      else groups.push([i]);
    });
    return (
      <AbsoluteFill style={{background: overlayOnly ? 'transparent' : '#000'}}>
        {groups.map((ids) => {
          const s = starts[ids[0]];
          const last = ids[ids.length - 1];
          const e = last + 1 < CFG.length ? starts[last + 1] : TOTAL;
          return (
            <Sequence key={ids[0]} from={s} durationInFrames={e - s}>
              <Group CFG={CFG} ids={ids} starts={ids.map((i) => starts[i] - s)} len={e - s} exportUrl={exportUrl} auditUrl={auditUrl} base={s} overlayOnly={overlayOnly} w={width} h={height} />
            </Sequence>
          );
        })}
        {withCaptions && captions && <Captions cues={captions} fps={fps} />}
        {withAudio && audio && <Audio src={staticFile(audio)} />}
      </AbsoluteFill>
    );
  };
  return {Short, TOTAL};
};
