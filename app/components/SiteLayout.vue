<script setup>
import { onBeforeUnmount, onMounted } from 'vue'
import { useHead } from '#imports'
import { initMood, useMoodState } from '~/composables/useMood'
import { moodCss } from '~/utils/moods'
import { site } from '~/utils/siteInfo'
import Icon from '~/components/Icon.vue'

/**
 * Every page: the mood CSS, a small header, the footer. Pages wrap their
 * content in it themselves; the default slot is that content.
 * Ported from src/components/Layout.jsx.
 */
defineProps({
  header: { type: Boolean, default: true },
})

// The mood CSS is in the prerendered HTML, so the default look needs no JS.
useHead({ style: [{ key: 'mood-css', innerHTML: moodCss() }] })

// Only the saved choice and ?mood=/&mode= are applied after mount.
const state = useMoodState()
let stop
onMounted(() => { stop = initMood(state) })
onBeforeUnmount(() => stop?.())

const year = new Date().getFullYear()
</script>

<template>
  <div class="min-h-screen text-ink">
    <header v-if="header" class="mx-auto flex max-w-6xl items-center px-4 pt-5 sm:px-6">
      <a href="/" class="flex items-center gap-2.5 font-display text-xl font-semibold text-ink no-underline">
        <Icon class-name="h-9 w-9 drop-shadow-sm" />
        BookNook
      </a>
    </header>
    <slot />
    <footer class="mx-auto max-w-6xl px-4 pb-10 pt-16 text-sm text-ink-soft sm:px-6">
      <nav class="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
        <a href="/privacy/">Privacy</a>
        <a href="/terms/">Terms</a>
        <a href="/delete-account/">Delete account</a>
        <a :href="`mailto:${site.email}`">{{ site.email }}</a>
      </nav>
      <p class="mt-4 text-center opacity-80">
        © {{ year }} <a :href="site.companyUrl">{{ site.company }}</a> · Book data from <a href="https://openlibrary.org">Open Library</a>
      </p>
    </footer>
  </div>
</template>
