/**
 * The app's five moods, each with a day (light) and night (dark) palette.
 *
 * Source of truth: booknook/app/src/main/java/dev/forgetech/booknook/ui/theme/Mood.kt
 * (`paletteFor`) for the colours; light pages and accents are the app's toned values. If the app's
 * palette changes, change it here too. See CLAUDE.md → Theme.
 *
 * `id` is the app's enum name in lower case; screenshots are named after it.
 */

export type MoodId = 'dusk' | 'rainy_cafe' | 'forest' | 'midnight' | 'seaside'

/** 'system' | 'light' | 'dark'. A first visit lands on Forest Cabin at night. */
export type Mode = 'system' | 'light' | 'dark'

export interface Palette {
  primary: string
  onPrimary: string
  primaryContainer: string
  onPrimaryContainer: string
  secondary: string
  tertiary: string
  background: string
  surface: string
  ink: string
  inkSoft: string
  outline: string
  wood: string
  woodEdge: string
  glow: string
}

export interface Mood {
  id: MoodId
  label: string
  tagline: string
  light: Palette
  dark: Palette
}

export const MOODS: Mood[] = [
  {
    id: 'dusk',
    label: 'Lo-fi Dusk',
    tagline: 'A window seat on the train, headphones in bed',
    light: {
      primary: '#924756', onPrimary: '#FFFFFF', primaryContainer: '#FFD9DF', onPrimaryContainer: '#3F0A1A',
      secondary: '#7A5C9E', tertiary: '#E09A3E',
      background: '#EBDDD0', surface: '#EFE2D8', ink: '#3A2A35', inkSoft: '#5E4A52', outline: '#9C8790',
      wood: '#A0705E', woodEdge: '#6E4A3E', glow: '#FFD27A',
    },
    dark: {
      primary: '#F6A58A', onPrimary: '#3B1F2B', primaryContainer: '#6B4A7A', onPrimaryContainer: '#FFE3D6',
      secondary: '#C9A7E8', tertiary: '#FFD38A',
      background: '#2B2340', surface: '#352B4F', ink: '#F3E6F0', inkSoft: '#CDBFDB', outline: '#8C7DA6',
      wood: '#8A5A4A', woodEdge: '#5E3B33', glow: '#FFC27A',
    },
  },
  {
    id: 'rainy_cafe',
    label: 'Rainy Café',
    tagline: 'Rain on the glass, soup on the stove, bubbles at night',
    light: {
      primary: '#376367', onPrimary: '#FFFFFF', primaryContainer: '#C6E1DF', onPrimaryContainer: '#0F2E31',
      secondary: '#8A5A3B', tertiary: '#C9875A',
      background: '#E1DDD2', surface: '#E8E0D5', ink: '#2C2A27', inkSoft: '#555A55', outline: '#8D928C',
      wood: '#8B6247', woodEdge: '#5C3F2C', glow: '#FFE2B0',
    },
    dark: {
      primary: '#8FCFCB', onPrimary: '#003734', primaryContainer: '#2C4F52', onPrimaryContainer: '#C6EEEA',
      secondary: '#E0B48F', tertiary: '#F0B27A',
      background: '#1A2326', surface: '#212C30', ink: '#E3E6E1', inkSoft: '#B7C2C0', outline: '#6E7B7B',
      wood: '#6E4C36', woodEdge: '#3B281C', glow: '#FFC27A',
    },
  },
  {
    id: 'forest',
    label: 'Forest Cabin',
    tagline: 'Orchard hammocks and glowing mushrooms',
    light: {
      primary: '#456446', onPrimary: '#FFFFFF', primaryContainer: '#D2E5C7', onPrimaryContainer: '#142812',
      secondary: '#8B6B43', tertiary: '#D9A441',
      background: '#E5DDCB', surface: '#EBE3D4', ink: '#262B22', inkSoft: '#50574A', outline: '#8A9180',
      wood: '#9A6B43', woodEdge: '#6A4529', glow: '#FFF3C4',
    },
    dark: {
      primary: '#A6CFA0', onPrimary: '#11361A', primaryContainer: '#2F4D30', onPrimaryContainer: '#C9EDC0',
      secondary: '#D9B98C', tertiary: '#EFCB6B',
      background: '#151B15', surface: '#1C241C', ink: '#E1E6D9', inkSoft: '#B9C3B0', outline: '#6F7A68',
      wood: '#6B4A30', woodEdge: '#452F1E', glow: '#FFD27A',
    },
  },
  {
    id: 'midnight',
    label: 'Midnight Library',
    tagline: 'Records on the rug, an armchair by the fire',
    light: {
      primary: '#4C58A1', onPrimary: '#FFFFFF', primaryContainer: '#DEE1FF', onPrimaryContainer: '#0E1A5C',
      secondary: '#9A7A2E', tertiary: '#8B6CC0',
      background: '#E5DDDE', surface: '#EBE4E2', ink: '#23243A', inkSoft: '#4D4C63', outline: '#8A8AA0',
      wood: '#9C8466', woodEdge: '#6E5C48', glow: '#FFD9A8',
    },
    dark: {
      primary: '#9DB4FF', onPrimary: '#13204A', primaryContainer: '#2A3A6E', onPrimaryContainer: '#DCE4FF',
      secondary: '#E5C07B', tertiary: '#B79CE0',
      background: '#10162B', surface: '#172040', ink: '#D9DEF0', inkSoft: '#A9B1CC', outline: '#5D678A',
      wood: '#4A4363', woodEdge: '#262238', glow: '#E5C07B',
    },
  },
  {
    id: 'seaside',
    label: 'Croatian Coast',
    tagline: 'Stone towns, red roofs, the Adriatic',
    light: {
      primary: '#1A6884', onPrimary: '#FFFFFF', primaryContainer: '#C9EAF4', onPrimaryContainer: '#00303F',
      secondary: '#C4562E', tertiary: '#E1A93B',
      background: '#EBE2D6', surface: '#EFE6DC', ink: '#1D2A33', inkSoft: '#57606A', outline: '#9AA0A3',
      wood: '#D8CBB0', woodEdge: '#B3A386', glow: '#FFE6A8',
    },
    dark: {
      primary: '#7FCBE6', onPrimary: '#003545', primaryContainer: '#1F4C5E', onPrimaryContainer: '#C9EEFA',
      secondary: '#F0A07C', tertiary: '#EBC067',
      background: '#121B24', surface: '#18242F', ink: '#E0E6EA', inkSoft: '#B2BEC6', outline: '#66737C',
      wood: '#8E8270', woodEdge: '#5E5547', glow: '#FFC56E',
    },
  },
]

