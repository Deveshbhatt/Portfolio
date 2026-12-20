import { useMemo } from 'react';

const hash = (text) => [...text].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);

/** A small map drawn from the project's name. Stands in until a screenshot is uploaded. */
export function Contours({ seed }) {
  const rings = useMemo(() => {
    let state = hash(seed) || 1;
    const random = () => {
      state = Math.imul(state ^ (state >>> 15), 2246822519) >>> 0;
      state = (state + 0x9e3779b9) >>> 0;
      return ((state ^ (state >>> 13)) >>> 0) / 4294967296;
    };
    const cx = 190 + random() * 180;
    const cy = 90 + random() * 120;
    const waves = [2, 3, 5].map((n) => ({ n, size: (0.5 * random() + 0.2) / n, phase: random() * 6.28 }));
    return Array.from({ length: 15 }, (_, ring) => {
      const radius = 14 + ring * 25;
      const points = Array.from({ length: 72 }, (_unused, i) => {
        const angle = (i / 72) * Math.PI * 2;
        const bend = waves.reduce((sum, w) => sum + Math.sin(angle * w.n + w.phase + ring * 0.11) * w.size, 1);
        return `${(cx + Math.cos(angle) * radius * bend * 1.35).toFixed(1)} ${(cy + Math.sin(angle) * radius * bend).toFixed(1)}`;
      });
      return `M${points.join('L')}Z`;
    });
  }, [seed]);

  return (
    <svg className="contours" viewBox="0 0 560 350" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {rings.map((d, i) => (
        <path key={d} d={d} strokeWidth={i % 4 === 0 ? 2.2 : 1} />
      ))}
    </svg>
  );
}
