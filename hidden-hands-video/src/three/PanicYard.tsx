// @ts-nocheck
// PANIC LAB set: the house and yard at dusk for the zombie medicine Short (15 Nov 2026). Channel 2 only.
// Built once in code and reused by every shot (panic-lab/zombie-medicine-bag/shot-plan.md).
// Scale: characters are ~4.2 units tall (PanicCast.tsx). The house faces +z (toward the street).
//   door at z = 0 (on the porch), the bag at z = 12, the fence and gate at z = 22, street z = 24..34,
//   hedge across the street at z = 36.5 (where the phone lands).
import * as THREE from 'three';
import React, {useMemo} from 'react';
import {Part, ToonCtx, canvasTex} from './toon3d';
import {escapeStones} from './plEscapeMotion.mjs';

// ---------- small seeded random so the set is the same in every frame ----------
const rng = (seed) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

// ---------- textures ----------
const TEX = {};
const sidingTex = () =>
  TEX.siding ||
  (TEX.siding = (() => {
    const t = canvasTex(512, 512, (c, w, h) => {
      c.fillStyle = '#9DB3C6';
      c.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 32) {
        c.fillStyle = 'rgba(255,255,255,0.18)';
        c.fillRect(0, y, w, 6);
        c.fillStyle = 'rgba(30,40,60,0.28)';
        c.fillRect(0, y + 28, w, 4);
      }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 3);
    return t;
  })());
