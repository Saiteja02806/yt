import React from 'react';
import {useCurrentFrame} from 'remotion';
import {FONTS} from './theme';

export interface CaptionChunk {
  text: string;
  startFrame: number;
  endFrame: number;
  overLightOrPhoto?: boolean;
}

/**
 * Restrained Pro-Editor Captions (Measured directly from SpaceX & Claude at 1080p):
 * - Compact 40px Inter Bold (-0.03em tracking), pure #FFFFFF
 * - Zero giant 70px billboards, zero neon blue glows!
 * - Subtle translucent charcoal pill ONLY over white articles / bright B-roll!
 */
export const EditorialCaptions: React.FC<{
  chunks: CaptionChunk[];
  y?: number;
}> = ({chunks, y = 1405}) => {
  const frame = useCurrentFrame();
  const active = chunks.find((c) => frame >= c.startFrame && frame < c.endFrame);
  if (!active) return null;

  const useBacking = Boolean(active.overLightOrPhoto);

  return (
    <div
      style={{
        position: 'absolute',
        top: y,
        left: 90,
        right: 90,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 80,
      }}
    >
      <div
        style={{
          fontFamily: FONTS.sans,
          fontSize: 40,
          fontWeight: 700,
          letterSpacing: '-0.03em',
          color: '#FFFFFF',
          lineHeight: 1.18,
          textAlign: 'center',
          maxWidth: 780,
          padding: useBacking ? '6px 18px' : '2px 8px',
          borderRadius: useBacking ? 8 : 0,
          backgroundColor: useBacking ? 'rgba(0, 0, 0, 0.72)' : 'transparent',
          textShadow: useBacking ? 'none' : '0 2px 12px rgba(0, 0, 0, 0.92)',
        }}
      >
        {active.text}
      </div>
    </div>
  );
};
