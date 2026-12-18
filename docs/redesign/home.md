# Home page and site shell: immersive redesign (UX spec)

Status: draft for the owner's review. Report-only spec; no code in `src/` is changed by this document.
Scope: the home page (`/`) and the shell it shares with the other pages (`Layout`: header, footer, mood CSS).
Out of scope: the legal pages' content, the wishlist page, the app, the screenshots themselves.

## 0. Principles

- **Keep the app's look.** The five moods × day/night come from `src/moods.js` and `CSS vars`; Fredoka/Nunito; the paintings in `public/rooms/`; the phone screenshots in `public/screens/`. No new colours in components.
- **Immersive, not louder.** The painting is the first thing you see, full-bleed. The copy stays short.
- **Existing copy only.** Every string below is already in the repo. Nothing added, nothing rewritten. The PEEK captions are placeholders awaiting the owner's wording (see open questions); they stay as they are.
- **Works without JS.** The prerendered HTML is the default look (Forest Cabin, night). Scroll, the carousel, the picker's *display* and every link work without JS. JS only adds: the saved mood, the sticky-header Play button, and carousel enhancements.
- **First client render = prerender.** No randomness, no `localStorage` or `matchMedia` during render. Anything that depends on scroll position or the saved choice starts in its prerender state and changes in an effect after mount.
- **Motion only inside `@media (prefers-reduced-motion: no-preference)`.** Including transitions and hover lifts.
- **Relative URLs only.** Use `asset()` / `prefix()` from `src/images.js`; no `/…` paths.

## 1. Page anatomy (1280px and 390px)

Order of the home page, top to bottom:

1. **Sticky header** (glass once the page has scrolled; see §3).
2. **Full-bleed hero**: the mood's painting edge to edge, the `h1` "BookNook" top-left, the phone screenshot overlapping the painting's lower edge.
3. **Tagline and Play CTA** on the page surface, under the hero.
4. **"Pick your nook"**: the mood picker as the centrepiece, a full-width band.
5. **"A peek inside"**: the four phone screenshots (carousel below 1024px, a row at 1024px and up).
6. **Footer**: a rounded surface panel, links as pills, the email and the copyright line.

### 390px (phone)

```
┌──────────────────────────────────────┐ 0
│ [icon]                 (no wordmark) │  header, transparent, icon only at top
│                                      │
│  ░░ painting, full bleed ░░░░░░░░░░  │
│  ░ BookNook (h1, Fredoka 48px) ░░░░  │  hero ~62svh tall, bleeds to both edges
│  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░  │
│  ░░░░░░░░░░ ┌─────────┐ ░░░░░░░░░░░  │  phone (w-64) overlaps painting's bottom
│  ░░░░░░░░░░ │ screen  │ ░░░░░░░░░░░  │  edge by ~80px
│  ░░░░░░░░░░ └─────────┘ ░░░░░░░░░░░  │
│   ╲ feathered into surface ╱          │  bottom 12% fades to the page background
├──────────────────────────────────────┤
│  A cozy little reading nook.         │  h-tagline, font-display 2xl, centred
│  Shelves for your books, and a cup   │
│  of tea.                             │
│     [ ▶ Get it on Google Play $2.99 ]│  btn-primary
│  Android 8.0 and up · one-time       │
│  purchase, no ads                    │
│                                      │
│  ╭──────────────────────────────────╮│  Picker panel (full width, 16px gutter)
│  │        Pick your nook           ││
│  │  ◯   ◯   ◯   ◯   ◯   (56px)     ││  five round windows, wrap if needed
│  │  Lo-fi Dusk … Croatian Coast    ││
│  │ "A window seat on the train…"   ││  tagline, aria-live
│  │ [ System | Day | Night ]        ││  segmented control
│  ╰──────────────────────────────────╯│
│                                      │
│  A peek inside                       │
│  ┌────┐ ┌────┐ ┌────┐ ┌────┐          │  scroll-snap row, one card ~62vw
│  │    │ │    │ │    │ │    │  ← swipe │
│  └────┘ └────┘ └────┘ └────┘          │
│  Spines   Your year …  Notes …  Five …│
│                                      │
│  ╭──────────────────────────────────╮│  Footer panel
│  │ Privacy · Terms · Delete account ││
│  │ info@forge-tech.dev              ││
│  │ © 2026 Forge-Tech · Book data…   ││
│  ╰──────────────────────────────────╯│
└──────────────────────────────────────┘
```

