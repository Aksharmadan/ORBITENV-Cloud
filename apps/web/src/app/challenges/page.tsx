'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Zap, Clock, CheckCircle2, CircleDot, Circle, Search } from 'lucide-react';
import DashboardShell from '@/components/DashboardShell';
import { CHALLENGES, DIFFICULTY_META, CATEGORY_META, type Difficulty, type Category } from '@/lib/orbit-data';

const DIFFS: (Difficulty | 'all')[] = ['all', 'rookie', 'apprentice', 'operator', 'engineer', 'architect'];
const CATS: (Category | 'all')[] = ['all', 'docker', 'kubernetes', 'networking', 'security', 'cicd'];
const STATUSES = ['all', 'not_started', 'in_progress', 'completed'] as const;
const SORTS = ['Newest', 'XP reward', 'Popularity', 'Fastest'] as const;

export default function ChallengesPage() {
  const [diff, setDiff] = useState<(typeof DIFFS)[number]>('all');
  const [cat, setCat] = useState<(typeof CATS)[number]>('all');
  const [status, setStatus] = useState<(typeof STATUSES)[number]>('all');
  const [sort, setSort] = useState<(typeof SORTS)[number]>('Popularity');
  const [q, setQ] = useState('');

  const completed = CHALLENGES.filter((c) => c.status === 'completed').length;

  const filtered = useMemo(() => {
    let list = CHALLENGES.filter(
      (c) =>
        (diff === 'all' || c.difficulty === diff) &&
        (cat === 'all' || c.category === cat) &&
        (status === 'all' || (c.status ?? 'not_started') === status) &&
        (!q || (c.title + c.description).toLowerCase().includes(q.toLowerCase()))
    );
    if (sort === 'XP reward') list = [...list].sort((a, b) => b.xpReward - a.xpReward);
    if (sort === 'Popularity') list = [...list].sort((a, b) => b.completionRate - a.completionRate);
    if (sort === 'Fastest') list = [...list].sort((a, b) => a.estimateMinutes - b.estimateMinutes);
    return list;
  }, [diff, cat, status, sort, q]);

  return (
    <DashboardShell>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-3xl text-ink">Challenges</h1>
        <p className="mt-1 text-muted">Learn DevOps by doing it — validated against your live environment.</p>
        <div className="mt-4 flex items-center gap-3">
          <div className="h-2 w-64 overflow-hidden rounded-full bg-white/5">
            <div className="h-full rounded-full bg-gradient-to-r from-orbit to-pulse" style={{ width: `${(completed / CHALLENGES.length) * 100}%` }} />
          </div>
          <span className="font-mono text-sm text-muted">{completed} / {CHALLENGES.length} completed</span>
        </div>
      </motion.div>

      {/* filters */}
      <div className="sticky top-[73px] z-20 mt-6 space-y-3 rounded-2xl border border-hairline bg-bg/70 p-4 backdrop-blur-xl">
        <div className="flex items-center gap-2">
          <Search size={15} className="text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search challenges…" className="flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted" />
          <select value={sort} onChange={(e) => setSort(e.target.value as any)} className="rounded-lg border border-hairline bg-surface2/60 px-2 py-1 text-xs text-ink outline-none">
            {SORTS.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <Row label="Difficulty">
          {DIFFS.map((d) => (
            <Chip key={d} active={diff === d} onClick={() => setDiff(d)} color={d !== 'all' ? DIFFICULTY_META[d].color : undefined}>
              {d === 'all' ? 'All' : DIFFICULTY_META[d].label}
            </Chip>
          ))}
        </Row>
        <Row label="Category">
          {CATS.map((c) => (
            <Chip key={c} active={cat === c} onClick={() => setCat(c)}>{c === 'all' ? 'All' : CATEGORY_META[c].label}</Chip>
          ))}
        </Row>
        <Row label="Status">
          {STATUSES.map((s) => (
            <Chip key={s} active={status === s} onClick={() => setStatus(s)}>{s === 'all' ? 'All' : s.replace('_', ' ')}</Chip>
          ))}
        </Row>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((c, i) => {
          const color = DIFFICULTY_META[c.difficulty].color;
          const st = c.status ?? 'not_started';
          return (
            <motion.div key={c.slug} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (i % 9) * 0.04 }}>
              <Link href={`/challenges/${c.slug}`} className="glass grad-border lift group block h-full rounded-2xl p-5">
                <div className="mb-3 flex items-center justify-between">
                  <span className="rounded-full px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider" style={{ color, background: `${color}1a`, border: `1px solid ${color}40` }}>
                    {DIFFICULTY_META[c.difficulty].label}
                  </span>
                  {st === 'completed' ? <CheckCircle2 size={17} className="text-pulse" /> : st === 'in_progress' ? <CircleDot size={17} className="text-orbit" /> : <Circle size={15} className="text-ghost" />}
                </div>
                <span className="text-xs text-muted">{CATEGORY_META[c.category].label}</span>
                <h3 className="mt-1 font-display text-lg leading-snug text-ink group-hover:text-white">{c.title}</h3>
                <p className="mt-1.5 line-clamp-2 text-sm text-muted">{c.description}</p>
                <div className="mt-4 flex items-center gap-4 text-xs text-muted">
                  <span className="flex items-center gap-1 font-mono text-gold"><Zap size={13} /> {c.xpReward} XP</span>
                  <span className="flex items-center gap-1"><Clock size={13} /> {c.estimateMinutes}m</span>
                </div>
                <div className="mt-3">
                  <div className="h-1 w-full overflow-hidden rounded-full bg-white/5">
                    <div className="h-full rounded-full bg-orbit/70" style={{ width: `${c.completionRate}%` }} />
                  </div>
                  <span className="mt-1 block text-[10px] text-muted">{c.completionRate}% of users completed</span>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
      {filtered.length === 0 && <p className="mt-16 text-center text-muted">No challenges match these filters.</p>}
    </DashboardShell>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="w-20 text-xs uppercase tracking-wider text-muted">{label}</span>
      {children}
    </div>
  );
}
function Chip({ active, onClick, children, color }: { active: boolean; onClick: () => void; children: React.ReactNode; color?: string }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full px-3 py-1 text-xs capitalize transition-all ${active ? 'text-ink ring-1' : 'border border-hairline text-muted hover:text-ink'}`}
      style={active ? { background: `${color ?? '#3B82F6'}22`, boxShadow: `inset 0 0 0 1px ${color ?? '#3B82F6'}` } : undefined}
    >
      {children}
    </button>
  );
}
