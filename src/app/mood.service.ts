import { DOCUMENT } from '@angular/common'
import { DestroyRef, Injectable, afterNextRender, computed, effect, inject, signal } from '@angular/core'
import { DEFAULT_MODE, DEFAULT_MOOD, MOODS, moodCss, type Mode, type MoodId } from './moods'

/**
 * Which mood the page wears, and light/dark: 'system' | 'light' | 'dark',
 * like the app's ThemeMode.
 *
 * The prerendered HTML is always the default (DEFAULT_MOOD in DEFAULT_MODE),
 * and the saved choice is applied only after the first render, so the first
 * client render matches the HTML. The choice lives on <html data-mood data-mode>,
 * which the CSS from moods.ts reads.
 *
 * Only a choice made in the picker is saved. (v1 of the key also saved the
 * untouched default, so it is not read: it would hide the new default.)
 */
const KEY = 'booknook.theme.v2'
const MOOD_CSS_ID = 'mood-css'

const moodOf = (s: unknown): MoodId | null => MOODS.find((m) => m.id === s)?.id ?? null
const modeOf = (s: unknown): Mode | null => (s === 'system' || s === 'light' || s === 'dark' ? s : null)

/** The saved choice if it is well-formed, otherwise null. Browser only: call it after render. */
function load(): { mood: MoodId; mode: Mode } | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null')
    const mood = moodOf(v?.mood)
    const mode = modeOf(v?.mode)
    if (mood && mode) return { mood, mode }
  } catch { /* private window, blocked storage: just use the default */ }
  return null
}

@Injectable({ providedIn: 'root' })
export class MoodService {
  private readonly doc = inject(DOCUMENT)
  private readonly destroyRef = inject(DestroyRef)

  private readonly _mood = signal<MoodId>(DEFAULT_MOOD)
  private readonly _mode = signal<Mode>(DEFAULT_MODE)
  private readonly _systemDark = signal<boolean | null>(null) // null until mounted

  readonly mood = this._mood.asReadonly()
  readonly mode = this._mode.asReadonly()
  readonly systemDark = this._systemDark.asReadonly()

  // The scheme actually showing. null before mount in system mode: the CSS decides.
  readonly dark = computed(() => (this._mode() === 'system' ? this._systemDark() : this._mode() === 'dark'))

  // Set once the visitor picks a look. Plain field on purpose: it is not UI state.
  private chosen = false

  constructor() {
    // The mood CSS goes into the head at build time, so the static HTML is styled.
    if (!this.doc.getElementById(MOOD_CSS_ID)) {
      const style = this.doc.createElement('style')
      style.id = MOOD_CSS_ID
      style.textContent = moodCss()
      this.doc.head.appendChild(style)
    }

    afterNextRender(() => {
      const saved = load()
      if (saved) { this._mood.set(saved.mood); this._mode.set(saved.mode) }
      // ?mood=forest&mode=dark links to one look (and lets a headless browser check each).
      const q = new URLSearchParams(window.location.search)
      const qMood = moodOf(q.get('mood'))
      const qMode = modeOf(q.get('mode'))
      if (qMood) this._mood.set(qMood)
      if (qMode) this._mode.set(qMode)
      const mq = window.matchMedia('(prefers-color-scheme: dark)')
      this._systemDark.set(mq.matches)
      const on = (e: MediaQueryListEvent) => this._systemDark.set(e.matches)
      mq.addEventListener('change', on)
      this.destroyRef.onDestroy(() => mq.removeEventListener('change', on))
    })

    effect(() => {
      const mood = this._mood()
      const mode = this._mode()
      // Same as dataset.mood / dataset.mode, but works on the server's DOM too.
      const root = this.doc.documentElement
      root.setAttribute('data-mood', mood)
      root.setAttribute('data-mode', mode)
      if (!this.chosen) return
      try { localStorage.setItem(KEY, JSON.stringify({ mood, mode })) } catch { /* ignore */ }
    })
  }

  setMood(m: MoodId): void { this.chosen = true; this._mood.set(m) }
  setMode(m: Mode): void { this.chosen = true; this._mode.set(m) }
  // A look to show without saving it as the visitor's own (a shared wishlist wears its owner's).
  wear(m: MoodId, d: Mode): void { this.chosen = false; this._mood.set(m); this._mode.set(d) }
}
