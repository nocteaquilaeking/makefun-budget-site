// Hearth & Ledger — hand-in program for the make.fun "best household
// budget site" bounty. Node 22, standard library only.
//
// The entry itself is the static site in app/ beside this file: plain
// HTML, CSS and ES modules that a browser opens at app/index.html, no
// build step, nothing fetched from the network. This program only
// carries it to the grader. It copies app/ and screenshots/ into the
// output directory and writes dossier.json there with the vendored
// make.fun library — untouched, because the scorer rebuilds the
// dossier with its own copy of that library and demands the same
// bytes back. Once the hand-in is written, the program walks it back
// and reports the counts it assembled, writing nothing more.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for
// /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// To look at the site while building it: `node serve.ts`, then open
// http://localhost:8080.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The competition's own ceilings, handed to buildDossier so an entry
// that breaks one fails here with the library's words instead of at
// the scorer: at most 4 screenshots of at most 256 KiB each, at most
// 993 files and directories in app/, at most 16 MiB of app files, and
// the dossier text capped at 160 KiB.
const DOSSIER_LIMITS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, 'app'), join(outDir, 'app'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

// The gate refuses fewer than 3 or more than 4 screenshots, so say
// so here — before the dossier is written — instead of handing the
// scorer an entry it would refuse.
const shotCount = readdirSync(join(outDir, 'screenshots')).filter(
  (name) => !name.startsWith('.'),
).length;
if (shotCount < 3 || shotCount > 4) {
  throw new Error(
    `hearth-and-ledger: expected 3 or 4 screenshots, found ${shotCount} — ` +
    `take the shots in shots.json first`,
  );
}

writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, DOSSIER_LIMITS));

// ---- verify the hand-in, writing nothing -------------------------
// Walk the assembled output and recount it against the same caps, so
// a run reports what it actually handed over: how many entries and
// bytes the app carries, and each screenshot's size. The walk only
// reads — the output stays byte for byte what the scorer will read,
// and two runs of this program produce identical output.

function walk(dir) {
  let entries = 0;
  let bytes = 0;
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const stats = statSync(path);
    entries += 1;
    if (stats.isDirectory()) {
      const inner = walk(path);
      entries += inner.entries;
      bytes += inner.bytes;
    } else {
      bytes += stats.size;
    }
  }
  return { entries, bytes };
}

const appWalk = walk(join(outDir, 'app'));
const shotNames = readdirSync(join(outDir, 'screenshots')).sort();
const shotSizes = shotNames.map((name) => `${name} ${statSync(join(outDir, 'screenshots', name)).size}B`);
console.log(
  `hearth-and-ledger: app ${appWalk.entries} entries, ${appWalk.bytes} bytes; ` +
  `screenshots ${shotNames.length} (${shotSizes.join(', ')}); dossier written`,
);
