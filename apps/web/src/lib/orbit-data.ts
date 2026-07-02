// ─── ORBITENV V2 catalog ──────────────────────────────────
// Rich client-side data so every screen is full and alive in browser/demo mode.
// Mirrors the backend seed; the live API overrides this when reachable.

export type Difficulty = 'rookie' | 'apprentice' | 'operator' | 'engineer' | 'architect';
export type Category = 'docker' | 'kubernetes' | 'networking' | 'security' | 'cicd';

export interface Hint { level: 1 | 2 | 3; label: string; content: string; xpCost: number; }

export interface ChallengeMeta {
  slug: string;
  title: string;
  description: string;
  difficulty: Difficulty;
  category: Category;
  xpReward: number;
  estimateMinutes: number;
  objectives: string[];
  hints: Hint[];
  resources: { title: string; url: string }[];
  completionRate: number; // % of users
  status?: 'completed' | 'in_progress' | 'not_started';
  checksTotal?: number;
  checksPassed?: number;
}

export const DIFFICULTY_META: Record<Difficulty, { label: string; color: string; order: number }> = {
  rookie: { label: 'Rookie', color: '#94A3B8', order: 0 },
  apprentice: { label: 'Apprentice', color: '#22D3EE', order: 1 },
  operator: { label: 'Operator', color: '#3B82F6', order: 2 },
  engineer: { label: 'Engineer', color: '#8B5CF6', order: 3 },
  architect: { label: 'Architect', color: '#EF4444', order: 4 },
};

export const CATEGORY_META: Record<Category, { label: string }> = {
  docker: { label: 'Docker' },
  kubernetes: { label: 'Kubernetes' },
  networking: { label: 'Networking' },
  security: { label: 'Security' },
  cicd: { label: 'CI/CD' },
};

const h = (a: string, b: string, c: string): Hint[] => [
  { level: 1, label: 'Nudge', content: a, xpCost: 0 },
  { level: 2, label: 'Direction', content: b, xpCost: 25 },
  { level: 3, label: 'Near-solution', content: c, xpCost: 75 },
];
const docs = (...u: [string, string][]) => u.map(([title, url]) => ({ title, url }));

