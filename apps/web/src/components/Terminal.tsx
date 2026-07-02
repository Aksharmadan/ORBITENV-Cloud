'use client';

import { useEffect, useRef } from 'react';
import { WS_URL, tokenStore } from '@/lib/api';
import '@xterm/xterm/css/xterm.css';

/**
 * xterm.js wrapper bridged to the API's WS terminal endpoint.
 * Dark theme, JetBrains Mono, fit-to-container, copy-on-select, paste support.
 */
export default function Terminal({ envId }: { envId: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let dispose = () => {};
    let active = true;

    (async () => {
      const { Terminal: XTerm } = await import('@xterm/xterm');
      const { FitAddon } = await import('@xterm/addon-fit');
      if (!active || !ref.current) return;

      const term = new XTerm({
        cursorBlink: true,
        fontFamily: 'var(--font-jetbrains), monospace',
        fontSize: 13,
        theme: {
          background: '#0A0A0A',
          foreground: '#E5E7EB',
          cursor: '#3B82F6',
          green: '#22D3EE',
          blue: '#3B82F6',
        },
      });
      const fit = new FitAddon();
      term.loadAddon(fit);
      term.open(ref.current);
      fit.fit();

      const token = tokenStore.get() ?? '';
      if (token.startsWith('orbit_demo_')) {
        term.writeln('\x1b[36mORBITENV simulated shell\x1b[0m');
        term.writeln('Docker daemon is offline, so this preview is running in local demo mode.');
        term.write('\r\norbit@demo:~$ ');
        let line = '';
        term.onData((data) => {
          if (data === '\r') {
            const command = line.trim();
            line = '';
            term.write('\r\n');
            if (command === 'clear') {
              term.clear();
            } else if (command === 'docker ps') {
              term.writeln('CONTAINER ID   IMAGE     STATUS          PORTS                 NAMES');
              term.writeln('demo123456789   nginx     Up 2 minutes    0.0.0.0:80->80/tcp   nginx-orbit');
            } else if (command === 'kubectl get pods') {
              term.writeln('NAME                         READY   STATUS    RESTARTS   AGE');
              term.writeln('nginx-demo-7d9f5c8b6f-x2q9m   1/1     Running   0          2m');
            } else if (command) {
              term.writeln(`demo: ${command}`);
            }
            term.write('orbit@demo:~$ ');
          } else if (data === '\u007f') {
            if (line.length) {
              line = line.slice(0, -1);
              term.write('\b \b');
            }
          } else {
            line += data;
            term.write(data);
          }
        });
        dispose = () => term.dispose();
        return;
      }

      const ws = new WebSocket(`${WS_URL}/ws/terminal/${envId}?token=${token}`);
      ws.binaryType = 'arraybuffer';

      ws.onopen = () => {
        term.writeln('\x1b[90mconnecting...\x1b[0m');
        sendResize();
      };
      ws.onmessage = (e) => {
        const data = typeof e.data === 'string' ? e.data : new TextDecoder().decode(e.data);
        term.write(data);
      };
      ws.onclose = () => term.writeln('\r\n\x1b[31m● connection closed\x1b[0m');

      term.onData((d) => ws.readyState === WebSocket.OPEN && ws.send(d));

      function sendResize() {
        if (ws.readyState === WebSocket.OPEN)
          ws.send(JSON.stringify({ __resize__: { cols: term.cols, rows: term.rows } }));
      }

      // copy on select
      term.onSelectionChange(() => {
        const sel = term.getSelection();
        if (sel) navigator.clipboard?.writeText(sel).catch(() => {});
      });

      const onResize = () => {
        fit.fit();
        sendResize();
      };
      window.addEventListener('resize', onResize);

      dispose = () => {
        window.removeEventListener('resize', onResize);
        ws.close();
        term.dispose();
      };
    })();

    return () => {
      active = false;
      dispose();
    };
  }, [envId]);

  return <div ref={ref} className="h-full w-full overflow-hidden rounded-xl bg-[#0A0A0A]" />;
}
