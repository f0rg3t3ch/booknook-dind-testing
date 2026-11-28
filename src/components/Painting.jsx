'use client'

import { useMood } from '../mood'
import { moodById } from '../moods'
import { asset } from '../images'

// Fixed spots (left %, top %), because the page is prerendered. They stay clear of the title.
const MOTES = [[8, 62], [17, 82], [24, 48], [33, 70], [44, 18], [52, 56], [61, 34], [68, 76], [74, 24], [83, 58], [90, 40], [95, 80]]

/** The mood's painted nook, by day or by night, with a few drifting motes: the app's home header. */
export default function Painting() {
  const { mood, dark } = useMood()
  const { label, tagline } = moodById(mood)
  // dark is null only before mount in system mode; the default look is the night one.
  return (
    <>
      <img src={asset(`rooms/${mood}-${dark === false ? 'light' : 'dark'}.webp`)} width="1344" height="768"
        alt={`${label}: ${tagline}`} className="absolute inset-0 h-full w-full object-cover" />
      <span aria-hidden="true">
        {MOTES.map(([x, y], i) => (
          <span key={i} className="mote anim-firefly" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${-i * 0.9}s` }} />
        ))}
      </span>
    </>
  )
}