export const CHALLENGES: ChallengeMeta[] = [
  // ROOKIE
  { slug: 'run-first-container', title: 'Run your first container', description: 'Pull and run nginx, expose port 80, and confirm the welcome page is served.', difficulty: 'rookie', category: 'docker', xpReward: 50, estimateMinutes: 8, completionRate: 91, status: 'completed', checksTotal: 3, checksPassed: 3, objectives: ['Run a container detached', 'Publish a host port', 'Receive an HTTP 200'], hints: h('docker run has flags for detach (-d) and ports (-p).', 'Map host 80 to container 80 with -p 80:80.', 'docker run -d -p 80:80 --name web nginx'), resources: docs(['Docker run reference', 'https://docs.docker.com/engine/reference/run/']) },
  { slug: 'custom-dockerfile-node', title: 'Build a custom Dockerfile', description: 'Author a Dockerfile for a Node.js app, build the image, and run it.', difficulty: 'rookie', category: 'docker', xpReward: 70, estimateMinutes: 12, completionRate: 78, status: 'in_progress', checksTotal: 3, checksPassed: 1, objectives: ['Write a valid Dockerfile', 'Build a tagged image', 'Run and reach the app'], hints: h('Every Dockerfile starts FROM a base image.', 'COPY your source, RUN npm ci, then CMD node server.js.', 'FROM node:20-alpine\\nWORKDIR /app\\nCOPY . .\\nRUN npm ci\\nCMD ["node","server.js"]'), resources: docs(['Dockerfile reference', 'https://docs.docker.com/engine/reference/builder/']) },
  { slug: 'mount-volume-expose-port', title: 'Mount a volume, expose a port', description: 'Persist data with a bind mount and serve it on a published port.', difficulty: 'rookie', category: 'docker', xpReward: 60, estimateMinutes: 10, completionRate: 73, status: 'not_started', objectives: ['Create a bind mount', 'Publish a port', 'Verify persisted content'], hints: h('The -v flag mounts host paths into the container.', 'Mount your html dir to /usr/share/nginx/html.', 'docker run -d -p 8080:80 -v $PWD/site:/usr/share/nginx/html nginx'), resources: docs(['Volumes', 'https://docs.docker.com/storage/volumes/']) },
  { slug: 'env-vars-container', title: 'Pass environment variables', description: 'Inject configuration into a container with environment variables.', difficulty: 'rookie', category: 'docker', xpReward: 50, estimateMinutes: 8, completionRate: 84, status: 'not_started', objectives: ['Pass -e variables', 'Read them inside the container'], hints: h('-e KEY=value sets an env var.', 'Verify with docker exec ... printenv.', 'docker run -e GREETING=hello alpine printenv GREETING'), resources: docs(['Environment variables', 'https://docs.docker.com/engine/reference/run/#env-environment-variables']) },
  { slug: 'logs-and-inspect', title: 'Use logs and inspect', description: 'Diagnose a container using docker logs and docker inspect.', difficulty: 'rookie', category: 'docker', xpReward: 60, estimateMinutes: 10, completionRate: 69, status: 'not_started', objectives: ['Read container logs', 'Inspect a config field'], hints: h('docker logs streams stdout/stderr.', 'docker inspect outputs JSON you can format with --format.', "docker inspect --format '{{.State.Status}}' web"), resources: docs(['CLI logs', 'https://docs.docker.com/engine/reference/commandline/logs/']) },
  // APPRENTICE
  { slug: 'multi-stage-build', title: 'Multi-stage Dockerfile build', description: 'Shrink an image with a multi-stage build that ships only the binary.', difficulty: 'apprentice', category: 'docker', xpReward: 120, estimateMinutes: 18, completionRate: 58, status: 'not_started', objectives: ['Use two FROM stages', 'COPY --from the builder', 'Final image < 50MB'], hints: h('A build stage can be named with FROM x AS build.', 'COPY --from=build pulls artifacts forward.', 'FROM golang AS build ... FROM alpine\\nCOPY --from=build /app/bin /bin/app'), resources: docs(['Multi-stage builds', 'https://docs.docker.com/build/building/multi-stage/']) },
  { slug: 'compose-node-postgres', title: 'Compose: Node.js + PostgreSQL', description: 'Bring up an API and a database that talk over the compose network.', difficulty: 'apprentice', category: 'docker', xpReward: 150, estimateMinutes: 22, completionRate: 52, status: 'not_started', objectives: ['Define two services', 'Wire DATABASE_URL by service name', 'Health endpoint returns ok'], hints: h('Services reach each other by service name as hostname.', 'The API connects to postgres://db:5432.', 'services:\\n  api: {build: .}\\n  db: {image: postgres:16}'), resources: docs(['Compose file', 'https://docs.docker.com/compose/compose-file/']) },
  { slug: 'docker-networking', title: 'Docker networking: bridge vs host', description: 'Compare bridge and host networking and observe the difference.', difficulty: 'apprentice', category: 'networking', xpReward: 130, estimateMinutes: 18, completionRate: 47, status: 'not_started', objectives: ['Create a user-defined bridge', 'Attach two containers', 'Resolve by name'], hints: h('docker network create makes a bridge.', 'Containers on the same bridge resolve each other by name.', 'docker network create app && docker run --network app ...'), resources: docs(['Networking overview', 'https://docs.docker.com/network/']) },
  { slug: 'fix-broken-dockerfile', title: 'Fix a broken Dockerfile', description: 'A planted Dockerfile fails to build. Diagnose and repair it.', difficulty: 'apprentice', category: 'docker', xpReward: 140, estimateMinutes: 20, completionRate: 44, status: 'not_started', objectives: ['Read the build error', 'Fix ordering & syntax', 'Produce a working image'], hints: h('Read the failing instruction in the build output.', 'Check the base tag, WORKDIR, and COPY paths.', 'A missing WORKDIR or a typo in the package name is common.'), resources: docs(['Build best practices', 'https://docs.docker.com/build/building/best-practices/']) },
  { slug: 'docker-healthchecks', title: 'Docker health checks', description: 'Add a HEALTHCHECK so orchestrators know when your app is ready.', difficulty: 'apprentice', category: 'docker', xpReward: 120, estimateMinutes: 15, completionRate: 49, status: 'not_started', objectives: ['Add a HEALTHCHECK', 'Reach "healthy" status'], hints: h('HEALTHCHECK runs a command on an interval.', 'curl -f localhost/health is a typical probe.', 'HEALTHCHECK CMD curl -f http://localhost/ || exit 1'), resources: docs(['HEALTHCHECK', 'https://docs.docker.com/engine/reference/builder/#healthcheck']) },
  // OPERATOR
  { slug: 'deploy-nginx-k8s', title: 'Deploy nginx to Kubernetes', description: 'Create a Deployment and confirm the pod reaches Running.', difficulty: 'operator', category: 'kubernetes', xpReward: 200, estimateMinutes: 20, completionRate: 41, status: 'not_started', objectives: ['Create a Deployment', 'Pod is Running', 'Replica count matches'], hints: h('kubectl create deployment is the fastest path.', 'kubectl get pods shows the status.', 'kubectl create deployment nginx --image=nginx'), resources: docs(['Deployments', 'https://kubernetes.io/docs/concepts/workloads/controllers/deployment/']) },
  { slug: 'scale-deployment', title: 'Scale a Deployment to 3 replicas', description: 'Horizontally scale a Deployment and verify desired vs current state.', difficulty: 'operator', category: 'kubernetes', xpReward: 200, estimateMinutes: 12, completionRate: 55, status: 'not_started', objectives: ['Scale to 3 replicas', 'READY shows 3/3'], hints: h('kubectl scale changes replica count.', 'Target the deployment by name.', 'kubectl scale deploy web --replicas=3'), resources: docs(['Scaling', 'https://kubernetes.io/docs/concepts/workloads/controllers/deployment/#scaling-a-deployment']) },
  { slug: 'create-service', title: 'Create a Service (ClusterIP + NodePort)', description: 'Expose a Deployment internally and externally.', difficulty: 'operator', category: 'kubernetes', xpReward: 220, estimateMinutes: 18, completionRate: 38, status: 'not_started', objectives: ['Expose ClusterIP', 'Expose NodePort', 'Service routes traffic'], hints: h('kubectl expose creates a Service.', 'Set --type=NodePort for external access.', 'kubectl expose deploy web --port=80 --type=NodePort'), resources: docs(['Services', 'https://kubernetes.io/docs/concepts/services-networking/service/']) },
  { slug: 'configmaps-secrets', title: 'ConfigMaps and Secrets', description: 'Externalize configuration and inject it into pods.', difficulty: 'operator', category: 'kubernetes', xpReward: 220, estimateMinutes: 20, completionRate: 36, status: 'not_started', objectives: ['Create a ConfigMap', 'Create a Secret', 'Mount both into a pod'], hints: h('ConfigMaps hold plain config, Secrets hold base64 data.', 'Reference them via envFrom or volumes.', 'kubectl create configmap app --from-literal=ENV=prod'), resources: docs(['ConfigMaps', 'https://kubernetes.io/docs/concepts/configuration/configmap/']) },
  { slug: 'liveness-readiness', title: 'Liveness and Readiness probes', description: 'Add probes so Kubernetes restarts and routes intelligently.', difficulty: 'operator', category: 'kubernetes', xpReward: 240, estimateMinutes: 22, completionRate: 33, status: 'not_started', objectives: ['Add a livenessProbe', 'Add a readinessProbe', 'Pod becomes Ready'], hints: h('Probes live under the container spec.', 'httpGet on a /health path is typical.', 'readinessProbe: { httpGet: { path: /health, port: 80 } }'), resources: docs(['Probes', 'https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/']) },
  // ENGINEER
  { slug: 'debug-crashloopbackoff', title: 'Debug a CrashLoopBackOff pod', description: 'A pod is crash-looping. Find the root cause and get it healthy.', difficulty: 'engineer', category: 'kubernetes', xpReward: 380, estimateMinutes: 30, completionRate: 24, status: 'not_started', objectives: ['Read events & logs', 'Identify the crash cause', 'Pod reaches Running'], hints: h('Start with kubectl describe pod and read Events.', 'kubectl logs --previous shows the crashed container.', 'A bad command, missing env var, or failing probe is usual.'), resources: docs(['Debug pods', 'https://kubernetes.io/docs/tasks/debug/debug-application/debug-pods/']) },
  { slug: 'configure-ingress', title: 'Configure a Kubernetes Ingress', description: 'Route external traffic through an Ingress with a host rule.', difficulty: 'engineer', category: 'networking', xpReward: 400, estimateMinutes: 30, completionRate: 21, status: 'not_started', objectives: ['Author an Ingress', 'Define host + path', 'Traffic routes to Service'], hints: h('K3s ships Traefik as the default ingress controller.', 'The backend must point at an existing Service + port.', 'kubectl get ingress shows the rule and address.'), resources: docs(['Ingress', 'https://kubernetes.io/docs/concepts/services-networking/ingress/']) },
  { slug: 'pv-pvc', title: 'Persistent Volumes and PVCs', description: 'Provision durable storage and bind it to a workload.', difficulty: 'engineer', category: 'kubernetes', xpReward: 380, estimateMinutes: 28, completionRate: 19, status: 'not_started', objectives: ['Create a PVC', 'Bind it to a pod', 'Data survives restart'], hints: h('A PVC requests storage from a StorageClass.', 'Mount the claim as a volume in the pod.', 'volumes: [{ persistentVolumeClaim: { claimName: data } }]'), resources: docs(['Persistent Volumes', 'https://kubernetes.io/docs/concepts/storage/persistent-volumes/']) },
  { slug: 'rbac-serviceaccounts', title: 'RBAC: ServiceAccounts and Roles', description: 'Grant least-privilege access with a Role and RoleBinding.', difficulty: 'engineer', category: 'security', xpReward: 420, estimateMinutes: 30, completionRate: 17, status: 'not_started', objectives: ['Create a ServiceAccount', 'Bind a scoped Role', 'Verify with auth can-i'], hints: h('RBAC = Role (permissions) + RoleBinding (subject).', 'Scope the Role to specific verbs and resources.', 'kubectl auth can-i get pods --as=system:serviceaccount:...'), resources: docs(['RBAC', 'https://kubernetes.io/docs/reference/access-authn-authz/rbac/']) },
  { slug: 'helm-prometheus', title: 'Deploy a Helm chart (Prometheus)', description: 'Install the Prometheus stack with Helm and confirm it scrapes.', difficulty: 'engineer', category: 'cicd', xpReward: 420, estimateMinutes: 32, completionRate: 15, status: 'not_started', objectives: ['Add a Helm repo', 'Install the chart', 'Targets are UP'], hints: h('helm repo add then helm install.', 'Use the kube-prometheus-stack chart.', 'helm install mon prometheus-community/kube-prometheus-stack'), resources: docs(['Helm', 'https://helm.sh/docs/']) },
  // ARCHITECT
  { slug: 'blue-green-deploy', title: 'Blue/green deployment', description: 'Ship a new version with zero downtime by switching traffic.', difficulty: 'architect', category: 'cicd', xpReward: 600, estimateMinutes: 40, completionRate: 9, status: 'not_started', objectives: ['Run blue + green', 'Switch the Service selector', 'No dropped requests'], hints: h('Two Deployments, one Service selector to flip.', 'Change the Service selector to cut over.', 'kubectl patch svc app -p \'{"spec":{"selector":{"version":"green"}}}\''), resources: docs(['Deployment strategies', 'https://kubernetes.io/docs/concepts/workloads/controllers/deployment/#strategy']) },
  { slug: 'canary-deploy', title: 'Canary deployment', description: 'Roll out to a weighted slice of traffic and watch metrics.', difficulty: 'architect', category: 'cicd', xpReward: 600, estimateMinutes: 42, completionRate: 8, status: 'not_started', objectives: ['Deploy a canary', 'Weighted split', 'Promote or roll back'], hints: h('Run a small replica count of the new version.', 'Split by replica ratio or an ingress weight.', 'Scale canary to 1 and stable to 9 for ~10%.'), resources: docs(['Canary', 'https://kubernetes.io/docs/concepts/cluster-administration/manage-deployment/#canary-deployments']) },
  { slug: 'secure-container', title: 'Secure a container', description: 'Harden a container: non-root, read-only fs, dropped capabilities.', difficulty: 'architect', category: 'security', xpReward: 700, estimateMinutes: 38, completionRate: 11, status: 'not_started', objectives: ['Run as non-root', 'Read-only rootfs', 'Drop ALL capabilities'], hints: h('Add a USER directive and run --read-only.', '--cap-drop=ALL removes Linux capabilities.', 'docker run --read-only --cap-drop=ALL --user 1000 app'), resources: docs(['Security', 'https://docs.docker.com/engine/security/']) },
  { slug: 'network-policy', title: 'K8s network policy isolation', description: 'Lock down a namespace so only allowed traffic flows.', difficulty: 'architect', category: 'networking', xpReward: 640, estimateMinutes: 40, completionRate: 7, status: 'not_started', objectives: ['Default-deny ingress', 'Allow a specific source', 'Verify isolation'], hints: h('A default-deny NetworkPolicy selects all pods with empty ingress.', 'Add an allow rule for the source pod label.', 'podSelector: {} + policyTypes: [Ingress]'), resources: docs(['Network Policies', 'https://kubernetes.io/docs/concepts/services-networking/network-policies/']) },
  { slug: 'gitops-promotion', title: 'Multi-environment GitOps promotion', description: 'Simulate promoting a release from staging to production.', difficulty: 'architect', category: 'cicd', xpReward: 700, estimateMinutes: 45, completionRate: 6, status: 'not_started', objectives: ['Deploy to staging', 'Promote manifests to prod', 'Both environments healthy'], hints: h('Keep per-env overlays (kustomize) of the same base.', 'Promotion = copy the validated image tag to prod overlay.', 'kubectl apply -k overlays/prod after staging passes.'), resources: docs(['Kustomize', 'https://kubernetes.io/docs/tasks/manage-kubernetes-objects/kustomization/']) },
];

