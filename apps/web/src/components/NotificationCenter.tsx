'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, Timer, Award, Trophy, Megaphone, Check } from 'lucide-react';
import { NOTIFICATIONS, type NotificationItem } from '@/lib/orbit-data';

const ICON: Record<string, any> = {
  env_expiring: Timer,
  badge_earned: Award,
  leaderboard: Trophy,
  system: Megaphone,
};
const COLOR: Record<string, string> = {
  env_expiring: '#F59E0B',
  badge_earned: '#8B5CF6',
  leaderboard: '#22D3EE',
  system: '#3B82F6',
};

export default function NotificationCenter() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>(NOTIFICATIONS);
  const unread = items.filter((i) => !i.read).length;

  return (
    <div className="relative">
      <button onClick={() => setOpen((o) => !o)} className="relative text-muted transition-colors hover:text-ink" aria-label="Notifications">
        <Bell size={19} />
        {unread > 0 && (
          <span className="absolute -right-1.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-orbit px-1 text-[10px] font-bold text-white">
            {unread}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 320, damping: 26 }}
              className="glass-strong absolute right-0 top-9 z-50 w-80 overflow-hidden rounded-2xl"
            >
              <div className="flex items-center justify-between border-b border-hairline px-4 py-3">
                <span className="font-display text-sm text-ink">Notifications</span>
                <button onClick={() => setItems((x) => x.map((i) => ({ ...i, read: true })))} className="flex items-center gap-1 text-xs text-muted hover:text-ink">
                  <Check size={12} /> Mark all read
                </button>
              </div>
              <div className="max-h-96 overflow-y-auto">
                {items.map((n) => {
                  const Icon = ICON[n.type] ?? Megaphone;
                  return (
                    <button
                      key={n.id}
                      onClick={() => setItems((x) => x.map((i) => (i.id === n.id ? { ...i, read: true } : i)))}
                      className={`flex w-full items-start gap-3 border-b border-hairline px-4 py-3 text-left transition-colors hover:bg-white/5 ${n.read ? 'opacity-60' : ''}`}
                    >
                      <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg" style={{ background: `${COLOR[n.type]}1a`, color: COLOR[n.type] }}>
                        <Icon size={15} />
                      </span>
                      <div className="flex-1">
                        <p className="text-sm text-ink">{n.title}</p>
                        <p className="text-xs text-muted">{n.body}</p>
                      </div>
                      <span className="shrink-0 font-mono text-[10px] text-ghost">{n.time}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
