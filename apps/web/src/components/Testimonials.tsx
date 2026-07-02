'use client';

import { TESTIMONIALS } from '@/lib/orbit-data';

/** Dual-row infinite testimonial marquee, edge-faded. */
export default function Testimonials() {
  const row = [...TESTIMONIALS, ...TESTIMONIALS];
  return (
    <div className="relative space-y-4 overflow-hidden" style={{ maskImage: 'linear-gradient(90deg, transparent, black 8%, black 92%, transparent)' }}>
      <div className="flex w-max animate-[tmarq_38s_linear_infinite] gap-4">
        {row.map((t, i) => <Card key={i} {...t} />)}
      </div>
      <div className="flex w-max animate-[tmarq2_44s_linear_infinite] gap-4">
        {row.reverse().map((t, i) => <Card key={i} {...t} />)}
      </div>
      <style>{`@keyframes tmarq { to { transform: translateX(-50%); } } @keyframes tmarq2 { from { transform: translateX(-50%); } to { transform: translateX(0); } }`}</style>
    </div>
  );
}

function Card({ name, role, quote }: { name: string; role: string; quote: string }) {
  return (
    <div className="glass w-80 shrink-0 rounded-2xl p-5">
      <p className="text-sm text-ink/90">“{quote}”</p>
      <div className="mt-4 flex items-center gap-2.5">
        <div className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-orbit to-blue-700 text-xs font-bold text-white">
          {name.slice(0, 1)}
        </div>
        <div>
          <p className="text-xs text-ink">{name}</p>
          <p className="text-[11px] text-muted">{role}</p>
        </div>
      </div>
    </div>
  );
}
