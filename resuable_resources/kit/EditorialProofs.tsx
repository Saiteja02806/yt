import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {FONTS} from './theme';

/**
 * 100% Full-Bleed Dark Institutional Financial Table (SpaceX 0:10.5 Nasdaq craft!)
 * Zero floating browser window, zero cartoon traffic-light dots.
 */
export const FullBleedCapExTable: React.FC = () => {
  const frame = useCurrentFrame();

  const zoom = interpolate(frame, [0, 78], [1.0, 1.12], {
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const panY = interpolate(frame, [0, 78], [10, -48], {
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const curX = interpolate(frame, [8, 36], [920, 915], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const curY = interpolate(frame, [8, 36], [940, 745], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const rows = [
    {entity: 'Amazon AWS', scope: 'FY 2026 CapEx', spend: '$100.0B', share: 'Annual'},
    {entity: 'Microsoft Azure', scope: 'FY 2026 CapEx', spend: '$80.0B', share: 'Annual'},
    {entity: 'Alphabet / Google', scope: 'FY 2026 CapEx', spend: '$75.0B', share: 'Annual'},
    {entity: 'Meta Platforms', scope: 'FY 2026 CapEx', spend: '$65.0B', share: 'Annual'},
    {entity: 'xAI Colossus (100K GPUs)', scope: 'Single Cluster', spend: '$4.8B', share: '1 Site'},
    {entity: 'IndiaAI Mission', scope: 'National Outlay', spend: '$1.20B', share: 'Multi-Year', highlight: true},
    {entity: 'Oracle Cloud Infra', scope: 'FY 2026 CapEx', spend: '$25.0B', share: 'Annual'},
    {entity: 'CoreWeave Compute', scope: 'GPU Buildout', spend: '$18.5B', share: 'Annual'},
  ];

  return (
    <AbsoluteFill style={{backgroundColor: '#050816', overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          padding: '150px 54px 0',
          transform: `translateY(${panY}px) scale(${zoom})`,
          transformOrigin: '55% 48%',
        }}
      >
        {/* Institutional Ticker Strip */}
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid rgba(255,255,255,0.14)', paddingBottom: 28}}>
          <div>
            <div style={{fontFamily: FONTS.mono, fontSize: 18, color: '#60A5FA', letterSpacing: '0.1em'}}>
              GLOBAL AI INFRASTRUCTURE LEDGER · 2026
            </div>
            <div style={{marginTop: 8, fontSize: 44, fontWeight: 500, color: '#FFFFFF', letterSpacing: '-0.02em'}}>
              Compute Capital Benchmarks
            </div>
          </div>
          <div style={{textAlign: 'right', backgroundColor: '#991B1B', padding: '12px 18px', borderRadius: 4}}>
            <div style={{fontFamily: FONTS.mono, fontSize: 32, fontWeight: 700, color: '#FFFFFF'}}>$1.20B</div>
            <div style={{fontFamily: FONTS.mono, fontSize: 15, color: '#FECACA'}}>INDIA NATIONAL TOTAL</div>
          </div>
        </div>

        {/* Column Header */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '2.2fr 1.2fr 1fr',
            padding: '28px 16px 16px',
            borderBottom: '1px solid rgba(255,255,255,0.22)',
            fontFamily: FONTS.mono,
            fontSize: 19,
            color: '#94A3B8',
          }}
        >
          <span>Entity / Program</span>
          <span>Horizon</span>
          <span style={{textAlign: 'right'}}>Capital Outlay</span>
        </div>

        {/* Dense Authentic Table Rows */}
        {rows.map((r) => (
          <div
            key={r.entity}
            style={{
              display: 'grid',
              gridTemplateColumns: '2.2fr 1.2fr 1fr',
              alignItems: 'center',
              padding: '24px 16px',
              borderBottom: '1px solid rgba(255,255,255,0.09)',
              fontSize: 27,
              color: r.highlight ? '#FFFFFF' : '#CBD5E1',
              fontWeight: r.highlight ? 700 : 400,
              backgroundColor: r.highlight ? 'rgba(37, 99, 235, 0.22)' : 'transparent',
            }}
          >
            <span>{r.entity}</span>
            <span style={{fontSize: 22, color: r.highlight ? '#BFDBFE' : '#64748B'}}>{r.share}</span>
            <span
              style={{
                textAlign: 'right',
                fontFamily: FONTS.mono,
                fontWeight: 700,
                padding: r.highlight ? '4px 10px' : '0',
                backgroundColor: r.highlight ? '#2563EB' : 'transparent',
                color: '#FFFFFF',
                borderRadius: 3,
                justifySelf: 'end',
              }}
            >
              {r.spend}
            </span>
          </div>
        ))}
      </div>

      {/* Subtle circular editorial focus ring around hovered figure (exact SpaceX 0:11 detail!) */}
      <div
        style={{
          position: 'absolute',
          left: curX - 38,
          top: curY - 38,
          width: 76,
          height: 76,
          borderRadius: '50%',
          border: '2px solid rgba(255,255,255,0.65)',
          boxShadow: '0 0 0 1px rgba(0,0,0,0.5)',
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * 100% Full-Bleed Authentic White News Article (EXACT SpaceX CNBC 0:13.8 craft!)
 * - 0px side margins, authentic navy masthead bar, realistic serif multi-paragraph density
 * - SOLID #000000 INVERTED HIGHLIGHT BAR (#FFFFFF text) sweeping cleanly line-by-line!
 * - Zero fake browser traffic lights, zero yellow highlighter, zero bolted-on CSS summary boxes!
 */
export const FullBleedNewsArticle: React.FC = () => {
  const frame = useCurrentFrame();

  const push = interpolate(frame, [0, 78], [1.0, 1.055], {extrapolateRight: 'clamp'});
  const hl1 = interpolate(frame, [10, 32], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const hl2 = interpolate(frame, [30, 52], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const InvertedClause: React.FC<{text: string; pct: number}> = ({text, pct}) => (
    <span style={{position: 'relative', display: 'inline-block', verticalAlign: 'baseline'}}>
      <span style={{color: '#111827'}}>{text}</span>
      <span
        style={{
          position: 'absolute',
          left: -4,
          right: -4,
          top: -2,
          bottom: -2,
          backgroundColor: '#000000',
          color: '#FFFFFF',
          padding: '2px 4px',
          clipPath: `inset(0 ${100 - pct}% 0 0)`,
          WebkitClipPath: `inset(0 ${100 - pct}% 0 0)`,
        }}
      >
        {text}
      </span>
    </span>
  );

  return (
    <AbsoluteFill style={{backgroundColor: '#FFFFFF', overflow: 'hidden'}}>
      <div
        style={{
          width: '100%',
          height: '100%',
          transform: `scale(${push})`,
          transformOrigin: '50% 34%',
        }}
      >
        {/* Edge-to-Edge Editorial Masthead (matches CNBC navy header!) */}
        <div
          style={{
            height: 112,
            backgroundColor: '#001E5A',
            padding: '0 44px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span style={{fontFamily: FONTS.sans, fontSize: 40, fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.04em'}}>
            TECH BRIEF
          </span>
          <div style={{display: 'flex', alignItems: 'center', gap: 28, fontFamily: FONTS.sans, fontSize: 21, fontWeight: 700, color: '#FFFFFF'}}>
            <span>● POLICY DESK</span>
            <span>MARKETS</span>
          </div>
        </div>

        {/* Full-Bleed Authentic Article Body */}
        <div style={{padding: '44px 48px 0'}}>
          <div style={{fontFamily: FONTS.sans, fontSize: 22, fontWeight: 700, color: '#003780', letterSpacing: '0.08em'}}>
            TECHNOLOGY · INFRASTRUCTURE
          </div>

          <div
            style={{
              marginTop: 18,
              fontFamily: FONTS.sans,
              fontSize: 54,
              fontWeight: 800,
              color: '#0A0A0A',
              lineHeight: 1.12,
              letterSpacing: '-0.025em',
            }}
          >
            India approves national IndiaAI Mission to build sovereign compute and models
          </div>

          <div
            style={{
              marginTop: 22,
              fontFamily: FONTS.mono,
              fontSize: 19,
              color: '#64748B',
              lineHeight: 1.5,
              paddingBottom: 24,
              borderBottom: '1px solid #E2E8F0',
            }}
          >
            PUBLISHED · CABINET COMMITTEE ON ECONOMIC AFFAIRS (PIB / MEITY)
            <br />
            UPDATED · SHARED COMPUTE INFRASTRUCTURE EXPANDED PAST 38,000 GPUS
          </div>

          {/* Authentic Multi-Paragraph Serif Journalism Copy */}
          <div
            style={{
              marginTop: 34,
              fontFamily: 'Georgia, "Times New Roman", serif',
              fontSize: 34,
              lineHeight: 1.62,
              color: '#111827',
            }}
          >
            <p style={{margin: '0 0 30px'}}>
              <InvertedClause text="The Union Cabinet approved ₹10,371.92 crore" pct={hl1} />
              <br />
              <InvertedClause text="— roughly $1.2 billion USD —" pct={hl2} />{' '}
              over five years to subsidize GPU compute, foundational models, and national datasets.
            </p>
            <p style={{margin: '0 0 30px', color: '#374151'}}>
              Under the public-private partnership framework, startups and researchers access empanelled cloud GPUs at subsidized hourly rates rather than building state-owned hyperscale campuses upfront.
            </p>
            <p style={{margin: '0 0 30px', color: '#4B5563'}}>
              By comparison, individual U.S. hyperscalers including Microsoft, Alphabet, Meta, and Amazon each committed between $50 billion and $100 billion in annual infrastructure capital expenditure in 2025–2026 alone.
            </p>
            <p style={{margin: 0, color: '#6B7280'}}>
              Industry analysts note that a single 100,000-accelerator frontier training cluster now requires $4 billion to $6 billion in direct silicon, InfiniBand networking, and gigawatt-scale cooling expenditure.
            </p>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
