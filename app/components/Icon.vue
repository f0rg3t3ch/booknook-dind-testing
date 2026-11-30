<script setup>
import { asset } from '~/utils/images'

/** The app's launcher icon. */
defineProps({
  className: { type: String, default: '' },
})

const src = asset('icon.png')
</script>

<template>
  <img :src="src" width="128" height="128" alt="" :class="className" />
</template>
