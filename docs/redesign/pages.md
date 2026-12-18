# Redesign spec: legal pages and the shared wishlist

Status: draft for review. Spec only: no code in `src/` changes with this document.
Base: `origin/main` at `7b76257`. Scope: `/privacy/`, `/terms/`, `/delete-account/`, `/wishlist/`.
Out of scope: Home, the header and the footer (another spec supplies a sticky glassy header and footer; this spec assumes they exist and only says where they plug in).

## 0. Principles

- **Keep the app's look.** Mood CSS variables only, Fredoka for headings, Nunito for body, the paintings from `public/rooms/`, app radii (12/18/26/32 px = `rounded-sm/md/lg/xl`).
- **Keep every word.** The legal wording does not change by one word. Only structure, placement and styling change. The copy list in §6 is the only new text, and every new string is listed for owner approval.
- **Same first paint.** The prerendered HTML and the first client render are identical. No randomness. No `localStorage` or `matchMedia` during render (`src/mood.jsx` already keeps this rule).
- **Motion only inside `@media (prefers-reduced-motion: no-preference)`.** Hover lifts, smooth scrolling, transitions and the motes all sit inside that block.
- **Relative URLs only.** Pages one directory down use `../` (`asset(path, 1)`, `prefix(1)`). No `/…` paths. No hex in components: use the mood tokens.

### Defects found while reading the source (fixed by the build tasks below)

| # | Where | Problem | Fix task |
|---|---|---|---|
| D1 | `src/components/Painting.jsx:219` | Uses `asset(path)` with depth 0. On `/privacy/` it would request `./rooms/…`, which 404s. | B1 |
| D2 | `src/index.css` `.wish-cover`, `body` (`transition: background-color`) | Hover lift and background transition are not inside the reduced-motion guard. | B5 |
| D3 | `src/pages/Wishlist.jsx:85-97` | The error note uses `role="status"`. An error should be announced as an alert. | B7 |
| D4 | `src/mood.jsx` mount effect | A visitor's saved look is applied before the shared list arrives, so the wrong look flashes on `/wishlist/`. | B6 |
| D5 | `src/index.css` `.wish-sign`, `.nook-hero` mask | Hex colours (`#2A1A24`, `#2B2530` in `.phone`). Pre-existing; no token exists for them. | Open question Q13 |

## 1. Legal pages: `/privacy/`, `/terms/`, `/delete-account/`

### 1.1 Layout at 390 px

```
+--------------------------------------+
| (icon) BookNook     [glass header]   |  sticky header (other spec)
+--------------------------------------+
| +----------------------------------+ |  band: rooms/<mood>-<mode>.webp
| |                                  | |  16:9, radius 32 px, fade to page
| |        +-----------------+       | |  bottom; no motes
| |        | Privacy         |       | |  h1 on a surface plate (token)
| |        +-----------------+       | |
| +----------------------------------+ |
| [If you sign in..][If you share..]>  |  section chips: one row, sideways
| +----------------------------------+ |  sheet: bg-surface, radius 32 px
| | BookNook works without an        | |  padding 20 px
| | account. Until you sign in,...   | |  lede (text-lg, ink-soft)
| | If you sign in to sync           | |  h2, font-display
| |  - What is stored: ...           | |
| +----------------------------------+ |
|                             (^)      |  back to top: fixed, bottom-right
+--------------------------------------+
| footer (other spec)                  |
+--------------------------------------+
```

### 1.2 Layout at 1280 px

```
+----------------------------------------------------------------------------+
| (icon) BookNook                                          [glass header]    |
+----------------------------------------------------------------------------+
|  +------------------------------------------------------------------------+|
|  | ////// painting band, 16:5, fades into the page bottom ///////////////||
|  | //////  +------------------+                                  /////////||
|  | //////  | Privacy          |                                  /////////||
|  | //////  +------------------+                                  /////////||
|  +------------------------------------------------------------------------+|
|                                                                            |
|  Sections (sticky)           +--------------------------------------+       |
|  ----------------            |  BookNook works without an account.  |       |
|  If you sign in to sync  <-  |  ...measure ~38rem (60-72 chars)...  |       |
|  If you share your wish...   |  If you sign in to sync              |       |
|  Payment                     |   - What is stored: ...              |   (^) |
|  Deleting your data          |                                      |       |
|                              +--------------------------------------+       |
+----------------------------------------------------------------------------+
| footer (other spec)                                                        |
+----------------------------------------------------------------------------+
```

