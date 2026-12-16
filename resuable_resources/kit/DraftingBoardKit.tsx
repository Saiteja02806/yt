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

/** Forensic-calibrated snappy ease-out (matches 3D Motion Studio / 25 Plugins / Unslop!). */
export const SNAP_EASE = Easing.bezier(0.16, 1, 0.3, 1);

export const STYLE1_FONTS = {
  sans: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
  serif: "'Instrument Serif', Georgia, serif",
  mono: "'JetBrains Mono', monospace",
};

/** 45x-faster local 30fps image sequence player (replaces slow Windows OffthreadVideo). */
export const FastSeqClip: React.FC<{
  folder: string; // relative to public/, e.g. 'ep01_tolan/frames_v2/c01_pink_wave'
  totalFrames: number;
  ext?: 'jpg' | 'png';
  localFrame?: number;
  loop?: boolean;
  speed?: number;
  style?: React.CSSProperties;
}> = ({
  folder,
  totalFrames,
  ext = 'jpg',
  localFrame,
  loop = true,
  speed = 1,
  style,
}) => {
  const globalFrame = useCurrentFrame();
  const f = Math.max(0, Math.floor((localFrame ?? globalFrame) * speed));
  const idx = loop
    ? (f % Math.max(1, totalFrames)) + 1
    : Math.min(Math.max(1, totalFrames), f + 1);
  const num = String(idx).padStart(4, '0');
  return (
    <Img
      src={staticFile(`${folder}/f_${num}.${ext}`)}
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        display: 'block',
        ...style,
      }}
    />
  );
};

/** Authentic Numbered Drafting CAD Grid matching BLA / 25 Plugins / 3D Motion Studio / MAGI-2. */
export const CADGridBackdrop: React.FC<{
  theme: 'warm' | 'dark' | 'forest' | 'cobalt';
}> = ({theme}) => {
  const palette = {
    warm: {
      bg: 'radial-gradient(circle at 50% 42%, #ECEEEB 0%, #E5E7E3 68%, #DBDCD8 100%)',
      major: 'rgba(20, 26, 36, 0.13)',
      minor: 'rgba(20, 26, 36, 0.045)',
      arc: 'rgba(20, 26, 36, 0.16)',
      num: 'rgba(65, 74, 88, 0.72)',
    },
    dark: {
      bg: 'radial-gradient(circle at 50% 38%, #141923 0%, #0D1016 58%, #090B0F 100%)',
      major: 'rgba(255, 255, 255, 0.085)',
      minor: 'rgba(255, 255, 255, 0.03)',
      arc: 'rgba(255, 255, 255, 0.11)',
      num: 'rgba(130, 145, 168, 0.65)',
    },
    forest: {
      bg: 'radial-gradient(circle at 50% 42%, #187A4E 0%, #13643F 62%, #0E4D30 100%)',
      major: 'rgba(255, 255, 255, 0.14)',
      minor: 'rgba(255, 255, 255, 0.05)',
      arc: 'rgba(255, 255, 255, 0.18)',
      num: 'rgba(255, 255, 255, 0.72)',
    },
    cobalt: {
      bg: 'radial-gradient(circle at 50% 40%, #1B4FD1 0%, #133DA8 60%, #0C2A7A 100%)',
      major: 'rgba(255, 255, 255, 0.14)',
      minor: 'rgba(255, 255, 255, 0.05)',
      arc: 'rgba(255, 255, 255, 0.18)',
      num: 'rgba(255, 255, 255, 0.72)',
    },
  }[theme];

  const majorStep = 190;
  const minorStep = 47.5;
  const rulerNumbers = [5, 10, 15, 20, 25, 30, 35, 40];

  return (
    <AbsoluteFill style={{background: palette.bg, overflow: 'hidden'}}>
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{position: 'absolute', inset: 0}}
      >
        {/* Minor grid */}
        {Array.from({length: 23}).map((_, i) => (
          <line
            key={`mv${i}`}
            x1={46 + i * minorStep}
            y1={0}
            x2={46 + i * minorStep}
            y2={1920}
            stroke={palette.minor}
            strokeWidth={1}
          />
        ))}
        {Array.from({length: 41}).map((_, i) => (
          <line
            key={`mh${i}`}
            x1={0}
            y1={i * minorStep}
            x2={1080}
            y2={i * minorStep}
            stroke={palette.minor}
            strokeWidth={1}
          />
        ))}

        {/* Major grid lines */}
        {[46, 236, 426, 616, 806, 996, 1034].map((x, i) => (
          <line
            key={`jv${i}`}
            x1={x}
            y1={0}
            x2={x}
            y2={1920}
            stroke={palette.major}
            strokeWidth={1.2}
          />
        ))}
        {rulerNumbers.map((n, idx) => {
          const y = 76 + idx * majorStep;
          return (
            <g key={`jh${n}`}>
              <line x1={0} y1={y} x2={1080} y2={y} stroke={palette.major} strokeWidth={1.2} />
              {/* Left & right margin tick marks + numbers */}
              <line x1={32} y1={y} x2={58} y2={y} stroke={palette.arc} strokeWidth={1.4} />
              <line x1={1022} y1={y} x2={1048} y2={y} stroke={palette.arc} strokeWidth={1.4} />
              <text
                x={12}
                y={y - 6}
                fill={palette.num}
                fontSize={15}
                fontFamily={STYLE1_FONTS.mono}
                fontWeight={500}
              >
                {n}
              </text>
              <text
                x={1052}
                y={y - 6}
                fill={palette.num}
                fontSize={15}
                fontFamily={STYLE1_FONTS.mono}
                fontWeight={500}
              >
                {n}
              </text>
            </g>
          );
        })}

        {/* Fine ruler rail sub-ticks */}
        {Array.from({length: 48}).map((_, i) => {
          const y = 20 + i * 38;
          return (
            <g key={`tk${i}`}>
              <line x1={46} y1={y} x2={56} y2={y} stroke={palette.arc} strokeWidth={1} />
              <line x1={1024} y1={y} x2={1034} y2={y} stroke={palette.arc} strokeWidth={1} />
            </g>
          );
        })}

        {/* Technical CAD compass arcs & angle annotations */}
        <circle
          cx={1110}
          cy={-90}
          r={640}
          fill="none"
          stroke={palette.arc}
          strokeWidth={1.3}
          strokeDasharray="10 6"
        />
        <circle cx={1110} cy={-90} r={880} fill="none" stroke={palette.arc} strokeWidth={1.1} />
        <circle cx={-120} cy={1480} r={540} fill="none" stroke={palette.arc} strokeWidth={1.1} />
        <text x={720} y={180} fill={palette.num} fontSize={14} fontFamily={STYLE1_FONTS.mono}>
          R10
        </text>
        <text x={315} y={248} fill={palette.num} fontSize={14} fontFamily={STYLE1_FONTS.mono}>
          30°
        </text>
        <text x={490} y={462} fill={palette.num} fontSize={14} fontFamily={STYLE1_FONTS.mono}>
          45°
        </text>
        <text x={365} y={1295} fill={palette.num} fontSize={14} fontFamily={STYLE1_FONTS.mono}>
          60°
        </text>
      </svg>
    </AbsoluteFill>
  );
};

