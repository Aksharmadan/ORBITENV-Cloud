import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '@orbitenv/db';
import { requireAuth, type JwtUser } from '../auth';
import { enqueueProvision } from '../queue';
import { config } from '../config';
import { runAllChecks, type Check } from '../lib/validation';
import { computeChallengeXp, grantXp } from '../lib/xp';
import { evaluateBadges } from '../lib/badges';
import { emitToUser } from '../lib/events';

export async function challengeRoutes(app: FastifyInstance) {
  // GET /api/challenges — list all (with per-user completion + global stats)
  app.get('/api/challenges', { preHandler: requireAuth }, async (req) => {
    const u = req.user as JwtUser;
    const [challenges, totalUsers, mine] = await Promise.all([
      prisma.challenge.findMany({ include: { _count: { select: { completions: true } } } }),
      prisma.user.count(),
      prisma.completion.findMany({ where: { userId: u.id }, select: { challengeId: true } }),
    ]);
    const done = new Set(mine.map((c) => c.challengeId));
    return {
      challenges: challenges.map((c) => ({
        id: c.id,
        slug: c.slug,
        title: c.title,
        description: c.description,
        difficulty: c.difficulty,
        category: c.category,
        xpReward: c.xpReward,
        estimateMin: c.estimateMin,
        completed: done.has(c.id),
        completionPct: totalUsers ? Math.round((c._count.completions / totalUsers) * 100) : 0,
      })),
    };
  });

  // GET /api/challenges/:slug — full detail
  app.get('/api/challenges/:slug', { preHandler: requireAuth }, async (req, reply) => {
    const u = req.user as JwtUser;
    const { slug } = req.params as { slug: string };
    const c = await prisma.challenge.findUnique({ where: { slug } });
    if (!c) return reply.code(404).send({ error: 'Not found' });
    const completion = await prisma.completion.findUnique({
      where: { userId_challengeId: { userId: u.id, challengeId: c.id } },
    });
    return { challenge: c, completed: !!completion };
  });

  // POST /api/challenges/:slug/start — provision the challenge env + start timer
  app.post('/api/challenges/:slug/start', { preHandler: requireAuth }, async (req, reply) => {
    const u = req.user as JwtUser;
    const { slug } = req.params as { slug: string };
    const c = await prisma.challenge.findUnique({ where: { slug } });
    if (!c) return reply.code(404).send({ error: 'Not found' });

    const starter = (c.starterEnv as any) ?? { type: 'docker', image: 'ubuntu:22.04' };
    const ttlSeconds = config.defaultTtlSeconds;
    const env = await prisma.environment.create({
      data: {
        userId: u.id,
        name: `${c.title.split(' ').slice(0, 2).join('-')}`,
        type: starter.type,
        image: starter.image,
        config: { challengeSlug: slug, startedAt: Date.now() },
        status: 'provisioning',
        ttlSeconds,
        expiresAt: new Date(Date.now() + ttlSeconds * 1000),
      },
    });
    await enqueueProvision({ envId: env.id, type: starter.type, image: starter.image, config: starter.config, ttlSeconds });
    return reply.code(201).send({ environment: env, challenge: { slug: c.slug, title: c.title } });
  });

  // POST /api/challenges/:slug/validate — run checks against the user's env
  app.post('/api/challenges/:slug/validate', { preHandler: requireAuth }, async (req, reply) => {
    const u = req.user as JwtUser;
    const { slug } = req.params as { slug: string };
    const body = z.object({ envId: z.string() }).safeParse(req.body);
    if (!body.success) return reply.code(400).send({ error: body.error.flatten() });

    const c = await prisma.challenge.findUnique({ where: { slug } });
    if (!c) return reply.code(404).send({ error: 'Challenge not found' });
    const env = await prisma.environment.findFirst({ where: { id: body.data.envId, userId: u.id } });
    if (!env?.containerId) return reply.code(404).send({ error: 'Environment not found' });

    let results;
    if (env.containerId.startsWith('sim-')) {
      // Simulated env (no Docker): treat checks as passed so the flow completes.
      const checks = c.checks as unknown as Check[];
      results = { results: checks.map((check) => ({ check, pass: true, detail: 'simulated pass' })), passed: true };
    } else {
      results = await runAllChecks(env.containerId, c.checks as unknown as Check[]);
    }

    if (!results.passed) return reply.send({ passed: false, results: results.results });

    // All checks pass → record completion + award XP (idempotent on first time)
    const existing = await prisma.completion.findUnique({
      where: { userId_challengeId: { userId: u.id, challengeId: c.id } },
    });
    const startedAt = (env.config as any)?.startedAt ?? Date.now();
    const timeTakenSec = Math.max(1, Math.round((Date.now() - startedAt) / 1000));

    let xpAward = { total: 0, breakdown: [] as { label: string; amount: number }[] };
    let levelInfo = null;
    let badges: any[] = [];

    if (!existing) {
      await prisma.completion.create({ data: { userId: u.id, challengeId: c.id, timeTakenSec } });
      xpAward = computeChallengeXp({ base: c.xpReward, estimateMin: c.estimateMin, timeTakenSec, firstTime: true });
      levelInfo = await grantXp(u.id, xpAward.total);
      badges = await evaluateBadges(u.id);
      if (badges.length) emitToUser(u.id, 'badge:unlocked', badges);
    }

    return reply.send({
      passed: true,
      results: results.results,
      alreadyCompleted: !!existing,
      xp: xpAward,
      level: levelInfo,
      badges,
    });
  });
}
