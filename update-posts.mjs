// Writes the real X post URLs into POSTS.json.
// Usage: node update-posts.mjs <url1> [url2] [url3] [url4]
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const urls = process.argv.slice(2);
if (urls.length < 1 || urls.length > 4) {
  console.error("give between 1 and 4 post URLs");
  process.exit(1);
}
const here = dirname(fileURLToPath(import.meta.url));
const body = JSON.stringify({ posts: urls }, null, 2) + "\n";
writeFileSync(join(here, "POSTS.json"), body);
console.log(`POSTS.json now lists ${urls.length} post(s)`);
