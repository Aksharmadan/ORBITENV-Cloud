'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Orbit, Loader2 } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

const ParticleField = dynamic(() => import('@/components/ParticleField'), { ssr: false });

export default function AuthPage() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [form, setForm] = useState({ email: '', username: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      if (mode === 'in') await login(form.email, form.password);
      else await register(form.email, form.username, form.password);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const input =
    'w-full rounded-xl border border-hairline bg-surface2/60 px-4 py-3 text-sm text-ink outline-none transition-all placeholder:text-muted focus:border-active focus:shadow-glow-sm';

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      {/* left — particle panel */}
      <div className="relative hidden overflow-hidden border-r border-hairline lg:block">
        <ParticleField density={120} />
        <div className="absolute inset-0 grid place-items-center">
          <div className="text-center">
            <Orbit className="mx-auto text-orbit" size={42} />
            <h2 className="mt-4 font-display text-3xl text-gradient">ORBITENV</h2>
            <p className="mt-2 text-sm text-muted">Real DevOps. Zero cost.</p>
          </div>
        </div>
      </div>

      {/* right — form */}
      <div className="grid place-items-center px-6 py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-strong grad-border w-full max-w-sm rounded-3xl p-8">
          <h1 className="font-display text-3xl text-ink">{mode === 'in' ? 'Welcome back' : 'Create account'}</h1>
          <p className="mt-1 text-sm text-muted">
            {mode === 'in' ? 'Sign in to launch environments.' : 'Start building skills in seconds.'}
          </p>

          <form onSubmit={submit} className="mt-8 space-y-4">
            <input
              className={input}
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
            {mode === 'up' && (
              <input
                className={input}
                placeholder="Username"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                required
              />
            )}
            <input
              className={input}
              type="password"
              placeholder="Password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />

            {err && <p className="text-sm text-danger">{err}</p>}

            <button
              type="submit"
              disabled={busy}
              className="cta-glow flex w-full items-center justify-center gap-2 rounded-xl bg-orbit py-3 font-medium text-white transition-transform hover:scale-[1.01] disabled:opacity-60"
            >
              {busy && <Loader2 size={16} className="animate-spin" />}
              {mode === 'in' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-muted">
            {mode === 'in' ? 'New to ORBITENV?' : 'Already have an account?'}{' '}
            <button onClick={() => setMode(mode === 'in' ? 'up' : 'in')} className="text-orbit hover:underline">
              {mode === 'in' ? 'Create account' : 'Sign in'}
            </button>
          </p>

          <p className="mt-8 rounded-xl border border-hairline bg-surface1/40 p-3 text-center text-xs text-muted">
            Demo login · <span className="font-mono text-ink">demo@orbitenv.dev</span> / <span className="font-mono text-ink">orbit1234</span>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
