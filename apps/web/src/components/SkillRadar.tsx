'use client';

import { motion } from 'framer-motion';

interface Axis { axis: string; value: number }

/** Animated SVG radar: polygon grows from center on mount. 0–100 per axis. */
export default function SkillRadar({ data, size = 280 }: { data: Axis[]; size?: number }) {
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 38;
  const n = data.length;
  const angle = (i: number) => (Math.PI * 2 * i) / n - Math.PI / 2;
  const point = (i: number, val: number) => {
    const rad = (val / 100) * r;
    return [cx + Math.cos(angle(i)) * rad, cy + Math.sin(angle(i)) * rad];
  };
  const poly = data.map((d, i) => point(i, d.value).join(',')).join(' ');
  const rings = [0.25, 0.5, 0.75, 1];

  return (
    <svg width={size} height={size} className="overflow-visible">
      {rings.map((ring) => (
        <polygon
          key={ring}
          points={data.map((_, i) => point(i, ring * 100).join(',')).join(' ')}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeDasharray="2 4"
        />
      ))}
      {data.map((_, i) => {
        const [x, y] = point(i, 100);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="rgba(255,255,255,0.06)" />;
      })}

      <motion.polygon
        points={poly}
        fill="rgba(59,130,246,0.18)"
        stroke="#3B82F6"
        strokeWidth={2}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformOrigin: `${cx}px ${cy}px` }}
      />
      {data.map((d, i) => {
        const [x, y] = point(i, d.value);
        return <circle key={i} cx={x} cy={y} r={3} fill="#22D3EE" />;
      })}
      {data.map((d, i) => {
        const [x, y] = point(i, 122);
        return (
          <text key={d.axis} x={x} y={y} textAnchor="middle" dominantBaseline="middle" className="fill-[#94A3B8] font-mono text-[10px]">
            {d.axis}
          </text>
        );
      })}
    </svg>
  );
}
