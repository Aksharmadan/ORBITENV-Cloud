'use client';

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';
export const WS_URL = process.env.NEXT_PUBLIC_WS_URL ?? 'ws://localhost:3001';

const TOKEN_KEY = 'orbit_token';
const DEMO_TOKEN_PREFIX = 'orbit_demo_';
const DEMO_STATE_KEY = 'orbit_demo_state';
let memoryToken: string | null = null;
let memoryDemoState: DemoState | null = null;

export const tokenStore = {
  get: () => {
    if (typeof window === 'undefined') return memoryToken;
    try {
      return window.localStorage.getItem(TOKEN_KEY) ?? memoryToken;
    } catch {
      return memoryToken;
    }
  },
  set: (t: string) => {
    memoryToken = t;
    try {
      window.localStorage.setItem(TOKEN_KEY, t);
    } catch {
      /* in-memory auth still works for the current preview session */
    }
  },
  clear: () => {
    memoryToken = null;
    try {
      window.localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* ignore */
    }
  },
};

async function request<T>(path: string, opts: RequestInit = {}): Promise<T> {
  const token = tokenStore.get();
  const res = await fetch(`${API_URL}${path}`, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(opts.headers ?? {}),
    },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as any).error?.toString?.() ?? `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

function isNetworkError(error: unknown) {
  if (error instanceof TypeError) return true;
  const message = error instanceof Error ? error.message.toLowerCase() : '';
  return message.includes('fetch') || message.includes('network') || message.includes('load failed');
}

async function withDemoFallback<T>(path: string, opts: RequestInit, fallback: () => T | Promise<T>) {
  try {
    return await request<T>(path, opts);
  } catch (error) {
    if (isNetworkError(error)) return fallback();
    throw error;
  }
}

type DemoState = {
  user: any;
  users: any[];
  environments: any[];
  vault: any[];
};

const demoUser = {
  id: 'demo-user',
  email: 'demo@orbitenv.dev',
  username: 'commander',
  xp: 3450,
  level: 7,
  avatar: undefined,
};

const demoChallenges = [
  {
    slug: 'deploy-first-nginx',
    title: 'Deploy your first nginx container',
    description: 'Spin up nginx, expose port 80, and verify the welcome page.',
    difficulty: 'beginner',
    category: 'docker',
    xpReward: 100,
    estimateMin: 10,
    completed: true,
    objectives: ['Run a container from an image', 'Map a host port', 'Verify an HTTP response'],
    hints: ['Use docker run with -d and -p.', 'The nginx image is called nginx.'],
  },
  {
    slug: 'build-custom-dockerfile',
    title: 'Build and run a custom Dockerfile',
    description: 'Author a Dockerfile, build an image, and run it locally.',
    difficulty: 'beginner',
    category: 'docker',
    xpReward: 150,
    estimateMin: 15,
    completed: false,
    objectives: ['Write a Dockerfile', 'Build an image', 'Run your built image'],
    hints: ['Start FROM nginx:alpine.', 'COPY index.html to /usr/share/nginx/html/.'],
  },
  {
    slug: 'nginx-on-kubernetes',
    title: 'Deploy nginx to Kubernetes',
    description: 'Create a Deployment and Service, then confirm the pod reaches Running.',
    difficulty: 'intermediate',
    category: 'kubernetes',
    xpReward: 300,
    estimateMin: 25,
    completed: false,
    objectives: ['Author a Deployment', 'Expose it with a Service', 'Confirm pod readiness'],
    hints: ['Try kubectl create deployment nginx --image=nginx.'],
  },
  {
    slug: 'ci-pipeline-actions',
    title: 'Set up a CI pipeline with GitHub Actions + Docker',
    description: 'Write a workflow that builds a Docker image and runs tests.',
    difficulty: 'advanced',
    category: 'cicd',
    xpReward: 600,
    estimateMin: 40,
    completed: false,
    objectives: ['Write a workflow file', 'Add a build job', 'Add a test step'],
    hints: ['Workflows live in .github/workflows/*.yml.'],
  },
];

const demoLeaderboard = [
  { rank: 1, username: 'nova', xp: 41200, level: 14 },
  { rank: 2, username: 'vector', xp: 33800, level: 12 },
  { rank: 3, username: 'kuberoot', xp: 29100, level: 11 },
  { rank: 4, username: 'commander', xp: 3450, level: 7, me: true },
];

function initialDemoState(): DemoState {
  const expiresAt = new Date(Date.now() + 28 * 60 * 1000).toISOString();
  return {
    user: demoUser,
    users: [demoUser],
    environments: [
      {
        id: 'demo-env-nginx',
        userId: demoUser.id,
        name: 'nginx-orbit',
        type: 'docker',
        image: 'nginx',
        status: 'running',
        ttlSeconds: 1800,
        ttlRemaining: 1680,
        expiresAt,
        containerId: 'demo-container-nginx',
      },
    ],
    vault: [],
  };
}

function demoState(): DemoState {
  if (typeof window === 'undefined') return memoryDemoState ?? initialDemoState();
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(DEMO_STATE_KEY);
  } catch {
    if (!memoryDemoState) memoryDemoState = initialDemoState();
    return memoryDemoState;
  }
  if (!raw) {
    const state = initialDemoState();
    saveDemoState(state);
    return state;
  }
  try {
    return JSON.parse(raw) as DemoState;
  } catch {
    const state = initialDemoState();
    saveDemoState(state);
    return state;
  }
}

function saveDemoState(state: DemoState) {
  memoryDemoState = state;
  try {
    window.localStorage.setItem(DEMO_STATE_KEY, JSON.stringify(state));
  } catch {
    /* in-memory demo state is enough for this browser session */
  }
}

function signedInUser() {
  const token = tokenStore.get();
  if (!token?.startsWith(DEMO_TOKEN_PREFIX)) throw new Error('Unauthorized');
  return demoState().user;
}

function demoToken(userId: string) {
  return `${DEMO_TOKEN_PREFIX}${userId}`;
}

function ttlRemaining(env: any) {
  const expiresAt = new Date(env.expiresAt).getTime();
  return Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
}

export const api = {
  // auth
  register: (b: { email: string; username: string; password: string }) =>
    withDemoFallback<{ token: string; user: any }>(
      '/api/auth/register',
      { method: 'POST', body: JSON.stringify(b) },
      () => {
        const state = demoState();
        const user = { id: crypto.randomUUID(), email: b.email, username: b.username, xp: 0, level: 1 };
        state.user = user;
        state.users.push(user);
        saveDemoState(state);
        return { token: demoToken(user.id), user };
      }
    ),
  login: (b: { email: string; password: string }) =>
    withDemoFallback<{ token: string; user: any }>(
      '/api/auth/login',
      { method: 'POST', body: JSON.stringify(b) },
      () => {
        if (b.email !== 'demo@orbitenv.dev' || b.password !== 'orbit1234') throw new Error('Invalid credentials');
        const state = demoState();
        state.user = demoUser;
        saveDemoState(state);
        return { token: demoToken(demoUser.id), user: demoUser };
      }
    ),
  me: () => withDemoFallback<{ user: any }>('/api/auth/me', {}, () => ({ user: signedInUser() })),

  // environments
  listEnvs: () =>
    withDemoFallback<{ environments: any[] }>('/api/environments', {}, () => {
      signedInUser();
      const state = demoState();
      return { environments: state.environments.map((env) => ({ ...env, ttlRemaining: ttlRemaining(env) })) };
    }),
  createEnv: (b: any) =>
    withDemoFallback<{ environment: any }>(
      '/api/environments',
      { method: 'POST', body: JSON.stringify(b) },
      () => {
        const user = signedInUser();
        const ttl = Number(b.ttlSeconds ?? 1800);
        const env = {
          id: crypto.randomUUID(),
          userId: user.id,
          name: `${b.type}-${Math.random().toString(36).slice(2, 7)}`,
          type: b.type,
          image: b.image,
          config: b.config,
          status: 'running',
          ttlSeconds: ttl,
          ttlRemaining: ttl,
          expiresAt: new Date(Date.now() + ttl * 1000).toISOString(),
          containerId: `demo-${Math.random().toString(36).slice(2, 14)}`,
        };
        const state = demoState();
        state.environments.unshift(env);
        saveDemoState(state);
        return { environment: env };
      }
    ),
  getEnv: (id: string) =>
    withDemoFallback<{ environment: any; metrics: any }>(`/api/environments/${id}`, {}, () => {
      signedInUser();
      const env = demoState().environments.find((item) => item.id === id);
      if (!env) throw new Error('Environment not found');
      return { environment: { ...env, ttlRemaining: ttlRemaining(env) }, metrics: demoMetrics() };
    }),
  envMetrics: (id: string) => withDemoFallback<any>(`/api/environments/${id}/metrics`, {}, () => demoMetrics()),
  destroyEnv: (id: string) =>
    withDemoFallback<{ ok: boolean }>(`/api/environments/${id}`, { method: 'DELETE' }, () => {
      const state = demoState();
      state.environments = state.environments.map((env) =>
        env.id === id ? { ...env, status: 'destroyed', destroyedAt: new Date().toISOString() } : env
      );
      saveDemoState(state);
      return { ok: true };
    }),
  extendEnv: (id: string, addSeconds: number) =>
    withDemoFallback<any>(
      `/api/environments/${id}/extend`,
      { method: 'PATCH', body: JSON.stringify({ addSeconds }) },
      () => {
        const state = demoState();
        const env = state.environments.find((item) => item.id === id);
        if (!env) throw new Error('Environment not found');
        env.expiresAt = new Date(new Date(env.expiresAt).getTime() + addSeconds * 1000).toISOString();
        saveDemoState(state);
        return { environment: { ...env, ttlRemaining: ttlRemaining(env) } };
      }
    ),

  // challenges
  listChallenges: () => withDemoFallback<{ challenges: any[] }>('/api/challenges', {}, () => ({ challenges: demoChallenges })),
  getChallenge: (slug: string) =>
    withDemoFallback<{ challenge: any; completed: boolean }>(`/api/challenges/${slug}`, {}, () => {
      const challenge = demoChallenges.find((item) => item.slug === slug);
      if (!challenge) throw new Error('Challenge not found');
      return { challenge, completed: Boolean(challenge.completed) };
    }),
  startChallenge: (slug: string) =>
    withDemoFallback<{ environment: any }>(`/api/challenges/${slug}/start`, { method: 'POST' }, async () =>
      api.createEnv({ type: 'docker', image: 'ubuntu:22.04', ttlSeconds: 1800 }).then((r) => ({ environment: r.environment }))
    ),
  validateChallenge: (slug: string, envId: string) =>
    withDemoFallback<any>(`/api/challenges/${slug}/validate`, { method: 'POST', body: JSON.stringify({ envId }) }, () => ({
      ok: true,
      xpAwarded: 100,
      badges: [],
    })),

  // vault
  listVault: () => withDemoFallback<{ items: any[] }>('/api/vault', {}, () => ({ items: demoState().vault })),
  communityVault: () => withDemoFallback<{ items: any[] }>('/api/vault/community', {}, () => ({ items: [] })),
  saveVault: (b: any) =>
    withDemoFallback<{ item: any }>('/api/vault', { method: 'POST', body: JSON.stringify(b) }, () => {
      const item = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), ...b };
      const state = demoState();
      state.vault.unshift(item);
      saveDemoState(state);
      return { item };
    }),
  deleteVault: (id: string) =>
    withDemoFallback<{ ok: boolean }>(`/api/vault/${id}`, { method: 'DELETE' }, () => {
      const state = demoState();
      state.vault = state.vault.filter((item) => item.id !== id);
      saveDemoState(state);
      return { ok: true };
    }),

  // leaderboard
  leaderboard: () => withDemoFallback<{ leaderboard: any[] }>('/api/leaderboard', {}, () => ({ leaderboard: demoLeaderboard })),
  leaderboardWeekly: () =>
    withDemoFallback<{ leaderboard: any[] }>('/api/leaderboard/weekly', {}, () => ({ leaderboard: demoLeaderboard.slice(0, 3) })),
  myRank: () => withDemoFallback<{ me: any }>('/api/leaderboard/me', {}, () => ({ me: demoLeaderboard.find((row) => row.me) })),
};

function demoMetrics() {
  const t = Date.now();
  return {
    ts: t,
    cpuPct: Math.round(18 + Math.sin(t / 2400) * 9 + Math.random() * 8),
    ramMb: Math.round(190 + Math.sin(t / 3200) * 28 + Math.random() * 22),
    ramMaxMb: 512,
    netKbps: Math.round(40 + Math.random() * 90),
  };
}
