// @ts-nocheck
// Episode 5: detailed 1970s airliners in METRES (place inside <group scale={PROP_SCALE}>). Nose points +x.
// One smooth lathe fuselage with a PAINTED LIVERY texture (windows, cheat lines, doors, panel seams, airline name,
// registration, cockpit glass, radome), real nacelles (intake lip, fan face, spinner, exhaust cone), swept wing
// with flap-track fairings, T-tail or conventional tail, detailed gear. kind: '727' | 'dc9' | '707'.
import * as THREE from 'three';
import React, {useMemo} from 'react';
import {Part, canvasTex} from './toon3d';
import {Box} from './BrazilSets';

const KINDS = {
  '727': {L: 41, R: 1.9, span: 16, tail: 'T', eng: 'rear3', wingX: 1.5, stairs: true},
  dc9: {L: 31, R: 1.6, span: 14, tail: 'T', eng: 'rear2', wingX: 0.5, stairs: false},
  '707': {L: 46, R: 1.9, span: 20, tail: 'low', eng: 'wing4', wingX: 3, stairs: false},
};
export const LIVERIES = {
  northstar: {body: '#EEF1F4', belly: '#AEB5BE', stripe: '#1F4E9A', pin: '#C8323A', tail: '#C8323A', name: 'NORTHSTAR', reg: 'N4710S'},
  sunwest: {body: '#F4F1E8', belly: '#C9BFA8', stripe: '#E07A1E', pin: '#C8323A', tail: '#E07A1E', name: 'SUNWEST', reg: 'N3302W'},
  pacific: {body: '#E8EEF2', belly: '#9AA6B4', stripe: '#2F8A7A', pin: '#1F4E9A', tail: '#2F8A7A', name: 'PACIFIC AIR', reg: 'N7091P'},
  coast: {body: '#F2F2EE', belly: '#B8B8B0', stripe: '#6A3A8A', pin: '#E0B030', tail: '#6A3A8A', name: 'COASTLINE', reg: 'N2207C'},
};

// fuselage radius along its length (x from -L/2 tail to +L/2 nose)
const radiusAt = (x, L, R) => {
  const nose = 6.2, tail = L * 0.24;
  if (x > L / 2 - nose) {
    const k = (x - (L / 2 - nose)) / nose;
    // tapered airliner nose: full radius at the cabin, rounding down to a small radome
    return R * Math.max(0.04, Math.pow(Math.cos((k * Math.PI) / 2), 0.62));
  }
  if (x < -L / 2 + tail) {
    const k = (-L / 2 + tail - x) / tail;
    return R * (1 - 0.72 * Math.pow(k, 1.6));
  }
  return R;
};

