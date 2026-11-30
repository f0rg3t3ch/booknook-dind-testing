// Parity: each built page must extract to the same content as the React snapshot
// in tests/fixtures/pages.json. Run after `npm run build`:
//   node --test tests/                        all pages
//   node --test --test-name-pattern='/privacy/' tests/   one page
// Env: DIST (default dist, relative to the repo root).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { extract, ROUTES } from '../scripts/snapshot.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(root, process.env.DIST || 'dist');
const fixtures = JSON.parse(
  readFileSync(join(root, 'tests', 'fixtures', 'pages.json'), 'utf8'),
);

for (const route of ROUTES) {
  test(route, () => {
    const html = readFileSync(join(DIST, route, 'index.html'), 'utf8');
    assert.deepStrictEqual(extract(html), fixtures[route]);
  });
}
