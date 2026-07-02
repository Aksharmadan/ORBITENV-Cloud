import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// Compact definition → expanded into full Challenge records.
type C = [slug: string, title: string, desc: string, diff: string, cat: string, xp: number, min: number, checks: any[]];

const C: C[] = [
  // ROOKIE — Docker fundamentals
  ['run-first-container', 'Run your first container', 'Pull and run nginx, expose port 80, confirm the welcome page.', 'rookie', 'docker', 50, 8, [{ type: 'container_running', name: 'web' }, { type: 'port_exposed', port: 80 }, { type: 'http_response', url: 'http://localhost:80', contains: 'Welcome to nginx' }]],
  ['custom-dockerfile-node', 'Build a custom Dockerfile', 'Author a Dockerfile for a Node.js app, build, and run it.', 'rookie', 'docker', 70, 12, [{ type: 'image_exists', name: 'my-app' }, { type: 'command_output', cmd: 'docker run --rm my-app node -v', contains: 'v' }]],
  ['mount-volume-expose-port', 'Mount a volume, expose a port', 'Persist data with a bind mount and serve it on a published port.', 'rookie', 'docker', 60, 10, [{ type: 'port_exposed', port: 8080 }, { type: 'http_response', url: 'http://localhost:8080', contains: 'orbit' }]],
  ['env-vars-container', 'Pass environment variables', 'Inject configuration via environment variables.', 'rookie', 'docker', 50, 8, [{ type: 'command_output', cmd: 'docker run --rm -e GREETING=hello alpine printenv GREETING', contains: 'hello' }]],
  ['logs-and-inspect', 'Use logs and inspect', 'Diagnose a container with docker logs and inspect.', 'rookie', 'docker', 60, 10, [{ type: 'command_output', cmd: "docker inspect --format '{{.State.Status}}' web", contains: 'running' }]],
  // APPRENTICE
  ['multi-stage-build', 'Multi-stage Dockerfile build', 'Ship only the binary with a multi-stage build.', 'apprentice', 'docker', 120, 18, [{ type: 'image_exists', name: 'slim-app' }]],
  ['compose-node-postgres', 'Compose: Node.js + PostgreSQL', 'Bring up an API and a database on the compose network.', 'apprentice', 'docker', 150, 22, [{ type: 'container_running', name: 'db' }, { type: 'container_running', name: 'api' }, { type: 'http_response', url: 'http://localhost:3000/health', contains: 'ok' }]],
  ['docker-networking', 'Docker networking: bridge vs host', 'Create a user-defined bridge and resolve by name.', 'apprentice', 'networking', 130, 18, [{ type: 'command_output', cmd: 'docker network ls', contains: 'app' }]],
  ['fix-broken-dockerfile', 'Fix a broken Dockerfile', 'Diagnose and repair a Dockerfile that fails to build.', 'apprentice', 'docker', 140, 20, [{ type: 'image_exists', name: 'fixed-app' }, { type: 'command_output', cmd: 'docker run --rm fixed-app echo ok', contains: 'ok' }]],
  ['docker-healthchecks', 'Docker health checks', 'Add a HEALTHCHECK and reach healthy status.', 'apprentice', 'docker', 120, 15, [{ type: 'command_output', cmd: "docker inspect --format '{{.State.Health.Status}}' web", contains: 'healthy' }]],
  // OPERATOR — Kubernetes basics
  ['deploy-nginx-k8s', 'Deploy nginx to Kubernetes', 'Create a Deployment and confirm the pod is Running.', 'operator', 'kubernetes', 200, 20, [{ type: 'command_output', cmd: 'kubectl get deploy nginx', contains: 'nginx' }, { type: 'command_output', cmd: 'kubectl get pods', contains: 'Running' }]],
  ['scale-deployment', 'Scale a Deployment to 3 replicas', 'Scale horizontally and verify 3/3 ready.', 'operator', 'kubernetes', 200, 12, [{ type: 'command_output', cmd: 'kubectl get deploy web', contains: '3/3' }]],
  ['create-service', 'Create a Service (ClusterIP + NodePort)', 'Expose a Deployment internally and externally.', 'operator', 'kubernetes', 220, 18, [{ type: 'command_output', cmd: 'kubectl get svc web', contains: 'NodePort' }]],
  ['configmaps-secrets', 'ConfigMaps and Secrets', 'Externalize config and mount it into a pod.', 'operator', 'kubernetes', 220, 20, [{ type: 'command_output', cmd: 'kubectl get configmap app', contains: 'app' }]],
  ['liveness-readiness', 'Liveness and Readiness probes', 'Add probes so Kubernetes routes intelligently.', 'operator', 'kubernetes', 240, 22, [{ type: 'command_output', cmd: 'kubectl get pods', contains: 'Running' }]],
  // ENGINEER
  ['debug-crashloopbackoff', 'Debug a CrashLoopBackOff pod', 'Find the root cause and get the pod healthy.', 'engineer', 'kubernetes', 380, 30, [{ type: 'command_output', cmd: 'kubectl get pods', contains: 'Running' }]],
  ['configure-ingress', 'Configure a Kubernetes Ingress', 'Route external traffic via an Ingress host rule.', 'engineer', 'networking', 400, 30, [{ type: 'command_output', cmd: 'kubectl get ingress', contains: 'app.local' }]],
  ['pv-pvc', 'Persistent Volumes and PVCs', 'Provision durable storage and bind it.', 'engineer', 'kubernetes', 380, 28, [{ type: 'command_output', cmd: 'kubectl get pvc', contains: 'Bound' }]],
  ['rbac-serviceaccounts', 'RBAC: ServiceAccounts and Roles', 'Grant least-privilege access with a Role.', 'engineer', 'security', 420, 30, [{ type: 'command_output', cmd: 'kubectl get sa app', contains: 'app' }]],
  ['helm-prometheus', 'Deploy a Helm chart (Prometheus)', 'Install the Prometheus stack with Helm.', 'engineer', 'cicd', 420, 32, [{ type: 'command_output', cmd: 'helm list', contains: 'mon' }]],
  // ARCHITECT
  ['blue-green-deploy', 'Blue/green deployment', 'Ship a new version with zero downtime.', 'architect', 'cicd', 600, 40, [{ type: 'command_output', cmd: 'kubectl get svc app -o jsonpath="{.spec.selector.version}"', contains: 'green' }]],
  ['canary-deploy', 'Canary deployment', 'Roll out to a weighted slice of traffic.', 'architect', 'cicd', 600, 42, [{ type: 'command_output', cmd: 'kubectl get deploy', contains: 'canary' }]],
  ['secure-container', 'Secure a container', 'Non-root, read-only fs, dropped capabilities.', 'architect', 'security', 700, 38, [{ type: 'command_output', cmd: 'docker exec hardened whoami', contains: 'appuser' }, { type: 'inspect', path: 'HostConfig.ReadonlyRootfs', equals: true }]],
  ['network-policy', 'K8s network policy isolation', 'Lock down a namespace with a default-deny policy.', 'architect', 'networking', 640, 40, [{ type: 'command_output', cmd: 'kubectl get networkpolicy', contains: 'default-deny' }]],
  ['gitops-promotion', 'Multi-environment GitOps promotion', 'Promote a release from staging to production.', 'architect', 'cicd', 700, 45, [{ type: 'command_output', cmd: 'kubectl get ns', contains: 'prod' }]],
];

