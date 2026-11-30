// Rewrites each built page's <base href> to a relative path to the site root,
// so one build works at booknook.lol/ and at the github.io project-page subpath.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const DIST = process.env.DIST || 'dist/booknook/browser';
const BASE = /<base href="[^"]*">/;

function findHtml(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...findHtml(p));
    else if (entry.name.endsWith('.html')) out.push(p);
  }
  return out;
}

let failed = false;
for (const file of findHtml(DIST).sort()) {
  const rel = relative(DIST, file);
  const html = readFileSync(file, 'utf8');
  if (!BASE.test(html)) {
    // Hand-written files such as 404.html use absolute URLs and need no <base>.
    if (rel.endsWith('index.html')) {
      console.error(`fix-base: no <base> in ${file}`);
      failed = true;
    } else console.log(`${rel}: skipped (no <base>)`);
    continue;
  }
  const depth = rel.split(sep).length - 1;
  const href = '../'.repeat(depth) || './';
  writeFileSync(file, html.replace(BASE, `<base href="${href}">`));
  console.log(`${rel}: <base href="${href}">`);
}
if (failed) process.exit(1);
