import React from 'react';
import {Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONTS, THEME} from './theme';

export const BlueprintBg: React.FC<{dark?: boolean; children?: React.ReactNode}> = ({
  dark = false,
  children,
}) => {
  const bg = dark ? '#0B0E14' : '#F5F7FA';
  const line = dark ? 'rgba(255,255,255,0.045)' : 'rgba(15,23,42,0.065)';
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: bg,
        backgroundImage: `linear-gradient(${line} 1px, transparent 1px), linear-gradient(90deg, ${line} 1px, transparent 1px)`,
        backgroundSize: '64px 64px',
        overflow: 'hidden',
      }}
    >
      {children}
    </div>
  );
};

export const MacWindow: React.FC<{
  title: string;
  dark?: boolean;
  width?: number;
  height?: number;
  enterFrame?: number;
  children: React.ReactNode;
}> = ({title, dark = false, width = 900, height = 780, enterFrame = 0, children}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({
    frame: Math.max(0, frame - enterFrame),
    fps,
    config: {mass: 0.7, damping: 14, stiffness: 170},
  });

  return (
    <div
      style={{
        width,
        height,
        borderRadius: 22,
        backgroundColor: dark ? '#11151E' : '#FFFFFF',
        border: dark ? `1.5px solid ${THEME.borderHair}` : '1.5px solid rgba(15,23,42,0.12)',
        boxShadow: dark
          ? '0 28px 80px rgba(0,0,0,0.65)'
          : '0 26px 70px rgba(15,23,42,0.14)',
        overflow: 'hidden',
        transform: `translateY(${interpolate(s, [0, 1], [32, 0])}px) scale(${interpolate(s, [0, 1], [0.95, 1])})`,
        opacity: s,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* macOS Chrome Titlebar */}
      <div
        style={{
          height: 56,
          padding: '0 22px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: dark ? '#181E2B' : '#F8FAFC',
          borderBottom: dark ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(15,23,42,0.08)',
        }}
      >
        <div style={{display: 'flex', gap: 10}}>
          <div style={{width: 14, height: 14, borderRadius: '50%', backgroundColor: '#FF5F56'}} />
          <div style={{width: 14, height: 14, borderRadius: '50%', backgroundColor: '#FFBD2E'}} />
          <div style={{width: 14, height: 14, borderRadius: '50%', backgroundColor: '#27C93F'}} />
        </div>
        <div
          style={{
            fontFamily: FONTS.mono,
            fontSize: 19,
            color: dark ? THEME.inkMuted : '#475569',
            padding: '5px 18px',
            borderRadius: 8,
            backgroundColor: dark ? 'rgba(255,255,255,0.05)' : '#FFFFFF',
            border: dark ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(15,23,42,0.08)',
          }}
        >
          {title}
        </div>
        <div style={{width: 52}} />
      </div>

      {/* Content */}
      <div style={{flex: 1, position: 'relative', overflow: 'hidden'}}>{children}</div>
    </div>
  );
};

export const HighlightSweep: React.FC<{
  children: React.ReactNode;
  startFrame: number;
  durationFrames?: number;
  color?: string;
}> = ({children, startFrame, durationFrames = 12, color = 'rgba(37, 99, 235, 0.22)'}) => {
  const frame = useCurrentFrame();
  const pct = interpolate(frame, [startFrame, startFrame + durationFrames], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  return (
    <span style={{position: 'relative', display: 'inline-block', padding: '0 6px'}}>
      <span
        style={{
          position: 'absolute',
          left: 0,
          top: 2,
          bottom: 2,
          width: `${pct}%`,
          backgroundColor: color,
          borderRadius: 6,
          border: pct > 5 ? `1.5px solid ${THEME.blue}` : 'none',
        }}
      />
      <span style={{position: 'relative', zIndex: 1}}>{children}</span>
    </span>
  );
};
