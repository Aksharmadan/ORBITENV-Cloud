'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Box,
  Network,
  Timer,
  TerminalSquare,
  FlaskConical,
  Trophy,
  ArrowRight,
  Orbit,
  ShieldCheck,
  Gauge,
  Sparkles,
  Star,
} from 'lucide-react';
import XPCounter from '@/components/XPCounter';
import Marquee from '@/components/Marquee';
import LandingTerminal from '@/components/LandingTerminal';
import PricingTiers from '@/components/PricingTiers';
import Testimonials from '@/components/Testimonials';

const ParticleField = dynamic(() => import('@/components/ParticleField'), { ssr: false });

const reveal = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
};

export default function Landing() {
  return (
    <div className="relative">
      {/* ─── NAV ──────────────────────────────────────────── */}
      <nav className="fixed top-0 z-40 w-full">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <span className="flex items-center gap-2 font-display text-lg">
            <Orbit className="text-orbit" /> ORBITENV
          </span>
          <div className="hidden items-center gap-7 text-sm text-muted sm:flex">
            <a href="#features" className="transition-colors hover:text-ink">Features</a>
            <a href="#how" className="transition-colors hover:text-ink">How it works</a>
            <Link href="/challenges" className="transition-colors hover:text-ink">Challenges</Link>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/auth" className="text-sm text-muted transition-colors hover:text-ink">Sign in</Link>
            <Link href="/auth" className="cta-glow rounded-xl bg-orbit px-4 py-2 text-sm font-medium text-white">
              Launch
            </Link>
          </div>
        </div>
      </nav>

      {/* ─── HERO ─────────────────────────────────────────── */}
      <section className="relative overflow-hidden px-6 pb-10 pt-36">
        <ParticleField density={190} />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-bg" />

        <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-active bg-glow px-4 py-1.5 text-xs uppercase tracking-[0.22em] text-orbit">
              <Sparkles size={13} /> Real infra · Zero cost · All skill
            </span>
            <h1 className="font-display text-5xl font-bold leading-[1.04] sm:text-6xl lg:text-[4.4rem]">
              <span className="text-aurora">Real DevOps.</span>
              <br />
              <span className="text-gradient">Real infrastructure.</span>
              <br />
              <span className="text-gradient">Zero cost.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted">
              Spin up Docker, Kubernetes, and full cloud environments in seconds. Practice in a real streamed terminal.
              Everything auto-destroys on a timer — so you never see a cloud bill.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link href="/auth" className="cta-glow group flex items-center gap-2 rounded-xl bg-orbit px-7 py-3.5 font-medium text-white">
                Launch Free Sandbox
                <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link href="/challenges" className="rounded-xl border border-hairline px-7 py-3.5 font-medium text-ink transition-all hover:border-active hover:bg-white/5">
                View Challenges
              </Link>
            </div>
            <div className="mt-6 flex items-center gap-2 text-sm text-muted">
              <div className="flex -space-x-2">
                {['#3B82F6', '#22D3EE', '#8B5CF6', '#F59E0B'].map((c) => (
                  <span key={c} className="h-6 w-6 rounded-full border-2 border-bg" style={{ background: c }} />
                ))}
              </div>
              <span className="flex items-center gap-1">
                <Star size={13} className="fill-amber-400 text-amber-400" /> Loved by 12,000+ developers
              </span>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 30, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.7, delay: 0.15 }} className="animate-float">
            <LandingTerminal />
          </motion.div>
        </div>

        {/* stats */}
        <div className="relative z-10 mx-auto mt-20 grid max-w-4xl grid-cols-1 gap-5 sm:grid-cols-3">
          {[
            { to: 12000, suffix: '+', label: 'Environments Launched' },
            { to: 48, suffix: '', label: 'DevOps Challenges' },
            { to: 28, suffix: 's', label: 'Avg Provision Time' },
          ].map((s, i) => (
            <motion.div key={s.label} {...reveal} transition={{ delay: i * 0.08 }} className="glass grad-border rounded-2xl px-6 py-5 text-center">
              <div className="font-display text-3xl text-ink">
                <XPCounter to={s.to} suffix={s.suffix} />
              </div>
              <div className="mt-1 text-xs uppercase tracking-wider text-muted">{s.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      <Marquee />

      {/* ─── FEATURES (bento) ─────────────────────────────── */}
      <section id="features" className="mx-auto max-w-6xl px-6 py-28">
        <motion.div {...reveal} className="mb-14 text-center">
          <h2 className="font-display text-4xl text-ink">Everything you need to ship</h2>
          <p className="mt-3 text-muted">Production-grade infrastructure, none of the production-grade bills.</p>
        </motion.div>

        <div className="grid auto-rows-[200px] gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Bento large icon={Box} title="Real Docker Environments" body="Actual containers, not simulations. Pull any image and run the real engine, streamed to your browser." accent="#3B82F6" />
          <Bento icon={Network} title="Kubernetes Playground" body="K3s clusters with full kubectl, helm & k9s." accent="#22D3EE" />
          <Bento icon={Timer} title="Auto-Destroy Timer" body="Environments self-nuke on expiry. Zero cleanup." accent="#F59E0B" />
          <Bento icon={TerminalSquare} title="Live Terminal" body="A WebSocket PTY that feels like real SSH." accent="#8B5CF6" />
          <Bento large icon={FlaskConical} title="Guided DevOps Challenges" body="From your first nginx container to debugging CrashLoopBackOff — validated automatically against your live environment." accent="#22D3EE" />
          <Bento icon={Trophy} title="XP, Badges & Leaderboard" body="Earn XP, unlock badges, climb the global board." accent="#F59E0B" />
        </div>
      </section>

      {/* ─── HOW IT WORKS ─────────────────────────────────── */}
      <section id="how" className="mx-auto max-w-6xl px-6 pb-28">
        <motion.h2 {...reveal} className="mb-14 text-center font-display text-4xl text-ink">From zero to running in four steps</motion.h2>
        <div className="relative grid gap-8 sm:grid-cols-4">
          <div className="absolute left-0 right-0 top-7 hidden h-px bg-gradient-to-r from-transparent via-orbit/50 to-transparent sm:block" />
          {[
            { n: '01', t: 'Choose type', d: 'Docker, Compose, or Kubernetes.' },
            { n: '02', t: 'Provision in ~28s', d: 'Image pulled, terminal injected.' },
            { n: '03', t: 'Practice live', d: 'A real shell into a real container.' },
            { n: '04', t: 'Auto-destroyed', d: 'Timer hits zero, env is nuked.' },
          ].map((s, i) => (
            <motion.div key={s.n} {...reveal} transition={{ delay: i * 0.1 }} className="relative text-center">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-active bg-surface1 font-mono text-orbit shadow-glow-sm">{s.n}</div>
              <h3 className="mt-4 font-display text-lg text-ink">{s.t}</h3>
              <p className="mt-1 text-sm text-muted">{s.d}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ─── TRUST BAND ───────────────────────────────────── */}
      <section className="mx-auto max-w-5xl px-6 pb-28">
        <motion.div {...reveal} className="glass-strong grad-border grid gap-6 rounded-3xl p-10 sm:grid-cols-3">
          {[
            { icon: ShieldCheck, t: 'Sandboxed & isolated', d: 'Every environment runs in its own DinD jail.' },
            { icon: Gauge, t: 'Blazing fast', d: 'Median provision time under 30 seconds.' },
            { icon: Timer, t: 'Never a surprise bill', d: 'Hard TTLs destroy everything automatically.' },
          ].map((x) => (
            <div key={x.t} className="text-center sm:text-left">
              <x.icon className="mx-auto mb-3 text-orbit sm:mx-0" size={22} />
              <h3 className="font-display text-ink">{x.t}</h3>
              <p className="mt-1 text-sm text-muted">{x.d}</p>
            </div>
          ))}
        </motion.div>
      </section>

      {/* ─── PRICING ──────────────────────────────────────── */}
      <section id="pricing" className="mx-auto max-w-6xl px-6 pb-28">
        <motion.div {...reveal} className="mb-12 text-center">
          <h2 className="font-display text-4xl text-ink">Start free. Scale when you&apos;re ready.</h2>
          <p className="mt-3 text-muted">No credit card to start. Cancel anytime. Annual billing saves 20%.</p>
        </motion.div>
        <PricingTiers />
      </section>

      {/* ─── SOCIAL PROOF ─────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-6 pb-28">
        <motion.h2 {...reveal} className="mb-12 text-center font-display text-4xl text-ink">
          Engineers ship faster with ORBITENV
        </motion.h2>
        <Testimonials />
      </section>

      {/* ─── FINAL CTA ────────────────────────────────────── */}
      <section className="relative mx-auto max-w-4xl overflow-hidden px-6 pb-32 text-center">
        <motion.div {...reveal} className="glass-strong relative overflow-hidden rounded-3xl px-8 py-16">
          <div className="pointer-events-none absolute inset-0 opacity-50" style={{ background: 'radial-gradient(600px 200px at 50% 0%, rgba(59,130,246,0.25), transparent 70%)' }} />
          <h2 className="relative font-display text-4xl text-aurora">Build skills like it&apos;s Demo Day.</h2>
          <p className="relative mx-auto mt-4 max-w-lg text-muted">
            Join thousands of developers leveling up on real infrastructure. Free to start, no credit card, no cloud bill — ever.
          </p>
          <Link href="/auth" className="cta-glow relative mt-8 inline-flex items-center gap-2 rounded-xl bg-orbit px-8 py-4 font-medium text-white">
            Launch Free Sandbox <ArrowRight size={18} />
          </Link>
        </motion.div>
      </section>

      {/* ─── FOOTER ───────────────────────────────────────── */}
      <footer className="border-t border-hairline px-6 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 sm:flex-row">
          <span className="flex items-center gap-2 font-display text-ink">
            <Orbit size={18} className="text-orbit" /> ORBITENV
          </span>
          <span className="text-xs text-muted">Real infrastructure. Zero cost. All skill.</span>
        </div>
      </footer>
    </div>
  );
}

function Bento({
  icon: Icon,
  title,
  body,
  accent,
  large,
}: {
  icon: React.ComponentType<{ size?: number }>;
  title: string;
  body: string;
  accent: string;
  large?: boolean;
}) {
  return (
    <motion.div
      {...reveal}
      className={`glass grad-border lift group relative flex flex-col justify-between overflow-hidden rounded-2xl p-6 ${large ? 'sm:col-span-2' : ''}`}
    >
      <div
        className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-40"
        style={{ background: accent }}
      />
      <div className="relative mb-3 grid h-12 w-12 place-items-center rounded-xl" style={{ background: `${accent}1f`, color: accent }}>
        <Icon size={24} />
      </div>
      <div className="relative">
        <h3 className="font-display text-lg text-ink">{title}</h3>
        <p className="mt-1.5 text-sm text-muted">{body}</p>
      </div>
    </motion.div>
  );
}