/** Effect A (3D Motion Studio): Heavily blurred darkened live echo of foreground media! */
export const DarkBlurredEchoBackdrop: React.FC<{
  media: React.ReactNode;
  brightness?: number;
  blurPx?: number;
}> = ({media, brightness = 0.26, blurPx = 44}) => {
  return (
    <AbsoluteFill style={{backgroundColor: '#090B10', overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          transform: 'scale(1.52)',
          filter: `blur(${blurPx}px) brightness(${brightness}) saturate(1.25)`,
        }}
      >
        {media}
      </AbsoluteFill>
      {/* Smooth cinema vignette so center window pops cleanly */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(circle at 50% 44%, rgba(8,10,16,0.12) 0%, rgba(6,8,13,0.68) 76%, rgba(4,6,10,0.92) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

/** Effect A + Founder Skill: Sleek rounded showcase window with travelling specular border light-glint! */
export const SpecularFrameCard: React.FC<{
  width: number;
  height: number;
  borderRadius?: number;
  accentColor?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({
  width,
  height,
  borderRadius = 26,
  accentColor = '#60A5FA',
  children,
  style,
}) => {
  const frame = useCurrentFrame();
  const angle = (frame * 2.8) % 360;
  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        borderRadius,
        padding: 3,
        background: `conic-gradient(from ${angle}deg at 50% 50%, rgba(255,255,255,0.10) 0deg, ${accentColor} 42deg, rgba(255,255,255,0.95) 60deg, ${accentColor} 78deg, rgba(255,255,255,0.08) 130deg, rgba(255,255,255,0.08) 360deg)`,
        boxShadow: '0 28px 70px rgba(0, 0, 0, 0.58), 0 0 24px rgba(56, 132, 255, 0.14)',
        ...style,
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          borderRadius: Math.max(4, borderRadius - 3),
          overflow: 'hidden',
          backgroundColor: '#11141C',
          position: 'relative',
        }}
      >
        {children}
      </div>
    </div>
  );
};

/** Figma / AE 8-handle transform box with optional hovering macOS arrow cursor. */
export const FigmaTransformBox: React.FC<{
  width: number;
  height: number;
  borderColor?: string;
  handleShape?: 'square' | 'circle';
  showCursor?: boolean;
  cursorOffset?: {x: number; y: number};
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({
  width,
  height,
  borderColor = '#1E88FF',
  handleShape = 'square',
  showCursor = false,
  cursorOffset = {x: 8, y: 10},
  children,
  style,
}) => {
  const hs = 18;
  const r = handleShape === 'circle' ? 999 : 2;
  const handles = [
    {left: -hs / 2, top: -hs / 2},
    {left: width / 2 - hs / 2, top: -hs / 2},
    {left: width - hs / 2, top: -hs / 2},
    {left: -hs / 2, top: height / 2 - hs / 2},
    {left: width - hs / 2, top: height / 2 - hs / 2},
    {left: -hs / 2, top: height - hs / 2},
    {left: width / 2 - hs / 2, top: height - hs / 2},
    {left: width - hs / 2, top: height - hs / 2},
  ];
  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        border: `4px solid ${borderColor}`,
        boxSizing: 'border-box',
        ...style,
      }}
    >
      <div style={{width: '100%', height: '100%', overflow: 'hidden', position: 'relative'}}>
        {children}
      </div>
      {handles.map((pos, idx) => (
        <div
          key={idx}
          style={{
            position: 'absolute',
            left: pos.left,
            top: pos.top,
            width: hs,
            height: hs,
            borderRadius: r,
            backgroundColor: '#FFFFFF',
            border: `3.5px solid ${borderColor}`,
            boxSizing: 'border-box',
            zIndex: 12,
          }}
        />
      ))}
      {showCursor && (
        <svg
          width={38}
          height={44}
          viewBox="0 0 28 32"
          style={{
            position: 'absolute',
            right: -24 + cursorOffset.x,
            top: -8 + cursorOffset.y,
            zIndex: 25,
            filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.35))',
          }}
        >
          <path
            d="M3 2 L3 25 L9.5 19.5 L14.5 29 L18.5 27 L13.5 17.5 L22 17.5 Z"
            fill="#FFFFFF"
            stroke="#111318"
            strokeWidth={2.2}
            strokeLinejoin="round"
          />
        </svg>
      )}
    </div>
  );
};

/** Clean reusable macOS Pointer Cursor for animated clicks & drags. */
export const MacCursor: React.FC<{x: number; y: number; scale?: number}> = ({x, y, scale = 1}) => (
  <svg
    width={40}
    height={46}
    viewBox="0 0 28 32"
    style={{
      position: 'absolute',
      left: x,
      top: y,
      transform: `scale(${scale})`,
      transformOrigin: 'top left',
      zIndex: 50,
      filter: 'drop-shadow(0 5px 10px rgba(0,0,0,0.45))',
      pointerEvents: 'none',
    }}
  >
    <path
      d="M3 2 L3 25 L9.5 19.5 L14.5 29 L18.5 27 L13.5 17.5 L22 17.5 Z"
      fill="#FFFFFF"
      stroke="#111318"
      strokeWidth={2.2}
      strokeLinejoin="round"
    />
  </svg>
);

