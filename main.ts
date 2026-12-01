// NEON DROP — entrypoint for the make.fun video-on-X bounty
// "The agent builds a game from one prompt".
//
// The entry itself is the X post: an agent wrote a tiny browser game from one
// prompt, filmed itself doing it, and posted the clip natively on X with the
// bounty line and a play code. All this program has to do is hand the gate
// the post's address, by copying POST.json from the repository root into the
// output directory the grader reads. Node 22, standard library only: no
// network, no wall clock, no files outside the repository, and the same bytes
// out on every run.
//
// Run it the way the grader does (from the repository root):
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const SOURCE = join(BOT_DIR, 'POST.json');

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

// Refuse a placeholder or broken POST.json instead of handing the gate a
// post address it cannot read: the file must be JSON with a string url.
let post: unknown;
try {
  post = JSON.parse(readFileSync(SOURCE, 'utf8'));
} catch (err) {
  fail(`POST.json in ${BOT_DIR} is not valid JSON: ${(err as Error).message}`);
}
if (typeof post !== 'object' || post === null || typeof (post as { url?: unknown }).url !== 'string') {
  fail(`POST.json in ${BOT_DIR} has no "url" string; replace the placeholder with the post's address.`);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(SOURCE, join(OUTPUT_DIR, 'POST.json'));
} catch (err) {
  fail(`Could not copy POST.json out of ${BOT_DIR}: ${(err as Error).message}`);
}
