import { BufferAttribute, PlaneGeometry } from 'three';
import { SimplexNoise } from 'three/addons/math/SimplexNoise.js';

// A fixed seed keeps the same mountains on every visit.
function seededRandom(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const random = seededRandom(29);
const noise = new SimplexNoise({ random });

const smoothstep = (a, b, v) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// The snow peaks that close the valley.
const PEAKS = [
  { x: -14, z: -330, height: 118, radius: 105 },
  { x: 30, z: -345, height: 92, radius: 85 },
  { x: -105, z: -318, height: 78, radius: 95 },
  { x: 112, z: -322, height: 88, radius: 95 },
];

/** The centre line of the valley, which the road and the camera follow. */
export const pathX = (z) => Math.sin(z * 0.021) * 15 + Math.sin(z * 0.047 + 1) * 5;

function ridges(x, z) {
  let sum = 0;
  let amplitude = 0.55;
  let frequency = 0.0105;
  for (let i = 0; i < 5; i += 1) {
    const ridge = 1 - Math.abs(noise.noise(x * frequency, z * frequency));
    sum += ridge * ridge * amplitude;
    amplitude *= 0.41;
    frequency *= 2.07;
  }
  return sum;
}

export function heightAt(x, z) {
  const fromPath = Math.abs(x - pathX(z));
  const slope = smoothstep(7, 85, fromPath);
  const ridge = ridges(x, z);
  let height = noise.noise(x * 0.045, z * 0.045) * 1.4 + slope * (4 + ridge * 54);
  for (const peak of PEAKS) {
    const near = Math.max(0, 1 - Math.hypot(x - peak.x, z - peak.z) / peak.radius);
    height += peak.height * near ** 1.45 * (0.62 + ridge * 0.42);
  }
  return height;
}

const nextFrame = () => new Promise((resolve) => setTimeout(resolve));

/** Builds the land in slices, so the page stays responsive while it happens. */
export async function buildTerrain(columns, rows) {
  const geometry = new PlaneGeometry(440, 440, columns, rows);
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, 0, -175);
  const position = geometry.getAttribute('position');
  const slice = Math.ceil(position.count / 12);
  for (let i = 0; i < position.count; i += 1) {
    position.setY(i, heightAt(position.getX(i), position.getZ(i)));
    if (i % slice === slice - 1) await nextFrame();
  }
  geometry.computeVertexNormals();
  geometry.deleteAttribute('uv');
  return geometry;
}

export const floats = (list, size) => new BufferAttribute(new Float32Array(list), size);
