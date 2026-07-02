import type { FastifyInstance } from 'fastify';
import jwt from 'jsonwebtoken';
import { prisma } from '@orbitenv/db';
import { docker } from '../lib/docker';
import { config } from '../config';

/**
 * WS /ws/terminal/:id — bridges xterm.js to a container PTY via dockerode exec.
 *
 *  1. verify JWT from ?token=
 *  2. resolve the env's containerId
 *  3. exec /bin/bash with a TTY, attach stdin/stdout
 *  4. pipe both directions over the socket
 *  5. handle resize messages: {"__resize__":{cols,rows}}
 */
export async function terminalWs(app: FastifyInstance) {
  app.get('/ws/terminal/:id', { websocket: true }, async (socket, req) => {
    const { id } = req.params as { id: string };
    const token = (req.query as { token?: string }).token;

    let userId: string;
    try {
      const decoded = jwt.verify(token ?? '', config.jwtSecret) as { id: string };
      userId = decoded.id;
    } catch {
      socket.send('\r\n\x1b[31m✗ Unauthorized\x1b[0m\r\n');
      return socket.close();
    }

    const env = await prisma.environment.findFirst({ where: { id, userId } });
    if (!env) {
      socket.send('\r\n\x1b[31m✗ Environment not found\x1b[0m\r\n');
      return socket.close();
    }

    socket.send(`\x1b[36m◢ ORBITENV terminal — ${env.name} (${env.type})\x1b[0m\r\n`);

    // Simulated environment (Docker unreachable): provide a friendly fake shell.
    if (!env.containerId || env.containerId.startsWith('sim-')) {
      simulatedShell(socket, env.name);
      return;
    }

    try {
      const container = docker.getContainer(env.containerId);
      const exec = await container.exec({
        Cmd: ['/bin/sh', '-c', 'command -v bash >/dev/null && exec bash || exec sh'],
        AttachStdin: true,
        AttachStdout: true,
        AttachStderr: true,
        Tty: true,
      });
      const stream = await exec.start({ hijack: true, stdin: true });

      stream.on('data', (chunk: Buffer) => socket.send(chunk));
      stream.on('end', () => socket.close());

      socket.on('message', (raw: Buffer) => {
        const text = raw.toString('utf8');
        // resize control frames
        if (text.startsWith('{"__resize__"')) {
          try {
            const { __resize__ } = JSON.parse(text);
            exec.resize({ h: __resize__.rows, w: __resize__.cols }).catch(() => {});
            return;
          } catch {
            /* fall through to stdin */
          }
        }
        stream.write(text);
      });

      socket.on('close', () => stream.end());
    } catch (err) {
      socket.send(`\r\n\x1b[31m✗ ${(err as Error).message}\x1b[0m\r\n`);
      simulatedShell(socket, env.name);
    }
  });
}

/** Minimal interactive echo shell when no real container backs the env. */
function simulatedShell(socket: { send: (s: string) => void; on: (e: string, cb: (b: Buffer) => void) => void }, name: string) {
  const prompt = `\x1b[32morbit@${name}\x1b[0m:\x1b[34m~\x1b[0m$ `;
  socket.send('\x1b[90m(simulated shell — start the Docker/DinD stack for a real PTY)\x1b[0m\r\n');
  socket.send(prompt);
  let line = '';
  socket.on('message', (raw: Buffer) => {
    const s = raw.toString('utf8');
    if (s.startsWith('{"__resize__"')) return;
    for (const ch of s) {
      if (ch === '\r') {
        socket.send('\r\n' + fakeRun(line.trim()) + prompt);
        line = '';
      } else if (ch === '\x7f') {
        line = line.slice(0, -1);
        socket.send('\b \b');
      } else {
        line += ch;
        socket.send(ch);
      }
    }
  });
}

function fakeRun(cmd: string): string {
  if (!cmd) return '';
  if (cmd === 'ls') return 'Dockerfile  README.md  src\r\n';
  if (cmd === 'whoami') return 'orbit\r\n';
  if (cmd.startsWith('docker ps')) return 'CONTAINER ID   IMAGE     STATUS\r\n';
  if (cmd.startsWith('kubectl get')) return 'NAME    READY   STATUS    RESTARTS   AGE\r\n';
  if (cmd === 'help') return 'Try: ls, whoami, docker ps, kubectl get pods\r\n';
  return `${cmd}: simulated environment — connect the real stack to run this.\r\n`;
}
