'use client';

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  LayoutDashboard,
  Boxes,
  FlaskConical,
  Archive,
  Trophy,
  Settings,
  Plus,
  LogOut,
  CornerDownLeft,
  Command,
} from 'lucide-react';

interface Cmd {
  id: string;
  label: string;
  hint?: string;
  icon: ReactNode;
  run: () => void;
  keywords?: string;
}

const OpenCtx = createContext<{ open: () => void }>({ open: () => {} });
export const useCommandPalette = () => useContext(OpenCtx);

export function CommandPaletteProvider({ children, onLogout }: { children: ReactNode; onLogout?: () => void }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);

  const commands: Cmd[] = useMemo(() => {
    const go = (href: string) => () => {
      router.push(href);
      setOpen(false);
    };
    return [
      { id: 'new', label: 'New Environment', hint: 'Provision', icon: <Plus size={16} />, run: go('/environments/new'), keywords: 'create launch docker k8s' },
      { id: 'dash', label: 'Go to Dashboard', icon: <LayoutDashboard size={16} />, run: go('/dashboard') },
      { id: 'envs', label: 'Environments', icon: <Boxes size={16} />, run: go('/environments/new') },
      { id: 'chal', label: 'Challenges', icon: <FlaskConical size={16} />, run: go('/challenges'), keywords: 'labs xp' },
      { id: 'vault', label: 'Template Vault', icon: <Archive size={16} />, run: go('/vault') },
      { id: 'board', label: 'Leaderboard', icon: <Trophy size={16} />, run: go('/leaderboard'), keywords: 'rank xp' },
      { id: 'settings', label: 'Settings', icon: <Settings size={16} />, run: go('/settings') },
      { id: 'logout', label: 'Sign out', icon: <LogOut size={16} />, run: () => { onLogout?.(); setOpen(false); } },
    ];
  }, [router, onLogout]);

  const filtered = useMemo(() => {
    const term = q.toLowerCase().trim();
    if (!term) return commands;
    return commands.filter((c) => (c.label + ' ' + (c.keywords ?? '')).toLowerCase().includes(term));
  }, [q, commands]);

  useEffect(() => setActive(0), [q, open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  function onListKey(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(filtered.length - 1, a + 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    if (e.key === 'Enter') { e.preventDefault(); filtered[active]?.run(); }
  }

  return (
    <OpenCtx.Provider value={{ open: () => setOpen(true) }}>
      {children}
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[90] grid place-items-start justify-center bg-black/60 px-4 pt-[14vh] backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: -16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -16, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-strong w-full max-w-xl overflow-hidden rounded-2xl"
            >
              <div className="flex items-center gap-3 border-b border-hairline px-4 py-3.5">
                <Search size={18} className="text-muted" />
                <input
                  autoFocus
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  onKeyDown={onListKey}
                  placeholder="Search commands, jump anywhere…"
                  className="flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
                />
                <kbd className="rounded-md border border-hairline px-1.5 py-0.5 font-mono text-[10px] text-muted">ESC</kbd>
              </div>
              <div className="max-h-80 overflow-y-auto p-2">
                {filtered.map((c, i) => (
                  <button
                    key={c.id}
                    onMouseEnter={() => setActive(i)}
                    onClick={c.run}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                      i === active ? 'bg-orbit/15 text-ink' : 'text-muted hover:bg-white/5'
                    }`}
                  >
                    <span className={i === active ? 'text-orbit' : ''}>{c.icon}</span>
                    <span className="flex-1">{c.label}</span>
                    {c.hint && <span className="text-[10px] uppercase tracking-wider text-muted">{c.hint}</span>}
                    {i === active && <CornerDownLeft size={14} className="text-muted" />}
                  </button>
                ))}
                {filtered.length === 0 && <p className="px-3 py-6 text-center text-sm text-muted">No matching commands.</p>}
              </div>
              <div className="flex items-center justify-between border-t border-hairline px-4 py-2 text-[11px] text-muted">
                <span className="flex items-center gap-1"><Command size={11} /> ORBITENV command bar</span>
                <span>↑↓ to navigate · ↵ to run</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </OpenCtx.Provider>
  );
}
