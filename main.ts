// Entry program for make.fun's "Boost make.fun's newest posts on X" bounty.
//
// The entry itself is the posts named in POSTS.json: up to four posts on X, each a
// quote of a different one of @makefunai's newest posts, with make.fun, the
// @makefunai tag, and a play code in each post's own words. The house reads the
// posts and their likes, reposts, and quotes from X; nothing this program writes
// is scored.
//
// What the program does is small and deterministic: it reads POSTS.json from the
// repository, checks that it names one to four X post addresses, and writes the
// same list to POSTS.json in the output directory. Two runs on the same
// repository write identical bytes and exit 0.
//
// In the grader the repository sits read-only at /bot and the output directory is
// /output. Locally, point the two environment variables at your own folders:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function fail(message: string): never {
  console.error(`boost-x entry: ${message}`);
  process.exit(1);
}

let raw: string;
try {
  raw = readFileSync(join(botDir, 'POSTS.json'), 'utf8');
} catch {
  fail(`POSTS.json not readable in ${botDir}`);
}

let parsed: unknown;
try {
  parsed = JSON.parse(raw);
} catch {
  fail('POSTS.json is not valid JSON');
}

const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  fail('POSTS.json must name between one and four posts');
}

const postAddress = /^https:\/\/(x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/([0-9]+)$/;
const handles = new Set<string>();
const postIds = new Set<string>();
for (const post of posts) {
  const match = typeof post === 'string' ? postAddress.exec(post) : null;
  if (!match) {
    fail(`not an X post address: ${String(post)}`);
  }
  handles.add(match[2].toLowerCase());
  postIds.add(match[3]);
}
if (handles.size !== 1) {
  fail('POSTS.json must name posts from one X account');
}
if (postIds.size !== posts.length) {
  fail('POSTS.json names the same post twice');
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, 'POSTS.json'), `${JSON.stringify({ posts }, null, 2)}\n`, 'utf8');
