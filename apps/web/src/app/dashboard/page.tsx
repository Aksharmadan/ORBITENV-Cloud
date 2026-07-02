'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Plus,
  TerminalSquare,
  Clock,
  Trash2,
  Boxes,
  Trophy,
  Zap,
  FlaskConical,
  Activity,
  Rocket,
  CheckCircle2,
  Flame,
  ArrowUpRight,
} from 'lucide-react';
import DashboardShell from '@/components/DashboardShell';
import CountdownRing from '@/components/CountdownRing';
import DestructionAnimation from '@/components/DestructionAnimation';
import XPCounter from '@/components/XPCounter';
import Sparkline from '@/components/Sparkline';
import SkillRadar from '@/components/SkillRadar';
import { api } from '@/lib/api';
import { useSocket } from '@/lib/useSocket';
import { useToast } from '@/lib/toast';
import { SKILLS, CHALLENGES } from '@/lib/orbit-data';

const TYPE_BADGE: Record<string, string> = { docker: 'Docker', compose: 'Compose', kubernetes: 'K8s' };

const spark = (seed: number, n = 16) =>
  Array.from({ length: n }, (_, i) => 40 + Math.sin(i / 2 + seed) * 18 + (i * seed) % 11 + Math.random() * 6);

export default function DashboardPage() {
  const toast = useToast();
  const [envs, setEnvs] = useState<any[]>([]);
  const [rank, setRank] = useState<any>(null);
  const [completed, setCompleted] = useState(0);
  const [destroying, setDestroying] = useState<{ active: boolean; name?: string }>({ active: false });

  async function load() {
    try {
      const [{ environments }, { me }, { challenges }] = await Promise.all([
        api.listEnvs(),
        api.myRank().catch(() => ({ me: null })),
        api.listChallenges().catch(() => ({ challenges: [] })),
      ]);
      setEnvs(environments);
      setRank(me);
      setCompleted(challenges.filter((c: any) => c.completed).length);
    } catch {
      /* not signed in yet */
    }
  }

  useEffect(() => {
    load();
  }, []);

  useSocket({
    'env:ready': load,
    'env:destroyed': (p) => {
      setDestroying({ active: true, name: p?.name });
      setTimeout(() => {
        setDestroying({ active: false });
        load();
      }, 1600);
    },
  });

  async function destroy(id: string, name: string) {
    await api.destroyEnv(id);
    setEnvs((e) => e.map((x) => (x.id === id ? { ...x, status: 'destroying' } : x)));
    setDestroying({ active: true, name });
    setTimeout(() => {
      setDestroying({ active: false });
      load();
    }, 1600);
    toast.error('Environment destroyed', `${name} has been nuked.`);
  }

  async function extend(id: string, name: string) {
    await api.extendEnv(id, 900);
    load();
    toast.success('Time extended', `+15 minutes added to ${name}.`);
  }

  const active = envs.filter((e) => ['running', 'provisioning'].includes(e.status));

  const activity = useMemo(
    () => [
      { icon: Rocket, color: '#3B82F6', text: 'Launched nginx-orbit', time: 'just now' },
      { icon: CheckCircle2, color: '#22D3EE', text: 'Completed “Deploy your first nginx container”', time: '12m ago' },
      { icon: Zap, color: '#F59E0B', text: 'Earned +150 XP (speed bonus)', time: '12m ago' },
      { icon: Trophy, color: '#8B5CF6', text: 'Unlocked badge: First Deploy', time: '1h ago' },
    ],
    []
  );

  return (
    <DashboardShell>
      <DestructionAnimation active={destroying.active} name={destroying.name} />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-ink">Your Orbit</h1>
          <p className="mt-1 text-muted">Active environments and mission stats.</p>
        </div>
        <Link href="/environments/new" className="cta-glow flex items-center gap-2 rounded-xl bg-orbit px-5 py-2.5 text-sm font-medium text-white">
          <Plus size={16} /> New Environment
        </Link>
      </div>

      {/* stats */}
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={<Boxes size={18} />} label="Environments" value={envs.length} accent="#3B82F6" data={spark(1)} delta="+3 this week" />
        <Stat icon={<FlaskConical size={18} />} label="Challenges done" value={completed} accent="#22D3EE" data={spark(2)} delta="+1 today" />
        <Stat icon={<Zap size={18} />} label="XP earned" value={rank?.xp ?? 0} accent="#F59E0B" data={spark(3)} delta="+250 today" />
        <Stat icon={<Trophy size={18} />} label="Global rank" value={rank ? `#${rank.rank}` : '—'} accent="#8B5CF6" data={spark(4)} delta="▲ 2 places" />
      </div>

      {/* active environments */}
      <h2 className="mb-4 mt-10 font-display text-xl text-ink">Active environments</h2>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {active.map((env, i) => (
          <motion.div
            key={env.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="glass grad-border lift rounded-2xl p-6"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-display text-lg text-ink">{env.name}</h3>
                <span className="mt-1 inline-block rounded-md bg-orbit/15 px-2 py-0.5 text-xs text-orbit">
                  {TYPE_BADGE[env.type] ?? env.type}
                </span>
              </div>
              <StatusDot status={env.status} />
            </div>

            <div className="my-4 grid place-items-center">
              <CountdownRing seconds={env.ttlRemaining ?? env.ttlSeconds} total={env.ttlSeconds} />
            </div>

            <div className="flex gap-2">
              <Link href={`/environments/${env.id}`} className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-orbit py-2.5 text-sm font-medium text-white transition-transform hover:scale-[1.02]">
                <TerminalSquare size={15} /> Open
              </Link>
              <button onClick={() => extend(env.id, env.name)} className="rounded-xl border border-hairline px-3 text-muted transition-colors hover:text-ink" title="Extend +15m">
                <Clock size={16} />
              </button>
              <button onClick={() => destroy(env.id, env.name)} className="rounded-xl border border-hairline px-3 text-danger/70 transition-colors hover:text-danger" title="Destroy now">
                <Trash2 size={16} />
              </button>
            </div>
          </motion.div>
        ))}

        <Link href="/environments/new" className="glass grad-border lift grid min-h-[280px] place-items-center rounded-2xl text-center">
          <div>
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-orbit/15 text-orbit">
              <Plus size={26} />
            </div>
            <p className="mt-3 font-display text-lg text-ink">Start New Environment</p>
            <p className="text-sm text-muted">Docker · Compose · Kubernetes</p>
          </div>
        </Link>
      </div>

      {/* activity + streak */}
      <div className="mt-10 grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <div className="glass rounded-2xl p-6">
          <h2 className="mb-4 flex items-center gap-2 font-display text-lg text-ink">
            <Activity size={18} className="text-orbit" /> Recent activity
          </h2>
          <div className="space-y-1">
            {activity.map((a, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }} className="flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-white/5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg" style={{ background: `${a.color}1a`, color: a.color }}>
                  <a.icon size={16} />
                </span>
                <span className="flex-1 text-sm text-ink/90">{a.text}</span>
                <span className="font-mono text-xs text-muted">{a.time}</span>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="glass grad-border relative overflow-hidden rounded-2xl p-6">
          <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-amber-500/20 blur-3xl" />
          <h2 className="mb-1 flex items-center gap-2 font-display text-lg text-ink">
            <Flame size={18} className="text-amber-400" /> Daily streak
          </h2>
          <p className="text-sm text-muted">Keep your momentum going.</p>
          <div className="mt-5 flex items-end gap-1.5">
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => {
              const on = i < 4;
              return (
                <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
                  <div className={`h-16 w-full rounded-lg ${on ? 'bg-gradient-to-t from-amber-500/30 to-amber-400' : 'bg-white/5'}`} style={{ height: on ? `${40 + i * 8}px` : '24px' }} />
                  <span className="text-[10px] text-muted">{d}</span>
                </div>
              );
            })}
          </div>
          <div className="mt-5 flex items-center justify-between rounded-xl bg-white/5 px-4 py-3">
            <span className="text-sm text-ink">4-day streak</span>
            <Link href="/challenges" className="flex items-center gap-1 text-sm text-orbit hover:underline">
              Keep it up <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>
      </div>

      {/* skill radar + continue */}
      <div className="mt-10 grid gap-5 lg:grid-cols-[1fr_1.4fr]">
        <div className="glass grad-border rounded-2xl p-6">
          <h2 className="mb-1 font-display text-lg text-ink">Your skill radar</h2>
          <p className="text-sm text-muted">Mastery across six DevOps disciplines.</p>
          <div className="mt-2 grid place-items-center">
            <SkillRadar data={SKILLS} />
          </div>
          <div className="mt-2 flex items-center justify-between rounded-xl bg-white/5 px-4 py-3 text-sm">
            <span className="text-muted">Weakest: <span className="text-ink">Security</span></span>
            <Link href="/challenges?cat=security" className="text-orbit hover:underline">Train it →</Link>
          </div>
        </div>

        <div className="glass rounded-2xl p-6">
          <h2 className="mb-4 font-display text-lg text-ink">Continue where you left off</h2>
          <div className="space-y-3">
            {CHALLENGES.filter((c) => c.status === 'in_progress' || c.status === 'not_started')
              .slice(0, 4)
              .map((c) => (
                <Link key={c.slug} href={`/challenges/${c.slug}`} className="flex items-center gap-3 rounded-xl border border-hairline p-3 transition-colors hover:border-active hover:bg-white/5">
                  <div className="flex-1">
                    <p className="text-sm text-ink">{c.title}</p>
                    <p className="text-xs text-muted">
                      {c.status === 'in_progress' && c.checksTotal
                        ? `${c.checksPassed}/${c.checksTotal} checks · `
                        : ''}
                      {c.estimateMinutes}m · {c.xpReward} XP
                    </p>
                  </div>
                  <span className="rounded-lg bg-orbit/15 px-3 py-1.5 text-xs text-orbit">
                    {c.status === 'in_progress' ? 'Continue' : 'Start'}
                  </span>
                </Link>
              ))}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}

function StatusDot({ status }: { status: string }) {
  const map: Record<string, { c: string; t: string }> = {
    running: { c: '#22D3EE', t: 'Running' },
    provisioning: { c: '#3B82F6', t: 'Provisioning' },
    destroying: { c: '#EF4444', t: 'Destroying' },
  };
  const s = map[status] ?? { c: '#64748B', t: status };
  return (
    <span className="flex items-center gap-2 text-xs text-muted">
      <span className="h-2 w-2 animate-pulse-dot rounded-full" style={{ background: s.c, boxShadow: `0 0 8px ${s.c}` }} />
      {s.t}
    </span>
  );
}

function Stat({
  icon,
  label,
  value,
  accent,
  data,
  delta,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  accent: string;
  data: number[];
  delta: string;
}) {
  return (
    <div className="glass grad-border lift rounded-2xl p-5">
      <div className="flex items-start justify-between">
        <div className="grid h-9 w-9 place-items-center rounded-lg" style={{ background: `${accent}1a`, color: accent }}>
          {icon}
        </div>
        <Sparkline data={data} color={accent} width={88} height={32} />
      </div>
      <div className="mt-3 font-display text-2xl text-ink">
        {typeof value === 'number' ? <XPCounter to={value} /> : value}
      </div>
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-wider text-muted">{label}</span>
        <span className="text-[11px]" style={{ color: accent }}>{delta}</span>
      </div>
    </div>
  );
}