// livery painted on the lathe's UVs: u goes round (0 = +z side, 0.25 = belly, 0.5 = -z side, 0.75 = top),
// v goes along the body (0 = tail, 1 = nose). Canvas x = u, canvas y = (1 - v).
const liveryTex = (k, Lv) =>
  canvasTex(2048, 2048, (c, W, H) => {
    const {L, R} = k;
    const yOf = (x) => (1 - (x + L / 2) / L) * H; // body x (m) -> canvas y
    const uOf = (u) => u * W;
    c.fillStyle = Lv.body;
    c.fillRect(0, 0, W, H);
    // belly
    c.fillStyle = Lv.belly;
    c.fillRect(uOf(0.09), 0, uOf(0.32), H);
    // cheat lines on both sides: blue band + thin pinstripe below the window row
    const band = (u0, u1, col) => {
      c.fillStyle = col;
      if (u0 < 0) {
        c.fillRect(uOf(1 + u0), yOf(L / 2 - 5.6), uOf(-u0), yOf(-L / 2 + 6) - yOf(L / 2 - 5.6));
        c.fillRect(0, yOf(L / 2 - 5.6), uOf(u1), yOf(-L / 2 + 6) - yOf(L / 2 - 5.6));
      } else c.fillRect(uOf(u0), yOf(L / 2 - 5.6), uOf(u1 - u0), yOf(-L / 2 + 6) - yOf(L / 2 - 5.6));
    };
    band(-0.02, 0.018, Lv.stripe);
    band(0.022, 0.03, Lv.pin);
    band(0.482, 0.52, Lv.stripe);
    band(0.47, 0.478, Lv.pin);
    // panel seams: rings every 1.6 m, two long seams
    c.strokeStyle = 'rgba(70,80,95,0.35)';
    c.lineWidth = 2;
    for (let x = -L / 2 + 2; x < L / 2 - 4; x += 1.6) {
      c.beginPath();
      c.moveTo(0, yOf(x));
      c.lineTo(W, yOf(x));
      c.stroke();
    }
    [0.07, 0.43, 0.75].forEach((u) => {
      c.beginPath();
      c.moveTo(uOf(u), 0);
      c.lineTo(uOf(u), H);
      c.stroke();
    });
    // passenger windows (rounded, framed) on both sides, above the band
    const win = (u, x) => {
      const cx = uOf(u), cy = yOf(x);
      c.fillStyle = '#C9CED6';
      c.beginPath();
      c.roundRect(cx - 18, cy - 9, 36, 18, 7);
      c.fill();
      c.fillStyle = '#1C2638';
      c.beginPath();
      c.roundRect(cx - 14, cy - 6, 28, 12, 5);
      c.fill();
      c.fillStyle = 'rgba(160,190,230,0.55)';
      c.fillRect(cx - 10, cy - 4, 6, 3);
    };
    for (let x = L / 2 - 7; x > -L / 2 + 8; x -= 0.52) {
      win(0.955, x);
      win(0.545, x);
    }
    // doors: front passenger door + galley door, over-wing exits, outlined
    const door = (u, x, w, h) => {
      c.strokeStyle = 'rgba(50,58,70,0.85)';
      c.lineWidth = 4;
      c.beginPath();
      c.roundRect(uOf(u) - h / 2, yOf(x) - w / 2, h, w, 8);
      c.stroke();
    };
    door(0.985, L / 2 - 6.4, 40, 95);
    door(0.515, L / 2 - 6.4, 40, 95);
    door(0.97, k.wingX - 0.5, 24, 40);
    door(0.53, k.wingX - 0.5, 24, 40);
    // airline name above the windows (reads nose-to-tail on each side) and the registration near the tail
    const text = (u, x, s, size, rot) => {
      c.save();
      c.translate(uOf(u), yOf(x));
      c.rotate(rot);
      // the lathe UVs turn the canvas half a turn; turn the text back so it reads from outside
      c.scale(-1, -1);
      c.fillStyle = Lv.stripe;
      c.font = `bold ${size}px Arial Black, Arial`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(s, 0, 0);
      c.restore();
    };
    text(0.915, 2, Lv.name, 64, Math.PI / 2);
    text(0.585, 2, Lv.name, 64, -Math.PI / 2);
    text(0.95, -L / 2 + 8, Lv.reg, 30, Math.PI / 2);
    text(0.55, -L / 2 + 8, Lv.reg, 30, -Math.PI / 2);
    // cockpit glass: six panes wrapping the top of the nose, black frames
    const ny = yOf(L / 2 - 1.85);
    [-0.2, -0.13, -0.045, 0.045, 0.13, 0.2].forEach((d) => {
      const u = 0.75 + d;
      const big = Math.abs(d) < 0.1;
      const ww = big ? 92 : 76, hh = big ? 40 : 30;
      c.fillStyle = '#5A6270';
      c.beginPath();
      c.roundRect(uOf(u) - ww / 2 - 6, ny - hh / 2 - 6, ww + 12, hh + 12, 9);
      c.fill();
      const gr = c.createLinearGradient(0, ny - hh / 2, 0, ny + hh / 2);
      gr.addColorStop(0, '#9FB8D8');
      gr.addColorStop(0.5, '#3A5070');
      gr.addColorStop(1, '#1A2436');
      c.fillStyle = gr;
      c.beginPath();
      c.roundRect(uOf(u) - ww / 2, ny - hh / 2, ww, hh, 6);
      c.fill();
    });
    // radome tip
    c.fillStyle = '#4A505A';
    c.fillRect(0, 0, W, yOf(L / 2 - 0.3));
  });

const emblemTex = (Lv) =>
  canvasTex(256, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#FFFFFF';
    c.beginPath();
    c.arc(w / 2, h / 2, 100, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = Lv.tail;
    c.beginPath(); // a five-point star (the made-up airline's mark)
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 34 : 82;
      c.lineTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r);
    }
    c.fill();
  });

