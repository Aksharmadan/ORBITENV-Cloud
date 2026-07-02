import type { FastifyInstance } from 'fastify';
import { prisma } from '@orbitenv/db';
import { requireAuth, type JwtUser } from '../auth';

async function rankRows(take: number) {
  const users = await prisma.user.findMany({
    orderBy: { xp: 'desc' },
    take,
    select: {
      id: true,
      username: true,
      avatar: true,
      xp: true,
      level: true,
      _count: { select: { completions: true, badges: true } },
    },
  });
  return users.map((u, i) => ({
    rank: i + 1,
    id: u.id,
    username: u.username,
    avatar: u.avatar,
    xp: u.xp,
    level: u.level,
    challenges: u._count.completions,
    badges: u._count.badges,
  }));
}

export async function leaderboardRoutes(app: FastifyInstance) {
  // GET /api/leaderboard — top 100 all-time
  app.get('/api/leaderboard', async () => ({ leaderboard: await rankRows(100) }));

  // GET /api/leaderboard/weekly — top by completions in the last 7 days
  app.get('/api/leaderboard/weekly', async () => {
    const since = new Date(Date.now() - 7 * 86_400_000);
    const grouped = await prisma.completion.groupBy({
      by: ['userId'],
      where: { completedAt: { gte: since } },
      _count: { _all: true },
    });
    const ids = grouped.map((g) => g.userId);
    const users = await prisma.user.findMany({ where: { id: { in: ids } } });
    const byId = new Map(users.map((u) => [u.id, u]));
    const rows = grouped
      .map((g) => ({ user: byId.get(g.userId)!, weekly: g._count._all }))
      .filter((r) => r.user)
      .sort((a, b) => b.weekly - a.weekly)
      .slice(0, 100)
      .map((r, i) => ({
        rank: i + 1,
        id: r.user.id,
        username: r.user.username,
        xp: r.user.xp,
        level: r.user.level,
        weeklyCompletions: r.weekly,
      }));
    return { leaderboard: rows };
  });

  // GET /api/leaderboard/me — current user's rank
  app.get('/api/leaderboard/me', { preHandler: requireAuth }, async (req) => {
    const u = req.user as JwtUser;
    const me = await prisma.user.findUniqueOrThrow({
      where: { id: u.id },
      select: { id: true, username: true, xp: true, level: true, _count: { select: { completions: true, badges: true } } },
    });
    const ahead = await prisma.user.count({ where: { xp: { gt: me.xp } } });
    return {
      me: {
        rank: ahead + 1,
        id: me.id,
        username: me.username,
        xp: me.xp,
        level: me.level,
        challenges: me._count.completions,
        badges: me._count.badges,
      },
    };
  });
}
