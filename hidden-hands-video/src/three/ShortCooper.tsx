// @ts-nocheck
// Episode 5 Short (9:16): "This man hijacked a plane for $200,000. Then he disappeared." (D.B. Cooper, 1971)
// Shot plan: episode-05-dbcooper/ep05-assets-and-shots.md; every shot starts on its cue word (ep05-captions.json).
// Sets are modelled in METRES inside <group scale={S}>; characters stand in world units (1 m = S units).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {makeShort} from './ShortEngine';
import {CabinSet, ROW_X, SEAT_Z} from './CabinSet';
import {AirportSet, Suitcase} from './AirportSet';
import {FlightNight, ForestSearch, RiverBank1980, Dog, ALT, hillH} from './NightSets';
import {Jet} from './CooperJets';
import {Briefcase, MoneyBag, Parachute} from './CooperProps';
import {PROP_SCALE, Cadillac} from './ATMProps';
import {Toon4, LOOKS4} from './toon4';
import {Box, tex, rng, signTex, drawClouds} from './BrazilSets';
import {canvasTex, ToonCtx} from './toon3d';
import {EnvLight, LitWorld, SpotKey} from './materials4';
import {SeatBlock4} from './CabinRow4';
import {CooperLayers, cooperLook4} from './CooperOutfit4';
import {Toon5, LOOKS5} from './Toon5';
// cast style switch: 'pl' = the Panic Lab hero-boy style (Toon5), set by the ShortCooperPL test composition
const PL = () => typeof globalThis !== 'undefined' && globalThis.__HH_CAST === 'pl';
const look5 = (L) => (typeof L === 'string' ? LOOKS5[L] || LOOKS5.dealer : L.outfit === 'stewardess' ? {...LOOKS5.attendant, coat: L.coat, sleeve: L.sleeve, hatColor: L.hatColor || L.coat} : L.outfit === 'pilot' ? {...LOOKS5.pilot, hat: L.hat ? 'captain' : null} : LOOKS5.dealer);
import CAPTIONS from './coop_captions.json';

const S = PROP_SCALE;
const c01 = (x) => Math.max(0, Math.min(1, x));
const sm = (x) => x * x * (3 - 2 * x);
const lerp = (a, b, k) => a + (b - a) * k;
const face = (dx, dz) => Math.atan2(dx, dz); // Toon4 faces +z; rotation y that faces direction (dx, dz)
const K = (u, p, t, fov) => [u, p.map((v) => v * S), t.map((v) => v * S), fov];
const KC = (u, p, t, fov) => [...K(u, p, t, fov), true]; // a hard cut inside a shot
const add = (p, dx = 0, dy = 0, dz = 0) => [p[0] + dx, p[1] + dy, p[2] + dz];

// shot starts (s), cue words from ep05-captions.json
const STARTS = [0, 1.45, 4.11, 5.62, 8.5, 12.05, 13.93, 15.11, 17.43, 18.92, 23.47, 26.37, 28.06, 29.49, 35.12, 38.11, 39.91, 41.65, 43.44, 46.45, 48.47, 49.38, 51.49, 53.53, 55.69, 61.05, 62.51, 63.76, 66.19, 67.31];
const END = 70.0;
const T = (i, u) => lerp(STARTS[i], i + 1 < STARTS.length ? STARTS[i + 1] : END, u);
// the flight: the jet moves along +x at SPD m/s from x = 0 at the start of shot 19 ("Somewhere over...")
const SPD = 8;
const PX = (t) => SPD * (t - 43.44);
// rear airstair geometry (727: hinge under the tail at local x -14.1, 1.45 m below the fuselage centre, which flies at ALT)
const stairPt = (px, d, open = 1) => {
  const a = open * 0.66;
  return [px - 14.1 - d * Math.cos(a), ALT - 1.45 - d * Math.sin(a) + 0.12];
};

// ---------- textures and small story props (metres) ----------
const billTex = (rot = false) =>
  tex('bill20' + (rot ? 'rot' : ''), 256, 110, (c, w, h) => {
    c.fillStyle = rot ? '#A6AE8A' : '#A9CC92';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = rot ? '#6A6E50' : '#2F5A3A';
    c.lineWidth = 6;
    c.strokeRect(6, 6, w - 12, h - 12);
    c.fillStyle = rot ? 'rgba(90,96,70,0.5)' : 'rgba(78,110,78,0.45)';
    c.beginPath();
    c.ellipse(w / 2, h / 2, 30, 36, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = rot ? '#5A5E44' : '#2F5A3A';
    c.font = 'bold 30px Arial';
    c.fillText('20', 16, 40);
    c.fillText('20', w - 52, h - 16);
    if (rot) {
      // rot: brown water stains and torn edges
      const r = rng(8);
      for (let i = 0; i < 14; i++) {
        c.fillStyle = `rgba(110,80,40,${0.15 + r() * 0.25})`;
        c.beginPath();
        c.arc(r() * w, r() * h, 6 + r() * 22, 0, Math.PI * 2);
        c.fill();
      }
    }
  });
const MoneyStack = ({position, rotation = [0, 0, 0], rot = false}) => (
  <group position={position} rotation={rotation} userData={{name: 'money stack'}}>
    <Box size={[0.156, 0.045, 0.066]} position={[0, 0.0225, 0]} color={rot ? '#9AA27E' : '#86AE70'} line={0.003} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0458, 0]}>
      <planeGeometry args={[0.152, 0.064]} />
      <meshToonMaterial map={billTex(rot)} />
    </mesh>
    <Box size={[0.03, 0.047, 0.068]} position={[0, 0.0225, 0]} color={rot ? '#9A7A4A' : '#F4EEDC'} line={0} />
  </group>
);
// black clip-on tie left on the seat: a knot, a blade widening to a point, the silver clip
const tieShape = (() => {
  const sh = new THREE.Shape();
  sh.moveTo(0, 0.018);
  sh.lineTo(0.3, 0.04);
  sh.lineTo(0.34, 0);
  sh.lineTo(0.3, -0.04);
  sh.lineTo(0, -0.018);
  sh.closePath();
  return new THREE.ShapeGeometry(sh);
})();
const Tie = ({position, rotation = [0, 0, 0]}) => (
  <group position={position} rotation={rotation} userData={{name: 'tie'}}>
    <mesh geometry={tieShape} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]}>
      <meshToonMaterial color="#202028" side={THREE.DoubleSide} />
    </mesh>
    <mesh geometry={tieShape} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]} scale={[1.04, 1.18, 1]}>
      <meshBasicMaterial color="#000000" side={THREE.DoubleSide} />
    </mesh>
    <Box size={[0.05, 0.022, 0.05]} position={[-0.02, 0.012, 0]} color="#2A2A34" line={0.003} />
    <Box size={[0.012, 0.024, 0.06]} position={[0.002, 0.014, 0]} color="#C9CED6" line={0} />
  </group>
);
// the bomb case: lid, dark lining, six taped red sticks, a lantern battery, three coloured wires
const wire = (pts, r = 0.0045) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), 24, r, 6, false);
const WIRES = [
  [[[0.13, 0.19, 0.06], [0.1, 0.24, 0.0], [0.02, 0.2, -0.04], [-0.02, 0.17, -0.06]], '#C8323A'],
  [[[0.17, 0.19, 0.06], [0.16, 0.25, -0.02], [0.06, 0.21, -0.09], [0.0, 0.17, -0.1]], '#2F64B5'],
  [[[0.15, 0.17, 0.11], [0.06, 0.2, 0.12], [-0.06, 0.19, 0.04], [-0.1, 0.17, -0.02]], '#E8C33A'],
];
const BombCase = ({open = 0}) => {
  const wg = useMemo(() => WIRES.map(([pts, col]) => [wire(pts), col]), []);
  return (
    <group userData={{name: 'briefcase'}}>
      <Box size={[0.46, 0.08, 0.34]} position={[0, 0.04, 0]} color="#3A2A1E" line={0.006} />
      <Box size={[0.44, 0.004, 0.32]} position={[0, 0.082, 0]} color="#2A1E26" line={0} />
      <group position={[0, 0.08, -0.17]} rotation={[-open * 1.8, 0, 0]}>
        <Box size={[0.46, 0.06, 0.34]} position={[0, 0.03, 0.17]} color="#3A2A1E" line={0.006} />
        <Box size={[0.44, 0.004, 0.32]} position={[0, -0.002, 0.17]} color="#2A1E26" line={0} />
        <Box size={[0.08, 0.02, 0.03]} position={[0, 0.04, 0.33]} color="#C9A24A" line={0.002} />
      </group>
      {open > 0.25 && (
        <group>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <mesh key={i} position={[-0.06, 0.106 + (i > 2 ? 0.042 : 0), -0.11 + (i % 3) * 0.045 + (i > 2 ? 0.022 : 0)]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.022, 0.022, 0.22, 14]} />
              <meshToonMaterial color="#C8323A" />
            </mesh>
          ))}
          {[-0.13, 0.01].map((x) => (
            <Box key={x} size={[0.022, 0.1, 0.16]} position={[x, 0.125, -0.065]} color="#18181C" line={0} />
          ))}
          <Box size={[0.085, 0.1, 0.085]} position={[0.15, 0.13, 0.08]} color="#1E1E22" line={0.004} />
          <Box size={[0.087, 0.035, 0.087]} position={[0.15, 0.13, 0.08]} color="#E8C33A" line={0} />
          {[0.13, 0.17].map((x) => (
            <mesh key={x} position={[x, 0.19, 0.06]}>
              <cylinderGeometry args={[0.007, 0.007, 0.025, 8]} />
              <meshToonMaterial color="#C9CED6" />
            </mesh>
          ))}
          {wg.map(([g, col], i) => (
            <mesh key={i} geometry={g}>
              <meshToonMaterial color={col} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};
const Glass = ({fill = 0.6}) => (
  <group userData={{name: 'glass'}}>
    <mesh position={[0, 0.05, 0]}>
      <cylinderGeometry args={[0.035, 0.03, 0.1, 16, 1, true]} />
      <meshStandardMaterial color="#E8F0FF" transparent opacity={0.35} roughness={0.1} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, 0.05 * fill, 0]}>
      <cylinderGeometry args={[0.031, 0.029, 0.1 * fill, 16]} />
      <meshToonMaterial color="#B87A2A" transparent opacity={0.85} />
    </mesh>
  </group>
);
const paperTex = (key, w, h, lines, opts = {}) =>
  canvasTex(w, h, (c) => {
    c.fillStyle = opts.bg || '#F7F3E6';
    c.fillRect(0, 0, w, h);
    if (opts.ruled) {
      c.strokeStyle = 'rgba(60,110,200,0.35)';
      c.lineWidth = 2;
      for (let y = 60; y < h; y += 46) {
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(w, y);
        c.stroke();
      }
    }
    lines.forEach(([txt, x, y, size, col, font]) => {
      c.fillStyle = col || '#1E2A5A';
      c.font = `${font || 'italic bold'} ${size}px ${opts.hand ? '"Comic Sans MS", "Segoe Print", cursive' : 'Arial'}`;
      c.fillText(txt, x, y);
    });
  });
