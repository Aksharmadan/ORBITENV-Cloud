import IORedis from 'ioredis';
import { config } from '../config';
import { enqueueDestroy } from '../queue';

/**
 * Listens for Redis key-expiry events. When `env:ttl:{id}` expires, the
 * environment's lifetime is up — enqueue a destroy job.
 * Requires Redis started with: --notify-keyspace-events Ex
 */
export function startTtlWatcher() {
  const sub = new IORedis(config.redisUrl, { maxRetriesPerRequest: null });
  const channel = '__keyevent@0__:expired';
  sub.subscribe(channel, (err) => {
    if (err) console.error('[ttl-watcher] subscribe failed', err.message);
    else console.log('[ttl-watcher] watching for environment TTL expiry');
  });
  sub.on('message', async (_chan, key) => {
    const match = key.match(/^env:ttl:(.+)$/);
    if (match) {
      const envId = match[1];
      console.log(`[ttl-watcher] TTL expired for ${envId} — destroying`);
      await enqueueDestroy({ envId, reason: 'ttl' });
    }
  });
}
