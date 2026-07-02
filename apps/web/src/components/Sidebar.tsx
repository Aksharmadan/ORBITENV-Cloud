'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Boxes,
  Trophy,
  FlaskConical,
  Archive,
  Settings,
  ChevronLeft,
  Orbit,
  Command,
  Medal,
} from 'lucide-react';
import { useCommandPalette } from '@/lib/command-palette';

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/environments/new', label: 'Environments', icon: Boxes },
  { href: '/challenges', label: 'Challenges', icon: FlaskConical },
  { href: '/vault', label: 'Vault', icon: Archive },
  { href: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  { href: '/achievements', label: 'Achievements', icon: Medal },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const { open } = useCommandPalette();

  return (
    <motion.aside
      animate={{ width: collapsed ? 78 : 248 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="sticky top-0 z-20 flex h-screen flex-col border-r border-hairline bg-surface1/50 backdrop-blur-xl"
    >
      <div className="flex items-center gap-2.5 px-5 py-6">
        <div className="grid h-9 w-9 place-items-center rounded-xl bg-orbit/15">
          <Orbit className="text-orbit" size={22} />
        </div>
        {!collapsed && <span className="font-display text-lg tracking-tight">ORBITENV</span>}
      </div>

      {/* command palette trigger */}
      <button
        onClick={open}
        className="mx-3 mb-4 flex items-center gap-2 rounded-xl border border-hairline bg-surface2/40 px-3 py-2.5 text-sm text-muted transition-colors hover:border-active hover:text-ink"
      >
        <Command size={15} />
        {!collapsed && (
          <>
            <span className="flex-1 text-left">Quick search</span>
            <kbd className="rounded border border-hairline px-1.5 py-0.5 font-mono text-[10px]">⌘K</kbd>
          </>
        )}
      </button>

      <nav className="flex-1 space-y-1 px-3">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href));
          return (
            <Link key={href} href={href} className="group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm">
              {active && (
                <motion.span
                  layoutId="nav-pill"
                  className="absolute inset-0 rounded-xl bg-orbit/15 shadow-[inset_0_0_0_1px_rgba(59,130,246,0.4)]"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                />
              )}
              <Icon size={18} className={`relative z-10 ${active ? 'text-orbit' : 'text-muted group-hover:text-ink'}`} />
              {!collapsed && <span className={`relative z-10 ${active ? 'text-ink' : 'text-muted group-hover:text-ink'}`}>{label}</span>}
            </Link>
          );
        })}
      </nav>

      <button
        onClick={() => setCollapsed((c) => !c)}
        className="m-3 flex items-center justify-center gap-2 rounded-xl border border-hairline py-2 text-xs text-muted transition-colors hover:text-ink"
      >
        <ChevronLeft size={16} className={`transition-transform ${collapsed ? 'rotate-180' : ''}`} />
        {!collapsed && 'Collapse'}
      </button>
    </motion.aside>
  );
}