const Note = ({open = 1}) => {
  const t = useMemo(
    () => paperTex('note', 300, 220, [['Miss,', 20, 50, 34], ['I have a bomb', 20, 100, 34], ['in my briefcase.', 20, 150, 34]], {hand: true}),
    []
  );
  return (
    <mesh rotation={[-0.6, 0, 0]} scale={[1, open, 1]} userData={{name: 'note'}}>
      <planeGeometry args={[0.16, 0.12]} />
      <meshBasicMaterial map={t} side={THREE.DoubleSide} />
    </mesh>
  );
};
const NOTEPAD = ['$200,000', 'in $20 bills'];
const Notepad = ({chars = 99}) => {
  const t = useMemo(() => {
    let left = chars;
    const lines = NOTEPAD.map((s, i) => {
      const part = s.slice(0, Math.max(0, left));
      left -= s.length;
      return [part, 24, 110 + i * 92, i ? 50 : 62, '#1E2A5A'];
    });
    return paperTex('pad', 360, 300, lines, {hand: true, ruled: true});
  }, [chars]);
  return (
    <group userData={{name: 'notepad'}}>
      <Box size={[0.17, 0.006, 0.14]} position={[0, -0.004, 0]} color="#8A5A2A" line={0.002} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}>
        <planeGeometry args={[0.16, 0.13]} />
        <meshBasicMaterial map={t} />
      </mesh>
    </group>
  );
};
// the blade points forward and down, away from his body (a +x tilt swung the handle back into his chest)
const ToyShovel = () => (
  <group rotation={[-0.6, 0, 0]}>
    <Box size={[0.04, 0.5, 0.04]} position={[0, -0.2, 0]} color="#E8C33A" line={0.004} />
    <Box size={[0.16, 0.16, 0.04]} position={[0, -0.48, 0]} color="#C8323A" line={0.004} />
  </group>
);
// the canopy: eight gores, tan and white, with lines down to the harness
const canopyTex = () =>
  tex('canopy', 256, 64, (c, w, h) => {
    for (let i = 0; i < 8; i++) {
      c.fillStyle = i % 2 ? '#EDE6D2' : '#C9A869';
      c.fillRect((i * w) / 8, 0, w / 8, h);
    }
  });
// the canopy grows from his raised hands (y 2.05 m), so even half-open it never dips into his head or body
const Canopy = ({open = 1}) => (
  <group position={[0, 2.05, 0]} scale={[0.25 + 0.75 * open, 0.35 + 0.65 * open, 0.25 + 0.75 * open]}>
  <group position={[0, -2.05, 0]}>
    <mesh position={[0, 4.6, 0]}>
      <sphereGeometry args={[3.2, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2.4]} />
      <meshToonMaterial map={canopyTex()} side={THREE.DoubleSide} />
    </mesh>
    {Array.from({length: 8}).map((_, i) => {
      const a = (i / 8) * Math.PI * 2;
      const top = new THREE.Vector3(Math.cos(a) * 3.0, 5.4, Math.sin(a) * 3.0);
      const bot = new THREE.Vector3(0, 2.05, 0);
      const mid = top.clone().add(bot).multiplyScalar(0.5);
      const len = top.distanceTo(bot);
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), top.clone().sub(bot).normalize());
      return (
        <mesh key={i} position={mid} quaternion={q}>
          <cylinderGeometry args={[0.012, 0.012, len, 4]} />
          <meshBasicMaterial color="#2A2A2A" />
        </mesh>
      );
    })}
  </group>
  </group>
);

// ---------- a person from a state object (x, y, z in metres) ----------
// ---------- the USER-APPROVED lit-world look (17 Nov 2026; skill hidden-hands-asset-design section 0) ----------
const SKIN = '#E8D5C5'; // shaded cream; also drops Toon4's default skin glow (emissive 0.28 -> 0.05)
const skinned = (L) => (L.skin ? L : {...L, skin: SKIN});
// sets and props: PBR, no ink, environment light, soft shadows; people stay drawn (toon + ink) outside it
const LitSet = ({children, env = 0.35}) => (
  <>
    <EnvLight intensity={env} />
    <ToonCtx.Provider value={false}>
      <LitWorld>{children}</LitWorld>
    </ToonCtx.Provider>
  </>
);
const Person = ({p, t}) => {
  if (!p || p.hide) return null;
  if (PL())
    return (
      <Toon5 look={look5(p.look)} expr={p.expr || 'neutral'} armR={p.armR || 'down'} armL={p.armL || 'down'} position={[p.x * S, (p.y ?? 0) * S, p.z * S]} rotation={p.r3 || [0, p.rot || 0, 0]} seated={!!p.seated} seatH={p.seatH ?? 1.08} scale={p.scale || 1} walk={p.walk ?? null} lean={p.lean || 0} headTurn={p.head || [0, 0, 0]} t={t + (p.seed || 0)} propR={p.propR || null} propL={p.propL || null} tool={p.tool || null} gripR={p.gripR || null} gripL={p.gripL || null} who={typeof p.look === 'string' ? p.look : p.who || 'person'} />
    );
  const isCooper = p.look === 'cooper';
  const base = typeof p.look === 'string' ? LOOKS4[p.look] : p.look;
  const look = isCooper ? cooperLook4(SKIN) : skinned(base);
  const pos = [p.x * S, (p.y ?? 0) * S, p.z * S];
  const tool = isCooper ? (
    <>
      <CooperLayers t={t + (p.seed || 0)} position={pos} headTurn={p.head || [0, 0, 0]} />
      {p.tool || null}
    </>
  ) : (
    p.tool || null
  );
  return (
    <Toon4
      look={look}
      expr={p.expr || 'neutral'}
      armR={p.armR || 'down'}
      armL={p.armL || 'down'}
      position={pos}
      rotation={p.r3 || [0, p.rot || 0, 0]}
      seated={!!p.seated}
      seatH={p.seatH ?? 1.08}
      scale={p.scale || 1}
      walk={p.walk ?? null}
      lean={p.lean || 0}
      headTurn={p.head || [0, 0, 0]}
      t={t + (p.seed || 0)}
      propR={p.propR || null}
      propL={p.propL || null}
      tool={tool}
      gripR={p.gripR || null}
      gripL={p.gripL || null}
      who={typeof p.look === 'string' ? p.look : p.who || 'person'}
    />
  );
};
const People = ({people, t}) => (
  <>
    {people.map((p, i) => (
      <Person key={i} p={p} t={t} />
    ))}
  </>
);
const inHand = (node, pos = [0, 0, 0], rot = [0, 0, 0]) => (
  <group position={pos} rotation={rot} scale={S}>
    {node}
  </group>
);

// ---------- CABIN ----------
const CX = ROW_X(18), CZ = SEAT_Z.E; // Cooper's seat 18E
const SITTERS = ['dealer', 'neighbour', 'recruiter', 'engineerA', 'engineerC', 'fakeboss', 'owner', 'judge', 'fbi'];
const SEATED = (() => {
  const r = rng(12);
  const out = [];
  for (let row = 2; row <= 20; row++)
    for (const L of ['A', 'C', 'D', 'F'])
      if (r() < 0.38 && !(row >= 15 && row <= 20 && 'DF'.includes(L)) && !(row >= 15 && row <= 17 && 'C'.includes(L)) && row !== 18)
        out.push([row, L, SITTERS[Math.floor(r() * SITTERS.length)]]);
  return out;
})();
const cooperSeat = (o = {}) => ({look: 'cooper', x: CX - 0.05, z: CZ, rot: Math.PI / 2, seated: true, scale: 0.92, armR: 'desk', armL: 'desk', seed: 5, ...o});
const NEW_ROWS = [15, 16, 17, 18, 19, 20];
const ROW_SKIP = NEW_ROWS.flatMap((r) => [r + '_-1', r + '_1']);
const CAMERA_GAP = ['16_1', '17_1'];
const CabinScene = ({f, people = [], extra = null, glow = 0.8, keyPos = [CX + 0.9, 1.9, 0.3], keyI = 7, passengers = true}) => (
  <>
    <LitSet>
      <CabinSet glow={glow * 0.6} extra={extra} skip={ROW_SKIP} />
      <group scale={S}>
        {NEW_ROWS.map((r) =>
          [-1, 1].map((sd) => (CAMERA_GAP.includes(r + '_' + sd) ? null : <SeatBlock4 key={r + '_' + sd} x={ROW_X(r)} side={sd} row={r} belts={r === 18 ? (sd > 0 ? ['F'] : ['A', 'B', 'C']) : []} />))
        )}
      </group>
    </LitSet>
    {passengers &&
      SEATED.map(([row, L, look], i) => (
        PL() ? (
          <Toon5 key={i} look={look5(look)} expr={i % 4 ? 'neutral' : 'worried'} seated position={[(ROW_X(row) - 0.05) * S, 0, SEAT_Z[L] * S]} rotation={[0, Math.PI / 2, 0]} scale={0.92} t={f + i * 13} who={look} />
        ) : (
        <Toon4 key={i} look={skinned(LOOKS4[look])} expr={i % 4 ? 'neutral' : 'worried'} seated position={[(ROW_X(row) - 0.05) * S, 0, SEAT_Z[L] * S]} rotation={[0, Math.PI / 2, 0]} scale={0.92} t={f + i * 13} />
        )
      ))}
    <People people={people} t={f} />
    {/* face key: soft, off to the side (approved 3.5 at the old 9) */}
    <pointLight position={keyPos.map((v) => v * S)} color="#FFE2B8" intensity={keyI * 0.4} distance={14} decay={1.3} />
    {/* the reading light above 18E: the shadow-casting practical, aimed at the props, not the head */}
    <SpotKey position={[(CX + 0.3) * S, 1.78 * S, CZ * S]} target={[(CX + 0.45) * S, 0.6 * S, CZ * S]} angle={0.45} penumbra={0.8} color="#FFD9A0" intensity={12} distance={8} decay={1.2} castShadow shadow-mapSize={[2048, 2048]} shadow-radius={6} shadow-bias={-0.0005} />
  </>
);

// ---------- TICKET COUNTER (Portland terminal, inside) ----------
const terrazzo = (rep) =>
  tex('terrazzo', 256, 256, (c, w, h) => {
    const r = rng(4);
    c.fillStyle = '#D9CDB4';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      c.fillStyle = ['rgba(120,90,60,0.35)', 'rgba(255,255,255,0.5)', 'rgba(60,60,60,0.25)'][i % 3];
      c.fillRect(r() * w, r() * h, 3, 3);
    }
    c.strokeStyle = 'rgba(140,110,80,0.5)';
    c.lineWidth = 3;
    c.strokeRect(0, 0, w, h);
  }, rep);
const boardTex = () =>
  tex('departures', 512, 256, (c, w, h) => {
    c.fillStyle = '#15171C';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#F2C230';
    c.font = 'bold 30px Arial';
    c.fillText('DEPARTURES', 20, 40);
    c.font = 'bold 26px Courier New';
    c.fillStyle = '#F4F1E8';
    [['305', 'SEATTLE', '2:50', 'ON TIME'], ['118', 'BOISE', '3:15', 'ON TIME'], ['442', 'SAN FRANCISCO', '3:40', 'DELAYED'], ['210', 'SPOKANE', '4:05', 'ON TIME']].forEach((r, i) => {
      c.fillText(r[0], 20, 90 + i * 42);
      c.fillText(r[1], 90, 90 + i * 42);
      c.fillText(r[2], 330, 90 + i * 42);
      c.fillStyle = r[3] === 'DELAYED' ? '#E8604A' : '#7AD27A';
      c.fillText(r[3], 410, 90 + i * 42);
      c.fillStyle = '#F4F1E8';
    });
  });
