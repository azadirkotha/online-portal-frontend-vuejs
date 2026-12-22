<!-- CenterStoryCard.vue -->
<script setup>
import { defineProps } from 'vue'
import PlayIcon from './PlayIcon.vue'
// import ViewCount from './ViewCount.vue'
defineProps({ story: { type: Object, required: true } });
</script>

<template>
  <article class="card">
    <router-link class="thumb" :to="'/news/' + encodeURIComponent(story.slug)" tabindex="-1" aria-hidden="true">
      <img :src="story.image" alt="" />
      <PlayIcon v-if="story.isVideo" size="md" />
    </router-link>
    <router-link :to="'/news/' + encodeURIComponent(story.slug)"><h3>{{ story.title }}</h3></router-link>
    <div class="meta">
      <time>{{ story.date }}</time>
      <!-- <ViewCount :count="story.views" /> -->
    </div>
    <p class="details">{{ story.summary }}</p>
  </article>
</template>

<style scoped>
/* rem sizes: scale with the root font-size on big monitors */
.thumb { position: relative; display: block; }
.thumb img { width: 100%; display: block; aspect-ratio: 3 / 2; object-fit: cover; }
a { color: inherit; text-decoration: none; }
h3 { font-size: 0.9375rem; line-height: 1.45; font-weight: 700; margin: 0.5rem 0 0.25rem; color: #222; cursor: pointer; }
h3:hover { color: #f21b3f; }
.meta { display: flex; align-items: center; flex-wrap: wrap; gap: 0.25rem 0.625rem; font-size: 0.71875rem; color: #888; margin-bottom: 0.375rem; }
.details {
  font-size: 0.8125rem; line-height: 1.6; color: #555; margin: 0;
  display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden;
}
@media (max-width: 800px) {
  h3 { font-size: 0.8125rem; margin-top: 0.375rem; }
  .meta { font-size: 0.6875rem; margin-bottom: 0.25rem; }
  .details { font-size: 0.71875rem; line-height: 1.5; -webkit-line-clamp: 3; }
}
</style>