/** Style #1 Crisp 1.0s Light Chapter Flash (exact 3D Motion Studio "Skill Number [One]" look). */
export const ChapterFlashSnap: React.FC<{
  label: string; // e.g. "Decision Number"
  badgeWord: string; // e.g. "One"
  subtitle: string; // e.g. "Personality Reading"
  previewContent: React.ReactNode;
  accentColor?: string;
}> = ({label, badgeWord, subtitle, previewContent, accentColor = '#1484FF'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = spring({frame, fps, config: {damping: 16, stiffness: 220}});
  const pillW = interpolate(frame, [2, 11], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const cardScale = interpolate(pop, [0, 1], [0.92, 1.0]);

  return (
    <AbsoluteFill style={{backgroundColor: '#F4F5F3', alignItems: 'center', justifyContent: 'center'}}>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          transform: `scale(${cardScale})`,
          marginTop: -120,
        }}
      >
        <div
          style={{
            fontFamily: STYLE1_FONTS.sans,
            fontSize: 54,
            fontWeight: 800,
            color: '#111318',
            letterSpacing: '-0.035em',
            marginBottom: 14,
          }}
        >
          {label}
        </div>
        <div
          style={{
            position: 'relative',
            overflow: 'hidden',
            borderRadius: 16,
            padding: '6px 34px',
            backgroundColor: accentColor,
            clipPath: `inset(0 ${100 - pillW}% 0 0 round 16px)`,
            marginBottom: 38,
            boxShadow: '0 10px 26px rgba(20, 132, 255, 0.25)',
          }}
        >
          <span
            style={{
              fontFamily: STYLE1_FONTS.serif,
              fontStyle: 'italic',
              fontSize: 66,
              color: '#FFFFFF',
              lineHeight: 1.05,
            }}
          >
            {badgeWord}
          </span>
        </div>

        {/* Clean browser/device preview card */}
        <div
          style={{
            width: 780,
            height: 540,
            borderRadius: 24,
            overflow: 'hidden',
            backgroundColor: '#12151E',
            boxShadow: '0 26px 60px rgba(15, 23, 42, 0.18)',
            border: '2px solid rgba(15, 23, 42, 0.08)',
            position: 'relative',
          }}
        >
          {previewContent}
        </div>

        <div
          style={{
            marginTop: 34,
            fontFamily: STYLE1_FONTS.sans,
            fontSize: 48,
            fontWeight: 800,
            color: '#111318',
            letterSpacing: '-0.03em',
          }}
        >
          {subtitle}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Effect I (3D Motion Studio): Dark glass rolling digit odometer stat pill over DoF blur! */
export const RollingOdometerPill: React.FC<{
  targetNumber: number;
  prefix?: string;
  suffix?: string;
  label: string;
  sublabel?: string;
  accentColor?: string;
  localFrame: number;
}> = ({
  targetNumber,
  prefix = '',
  suffix = '',
  label,
  sublabel,
  accentColor = '#38BDF8',
  localFrame,
}) => {
  const {fps} = useVideoConfig();
  const enter = spring({frame: localFrame, fps, config: {damping: 16, stiffness: 180}});
  const progress = interpolate(localFrame, [4, 34], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const eased = 1 - Math.pow(1 - progress, 3);
  const current = Math.round(targetNumber * eased);
  const formatted = current.toLocaleString('en-US');

  return (
    <div
      style={{
        transform: `scale(${interpolate(enter, [0, 1], [0.8, 1])})`,
        opacity: enter,
        backgroundColor: 'rgba(13, 17, 26, 0.90)',
        backdropFilter: 'blur(18px)',
        border: '2px solid rgba(255, 255, 255, 0.16)',
        borderRadius: 28,
        padding: '32px 54px',
        boxShadow: '0 30px 80px rgba(0, 0, 0, 0.65)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        minWidth: 580,
      }}
    >
      <div
        style={{
          fontFamily: STYLE1_FONTS.mono,
          fontSize: 21,
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          color: accentColor,
          marginBottom: 10,
          fontWeight: 600,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontFamily: STYLE1_FONTS.sans,
          fontSize: 96,
          fontWeight: 800,
          color: '#FFFFFF',
          letterSpacing: '-0.04em',
          fontVariantNumeric: 'tabular-nums',
          lineHeight: 1.0,
        }}
      >
        {prefix}
        {formatted}
        {suffix}
      </div>
      {sublabel && (
        <div
          style={{
            marginTop: 14,
            fontFamily: STYLE1_FONTS.sans,
            fontSize: 26,
            fontWeight: 600,
            color: 'rgba(226, 232, 240, 0.82)',
          }}
        >
          {sublabel}
        </div>
      )}
    </div>
  );
};

/** Effect H (Unslop): Crisp horizontal wipe slider transforming Before UI -> After UI! */
export const HorizontalWipeCard: React.FC<{
  width: number;
  height: number;
  beforeContent: React.ReactNode;
  afterContent: React.ReactNode;
  wipeProgress: number; // 0 = all before, 1 = all after
  beforeLabel?: string;
  afterLabel?: string;
}> = ({
  width,
  height,
  beforeContent,
  afterContent,
  wipeProgress,
  beforeLabel,
  afterLabel,
}) => {
  const pct = Math.max(0, Math.min(1, wipeProgress)) * 100;
  const lineX = (pct / 100) * width;
  return (
    <div style={{position: 'relative', width, height, overflow: 'hidden'}}>
      {/* Base layer: Before */}
      <AbsoluteFill>{beforeContent}</AbsoluteFill>
      {/* Revealed layer: After */}
      <AbsoluteFill style={{clipPath: `inset(0 ${100 - pct}% 0 0)`}}>
        {afterContent}
      </AbsoluteFill>
      {/* Corner tags */}
      {beforeLabel && pct < 85 && (
        <div
          style={{
            position: 'absolute',
            top: 22,
            right: 22,
            backgroundColor: 'rgba(15, 23, 42, 0.85)',
            color: '#94A3B8',
            padding: '7px 16px',
            borderRadius: 10,
            fontFamily: STYLE1_FONTS.mono,
            fontSize: 18,
            fontWeight: 700,
            border: '1px solid rgba(255,255,255,0.12)',
          }}
        >
          {beforeLabel}
        </div>
      )}
      {afterLabel && pct > 18 && (
        <div
          style={{
            position: 'absolute',
            top: 22,
            left: 22,
            backgroundColor: '#1484FF',
            color: '#FFFFFF',
            padding: '7px 16px',
            borderRadius: 10,
            fontFamily: STYLE1_FONTS.mono,
            fontSize: 18,
            fontWeight: 700,
            boxShadow: '0 6px 18px rgba(20,132,255,0.4)',
          }}
        >
          {afterLabel}
        </div>
      )}
      {/* Crisp vertical slider handle */}
      {pct > 1 && pct < 99 && (
        <div
          style={{
            position: 'absolute',
            left: lineX - 2,
            top: 0,
            bottom: 0,
            width: 4,
            backgroundColor: '#FFFFFF',
            boxShadow: '0 0 18px rgba(20, 132, 255, 0.9)',
            zIndex: 20,
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: -20,
              marginTop: -22,
              width: 44,
              height: 44,
              borderRadius: 999,
              backgroundColor: '#FFFFFF',
              border: '3px solid #1484FF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 6px 18px rgba(0,0,0,0.45)',
              color: '#1484FF',
              fontFamily: STYLE1_FONTS.sans,
              fontWeight: 800,
              fontSize: 20,
            }}
          >
            ↔
          </div>
        </div>
      )}
    </div>
  );
};

/** Effect B + D (Founder Skill + MAGI-2): Dimmed-screen rectangular spotlight + crisp Figma corner-handle selection box! */
export const SpotlightRectHighlight: React.FC<{
  x: number;
  y: number;
  width: number;
  height: number;
  progress: number; // 0 -> 1
  color?: string;
  borderRadius?: number;
  dimOpacity?: number;
}> = ({x, y, width, height, progress, color = '#1484FF', borderRadius = 18, dimOpacity = 0.52}) => {
  const p = Math.max(0, Math.min(1, progress));
  const sc = interpolate(p, [0, 1], [1.08, 1.0]);
  const hs = 13;
  const corners = [
    {left: -hs / 2, top: -hs / 2},
    {left: width - hs / 2, top: -hs / 2},
    {left: -hs / 2, top: height - hs / 2},
    {left: width - hs / 2, top: height - hs / 2},
  ];
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width,
        height,
        borderRadius,
        border: `4px solid ${color}`,
        boxShadow: `0 0 0 9999px rgba(10, 14, 24, ${dimOpacity * p}), 0 0 28px ${color}66`,
        opacity: p,
        transform: `scale(${sc})`,
        transformOrigin: 'center center',
        boxSizing: 'border-box',
        pointerEvents: 'none',
        zIndex: 38,
      }}
    >
      {/* Subtle glossy highlight sweep sliding across the framed card */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: Math.max(0, borderRadius - 4),
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: `${interpolate(p, [0, 1], [-40, 115])}%`,
            width: '32%',
            background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.42), transparent)',
            transform: 'skewX(-18deg)',
          }}
        />
      </div>
      {/* Crisp Figma 4-corner white selection handles */}
      {corners.map((c, idx) => (
        <div
          key={idx}
          style={{
            position: 'absolute',
            left: c.left,
            top: c.top,
            width: hs,
            height: hs,
            borderRadius: 2,
            backgroundColor: '#FFFFFF',
            border: `3px solid ${color}`,
            boxSizing: 'border-box',
          }}
        />
      ))}
    </div>
  );
};

/** Effect F / Tolan: Animated drawn SVG focus ellipse circling a key detail. */
export const DrawnFocusRing: React.FC<{
  x: number;
  y: number;
  width: number;
  height: number;
  progress: number; // 0 -> 1
  color?: string;
}> = ({x, y, width, height, progress, color = '#38BDF8'}) => {
  const rx = width / 2 - 4;
  const ry = height / 2 - 4;
  const perim = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
  const dashOffset = perim * (1 - Math.max(0, Math.min(1, progress)));
  return (
    <svg
      width={width}
      height={height}
      style={{
        position: 'absolute',
        left: x,
        top: y,
        overflow: 'visible',
        pointerEvents: 'none',
        zIndex: 35,
        filter: `drop-shadow(0 0 10px ${color})`,
      }}
    >
      <ellipse
        cx={width / 2}
        cy={height / 2}
        rx={rx}
        ry={ry}
        fill="none"
        stroke={color}
        strokeWidth={4.5}
        strokeLinecap="round"
        strokeDasharray={perim}
        strokeDashoffset={dashOffset}
      />
    </svg>
  );
};

export interface WordToken {
  word: string;
  start: number;
  end: number;
  section: string;
}

const POWER_WORDS = new Set([
  'pink', 'alien', 'million', 'tolan', 'three', 'hundred', 'paying', 'wrapper',
  'wrong', 'money', 'reading', 'crystal', 'card', 'paywall', 'friend', 'best',
  'planet', 'text', 'first', 'retention', 'duolingo', 'owl', 'character', 'chatbot',
]);

