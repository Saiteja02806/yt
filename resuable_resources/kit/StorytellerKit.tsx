import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

/**
 * Teja Style #5: Storyteller (Tactile 2.5D Cinema Documentary)
 * Pixel-calibrated from Angelo Manalo's reference Short.
 */
export const STORY = {
  noirBg: '#0B0A09',
  noirMid: '#161310',
  parchment: '#E8DFCE',
  manila: '#DDD2BC',
  printBorder: '#EFECE6',
  amberGlow: '#D99442',
  crimson: '#DC2626',
  inkLight: '#F7F4EE',
  inkDark: '#1A1714',
  fontSans: "'Inter', -apple-system, sans-serif",
  fontMono: "'JetBrains Mono', monospace",
  fontSerif: "'Instrument Serif', Georgia, serif",
} as const;

export const CinemaDarkroomShell: React.FC<{
  children: React.ReactNode;
  warmth?: number;
  lightShaft?: boolean;
}> = ({children, warmth = 0.14, lightShaft = true}) => {
  const frame = useCurrentFrame();
  const shaftX = interpolate(frame, [0, 180], [-140, 180], {extrapolateRight: 'extend'}) % 320;
  const grainSeed = (frame * 17) % 100;

  return (
    <AbsoluteFill style={{backgroundColor: STORY.noirBg, overflow: 'hidden', fontFamily: STORY.fontSans}}>
      <link rel="stylesheet" href={staticFile('fonts/brand-fonts.css')} />
      {children}

      {/* Drifting tungsten window light shaft */}
      {lightShaft && (
        <div
          style={{
            position: 'absolute',
            inset: -120,
            pointerEvents: 'none',
            background: `linear-gradient(118deg, transparent 24%, rgba(217,148,66,${warmth}) 46%, rgba(255,236,204,${warmth * 0.45}) 50%, transparent 72%)`,
            transform: `translateX(${Math.sin(shaftX * 0.02) * 55}px)`,
            mixBlendMode: 'screen',
          }}
        />
      )}

      {/* Cinema darkroom radial vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background:
            'radial-gradient(ellipse 82% 76% at 50% 48%, rgba(0,0,0,0) 42%, rgba(8,6,5,0.58) 82%, rgba(5,4,3,0.88) 100%)',
        }}
      />

      {/* Unified 35mm fine film grain (SVG fractal noise — lightweight & deterministic) */}
      <svg
        width="1080"
        height="1920"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          opacity: 0.055,
          mixBlendMode: 'overlay',
        }}
      >
        <filter id={`grain-${grainSeed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="2" seed={grainSeed} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="1080" height="1920" filter={`url(#grain-${grainSeed})`} />
      </svg>
    </AbsoluteFill>
  );
};

/** Backlit amber studio window grid behind darkroom portraits (Angelo t=0s & t=48s) */
export const ArchivalWindowBackdrop: React.FC<{
  mode?: 'grid-left' | 'strip-mid';
  topPx?: number;
  opacity?: number;
}> = ({mode = 'grid-left', topPx = 760, opacity = 0.85}) => {
  if (mode === 'strip-mid') {
    return (
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: topPx,
          height: 112,
          display: 'flex',
          gap: 14,
          padding: '0 24px',
          opacity,
        }}
      >
        {Array.from({length: 10}).map((_, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              height: '100%',
              background: 'linear-gradient(180deg, #E2B36B 0%, #B87B32 100%)',
              boxShadow: '0 0 28px rgba(217,148,66,0.35)',
              opacity: i % 3 === 1 ? 0.72 : 0.92,
            }}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      style={{
        position: 'absolute',
        left: -20,
        top: 60,
        width: 560,
        height: 480,
        display: 'grid',
        gridTemplateColumns: 'repeat(6, 1fr)',
        gridTemplateRows: 'repeat(5, 1fr)',
        gap: 10,
        padding: 14,
        backgroundColor: '#2B231B',
        opacity,
        filter: 'blur(2.5px)',
        boxShadow: '0 0 110px rgba(226,184,120,0.35)',
      }}
    >
      {Array.from({length: 30}).map((_, i) => (
        <div
          key={i}
          style={{
            background: 'linear-gradient(180deg, #EFE1C6 0%, #D4BC94 100%)',
            opacity: 0.78 + ((i * 7) % 5) * 0.04,
          }}
        />
      ))}
    </div>
  );
};

