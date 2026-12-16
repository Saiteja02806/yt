import * as THREE from 'three';

const clamp = THREE.MathUtils.clamp;
const lerp = THREE.MathUtils.lerp;
const TAU = Math.PI * 2;

function noise(u, v, columns, rows, seed) {
  const x = u * columns, y = v * rows;
  const ix = Math.floor(x), iy = Math.floor(y);
  const blend = (a) => a * a * (3 - 2 * a);
  const fx = blend(x - ix), fy = blend(y - iy);
  const sample = (column, row) => {
    const x = THREE.MathUtils.euclideanModulo(column, columns), y = THREE.MathUtils.euclideanModulo(row, rows);
    const n = Math.imul(x + seed, 374761393) ^ Math.imul(y + 53, 668265263);
    return (Math.imul(n ^ n >>> 13, 1274126177) >>> 0) / 4294967295 - 0.5;
  };
  return lerp(lerp(sample(ix, iy), sample(ix + 1, iy), fx), lerp(sample(ix, iy + 1), sample(ix + 1, iy + 1), fx), fy);
}

function maps(name, sample, size = 256) {
  const color = new Uint8Array(size * size * 4);
  const detail = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const [r, g, b, height, roughness] = sample(x / size, y / size);
      const pixel = (y * size + x) * 4;
      color.set([clamp(r, 0, 255), clamp(g, 0, 255), clamp(b, 0, 255), 255], pixel);
      detail.set([clamp(height, 0, 255), clamp(roughness, 0, 255), 255, 255], pixel);
    }
  }
  const texture = (pixels, suffix) => {
    const map = new THREE.DataTexture(pixels, size, size);
    map.name = `${name} ${suffix}`;
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.magFilter = THREE.LinearFilter;
    map.minFilter = THREE.LinearMipmapLinearFilter;
    map.generateMipmaps = true;
    map.anisotropy = 8;
    map.needsUpdate = true;
    return map;
  };
  const map = texture(color, 'color');
  map.colorSpace = THREE.SRGBColorSpace;
  const surface = texture(detail, 'height and roughness');
  return {map, bumpMap: surface, roughnessMap: surface};
}

export const sandstoneMaps = maps('Chiseled sandstone', (u, v) => {
  const cloud = noise(u, v, 4, 6, 69);
  const inclusion = noise(u, v, 21, 19, 151);
  const speck = noise(u, v, 91, 87, 61);
  const strata = Math.sin(TAU * (v * 3 + noise(u, v, 5, 4, 19) * 0.55 + u));
  const pits = Math.max(0, -speck - 0.24);
  const color = 232 + 33 * cloud + 31 * inclusion + 17 * speck + 3.5 * strata - 19 * pits;
  return [color + 3.7 * cloud, color, color - 9.3 * cloud, 152 + 32 * inclusion + 79 * speck - 116 * pits, 218 + 36 * inclusion];
});

export const paintedTimberMaps = maps('Worn painted hardwood', (u, v) => {
  const warp = noise(u, v, 9, 3, 52) * 0.045;
  const fibers = noise(u + warp, v, 128, 9, 89);
  const growth = noise(u + warp, v, 34, 6, 62);
  const broad = noise(u, v, 11, 4, 19);
  const chip = clamp((growth - 0.18) * 1.7, 0, 0.38) * clamp((broad + 0.11) * 2.6, 0, 1);
  const value = 220 + fibers * 31 + growth * 44 + broad * 17;
  return [value + chip * 82, value + chip * 34, value - chip * 21, 138 + 72 * fibers + 58 * growth - 85 * chip, 208 + chip * 35];
});

export const textileMaps = maps('Woven palace fabric', (u, v) => {
  const warp = Math.sin(u * TAU * 53), weft = Math.sin(v * TAU * 53);
  const yarn = warp * weft;
  const cloud = noise(u, v, 7, 6, 77);
  const value = 233 + cloud * 16 + 9 * yarn + 3 * warp;
  return [value, value, value, 126 + 56 * yarn + 7 * warp, 220 + 12 * yarn];
});

export const brassMaps = maps('Hand-worked brass and patina', (u, v) => {
  const patina = Math.max(0, noise(u, v, 19, 15, 83) * 0.66 + noise(u, v, 7, 9, 37) * 0.84);
  const nick = noise(u, v, 111, 57, 11);
  const value = 237 - 53 * patina + 16 * nick;
  return [value + 7 * patina, value, value - 25 * patina, 151 + 42 * nick - 25 * patina, 162 + 114 * patina];
});