const turkeyTex = () =>
  tex('turkeyPoster', 256, 360, (c, w, h) => {
    c.fillStyle = '#E8B05A';
    c.fillRect(0, 0, w, h);
    ['#B8562A', '#C8323A', '#E8C33A', '#8A5A2A', '#B8562A'].forEach((col, i) => {
      c.fillStyle = col;
      c.beginPath();
      c.ellipse(w / 2 + (i - 2) * 34, 150, 26, 80, (i - 2) * 0.35, 0, Math.PI * 2);
      c.fill();
    });
    c.fillStyle = '#6E3A1E';
    c.beginPath();
    c.ellipse(w / 2, 200, 52, 58, 0, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.arc(w / 2, 130, 26, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#C8323A';
    c.fillRect(w / 2 + 6, 136, 10, 22);
    c.fillStyle = '#3A1E10';
    c.font = 'bold 30px Arial';
    c.textAlign = 'center';
    c.fillText('HAPPY', w / 2, 300);
    c.fillText('THANKSGIVING', w / 2, 336);
  });
// paper fibre and a little handling wear, drawn over any paper canvas
const paperWear = (c, w, h, seed = 3) => {
  const r = rng(seed);
  for (let i = 0; i < Math.floor(w * h / 60); i++) {
    c.fillStyle = r() > 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(120,100,70,0.08)';
    c.fillRect(r() * w, r() * h, 1 + r() * 2, 1);
  }
  for (let i = 0; i < 6; i++) {
    const x = r() * w, y = r() * h, rad = 20 + r() * 60;
    const g = c.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, 'rgba(150,120,80,0.08)');
    g.addColorStop(1, 'rgba(150,120,80,0)');
    c.fillStyle = g;
    c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
};
const ticketTex = () =>
  tex('ticket', 400, 200, (c, w, h) => {
    c.fillStyle = '#F4EEDC';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#1F3B7A';
    c.fillRect(0, 0, w, 44);
    c.fillStyle = '#F4F1E8';
    c.font = 'bold 26px Arial';
    c.fillText('NORTHSTAR AIRLINES', 16, 31);
    c.fillStyle = '#3A3A44';
    c.font = 'bold 18px Arial';
    c.fillText('FLIGHT 305', 16, 74);
    c.fillText('PORTLAND  >  SEATTLE', 150, 74);
    c.fillText('NOV 24 1971', 16, 100);
    c.fillText('PASSENGER:', 16, 140);
    c.fillStyle = '#1E2A5A';
    c.font = 'italic bold 38px "Comic Sans MS", "Segoe Print", cursive';
    c.fillText('Dan Cooper', 150, 150);
    c.strokeStyle = '#B8562A';
    c.setLineDash([6, 6]);
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(w - 70, 0);
    c.lineTo(w - 70, h);
    c.stroke();
    paperWear(c, w, h, 7);
  });
const CounterScene = ({f, people = [], extra = null}) => (
  <group>
  <LitSet>
    <color attach="background" args={['#E8C8A0']} />
    <fog attach="fog" args={['#EBC8A0', 60, 260]} />
    <hemisphereLight args={['#FFF0DC', '#6A5A4A', 0.9]} />
    <directionalLight position={[-60, 40, 120]} intensity={1.6} color="#FFC890" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-40} shadow-camera-right={40} shadow-camera-top={40} shadow-camera-bottom={-40} />
    <pointLight position={[0, 3.2 * S, -1 * S]} color="#FFF2D8" intensity={30} distance={30} decay={1.3} />
    <group scale={S}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[16, 16]} />
        <meshToonMaterial map={terrazzo([6, 6])} />
      </mesh>
      <Box size={[16, 3.8, 0.12]} position={[0, 1.9, -3]} color="#E4D8C0" line={0.02} />
      <Box size={[16, 0.25, 0.14]} position={[0, 0.12, -2.94]} color="#8A5A3A" line={0.01} />
      <mesh position={[-1.2, 2.75, -2.93]}>
        <planeGeometry args={[4.2, 0.6]} />
        <meshBasicMaterial map={signTex('NORTHSTAR AIRLINES', '#1F3B7A', '#F4F1E8', 1024, 140, 92)} />
      </mesh>
      <Box size={[2.0, 1.0, 0.08]} position={[2.6, 2.45, -2.92]} color="#15171C" line={0.01} />
      <mesh position={[2.6, 2.45, -2.875]}>
        <planeGeometry args={[1.9, 0.92]} />
        <meshBasicMaterial map={boardTex()} toneMapped={false} />
      </mesh>
      <mesh position={[-4.4, 1.7, -2.93]}>
        <planeGeometry args={[0.8, 1.12]} />
        <meshToonMaterial map={turkeyTex()} />
      </mesh>
      {/* the counter: 1970s orange front, cream top, a ticket printer and a baggage scale */}
      <Box size={[5.2, 1.05, 0.66]} position={[0, 0.525, -1.5]} color="#C8642A" line={0.015} />
      <Box size={[5.3, 0.04, 0.72]} position={[0, 1.07, -1.5]} color="#EDE6D2" line={0.01} />
      <Box size={[0.36, 0.22, 0.3]} position={[1.0, 1.2, -1.65]} color="#6E747C" line={0.008} />
      <Box size={[0.3, 0.02, 0.12]} position={[1.0, 1.32, -1.7]} color="#F4EEDC" line={0} />
      <Box size={[0.8, 0.12, 0.6]} position={[-1.9, 0.06, -0.95]} color="#8A929C" line={0.008} />
      <Box size={[0.3, 0.3, 0.06]} position={[-1.9, 1.25, -1.2]} color="#E8ECF0" line={0.006} />
      {/* the big window wall behind the passengers, the jets outside */}
      {Array.from({length: 9}).map((_, i) => (
        <Box key={i} size={[0.12, 3.8, 0.12]} position={[-8 + i * 2, 1.9, 6]} color="#3A3D45" line={0.01} />
      ))}
      <Box size={[16, 0.14, 0.14]} position={[0, 3.8, 6]} color="#3A3D45" line={0.01} />
      <Box size={[16, 0.6, 0.14]} position={[0, 0.3, 6]} color="#3A3D45" line={0.01} />
      <mesh position={[0, 2.0, 6]}>
        <planeGeometry args={[16, 3.4]} />
        <meshStandardMaterial color="#BFD4E8" transparent opacity={0.12} roughness={0.05} depthWrite={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 80]}>
        <planeGeometry args={[300, 140]} />
        <meshToonMaterial color="#8E8A84" />
      </mesh>
      <Jet kind="727" livery="northstar" position={[-4, 0, 34]} rotation={[0, 0.25, 0]} />
      <Jet kind="dc9" livery="pacific" position={[34, 0, 52]} rotation={[0, -0.2, 0]} />
      {/* waiting-area seat rows */}
      {[2.2, 3.6].map((z) =>
        Array.from({length: 7}).map((_, i) => (
          <group key={z + '_' + i} position={[-5 + i * 0.6, 0, z]}>
            <Box size={[0.5, 0.08, 0.48]} position={[0, 0.45, 0]} color="#E8862A" line={0.006} />
            <Box size={[0.5, 0.45, 0.08]} position={[0, 0.72, -0.22]} color="#E8862A" line={0.006} />
          </group>
        ))
      )}
      {extra}
    </group>
  </LitSet>
    <People people={people} t={f} />
  </group>
);
const clerk = (o = {}) => ({look: {...LOOKS4.attendant, coat: '#1F3B7A', sleeve: '#1F3B7A', scarf: '#E8C33A', hatColor: '#1F3B7A', hairColor: '#3A2A1E'}, x: 0.75, z: -2.2, rot: 0, seed: 30, ...o});
// a suitcase carried by its handle: handle top on the hand's underside, long side along the walk, clear of the body
const CarryCase = ({color}) => (
  <group position={[0.15, -0.14, 0]} rotation={[0, Math.PI / 2, 0]}>
    <Suitcase color={color} />
  </group>
);
const hall = [
  {look: 'neighbour', x: -4.4, z: 2.2, rot: 0, seated: true, seed: 3},
  {look: 'recruiter', x: -3.2, z: 2.2, rot: 0, seated: true, seed: 8, expr: 'happy'},
  {look: 'judge', x: -2.0, z: 3.6, rot: 0, seated: true, seed: 12},
  {look: 'dealer', x: 2.4, z: 1.4, rot: face(-1, -0.4), walk: 0, seed: 15, gripR: 'down', propR: <CarryCase color="#2F64B5" />},
];

// ---------- COCKPIT ----------
const panelTex = () =>
  tex('panel727', 512, 256, (c, w, h) => {
    c.fillStyle = '#2A2C30';
    c.fillRect(0, 0, w, h);
    const r = rng(6);
    for (let i = 0; i < 26; i++) {
      const x = 30 + (i % 13) * 37, y = 60 + Math.floor(i / 13) * 90;
      c.fillStyle = '#0E0F12';
      c.beginPath();
      c.arc(x, y, 15, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#C9CED6';
      c.lineWidth = 2;
      c.stroke();
      c.strokeStyle = '#F4F1E8';
      c.beginPath();
      const a = r() * Math.PI * 2;
      c.moveTo(x, y);
      c.lineTo(x + Math.cos(a) * 11, y + Math.sin(a) * 11);
      c.stroke();
    }
    for (let i = 0; i < 30; i++) {
      c.fillStyle = ['#E8B030', '#7AD27A', '#E8604A', '#F4F1E8'][i % 4];
      c.fillRect(20 + (i % 15) * 32, 220 + Math.floor(i / 15) * 14, 10, 6);
    }
  });
const cockpitSky = (night) =>
  tex(night ? 'ckNight' : 'ckDusk', 512, 512, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h);
    if (night) {
      gr.addColorStop(0, '#04060E');
      gr.addColorStop(0.5, '#141A30');
      gr.addColorStop(1, '#05060A');
    } else {
      gr.addColorStop(0, '#4A5A86');
      gr.addColorStop(0.45, '#C8A8A0');
      gr.addColorStop(0.52, '#E8C090');
      gr.addColorStop(0.56, '#8E96A8');
      gr.addColorStop(1, '#5A6276');
    }
    c.fillStyle = gr;
    c.fillRect(0, 0, w, h);
    drawClouds(c, w, h, night ? 51 : 53, night ? '40,48,80' : '230,190,170', night ? 0.6 : 0.5, 26, 0.15, 0.5);
  });
