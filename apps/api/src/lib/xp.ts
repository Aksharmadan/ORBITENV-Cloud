import { prisma } from '@orbitenv/db';

/** Level curve: xpForLevel(n) = 1000 * n^1.5 (cumulative XP to reach level n). */
export function xpForLevel(n: number): number {
  return Math.round(1000 * Math.pow(n, 1.5));
}

/** Highest level whose threshold the given XP satisfies. */
export function levelForXp(xp: number): number {
  let level = 1;
  while (xpForLevel(level + 1) <= xp) level++;
  return level;
}

export function xpProgress(xp: number) {
  const level = levelForXp(xp);
  const current = xpForLevel(level);
  const next = xpForLevel(level + 1);
  return {
    level,
    currentLevelXp: current,
    nextLevelXp: next,
    intoLevel: xp - current,
    levelSpan: next - current,
    pct: Math.min(100, Math.round(((xp - current) / (next - current)) * 100)),
  };
}

interface AwardOpts {
  base: number;
  estimateMin?: number;
  timeTakenSec?: number;
  firstTime?: boolean;
}

/** Compute XP for a challenge completion, applying speed and first-time bonuses. */
export function computeChallengeXp({ base, estimateMin, timeTakenSec, firstTime }: AwardOpts) {
  let total = base;
  const breakdown: { label: string; amount: number }[] = [{ label: 'Base reward', amount: base }];

  if (estimateMin && timeTakenSec && timeTakenSec < (estimateMin * 60) / 2) {
    const bonus = Math.round(base * 0.5);
    total += bonus;
    breakdown.push({ label: 'Speed bonus (+50%)', amount: bonus });
  }
  if (firstTime) {
    total += 100;
    breakdown.push({ label: 'First completion (+100)', amount: 100 });
  }
  return { total, breakdown };
}

/** Add XP to a user, recompute level, return the new state. */
export async function grantXp(userId: string, amount: number) {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  const newXp = user.xp + amount;
  const newLevel = levelForXp(newXp);
  const leveledUp = newLevel > user.level;
  await prisma.user.update({ where: { id: userId }, data: { xp: newXp, level: newLevel } });
  return { newXp, newLevel, leveledUp, previousLevel: user.level };
}