/** Giant condensed crimson background year/stat sitting BEHIND alpha cutouts (Angelo t=5s, t=48s) */
export const CrimsonHeroStamp: React.FC<{
  text: string;
  topPx?: number;
  fontSize?: number;
  delay?: number;
  color?: string;
}> = ({text, topPx = 150, fontSize = 260, delay = 0, color = STORY.crimson}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: Math.max(0, frame - delay), fps, config: {damping: 16, stiffness: 200}});
  const scale = interpolate(p, [0, 1], [1.14, 1]);
  const opacity = interpolate(frame, [delay, delay + 9], [0, 0.95], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: topPx,
        textAlign: 'center',
        fontSize,
        fontWeight: 900,
        letterSpacing: '-0.055em',
        lineHeight: 0.92,
        color,
        opacity,
        transform: `scale(${scale})`,
        textShadow: '0 12px 48px rgba(220,38,38,0.38)',
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      {text}
    </div>
  );
};

/** Physical bordered archival photo print resting on a 3D desk/map (Angelo t=2s, t=23s, t=27s) */
export const TabletopPrint: React.FC<{
  src: string;
  width: number;
  height: number;
  x: number;
  y: number;
  rotation?: number;
  delay?: number;
  slideFromY?: number;
  caption?: string;
  sepiaGrade?: boolean;
}> = ({
  src,
  width,
  height,
  x,
  y,
  rotation = -4,
  delay = 0,
  slideFromY = 120,
  caption,
  sepiaGrade = true,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: Math.max(0, frame - delay), fps, config: {damping: 15, stiffness: 170}});
  const ty = interpolate(p, [0, 1], [slideFromY, 0]);
  const op = interpolate(frame, [delay, delay + 7], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width,
        backgroundColor: STORY.printBorder,
        padding: 14,
        paddingBottom: caption ? 42 : 14,
        boxShadow: '0 30px 65px rgba(0,0,0,0.72), 0 4px 12px rgba(0,0,0,0.45)',
        transform: `translateY(${ty}px) rotate(${rotation}deg)`,
        opacity: op,
      }}
    >
      <div style={{width: '100%', height, overflow: 'hidden', backgroundColor: '#141210'}}>
        <Img
          src={staticFile(src)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            filter: sepiaGrade ? 'contrast(1.12) saturate(0.78) sepia(0.18)' : 'contrast(1.06)',
          }}
        />
      </div>
      {caption && (
        <div
          style={{
            position: 'absolute',
            left: 16,
            right: 16,
            bottom: 10,
            fontFamily: STORY.fontMono,
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: '0.1em',
            color: '#2A2520',
            textTransform: 'uppercase',
          }}
        >
          {caption}
        </div>
      )}
    </div>
  );
};

