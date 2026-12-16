// @ts-nocheck
/**
 * REEL #4 (R04 · Track 2 Story · Idea 1 Wellness Companion · W2) — "Remember That Pillow"
 * Starring: Furious-to-Calm Hero (MindCastKit) + Locked Cute Sketch #1 Cloud Companion (WellnessAlly.tsx)
 * 2-Voice Live Dialogue: Sammy (Cloud) + Liam (Hero) · 47.10s · 1,413 frames · 1080x1920 @ 30fps
 *
 * Driven directly by exact ElevenLabs word timestamps in reel04_timing.json:
 *   - Live Cloud lip-sync (`talkOpen` driven strictly by 30fps waveform envelope; Cloud stays calmly STILL!)
 *   - Exact 3-hit pillow-slam animation + micro-camera-shake synced to SFX hits (13.45s, 13.81s, 14.17s)
 *   - Sculpted 3D Kettle ("STEAM?") + Crimson X cutaway & 3D Fire + Venting Gust Flare cutaway
 *   - Live slow-exhale breath ribbon + flame extinguish + golden room lighting transition
 */
import * as THREE from 'three';
import React, {useMemo, useLayoutEffect} from 'react';
import {
  AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig,
  continueRender, delayRender,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {setRicksLight, RicksInked, ricksToonMat, PLUM_HEX} from './RicksThreeKit';
import {makeCinderblockTex, makeWoodPlankTex, SunbeamWedge, ImpactBurstLines} from './RicksSetVFX';
import {MindPerson, MIND_CAST, GlowPhoneProp} from './MindCastKit';
import {WellnessAlly} from './WellnessAlly';
import TIMING from './reel04_timing.json';

// ------------------------------------------------------------------ Helpers
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smooth = (t, a, b) => {
  const x = clamp01((t - a) / Math.max(0.0001, b - a));
  return x * x * (3 - 2 * x);
};
const lerp = (a, b, k) => a + (b - a) * k;
const lerp3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

const _panelCache = {};
const makePanelTex = (key, w, h, drawFn) => {
  if (_panelCache[key]) return _panelCache[key];
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  drawFn(cv.getContext('2d'), w, h);
  const tx = new THREE.CanvasTexture(cv);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.anisotropy = 8;
  tx.needsUpdate = true;
  _panelCache[key] = tx;
  return tx;
};

/** Frame-accurate 30fps ElevenLabs audio envelope for Cloud & Hero (0..1, 0 = closed mouth!) */
const getCloudAmp = (frame) => {
  const arr = TIMING.cloudAmp || [];
  if (!arr.length) return 0;
  return arr[Math.max(0, Math.min(arr.length - 1, Math.round(frame)))] || 0;
};
const getHeroAmp = (frame) => {
  const arr = TIMING.heroAmp || [];
  if (!arr.length) return 0;
  return arr[Math.max(0, Math.min(arr.length - 1, Math.round(frame)))] || 0;
};

/** Periodic natural blink (every ~3.6s for 0.12s) */
const getBlink = (t, offset = 0) => {
  const m = (t + offset) % 3.6;
  return m > 3.46 ? 1 : 0;
};

/** ANGLE D3D11 Shader-Compilation Barrier (guarantees 0 black frames on RTX 4050) */
const ShotSyncGate = ({shotId}) => {
  const {gl, scene, camera} = useThree();
  useLayoutEffect(() => {
    const h = delayRender(`r04-sync-${shotId}`);
    gl.compile(scene, camera);
    const ctx = gl.getContext();
    const progs = gl.info?.programs || [];
    let tries = 0;
    const poll = () => {
      const ready = progs.every((p) => !p?.program || ctx.getProgramParameter(p.program, ctx.LINK_STATUS));
      if (ready || tries >= 25) {
        gl.render(scene, camera);
        continueRender(h);
      } else {
        tries += 1;
        requestAnimationFrame(poll);
      }
    };
    requestAnimationFrame(poll);
  }, [gl, scene, camera, shotId]);
  return null;
};

const CameraRig = ({pos, look, fov = 36}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    camera.fov = fov;
    camera.position.set(...pos);
    camera.lookAt(...look);
    camera.updateProjectionMatrix();
  }, [camera, pos.join(','), look.join(','), fov]);
  return null;
};

// ------------------------------------------------------------------ REUSABLE 3D STORY PROPS

/** Cozy textured living-room corner (warm sage brick, wood planks, blue-slate couch — zero dust dots!) */
const LivingRoomSet = ({warmth = 0, rageGlow = 0}) => {
  const {wallMat, floorMat, baseMat, couchMat, armGeo, seatGeo, backGeo} = useMemo(() => {
    setRicksLight([0.55, 0.74, 0.42]);
    const brick = makeCinderblockTex('#6D9282', '#476659', [4, 2.5]);
    const wood = makeWoodPlankTex('#9C6032', '#693B1A', [4, 4]);
    return {
      wallMat: new THREE.MeshStandardMaterial({map: brick.map, bumpMap: brick.bumpMap, bumpScale: 0.024, roughness: 0.88}),
      floorMat: new THREE.MeshStandardMaterial({map: wood.map, bumpMap: wood.bumpMap, bumpScale: 0.018, roughness: 0.80}),
      baseMat: new THREE.MeshStandardMaterial({color: '#EAE0CC', roughness: 0.85}),
      couchMat: ricksToonMat('#445A76'),
      seatGeo: new THREE.BoxGeometry(2.55, 0.54, 0.88),
      backGeo: new THREE.BoxGeometry(2.55, 0.80, 0.24),
      armGeo: new THREE.BoxGeometry(0.24, 0.68, 0.90),
    };
  }, []);

  return (
    <group>
      <mesh position={[0, 2.3, -1.65]} material={wallMat} receiveShadow>
        <planeGeometry args={[10, 6.4]} />
      </mesh>
      <mesh position={[0, 0.16, -1.61]} material={baseMat}>
        <boxGeometry args={[10, 0.32, 0.06]} />
      </mesh>
      <mesh position={[0, 0, 0.6]} rotation={[-Math.PI / 2, 0, 0]} material={floorMat} receiveShadow>
        <planeGeometry args={[10, 7.6]} />
      </mesh>
      {/* Cozy living room couch */}
      <group position={[0.10, 0, -0.95]} rotation={[0, -0.06, 0]}>
        <RicksInked geo={seatGeo} mat={couchMat} outline={0.014} position={[0, 0.27, 0]} />
        <RicksInked geo={backGeo} mat={couchMat} outline={0.014} position={[0, 0.72, -0.34]} />
        <RicksInked geo={armGeo} mat={couchMat} outline={0.014} position={[-1.22, 0.36, 0]} />
        <RicksInked geo={armGeo} mat={couchMat} outline={0.014} position={[1.22, 0.36, 0]} />
      </group>
      {/* Soft golden window sunbeam (brightens warmly once anger clears!) */}
      <SunbeamWedge
        position={[-1.3, 2.6, -1.2]}
        rotation={[0, 0.2, -0.45]}
        length={4.8}
        width={2.2}
        color="#FFE4A8"
        opacity={0.14 + warmth * 0.20}
      />
      {/* Subtle warm red rim light during rage peak */}
      {rageGlow > 0.02 && (
        <pointLight color="#FF4422" intensity={rageGlow * 3.8} distance={5.5} position={[-0.2, 1.4, -0.6]} />
      )}
    </group>
  );
};