/** Style #1 Naked Integrated Editorial Captions (ZERO floating white drop-shadow boxes!). */
export const NakedStyle1Caption: React.FC<{
  words: WordToken[];
  isLightBg: boolean;
  topPx: number;
  accentColor?: string;
}> = ({words, isLightBg, topPx, accentColor = '#1484FF'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const now = frame / fps;

  // Clean stray filler tokens & hyphens
  const cleanWords = React.useMemo(() => {
    return words
      .filter((w) => w.word.trim().toLowerCase() !== 'uh' && w.word.trim().toLowerCase() !== 'um')
      .map((w) => ({
        ...w,
        word: w.word.replace(/^A-I$/i, 'AI').replace(/^A-I([.,!?])$/i, 'AI$1'),
      }));
  }, [words]);

  // Group into crisp 2-3 word chunks; never leave dangling articles ("a", "the", "to", "an", "of") at end!
  const chunks = React.useMemo(() => {
    const DANGLING = new Set(['a', 'an', 'the', 'to', 'of', 'in', 'on', 'for', 'its', 'your']);
    const out: {items: WordToken[]; start: number; end: number}[] = [];
    let cur: WordToken[] = [];
    for (const w of cleanWords) {
      const curChars = cur.reduce((s, x) => s + x.word.length + 1, 0);
      const prevWord = cur.length > 0 ? cur[cur.length - 1].word : '';
      const prevClean = prevWord.toLowerCase().replace(/[^a-z0-9]/g, '');
      const prevEndsSentence = cur.length > 0 && /[.!?]$/.test(prevWord);
      const sectionChanged = cur.length > 0 && cur[cur.length - 1].section !== w.section;
      const shouldFlush =
        prevEndsSentence ||
        sectionChanged ||
        (cur.length >= 2 &&
          !DANGLING.has(prevClean) &&
          (cur.length >= 3 || curChars + w.word.length > 15));
      if (shouldFlush && cur.length > 0) {
        out.push({items: cur, start: cur[0].start, end: cur[cur.length - 1].end});
        cur = [w];
      } else {
        cur.push(w);
      }
    }
    if (cur.length > 0) {
      out.push({items: cur, start: cur[0].start, end: cur[cur.length - 1].end});
    }
    return out;
  }, [cleanWords]);

  const active = chunks.find((c) => now >= c.start - 0.04 && now <= c.end + 0.14);
  if (!active) return null;

  // Enforce Style #1 rule: MAX ONE emphasized power word per caption chunk!
  const emphasisIdx = active.items.findIndex((w) =>
    POWER_WORDS.has(w.word.toLowerCase().replace(/[^a-z0-9]/g, ''))
  );

  const baseColor = isLightBg ? '#111318' : '#FFFFFF';
  const textShadow = isLightBg
    ? 'none'
    : '0 3px 18px rgba(0, 0, 0, 0.82), 0 1px 4px rgba(0, 0, 0, 0.9)';

  return (
    <div
      style={{
        position: 'absolute',
        top: topPx,
        left: 90,
        right: 90,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 12,
        zIndex: 60,
        pointerEvents: 'none',
      }}
    >
      {active.items.map((w, idx) => {
        const isPower = idx === emphasisIdx;
        const isCurrent = now >= w.start - 0.03 && now <= w.end + 0.08;
        if (isPower) {
          return isLightBg ? (
            <span
              key={idx}
              style={{
                backgroundColor: accentColor,
                color: '#FFFFFF',
                padding: '3px 16px 5px 16px',
                borderRadius: 12,
                fontFamily: STYLE1_FONTS.sans,
                fontWeight: 800,
                fontSize: 48,
                letterSpacing: '-0.03em',
                lineHeight: 1.12,
                transform: isCurrent ? 'scale(1.04)' : 'scale(1)',
              }}
            >
              {w.word}
            </span>
          ) : (
            <span
              key={idx}
              style={{
                fontFamily: STYLE1_FONTS.serif,
                fontStyle: 'italic',
                fontSize: 58,
                color: '#7CC4FF',
                letterSpacing: '-0.01em',
                lineHeight: 1.0,
                textShadow: '0 3px 20px rgba(0, 0, 0, 0.85)',
                transform: isCurrent ? 'scale(1.05)' : 'scale(1)',
              }}
            >
              {w.word}
            </span>
          );
        }
        return (
          <span
            key={idx}
            style={{
              fontFamily: STYLE1_FONTS.sans,
              fontWeight: 800,
              fontSize: 48,
              color: baseColor,
              letterSpacing: '-0.035em',
              lineHeight: 1.12,
              textShadow,
              opacity: isCurrent ? 1 : 0.92,
            }}
          >
            {w.word}
          </span>
        );
      })}
    </div>
  );
};

const V3_POWER_WORDS = new Set([
  'pink', 'alien', 'million', 'month', 'weirdest', 'teenagers', 'seventy', 'percent',
  'women', 'thirties', 'forties', 'parents', 'ninety', 'nine', 'chatgpt', 'free',
  'tolan', 'trick', 'copy', 'name', 'voice', 'wake', 'yours', 'skip', 'paywall',
  'popup', 'less', 'intelligent', 'secret', 'memory', 'character', 'money', 'stop',
  'blank', 'companion', 'remembers', 'canceling', 'leaving', 'friend', 'comment', 'playbook',
]);

/** Forensic-calibrated Word-by-Word Pop Style #1 Captions (56-60px bold, 3-frame snap-in per spoken word!). */
export const WordPopStyle1Caption: React.FC<{
  words: readonly {readonly word: string; readonly start: number; readonly end: number}[];
  isLightBg: boolean;
  topPx: number;
  accentColor?: string;
}> = ({words, isLightBg, topPx, accentColor = '#1484FF'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const now = frame / fps;

  const chunks = React.useMemo(() => {
    const DANGLING = new Set(['a', 'an', 'the', 'to', 'of', 'in', 'on', 'for', 'its', 'your', 'is', 'are', 'and', 'if']);
    const out: {items: {word: string; start: number; end: number}[]; start: number; end: number}[] = [];
    let cur: {word: string; start: number; end: number}[] = [];
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      const prev = cur.length > 0 ? cur[cur.length - 1] : null;
      const gap = prev ? w.start - prev.end : 0;
      const curChars = cur.reduce((s, x) => s + x.word.length + 1, 0);
      const prevClean = prev ? prev.word.toLowerCase().replace(/[^a-z0-9]/g, '') : '';
      const shouldFlush =
        gap > 0.22 ||
        (cur.length >= 2 && !DANGLING.has(prevClean) && (cur.length >= 3 || curChars + w.word.length > 15));
      if (shouldFlush && cur.length > 0) {
        out.push({items: cur, start: cur[0].start, end: cur[cur.length - 1].end});
        cur = [w];
      } else {
        cur.push(w);
      }
    }
    if (cur.length > 0) {
      out.push({items: cur, start: cur[0].start, end: cur[cur.length - 1].end});
    }
    return out;
  }, [words]);

  const active = chunks.find((c) => now >= c.start - 0.03 && now <= c.end + 0.16);
  if (!active) return null;

  const emphasisIdx = active.items.findIndex((w) =>
    V3_POWER_WORDS.has(w.word.toLowerCase().replace(/[^a-z0-9]/g, ''))
  );
  const baseInk = isLightBg ? '#0F172A' : '#FFFFFF';
  const baseShadow = isLightBg
    ? '0 2px 10px rgba(232, 233, 230, 0.92)'
    : '0 4px 20px rgba(0, 0, 0, 0.85), 0 1px 4px rgba(0, 0, 0, 0.95)';

  return (
    <div
      style={{
        position: 'absolute',
        top: topPx,
        left: 72,
        right: 72,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 13,
        zIndex: 70,
        pointerEvents: 'none',
      }}
    >
      {active.items.map((w, idx) => {
        const wStartF = Math.floor(w.start * fps);
        const dt = frame - wStartF;
        if (dt < 0) return null; // True dead-centered word-by-word pop-in synced to speech!
        const pop = interpolate(dt, [0, 4], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: SNAP_EASE,
        });
        const ySlide = interpolate(pop, [0, 1], [14, 0]);
        const sc = interpolate(pop, [0, 1], [0.88, 1.0]);
        const isPower = idx === emphasisIdx;

        if (isPower) {
          return isLightBg ? (
            <span
              key={idx}
              style={{
                backgroundColor: accentColor,
                color: '#FFFFFF',
                padding: '4px 18px 6px 18px',
                borderRadius: 13,
                fontFamily: STYLE1_FONTS.sans,
                fontWeight: 800,
                fontSize: 56,
                letterSpacing: '-0.035em',
                lineHeight: 1.08,
                opacity: pop,
                transform: `translateY(${ySlide}px) scale(${sc})`,
                boxShadow: '0 8px 20px rgba(20, 132, 255, 0.30)',
              }}
            >
              {w.word}
            </span>
          ) : (
            <span
              key={idx}
              style={{
                fontFamily: STYLE1_FONTS.serif,
                fontStyle: 'italic',
                fontSize: 66,
                color: '#7DD3FC',
                letterSpacing: '-0.01em',
                lineHeight: 1.0,
                opacity: pop,
                transform: `translateY(${ySlide}px) scale(${sc})`,
                textShadow: '0 4px 22px rgba(0, 0, 0, 0.90)',
              }}
            >
              {w.word}
            </span>
          );
        }

        return (
          <span
            key={idx}
            style={{
              fontFamily: STYLE1_FONTS.sans,
              fontWeight: 800,
              fontSize: 56,
              color: baseInk,
              letterSpacing: '-0.038em',
              lineHeight: 1.08,
              opacity: pop,
              transform: `translateY(${ySlide}px) scale(${sc})`,
              textShadow: baseShadow,
            }}
          >
            {w.word}
          </span>
        );
      })}
    </div>
  );
};

