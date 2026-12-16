import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
} from 'remotion';

/**
 * CinemaTransition — Smooth 7-frame whip-zoom + subtle blur entrance and subtle exit
 * plus continuous living micro-drift so NO scene ever looks like a static slide!
 */
export const CinemaStage: React.FC<{
  durationInFrames: number;
  children: React.ReactNode;
  driftFrom?: number;
  driftTo?: number;
  showAtmosphere?: boolean;
  accentGlow?: string;
}> = ({
  durationInFrames,
  children,
  driftFrom = 1.0,
  driftTo = 1.045,
  showAtmosphere = true,
  accentGlow = 'rgba(37, 99, 235, 0.16)',
}) => {
  const frame = useCurrentFrame();

  // Crisp 7-frame whip-zoom + motion blur entrance
  const enterScale = interpolate(frame, [0, 8], [1.09, 1.0], {
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const enterBlur = interpolate(frame, [0, 7], [9, 0], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.quad),
  });
  const enterOpacity = interpolate(frame, [0, 4], [0, 1], {
    extrapolateRight: 'clamp',
  });

  // Crisp 5-frame subtle whip exit
  const exitStart = Math.max(10, durationInFrames - 6);
  const exitBlur = interpolate(frame, [exitStart, durationInFrames], [0, 7], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const exitScale = interpolate(frame, [exitStart, durationInFrames], [1.0, 0.96], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const exitOpacity = interpolate(frame, [exitStart + 1, durationInFrames], [1, 0.15], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Continuous living documentary lens push-in across entire beat
  const drift = interpolate(frame, [0, durationInFrames], [driftFrom, driftTo], {
    extrapolateRight: 'clamp',
  });

  const totalBlur = enterBlur + exitBlur;
  const totalScale = enterScale * exitScale * drift;

  // Deterministic floating dust/data particles for subtle living cinema depth
  const particles = Array.from({length: 28}).map((_, i) => {
    const baseX = ((i * 197 + 43) % 1040) + 20;
    const baseY = ((i * 313 + 71) % 1840) + 40;
    const speed = 0.25 + (i % 5) * 0.12;
    const y = (baseY - frame * speed + 1920) % 1920;
    const r = 1.4 + (i % 3) * 0.9;
    const alpha = 0.08 + (i % 4) * 0.05;
    return {x: baseX, y, r, alpha};
  });

  return (
    <AbsoluteFill style={{backgroundColor: '#000000', overflow: 'hidden'}}>
      {showAtmosphere && (
        <>
          {/* Subtle architectural micro-grid breathing with lens push */}
          <AbsoluteFill
            style={{
              backgroundImage:
                'linear-gradient(rgba(255,255,255,0.028) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.028) 1px, transparent 1px)',
              backgroundSize: '72px 72px',
              transform: `scale(${1 + (drift - 1) * 1.4})`,
              maskImage:
                'radial-gradient(ellipse 75% 65% at 50% 45%, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0) 100%)',
              WebkitMaskImage:
                'radial-gradient(ellipse 75% 65% at 50% 45%, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0) 100%)',
            }}
          />

          {/* Breathing atmospheric radial light pool */}
          <div
            style={{
              position: 'absolute',
              top: '18%',
              left: '50%',
              transform: `translateX(-50%) scale(${0.95 + Math.sin(frame * 0.04) * 0.07})`,
              width: 920,
              height: 760,
              borderRadius: '50%',
              background: `radial-gradient(circle, ${accentGlow} 0%, rgba(0,0,0,0) 70%)`,
              pointerEvents: 'none',
            }}
          />

          {/* Subtle drifting ambient particles */}
          <svg
            width={1080}
            height={1920}
            style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}
          >
            {particles.map((p, idx) => (
              <circle key={idx} cx={p.x} cy={p.y} r={p.r} fill={`rgba(255,255,255,${p.alpha})`} />
            ))}
          </svg>
        </>
      )}

      {/* Animated stage layer */}
      <AbsoluteFill
        style={{
          transform: `scale(${totalScale})`,
          filter: totalBlur > 0.2 ? `blur(${totalBlur.toFixed(1)}px)` : 'none',
          opacity: enterOpacity * exitOpacity,
          transformOrigin: '50% 44%',
        }}
      >
        {children}
      </AbsoluteFill>

      {/* Subtle cinema vignette */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(circle at 50% 46%, transparent 62%, rgba(0,0,0,0.55) 100%)',
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * AnimatedCursor — Crisp macOS arrow cursor gliding along cubic-bezier path with click ripple
 */
export const AnimatedCursor: React.FC<{
  x: number;
  y: number;
  clicking?: boolean;
  scale?: number;
}> = ({x, y, clicking = false, scale = 1.25}) => {
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        zIndex: 50,
        pointerEvents: 'none',
        transform: `scale(${clicking ? scale * 0.88 : scale})`,
        filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.45))',
      }}
    >
      {clicking && (
        <div
          style={{
            position: 'absolute',
            left: -14,
            top: -14,
            width: 36,
            height: 36,
            borderRadius: '50%',
            border: '3px solid #2563EB',
            backgroundColor: 'rgba(37, 99, 235, 0.22)',
          }}
        />
      )}
      <svg width={34} height={42} viewBox="0 0 28 36" fill="none">
        <path
          d="M3 2L25 18.5L15.2 20.1L19.5 31L14.5 33L10.2 22.1L3 28.5V2Z"
          fill="#0F172A"
          stroke="#FFFFFF"
          strokeWidth={2.4}
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};
