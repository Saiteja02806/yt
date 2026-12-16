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

export interface DocumentaryPlateProps {
  imageFile: string;
  durationInFrames: number;
  scaleFrom?: number;
  scaleTo?: number;
  panXFrom?: number;
  panXTo?: number;
  panYFrom?: number;
  panYTo?: number;
  brightness?: number;
  /** Optional negative-space editorial typography (SpaceX 0:02 style — zero chunky boxes!) */
  editorialSub?: string;
  editorialBold?: string;
  editorialAlign?: 'left' | 'bottomLeft';
  /** Optional minimal top-left documentary chapter stamp (e.g. "01 / GPU WAITLIST") */
  chapterLabel?: string;
}

/**
 * Full-bleed Documentary Cinema Plate:
 * Cohesive documentary color grade + smooth Ken Burns camera drift + vignette + crisp minimal typography.
 */
export const DocumentaryPlate: React.FC<DocumentaryPlateProps> = ({
  imageFile,
  durationInFrames,
  scaleFrom = 1.02,
  scaleTo = 1.09,
  panXFrom = 0,
  panXTo = -14,
  panYFrom = 0,
  panYTo = -8,
  brightness = 0.86,
  editorialSub,
  editorialBold,
  editorialAlign = 'left',
  chapterLabel,
}) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [0, durationInFrames], [0, 1], {extrapolateRight: 'clamp'});
  const sc = interpolate(t, [0, 1], [scaleFrom, scaleTo]);
  const px = interpolate(t, [0, 1], [panXFrom, panXTo]);
  const py = interpolate(t, [0, 1], [panYFrom, panYTo]);

  const textIn = interpolate(frame, [2, 12], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const boldIn = interpolate(frame, [9, 18], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  return (
    <AbsoluteFill style={{backgroundColor: '#000000', overflow: 'hidden'}}>
      {/* Cohesive graded cinema photograph */}
      <div
        style={{
          position: 'absolute',
          inset: -24,
          transform: `translate(${px}px, ${py}px) scale(${sc})`,
          transformOrigin: '50% 45%',
        }}
      >
        <Img
          src={staticFile(imageFile)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            filter: `contrast(1.12) saturate(0.82) brightness(${brightness})`,
          }}
        />
      </div>

      {/* Subtle cinema shadow gradient & vignette (editorial legibility without harsh boxes) */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0.12) 32%, rgba(0,0,0,0.22) 66%, rgba(0,0,0,0.72) 100%)',
        }}
      />

      {/* Minimal restrained chapter index (e.g., "01  NVIDIA GPU WAITLIST") */}
      {chapterLabel && (
        <div
          style={{
            position: 'absolute',
            top: 190,
            left: 72,
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            opacity: textIn,
            transform: `translateY(${interpolate(textIn, [0, 1], [10, 0])}px)`,
          }}
        >
          <div style={{width: 28, height: 1.5, backgroundColor: 'rgba(255,255,255,0.75)'}} />
          <span
            style={{
              fontFamily: FONTS.mono,
              fontSize: 21,
              fontWeight: 500,
              letterSpacing: '0.16em',
              color: '#FFFFFF',
              textShadow: '0 2px 12px rgba(0,0,0,0.85)',
            }}
          >
            {chapterLabel}
          </span>
        </div>
      )}

      {/* Negative-space mixed editorial typography (SpaceX 0:02.0 style!) */}
      {(editorialSub || editorialBold) && (
        <div
          style={{
            position: 'absolute',
            left: 74,
            right: 160,
            top: editorialAlign === 'left' ? 760 : 1060,
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
            textShadow: '0 4px 24px rgba(0,0,0,0.85)',
          }}
        >
          {editorialSub && (
            <div
              style={{
                fontFamily: FONTS.serifItalic,
                fontStyle: 'italic',
                fontSize: 52,
                fontWeight: 400,
                color: 'rgba(255,255,255,0.92)',
                lineHeight: 1.08,
                opacity: textIn,
                transform: `translateY(${interpolate(textIn, [0, 1], [12, 0])}px)`,
              }}
            >
              {editorialSub}
            </div>
          )}
          {editorialBold && (
            <div
              style={{
                fontFamily: FONTS.sans,
                fontSize: 82,
                fontWeight: 800,
                color: '#FFFFFF',
                letterSpacing: '-0.03em',
                lineHeight: 0.96,
                opacity: boldIn,
                transform: `translateY(${interpolate(boldIn, [0, 1], [14, 0])}px)`,
              }}
            >
              {editorialBold}
            </div>
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};
