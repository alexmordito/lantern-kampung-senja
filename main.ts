// Lantern of Kampung Senja — make.fun entry program (Node 22, stdlib only).
//
// It hands the game in: this repo's game/ and screenshots/ are copied
// into the output directory, and /output/dossier.json is written with the
// kit's vendored buildDossier library, so the judge reads exactly what
// the game ships. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for
// /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The program must be deterministic: run it twice and both runs write
// the same bytes. Copying plain files and calling buildDossier is, so
// nothing here depends on the time, the network or the machine.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const destDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's caps for this bounty (RULES.txt): the dossier text is
// capped at 160 KiB, at most 4 screenshots of at most 256 KiB each,
// game/ at most 993 files and 48 MiB in all, and no path under game/
// over 1000 bytes.
const limits: DossierCaps = {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

mkdirSync(destDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(destDir, 'game'), { recursive: true });
mkdirSync(join(destDir, 'screenshots'), { recursive: true });
const shotDir = join(repoRoot, 'screenshots');
if (existsSync(shotDir)) {
  cpSync(shotDir, join(destDir, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(destDir, 'dossier.json'), buildDossier(destDir, limits));
} catch (err) {
  if (err instanceof DossierError) {
    // buildDossier stops at the first rule the entry breaks; say which
    // one and fail, so a local run shows it before anything is submitted.
    console.error(`dossier: not written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