The band is `max-w-6xl`, like the header and footer. The rail and the sheet sit centred in a grid: `grid-cols-[15rem_minmax(0,38rem)]`, gap 3 rem.

### 1.3 Pieces

| Piece | What it is | Where it renders |
|---|---|---|
| **Band** | `<header class="legal-band" id="top" tabindex="-1">`. Holds `<Painting depth={1} motes={false} />` and the `h1`. The `h1` sits on a `bg-surface` plate with `shadow-soft`, so it reads in all ten looks without a hex colour. | Top of `Prose` |
| **Section nav** | `<nav aria-label="Sections">` with one link per `h2`, in document order. One DOM, two layouts: a sticky rail at ≥1024 px, a sideways chip row below that. | Between band and sheet |
| **Sheet** | `<article class="legal-sheet">` (replaces `.prose-card`). Its children are the page's existing children, in the same order. | Below the nav |
| **Updated chip** | Terms only. The existing "Last updated 8 November 2026." paragraph gets a class. It keeps its place in the order and its words. | Inside the sheet, after the lede |
| **Back to top** | `<a href="#top" class="legal-top" aria-label="Back to top">` with an aria-hidden arrow icon. Fixed bottom-right, a round `bg-surface` button with `shadow-lift`. Placed after `</main>` so it is the last control before the footer. | After the sheet |

Anchors: each `h2` gets `id` = slug of its text (`If you sign in to sync` → `if-you-sign-in-to-sync`), `tabindex="-1"` (so clicking a chip moves focus to the heading), and `scroll-margin-top` clearing the header.

### 1.4 Section derivation (no page edits)

`Prose` walks its direct children with `Children.map`. Every `h2` in the three legal pages is a direct child with a plain string title, so the list of `{id, title}` is built from the same JSX that renders the page. The nav can never drift from the headings. Nothing is hand-written per page.

Slug rule: lower-case the title, turn each run of characters outside `a-z0-9` into `-`, trim `-` from both ends. Titles are unique within each page (checked in §7).

### 1.5 Sizes and rhythm

- Band: phone `min-height` 11 rem, aspect 16/9 from 640 px, aspect 16/5 from 1024 px. Radius `rounded-xl` (32 px). The image is 1344×768 at about 72–100 KB (`public/rooms/`), `object-fit: cover`, `width`/`height` set to avoid layout shift.
- Title: `font-display` 2.25 rem phone, 2.75 rem ≥640 px, weight 600, inside the plate with 0.75 rem / 1.25 rem padding.
- Sheet: phone padding 20 px, ≥640 px 40 px. Body Nunito 1 rem phone, 1.125 rem desktop, line-height 1.7. Measure: 60–72 characters (`max-w` 38 rem at desktop size).
- Headings: `h2` `font-display` 1.5 rem phone, 1.75 rem desktop, top margin 2 rem.
- Rail (≥1024 px): `position: sticky; top: calc(var(--header-h) + 1.5 rem)`, `max-height: calc(100vh - 8rem)`, `overflow-y: auto`. Assume `--header-h` = 4.5 rem from the header spec. Link text `ink-soft`; the active link `ink` with a 0.5 rem dot in `primary`.
- Chip row (<1024 px): `display: flex; overflow-x: auto; scroll-snap-type: x mandatory`, chips `rounded-full`, `bg-surface` at 85 % with `ink`. Same 16 px gutter as the sheet. No horizontal page scroll.

### 1.6 States and behaviour

