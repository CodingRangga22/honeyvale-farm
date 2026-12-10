// Ashfall Acres hand-in program (Node 22, standard library only).
// It copies the prebuilt static game (game/) and its screenshots (screenshots/) byte for byte to
// /output, then writes /output/dossier.json with buildDossier from the vendored make.fun library.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for this bounty: text 160 KiB, 4 screenshots of 256 KiB, 993 game entries, 48 MiB.
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function requireDir(name: string): string {
  const dir = join(repoDir, name);
  if (!existsSync(dir) || !statSync(dir).isDirectory()) {
    throw new Error(`main.ts: ${name}/ is missing next to main.ts`);
  }
  return dir;
}

function copyEntry(): void {
  mkdirSync(outDir, { recursive: true });
  cpSync(requireDir('game'), join(outDir, 'game'), { recursive: true });
  mkdirSync(join(outDir, 'screenshots'), { recursive: true });
  for (const name of readdirSync(requireDir('screenshots')).sort()) {
    if (name.startsWith('.')) continue;
    cpSync(join(repoDir, 'screenshots', name), join(outDir, 'screenshots', name));
  }
}

function writeDossier(): void {
  try {
    writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, CAPS));
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  }
}

copyEntry();
writeDossier();
