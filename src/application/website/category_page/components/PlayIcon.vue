<!-- PlayIcon.vue
  Round play button centered on a video thumbnail.
  The parent must be `position: relative` (every thumbnail wrapper below is).
  Usage: <PlayIcon v-if="story.isVideo" size="md" />   (size: sm | md | lg)
-->
<script setup>
import { defineProps } from 'vue'
defineProps({ size: { type: String, default: 'md' } })
</script>

<template>
  <span class="play" :class="size" role="img" aria-label="ভিডিও">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
  </span>
</template>

<style scoped>
.play {
  position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
  display: flex; align-items: center; justify-content: center;
  border-radius: 50%; background: rgba(0, 0, 0, 0.55);
  border: 2px solid rgba(255, 255, 255, 0.9); color: #fff;
  pointer-events: none; /* clicks go to the link underneath */
  transition: background 0.2s, transform 0.2s;
}
.sm { width: 2rem; height: 2rem; border-width: 1.5px; }
.md { width: 3rem; height: 3rem; }
.lg { width: 4rem; height: 4rem; }
svg { width: 55%; height: 55%; fill: currentColor; margin-left: 8%; }

/* the thumbnail link is hovered: highlight the icon */
:global(a:hover > .play),
:global(.thumb:hover .play) { background: rgba(242, 27, 63, 0.9); transform: translate(-50%, -50%) scale(1.08); }
@media (prefers-reduced-motion: reduce) { .play { transition: none; } }
</style>