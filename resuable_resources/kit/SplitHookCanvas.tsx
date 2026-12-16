import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {FONTS, THEME} from './theme';

export interface SplitHookCanvasProps {
  headlineTop: string;
  headlineAccent: string;
  topVisual: React.ReactNode;
  avatarImageFile?: string;
  heygenVideoFile?: string;
  brandTag?: string;
}

/**
 * v2 Full-Bleed Cinema Split-Screen Hook (inspired by SpaceX & Claude One-Click references):
 * - Top 55% (y: 0 -> 1055): Dark blueprint grid + kinetic headline + oversized live interactive panel
 * - Bottom 45% (y: 1055 -> 1920): EDGE-TO-EDGE FULL-WIDTH Teja studio frame (zero wasted side gaps!)
 *   with crisp blue divider seam & subtle Sony 50mm lens push-in!
 * - Caption floats crisply right over the divider seam (y: 965 -> 1065) so zero overlap with face!
 */
export const SplitHookCanvas: React.FC<SplitHookCanvasProps> = ({
  headlineTop,
  headlineAccent,
  topVisual,
  avatarImageFile = 'avatar/teja_lookA_dark_mic.jpg',
  heygenVideoFile,
  brandTag = 'THE BRUTAL MATH',
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: {mass: 0.65, damping: 14, stiffness: 190},
  });

  // Living Sony 50mm camera push-in on Teja's studio shot
  const avatarScale = interpolate(frame, [0, 105], [1.06, 1.12], {
    extrapolateRight: 'clamp',
  });

  // Exit whip blur at last 5 frames of Beat 1 (100 -> 105)
  const exitBlur = interpolate(frame, [99, 105], [0, 8], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.quad),
  });
  const exitScale = interpolate(frame, [99, 105], [1.0, 1.05], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: THEME.bgBlack,
        fontFamily: FONTS.sans,
        overflow: 'hidden',
        transform: `scale(${exitScale})`,
        filter: exitBlur > 0.2 ? `blur(${exitBlur.toFixed(1)}px)` : 'none',
      }}
    >
      {/* Top 55% Dark Architectural Blueprint Canvas */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 1060,
          backgroundColor: '#05070C',
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
          overflow: 'hidden',
        }}
      >
        {/* Top glowing ambient pool */}
        <div
          style={{
            position: 'absolute',
            top: -160,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 880,
            height: 520,
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(37,99,235,0.28) 0%, rgba(0,0,0,0) 70%)',
          }}
        />

        {/* Subtle minimalist eyebrow */}
        <div
          style={{
            position: 'absolute',
            top: 136,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              fontFamily: FONTS.mono,
              fontSize: 19,
              fontWeight: 600,
              letterSpacing: '0.2em',
              color: THEME.blueBright,
              padding: '6px 18px',
              borderRadius: 999,
              border: '1px solid rgba(59,130,246,0.38)',
              backgroundColor: 'rgba(37,99,235,0.14)',
            }}
          >
            {brandTag}
          </div>
        </div>

        {/* Bold Oversized Kinetic Headline */}
        <div
          style={{
            position: 'absolute',
            top: 196,
            left: 56,
            right: 56,
            textAlign: 'center',
            transform: `translateY(${interpolate(enter, [0, 1], [18, 0])}px)`,
            opacity: enter,
          }}
        >
          <div
            style={{
              fontSize: 70,
              fontWeight: 800,
              color: THEME.inkWhite,
              lineHeight: 1.04,
              letterSpacing: '-0.035em',
            }}
          >
            {headlineTop}
          </div>
          <div
            style={{
              fontFamily: FONTS.serifItalic,
              fontStyle: 'italic',
              fontSize: 84,
              fontWeight: 400,
              color: THEME.blueBright,
              lineHeight: 1.0,
              marginTop: 2,
              textShadow: '0 0 40px rgba(59,130,246,0.42)',
            }}
          >
            {headlineAccent}
          </div>
        </div>

        {/* Oversized Interactive Proof Card with subtle 3D tilt (y: 386 -> 920) */}
        <div
          style={{
            position: 'absolute',
            top: 386,
            left: 52,
            right: 52,
            height: 520,
            borderRadius: 24,
            backgroundColor: '#0A0F1A',
            border: '1.5px solid rgba(255,255,255,0.16)',
            boxShadow: '0 28px 80px rgba(0, 0, 0, 0.78), 0 0 0 1px rgba(59,130,246,0.2)',
            overflow: 'hidden',
            transform: `perspective(1200px) rotateX(${interpolate(enter, [0, 1], [6, 1.5])}deg) scale(${interpolate(enter, [0, 1], [0.94, 1])})`,
            opacity: enter,
          }}
        >
          {topVisual}
        </div>
      </div>

      {/* Bottom 45% FULL-WIDTH EDGE-TO-EDGE Studio Portrait / HeyGen Video (y: 1055 -> 1920) */}
      <div
        style={{
          position: 'absolute',
          top: 1055,
          left: 0,
          right: 0,
          bottom: 0,
          overflow: 'hidden',
          backgroundColor: '#0A0D12',
          borderTop: '3px solid rgba(59, 130, 246, 0.75)',
          boxShadow: '0 -14px 44px rgba(37, 99, 235, 0.25)',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            transform: `scale(${avatarScale})`,
            transformOrigin: '50% 28%',
          }}
        >
          {heygenVideoFile ? (
            <OffthreadVideo
              src={staticFile(heygenVideoFile)}
              muted
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: '50% 18%',
              }}
            />
          ) : (
            <Img
              src={staticFile(avatarImageFile)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: '50% 18%',
              }}
            />
          )}
        </div>

        {/* Top & Bottom subtle cinema gradient for crisp caption contrast & Shorts bottom chrome */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 68%, rgba(0,0,0,0.72) 100%)',
            pointerEvents: 'none',
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