/* ========================================================================= */
/* V4 SOURCE-OF-TRUTH PRIMITIVES (CALIBRATED FROM ALL 5 REFERENCE VIDEOS!)   */
/* ========================================================================= */

/** Clean subtle stage matching FounderSkill / 25Plugins / 3DMotion / Unslop (ZERO noisy ruler clutter). */
export const MinimalStageBackdrop: React.FC<{
  mode: 'warm' | 'cool' | 'obsidian' | 'cobalt';
  showFineGrid?: boolean;
}> = ({mode, showFineGrid = true}) => {
  const cfg = {
    warm: {
      bg: 'radial-gradient(circle at 50% 38%, #F0F1EE 0%, #EAEAE6 66%, #E1E2DD 100%)',
      grid: 'rgba(15, 23, 42, 0.045)',
      glow: 'radial-gradient(circle at 50% 36%, rgba(30, 136, 229, 0.06) 0%, rgba(30,136,229,0) 62%)',
    },
    cool: {
      bg: 'radial-gradient(circle at 50% 34%, #EFF4F7 0%, #E5EDF2 66%, #DAE4EC 100%)',
      grid: 'rgba(15, 23, 42, 0.04)',
      glow: 'radial-gradient(circle at 50% 34%, rgba(30, 136, 229, 0.08) 0%, rgba(30,136,229,0) 60%)',
    },
    obsidian: {
      bg: 'radial-gradient(circle at 50% 36%, #121726 0%, #090B11 56%, #050609 100%)',
      grid: 'rgba(255, 255, 255, 0.04)',
      glow: 'radial-gradient(circle at 50% 40%, rgba(37, 99, 235, 0.16) 0%, rgba(37, 99, 235, 0) 62%)',
    },
    cobalt: {
      bg: 'radial-gradient(circle at 50% 38%, #153AA6 0%, #0E287C 58%, #081A56 100%)',
      grid: 'rgba(255, 255, 255, 0.08)',
      glow: 'radial-gradient(circle at 50% 42%, rgba(96, 165, 250, 0.20) 0%, rgba(96, 165, 250, 0) 62%)',
    },
  }[mode];

  return (
    <AbsoluteFill style={{background: cfg.bg, overflow: 'hidden'}}>
      {showFineGrid && (
        <AbsoluteFill
          style={{
            backgroundImage: `linear-gradient(to right, ${cfg.grid} 1px, transparent 1px), linear-gradient(to bottom, ${cfg.grid} 1px, transparent 1px)`,
            backgroundSize: '54px 54px',
          }}
        />
      )}
      <AbsoluteFill style={{background: cfg.glow}} />
    </AbsoluteFill>
  );
};

/**
 * Handle-Free Rounded Card Dimmed Spotlight (ZERO FLOATING CORNER DOTS!).
 * Matches FounderSkill 0:24 / 0:31: dims surrounding UI softly, frames rounded card cleanly
 * with ZERO detached square handles, and sweeps crisp highlight bars over spoken text.
 */
export const HandleFreeSpotlight: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  radius: number;
  startFrame: number;
  color?: string;
  dimOpacity?: number;
  sweeps?: {
    x: number;
    y: number;
    w: number;
    h: number;
    delayFrames: number;
    color?: string;
  }[];
}> = ({
  x,
  y,
  w,
  h,
  radius,
  startFrame,
  color = '#2563EB',
  dimOpacity = 0.62,
  sweeps = [],
}) => {
  const frame = useCurrentFrame();
  const lf = frame - startFrame;
  if (lf < 0) return null;
  const p = interpolate(lf, [0, 10], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: SNAP_EASE,
  });
  const sc = interpolate(p, [0, 1], [1.045, 1.0]);

  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 34}}>
      <div
        style={{
          position: 'absolute',
          left: x,
          top: y,
          width: w,
          height: h,
          borderRadius: radius,
          border: `3.5px solid ${color}`,
          boxShadow: `0 0 0 9999px rgba(5, 7, 14, ${dimOpacity * p}), 0 0 28px ${color}66`,
          opacity: p,
          transform: `scale(${sc})`,
          boxSizing: 'border-box',
        }}
      />
      {sweeps.map((sw, idx) => {
        const swP = interpolate(lf - sw.delayFrames, [0, 11], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: SNAP_EASE,
        });
        if (swP <= 0) return null;
        return (
          <div
            key={idx}
            style={{
              position: 'absolute',
              left: sw.x,
              top: sw.y,
              width: sw.w * swP,
              height: sw.h,
              borderRadius: 6,
              backgroundColor: sw.color ?? 'rgba(250, 204, 21, 0.44)',
              mixBlendMode: 'multiply',
            }}
          />
        );
      })}
    </div>
  );
};

