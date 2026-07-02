'use client';

import { useEffect, useState } from 'react';
import { Area, AreaChart, ResponsiveContainer, YAxis } from 'recharts';
import { Cpu, MemoryStick, Activity } from 'lucide-react';
import { api } from '@/lib/api';

interface Point {
  t: number;
  cpu: number;
  ram: number;
  net: number;
}

/** Three live mini area-charts (CPU / RAM / Network), polling every 5s. */
export default function MetricsPanel({ envId }: { envId: string }) {
  const [series, setSeries] = useState<Point[]>([]);
  const [latest, setLatest] = useState({ cpuPct: 0, ramMb: 0, ramMaxMb: 512, netKbps: 0 });

  useEffect(() => {
    let active = true;
    async function tick() {
      try {
        const m = await api.envMetrics(envId);
        if (!active) return;
        setLatest(m);
        setSeries((s) => [...s.slice(-23), { t: m.ts, cpu: m.cpuPct, ram: m.ramMb, net: m.netKbps }]);
      } catch {
        /* ignore */
      }
    }
    tick();
    const id = setInterval(tick, 5000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, [envId]);

  return (
    <div className="space-y-4">
      <Metric
        icon={<Cpu size={15} />}
        label="CPU"
        value={`${latest.cpuPct}%`}
        color="#3B82F6"
        data={series.map((p) => ({ v: p.cpu }))}
      />
      <Metric
        icon={<MemoryStick size={15} />}
        label="Memory"
        value={`${latest.ramMb} / ${latest.ramMaxMb} MB`}
        color="#22D3EE"
        data={series.map((p) => ({ v: p.ram }))}
      />
      <Metric
        icon={<Activity size={15} />}
        label="Network"
        value={`${latest.netKbps} KB/s`}
        color="#A78BFA"
        data={series.map((p) => ({ v: p.net }))}
      />
    </div>
  );
}

function Metric({
  icon,
  label,
  value,
  color,
  data,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
  data: { v: number }[];
}) {
  const id = `grad-${label}`;
  return (
    <div className="glass rounded-xl p-3">
      <div className="mb-1 flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-xs text-muted">
          <span style={{ color }}>{icon}</span>
          {label}
        </span>
        <span className="font-mono text-sm" style={{ color }}>
          {value}
        </span>
      </div>
      <div className="h-12">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.5} />
                <stop offset="100%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <YAxis hide domain={[0, 'dataMax + 10']} />
            <Area type="monotone" dataKey="v" stroke={color} strokeWidth={2} fill={`url(#${id})`} isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
