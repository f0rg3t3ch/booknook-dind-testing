/** The shared wishlist's data: one call to the app's `shared_wishlist` database function. */
import { site } from './site-info'
import { MOODS, type MoodId, type Mode } from './moods'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** The list, or null when the link is wrong or switched off. Throws when the server can't be reached. */
export async function fetchWishlist(token: string): Promise<unknown | null> {
  if (!UUID.test(token)) return null
  const res = await fetch(`${site.supabaseUrl}/rest/v1/rpc/shared_wishlist`, {
    method: 'POST',
    headers: { apikey: site.supabaseKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({ share_token: token }),
    referrerPolicy: 'no-referrer',
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

/** [mood, mode] to wear. The app's enum names; unset or unknown means the app's defaults (Mood.kt). */
export function look({ mood, mode }: { mood?: string | null; mode?: string | null }): [MoodId, Mode] {
  const id = mood?.toLowerCase()
  const m = mode?.toLowerCase()
  return [
    (MOODS.some((x) => x.id === id) ? id : 'dusk') as MoodId,
    (['light', 'dark'].includes(m ?? '') ? m : 'system') as Mode,
  ]
}

/**
 * Cover addresses to try in order. A sharer writes these rows, so only Open Library is ever
 * loaded: any other address could track visitors.
 */
export function coverSources({ cover_url: url, isbn13 }: { cover_url?: string | null; isbn13?: string | null }): string[] {
  return [
    url?.startsWith('https://covers.openlibrary.org/') && url,
    /^\d{13}$/.test(isbn13 ?? '') && `https://covers.openlibrary.org/b/isbn/${isbn13}-L.jpg?default=false`,
  ].filter((s): s is string => Boolean(s))
}
