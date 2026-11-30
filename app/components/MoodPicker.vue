<script setup>
import { computed } from 'vue'
import { MOODS } from '~/utils/moods'
import { useMood } from '~/composables/useMood'
import { asset } from '~/utils/images'

/** Five little round windows, one per mood, plus the app's System/Light/Dark choice. */
const { mood, mode, setMood, setMode } = useMood()
const current = computed(() => MOODS.find((m) => m.id === mood.value))
const modes = [
  { id: 'system', label: 'System' },
  { id: 'light', label: 'Day' },
  { id: 'dark', label: 'Night' },
]
</script>

<template>
  <div>
    <div role="radiogroup" aria-label="Theme" class="flex flex-wrap justify-center gap-3 sm:gap-5">
      <button
        v-for="m in MOODS"
        :key="m.id"
        type="button"
        role="radio"
        :aria-checked="m.id === mood"
        :class="['mood-chip group', { 'is-on': m.id === mood }]"
        @click="setMood(m.id)"
      >
        <span class="mood-window" aria-hidden="true">
          <img :src="asset(`rooms/${m.id}-light.webp`)" alt="" loading="lazy" class="mood-art" />
          <img
            :src="asset(`rooms/${m.id}-dark.webp`)"
            alt=""
            loading="lazy"
            class="mood-art"
            style="clip-path: polygon(100% 0, 100% 100%, 0 100%)"
          />
        </span>
        <span class="text-sm font-bold">{{ m.label }}</span>
      </button>
    </div>
    <p class="mt-5 min-h-[1.5em] text-center text-ink-soft" aria-live="polite">{{ current.tagline }}</p>
    <div
      role="radiogroup"
      aria-label="Light or dark"
      class="mx-auto mt-4 flex w-max gap-1 rounded-full bg-surface p-1 shadow-soft"
    >
      <button
        v-for="c in modes"
        :key="c.id"
        type="button"
        role="radio"
        :aria-checked="mode === c.id"
        :class="[
          'rounded-full px-4 py-1.5 text-sm font-bold transition',
          mode === c.id ? 'bg-primary text-on-primary' : 'text-ink-soft hover:text-ink',
        ]"
        @click="setMode(c.id)"
      >
        {{ c.label }}
      </button>
    </div>
  </div>
</template>