/** Chunky plump 3D Mustard-Gold Couch Pillow w/ stitched border + tufted button (squashes cleanly when punched!) */
const CouchPillow3D = ({position = [0.52, 0.74, -0.78], rotation = [0.12, -0.25, 0.14], squash = 0, scale = 1}) => {
  const {geo, mat, tuftGeo, tuftMat, seamTex} = useMemo(() => {
    const s = new THREE.Shape();
    const w = 0.24, h = 0.21;
    s.moveTo(-w, -h);
    s.quadraticCurveTo(0, -h * 1.12, w, -h);
    s.quadraticCurveTo(w * 1.12, 0, w, h);
    s.quadraticCurveTo(0, h * 1.12, -w, h);
    s.quadraticCurveTo(-w * 1.12, 0, -w, -h);
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.09,
      bevelSize: 0.06,
      bevelSegments: 8,
    });
    g.center();
    g.computeVertexNormals();

    // Subtle stitched border + corner crease lines painted cleanly onto front decal
    const st = makePanelTex('pillow_front_v2', 512, 512, (ctx, S) => {
      ctx.strokeStyle = 'rgba(138, 86, 18, 0.55)';
      ctx.lineWidth = 8;
      ctx.setLineDash([18, 14]);
      ctx.beginPath();
      ctx.roundRect(48, 48, S - 96, S - 96, 46);
      ctx.stroke();
      ctx.setLineDash([]);
      // Soft radiating center tuft creases
      ctx.strokeStyle = 'rgba(120, 72, 14, 0.36)';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        ctx.beginPath();
        ctx.moveTo(S / 2 + dx * 24, S / 2 + dy * 24);
        ctx.lineTo(S / 2 + dx * 82, S / 2 + dy * 72);
        ctx.stroke();
      }
    });

    return {
      geo: g,
      mat: ricksToonMat('#F2BA3E'),
      tuftGeo: new THREE.SphereGeometry(0.036, 16, 12),
      tuftMat: ricksToonMat('#C9821E'),
      seamTex: st,
    };
  }, []);

  const sx = (1 + squash * 0.28) * scale;
  const sy = (1 - squash * 0.32) * scale;
  const sz = (1 + squash * 0.22) * scale;
  return (
    <group position={position} rotation={rotation} scale={[sx, sy, sz]}>
      <RicksInked geo={geo} mat={mat} outline={0.018} />
      <mesh position={[0, 0, 0.132]}>
        <planeGeometry args={[0.48, 0.44]} />
        <meshBasicMaterial map={seamTex} transparent depthWrite={false} />
      </mesh>
      <RicksInked geo={tuftGeo} mat={tuftMat} outline={0.012} position={[0, 0, 0.134]} scale={[1, 1, 0.55]} />
    </group>
  );
};

/** Sculpted Bold-Outlined 3D Cartoon Flame (layered crimson outer + orange mid + golden inner core!) */
const CartoonFlame3D = ({position = [0, 0, 0], scale = 1, t = 0, blowRight = 0}) => {
  const {outerGeo, midGeo, innerGeo, outerMat, midMat, innerMat} = useMemo(() => {
    const makeTeardropFlame = (w, h, twist = 0) => {
      const s = new THREE.Shape();
      s.moveTo(0, 0);
      s.bezierCurveTo(-w * 0.95, h * 0.12, -w * 1.05, h * 0.56, -w * 0.28, h * 0.78);
      s.bezierCurveTo(-w * 0.45, h * 0.92, -w * 0.10 + twist, h * 1.02, twist, h * 1.18);
      s.bezierCurveTo(w * 0.22 + twist, h * 0.96, w * 0.55, h * 0.80, w * 0.35, h * 0.64);
      s.bezierCurveTo(w * 1.02, h * 0.48, w * 0.88, h * 0.12, 0, 0);
      const g = new THREE.ExtrudeGeometry(s, {
        depth: 0.08,
        bevelEnabled: true,
        bevelThickness: 0.06,
        bevelSize: 0.03,
        bevelSegments: 6,
      });
      g.translate(0, 0, -0.04);
      g.computeVertexNormals();
      return g;
    };
    return {
      outerGeo: makeTeardropFlame(0.46, 0.98, 0.06),
      midGeo: makeTeardropFlame(0.32, 0.72, -0.05),
      innerGeo: makeTeardropFlame(0.18, 0.44, 0.03),
      outerMat: ricksToonMat('#E63428'),
      midMat: ricksToonMat('#FF8624'),
      innerMat: ricksToonMat('#FFE45E'),
    };
  }, []);

  if (scale <= 0.02) return null;
  const flickX = 1 + Math.sin(t * 14.0) * 0.06;
  const flickY = 1 + Math.cos(t * 17.0) * 0.09;
  const leanZ = -blowRight * 0.28 + Math.sin(t * 11.0) * 0.05;

  return (
    <group position={position} scale={[scale * flickX, scale * flickY, scale]} rotation={[0, 0, leanZ]}>
      <RicksInked geo={outerGeo} mat={outerMat} outline={0.024} />
      <mesh geometry={midGeo} material={midMat} position={[0, 0.04, 0.075]} />
      <mesh geometry={innerGeo} material={innerMat} position={[0, 0.06, 0.135]} />
    </group>
  );
};

