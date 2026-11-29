<script setup>
import { defineProps } from 'vue'
import { useAdSlot } from "@/composables/useAds";

const props = defineProps({
  // 1) from the backend:   <AdBox page="home" name="home_box_1" />
  page: { type: String, default: "" },
  name: { type: String, default: "" },
  // 2) as before:          <AdBox :ad="{ href, image, headline, text, cta, bg, color, accent, accentText }" />
  ad: { type: Object, default: null },
});

const { current } = useAdSlot(props);
</script>

<template>
  <aside v-if="current" class="ad" aria-label="বিজ্ঞাপন">
    <span class="ad-label">বিজ্ঞাপন</span>
    <!-- no link = plain box (no empty "#" link); newTab comes from the backend, default as before: new tab -->
    <component
      :is="current.href ? 'a' : 'div'"
      :href="current.href || undefined"
      class="ad-box"
      :target="current.href ? (current.newTab === false ? '_self' : '_blank') : undefined"
      :rel="current.href ? 'sponsored noopener' : undefined"
    >
      <img v-if="current.image" :src="current.image" :alt="current.headline || 'বিজ্ঞাপন'" />
      <div v-else class="creative" :style="{ background: current.bg, color: current.color }">
        <h4>{{ current.headline }}</h4>
        <p>{{ current.text }}</p>
        <span class="cta" :style="{ background: current.accent, color: current.accentText }">{{ current.cta }}</span>
      </div>
    </component>
  </aside>
  <!-- nothing booked for this place: show whatever you put inside <AdBox>…</AdBox>, or nothing -->
  <slot v-else />
</template>

<style scoped>
.ad { width: 100%; }
.ad-label { display: block; font-size: 11px; color: #888; text-align: center; margin-bottom: 4px; }
.ad-box {
  display: block; aspect-ratio: 1 / 1; border: 1px solid #cfcfcf; overflow: hidden;
  text-decoration: none; background: #fff;
}
.ad-box:focus-visible { outline: 2px solid #f21b3f; outline-offset: 2px; }
.ad-box img { width: 100%; height: 100%; object-fit: cover; display: block; }
.creative {
  height: 100%; padding: 8%; display: flex; flex-direction: column;
  justify-content: center; align-items: flex-start; gap: 10px;
}
h4 { font-family: 'Noto Serif Bengali', serif; font-size: 22px; line-height: 1.35; margin: 0; }
p { font-size: 13.5px; line-height: 1.6; margin: 0; opacity: 0.92; }
.cta { font-size: 13px; font-weight: 700; padding: 7px 16px; margin-top: 4px; }
</style>
