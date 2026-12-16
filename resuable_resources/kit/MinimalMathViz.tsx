import React from 'react';
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {FONTS, THEME} from './theme';

export const SubjectAnchor: React.FC<{
  label: string;
  tag?: string;
}> = ({label, tag = 'THE BRUTAL MATH'}) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 12], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <div
      style={{
        position: 'absolute',
        top: 158,
        left: 0,
        right: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 10,
        opacity,
      }}
    >
      <div
        style={{
          fontFamily: FONTS.mono,
          fontSize: 19,
          letterSpacing: '0.18em',
          color: THEME.inkMuted,
          padding: '7px 18px',
          borderRadius: 999,
          border: `1px solid ${THEME.borderHair}`,
          backgroundColor: 'rgba(255,255,255,0.03)',
        }}
      >
        {tag}
      </div>
      <div
        style={{
          fontFamily: FONTS.serifItalic,
          fontStyle: 'italic',
          fontSize: 30,
          color: THEME.inkSoft,
          opacity: 0.78,
        }}
      >
        {label}
      </div>
    </div>
  );
};

export const DotMatrixGrid: React.FC<{
  rows?: number;
  cols?: number;
  pillLabel: string;
  bigNumber: string;
  subtitle: string;
  highlightCount?: number;
  highlightColor?: string;
}> = ({
  rows = 10,
  cols = 10,
  pillLabel,
  bigNumber,
  subtitle,
  highlightCount = 100,
  highlightColor = '#FFFFFF',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const total = rows * cols;
  const numEnter = spring({frame: Math.max(0, frame - 8), fps, config: {damping: 16, stiffness: 150}});

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
      }}
    >
      {/* 10x10 Dot Matrix */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          gap: 24,
          padding: '28px 34px',
        }}
      >
        {Array.from({length: total}).map((_, idx) => {
          const delay = Math.floor(idx * 0.42);
          const s = spring({
            frame: Math.max(0, frame - delay),
            fps,
            config: {mass: 0.4, damping: 14, stiffness: 240},
          });
          const active = idx < highlightCount;
          return (
            <div
              key={idx}
              style={{
                width: 16,
                height: 16,
                borderRadius: '50%',
                backgroundColor: active ? highlightColor : 'rgba(255,255,255,0.16)',
                boxShadow: active ? `0 0 12px ${highlightColor}66` : 'none',
                transform: `scale(${s})`,
                opacity: s,
              }}
            />
          );
        })}
      </div>

      {/* Minimalist Pill Badge (matches R3 SpaceX "1 DOT = 1M KIDS") */}
      <div
        style={{
          marginTop: 18,
          fontFamily: FONTS.mono,
          fontSize: 22,
          fontWeight: 600,
          letterSpacing: '0.14em',
          color: THEME.inkSoft,
          padding: '10px 26px',
          borderRadius: 8,
          border: `1.5px solid ${THEME.borderHair}`,
          backgroundColor: 'rgba(255,255,255,0.04)',
          opacity: numEnter,
        }}
      >
        {pillLabel}
      </div>

      {/* Giant Tabular-Nums Hero Readout */}
      <div
        style={{
          marginTop: 34,
          fontFamily: FONTS.sans,
          fontSize: 120,
          fontWeight: 800,
          letterSpacing: '-0.04em',
          fontVariantNumeric: 'tabular-nums',
          color: THEME.inkWhite,
          lineHeight: 1.0,
          transform: `translateY(${interpolate(numEnter, [0, 1], [18, 0])}px)`,
          opacity: numEnter,
        }}
      >
        {bigNumber}
      </div>

      <div
        style={{
          marginTop: 14,
          fontFamily: FONTS.serifItalic,
          fontStyle: 'italic',
          fontSize: 38,
          color: THEME.inkMuted,
          opacity: numEnter,
        }}
      >
        {subtitle}
      </div>
    </div>
  );
};