const roofTex = () =>
  TEX.roof ||
  (TEX.roof = (() => {
    const t = canvasTex(256, 256, (c, w, h) => {
      c.fillStyle = '#4B3B3E';
      c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(0,0,0,0.3)';
      for (let y = 0; y < h; y += 32) {
        c.fillRect(0, y, w, 4);
        for (let x = (y / 32) % 2 ? 16 : 0; x < w; x += 32) c.fillRect(x, y, 3, 32);
      }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(5, 3);
    return t;
  })());
const skyTex = () =>
  TEX.sky ||
  (TEX.sky = canvasTex(16, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#141C38');
    g.addColorStop(0.42, '#2E3B6A');
    g.addColorStop(0.5, '#8A5A6E');
    g.addColorStop(0.54, '#E39A5C');
    g.addColorStop(0.6, '#2A2433');
    g.addColorStop(1, '#1A1620');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  }));
const asphaltTex = () =>
  TEX.asphalt ||
  (TEX.asphalt = (() => {
    const t = canvasTex(512, 512, (c, w, h) => {
      c.fillStyle = '#3A3B42';
      c.fillRect(0, 0, w, h);
      const r = rng(7);
      for (let i = 0; i < 900; i++) {
        c.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.12)';
        c.fillRect(r() * w, r() * h, 3, 3);
      }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(6, 2);
    return t;
  })());

const lawnTex = () =>
  TEX.lawn ||
  (TEX.lawn = (() => {
    const t = canvasTex(512, 512, (c, w, h) => {
      c.fillStyle = '#5C8A3E';
      c.fillRect(0, 0, w, h);
      const r = rng(3);
      for (let i = 0; i < 140; i++) {
        c.fillStyle = r() > 0.5 ? 'rgba(130,170,80,0.14)' : 'rgba(60,90,40,0.14)';   // soft patches (0.35 read as camouflage from above)
        c.beginPath();
        c.ellipse(r() * w, r() * h, 18 + r() * 40, 10 + r() * 24, r() * 3, 0, Math.PI * 2);
        c.fill();
      }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(40, 40);
    return t;
  })());

// ---------- geometry helpers ----------
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cyl = (r1, r2, h, n = 16) => new THREE.CylinderGeometry(r1, r2, h, n);
const ball = (r, n = 14) => new THREE.IcosahedronGeometry(r, 1);

// a window: white frame, glowing warm glass (lit room behind), two curtains. open = no glass (you can see in and out)
const Window = ({position, w = 2.6, h = 3.0, lit = true, curtain = '#B84A3A', open = false}) => {
  const g = useMemo(() => ({frame: box(w + 0.4, h + 0.4, 0.3), glass: box(w, h, 0.32), bar: box(0.12, h, 0.36), barH: box(w, 0.12, 0.36), cur: box(w * 0.28, h * 0.95, 0.36), sill: box(w + 0.8, 0.22, 0.6), side: box(0.2, h + 0.4, 0.3), top: box(w + 0.4, 0.2, 0.3)}), [w, h]);
  return (
    <group position={position}>
      {open ? (
        <>
          {[-1, 1].map((s) => <Part key={s} geo={g.side} color="#F1EEE6" line={0.02} position={[s * (w / 2 + 0.1), 0, 0]} />)}
          {[-1, 1].map((s) => <Part key={'t' + s} geo={g.top} color="#F1EEE6" line={0.02} position={[0, s * (h / 2 + 0.1), 0]} />)}
          {[-1, 1].map((s) => <Part key={'c' + s} geo={g.cur} color={curtain} line={0.01} position={[s * (w / 2 + 0.25), 0, -0.3]} scale={[0.6, 1, 1]} />)}
        </>
      ) : (
        <>
          <Part geo={g.frame} color="#F1EEE6" line={0.03} />
          <Part geo={g.glass} color={lit ? '#FFD38A' : '#2A3348'} glow={lit ? 0.9 : 0} emissive={lit ? '#FFB85C' : '#000000'} line={0} />
          <Part geo={g.bar} color="#F1EEE6" line={0} />
          <Part geo={g.barH} color="#F1EEE6" line={0} />
          {lit && [-1, 1].map((s) => <Part key={s} geo={g.cur} color={curtain} line={0} position={[s * w * 0.36, 0, 0.01]} />)}
        </>
      )}
      <Part geo={g.sill} color="#F1EEE6" line={0.02} position={[0, -h / 2 - 0.25, 0.15]} />
    </group>
  );
};

// front wall pieces [x0, x1, y0, y1] around the doorway (x -1.2..1.2, y 0.6..5.2) and the lookout window (x 3.7..6.7, y 2.3..5.3)
const FRONT = [[-8, -1.2, 0, 13], [-1.2, 1.2, 5.2, 13], [-1.2, 1.2, 0, 0.6], [1.2, 3.7, 0, 13], [3.7, 6.7, 0, 2.3], [3.7, 6.7, 5.3, 13], [6.7, 8, 0, 13]];
const House = ({door = 0, shake = 0, lookoutOpen = false}) => {
  const g = useMemo(() => {
    const roof = new THREE.ExtrudeGeometry(
      (() => {
        const s = new THREE.Shape();
        s.moveTo(-9.2, 0);
        s.lineTo(9.2, 0);
        s.lineTo(0, 6.2);
        s.closePath();
        return s;
      })(),
      {depth: 11.4, bevelEnabled: false}
    );
    roof.translate(0, 0, -5.7);
    return {
      back: box(16, 13, 7), sideWall: box(0.4, 13, 3), unit: box(1, 1, 1), lampShade: cyl(0.35, 0.55, 0.6, 14), lampPole: cyl(0.05, 0.05, 2.0, 6), roof, chimney: box(1.4, 3.2, 1.4),
      porch: box(9, 0.6, 3.4), step: box(3.6, 0.3, 0.8), post: cyl(0.18, 0.18, 5.2, 10), porchRoof: box(9.6, 0.3, 3.8),
      door: box(2.4, 4.6, 0.25), doorWin: box(1.2, 1.1, 0.28), knob: new THREE.SphereGeometry(0.13, 10, 8), trim: box(16.2, 0.35, 10.2), mat: box(1.8, 0.05, 1.0),
    };
  }, []);
  return (
    <group position={[0, 0, -5.4]}>
      {/* the house is a shell: back block + side walls + a front wall cut around the doorway and the lookout window,
          so the camera can see into the lit front room (hero at the window, diving in at the door) */}
      <Part geo={g.back} color="#ffffff" map={sidingTex()} line={0.05} position={[0, 6.5, -1.5]} />
      {[-1, 1].map((sd) => <Part key={sd} geo={g.sideWall} color="#ffffff" map={sidingTex()} line={0.03} position={[sd * 7.8, 6.5, 3.5]} />)}
      {FRONT.map(([x0, x1, y0, y1], i) => (
        <Part key={i} geo={g.unit} color="#ffffff" map={sidingTex()} line={0.02} position={[(x0 + x1) / 2, (y0 + y1) / 2, 4.8]} scale={[x1 - x0, y1 - y0, 0.4]} />
      ))}
      {/* the front room: warm walls, wooden floor, a lamp, a picture */}
      <Part geo={g.unit} color="#E9C99A" emissive="#E9A85A" glow={0.25} line={0} position={[0, 3.5, 2.02]} scale={[15.4, 5.8, 0.02]} />
      {[-1, 1].map((sd) => <Part key={'w' + sd} geo={g.unit} color="#E2BE90" line={0} position={[sd * 7.58, 3.5, 3.4]} scale={[0.02, 5.8, 2.8]} />)}
      <Part geo={g.unit} color="#8A5A3A" line={0} position={[0, 0.62, 3.4]} scale={[15.4, 0.04, 2.8]} />
      <Part geo={g.unit} color="#C9A57A" line={0} position={[0, 6.38, 3.4]} scale={[15.4, 0.04, 2.8]} />
      <Part geo={g.unit} color="#4A6A8A" line={0.01} position={[-3.2, 3.6, 2.08]} scale={[1.6, 1.2, 0.05]} />
      <Part geo={g.lampShade} color="#F2D7A0" emissive="#FFC46A" glow={0.9} line={0.01} position={[-5.0, 2.6, 2.6]} />
      <Part geo={g.lampPole} color="#3A3030" line={0} position={[-5.0, 1.6, 2.6]} />
      <pointLight position={[2.0, 4.6, 3.4]} color="#FFB868" intensity={22} distance={12} decay={1.5} />
      <Part geo={g.trim} color="#F1EEE6" line={0.02} position={[0, 6.6, 0]} />
      <Part geo={g.roof} map={roofTex()} color="#ffffff" line={0.05} position={[0, 13, 0]} />
      <Part geo={g.chimney} color="#8C4A3C" line={0.03} position={[-4.5, 16.5, -1.5]} />
      {/* upstairs windows (the middle one is the throwing window) */}
      <Window position={[-5, 9.6, 5.05]} />
      <Window position={[0, 9.6, 5.05]} />
      <Window position={[5, 9.6, 5.05]} lit={false} />
      {/* ground floor: the hero's lookout window to the right of the door */}
      <Window position={[-5.2, 3.8, 5.05]} w={3.0} />
      <Window position={[5.2, 3.8, 5.05]} w={3.0} curtain="#3E6E8E" open={true} />
      {/* porch */}
      <group position={[0, 0, 6.6]}>
        <Part geo={g.porch} color="#8A6A4E" line={0.03} position={[0, 0.3, 0]} />
        {[0, 1, 2].map((i) => <Part key={i} geo={g.step} color="#7A5C42" line={0.02} position={[0, 0.15 - i * 0.0 + 0.0, 2.1 + i * 0.7]} scale={[1, 1 - i * 0.33, 1]} />)}
        {[-1, 1].map((s) => <Part key={s} geo={g.post} color="#F1EEE6" line={0.02} position={[s * 4.2, 3.2, 1.4]} />)}
        <Part geo={g.porchRoof} color="#5A474A" line={0.03} position={[0, 5.9, 0.2]} />
        <Part geo={g.mat} color="#6E3A2E" line={0} position={[0, 0.62, 0.9]} />
      </group>
      {/* the front door, hinged on its left edge; door = open angle (rad, swings inward), shake = thuds from outside */}
      <group position={[-1.2, 2.9, 5.0]} rotation={[0, door, 0]}>
        <group position={[1.2 + shake * 0.03, 0, shake * 0.06]}>
          <Part geo={g.door} color="#7A3B2E" line={0.03} />
          <Part geo={g.doorWin} color="#FFD38A" emissive="#FFB85C" glow={0.8} line={0.015} position={[0, 1.2, 0]} />
          <Part geo={g.knob} color="#D9A43A" line={0.008} position={[0.85, -0.2, 0.18]} />
          <Part geo={g.knob} color="#D9A43A" line={0.008} position={[0.85, -0.2, -0.18]} />
        </group>
      </group>
    </group>
  );
};

// grass tufts: instanced little cones, kept off the path
// natural grass: soft clumps of thin, bent blades, short (0.14-0.23), many shades (v1/v2 cones read as pointy triangles)
const clumpGeo = () => {
  const pos = [], idx = [];
  const blades = 5;
  for (let k = 0; k < blades; k++) {
    const a = (k / blades) * Math.PI * 2 + k * 0.7;
    const h = 0.14 + ((k * 37) % 10) / 100;
    const lean = 0.05 + ((k * 13) % 5) / 100;
    const w = 0.022;
    const dx = Math.cos(a), dz = Math.sin(a);
    const base = pos.length / 3;
    pos.push(-w * dz, 0, w * dx, w * dz, 0, -w * dx);
    pos.push(-w * 0.6 * dz + dx * lean * 0.4, h * 0.55, w * 0.6 * dx + dz * lean * 0.4, w * 0.6 * dz + dx * lean * 0.4, h * 0.55, -w * 0.6 * dx + dz * lean * 0.4);
    pos.push(dx * lean, h, dz * lean);
    idx.push(base, base + 1, base + 3, base, base + 3, base + 2, base + 2, base + 3, base + 4);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};
const Tufts = ({count = 9000, x0 = -22, x1 = 22, z0 = 1.5, z1 = 22, seed = 11, avoidPath = true}) => {
  const ref = React.useRef();
  const geo = useMemo(clumpGeo, []);
  const mat = useMemo(() => new THREE.MeshToonMaterial({color: '#ffffff', side: THREE.DoubleSide}), []);
  React.useLayoutEffect(() => {
    const r = rng(seed);
    const m = new THREE.Object3D();
    const col = new THREE.Color();
    let n = 0;
    for (let i = 0; i < count; i++) {
      const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0);
      if (avoidPath && Math.abs(x) < 1.4 && z > 1.5) continue;   // the stone path
      m.position.set(x, 0, z);
      m.rotation.set(0, r() * 6.28, 0);
      const sc = 0.8 + r() * 0.7;
      m.scale.set(sc, sc * (0.8 + r() * 0.5), sc);
      m.updateMatrix();
      ref.current.setMatrixAt(n, m.matrix);
      ref.current.setColorAt(n, col.set(['#6E9C46', '#7FAA4E', '#5E8A3C', '#8DB65A', '#6A9440'][Math.floor(r() * 5)]));
      n++;
    }
    ref.current.count = n;
    ref.current.instanceMatrix.needsUpdate = true;
  }, []);
  return <instancedMesh ref={ref} args={[geo, mat, count]} receiveShadow />;
};

const Fence = ({z = 22, x0 = -20, x1 = 20, gate = 1.7}) => {
  const g = useMemo(() => ({picket: box(0.34, 2.4, 0.14), tip: new THREE.ConeGeometry(0.25, 0.4, 4), rail: box(1, 0.2, 0.12), gatePost: box(0.5, 3.0, 0.5)}), []);
  const xs = [];
  for (let x = x0; x <= x1; x += 0.75) if (Math.abs(x) > gate) xs.push(x);
  return (
    <group position={[0, 0, z]}>
      {xs.map((x, i) => (
        <group key={i} position={[x, 1.2, 0]}>
          <Part geo={g.picket} color="#EFECE4" line={0.012} />
          <Part geo={g.tip} color="#EFECE4" line={0.01} position={[0, 1.4, 0]} rotation={[0, Math.PI / 4, 0]} />
        </group>
      ))}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Part geo={g.rail} color="#E2DED4" line={0.01} position={[s * (gate + (x1 - gate) / 2), 0.7, -0.1]} scale={[x1 - gate, 1, 1]} />
          <Part geo={g.rail} color="#E2DED4" line={0.01} position={[s * (gate + (x1 - gate) / 2), 1.8, -0.1]} scale={[x1 - gate, 1, 1]} />
          <Part geo={g.gatePost} color="#EFECE4" line={0.02} position={[s * gate, 1.5, 0]} />
        </group>
      ))}
      {/* the gate, swung half open */}
      <group position={[gate, 0, 0]} rotation={[0, 0.9, 0]}>
        {[0.4, 1.0, 1.6, 2.2, 2.8].map((x) => (
          <Part key={x} geo={g.picket} color="#EFECE4" line={0.012} position={[-x, 1.2, 0]} />
        ))}
        <Part geo={g.rail} color="#E2DED4" line={0.01} position={[-1.6, 0.8, -0.1]} scale={[3.2, 1, 1]} />
      </group>
    </group>
  );
};

export const MedBag = ({position = [1.6, 0, 12], rotation = [0, 0.5, 0], scale = 0.75}) => {
  const g = useMemo(() => ({bag: box(1.3, 0.8, 0.8), crossV: box(0.16, 0.5, 0.02), crossH: box(0.5, 0.16, 0.02), handle: new THREE.TorusGeometry(0.28, 0.05, 6, 16, Math.PI)}), []);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <Part geo={g.bag} color="#D8261E" line={0.025} position={[0, 0.4, 0]} />
      <Part geo={g.crossV} color="#FFFFFF" line={0} position={[0, 0.42, 0.41]} />
      <Part geo={g.crossH} color="#FFFFFF" line={0} position={[0, 0.42, 0.41]} />
      <Part geo={g.crossV} color="#FFFFFF" line={0} position={[0, 0.42, -0.41]} />
      <Part geo={g.crossH} color="#FFFFFF" line={0} position={[0, 0.42, -0.41]} />
      <Part geo={g.handle} color="#2A2A2A" line={0.008} position={[0, 0.8, 0]} />
    </group>
  );
};