// `as` keeps the declared union, so the branches below that test the other values still type-check.
export const DEFAULT_MOOD = 'forest' as MoodId
/** 'system' | 'light' | 'dark'. A first visit lands on Forest Cabin at night. */
export const DEFAULT_MODE = 'dark' as Mode
export const moodById = (id: string): Mood =>
  MOODS.find((m) => m.id === id) ?? MOODS.find((m) => m.id === DEFAULT_MOOD)!

const kebab = (k: string): string => k.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)
const vars = (p: Palette): string =>
  Object.entries(p).map(([k, v]) => `--${kebab(k)}:${v}`).join(';')

// Which <html data-mode> states are dark: always, or only when the system is dark.
// No data-mode at all (the prerendered HTML, or no JS) means DEFAULT_MODE.
const DARK: string[] = ['[data-mode="dark"]', ...(DEFAULT_MODE === 'dark' ? [':not([data-mode])'] : [])]
const DARK_IF_SYSTEM: string[] = ['[data-mode="system"]', ...(DEFAULT_MODE === 'system' ? [':not([data-mode])'] : [])]
const each = (sels: string[], states: string[]): string =>
  sels.flatMap((s) => states.map((st) => s + st)).join(',')

/**
 * The CSS that maps <html data-mood data-mode> to custom properties.
 *
 * With no attributes (prerendered HTML, no JS) the page is DEFAULT_MOOD in
 * DEFAULT_MODE. data-mode="system" follows the system light/dark, like the
 * app's "System" theme mode; "light" / "dark" force one, as its toggle does.
 */
export function moodCss(): string {
  const out: string[] = []
  for (const m of MOODS) {
    const sel = m.id === DEFAULT_MOOD ? [':root:not([data-mood])', `:root[data-mood="${m.id}"]`] : [`:root[data-mood="${m.id}"]`]
    out.push(`${sel.join(',')}{${vars(m.light)};color-scheme:light}`)
    out.push(`${each(sel, DARK)}{${vars(m.dark)};color-scheme:dark}`)
    out.push(`@media (prefers-color-scheme: dark){${each(sel, DARK_IF_SYSTEM)}{${vars(m.dark)};color-scheme:dark}}`)
  }
  return out.join('\n')
}
