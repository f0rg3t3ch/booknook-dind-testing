# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

The website for **BookNook**, a cozy Android reading tracker sold on Google Play for $2.99. It is served at
**https://booknook.lol/** and has five pages:

- `/`: the landing page.
- `/privacy/`: the privacy policy.
- `/terms/`: the terms of use (app, sync, fair use, liability).
- `/delete-account/`: the account-deletion page.
- `/wishlist/#<token>`: someone's shared wishlist (below). Not in the sitemap, and `noindex`.

The Play Console links to the last two, which is the reason this site exists (see doopnet/booknook#1 on the forge).

The app lives in `~/repositories/f0rg3t3ch@git.doopnet.cloud/booknook`, and its `CLAUDE.md` describes it.
This site borrows the app's look: its five moods, its fonts, its icon and its window scene. It is a sibling of
`../word-and-rijec-dot-com` and shares its deploy setup; when something here is unclear, look there.

**Tone:** cute, cozy, simple, and very little copy. Don't add feature lists, privacy or security selling points, or
FAQ-style padding to the landing page. The screenshots and the theme picker do the talking.

## Commands

```bash
source ~/.nvm/nvm.sh        # node 24; /usr/bin/node is an old 18
npm install
npm start                   # ng serve, dev server with live reload
npm run build               # ng build + scripts/fix-base.mjs -> dist/booknook/browser/ (all five pages prerendered, static only)
npx serve -l 4317 dist/booknook/browser   # preview the build on :4317 (scripts/og.py expects it there)
```

The gate is the parity suite, `npm test` (`node --test tests/`). It runs against the built output, so build first, exactly as CI does:

```bash
npm run build && npm test
npm run build && node --test --test-name-pattern='/privacy/' tests/   # one page
```

`tests/parity.test.mjs` compares each built page with `tests/fixtures/pages.json`, a snapshot of the site before
the Angular port, taken by `scripts/snapshot.mjs`. Never regenerate the fixtures to make a test pass. A real
difference is a bug, or a deliberate content change to make in the fixtures with a note saying why.
`npm test` is the gate (`node --test tests/`) and needs a build first. There is no other test suite.

The helpers in `scripts/` are run by hand, and their output is committed:

```bash
uv run -q --with cairosvg --with Pillow python3 scripts/build-icons.py   # PNG icons from public/favicon.svg
uv run -q --with Pillow python3 scripts/screens.py                       # raw captures -> public/screens/*.webp
uv run -q python3 scripts/make-backup.py rows.json                       # library rows -> backup zips (see Screenshots)
uv run -q --with Pillow python3 scripts/og.py                            # public/og.png from the default hero (needs preview on :4317)
```

Add `?mood=dusk&mode=light` to any page URL to open it in one look. It is applied after mount like the saved
choice, and `firefox --headless --screenshot` shoots **before** that, so its shot of a query URL mixes the default
look's colours with the query's scene. Check other looks with a browser that can wait for the page to settle
(Playwright's cached headless Chromium works), or shoot the plain URL for the default look.
A first visit saves nothing: only a pick in the picker is stored (`booknook.theme.v2` in `localStorage`).

## Stack

- **Angular 20.3** with standalone components and signals, rendered by **@angular/ssr** with `outputMode: "static"`.
  Five routes are prerendered (`src/app/app.routes.server.ts`): `''`, `privacy`, `terms`, `delete-account`,
  `wishlist`. Everything else is client-rendered.
- **Tailwind 3.4**, configured in `tailwind.config.js`. There is no PostCSS config. Global styles are in `src/styles.css`.
- No React. Routes are in `src/app/app.routes.ts`; a new page needs an entry there, and a prerender entry
  in `app.routes.server.ts`.
- Links between pages are plain `<a>` with relative hrefs.
- No analytics or cookies. `localStorage` holds only the visitor's chosen theme. The one server call is the
  shared wishlist's.
- Source layout: `src/app/` holds `moods.ts`, `mood.service.ts`, `seo.service.ts`, `site-info.ts`, `images.ts` and
  `wishlist.ts`; `components/` holds layout, prose, painting, phone, mood-picker, play-button, icon, wish-cover and
  wish-nook; `pages/` holds the five pages.

### Relative paths and pages one directory down

- The build sets `<base href>` on each page to the site root, relatively, in `scripts/fix-base.mjs`. One build serves
  both `booknook.lol` and the github.io project-pages fallback (`forge-tech-code.github.io/booknook-dot-lol/`), where
  an absolute `/asset` path 404s.
- Because of that, templates write URLs from the root: `asset('screens/…')`, `'privacy/'`. There is no per-page depth.
- **Never write a root-relative `/…` path.** Use the helpers in `src/app/images.ts`.

## Theme: the app's moods

- `src/app/moods.ts` holds the app's five moods (Lo-fi Dusk, Rainy Café, Forest Cabin, Midnight Library, Croatian
  Coast), each with a light (day) and a dark (night) palette.
- They are copied from the app's `ui/theme/Mood.kt` (`paletteFor`). **That file is the source of truth**: if the
  app's colours change, copy them here.
- `moodCss()` turns the moods into CSS custom properties keyed on `<html data-mood data-mode>`. `mood.service.ts`
  injects that CSS into `<head>`, so the prerendered HTML is styled. Tailwind colour names (`bg-surface`, `text-ink`,
  `bg-primary`, `text-on-header`…) all point at those variables, so one class is right in all ten looks.
- **Don't add hex colours to components.** Use the variables, or add a token to every mood.
- The default look is **Forest Cabin at night** (`DEFAULT_MOOD` and `DEFAULT_MODE` in `src/app/moods.ts`). With no
  attributes (the prerendered HTML, or no JS), the page is that look, whatever the system's light/dark.
  `data-mode="light|dark"` forces one look, as the picker's Day/Night does. `data-mode="system"` follows
  `prefers-color-scheme`, like the app's "System" theme mode.
- `mood.service.ts` applies the saved choice in `afterNextRender`, **only after the first render**, so the first
  client render matches the prerendered HTML. Don't read `localStorage` or `matchMedia` during render. A returning
  visitor briefly sees the default look before their saved one.
- Fonts are **Fredoka** (headings, `font-display`) and **Nunito** (body, `font-sans`). Both are the app's own
  variable TTFs from `booknook/app/src/main/res/font/`, subset to latin and latin-ext woff2 in `public/fonts/`.
  The CSS refers to them as `url('fonts/…')`, and they are listed in `angular.json` `externalDependencies`.
- Corner radii are the app's shapes (12/18/26/32px, as `rounded-sm/md/lg/xl`).

## The paintings (`src/app/components/painting.ts`)

- The hero, the mood picker and the shared wishlist use `public/rooms/<mood>-<light|dark>.webp`, the same files
  as the app's `res/drawable-nodpi/`. Made with Z-Image-Turbo run locally, converted by `scripts/rooms.py`.
- The motes over the hero sit at fixed spots, because the page is prerendered.
- All motion is CSS `anim-*` classes inside `@media (prefers-reduced-motion: no-preference)`. Anything new must
  be inside that block too, like the app's `LocalMotionEnabled`.

## Shared wishlist (`src/app/pages/wishlist.ts`, `src/app/wishlist.ts`)

- Calls `shared_wishlist(share_token)` on the app's Supabase project; the function and its table are defined in
  the app repo (`supabase/migrations/`). The token is the URL fragment, so no server logs it.
- The painting is the page: full width, feathered into a blurred copy of itself, with the books in a wooden
  bookcase (`.nook-*` and `.wish-*` in `src/styles.css`, used by `wish-nook` and `wish-cover`).
- It wears the sharer's mood and day/night, and that must never save to the visitor's `localStorage`.
- Covers load only from Open Library; rows are written by users, so no other image address is trusted.
- The header art is `public/rooms/<mood>-<light|dark>.webp`, painted by Z-Image-Turbo run locally and converted
  by `scripts/rooms.py`.

## Screenshots

The phone component (`src/app/components/phone.ts`) shows `public/screens/<mood>-<light|dark>-<screen>-<360|720>.webp`.

- Moods are `dusk`, `rainy_cafe`, `forest`, `midnight` and `seaside`.
- `home` exists for every mood and both modes, because it follows the picker.
- The "peek inside" screens (`shelf`, `stats`, `book`, `themes`) exist in every mood too.
- A `<picture>` source serves the dark shot from `prefers-color-scheme` before JS runs.

The shots show a real library: the test user's synced books, loaded into the emulator **without signing in as
them**. To redo them:

1. Read the rows, **read-only**, with the Supabase MCP (project `zyaqqteivuzapbwuhvnx`):
   - the user's `public.books` rows where `deleted_at is null`;
   - their `public.user_settings.prefs`.
2. Save them as `{"books": [...], "prefs": {...}}` in `scripts/.work/rows.json`. Never write to the server, and
   never read `notes`.
3. Run `scripts/make-backup.py`. It writes one backup zip per mood × mode, in the app's `BackupFormat.kt` v1
   format. The zips have no notes and no photo covers.
4. In the app repo, build the debug APK and boot AVD `booknook` with `-gpu swangle_indirect`. Turn the three
   animation scales to 0 and turn on SystemUI demo mode (clock 09:30, full battery). Set wifi `fully true` and `mobile hide`, or stray status icons show.
5. Run `python3 scripts/capture-screens.py` (all looks), or name looks: `forest:dark`. For each look it:
   - pushes only that look's zip to Downloads;
   - imports it with **Replace all**;
   - captures the five screens into `scripts/.work/raw/<mood>-<mode>-<screen>.png`.

   The screens are:
   - home;
   - home scrolled to the Read shelf in spines (`shelf`);
   - stats scrolled to "Your year in books";
   - Pachinko's book page (`book`; it relies on that title being in her top 10);
   - Settings (`themes`).

   **The app must be signed out first.** A replace-import while signed in also replaces the synced account.
   `pm clear` the debug app before you start. Then import any one zip by hand, and tap **Show spines** on the
   Read shelf (a per-phone setting that backups don't carry). After that, every look shows spines there.
6. Run `scripts/screens.py`. Then run `adb shell pm clear dev.forgetech.booknook.debug`, and delete
   `scripts/.work/rows.json` and the zips.

`scripts/.work/` is gitignored, because it holds someone's real library. Keep it that way. Notes, email and the
account screen must never appear in a shot.

## Legal pages

- `src/app/pages/privacy.ts` is `booknook/PRIVACY.md` as a page, plus a short "Payment" section (Google Play handles
  payment). **When either changes, change the other.**
- `src/app/pages/delete-account.ts` is the account-deletion page Play requires:
  - the in-app steps, which must match the app's Settings labels;
  - an email route to info@forge-tech.dev for people without the app.
- `src/app/pages/terms.ts` is the terms of use, also linked from the Play Console. It is a plain-language
  draft, not reviewed by a lawyer. It names no governing law on purpose (the company's country is not
  recorded here) and instead keeps the user's own consumer-law rights. The "Settings → Backup" label must
  match the app. Bump its "Last updated" date with any change.
- Bump `<lastmod>` in `public/sitemap.xml` when a page's content changes.

## What is real and what is placeholder

**Real:**
- the name, the price ($2.99, one-time), and Android 8.0+;
- the hero line ("A cozy little reading nook. Shelves for your books, and a cup of tea.") in `src/app/pages/home.ts`,
  in the owner's wording;
- the email `info@forge-tech.dev`;
- the moods and their taglines (from `Mood.kt`);
- the Play URL in `src/app/site-info.ts`.

The Play URL is derived from the app's `applicationId` (`dev.forgetech.booknook`), so it is correct before the
listing is live. It 404s until then.

**Placeholder:** the captions in the `PEEK` list in `src/app/pages/home.ts`. They were drafted here and await the owner's wording.

JSON-LD (`MobileApplication`) claims only what's true. No ratings or reviews.

## Deployment

- Push to `main`, and `.github/workflows/deploy.yml` runs `npm ci`, `npm run build`, `node --test tests/` (the gate),
  then publishes `dist/booknook/browser/` to GitHub Pages. The workflow sets `enablement: true`, but that does **not** work here: the workflow's built-in token can't create a Pages
  site ("Create Pages site failed … Resource not accessible by integration"). Pages was turned on by hand,
  once, in Settings → Pages → Source → **GitHub Actions**. If the repo is ever recreated, do that first.
- The repo is `Forge-Tech-Code/booknook-dot-lol` on GitHub.
- `public/CNAME` (`booknook.lol`) keeps the custom domain attached. Deleting it drops the site back to github.io
  on the next deploy.
- These files carry the origin `booknook.lol` and need the same edit if the domain changes:
  - `src/app/site-info.ts`
  - `public/CNAME`
  - `public/sitemap.xml`
  - `public/robots.txt`
  - `public/404.html`: absolute URLs, because GitHub Pages serves it at any depth.

### DNS, one time

At the registrar, point the apex `booknook.lol` at GitHub Pages:

```
A     @   185.199.108.153
A     @   185.199.109.153
A     @   185.199.110.153
A     @   185.199.111.153
AAAA  @   2606:50c0:8000::153
AAAA  @   2606:50c0:8001::153
AAAA  @   2606:50c0:8002::153
AAAA  @   2606:50c0:8003::153
CNAME www forge-tech-code.github.io.
```

Then, in the repo's **Settings → Pages**, check the custom domain, wait for the DNS check to pass, and tick
**Enforce HTTPS**.
