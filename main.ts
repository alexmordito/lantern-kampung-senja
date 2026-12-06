// Lantern of Kampung Senja — make.fun entry program (Node 22, stdlib only).
//
// It hands the game in: copy this repo's game/ and screenshots/ into the
// output directory and write /output/dossier.json with the kit's vendored
// buildDossier library, so the judge reads exactly what the game ships.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The program must be deterministic: run it twice and both runs write the
// same bytes. Copying plain files and calling buildDossier is, so there is
// nothing here that depends on the time, the network or the machine.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's caps for this bounty (RULES.txt): the dossier text is capped
// at 160 KiB, at most 4 screenshots of at most 256 KiB each, game/ at most
// 993 files and 48 MiB in all, and no path under game/ over 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (err instanceof DossierError) {
    // buildDossier stops at the first rule the entry breaks; say which one
    // and fail, so a local run shows it before anything is submitted.
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
