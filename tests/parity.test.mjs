// Parity: each built page must extract to the same content as the React snapshot
// in tests/fixtures/pages.json. Run after `npm run build`:
//   node --test tests/                        all pages
//   node --test --test-name-pattern='/privacy/' tests/   one page
// Hrefs are compared by the URL they resolve to (page URL + <base>), so a
// relative href that differs in spelling but lands on the same URL still matches.
// Env: DIST (default dist/booknook/browser, relative to the repo root).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { extract, ROUTES } from '../scripts/snapshot.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(root, process.env.DIST || 'dist/booknook/browser');
const fixtures = JSON.parse(
  readFileSync(join(root, 'tests', 'fixtures', 'pages.json'), 'utf8'),
);

function resolveAll(hrefs, route, base) {
  const page = new URL(route, 'https://site.test/');
  const b = base ? new URL(base, page) : page;
  return hrefs.map((h) => new URL(h, b).href);
}

function baseOf(html) {
  const m = html.match(/<base\s[^>]*href="([^"]*)"/i);
  return m ? m[1] : null;
}

for (const route of ROUTES) {
  test(route, () => {
    const html = readFileSync(join(DIST, route, 'index.html'), 'utf8');
    const got = extract(html);
    const base = baseOf(html);
    assert.deepStrictEqual(
      { ...got, hrefs: resolveAll(got.hrefs, route, base) },
      { ...fixtures[route], hrefs: resolveAll(fixtures[route].hrefs, route, null) },
    );
  });
}

test('resolveAll', () => {
  assert.deepStrictEqual(
    resolveAll(['../privacy/'], '/terms/', null),
    resolveAll(['privacy/'], '/terms/', '../'),
  );
});