const CockpitScene = ({f, people = [], night = false, throttle = 0, extra = null}) => (
  <group>
  <LitSet>
    <color attach="background" args={[night ? '#05070F' : '#8E96A8']} />
    <mesh>
      <sphereGeometry args={[60, 32, 16]} />
      <meshBasicMaterial map={cockpitSky(night)} side={THREE.BackSide} toneMapped={false} fog={false} />
    </mesh>
    <hemisphereLight args={night ? ['#4A5A8A', '#0A0A10', 0.55] : ['#E8D8D0', '#4A4038', 1.0]} />
    {!night && <directionalLight position={[40, 20, -30]} intensity={1.3} color="#FFD0A0" />}
    {/* panel glow on the faces */}
    <pointLight position={[0.85 * S, 1.05 * S, 0]} color={night ? '#8AB8FF' : '#FFE8C8'} intensity={night ? 10 : 6} distance={8} decay={1.2} />
    <pointLight position={[-0.6 * S, 1.9 * S, 0]} color="#FFE2B8" intensity={night ? 5 : 4} distance={8} decay={1.3} />
    <group scale={S}>
      <Box size={[2.4, 0.06, 2.0]} position={[0, -0.03, 0]} color="#2A2C33" line={0.01} />
      <Box size={[0.08, 2.0, 2.0]} position={[-1.1, 1.0, 0]} color="#5A5E66" line={0.015} />
      <Box size={[0.04, 1.8, 0.7]} position={[-1.06, 0.9, 0.5]} color="#4A4E56" line={0.01} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box size={[2.3, 1.05, 0.06]} position={[0, 0.52, s * 0.98]} color="#6A6E76" line={0.012} />
          {[-0.9, 0.0, 0.8].map((x) => (
            <Box key={x} size={[0.08, 0.9, 0.06]} position={[x, 1.5, s * 0.96]} color="#4A4E56" line={0.008} />
          ))}
        </group>
      ))}
      <Box size={[2.4, 0.06, 2.0]} position={[0, 1.98, 0]} color="#4A4E58" line={0.012} />
      <Box size={[0.9, 0.12, 0.9]} position={[0.4, 1.9, 0]} color="#2A2C30" line={0.01} />
      {/* windshield posts */}
      {[-0.9, -0.3, 0.3, 0.9].map((z) => (
        <Box key={z} size={[0.06, 0.82, 0.06]} position={[1.25, 1.55, z]} rotation={[0, 0, 0.45]} color="#3A3D45" line={0.008} />
      ))}
      <Box size={[0.6, 0.08, 2.0]} position={[1.42, 1.96, 0]} color="#3A3D45" line={0.01} />
      {/* instrument panel, glareshield, pedestal with three throttles */}
      <Box size={[0.12, 0.66, 1.8]} position={[1.0, 0.85, 0]} color="#2A2C30" line={0.012} />
      <mesh position={[0.935, 0.86, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[1.7, 0.56]} />
        <meshBasicMaterial map={panelTex()} toneMapped={false} />
      </mesh>
      <Box size={[0.36, 0.07, 1.84]} position={[0.95, 1.21, 0]} color="#1E1F24" line={0.01} />
      <Box size={[0.55, 0.62, 0.32]} position={[0.5, 0.31, 0]} color="#2E3036" line={0.01} />
      {[-0.08, 0, 0.08].map((z, i) => (
        <group key={z} position={[0.5, 0.62, z]} rotation={[0, 0, -0.5 + throttle * 0.9]}>
          <Box size={[0.03, 0.28, 0.03]} position={[0, 0.14, 0]} color="#C9CED6" line={0.003} />
          <Box size={[0.06, 0.04, 0.05]} position={[0, 0.29, 0]} color="#1A1A1E" line={0.003} />
        </group>
      ))}
      {/* yokes */}
      {[-1, 1].map((s) => (
        <group key={'y' + s} position={[0.66, 0, s * 0.5]}>
          <Box size={[0.06, 0.82, 0.06]} position={[0, 0.41, 0]} color="#2A2C30" line={0.006} />
          <mesh position={[-0.02, 0.86, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.13, 0.018, 8, 24, Math.PI * 1.3]} />
            <meshToonMaterial color="#1A1A1E" />
          </mesh>
        </group>
      ))}
      {/* the two pilot seats */}
      {[-1, 1].map((s) => (
        <group key={'s' + s} position={[-0.12, 0, s * 0.5]}>
          <Box size={[0.5, 0.12, 0.5]} position={[0.02, 0.4, 0]} color="#5A3A2A" line={0.008} />
          <Box size={[0.12, 0.8, 0.5]} position={[-0.25, 0.85, 0]} color="#5A3A2A" line={0.008} />
          <Box size={[0.42, 0.34, 0.12]} position={[0, 0.17, 0]} color="#2A2C30" line={0.006} />
        </group>
      ))}
      {night &&
        [-1, 1].map((s) =>
          Array.from({length: 10}).map((_, i) => (
            <mesh key={s + '_' + i} position={[18 + i * 9, -4, s * (6 + i * 0.4)]}>
              <sphereGeometry args={[0.18, 8, 6]} />
              <meshBasicMaterial color={i % 3 ? '#FFE2A0' : '#80C8FF'} toneMapped={false} />
            </mesh>
          ))
        )}
      {extra}
    </group>
  </LitSet>
    <People people={people} t={f} />
  </group>
);
const FO = {...LOOKS4.pilot, beard: null, hairColor: '#2A2420', bw: 0.98};
const captain = (o = {}) => ({look: 'pilot', x: -0.15, z: -0.5, rot: Math.PI / 2, seated: true, seed: 2, ...o});
const firstOfficer = (o = {}) => ({look: FO, x: -0.15, z: 0.5, rot: Math.PI / 2, seated: true, seed: 17, ...o});
const Mic = () => (
  <group>
    <Box size={[0.05, 0.09, 0.03]} color="#1A1A1E" line={0.003} />
  </group>
);

// ---------- FBI OFFICE ----------
const cardTex = (kind, n = 0) =>
  canvasTex(kind === 'hostage' ? 420 : 240, kind === 'hostage' ? 300 : 280, (c, w, h) => {
    c.fillStyle = '#F7F3E6';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#2A2A30';
    c.lineWidth = 6;
    c.lineCap = 'round';
    const chute = (x, y, s, col = '#2A2A30') => {
      c.strokeStyle = col;
      c.beginPath();
      c.arc(x, y, 40 * s, Math.PI, 0);
      c.stroke();
      [-1, -0.4, 0.4, 1].forEach((k) => {
        c.beginPath();
        c.moveTo(x + k * 40 * s, y);
        c.lineTo(x, y + 60 * s);
        c.stroke();
      });
    };
    const man = (x, y, col) => {
      c.strokeStyle = col;
      c.beginPath();
      c.arc(x, y, 12, 0, Math.PI * 2);
      c.moveTo(x, y + 12);
      c.lineTo(x, y + 48);
      c.moveTo(x - 18, y + 26);
      c.lineTo(x + 18, y + 26);
      c.moveTo(x, y + 48);
      c.lineTo(x - 12, y + 70);
      c.moveTo(x, y + 48);
      c.lineTo(x + 12, y + 70);
      c.stroke();
    };
    if (kind === 'chute') {
      c.fillStyle = '#4E5A36';
      c.fillRect(60, 60, 120, 150);
      c.fillStyle = '#2A2A2E';
      c.fillRect(80, 60, 16, 150);
      c.fillRect(144, 60, 16, 150);
      c.fillStyle = '#2A2A30';
      c.font = 'bold 34px Arial';
      c.textAlign = 'center';
      c.fillText('CHUTE ' + n, w / 2, 255);
    } else if (kind === 'hostage') {
      chute(120, 90, 1.3);
      man(120, 170, '#2A2A30');
      chute(300, 90, 1.3);
      man(300, 170, '#C8323A');
      c.fillStyle = '#C8323A';
      c.font = 'bold 44px Arial';
      c.textAlign = 'center';
      c.fillText('HOSTAGE?', w / 2, 60);
    } else if (kind === 'nobroken') {
      chute(w / 2, 90, 1.2);
      c.fillStyle = '#C8323A';
      c.font = 'bold 30px Arial';
      c.textAlign = 'center';
      c.fillText('NO BROKEN', w / 2, 210);
      c.fillText('CHUTES', w / 2, 248);
    } else if (kind === 'suspect') {
      c.fillStyle = '#E8E2D2';
      c.beginPath();
      c.arc(w / 2, 120, 70, 0, Math.PI * 2);
      c.fill();
      c.stroke();
      c.fillStyle = '#1A1A1E';
      c.fillRect(w / 2 - 52, 100, 44, 22);
      c.fillRect(w / 2 + 8, 100, 44, 22);
      c.fillRect(w / 2 - 70, 50, 140, 26);
      c.font = 'bold 28px Arial';
      c.textAlign = 'center';
      c.fillText('"DAN COOPER"', w / 2, 240);
    }
  });
const Card = ({kind, n, position, size = [0.36, 0.42], rot = 0}) => {
  const t = useMemo(() => cardTex(kind, n), [kind, n]);
  return (
    <group position={position} rotation={[0, 0, rot]}>
      <mesh>
        <planeGeometry args={size} />
        <meshToonMaterial map={t} />
      </mesh>
      <mesh position={[0, size[1] / 2 - 0.03, 0.01]}>
        <sphereGeometry args={[0.018, 8, 6]} />
        <meshToonMaterial color="#C8323A" />
      </mesh>
    </group>
  );
};
const SERIALS = ['L44022915A', 'L61473925A', 'L08816523A', 'L29350071A', 'L73601148A', 'L15928460A', 'L50274693A'];
const HIT = 1;
const listTex = (hl) =>
  canvasTex(360, 460, (c, w, h) => {
    c.fillStyle = '#F4F0E2';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#2A2A30';
    c.font = 'bold 24px Courier New';
    c.fillText('FLIGHT 305 - RANSOM', 18, 40);
    c.fillText('SERIAL NUMBERS', 18, 70);
    SERIALS.forEach((s, i) => {
      const y = 120 + i * 46;
      if (i === HIT && hl > 0) {
        c.fillStyle = 'rgba(255,226,40,0.85)';
        c.fillRect(12, y - 30, (w - 24) * hl, 40);
      }
      c.fillStyle = '#2A2A30';
      c.font = 'bold 30px Courier New';
      c.fillText(s, 30, y);
    });
    paperWear(c, w, h, 9);
  });
const serialBillTex = () =>
  tex('serialBill', 512, 220, (c, w, h) => {
    c.fillStyle = '#A9B08A';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#5E6A4A';
    c.lineWidth = 10;
    c.strokeRect(10, 10, w - 20, h - 20);
    c.fillStyle = 'rgba(80,90,60,0.5)';
    c.beginPath();
    c.ellipse(w / 2, h / 2, 60, 74, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#4A5A3A';
    c.font = 'bold 56px Arial';
    c.fillText('20', 30, 80);
    c.fillText('20', w - 96, h - 30);
    c.fillStyle = '#2F6A4A';
    c.font = 'bold 34px Courier New';
    c.fillText(SERIALS[HIT], 300, 70);
    c.fillText(SERIALS[HIT], 30, h - 40);
    const r = rng(9);
    for (let i = 0; i < 18; i++) {
      c.fillStyle = `rgba(110,80,40,${0.12 + r() * 0.2})`;
      c.beginPath();
      c.arc(r() * w, r() * h, 8 + r() * 30, 0, Math.PI * 2);
      c.fill();
    }
  });
const SerialList = ({hl}) => {
  const step = Math.round(hl * 8) / 8;
  const t = useMemo(() => listTex(step), [step]);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0.05]}>
      <planeGeometry args={[0.21, 0.27]} />
      <meshBasicMaterial map={t} />
    </mesh>
  );
};
const calTex = () =>
  tex('cal1971', 256, 300, (c, w, h) => {
    c.fillStyle = '#F4F0E2';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#C8323A';
    c.fillRect(0, 0, w, 60);
    c.fillStyle = '#FFF';
    c.font = 'bold 28px Arial';
    c.textAlign = 'center';
    c.fillText('NOVEMBER 1971', w / 2, 40);
    c.fillStyle = '#2A2A30';
    c.font = '18px Arial';
    for (let d = 1; d <= 30; d++) {
      const i = d + 0, col = i % 7, row = Math.floor(i / 7);
      c.fillText(String(d), 22 + col * 34, 100 + row * 40);
      if (d === 24) {
        c.strokeStyle = '#C8323A';
        c.lineWidth = 3;
        c.beginPath();
        c.arc(22 + col * 34, 94 + row * 40, 15, 0, Math.PI * 2);
        c.stroke();
      }
    }
  });