### 1280px (desktop)

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ [icon] BookNook                                 [▶ Get it on Google Play $2.99]│ header (glass, after scroll)
│                                                                              │
│ ░░░░░░░░░░░░░░░░░░░░░░ painting, full bleed, 8/5 ratio ░░░░░░░░░░░░░░░░░░░░░ │
│ ░░ BookNook (h1, Fredoka 7xl) ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │
│ ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ ┌─────┐ ░ │
│ ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │phone│ ░ │ phone, 300px, overlaps bottom
│ ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ └─────┘ ░ │
│   feathered ─────────────────────────────────────────────────────────────────  │
│                                                                              │
│        A cozy little reading nook. Shelves for your books, and a cup of tea. │ font-display 3xl
│                  [ ▶ Get it on Google Play $2.99 ]                             │
│                  Android 8.0 and up · one-time purchase, no ads              │
│                                                                              │
│  ╭────────────────────────────────────────────────────────────────────────╮  │
│  │                              Pick your nook                            │  │
│  │     ◯ 72px   ◯   ◯   ◯   ◯                                              │  │
│  │                 "A window seat on the train, headphones in bed"          │  │
│  │                        [ System | Day | Night ]                          │  │
│  ╰────────────────────────────────────────────────────────────────────────╯  │
│                                                                              │
│                              A peek inside                                   │
│        ┌──────┐   ┌──────┐   ┌──────┐   ┌──────┐   (all four fit: no scroll) │
│        │      │   │      │   │      │   │      │                              │
│        └──────┘   └──────┘   └──────┘   └──────┘                              │
│        Spines     Your year…  Notes…    Five nooks                            │
│                                                                              │
│  ╭────────────────────────────────────────────────────────────────────────╮  │
│  │  Privacy   Terms   Delete account   info@forge-tech.dev                 │  │
│  │      © 2026 Forge-Tech · Book data from Open Library                    │  │
│  ╰────────────────────────────────────────────────────────────────────────╯  │
└──────────────────────────────────────────────────────────────────────────────┘
```

Layout rules:
- Content column: `max-w-6xl` (1152px) with `px-4` (16px) on phones, `px-6` from 640px. The hero painting itself is full-bleed (no max-width); its height is set in §2.
- The picker panel is full width of the content column on every size, not a narrow card.

## 2. Hero (`Painting` + the hero section in `Home.jsx`)

- **Painting.** The `<img>` is full-bleed, `object-cover`, `object-position: center 40%` (keeps reader and dog in frame; verify, see open question 3). Height: `62svh` under 640px, `min-height: 28rem` from 640px, `aspect-ratio: 8 / 5` from 1024px capped at `min(100vw, 94rem)`.
- **Feather.** The bottom 12% of the painting fades to the page background: the same mask technique as `.nook-hero img` in `src/index.css`, but on the page background colour (not transparent-to-page), so no seam.
- **Title.** The existing `h1` "BookNook" stays in the painting's top-left (existing shading gradient kept). Its colour becomes the token `--on-hero` (see §8), not the hex `#FFF4E6` in `Home.jsx`.
- **Phone.** The existing `<Phone screen="home" eager>` (the hero screenshot, alt unchanged) overlaps the painting's bottom edge: on phones it is centred with `margin-bottom: -5rem`; on desktop it sits at the painting's right side, overlapping the bottom-right by ~40px. It keeps `eager` (it is the LCP image on the page).
- **Motes.** The existing motes stay (`anim-firefly`, fixed positions). They are inside the painting only, never over the phone.
- **Tagline and CTA.** Sit on the page surface under the hero, not on the painting, so the text never depends on the art's contrast.

States:
- **Default (prerender, no JS):** the default look (Forest Cabin, night). Painting, title, phone, tagline, CTA, footer all present.
- **Mood changed:** the painting swaps to `rooms/<mood>-<light|dark>.webp` through `Painting`'s existing `useMood()`. Same `alt`. No layout shift: width/height attributes stay `1344/768`.
- **Image not loaded:** the painting's background is `var(--surface)` so the title still reads.
- **Reduced motion:** motes are static (already guarded by the existing `anim-firefly` rule).

Keyboard and screen readers:
- The painting `img` keeps its `alt` (`"<label>: <tagline>"`). The motes stay `aria-hidden`.
- The `h1` is the first heading on the page and the only `h1`.
- No focusable elements in the hero other than the CTA and header links.

## 3. Sticky header (`SiteHeader`, used by `Layout`)

