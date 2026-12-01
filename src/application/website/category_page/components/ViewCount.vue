<!-- ViewCount.vue
  Eye icon + view count in Bengali digits. Colour and font-size come from the parent.
  Usage: <ViewCount :count="story.views" />
-->
<script setup>
import { computed, defineProps } from 'vue'

const props = defineProps({ count: { type: Number, default: 0 } })

const text = computed(() => Number(props.count || 0).toLocaleString('bn-BD'))
</script>

<template>
  <span class="views" :title="text + ' বার পঠিত'">
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 5C6.5 5 2.1 8.6 1 12c1.1 3.4 5.5 7 11 7s9.9-3.6 11-7c-1.1-3.4-5.5-7-11-7zm0 11.5A4.5 4.5 0 1 1 12 7.5a4.5 4.5 0 0 1 0 9zm0-7a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z" />
    </svg>
    <span>{{ text }}</span>
  </span>
</template>

<style scoped>
.views { display: inline-flex; align-items: center; gap: 0.25rem; white-space: nowrap; }
svg { width: 1.1em; height: 1.1em; fill: currentColor; opacity: 0.8; }
</style>