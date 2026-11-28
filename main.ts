import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// The source is always relative to this entrypoint, independent of the caller's cwd.
const repository = fileURLToPath(new URL('.', import.meta.url));
const destination = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
const sourceApp = join(repository, 'app');
const sourceShots = join(repository, 'screenshots');

function validateSource(): void {
  if (!existsSync(join(sourceApp, 'index.html'))) throw new Error('Nestwell needs app/index.html.');
  const images = readdirSync(sourceShots).filter(name => !name.startsWith('.')).sort();
  if (images.length !== 4) throw new Error('Nestwell ships exactly four screenshots.');
  for (const name of images) {
    const image = statSync(join(sourceShots, name));
    if (!image.isFile() || !/^[A-Za-z0-9_][A-Za-z0-9._-]*\.(png|jpe?g)$/i.test(name)) {
      throw new Error(`Invalid screenshot: ${name}`);
    }
    if (image.size > 262144) throw new Error(`Screenshot exceeds 256 KiB: ${name}`);
  }
}

function publish(): void {
  validateSource();
  if (destination === repository.replace(/\/$/, '') || destination === sourceApp || destination === sourceShots) {
    throw new Error('Choose an output directory separate from the source.');
  }
  mkdirSync(destination, { recursive: true });
  // Replace only our own output trees, so a second run cannot retain stale app files.
  for (const name of ['app', 'screenshots']) {
    const target = join(destination, name);
    rmSync(target, { recursive: true, force: true });
    cpSync(join(repository, name), target, { recursive: true, dereference: false });
  }
  const dossier = buildDossier(destination, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216
  });
  // Do not parse, pretty-print, or wrap these bytes: the gate rebuilds this exact file.
  writeFileSync(join(destination, 'dossier.json'), dossier);
  console.log('Nestwell: offline app, four screenshots, and dossier.json are ready.');
}

try {
  publish();
} catch (error) {
  console.error(`Nestwell could not prepare the entry: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