Replaces the current `Layout` header. On home it is sticky; on the other pages it is also sticky (the site shell; see open question 1).

Two visual states, decided by scroll position:

- **At top (hero title in view):** transparent, no border. Shows the icon only (the wordmark would repeat the hero title). Icon is a link to `./` (`prefix(depth)`).
- **Scrolled (hero title out of view):** glass: `background: color-mix(in srgb, var(--surface) 80%, transparent)`, `backdrop-filter: blur(14px) saturate(1.1)`, a 1px bottom border in `var(--outline)` at 30%, and the wordmark "BookNook" appears next to the icon.
- **Play button:** appears on the right after the hero CTA has scrolled above the viewport (the header then carries the CTA). Same `PlayButton` component with a compact class (smaller padding, price pill kept).

Mechanics:
- Scroll state comes from an `IntersectionObserver` on the `h1` and on the hero CTA, set in a `useEffect` after mount. Initial state is `atTop` and `ctaPassed = false` in both prerender and first client render.
- Without JS, the header is the icon only and the Play button is hidden (`hidden` class in prerender, toggled by state after mount). The hero CTA is still there, so no-JS users can buy.
- Under `@supports not (backdrop-filter: blur(1px))`: the glass becomes a solid `var(--surface)` background.
- Glass and the wordmark fade in with a 200ms transition **only** inside `prefers-reduced-motion: no-preference`. Under reduced motion they switch instantly.

Keyboard and screen readers:
- Header is `<header>` (landmark `banner`). The icon+wordmark link has the accessible name "BookNook" (icon has `alt=""`; the wordmark text is the name).
- The icon link is always focusable. When the wordmark is hidden at top, its text is still in the DOM but visually hidden (`sr-only`), so the link name never changes.
- Play button: when hidden it is `display: none` (out of tab order and the accessibility tree). When shown it is a normal link, focus order after the wordmark.
- Focus ring: the existing `:focus-visible` outline (3px `var(--primary)`), which is visible on the glass.

Acceptance checks are in §11.

## 4. Mood picker (`MoodPicker`): the centrepiece

Visual:
- A full-width panel (`bg-surface`, `rounded-xl`, `shadow-soft`) with `py-10` and the heading "Pick your nook" (`font-display 3xl`). The panel is the only card-style element on the page besides the footer.
- Five round windows: `h-14 w-14` (56px) below 640px, `h-18 w-18` (72px) from 640px, `gap-3` / `gap-6`. A chosen window has the existing outline (`var(--primary)`) and a 6% scale. Hover: text colour only (no motion outside the guard).
- Labels under each window (existing mood labels) at `text-sm font-bold`, on the same line from 640px.
- Tagline (existing `tagline` of the current mood) centred under the windows, `aria-live="polite"`, `min-h-[1.5em]` so layout does not jump.
- The Day/Night control: segmented pill with existing labels "System", "Day", "Night" (in that order, as now).

Behaviour:
- Choosing a mood or mode re-themes the whole page live via the mood CSS variables (`data-mood`, `data-mode` on `<html>`). No reload.
- The picker's own state is saved only after a pick (existing `booknook.theme.v2`). This spec does not change that.
- Without JS the windows and the Day/Night control are visible and the default look is shown; clicking does nothing. The prerender carries no JS-only markup: the picker is plain buttons until mount.

States:
- **Default:** Forest Cabin selected (aria-checked on that window), Night selected.
- **Hover:** label colour `text-ink`.
- **Focus:** `:focus-visible` ring.
- **Selected:** outline + scale (scale under the motion guard; the outline stays without motion).
- **Reduced motion:** no scale, no transition; outline is instant.
- **Long tagline:** wraps to two lines at 390px; the `min-h` keeps the space.

Keyboard and screen readers (APG radio group):
- Mood group: `role="radiogroup"` `aria-label="Theme"` (existing). Each window is `role="radio"` with `aria-checked`.
- **Roving tab index:** only the checked window is in the tab order (`tabIndex=0`); the others `tabIndex=-1`. Tab enters the group once.
- **Arrow keys:** Left/Up = previous, Right/Down = next, wrapping; each arrow moves focus **and** checks the mood (live re-theme). Home/End jump to first/last.
- **Space / Enter:** checks the focused mood (already the default for buttons).
- Day/Night group: `aria-label="Light or dark"` (existing), same roving behaviour, arrows cycle System → Day → Night.
- The `aria-live` tagline announces the new mood's tagline when it changes; it must not announce on the initial render.
- Each window's accessible name is its visible label (the `<span>` text). The painting `img`s inside are `alt=""` and `aria-hidden`.

