import { prisma } from '@orbitenv/db';

/** Re-evaluate all badge conditions for a user and award any newly-earned ones.
 *  Returns the list of badges awarded in this pass (for the unlock animation). */
export async function evaluateBadges(userId: string) {
  const [user, badges, completions, owned] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { id: userId } }),
    prisma.badge.findMany(),
    prisma.completion.findMany({ where: { userId }, include: { challenge: true } }),
    prisma.userBadge.findMany({ where: { userId } }),
  ]);

  const ownedIds = new Set(owned.map((b) => b.badgeId));
  const envCount = await prisma.environment.count({ where: { userId } });
  const envDestroyed = await prisma.environment.count({ where: { userId, status: 'destroyed' } });
  const awarded: typeof badges = [];

  for (const badge of badges) {
    if (ownedIds.has(badge.id)) continue;
    const c = badge.condition as Record<string, unknown>;
    let earned = false;

    switch (c.type) {
      case 'envCount':
        earned = envCount >= Number(c.threshold);
        break;
      case 'envDestroyed':
        earned = envDestroyed >= Number(c.threshold);
        break;
      case 'categoryCompletions':
        earned = completions.filter((x) => x.challenge.category === c.category).length >= Number(c.threshold);
        break;
      case 'slugCompleted':
        earned = completions.some((x) => x.challenge.slug === c.slug);
        break;
      case 'speedrun':
        earned = completions.some((x) => x.timeTakenSec <= Number(c.maxSeconds));
        break;
      case 'deployHourBetween': {
        const h = new Date().getHours();
        earned = envCount > 0 && h >= Number(c.from) && h < Number(c.to);
        break;
      }
    }

    if (earned) {
      await prisma.userBadge.create({ data: { userId, badgeId: badge.id } });
      awarded.push(badge);
    }
  }
  return awarded;
}
