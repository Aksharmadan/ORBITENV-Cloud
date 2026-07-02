'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Box, Layers, Network, FileCode, ArrowRight, ArrowLeft, Check } from 'lucide-react';
import DashboardShell from '@/components/DashboardShell';
import ProvisioningLoader from '@/components/ProvisioningLoader';
import { api } from '@/lib/api';
import { fmtTime } from '@/lib/format';
import { useToast } from '@/lib/toast';

const TYPES = [
  { id: 'docker', name: 'Docker Container', icon: Box, desc: 'A single container from any base image.', tag: 'Beginner' },
  { id: 'compose', name: 'Docker Compose Stack', icon: Layers, desc: 'Multi-service stack from a compose file.', tag: 'Intermediate' },
  { id: 'kubernetes', name: 'Kubernetes (K3s)', icon: Network, desc: 'A lightweight cluster with kubectl.', tag: 'Advanced' },
  { id: 'custom', name: 'Custom Dockerfile', icon: FileCode, desc: 'Build and run your own Dockerfile.', tag: 'Advanced' },
];

const IMAGES = ['ubuntu:22.04', 'nginx', 'node:18', 'python:3.11', 'alpine', 'postgres:15'];
const TEMPLATES = ['LAMP', 'Node + Mongo', 'Django + Postgres'];
const TTL_OPTIONS = [900, 1800, 3600, 7200, 14400];