const Tree = ({position}) => {
  const g = useMemo(() => ({trunk: cyl(0.45, 0.7, 7, 10), leaf: ball(2.6)}), []);
  return (
    <group position={position}>
      <Part geo={g.trunk} color="#6A4A34" line={0.03} position={[0, 3.5, 0]} />
      <Part geo={g.leaf} color="#3E6A36" line={0.04} position={[0, 8.2, 0]} />
      <Part geo={g.leaf} color="#4A7A3E" line={0.04} position={[1.6, 7.0, 0.8]} scale={0.75} />
      <Part geo={g.leaf} color="#355E30" line={0.04} position={[-1.5, 7.2, -0.6]} scale={0.7} />
    </group>
  );
};

const Clutter = () => {
  const g = useMemo(() => ({hose: new THREE.TorusGeometry(0.6, 0.12, 8, 24), bin: cyl(0.75, 0.6, 1.9, 14), lid: cyl(0.8, 0.8, 0.15, 14), mailPost: box(0.2, 2.4, 0.2), mailBox: box(0.7, 0.7, 1.3), flag: box(0.06, 0.5, 0.25)}), []);
  return (
    <group>
      {[0, 0.2, 0.4].map((y) => <Part key={y} geo={g.hose} color="#3E8A4E" line={0.01} position={[-7.5, 0.15 + y, 2.6]} rotation={[Math.PI / 2, 0, 0]} />)}
      <group position={[9.5, 0.75, 4.5]} rotation={[0, 0.6, Math.PI / 2]}>
        <Part geo={g.bin} color="#3A4A5A" line={0.02} />
        <Part geo={g.lid} color="#2E3A48" line={0.015} position={[0, 1.3, 0.4]} rotation={[0.4, 0, 0]} />
      </group>
      <group position={[5.2, 0, 21.2]}>
        <Part geo={g.mailPost} color="#6A4A34" line={0.015} position={[0, 1.2, 0]} />
        <Part geo={g.mailBox} color="#2F4A6A" line={0.02} position={[0, 2.6, 0]} />
        <Part geo={g.flag} color="#D8261E" line={0} position={[0.4, 2.9, -0.2]} />
      </group>
    </group>
  );
};

