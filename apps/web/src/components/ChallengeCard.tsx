'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { CheckCircle2, Clock, Zap } from 'lucide-react';
import { DIFFICULTY_COLOR, CATEGORY_LABEL } from '@/lib/format';

export interface ChallengeCardData {
  slug: string;
  title: string;
  description: string;
  difficulty: string;
  category: string;
  xpReward: number;
  estimateMin: number;
  completed?: boolean;
  completionPct?: number;
}

export default function ChallengeCard({ c, index = 0 }: { c: ChallengeCardData; index?: number }) {
  const color = DIFFICULTY_COLOR[c.difficulty] ?? '#3B82F6';
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
    >
      <Link
        href={`/challenges/${c.slug}`}
        className="glass glow-ring group block rounded-2xl p-5 transition-all duration-300"
      >
        <div className="mb-3 flex items-center justify-between">
          <span
            className="rounded-full px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider"
            style={{ color, background: `${color}1a`, border: `1px solid ${color}40` }}
          >
            {c.difficulty}
          </span>
          {c.completed ? (
            <CheckCircle2 size={18} className="text-success" />
          ) : (
            <span className="text-xs text-muted">{CATEGORY_LABEL[c.category] ?? c.category}</span>
          )}
        </div>

        <h3 className="font-display text-lg leading-snug text-ink group-hover:text-white">{c.title}</h3>
        <p className="mt-1.5 line-clamp-2 text-sm text-muted">{c.description}</p>

        <div className="mt-4 flex items-center gap-4 text-xs text-muted">
          <span className="flex items-center gap-1 font-mono text-amber-400">
            <Zap size={13} />
            {c.xpReward} XP
          </span>
          <span className="flex items-center gap-1">
            <Clock size={13} />
            {c.estimateMin}m
          </span>
        </div>

        {typeof c.completionPct === 'number' && (
          <div className="mt-3">
            <div className="h-1 w-full overflow-hidden rounded-full bg-white/5">
              <div className="h-full rounded-full bg-orbit/70" style={{ width: `${c.completionPct}%` }} />
            </div>
            <span className="mt-1 block text-[10px] text-muted">{c.completionPct}% of users completed</span>
          </div>
        )}
      </Link>
    </motion.div>
  );
}
