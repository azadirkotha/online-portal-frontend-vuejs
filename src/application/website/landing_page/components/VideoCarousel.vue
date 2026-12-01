<!-- VideoCarousel.vue
  One video per slide, no auto-slide: the reader moves with the arrow buttons
  (or the left / right keys, or a swipe on touch screens).
  Each slide shows the thumbnail (with a play icon), the title and the published date only.

  items: [{ id, slug, title, image, date }]   (same shape the home page normalises to)
-->
<script setup>
import { ref, computed, watch, defineProps } from 'vue'
import PlayIcon from './PlayIcon.vue'

const props = defineProps({
  items: { type: Array, default: () => [] },
  title: { type: String, default: 'ভিডিও' },
})

const index = ref(0)
const count = computed(() => props.items.length)

// keep the position valid if the list shrinks
watch(count, (n) => { if (index.value > n - 1) index.value = Math.max(0, n - 1) })

const prev = () => { if (index.value > 0) index.value-- }
const next = () => { if (index.value < count.value - 1) index.value++ }

const toBn = (n) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d])

// swipe (touch screens)
let startX = null
const onTouchStart = (e) => { startX = e.touches[0].clientX }
const onTouchEnd = (e) => {
  if (startX === null) return
  const dx = e.changedTouches[0].clientX - startX
  startX = null
  if (Math.abs(dx) > 40) (dx < 0 ? next() : prev())
}
</script>

<template>
  <section
    v-if="count"
    class="vc"
    aria-roledescription="carousel"
    :aria-label="title"
    @keydown.left.prevent="prev"
    @keydown.right.prevent="next"
  >
    <header class="vc-head">
      <h2>{{ title }}</h2>
      <div class="vc-controls">
        <span class="vc-count" aria-live="polite">{{ toBn(index + 1) }} / {{ toBn(count) }}</span>
        <button type="button" class="vc-btn" aria-label="আগের ভিডিও" :disabled="index === 0" @click="prev">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 4.5 8 12l7.5 7.5-1.8 1.8L4.4 12l9.3-9.3z" /></svg>
        </button>
        <button type="button" class="vc-btn" aria-label="পরের ভিডিও" :disabled="index === count - 1" @click="next">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 4.5 16 12l-7.5 7.5 1.8 1.8 9.3-9.3-9.3-9.3z" /></svg>
        </button>
      </div>
    </header>

    <div class="vc-viewport" @touchstart.passive="onTouchStart" @touchend.passive="onTouchEnd">
      <ul class="vc-track" :style="{ transform: 'translateX(-' + index * 100 + '%)' }">
        <li
          v-for="(v, i) in items"
          :key="v.id"
          class="vc-slide"
          role="group"
          aria-roledescription="slide"
          :aria-label="toBn(i + 1) + ' / ' + toBn(count)"
          :inert="i !== index"
        >
          <router-link :to="'/news/' + encodeURIComponent(v.slug)" class="vc-link">
            <div class="thumb">
              <img :src="v.image" alt="" :loading="i === 0 ? 'eager' : 'lazy'" />
              <PlayIcon size="lg" />
            </div>
            <h3>{{ v.title }}</h3>
          </router-link>
          <time class="vc-date">{{ v.date }}</time>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
/* rem sizes: scale with the root font-size on big monitors */
.vc { margin-bottom: 1.375rem; padding-bottom: 1.25rem; border-bottom: 1px solid #d8d8d8; }

.vc-head {
  display: flex; align-items: center; justify-content: space-between;
  border-bottom: 3px solid #f21b3f; padding-bottom: 0.375rem; margin-bottom: 0.75rem;
}
h2 { font-family: 'Noto Serif Bengali', serif; font-size: 1.125rem; margin: 0; color: #006a4e; }
.vc-controls { display: flex; align-items: center; gap: 0.375rem; }
.vc-count { font-size: 0.75rem; color: #777; margin-right: 0.25rem; }
.vc-btn {
  width: 1.75rem; height: 1.75rem; display: inline-flex; align-items: center; justify-content: center;
  border: 0; border-radius: 50%; background: #006a4e; color: #fff; cursor: pointer; padding: 0;
  transition: background 0.2s;
}
.vc-btn svg { width: 1rem; height: 1rem; fill: currentColor; }
.vc-btn:hover:not(:disabled) { background: #f21b3f; }
.vc-btn:disabled { background: #ccc; cursor: default; }
.vc-btn:focus-visible { outline: 2px solid #f21b3f; outline-offset: 2px; }

.vc-viewport { overflow: hidden; }
.vc-track { display: flex; list-style: none; margin: 0; padding: 0; transition: transform 0.35s ease; }
.vc-slide { flex: 0 0 100%; min-width: 0; }
.vc-link { display: block; color: inherit; text-decoration: none; }

.thumb { position: relative; display: block; background: #111; }
.thumb img { width: 100%; aspect-ratio: 16 / 9; object-fit: cover; display: block; }

h3 {
  font-size: 0.9375rem; line-height: 1.5; font-weight: 700; margin: 0.5rem 0 0.25rem; color: #222;
  display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;
}
.vc-link:hover h3 { color: #f21b3f; }
.vc-date { font-size: 0.71875rem; color: #888; display: block; }

@media (prefers-reduced-motion: reduce) { .vc-track, .vc-btn { transition: none; } }
</style>