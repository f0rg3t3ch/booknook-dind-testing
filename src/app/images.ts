/**
 * URLs for files in public/. scripts/fix-base.mjs sets each page's <base href> to
 * the site root, so paths resolve from the root on every page, including
 * /privacy/ and /wishlist/. depth therefore stays 0; no page needs '../' in front.
 * Never write a root-relative '/screens/…' path.
 */
export const prefix = (depth: number = 0): string => (depth === 0 ? './' : '../'.repeat(depth))
export const asset = (path: string, depth: number = 0): string => `${prefix(depth)}${path}`

/** Screenshot widths that exist in public/screens/ (see scripts/screens.py). */
export const SCREEN_WIDTHS: number[] = [360, 720]

/** srcset for screens/<mood>-<light|dark>-<screen>-<w>.webp */
export function screenSet(
  mood: string,
  scheme: 'light' | 'dark',
  screen: string,
  depth = 0,
): { src: string; srcSet: string } {
  const name = (w: number) => asset(`screens/${mood}-${scheme}-${screen}-${w}.webp`, depth)
  return {
    src: name(SCREEN_WIDTHS[SCREEN_WIDTHS.length - 1]),
    srcSet: SCREEN_WIDTHS.map((w) => `${name(w)} ${w}w`).join(', '),
  }
}