const blindsTex = () =>
  tex('blinds', 128, 256, (c, w, h) => {
    c.fillStyle = '#10142A';
    c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) {
      c.fillStyle = '#C9C2A8';
      c.fillRect(0, y, w, 9);
    }
  });
const OfficeScene = ({f, people = [], extra = null, cards = 0, hl = 0, billAt = null}) => (
  <group>
  <LitSet>
    <color attach="background" args={['#14161E']} />
    <hemisphereLight args={['#F0E6D0', '#3A3028', 0.75]} />
    <pointLight position={[-1.5 * S, 1.3 * S, 0.3 * S]} color="#FFD8A0" intensity={14} distance={14} decay={1.3} />
    <pointLight position={[0.5 * S, 2.8 * S, 0]} color="#E8F0FF" intensity={22} distance={26} decay={1.3} castShadow shadow-mapSize={[1024, 1024]} />
    <group scale={S}>
      <Box size={[8, 0.05, 7]} position={[0, -0.025, 0.5]} color="#7A6A54" line={0.01} />
      <Box size={[8, 3.0, 0.1]} position={[0, 1.5, -2.5]} color="#B8B89A" line={0.015} />
      <Box size={[0.1, 3.0, 7]} position={[-3.3, 1.5, 0.5]} color="#A8A88C" line={0.015} />
      <Box size={[8, 0.18, 0.12]} position={[0, 0.09, -2.44]} color="#5A4A3A" line={0.006} />
      {/* the board */}
      <Box size={[2.7, 1.55, 0.05]} position={[-0.2, 1.6, -2.43]} color="#B88A5A" line={0.012} />
      <Box size={[2.8, 0.06, 0.07]} position={[-0.2, 2.4, -2.42]} color="#6E4A2A" line={0} />
      <Box size={[2.8, 0.06, 0.07]} position={[-0.2, 0.8, -2.42]} color="#6E4A2A" line={0} />
      {[1, 2, 3, 4].map((n, i) => (
        <Card key={n} kind="chute" n={n} position={[-1.25 + i * 0.44, 2.0, -2.4]} rot={(i % 2 ? 1 : -1) * 0.04} />
      ))}
      <Card kind="suspect" position={[0.75, 1.95, -2.4]} size={[0.4, 0.46]} rot={0.05} />
      {cards >= 1 && <Card kind="hostage" position={[-0.55, 1.22, -2.39]} size={[0.62, 0.44]} rot={-0.03} />}
      {cards >= 2 && <Card kind="nobroken" position={[0.45, 1.2, -2.39]} size={[0.38, 0.44]} rot={0.06} />}
      {/* red string from the chutes to the hostage card */}
      {cards >= 1 &&
        [-1.25, -0.81, -0.37, 0.07].map((x) => {
          const a = new THREE.Vector3(x, 1.8, -2.385), b = new THREE.Vector3(-0.55, 1.42, -2.385);
          const mid = a.clone().add(b).multiplyScalar(0.5);
          const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
          return (
            <mesh key={x} position={mid} quaternion={q}>
              <cylinderGeometry args={[0.005, 0.005, a.distanceTo(b), 4]} />
              <meshBasicMaterial color="#C8202A" />
            </mesh>
          );
        })}
      <mesh position={[2.0, 1.8, -2.44]}>
        <planeGeometry args={[0.5, 0.58]} />
        <meshToonMaterial map={calTex()} />
      </mesh>
      <mesh position={[1.4, 2.5, -2.44]}>
        <circleGeometry args={[0.18, 24]} />
        <meshToonMaterial color="#F4F1E8" />
      </mesh>
      {/* window with blinds on the side wall (night outside) */}
      <mesh position={[-3.24, 1.7, 0.6]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[1.6, 1.3]} />
        <meshBasicMaterial map={blindsTex()} />
      </mesh>
      {/* filing cabinet */}
      <Box size={[0.6, 1.35, 0.6]} position={[2.8, 0.675, -2.1]} color="#7A7E86" line={0.01} />
      {[0.3, 0.75, 1.15].map((y) => (
        <Box key={y} size={[0.16, 0.03, 0.03]} position={[2.8, y, -1.79]} color="#C9CED6" line={0} />
      ))}
      {/* desk: lamp, black phone, ashtray, coffee, papers */}
      <Box size={[1.8, 0.06, 0.85]} position={[-1.2, 0.76, 0.4]} color="#6A4A30" line={0.01} />
      <Box size={[1.7, 0.7, 0.75]} position={[-1.2, 0.38, 0.4]} color="#5A3E28" line={0.01} />
      <Box size={[0.22, 0.09, 0.18]} position={[-1.85, 0.835, 0.25]} color="#141418" line={0.004} />
      <mesh position={[-1.85, 0.9, 0.25]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.03, 0.03, 0.22, 10]} />
        <meshToonMaterial color="#141418" />
      </mesh>
      <mesh position={[-1.95, 0.92, 0.6]}>
        <coneGeometry args={[0.13, 0.14, 18, 1, true]} />
        <meshToonMaterial color="#2F6A4A" side={THREE.DoubleSide} emissive="#FFD890" emissiveIntensity={0.2} />
      </mesh>
      <Box size={[0.02, 0.16, 0.02]} position={[-1.95, 0.85, 0.6]} color="#C9A24A" line={0} />
      <mesh position={[-0.55, 0.81, 0.62]}>
        <cylinderGeometry args={[0.04, 0.035, 0.09, 14]} />
        <meshToonMaterial color="#F4F1E8" />
      </mesh>
      <mesh position={[-0.75, 0.8, 0.25]}>
        <cylinderGeometry args={[0.07, 0.07, 0.025, 16]} />
        <meshToonMaterial color="#9AA2AC" />
      </mesh>
      <group position={[-1.12, 0.795, 0.42]}>
        <SerialList hl={hl} />
      </group>
      <mesh position={billAt || [-1.36, 0.797, 0.48]} rotation={[-Math.PI / 2, 0, billAt ? 0 : -0.18]}>
        <planeGeometry args={[0.2, 0.086]} />
        <meshToonMaterial map={serialBillTex()} />
      </mesh>
      {extra}
    </group>
  </LitSet>
    <People people={people} t={f} />
  </group>
);

// ---------- AIRPORT: day (Portland) and night (Seattle) ----------
const PASS = ['dealer', 'neighbour', 'recruiter', 'engineerA', 'engineerC', 'fakeboss', 'owner', 'judge'];
const BAGS = ['#8C5A2A', '#2F64B5', '#C8323A', '#3C3D44', '#E8C33A', '#2F7A6E', '#7A3A8A'];
const boarding = (f) =>
  PASS.map((k, i) => {
    const t = c01(i / (PASS.length - 1) + f * 0.0016);
    return {look: k, x: lerp(14.5, -7.6, t) + (i % 2 ? 0.5 : -0.5), z: lerp(-44, -25.2, t), rot: face(-22.1, 18.8), walk: f * 0.38 + i * 1.3, seed: i * 11, gripR: 'down', propR: <CarryCase color={BAGS[i % BAGS.length]} />};
  });
const DayAirport = ({f, people = [], extra = null}) => (
  <>
    <LitSet>
      <AirportSet extra={extra} />
    </LitSet>
    <People people={people} t={f} />
  </>
);
const NightAirport = ({f, people = [], extra = null}) => (
  <>
  <LitSet>
  <AirportSet
    night
    city="SEATTLE"
    frame={f}
    extra={
      <>
        <Cadillac position={[-19, 0, -35]} rotation={[0, 0.6, 0]} color="#22252C" vinyl={false} lights={1} />
        <Cadillac position={[-25, 0, -27]} rotation={[0, 0.2, 0]} color="#F1F1EE" vinyl={false} lights={1} />
        <Box size={[0.4, 0.14, 1.3]} position={[-25.3, 1.58, -27]} color={Math.floor(f / 8) % 2 ? '#FF3030' : '#3070FF'} glow={2} emissive={Math.floor(f / 8) % 2 ? '#FF2020' : '#2060FF'} line={0} />
        {/* side steps down from the stair truck's deck */}
        {[0, 1, 2, 3].map((i) => (
          <Box key={i} size={[0.9, 0.08, 0.32]} position={[-7.0, 1.45 - i * 0.42, -23.3 - i * 0.34]} color="#9AA2AC" line={0.006} />
        ))}
        {extra}
      </>
    }
  />
  </LitSet>
  <People people={people} t={f} />
  </>
);
// inside the cabin -> the open door's sill -> down the truck's flight -> across its deck -> side steps -> the apron
const STAIR_PATH = [[-1.2, 2.62, -22.1], [-1.95, 2.62, -22.1], [-6.26, 1.7, -22.1], [-7.0, 1.7, -22.1], [-7.0, 1.7, -23.1], [-7.0, 0.0, -24.5], [-14, 0, -34]];
const along = (P, k) => {
  const seg = P.slice(1).map((q, i) => Math.hypot(q[0] - P[i][0], q[1] - P[i][1], q[2] - P[i][2]));
  let d = c01(k) * seg.reduce((a, b) => a + b, 0), i = 0;
  while (i < seg.length - 1 && d > seg[i]) d -= seg[i++];
  const t = Math.min(1, d / seg[i]);
  const a = P[i], b = P[i + 1];
  return {p: a.map((v, j) => lerp(v, b[j], t)), dir: [b[0] - a[0], b[2] - a[2]]};
};

// ---------- the scenes in the air and after ----------
const Flight = ({f, people = [], planeX = 0, stairs = 0, flash = 0, extra = null}) => (
  <>
    <LitSet>
      <FlightNight frame={f} stairs={stairs} flash={flash} planeX={planeX}>
        <group scale={S}>{extra}</group>
      </FlightNight>
    </LitSet>
    <People people={people} t={f} />
  </>
);
const Forest = ({f, people = [], extra = null}) => (
  <>
    <LitSet>
      <ForestSearch frame={f}>
        <group scale={S}>{extra}</group>
      </ForestSearch>
    </LitSet>
    <People people={people} t={f} />
  </>
);
const River = ({f, people = [], extra = null}) => (
  <>
    <LitSet>
      <RiverBank1980>
        <group scale={S}>{extra}</group>
      </RiverBank1980>
    </LitSet>
    <People people={people} t={f} />
  </>
);
const gF = (x, z) => hillH(x, z) * 0.35;
// Cooper ready to jump: the money bag strapped to his front, a parachute on his back
const jumpKit = (
  <>
    <group position={[0, 0.5, 0.86]} scale={S * 0.95}>
      <MoneyBag />
    </group>
    <group position={[0, 0.75, -0.82]} scale={S}>
      <Parachute />
    </group>
  </>
);
const coopJ = (o = {}) => ({look: {...LOOKS4.cooper, shades: false}, tool: jumpKit, seed: 3, ...o});

