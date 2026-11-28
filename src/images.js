/** URL for a file in public/. Root-relative: the site is served from the custom domain root. */
export const asset = (path) => `/${path}`

/** Screenshot widths that exist in public/screens/ (see scripts/screens.py). */
export const SCREEN_WIDTHS = [360, 720]

/** srcset for screens/<mood>-<light|dark>-<screen>-<w>.webp */
export function screenSet(mood, scheme, screen) {
  const name = (w) => asset(`screens/${mood}-${scheme}-${screen}-${w}.webp`)
  return {
    src: name(SCREEN_WIDTHS[SCREEN_WIDTHS.length - 1]),
    srcSet: SCREEN_WIDTHS.map((w) => `${name(w)} ${w}w`).join(', '),
  }
}
