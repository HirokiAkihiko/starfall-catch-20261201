// Starfall Catch entry for make.fun: "The agent builds a game from one prompt".
// The entry itself is the X post, so this program only has one job: copy the
// post address from POST.json at the repository root into /output/POST.json,
// where the gate reads it. Node 22, standard library only, no network, and
// the two runs of an entry must write the same bytes — a plain copy does that.
//
// Run it the way the grader does:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });

// Read and validate the post address first: a malformed POST.json must fail
// loudly here instead of silently copying a file the gate cannot read.
const postPath = join(botDir, 'POST.json');
const parsed = JSON.parse(readFileSync(postPath, 'utf8')) as { url?: unknown };
if (typeof parsed.url !== 'string' || !parsed.url.startsWith('https://')) {
  console.error('POST.json holds no https post url');
  process.exit(1);
}

try {
  copyFileSync(postPath, join(outputDir, 'POST.json'));
} catch (err) {
  console.error(`could not copy POST.json from ${botDir}: ${(err as Error).message}`);
  process.exit(1);
}
