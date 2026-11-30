<script setup>
import { computed } from 'vue'
import { useMood } from '~/composables/useMood'
import { moodById } from '~/utils/moods'
import { asset } from '~/utils/images'

// Fixed spots (left %, top %), because the page is prerendered. They stay clear of the title.
const MOTES = [[8, 62], [17, 82], [24, 48], [33, 70], [44, 18], [52, 56], [61, 34], [68, 76], [74, 24], [83, 58], [90, 40], [95, 80]]

/** The mood's painted nook, by day or by night, with a few drifting motes: the app's home header. */
const { mood, dark } = useMood()
const src = computed(() => asset(`rooms/${mood.value}-${dark.value === false ? 'light' : 'dark'}.webp`))
const alt = computed(() => {
  const { label, tagline } = moodById(mood.value)
  return `${label}: ${tagline}`
})
</script>

<template>
  <!-- dark is null only before mount in system mode; the default look is the night one. -->
  <img :src="src" width="1344" height="768"
    :alt="alt" class="absolute inset-0 h-full w-full object-cover" />
  <span aria-hidden="true">
    <span v-for="([x, y], i) in MOTES" :key="i" class="mote anim-firefly"
      :style="{ left: `${x}%`, top: `${y}%`, animationDelay: `${-i * 0.9}s` }" />
  </span>
</template>