export interface BadgeMeta { name: string; description: string; icon: string; group: string; hidden?: boolean; earned?: boolean; }
export const BADGES: BadgeMeta[] = [
  { name: 'First Deploy', description: 'Complete your first challenge.', icon: 'Rocket', group: 'Milestone', earned: true },
  { name: 'First K8s', description: 'Complete a Kubernetes challenge.', icon: 'Network', group: 'Milestone', earned: false },
  { name: '5-Streak', description: 'Maintain a 5-day login streak.', icon: 'Flame', group: 'Milestone', earned: true },
  { name: 'Level 10', description: 'Reach level 10.', icon: 'TrendingUp', group: 'Milestone', earned: false },
  { name: 'Level 25', description: 'Reach level 25.', icon: 'Crown', group: 'Milestone', earned: false },
  { name: 'Speed Demon', description: 'Finish a challenge in under 3 minutes.', icon: 'Zap', group: 'Speed', earned: true },
  { name: 'Lightning', description: 'Finish any challenge in under 90 seconds.', icon: 'BoltIcon', group: 'Speed', earned: false },
  { name: 'Docker Master', description: 'Complete every Docker challenge.', icon: 'Box', group: 'Mastery', earned: false },
  { name: 'Cluster Lord', description: 'Complete every Kubernetes challenge.', icon: 'Boxes', group: 'Mastery', earned: false },
  { name: 'Night Owl', description: 'Deploy between 3–5am UTC.', icon: 'Moon', group: 'Quirky', earned: true },
  { name: 'Early Bird', description: 'Deploy between 5–7am UTC.', icon: 'Sunrise', group: 'Quirky', earned: false },
  { name: 'Contributor', description: 'Publish 3 public templates.', icon: 'Share2', group: 'Social', earned: false },
  { name: 'Mentor', description: 'A template of yours is used 50 times.', icon: 'Users', group: 'Social', earned: false },
  { name: 'Destroyer', description: 'Destroy 100 environments.', icon: 'Skull', group: 'Meta', earned: false },
  { name: 'Veteran', description: '365 days since signup.', icon: 'Award', group: 'Meta', earned: false },
  { name: 'Perfectionist', description: 'Complete a challenge with zero hints.', icon: 'Target', group: 'Mastery', earned: true },
  { name: 'Hardened', description: 'Pass the container security challenge.', icon: 'ShieldCheck', group: 'Mastery', earned: false },
  { name: 'Net Surgeon', description: 'Complete a networking challenge.', icon: 'Cable', group: 'Mastery', earned: false },
  { name: 'Pipeline Pro', description: 'Complete a CI/CD challenge.', icon: 'GitBranch', group: 'Mastery', earned: false },
  { name: 'Marathoner', description: '5 challenges in one day.', icon: 'Activity', group: 'Meta', earned: false },
  { name: 'First Blood', description: 'First to clear a new challenge.', icon: 'Swords', group: 'Speed', earned: false },
  { name: 'Snapshotter', description: 'Save your first environment snapshot.', icon: 'Camera', group: 'Meta', earned: false },
  { name: 'Collaborator', description: 'Run a live-share session.', icon: 'UserPlus', group: 'Social', earned: false },
  { name: '???', description: 'A hidden achievement. Keep exploring.', icon: 'HelpCircle', group: 'Hidden', hidden: true, earned: false },
  { name: '???', description: 'A hidden achievement. Keep exploring.', icon: 'HelpCircle', group: 'Hidden', hidden: true, earned: false },
];

