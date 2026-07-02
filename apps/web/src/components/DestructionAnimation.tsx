'use client';

import { AnimatePresence, motion } from 'framer-motion';

/** Red wipe + particle implosion when an environment is killed. */
export default function DestructionAnimation({ active, name }: { active: boolean; name?: string }) {
  const particles = Array.from({ length: 28 });
  return (
    <AnimatePresence>
      {active && (
        <motion.div className="fixed inset-0 z-[70] grid place-items-center overflow-hidden" initial={{ opacity: 1 }} exit={{ opacity: 0 }}>
          {/* red wipe from the left */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-danger via-red-700 to-transparent"
            initial={{ x: '-100%' }}
            animate={{ x: '0%' }}
            transition={{ duration: 0.5, ease: 'easeIn' }}
          />
          <motion.div className="absolute inset-0 bg-black" initial={{ opacity: 0 }} animate={{ opacity: 0.7 }} transition={{ delay: 0.4 }} />

          {/* imploding particles */}
          {particles.map((_, i) => {
            const angle = (i / particles.length) * Math.PI * 2;
            const R = 260;
            return (
              <motion.span
                key={i}
                className="absolute h-1.5 w-1.5 rounded-full bg-danger"
                initial={{ x: Math.cos(angle) * R, y: Math.sin(angle) * R, opacity: 1 }}
                animate={{ x: 0, y: 0, opacity: 0 }}
                transition={{ duration: 0.7, delay: 0.3, ease: 'easeIn' }}
              />
            );
          })}

          <motion.div
            className="relative text-center"
            initial={{ scale: 1, opacity: 0 }}
            animate={{ opacity: [0, 1, 1, 0], scale: [1, 1, 0.4] }}
            transition={{ duration: 1.4, times: [0, 0.3, 0.7, 1] }}
          >
            <p className="font-display text-2xl text-danger">Environment destroyed</p>
            {name && <p className="mt-1 font-mono text-sm text-red-300">{name}</p>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
