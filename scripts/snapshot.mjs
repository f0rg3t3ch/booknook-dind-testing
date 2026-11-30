// Snapshot the built React pages into tests/fixtures/pages.json.
// The Angular port's parity test compares its build with this file.
// Run after `npm run build`:  node scripts/snapshot.mjs
// Node built-ins only. Env: DIST (default dist), OUT (default tests/fixtures/pages.json).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const ROUTES = ['/', '/privacy/', '/terms/', '/delete-account/', '/wishlist/'];

const DIST = process.env.DIST || 'dist';
const OUT = process.env.OUT || 'tests/fixtures/pages.json';

const decode = (s) =>
  s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&');

const clean = (s) => decode(s.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();

const stripNoise = (s) =>
  s
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|noscript)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ');

// Value of one attribute in a tag's source text, decoded; null when absent.
const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i'));
  return m ? decode(m[1] ?? m[2]) : null;
};

const tags = (html, name) => html.match(new RegExp(`<${name}\\b[^>]*>`, 'gi')) || [];

export function extract(html) {
  const bodyMatch = html.match(/<body\b[^>]*>([\s\S]*?)<\/body\s*>/i);
  const body = bodyMatch ? bodyMatch[1] : '';
  const titleMatch = html.match(/<title\b[^>]*>([\s\S]*?)<\/title\s*>/i);

  const meta = tags(html, 'meta');
  const metaContent = (key, value) => {
    const tag = meta.find((t) => attr(t, key) === value);
    return tag ? attr(tag, 'content') : null;
  };

  const og = {};
  for (const t of meta) {
    const prop = attr(t, 'property');
    if (prop && prop.startsWith('og:')) og[prop.slice(3)] = attr(t, 'content');
  }

  const canonicalTag = tags(html, 'link').find((t) => attr(t, 'rel') === 'canonical');

  const jsonLd = [];
  for (const m of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script\s*>/gi)) {
    jsonLd.push(JSON.parse(m[1]));
  }

  const headings = [];
  for (const m of body.matchAll(/<h([1-3])\b[^>]*>([\s\S]*?)<\/h\1\s*>/gi)) {
    headings.push(clean(stripNoise(m[2])));
  }

  const hrefs = [];
  for (const t of tags(body, '[a-z][a-z0-9]*')) {
    const href = attr(t, 'href');
    if (href !== null) hrefs.push(href);
  }

  return {
    title: titleMatch ? clean(titleMatch[1]) : null,
    description: metaContent('name', 'description'),
    canonical: canonicalTag ? attr(canonicalTag, 'href') : null,
    robots: metaContent('name', 'robots'),
    og,
    jsonLd,
    headings,
    text: clean(stripNoise(body)),
    hrefs,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const out = {};
  for (const route of ROUTES) {
    out[route] = extract(readFileSync(join(DIST, route, 'index.html'), 'utf8'));
  }
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n');
  console.log(`wrote ${ROUTES.length} routes to ${OUT}`);
}
