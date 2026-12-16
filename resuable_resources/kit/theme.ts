import {staticFile} from 'remotion';

// Inject local offline brand-fonts.css synchronously (zero delayRender timeouts across worker tabs!).
if (typeof document !== 'undefined' && !document.getElementById('teja-brand-fonts')) {
  const link = document.createElement('link');
  link.id = 'teja-brand-fonts';
  link.rel = 'stylesheet';
  link.href = staticFile('fonts/brand-fonts.css');
  document.head.appendChild(link);
}

export const FONTS = {
  sans: '"Inter", system-ui, -apple-system, sans-serif',
  serifItalic: '"Instrument Serif", Georgia, serif',
  mono: '"JetBrains Mono", Consolas, monospace',
};

export const THEME = {
  bgBlack: '#000000',
  bgCard: '#0B0F18',
  bgCardActive: '#0F172A',
  inkWhite: '#FFFFFF',
  inkSoft: '#E2E8F0',
  inkMuted: '#8B95A8',
  inkDim: '#475569',
  borderHair: 'rgba(255, 255, 255, 0.14)',
  borderActive: 'rgba(59, 130, 246, 0.72)',

  blue: '#2563EB',
  blueBright: '#60A5FA',
  blueSoft: 'rgba(37, 99, 235, 0.18)',
  red: '#EF4444',
  green: '#10B981',

  safe: {
    width: 1080,
    height: 1920,
    top: 145,
    bottomChrome: 1620,
    rightChrome: 920,
    captionSplitY: 968,
    captionFullY: 1450,
  },
};
