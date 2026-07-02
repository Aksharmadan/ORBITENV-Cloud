import { docker } from './docker';

export interface Check {
  type:
    | 'container_running'
    | 'port_exposed'
    | 'http_response'
    | 'file_exists'
    | 'image_exists'
    | 'command_output'
    | 'yaml_contains'
    | 'inspect';
  name?: string;
  port?: number;
  url?: string;
  contains?: string;
  path?: string;
  cmd?: string;
  equals?: unknown;
}

export interface CheckResult {
  check: Check;
  pass: boolean;
  detail: string;
}

/** Run a command inside the user's environment container and capture stdout. */
async function execInContainer(containerId: string, cmd: string): Promise<string> {
  const container = docker.getContainer(containerId);
  const exec = await container.exec({
    Cmd: ['/bin/sh', '-c', cmd],
    AttachStdout: true,
    AttachStderr: true,
  });
  const stream = await exec.start({ hijack: true, stdin: false });
  return new Promise((resolve) => {
    let out = '';
    stream.on('data', (d: Buffer) => (out += d.toString('utf8')));
    stream.on('end', () => resolve(out));
  });
}

/** Evaluate a single validation check against a live container. */
export async function runCheck(containerId: string, check: Check): Promise<CheckResult> {
  try {
    switch (check.type) {
      case 'container_running': {
        const out = await execInContainer(containerId, `docker ps --format '{{.Names}}'`);
        const pass = out.split('\n').some((n) => n.trim() === check.name);
        return { check, pass, detail: pass ? `${check.name} is running` : `${check.name} not found` };
      }
      case 'port_exposed': {
        const out = await execInContainer(containerId, `docker ps --format '{{.Ports}}'`);
        const pass = out.includes(`:${check.port}->`) || out.includes(`${check.port}/tcp`);
        return { check, pass, detail: pass ? `port ${check.port} mapped` : `port ${check.port} not exposed` };
      }
      case 'http_response': {
        const out = await execInContainer(
          containerId,
          `wget -qO- ${check.url} 2>/dev/null || curl -s ${check.url}`
        );
        const pass = check.contains ? out.includes(check.contains) : out.length > 0;
        return { check, pass, detail: pass ? `response matched` : `'${check.contains}' not in response` };
      }
      case 'file_exists': {
        const out = await execInContainer(containerId, `test -f ${check.path} && echo yes || echo no`);
        const pass = out.includes('yes');
        return { check, pass, detail: pass ? `${check.path} exists` : `${check.path} missing` };
      }
      case 'image_exists': {
        const out = await execInContainer(containerId, `docker images --format '{{.Repository}}'`);
        const pass = out.split('\n').some((n) => n.trim() === check.name);
        return { check, pass, detail: pass ? `image ${check.name} built` : `image ${check.name} not found` };
      }
      case 'command_output': {
        const out = await execInContainer(containerId, check.cmd ?? 'true');
        const pass = check.contains ? out.includes(check.contains) : true;
        return { check, pass, detail: pass ? `output matched` : `'${check.contains}' not in output` };
      }
      case 'yaml_contains': {
        const out = await execInContainer(containerId, `cat ${check.path} 2>/dev/null`);
        const pass = check.contains ? out.includes(check.contains) : false;
        return { check, pass, detail: pass ? `found in ${check.path}` : `'${check.contains}' missing` };
      }
      case 'inspect': {
        const out = await execInContainer(
          containerId,
          `docker inspect --format '{{.${check.path}}}' ${check.name ?? ''} 2>/dev/null`
        );
        const pass = out.trim() === String(check.equals);
        return { check, pass, detail: pass ? `inspect matched` : `expected ${check.equals}, got ${out.trim()}` };
      }
      default:
        return { check, pass: false, detail: 'unknown check type' };
    }
  } catch (err) {
    return { check, pass: false, detail: `error: ${(err as Error).message}` };
  }
}

export async function runAllChecks(containerId: string, checks: Check[]) {
  const results: CheckResult[] = [];
  for (const c of checks) results.push(await runCheck(containerId, c));
  return { results, passed: results.every((r) => r.pass) };
}
