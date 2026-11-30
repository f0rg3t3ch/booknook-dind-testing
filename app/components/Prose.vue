<script setup>
import SiteLayout from '~/components/SiteLayout.vue'

/** A legal page: one card of readable prose. Ported from src/components/Prose.jsx. */
defineProps({
  title: { type: String, required: true },
})
</script>

<template>
  <SiteLayout>
    <main class="mx-auto max-w-2xl px-4 pt-10 sm:px-6">
      <article class="prose-card">
        <h1 class="font-display text-4xl font-semibold text-ink">{{ title }}</h1>
        <slot />
      </article>
    </main>
  </SiteLayout>
</template>