const starterFor = (cat: string) =>
  cat === 'kubernetes' || cat === 'networking' ? { type: 'kubernetes', config: { nodes: 1 } } : { type: 'docker', image: 'docker:24-dind' };

const challenges = C.map(([slug, title, description, difficulty, category, xpReward, estimateMin, checks]) => ({
  slug,
  title,
  description,
  difficulty,
  category,
  xpReward,
  estimateMin,
  checks,
  starterEnv: starterFor(category),
  objectives: ['Read the brief', 'Apply the change', 'Pass validation'],
  hints: [
    { level: 1, content: 'Re-read the objective and the failing check.', xpCost: 0 },
    { level: 2, content: 'Inspect current state before changing anything.', xpCost: 25 },
    { level: 3, content: 'Apply the minimal command that satisfies the check.', xpCost: 75 },
  ],
}));

const badges = [
  ['First Deploy', 'Complete your first challenge.', 'Rocket', 'milestone', { type: 'challengeCount', threshold: 1 }],
  ['First K8s', 'Complete a Kubernetes challenge.', 'Network', 'milestone', { type: 'categoryCompletions', category: 'kubernetes', threshold: 1 }],
  ['5-Streak', 'Maintain a 5-day login streak.', 'Flame', 'milestone', { type: 'streak', threshold: 5 }],
  ['Level 10', 'Reach level 10.', 'TrendingUp', 'milestone', { type: 'level', threshold: 10 }],
  ['Level 25', 'Reach level 25.', 'Crown', 'milestone', { type: 'level', threshold: 25 }],
  ['Speed Demon', 'Finish a challenge in under 3 minutes.', 'Zap', 'speed', { type: 'speedrun', maxSeconds: 180 }],
  ['Lightning', 'Finish any challenge in under 90 seconds.', 'Bolt', 'speed', { type: 'speedrun', maxSeconds: 90 }],
  ['Docker Master', 'Complete every Docker challenge.', 'Box', 'mastery', { type: 'categoryCompletions', category: 'docker', threshold: 7 }],
  ['Cluster Lord', 'Complete every Kubernetes challenge.', 'Boxes', 'mastery', { type: 'categoryCompletions', category: 'kubernetes', threshold: 8 }],
  ['Night Owl', 'Deploy between 3–5am UTC.', 'Moon', 'quirky', { type: 'deployHourBetween', from: 3, to: 5 }],
  ['Early Bird', 'Deploy between 5–7am UTC.', 'Sunrise', 'quirky', { type: 'deployHourBetween', from: 5, to: 7 }],
  ['Contributor', 'Publish 3 public templates.', 'Share2', 'social', { type: 'publicTemplates', threshold: 3 }],
  ['Mentor', 'A template of yours is used 50 times.', 'Users', 'social', { type: 'templateUses', threshold: 50 }],
  ['Destroyer', 'Destroy 100 environments.', 'Skull', 'meta', { type: 'envDestroyed', threshold: 100 }],
  ['Veteran', '365 days since signup.', 'Award', 'meta', { type: 'accountAgeDays', threshold: 365 }],
  ['Perfectionist', 'Complete a challenge with zero hints.', 'Target', 'mastery', { type: 'perfectRun' }],
  ['Hardened', 'Pass the container security challenge.', 'ShieldCheck', 'mastery', { type: 'slugCompleted', slug: 'secure-container' }],
  ['Net Surgeon', 'Complete a networking challenge.', 'Cable', 'mastery', { type: 'categoryCompletions', category: 'networking', threshold: 1 }],
  ['Pipeline Pro', 'Complete a CI/CD challenge.', 'GitBranch', 'mastery', { type: 'categoryCompletions', category: 'cicd', threshold: 1 }],
  ['Marathoner', '5 challenges in one day.', 'Activity', 'meta', { type: 'challengesInDay', threshold: 5 }],
  ['First Blood', 'First to clear a new challenge.', 'Swords', 'speed', { type: 'firstBlood' }],
  ['Snapshotter', 'Save your first environment snapshot.', 'Camera', 'meta', { type: 'snapshots', threshold: 1 }],
  ['Collaborator', 'Run a live-share session.', 'UserPlus', 'social', { type: 'liveShare', threshold: 1 }],
  ['Explorer', 'A hidden achievement.', 'HelpCircle', 'hidden', { type: 'hidden' }],
];

