import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwtPlugin from '@fastify/jwt';
import websocket from '@fastify/websocket';
import { Server as SocketServer } from 'socket.io';
import jwt from 'jsonwebtoken';

import { config } from './config';
import { authRoutes } from './auth';
import { environmentRoutes } from './routes/environments';
import { challengeRoutes } from './routes/challenges';
import { vaultRoutes } from './routes/vault';
import { leaderboardRoutes } from './routes/leaderboard';
import { aiRoutes } from './routes/ai';
import { notificationRoutes } from './routes/notifications';
import { userRoutes } from './routes/users';
import { terminalWs } from './ws/terminal';
import { setIo } from './lib/events';
import { registry } from './lib/metrics';
import { dockerReachable } from './lib/docker';

// Also run provisioning/destroy workers in-process for single-node dev.
import './workers/provision';
import './workers/destroy';
import { startTtlWatcher } from './workers/ttl-watcher';

async function main() {
  const app = Fastify({ logger: true });

  await app.register(cors, { origin: config.corsOrigin, credentials: true });
  await app.register(jwtPlugin, { secret: config.jwtSecret, sign: { expiresIn: config.jwtExpiresIn } });
  await app.register(websocket);

  // Health + Prometheus
  app.get('/health', async () => ({ ok: true, docker: await dockerReachable() }));
  app.get('/metrics', async (_req, reply) => {
    reply.header('Content-Type', registry.contentType);
    return registry.metrics();
  });

  // REST
  await app.register(authRoutes);
  await app.register(environmentRoutes);
  await app.register(challengeRoutes);
  await app.register(vaultRoutes);
  await app.register(leaderboardRoutes);
  await app.register(aiRoutes);
  await app.register(notificationRoutes);
  await app.register(userRoutes);

  // WS terminal (raw websocket for xterm.js byte stream)
  await app.register(terminalWs);

  await app.listen({ port: config.port, host: config.host });

  // Socket.io for lifecycle events (env:ready / env:destroyed / badge:unlocked)
  const io = new SocketServer(app.server, { cors: { origin: config.corsOrigin } });
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token ?? socket.handshake.query?.token;
      const decoded = jwt.verify(String(token), config.jwtSecret) as { id: string };
      socket.data.userId = decoded.id;
      socket.join(`user:${decoded.id}`);
      next();
    } catch {
      next(new Error('unauthorized'));
    }
  });
  setIo(io);

  startTtlWatcher();
  app.log.info(`🚀 ORBITENV API on :${config.port}  |  docker reachable: ${await dockerReachable()}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
