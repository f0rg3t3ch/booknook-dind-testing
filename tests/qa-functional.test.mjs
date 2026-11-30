// QA, functional facet: routes and the 404 fallback, internal links and assets at both page
// depths (/ and /privacy/ etc.), mood/mode logic, and the wishlist client with fetch mocked.
// Run after `npm run build`:
//   node --test tests/qa-functional.test.mjs
// Tests marked `todo: 'BUG: ...'` are open bugs: they report as todo until the bug is fixed.
// Browser-only behaviour (picker, storage round-trip, query params after mount) is NOT covered
// here; see the human checks in the QA report.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { registerHooks } from 'node:module';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(root, 'src', 'app');
const DIST = join(root, process.env.DIST || 'dist/booknook/browser');
const SITE = 'https://booknook.lol';
const PAGES = ['', 'privacy/', 'terms/', 'delete-account/', 'wishlist/']; // prerendered routes
const SHOWN_IN_SEARCH = ['', 'privacy/', 'terms/', 'delete-account/']; // sitemap.xml

// The app imports siblings without an extension (Angular style). Let node find the .ts files
// so the real wishlist client and moods can be imported and tested.
registerHooks({
  resolve(spec, ctx, next) {
    if (spec.startsWith('.') && !/\.[cm]?[jt]s$/.test(spec) && ctx.parentURL?.startsWith('file:')) {
      const cand = new URL(spec + '.ts', ctx.parentURL);
      if (existsSync(fileURLToPath(cand))) return { url: cand.href, shortCircuit: true };
    }
    return next(spec, ctx);
  },
});

const wl = await import('../src/app/wishlist.ts');
const moods = await import('../src/app/moods.ts');
const images = await import('../src/app/images.ts');
const { site } = await import('../src/app/site-info.ts');

const read = (rel) => readFileSync(join(root, rel), 'utf8');
const html = (route) => readFileSync(join(DIST, route, 'index.html'), 'utf8');
const baseOf = (doc) => doc.match(/<base href="([^"]*)"/)?.[1] ?? './';

