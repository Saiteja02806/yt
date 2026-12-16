import * as THREE from 'three';

const cache = new Map<string, THREE.CanvasTexture>();

function finishTexture(key: string, draw: (ctx: CanvasRenderingContext2D) => void) {
  const existing = cache.get(key);
  if (existing) return existing;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  draw(canvas.getContext('2d')!);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  cache.set(key, texture);
  return texture;
}

export function boardFelt() {
  return finishTexture('felt', ctx => {
    const tone = ctx.createRadialGradient(164, 116, 20, 228, 245, 392);
    tone.addColorStop(0, '#51654A');
    tone.addColorStop(0.58, '#465A43');
    tone.addColorStop(1, '#334539');
    ctx.fillStyle = tone;
    ctx.fillRect(0, 0, 512, 512);
    let seed = 1079;
    for (let i = 0; i < 17000; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const x = (seed >>> 11) % 512;
      const y = (seed >>> 20) % 512;
      ctx.fillStyle = i % 2 === 0 ? '#BDCAA115' : '#152F2425';
      ctx.fillRect(x, y, 1 + i % 3, 1);
    }
  });
}

export function stampedMetal(heads: boolean) {
  return finishTexture(heads ? 'heads' : 'tails', ctx => {
    const center = 256;
    const alloy = ctx.createRadialGradient(168, 116, 5, center, center, 360);
    alloy.addColorStop(0, heads ? '#F7CA5B' : '#C18A48');
    alloy.addColorStop(0.57, heads ? '#E6AD43' : '#AA7137');
    alloy.addColorStop(1, heads ? '#BF7E2C' : '#805029');
    ctx.fillStyle = alloy;
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 48; i++) {
      const angle = i * Math.PI / 24;
      const x = Math.cos(angle);
      const y = Math.sin(angle);
      ctx.beginPath();
      ctx.moveTo(center + x * 205, center + y * 205);
      ctx.lineTo(center + x * (i % 4 === 0 ? 226 : 217), center + y * (i % 4 === 0 ? 226 : 217));
      ctx.strokeStyle = i % 4 === 0 ? '#75451B95' : '#FFF0A780';
      ctx.lineWidth = i % 4 === 0 ? 4 : 2;
      ctx.stroke();
    }
    for (const [radius, color] of [[196, '#754D2B64'], [233, '#FFEA9D8C']] as const) {
      ctx.beginPath();
      ctx.arc(center, center, radius, 0, 2 * Math.PI);
      ctx.lineWidth = 3;
      ctx.strokeStyle = color;
      ctx.stroke();
    }
    ctx.fillStyle = heads ? '#925B24' : '#603F26';
    ctx.font = 'bold 24px Georgia';
    ctx.textAlign = 'center';
    ctx.fillText(heads ? 'HEADS' : 'TAILS', center, 151);
    ctx.fillText('•  01  •', center, 379);
  });
}
