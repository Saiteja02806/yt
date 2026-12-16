import * as THREE from 'three';

// The local +Z side is the palm. The wrist starts at the limb's existing endpoint.
export function makeSootPalmGeometry(radius, side) {
  const shape = new THREE.Shape();
  const x = (value) => -side * radius * value;
  const y = (value) => radius * value;
  const line = (a, b) => shape.lineTo(x(a), y(b));
  const curve = (a, b, c, d) => shape.quadraticCurveTo(x(a), y(b), x(c), y(d));

  shape.moveTo(x(-0.64), y(-0.56));
  curve(-1.05, -0.25, -1.10, 0.67);
  line(-1.21, 2.05);
  curve(-1.24, 2.42, -1.02, 2.42);
  curve(-0.83, 2.42, -0.78, 2.13);
  line(-0.68, 1.68);
  line(-0.66, 2.70);
  curve(-0.67, 3.03, -0.42, 3.03);
  curve(-0.19, 3.03, -0.18, 2.72);
  line(-0.15, 1.99);
  line(-0.09, 2.95);
  curve(-0.08, 3.30, 0.18, 3.30);
  curve(0.42, 3.30, 0.43, 2.96);
  line(0.45, 1.99);
  line(0.58, 2.65);
  curve(0.64, 2.99, 0.87, 2.93);
  curve(1.08, 2.88, 1.04, 2.60);
  line(0.96, 1.16);
  curve(1.35, 1.62, 1.56, 1.38);
  curve(1.73, 1.17, 1.38, 0.78);
  curve(1.04, 0.38, 0.94, 0.02);
  curve(0.85, -0.43, 0.59, -0.56);
  shape.closePath();

  const depth = radius * 0.62;
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    steps: 1,
    curveSegments: 8,
    bevelEnabled: true,
    bevelThickness: radius * 0.20,
    bevelSize: radius * 0.094,
    bevelSegments: 3,
  });
  geometry.translate(0, 0, -depth * 0.5);
  geometry.computeBoundingBox();
  return geometry;
}

const paintCache = new Map();

export function paintSootPalm(side, stained) {
  const key = `${side}:${stained}`;
  if (paintCache.has(key)) return paintCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const context = canvas.getContext('2d');
  if (side === 1) {
    context.translate(256, 0);
    context.scale(-1, 1);
  }

  if (stained) {
    const soot = context.createRadialGradient(124, 151, 32, 124, 151, 124);
    soot.addColorStop(0, '#201a19');
    soot.addColorStop(0.57, 'rgba(34, 28, 27, 0.98)');
    soot.addColorStop(1, 'rgba(41, 34, 30, 0.0)');
    context.save();
    context.translate(124, 151);
    context.rotate(-0.18);
    context.scale(0.83, 1.17);
    context.translate(-124, -151);
    context.fillStyle = soot;
    context.fillRect(-38, -38, 332, 332);
    context.restore();

    let seed = 23;
    const random = () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let index = 0; index < 780; index++) {
      const angle = random() * Math.PI * 2;
      const distance = Math.sqrt(random());
      const x = 124 + Math.cos(angle) * distance * 119;
      const y = 151 + Math.sin(angle) * distance * 119;
      context.fillStyle = index % 4 === 0 ? 'rgba(119, 101, 90, 0.20)' : 'rgba(24, 20, 18, 0.41)';
      const fleck = 0.8 + random() * 2.3;
      context.fillRect(x, y, fleck, fleck);
    }
  }

  context.lineWidth = 2.5;
  context.lineCap = 'round';
  context.strokeStyle = stained ? 'rgba(158, 126, 106, 0.32)' : 'rgba(100, 44, 25, 0.48)';
  context.beginPath();
  context.moveTo(85, 124);
  context.quadraticCurveTo(142, 114, 167, 171);
  context.quadraticCurveTo(177, 186, 173, 212);
  context.moveTo(91, 157);
  context.quadraticCurveTo(126, 143, 151, 156);
  context.moveTo(114, 184);
  context.quadraticCurveTo(127, 172, 144, 176);
  context.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  paintCache.set(key, texture);
  return texture;
}