// The URL a relative ref lands on, as a browser resolves it: against <base>, which is itself
// relative to the page (privacy/ has <base href="../">).
function resolveRef(ref, route, doc = html(route)) {
  return new URL(ref, new URL(baseOf(doc), new URL(route, `${SITE}/`)));
}
// The file that URL names in the build: /x/ is x/index.html.
function fileFor(url) {
  const p = decodeURIComponent(new URL(url).pathname).replace(/^\//, '');
  return join(DIST, p, p === '' || p.endsWith('/') ? 'index.html' : '');
}
// href/src/srcset values in a page, without external, mailto, data and fragment-only refs.
function refsOf(doc) {
  const out = [];
  for (const m of doc.matchAll(/\s(?:href|src)="([^"]*)"/g)) out.push(m[1]);
  for (const m of doc.matchAll(/\ssrcset="([^"]*)"/g)) {
    for (const part of m[1].split(',')) out.push(part.trim().split(/\s+/)[0]);
  }
  return out.filter((r) => r && !/^(https?:|mailto:|data:|#)/.test(r));
}

// ---------------------------------------------------------------- routes and the 404 fallback

test('every prerendered route is built as its own page', () => {
  const routes = [...read('src/app/app.routes.ts').matchAll(/path: '([^']*)'/g)]
    .map((m) => m[1])
    .filter((p) => p !== '**');
  const server = read('src/app/app.routes.server.ts');
  for (const r of routes) {
    assert.match(server, new RegExp(`path: '${r}', renderMode: RenderMode\\.Prerender`), `${r} prerendered`);
  }
  for (const route of PAGES) {
    assert.ok(existsSync(join(DIST, route, 'index.html')), `/${route} built`);
  }
  assert.equal(routes.length, PAGES.length, 'routes and PAGES agree');
});

test('the wildcard route is client-rendered, so unknown paths are never prerendered', () => {
  assert.match(read('src/app/app.routes.server.ts'), /path: '\*\*', renderMode: RenderMode\.Client/);
  assert.equal(existsSync(join(DIST, 'no-such-page', 'index.html')), false);
});

test('404.html is the static fallback: noindex, points home, and all its URLs exist', () => {
  const doc = readFileSync(join(DIST, '404.html'), 'utf8');
  assert.match(doc, /<meta name="robots" content="noindex, follow"/);
  assert.match(doc, /This shelf is empty/);
  assert.match(doc, /href="https:\/\/booknook\.lol\/"/);
  // Attribute URLs and the @font-face url('…') in its inline style.
  const urls = [
    ...doc.matchAll(/(?:href|src)="(https:\/\/booknook\.lol\/[^"]*)"/g),
    ...doc.matchAll(/url\('(https:\/\/booknook\.lol\/[^']*)'\)/g),
  ].map((m) => m[1]);
  assert.ok(urls.length >= 4, `found ${urls.length} absolute URLs`);
  for (const u of urls) assert.ok(existsSync(fileFor(u)), `${u} exists in the build`);
});

test('every page has a title, description and canonical for its own URL', () => {
  for (const route of PAGES) {
    const doc = html(route);
    assert.match(doc, /<title>[^<]+<\/title>/, `/${route} title`);
    assert.match(doc, /<meta name="description" content="[^"]+"/, `/${route} description`);
    assert.ok(doc.includes(`<link id="canonical" rel="canonical" href="${SITE}/${route}">`), `/${route} canonical`);
    assert.ok(doc.includes(`property="og:url" content="${SITE}/${route}"`), `/${route} og:url`);
  }
});

test('only the wishlist is noindex, and the sitemap lists exactly the indexable pages', () => {
  for (const route of PAGES) {
    const noindex = /<meta name="robots" content="noindex"/.test(html(route));
    assert.equal(noindex, route === 'wishlist/', `/${route} robots`);
  }
  const sitemap = read('public/sitemap.xml');
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.deepEqual(locs, SHOWN_IN_SEARCH.map((r) => `${SITE}/${r}`));
  assert.doesNotMatch(sitemap, /wishlist/);
  assert.match(read('public/robots.txt'), new RegExp(`Sitemap: ${SITE}/sitemap\\.xml`));
});

test('the landing page carries valid JSON-LD with the real price and no ratings', () => {
  const m = html('').match(/<script id="json-ld" type="application\/ld\+json">([^<]+)<\/script>/);
  assert.ok(m, 'json-ld script');
  const data = JSON.parse(m[1]);
  assert.equal(data['@type'], 'MobileApplication');
  assert.equal(data.offers.price, site.priceValue);
  assert.equal(data.aggregateRating, undefined);
  assert.equal(data.review, undefined);
});

test('BUG: index.csr.html is shipped as a stray second copy of the app shell', {
  todo: 'BUG (low): Angular emits dist/booknook/browser/index.csr.html and the deploy publishes it at /index.csr.html; nothing links to it and GitHub Pages uses 404.html',
}, () => {
  assert.equal(existsSync(join(DIST, 'index.csr.html')), false);
});

// ---------------------------------------------------------------- links and assets, both depths

for (const route of PAGES) {
  test(`every relative link and asset resolves from /${route} (except favicon, see the BUG test)`, () => {
    const doc = html(route);
    const refs = refsOf(doc);
    assert.deepEqual(refs.filter((r) => r.startsWith('/')), [], 'no root-relative refs');
    const missing = refs
      .filter((r) => r !== 'favicon.ico')
      .filter((r) => !existsSync(fileFor(resolveRef(r, route, doc))));
    assert.deepEqual(missing, []);
  });
}

test('BUG: favicon.ico is linked from every page but is not in public/ or the build', {
  todo: 'BUG: src/index.html links favicon.ico, but there is no such file, so every page 404s its tab icon',
}, () => {
  assert.ok(existsSync(join(DIST, 'favicon.ico')));
});

for (const route of PAGES) {
  test(`footer links reach the right pages from /${route}`, () => {
    const doc = html(route);
    for (const ref of ['privacy/', 'terms/', 'delete-account/']) {
      assert.ok(doc.includes(`href="${ref}"`), `${ref} link present`);
      assert.equal(resolveRef(ref, route, doc).href, `${SITE}/${ref}`);
    }
  });
}

test('the logo link on the wishlist (depth 1) goes back to the site root', () => {
  const doc = html('wishlist/');
  const tag = doc.match(/<a\b[^>]*nook-home[^>]*>/)?.[0];
  assert.ok(tag, 'nook-home link');
  const href = tag.match(/href="([^"]*)"/)[1];
  assert.equal(resolveRef(href, 'wishlist/', doc).href, `${SITE}/`);
});

test('the og and twitter images exist at their absolute URLs', () => {
  const doc = html('');
  for (const m of doc.matchAll(/(?:property|name)="(?:og:image|twitter:image)" content="([^"]+)"/g)) {
    assert.ok(existsSync(fileFor(m[1])), `${m[1]} in build`);
  }
});