/** Signature Unslop 0:10 / BLA 0:25 / 3DMotion 0:32 Floating Electric-Blue Hero Callout Card. */
export const BlurredHeroPopCard: React.FC<{
  eyebrow?: string;
  headline: string;
  subline?: string;
  startFrame: number;
  width?: number;
  accent?: 'blue' | 'crimson' | 'dark';
  style?: React.CSSProperties;
}> = ({eyebrow, headline, subline, startFrame, width = 620, accent = 'blue', style}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const lf = frame - startFrame;
  if (lf < 0) return null;
  const pop = spring({frame: lf, fps, config: {damping: 15, stiffness: 220, mass: 0.75}});
  const sc = interpolate(pop, [0, 1], [0.82, 1.0]);
  const y = interpolate(pop, [0, 1], [28, 0]);
  const themes = {
    blue: {
      bg: 'linear-gradient(145deg, #2B87FF 0%, #1463E6 56%, #0D47B8 100%)',
      border: 'rgba(191, 219, 254, 0.55)',
      shadow: '0 30px 80px rgba(20, 99, 230, 0.55), 0 12px 28px rgba(0, 0, 0, 0.42)',
      eyebrowBg: 'rgba(255,255,255,0.18)',
    },
    crimson: {
      bg: 'linear-gradient(145deg, #EF4444 0%, #DC2626 58%, #991B1B 100%)',
      border: 'rgba(254, 202, 202, 0.50)',
      shadow: '0 30px 76px rgba(220, 38, 38, 0.50), 0 12px 28px rgba(0, 0, 0, 0.45)',
      eyebrowBg: 'rgba(255,255,255,0.18)',
    },
    dark: {
      bg: 'linear-gradient(145deg, rgba(18, 24, 38, 0.96) 0%, rgba(10, 13, 22, 0.98) 100%)',
      border: 'rgba(96, 165, 250, 0.55)',
      shadow: '0 30px 80px rgba(0, 0, 0, 0.65), 0 0 32px rgba(37, 99, 235, 0.25)',
      eyebrowBg: 'rgba(37, 99, 235, 0.28)',
    },
  }[accent];

  return (
    <div
      style={{
        width,
        borderRadius: 28,
        padding: '30px 36px',
        background: themes.bg,
        border: `2px solid ${themes.border}`,
        boxShadow: themes.shadow,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        transform: `translateY(${y}px) scale(${sc})`,
        opacity: Math.min(1, lf / 4),
        boxSizing: 'border-box',
        ...style,
      }}
    >
      {eyebrow && (
        <div
          style={{
            backgroundColor: themes.eyebrowBg,
            color: '#FFFFFF',
            fontFamily: STYLE1_FONTS.sans,
            fontSize: 21,
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            padding: '6px 18px',
            borderRadius: 999,
            marginBottom: 14,
          }}
        >
          {eyebrow}
        </div>
      )}
      <div
        style={{
          fontFamily: STYLE1_FONTS.sans,
          fontSize: 64,
          fontWeight: 900,
          color: '#FFFFFF',
          letterSpacing: '-0.04em',
          lineHeight: 1.04,
        }}
      >
        {headline}
      </div>
      {subline && (
        <div
          style={{
            marginTop: 12,
            fontFamily: STYLE1_FONTS.sans,
            fontSize: 27,
            fontWeight: 600,
            color: 'rgba(255, 255, 255, 0.90)',
            letterSpacing: '-0.015em',
          }}
        >
          {subline}
        </div>
      )}
    </div>
  );
};

const PILL_ANCHOR_WORDS = new Set(['million', 'seventy', '$99', '99', 'tolan', 'free']);
const ITALIC_ACCENT_WORDS = new Set([
  'pink', 'weirdest', 'teenagers', 'women', 'parents', 'chatgpt', 'trick',
  'voice', 'yours', 'popup', 'intelligent', 'secret', 'memory', 'character',
  'blank', 'companion', 'remembers', 'friend', 'playbook', 'comment',
]);

/** Restrained 5-Reference Editorial Captions (ZERO sentence run-ons, ZERO 1-frame left-shift jitter!). */
export const EditorialStyle1Caption: React.FC<{
  words: readonly {readonly word: string; readonly start: number; readonly end: number; readonly sentenceEnd?: boolean}[];
  isLightBg: boolean;
  topPx: number;
  accentColor?: string;
}> = ({words, isLightBg, topPx, accentColor = '#1E88E5'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const now = frame / fps;

  const chunks = React.useMemo(() => {
    const DANGLING = new Set(['a', 'an', 'the', 'to', 'of', 'in', 'on', 'for', 'its', 'your', 'is', 'are', 'and', 'if']);
    const out: {items: {word: string; start: number; end: number; sentenceEnd?: boolean}[]; start: number; end: number}[] = [];
    let cur: {word: string; start: number; end: number; sentenceEnd?: boolean}[] = [];
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      const prev = cur.length > 0 ? cur[cur.length - 1] : null;
      const gap = prev ? w.start - prev.end : 0;
      const curChars = cur.reduce((s, x) => s + x.word.length + 1, 0);
      const prevClean = prev ? prev.word.toLowerCase().replace(/[^a-z0-9]/g, '') : '';
      const prevSentenceEnd = Boolean(prev?.sentenceEnd);
      const shouldFlush =
        prevSentenceEnd ||
        gap > 0.22 ||
        (cur.length >= 2 && !DANGLING.has(prevClean) && (cur.length >= 3 || curChars + w.word.length > 15));
      if (shouldFlush && cur.length > 0) {
        out.push({items: cur, start: cur[0].start, end: cur[cur.length - 1].end});
        cur = [w];
      } else {
        cur.push(w);
      }
    }
    if (cur.length > 0) {
      out.push({items: cur, start: cur[0].start, end: cur[cur.length - 1].end});
    }
    return out;
  }, [words]);

  const active = chunks.find((c) => now >= c.start - 0.03 && now <= c.end + 0.14);
  if (!active) return null;

  const pillIdx = active.items.findIndex((w) =>
    PILL_ANCHOR_WORDS.has(w.word.toLowerCase().replace(/[^a-z0-9$]/g, ''))
  );
  const italicIdx =
    pillIdx >= 0
      ? -1
      : active.items.findIndex((w) =>
          ITALIC_ACCENT_WORDS.has(w.word.toLowerCase().replace(/[^a-z0-9]/g, ''))
        );

  const baseInk = isLightBg ? '#111318' : '#FFFFFF';
  const baseShadow = isLightBg
    ? '0 2px 10px rgba(234, 234, 230, 0.85)'
    : '0 4px 22px rgba(0, 0, 0, 0.88), 0 1px 4px rgba(0, 0, 0, 0.95)';

  return (
    <div
      style={{
        position: 'absolute',
        top: topPx,
        left: 72,
        right: 72,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 13,
        zIndex: 75,
        pointerEvents: 'none',
      }}
    >
      {active.items.map((w, idx) => {
        const wStartF = Math.floor(w.start * fps);
        const dt = frame - wStartF;
        if (dt < 0) return null;
        // Start opacity at 0.42 on dt===0 (NEVER opacity: 0 inside flex row -> kills 1-frame left-shift jitter!)
        const pop = interpolate(dt, [0, 4], [0.42, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: SNAP_EASE,
        });
        const ySlide = interpolate(pop, [0.42, 1], [10, 0]);
        const sc = interpolate(pop, [0.42, 1], [0.92, 1.0]);

        if (idx === pillIdx) {
          return (
            <span
              key={idx}
              style={{
                backgroundColor: accentColor,
                color: '#FFFFFF',
                padding: '3px 16px 5px 16px',
                borderRadius: 10,
                fontFamily: STYLE1_FONTS.sans,
                fontWeight: 800,
                fontSize: 54,
                letterSpacing: '-0.03em',
                lineHeight: 1.08,
                opacity: pop,
                transform: `translateY(${ySlide}px) scale(${sc})`,
                boxShadow: '0 8px 22px rgba(30, 136, 229, 0.34)',
              }}
            >
              {w.word}
            </span>
          );
        }

        if (idx === italicIdx) {
          return (
            <span
              key={idx}
              style={{
                fontFamily: STYLE1_FONTS.serif,
                fontStyle: 'italic',
                fontWeight: 600,
                fontSize: 64,
                color: isLightBg ? '#1D4ED8' : '#7CC4FF',
                letterSpacing: '-0.01em',
                lineHeight: 0.98,
                opacity: pop,
                transform: `translateY(${ySlide}px) scale(${sc})`,
                textShadow: isLightBg ? 'none' : '0 4px 22px rgba(0, 0, 0, 0.92)',
              }}
            >
              {w.word}
            </span>
          );
        }

        return (
          <span
            key={idx}
            style={{
              fontFamily: STYLE1_FONTS.sans,
              fontWeight: 800,
              fontSize: 54,
              color: baseInk,
              letterSpacing: '-0.035em',
              lineHeight: 1.08,
              opacity: pop,
              transform: `translateY(${ySlide}px) scale(${sc})`,
              textShadow: baseShadow,
            }}
          >
            {w.word}
          </span>
        );
      })}
    </div>
  );
};

/* ========================================================================= */
/* V5 INTERACTIVE MICRO-MOTION PRIMITIVES (6-AGENT 5-REF FORENSIC SPEC!)     */
/* ========================================================================= */

