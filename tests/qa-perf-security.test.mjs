// QA, perf-security facet: budgets, references, first-render determinism, secrets, external origins.
// Run after `npm run build`:  node --test tests/qa-perf-security.test.mjs
// Env: DIST (default dist/booknook/browser, relative to the repo root).
// Budgets are today's sizes (build at fork/angular-rewrite 5767e33, 2026-11-30) plus 10%, rounded up.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, relative, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(root, process.env.DIST || 'dist/booknook/browser');
const SRC = join(root, 'src', 'app');
const ORIGIN = 'https://site.test/';
const budget = (today) => Math.ceil(today * 1.1);

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
const distFiles = walk(DIST).map((p) => relative(DIST, p).split(/[\\/]/).join('/'));
const distText = (exts) => distFiles.filter((f) => exts.includes(extname(f)));
const bytes = (rel) => statSync(join(DIST, rel)).size;
const read = (rel) => readFileSync(join(DIST, rel), 'utf8');

// ---- size budgets -------------------------------------------------------------------------

const JS_TODAY = 280691 + 34585; // main + polyfills
const CSS_TODAY = 20858;
const FONTS_TODAY = {
  'fonts/fredoka-latin.woff2': 67808,
  'fonts/fredoka-latin-ext.woff2': 7396,
  'fonts/nunito-latin.woff2': 39864,
  'fonts/nunito-latin-ext.woff2': 27428,
};
const ROOMS_TODAY = {
  'rooms/dusk-dark.webp': 84854,
  'rooms/dusk-light.webp': 65592,
  'rooms/forest-dark.webp': 94270,
  'rooms/forest-light.webp': 136312,
  'rooms/midnight-dark.webp': 87218,
  'rooms/midnight-light.webp': 80252,
  'rooms/rainy_cafe-dark.webp': 83772,
  'rooms/rainy_cafe-light.webp': 109942,
  'rooms/seaside-dark.webp': 98750,
  'rooms/seaside-light.webp': 107508,
};
// Screens: one shared cap, from the largest of today's screens (forest-light-home-720.webp).
const SCREEN_CAP_TODAY = 93570;
const IMAGES_TODAY = {
  'og.png': 721170,
  'icon.png': 16634,
  'icon-192.png': 25679,
  'icon-512.png': 139394,
  'apple-touch-icon.png': 22912,
  'favicon-32.png': 1998,
};

test('JS total is within today\'s size + 10%', () => {
  const total = distText(['.js']).reduce((n, f) => n + bytes(f), 0);
  assert.ok(total <= budget(JS_TODAY), `JS ${total} B > budget ${budget(JS_TODAY)} B`);
});

test('CSS total is within today\'s size + 10%', () => {
  const total = distText(['.css']).reduce((n, f) => n + bytes(f), 0);
  assert.ok(total <= budget(CSS_TODAY), `CSS ${total} B > budget ${budget(CSS_TODAY)} B`);
});

for (const [rel, today] of Object.entries(FONTS_TODAY)) {
  test(`font ${rel} is within budget`, () => {
    assert.ok(existsSync(join(DIST, rel)), `${rel} missing`);
    assert.ok(bytes(rel) <= budget(today), `${bytes(rel)} B > ${budget(today)} B`);
  });
}

for (const [rel, today] of Object.entries(ROOMS_TODAY)) {
  test(`painting ${rel} is within budget`, () => {
    assert.ok(existsSync(join(DIST, rel)), `${rel} missing`);
    assert.ok(bytes(rel) <= budget(today), `${bytes(rel)} B > ${budget(today)} B`);
  });
}

test('every window screenshot is within budget', () => {
  const screens = distFiles.filter((f) => f.startsWith('screens/') && f.endsWith('.webp'));
  assert.ok(screens.length > 0, 'no screens in dist');
  const over = screens.filter((f) => bytes(f) > budget(SCREEN_CAP_TODAY));
  assert.deepEqual(over, [], `over ${budget(SCREEN_CAP_TODAY)} B: ${over.join(', ')}`);
});

for (const [rel, today] of Object.entries(IMAGES_TODAY)) {
  test(`image ${rel} is within budget`, () => {
    assert.ok(existsSync(join(DIST, rel)), `${rel} missing`);
    assert.ok(bytes(rel) <= budget(today), `${bytes(rel)} B > ${budget(today)} B`);
  });
}

test('every font, painting, screen and icon in dist has a budget', () => {
  const known = new Set([
    ...Object.keys(FONTS_TODAY),
    ...Object.keys(ROOMS_TODAY),
    ...Object.keys(IMAGES_TODAY),
  ]);
  const unbudgeted = distFiles.filter((f) => {
    if (!['.woff2', '.webp', '.png'].includes(extname(f))) return false;
    return !known.has(f) && !f.startsWith('screens/');
  });
  assert.deepEqual(unbudgeted, []);
});

// ---- references ----------------------------------------------------------------------------