test('every screenshot the phone component can ask for is built (5 screens x 2 moods-modes x 2 widths)', () => {
  const screens = ['home', 'shelf', 'stats', 'book', 'themes'];
  for (const mood of moods.MOODS) {
    for (const scheme of ['light', 'dark']) {
      for (const screen of screens) {
        const { srcSet } = images.screenSet(mood.id, scheme, screen);
        for (const w of images.SCREEN_WIDTHS) {
          const name = `screens/${mood.id}-${scheme}-${screen}-${w}.webp`;
          assert.ok(existsSync(join(DIST, name)), name);
          assert.ok(srcSet.includes(`./${name} ${w}w`), `srcset lists ${name}`);
        }
      }
    }
  }
});

test('asset() and prefix() build relative paths for depth 0 and depth 1', () => {
  assert.equal(images.prefix(0), './');
  assert.equal(images.prefix(1), '../');
  assert.equal(images.asset('screens/x.webp'), './screens/x.webp');
  assert.equal(images.asset('screens/x.webp', 1), '../screens/x.webp');
});

// ---------------------------------------------------------------- mood, mode and storage

test('the five moods are the app’s, each with the same palette keys in day and night', () => {
  assert.deepEqual(moods.MOODS.map((m) => m.id), ['dusk', 'rainy_cafe', 'forest', 'midnight', 'seaside']);
  const keys = Object.keys(moods.MOODS[0].light).sort();
  for (const m of moods.MOODS) {
    assert.deepEqual(Object.keys(m.light).sort(), keys, `${m.id} light keys`);
    assert.deepEqual(Object.keys(m.dark).sort(), keys, `${m.id} dark keys`);
    for (const v of [...Object.values(m.light), ...Object.values(m.dark)]) {
      assert.match(v, /^#[0-9A-Fa-f]{6}$/, `${m.id} colour ${v}`);
    }
  }
});

test('moodCss() defines every variable for every mood in both schemes, with the default look unattributed', () => {
  const css = moods.moodCss();
  assert.equal(moods.DEFAULT_MOOD, 'forest');
  assert.equal(moods.DEFAULT_MODE, 'dark');
  for (const m of moods.MOODS) {
    assert.ok(css.includes(`:root[data-mood="${m.id}"]`), `${m.id} selector`);
    const varName = (k) => '--' + k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
    assert.ok(css.includes(`${varName('primary')}:${m.light.primary}`), `${m.id} light primary`);
    assert.ok(css.includes(`${varName('primary')}:${m.dark.primary}`), `${m.id} dark primary`);
  }
  // With no attributes (prerendered HTML, no JS) the default look wins: dark, forest.
  assert.ok(css.includes(':root:not([data-mood]):not([data-mode])'), 'no-attribute dark rule');
  assert.ok(css.includes('@media (prefers-color-scheme: dark)'), 'system rule');
});

test('the prerendered HTML wears the default look and carries the mood CSS', () => {
  for (const route of PAGES) {
    const doc = html(route);
    const tag = doc.match(/<html[^>]*>/)[0];
    assert.match(tag, /data-mood="forest"/, `/${route} mood`);
    assert.match(tag, /data-mode="dark"/, `/${route} mode`);
    assert.ok(doc.includes('id="mood-css"'), `/${route} mood-css style`);
  }
});

test('the theme is saved under booknook.theme.v2 only after a pick, and v1 is never read', () => {
  const src = read('src/app/mood.service.ts');
  assert.match(src, /const KEY = 'booknook\.theme\.v2'/);
  assert.doesNotMatch(src, /theme\.v1/);
  assert.match(src, /if \(!this\.chosen\) return/, 'first visit writes nothing');
});

// ---------------------------------------------------------------- the wishlist client (fetch mocked)

const UUID = '3f2c9a1e-7b4d-4e8a-9c6f-1a2b3c4d5e6f';

test('look(): the app enum names, lower-cased; unknown or missing values fall back', () => {
  assert.deepEqual(wl.look({ mood: 'RAINY_CAFE', mode: 'Dark' }), ['rainy_cafe', 'dark']);
  assert.deepEqual(wl.look({ mood: 'seaside', mode: 'light' }), ['seaside', 'light']);
  assert.deepEqual(wl.look({ mood: 'nope', mode: 'purple' }), ['dusk', 'system']);
  assert.deepEqual(wl.look({}), ['dusk', 'system']);
  assert.deepEqual(wl.look({ mood: null, mode: null }), ['dusk', 'system']);
});

test('coverSources(): only Open Library over https, then the ISBN-13 lookup', () => {
  const isbn = '9780000000002';
  assert.deepEqual(
    wl.coverSources({ cover_url: 'https://covers.openlibrary.org/b/id/1-L.jpg', isbn13: isbn }),
    ['https://covers.openlibrary.org/b/id/1-L.jpg', `https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg?default=false`],
  );
  assert.deepEqual(wl.coverSources({ cover_url: 'https://tracker.example/pixel.gif' }), []);
  assert.deepEqual(wl.coverSources({ cover_url: 'http://covers.openlibrary.org/x.jpg' }), []);
  assert.deepEqual(wl.coverSources({ cover_url: 'https://covers.openlibrary.org.evil.test/x.jpg' }), []);
  assert.deepEqual(wl.coverSources({ isbn13: '978-0-0000-0000-2' }), []);
  assert.deepEqual(wl.coverSources({ isbn13: '12345' }), []);
  assert.deepEqual(wl.coverSources({ cover_url: null, isbn13: null }), []);
  assert.deepEqual(wl.coverSources({}), []);
});

test('fetchWishlist(): a malformed token never reaches the server', async (t) => {
  const f = t.mock.method(globalThis, 'fetch', async () => { throw new Error('must not be called'); });
  for (const bad of ['', 'not-a-uuid', UUID + 'x', UUID.replaceAll('-', '')]) {
    assert.equal(await wl.fetchWishlist(bad), null, JSON.stringify(bad));
  }
  assert.equal(f.mock.callCount(), 0);
});

test('fetchWishlist(): posts the token to shared_wishlist with the publishable key, no referrer', async (t) => {
  const list = { name: 'Sam', mood: 'forest', mode: 'dark', books: [] };
  const f = t.mock.method(globalThis, 'fetch', async () => new Response(JSON.stringify(list), { status: 200 }));
  assert.deepEqual(await wl.fetchWishlist(UUID), list);
  assert.equal(f.mock.callCount(), 1);
  const [url, init] = f.mock.calls[0].arguments;
  assert.equal(url, `${site.supabaseUrl}/rest/v1/rpc/shared_wishlist`);
  assert.equal(init.method, 'POST');
  assert.equal(init.headers.apikey, site.supabaseKey);
  assert.equal(init.headers['Content-Type'], 'application/json');
  assert.deepEqual(JSON.parse(init.body), { share_token: UUID });
  assert.equal(init.referrerPolicy, 'no-referrer');
});

test('fetchWishlist(): an upper-case UUID is accepted as-is', async (t) => {
  const f = t.mock.method(globalThis, 'fetch', async () => new Response('null', { status: 200 }));
  assert.equal(await wl.fetchWishlist(UUID.toUpperCase()), null);
  assert.equal(JSON.parse(f.mock.calls[0].arguments[1].body).share_token, UUID.toUpperCase());
});

test('fetchWishlist(): a null body (switched off or unknown) resolves to null, the "gone" state', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new Response('null', { status: 200 }));
  assert.equal(await wl.fetchWishlist(UUID), null);
});

test('fetchWishlist(): HTTP errors reject with the status, so the page shows "Couldn’t open"', async (t) => {
  for (const status of [404, 500]) {
    t.mock.method(globalThis, 'fetch', async () => new Response('{}', { status }));
    await assert.rejects(wl.fetchWishlist(UUID), { message: `HTTP ${status}` });
    t.mock.restoreAll();
  }
});

test('fetchWishlist(): a network failure rejects instead of resolving to a list', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => { throw new TypeError('Failed to fetch'); });
  await assert.rejects(wl.fetchWishlist(UUID), TypeError);
});

test('fetchWishlist(): a non-JSON 200 rejects (error state), it does not show an empty list', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new Response('<html>proxy</html>', { status: 200 }));
  await assert.rejects(wl.fetchWishlist(UUID), SyntaxError);
});

// Source-level guard: the cover <img> only ever gets an address that came from coverSources().
test('the wish cover loads only the coverSources() addresses', () => {
  const src = read('src/app/components/wish-cover.ts');
  assert.deepEqual([...src.matchAll(/\[src\]="([^"]+)"/g)].map((m) => m[1]), ['s']);
  assert.match(src, /coverSources\(this\.book\(\)\)/);
});
