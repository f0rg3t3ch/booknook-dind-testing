// QA, content and SEO facet: checks the built static HTML and the site-wide files.
// Run after a build, like the parity suite:
//   npm run build && node --test tests/qa-content-seo.test.mjs
// Env: DIST (default dist/booknook/browser, relative to the repo root).
// Known bugs are `todo` tests: they run and fail, and node:test reports them as todo,
// so the gate stays green while the bug stays visible in the output.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(root, process.env.DIST || 'dist/booknook/browser');
const ORIGIN = 'https://booknook.lol';
const ROUTES = ['/', '/privacy/', '/terms/', '/delete-account/', '/wishlist/'];
const INDEXABLE = ['/', '/privacy/', '/terms/', '/delete-account/'];
const TODAY = new Date().toISOString().slice(0, 10);
const APP_ID = 'dev.forgetech.booknook';
const EMAIL = 'info@forge-tech.dev';
const PLAY_URL = `https://play.google.com/store/apps/details?id=${APP_ID}`;

const built = (rel) => readFileSync(join(DIST, rel), 'utf8');
const pageHtml = (route) => built(join(route, 'index.html'));
const source = (rel) => readFileSync(join(root, rel), 'utf8');

// ---- HTML helpers (regex, no parser dependency) ----

function decode(s) {
  return s
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function parseAttrs(s) {
  const out = {};
  for (const m of s.matchAll(/([A-Za-z_:][\w:.-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) {
    out[m[1].toLowerCase()] = decode(m[2] ?? m[3] ?? m[4] ?? '');
  }
  return out;
}

function tags(html, name) {
  return [...html.matchAll(new RegExp(`<${name}(\\s[^>]*)?>`, 'gi'))].map((m) => parseAttrs(m[1] ?? ''));
}

const metaBy = (html, key, value) =>
  tags(html, 'meta').filter((a) => a[key] === value).map((a) => a.content);

const titleOf = (html) => decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '');

const canonicalOf = (html) =>
  tags(html, 'link').filter((a) => a.rel === 'canonical').map((a) => a.href);

function jsonLdOf(html) {
  const m = html.match(/<script id="json-ld" type="application\/ld\+json">([\s\S]*?)<\/script>/);
  return m ? JSON.parse(m[1]) : undefined;
}

// Every URL-bearing attribute of every element except <base> and <meta>.
function refsOf(html) {
  const refs = [];
  for (const m of html.matchAll(/<([a-zA-Z][\w-]*)(\s[^>]*)?>/g)) {
    const tag = m[1].toLowerCase();
    if (tag === 'base' || tag === 'meta') continue;
    const a = parseAttrs(m[2] ?? '');
    for (const attr of ['href', 'src', 'poster']) if (a[attr]) refs.push(a[attr]);
    if (a.srcset) refs.push(...a.srcset.split(',').map((s) => s.trim().split(/\s+/)[0]));
  }
  return refs;
}

// Refs that point at this site and have no file in the build. Directory URLs map to index.html.
function brokenRefs(html, pageUrl) {
  const baseHref = tags(html, 'base')[0]?.href ?? './';
  const baseUrl = new URL(baseHref, pageUrl);
  const broken = [];
  for (const ref of refsOf(html)) {
    if (!ref || ref.startsWith('#') || /^(mailto|tel|data|javascript):/i.test(ref)) continue;
    const url = new URL(ref, baseUrl);
    if (url.origin !== ORIGIN) continue; // external: not checked here
    const p = decodeURIComponent(url.pathname);
    const file = join(DIST, p.endsWith('/') ? join(p, 'index.html') : p);
    if (!existsSync(file)) broken.push(ref);
  }
  return broken;
}

function pngSize(rel) {
  const b = readFileSync(join(DIST, rel));
  assert.deepStrictEqual(
    [...b.subarray(0, 8)],
    [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
    `${rel} is a PNG`,
  );
  return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
}

// ---- Build present ----

test('build output exists (run npm run build first)', () => {
  assert.ok(existsSync(join(DIST, 'index.html')), `no build at ${DIST}`);
});

// ---- Per-page head: title, description, canonical, Open Graph, Twitter ----

for (const route of ROUTES) {
  test(`head: ${route} title, description and canonical`, () => {
    const html = pageHtml(route);
    const title = titleOf(html);
    assert.ok(title.length > 0 && title !== 'Booknook', `title is the page's own: "${title}"`);
    const desc = metaBy(html, 'name', 'description');
    assert.equal(desc.length, 1, 'one meta description');
    assert.ok(desc[0].length > 0 && desc[0].length <= 160, `description length ${desc[0].length}`);
    assert.deepStrictEqual(canonicalOf(html), [`${ORIGIN}${route}`]);
    assert.equal(html.match(/<html[^>]*\slang="en"/) !== null, true, 'html lang="en"');
  });

  test(`social: ${route} Open Graph and Twitter match the page`, () => {
    const html = pageHtml(route);
    const title = titleOf(html);
    const desc = metaBy(html, 'name', 'description')[0];
    const og = (p) => metaBy(html, 'property', p);
    assert.deepStrictEqual(og('og:title'), [title]);
    assert.deepStrictEqual(og('og:description'), [desc]);
    assert.deepStrictEqual(og('og:url'), [`${ORIGIN}${route}`]);
    assert.deepStrictEqual(og('og:type'), ['website']);
    assert.deepStrictEqual(og('og:site_name'), ['BookNook']);
    assert.deepStrictEqual(og('og:image'), [`${ORIGIN}/og.png`]);
    assert.deepStrictEqual(og('og:image:width'), ['1200']);
    assert.deepStrictEqual(og('og:image:height'), ['630']);
    assert.ok(og('og:image:alt')[0]?.length > 0, 'og:image:alt is set');
    assert.deepStrictEqual(metaBy(html, 'name', 'twitter:card'), ['summary_large_image']);
    assert.deepStrictEqual(metaBy(html, 'name', 'twitter:image'), [`${ORIGIN}/og.png`]);
  });
}

test('titles are unique across pages', () => {
  const titles = ROUTES.map((r) => titleOf(pageHtml(r)));
  assert.equal(new Set(titles).size, titles.length, `duplicate titles: ${titles}`);
});

test('descriptions are unique across pages', () => {
  const descs = ROUTES.map((r) => metaBy(pageHtml(r), 'name', 'description')[0]);
  assert.equal(new Set(descs).size, descs.length, 'duplicate descriptions');
});

// ---- Indexing: noindex only where it belongs ----

for (const route of ROUTES) {
  const personal = route === '/wishlist/';
  test(`robots: ${route} is ${personal ? 'noindex' : 'indexable'}`, () => {
    const robots = metaBy(pageHtml(route), 'name', 'robots');
    assert.deepStrictEqual(
      robots,
      personal ? ['noindex'] : [],
      personal ? 'personal list is noindex in the static HTML' : 'no robots meta on public pages',
    );
  });
}

test('robots: 404 page is noindex', () => {
  assert.deepStrictEqual(metaBy(built('404.html'), 'name', 'robots'), ['noindex, follow']);
});

// ---- JSON-LD: only the landing page, and only true claims ----

test('JSON-LD: only the landing page has it', () => {
  assert.ok(jsonLdOf(pageHtml('/')), 'landing page has JSON-LD');
  for (const route of ROUTES.slice(1)) {
    assert.equal(jsonLdOf(pageHtml(route)), undefined, `${route} has no JSON-LD`);
  }
});

test('JSON-LD: landing page matches the app and the site facts', () => {
  const ld = jsonLdOf(pageHtml('/'));
  assert.equal(ld['@context'], 'https://schema.org');
  assert.equal(ld['@type'], 'MobileApplication');
  assert.equal(ld.name, 'BookNook');
  assert.equal(ld.url, `${ORIGIN}/`);
  assert.equal(ld.operatingSystem, 'Android 8.0+');
  assert.equal(ld.installUrl, PLAY_URL);
  assert.equal(ld.offers['@type'], 'Offer');
  assert.equal(ld.offers.price, '2.99');
  assert.equal(ld.offers.priceCurrency, 'USD');
  assert.equal(ld.publisher['@type'], 'Organization');
  assert.equal(ld.publisher.name, 'Forge-Tech');
});

test('JSON-LD: landing price agrees with the visible description', () => {
  const ld = jsonLdOf(pageHtml('/'));
  const desc = metaBy(pageHtml('/'), 'name', 'description')[0];
  assert.ok(desc.includes(`$${ld.offers.price}`), `description mentions $${ld.offers.price}`);
});

test('JSON-LD: claims no ratings or reviews', () => {
  const raw = JSON.stringify(jsonLdOf(pageHtml('/')));
  for (const key of ['aggregateRating', 'ratingValue', 'reviewCount', '"review"']) {
    assert.ok(!raw.includes(key), `JSON-LD has ${key}`);
  }
});

// ---- Origin consistency: booknook.lol everywhere ----

test('origin: site-info.ts url is https://booknook.lol/', () => {
  assert.equal(source('src/app/site-info.ts').match(/\burl: '([^']+)'/)?.[1], `${ORIGIN}/`);
});

test('origin: CNAME, sitemap, robots and 404 all use booknook.lol', () => {
  assert.equal(built('CNAME').trim(), 'booknook.lol');
  for (const loc of built('sitemap.xml').matchAll(/<loc>([^<]*)<\/loc>/g)) {
    assert.ok(loc[1].startsWith(`${ORIGIN}/`), `sitemap loc ${loc[1]}`);
  }
  assert.ok(built('robots.txt').includes(`Sitemap: ${ORIGIN}/sitemap.xml`), 'robots points at the sitemap');
  const absolute = [...built('404.html').matchAll(/https?:\/\/[^\s'"()]+/g)].map((m) => m[0]);
  assert.ok(absolute.length > 0, '404 uses absolute URLs');
  for (const u of absolute) assert.ok(u.startsWith(`${ORIGIN}/`), `404 URL ${u}`);
});

test('origin: no github.io address in the built output', () => {
  const offenders = [];
  for (const rel of ['index.html', 'privacy/index.html', 'terms/index.html', 'delete-account/index.html',
    'wishlist/index.html', '404.html', 'sitemap.xml', 'robots.txt', 'CNAME', 'site.webmanifest']) {
    if (built(rel).includes('github.io')) offenders.push(rel);
  }
  assert.deepStrictEqual(offenders, []);
});

test('origin: no root-relative href or src in built pages', () => {
  for (const route of ROUTES) {
    assert.doesNotMatch(pageHtml(route), /\s(href|src)="\/(?!\/)/, `${route} has a root-relative URL`);
  }
});

// ---- Sitemap and robots ----

test('sitemap lists exactly the indexable pages', () => {
  const locs = [...built('sitemap.xml').matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]).sort();
  assert.deepStrictEqual(locs, INDEXABLE.map((r) => `${ORIGIN}${r}`).sort());
});

test('sitemap: every entry is canonical on its page and indexable', () => {
  for (const route of INDEXABLE) {
    assert.deepStrictEqual(canonicalOf(pageHtml(route)), [`${ORIGIN}${route}`]);
    assert.deepStrictEqual(metaBy(pageHtml(route), 'name', 'robots'), []);
  }
});

test('sitemap: lastmod is a real date and not in the future', () => {
  for (const m of built('sitemap.xml').matchAll(/<lastmod>([^<]*)<\/lastmod>/g)) {
    assert.match(m[1], /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(!Number.isNaN(Date.parse(m[1])), `${m[1]} parses`);
    assert.ok(m[1] <= TODAY, `${m[1]} is not after ${TODAY}`);
  }
});

test('sitemap: wishlist is excluded from the sitemap and not disallowed in robots', () => {
  assert.ok(!built('sitemap.xml').includes('/wishlist/'), 'wishlist in sitemap');
  assert.doesNotMatch(built('robots.txt'), /Disallow:.*wishlist/i);
});

test('robots: allows crawling and names the sitemap', () => {
  const lines = built('robots.txt').split('\n').map((l) => l.trim());
  assert.ok(lines.includes('User-agent: *'));
  assert.ok(lines.includes('Allow: /'));
  assert.ok(!lines.some((l) => /^Disallow:\s*\/?$/.test(l)), 'no blanket Disallow');
});

test('Terms "Last updated" matches its sitemap lastmod and is not in the future', () => {
  const m = pageHtml('/terms/').match(/Last updated (\d{1,2} [A-Za-z]+ \d{4})\./);
  assert.ok(m, 'Terms has a Last updated line');
  const iso = new Date(`${m[1]} UTC`).toISOString().slice(0, 10);
  const lastmod = built('sitemap.xml').match(/<loc>https:\/\/booknook\.lol\/terms\/<\/loc><lastmod>([^<]*)</)?.[1];
  assert.equal(iso, lastmod);
  assert.ok(iso <= TODAY, `${iso} is not after ${TODAY}`);
});

// ---- Assets: manifest, icons, og.png, links ----

test('og.png is a 1200x630 PNG', () => {
  assert.deepStrictEqual(pngSize('og.png'), { width: 1200, height: 630 });
});

test('manifest icons exist and match their declared sizes', () => {
  const manifest = JSON.parse(built('site.webmanifest'));
  assert.ok(manifest.icons.length > 0);
  for (const icon of manifest.icons) {
    const [w, h] = icon.sizes.split('x').map(Number);
    assert.deepStrictEqual(pngSize(icon.src), { width: w, height: h }, icon.src);
    assert.equal(icon.type, 'image/png');
  }
});

test('apple-touch-icon and favicon-32 are the sizes they claim', () => {
  assert.deepStrictEqual(pngSize('apple-touch-icon.png'), { width: 180, height: 180 });
  assert.deepStrictEqual(pngSize('favicon-32.png'), { width: 32, height: 32 });
});

test('links: every local ref on every page resolves to a built file (favicon.ico: see BUG test)', () => {
  for (const route of ROUTES) {
    const broken = brokenRefs(pageHtml(route), `${ORIGIN}${route}`).filter((r) => r !== 'favicon.ico');
    assert.deepStrictEqual(broken, [], `${route}`);
  }
  assert.deepStrictEqual(brokenRefs(built('404.html'), `${ORIGIN}/404.html`), []);
});

test(
  'BUG: favicon.ico is linked by every page but not built',
  { todo: 'BUG: every page links favicon.ico, which is not in public/ or the build' },
  () => {
    for (const route of ROUTES) {
      assert.ok(existsSync(join(DIST, 'favicon.ico')), `favicon.ico missing (linked from ${route})`);
    }
  },
);

test(
  'BUG: manifest is linked from every page',
  { todo: 'BUG: site.webmanifest is built but no page has <link rel="manifest">' },
  () => {
    for (const route of ROUTES) {
      const links = tags(pageHtml(route), 'link').filter((a) => a.rel === 'manifest');
      assert.equal(links.length, 1, `${route} links the manifest`);
    }
  },
);

test('404 page: absolute site URLs only, and its assets exist', () => {
  const html = built('404.html');
  assert.doesNotMatch(html, /\s(href|src)="(?!https:\/\/booknook\.lol\/)(?!#)/, 'relative URL in 404');
  assert.deepStrictEqual(brokenRefs(html, `${ORIGIN}/404.html`), []);
});

// ---- Contact email and Play URL ----

test('site-info email is the contact address', () => {
  assert.equal(source('src/app/site-info.ts').match(/\bemail: '([^']+)'/)?.[1], EMAIL);
});

test('every mailto in the build targets the contact address', () => {
  for (const route of [...ROUTES, '/404.html']) {
    const html = route === '/404.html' ? built('404.html') : pageHtml(route);
    for (const m of html.matchAll(/href="mailto:([^"?]*)/g)) {
      assert.equal(decode(m[1]), EMAIL, `mailto on ${route}`);
    }
  }
});

test('no other email address appears in built HTML', () => {
  const found = new Set();
  for (const route of ROUTES) {
    for (const m of pageHtml(route).matchAll(/[\w.+-]+@[\w-]+\.[\w.-]+/g)) found.add(m[0]);
  }
  assert.deepStrictEqual([...found], [EMAIL]);
});

test('Play URL: site-info and landing link use the app applicationId, not the debug one', () => {
  assert.equal(source('src/app/site-info.ts').match(/\bplayUrl: '([^']+)'/)?.[1], PLAY_URL);
  assert.ok(pageHtml('/').includes(PLAY_URL), 'landing links the Play listing');
  assert.ok(!PLAY_URL.includes('.debug'), 'Play URL uses the release applicationId');
});
