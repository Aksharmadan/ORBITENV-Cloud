import Docker from 'dockerode';
import { config } from '../config';

/** Build a Dockerode client from DOCKER_HOST.
 *  Supports tcp://host:port (DinD) and unix socket fallback. */
function makeDocker(): Docker {
  const host = config.dockerHost;
  if (host.startsWith('tcp://')) {
    const url = new URL(host);
    return new Docker({ host: url.hostname, port: Number(url.port || 2375) });
  }
  if (host.startsWith('unix://')) {
    return new Docker({ socketPath: host.replace('unix://', '') });
  }
  return new Docker({ socketPath: '/var/run/docker.sock' });
}

export const docker = makeDocker();

export async function dockerReachable(): Promise<boolean> {
  try {
    await docker.ping();
    return true;
  } catch {
    return false;
  }
}