const Street = () => {
  const g = useMemo(() => ({road: box(120, 0.1, 10), walk: box(120, 0.2, 1.6), dash: box(2.4, 0.02, 0.25), curb: box(120, 0.25, 0.25)}), []);
  return (
    <group>
      <Part geo={g.walk} color="#B8B3AA" line={0.01} position={[0, 0.1, 23.2]} />
      <Part geo={g.road} color="#ffffff" map={asphaltTex()} line={0} position={[0, 0.02, 29]} />
      {Array.from({length: 18}, (_, i) => <Part key={i} geo={g.dash} color="#E8D27A" line={0} position={[-51 + i * 6, 0.09, 29]} />)}
      <Part geo={g.walk} color="#B8B3AA" line={0.01} position={[0, 0.1, 34.8]} />
    </group>
  );
};

// across the street: the hedge where the phone lands, a parked car, a street lamp, dark houses
const AcrossStreet = () => {
  const g = useMemo(() => ({hedge: new THREE.CapsuleGeometry(1.2, 2.6, 6, 12), carBody: box(5.6, 1.4, 2.6), carTop: box(3.2, 1.2, 2.3), wheel: cyl(0.6, 0.6, 0.4, 16), pole: cyl(0.12, 0.16, 7.5, 10), lamp: box(1.2, 0.5, 0.7), house: box(14, 11, 8), houseRoof: new THREE.ConeGeometry(10.5, 5, 4)}), []);
  return (
    <group>
      {[-9, -5.4, -1.8, 1.8, 5.4, 9].map((x, i) => (
        <Part key={x} geo={g.hedge} color={i % 2 ? '#3A6332' : '#2F5629'} line={0.03} position={[x, 1.25, 36.5]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 1.1]} />
      ))}
      <group position={[-11, 0, 31.4]}>
        <Part geo={g.carBody} color="#6E8AA8" line={0.03} position={[0, 1.1, 0]} />
        <Part geo={g.carTop} color="#5C7894" line={0.03} position={[-0.3, 2.3, 0]} />
        {[[-1.8, 1.3], [1.8, 1.3], [-1.8, -1.3], [1.8, -1.3]].map(([x, z], i) => <Part key={i} geo={g.wheel} color="#1E1E22" line={0.01} position={[x, 0.6, z]} rotation={[Math.PI / 2, 0, 0]} />)}
      </group>
      <group position={[11, 0, 35.2]}>
        <Part geo={g.pole} color="#2E3138" line={0.012} position={[0, 3.75, 0]} />
        <Part geo={g.lamp} color="#FFE2A8" emissive="#FFC46A" glow={1.2} line={0.015} position={[-0.4, 7.5, 0]} />
        <pointLight position={[-0.4, 7.0, 0]} color="#FFC46A" intensity={40} distance={22} decay={1.6} />
      </group>
      {/* the far-side houses now come from Neighbourhood */}
    </group>
  );
};

