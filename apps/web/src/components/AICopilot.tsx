'use client';

import { useRef, useState } from 'react';
import { Sparkles, Send, Loader2 } from 'lucide-react';
import { api } from '@/lib/api';

interface Msg { role: 'user' | 'assistant'; text: string }

/**
 * Socratic AI copilot. Hits POST /api/ai/hint when the backend is live;
 * otherwise streams a guidance response locally so the experience is intact.
 * Never reveals the full answer by design.
 */
export default function AICopilot({ slug, failing }: { slug: string; failing?: string[] }) {
  const [messages, setMessages] = useState<Msg[]>([
    { role: 'assistant', text: 'I won’t hand you the answer — but I’ll get you unstuck. What’s happening in your terminal?' },
  ]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  function streamLocal(full: string) {
    setBusy(true);
    setMessages((m) => [...m, { role: 'assistant', text: '' }]);
    let i = 0;
    const id = setInterval(() => {
      i += 2;
      setMessages((m) => {
        const copy = [...m];
        copy[copy.length - 1] = { role: 'assistant', text: full.slice(0, i) };
        return copy;
      });
      scrollRef.current?.scrollTo({ top: 1e6 });
      if (i >= full.length) {
        clearInterval(id);
        setBusy(false);
      }
    }, 12);
  }

  function localGuidance(q: string): string {
    const t = q.toLowerCase();
    if (t.includes('crash') || t.includes('backoff')) return 'Before changing anything: what does `kubectl describe pod <name>` say under Events? And what’s the last line of `kubectl logs <name> --previous`? The container is exiting for a reason — find that reason first.';
    if (t.includes('port') || t.includes('connect')) return 'Ask yourself two things: is the process actually listening inside the container (`ss -ltnp`), and did you publish the port to the host (`-p host:container`)? Which of those have you verified?';
    if (t.includes('build') || t.includes('dockerfile')) return 'Read the failing instruction in the build output — Docker names it. Is the base tag valid, and do your COPY paths exist relative to the build context? What line does it stop on?';
    return 'Good question. Restate the goal in one sentence, then tell me the exact command you ran and its output. Often the error message already contains the fix — what does it say literally?';
  }

  async function send() {
    const q = input.trim();
    if (!q || busy) return;
    setMessages((m) => [...m, { role: 'user', text: q }]);
    setInput('');
    try {
      // Try the live streaming endpoint; fall back to local guidance.
      const res = await (api as any).aiHint?.(slug, q, failing);
      if (res?.text) streamLocal(res.text);
      else streamLocal(localGuidance(q));
    } catch {
      streamLocal(localGuidance(q));
    }
  }

  return (
    <div className="glass rounded-2xl p-4">
      <div className="mb-3 flex items-center gap-2">
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-orbit/15 text-orbit"><Sparkles size={15} /></span>
        <span className="font-display text-sm text-ink">AI Copilot</span>
        <span className="ml-auto rounded-full bg-white/5 px-2 py-0.5 text-[10px] text-muted">Socratic mode</span>
      </div>
      <div ref={scrollRef} className="max-h-56 space-y-3 overflow-y-auto pr-1">
        {messages.map((m, i) => (
          <div key={i} className={`text-sm ${m.role === 'user' ? 'text-right' : ''}`}>
            <span className={`inline-block rounded-2xl px-3 py-2 ${m.role === 'user' ? 'bg-orbit/20 text-ink' : 'bg-white/5 text-ink/90'}`}>
              {m.text || '…'}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
          placeholder="Ask for a nudge…"
          className="flex-1 rounded-xl border border-hairline bg-surface2/60 px-3 py-2 text-sm text-ink outline-none focus:border-active"
        />
        <button onClick={send} disabled={busy} className="grid w-10 place-items-center rounded-xl bg-orbit text-white disabled:opacity-50">
          {busy ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
        </button>
      </div>
    </div>
  );
}
