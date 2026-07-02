'use client';

import { useEffect, useState } from 'react';
import { animate, motion } from 'framer-motion';

/** Animated number counter — counts from `from` to `to` on mount/scroll. */
export default function XPCounter({
  from = 0,
  to,
  duration = 1.4,
  className,
  suffix = '',
}: {
  from?: number;
  to: number;
  duration?: number;
  className?: string;
  suffix?: string;
}) {
  const [val, setVal] = useState(from);
  useEffect(() => {
    const controls = animate(from, to, {
      duration,
      ease: 'easeOut',
      onUpdate: (v) => setVal(Math.round(v)),
    });
    return () => controls.stop();
  }, [from, to, duration]);
  return (
    <motion.span className={className}>
      {val.toLocaleString()}
      {suffix}
    </motion.span>
  );
}
