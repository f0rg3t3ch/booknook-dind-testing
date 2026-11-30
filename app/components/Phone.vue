<script setup>
import { computed } from 'vue'
import { useMood } from '~/composables/useMood'
import { screenSet } from '~/utils/images'

/**
 * A screenshot in a soft phone frame. Shows the screen in the page's current
 * mood and light/dark. In 'system' mode before JS runs, a <picture> source
 * picks the dark shot from prefers-color-scheme, so the prerendered page is
 * right too. `mood` overrides the page's mood (the "peek inside" strip).
 */
const props = defineProps({
  screen: { type: String, required: true },
  mood: { type: String, default: null },
  alt: { type: String, default: undefined },
  sizes: { type: String, default: '(min-width: 1024px) 300px, 70vw' },
  className: { type: String, default: '' },
  eager: { type: Boolean, default: false },
})

const { mood: pageMood, mode, dark } = useMood()
const mood = computed(() => props.mood ?? pageMood.value)
const light = computed(() => screenSet(mood.value, 'light', props.screen))
const night = computed(() => screenSet(mood.value, 'dark', props.screen))
const forced = computed(() => (mode.value !== 'system' || dark.value !== null ? (dark.value ? night.value : light.value) : null))
const img = computed(() => forced.value ?? light.value)
</script>

<template>
  <div :class="['phone', className]">
    <picture>
      <source v-if="!forced" media="(prefers-color-scheme: dark)" :srcset="night.srcSet" :sizes="sizes" />
      <img :src="img.src" :srcset="img.srcSet" :sizes="sizes" :alt="alt" width="1080" height="2400"
        :loading="eager ? 'eager' : 'lazy'" decoding="async" class="block h-auto w-full" />
    </picture>
  </div>
</template>