// boy and family on the river bank (metres)
const BOY = [0.6, -0.2];
const boy = (o = {}) => ({look: 'boy', x: BOY[0], z: BOY[1], rot: 0.8, seated: true, seatH: 0.55, seed: 5, ...o});

const CFG = [
  /* 1 This man hijacked a plane */ {
    S: CabinScene,
    p: () => ({people: [cooperSeat({head: [0, 0.75, 0]})], glow: 0.7, keyPos: [CX + 0.8, 1.6, 0.6], keyI: 9}),
    cam: [K(0, [CX + 0.45, 1.42, -1.5], [CX - 0.02, 0.85, 0.9], 50), K(1, [CX + 0.4, 1.4, -1.2], [CX - 0.02, 0.88, 0.9], 46)],
  },
  /* 2 for two hundred thousand dollars. (stacks slide out of his bag onto the next seat) */ {
    S: CabinScene,
    p: (u) => {
      const mouth = [CX + 0.09, 0.6, SEAT_Z.D];
      // grid on the cushion: stacks are 0.156 x 0.066 x 0.047 m; 0.085 m apart side to side, 0.052 m per layer
      const spots = [[0.17, 0, -0.085], [0.17, 0, 0.0], [0.17, 0, 0.085], [0.17, 1, -0.0425], [0.17, 1, 0.0425], [0.17, 2, 0.0]];
      return {
        people: [cooperSeat({armR: 'desk', armL: 'desk', expr: 'smug', head: [0.2, -0.45, 0]})],
        glow: 0.75,
        keyPos: [CX + 0.7, 1.5, 0.3],
        keyI: 10,
        extra: (
          <>
            <group position={[CX - 0.13, 0.612, SEAT_Z.D]} rotation={[0, 0, -Math.PI / 2]} scale={0.36}>
              <MoneyBag color="#C9A86E" neck="#9A7A48" />
            </group>
            {spots.map(([dx, layer, dz], i) => {
              const t0 = 0.04 + i * 0.12;
              if (u < t0) return null;
              const k = sm(c01((u - t0) / 0.11));
              const end = [CX + dx, 0.517 + layer * 0.052, SEAT_Z.D + dz];
              const pos = [lerp(mouth[0], end[0], k), lerp(mouth[1], end[1], k) + 0.09 * Math.sin(k * Math.PI), lerp(mouth[2], end[2], k)];
              return <MoneyStack key={i} position={pos} />;
            })}
          </>
        ),
      };
    },
    cam: [K(0, [CX + 0.95, 1.12, 0.12], [CX + 0.0, 0.6, 0.6], 46), K(1, [CX + 0.85, 1.05, 0.18], [CX + 0.05, 0.58, 0.55], 40)],
    cut: true,
  },
  /* 3 Then he disappeared. */ {
    S: CabinScene,
    p: () => ({people: [], glow: 0.55, keyPos: [CX + 0.6, 1.4, 0.7], keyI: 8, extra: <Tie position={[CX + 0.05, 0.515, CZ]} rotation={[0, 0.5, 0]} />}),
    cam: [K(0, [CX + 1.15, 1.15, 0.72], [CX + 0.02, 0.6, 0.95], 42), K(1, [CX + 0.92, 1.08, 0.8], [CX + 0.02, 0.57, 0.95], 36)],
    cut: true,
  },
  /* 4 It's 1971, the day before Thanksgiving. */ {
    S: DayAirport,
    p: (u, f) => ({
      people: [
        ...boarding(f),
        {look: 'cooper', x: lerp(4, -0.6, u), z: lerp(-38, -31, u), rot: face(-17.5, 20.5), walk: f * 0.38, seed: 33, propR: inHand(<Briefcase />, [0, -0.25 * S, 0.08 * S])},
        {look: 'attendant', x: -2.15, y: 2.62, z: -22.1, rot: -Math.PI / 2, expr: 'happy', armR: 'wave', seed: 7},
        {look: 'groundcrew', x: 12.5, z: 3.8, rot: -1.2, expr: 'focused', armR: 'hold', armL: 'hold', seed: 27},
        {look: 'groundcrew', x: 10.5, z: -9.5, rot: 0.6, seed: 41},
      ],
    }),
    cam: [K(0, [30, 22, 34], [-4, 4, -24], 50), K(1, [8, 3.3, -38.5], [-2.5, 2.8, -24], 50)],
    cut: true,
  },
  /* 5 A quiet man in a dark suit buys a ticket from Portland to Seattle. */ {
    S: CounterScene,
    p: (u, f) => ({
      people: [
        clerk({expr: 'happy', armR: u > 0.55 ? 'hold' : 'desk', armL: 'desk'}),
        {look: 'cooper', x: -0.2, z: -0.75, rot: Math.PI, expr: 'neutral', armR: u > 0.3 && u < 0.75 ? 'present' : 'down', armL: 'down', seed: 5, gripR: 'front', propR: u > 0.3 && u < 0.75 ? inHand(<MoneyStack position={[0, 0, 0]} />, [0, -0.05, 0.09], [0, 0.4, 0]) : null, propL: inHand(<Briefcase />, [0, -0.25 * S, 0.08 * S])},
        ...hall.map((p) => (p.walk !== undefined ? {...p, x: p.x - f * 0.01, walk: f * 0.38} : p)),
      ],
    }),
    cam: [K(0, [0.55, 1.78, -2.75], [-0.2, 1.45, -0.6], 58), K(1, [0.5, 1.76, -2.6], [-0.2, 1.48, -0.6], 52)],
    cut: true,
  },
  /* 6 He calls himself Dan Cooper. */ {
    S: CounterScene,
    p: (u) => ({
      people: [clerk({x: 1.25, expr: 'neutral', armL: 'desk'}), {look: 'cooper', x: -0.2, z: -0.75, rot: Math.PI, expr: u > 0.55 ? 'smug' : 'neutral', armR: 'desk', seed: 5}, ...hall],
      extra: (
        <mesh position={[0.05, 1.093, -1.42]} rotation={[-Math.PI / 2, 0, 0.08]}>
          <planeGeometry args={[0.2, 0.1]} />
          <meshBasicMaterial map={ticketTex()} />
        </mesh>
      ),
    }),
    cam: [K(0, [0.05, 1.42, -1.22], [0.05, 1.09, -1.42], 42), K(0.44, [0.05, 1.38, -1.24], [0.05, 1.09, -1.42], 38), KC(0.45, [0.45, 1.75, -2.5], [-0.2, 1.5, -0.75], 52), K(1, [0.4, 1.73, -2.35], [-0.2, 1.52, -0.75], 46)],
    cut: true,
  },
  /* 7 He orders a drink. */ {
    S: CabinScene,
    p: (u, f) => {
      const w = sm(c01(u / 0.6));
      const served = u > 0.62;
      return {
        people: [
          cooperSeat({armR: u < 0.4 ? 'point' : 'desk', armL: served ? 'hold' : 'desk', expr: 'neutral', head: [0, -0.3, 0], gripL: 'front', propL: u > 0.85 ? inHand(<Glass />, [0, -0.05, 0.09]) : null}),
          {look: 'attendant', x: lerp(CX - 1.6, CX - 0.15, w), z: 0, scale: 0.86, rot: w < 1 ? Math.PI / 2 : face(0.7, 0.7), walk: w < 1 ? f * 0.38 : null, expr: 'happy', armR: 'hold', seed: 9, gripR: 'front', propR: u <= 0.85 ? inHand(<group scale={1.3}><Glass /></group>, [0, -0.06, 0.115]) : null},
        ],
        glow: 0.8,
        keyPos: [CX + 0.8, 1.7, 0.4],
        keyI: 9,
      };
    },
    cam: [K(0, [CX + 1.5, 1.42, 0.42], [CX - 0.15, 1.25, 0.55], 54), K(1, [CX + 1.4, 1.4, 0.45], [CX - 0.1, 1.22, 0.56], 50)],
    cut: true,
  },
  /* 8 Then he hands the flight attendant a note. */ {
    S: CabinScene,
    p: (u) => {
      const give = sm(c01(u / 0.5));
      return {
        people: [
          cooperSeat({armR: give < 0.95 ? 'up' : 'desk', expr: 'neutral', gripR: 'out', propR: give < 0.95 ? inHand(<group scale={1.8}><Note open={0.6} /></group>, [0.35, 0.02, 0.05]) : null, gripL: 'front', propL: inHand(<Glass fill={0.5} />, [0, -0.05, 0.09])}),
          {look: 'attendant', x: CX - 0.35, z: 0, scale: 0.86, rot: face(0.7, 0.7), expr: 'happy', armL: 'present', armR: 'down', seed: 9, gripL: 'out', propL: give >= 0.95 ? inHand(<group scale={1.8}><Note open={0.6} /></group>, [-0.35, 0.02, 0.05]) : null},
        ],
        glow: 0.8,
        keyPos: [CX + 0.7, 1.5, 0.3],
        keyI: 10,
      };
    },
    cam: [K(0, [CX + 1.75, 1.82, -0.25], [CX - 0.25, 1.18, 0.3], 44), K(1, [CX + 1.55, 1.78, -0.18], [CX - 0.25, 1.18, 0.3], 40)],
    cut: true,
  },
  /* 9 It says he has a bomb. */ {
    S: CabinScene,
    p: (u, f) => ({
      people: [
        cooperSeat({armR: 'desk', expr: 'neutral'}),
        {look: 'attendant', x: CX - 0.35, z: 0, scale: 0.86, rot: face(1, 0.15), expr: u < 0.35 ? 'neutral' : 'shocked', armR: 'hold', armL: 'hold', head: u < 0.35 ? [0.45, 0, 0] : [0.05, 0.25, 0], lean: u > 0.35 ? -0.06 + 0.012 * Math.sin(f * 0.35) : 0, seed: 9, gripR: 'front', propR: inHand(<Note />, [0, 0.05, 0.16])},
      ],
      glow: 0.75,
      keyPos: [CX + 0.6, 1.9, -0.1],
      keyI: 10,
    }),
    cam: [K(0, [CX + 1.1, 1.62, 0.35], [CX - 0.35, 1.35, 0.05], 52), K(1, [CX + 0.85, 1.6, 0.3], [CX - 0.35, 1.42, 0.05], 44)],
    cut: true,
  },
  /* 10 He opens his briefcase. Inside: red sticks, wires and a battery. */ {
    S: CabinScene,
    p: (u) => ({
      people: [cooperSeat({armR: 'desk', armL: 'desk', expr: u > 0.6 ? 'smug' : 'neutral', head: [0.3, 0, 0]})],
      glow: 0.7,
      keyPos: [CX + 0.7, 1.35, CZ - 0.2],
      keyI: 8,
      extra: (
        <group position={[CX + 0.52, 0.6, CZ]} rotation={[0, Math.PI / 2, 0]}>
          <BombCase open={0.83 * sm(c01((u - 0.04) / 0.3))} />
        </group>
      ),
    }),
    cam: [
      K(0, [CX + 1.38, 1.2, 0.78], [CX + 0.25, 0.88, 0.95], 50),
      K(0.4, [CX + 1.3, 1.17, 0.8], [CX + 0.25, 0.86, 0.95], 46),
      KC(0.41, [CX + 1.02, 1.45, CZ + 0.05], [CX + 0.48, 0.66, CZ], 42),
      K(1, [CX + 0.94, 1.36, CZ + 0.05], [CX + 0.48, 0.66, CZ], 35),
    ],
    cut: true,
  },
  /* 11 He wants $200,000 in twenty-dollar bills. */ {
    S: CabinScene,
    p: (u, f) => ({
      people: [
        cooperSeat({armR: 'desk', expr: 'neutral'}),
        {look: 'attendant', x: CX - 0.35, z: 0, scale: 0.86, rot: face(0.75, 0.65), expr: 'worried', armL: 'down', armR: {E: [0.72, 0.98, 0.4], W: [0.45, 1.36, 0.92], hand: 'ball'}, head: [0.5, 0, 0], seed: 9, gripR: 'front',
          propR: inHand(<group rotation={[0.35, 0, 0]}><Notepad chars={Math.floor(c01(u / 0.85) * 21)} /></group>, [0, 0, 0.17])},
      ],
      glow: 0.75,
      keyPos: [CX + 0.4, 1.6, 0.1],
      keyI: 10,
    }),
    cam: [K(0, [CX + 1.25, 1.62, -0.12], [CX - 0.3, 1.08, 0.12], 48), K(1, [CX + 1.1, 1.6, -0.1], [CX - 0.3, 1.1, 0.12], 42)],
    cut: true,
  },
  /* 12 And four parachutes. */ {
    S: CabinScene,
    p: (u) => ({
      people: [],
      glow: 0.8,
      passengers: false,
      keyPos: [-5.4, 1.6, 0.2],
      keyI: 8,
      extra: (
        <>
          {[0, 1, 2, 3].map((i) => {
            const t0 = 0.05 + i * 0.17;
            if (u < t0) return null;
            const k = c01((u - t0) / 0.06);
            return (
              <group key={i} position={[-6.4, (1 - k * k) * 1.2 + (k >= 1 ? 0.012 * Math.exp(-(u - t0 - 0.06) * 40) : 0), -0.72 + i * 0.48]} rotation={[0, Math.PI / 2 + (i % 2 ? 0.08 : -0.06), 0]}>
                <Parachute />
              </group>
            );
          })}
        </>
      ),
    }),
    over: (u) => {
      const n = [0, 1, 2, 3].filter((i) => u >= 0.05 + i * 0.17 + 0.03).length;
      return n ? (
        <div style={{position: 'absolute', top: 230, left: 0, right: 0, textAlign: 'center', fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 900, fontSize: 240, color: '#FFFFFF', WebkitTextStroke: '16px #000', paintOrder: 'stroke fill'}}>{n}</div>
      ) : null;
    },
    cam: [K(0, [-3.85, 1.15, 0.0], [-6.4, 0.32, 0.0], 64), K(1, [-4.05, 1.1, 0.0], [-6.4, 0.32, 0.0], 60)],
    cut: true,
  },
  /* 13 Why four? */ {
    S: CockpitScene,
    p: (u, f) => ({
      people: [
        captain({expr: 'worried', armR: 'chin', armL: 'down', head: [0.05, 0.45 * Math.sin(Math.min(1, u * 1.6) * Math.PI), 0], gripR: 'front', propR: inHand(<Mic />, [0, 0, 0.06])}),
        firstOfficer({expr: 'worried', armR: 'down', armL: 'down', head: [0, -0.5, 0]}),
      ],
    }),
    cam: [K(0, [0.92, 1.42, -0.45], [-0.15, 1.12, -0.5], 76), K(1, [0.9, 1.4, -0.45], [-0.15, 1.14, -0.5], 70)],
    cut: true,
  },
  /* 14 Investigators believe it was so the FBI would think he's taking a hostage, and wouldn't dare give him broken ones. */ {
    S: OfficeScene,
    p: (u, f) => {
      const pin = u > 0.22 && u < 0.38;
      const step = sm(c01((u - 0.42) / 0.14));
      const turn = sm(c01((u - 0.6) / 0.1));
      return {
        people: [{look: 'fbi', x: lerp(0.15, 1.05, step), z: -1.8, rot: Math.PI - turn * 2.4, walk: step > 0 && step < 1 ? f * 0.38 : null, expr: u > 0.6 ? 'worried' : 'focused', armR: pin ? 'up' : u > 0.7 ? 'point' : 'down', armL: 'hips', seed: 4}],
        cards: u > 0.3 ? (u > 0.6 ? 2 : 1) : 0,
      };
    },
    cam: [K(0, [0.0, 1.72, 2.9], [-0.15, 1.5, -2.4], 46), K(0.55, [-0.05, 1.68, 2.3], [-0.15, 1.45, -2.4], 44), K(1, [0.0, 1.62, 1.4], [-0.05, 1.35, -2.4], 42)],
    cut: true,
  },
  /* 15 The plane lands in Seattle. The money comes on board. */ {
    S: NightAirport,
    p: (u, f) => {
      const a = along(STAIR_PATH.slice(0, 3).reverse(), sm(c01((u - 0.45) / 0.55)));
      const k = c01(u / 0.44);
      const lx = lerp(-120, -35, k), ly = 9 * Math.pow(1 - sm(c01(k / 0.8)), 1.3);
      return {
        people: [
          {look: 'fbi', x: a.p[0], y: a.p[1], z: a.p[2], rot: Math.PI / 2, expr: 'focused', armR: 'present', walk: f * 0.38, seed: 4, gripR: 'down', propR: inHand(<group scale={0.7}><MoneyBag /></group>, [0, -1.13, 0])},
          {look: 'fbi', x: lerp(-12, -7.6, sm(c01((u - 0.45) / 0.55))), z: -24.9, rot: Math.PI / 2, expr: 'worried', armR: 'hold', armL: 'hold', walk: f * 0.38, seed: 14, gripR: 'front', propR: inHand(<Parachute />, [0, -0.45, 0.26])},
        ],
        extra:
          u < 0.46 ? (
            <group>
              <Jet kind="727" livery="northstar" position={[lx, ly, 100]} rotation={[0, 0, 0.08 * (ly / 9) + 0.03]} cabinGlow={1} lights={1} />
              <pointLight position={[lx + 22, ly + 2, 100]} color="#FFF2D0" intensity={60} distance={60} decay={1.2} />
            </group>
          ) : null,
      };
    },
    post: {bloom: 0.55},
    cam: [
      K(0, [-72, 3, 42], [-110, 6, 100], 40),
      K(0.44, [-64, 3, 44], [-36, 3, 100], 40),
      KC(0.45, [-11.5, 2.3, -33.5], [-4.6, 2.4, -22.4], 44),
      K(1, [-11, 2.4, -32.5], [-3.6, 2.6, -22.2], 42),
    ],
    cut: true,
  },
  /* 16 He lets every passenger go. */ {
    S: NightAirport,
    p: (u, f) => ({
      people: PASS.slice(0, 6).map((k, i) => {
        const a = along(STAIR_PATH, c01(u * 0.75 - i * 0.09));
        if (u * 0.75 - i * 0.09 < 0) return {hide: true};
        return {look: k, x: a.p[0], y: a.p[1], z: a.p[2], rot: face(a.dir[0], a.dir[1]), walk: f * 0.4 + i, expr: 'worried', seed: i * 9, gripR: 'down', propR: i % 2 ? <CarryCase color={BAGS[i]} /> : null};
      }),
    }),
    post: {bloom: 0.55},
    cam: [K(0, [-13.5, 1.9, -34.5], [-5.0, 1.9, -23.2], 48), K(1, [-12.8, 1.9, -33.6], [-5.2, 1.7, -23.6], 44)],
    cut: true,
  },
  /* 17 Then he orders the pilots to take off again, */ {
    S: CockpitScene,
    p: (u) => ({
      night: true,
      throttle: sm(c01((u - 0.45) / 0.35)),
      people: [captain({expr: 'worried', armR: u > 0.45 ? 'desk' : 'down', head: [0, -1.0 * sm(c01(u / 0.3)) * (1 - sm(c01((u - 0.5) / 0.25))), 0]}), firstOfficer({expr: 'worried', armL: 'desk'})],
    }),
    cam: [K(0, [0.88, 1.42, 0.0], [-0.15, 1.05, -0.45], 72), K(1, [0.84, 1.4, -0.02], [-0.1, 1.05, -0.42], 66)],
    cut: true,
  },
  /* 18 and fly south. (3/4 front, the whole jet in frame) */ {
    S: Flight,
    p: (u) => ({planeX: lerp(-45, 0, u), stairs: 0, flash: 0.35}),
    post: {bloom: 0.6},
    cam: [K(0, [5, ALT + 3, 42], [-45, ALT - 3, 0], 42), K(1, [30, ALT + 2, 42], [0, ALT - 3, 0], 42)],
    cut: true,
  },
  /* 19 Somewhere over the dark forests of Washington, in the rain... (3/4 behind and above, forest below) */ {
    S: Flight,
    p: (u) => ({planeX: PX(T(18, u)), stairs: 0, flash: 0.15 + Math.max(0, 1 - Math.abs(u - 0.55) * 14) + 0.6 * Math.max(0, 1 - Math.abs(u - 0.63) * 20)}),
    post: {bloom: 0.6},
    cam: [K(0, [PX(T(18, 0)) - 55, ALT + 14, 35], [PX(T(18, 0)), ALT - 6, 0], 40), K(1, [PX(T(18, 1)) - 48, ALT + 12, 32], [PX(T(18, 1)), ALT - 6, 0], 40)],
    cut: true,
  },
  /* 20 he opens the back stairs of the plane. (side-on: the stairs lower, he walks down them) */ {
    S: Flight,
    p: (u, f) => {
      const px = PX(T(19, u));
      const open = sm(c01(u / 0.5));
      const d = lerp(1.2, 3.2, sm(c01((u - 0.35) / 0.65)));
      const [x, y] = stairPt(px, d, open);
      return {
        planeX: px,
        stairs: open,
        people: [coopJ({x, y, z: 0, rot: -Math.PI / 2, expr: 'focused', armR: 'hold', armL: 'down', lean: 0.12, walk: u > 0.3 ? f * 0.3 : null})],
        extra: <pointLight position={[px - 15, ALT - 0.6, 9]} color="#B8C8F0" intensity={30} distance={40} decay={1.2} />,
      };
    },
    post: {bloom: 0.5},
    cam: [K(0, [PX(T(19, 0)) - 15.6, ALT - 2.0, 14], [PX(T(19, 0)) - 15.2, ALT - 1.9, 0], 42), K(1, [PX(T(19, 1)) - 16.2, ALT - 2.5, 13.5], [PX(T(19, 1)) - 15.9, ALT - 2.5, 0], 42)],
    cut: true,
  },
  /* 21 And jumps. (the same side view held: he drops out of the frame, the jet flies on) */ {
    S: Flight,
    p: (u, f) => {
      const t = u * (STARTS[21] - STARTS[20]);
      const [x0, y0] = stairPt(PX(STARTS[20]), 3.3, 1);
      return {
        planeX: PX(T(20, u)),
        stairs: 1,
        people: [coopJ({x: x0 + 1.5 * t, y: y0 - 0.1 - 4.9 * t * t, z: 0, r3: [0.6 * t, -Math.PI / 2, -0.9 * t], expr: 'focused', armR: 'up', armL: 'up'})],
        extra: <pointLight position={[x0, y0 + 1, 9]} color="#B8C8F0" intensity={30} distance={40} decay={1.2} />,
      };
    },
    post: {bloom: 0.5},
    cam: (() => {
      const [x0, y0] = stairPt(PX(STARTS[20]), 3.3, 1);
      return [K(0, [x0 + 0.3, y0 - 0.6, 13], [x0, y0 - 1.0, 0], 42), K(1, [x0 + 1.0, y0 - 2.2, 13], [x0 + 1.2, y0 - 3.2, 0], 42)];
    })(),
    cut: true,
  },
  /* 22 With the money strapped to his body. (lit canopy above, the bag on his front, turned to camera) */ {
    S: Flight,
    p: (u, f) => {
      const [x0, y0] = stairPt(PX(STARTS[20]), 3.3, 1);
      const X = x0 + 1.5 * 0.91 + 1.2 * u;
      const Y = y0 - 4.2 - 2.6 * u;
      const open = sm(c01(u / 0.3));
      return {
        planeX: PX(T(21, u)),
        stairs: 1,
        people: [coopJ({x: X, y: Y, z: 0, r3: [0, 0.46, 0.05 * Math.sin(f * 0.15)], expr: open > 0.5 ? 'neutral' : 'focused', armR: 'up', armL: 'up'})],
        extra: (
          <>
            <group position={[X, Y, 0]}>
              <Canopy open={open} />
            </group>
            <pointLight position={[X + 3, Y + 9, 6]} color="#D8E2FF" intensity={90} distance={45} decay={1.2} />
            <pointLight position={[X + 4, Y + 1.5, 6]} color="#C8D4F0" intensity={30} distance={30} decay={1.3} />
          </>
        ),
      };
    },
    post: {bloom: 0.5},
    cam: (() => {
      const [x0, y0] = stairPt(PX(STARTS[20]), 3.3, 1);
      const X = x0 + 1.37;
      return [K(0, [X + 5, y0 - 6.3, 10], [X, y0 - 2.4, 0], 52), K(1, [X + 6.5, y0 - 9.0, 12], [X + 1.2, y0 - 5.0, 0], 52)];
    })(),
    cut: true,
  },
  /* 23 The FBI searches for months. */ {
    S: Forest,
    p: (u, f) => ({
      people: [
        ...[-8, -5, -2, 1, 4, 7].map((x, i) => {
          const z = lerp(-7, -1.5, u) + (i % 2) * 0.8;
          return {look: i === 2 ? 'fbi' : 'searcher', x, y: gF(x, z), z, rot: 0.1 * Math.sin(i), walk: f * 0.34 + i, expr: i % 2 ? 'focused' : 'neutral', head: [0.35, 0.3 * Math.sin(f * 0.03 + i), 0], seed: i * 9};
        }),
      ],
      extra: (
        <>
          <Dog position={[-3.5, gF(-3.5, lerp(-6, -0.5, u)), lerp(-6, -0.5, u)]} rotation={[0, 0, 0]} />
          <Dog position={[5.5, gF(5.5, lerp(-6.5, -1, u)), lerp(-6.5, -1, u)]} rotation={[0, 0.2, 0]} color="#3A2A1E" />
        </>
      ),
    }),
    post: {bloom: 0.25},
    cam: [K(0, [12, 15, 15], [-1, 2, -5], 52), K(1, [5.5, 3.4, 5.5], [-1, 2.1, -3], 54)],
    cut: true,
  },
  /* 24 No body. No parachute. */ {
    S: Forest,
    p: (u, f) => ({
      people: [{look: 'searcher', x: -2.6, y: gF(-2.6, -3.5), z: -3.5, rot: face(0.6, 1), expr: 'worried', armR: u > 0.45 ? 'present' : 'down', armL: u > 0.45 ? 'present' : 'down', head: [0, 0.35 * Math.sin(f * 0.3), 0], seed: 12}],
      extra: <Dog position={[0.6, gF(0.6, -1.2), -1.2]} rotation={[0, 0.3, 0]} />,
    }),
    post: {bloom: 0.25},
    cam: [K(0, [2.4, gF(2.4, 4.5) + 0.75, 4.5], [-2.2, gF(-2.2, -3) + 1.2, -3], 48), K(1, [1.8, gF(1.8, 3.6) + 0.8, 3.6], [-2.4, gF(-2.4, -3.4) + 1.4, -3.4], 42)],
    cut: true,
  },
  /* 25 Nine years later, an eight-year-old boy digging by a river finds bundles of rotting twenty-dollar bills. */ {
    S: River,
    p: (u, f) => {
      const found = u > 0.58;
      const dig = Math.sin(f * 0.35);
      return {
        people: [
          boy({expr: found ? 'shocked' : 'focused', armR: found ? 'hold' : dig > 0 ? 'hold' : 'down', armL: found ? 'hold' : 'down', lean: found ? -0.05 : 0.25 + 0.12 * dig, head: [found ? 0.25 : 0.4, 0, 0], gripR: found ? 'front' : 'center', propR: found ? inHand(<MoneyStack position={[0, 0, 0]} rot />, [0, -0.05, 0.09]) : inHand(<ToyShovel />, [0, 0.1, 0.1])}),
          {look: 'neighbour', x: -6.5, z: -5.5, rot: 0.9, expr: 'happy', seed: 11},
          {look: 'mom', x: -4.6, z: -3.4, rot: 0.6, seated: true, seatH: 0.6, seed: 21},
        ],
      };
    },
    cam: [K(0, [-3.55, 0.8, -3.42], [-3.6, 0.03, -3.6], 40), K(0.17, [-3.52, 0.76, -3.4], [-3.6, 0.03, -3.6], 38), KC(0.18, [2.9, 0.85, -2.6], [0.5, 0.6, -0.3], 46), K(1, [2.5, 0.75, -2.1], [0.5, 0.55, -0.25], 40)],
    cut: true,
  },
  /* 26 The serial numbers match. */ {
    S: OfficeScene,
    p: (u) => ({
      people: [],
      cards: 2,
      hl: sm(c01((u - 0.15) / 0.4)),
      billAt: [-1.12, 0.798, 0.19],
      extra:
        u > 0.5 ? (
          <mesh position={[-1.06, 0.802, 0.172]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.7, 0.75, 1]}>
            <torusGeometry args={[0.03, 0.0025, 6, 32, Math.PI * 2 * sm(c01((u - 0.5) / 0.2))]} />
            <meshBasicMaterial color="#D8202A" />
          </mesh>
        ) : null,
    }),
    cam: [K(0, [-1.12, 1.4, 0.62], [-1.12, 0.79, 0.34], 44), K(1, [-1.12, 1.32, 0.56], [-1.12, 0.79, 0.34], 40)],
    cut: true,
  },
  /* 27 It's Cooper's money. */ {
    S: River,
    p: (u) => ({
      people: [
        boy({expr: u > 0.4 ? 'happy' : 'shocked', armR: 'hold', armL: 'hold', head: [0.05, 0, 0], gripR: 'front', propR: inHand(<MoneyStack position={[0, 0, 0]} rot />, [0, -0.05, 0.09])}),
        {look: 'neighbour', x: -1.2, z: -2.4, rot: face(1, 1), expr: 'shocked', armR: 'up', armL: 'up', seed: 11},
      ],
    }),
    cam: [K(0, [2.1, 1.02, 1.25], [0.55, 0.72, -0.25], 54), K(1, [1.95, 1.0, 1.1], [0.55, 0.74, -0.25], 48)],
    cut: true,
  },
  /* 28 But only about six thousand dollars of it. */ {
    S: River,
    p: () => ({people: [boy({expr: 'happy', armR: 'down', armL: 'down', head: [0.4, 0, 0]})]}),
    cam: [K(0, [1.85, 0.55, -0.15], [1.2, 0.04, 0.5], 38), K(1, [1.62, 0.4, 0.0], [1.2, 0.04, 0.5], 32)],
    cut: true,
  },
  /* 29 The rest of the money? */ {
    S: Forest,
    p: () => ({people: []}),
    post: {bloom: 0.25, bright: -0.04, sat: 0.1},
    cam: [K(0, [20, 9, 26], [-10, 6, -40], 50), K(1, [26, 22, 40], [-10, 4, -60], 54)],
    cut: true,
  },
  /* 30 And the man? Never found. */ {
    S: CabinScene,
    p: () => ({people: [], glow: 0.5, keyPos: [CX + 0.6, 1.4, 0.7], keyI: 8, extra: <Tie position={[CX + 0.05, 0.515, CZ]} rotation={[0, 0.5, 0]} />}),
    // a true fade to black under the last caption (a brightness grade left it dark red)
    over: (u) => <div style={{position: 'absolute', inset: 0, background: '#000', opacity: sm(c01((u - 0.62) / 0.38))}} />,
    cam: [K(0, [CX + 1.3, 1.2, 0.68], [CX + 0.02, 0.62, 0.95], 44), K(1, [CX + 0.95, 1.1, 0.78], [CX + 0.02, 0.57, 0.95], 34)],
    cut: true,
  },
];
// paper close-ups (the ticket, the serial list) ran 158-174: one stop down
CFG[5].expo = -0.14;
CFG[25].expo = -0.12;
CFG.forEach((c) => {
  // exposure per set, measured 17 Nov 2026 against the references (mean brightness 100-130):
  // the daylight sets were 157-178 after the highlight roll-off, so they get a lower exposure
  const EXPO = c.expo !== undefined ? c.expo : c.S === DayAirport ? -0.12 : c.S === River ? -0.14 : c.S === OfficeScene ? -0.08 : c.S === Forest ? -0.05 : 0.02;
  const LIT = {lit: true, bloom: 0.6, sat: 0.12, bright: EXPO};
  if (!c.post) c.post = LIT;
  else if (typeof c.post === 'function') {
    const pf = c.post;
    c.post = (u) => ({...LIT, ...pf(u), lit: true});
  } else c.post = {...LIT, ...c.post, lit: true};
});
// extra supersampling where flicker.py found shimmer on thin or far edges (railings, tree lines, small faces, curls)
[4, 9, 14, 15, 16].forEach((n) => (CFG[n - 1].ss = 2.5));
const built = makeShort({CFG, starts: STARTS, end: END, audio: 'ep05/narration.wav', captions: CAPTIONS});
export const ShortCooper = built.Short;
// test: the opening in the Panic Lab hero-boy style (shots 1-4, 0-8.5 s)
export const ShortCooperPL = (props) => {
  globalThis.__HH_CAST = 'pl';
  return <ShortCooper {...props} />;
};
export const COOPER_SHORT_FRAMES = built.TOTAL;
