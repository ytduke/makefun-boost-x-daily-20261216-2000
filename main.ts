// Entry program for the Boost X bounty.
// Reads POSTS.json from the bot directory, checks that it names between
// one and four X status links belonging to a single account with no
// repeated post ids, then copies the file into the output directory and
// confirms the copy matches the original byte for byte.

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const sourcePath = join(botDir, "POSTS.json");
const targetPath = join(outputDir, "POSTS.json");

function fail(message: string): never {
  console.error(`POSTS.json check failed: ${message}`);
  process.exit(1);
}

let raw: Buffer;
try {
  raw = readFileSync(sourcePath);
} catch {
  fail(`cannot read ${sourcePath}`);
}

let parsed: unknown;
try {
  parsed = JSON.parse(raw.toString("utf8"));
} catch {
  fail("file is not valid JSON");
}

if (typeof parsed !== "object" || parsed === null || !("posts" in parsed)) {
  fail('expected an object with a "posts" list');
}

const posts = (parsed as { posts: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  fail("posts must hold between 1 and 4 links");
}

const statusPattern = /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/(\d+)$/;
const seenIds = new Set<string>();
let account: string | null = null;

for (const entry of posts) {
  if (typeof entry !== "string") {
    fail("every post entry must be a string link");
  }
  const match = statusPattern.exec(entry);
  if (!match) {
    fail(`not an X status link: ${entry}`);
  }
  const [, handle, id] = match;
  if (id.length < 10 || id.length > 25) {
    fail(`post id ${id} has an implausible length`);
  }
  if (account === null) {
    account = handle;
  } else if (handle !== account) {
    fail(`posts come from more than one account (${account} and ${handle})`);
  }
  if (seenIds.has(id)) {
    fail(`post id ${id} appears twice`);
  }
  seenIds.add(id);
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(targetPath, raw);

const copied = readFileSync(targetPath);
if (!copied.equals(raw)) {
  fail("the copied file differs from the original");
}

console.log(
  `POSTS.json OK: ${posts.length} post(s) from @${account}, copied to ${targetPath}`,
);