const extrude = (pts, depth, bevel = 0.05) => {
  const s = new THREE.Shape();
  pts.forEach((p, i) => (i === 0 ? s.moveTo(p[0], p[1]) : s.lineTo(p[0], p[1])));
  const g = new THREE.ExtrudeGeometry(s, {depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2});
  g.translate(0, 0, -depth / 2);
  g.computeVertexNormals();
  return g;
};

// jet engine pod along +x: intake lip, fan face + spinner, body, exhaust cone
const Engine = ({len = 5, r = 0.75, color = '#C9CED6'}) => {
  const g = useMemo(() => {
    const pts = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const rr = r * (t < 0.12 ? 0.88 + t : t > 0.7 ? 1 - (t - 0.7) * 0.9 : 1);
      pts.push(new THREE.Vector2(rr, -len / 2 + t * len));
    }
    const body = new THREE.LatheGeometry(pts.reverse(), 32);
    body.rotateZ(-Math.PI / 2);
    const lip = new THREE.TorusGeometry(r * 0.92, r * 0.1, 10, 32);
    lip.rotateY(Math.PI / 2);
    const spin = new THREE.ConeGeometry(r * 0.28, r * 0.6, 20);
    spin.rotateZ(-Math.PI / 2);
    const cone = new THREE.ConeGeometry(r * 0.45, r * 1.2, 20);
    cone.rotateZ(Math.PI / 2);
    return {body, lip, spin, cone};
  }, [len, r]);
  return (
    <group>
      <Part geo={g.body} color={color} line={0.02} side={THREE.DoubleSide} />
      <mesh geometry={g.lip} position={[len / 2 - 0.05, 0, 0]}>
        <meshStandardMaterial color="#E8ECF0" metalness={0.7} roughness={0.25} />
      </mesh>
      <mesh position={[len / 2 - 0.35, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <circleGeometry args={[r * 0.82, 28]} />
        <meshToonMaterial color="#2A2E36" />
      </mesh>
      {Array.from({length: 18}).map((_, i) => (
        <mesh key={i} position={[len / 2 - 0.33, 0, 0]} rotation={[(i / 18) * Math.PI * 2, 0, 0]}>
          <boxGeometry args={[0.02, r * 0.78, 0.07]} />
          <meshBasicMaterial color="#4A505A" />
        </mesh>
      ))}
      <mesh geometry={g.spin} position={[len / 2 - 0.1, 0, 0]}>
        <meshStandardMaterial color="#D9DEE4" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh geometry={g.cone} position={[-len / 2 - 0.3, 0, 0]}>
        <meshToonMaterial color="#3A3D45" />
      </mesh>
    </group>
  );
};

const Wheel = ({position}) => (
  <group position={position}>
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.55, 0.55, 0.36, 22]} />
      <meshToonMaterial color="#1B1B1F" />
    </mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.3, 0.3, 0.38, 18]} />
      <meshToonMaterial color="#B9BFC8" />
    </mesh>
  </group>
);

