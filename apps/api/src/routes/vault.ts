import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '@orbitenv/db';
import { requireAuth, type JwtUser } from '../auth';

const saveSchema = z.object({
  name: z.string().min(1).max(60),
  type: z.enum(['docker', 'compose', 'kubernetes']),
  config: z.any(),
  tags: z.array(z.string()).default([]),
  isPublic: z.boolean().default(false),
});

export async function vaultRoutes(app: FastifyInstance) {
  app.addHook('preHandler', requireAuth);

  app.get('/api/vault', async (req) => {
    const u = req.user as JwtUser;
    const items = await prisma.vaultItem.findMany({ where: { userId: u.id }, orderBy: { createdAt: 'desc' } });
    return { items };
  });

  app.get('/api/vault/community', async () => {
    const items = await prisma.vaultItem.findMany({
      where: { isPublic: true },
      orderBy: { rating: 'desc' },
      take: 24,
      include: { user: { select: { username: true } } },
    });
    return { items };
  });

  app.post('/api/vault', async (req, reply) => {
    const u = req.user as JwtUser;
    const parsed = saveSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });
    const item = await prisma.vaultItem.create({ data: { userId: u.id, ...parsed.data } });
    return reply.code(201).send({ item });
  });

  app.delete('/api/vault/:id', async (req, reply) => {
    const u = req.user as JwtUser;
    const { id } = req.params as { id: string };
    const item = await prisma.vaultItem.findFirst({ where: { id, userId: u.id } });
    if (!item) return reply.code(404).send({ error: 'Not found' });
    await prisma.vaultItem.delete({ where: { id } });
    return { ok: true };
  });
}
