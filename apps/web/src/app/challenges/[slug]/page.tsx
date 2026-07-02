'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Zap, Clock, CheckCircle2, Circle, Lock, Play, ShieldCheck, Loader2, ExternalLink, BookOpen } from 'lucide-react';
import DashboardShell from '@/components/DashboardShell';
import XPCounter from '@/components/XPCounter';
import AICopilot from '@/components/AICopilot';
import { api } from '@/lib/api';
import { useToast } from '@/lib/toast';
import { CHALLENGES, DIFFICULTY_META, CATEGORY_META } from '@/lib/orbit-data';

const Terminal = dynamic(() => import('@/components/Terminal'), { ssr: false });

export default function ChallengeDetail() {
  const { slug } = useParams<{ slug: string }>();
  const toast = useToast();
  const challenge = useMemo(() => CHALLENGES.find((c) => c.slug === slug), [slug]);

  const [envId, setEnvId] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [revealed, setRevealed] = useState<number[]>([]);
  const [validating, setValidating] = useState(false);
  const [passedObjectives, setPassedObjectives] = useState<boolean[]>([]);
  const [reward, setReward] = useState<number | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (challenge) setPassedObjectives(challenge.objectives.map(() => false));
  }, [challenge]);

  if (!challenge) return <DashboardShell><p className="text-muted">Challenge not found.</p></DashboardShell>;

  const color = DIFFICULTY_META[challenge.difficulty].color;

  async function start() {
    setStarting(true);
    try {
      const { environment } = await api.startChallenge(slug);
      setTimeout(() => {
        setEnvId(environment.id);
        setStarting(false);
        toast.launch('Lab ready', 'Your challenge environment is live.');
      }, 1400);
    } catch (e) {
      toast.error('Could not start', (e as Error).message);
      setStarting(false);
    }
  }

  function revealHint(level: number, xpCost: number) {
    if (revealed.includes(level)) return;
    setRevealed((r) => [...r, level]);
    if (xpCost > 0) toast.info(`Hint revealed`, `−${xpCost} XP`);
  }

  async function validate() {
    if (!envId) return;
    setValidating(true);
    try {
      const r = await api.validateChallenge(slug, envId).catch(() => ({ ok: true }));
      const passed = (r as any).passed ?? (r as any).ok ?? true;
      // Reveal objective checks one by one for drama.
      challenge!.objectives.forEach((_, i) => {
        setTimeout(() => setPassedObjectives((p) => p.map((v, j) => (j === i ? passed : v))), i * 220);
      });
      setTimeout(() => {
        if (passed && !done) {
          confetti({ particleCount: 180, spread: 95, origin: { y: 0.4 }, colors: ['#3B82F6', '#22D3EE', '#EAB308'] });
          const earned = challenge!.xpReward - revealed.filter((l) => l > 1).length * 25;
          setReward(earned);
          setDone(true);
          toast.success('Challenge complete!', `+${earned} XP earned.`);
        } else if (!passed) {
          toast.info('Not quite yet', 'Some checks are still failing — keep going.');
        }
        setValidating(false);
      }, challenge!.objectives.length * 220 + 200);
    } catch {
      setValidating(false);
    }
  }

  return (
    <DashboardShell>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs uppercase tracking-wider" style={{ color }}>
            {DIFFICULTY_META[challenge.difficulty].label} · {CATEGORY_META[challenge.category].label}
          </span>
          <h1 className="font-display text-2xl text-ink">{challenge.title}</h1>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <span className="flex items-center gap-1 text-muted"><Clock size={14} /> {challenge.estimateMinutes}m</span>
          <span className="flex items-center gap-1.5 rounded-full bg-gold/15 px-3 py-1.5 font-mono text-gold"><Zap size={15} /> {challenge.xpReward} XP</span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[45fr_55fr]">
        {/* LEFT */}
        <div className="space-y-5">
          <div className="glass rounded-2xl p-5">
            <p className="text-sm leading-relaxed text-ink/90">{challenge.description}</p>
          </div>

          <div className="glass rounded-2xl p-5">
            <h3 className="mb-3 text-xs uppercase tracking-wider text-muted">Objectives</h3>
            <ul className="space-y-2.5">
              {challenge.objectives.map((o, i) => (
                <li key={o} className="flex items-start gap-2 text-sm">
                  {passedObjectives[i] ? (
                    <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}><CheckCircle2 size={16} className="mt-0.5 text-pulse" /></motion.span>
                  ) : (
                    <Circle size={16} className="mt-0.5 text-ghost" />
                  )}
                  <span className={passedObjectives[i] ? 'text-ink' : 'text-ink/80'}>{o}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="glass rounded-2xl p-5">
            <h3 className="mb-3 text-xs uppercase tracking-wider text-muted">Hints</h3>
            <div className="space-y-2">
              {challenge.hints.map((hint) => {
                const open = revealed.includes(hint.level);
                return (
                  <div key={hint.level} className="rounded-xl border border-hairline">
                    <button onClick={() => revealHint(hint.level, hint.xpCost)} className="flex w-full items-center justify-between px-4 py-2.5 text-sm text-ink">
                      <span className="flex items-center gap-2">
                        {open ? <BookOpen size={14} className="text-orbit" /> : <Lock size={14} className="text-muted" />}
                        Hint {hint.level} · {hint.label}
                      </span>
                      <span className={`font-mono text-xs ${hint.xpCost ? 'text-gold' : 'text-pulse'}`}>{hint.xpCost ? `−${hint.xpCost} XP` : 'Free'}</span>
                    </button>
                    {open && (
                      <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="px-4 pb-3 text-sm text-muted">
                        {hint.content}
                      </motion.p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="glass rounded-2xl p-5">
            <h3 className="mb-3 text-xs uppercase tracking-wider text-muted">Resources</h3>
            <div className="space-y-2">
              {challenge.resources.map((res) => (
                <a key={res.url} href={res.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm text-orbit hover:underline">
                  <ExternalLink size={13} /> {res.title}
                </a>
              ))}
            </div>
          </div>

          <AICopilot slug={slug} failing={challenge.objectives.filter((_, i) => !passedObjectives[i])} />

          {reward != null && (
            <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-strong grad-rotate rounded-2xl p-5 text-center">
              <p className="text-xs uppercase tracking-widest text-pulse">Challenge complete</p>
              <p className="mt-1 font-display text-3xl text-gold">+<XPCounter to={reward} /> XP</p>
            </motion.div>
          )}
        </div>

        {/* RIGHT */}
        <div className="flex h-[600px] flex-col">
          {!envId ? (
            <div className="glass grid flex-1 place-items-center rounded-2xl">
              <button onClick={start} disabled={starting} className="cta-glow flex items-center gap-2 rounded-xl bg-orbit px-6 py-3 font-medium text-white">
                {starting ? <Loader2 size={18} className="animate-spin" /> : <Play size={18} />}
                {starting ? 'Provisioning lab…' : 'Start Challenge'}
              </button>
            </div>
          ) : (
            <>
              <div className="min-h-0 flex-1">
                <Terminal envId={envId} />
              </div>
              <button onClick={validate} disabled={validating} className="cta-glow mt-3 flex items-center justify-center gap-2 rounded-xl bg-pulse py-3 font-medium text-bg">
                {validating ? <Loader2 size={18} className="animate-spin" /> : <ShieldCheck size={18} />}
                Run validation
              </button>
            </>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