## 5. Peek carousel ("A peek inside")

Structure: `<section aria-labelledby="peek">` with the existing `<h2 id="peek">A peek inside</h2>`. Inside: a scroll container `<ul>` of four `<li>` (phone + caption), as now.

Behaviour per width:
- **Under 1024px:** horizontal scroll-snap row. Each card `62vw`, `max-width 240px`, `snap-center`. The row bleeds to the viewport edge with a 16px start/end padding (`scroll-padding-inline: 16px`).
- **1024px and up:** all four cards fit in one row, centred, no scroll. No carousel affordances.
- **Progress dots (optional, JS only):** under 1024px, a row of four dots (`aria-hidden` decorative indicators) showing the card in view. Dots are not buttons in this spec; they are not interactive. Omitted without JS.
- **No arrow buttons.** Swiping/scrolling is the interaction. Arrow buttons would be JS-only and add controls the no-JS page does not need.

States:
- **Default:** first card at the start, snapped.
- **Scrolling:** native momentum; snap on release.
- **Focused card:** when a card's content is focused (keyboard), the browser scrolls it into view (`scroll-margin-inline`).
- **Image loading:** `loading="lazy"` on all but the first (existing). Phone frames have their size fixed by `width/height` attributes so no layout shift.
- **Mood change:** the four screenshots re-render in the new mood via `Phone`'s page-mood lookup (existing behaviour).
- **Reduced motion:** `scroll-behavior: smooth` is not applied to the row at all; snapping still works (it is not motion).

Keyboard and screen readers:
- The scroll container gets `tabindex="0"` and `role="region"` with `aria-labelledby="peek"`, so keyboard users can focus the row and use Left/Right to scroll it. Focus ring: existing `:focus-visible`.
- Each card keeps its phone `alt` (the caption text) and its caption `<p>` below. The caption is a visible text next to the image, so screen readers read alt then caption; the alt is set to the caption now (as it is), so the two repeat. Decision: keep the existing `alt={caption}` and mark the caption `<p>` `aria-hidden` to avoid repeats. The text stays visible.
- The `ul`/`li` structure is kept (screen reader "list, 4 items").

Acceptance checks are in §11.

## 6. Footer (`SiteFooter`, used by `Layout`)

Replaces the current footer in `Layout`. Same copy, same links, same order.

Structure:
- `<footer>` wrapping a rounded `bg-surface` panel (`rounded-xl`, `shadow-soft`, `mx-4 mb-8 sm:mx-6`, max-width 6xl), padding `py-8 px-6`.
- Row 1: links as pills (`rounded-full`, `bg-background` at 60%, `px-4 py-2`, `font-bold`): **Privacy** → `prefix(depth)privacy/`; **Terms** → `…terms/`; **Delete account** → `…delete-account/`; the email **info@forge-tech.dev** as `mailto:` (`site.email`). Pills wrap on phones.
- Row 2: the copyright line, `text-sm`, `opacity-80`, centred: `© {year} <company link> · Book data from <Open Library link>`. The year is the prerender year; no other date logic.

Visual:
- Panel on the page background, no full-width colour band, so the wishlist's override still works (see §7 and open question 2).
- Focus: existing ring. Hover: pills lift by 2px **only** under the motion guard; the colour change is always on.

States:
- **Default, hover, focus, active:** as above.
- **Narrow (390px):** pills wrap to two lines; the email pill may wrap its text (`break-all` for the email).
- **Long email:** `break-all` on the email pill only.

Keyboard and screen readers:
- `<nav aria-label="Legal and contact">` around the pills (the `<nav>` label is new, but it is not visible copy; alternatively no label — decision: add the `aria-label`, it is not displayed text, and call it out in open questions).
- Links are in source order; the email is last.
- Copyright text is not a landmark; it reads as a normal paragraph.

## 7. Shell rules shared with other pages

- `Layout` keeps its `depth` and `header` props. Home passes `header` (default true now shows the sticky header). Wishlist passes `header={false}` (it has its own `.nook-home` link) and must keep working.
- The wishlist's CSS (`body:has(.nook-backdrop) footer { … }` and `body:has(.nook-backdrop)::after`) targets the `<footer>` element and the backdrop. **The new footer keeps a single `<footer>` element and no class names that clash**. The wishlist's footer rule must still apply (its own restyle is out of scope).
- Legal pages (`Prose`, `depth={1}`) get the new sticky header and footer. Their content does not change. Check: their `prose-card` still sits under the header, not behind it (sticky header has an in-flow height, so no overlap).
- `base: './'`: all links in the shell use `prefix(depth)`.

