export function fmtTime(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const sec = s % 60;
  if (m >= 60) {
    const h = Math.floor(m / 60);
    return `${h}:${String(m % 60).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export function ttlColor(seconds: number): string {
  if (seconds < 300) return '#EF4444'; // red < 5min
  if (seconds < 600) return '#F59E0B'; // amber < 10min
  return '#3B82F6'; // orbit blue
}

export const DIFFICULTY_COLOR: Record<string, string> = {
  beginner: '#22D3EE',
  intermediate: '#F59E0B',
  advanced: '#EF4444',
};

export const CATEGORY_LABEL: Record<string, string> = {
  docker: 'Docker',
  kubernetes: 'Kubernetes',
  compose: 'Compose',
  cicd: 'CI/CD',
  security: 'Security',
};

export function levelFromXp(xp: number): number {
  let level = 1;
  while (Math.round(1000 * Math.pow(level + 1, 1.5)) <= xp) level++;
  return level;
}

export function xpProgress(xp: number) {
  const level = levelFromXp(xp);
  const cur = Math.round(1000 * Math.pow(level, 1.5));
  const next = Math.round(1000 * Math.pow(level + 1, 1.5));
  return { level, cur, next, pct: Math.min(100, Math.round(((xp - cur) / (next - cur)) * 100)) };
}
