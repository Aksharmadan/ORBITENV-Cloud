import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '@orbitenv/db';
import { config } from '../config';

const registerSchema = z.object({
  email: z.string().email(),
  username: z.string().min(3).max(24),
  password: z.string().min(8),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export interface JwtUser {
  id: string;
  email: string;
  username: string;
}

/** Guard: require a valid JWT. Attaches request.user. */
export async function requireAuth(req: FastifyRequest, reply: FastifyReply) {
  try {
    await req.jwtVerify();
  } catch {
    reply.code(401).send({ error: 'Unauthorized' });
  }
}

export async function authRoutes(app: FastifyInstance) {
  app.post('/api/auth/register', async (req, reply) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });
    const { email, username, password } = parsed.data;

    const exists = await prisma.user.findFirst({ where: { OR: [{ email }, { username }] } });
    if (exists) return reply.code(409).send({ error: 'Email or username already in use' });

    const passwordHash = await bcrypt.hash(password, config.bcryptRounds);
    const user = await prisma.user.create({ data: { email, username, passwordHash } });
    const token = app.jwt.sign({ id: user.id, email, username });
    return reply.send({ token, user: { id: user.id, email, username, xp: 0, level: 1 } });
  });

  app.post('/api/auth/login', async (req, reply) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() });
    const { email, password } = parsed.data;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.passwordHash)))
      return reply.code(401).send({ error: 'Invalid credentials' });

    // daily login streak
    const now = new Date();
    const last = user.lastLoginAt;
    let streak = user.loginStreak;
    if (!last || daysBetween(last, now) >= 1) {
      streak = last && daysBetween(last, now) === 1 ? streak + 1 : 1;
    }
    await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: now, loginStreak: streak } });

    const token = app.jwt.sign({ id: user.id, email: user.email, username: user.username });
    return reply.send({
      token,
      user: { id: user.id, email: user.email, username: user.username, xp: user.xp, level: user.level },
    });
  });

  app.post('/api/auth/logout', async (_req, reply) => reply.send({ ok: true }));

  app.get('/api/auth/me', { preHandler: requireAuth }, async (req, reply) => {
    const u = req.user as JwtUser;
    const user = await prisma.user.findUnique({
      where: { id: u.id },
      select: { id: true, email: true, username: true, avatar: true, xp: true, level: true, loginStreak: true },
    });
    return reply.send({ user });
  });
}

function daysBetween(a: Date, b: Date) {
  return Math.floor((startOfDay(b) - startOfDay(a)) / 86_400_000);
}
function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}
