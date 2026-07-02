'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const STEPS = [
  'Allocating resources...',
  'Pulling image...',
  'Starting container...',
  'Configuring network...',
  'Injecting terminal access...',
  'Environment ready. 🚀',
];

/** Full-screen cinematic provisioning sequence: concentric orbital rings +
 *  status lines fading in one by one. Calls onDone after the last step. */
export default function ProvisioningLoader({ onDone }: { onDone?: () => void }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (step >= STEPS.length) {
      const t = setTimeout(() => onDone?.(), 700);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setStep((s) => s + 1), step === 0 ? 600 : 800);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  return (
    <div className="fixed inset-0 z-50 orbit-bg grid place-items-center">
      <div className="flex flex-col items-center">
        <div className="relative h-48 w-48">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="absolute inset-0 rounded-full border border-orbit/40"
              style={{ margin: i * 22 }}
              animate={{ rotate: 360 }}
              transition={{ duration: 6 - i * 1.5, repeat: Infinity, ease: 'linear' }}
            >
              <div className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-orbit shadow-glow-sm" />
            </motion.div>
          ))}
          <motion.div
            className="absolute inset-0 m-auto h-3 w-3 rounded-full bg-success"
            animate={{ scale: [1, 1.6, 1], opacity: [1, 0.5, 1] }}
            transition={{ duration: 1.4, repeat: Infinity }}
            style={{ top: 0, bottom: 0, left: 0, right: 0 }}
          />
        </div>

        <div className="mt-10 h-44 w-80 space-y-2 font-mono text-sm">
          <AnimatePresence>
            {STEPS.slice(0, step).map((s, i) => (
              <motion.div
                key={s}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className={`flex items-center gap-2 ${i === STEPS.length - 1 ? 'text-success' : 'text-ink/80'}`}
              >
                <span className="text-orbit">›</span>
                {s}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