/** Sleek Tapered Cartoon Wind Ribbon (used for venting air gust AND calming slow exhale!) */
const WindRibbon = ({origin = [0, 0, 0], dirX = 1, t = 0, color = '#E8FCFF', len = 0.85, scale = 1}) => {
  const geos = useMemo(() => {
    const curves = [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.08, 0),
        new THREE.Vector3(dirX * 0.35 * len, 0.14, 0.04),
        new THREE.Vector3(dirX * 0.75 * len, 0.09, 0.02),
        new THREE.Vector3(dirX * 1.05 * len, 0.19, 0),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(dirX * 0.40 * len, -0.03, 0.05),
        new THREE.Vector3(dirX * 0.82 * len, 0.03, 0.02),
        new THREE.Vector3(dirX * 1.15 * len, -0.02, 0),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -0.08, 0),
        new THREE.Vector3(dirX * 0.32 * len, -0.13, 0.03),
        new THREE.Vector3(dirX * 0.70 * len, -0.08, 0.01),
        new THREE.Vector3(dirX * 0.96 * len, -0.15, 0),
      ]),
    ];
    return curves.map((curve, idx) => {
      const segs = 28, radial = 8, maxR = idx === 1 ? 0.022 : 0.015;
      const frames = curve.computeFrenetFrames(segs, false);
      const pos = [], ind = [];
      const pt = new THREE.Vector3(), v = new THREE.Vector3();
      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        curve.getPointAt(u, pt);
        const r = Math.max(0.0005, maxR * Math.pow(Math.sin(Math.PI * u), 0.72));
        for (let j = 0; j <= radial; j++) {
          const a = (j / radial) * Math.PI * 2;
          v.copy(pt).addScaledVector(frames.normals[i], Math.cos(a) * r).addScaledVector(frames.binormals[i], Math.sin(a) * r);
          pos.push(v.x, v.y, v.z);
        }
      }
      const stride = radial + 1;
      for (let i = 0; i < segs; i++) {
        for (let j = 0; j < radial; j++) {
          const a = i * stride + j, b = (i + 1) * stride + j, c = (i + 1) * stride + j + 1, d = i * stride + j + 1;
          ind.push(a, b, d, b, c, d);
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(ind);
      g.computeVertexNormals();
      return g;
    });
  }, [dirX, len]);

  const flow = (t * 0.95) % 1.0;
  const op = smooth(flow, 0.0, 0.25) * (1 - smooth(flow, 0.72, 1.0));
  return (
    <group position={[origin[0] + dirX * flow * 0.16, origin[1], origin[2]]} scale={scale}>
      {geos.map((g, i) => (
        <mesh key={i} geometry={g}>
          <meshBasicMaterial color={i === 1 ? '#FFFFFF' : color} transparent opacity={0.82 * op} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};

/** Bold Clean 3D Label Plaque */
const LabelCard3D = ({text, bg = '#FFF8E8', fg = '#241822', position = [0, 0, 0], size = [1.4, 0.34]}) => {
  const tex = useMemo(() => makePanelTex(`lbl_${text}_${bg}_${fg}`, 512, 128, (ctx, W, H) => {
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.roundRect(10, 10, W - 20, H - 20, 26); ctx.fill();
    ctx.lineWidth = 10; ctx.strokeStyle = PLUM_HEX; ctx.stroke();
    ctx.fillStyle = fg;
    ctx.font = '900 54px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, W / 2, H / 2 + 2);
  }), [text, bg, fg]);

  return (
    <mesh position={position}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={tex} transparent />
    </mesh>
  );
};

/** 3D Bold Red "X" Stamp */
const RedCrossStamp3D = ({position = [0, 0, 0], scale = 1}) => {
  const {barGeo, mat} = useMemo(() => ({
    barGeo: new THREE.BoxGeometry(1.15, 0.18, 0.10),
    mat: ricksToonMat('#E82C36'),
  }), []);
  if (scale <= 0.01) return null;
  return (
    <group position={position} scale={scale}>
      <RicksInked geo={barGeo} mat={mat} outline={0.022} rotation={[0, 0, Math.PI / 4]} />
      <RicksInked geo={barGeo} mat={mat} outline={0.022} rotation={[0, 0, -Math.PI / 4]} />
    </group>
  );
};

/** Sculpted Cartoon Pressurized Kettle ("STEAM?" myth cutaway for S07!) */
const CartoonKettle3D = ({position = [0, 0, 0], t = 0, shake = 0}) => {
  const {bodyGeo, lidGeo, knobGeo, spoutGeo, handleGeo, puffGeo, bodyMat, lidMat, steamMat} = useMemo(() => {
    const pts = [
      [0.00, 0.00], [0.42, 0.00], [0.46, 0.14], [0.42, 0.38], [0.30, 0.56], [0.22, 0.62], [0.00, 0.62],
    ].map(([r, y]) => new THREE.Vector2(r, y));
    const spoutCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.32, 0.26, 0),
      new THREE.Vector3(0.54, 0.42, 0),
      new THREE.Vector3(0.62, 0.62, 0),
    ]);
    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.24, 0.56, 0),
      new THREE.Vector3(-0.56, 0.68, 0),
      new THREE.Vector3(-0.60, 0.30, 0),
      new THREE.Vector3(-0.40, 0.18, 0),
    ]);
    return {
      bodyGeo: new THREE.LatheGeometry(pts, 32),
      lidGeo: new THREE.CylinderGeometry(0.22, 0.24, 0.08, 24),
      knobGeo: new THREE.SphereGeometry(0.065, 16, 12),
      spoutGeo: new THREE.TubeGeometry(spoutCurve, 18, 0.055, 12, false),
      handleGeo: new THREE.TubeGeometry(handleCurve, 22, 0.042, 10, false),
      puffGeo: new THREE.SphereGeometry(1, 16, 12),
      bodyMat: ricksToonMat('#D84B40'),
      lidMat: ricksToonMat('#3B4658'),
      steamMat: ricksToonMat('#F2F8FC'),
    };
  }, []);

  const jx = Math.sin(t * 42) * 0.025 * shake;
  const jr = Math.cos(t * 36) * 0.05 * shake;

  return (
    <group position={[position[0] + jx, position[1], position[2]]} rotation={[0, 0, jr]}>
      <RicksInked geo={bodyGeo} mat={bodyMat} outline={0.022} />
      <RicksInked geo={lidGeo} mat={lidMat} outline={0.018} position={[0, 0.65, 0]} />
      <RicksInked geo={knobGeo} mat={lidMat} outline={0.016} position={[0, 0.74, 0]} />
      <RicksInked geo={spoutGeo} mat={bodyMat} outline={0.020} />
      <RicksInked geo={handleGeo} mat={lidMat} outline={0.018} />
      {/* Rising steam puffs shooting out of spout */}
      {[0, 1, 2].map((i) => {
        const u = ((t * 1.15) + i * 0.33) % 1.0;
        const s = 0.06 + u * 0.14;
        return (
          <RicksInked
            key={i}
            geo={puffGeo}
            mat={steamMat}
            outline={0.14}
            position={[0.66 + u * 0.28, 0.68 + u * 0.65, 0.02]}
            scale={s}
          />
        );
      })}
    </group>
  );
};