// ---------- the neighbourhood: rows of houses on both sides of the street, each with a yard and a fence ----------
const HOUSE_COLS = ['#8E9EB4', '#B49A86', '#9AAE92', '#C2B08A', '#A08EA8', '#86A2A8', '#B88A7E', '#A6A6A0'];
const NHouse = ({x, z, face = 1, seed = 1}) => {
  const v = useMemo(() => {
    const r = rng(seed * 97 + 3);
    return {col: HOUSE_COLS[Math.floor(r() * HOUSE_COLS.length)], w: 12 + r() * 4, h: r() > 0.5 ? 12 : 7.5, roof: ['#4B3B3E', '#3A4048', '#5A3A32'][Math.floor(r() * 3)], lit: [r() > 0.6, r() > 0.6, r() > 0.75, r() > 0.75], tree: r() > 0.45, tx: (r() - 0.5) * 10};
  }, [seed]);
  const g = useMemo(() => {
    const roof = new THREE.ExtrudeGeometry((() => { const sh = new THREE.Shape(); sh.moveTo(-v.w / 2 - 1, 0); sh.lineTo(v.w / 2 + 1, 0); sh.lineTo(0, 4.6); sh.closePath(); return sh; })(), {depth: 10.6, bevelEnabled: false});
    roof.translate(0, 0, -5.3);
    return {body: box(v.w, v.h, 9.6), roof, door: box(2.2, 4.2, 0.2), picket: box(0.3, 2.0, 0.12), rail: box(1, 0.18, 0.1)};
  }, [v.w, v.h]);
  const pickets = Array.from({length: 22}, (_, i) => -v.w / 2 - 2 + i * 0.85).filter((px) => Math.abs(px) > 1.6);
  return (
    <group position={[x, 0, z]} rotation={[0, face > 0 ? 0 : Math.PI, 0]}>
      <Part geo={g.body} color={v.col} line={0.04} position={[0, v.h / 2, 0]} />
      <Part geo={g.roof} color={v.roof} line={0.04} position={[0, v.h, 0]} />
      <Part geo={g.door} color="#5A3A2E" line={0.02} position={[0, 2.1, 4.85]} />
      <Window position={[-v.w * 0.3, 3.6, 4.85]} lit={v.lit[0]} curtain="#7A4A3A" />
      <Window position={[v.w * 0.3, 3.6, 4.85]} lit={v.lit[1]} curtain="#3E5E7E" />
      {v.h > 10 && <Window position={[-v.w * 0.3, 9.2, 4.85]} lit={v.lit[2]} />}
      {v.h > 10 && <Window position={[v.w * 0.3, 9.2, 4.85]} lit={v.lit[3]} />}
      {pickets.map((px, i) => <Part key={i} geo={g.picket} color="#E8E4DA" line={0.01} position={[px, 1.0, 27.9]} />)}
      <Part geo={g.rail} color="#DCD8CE" line={0.008} position={[0, 1.4, 27.8]} scale={[v.w + 4, 1, 1]} />
      {v.tree && <Tree position={[v.tx, 0, 18]} />}
    </group>
  );
};
const Neighbourhood = () => {
  const lots = useMemo(() => {
    const out = [];
    // our side of the street (houses face +z), skipping our own lot at x = 0
    [-84, -63, -42, -21, 21, 42, 63, 84].forEach((x, i) => out.push({x, z: -5.4, face: 1, seed: i + 1}));
    // the back row: the next street behind ours (backs of these houses face our back yard)
    [-73.5, -52.5, -31.5, -10.5, 10.5, 31.5, 52.5, 73.5].forEach((x, i) => out.push({x, z: -36, face: -1, seed: i + 70}));
    // the far side, behind the hedge row, facing the street
    [-84, -63, -42, -21, 0, 21, 42, 63, 84].forEach((x, i) => out.push({x, z: 63.4, face: -1, seed: i + 40}));
    return out;
  }, []);
  return (
    <group>
      {lots.map((l, i) => <NHouse key={i} {...l} />)}
      <Tufts count={14000} x0={-95} x1={-12} z0={0} z1={22} seed={21} avoidPath={false} />
      <Tufts count={14000} x0={12} x1={95} z0={0} z1={22} seed={22} avoidPath={false} />
    </group>
  );
};