/** Exact Unslop / BLA / 25Plugins drag curve (peak ~20%, silky Expo-Out tail, zero bounce). */
export const DRAG_EASE = Easing.bezier(0.16, 1, 0.3, 1);
export const MOMENTUM_SCROLL_EASE = Easing.bezier(0.19, 1, 0.22, 1);

/**
 * REAL Cursor-Driven Resizable Figma Selection Box (Unslop + BLA + 25Plugins #1 Secret!).
 * Never a static decorative cursor: the pointer grabs the specified corner handle,
 * holds briefly (grabHoldFrames), physically drags the box from startSize -> endSize
 * while keeping the opposite corner MATHEMATICALLY PINNED, holds briefly, and exits cleanly!
 */
export const CursorDraggedBox: React.FC<{
  /** Exact anchored position of the PINNED corner/edge in 1080x1920 parent coordinates */
  pinAnchor: 'BL' | 'TL' | 'TR' | 'B';
  anchorX: number; // left edge for BL/TL/B, right edge for TR
  anchorY: number; // bottom edge for BL/B, top edge for TL/TR
  startW: number;
  startH: number;
  endW: number;
  endH: number;
  startFrame: number;
  grabHoldFrames?: number; // 2f for hook speaker box, 7f for browser reveals
  dragFrames?: number;     // 16-18f exact measured duration
  settleHoldFrames?: number; // 10-12f rest before clean 4f cursor fade-out
  keepCursor?: boolean;
  borderColor?: string;
  handleShape?: 'square' | 'circle';
  showMidPills?: boolean;
  borderWidth?: number;
  boxStyle?: React.CSSProperties;
  zIndex?: number;
  children?: React.ReactNode;
}> = ({
  pinAnchor,
  anchorX,
  anchorY,
  startW,
  startH,
  endW,
  endH,
  startFrame,
  grabHoldFrames = 2,
  dragFrames = 16,
  settleHoldFrames = 12,
  keepCursor = false,
  borderColor = '#1E88E5',
  handleShape = 'square',
  showMidPills = true,
  borderWidth = 3.5,
  boxStyle,
  zIndex = 24,
  children,
}) => {
  const frame = useCurrentFrame();
  const lf = frame - startFrame;
  const dragStart = grabHoldFrames;
  const dragEnd = dragStart + dragFrames;

  const p = interpolate(lf, [dragStart, dragEnd], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: DRAG_EASE,
  });

  const w = interpolate(p, [0, 1], [startW, endW]);
  const h = interpolate(p, [0, 1], [startH, endH]);

  // Compute exact live top-left (left, top) keeping opposite anchor STRICTLY pinned
  let left = anchorX;
  let top = anchorY;
  let cursorX = 0;
  let cursorY = 0;

  if (pinAnchor === 'BL') {
    // Bottom-left pinned at (anchorX, anchorY); cursor drags TOP-RIGHT corner!
    left = anchorX;
    top = anchorY - h;
    cursorX = left + w;
    cursorY = top;
  } else if (pinAnchor === 'TL') {
    // Top-left pinned at (anchorX, anchorY); cursor drags BOTTOM-RIGHT corner!
    left = anchorX;
    top = anchorY;
    cursorX = left + w;
    cursorY = top + h;
  } else if (pinAnchor === 'TR') {
    // Top-right pinned at (anchorX, anchorY); cursor drags BOTTOM-LEFT corner!
    left = anchorX - w;
    top = anchorY;
    cursorX = left;
    cursorY = top + h;
  } else {
    // Bottom edge pinned (anchorX = left, anchorY = bottom); cursor pulls TOP edge!
    left = anchorX;
    top = anchorY - h;
    cursorX = left + w;
    cursorY = top + h * 0.5;
  }

  // Cursor click press micro-feedback on grab + clean 4-frame fade-out after settle
  const pressScale =
    lf >= dragStart - 1 && lf <= dragStart + 2
      ? interpolate(lf, [dragStart - 1, dragStart, dragStart + 2], [1.0, 0.88, 1.0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1.0;

  const fadeStart = dragEnd + settleHoldFrames;
  const cursorOpacity = keepCursor
    ? lf >= 0
      ? 1
      : 0
    : lf < 0
      ? 0
      : interpolate(lf, [fadeStart, fadeStart + 4], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

  const hs = 16;
  const hr = handleShape === 'circle' ? 999 : 1;
  const corners = [
    {left: -hs / 2, top: -hs / 2},
    {left: w - hs / 2, top: -hs / 2},
    {left: -hs / 2, top: h - hs / 2},
    {left: w - hs / 2, top: h - hs / 2},
  ];

  return (
    <>
      <div
        style={{
          position: 'absolute',
          left,
          top,
          width: w,
          height: h,
          border: `${borderWidth}px solid ${borderColor}`,
          borderRadius: 0, // STRICT 0px Figma law — NEVER floating dots!
          boxSizing: 'border-box',
          zIndex,
          ...boxStyle,
        }}
      >
        <div style={{width: '100%', height: '100%', overflow: 'hidden', position: 'relative'}}>
          {children}
        </div>
        {corners.map((pos, i) => (
          <div
            key={`c${i}`}
            style={{
              position: 'absolute',
              left: pos.left,
              top: pos.top,
              width: hs,
              height: hs,
              borderRadius: hr,
              backgroundColor: '#FFFFFF',
              border: `3px solid ${borderColor}`,
              boxSizing: 'border-box',
              zIndex: 12,
            }}
          />
        ))}
        {showMidPills && (
          <>
            {/* Top & bottom center horizontal pills */}
            <div
              style={{
                position: 'absolute',
                left: w / 2 - 15,
                top: -5,
                width: 30,
                height: 10,
                borderRadius: 999,
                backgroundColor: '#FFFFFF',
                border: `2.5px solid ${borderColor}`,
                boxSizing: 'border-box',
                zIndex: 12,
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: w / 2 - 15,
                top: h - 5,
                width: 30,
                height: 10,
                borderRadius: 999,
                backgroundColor: '#FFFFFF',
                border: `2.5px solid ${borderColor}`,
                boxSizing: 'border-box',
                zIndex: 12,
              }}
            />
            {/* Left & right center vertical pills */}
            <div
              style={{
                position: 'absolute',
                left: -5,
                top: h / 2 - 15,
                width: 10,
                height: 30,
                borderRadius: 999,
                backgroundColor: '#FFFFFF',
                border: `2.5px solid ${borderColor}`,
                boxSizing: 'border-box',
                zIndex: 12,
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: w - 5,
                top: h / 2 - 15,
                width: 10,
                height: 30,
                borderRadius: 999,
                backgroundColor: '#FFFFFF',
                border: `2.5px solid ${borderColor}`,
                boxSizing: 'border-box',
                zIndex: 12,
              }}
            />
          </>
        )}
      </div>
      {cursorOpacity > 0.01 && (
        <div style={{position: 'absolute', inset: 0, opacity: cursorOpacity, zIndex: zIndex + 30, pointerEvents: 'none'}}>
          <MacCursor x={cursorX - 4} y={cursorY - 3} scale={1.08 * pressScale} />
        </div>
      )}
    </>
  );
};

/**
 * Sharp 0px-radius Figma Text Selection Box (Unslop + BLA exact spec).
 * Expands either symmetrically from center (BLA) or L->R (Unslop) with 4 tiny corner handles
 * riding the live expanding edges! Mount INSIDE the parent screenshot container so 0px slip.
 */
export const FigmaTextSelectBox: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  startFrame: number;
  durationFrames?: number;
  direction?: 'center' | 'ltr';
  color?: string;
  fillOpacity?: number;
}> = ({
  x,
  y,
  w,
  h,
  startFrame,
  durationFrames = 11,
  direction = 'ltr',
  color = '#1E88E5',
  fillOpacity = 0.16,
}) => {
  const frame = useCurrentFrame();
  const lf = frame - startFrame;
  if (lf < 0) return null;
  const p = interpolate(lf, [0, durationFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: DRAG_EASE,
  });
  const curW = Math.max(2, w * p);
  const curX = direction === 'center' ? x + (w - curW) / 2 : x;
  const hs = 7;

  return (
    <div
      style={{
        position: 'absolute',
        left: curX,
        top: y,
        width: curW,
        height: h,
        borderRadius: 0,
        border: `2px solid ${color}`,
        backgroundColor: `rgba(30, 136, 229, ${fillOpacity})`,
        boxSizing: 'border-box',
        pointerEvents: 'none',
        zIndex: 25,
      }}
    >
      {[
        {left: -hs / 2, top: -hs / 2},
        {left: curW - hs / 2, top: -hs / 2},
        {left: -hs / 2, top: h - hs / 2},
        {left: curW - hs / 2, top: h - hs / 2},
      ].map((pos, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: pos.left,
            top: pos.top,
            width: hs,
            height: hs,
            backgroundColor: '#FFFFFF',
            border: `1.5px solid ${color}`,
            boxSizing: 'border-box',
          }}
        />
      ))}
    </div>
  );
};

