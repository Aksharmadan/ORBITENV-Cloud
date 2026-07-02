// Standalone worker process: provisioning, destruction, and TTL expiry.
// Run with: npm run worker -w @orbitenv/api
import { provisionWorker } from './provision';
import { destroyWorker } from './destroy';
import { startTtlWatcher } from './ttl-watcher';

startTtlWatcher();

provisionWorker.on('completed', (job) => console.log(`[provision] done ${job.data.envId}`));
provisionWorker.on('failed', (job, err) => console.error(`[provision] failed`, err.message));
destroyWorker.on('completed', (job) => console.log(`[destroy] done ${job.data.envId}`));

console.log('⚙️  ORBITENV workers online');
