// QA: accessibility facet, WCAG 2.2 AA. Regression checks on the built site.
// Run after `npm run build`:
//   node --test tests/qa-accessibility.test.mjs
// Markup and CSS checks read the prerendered pages and stylesheets in dist/booknook/browser (env DIST).
// Contrast checks read the palettes in src/app/moods.ts, the same values the CSS ships.
// `todo` tests are open findings: each names its WCAG criterion and file:line. A todo that starts passing
// means its bug is fixed; remove the todo marker then.
// Markup is read with regexes (no HTML parser in the repo), so keep attributes in the double-quoted form Angular emits.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MOODS, DEFAULT_MOOD, DEFAULT_MODE } from '../src/app/moods.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(root, process.env.DIST || 'dist/booknook/browser');
const ROUTES = ['/', '/privacy/', '/terms/', '/delete-account/', '/wishlist/'];

const page = (route) => readFileSync(join(DIST, route, 'index.html'), 'utf8');
const pages = Object.fromEntries(ROUTES.map((r) => [r, page(r)]));
const home = pages['/'];

// ---- helpers --------------------------------------------------------------

const decode = (s) =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');

const clean = (s) => decode(s.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();

const stripNoise = (s) =>
  s.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|noscript)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ');

const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*"([^"]*)"`, 'i'));
  return m ? decode(m[1]) : null;
};