// A reference that is known to be broken. The todo test below owns the bug.
const KNOWN_BROKEN = new Set(['favicon.ico']);

function baseOf(html) {
  const m = html.match(/<base\s[^>]*href="([^"]*)"/i);
  return m ? m[1] : null;
}

// Does the file a URL points to exist in dist? Directory URLs map to their index.html.
function existsForUrl(u) {
  let rel = decodeURIComponent(u.pathname).replace(/^\//, '');
  if (rel === '' || rel.endsWith('/')) rel += 'index.html';
  return existsSync(join(DIST, rel));
}

function missingHtmlRefs() {
  const missing = [];
  for (const page of distText(['.html'])) {
    const html = read(page);
    const pageUrl = new URL(page, ORIGIN);
    const base = baseOf(html);
    const baseUrl = base ? new URL(base, pageUrl) : pageUrl;
    const refs = [
      ...[...html.matchAll(/\s(?:src|href)="([^"]*)"/g)].map((m) => m[1]),
      ...[...html.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)].map((m) => m[1]),
    ];
    for (const ref of refs) {
      if (ref.startsWith('#') || ref === '') continue;
      const u = new URL(ref, baseUrl);
      if (u.protocol !== 'https:' && u.protocol !== 'http:') continue; // mailto:, data:
      if (u.origin !== new URL(ORIGIN).origin && u.host !== 'booknook.lol') continue; // external
      if (KNOWN_BROKEN.has(decodeURIComponent(u.pathname).replace(/^\//, ''))) continue;
      if (!existsForUrl(u)) missing.push(`${page} -> ${ref}`);
    }
  }
  return missing;
}

test('every src/href and url() in dist HTML resolves to a file', () => {
  assert.deepEqual(missingHtmlRefs(), []);
});

test('every url() in dist CSS resolves to a file', () => {
  const missing = [];
  for (const css of distText(['.css'])) {
    for (const m of read(css).matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) {
      const ref = m[1];
      if (ref.startsWith('data:') || ref.startsWith('#')) continue;
      const u = new URL(ref, new URL(css, ORIGIN));
      if (u.protocol !== 'https:' && u.protocol !== 'http:') continue;
      if (u.host !== 'site.test' && u.host !== 'booknook.lol') continue;
      if (!existsForUrl(u)) missing.push(`${css} -> ${ref}`);
    }
  }
  assert.deepEqual(missing, []);
});

test('no root-relative src or href in dist HTML', () => {
  const bad = [];
  for (const page of distText(['.html'])) {
    for (const m of read(page).matchAll(/\s(?:src|href)="(\/[^"]*)"/g)) {
      if (!m[1].startsWith('//')) bad.push(`${page} -> ${m[1]}`);
    }
  }
  assert.deepEqual(bad, []);
});

test('BUG: favicon.ico is linked from <head> but missing from dist', {
  todo: 'BUG: src/index.html:8 links href="favicon.ico", which is not in public/ or dist',
}, () => {
  assert.ok(existsSync(join(DIST, 'favicon.ico')));
});

// ---- first render: no clock or randomness, browser APIs only after render ------------------

function srcFiles() {
  return walk(SRC).filter((p) => p.endsWith('.ts') || p.endsWith('.html'));
}
const rel = (p) => relative(SRC, p).split(/[\\/]/).join('/');

// Index ranges covered by calls to `name(...)`, found by matching parentheses.
function callRanges(text, name) {
  const ranges = [];
  for (const m of text.matchAll(new RegExp(`\\b${name}\\(`, 'g'))) {
    let depth = 0;
    let i = m.index + name.length;
    for (; i < text.length; i++) {
      if (text[i] === '(') depth++;
      else if (text[i] === ')' && --depth === 0) break;
    }
    ranges.push([m.index, i]);
  }
  return ranges;
}

// Browser-only globals that must not run during the first (prerendered) render.
// Real API uses only: the word "window" in class names, comments and copy is not a read.
const BROWSER = /\b(localStorage|sessionStorage|navigator)\b|\bmatchMedia\(|\bwindow\.|\bdocument\./g;

// Known browser reads that are safe outside afterNextRender, and why.
const GUARDED_BROWSER = [
  { file: 'mood.service.ts', text: 'localStorage.getItem(KEY)', why: 'load(): called only from the afterNextRender block' },
  { file: 'mood.service.ts', text: 'localStorage.setItem(KEY', why: 'effect: writes only after a visitor pick (this.chosen)' },
  { file: 'pages/wishlist.ts', text: 'window.location.hash', why: 'load(): called from afterNextRender and its hashchange listener' },
];

test('src/app has no Math.random or Date.now (nothing random or timed in first render)', () => {
  const hits = [];
  for (const file of srcFiles()) {
    const text = readFileSync(file, 'utf8');
    for (const m of text.matchAll(/Math\.random|Date\.now/g)) hits.push(`${rel(file)}: ${m[0]}`);
  }
  assert.deepEqual(hits, []);
});

test('BUG: Layout reads the clock in its first render (new Date() as a field initializer)', {
  todo: 'BUG: src/app/components/layout.ts:42 `readonly year = new Date().getFullYear()` runs on the first render, so the prerendered year can differ from the client\'s',
}, () => {
  const hits = [];
  for (const file of srcFiles()) {
    const text = readFileSync(file, 'utf8');
    const inRender = callRanges(text, 'afterNextRender');
    for (const m of text.matchAll(/new Date\(/g)) {
      const at = m.index;
      if (!inRender.some(([s, e]) => at >= s && at <= e)) {
        hits.push(`${rel(file)}:${text.slice(0, at).split('\n').length}`);
      }
    }
  }
  assert.deepEqual(hits, []);
});

test('browser globals in src/app run only inside afterNextRender or a guarded helper', () => {
  const bad = [];
  for (const file of srcFiles()) {
    const text = readFileSync(file, 'utf8');
    const safe = callRanges(text, 'afterNextRender');
    for (const m of text.matchAll(BROWSER)) {
      const at = m.index;
      if (safe.some(([s, e]) => at >= s && at <= e)) continue;
      const line = text.slice(text.lastIndexOf('\n', at) + 1, text.indexOf('\n', at));
      const ok = GUARDED_BROWSER.some((g) => rel(file).endsWith(g.file) && line.includes(g.text));
      if (!ok) bad.push(`${rel(file)}: ${line.trim()}`);
    }
  }
  assert.deepEqual(bad, []);
});

// ---- secrets and personal data in dist -----------------------------------------------------

const PUBLISHABLE_KEY = 'sb_publishable_RP6-ZMAs4CznfgBreTn4bw_v3eyhZSx';

test('dist holds only the Supabase publishable key, no other secrets', () => {
  const texts = distText(['.html', '.js', '.css', '.json', '.xml', '.webmanifest', '.txt']);
  const found = new Set();
  const forbidden = [];
  for (const f of texts) {
    const t = read(f);
    for (const m of t.matchAll(/sb_[a-z]+_[A-Za-z0-9_-]+/g)) found.add(m[0]);
    if (/service_role|sb_secret_|-----BEGIN [A-Z ]*PRIVATE KEY|AKIA[0-9A-Z]{16}|sk_live_|eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{10,}/.test(t)) {
      forbidden.push(f);
    }
  }
  assert.deepEqual([...found], [PUBLISHABLE_KEY]);
  assert.deepEqual(forbidden, []);
});

test('dist ships no source maps and no local paths or personal email', () => {
  assert.deepEqual(distFiles.filter((f) => f.endsWith('.map')), []);
  const leaks = [];
  for (const f of distText(['.html', '.js', '.css', '.json', '.xml', '.txt'])) {
    const t = read(f);
    if (/\/home\/|\/agent\/workspace|\/Users\//.test(t)) leaks.push(`${f}: local path`);
    for (const m of t.matchAll(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}/g)) {
      if (m[0] !== 'info@forge-tech.dev') leaks.push(`${f}: ${m[0]}`);
    }
  }
  assert.deepEqual(leaks, []);
});

// ---- external origins ----------------------------------------------------------------------

// Hosts dist may talk to. Supabase (wishlist RPC), Play (store link), Open Library (covers),
// and the company site, schema.org and XML namespace URIs (identifiers, not fetched).
const EXTERNAL_HOSTS = new Set([
  'zyaqqteivuzapbwuhvnx.supabase.co', // the app's sync project: shared_wishlist RPC
  'play.google.com', // the Play store listing
  'openlibrary.org', // book links
  'covers.openlibrary.org', // book covers
  'forge-tech.dev', // company link and footer
  'schema.org', // JSON-LD vocabulary
  'www.w3.org', // XML namespaces only
  'www.sitemaps.org', // sitemap namespace only
  'angular.dev', // Angular's XSS docs link inside the framework bundle
  'booknook.lol', // our own origin
]);

test('every external URL in dist is https and on the allowlist', () => {
  const bad = [];
  for (const f of distText(['.html', '.js', '.css', '.json', '.xml', '.webmanifest', '.txt'])) {
    for (const m of read(f).matchAll(/https?:\/\/[^\s"'`<>\\)]+/g)) {
      const url = m[0];
      const host = url.replace(/^https?:\/\//, '').split(/[/?#:]/)[0];
      if (!host || host.includes('$')) continue; // template fragment, e.g. https://${x}
      const NAMESPACE_HOSTS = ['www.w3.org', 'www.sitemaps.org']; // XML identifiers, never fetched
      if (url.startsWith('http://') && !NAMESPACE_HOSTS.includes(host)) bad.push(`${f}: insecure ${url}`);
      else if (!EXTERNAL_HOSTS.has(host)) bad.push(`${f}: ${host}`);
    }
  }
  assert.deepEqual([...new Set(bad)], []);
});