| Element | Behaviour |
|---|---|
| Band image | Default look on first render (`dark` is `true` before mount, as in `Painting.jsx`). Changes with the picker after mount. Decorative: `alt=""`. |
| Section nav | Static list in the prerender. "Active" is set after mount by an `IntersectionObserver` on the `h2`s (`aria-current="location"`); with no JS, nothing is active. |
| Chip / rail click | Native `#id` jump. Focus moves to the `h2` (it has `tabindex="-1"`). The `h2` shows no ring on a mouse click (`:focus:not(:focus-visible)`). |
| Back to top | Native `#top` jump. Works without JS. The band takes focus (`tabindex="-1"`). |
| Reduced motion | No smooth scroll, no transitions on chips or the back-to-top button, no appearing animation. Motes off on legal pages anyway. |

### 1.7 Keyboard and screen readers

- Tab order: header → section nav links → sheet links (in Privacy and Terms: `../delete-account/`, `../privacy/`, `mailto:`) → back to top → footer.
- Every control has a visible focus ring (`:focus-visible`, the 3 px outline in `index.css`).
- Landmarks: `header` (band), `nav` labelled "Sections", `main` (wraps band, nav, sheet), `article` (sheet), `footer`.
- The band `h1` is the only `h1`. The band's image has no text (`alt=""`); the title is read from the `h1`.
- The `nav` is one list; screen readers announce it once, with the links' names equal to the `h2` text.
- The Terms "Last updated" line is still a `p`, read in order after the lede. No change to what it says.

### 1.8 Files

| Task | File | Change |
|---|---|---|
| B1 | `src/components/Painting.jsx` | Add `depth` (default 0) and `motes` (default true) props. The default output is byte-identical for Home. |
| B2 | `src/components/SectionNav.jsx` (new), `src/components/BackToTop.jsx` (new) | Presentational components. Not used until B3 (build stays green). |
| B3 | `src/components/sections.js` (new), `src/components/Prose.jsx` | `slug()`, `sectionsOf(children)`. `Prose` builds the band, nav, sheet and back-to-top. Depends on B1 and B2. |
| B4 | `src/pages/Terms.jsx` | One class on the "Last updated" `p`. No other change. |
| B5 | `src/index.css` | Legal classes (`.legal-band`, `.legal-sheet`, `.legal-nav`, `.legal-top`, `.legal-updated`), plus the wishlist motion guard (D2). |

## 2. Shared wishlist: `/wishlist/#<token>`

### 2.1 Layout at 390 px (ready state)

```
+--------------------------------------+
| (icon BookNook)  <- pill, absolute   |  .nook-home (no header bar)
|  ..................................  |
|  ::: rooms/<mood>-<mode>.webp :::   |  hero 7:4, bottom feathered
|  :::::::::::::::::::::::::::::::::  |
|        +----------------------+      |  h1 sign (rotated -1.2 deg)
|        | Ana's wishlist       |      |  "<name>'s wishlist" or "A wishlist"
|        +----------------------+      |
|     ( 3 books waiting for a spot )   |  tag pill
| +----------------------------------+ |  .wish-case (wood, full bleed planks)
| |  [ cover ]        [ cover ]      | |  2 columns at 390 px
| |   Title             Title        | |  label card under each cover
| |==================================| |  plank
| |  [ cover ]                       | |  third row
| +----------------------------------+ |
| footer card (other spec)             |
+--------------------------------------+
```

### 2.2 Layout at 1280 px (ready state)

```
+----------------------------------------------------------------------------+
| (icon BookNook)                                                              |  pill, top-left, over the painting
|  //////////////////// rooms/<mood>-<mode>.webp (max 94 rem) ///////////////  |
|  ////////////////////////////////////////////////////////////////////////  |
|                   +-------------------------------+                         |  sign overlaps the hero
|                   | Ana's wishlist                |                         |
|                   +-------------------------------+                         |
|                   ( 5 books waiting for a spot on the shelf )               |
|  +------------------------------------------------------------------------+ |
|  | [cov] [cov] [cov] [cov] [cov]                    max-w 5xl, centred   | |
|  |  T     T     T     T     T                                            | |
|  |========================================================================| |
|  +------------------------------------------------------------------------+ |
+----------------------------------------------------------------------------+
```