export const ConcentricScaleRing: React.FC<{
  smallValue: string;
  smallLabel: string;
  bigValue: string;
  bigLabel: string;
  bigSubLabel: string;
  ringStartFrame?: number;
}> = ({
  smallValue,
  smallLabel,
  bigValue,
  bigLabel,
  bigSubLabel,
  ringStartFrame = 75,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const dotPop = spring({frame, fps, config: {damping: 14, stiffness: 160}});
  const ringProgress = interpolate(frame, [ringStartFrame, ringStartFrame + 32], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  // Tiny dot shrinks as the massive $100B circle pulls back into view
  const dotSize = interpolate(ringProgress, [0, 1], [110, 34]);
  const bigRingDiameter = interpolate(ringProgress, [0, 1], [140, 740]);
  const dashCircumference = Math.PI * 730;
  const arcFraction = 0.016; // ~1.5% visual sliver!

  return (
    <div
      style={{
        position: 'relative',
        width: 860,
        height: 860,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* Massive Outer Dashed Ring ($50B-$100B / yr) */}
      <svg
        width={820}
        height={820}
        viewBox="0 0 820 820"
        style={{
          position: 'absolute',
          opacity: ringProgress,
          transform: `scale(${interpolate(ringProgress, [0, 1], [0.25, 1])})`,
        }}
      >
        {/* Subtle dashed full circle */}
        <circle
          cx={410}
          cy={410}
          r={365}
          fill="rgba(37,99,235,0.04)"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth={2.5}
          strokeDasharray="8 10"
        />
        {/* Crisp 1.5% glowing white/blue arc at top showing tiny proportion */}
        <circle
          cx={410}
          cy={410}
          r={365}
          fill="none"
          stroke={THEME.blueBright}
          strokeWidth={14}
          strokeDasharray={`${dashCircumference * arcFraction} ${dashCircumference}`}
          transform="rotate(-90 410 410)"
        />
      </svg>

      {/* Center Readout (morphs from $1.2B alone -> $50B-$100B giant) */}
      {ringProgress < 0.35 ? (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            opacity: interpolate(ringProgress, [0, 0.35], [1, 0]),
          }}
        >
          <div
            style={{
              width: dotSize,
              height: dotSize,
              borderRadius: '50%',
              backgroundColor: THEME.inkWhite,
              boxShadow: '0 0 40px rgba(255,255,255,0.35)',
              transform: `scale(${dotPop})`,
            }}
          />
          <div
            style={{
              marginTop: 42,
              fontSize: 112,
              fontWeight: 800,
              color: THEME.inkWhite,
              letterSpacing: '-0.04em',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {smallValue}
          </div>
          <div
            style={{
              marginTop: 10,
              fontFamily: FONTS.serifItalic,
              fontStyle: 'italic',
              fontSize: 38,
              color: THEME.inkMuted,
            }}
          >
            {smallLabel}
          </div>
        </div>
      ) : (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            opacity: interpolate(ringProgress, [0.35, 0.85], [0, 1], {extrapolateRight: 'clamp'}),
            width: 640,
          }}
        >
          {/* Tiny $1.2B comparison pill pinned inside upper circle */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              marginBottom: 42,
              padding: '10px 22px',
              borderRadius: 999,
              border: `1px solid ${THEME.borderActive}`,
              backgroundColor: 'rgba(37,99,235,0.16)',
            }}
          >
            <div
              style={{
                width: 18,
                height: 18,
                borderRadius: '50%',
                backgroundColor: THEME.blueBright,
              }}
            />
            <span
              style={{
                fontFamily: FONTS.mono,
                fontSize: 23,
                fontWeight: 600,
                color: THEME.inkWhite,
              }}
            >
              {smallValue} · {smallLabel}
            </span>
          </div>

          <div
            style={{
              fontSize: 108,
              fontWeight: 800,
              color: THEME.inkWhite,
              letterSpacing: '-0.04em',
              lineHeight: 1.0,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {bigValue}
          </div>
          <div
            style={{
              marginTop: 16,
              fontFamily: FONTS.mono,
              fontSize: 24,
              letterSpacing: '0.14em',
              color: THEME.blueBright,
              fontWeight: 600,
            }}
          >
            {bigLabel}
          </div>
          <div
            style={{
              marginTop: 10,
              fontFamily: FONTS.serifItalic,
              fontStyle: 'italic',
              fontSize: 36,
              color: THEME.inkMuted,
            }}
          >
            {bigSubLabel}
          </div>
        </div>
      )}
    </div>
  );
};

export interface BottleneckItem {
  num: string;
  title: string;
  detail: string;
  revealFrame: number;
}

export const BottleneckStack: React.FC<{
  heading: string;
  items: BottleneckItem[];
}> = ({heading, items}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  return (
    <div style={{width: 880, display: 'flex', flexDirection: 'column', gap: 26}}>
      <div
        style={{
          fontSize: 54,
          fontWeight: 800,
          color: THEME.inkWhite,
          letterSpacing: '-0.03em',
          textAlign: 'center',
          marginBottom: 14,
        }}
      >
        {heading}
      </div>

      {items.map((item, idx) => {
        const local = Math.max(0, frame - item.revealFrame);
        const s = spring({frame: local, fps, config: {mass: 0.7, damping: 14, stiffness: 170}});
        const isCurrent =
          frame >= item.revealFrame &&
          (idx === items.length - 1 || frame < items[idx + 1].revealFrame);

        return (
          <div
            key={item.num}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 28,
              padding: '32px 34px',
              borderRadius: 22,
              backgroundColor: isCurrent ? THEME.bgCardActive : THEME.bgCard,
              border: `2px solid ${isCurrent ? THEME.borderActive : THEME.borderHair}`,
              boxShadow: isCurrent ? '0 18px 50px rgba(37,99,235,0.22)' : 'none',
              transform: `translateY(${interpolate(s, [0, 1], [34, 0])}px)`,
              opacity: s,
            }}
          >
            <div
              style={{
                fontFamily: FONTS.mono,
                fontSize: 34,
                fontWeight: 700,
                color: isCurrent ? THEME.blueBright : THEME.inkMuted,
                minWidth: 62,
              }}
            >
              {item.num}
            </div>
            <div style={{display: 'flex', flexDirection: 'column', gap: 6}}>
              <div
                style={{
                  fontSize: 36,
                  fontWeight: 700,
                  color: THEME.inkWhite,
                  letterSpacing: '-0.02em',
                }}
              >
                {item.title}
              </div>
              <div
                style={{
                  fontSize: 27,
                  color: THEME.inkMuted,
                  fontWeight: 400,
                }}
              >
                {item.detail}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const RadialConstellation: React.FC<{
  centerLabel: string;
  nodes: string[];
  revealStartFrame?: number;
}> = ({centerLabel, nodes, revealStartFrame = 42}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const titlePop = spring({frame, fps, config: {damping: 14, stiffness: 170}});
  const netProgress = interpolate(frame, [revealStartFrame, revealStartFrame + 38], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const cx = 440;
  const cy = 440;
  const radius = 272;

  // Deterministic ambient constellation background stars
  const stars = Array.from({length: 44}).map((_, i) => {
    const angle = (i * 137.5 * Math.PI) / 180;
    const dist = 160 + ((i * 53) % 240);
    return {
      x: cx + Math.cos(angle) * dist,
      y: cy + Math.sin(angle) * dist,
      r: 2 + (i % 3),
    };
  });

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        width: 880,
      }}
    >
      {/* Stark Statement Header */}
      <div
        style={{
          fontSize: 66,
          fontWeight: 800,
          color: THEME.inkWhite,
          letterSpacing: '-0.03em',
          textAlign: 'center',
          transform: `scale(${interpolate(titlePop, [0, 1], [0.92, 1])})`,
          opacity: titlePop,
          marginBottom: 12,
        }}
      >
        NOT A{' '}
        <span style={{fontFamily: FONTS.serifItalic, fontStyle: 'italic', color: THEME.blueBright, fontWeight: 400}}>
          Talent Gap.
        </span>
      </div>

      {/* SVG Radial Network */}
      <div style={{position: 'relative', width: 880, height: 820}}>
        <svg width={880} height={820} viewBox="0 0 880 820">
          {stars.map((st, idx) => (
            <circle
              key={idx}
              cx={st.x}
              cy={st.y - 30}
              r={st.r}
              fill="rgba(255,255,255,0.45)"
              opacity={netProgress * 0.7}
            />
          ))}

          {nodes.map((name, idx) => {
            const angle = (-90 + idx * (360 / nodes.length)) * (Math.PI / 180);
            const nx = cx + Math.cos(angle) * radius;
            const ny = cy - 30 + Math.sin(angle) * radius;
            const x2 = interpolate(netProgress, [0, 1], [cx, nx]);
            const y2 = interpolate(netProgress, [0, 1], [cy - 30, ny]);
            return (
              <g key={name}>
                <line
                  x1={cx}
                  y1={cy - 30}
                  x2={x2}
                  y2={y2}
                  stroke="rgba(96, 165, 250, 0.55)"
                  strokeWidth={2}
                />
                <circle
                  cx={nx}
                  cy={ny}
                  r={10}
                  fill={THEME.inkWhite}
                  opacity={netProgress}
                />
              </g>
            );
          })}
        </svg>

        {/* Center Node */}
        <div
          style={{
            position: 'absolute',
            left: cx - 125,
            top: cy - 30 - 125,
            width: 250,
            height: 250,
            borderRadius: '50%',
            backgroundColor: THEME.bgCardActive,
            border: `2.5px solid ${THEME.blueBright}`,
            boxShadow: '0 0 60px rgba(37, 99, 235, 0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            padding: 20,
            transform: `scale(${titlePop})`,
          }}
        >
          <span
            style={{
              fontFamily: FONTS.mono,
              fontSize: 24,
              fontWeight: 700,
              color: THEME.inkWhite,
              letterSpacing: '0.06em',
              lineHeight: 1.25,
            }}
          >
            {centerLabel}
          </span>
        </div>

        {/* Perimeter Company Pills */}
        {nodes.map((name, idx) => {
          const angle = (-90 + idx * (360 / nodes.length)) * (Math.PI / 180);
          const nx = cx + Math.cos(angle) * (radius + 46);
          const ny = cy - 30 + Math.sin(angle) * (radius + 46);
          return (
            <div
              key={name}
              style={{
                position: 'absolute',
                left: nx - 92,
                top: ny - 26,
                width: 184,
                padding: '10px 0',
                textAlign: 'center',
                borderRadius: 12,
                backgroundColor: THEME.bgCard,
                border: `1.5px solid ${THEME.borderHair}`,
                fontFamily: FONTS.mono,
                fontSize: 22,
                fontWeight: 700,
                color: THEME.inkWhite,
                letterSpacing: '0.08em',
                opacity: netProgress,
                transform: `scale(${interpolate(netProgress, [0, 1], [0.7, 1])})`,
              }}
            >
              {name}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const ThesisStackCard: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const baseEnter = spring({frame, fps, config: {damping: 14, stiffness: 160}});
  const strikePct = interpolate(frame, [28, 52], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const topRise = spring({
    frame: Math.max(0, frame - 56),
    fps,
    config: {mass: 0.7, damping: 14, stiffness: 150},
  });

  return (
    <div
      style={{
        width: 860,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 36,
      }}
    >
      {/* Top Winning Layer: Application / Product Layer */}
      <div
        style={{
          width: '100%',
          padding: '54px 44px',
          borderRadius: 28,
          background: 'linear-gradient(145deg, #1E3A8A 0%, #2563EB 58%, #1D4ED8 100%)',
          border: '2px solid rgba(147, 197, 253, 0.7)',
          boxShadow: '0 28px 90px rgba(37, 99, 235, 0.45)',
          textAlign: 'center',
          transform: `translateY(${interpolate(topRise, [0, 1], [54, 0])}px) scale(${interpolate(topRise, [0, 1], [0.94, 1])})`,
          opacity: topRise,
        }}
      >
        <div
          style={{
            fontFamily: FONTS.mono,
            fontSize: 22,
            letterSpacing: '0.18em',
            color: '#DBEAFE',
            fontWeight: 600,
          }}
        >
          INDIA&apos;S REAL WIN
        </div>
        <div
          style={{
            marginTop: 14,
            fontSize: 64,
            fontWeight: 800,
            color: THEME.inkWhite,
            letterSpacing: '-0.03em',
            lineHeight: 1.06,
          }}
        >
          OWN THE PRODUCTS
        </div>
        <div
          style={{
            marginTop: 14,
            fontFamily: FONTS.serifItalic,
            fontStyle: 'italic',
            fontSize: 38,
            color: '#EFF6FF',
          }}
        >
          apps · vertical workflows · global SaaS
        </div>
      </div>

      {/* Bottom Dimmed Layer: $5B Base Model Race (crossed out) */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          padding: '42px 44px',
          borderRadius: 24,
          backgroundColor: THEME.bgCard,
          border: `1.5px solid ${THEME.borderHair}`,
          textAlign: 'center',
          opacity: interpolate(topRise, [0, 1], [baseEnter, 0.48]),
        }}
      >
        <div
          style={{
            fontFamily: FONTS.mono,
            fontSize: 22,
            letterSpacing: '0.14em',
            color: THEME.inkMuted,
          }}
        >
          $5B+ BASE MODEL RACE
        </div>
        <div
          style={{
            marginTop: 10,
            fontSize: 44,
            fontWeight: 700,
            color: THEME.inkSoft,
          }}
        >
          Cloning the Frontier Engine
        </div>
        {/* Animated Red Strikethrough Sweep */}
        <div
          style={{
            position: 'absolute',
            left: '10%',
            top: '56%',
            width: `${strikePct * 0.8}%`,
            height: 6,
            borderRadius: 4,
            backgroundColor: THEME.red,
            boxShadow: '0 0 16px rgba(239,68,68,0.65)',
          }}
        />
      </div>
    </div>
  );
};
