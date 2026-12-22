<!-- SideStory.vue -->
<script setup>
import { defineProps } from 'vue'
import PlayIcon from './PlayIcon.vue'
// import ViewCount from './ViewCount.vue'
defineProps({ story: { type: Object, required: true } });
</script>

<template>
  <article class="side">
    <div class="top">
      <router-link class="thumb" :to="'/news/' + encodeURIComponent(story.slug)" tabindex="-1" aria-hidden="true">
        <img :src="story.image" alt="" />
        <PlayIcon v-if="story.isVideo" size="sm" />
      </router-link>
      <div>
        <router-link :to="'/news/' + encodeURIComponent(story.slug)"><h3>{{ story.title }}</h3></router-link>
        <div class="meta">
          <time>{{ story.date }}</time>
          <!-- <ViewCount :count="story.views" /> -->
        </div>
      </div>
    </div>
    <p class="details">{{ story.summary }}</p>
  </article>
</template>

<style scoped>
/* rem sizes: scale with the root font-size on big monitors */
.side { padding: 0.75rem 0; border-bottom: 1px solid #d8d8d8; }
.side:first-child { padding-top: 0; }
.side:last-child { border-bottom: 0; }
.top { display: grid; grid-template-columns: 40% 1fr; gap: 0.625rem; }
.thumb { position: relative; display: block; }
.thumb img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; display: block; }
a { color: inherit; text-decoration: none; }
h3 { font-size: 0.875rem; line-height: 1.45; font-weight: 700; margin: 0 0 0.25rem; cursor: pointer; }
h3:hover { color: #f21b3f; }
.meta { display: flex; align-items: center; flex-wrap: wrap; gap: 0.125rem 0.625rem; font-size: 0.71875rem; color: #888; }
.details {
  font-size: 0.78125rem; line-height: 1.6; color: #555; margin: 0.5rem 0 0;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
</style>