### 2.3 Looks

- The page wears the sharer's mood and day/night (`wear(...look(list))`). It never writes `booknook.theme.v2` to the visitor's `localStorage`: `wear()` clears the "chosen" flag. No mood picker is on this page.
- Before the list arrives, the page wears the default look (`forest` `dark`), by design. The visitor's own saved look is not applied (B6, D4).
- The painting is the page: the blurred `nook-backdrop` behind everything, the hero above the sign, the wood case below.

### 2.4 States

The token is the URL fragment, so the prerender is always the loading state. The status comes from `Shared()` in `Wishlist.jsx`.

| Status | Trigger | Visible (immersive) | Copy (existing) | Focus | Role |
|---|---|---|---|---|---|
| `loading` | Prerender; any reload of the list | Default-look hero; sign; tag; an empty, aria-hidden wood case (keeps the height, so no layout jump) | h1 "Opening the nook…"; p "One moment." | h1 (`tabindex="-1"`) when entering this state after a retry | `role="status"` on the sign |
| `ready` | RPC returned a list | Sharer's hero; name sign; count tag; case with books | "{name}’s wishlist" or "A wishlist"; "N books waiting for a spot on the shelf" or "Nothing on it just yet." | none moved | none (content) |
| `gone` | Token missing, malformed (not a UUID), or the RPC returned null | Default-look hero; sign; a `bg-surface` card with the body text | h1 "This wishlist isn’t shared"; body "The link may have been switched off, or part of it is missing. Ask for a fresh one." | h1 | `role="status"` |
| `error` | Network failure, non-2xx, or a body that is not JSON | Default-look hero; sign; card; `btn-primary` | h1 "Couldn’t open the nook"; p "Check your connection and try again."; button "Try again" | h1 on entering the state | `role="alert"` (D3) |

Transitions:
- `loading` → `ready` / `gone` / `error` when the request settles.
- `error` → `loading` on "Try again". Focus goes to the loading h1, because the button has unmounted.
- `hashchange` → `loading` → the new result. Same rules.
- A missing or malformed token goes straight to `gone`, with no network call.

Empty list in `ready`: the case stays visible but empty (aria-hidden), so the nook still reads as a shelf. This replaces the current behaviour, which hides the case (see Q1).

### 2.5 Covers

- Layout: `wish-case` is a grid of `minmax(9.5rem, 1fr)` columns. With 1–3 books it switches to `minmax(9.5rem, 12rem)` and centres them. Rows have a 2 rem gap. Each row ends in a full-bleed plank (`margin-inline: -100vw`, clipped by `overflow: hidden` on the case).
- Cover: 2:3 aspect, width 75 %, maximum 150 px, 3 px spine border, radius 4/10/8/4 px. Hover lift only in the no-preference block (D2).
- Image order: `cover_url` if it starts with `https://covers.openlibrary.org/`; then the ISBN-13 URL `…/b/isbn/<isbn13>-L.jpg?default=false` if the ISBN is 13 digits; then the drawn title (`.wish-drawn`, aria-hidden). Any other address is never loaded (`coverSources` in `src/wishlist.js`).
- Images: `alt=""`, `loading="lazy"`, `referrerPolicy="no-referrer"`. The title is read once, from the label.
- Label: the title (`font-display`, `break-words`) and, only if there are authors, the authors joined with ", " (`text-sm`, `ink-soft`). An empty author list renders no line.
- Long text: no truncation. A 300-character title wraps inside the cover width and the label; no horizontal scroll at 320 px.
- Books are not links. Nothing on this page is interactive apart from the footer and the error button.

### 2.6 Keyboard and screen readers

