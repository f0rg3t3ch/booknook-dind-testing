<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import SiteLayout from '~/components/SiteLayout.vue'
import Icon from '~/components/Icon.vue'
import { useSeo } from '~/composables/useSeo'
import { useMood } from '~/composables/useMood'
import { asset } from '~/utils/images'
import { fetchWishlist, coverSources, look } from '~/utils/wishlist'

// Personal lists stay out of search engines (noindex is part of useSeo).
useSeo({
  title: 'A BookNook wishlist',
  description: 'Books someone would love to read.',
  path: 'wishlist/',
  noindex: true,
})

const { mood, dark, wear } = useMood()

// The token is the URL fragment, so it is only known in the browser: the prerendered page is "loading".
const status = ref('loading') // 'loading' | 'ready' | 'gone' | 'error'
const list = ref(null)

// How many cover addresses each book has already failed, so the next one is tried.
const coverStep = reactive({})
const coverSrc = (b) => coverSources(b)[coverStep[b.id] ?? 0]

async function load() {
  status.value = 'loading'
  for (const k of Object.keys(coverStep)) delete coverStep[k]
  try {
    const data = await fetchWishlist(window.location.hash.slice(1))
    if (!data) {
      status.value = 'gone'
      return
    }
    wear(...look(data))
    list.value = data
    status.value = 'ready'
  } catch {
    status.value = 'error'
  }
}

onMounted(() => {
  load()
  window.addEventListener('hashchange', load)
})
onBeforeUnmount(() => window.removeEventListener('hashchange', load))

const heading = computed(() => (list.value?.name ? `${list.value.name}’s wishlist` : 'A wishlist'))
const count = computed(() => {
  const n = list.value?.books.length ?? 0
  if (n === 0) return 'Nothing on it just yet.'
  return `${n} ${n === 1 ? 'book' : 'books'} waiting for a spot on the shelf`
})

// dark is null until mount in system mode: wait, so only one picture is fetched.
const art = computed(() => (dark.value === null ? null : asset(`rooms/${mood.value}-${dark.value ? 'dark' : 'light'}.webp`)))
</script>

<template>
  <SiteLayout :header="false">
    <a href="/" class="nook-home">
      <Icon class-name="h-8 w-8" />
      BookNook
    </a>
    <main>
      <template v-if="status === 'ready'">
        <div v-if="art" class="nook-backdrop" aria-hidden="true" :style="{ backgroundImage: `url(${art})` }" />
        <div class="nook-hero">
          <img v-if="art" :src="art" alt="" width="1344" height="768" />
        </div>
        <h1 class="wish-sign">{{ heading }}</h1>
        <p class="wish-tag mt-3">{{ count }}</p>
        <ul v-if="list.books.length > 0" class="wish-case">
          <li v-for="b in list.books" :key="b.id">
            <span class="wish-cover">
              <span class="wish-drawn" aria-hidden="true">{{ b.title }}</span>
              <img
                v-if="coverSrc(b)"
                :key="coverSrc(b)"
                :src="coverSrc(b)"
                alt=""
                loading="lazy"
                referrerpolicy="no-referrer"
                @error="coverStep[b.id] = (coverStep[b.id] ?? 0) + 1"
              />
            </span>
            <span class="wish-plank" aria-hidden="true" />
            <span class="wish-label">
              <span class="block break-words font-display leading-tight text-ink">{{ b.title }}</span>
              <span class="mt-1 block text-sm text-ink-soft">{{ (b.authors ?? []).join(', ') }}</span>
            </span>
          </li>
        </ul>
      </template>

      <div v-else class="mx-auto mt-28 max-w-md rounded-xl bg-surface px-6 py-10 text-center shadow-soft" role="status">
        <template v-if="status === 'gone'">
          <h1 class="font-display text-3xl text-ink">This wishlist isn’t shared</h1>
          <div class="mt-3 text-ink-soft">The link may have been switched off, or part of it is missing. Ask for a fresh one.</div>
        </template>
        <template v-else-if="status === 'error'">
          <h1 class="font-display text-3xl text-ink">Couldn’t open the nook</h1>
          <div class="mt-3 text-ink-soft">
            <p>Check your connection and try again.</p>
            <button type="button" class="btn-primary mt-5 !pr-5" @click="load">Try again</button>
          </div>
        </template>
        <template v-else>
          <h1 class="font-display text-3xl text-ink">Opening the nook…</h1>
          <div class="mt-3 text-ink-soft">One moment.</div>
        </template>
      </div>
    </main>
  </SiteLayout>
</template>
