import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '@orbitenv/db';
import { requireAuth, type JwtUser } from '../auth';
import { enqueueProvision, enqueueDestroy } from '../queue';
import { getEnvTtlRemaining, setEnvTtl } from '../lib/redis';
import { config } from '../config';
import { grantXp } from '../lib/xp';
import { evaluateBadges } from '../lib/badges';
import { emitToUser } from '../lib/events';
import { sampleMetrics } from '../lib/metrics';

const createSchema = z.object({
  name: z.string().min(1).max(40).optional(),
  type: z.enum(['docker', 'compose', 'kubernetes']),
  image: z.string().optional(),
  config: z.any().optional(),
  ttlSeconds: z.number().int().min(300).max(14400).default(config.defaultTtlSeconds),
});

const ORBIT_NAMES = ['Orion', 'Vega', 'Lyra', 'Atlas', 'Nova', 'Halo', 'Pulsar', 'Quasar', 'Comet', 'Nebula'];
function callsign() {
  return `${ORBIT_NAMES[Math.floor(Math.random() * ORBIT_NAMES.length)]}-${Math.floor(Math.random() * 90 + 10)}`;
}

export async function environmentRoutes(app: FastifyInstance) {
  app.addHook('preHandler', requireAuth);

  // GET /api/environments — list user's envs
  app.get('/api/environments', async (req) => {
    const u = req.user as JwtUser;
    const envs = await prisma.environment.findMany({
      where: { userId: u.id },
      orderBy: { createdAt: 'desc' },
    });
    const withTtl = await Promise.all(
      envs.map(async (e) => ({ ...e, ttlRemaining: await getEnvTtlRemaining(e.id) }))
    );
    return { environments: withTtl };
  });

  // POST /api/environments — create + queue provisioning
  app.post('/api/environments', async (req, reply) => {
    const u = req.user as JwtUser;
    const parsed = createSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });

    const active = await prisma.environment.count({
      where: { userId: u.id, status: { in: ['provisioning', 'running'] } },
    });
    if (active >= config.maxActiveEnvsFree)
      return reply.code(429).send({ error: `Free tier limit: ${config.maxActiveEnvsFree} active environments.` });

    const { type, image, config: cfg, ttlSeconds, name } = parsed.data;
    const env = await prisma.environment.create({
      data: {
        userId: u.id,
        name: name ?? callsign(),
        type,
        image,
        config: cfg ?? undefined,
        status: 'provisioning',
        ttlSeconds,
        expiresAt: new Date(Date.now() + ttlSeconds * 1000),
      },
    });

    await enqueueProvision({ envId: env.id, type, image, config: cfg, ttlSeconds });

    // +10 XP for creating an environment, then re-check badges (First Deploy, Night Owl)
    await grantXp(u.id, 10);
    const awarded = await evaluateBadges(u.id);
    if (awarded.length) emitToUser(u.id, 'badge:unlocked', awarded);

    return reply.code(201).send({ environment: env });
  });

  // GET /api/environments/:id — details + metrics
  app.get('/api/environments/:id', async (req, reply) => {
    const u = req.user as JwtUser;
    const { id } = req.params as { id: string };
    const env = await prisma.environment.findFirst({ where: { id, userId: u.id } });
    if (!env) return reply.code(404).send({ error: 'Not found' });
    return {
      environment: { ...env, ttlRemaining: await getEnvTtlRemaining(env.id) },
      metrics: sampleMetrics(env.id),
    };
  });

  // GET /api/environments/:id/metrics — CPU/RAM/Network sample
  app.get('/api/environments/:id/metrics', async (req, reply) => {
    const u = req.user as JwtUser;
    const { id } = req.params as { id: string };
    const env = await prisma.environment.findFirst({ where: { id, userId: u.id } });
    if (!env) return reply.code(404).send({ error: 'Not found' });
    return sampleMetrics(env.id);
  });

  // DELETE /api/environments/:id — destroy now
  app.delete('/api/environments/:id', async (req, reply) => {
    const u = req.user as JwtUser;
    const { id } = req.params as { id: string };
    const env = await prisma.environment.findFirst({ where: { id, userId: u.id } });
    if (!env) return reply.code(404).send({ error: 'Not found' });
    await enqueueDestroy({ envId: env.id, reason: 'manual' });
    return { ok: true };
  });

  // PATCH /api/environments/:id/extend — add time
  app.patch('/api/environments/:id/extend', async (req, reply) => {
    const u = req.user as JwtUser;
    const { id } = req.params as { id: string };
    const body = z.object({ addSeconds: z.number().int().min(300).max(7200) }).safeParse(req.body);
    if (!body.success) return reply.code(400).send({ error: body.error.flatten() });

    const env = await prisma.environment.findFirst({ where: { id, userId: u.id } });
    if (!env || env.status !== 'running') return reply.code(404).send({ error: 'No running environment' });

    const remaining = await getEnvTtlRemaining(env.id);
    const next = remaining + body.data.addSeconds;
    await setEnvTtl(env.id, next);
    const expiresAt = new Date(Date.now() + next * 1000);
    await prisma.environment.update({ where: { id: env.id }, data: { expiresAt, ttlSeconds: next } });
    return { ttlRemaining: next, expiresAt };
  });
}
