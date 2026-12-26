import { execFileSync } from 'node:child_process';
import { setTimeout as pause } from 'node:timers/promises';

const name = 'tbgp-user-web-app-e2e';
const docker = (...command: string[]) => execFileSync('docker', command, { encoding: 'utf8' });

/** The app's image, held as the release holds it: no privilege, nothing written but to /tmp. Stopped after the tests. */
export default async function serve() {
  const stop = () => docker('rm', '--force', name);
  stop();
  docker(
    ...['run', '--detach', '--name', name, '--publish', '127.0.0.1:5474:8080'],
    ...['--read-only', '--tmpfs', '/tmp', '--cap-drop', 'ALL', '--security-opt', 'no-new-privileges'],
    'tbgp-local/user-web-app',
  );
  for (let tries = 0; docker('inspect', '--format', '{{.State.Health.Status}}', name).trim() !== 'healthy'; tries++) {
    if (tries === 60) {
      const log = docker('logs', name);
      stop();
      throw new Error(`the image is not healthy after 30 seconds: ${log}`);
    }
    await pause(500);
  }
  return stop;
}
