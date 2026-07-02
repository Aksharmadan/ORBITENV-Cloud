import IORedis from 'ioredis';
import { config } from '../config';

// Shared connection for app logic.
export const redis = new IORedis(config.redisUrl, { maxRetriesPerRequest: null });

// BullMQ requires its own connection options.
export const bullConnection = { url: config.redisUrl };

/** Set an environment's TTL key. When it expires, Redis keyspace notification
 *  fires and the destroy worker picks it up. */
export async function setEnvTtl(envId: string, ttlSeconds: number) {
  await redis.set(`env:ttl:${envId}`, '1', 'EX', ttlSeconds);
}

export async function getEnvTtlRemaining(envId: string): Promise<number> {
  const ttl = await redis.ttl(`env:ttl:${envId}`);
  return ttl > 0 ? ttl : 0;
}

export async function clearEnvTtl(envId: string) {
  await redis.del(`env:ttl:${envId}`);
}