// ---------- crowd zombies: a light version of the cast for the background (head, stick body, shirt, arms out) ----------
const SHIRTS = ['#9A7A3A', '#BDB8A8', '#3E5478', '#7A3A34', '#566650', '#5E5470', '#8A5A40'];   // dull, dirty colours
const CrowdZombie = ({position, rot, seed, walk = null}) => {
  const v = useMemo(() => { const r = rng(seed * 31 + 7); return {shirt: SHIRTS[Math.floor(r() * SHIRTS.length)], s: 0.85 + r() * 0.3, lean: 0.2 + r() * 0.25, arm: r()}; }, [seed]);
  const g = useMemo(() => ({head: new THREE.SphereGeometry(0.62, 20, 14), body: new THREE.CapsuleGeometry(0.36, 0.5, 4, 10), leg: cyl(0.05, 0.05, 1.7, 6), arm: cyl(0.045, 0.045, 1.1, 6)}), []);
  const sw = walk === null ? 0 : Math.sin(walk) * 0.35;
  return (
    <group position={position} rotation={[0, rot, 0]} scale={v.s}>
      {[-1, 1].map((k) => (
        <group key={k} position={[k * 0.15, 1.7, 0]} rotation={[k * sw, 0, 0]}>
          <mesh geometry={g.leg} position={[0, -0.85, 0]} castShadow><meshBasicMaterial color="#141414" /></mesh>
        </group>
      ))}
      <group position={[0, 1.7, 0]} rotation={[v.lean, 0, 0]}>
        <Part geo={g.body} color={v.shirt} line={0.03} position={[0, 0.55, 0]} />
        {[-1, 1].map((k) => <mesh key={k} geometry={g.arm} position={[k * 0.32, 1.0, 0.45]} rotation={[1.25 + (k > 0 ? v.arm * 0.4 : 0), 0, 0]}><meshBasicMaterial color="#141414" /></mesh>)}
        <Part geo={g.head} color="#4E7A3E" line={0.04} position={[0, 1.55, 0.15]} />
      </group>
    </group>
  );
};