/** Museum hairline leader pin + uppercase JetBrains Mono name/role label (Angelo t=7s, t=19s) */
export const LeaderPinLabel: React.FC<{
  x: number;
  y: number;
  stemHeight?: number;
  direction?: 'down' | 'up';
  title: string;
  subtitle?: string;
  delay?: number;
  align?: 'left' | 'center' | 'right';
  darkInk?: boolean;
}> = ({
  x,
  y,
  stemHeight = 96,
  direction = 'down',
  title,
  subtitle,
  delay = 0,
  align = 'left',
  darkInk = false,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [delay, delay + 12], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const textOp = interpolate(frame, [delay + 5, delay + 14], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const h = stemHeight * p;
  const textShiftX = align === 'center' ? '-50%' : align === 'right' ? '-100%' : '0%';
  const strokeCol = darkInk ? '#1A1714' : '#F7F4EE';
  const titleCol = darkInk ? '#1A1714' : '#FFFFFF';
  const subCol = darkInk ? 'rgba(26,23,20,0.82)' : 'rgba(232,223,206,0.9)';
  const shadow = darkInk ? '0 1px 0 rgba(255,255,255,0.4)' : '0 3px 16px rgba(0,0,0,0.95)';

  return (
    <div style={{position: 'absolute', left: x, top: y, pointerEvents: 'none'}}>
      {/* Hollow pin circle */}
      <div
        style={{
          position: 'absolute',
          left: -6,
          top: -6,
          width: 12,
          height: 12,
          borderRadius: 99,
          border: `2.5px solid ${strokeCol}`,
          backgroundColor: darkInk ? 'rgba(232,223,206,0.85)' : 'rgba(11,10,9,0.75)',
          opacity: p,
        }}
      />
      {/* Hairline stem */}
      <div
        style={{
          position: 'absolute',
          left: -1,
          top: direction === 'down' ? 6 : -(6 + h),
          width: 2,
          height: h,
          backgroundColor: strokeCol,
        }}
      />
      {/* Monospace museum label */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: direction === 'down' ? stemHeight + 14 : -(stemHeight + (subtitle ? 66 : 38)),
          transform: `translateX(${textShiftX})`,
          textAlign: align,
          opacity: textOp,
          whiteSpace: 'nowrap',
        }}
      >
        <div
          style={{
            fontFamily: STORY.fontMono,
            fontSize: 24,
            fontWeight: 800,
            letterSpacing: '0.13em',
            color: titleCol,
            textShadow: shadow,
          }}
        >
          {title}
        </div>
        {subtitle && (
          <div
            style={{
              marginTop: 4,
              fontFamily: STORY.fontMono,
              fontSize: 18,
              fontWeight: 600,
              letterSpacing: '0.11em',
              color: subCol,
              textShadow: shadow,
            }}
          >
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );
};

/** Physical manila cardstock price tag with brass eyelet & crimson stamp (Angelo t=27s) */
export const ManilaPriceTag: React.FC<{
  value: string;
  label?: string;
  x: number;
  y: number;
  rotation?: number;
  delay?: number;
  accent?: string;
  scale?: number;
}> = ({value, label, x, y, rotation = -8, delay = 0, accent = STORY.crimson, scale = 1}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: Math.max(0, frame - delay), fps, config: {damping: 12, stiffness: 160}});
  const swing = Math.sin((frame - delay) * 0.08) * 1.4;
  const ty = interpolate(p, [0, 1], [-120, 0]);
  const op = interpolate(frame, [delay, delay + 6], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translateY(${ty}px) rotate(${rotation + swing}deg) scale(${scale})`,
        transformOrigin: '16% 50%',
        opacity: op,
      }}
    >
      {/* Twine string */}
      <svg width="90" height="40" style={{position: 'absolute', left: -72, top: 64, overflow: 'visible'}}>
        <path d="M 0 18 Q 35 6 82 20" stroke="#9C8B70" strokeWidth="3.5" fill="none" />
      </svg>

      {/* Cardstock tag body */}
      <div
        style={{
          width: 490,
          height: 174,
          backgroundColor: STORY.manila,
          clipPath: 'polygon(10% 0%, 100% 0%, 100% 100%, 10% 100%, 0% 50%)',
          boxShadow: '0 26px 52px rgba(0,0,0,0.75)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          paddingLeft: 92,
          paddingRight: 28,
          position: 'relative',
          borderTop: '2px solid rgba(255,255,255,0.45)',
        }}
      >
        {/* Eyelet punch hole */}
        <div
          style={{
            position: 'absolute',
            left: 34,
            top: 72,
            width: 30,
            height: 30,
            borderRadius: 99,
            backgroundColor: '#1B1714',
            border: '5px solid #A88E68',
          }}
        />
        {/* Decorative ruled lines */}
        <div
          style={{
            position: 'absolute',
            left: 88,
            right: 24,
            top: 22,
            height: 2,
            backgroundColor: 'rgba(130,114,90,0.35)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 88,
            right: 24,
            bottom: 22,
            height: 2,
            backgroundColor: 'rgba(130,114,90,0.35)',
          }}
        />
        {label && (
          <div
            style={{
              fontFamily: STORY.fontMono,
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: '0.16em',
              color: '#5C5040',
              marginBottom: 2,
            }}
          >
            {label}
          </div>
        )}
        <div
          style={{
            fontFamily: STORY.fontSans,
            fontSize: 82,
            fontWeight: 900,
            letterSpacing: '-0.04em',
            lineHeight: 1,
            color: accent,
          }}
        >
          {value}
        </div>
      </div>
    </div>
  );
};

/** Heavy matte industrial steel doors sliding shut (Angelo t=10.5s) */
export const SlidingVaultDoors: React.FC<{closeProgress: number}> = ({closeProgress}) => {
  const p = Math.max(0, Math.min(1, closeProgress));
  const leftX = interpolate(p, [0, 1], [-540, 0]);
  const rightX = interpolate(p, [0, 1], [540, 0]);

  const panelStyle: React.CSSProperties = {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 542,
    background: 'linear-gradient(180deg, #323B43 0%, #242A30 55%, #191D21 100%)',
    borderRight: '4px solid #0C0E10',
    boxShadow: 'inset 0 0 60px rgba(0,0,0,0.65)',
  };

  return (
    <AbsoluteFill style={{pointerEvents: 'none', overflow: 'hidden'}}>
      {/* Left door */}
      <div style={{...panelStyle, left: 0, transform: `translateX(${leftX}px)`}}>
        {/* Red weathered prohibition stripe */}
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: 420,
            width: 240,
            height: 36,
            backgroundColor: 'rgba(200,38,38,0.72)',
          }}
        />
        {/* Frosted amber wire-glass pane */}
        <div
          style={{
            position: 'absolute',
            right: 48,
            top: 660,
            width: 340,
            height: 220,
            background: 'linear-gradient(180deg, rgba(217,148,66,0.34), rgba(110,74,34,0.22))',
            border: '10px solid #1C2126',
          }}
        />
      </div>
      {/* Right door */}
      <div style={{...panelStyle, right: 0, borderRight: 'none', borderLeft: '4px solid #0C0E10', transform: `translateX(${rightX}px)`}}>
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 420,
            width: 240,
            height: 36,
            backgroundColor: 'rgba(200,38,38,0.72)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 48,
            top: 660,
            width: 340,
            height: 220,
            background: 'linear-gradient(180deg, rgba(217,148,66,0.34), rgba(110,74,34,0.22))',
            border: '10px solid #1C2126',
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

/** Torn typewriter paper strips pinned with crimson push-pins + taut animated red string (MATHEMATICALLY LOCKED!) */
export const PinnedRedStringStage: React.FC<{
  topLabel: string;
  bottomLabel: string;
  progress: number;
}> = ({topLabel, bottomLabel, progress}) => {
  const p = Math.max(0, Math.min(1, progress));
  // Exact mathematical pin centers shared by both SVG string AND physical red push-pins!
  const p1 = {x: 780, y: 635};
  const p2 = {x: 300, y: 1095};
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const lineLen = Math.hypot(dx, dy);

  const pinHead = (cx: number, cy: number, op: number) => (
    <div
      style={{
        position: 'absolute',
        left: cx - 14,
        top: cy - 14,
        width: 28,
        height: 28,
        borderRadius: 99,
        background: 'radial-gradient(circle at 35% 35%, #F87171 0%, #DC2626 55%, #7F1D1D 100%)',
        boxShadow: '0 6px 14px rgba(0,0,0,0.85), inset 0 2px 3px rgba(255,255,255,0.4)',
        opacity: op,
      }}
    />
  );

  return (
    <div style={{position: 'absolute', inset: 0}}>
      {/* Top paper strip (extra right margin so red push-pin ALWAYS sits cleanly in blank paper!) */}
      <div
        style={{
          position: 'absolute',
          right: 1080 - (p1.x + 44),
          top: p1.y - 38,
          backgroundColor: STORY.printBorder,
          padding: '20px 88px 20px 38px',
          boxShadow: '0 22px 46px rgba(0,0,0,0.72)',
          transform: 'rotate(-2.2deg)',
          fontFamily: STORY.fontMono,
          fontSize: 30,
          fontWeight: 800,
          letterSpacing: '0.1em',
          color: STORY.inkDark,
          whiteSpace: 'nowrap',
        }}
      >
        [ {topLabel} ]
      </div>

      {/* Bottom paper strip (extra left margin so red push-pin ALWAYS sits cleanly in blank paper!) */}
      <div
        style={{
          position: 'absolute',
          left: p2.x - 44,
          top: p2.y - 38,
          backgroundColor: STORY.printBorder,
          padding: '20px 38px 20px 88px',
          boxShadow: '0 22px 46px rgba(0,0,0,0.72)',
          transform: 'rotate(2.2deg)',
          fontFamily: STORY.fontMono,
          fontSize: 30,
          fontWeight: 800,
          letterSpacing: '0.1em',
          color: STORY.inkDark,
          whiteSpace: 'nowrap',
          opacity: interpolate(p, [0.35, 0.8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
        }}
      >
        [ {bottomLabel} ]
      </div>

      {/* Taut red connecting string locked dead-center p1 -> p2 */}
      <svg width="1080" height="1920" style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
        <line
          x1={p1.x}
          y1={p1.y}
          x2={p2.x}
          y2={p2.y}
          stroke="rgba(0,0,0,0.55)"
          strokeWidth="9"
          strokeDasharray={lineLen}
          strokeDashoffset={lineLen * (1 - p)}
          strokeLinecap="round"
          transform="translate(4, 10)"
        />
        <line
          x1={p1.x}
          y1={p1.y}
          x2={p2.x}
          y2={p2.y}
          stroke={STORY.crimson}
          strokeWidth="6"
          strokeDasharray={lineLen}
          strokeDashoffset={lineLen * (1 - p)}
          strokeLinecap="round"
        />
      </svg>

      {/* 3D Red Push-Pins rendered ON TOP of both string endpoints */}
      {pinHead(p1.x, p1.y, 1)}
      {pinHead(p2.x, p2.y, interpolate(p, [0.45, 0.85], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}))}
    </div>
  );
};

/** Selective tall condensed uppercase white emphasis caption — ZERO pill box (Angelo t=2s, 4s, 11s, 44s) */
export const SelectiveEmphasisCaption: React.FC<{
  lines: string[];
  topPx?: number;
  accentWord?: string;
}> = ({lines, topPx = 1480, accentWord}) => {
  const frame = useCurrentFrame();
  const op = interpolate(frame, [0, 5], [0, 1], {extrapolateRight: 'clamp'});
  const ty = interpolate(frame, [0, 7], [16, 0], {
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: 72,
        right: 72,
        top: topPx,
        textAlign: 'center',
        opacity: op,
        transform: `translateY(${ty}px)`,
        pointerEvents: 'none',
      }}
    >
      {lines.map((line, i) => (
        <div
          key={i}
          style={{
            fontFamily: STORY.fontSans,
            fontSize: 56,
            fontWeight: 900,
            letterSpacing: '-0.03em',
            lineHeight: 1.08,
            textTransform: 'uppercase',
            color: accentWord && line.toUpperCase().includes(accentWord.toUpperCase()) ? '#FFFFFF' : STORY.inkLight,
            textShadow: '0 6px 26px rgba(0,0,0,0.95), 0 2px 6px rgba(0,0,0,0.9)',
          }}
        >
          {line}
        </div>
      ))}
    </div>
  );
};
