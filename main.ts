// Hearth & Ledger — the hand-in program for the make.fun household
// budget site bounty (Node 22, standard library only).
//
// It takes the site as it sits in this repository — the static files
// under app/ and the screenshots under screenshots/ — and lays them
// out in the output directory, then writes the dossier the judge
// reads, using the vendored make.fun library. Running it twice
// writes the same bytes both times.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyInto(name) {
  const from = join(repoRoot, name);
  if (!existsSync(from)) return;
  cpSync(from, join(outputDir, name), { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
copyInto('app');
copyInto('screenshots');

// The scorer's caps, as the starter sets them: the dossier text is
// capped at 160 KiB, at most 4 screenshots of 256 KiB each, and the
// app is at most 993 files and 16 MiB. Anything past a cap is
// refused here, before the entry is ever graded.
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
