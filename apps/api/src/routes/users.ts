import type { FastifyInstance } from 'fastify';
import { prisma } from '@orbitenv/db';
import { requireAuth, type JwtUser } from '../auth';
import { xpProgress } from '../lib/xp';

const SKILL_CATEGORIES = ['docker', 'kubernetes', 'networking', 'security', 'cicd'];

export async function userRoutes(app: FastifyInstance) {
  // GET /api/users/me/stats — XP, level, skill radar, totals
  app.get('/api/users/me/stats', { preHandler: requireAuth }, async (req) => {
    const u = req.user as JwtUser;
    const [user, completions, envCount, totalChallenges, badgeCount] = await Promise.all([
      prisma.user.findUniqueOrThrow({ where: { id: u.id } }),
      prisma.completion.findMany({ where: { userId: u.id }, include: { challenge: true } }),
      prisma.environment.count({ where: { userId: u.id } }),
      prisma.challenge.count(),
      prisma.userBadge.count({ where: { userId: u.id } }),
    ]);

    // skill score per category = completed / available, scaled 0-100
    const byCat: Record<string, { done: number; total: number }> = {};
    for (const c of SKILL_CATEGORIES) byCat[c] = { done: 0, total: 0 };
    const allByCat = await prisma.challenge.groupBy({ by: ['category'], _count: { _all: true } });
    for (const g of allByCat) if (byCat[g.category]) byCat[g.category].total = g._count._all;
    for (const c of completions) if (byCat[c.challenge.category]) byCat[c.challenge.category].done++;
    const skills = SKILL_CATEGORIES.map((cat) => ({
      axis: cat,
      value: byCat[cat].total ? Math.round((byCat[cat].done / byCat[cat].total) * 100) : 0,
    }));

    return {
      xp: user.xp,
      ...xpProgress(user.xp),
      streakDays: user.loginStreak,
      challengesCompleted: completions.length,
      totalChallenges,
      environmentsCreated: envCount,
      badges: badgeCount,
      skills,
    };
  });

  // GET /api/users/me/activity — recent completions + env events
  app.get('/api/users/me/activity', { preHandler: requireAuth }, async (req) => {
    const u = req.user as JwtUser;
    const [completions, envs] = await Promise.all([
      prisma.completion.findMany({ where: { userId: u.id }, include: { challenge: true }, orderBy: { completedAt: 'desc' }, take: 10 }),
      prisma.environment.findMany({ where: { userId: u.id }, orderBy: { createdAt: 'desc' }, take: 10 }),
    ]);
    const events = [
      ...completions.map((c) => ({ kind: 'completion', text: `Completed “${c.challenge.title}”`, xp: c.challenge.xpReward, at: c.completedAt })),
      ...envs.map((e) => ({ kind: 'env', text: `Launched ${e.name}`, at: e.createdAt })),
    ]
      .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
      .slice(0, 12);
    return { events };
  });

  // GET /api/users/:username — public profile
  app.get('/api/users/:username', async (req, reply) => {
    const { username } = req.params as { username: string };
    const user = await prisma.user.findUnique({
      where: { username },
      select: { id: true, username: true, displayName: true, bio: true, avatar: true, country: true, xp: true, level: true, createdAt: true, _count: { select: { completions: true, badges: true } } },
    });
    if (!user) return reply.code(404).send({ error: 'Not found' });
    return { user };
  });
}
