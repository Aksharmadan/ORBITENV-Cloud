'use client';

import { motion } from 'framer-motion';
import * as Icons from 'lucide-react';
import { Medal } from 'lucide-react';
import DashboardShell from '@/components/DashboardShell';
import { BADGES } from '@/lib/orbit-data';

export default function AchievementsPage() {
  const earned = BADGES.filter((b) => b.earned).length;
  const groups = Array.from(new Set(BADGES.map((b) => b.group)));

  return (
    <DashboardShell>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3">
        <Medal className="text-gold" />
        <h1 className="font-display text-3xl text-ink">Achievements</h1>
      </motion.div>
      <p className="mt-1 text-muted">{earned} of {BADGES.length} unlocked. Some are hidden — discover them by playing.</p>

      <div className="mt-4 h-2 w-72 overflow-hidden rounded-full bg-white/5">
        <div className="h-full rounded-full bg-gradient-to-r from-gold to-amber-300" style={{ width: `${(earned / BADGES.length) * 100}%` }} />
      </div>

      {groups.map((group) => (
        <section key={group} className="mt-10">
          <h2 className="mb-4 text-xs uppercase tracking-widest text-muted">{group}</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {BADGES.filter((b) => b.group === group).map((b, i) => {
              const Icon = (Icons as any)[b.icon] ?? Icons.Award;
              return (
                <motion.div
                  key={b.name + i}
                  initial={{ opacity: 0, scale: 0.92 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: (i % 5) * 0.05 }}
                  title={b.description}
                  className={`glass rounded-2xl p-5 text-center transition-all ${b.earned ? 'lift' : 'opacity-45 grayscale'}`}
                >
                  <div className={`relative mx-auto grid h-14 w-14 place-items-center rounded-2xl ${b.earned ? 'bg-gradient-to-b from-orbit to-blue-700 text-white shadow-glow-sm' : 'bg-white/5 text-muted'}`}>
                    <Icon size={26} />
                    {b.earned && <span className="absolute inset-0 rounded-2xl bg-white/10 opacity-0 animate-shimmer" />}
                  </div>
                  <p className="mt-3 font-display text-sm text-ink">{b.hidden && !b.earned ? '???' : b.name}</p>
                  <p className="mt-1 line-clamp-2 text-xs text-muted">{b.description}</p>
                </motion.div>
              );
            })}
          </div>
        </section>
      ))}
    </DashboardShell>
  );
}
