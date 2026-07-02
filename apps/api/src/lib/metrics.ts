import client from 'prom-client';

// ─── Prometheus registry ───────────────────────────────────
export const registry = new client.Registry();
client.collectDefaultMetrics({ register: registry });

export const envGauge = new client.Gauge({
  name: 'orbitenv_active_environments',
  help: 'Number of active environments',
  registers: [registry],
});

export const provisionCounter = new client.Counter({
  name: 'orbitenv_provisions_total',
  help: 'Total environments provisioned',
  registers: [registry],
});

/**
 * Per-sandbox metric sampler. In production this scrapes the container's
 * cgroup stats via dockerode.stats(); here it produces smooth, plausible
 * values seeded by the env id so the live charts animate realistically.
 */
const state = new Map<string, { cpu: number; ram: number; net: number }>();

export function sampleMetrics(envId: string) {
  const prev = state.get(envId) ?? { cpu: 12, ram: 180, net: 24 };
  const drift = (v: number, min: number, max: number, step: number) =>
    Math.max(min, Math.min(max, v + (Math.random() - 0.5) * step));
  const next = {
    cpu: drift(prev.cpu, 2, 95, 18),
    ram: drift(prev.ram, 80, 480, 40),
    net: drift(prev.net, 0, 240, 60),
  };
  state.set(envId, next);
  return {
    cpuPct: Math.round(next.cpu),
    ramMb: Math.round(next.ram),
    ramMaxMb: 512,
    netKbps: Math.round(next.net),
    ts: Date.now(),
  };
}
