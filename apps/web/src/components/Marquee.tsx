'use client';

/** Infinite horizontal marquee of tech the platform supports. Edge-faded. */
const ITEMS = ['Docker', 'Kubernetes', 'K3s', 'Helm', 'Terraform', 'GitHub Actions', 'NGINX', 'Prometheus', 'Redis', 'PostgreSQL', 'Compose', 'kubectl'];

export default function Marquee() {
  const row = [...ITEMS, ...ITEMS];
  return (
    <div className="relative overflow-hidden py-4" style={{ maskImage: 'linear-gradient(90deg, transparent, black 12%, black 88%, transparent)' }}>
      <div className="flex w-max animate-[marq_28s_linear_infinite] gap-10">
        {row.map((t, i) => (
          <span key={i} className="whitespace-nowrap font-mono text-sm uppercase tracking-widest text-muted/70">
            {t}
          </span>
        ))}
      </div>
      <style>{`@keyframes marq { to { transform: translateX(-50%); } }`}</style>
    </div>
  );
}
