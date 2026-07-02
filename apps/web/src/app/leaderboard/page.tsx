'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import * as Icons from 'lucide-react';
import { Trophy, Crown } from 'lucide-react';
import DashboardShell from '@/components/DashboardShell';
import { api } from '@/lib/api';
import { BADGES } from '@/lib/orbit-data';

export default function LeaderboardPage() {
  const [tab, setTab] = useState<'all' | 'weekly'>('all');
  const [rows, setRows] = useState<any[]>([]);
  const [me, setMe] = useState<any>(null);

  useEffect(() => {
    (tab === 'all' ? api.leaderboard() : api.leaderboardWeekly()).then((r) => setRows(r.leaderboard)).catch(() => {});
    api.myRank().then((r) => setMe(r.me)).catch(() => {});
  }, [tab]);

  const podium = rows.slice(0, 3);
  const rest = rows.slice(3);
  const podiumOrder = [podium[1], podium[0], podium[2]].filter(Boolean); // silver, gold, bronze
  const heights = ['h-24', 'h-32', 'h-20'];
  const medals = ['#C0C0C0', '#EAB308', '#CD7F32'];

  return (
    <DashboardShell>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3">
        <Trophy className="text-gold" />
        <h1 className="font-display text-3xl text-ink">Hall of Fame</h1>
      </motion.div>

      <div className="mt-5 flex gap-2">
        {(['all', 'weekly'] as const).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`rounded-full px-4 py-1.5 text-sm ${tab === t ? 'bg-orbit/20 text-orbit ring-1 ring-active' : 'border border-hairline text-muted'}`}>
            {t === 'all' ? 'All-time' : 'This week'}
          </button>
        ))}
      </div>

      {/* podium */}
      {podiumOrder.length === 3 && (
        <div className="mt-8 grid grid-cols-3 items-end gap-4">
          {podiumOrder.map((u, idx) => {
            const place = idx === 0 ? 2 : idx === 1 ? 1 : 3;
            return (
              <motion.div key={u.username} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.12 }} className="flex flex-col items-center">
                {place === 1 && <Crown className="mb-1 text-gold" size={22} />}
                <div className="grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-orbit to-blue-700 font-display text-lg text-white" style={{ boxShadow: `0 0 24px ${medals[place - 1]}55` }}>
                  {u.username.slice(0, 1).toUpperCase()}
                </div>
                <p className="mt-2 text-sm text-ink">{u.username}</p>
                <p className="font-mono text-xs text-gold">{(u.xp ?? 0).toLocaleString()} XP</p>
                <div className={`mt-2 w-full rounded-t-xl ${heights[idx]} grad-border`} style={{ background: `linear-gradient(180deg, ${medals[place - 1]}33, transparent)` }}>
                  <p className="pt-3 text-center font-display text-2xl" style={{ color: medals[place - 1] }}>#{place}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* your rank */}
      {me && (
        <div className="mt-6 flex items-center justify-between rounded-2xl border border-active bg-orbit/10 p-4 shadow-glow-sm">
          <div className="flex items-center gap-3">
            <span className="font-display text-xl text-orbit">#{me.rank}</span>
            <div>
              <p className="font-display text-ink">{me.username} <span className="text-xs text-muted">(you)</span></p>
              <p className="text-xs text-muted">Level {me.level}</p>
            </div>
          </div>
          <span className="font-mono text-gold">{(me.xp ?? 0).toLocaleString()} XP</span>
        </div>
      )}

      {/* table */}
      <div className="mt-6 overflow-hidden rounded-2xl glass">
        {rest.map((r, i) => (
          <motion.div key={r.username} layout initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }} className="flex items-center justify-between border-b border-hairline px-5 py-3 last:border-0">
            <div className="flex items-center gap-4">
              <span className="w-6 text-center font-mono text-muted">{i + 4}</span>
              <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-orbit to-blue-700 font-display text-sm text-white">{r.username.slice(0, 1).toUpperCase()}</div>
              <div>
                <p className="text-ink">{r.username}</p>
                <p className="text-xs text-muted">Level {r.level}</p>
              </div>
            </div>
            <span className="font-mono text-sm text-gold">{(r.xp ?? 0).toLocaleString()} XP</span>
          </motion.div>
        ))}
      </div>

      {/* badge showcase */}
      <h2 className="mt-12 mb-4 font-display text-xl text-ink">Badge showcase</h2>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
        {BADGES.slice(0, 12).map((b, i) => {
          const Icon = (Icons as any)[b.icon] ?? Icons.Award;
          return (
            <div key={b.name + i} title={b.description} className={`glass rounded-2xl p-4 text-center transition-all ${b.earned ? 'lift' : 'opacity-45 grayscale'}`}>
              <div className={`mx-auto grid h-12 w-12 place-items-center rounded-2xl ${b.earned ? 'bg-gradient-to-b from-orbit to-blue-700 text-white shadow-glow-sm' : 'bg-white/5 text-muted'}`}>
                <Icon size={22} />
              </div>
              <p className="mt-2 font-display text-xs text-ink">{b.hidden && !b.earned ? '???' : b.name}</p>
            </div>
          );
        })}
      </div>
    </DashboardShell>
  );
}
