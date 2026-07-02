'use client';

import { AnimatePresence, motion } from 'framer-motion';

/** Floating "+N XP" that rises and fades from a screen point. Render with a key to retrigger. */
export default function XPFlash({ amount, at }: { amount: number | null; at?: { x: number; y: number } }) {
  return (
    <AnimatePresence>
      {amount != null && (
        <motion.div
          key={amount + '-' + (at?.x ?? 0)}
          initial={{ opacity: 0, y: 0, scale: 0.8 }}
          animate={{ opacity: 1, y: -60, scale: 1 }}
          exit={{ opacity: 0, y: -90 }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          className="pointer-events-none fixed z-[95] font-display text-2xl font-bold"
          style={{ left: at?.x ?? '50%', top: at?.y ?? '40%', color: '#EAB308', textShadow: '0 0 18px rgba(234,179,8,0.6)' }}
        >
          +{amount.toLocaleString()} XP
        </motion.div>
      )}
    </AnimatePresence>
  );
}