## 8. Tokens and colours

- No hex in components. Current violations to fix in the build:
  - `src/pages/Home.jsx`: `text-[#FFF4E6]` on the hero `h1`. Replace with the token `text-on-hero` (see task T1).
  - `src/index.css`: `.phone` border `#2B2530` and `.wish-*` hexes are CSS, not components; the phone border is in scope only if the phone changes (it does not), so leave it. Note the wishlist hexes are out of scope.
- New token `onHero` for every mood (light and dark). Value `#FFF4E6` in all ten palettes (the cream text already used on the painting). `moodCss()` emits it as `--on-hero` automatically (`vars()` turns camelCase into kebab-case). Tailwind colour `on-hero: var(--on-hero)` added in `tailwind.config.js`. (Tailwind config is outside the build tasks below: see T1.)

## 9. Motion and reduced motion

- Every new animation or transition sits in `@media (prefers-reduced-motion: no-preference)`.
- **Existing violations to fix:**
  - `src/index.css` base: `body { transition: background-color 0.4s ease }` runs for everyone. Move it inside the guard (under reduced motion the colour switch is instant).
  - `.btn-primary:hover { translate… }` (`-translate-y-0.5`): move the translate inside the guard.
  - `.mood-chip` / `.mood-window` `transition` and the selected `scale(1.06)`: move the scale inside the guard.
  - Tailwind `transition` class on the Day/Night buttons (`transition` in `MoodPicker.jsx`): keep only the colour transition, and only inside the guard.
- Allowed under reduced motion: colour changes, outlines, opacity swaps that are instant.

## 10. Build tasks (each ≤ 2 files)

Run in the order listed where files overlap (Home.jsx appears in T5, T7 and T8).

- **T1. Token.** `src/moods.js` (add `onHero: '#FFF4E6'` to all ten palettes), `tailwind.config.js` (add `'on-hero': v('on-hero')`).
- **T2. Stylesheet.** `src/index.css` only: move motion inside the guard (§9); add classes `.site-header`, `.site-header.is-scrolled` (glass with `@supports` fallback), `.hero`, `.hero img` feather, `.peek` scroll container (sticky-free, snap, `scroll-padding`, the 1024px rule), `.footer-panel`, `.footer-pill`; remove nothing the wishlist depends on (`.nook-*`, `.wish-*`, `body:has(.nook-backdrop) footer`).
- **T3. Header.** `src/components/SiteHeader.jsx` (new: icon link, wordmark, scroll state via IntersectionObserver in `useEffect`, compact `PlayButton`) and `src/components/Layout.jsx` (swap the header JSX for `<SiteHeader depth={depth} />`; keep the `header` prop).
- **T4. Footer.** `src/components/SiteFooter.jsx` (new: the panel, pills, copy verbatim) and `src/components/Layout.jsx` (swap the footer JSX). **After T3** (same file).
- **T5. Hero.** `src/components/Painting.jsx` (full-bleed sizing, `object-position`, background fallback) and `src/pages/Home.jsx` (hero section: h1 with `text-on-hero`, phone overlap, tagline and CTA below).
- **T6. Picker.** `src/components/MoodPicker.jsx` (full-width panel, sizes, roving tabindex and arrow keys for both radiogroups, reduced-motion-safe classes).
- **T7. Peek.** `src/components/PeekCarousel.jsx` (new: the `<ul>` scroll region with `tabindex`, `role="region"`, caption `aria-hidden`; optional progress dots after mount) and `src/pages/Home.jsx` (use the component). **After T5.**
- **T8. Phone.** `src/components/Phone.jsx`: no structural change expected; only if T5/T7 need an `overlap` class. Only if needed; otherwise no task. (Listed so the build agent can confirm nothing is needed.)

Dependencies: T1 → T2 → T3 → T4 → T5 → T6 → T7. T6 can run in parallel with T3/T4 (different files). Hero (T5) before carousel (T7) because both edit `Home.jsx`.

## 11. Acceptance checks (testable on `dist/index.html` and built pages)

Run `npm run build`, then inspect `dist/index.html`, `dist/privacy/index.html`, and the CSS in `dist/assets/`.