/** 3D Pulsing Red Heartbeat Rings (S05 — "why is my heart pounding faster?!") */
const HeartPulseRings = ({position = [0, 0, 0], t = 0}) => (
  <group position={position}>
    {[0, 1, 2].map((i) => {
      const u = ((t * 2.1) + i * 0.33) % 1.0;
      const r = 0.16 + u * 0.68;
      return (
        <mesh key={i} scale={r}>
          <ringGeometry args={[0.88, 1.0, 32]} />
          <meshBasicMaterial color="#FF3B48" transparent opacity={(1 - u) * 0.85} depthWrite={false} />
        </mesh>
      );
    })}
  </group>
);

/** Crisp 10s Countdown Timer Pill floating beside Cloud in S03 */
const TimerBadge3D = ({position = [0, 0, 0], secs = 10}) => {
  const tex = useMemo(() => makePanelTex(`timer_${secs}`, 256, 256, (ctx, S) => {
    ctx.fillStyle = '#FFF9EC';
    ctx.beginPath(); ctx.arc(S / 2, S / 2, 108, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 14; ctx.strokeStyle = PLUM_HEX; ctx.stroke();
    ctx.fillStyle = '#E84838';
    ctx.font = '900 84px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${secs}s`, S / 2, S / 2 + 4);
  }), [secs]);
  return (
    <mesh position={position}>
      <planeGeometry args={[0.52, 0.52]} />
      <meshBasicMaterial map={tex} transparent />
    </mesh>
  );
};

// ------------------------------------------------------------------ SHOT ROUTER & DIRECTOR

const getShotId = (t) => {
  if (t < 3.55) return 's01';   // L01 Cloud: "Go ahead. Scream into that pillow. Punch it..."
  if (t < 7.60) return 's02';   // L02 Hero:  "Wait — aren't you supposed to calm me down?"
  if (t < 11.38) return 's03';  // L03 Cloud: "Everyone says blowing off steam works. Try it. Ten seconds."
  if (t < 14.58) return 's04';  // L04 Hero + 3-Hit Pillow-Slam SFX! (13.45s, 13.81s, 14.17s)
  if (t < 17.70) return 's05';  // L05 Hero:  "Wait... why is my heart pounding faster? I'm twice as angry!"
  if (t < 21.35) return 's06';  // L06-07:    "Because I needed you to feel the lie yourself." / "What lie?"
  if (t < 24.58) return 's07';  // L08a Cutaway: "People think anger is steam you let out. It's not."
  if (t < 29.55) return 's08';  // L08b Cutaway: "Anger is fire — and every punch blows more air onto the flame."
  if (t < 31.00) return 's09';  // L09 Hero:  "Then how do I put it out?"
  if (t < 37.82) return 's10';  // L10 Cloud + Slow Exhale Reset!
  if (t < 40.00) return 's11';  // L11 Hero:  "Whoa... the anger's actually gone."
  return 's12';                 // L12 Cloud: "You can't punch a fire out... remember that pillow."
};

const ShotScene = ({t, frame, shotId}) => {
  const talkOpen = getCloudAmp(frame);
  const heroTalk = getHeroAmp(frame);
  const hOpen = heroTalk > 0.24;
  const blink = getBlink(t, 0.7);

  // Extended Hero face specs with paired speaking/closed mouths so BOTH Hero & Cloud genuinely talk!
  const heroSpec = useMemo(() => ({
    ...MIND_CAST.hero,
    faces: {
      ...MIND_CAST.hero.faces,
      furious:       {eyes: 'ring',  brows: 'angry',   mouth: 'gritted', vein: true, sweat: true},
      furious_talk:  {eyes: 'ring',  brows: 'angry',   mouth: 'o',       vein: true, sweat: true},
      confused:      {eyes: 'ring',  brows: 'raised',  mouth: 'frown',   vein: true},
      confused_talk: {eyes: 'ring',  brows: 'raised',  mouth: 'o',       vein: true},
      eager:         {eyes: 'dot',   brows: 'angry',   mouth: 'smile',   vein: true},
      eager_talk:    {eyes: 'dot',   brows: 'angry',   mouth: 'grin',    vein: true},
      double:        {eyes: 'ring',  brows: 'angry',   mouth: 'gritted', vein: true, sweat: true, multi_sweat: true},
      double_talk:   {eyes: 'ring',  brows: 'angry',   mouth: 'o',       vein: true, sweat: true, multi_sweat: true},
      desp:          {eyes: 'ring',  brows: 'worried', mouth: 'wavy',    sweat: true},
      desp_talk:     {eyes: 'ring',  brows: 'worried', mouth: 'o',       sweat: true},
      exhale:        {eyes: 'happy', brows: 'flat',    mouth: 'o',       blush: true},
      amazed:        {eyes: 'dot',   brows: 'raised',  mouth: 'smile',   blush: true},
      amazed_talk:   {eyes: 'dot',   brows: 'raised',  mouth: 'o',       blush: true},
      amused:        {eyes: 'happy', brows: 'raised',  mouth: 'smile',   blush: true},
    },
  }), []);

  // ---------- S01: Hook — Cloud stays calmly STILL in position; mouth syncs to speech & eyes glance at pillow on "that pillow"
  if (shotId === 's01') {
    const push = smooth(t, 0.0, 3.4);
    const camPos = lerp3([0.08, 1.56, 4.45], [0.04, 1.54, 4.22], push);
    const lookPillow = smooth(t, 1.30, 1.55) * (1 - smooth(t, 2.05, 2.40));

    return (
      <>
        <CameraRig pos={camPos} look={[0.02, 1.38, 0.0]} fov={36} />
        <color attach="background" args={['#3A544E']} />
        <ambientLight intensity={0.56} color="#FFF6E8" />
        <hemisphereLight args={['#FFF2DC', '#4F6C84', 0.45]} />
        <directionalLight position={[2.6, 4.2, 3.2]} intensity={1.12} color="#FFE8C2" castShadow />
        <LivingRoomSet warmth={0} rageGlow={0.35} />
        <CouchPillow3D position={[0.58, 0.76, -0.78]} rotation={[0.10, -0.25, 0.14]} />
        <MindPerson
          role="hero_r04" spec={heroSpec} face="furious"
          position={[-0.44, 0, 0.0]} rotY={24}
          armL="hips" armR="hold" propR={<GlowPhoneProp />}
          lean={4} headTurn={16} headTilt={-4}
        />
        <WellnessAlly
          position={[0.34, 1.66, 0.14]} rotY={-12} scale={0.38}
          expr="speaking" talkOpen={talkOpen} breath={0.50} t={t}
          lookX={lerp(-0.34, 0.18, lookPillow)}
          lookY={lerp(-0.18, -0.45, lookPillow)}
          headTilt={0} blink={blink} showShadow={false}
        />
      </>
    );
  }

  // ---------- S02: Hero shouts in disbelief -> Cloud stays calmly STILL & steady listening (ZERO recoil/side-to-side movement!)
  if (shotId === 's02') {
    const u = smooth(t, 3.55, 7.50);
    const camPos = lerp3([-0.10, 1.54, 3.62], [-0.06, 1.56, 3.74], u);
    const heroFace = t > 5.4 ? (hOpen ? 'furious_talk' : 'furious') : (hOpen ? 'confused_talk' : 'confused');
    const heroEmph = smooth(t, 5.1, 5.7);
    return (
      <>
        <CameraRig pos={camPos} look={[-0.06, 1.48, 0.0]} fov={36} />
        <color attach="background" args={['#3A544E']} />
        <ambientLight intensity={0.56} color="#FFF6E8" />
        <hemisphereLight args={['#FFF2DC', '#4F6C84', 0.45]} />
        <directionalLight position={[2.6, 4.2, 3.2]} intensity={1.12} color="#FFE8C2" castShadow />
        <LivingRoomSet warmth={0} rageGlow={0.32 + heroEmph * 0.14} />
        <CouchPillow3D position={[0.58, 0.76, -0.78]} />
        <MindPerson
          role="hero_r04" spec={heroSpec} face={heroFace}
          position={[-0.44, 0, 0.0]} rotY={28}
          armL="hips" armR="point"
          lean={lerp(-2, 3, heroEmph)} headTurn={18} headTilt={lerp(5, -2, heroEmph)}
        />
        <WellnessAlly
          position={[0.28, 1.70, 0.08]} rotY={-16} scale={0.34}
          expr="listening" talkOpen={0} breath={0.45} t={t}
          lookX={-0.36} lookY={-0.22} headTilt={0} blink={blink} showShadow={false}
        />
      </>
    );
  }

  // ---------- S03: Push-in on Calm Cute Cloud — stays STILL in place, gentle nod on "Try it." + glances up at 10s badge!
  if (shotId === 's03') {
    const u = smooth(t, 7.60, 11.30);
    const camPos = lerp3([0.22, 1.66, 2.90], [0.24, 1.67, 2.74], u);
    const showTimer = t >= 10.28;
    const timerPop = smooth(t, 10.28, 10.52);
    const tryNod = Math.sin(smooth(t, 9.40, 10.05) * Math.PI);
    return (
      <>
        <CameraRig pos={camPos} look={[0.24, 1.66, 0.08]} fov={36} />
        <color attach="background" args={['#3A544E']} />
        <ambientLight intensity={0.60} color="#FFF6E8" />
        <hemisphereLight args={['#FFF2DC', '#4F6C84', 0.45]} />
        <directionalLight position={[2.6, 4.2, 3.2]} intensity={1.10} color="#FFE8C2" castShadow />
        <LivingRoomSet warmth={0.1} rageGlow={0.18} />
        <MindPerson
          role="hero_r04" spec={heroSpec} face="furious"
          position={[-0.68, 0, 0.10]} rotY={38}
          armL="hips" armR="hips" headTurn={20}
        />
        <WellnessAlly
          position={[0.24, 1.64, 0.12]}
          rotY={-10} scale={0.42}
          expr="speaking" talkOpen={talkOpen} breath={0.55} t={t}
          lookX={showTimer ? 0.0 : -0.22}
          lookY={showTimer ? 0.42 : -0.10}
          headNod={tryNod * 8}
          headTilt={0} blink={blink} showShadow={false}
        />
        {showTimer && (
          <group position={[0.24, 2.16, 0.18]} scale={0.6 + timerPop * 0.4}>
            <TimerBadge3D position={[0, 0, 0]} secs={10} />
          </group>
        )}
      </>
    );
  }

  // ---------- S04: Hero grins & SLAMS pillow 3x -> Cloud stays STILL until actual hits, then hops startled vertically!
  if (shotId === 's04') {
    const hits = [13.45, 13.81, 14.17];
    let hitForce = 0;
    let hitCount = 0;
    for (const ht of hits) {
      if (t >= ht - 0.04) hitCount += 1;
      const dt = t - ht;
      if (dt >= -0.04 && dt <= 0.24) {
        hitForce = Math.max(hitForce, Math.exp(-Math.pow((dt - 0.02) / 0.075, 2)));
      }
    }
    const shakeX = Math.sin(t * 95) * 0.075 * hitForce;
    const shakeY = Math.cos(t * 110) * 0.065 * hitForce;
    const flameGrow = hitCount === 0 ? 0.15 : hitCount === 1 ? 0.65 : hitCount === 2 ? 1.15 : 1.65;
    const punching = t >= 13.34;
    const heroFace = punching ? 'furious' : (hOpen ? 'eager_talk' : 'eager');

    return (
      <>
        <CameraRig pos={[0.05 + shakeX, 1.48 + shakeY, 3.85]} look={[0.02, 1.24, -0.30]} fov={37} />
        <color attach="background" args={['#3A4846']} />
        <ambientLight intensity={0.54} color="#FFF0DF" />
        <hemisphereLight args={['#FFE8CC', '#4A5468', 0.44]} />
        <directionalLight position={[2.6, 4.2, 3.2]} intensity={1.12} color="#FFE4BA" castShadow />
        <LivingRoomSet warmth={0} rageGlow={0.25 + flameGrow * 0.45} />

        <CartoonFlame3D position={[-0.08, 0.85, -1.22]} scale={flameGrow} t={t} />

        <CouchPillow3D
          position={[0.18, 0.72, -0.56]}
          rotation={[0.08, -0.12, 0.05]}
          squash={hitForce}
          scale={1.15}
        />
        {hitForce > 0.35 && (
          <ImpactBurstLines position={[0.18, 0.92, -0.32]} scale={0.75 + hitForce * 0.45} color="#FFE268" />
        )}

        <MindPerson
          role="hero_r04" spec={heroSpec} face={heroFace}
          position={[-0.30, 0, -0.18]} rotY={34}
          armL={punching && hitForce > 0.3 ? 'fist' : 'up'}
          armR={punching && hitForce > 0.3 ? 'hold' : 'fist'}
          lean={punching ? 12 + hitForce * 10 : 4}
          headTurn={12} headTilt={-5}
        />

        {/* Cloud stays calmly anchored — quick vertical startled hop ONLY on actual pillow slams! */}
        <WellnessAlly
          position={[0.36, 1.84 + hitForce * 0.10, 0.12]}
          rotY={-18} scale={0.33 * (1 + hitForce * 0.05)}
          expr={hitForce > 0.22 ? 'startled' : 'listening'}
          talkOpen={0} breath={0.45} t={t}
          lookX={-0.38} lookY={-0.38} headTilt={hitForce * 6} blink={blink} showShadow={false}
        />
      </>
    );
  }

  // ---------- S05: Stunned Hero — heart pounding + giant flame (live Hero talking mouth!)
  if (shotId === 's05') {
    const u = smooth(t, 14.58, 17.60);
    const camPos = lerp3([-0.10, 1.56, 3.15], [-0.08, 1.54, 2.88], u);
    const jitter = Math.sin(t * 54) * 0.014;
    return (
      <>
        <CameraRig pos={[camPos[0] + jitter, camPos[1], camPos[2]]} look={[-0.08, 1.44, -0.10]} fov={36} />
        <color attach="background" args={['#3D3238']} />
        <ambientLight intensity={0.52} color="#FFE5D4" />
        <hemisphereLight args={['#FFD2B0', '#4A3844', 0.46]} />
        <directionalLight position={[2.6, 4.2, 3.2]} intensity={1.12} color="#FFD8B0" castShadow />
        <LivingRoomSet warmth={0} rageGlow={1.15} />
        <CartoonFlame3D position={[-0.10, 0.72, -1.05]} scale={1.95} t={t} />
        <HeartPulseRings position={[-0.12, 1.18, 0.28]} t={t} />
        <MindPerson
          role="hero_r04" spec={heroSpec} face={hOpen ? 'double_talk' : 'double'}
          position={[-0.12, 0, 0.0]} rotY={8}
          armL="up" armR="up" lean={-4} headTilt={-3}
        />
      </>
    );
  }

  // ---------- S06: Cloud stays calmly STILL & empathetic ("Because I needed you to feel the lie yourself.")
  if (shotId === 's06') {
    const heroSpeaking = t >= 20.60;
    const heroFace = heroSpeaking ? (hOpen ? 'confused_talk' : 'confused') : 'double';
    return (
      <>
        <CameraRig pos={[0.04, 1.54, 4.10]} look={[0.02, 1.42, 0.0]} fov={36} />
        <color attach="background" args={['#3B3E44']} />
        <ambientLight intensity={0.54} color="#FFF0E4" />
        <hemisphereLight args={['#FFE4CC', '#4B5568', 0.45]} />
        <directionalLight position={[2.6, 4.2, 3.2]} intensity={1.12} color="#FFE4BE" castShadow />
        <LivingRoomSet warmth={0} rageGlow={0.85} />
        <CartoonFlame3D position={[-0.48, 0.85, -1.18]} scale={1.55} t={t} />
        <MindPerson
          role="hero_r04" spec={heroSpec} face={heroFace}
          position={[-0.44, 0, 0.0]} rotY={24}
          armL="hips" armR={heroSpeaking ? 'show' : 'hips'}
          lean={heroSpeaking ? 6 : 2} headTurn={18}
        />
        <WellnessAlly
          position={[0.30, 1.64, 0.16]}
          rotY={-16} scale={0.39}
          expr={heroSpeaking ? 'listening' : 'empathetic'}
          talkOpen={talkOpen} breath={0.50} t={t}
          lookX={-0.34} lookY={-0.22} headTilt={0} blink={blink} showShadow={false}
        />
      </>
    );
  }

  // ---------- S07: Clean Cutaway — Pressurized Kettle ("STEAM?") + Big Red X ("It's not.")
  if (shotId === 's07') {
    const showX = t >= 23.85;
    const xPop = smooth(t, 23.85, 24.10);
    return (
      <>
        <CameraRig pos={[0.04, 1.16, 4.45]} look={[0.04, 1.06, 0]} fov={36} />
        <color attach="background" args={['#222D3D']} />
        <ambientLight intensity={0.72} color="#F2F7FF" />
        <directionalLight position={[2.5, 4.0, 3.5]} intensity={1.08} color="#FFF5E6" />
        <LabelCard3D text="STEAM?" bg="#FFF8EC" fg="#241822" position={[0.04, 2.08, 0]} size={[1.30, 0.36]} />
        <CartoonKettle3D position={[-0.12, 0.48, 0]} t={t} shake={showX ? 0.15 : 1.0} />
        {showX && <RedCrossStamp3D position={[0.0, 0.94, 0.52]} scale={xPop * 1.08} />}
      </>
    );
  }

  // ---------- S08: Clean Cutaway — Anger Is Fire + Venting Wind Blast Flare!
  if (shotId === 's08') {
    const blow = smooth(t, 26.85, 28.05);
    const flareShake = blow > 0.2 && blow < 0.95 ? Math.sin(t * 78) * 0.035 * blow : 0;
    const fScale = lerp(0.88, 1.32, blow);
    return (
      <>
        <CameraRig pos={[flareShake, 1.24, 4.65]} look={[0, 1.14, 0]} fov={36} />
        <color attach="background" args={['#2A1B24']} />
        <ambientLight intensity={0.62} color="#FFE8D6" />
        <directionalLight position={[2.2, 4.0, 3.2]} intensity={1.08} color="#FFE4BE" />
        <pointLight color="#FF6A22" intensity={1.5 + blow * 2.4} distance={6} position={[0, 1.1, 0.8]} />
        <LabelCard3D text="ANGER = FIRE" bg="#FFEAE4" fg="#C82424" position={[0, 2.26, 0]} size={[1.52, 0.34]} />
        <CartoonFlame3D position={[0.14, 0.48, 0]} scale={fScale} t={t} blowRight={blow} />
        {blow > 0.05 && (
          <>
            <WindRibbon origin={[-0.95, 1.02, 0.25]} dirX={1} t={t - 26.85} color="#DFF9FF" len={0.92} scale={1.05} />
            <LabelCard3D text="PUNCHING = AIR" bg="#E8F9FF" fg="#1E4B66" position={[0, 0.08, 0.25]} size={[1.48, 0.30]} />
          </>
        )}
      </>
    );
  }

  // ---------- S09: Desperate Hero asks Cloud -> Cloud stays calmly STILL listening with warm empathy!
  if (shotId === 's09') {
    return (
      <>
        <CameraRig pos={[-0.04, 1.54, 3.65]} look={[-0.02, 1.44, 0.0]} fov={36} />
        <color attach="background" args={['#3A3C42']} />
        <ambientLight intensity={0.54} color="#FFF0E4" />
        <hemisphereLight args={['#FFE4CC', '#4A5266', 0.45]} />
        <directionalLight position={[2.6, 4.2, 3.2]} intensity={1.12} color="#FFE4BE" castShadow />
        <LivingRoomSet warmth={0} rageGlow={0.75} />
        <CartoonFlame3D position={[-0.44, 0.86, -1.16]} scale={1.35} t={t} />
        <MindPerson
          role="hero_r04" spec={heroSpec} face={hOpen ? 'desp_talk' : 'desp'}
          position={[-0.42, 0, 0.0]} rotY={26}
          armL="show" armR="show" lean={5} headTurn={18}
        />
        <WellnessAlly
          position={[0.32, 1.64, 0.14]}
          rotY={-16} scale={0.39}
          expr="empathetic" talkOpen={0} breath={0.50} t={t}
          lookX={-0.36} lookY={-0.22} headTilt={0} blink={blink} showShadow={false}
        />
      </>
    );
  }

  // ---------- S10: LIVE WELLNESS PACER! Cloud stays anchored in X, gently lowers on "Drop your shoulders" & guides slow exhale!
  if (shotId === 's10') {
    const drop = smooth(t, 32.65, 33.85);
    const inhale = smooth(t, 34.10, 35.40);
    const exhale = smooth(t, 35.65, 37.75);
    const flameScale = lerp(1.30, 0.0, smooth(t, 32.90, 35.60));
    const camPos = lerp3([0.04, 1.54, 4.15], [0.02, 1.56, 3.85], exhale);

    // Living visual breathing pacer motion (pure vertical & breath scale, ZERO horizontal drift!)
    const pacerScale = 0.39 * (1.0 + inhale * 0.14 - exhale * 0.14);
    const pacerY = 1.68 - drop * 0.10 + inhale * 0.06 - exhale * 0.08;
    const breathVal = clamp01(0.4 + inhale * 0.6 - exhale * 0.5);

    return (
      <>
        <CameraRig pos={camPos} look={[0.02, 1.44, 0.0]} fov={36} />
        <color attach="background" args={[exhale > 0.5 ? '#486A60' : '#3E524E']} />
        <ambientLight intensity={lerp(0.55, 0.68, exhale)} color="#FFF6E6" />
        <hemisphereLight args={['#FFF4DC', '#52707C', 0.48]} />
        <directionalLight position={[2.6, 4.2, 3.2]} intensity={lerp(1.10, 1.25, exhale)} color="#FFEAC2" castShadow />
        <LivingRoomSet warmth={exhale} rageGlow={Math.max(0, 0.65 * (1 - exhale))} />
        <CartoonFlame3D position={[-0.44, 0.86, -1.16]} scale={flameScale} t={t} />
        <CouchPillow3D position={[0.58, 0.76, -0.78]} />

        <MindPerson
          role="hero_r04" spec={heroSpec} face={exhale > 0.25 ? 'exhale' : drop > 0.4 ? 'calm' : 'desp'}
          position={[-0.42, 0, 0.0]} rotY={22}
          armL={drop > 0.4 ? 'rest' : 'hips'}
          armR={drop > 0.4 ? 'rest' : 'hips'}
          lean={lerp(4, 0, drop)}
          headTurn={14} headTilt={lerp(-4, 2, exhale)}
        />
        {exhale > 0.12 && (
          <WindRibbon origin={[-0.14, 1.16, 0.26]} dirX={1} t={t - 35.75} color="#E6FBFF" len={0.58} scale={0.85} />
        )}
        <WellnessAlly
          position={[0.34, pacerY, 0.14]} rotY={-14} scale={pacerScale}
          expr={t < 36.60 ? 'speaking' : 'calm'}
          talkOpen={talkOpen} breath={breathVal} t={t}
          lookX={-0.30} lookY={-0.20} headTilt={0} blink={blink} showShadow={false}
        />
      </>
    );
  }

  // ---------- S11: Amazed Relief -> Cloud stays anchored in place with happy smiling eyes & gentle vertical hop!
  if (shotId === 's11') {
    const u = smooth(t, 37.82, 39.95);
    const camPos = lerp3([-0.04, 1.52, 3.75], [-0.02, 1.54, 3.60], u);
    const hop = Math.abs(Math.sin(smooth(t, 38.45, 39.65) * Math.PI)) * 0.08;
    return (
      <>
        <CameraRig pos={camPos} look={[-0.02, 1.44, 0.0]} fov={36} />
        <color attach="background" args={['#4C7066']} />
        <ambientLight intensity={0.68} color="#FFF8EA" />
        <hemisphereLight args={['#FFF6E2', '#5A7E82', 0.52]} />
        <directionalLight position={[2.6, 4.2, 3.2]} intensity={1.24} color="#FFEDC8" castShadow />
        <LivingRoomSet warmth={1.0} rageGlow={0} />
        <CouchPillow3D position={[0.58, 0.76, -0.78]} />
        <MindPerson
          role="hero_r04" spec={heroSpec} face={hOpen ? 'amazed_talk' : 'amazed'}
          position={[-0.40, 0, 0.0]} rotY={18}
          armL="show" armR="show" lean={0} headTurn={12} headTilt={3}
        />
        <WellnessAlly
          position={[0.30, 1.66 + hop, 0.14]} rotY={-16} scale={0.36}
          expr="happy" talkOpen={0} breath={0.65} t={t}
          lookX={-0.32} lookY={-0.18} headTilt={0} blink={0} showShadow={false}
        />
      </>
    );
  }

  // ---------- S12: Circle-Back Ending -> Cloud stays calmly anchored and glances warmly down at the yellow pillow!
  const glancePillow = smooth(t, 44.55, 45.65);
  const uEnd = smooth(t, 40.00, 46.80);
  const camPos = lerp3([0.06, 1.54, 4.25], [0.10, 1.50, 4.02], uEnd);
  return (
    <>
      <CameraRig pos={camPos} look={[0.06, 1.34, -0.10]} fov={36} />
      <color attach="background" args={['#4C7066']} />
      <ambientLight intensity={0.68} color="#FFF8EA" />
      <hemisphereLight args={['#FFF6E2', '#5A7E82', 0.52]} />
      <directionalLight position={[2.6, 4.2, 3.2]} intensity={1.24} color="#FFEDC8" castShadow />
      <LivingRoomSet warmth={1.0} rageGlow={0} />
      <CouchPillow3D position={[0.52, 0.76, -0.68]} rotation={[0.10, -0.25, 0.18]} scale={1.10} />
      <MindPerson
        role="hero_r04" spec={heroSpec} face="amused"
        position={[-0.44, 0, 0.0]} rotY={24}
        armL="hips" armR="rest"
        lean={0}
        headTurn={lerp(16, 28, glancePillow)}
        headTilt={lerp(2, -8, glancePillow)}
      />
      <WellnessAlly
        position={[0.34, 1.64, 0.14]}
        rotY={-14} scale={0.40}
        expr={talkOpen > 0.08 ? 'speaking' : (glancePillow > 0.7 ? 'happy' : 'calm')}
        talkOpen={talkOpen} breath={0.55} t={t}
        lookX={lerp(-0.24, 0.16, glancePillow)}
        lookY={lerp(-0.15, -0.45, glancePillow)}
        headTilt={0} blink={blink} showShadow={false}
      />
    </>
  );
};

// ------------------------------------------------------------------ TWO-SPEAKER RICKSCLIPS CAPTIONS
const DialogueCaptionOverlay = ({t}) => {
  const active = TIMING.captions.find((c) => t >= c.s - 0.02 && t <= c.e + 0.09);
  if (!active) return null;
  const age = Math.max(0, t - active.s);
  const pop = age < 0.07 ? lerp(0.90, 1.03, age / 0.07) : 1.0;
  const isHero = active.speaker === 'hero';

  return (
    <div style={{
      position: 'absolute', top: '72%', left: '50%',
      transform: `translate(-50%, -50%) scale(${pop.toFixed(3)})`,
      textAlign: 'center', width: '86%', pointerEvents: 'none',
    }}>
      <span style={{
        fontFamily: '"Segoe UI", "Arial Rounded MT Bold", Arial, sans-serif',
        fontWeight: 800,
        fontSize: 52,
        lineHeight: 1.12,
        color: isHero ? '#FFE48C' : '#FFFFFF',
        WebkitTextStroke: '10px #1A1218',
        paintOrder: 'stroke fill',
        filter: 'drop-shadow(0 5px 10px rgba(0, 0, 0, 0.55))',
      }}>
        {active.text}
      </span>
    </div>
  );
};

export const Reel04RememberPillow = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const shotId = getShotId(t);

  return (
    <AbsoluteFill style={{background: '#222D3D'}}>
      <Audio src={staticFile('mind_reel04_mix.mp3')} />
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        gl={{antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.04}}
        dpr={1}
      >
        <ShotSyncGate key={shotId} shotId={shotId} />
        <ShotScene t={t} frame={frame} shotId={shotId} />
      </ThreeCanvas>
      <DialogueCaptionOverlay t={t} />
    </AbsoluteFill>
  );
};
