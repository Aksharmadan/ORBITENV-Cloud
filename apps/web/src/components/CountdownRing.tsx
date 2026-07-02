'use client';

import { useEffect, useState } from 'react';
import { fmtTime, ttlColor } from '@/lib/format';

/**
 * SVG circular countdown for an environment's TTL.
 * Colour shifts blue → amber (<10m) → red (<5m), arc drains smoothly per second.
 */
export default function CountdownRing({
  seconds,
  total,
  size = 132,
  stroke = 9,
  onExpire,
}: {
  seconds: number;
  total: number;
  size?: number;
  stroke?: number;
  onExpire?: () => void;
}) {
  const [remaining, setRemaining] = useState(seconds);

  useEffect(() => setRemaining(seconds), [seconds]);

  useEffect(() => {
    if (remaining <= 0) {
      onExpire?.();
      return;
    }
    const t = setInterval(() => setRemaining((r) => Math.max(0, r - 1)), 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining]);

  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const pct = total > 0 ? remaining / total : 0;
  const color = ttlColor(remaining);

  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - pct)}
          style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.6s ease', filter: `drop-shadow(0 0 6px ${color})` }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="font-mono text-2xl tabular-nums" style={{ color }}>
          {fmtTime(remaining)}
        </span>
        <span className="text-[10px] uppercase tracking-widest text-muted">remaining</span>
      </div>
    </div>
  );
}
