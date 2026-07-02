'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';

/** Vercel-style type-to-confirm destroy modal. */
export default function DestroyModal({
  open,
  name,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  name: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const [value, setValue] = useState('');
  const match = value.trim() === name;

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[88] grid place-items-center bg-black/60 p-4 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onCancel}>
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-strong w-full max-w-md rounded-2xl p-6"
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="flex items-center gap-2 font-display text-lg text-ink">
                <AlertTriangle size={18} className="text-danger" /> Destroy environment
              </span>
              <button onClick={onCancel} className="text-muted hover:text-ink"><X size={18} /></button>
            </div>
            <p className="text-sm text-muted">
              This permanently destroys the container and its filesystem. This action cannot be undone.
            </p>
            <p className="mt-4 text-sm text-ink">
              Type <span className="font-mono text-danger">{name}</span> to confirm.
            </p>
            <input
              autoFocus
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="mt-2 w-full rounded-xl border border-hairline bg-surface2/60 px-4 py-2.5 font-mono text-sm text-ink outline-none focus:border-danger"
            />
            <div className="mt-5 flex gap-3">
              <button onClick={onCancel} className="flex-1 rounded-xl border border-hairline py-2.5 text-sm text-muted hover:text-ink">Cancel</button>
              <button
                onClick={() => { if (match) { onConfirm(); setValue(''); } }}
                disabled={!match}
                className="flex-1 rounded-xl bg-danger py-2.5 text-sm font-medium text-white transition-opacity disabled:opacity-40"
              >
                Destroy
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
