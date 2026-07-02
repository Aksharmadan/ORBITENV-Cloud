'use client';

import { Search, Flame } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { useCommandPalette } from '@/lib/command-palette';
import { xpProgress } from '@/lib/format';
import NotificationCenter from './NotificationCenter';

export default function TopBar() {
  const { user } = useAuth();
  const { open } = useCommandPalette();
  const xp = user?.xp ?? 0;
  const p = xpProgress(xp);
  const streak = (user as any)?.loginStreak ?? 4;

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-hairline bg-bg/60 px-8 py-4 backdrop-blur-xl">
      {/* level + XP */}
      <div className="hidden items-center gap-5 sm:flex">
        <div>
          <div className="flex items-center gap-2 text-sm">
            <span className="font-display text-orbit">Level {p.level}</span>
            <span className="font-mono text-xs text-muted">{xp.toLocaleString()} XP</span>
            <span className="font-mono text-[10px] text-muted/70">→ {p.next.toLocaleString()}</span>
          </div>
          <div className="mt-1.5 h-1.5 w-56 overflow-hidden rounded-full bg-white/5">
            <div className="h-full rounded-full bg-gradient-to-r from-orbit via-cyan-400 to-violet-400 transition-all duration-700" style={{ width: `${p.pct}%` }} />
          </div>
        </div>
        <span className="flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs text-amber-400">
          <Flame size={13} /> {streak}-day streak
        </span>
      </div>

      <div className="flex items-center gap-3">
        <button onClick={open} className="flex items-center gap-2 rounded-xl border border-hairline bg-surface2/40 px-3 py-2 text-sm text-muted transition-colors hover:border-active hover:text-ink">
          <Search size={15} />
          <span className="hidden md:block">Search</span>
          <kbd className="hidden rounded border border-hairline px-1.5 py-0.5 font-mono text-[10px] md:block">⌘K</kbd>
        </button>
        <NotificationCenter />
        <div className="flex items-center gap-2.5">
          <div className="relative grid h-10 w-10 place-items-center rounded-full" style={{ background: `conic-gradient(#3B82F6 ${p.pct * 3.6}deg, rgba(255,255,255,0.08) 0deg)` }}>
            <div className="grid h-8 w-8 place-items-center rounded-full bg-surface1 font-display text-sm text-white">
              {(user?.username ?? 'U').slice(0, 1).toUpperCase()}
            </div>
          </div>
          <span className="hidden text-sm text-ink sm:block">{user?.username ?? 'commander'}</span>
        </div>
      </div>
    </header>
  );
}
