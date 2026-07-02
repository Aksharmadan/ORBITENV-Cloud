export const config = {
  port: Number(process.env.API_PORT ?? 3001),
  host: process.env.API_HOST ?? '0.0.0.0',
  jwtSecret: process.env.JWT_SECRET ?? 'changeme-super-secret-key',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  bcryptRounds: Number(process.env.BCRYPT_ROUNDS ?? 10),
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:3000',
  redisUrl: process.env.REDIS_URL ?? 'redis://localhost:6379',
  dockerHost: process.env.DOCKER_HOST ?? 'tcp://localhost:2375',
  maxActiveEnvsFree: Number(process.env.MAX_ACTIVE_ENVS_FREE ?? 2),
  defaultTtlSeconds: Number(process.env.DEFAULT_TTL_SECONDS ?? 1800),
};
