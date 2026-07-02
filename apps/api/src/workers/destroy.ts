import { Worker } from 'bullmq';
import { prisma } from '@orbitenv/db';
import { bullConnection, clearEnvTtl } from '../lib/redis';
import { docker } from '../lib/docker';
import { emitToUser } from '../lib/events';
import type { DestroyJob } from '../queue';

/** Destroy worker — stops and removes a container, marks the env destroyed,
 *  and notifies the browser to play the destruction animation. */
export const destroyWorker = new Worker<DestroyJob>(
  'destroy',
  async (job) => {
    const { envId, reason } = job.data;
    const env = await prisma.environment.findUnique({ where: { id: envId } });
    if (!env || env.status === 'destroyed') return;

    await prisma.environment.update({ where: { id: envId }, data: { status: 'destroying' } });
    emitToUser(env.userId, 'env:destroying', { envId });

    if (env.containerId && !env.containerId.startsWith('sim-')) {
      try {
        const container = docker.getContainer(env.containerId);
        await container.stop({ t: 2 }).catch(() => {});
        await container.remove({ force: true }).catch(() => {});
      } catch (err) {
        console.warn(`[destroy] container removal warning: ${(err as Error).message}`);
      }
    }

    await clearEnvTtl(envId);
    await prisma.environment.update({
      where: { id: envId },
      data: { status: 'destroyed', destroyedAt: new Date() },
    });
    emitToUser(env.userId, 'env:destroyed', { envId, name: env.name, reason });
  },
  { connection: bullConnection, concurrency: 4 }
);