async function main() {
  console.log('🌱  Seeding ORBITENV V2...');

  for (const c of challenges) {
    await prisma.challenge.upsert({ where: { slug: c.slug }, update: c, create: c });
  }
  console.log(`   ✓ ${challenges.length} challenges`);

  for (const [name, description, icon, category, condition] of badges) {
    const data = { name: name as string, description: description as string, icon: icon as string, condition: condition as any };
    await prisma.badge.upsert({ where: { name: data.name }, update: data, create: data });
  }
  console.log(`   ✓ ${badges.length} badges`);

  const passwordHash = await bcrypt.hash('orbit1234', 10);
  await prisma.user.upsert({
    where: { email: 'demo@orbitenv.dev' },
    update: {},
    create: { email: 'demo@orbitenv.dev', username: 'commander', passwordHash, xp: 3450, level: 7, plan: 'pro' },
  });

  const leaders: [string, number, number][] = [
    ['nova', 41200, 14], ['vector', 33800, 12], ['kuberoot', 29100, 11], ['daemon', 21500, 9],
    ['sidecar', 18900, 9], ['orbiter', 12400, 7], ['namespace', 8700, 6], ['kubelet', 6100, 5], ['ingressy', 3900, 4],
  ];
  for (const [username, xp, level] of leaders) {
    await prisma.user.upsert({
      where: { email: `${username}@orbitenv.dev` },
      update: { xp, level },
      create: { email: `${username}@orbitenv.dev`, username, passwordHash, xp, level },
    });
  }
  console.log('   ✓ demo user (demo@orbitenv.dev / orbit1234) + leaderboard');
  console.log('✅  Seed complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