- Tab order in `ready`: pill link → footer links → `mailto:`. In `error`: pill → "Try again" → footer.
- Name and count are announced from the `h1` and the tag. The case is a `ul`; each book is an `li` whose text is title, then authors.
- The planks and covers are decorative (aria-hidden or `alt=""`), so a screen reader does not hear an empty book.
- `noindex` stays (`Head` in `Wishlist.jsx`). The page is not in the sitemap.

### 2.7 Files

| Task | File | Change |
|---|---|---|
| B6 | `src/mood.jsx`, `src/components/Layout.jsx` | `MoodProvider` gets `ignoreSaved` (default false). When true, the mount effect does not apply the saved choice. `Layout` passes it through. No other page changes. |
| B7 | `src/pages/Wishlist.jsx` | The loading layout (default hero, empty case), the `gone` and `error` cards, focus on state change, `role="alert"` on error, the empty case, `ignoreSaved` on `Layout`. Keeps `Shared()` and `fetchWishlist`. |
| B5 | `src/index.css` | `.wish-cover` hover and the body transition go inside the no-preference block (D2). Adds `.wish-empty` (the empty case) and `.wish-card` (the `gone`/`error` card). Hex-free. |

## 3. Build tasks

Each task is at most two files. Order matters where noted. Every task leaves `npm run build` green.

| Order | Task | Files | Depends on |
|---|---|---|---|
| 1 | B1 Painting `depth` and `motes` | `src/components/Painting.jsx` | none |
| 2 | B2 Section nav and back to top, unused | `src/components/SectionNav.jsx`, `src/components/BackToTop.jsx` | none |
| 3 | B4 Terms "Last updated" class | `src/pages/Terms.jsx` | none |
| 4 | B5 CSS: legal classes, wishlist motion guard, empty case, card | `src/index.css` | none (run before 5 and 6) |
| 5 | B3 Prose shell, sections, band | `src/components/sections.js`, `src/components/Prose.jsx` | 1, 2, 4 |
| 6 | B6 `ignoreSaved` on the mood provider | `src/mood.jsx`, `src/components/Layout.jsx` | none |
| 7 | B7 Wishlist states, focus, empty case | `src/pages/Wishlist.jsx` | 4, 6 |

Each task's PR gets the four built pages checked against §7 for the parts it touches.

## 4. Responsive rules (both page types)

- Phone (390 px): one column. Chip row under the band. Sheet and cover grid full width minus 12–16 px gutters.
- 640–1023 px: sheet centred at 38 rem; band aspect 16/9; chip row still used.
- ≥1024 px: rail beside the sheet; band 16/5; cover case `max-w-5xl`.
- ≥94 rem (1504 px): the wishlist hero keeps the existing side mask (`.nook-hero` at ≥94rem).
- No horizontal page scroll at 320, 390, 768, 1024, 1280 px. Long words break (`break-words`).

## 5. Motion summary

| Motion | Where | Rule |
|---|---|---|
| Motes (firefly) | Home only | Unchanged. Off on legal bands (`motes={false}`). |
| Chip / rail hover | Legal | Colour change only. No transform. |
| Smooth scroll | Legal | `scroll-behavior: smooth` in the no-preference block only. |
| Cover lift | Wishlist | In the no-preference block (D2). |
| Body colour transition | All pages | Moved into the no-preference block (D2). |
| Button lift | `btn-primary` | Existing hover lift; inside the block. |

With `prefers-reduced-motion: reduce`, every item above is at its end state with zero duration.

## 6. Copy

Existing copy only. Every string below already exists in the source.

- Legal: all titles, `h2`s, paragraphs and list items in `Privacy.jsx`, `Terms.jsx`, `DeleteAccount.jsx`, unchanged.
- Wishlist: "Opening the nook…", "One moment.", "This wishlist isn’t shared", "The link may have been switched off, or part of it is missing. Ask for a fresh one.", "Couldn’t open the nook", "Check your connection and try again.", "Try again", "{name}’s wishlist", "A wishlist", "N books waiting for a spot on the shelf" / "1 book waiting for a spot on the shelf", "Nothing on it just yet."

