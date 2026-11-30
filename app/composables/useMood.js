import { computed, watch } from 'vue'
import { useState } from '#imports'
import { DEFAULT_MODE, DEFAULT_MOOD, MOODS } from '~/utils/moods'

/**
 * Which mood the page wears, and light/dark: 'system' | 'light' | 'dark',
 * like the app's ThemeMode.
 *
 * The prerendered HTML is always the default (DEFAULT_MOOD in DEFAULT_MODE),
 * and the saved choice is applied only after mount (initMood, called from the
 * layout's onMounted), so the first client render matches the HTML. The choice
 * lives on <html data-mood data-mode>, which the CSS from moods.js reads.
 *
 * The state is in useState, so every component shares one copy, and the
 * server render and the client start from the same default.
 *
 * Only a choice made in the picker is saved. (v1 of the key also saved the
 * untouched default, so it is not read: it would hide the new default.)
 */
const KEY = 'booknook.theme.v2'
const MODES = ['system', 'light', 'dark']

function load() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || 'null')
    if (v && MOODS.some((m) => m.id === v.mood) && MODES.includes(v.mode)) return v
  } catch { /* private window, blocked storage: just use the default */ }
  return null
}

/**
 * The shared state, including the internals initMood needs.
 * Components use useMood(); call this in the layout's setup and pass it to initMood.
 */
export function useMoodState() {
  const mood = useState('bn-mood', () => DEFAULT_MOOD)
  const mode = useState('bn-mode', () => DEFAULT_MODE)
  const systemDark = useState('bn-system-dark', () => null) // null until mounted
  const chosen = useState('bn-chosen', () => false) // set once the visitor picks a look

  // The scheme actually showing. null before mount in system mode: the CSS decides.
  const dark = computed(() => (mode.value === 'system' ? systemDark.value : mode.value === 'dark'))

  // A pick in the picker is the visitor's own, so it is saved (see initMood).
  const setMood = (m) => { chosen.value = true; mood.value = m }
  const setMode = (m) => { chosen.value = true; mode.value = m }
  // A look to show without saving it as the visitor's own (a shared wishlist wears its owner's).
  const wear = (m, d) => { chosen.value = false; mood.value = m; mode.value = d }

  return { mood, mode, systemDark, chosen, dark, setMood, setMode, wear }
}

export function useMood() {
  const { mood, mode, dark, setMood, setMode, wear } = useMoodState()
  return { mood, mode, dark, setMood, setMode, wear }
}

/**
 * Client only, once, from the layout's onMounted. Applies the saved choice,
 * then ?mood=&mode=, follows the system scheme, and keeps <html> and storage
 * in step with the state. Returns a cleanup for onBeforeUnmount.
 *
 * Pass the useMoodState() result taken in the layout's setup: onMounted has no
 * Nuxt context of its own to call useState from.
 */
export function initMood(state) {
  const { mood, mode, chosen, systemDark } = state

  const saved = load()
  if (saved) { mood.value = saved.mood; mode.value = saved.mode }
  // ?mood=forest&mode=dark links to one look (and lets a headless browser check each).
  const q = new URLSearchParams(window.location.search)
  if (MOODS.some((m) => m.id === q.get('mood'))) mood.value = q.get('mood')
  if (MODES.includes(q.get('mode'))) mode.value = q.get('mode')

  const mq = window.matchMedia('(prefers-color-scheme: dark)')
  systemDark.value = mq.matches
  const onScheme = (e) => { systemDark.value = e.matches }
  mq.addEventListener('change', onScheme)

  // Immediate, so <html> gets the look at once; the save happens only after a pick.
  const stop = watch([mood, mode], ([m, d]) => {
    const root = document.documentElement
    root.dataset.mood = m
    root.dataset.mode = d
    if (!chosen.value) return
    try { localStorage.setItem(KEY, JSON.stringify({ mood: m, mode: d })) } catch { /* ignore */ }
  }, { immediate: true })

  return () => {
    mq.removeEventListener('change', onScheme)
    stop()
  }
}
