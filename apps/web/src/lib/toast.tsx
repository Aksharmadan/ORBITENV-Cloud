'use client';

import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertTriangle, Info, X, Rocket } from 'lucide-react';

type ToastKind = 'success' | 'error' | 'info' | 'launch';
interface Toast {
  id: string;
  kind: ToastKind;
  title: string;
  body?: string;
}

interface ToastCtx {
  push: (t: Omit<Toast, 'id'>) => void;
  success: (title: string, body?: string) => void;
  error: (title: string, body?: string) => void;
  info: (title: string, body?: string) => void;
  launch: (title: string, body?: string) => void;
}

const Ctx = createContext<ToastCtx>(null as never);
export const useToast = () => useContext(Ctx);

const ICONS: Record<ToastKind, ReactNode> = {
  success: <CheckCircle2 size={18} className="text-success" />,
  error: <AlertTriangle size={18} className="text-danger" />,
  info: <Info size={18} className="text-orbit" />,
  launch: <Rocket size={18} className="text-orbit" />,
};
const EDGE: Record<ToastKind, string> = {
  success: '#22D3EE',
  error: '#EF4444',
  info: '#3B82F6',
  launch: '#8B5CF6',
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const remove = useCallback((id: string) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const push = useCallback(
    (t: Omit<Toast, 'id'>) => {
      const id = Math.random().toString(36).slice(2);
      setToasts((prev) => [...prev, { ...t, id }]);
      setTimeout(() => remove(id), 4200);
    },
    [remove]
  );

  const api: ToastCtx = {
    push,
    success: (title, body) => push({ kind: 'success', title, body }),
    error: (title, body) => push({ kind: 'error', title, body }),
    info: (title, body) => push({ kind: 'info', title, body }),
    launch: (title, body) => push({ kind: 'launch', title, body }),
  };

  return (
    <Ctx.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed bottom-6 right-6 z-[80] flex w-[360px] max-w-[calc(100vw-2rem)] flex-col gap-3">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, x: 60, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 60, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 280, damping: 24 }}
              className="glass-strong pointer-events-auto relative flex items-start gap-3 overflow-hidden rounded-2xl p-4"
            >
              <span className="absolute left-0 top-0 h-full w-1" style={{ background: EDGE[t.kind] }} />
              <div className="mt-0.5">{ICONS[t.kind]}</div>
              <div className="flex-1">
                <p className="text-sm font-medium text-ink">{t.title}</p>
                {t.body && <p className="mt-0.5 text-xs text-muted">{t.body}</p>}
              </div>
              <button onClick={() => remove(t.id)} className="text-muted transition-colors hover:text-ink">
                <X size={15} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}
