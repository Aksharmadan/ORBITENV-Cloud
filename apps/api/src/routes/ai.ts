import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '@orbitenv/db';
import { requireAuth, type JwtUser } from '../auth';
import { redis } from '../lib/redis';

const FREE_DAILY = 5;

const bodySchema = z.object({
  slug: z.string(),
  message: z.string().min(1).max(2000),
  failingChecks: z.array(z.string()).optional(),
  terminalSnippet: z.string().max(4000).optional(),
});

/**
 * POST /api/ai/hint — Socratic DevOps copilot.
 * Rate-limited per plan via a daily Redis counter. If ANTHROPIC_API_KEY is set
 * it proxies Claude; otherwise it returns deterministic Socratic guidance so the
 * feature is always available. By design it never returns the full solution.
 */
export async function aiRoutes(app: FastifyInstance) {
  app.post('/api/ai/hint', { preHandler: requireAuth }, async (req, reply) => {
    const u = req.user as JwtUser;
    const parsed = bodySchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });

    // daily rate limit (free tier)
    const user = await prisma.user.findUnique({ where: { id: u.id } });
    const key = `ai:quota:${u.id}:${new Date().toISOString().slice(0, 10)}`;
    const used = Number((await redis.get(key)) ?? 0);
    if ((user?.plan ?? 'free') === 'free' && used >= FREE_DAILY) {
      return reply.code(429).send({ error: 'Daily AI hint limit reached. Upgrade to Pro for unlimited hints.' });
    }
    await redis.multi().incr(key).expire(key, 86_400).exec();

    const challenge = await prisma.challenge.findUnique({ where: { slug: parsed.data.slug } });
    const system = [
      'You are a senior DevOps mentor inside ORBITENV.',
      `The student is on the challenge: "${challenge?.title ?? parsed.data.slug}".`,
      challenge ? `Objectives: ${JSON.stringify(challenge.objectives)}.` : '',
      parsed.data.failingChecks?.length ? `Failing checks: ${parsed.data.failingChecks.join(', ')}.` : '',
      parsed.data.terminalSnippet ? `Recent terminal output:\n${parsed.data.terminalSnippet}` : '',
      'Guide with questions and small hints. NEVER give the full answer. Use the Socratic method. Max 150 words.',
    ]
      .filter(Boolean)
      .join('\n');

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (apiKey) {
      try {
        const res = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' },
          body: JSON.stringify({
            model: 'claude-sonnet-4-6',
            max_tokens: 300,
            system,
            messages: [{ role: 'user', content: parsed.data.message }],
          }),
        });
        const data: any = await res.json();
        const text = data?.content?.[0]?.text ?? localGuidance(parsed.data.message);
        return reply.send({ text, remaining: Math.max(0, FREE_DAILY - used - 1) });
      } catch {
        /* fall through to local guidance */
      }
    }
    return reply.send({ text: localGuidance(parsed.data.message), remaining: Math.max(0, FREE_DAILY - used - 1) });
  });
}

function localGuidance(q: string): string {
  const t = q.toLowerCase();
  if (t.includes('crash') || t.includes('backoff'))
    return 'Start with `kubectl describe pod <name>` — read the Events at the bottom. Then `kubectl logs <name> --previous` to see why the container exited. What does the last log line say?';
  if (t.includes('port') || t.includes('connect'))
    return 'Two questions: is the process actually listening inside the container (`ss -ltnp`), and did you publish the port to the host (`-p host:container`)? Which have you confirmed?';
  if (t.includes('build') || t.includes('dockerfile'))
    return 'Read the failing instruction — Docker names it in the output. Is the base tag valid and do your COPY paths exist in the build context? Which line does it stop on?';
  return 'Restate the goal in one sentence, then paste the exact command you ran and its output. The error message usually contains the fix — what does it literally say?';
}