export default function NewEnvironment() {
  const router = useRouter();
  const toast = useToast();
  const [step, setStep] = useState(1);
  const [type, setType] = useState('docker');
  const [image, setImage] = useState('ubuntu:22.04');
  const [nodes, setNodes] = useState(1);
  const [namespace, setNamespace] = useState('default');
  const [template, setTemplate] = useState('Node + Mongo');
  const [ttl, setTtl] = useState(1800);
  const [provisioning, setProvisioning] = useState(false);
  const [newId, setNewId] = useState<string | null>(null);

  async function provision() {
    setStep(4);
    setProvisioning(true);
    try {
      const apiType = type === 'custom' ? 'docker' : (type as any);
      const config =
        apiType === 'kubernetes' ? { nodes, namespace } : apiType === 'compose' ? { template } : undefined;
      const { environment } = await api.createEnv({ type: apiType, image: apiType === 'docker' ? image : undefined, config, ttlSeconds: ttl });
      setNewId(environment.id);
      toast.launch('Environment provisioned', `${environment.name ?? 'Your environment'} is ready.`);
    } catch (e) {
      toast.error('Provisioning failed', (e as Error).message);
      setProvisioning(false);
      setStep(3);
    }
  }

  if (provisioning) {
    return <ProvisioningLoader onDone={() => router.push(newId ? `/environments/${newId}` : '/dashboard')} />;
  }

  return (
    <DashboardShell>
      <div className="mx-auto max-w-3xl">
        <h1 className="font-display text-3xl text-ink">New Environment</h1>
        <Stepper step={step} />

        <AnimatePresence mode="wait">
          {step === 1 && (
            <Pane key="1">
              <h2 className="mb-4 font-display text-xl text-ink">Choose type</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {TYPES.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setType(t.id)}
                    className={`glass rounded-2xl p-5 text-left transition-all ${
                      type === t.id ? 'shadow-glow ring-1 ring-active' : 'glow-ring'
                    }`}
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span className="grid h-11 w-11 place-items-center rounded-xl bg-orbit/15 text-orbit">
                        <t.icon size={22} />
                      </span>
                      <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] uppercase tracking-wider text-muted">{t.tag}</span>
                    </div>
                    <h3 className="font-display text-ink">{t.name}</h3>
                    <p className="mt-1 text-sm text-muted">{t.desc}</p>
                  </button>
                ))}
              </div>
            </Pane>
          )}

          {step === 2 && (
            <Pane key="2">
              <h2 className="mb-4 font-display text-xl text-ink">Configure</h2>
              {(type === 'docker' || type === 'custom') && (
                <div>
                  <label className="text-sm text-muted">Base image</label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {IMAGES.map((img) => (
                      <button
                        key={img}
                        onClick={() => setImage(img)}
                        className={`rounded-lg border px-3 py-2 font-mono text-sm transition-all ${
                          image === img ? 'border-active bg-orbit/15 text-ink' : 'border-hairline text-muted hover:text-ink'
                        }`}
                      >
                        {img}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {type === 'kubernetes' && (
                <div className="space-y-5">
                  <div>
                    <label className="text-sm text-muted">Nodes: {nodes}</label>
                    <input type="range" min={1} max={3} value={nodes} onChange={(e) => setNodes(+e.target.value)} className="mt-2 w-full accent-blue-500" />
                  </div>
                  <div>
                    <label className="text-sm text-muted">Namespace</label>
                    <input
                      value={namespace}
                      onChange={(e) => setNamespace(e.target.value)}
                      className="mt-2 w-full rounded-xl border border-hairline bg-surface2/60 px-4 py-2.5 font-mono text-sm text-ink outline-none focus:border-active"
                    />
                  </div>
                  <p className="text-xs text-muted">Pre-installed: kubectl · helm · k9s</p>
                </div>
              )}
              {type === 'compose' && (
                <div>
                  <label className="text-sm text-muted">Template</label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {TEMPLATES.map((t) => (
                      <button
                        key={t}
                        onClick={() => setTemplate(t)}
                        className={`rounded-lg border px-3 py-2 text-sm transition-all ${
                          template === t ? 'border-active bg-orbit/15 text-ink' : 'border-hairline text-muted hover:text-ink'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </Pane>
          )}

          {step === 3 && (
            <Pane key="3">
              <h2 className="mb-4 font-display text-xl text-ink">Set lifetime</h2>
              <div className="flex flex-wrap gap-2">
                {TTL_OPTIONS.map((t) => (
                  <button
                    key={t}
                    onClick={() => setTtl(t)}
                    className={`rounded-xl border px-5 py-3 font-mono transition-all ${
                      ttl === t ? 'border-active bg-orbit/15 text-ink' : 'border-hairline text-muted hover:text-ink'
                    }`}
                  >
                    {t < 3600 ? `${t / 60}min` : `${t / 3600}hr`}
                  </button>
                ))}
              </div>
              <p className="mt-4 font-mono text-sm text-muted">
                Auto-destroy in <span className="text-orbit">{fmtTime(ttl)}</span>
              </p>
              {ttl > 7200 && (
                <p className="mt-3 rounded-xl border border-warning/40 bg-warning/10 p-3 text-sm text-warning">
                  Long-lived environments consume resources. Please destroy when done.
                </p>
              )}
            </Pane>
          )}
        </AnimatePresence>

        {/* nav */}
        <div className="mt-8 flex items-center justify-between">
          <button
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            disabled={step === 1}
            className="flex items-center gap-1.5 rounded-xl border border-hairline px-5 py-2.5 text-sm text-muted disabled:opacity-40 hover:text-ink"
          >
            <ArrowLeft size={16} /> Back
          </button>
          {step < 3 ? (
            <button onClick={() => setStep((s) => s + 1)} className="cta-glow flex items-center gap-1.5 rounded-xl bg-orbit px-6 py-2.5 text-sm font-medium text-white">
              Next <ArrowRight size={16} />
            </button>
          ) : (
            <button onClick={provision} className="cta-glow flex items-center gap-1.5 rounded-xl bg-orbit px-6 py-2.5 text-sm font-medium text-white">
              <Check size={16} /> Provision
            </button>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}

function Stepper({ step }: { step: number }) {
  const labels = ['Type', 'Configure', 'Lifetime', 'Provision'];
  return (
    <div className="mb-8 mt-6 flex items-center gap-2">
      {labels.map((l, i) => (
        <div key={l} className="flex items-center gap-2">
          <span
            className={`grid h-7 w-7 place-items-center rounded-full text-xs ${
              step > i ? 'bg-orbit text-white' : 'border border-hairline text-muted'
            }`}
          >
            {step > i + 1 ? <Check size={13} /> : i + 1}
          </span>
          <span className={`text-sm ${step === i + 1 ? 'text-ink' : 'text-muted'}`}>{l}</span>
          {i < labels.length - 1 && <span className="mx-1 h-px w-6 bg-hairline" />}
        </div>
      ))}
    </div>
  );
}

function Pane({ children }: { children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }}>
      {children}
    </motion.div>
  );
}