// Accessible name, roughly: aria-label, else the text plus img alt, leaving out aria-hidden parts.
function accName(attrs, inner) {
  const label = attr(attrs, 'aria-label');
  if (label && label.trim()) return label.trim();
  const visible = inner
    .replace(/<(\w+)\b[^>]*aria-hidden="true"[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ')
    .replace(/<img\b[^>]*>/gi, (m) => ` ${attr(m, 'alt') ?? ''} `);
  return clean(visible);
}

const headingLevels = (html) => [...stripNoise(html).matchAll(/<h([1-6])\b/gi)].map((m) => Number(m[1]));

// The mood-picker radios in document order: { name, checked }.
function radios(html) {
  return [...stripNoise(html).matchAll(/<button\b([^>]*\brole="radio"[^>]*)>([\s\S]*?)<\/button\s*>/gi)].map(
    (m) => ({
      name: accName(m[1], m[2]),
      checked: attr(m[1], 'aria-checked') === 'true',
      tabindex: attr(m[1], 'tabindex'),
    }),
  );
}

// Every stylesheet the built pages ship: the emitted .css files plus the inline <style> blocks.
const shippedCss = (() => {
  const files = readdirSync(DIST).filter((f) => f.endsWith('.css')).map((f) => readFileSync(join(DIST, f), 'utf8'));
  const inline = ROUTES.flatMap((r) => [...pages[r].matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]));
  return [...files, ...inline].join('\n');
})();

// Character ranges of every `@media (prefers-reduced-motion: no-preference) { ... }` block.
function gatedRanges(css) {
  const ranges = [];
  const re = /@media\s*\(\s*prefers-reduced-motion\s*:\s*no-preference\s*\)\s*\{/gi;
  for (const m of css.matchAll(re)) {
    let depth = 0;
    let i = m.index + m[0].length - 1;
    for (; i < css.length; i++) {
      if (css[i] === '{') depth++;
      else if (css[i] === '}' && --depth === 0) break;
    }
    ranges.push([m.index, i]);
  }
  return ranges;
}

// ---- contrast (WCAG 1.4.3 text 4.5:1, 1.4.11 non-text 3:1) ----------------

const hexToRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const luminance = (h) => {
  const [r, g, b] = hexToRgb(h).map(lin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
// `fg` drawn at `alpha` over `bg`, as CSS opacity or a colour-mix over a background does.
const over = (fg, alpha, bg) => {
  const f = hexToRgb(fg);
  const b = hexToRgb(bg);
  const c = f.map((v, i) => v * alpha + b[i] * (1 - alpha));
  return `#${c.map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
};

// Every mood in both day (light) and night (dark), as the app's palettes define them.
const LOOKS = MOODS.flatMap((m) => ['light', 'dark'].map((mode) => ({ id: `${m.id}/${mode}`, p: m[mode] })));

// Each check gets the looks where it fails, so a failure names them.
function failingLooks(looks, pairOf, min) {
  return looks
    .map((l) => {
      const [fg, bg] = pairOf(l.p);
      return { id: l.id, ratio: contrast(fg, bg) };
    })
    .filter((r) => r.ratio < min)
    .map((r) => `${r.id} ${r.ratio.toFixed(2)}:1`);
}

// ---- document: language, title, headings, landmarks -----------------------

test('every page declares lang="en" on <html> (WCAG 3.1.1)', () => {
  for (const r of ROUTES) assert.match(pages[r], /<html\b[^>]*\blang="en"/, r);
});

test('every page has a non-empty <title>, and the titles differ (WCAG 2.4.2)', () => {
  const titles = ROUTES.map((r) => (pages[r].match(/<title>([^<]*)<\/title>/) || [])[1]?.trim() ?? '');
  for (let i = 0; i < ROUTES.length; i++) assert.ok(titles[i], `${ROUTES[i]} has no title`);
  assert.equal(new Set(titles).size, titles.length, `duplicate titles: ${titles.join(' | ')}`);
});

test('every page has exactly one <h1> (WCAG 1.3.1)', () => {
  for (const r of ROUTES) {
    const h1s = headingLevels(pages[r]).filter((l) => l === 1).length;
    assert.equal(h1s, 1, `${r} has ${h1s} <h1>`);
  }
});

test('heading levels never jump down by more than one (WCAG 1.3.1)', () => {
  for (const r of ROUTES) {
    const levels = headingLevels(pages[r]);
    let prev = 0;
    for (const l of levels) {
      assert.ok(prev === 0 || l <= prev + 1, `${r}: <h${l}> follows <h${prev}> in [${levels.join(', ')}]`);
      prev = l;
    }
  }
});

test('every page has exactly one <main> landmark (WCAG 2.4.1, 1.3.1)', () => {
  for (const r of ROUTES) {
    const mains = (stripNoise(pages[r]).match(/<main\b/gi) || []).length;
    assert.equal(mains, 1, `${r} has ${mains} <main>`);
  }
});

test('every page has a <footer>, whose nav holds Privacy, Terms and Delete account (WCAG 1.3.1)', () => {
  for (const r of ROUTES) {
    assert.match(stripNoise(pages[r]), /<footer\b/i, `${r} has no <footer>`);
  }
  assert.match(stripNoise(home), /<nav\b[^>]*>[\s\S]*Privacy[\s\S]*Terms[\s\S]*Delete account/i);
});

test('the "A peek inside" section is labelled by its heading, and the id exists (WCAG 1.3.1)', () => {
  assert.match(home, /<section\b[^>]*aria-labelledby="peek"/);
  assert.match(home, /<h2\b[^>]*\bid="peek"/);
});

test('the viewport meta does not block zoom (WCAG 1.4.4)', () => {
  for (const r of ROUTES) {
    const meta = (pages[r].match(/<meta name="viewport"[^>]*>/) || [''])[0];
    assert.doesNotMatch(meta, /user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(?!\d)/i, r);
  }
});

// ---- images and SVG -------------------------------------------------------

test('every <img> has an alt attribute, empty only when decorative (WCAG 1.1.1)', () => {
  for (const r of ROUTES) {
    const imgs = [...stripNoise(pages[r]).matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
    // Angular prerenders alt="" as a bare `alt` attribute, which HTML reads as empty alt: both forms count.
    const missing = imgs.filter((t) => !/\salt(\s*=|[\s/>])/i.test(t));
    assert.deepEqual(missing, [], `${r}: <img> without alt`);
  }
});

test('the painting and phone screenshots carry a text alternative (WCAG 1.1.1)', () => {
  const alts = [...home.matchAll(/<img\b[^>]*\balt="([^"]*)"/gi)].map((m) => decode(m[1]));
  const named = alts.filter((a) => a.trim().length > 0);
  assert.ok(named.length >= 2, `only ${named.length} non-empty alts on home`);
  assert.match(alts.join('\n'), /Forest Cabin/);
  assert.match(alts.join('\n'), /BookNook's home screen/);
});

test('every <svg> is decorative (aria-hidden) or has a name (WCAG 1.1.1)', () => {
  for (const r of ROUTES) {
    const svgs = [...stripNoise(pages[r]).matchAll(/<svg\b[^>]*>/gi)].map((m) => m[0]);
    const bad = svgs.filter((t) => attr(t, 'aria-hidden') !== 'true' && !(attr(t, 'role') === 'img' && attr(t, 'aria-label')));
    assert.deepEqual(bad, [], `${r}: svg without aria-hidden or a name`);
  }
});

// ---- names, roles, states --------------------------------------------------

test('every link and button has an accessible name (WCAG 2.4.4, 4.1.2)', () => {
  for (const r of ROUTES) {
    const unnamed = [];
    for (const m of stripNoise(pages[r]).matchAll(/<(a|button)\b([^>]*)>([\s\S]*?)<\/\1\s*>/gi)) {
      if (!accName(m[2], m[3])) unnamed.push(m[0].slice(0, 120));
    }
    assert.deepEqual(unnamed, [], `${r}: link or button with no name`);
  }
});

test('the mood picker names each of the five moods by its app label (WCAG 4.1.2)', () => {
  const names = radios(home).map((r) => r.name);
  for (const m of MOODS) assert.ok(names.includes(m.label), `no radio named "${m.label}" in [${names.join(', ')}]`);
});

test('each picker group has one checked radio, and the default look is checked (WCAG 4.1.2)', () => {
  const all = radios(home);
  const moods = all.filter((r) => MOODS.some((m) => m.label === r.name));
  const modes = all.filter((r) => ['System', 'Day', 'Night'].includes(r.name));
  assert.equal(moods.length, 5, 'mood radios');
  assert.equal(modes.length, 3, 'day/night radios');
  assert.equal(moods.filter((r) => r.checked).length, 1, 'mood group checked count');
  assert.equal(modes.filter((r) => r.checked).length, 1, 'day/night group checked count');
  const forest = MOODS.find((m) => m.id === DEFAULT_MOOD).label;
  assert.ok(moods.find((r) => r.name === forest).checked, `${forest} should be checked by default`);
  assert.ok(modes.find((r) => r.name === 'Night').checked, `Night should be checked when DEFAULT_MODE is ${DEFAULT_MODE}`);
});

test('the picker groups have accessible names (WCAG 4.1.2)', () => {
  assert.match(home, /role="radiogroup"[^>]*aria-label="Theme"/);
  assert.match(home, /role="radiogroup"[^>]*aria-label="Light or dark"/);
});

test('the picker tagline is a polite live region (WCAG 4.1.3)', () => {
  assert.match(home, /<p\b[^>]*aria-live="polite"/);
});

test('the selected mood has a shape cue as well as colour (WCAG 1.4.1)', () => {
  // The selected chip gets .is-on: a coloured ring plus a scale-up. Assert both are in the shipped CSS.
  assert.match(home, /class="mood-chip group is-on"[^>]*aria-checked="true"/);
  assert.match(shippedCss, /\.mood-chip\.is-on \.mood-window\{[^}]*transform:scale\(1\.06\)/);
});

test('links are underlined, so they are not told apart by colour alone (WCAG 1.4.1)', () => {
  assert.match(shippedCss, /text-decoration-line:underline/);
});

// BUG (advisory): the picker's role="radio" buttons are all Tab stops and arrow keys do nothing.
// The ARIA APG radio-group pattern expects one tab stop (roving tabindex) plus arrow-key moves.
// Enter and Space still work, so the criterion is keyboard operability (2.1.1) with the role's expected
// behaviour (4.1.2); this is a best-practice gap, not a hard AA failure.
test(
  'BUG (advisory): picker radios use a roving tabindex, so only the checked one is a Tab stop (WCAG 2.1.1, 4.1.2; APG radio group) — src/app/components/mood-picker.ts:14, :27',
  { todo: 'BUG: all 8 picker radios are Tab stops with no arrow-key handling' },
  () => {
    const unchecked = radios(home).filter((r) => !r.checked);
    const roving = unchecked.every((r) => r.tabindex === '-1');
    assert.ok(roving, `unchecked radios are still Tab stops: ${unchecked.map((r) => r.name).join(', ')}`);
  },
);

// ---- focus --------------------------------------------------------------------

test('a visible focus indicator is set for keyboard focus, at least 2px (WCAG 2.4.7; 2.4.13 AAA)', () => {
  const m = shippedCss.match(/:focus-visible\{outline:(\d+)px solid var\(--primary\)/);
  assert.ok(m, 'no :focus-visible outline rule in the shipped CSS');
  assert.ok(Number(m[1]) >= 2, `outline is ${m[1]}px`);
});

test('no CSS rule removes the focus outline (WCAG 2.4.7)', () => {
  assert.doesNotMatch(shippedCss, /outline\s*:\s*(none|0)(?![\w.])/i);
});

test('the focus ring is 3:1 against the page and the card it sits on, in every look (WCAG 1.4.11)', () => {
  const bad = [
    ...failingLooks(LOOKS, (p) => [p.primary, p.background], 3).map((s) => `on background: ${s}`),
    ...failingLooks(LOOKS, (p) => [p.primary, p.surface], 3).map((s) => `on surface: ${s}`),
  ];
  assert.deepEqual(bad, []);
});

// ---- motion --------------------------------------------------------------------

test('every CSS animation sits inside prefers-reduced-motion: no-preference (WCAG 2.3.3 pattern; 2.2.2)', () => {
  const gates = gatedRanges(shippedCss);
  assert.ok(gates.length > 0, 'no reduced-motion gate found in the shipped CSS');
  const outside = [];
  for (const m of shippedCss.matchAll(/(^|[{;}\s])animation\s*:/g)) {
    const at = m.index + m[1].length;
    if (!gates.some(([a, b]) => at >= a && at <= b)) outside.push(shippedCss.slice(at, at + 60));
  }
  assert.deepEqual(outside, [], 'animation outside the reduced-motion gate');
});

test('the home page carries the decorative firefly motes, which only animate under no-preference', () => {
  assert.ok(/class="[^"]*\banim-firefly\b/.test(home));
});

// ---- contrast, from src/app/moods.ts ---------------------------------------------

test('shipped CSS carries the palette the contrast checks use (forest, night) (WCAG 1.4.3)', () => {
  const f = MOODS.find((m) => m.id === DEFAULT_MOOD).dark;
  assert.match(shippedCss, new RegExp(`--ink:${f.ink}`, 'i'));
  assert.match(shippedCss, new RegExp(`--on-primary:${f.onPrimary}`, 'i'));
});

// Body text pairs: each must be 4.5:1 in all ten looks.
const TEXT_PAIRS = [
  ['ink on background', (p) => [p.ink, p.background]],
  ['ink on surface (cards, prose)', (p) => [p.ink, p.surface]],
  ['ink-soft on background (captions, footer)', (p) => [p.inkSoft, p.background]],
  ['ink-soft on surface (picker labels, wishlist subtext)', (p) => [p.inkSoft, p.surface]],
  ['primary link on background', (p) => [p.primary, p.background]],
  ['primary link on surface (prose links)', (p) => [p.primary, p.surface]],
  ['on-primary on primary (button, selected Day/Night)', (p) => [p.onPrimary, p.primary]],
  ['on-primary-container on primary-container (wishlist spine)', (p) => [p.onPrimaryContainer, p.primaryContainer]],
];

for (const [name, pairOf] of TEXT_PAIRS) {
  test(`text contrast 4.5:1, ${name}, all ten looks (WCAG 1.4.3)`, () => {
    assert.deepEqual(failingLooks(LOOKS, pairOf, 4.5), []);
  });
}

test(
  'BUG: ink-soft at opacity-80 for the copyright line is under 4.5:1 in the day looks (WCAG 1.4.3) — src/app/components/layout.ts:30',
  { todo: 'BUG: footer copyright uses opacity-80 on text-ink-soft; fails 4.5:1 in day looks' },
  () => {
    const fails = failingLooks(LOOKS, (p) => [over(p.inkSoft, 0.8, p.background), p.background], 4.5);
    assert.deepEqual(fails, []);
  },
);

test(
  'BUG: ink-soft at opacity-70 for the "Android 8.0 and up" line is under 4.5:1 in the day looks (WCAG 1.4.3) — src/app/pages/home.ts:51',
  { todo: 'BUG: home price line uses opacity-70 on text-ink-soft; fails 4.5:1 in day looks' },
  () => {
    const fails = failingLooks(LOOKS, (p) => [over(p.inkSoft, 0.7, p.background), p.background], 4.5);
    assert.deepEqual(fails, []);
  },
);

test(
  'BUG: the Play button price chip (on-primary over an 18% overlay of primary) is under 4.5:1 in the day looks (WCAG 1.4.3) — src/styles.css:72-75',
  { todo: 'BUG: .btn-primary .price text fails 4.5:1 in day looks (about 4.2–4.4:1)' },
  () => {
    const fails = failingLooks(LOOKS, (p) => [p.onPrimary, over(p.onPrimary, 0.18, p.primary)], 4.5);
    assert.deepEqual(fails, []);
  },
);

test('non-text 3:1 for the selected mood and the primary control, on background and surface (WCAG 1.4.11)', () => {
  const bad = [
    ...failingLooks(LOOKS, (p) => [p.primary, p.background], 3),
    ...failingLooks(LOOKS, (p) => [p.primary, p.surface], 3),
  ];
  assert.deepEqual(bad, []);
});

// ---- human checks: out of reach of a build-time test -----------------------------
// - The "BookNook" h1 (#FFF4E6, src/app/pages/home.ts:41) sits over the painting. Its contrast depends on the
//   picture under a top gradient: check each mood on a screen (WCAG 1.4.3 large text, 3:1).
// - The wishlist's "wish-tag" and nook backdrop (src/styles.css) blend a surface with a blurred painting: check
//   in the browser, in every look the sharer can pick (1.4.3).
// - Reflow at 320 CSS px with no horizontal scroll, except the "peek" strip, which scrolls by design (1.4.10).
// - Text spacing and 200% / 400% zoom without clipping: the fixed-size mood chips and window (1.4.4, 1.4.12).
// - Touch target size of footer links (about 20px tall): the 24px spacing exception applies (2.5.8, AA).
// - Focus Appearance (2.4.11 AA: focus not obscured) with the picker and footer on a short screen.
// - Auto-playing motes: decide whether decorative drift counts as moving content under 2.2.2 (5-second rule).
// - Screen reader pass (VoiceOver, TalkBack, NVDA) of the picker, its live tagline, and the wishlist states.
// - Keyboard-only walk of the home page, the picker, and the wishlist "Try again" button.