export const SKILLS = [
  { axis: 'Docker', value: 82 },
  { axis: 'Kubernetes', value: 54 },
  { axis: 'Networking', value: 61 },
  { axis: 'Security', value: 38 },
  { axis: 'CI/CD', value: 47 },
  { axis: 'Scripting', value: 70 },
];

export interface ActivityItem { icon: string; color: string; text: string; time: string; xp?: number; }
export const ACTIVITY: ActivityItem[] = [
  { icon: 'Rocket', color: '#3B82F6', text: 'Launched environment nginx-orbit', time: 'just now' },
  { icon: 'CheckCircle2', color: '#22D3EE', text: 'Completed “Run your first container”', time: '12m ago', xp: 50 },
  { icon: 'Zap', color: '#EAB308', text: 'Speed bonus on “Run your first container”', time: '12m ago', xp: 25 },
  { icon: 'Award', color: '#8B5CF6', text: 'Unlocked badge: First Deploy', time: '1h ago' },
  { icon: 'Trash2', color: '#EF4444', text: 'Destroyed environment debug-lab', time: '3h ago' },
  { icon: 'GitBranch', color: '#22D3EE', text: 'Forked community template “Node + Mongo”', time: 'yesterday' },
];

export interface NotificationItem { id: string; type: string; title: string; body: string; time: string; read: boolean; }
export const NOTIFICATIONS: NotificationItem[] = [
  { id: 'n1', type: 'env_expiring', title: 'Environment expiring soon', body: 'nginx-orbit will be destroyed in 5 minutes.', time: '1m', read: false },
  { id: 'n2', type: 'badge_earned', title: 'Badge unlocked', body: 'You earned “Speed Demon”.', time: '12m', read: false },
  { id: 'n3', type: 'leaderboard', title: 'You were overtaken', body: 'kuberoot passed you on the weekly board.', time: '2h', read: false },
  { id: 'n4', type: 'system', title: 'New challenge released', body: '“Canary deployment” is now live.', time: '1d', read: true },
];