1. `npm run build` exits 0 and prerenders all five pages.
2. `dist/index.html` contains exactly one `<h1>` with text `BookNook`.
3. `dist/index.html` contains the four PEEK captions verbatim: "Spines", "Your year in stacks", "Notes & stars", "Five nooks".
4. `dist/index.html` contains the hero line verbatim: "A cozy little reading nook. Shelves for your books, and a cup of tea."
5. `dist/index.html` contains "Android 8.0 and up · one-time purchase, no ads", "Pick your nook", "A peek inside", "Get it on Google Play", "$2.99".
6. `dist/index.html` contains the footer links `href="./privacy/"`, `href="./terms/"`, `href="./delete-account/"`, and `mailto:info@forge-tech.dev`. No `href="/` or `src="/` anywhere in `dist/index.html` or `dist/privacy/index.html`.
7. `grep -c '#FFF4E6' src/pages/Home.jsx` = 0 and no hex colour in `src/components/*.jsx` (`grep -n '#[0-9A-Fa-f]\{3,6\}' src/components/*.jsx` returns nothing).
8. The prerendered `<html>` has no `data-mood` / `data-mode` attributes (default look).
9. Each mood's palette in `src/moods.js` has `onHero`; the built CSS contains `--on-hero:#FFF4E6` for all ten `:root` selectors.
10. The built CSS: every `transition`, `animation`, `scale(`, `translate` rule added by this redesign sits inside `@media (prefers-reduced-motion: no-preference)`. Check with a grep on `dist/assets/*.css`.
11. The header: `dist/index.html` has one `<header>` with an `<a href="./">` whose accessible name is "BookNook"; the Play `<a href="…play.google…">` inside the header has `hidden` (or `display:none`) in the prerender.
12. The picker: the five mood buttons have `role="radio"`; exactly one has `tabindex="0"`; the rest `tabindex="-1"`. Same for the Day/Night group.
13. The peek region: `dist/index.html` has `role="region"` with `aria-labelledby="peek"` and `tabindex="0"`; the four `<img>` alts equal the captions.
14. Manual (dev server, Chromium at 390px and 1280px): no horizontal page scroll at 390px (`document.documentElement.scrollWidth <= 390`); the carousel is the only horizontal scroller.
15. Manual: choosing a mood re-themes header, hero, picker, footer without reload; reload keeps the choice (`booknook.theme.v2`).
16. Manual: arrow keys in the mood group move focus and change the mood; Tab leaves the group after one stop.
17. Manual with `prefers-reduced-motion: reduce`: no transitions run on mood change, header glass, hover; motes are static.
18. Manual with JS disabled: the default look shows; picker is visible; carousel scrolls natively; the header Play button is not shown; the hero CTA works.
19. Legal page `/privacy/` still renders its content below the new sticky header; the wishlist page still renders its footer rule (`body:has(.nook-backdrop) footer`) unchanged.
20. The footer year is the build year; copyright line present verbatim.

## 12. Open questions for the owner

1. **Shell on all pages.** Should the sticky header and the new footer also apply to the legal pages (this spec assumes yes), or only to home?
2. **Wishlist footer.** The wishlist's footer override keeps working in this spec. Should its footer be restyled to match the new one later (separate task)?
3. **Hero focal point and phone overlap.** Phone overlaps the painting's bottom edge. Does it cover the reader or dog on any of the ten paintings? Needs a visual check on each mood; the spec's default is `object-position: center 40%`.
4. **PEEK captions** are placeholders ("Your year in stacks", "Notes & stars", "Five nooks"). Kept verbatim; the owner's wording replaces them when ready.
5. **Header wordmark at top.** The spec hides the wordmark at the top of the page (the hero title is the wordmark there). Confirm, or show it always.
6. **Footer `<nav>` label.** The spec adds `aria-label="Legal and contact"` (not visible copy). Confirm the wording or drop the label.
7. **Mood picker size.** 56px windows on phones, 72px from 640px. Confirm the sizes against the app's look.
8. **Carousel dots.** The spec's progress dots are optional (JS only). Keep or drop?
9. **Hover lift on the Play button** (`-translate-y-0.5` today): keep it inside the motion guard (as specified) or drop it?

## 13. Summary for the build

- 8 tasks (T1–T8), each ≤2 files; T7 and T4 wait for the files they share.
- No copy changes; no new colours in components; no new JS for the no-JS default.
- Motion: four existing violations (body transition, button lift, mood-chip scale, picker transitions) move into the guard in T2 and T6.