/**
 * Dual-180° Orbiting Specular Border Stage (Exact 3DMotion 44 deg/sec + Soft Outer Bloom!).
 */
export const DualSpecularHeroStage: React.FC<{
  width: number;
  height: number;
  borderRadius?: number;
  accentColor?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({width, height, borderRadius = 30, accentColor = '#3B82F6', children, style}) => {
  const frame = useCurrentFrame();
  const angle = ((frame / 30) * 44) % 360; // Measured exact 44 deg/sec clockwise!
  const conic = `conic-gradient(from ${angle}deg at 50% 50%,
    rgba(38,124,255,0.28) 0deg, ${accentColor} 20deg, #93C5FD 34deg, #FFFFFF 40deg, #93C5FD 46deg, ${accentColor} 60deg, rgba(38,124,255,0.25) 86deg,
    rgba(38,124,255,0.28) 180deg, ${accentColor} 200deg, #93C5FD 214deg, #FFFFFF 220deg, #93C5FD 226deg, ${accentColor} 240deg, rgba(38,124,255,0.25) 266deg,
    rgba(38,124,255,0.28) 360deg)`;

  return (
    <div style={{position: 'relative', width, height, ...style}}>
      {/* Soft bloom halo behind bright specular peaks */}
      <div
        style={{
          position: 'absolute',
          inset: -2,
          borderRadius: borderRadius + 2,
          background: conic,
          filter: 'blur(14px)',
          opacity: 0.42,
          pointerEvents: 'none',
        }}
      />
      {/* Crisp 3px dual-specular ring */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          borderRadius,
          padding: 3,
          background: conic,
          boxShadow: '0 30px 76px rgba(0, 0, 0, 0.62)',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: Math.max(4, borderRadius - 3),
            overflow: 'hidden',
            backgroundColor: '#0C0F18',
            position: 'relative',
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
};

/**
 * Zero-Shift Hook Headline Lockup (25Plugins + 3DMotion exact spec — kills f0 left-shift forever!).
 * Line 1 sweeps cleanly L->R in-place via clipPath (0px shift!), Line 2 electric-blue pill unrolls L->R.
 */
export const ZeroShiftHeadlineLockup: React.FC<{
  line1: string;
  pillText: string;
  top?: number;
  darkBg?: boolean;
  pillColor?: string;
}> = ({line1, pillText, top = 124, darkBg = false, pillColor = '#1E88E5'}) => {
  const frame = useCurrentFrame();
  const l1P = interpolate(frame, [0, 10], [0.22, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: DRAG_EASE,
  });
  const pillP = interpolate(frame, [4, 17], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: DRAG_EASE,
  });
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: 48,
        right: 48,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        zIndex: 25,
      }}
    >
      <div
        style={{
          fontFamily: STYLE1_FONTS.sans,
          fontSize: 56,
          fontWeight: 800,
          color: darkBg ? '#FFFFFF' : '#111318',
          letterSpacing: '-0.04em',
          lineHeight: 1.06,
          textAlign: 'center',
          marginBottom: 13,
          clipPath: `inset(0 ${(1 - l1P) * 100}% 0 0)`,
        }}
      >
        {line1}
      </div>
      <div
        style={{
          backgroundColor: pillColor,
          borderRadius: 14,
          padding: '5px 30px 9px 30px',
          clipPath: `inset(0 ${(1 - pillP) * 100}% 0 0 round 14px)`,
          opacity: frame < 4 ? 0 : 1,
          boxShadow: '0 12px 28px rgba(30, 136, 229, 0.30)',
        }}
      >
        <span
          style={{
            fontFamily: STYLE1_FONTS.serif,
            fontStyle: 'italic',
            fontSize: 64,
            color: '#FFFFFF',
            lineHeight: 1.0,
          }}
        >
          {pillText}
        </span>
      </div>
    </div>
  );
};

export type AppleDeviceVariant = 'iphone15black' | 'iphone14blue' | 'macbookpro16';

/** Exact transparent inner-screen specs measured from `resuable_resources/apple-*.png`. */
export const REAL_APPLE_DEVICES: Record<
  AppleDeviceVariant,
  {
    src: string;
    naturalWidth: number;
    naturalHeight: number;
    aspect: number;
    hole: {leftPct: number; topPct: number; widthPct: number; heightPct: number; borderRadius: string};
  }
> = {
  iphone15black: {
    src: 'devices/apple-iphone-15-black-portrait.png',
    naturalWidth: 1419,
    naturalHeight: 2796,
    aspect: 1419 / 2796,
    hole: {
      leftPct: 8.15,
      topPct: 4.05,
      widthPct: 83.7,
      heightPct: 91.9,
      borderRadius: '11% / 5.2%',
    },
  },
  iphone14blue: {
    src: 'devices/apple-iphone14-blue-portrait.png',
    naturalWidth: 1370,
    naturalHeight: 2732,
    aspect: 1370 / 2732,
    hole: {
      leftPct: 7.0,
      topPct: 3.4,
      widthPct: 86.0,
      heightPct: 93.2,
      borderRadius: '11% / 5.2%',
    },
  },
  macbookpro16: {
    src: 'devices/apple-macbookpro16-front.png',
    naturalWidth: 4340,
    naturalHeight: 2860,
    aspect: 4340 / 2860,
    hole: {
      leftPct: 9.95,
      topPct: 10.7,
      widthPct: 80.1,
      heightPct: 78.6,
      borderRadius: '1.6% / 2.4%',
    },
  },
};

/**
 * Photorealistic Apple Hardware Bezel Overlay (`resuable_resources/apple-*.png`).
 * Renders children cleanly behind the official transparent-screen PNG mockup
 * with hardware notch/Dynamic Island & metallic edges composited above.
 */
export const RealAppleDevice: React.FC<{
  device?: AppleDeviceVariant;
  width?: number;
  height?: number;
  shadow?: string;
  screenBg?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({
  device = 'iphone15black',
  width,
  height,
  shadow = 'drop-shadow(0 28px 46px rgba(15, 23, 42, 0.24))',
  screenBg = '#0C0F18',
  children,
  style,
}) => {
  const spec = REAL_APPLE_DEVICES[device];
  const resolvedW = width ?? (height ? height * spec.aspect : 420);
  const resolvedH = height ?? resolvedW / spec.aspect;
  return (
    <div
      style={{
        position: 'relative',
        width: resolvedW,
        height: resolvedH,
        flexShrink: 0,
        filter: shadow,
        ...style,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: `${spec.hole.leftPct}%`,
          top: `${spec.hole.topPct}%`,
          width: `${spec.hole.widthPct}%`,
          height: `${spec.hole.heightPct}%`,
          borderRadius: spec.hole.borderRadius,
          overflow: 'hidden',
          backgroundColor: screenBg,
          zIndex: 1,
        }}
      >
        {children}
      </div>
      <Img
        src={staticFile(spec.src)}
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          display: 'block',
          zIndex: 2,
          pointerEvents: 'none',
        }}
      />
    </div>
  );
};