export const Jet = ({kind = '727', livery = 'northstar', position, rotation, stairs = 0, gear = 1, lights = 1, cabinGlow = 0, frontStairs = 0}) => {
  const k = KINDS[kind];
  const Lv = LIVERIES[livery];
  const {L, R} = k;
  const g = useMemo(() => {
    const pts = [];
    for (let i = 0; i <= 80; i++) {
      const x = -L / 2 + (i / 80) * L;
      pts.push(new THREE.Vector2(Math.max(0.02, radiusAt(x, L, R)), x));
    }
    const body = new THREE.LatheGeometry(pts, 56);
    body.rotateZ(-Math.PI / 2);
    const half = k.span;
    const wing = extrude([[k.wingX + 3.5, 0], [k.wingX - 3.0, 0], [k.wingX - 3.0 - half * 0.62, half], [k.wingX - 1.4 - half * 0.62, half]], 0.32, 0.07);
    wing.rotateX(Math.PI / 2);
    const finH = kind === '707' ? 7 : 6.2;
    const fin = extrude([[-L / 2 + 9, 0], [-L / 2 + 2.2, 0], [-L / 2 - 0.4, finH], [-L / 2 + 3.4, finH]], 0.34, 0.06);
    const stab = extrude([[0, 0], [-3.4, 0], [-5.4, 5.2], [-4.0, 5.2]], 0.22, 0.05);
    stab.rotateX(Math.PI / 2);
    return {body, wing, fin, stab, finH};
  }, [kind]);
  const livTex = useMemo(() => liveryTex(k, Lv), [kind, livery]);
  const emblem = useMemo(() => emblemTex(Lv), [livery]);
  const Y = 3.1;
  const sides = [1, -1];
  const tailTop = R * 0.55 + g.finH;
  return (
    <group position={position} rotation={rotation}>
      <group position={[0, Y, 0]}>
        <mesh geometry={g.body} castShadow receiveShadow>
          <meshToonMaterial map={livTex} />
        </mesh>
        {/* wings + flap-track fairings + red/green tip lights */}
        {sides.map((s) => (
          <group key={'w' + s} scale={[1, 1, s]}>
            <Part geo={g.wing} color={Lv.body} line={0.025} position={[0, -R * 0.55, 0]} side={THREE.DoubleSide} />
            {[0.3, 0.55, 0.8].map((t) => (
              <Box key={t} size={[2.2, 0.3, 0.3]} position={[k.wingX - 3.4 - k.span * 0.62 * t, -R * 0.55 - 0.25, k.span * t]} color={Lv.belly} line={0.006} />
            ))}
            <Box size={[0.3, 0.18, 0.18]} position={[k.wingX - 2.2 - k.span * 0.62, -R * 0.55, k.span + 0.05]} color={s > 0 ? '#30FF60' : '#FF3030'} glow={1.6 * lights} emissive={s > 0 ? '#20FF50' : '#FF2020'} line={0} />
          </group>
        ))}
        {/* tail: fin in the airline colour with the emblem; T-tail or low stabiliser */}
        <Part geo={g.fin} color={Lv.tail} line={0.025} position={[0, R * 0.55, 0]} />
        {sides.map((s) => (
          <mesh key={'em' + s} position={[-L / 2 + 3.6, R * 0.55 + g.finH * 0.55, s * 0.19]} rotation={[0, s > 0 ? 0 : Math.PI, 0]}>
            <planeGeometry args={[2.2, 2.2]} />
            <meshBasicMaterial map={emblem} transparent />
          </mesh>
        ))}
        {sides.map((s) => (
          <group key={'st' + s} scale={[1, 1, s]}>
            <Part geo={g.stab} color={Lv.body} line={0.022} position={k.tail === 'T' ? [-L / 2 + 0.6, tailTop + 0.1, 0] : [-L / 2 + 6.4, 0.6, 0]} side={THREE.DoubleSide} />
          </group>
        ))}
        {/* engines */}
        {(k.eng === 'rear3' || k.eng === 'rear2') &&
          sides.map((s) => (
            <group key={'re' + s} position={[-L / 2 + 8.5, R * 0.45, s * (R + 0.95)]}>
              <Engine len={5.2} r={0.78} color={Lv.body} />
              <Box size={[2.2, 0.3, 0.9]} position={[0, 0, -s * 0.75]} color={Lv.body} line={0.01} />
            </group>
          ))}
        {k.eng === 'rear3' && (
          <group>
            {/* the 727's centre engine: S-duct intake on the spine in front of the fin, exhaust at the tail */}
            {/* raised spine fairing carrying the centre engine's oval intake (flush, not floating) */}
            <mesh position={[-L / 2 + 5.4, R * 0.62 + 0.55, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.95, 1, 1.1]}>
              <capsuleGeometry args={[0.66, 6.6, 10, 24]} />
              <meshToonMaterial color={Lv.body} />
            </mesh>
            <mesh position={[-L / 2 + 9.42, R * 0.62 + 0.7, 0]} rotation={[0, Math.PI / 2, 0]} scale={[1.15, 0.85, 1]}>
              <torusGeometry args={[0.5, 0.09, 10, 28]} />
              <meshStandardMaterial color="#E8ECF0" metalness={0.6} roughness={0.3} />
            </mesh>
            <mesh position={[-L / 2 + 9.43, R * 0.62 + 0.7, 0]} rotation={[0, Math.PI / 2, 0]} scale={[1.15, 0.85, 1]}>
              <circleGeometry args={[0.46, 24]} />
              <meshBasicMaterial color="#141418" />
            </mesh>
            <mesh position={[-L / 2 + 0.06, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
              <circleGeometry args={[0.42, 22]} />
              <meshBasicMaterial color="#141418" />
            </mesh>
          </group>
        )}
        {k.eng === 'wing4' &&
          [0.3, 0.6].flatMap((t) =>
            sides.map((s) => (
              <group key={t + '_' + s} position={[k.wingX - 0.2 - k.span * 0.62 * t + 2.2, -R * 0.55 - 1.0, s * k.span * t]}>
                <Engine len={4.2} r={0.62} color={Lv.body} />
                <Box size={[2.6, 0.9, 0.18]} position={[-0.4, 0.7, 0]} color={Lv.body} line={0.008} />
              </group>
            ))
          )}
        {/* beacons (red, top and belly) */}
        <Box size={[0.3, 0.22, 0.3]} position={[2, R + 0.1, 0]} color="#FF3030" glow={1.6 * lights} emissive="#FF2020" line={0} />
        <Box size={[0.3, 0.22, 0.3]} position={[0, -R - 0.08, 0]} color="#FF3030" glow={1.4 * lights} emissive="#FF2020" line={0} />
        {/* lit cabin at night: a warm glow strip behind the window row */}
        {cabinGlow > 0 &&
          sides.map((s) => (
            <Box key={'cg' + s} size={[L - 16, 0.18, 0.02]} position={[1, R * 0.3, s * (R + 0.012)]} color="#FFD88A" glow={cabinGlow * 1.5} emissive="#FFC860" line={0} />
          ))}
        {/* 727 rear airstair: hinged under the tail; stairs 1 = ~38 deg in flight, 0.6 = resting on the ground when parked */}
        {k.stairs && (
          <group position={[-L / 2 + 6.4, -radiusAt(-L / 2 + 6.4, L, R) + 0.2, 0]} rotation={[0, 0, stairs * 0.66]}>
            <Box size={[3.6, 0.16, 1.0]} position={[-1.8, 0, 0]} color="#9AA2AC" line={0.015} />
            {Array.from({length: 8}).map((_, i) => (
              <Box key={i} size={[0.07, 0.07, 0.92]} position={[-0.2 - i * 0.44, 0.11, 0]} color="#5A6068" line={0} />
            ))}
            {[0.47, -0.47].map((z) => (
              <group key={z}>
                <Box size={[3.4, 0.04, 0.04]} position={[-1.8, 0.62, z]} color="#5A6068" line={0} />
                {[0.4, 1.8, 3.2].map((x) => (
                  <Box key={x} size={[0.04, 0.6, 0.04]} position={[-x, 0.32, z]} color="#5A6068" line={0} />
                ))}
              </group>
            ))}
          </group>
        )}
      </group>
      {/* front boarding stairs (separate stair truck handles the parked view); gear */}
      {gear > 0 && (
        <group>
          <Box size={[0.22, Y - 0.6, 0.22]} position={[L / 2 - 5, (Y - 0.6) / 2 + 0.3, 0]} color="#7A8088" line={0.008} />
          <Wheel position={[L / 2 - 5, 0.55, 0.25]} />
          <Wheel position={[L / 2 - 5, 0.55, -0.25]} />
          {sides.map((s) => (
            <group key={'mg' + s} position={[k.wingX - 2.4, 0, s * (k.span * 0.2)]}>
              <Box size={[0.3, Y - 0.6, 0.3]} position={[0, (Y - 0.6) / 2 + 0.3, 0]} color="#7A8088" line={0.008} />
              <Box size={[1.4, 0.08, 0.6]} position={[0, Y - 1.6, s * 0.3]} rotation={[s * 1.2, 0, 0]} color={Lv.belly} line={0.006} />
              <Wheel position={[0.5, 0.55, 0.22]} />
              <Wheel position={[-0.5, 0.55, 0.22]} />
              <Wheel position={[0.5, 0.55, -0.22]} />
              <Wheel position={[-0.5, 0.55, -0.22]} />
            </group>
          ))}
        </group>
      )}
    </group>
  );
};
