'use client';

import { useEffect, useRef, useState } from 'react';

/** Faux live terminal that types a provisioning session — for the landing hero. */
const SCRIPT: { text: string; cls?: string; pause?: number }[] = [
  { text: '$ orbit launch --type docker --image nginx', cls: 'text-ink' },
  { text: '◢ allocating resources...', cls: 'text-muted', pause: 250 },
  { text: '◢ pulling nginx:latest ████████████ 100%', cls: 'text-muted' },
  { text: '◢ starting container · injecting PTY', cls: 'text-muted' },
  { text: '✓ environment Orion-7 ready in 28s', cls: 'text-success', pause: 250 },
  { text: '$ curl localhost:80', cls: 'text-ink' },
  { text: '<h1>Welcome to nginx!</h1>', cls: 'text-cyan-300' },
  { text: '✓ challenge passed · +150 XP', cls: 'text-amber-400', pause: 300 },
];

export default function LandingTerminal() {
  const [lines, setLines] = useState<{ text: string; cls?: string }[]>([]);
  const [typed, setTyped] = useState('');
  const idx = useRef(0);
  const char = useRef(0);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const i = idx.current;
      if (i >= SCRIPT.length) {
        timer = setTimeout(() => {
          setLines([]);
          setTyped('');
          idx.current = 0;
          char.current = 0;
          tick();
        }, 2600);
        return;
      }
      const cur = SCRIPT[i];
      if (char.current <= cur.text.length) {
        setTyped(cur.text.slice(0, char.current));
        char.current++;
        timer = setTimeout(tick, 18);
      } else {
        setLines((l) => [...l, { text: cur.text, cls: cur.cls }]);
        setTyped('');
        char.current = 0;
        idx.current++;
        timer = setTimeout(tick, cur.pause ?? 120);
      }
    };
    timer = setTimeout(tick, 600);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="glass-strong grad-border overflow-hidden rounded-2xl">
      <div className="flex items-center gap-2 border-b border-hairline px-4 py-2.5">
        <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
        <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
        <span className="h-3 w-3 rounded-full bg-[#28c840]" />
        <span className="ml-2 font-mono text-xs text-muted">orbit@orion-7 — bash</span>
      </div>
      <div className="h-64 space-y-1 overflow-hidden p-4 font-mono text-[13px] leading-relaxed">
        {lines.map((l, i) => (
          <div key={i} className={l.cls}>{l.text}</div>
        ))}
        {typed && (
          <div className={SCRIPT[idx.current]?.cls}>
            {typed}
            <span className="ml-0.5 inline-block h-3.5 w-1.5 translate-y-0.5 animate-pulse bg-orbit" />
          </div>
        )}
      </div>
    </div>
  );
}