**New strings (need owner approval, see Q3–Q4):** the accessible names "Sections" (nav) and "Back to top" (button, aria-label only, no visible text). No other new text is proposed.

## 7. Acceptance checks (on the built HTML)

Run `npm run build`, then check `dist/privacy/index.html`, `dist/terms/index.html`, `dist/delete-account/index.html` and `dist/wishlist/index.html`. Compare against `origin/main`'s build where the check says so. Playwright (Chromium) for the interaction checks.

1. `npm run build` exits 0 and writes `dist/` with `index.html`, `privacy/`, `terms/`, `delete-account/` and `wishlist/`.
2. Each legal page has exactly one `<h1>`, with text "Privacy", "Terms" or "Delete your account".
3. Wording is unchanged. Text of the sheet (every node under `.legal-sheet`, excluding `<nav>`) is identical, word for word, to the same page on `origin/main`. Compare with `sed 's/<[^>]*>//g'` on each file, then diff.
4. Every `h2` on a legal page has an `id` equal to its slug (§1.4), and the nav has a link `href="#<id>"` for each, in the same order.
5. Section ids are unique on each page: `grep -o 'id="[^"]*"'` has no duplicates.
6. No root-relative URLs: `grep -R -E '(href|src)="/[^/]|url\(/' dist/{privacy,terms,delete-account,wishlist}` prints nothing.
7. Pages one directory down reference the painting with `../`: `grep -o 'src="[^"]*rooms/[^"]*"' dist/privacy/index.html` shows `../rooms/forest-dark.webp`, and nothing without `../`.
8. The band image has `alt=""` and carries `width="1344" height="768"`.
9. The Privacy and Delete-account pages have no "Last updated" text. The Terms page keeps "Last updated 8 November 2026." once, with the same wording, after the lede.
10. The wishlist prerender contains "Opening the nook…" and "One moment.", and no `.wish-cover` or book title (no data baked in).
11. The wishlist prerender's painting is `../rooms/forest-dark.webp`.
12. `grep -rn localStorage src` lists only `src/mood.jsx`. No new `localStorage` access.
13. `grep -rnE '#[0-9a-fA-F]{3,8}\b' src/components src/pages` prints nothing. For `src/index.css`, `git diff origin/main -- src/index.css | grep '^+' | grep -E '#[0-9a-fA-F]{3,8}\b'` prints nothing (D5 is pre-existing and out of this diff).
14. Motion: `git diff origin/main -- src/index.css` shows every new `transition`, `transform`, `animation`, `scroll-behavior` and hover lift inside `@media (prefers-reduced-motion: no-preference)`. With Playwright `reducedMotion: 'reduce'`, the chip and the cover have `transition-duration: 0s` and the root has `scroll-behavior: auto`.
15. `anim-firefly` and `.mote` do not appear in the legal pages' HTML.
16. Hydration: loading each page in Chromium logs no "Hydration failed" or "Text content does not match" console error.
17. First paint parity: `document.body.innerHTML` on a legal page after hydration equals the prerendered `<body>` markup, after removing `data-mood`/`data-mode` and `class` on the `<html>` element.
18. No horizontal scroll at 320, 390, 768, 1024 and 1280 px: `document.documentElement.scrollWidth <= window.innerWidth`.
19. At 1280 px the `nav[aria-label="Sections"]` is `position: sticky`. At 390 px it is not sticky, and its element has `overflow-x: auto`.
20. Keyboard, legal pages: Tab from the header reaches the nav links first, then sheet links, then "Back to top" (the last control before the footer). Pressing Enter on a nav link leaves `document.activeElement` on the matching `h2`.
21. Back to top: clicking it sets `location.hash` to `#top` and focus on the band.
22. Wishlist, no hash: "This wishlist isn’t shared" is shown and no request is sent to `supabase` (network log).
23. Wishlist, malformed hash (`#abc`): same as 22, with no request.
24. Wishlist, RPC answers HTTP 500: "Couldn’t open the nook" with `role="alert"`; focus on the h1; "Try again" button present. Clicking it, with a 200 response, shows the list; focus is on the loading h1 while it loads.
25. Wishlist, list with zero books: "Nothing on it just yet." and an empty `.wish-case` with `aria-hidden="true"`.
26. Wishlist, list with three books: tag reads "3 books waiting for a spot on the shelf" and `ul.wish-case > li` count is 3.
27. Wishlist, after the list loads with `{mood: "rainy_cafe", mode: "dark"}`: `localStorage.getItem('booknook.theme.v2')` is `null` before and after.
28. Wishlist, with `localStorage` set to `{mood:"midnight",mode:"light"}`: the first painted look is `forest` `dark` (the default), not the saved one (D4).
29. Wishlist covers: with `cover_url: "https://example.com/x.jpg"` and `isbn13: "9780306406157"`, the network log shows only `covers.openlibrary.org` requests, with the ISBN URL used.
30. Wishlist cover fallback: with both images failing, the drawn title (`.wish-drawn`) remains and no broken-image icon shows.
31. Wishlist `<head>` contains `<meta name="robots" content="noindex">`. `sitemap.xml` does not list `/wishlist/`.
32. Contrast: for each of the ten mood×mode pairs, `ink` on `surface` at the tag's 85 % mix, and `ink` on the h1 plate, are at least 4.5:1 (WCAG AA for body text). Script the check from `src/moods.js` values.
33. Long text: a 300-character title and a 60-character author line wrap inside a 320 px viewport with no horizontal scroll.
34. Focus: every interactive element (chips, rail links, back to top, footer links, "Try again") shows the 3 px `:focus-visible` outline.