// story clock for the crowd (seconds of narration): turn to the phone, walk to it, freeze, turn back, rush the house
export const PL_T = {turn: 31.04, stop: 43.3, back: 49.97, run: 51.98, phone: [3, 36.5]};
const face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
const lerpAng = (a, b, k) => { let d = ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI; return a + d * k; };
const ease = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
const crowdPose = (z, t, i) => {
  let [x, , zz] = z.p;
  let rot = z.rot, walk = null;
  const T = PL_T;
  // idle: a slow wander and sway
  x += 0.4 * Math.sin(t * 0.25 + i);
  zz += 0.3 * Math.cos(t * 0.21 + i * 1.3);
  if (t > T.turn) {
    const toPhone = face(x, zz, T.phone[0], T.phone[1]);
    rot = lerpAng(rot, toPhone, ease((t - T.turn - (i % 7) * 0.08) / 0.6));
    const go = Math.max(0, Math.min(t, T.stop) - T.turn - 0.5);
    const dx = T.phone[0] - x, dz = T.phone[1] - zz, d = Math.hypot(dx, dz);
    const step = Math.min(go * 0.9, Math.max(0, d - 3));
    x += (dx / d) * step; zz += (dz / d) * step;
    if (t < T.stop) walk = t * 3.2 + i;
  }
  if (t > T.back) {
    const toHouse = face(x, zz, 0, 10);
    rot = lerpAng(rot, toHouse, ease((t - T.back - (i % 9) * 0.15) / 0.5));
  }
  if (t > T.run) {
    const run = (t - T.run) * 3.4;
    const tx = Math.max(-20, Math.min(20, x * 0.6)), tz = 24;      // they pile up along our fence
    const dx = tx - x, dz = tz - zz, d = Math.hypot(dx, dz) || 1;
    const step = Math.min(run, Math.max(0, d - 0.6));
    x += (dx / d) * step; zz += (dz / d) * step;
    if (step < d - 0.6) walk = t * 7 + i;
  }
  return {p: [x, 0, zz], rot, walk};
};
export const Crowd = ({count = 120, t = null}) => {
  const zs = useMemo(() => {
    const r = rng(77);
    const out = [];
    for (let i = 0; i < count; i++) {
      let x = (r() - 0.5) * (r() < 0.6 ? 90 : 180);   // most of them where the camera sees them
      const u = r();
      const z = u < 0.45 ? 23.5 + r() * 11 : u < 0.8 ? 2 + r() * 19 : 37 + r() * 20;
      if (Math.abs(x) < 22 && z < 22.5) x += x < 0 ? -24 : 24;   // never inside our own fence
      if (x > -15 && x < -7 && z > 29 && z < 34) x += 10;          // never on the parked car
      out.push({p: [x, 0, z], rot: r() * 6.28, seed: i + 1});
    }
    return out;
  }, [count]);
  return (
    <group>
      {zs.map((z, i) => {
        const P = t === null ? {p: z.p, rot: z.rot, walk: null} : crowdPose(z, t, i);
        return <CrowdZombie key={i} position={P.p} rot={P.rot} seed={z.seed} walk={P.walk} />;
      })}
    </group>
  );
};

