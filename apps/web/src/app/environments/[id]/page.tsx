'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { Clock, Trash2, ChevronRight, ChevronLeft } from 'lucide-react';
import MetricsPanel from '@/components/MetricsPanel';
import DestructionAnimation from '@/components/DestructionAnimation';
import DestroyModal from '@/components/DestroyModal';
import { api } from '@/lib/api';
import { useSocket } from '@/lib/useSocket';
import { fmtTime, ttlColor } from '@/lib/format';

const Terminal = dynamic(() => import('@/components/Terminal'), { ssr: false });

const QUICK: Record<string, string[]> = {
  docker: ['docker ps', 'docker images', 'docker run -d -p 80:80 nginx', 'docker logs <id>'],
  kubernetes: ['kubectl get pods', 'kubectl get deploy', 'kubectl describe pod <name>', 'kubectl get svc'],
  compose: ['docker compose ps', 'docker compose up -d', 'docker compose logs', 'docker compose down'],
};

export default function EnvironmentPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [env, setEnv] = useState<any>(null);
  const [remaining, setRemaining] = useState(0);
  const [panel, setPanel] = useState(true);
  const [destroying, setDestroying] = useState(false);
  const [confirmKill, setConfirmKill] = useState(false);

  async function load() {
    const { environment } = await api.getEnv(id);
    setEnv(environment);
    setRemaining(environment.ttlRemaining ?? environment.ttlSeconds);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    const t = setInterval(() => setRemaining((r) => Math.max(0, r - 1)), 1000);
    return () => clearInterval(t);
  }, []);

  useSocket({
    'env:destroyed': (p) => {
      if (p?.envId === id) {
        setDestroying(true);
        setTimeout(() => router.push('/dashboard'), 1700);
      }
    },
  });

  async function destroy() {
    setConfirmKill(false);
    await api.destroyEnv(id);
    setDestroying(true);
    setTimeout(() => router.push('/dashboard'), 1700);
  }

  async function extend() {
    await api.extendEnv(id, 900);
    load();
  }

  if (!env) return <div className="grid h-screen place-items-center orbit-bg text-muted">Loading environment…</div>;

  const color = ttlColor(remaining);

  return (
    <div className="flex h-screen flex-col orbit-bg">
      <DestructionAnimation active={destroying} name={env.name} />

      {/* top bar */}
      <header className="flex items-center justify-between border-b border-hairline px-6 py-3">
        <div className="flex items-center gap-3">
          <button onClick={() => router.push('/dashboard')} className="text-muted hover:text-ink">
            <ChevronLeft size={20} />
          </button>
          <h1 className="font-display text-lg text-ink">{env.name}</h1>
          <span className="rounded-md bg-orbit/15 px-2 py-0.5 text-xs text-orbit">{env.type}</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="font-mono text-xl tabular-nums" style={{ color, textShadow: `0 0 12px ${color}` }}>
            {fmtTime(remaining)}
          </span>
          <button onClick={extend} className="flex items-center gap-1.5 rounded-lg border border-hairline px-3 py-1.5 text-sm text-muted hover:text-ink">
            <Clock size={15} /> Extend
          </button>
          <button onClick={() => setConfirmKill(true)} className="flex items-center gap-1.5 rounded-lg border border-danger/40 px-3 py-1.5 text-sm text-danger hover:bg-danger/10">
            <Trash2 size={15} /> Destroy
          </button>
        </div>
      </header>

      <DestroyModal open={confirmKill} name={env.name} onCancel={() => setConfirmKill(false)} onConfirm={destroy} />

      <div className="flex min-h-0 flex-1">
        {/* terminal */}
        <div className="min-w-0 flex-1 p-4">
          <Terminal envId={id} />
        </div>

        {/* info panel */}
        <button
          onClick={() => setPanel((p) => !p)}
          className="grid w-6 place-items-center border-x border-hairline text-muted hover:text-ink"
        >
          {panel ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>

        {panel && (
          <aside className="w-[340px] shrink-0 space-y-5 overflow-y-auto p-4">
            <section>
              <h3 className="mb-3 text-xs uppercase tracking-wider text-muted">Live metrics</h3>
              <MetricsPanel envId={id} />
            </section>

            <section className="glass rounded-xl p-4 text-sm">
              <h3 className="mb-2 text-xs uppercase tracking-wider text-muted">Details</h3>
              <Row k="Image" v={env.image ?? '—'} />
              <Row k="Type" v={env.type} />
              <Row k="Status" v={env.status} />
              <Row k="Container" v={(env.containerId ?? '—').slice(0, 16)} />
            </section>

            <section>
              <h3 className="mb-2 text-xs uppercase tracking-wider text-muted">Quick commands</h3>
              <div className="space-y-1.5">
                {(QUICK[env.type] ?? QUICK.docker).map((cmd) => (
                  <button
                    key={cmd}
                    onClick={() => navigator.clipboard?.writeText(cmd)}
                    className="block w-full truncate rounded-lg border border-hairline bg-surface2/40 px-3 py-2 text-left font-mono text-xs text-muted hover:border-active hover:text-ink"
                    title="Copy to clipboard"
                  >
                    {cmd}
                  </button>
                ))}
              </div>
            </section>

            {env.type === 'kubernetes' && (
              <section>
                <h3 className="mb-2 text-xs uppercase tracking-wider text-muted">Pods</h3>
                <div className="flex flex-wrap gap-2">
                  {['#22D3EE', '#22D3EE', '#F59E0B', '#22D3EE', '#EF4444'].map((c, i) => (
                    <span key={i} className="h-4 w-4 rounded-full" style={{ background: c, boxShadow: `0 0 8px ${c}` }} title="pod" />
                  ))}
                </div>
              </section>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between border-b border-hairline py-1.5 last:border-0">
      <span className="text-muted">{k}</span>
      <span className="font-mono text-ink">{v}</span>
    </div>
  );
}