## 8. Open questions

- **Q1 Empty wishlist.** Recommend showing the empty bookcase (aria-hidden) so the nook still reads as a shelf. Current behaviour hides the case. Owner to choose.
- **Q2 Missing vs. not-shared.** A missing token and a switched-off link share one message, "This wishlist isn’t shared". Keep one message (recommended, no new copy), or add a separate line for a missing link?
- **Q3 Back to top label.** Icon with an aria-label "Back to top" (no visible text, recommended), or visible text (new copy)?
- **Q4 Nav name.** "Sections" as the nav's accessible name is the only other new string. Approve?
- **Q5 Error role.** Moving the error card to `role="alert"` (D3). Approve?
- **Q6 Wishlist header.** Keep the `nook-home` pill on `/wishlist/` (recommended, so the painting runs to the top), or give the wishlist the sticky glassy header too?
- **Q7 Motes on legal bands.** Off (recommended, a calmer read) or on, as on Home?
- **Q8 "Last updated" position.** Keep it in the sheet after the lede (recommended, same reading order) or move it into the band (position change only, wording unchanged)?
- **Q9 Title on the band.** A `bg-surface` plate (recommended, works in all ten looks without a hex colour) or text on a shade over the painting (needs a light token that does not exist in every mood)?
- **Q10 Loading look.** The loading state shows the default look (`forest` `dark`) before the sharer's look arrives. Accept that switch, or hold the loading look until the list is known?
- **Q11 Book links.** Should a cover link to its Open Library page? Not proposed: it adds interaction and a new outbound link. Owner to decide.
- **Q12 Painting weight.** The band reuses the 100 KB night/day paintings, same as Home. Acceptable on legal pages, or should they get a smaller crop?
- **Q13 Hex in CSS.** `#2A1A24` (wood outline, sign border) and `#2B2530` (phone frame) have no mood token. Add a `line` token to all ten looks in `src/moods.js` in a separate change? Not part of this redesign's build tasks.
- **Q14 Other agent's header.** The rail offset assumes `--header-h` of 4.5 rem. Confirm the header spec defines it, or give the value.

## 9. Review checklist for the owner

- [ ] Words unchanged on every legal page (check 3).
- [ ] Only the strings in §6 are new, and Q3/Q4 are answered.
- [ ] The wishlist states in §2.4 match what should be shown to a visitor.
- [ ] Q1, Q6, Q7, Q9 chosen.