// the whole set, with dusk light. Put characters and the phone in as children.
export const YardSet = ({children, sunShadow = true, house = {}, crowdT = null}) => {
  const stones = useMemo(escapeStones, []);
  const stoneGeo = useMemo(() => cyl(0.9, 0.95, 0.18, 9), []);
  return (
    <ToonCtx.Provider value={true}>
      <mesh scale={[400, 400, 400]}>
        <sphereGeometry args={[1, 32, 16]} />
        <meshBasicMaterial map={skyTex()} side={THREE.BackSide} fog={false} />
      </mesh>
      <fog attach="fog" args={['#2E3350', 60, 170]} />
      <hemisphereLight args={['#8C9CC8', '#3A3226', 1.15]} />
      <directionalLight position={[-30, 22, -40]} color="#FFB27A" intensity={1.6} castShadow={sunShadow} shadow-mapSize={[2048, 2048]} shadow-camera-left={-40} shadow-camera-right={40} shadow-camera-top={40} shadow-camera-bottom={-20} shadow-camera-far={140} />
      <directionalLight position={[20, 30, 40]} color="#9AA8D8" intensity={0.5} />
      {/* warm spill from the house windows onto the porch and yard */}
      <pointLight position={[0, 3.5, 2.5]} color="#FFB85C" intensity={18} distance={14} decay={1.6} />
      <pointLight position={[5.2, 3.6, 1.5]} color="#FFB85C" intensity={10} distance={10} decay={1.6} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[400, 400]} />
        <meshToonMaterial color="#ffffff" map={lawnTex()} />
      </mesh>
      <Tufts />
      {stones.map((s, i) => <Part key={i} geo={stoneGeo} color={i % 2 ? '#9A968E' : '#ABA79E'} line={0.015} position={[s.x, 0.09, s.z]} rotation={[0, s.a, 0]} scale={[s.s, 1, s.s * 0.8]} />)}
      <House {...house} />
      <Fence />
      <Tree position={[-12, 0, 12]} />
      <Clutter />
      <Street />
      <AcrossStreet />
      <Neighbourhood />
      <Crowd t={crowdT} />
      {children}
    </ToonCtx.Provider>
  );
};
