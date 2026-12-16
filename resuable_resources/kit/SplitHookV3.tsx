import React from 'react';
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import {FONTS} from './theme';

export interface SplitHookV3Props {
  topImageFile: string;
  seamWords: {text: string; startFrame: number; endFrame: number}[];
  avatarImageFile?: string;
  heygenVideoFile?: string;
}

/**
 * v3 Pro-Editor 50/50 Split Hook (EXACT SpaceX 0:00-0:02.0 craft!):
 * - Top 50%: REAL full-bleed documentary photograph with calm slow lens push-in (ZERO coded bars or fake pills!)
 * - Bottom 50%: Full-width edge-to-edge Teja studio frame (ZERO wasted black side borders!)
 * - Center Seam: Bold condensed white impact words punching right on the seam!
 */
export const SplitHookV3: React.FC<SplitHookV3Props> = ({
  topImageFile,
  seamWords,
  avatarImageFile = 'avatar/teja_lookA_dark_mic.jpg',
  heygenVideoFile,
}) => {
  const frame = useCurrentFrame();

  const topScale = interpolate(frame, [0, 75], [1.02, 1.09], {extrapolateRight: 'clamp'});
  const botScale = interpolate(frame, [0, 75], [1.05, 1.11], {extrapolateRight: 'clamp'});
  const activeWord = seamWords.find((w) => frame >= w.startFrame && frame < w.endFrame);

  return (
    <AbsoluteFill style={{backgroundColor: '#000000', overflow: 'hidden'}}>
      {/* Top 50%: Full-Bleed Real Documentary Photograph */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 960,
          overflow: 'hidden',
          backgroundColor: '#050505',
        }}
      >
        <div style={{width: '100%', height: '100%', transform: `scale(${topScale})`, transformOrigin: '50% 50%'}}>
          <Img
            src={staticFile(topImageFile)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              filter: 'contrast(1.12) saturate(0.86) brightness(0.9)',
            }}
          />
        </div>
        {/* Clean dark bottom scrim behind seam words */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: 220,
            background: 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.86) 100%)',
          }}
        />
      </div>

      {/* Bottom 50%: Edge-to-Edge Full-Width Teja Studio Frame */}
      <div
        style={{
          position: 'absolute',
          top: 960,
          left: 0,
          right: 0,
          bottom: 0,
          overflow: 'hidden',
          backgroundColor: '#0A0D12',
        }}
      >
        <div style={{width: '100%', height: '100%', transform: `scale(${botScale})`, transformOrigin: '50% 28%'}}>
          {heygenVideoFile ? (
            <OffthreadVideo
              src={staticFile(heygenVideoFile)}
              muted
              style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 18%'}}
            />
          ) : (
            <Img
              src={staticFile(avatarImageFile)}
              style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 18%'}}
            />
          )}
        </div>
      </div>

      {/* Bold Condensed Seam Impact Word (EXACT SpaceX "ELON MUSK / SPACEX / SHARES TO" positioning!) */}
      {activeWord && (
        <div
          style={{
            position: 'absolute',
            top: 862,
            left: 40,
            right: 40,
            textAlign: 'center',
            fontFamily: FONTS.sans,
            fontSize: 76,
            fontWeight: 800,
            letterSpacing: '-0.03em',
            color: '#FFFFFF',
            textTransform: 'uppercase',
            lineHeight: 1.0,
            textShadow: '0 4px 26px rgba(0,0,0,0.95)',
            zIndex: 30,
          }}
        >
          {activeWord.text}
        </div>
      )}
    </AbsoluteFill>
  );
};