export const PRICING = [
  { name: 'Free', price: '$0', cadence: 'forever', highlight: false, features: ['2 concurrent environments', '1 hour max lifetime', '5 AI hints / day', 'All 25 challenges', 'Community templates'], cta: 'Start free' },
  { name: 'Pro', price: '$9', cadence: 'per month', highlight: true, features: ['Unlimited environments', '24 hour lifetime', 'Unlimited AI hints', 'Snapshots (30-day retention)', 'Live share + co-pilot', 'Private templates'], cta: 'Go Pro' },
  { name: 'Teams', price: '$29', cadence: 'per seat / month', highlight: false, features: ['Everything in Pro', 'Team workspace & shared vault', 'Homework assignments', 'Admin analytics', 'SSO (coming soon)'], cta: 'Start a team' },
];

export const TESTIMONIALS = [
  { name: 'Priya N.', role: 'SRE, fintech', quote: 'I finally understand why my pods CrashLoopBackOff. The validation is brutal in the best way.' },
  { name: 'Marcus L.', role: 'Platform engineer', quote: 'Real K3s in the browser with zero setup. This is how DevOps should be taught.' },
  { name: 'Dana R.', role: 'Bootcamp instructor', quote: 'I assign ORBITENV challenges as homework. Completion rates doubled.' },
  { name: 'Tariq S.', role: 'Backend dev', quote: 'The countdown timer makes me actually finish. No more zombie environments.' },
  { name: 'Elena V.', role: 'DevOps lead', quote: 'The AI copilot nudges instead of spoiling. My juniors learn, not copy.' },
];

// ─── Level math (V2: floor(100 * n^1.6)) ──────────────────
export function xpForLevel(n: number) { return Math.floor(100 * Math.pow(n, 1.6)); }
export function levelForXp(xp: number) { let l = 1; while (xpForLevel(l + 1) <= xp) l++; return l; }
export function levelProgress(xp: number) {
  const level = levelForXp(xp);
  const cur = xpForLevel(level);
  const next = xpForLevel(level + 1);
  return { level, cur, next, into: xp - cur, span: next - cur, pct: Math.min(100, Math.round(((xp - cur) / (next - cur)) * 100)) };
}
