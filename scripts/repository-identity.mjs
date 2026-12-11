import { execFileSync } from 'node:child_process';
import { readFileSync, realpathSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

try {
  const expectedRoot = realpathSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'));
  const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  const currentRoot = realpathSync(git('rev-parse', '--show-toplevel'));
  const remote = git('remote', 'get-url', 'origin');
  const manifest = JSON.parse(readFileSync(path.join(expectedRoot, 'package.json'), 'utf8'));
  const allowedRemotes = new Set([
    'https://github.com/outletliteserver-byte/outletlite-sicherheitsakademie.git',
    'https://github.com/outletliteserver-byte/outletlite-sicherheitsakademie',
    'git@github.com:outletliteserver-byte/outletlite-sicherheitsakademie.git',
  ]);
  if (currentRoot !== expectedRoot || !allowedRemotes.has(remote) ||
      manifest.name !== 'outletlite-sicherheitsakademie') {
    throw new Error('repository root, origin or application manifest does not match');
  }
  console.log('Repository identity verified.');
} catch (error) {
  console.error(`Repository identity check failed: ${error.message}`);
  process.exitCode = 1;
}
