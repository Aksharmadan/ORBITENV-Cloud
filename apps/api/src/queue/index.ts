import { Queue } from 'bullmq';
import { bullConnection } from '../lib/redis';

export interface ProvisionJob {
  envId: string;
  type: 'docker' | 'compose' | 'kubernetes';
  image?: string;
  config?: unknown;
  ttlSeconds: number;
}

export interface DestroyJob {
  envId: string;
  reason: 'ttl' | 'manual';
}

export const provisionQueue = new Queue<ProvisionJob>('provision', { connection: bullConnection });
export const destroyQueue = new Queue<DestroyJob>('destroy', { connection: bullConnection });

export async function enqueueProvision(job: ProvisionJob) {
  return provisionQueue.add('provision', job, {
    attempts: 2,
    backoff: { type: 'exponential', delay: 2000 },
    removeOnComplete: true,
    removeOnFail: 50,
  });
}

export async function enqueueDestroy(job: DestroyJob) {
  return destroyQueue.add('destroy', job, { removeOnComplete: true, removeOnFail: 50 });
}
