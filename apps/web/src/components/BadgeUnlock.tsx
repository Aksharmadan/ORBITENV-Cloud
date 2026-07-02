'use client';

import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import * as Icons from 'lucide-react';

export interface BadgeData {
  name: string;
  description: string;
  icon: string;
}

/** Full-screen flash + badge flies in from top + confetti. */
export default function BadgeUnlock({ badge, onClose }: { badge: BadgeData | null; onClose: () => void }) {
  useEffect(() => {
    if (!badge) return;
    confetti({ particleCount: 140, spread: 80, origin: { y: 0.3 }, colors: ['#3B82F6', '#22D3EE', '#F59E0B'] });
    const t = setTimeout(onClose, 3200);
    return () => clearTimeout(t);
  }, [badge, onClose]);

  const Icon = badge ? ((Icons as any)[badge.icon] ?? Icons.Award) : Icons.Award;

  return (
    <AnimatePresence>
      {badge && (
        <motion.div
          className="fixed inset-0 z-[60] grid place-items-center bg-black/70 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div className="absolute inset-0 bg-orbit/20" initial={{ opacity: 0.8 }} animate={{ opacity: 0 }} transition={{ duration: 0.5 }} />
          <motion.div
            className="relative flex flex-col items-center"
            initial={{ y: -200, opacity: 0, scale: 0.4 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ scale: 0.6, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 16 }}
          >
            <div className="grid h-28 w-28 place-items-center rounded-3xl bg-gradient-to-b from-orbit to-blue-700 shadow-glow">
              <Icon size={52} className="text-white" />
            </div>
            <p className="mt-6 font-display text-sm uppercase tracking-[0.3em] text-orbit">Badge Unlocked</p>
            <h2 className="mt-1 font-display text-3xl text-white">{badge.name}</h2>
            <p className="mt-1 text-sm text-muted">{badge.description}</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
