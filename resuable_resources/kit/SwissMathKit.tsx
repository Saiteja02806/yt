import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import {FONTS} from './theme';

/**
 * Recurring Circular Monochrome Subject Anchor (SpaceX signature spatial anchor!)
 * Holds a high-contrast B&W circular emblem/portrait inside a delicate double hairline ring.
 */
export const SubjectAnchorBadge: React.FC<{
  imageFile?: string;
  monogram?: string;
  x: number;
  y: number;
  size?: number;
  opacity?: number;
}> = ({imageFile, monogram = 'IN', x, y, size = 128, opacity = 1}) => {
  return (
    <div
      style={{
        position: 'absolute',
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        borderRadius: '50%',
        border: '1.5px solid rgba(255,255,255,0.65)',
        padding: 5,
        backgroundColor: '#000000',
        opacity,
        zIndex: 20,
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          borderRadius: '50%',
          overflow: 'hidden',
          border: '1px solid rgba(255,255,255,0.22)',
          backgroundColor: '#111111',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {imageFile ? (
          <Img
            src={staticFile(imageFile)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              filter: 'grayscale(100%) contrast(1.25) brightness(0.95)',
            }}
          />
        ) : (
          <span
            style={{
              fontFamily: FONTS.sans,
              fontSize: size * 0.34,
              fontWeight: 300,
              letterSpacing: '0.08em',
              color: '#FFFFFF',
            }}
          >
            {monogram}
          </span>
        )}
      </div>
    </div>
  );
};

/**
 * TRUE Vertical Slot-Machine Odometer (SpaceX 0:03.75 - 0:05.0 craft!)
 * Each numeric digit rolls smoothly vertically through stacked digits 0-9
 * rendered in ultra-light Inter 200/300 — zero neon glow, zero robotic snapping.
 */
export const SlotMachineNumber: React.FC<{
  value: string;
  progress: number; // 0..1 roll progress
  fontSize?: number;
}> = ({value, progress, fontSize = 114}) => {
  const chars = value.split('');
  const lineH = Math.round(fontSize * 1.14);

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        fontFamily: FONTS.sans,
        fontSize,
        fontWeight: 200,
        color: '#FFFFFF',
        letterSpacing: '-0.02em',
        lineHeight: `${lineH}px`,
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      {chars.map((ch, idx) => {
        const isDigit = ch >= '0' && ch <= '9';
        if (!isDigit) {
          return (
            <span key={idx} style={{display: 'inline-block', opacity: interpolate(progress, [0, 0.2], [0, 1], {extrapolateRight: 'clamp'})}}>
              {ch}
            </span>
          );
        }
        const target = parseInt(ch, 10);
        // Each column spins slightly staggered for authentic mechanical reel feel
        const colProg = interpolate(progress, [0, 0.72 + (idx / chars.length) * 0.28], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        });
        const totalSteps = 10 + target; // spin one full reel + land cleanly on target digit!
        const currentPos = colProg * totalSteps;
        const digitFloor = Math.floor(currentPos) % 10;
        const digitNext = (digitFloor + 1) % 10;
        const frac = currentPos - Math.floor(currentPos);
        const speedBlur = colProg < 0.92 ? (1 - colProg) * 0.55 : 0;

        return (
          <div
            key={idx}
            style={{
              position: 'relative',
              height: lineH,
              width: Math.round(fontSize * 0.58),
              overflow: 'hidden',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: -frac * lineH,
                opacity: 1 - speedBlur * 0.45,
              }}
            >
              <div style={{height: lineH}}>{digitFloor}</div>
              <div style={{height: lineH}}>{digitNext}</div>
            </div>
            {/* Subtle ghosting overlay while spinning fast (matches SpaceX 4fps strip!) */}
            {speedBlur > 0.1 && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  opacity: speedBlur * 0.45,
                  transform: `translateY(${(0.5 - frac) * 14}px)`,
                }}
              >
                {(digitFloor + 5) % 10}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

/**
 * Swiss Monochrome Dot -> Hollow Square Morph (SpaceX 0:04 - 0:09.5 exact craft!)
 * Pure #000000 canvas, ultra-light Inter 200 hero digits, crisp 4px sharp pill badge.
 */
export const DotToSquareMathScene: React.FC<{
  anchorImage?: string;
  morphStartFrame?: number;
}> = ({anchorImage, morphStartFrame = 108}) => {
  const frame = useCurrentFrame();

  // Intro hairline "the math" (0..22) -> dots & odometer (22..108) -> squares & $5B (108..189)
  const introLine = interpolate(frame, [0, 14], [0, 1], {extrapolateRight: 'clamp'});
  const introFadeOut = interpolate(frame, [18, 28], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  const dotsActive = Math.max(0, frame - 22);
  const morph = interpolate(frame, [morphStartFrame, morphStartFrame + 18], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const odo1Prog = interpolate(frame, [24, 66], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const odo2Prog = interpolate(frame, [morphStartFrame, morphStartFrame + 38], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill style={{backgroundColor: '#000000'}}>
      <SubjectAnchorBadge imageFile={anchorImage} x={148} y={295} size={132} />

      {/* Opening Stark Hairline ("the math" — exact SpaceX 0:03.0 moment!) */}
      {introFadeOut > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: 900,
            left: 118,
            right: 118,
            opacity: introFadeOut,
          }}
        >
          <div
            style={{
              fontFamily: FONTS.sans,
              fontStyle: 'italic',
              fontWeight: 300,
              fontSize: 28,
              color: 'rgba(255,255,255,0.68)',
              marginBottom: 14,
            }}
          >
            the math
          </div>
          <div
            style={{
              width: `${introLine * 100}%`,
              height: 1,
              backgroundColor: 'rgba(255,255,255,0.35)',
            }}
          />
        </div>
      )}

      {/* Main Swiss Dot -> Square Morph Stage */}
      {frame >= 22 && (
        <div
          style={{
            position: 'absolute',
            top: 500,
            left: 0,
            right: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          {/* 10x10 Precision Grid (clean small dots morphing into crisp 1.5px hollow squares!) */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(10, 1fr)',
              gap: 36,
            }}
          >
            {Array.from({length: 100}).map((_, i) => {
              const row = Math.floor(i / 10);
              const col = i % 10;
              const appear = interpolate(dotsActive, [row * 2.5 + col * 0.8, row * 2.5 + col * 0.8 + 6], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });
              const size = interpolate(morph, [0, 1], [12, 18]);
              const radius = interpolate(morph, [0, 1], [50, 12]);
              return (
                <div
                  key={i}
                  style={{
                    width: 18,
                    height: 18,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <div
                    style={{
                      width: size,
                      height: size,
                      borderRadius: `${radius}%`,
                      backgroundColor: `rgba(255,255,255,${(1 - morph) * appear})`,
                      border: morph > 0.05 ? `1.6px solid rgba(255,255,255,${morph * 0.85 * appear})` : 'none',
                      transform: `scale(${appear})`,
                    }}
                  />
                </div>
              );
            })}
          </div>

          {/* Sharp 4px Bordered Editorial Micro-Pill (exact SpaceX "1 DOT = 1M KIDS") */}
          <div
            style={{
              marginTop: 52,
              fontFamily: FONTS.mono,
              fontSize: 18,
              fontWeight: 500,
              letterSpacing: '0.16em',
              color: 'rgba(255,255,255,0.82)',
              padding: '8px 20px',
              borderRadius: 4,
              border: '1px solid rgba(255,255,255,0.42)',
              backgroundColor: '#000000',
            }}
          >
            {morph < 0.5 ? '1 DOT = 1,000 GPUS' : '1 SQUARE = $50M INFRASTRUCTURE'}
          </div>

          {/* Ultra-Light Slot-Machine Hero Readout */}
          <div style={{marginTop: 46}}>
            {morph < 0.5 ? (
              <SlotMachineNumber value="100,000" progress={odo1Prog} fontSize={122} />
            ) : (
              <SlotMachineNumber value="$5,000,000,000" progress={odo2Prog} fontSize={94} />
            )}
          </div>

          {/* Restrained Light-Italic Sub-Label */}
          <div
            style={{
              marginTop: 14,
              fontFamily: FONTS.sans,
              fontStyle: 'italic',
              fontWeight: 300,
              fontSize: 32,
              color: '#8E949E',
            }}
          >
            {morph < 0.5 ? 'NVIDIA H100 / B200 class · one frontier cluster' : '$4B – $6B · chips, networking & power'}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

/**
 * Physical Orbit-to-Slice Scale Proof (EXACT SpaceX 0:15 - 0:22.2 physics!)
 * 1) Small $1.2B dot sits bottom-left legend while giant $100B hairline circle expands.
 * 2) $1.2B dot physically flies up onto the circle perimeter and orbits clockwise to 12 o'clock.
 * 3) Hairline ring thickens to solid matte #3C3C3C, orbiting dot compresses into crisp white 1.2% slice
 *    linked by a hairline 1px vertical stem to the circular subject anchor while center rolls 0.1% -> 1.2%!
 */
export const OrbitToSliceProofScene: React.FC<{
  anchorImage?: string;
}> = ({anchorImage}) => {
  const frame = useCurrentFrame();

  // Phase A (0..78): Big hairline $100B circle expands, $1.2B legend dot sits bottom-left
  const circleExpand = interpolate(frame, [4, 46], [0.18, 1.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const odoBillion = interpolate(frame, [16, 56], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  // Phase B (78..134): White $1.2B dot flies from legend (x=140, y=1480) onto bottom-right perimeter -> orbits clockwise to 12 o'clock!
  const flyToRing = interpolate(frame, [76, 102], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const orbitUp = interpolate(frame, [100, 142], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  // Phase C (140..216): Ring thickens to matte #3E3E3E, dot compresses into crisp white 1.2% top wedge, center rolls 1.2%!
  const thicken = interpolate(frame, [138, 158], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const pctRoll = interpolate(frame, [152, 196], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  const cx = 540;
  const cy = 990;
  const r = 320;
  const circ = 2 * Math.PI * r;

  // Orbit dot path: legend (152, 1490) -> ring at 50deg -> orbits to -90deg (12 o'clock)
  const startAngle = (55 * Math.PI) / 180;
  const endAngle = (-90 * Math.PI) / 180;
  const angle = interpolate(orbitUp, [0, 1], [startAngle, endAngle]);
  const ringX = cx + Math.cos(angle) * r;
  const ringY = cy + Math.sin(angle) * r;
  const dotX = interpolate(flyToRing, [0, 1], [160, ringX]);
  const dotY = interpolate(flyToRing, [0, 1], [1500, ringY]);

  const strokeW = interpolate(thicken, [0, 1], [1.5, 22]);
  const ringColor = thicken > 0.3 ? '#3E3E3E' : 'rgba(255,255,255,0.45)';

  return (
    <AbsoluteFill style={{backgroundColor: '#000000'}}>
      <SubjectAnchorBadge imageFile={anchorImage} x={540} y={445} size={160} />

      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        {/* Delicate 1px vertical stem linking subject anchor down to the 12 o'clock 1.2% slice! */}
        <line
          x1={540}
          y1={525}
          x2={540}
          y2={cy - r}
          stroke="rgba(255,255,255,0.28)"
          strokeWidth={1.2}
          opacity={interpolate(circleExpand, [0.5, 1], [0, 1], {extrapolateLeft: 'clamp'})}
        />

        {/* Main proportional circle */}
        <circle
          cx={cx}
          cy={cy}
          r={r * circleExpand}
          fill="none"
          stroke={ringColor}
          strokeWidth={strokeW}
        />

        {/* Subtle glowing 1.2% white top slice once dot locks at 12 o'clock */}
        {thicken > 0.2 && (
          <>
            <circle
              cx={cx}
              cy={cy - r}
              r={26}
              fill="rgba(255,255,255,0.16)"
              opacity={thicken}
            />
            <circle
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth={24}
              strokeDasharray={`${circ * 0.014 * thicken} ${circ}`}
              transform={`rotate(-92.5 ${cx} ${cy})`}
            />
          </>
        )}

        {/* The physical $1.2B dot flying onto perimeter and orbiting to 12 o'clock */}
        {thicken < 0.7 && (
          <circle
            cx={dotX}
            cy={dotY}
            r={interpolate(flyToRing, [0, 1], [22, 16])}
            fill="#FFFFFF"
            opacity={1 - thicken * 1.4}
          />
        )}
      </svg>

      {/* Bottom-left subtle "$1.2B" legend label (fades out once dot launches!) */}
      <div
        style={{
          position: 'absolute',
          left: 200,
          top: 1482,
          fontFamily: FONTS.sans,
          fontSize: 28,
          fontWeight: 300,
          color: 'rgba(255,255,255,0.75)',
          opacity: interpolate(flyToRing, [0, 0.35], [1, 0], {extrapolateRight: 'clamp'}),
        }}
      >
        $1.2B · IndiaAI Mission
      </div>

      {/* Center Ultra-Light Number Readout */}
      <div
        style={{
          position: 'absolute',
          top: cy - 86,
          left: 0,
          right: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
        }}
      >
        {thicken < 0.5 ? (
          <div style={{opacity: interpolate(thicken, [0, 0.45], [1, 0], {extrapolateRight: 'clamp'})}}>
            <SlotMachineNumber value="$100B" progress={odoBillion} fontSize={110} />
            <div
              style={{
                marginTop: 8,
                fontFamily: FONTS.sans,
                fontStyle: 'italic',
                fontWeight: 300,
                fontSize: 29,
                color: '#8E949E',
              }}
            >
              per US giant · every year
            </div>
          </div>
        ) : (
          <div style={{opacity: interpolate(thicken, [0.5, 0.9], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
            <SlotMachineNumber value="1.2%" progress={pctRoll} fontSize={126} />
            <div
              style={{
                marginTop: 8,
                fontFamily: FONTS.sans,
                fontStyle: 'italic',
                fontWeight: 300,
                fontSize: 30,
                color: '#8E949E',
              }}
            >
              of one company&apos;s annual spend
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

/**
 * Pure Monochrome Organic Radial Constellation (SpaceX 0:24 - 0:28 exact craft!)
 * 68 organically placed ringed white nodes firing ultra-thin 0.75px hairline rays inward.
 */
export const OrganicConstellationScene: React.FC<{
  anchorImage?: string;
}> = ({anchorImage}) => {
  const frame = useCurrentFrame();

  // First 42 frames: stark calm statement "It is not a talent gap." -> hard reveal of constellation!
  const showConstellation = frame >= 42;
  const local = Math.max(0, frame - 42);
  const dotFade = interpolate(local, [0, 26], [0, 1], {extrapolateRight: 'clamp'});
  const rayProgress = interpolate(local, [18, 68], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const cx = 540;
  const cy = 910;

  // Deterministic organic 68-node radial scatter (looks hand-curated in After Effects!)
  const nodes = Array.from({length: 68}).map((_, i) => {
    const golden = i * 2.3999632;
    const dist = 175 + ((i * 73) % 275);
    return {
      x: cx + Math.cos(golden) * dist,
      y: cy + Math.sin(golden) * dist,
      r: 3 + (i % 3) * 1.1,
      delay: (i % 16) * 1.4,
    };
  });

  return (
    <AbsoluteFill style={{backgroundColor: '#000000'}}>
      {!showConstellation ? (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingBottom: 140}}>
          <div
            style={{
              fontFamily: FONTS.sans,
              fontSize: 64,
              fontWeight: 300,
              color: '#FFFFFF',
              letterSpacing: '-0.02em',
              opacity: interpolate(frame, [0, 10], [0, 1], {extrapolateRight: 'clamp'}),
            }}
          >
            It&apos;s not a{' '}
            <span style={{fontFamily: FONTS.serifItalic, fontStyle: 'italic', fontSize: 74}}>
              talent gap.
            </span>
          </div>
        </AbsoluteFill>
      ) : (
        <>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
            {nodes.map((nd, idx) => {
              const p = interpolate(rayProgress, [0, 1], [0, 1]);
              const rx = interpolate(p, [0, 1], [nd.x, cx]);
              const ry = interpolate(p, [0, 1], [nd.y, cy]);
              return (
                <g key={idx}>
                  <line
                    x1={nd.x}
                    y1={nd.y}
                    x2={rx}
                    y2={ry}
                    stroke="rgba(255,255,255,0.22)"
                    strokeWidth={0.85}
                  />
                  <circle cx={nd.x} cy={nd.y} r={nd.r + 4} fill="none" stroke="rgba(255,255,255,0.24)" strokeWidth={0.8} opacity={dotFade} />
                  <circle cx={nd.x} cy={nd.y} r={nd.r} fill="#FFFFFF" opacity={dotFade} />
                </g>
              );
            })}
          </svg>

          <SubjectAnchorBadge imageFile={anchorImage} x={cx} y={cy} size={172} />

          {/* Restrained sharp 4px label below constellation (exact SpaceX "FAMILIES WITH A STAKE") */}
          <div
            style={{
              position: 'absolute',
              top: 1315,
              left: 0,
              right: 0,
              display: 'flex',
              justifyContent: 'center',
              opacity: rayProgress,
            }}
          >
            <div
              style={{
                fontFamily: FONTS.mono,
                fontSize: 18,
                fontWeight: 500,
                letterSpacing: '0.16em',
                color: 'rgba(255,255,255,0.84)',
                padding: '9px 22px',
                borderRadius: 4,
                border: '1px solid rgba(255,255,255,0.42)',
                backgroundColor: '#000000',
              }}
            >
              INDIAN ENGINEERS INSIDE US FRONTIER LABS
            </div>
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

/**
 * Calm Starfield Closing Thesis (EXACT SpaceX 0:39 - 0:44.5 ending!)
 */
export const StarfieldThesisScene: React.FC<{
  anchorImage?: string;
}> = ({anchorImage}) => {
  const frame = useCurrentFrame();
  const pull = interpolate(frame, [0, 156], [1.0, 1.24], {extrapolateRight: 'clamp'});
  const labelIn = interpolate(frame, [16, 36], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const subIn = interpolate(frame, [52, 80], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  const cx = 540;
  const cy = 860;
  const stars = Array.from({length: 210}).map((_, i) => {
    const angle = i * 2.3999632;
    const baseDist = 115 + Math.sqrt(i) * 44;
    return {
      x: cx + Math.cos(angle) * baseDist * pull,
      y: cy + Math.sin(angle) * baseDist * pull,
      r: 1.2 + (i % 3) * 0.85,
      op: 0.35 + (i % 5) * 0.14,
    };
  });

  return (
    <AbsoluteFill style={{backgroundColor: '#000000'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        {stars.map((s, idx) => (
          <circle key={idx} cx={s.x} cy={s.y} r={s.r} fill={`rgba(255,255,255,${s.op})`} />
        ))}
      </svg>

      <SubjectAnchorBadge imageFile={anchorImage} x={cx} y={cy} size={170} />

      <div
        style={{
          position: 'absolute',
          top: 1020,
          left: 0,
          right: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 24,
        }}
      >
        <div
          style={{
            fontFamily: FONTS.mono,
            fontSize: 20,
            fontWeight: 500,
            letterSpacing: '0.18em',
            color: '#FFFFFF',
            padding: '9px 22px',
            borderRadius: 4,
            border: '1px solid rgba(255,255,255,0.45)',
            backgroundColor: '#000000',
            opacity: labelIn,
          }}
        >
          THE REAL WIN
        </div>

        <div
          style={{
            fontFamily: FONTS.sans,
            fontStyle: 'italic',
            fontWeight: 300,
            fontSize: 38,
            color: 'rgba(255,255,255,0.82)',
            textAlign: 'center',
            maxWidth: 780,
            opacity: subIn,
          }}
        >
          own the products built on top
        </div>
      </div>

      {/* Quiet minimal personal signature */}
      <div
        style={{
          position: 'absolute',
          top: 175,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontFamily: FONTS.mono,
          fontSize: 17,
          letterSpacing: '0.24em',
          color: 'rgba(255,255,255,0.34)',
        }}
      >
        TEJA CHUNDU
      </div>
    </AbsoluteFill>
  );
};
