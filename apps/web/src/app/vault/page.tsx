'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Archive, Play, Trash2, Plus, Globe, X, Box, Layers, Network } from 'lucide-react';
import DashboardShell from '@/components/DashboardShell';
import { api } from '@/lib/api';
import { useToast } from '@/lib/toast';

const TYPE_ICON: Record<string, any> = { docker: Box, compose: Layers, kubernetes: Network };

export default function VaultPage() {
  const toast = useToast();
  const [items, setItems] = useState<any[]>([]);
  const [community, setCommunity] = useState<any[]>([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ name: '', type: 'docker', tags: 'web' });

  async function load() {
    const [{ items }, { items: comm }] = await Promise.all([
      api.listVault().catch(() => ({ items: [] })),
      api.communityVault().catch(() => ({ items: [] })),
    ]);
    setItems(items);
    setCommunity(comm);
  }
  useEffect(() => {
    load();
  }, []);

  async function save() {
    if (!form.name.trim()) return toast.error('Name required', 'Give your template a name.');
    await api.saveVault({
      name: form.name.trim(),
      type: form.type,
      config: { image: 'nginx' },
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      isPublic: false,
    });
    setModal(false);
    setForm({ name: '', type: 'docker', tags: 'web' });
    toast.success('Template saved', `${form.name} is now in your vault.`);
    load();
  }

  async function remove(id: string, name: string) {
    await api.deleteVault(id);
    toast.info('Template deleted', name);
    load();
  }

  return (
    <DashboardShell>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-3 font-display text-3xl text-ink">
            <Archive className="text-orbit" /> Template Vault
          </h1>
          <p className="mt-1 text-muted">Reusable environment configs as YAML. Launch any setup in one click.</p>
        </div>
        <button onClick={() => setModal(true)} className="cta-glow flex items-center gap-1.5 rounded-xl bg-orbit px-5 py-2.5 text-sm font-medium text-white">
          <Plus size={16} /> Save Template
        </button>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((t) => (
          <VaultCard key={t.id} t={t} onRemove={() => remove(t.id, t.name)} onLaunch={() => toast.launch('Launching', t.name)} />
        ))}
        {items.length === 0 && (
          <div className="glass grid min-h-[160px] place-items-center rounded-2xl border-dashed p-6 text-center text-sm text-muted">
            No saved templates yet.<br />Save your first one to launch it instantly later.
          </div>
        )}
      </div>

      <h2 className="mt-12 mb-4 flex items-center gap-2 font-display text-xl text-ink">
        <Globe size={18} className="text-success" /> Community Templates
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {community.length === 0 ? (
          ['LAMP Stack', 'Node + Mongo', 'Django + Postgres'].map((n, i) => (
            <div key={n} className="glass grad-border lift rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-ink">{n}</h3>
                <span className="rounded-md bg-success/15 px-2 py-0.5 text-xs text-success">★ {(4.6 + i * 0.1).toFixed(1)}</span>
              </div>
              <p className="mt-1 text-xs text-muted">by orbit-community</p>
              <button onClick={() => toast.launch('Launching', n)} className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg bg-orbit/90 py-2 text-sm text-white">
                <Play size={14} /> Launch
              </button>
            </div>
          ))
        ) : (
          community.map((t) => <VaultCard key={t.id} t={t} community onLaunch={() => toast.launch('Launching', t.name)} />)
        )}
      </div>

      {/* save modal */}
      <AnimatePresence>
        {modal && (
          <motion.div className="fixed inset-0 z-[85] grid place-items-center bg-black/60 p-4 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setModal(false)}>
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-strong w-full max-w-md rounded-2xl p-6"
            >
              <div className="mb-5 flex items-center justify-between">
                <h2 className="font-display text-xl text-ink">Save Template</h2>
                <button onClick={() => setModal(false)} className="text-muted hover:text-ink"><X size={18} /></button>
              </div>
              <label className="text-sm text-muted">Name</label>
              <input autoFocus value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="My nginx stack" className="mb-4 mt-1.5 w-full rounded-xl border border-hairline bg-surface2/60 px-4 py-2.5 text-sm text-ink outline-none focus:border-active" />
              <label className="text-sm text-muted">Type</label>
              <div className="mb-4 mt-1.5 flex gap-2">
                {['docker', 'compose', 'kubernetes'].map((tp) => (
                  <button key={tp} onClick={() => setForm({ ...form, type: tp })} className={`flex-1 rounded-lg border px-3 py-2 text-sm capitalize ${form.type === tp ? 'border-active bg-orbit/15 text-ink' : 'border-hairline text-muted'}`}>{tp}</button>
                ))}
              </div>
              <label className="text-sm text-muted">Tags (comma-separated)</label>
              <input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} className="mb-6 mt-1.5 w-full rounded-xl border border-hairline bg-surface2/60 px-4 py-2.5 text-sm text-ink outline-none focus:border-active" />
              <button onClick={save} className="cta-glow w-full rounded-xl bg-orbit py-3 font-medium text-white">Save to Vault</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </DashboardShell>
  );
}

function VaultCard({ t, onRemove, onLaunch, community }: { t: any; onRemove?: () => void; onLaunch?: () => void; community?: boolean }) {
  const Icon = TYPE_ICON[t.type] ?? Box;
  return (
    <div className="glass grad-border lift rounded-2xl p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-orbit/15 text-orbit"><Icon size={16} /></span>
          <h3 className="font-display text-ink">{t.name}</h3>
        </div>
        <span className="rounded-md bg-orbit/15 px-2 py-0.5 text-xs text-orbit">{t.type}</span>
      </div>
      {community && t.user && <p className="mt-2 text-xs text-muted">by {t.user.username} · ★ {t.rating}</p>}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {(t.tags ?? []).map((tag: string) => (
          <span key={tag} className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] text-muted">{tag}</span>
        ))}
      </div>
      <div className="mt-4 flex gap-2">
        <button onClick={onLaunch} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-orbit/90 py-2 text-sm text-white transition-transform hover:scale-[1.02]">
          <Play size={14} /> Launch
        </button>
        {onRemove && (
          <button onClick={onRemove} className="rounded-lg border border-hairline px-3 text-danger/70 transition-colors hover:text-danger">
            <Trash2 size={15} />
          </button>
        )}
      </div>
    </div>
  );
}
