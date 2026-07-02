# ORBITENV

**Real DevOps. Real Infrastructure. Zero Cost.**

A cinematic, premium DevOps sandbox platform — "LeetCode for DevOps." Spin up real ephemeral cloud environments (Docker containers, Kubernetes clusters, DevOps challenges) in seconds, all in-browser, all auto-destroyed on timer expiry.

> Tagline: *Real infrastructure. Zero cost. All skill.*

---

## Monorepo layout

```
orbitenv/
├── apps/
│   ├── web/        Next.js 14 · TypeScript · Tailwind · Framer Motion · Three.js · xterm.js · Recharts
│   └── api/        Fastify · Dockerode · BullMQ · Socket.io · Prometheus · JWT
├── packages/
│   └── db/         Prisma schema + seed (Postgres)
├── nginx/          Reverse proxy config
└── docker-compose.yml   Full local stack: postgres · redis · dind · api · web · nginx
```

## Tech stack

**Frontend** — Next.js 14 (App Router), TypeScript, Tailwind, Framer Motion (transitions + micro-interactions), Three.js (hero particle constellation), xterm.js (WebSocket terminal), Recharts (live CPU/RAM/network), Lucide icons.

**Backend** — Node + Fastify (REST + WS), Dockerode (Docker SDK), BullMQ + Redis (provision / auto-destroy job queue), Socket.io (lifecycle events), Prisma + PostgreSQL, JWT + bcrypt, prom-client (per-sandbox metrics).

**Infra** — Docker-in-Docker for sandboxing, Redis for TTL countdown (keyspace expiry events), Postgres for persistence, NGINX reverse proxy.

---

## Quick start

### Option A — full stack with Docker Compose (recommended)

```bash
cp .env.example .env
docker compose up -d            # postgres, redis, dind, api, web, nginx
# run migrations + seed against the running postgres
npm install
npm run db:migrate
npm run db:seed
```

Open **http://localhost:3000** (or **http://localhost:8080** via NGINX).

### Option B — local dev (Node on host)

```bash
cp .env.example .env
npm install
npm run db:generate
npm run db:migrate     # needs a Postgres at DATABASE_URL
npm run db:seed
npm run dev            # web on :3000, api on :3001
```

> **Demo login:** `demo@orbitenv.dev` / `orbit1234`

### Docker note

The provisioning and terminal features talk to a Docker engine via `DOCKER_HOST`.
With the compose stack this is the `dind` service. When Docker is unreachable
(e.g. plain local dev without DinD) the API gracefully falls back to a
**simulated mode** — environments still provision, the terminal gives an
interactive echo shell, and challenge validation passes — so the full UI flow is
demonstrable end-to-end without a Docker daemon.

---

## API surface

| Area | Routes |
|------|--------|
| Auth | `POST /api/auth/register` · `POST /api/auth/login` · `POST /api/auth/logout` · `GET /api/auth/me` |
| Environments | `GET/POST /api/environments` · `GET/DELETE /api/environments/:id` · `PATCH /api/environments/:id/extend` · `GET /api/environments/:id/metrics` |
| Terminal | `WS /ws/terminal/:id` (xterm.js ↔ container PTY via dockerode exec) |
| Challenges | `GET /api/challenges` · `GET /api/challenges/:slug` · `POST /api/challenges/:slug/start` · `POST /api/challenges/:slug/validate` |
| Vault | `GET/POST /api/vault` · `DELETE /api/vault/:id` · `GET /api/vault/community` |
| Leaderboard | `GET /api/leaderboard` · `GET /api/leaderboard/weekly` · `GET /api/leaderboard/me` |
| Ops | `GET /health` · `GET /metrics` (Prometheus) |

## Provisioning flow

1. `POST /api/environments` creates a DB record (`status=provisioning`) and enqueues a BullMQ job.
2. The provision worker creates + starts the container via Dockerode (or a DinD helper for compose/k8s), stores `containerId`, sets `status=running`, and writes a Redis TTL key `env:ttl:{id}`.
3. When the Redis key expires, a keyspace notification triggers the destroy worker, which stops/removes the container and emits `env:destroyed` over Socket.io → the browser plays the destruction animation.

## Gameplay systems

- **XP curve:** `xpForLevel(n) = 1000 · n^1.5`. Sources: challenge reward, +50% speed bonus, +100 first-completion, +10 per environment, daily streaks.
- **Validation engine:** each challenge carries a `checks[]` array (`container_running`, `port_exposed`, `http_response`, `file_exists`, `image_exists`, `command_output`, `yaml_contains`, `inspect`) run against the live container via dockerode exec.
- **Badges:** condition-driven (env counts, category completions, speedruns, deploy hour, …), awarded automatically and surfaced via the badge-unlock animation.

## Cinematic components

`ParticleField` (Three.js hero constellation, mouse parallax) · `CountdownRing` (blue→amber→red TTL) · `ProvisioningLoader` (orbital rings + staged status) · `Terminal` (xterm.js + WS) · `MetricsPanel` (live area charts) · `ChallengeCard` · `BadgeUnlock` (confetti) · `DestructionAnimation` (red wipe + implosion) · `XPCounter`.

---

## Design system

| Token | Value |
|-------|-------|
| Background | `#050810` |
| Surface 1 / 2 | `#0B1120` / `#111827` |
| Accent (orbit blue) | `#3B82F6` |
| Success (cyan) | `#22D3EE` |
| Danger / Warning | `#EF4444` / `#F59E0B` |
| Fonts | Space Grotesk (display) · Inter (body) · JetBrains Mono (code) |

Built like it's going to YC Demo Day. 🚀
