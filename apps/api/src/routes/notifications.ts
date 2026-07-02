import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '@orbitenv/db';
import { requireAuth, type JwtUser } from '../auth';

export async function notificationRoutes(app: FastifyInstance) {
  app.addHook('preHandler', requireAuth);

  // GET /api/notifications — paginated, newest first
  app.get('/api/notifications', async (req) => {
    const u = req.user as JwtUser;
    const { cursor } = req.query as { cursor?: string };
    const items = await prisma.notification.findMany({
      where: { userId: u.id },
      orderBy: { createdAt: 'desc' },
      take: 20,
      ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
    });
    const unread = await prisma.notification.count({ where: { userId: u.id, read: false } });
    return { items, unread, nextCursor: items.length === 20 ? items[items.length - 1].id : null };
  });

  // PATCH /api/notifications/:id/read
  app.patch('/api/notifications/:id/read', async (req, reply) => {
    const u = req.user as JwtUser;
    const { id } = req.params as { id: string };
    const n = await prisma.notification.findFirst({ where: { id, userId: u.id } });
    if (!n) return reply.code(404).send({ error: 'Not found' });
    await prisma.notification.update({ where: { id }, data: { read: true } });
    return { ok: true };
  });

  // POST /api/notifications/read-all
  app.post('/api/notifications/read-all', async (req) => {
    const u = req.user as JwtUser;
    await prisma.notification.updateMany({ where: { userId: u.id, read: false }, data: { read: true } });
    return { ok: true };
  });

  // GET/PATCH preferences (stored client-side for now; echo a sane default)
  app.get('/api/notifications/preferences', async () => ({
    preferences: {
      env_expiring: { inApp: true, email: false },
      badge_earned: { inApp: true, email: true },
      leaderboard: { inApp: true, email: false },
      weekly_digest: { inApp: false, email: true },
    },
  }));

  app.patch('/api/notifications/preferences', async (req, reply) => {
    const parsed = z.record(z.object({ inApp: z.boolean(), email: z.boolean() })).safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });
    return { preferences: parsed.data };
  });
}
