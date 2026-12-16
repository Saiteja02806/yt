import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONTS, THEME} from './theme';

export interface CaptionChunk {
  text: string;
  startFrame: number;
  endFrame: number;
  emphasis?: string;
  pillStyle?: boolean; // Optional crisp high-contrast dark pill when over light/proof cards!
}

/**
 * v2 Active Word-by-Word Kinetic Captions:
 * - Highlights the currently active word progressively across the chunk's span
 * - Emphasizes power words in glowing Instrument Serif Italic Teja Blue
 * - Auto-adds crisp dark pill backing when rendered over bright editorial proof flashes!
 */
export const KineticCaptions: React.FC<{
  chunks: CaptionChunk[];
  y?: number;
  forceDarkPill?: boolean;
}> = ({chunks, y = THEME.safe.captionFullY, forceDarkPill = false}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const active = chunks.find((c) => frame >= c.startFrame && frame < c.endFrame);
  if (!active) return null;

  const local = frame - active.startFrame;
  const span = Math.max(1, active.endFrame - active.startFrame);
  const pop = spring({
    frame: local,
    fps,
    config: {mass: 0.4, damping: 14, stiffness: 280},
  });

  const words = active.text.split(' ');
  const activeWordIdx = Math.min(
    words.length - 1,
    Math.floor((local / span) * words.length),
  );
  const empLower = active.emphasis?.toLowerCase();
  const usePill = forceDarkPill || active.pillStyle;

  return (
    <div
      style={{
        position: 'absolute',
        top: y,
        left: 72,
        right: 72,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 60,
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'baseline',
          gap: '0 14px',
          maxWidth: 860,
          textAlign: 'center',
          padding: usePill ? '14px 30px' : '6px 14px',
          borderRadius: usePill ? 18 : 0,
          backgroundColor: usePill ? 'rgba(5, 7, 12, 0.90)' : 'transparent',
          border: usePill ? '1.5px solid rgba(255,255,255,0.14)' : 'none',
          boxShadow: usePill ? '0 16px 40px rgba(0,0,0,0.55)' : 'none',
          transform: `scale(${0.95 + pop * 0.05})`,
          textShadow: usePill ? 'none' : '0 6px 26px rgba(0, 0, 0, 0.95), 0 2px 6px rgba(0, 0, 0, 0.9)',
        }}
      >
        {words.map((w, i) => {
          const clean = w.replace(/[^a-zA-Z0-9$-]/g, '').toLowerCase();
          const isEmp = Boolean(
            empLower && (clean === empLower || (empLower.includes(clean) && clean.length > 2)),
          );
          const isSpoken = i <= activeWordIdx;
          const isCurrent = i === activeWordIdx;

          return (
            <span
              key={i}
              style={{
                fontFamily: isEmp ? FONTS.serifItalic : FONTS.sans,
                fontStyle: isEmp ? 'italic' : 'normal',
                fontWeight: isEmp ? 400 : 800,
                fontSize: isEmp ? 70 : 58,
                color: isEmp ? THEME.blueBright : THEME.inkWhite,
                opacity: isSpoken ? 1 : 0.78,
                transform: isCurrent ? 'scale(1.06)' : 'scale(1.0)',
                display: 'inline-block',
                letterSpacing: isEmp ? '0em' : '-0.025em',
                lineHeight: 1.1,
                filter: isEmp ? 'drop-shadow(0 0 18px rgba(96,165,250,0.45))' : 'none',
              }}
            >
              {w}
            </span>
          );
        })}
      </div>
    </div>
  );
};
