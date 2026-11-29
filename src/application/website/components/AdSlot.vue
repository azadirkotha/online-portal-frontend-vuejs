<script setup>
import { computed, watch, defineProps } from "vue";
import { useAds, reportImpression } from "@/composables/useAds";

/**
 * One place for an ad. Examples:
 *   <AdSlot page="home" name="home_banner_1" />
 *   <AdSlot page="article" name="article_box_2" />
 * The place names are the ones shown on the dashboard's Ads -> Placements page:
 *   home:     home_banner_1..3, home_box_1..2
 *   category: category_banner_1          tag: tag_banner_1
 *   article:  article_banner_1..2, article_box_1..3
 * Nothing is rendered while the place is empty, so it simply collapses.
 */
const props = defineProps({
  page: { type: String, required: true },
  name: { type: String, required: true },
  label: { type: Boolean, default: true }, // the small "বিজ্ঞাপন" (advertisement) caption
});

const slots = useAds(props.page);
const seed = Math.random(); // when several ads share a place, each visitor sees one of them

const ad = computed(() => {
  const list = slots.value[props.name] || [];
  return list.length ? list[Math.floor(seed * list.length)] : null;
});

let reported = null;
watch(ad, (a) => {
  if (a && a.id !== reported) {
    reported = a.id;
    reportImpression(a.id);
  }
}, { immediate: true });
</script>

<template>
  <div v-if="ad" class="ad-slot" :class="`ad-${ad.kind}`">
    <span v-if="label" class="ad-label">বিজ্ঞাপন</span>
    <a v-if="ad.click_url" :href="ad.click_url" :target="ad.new_tab ? '_blank' : '_self'" rel="sponsored nofollow noopener">
      <img :src="ad.image" :alt="ad.alt" loading="lazy" />
    </a>
    <img v-else :src="ad.image" :alt="ad.alt" loading="lazy" />
  </div>
</template>

<style scoped>
.ad-slot { text-align: center; margin: 16px 0; }
.ad-label { display: block; font-size: 11px; color: #888; letter-spacing: 0.5px; margin-bottom: 4px; }
.ad-slot img { display: inline-block; max-width: 100%; height: auto; }
.ad-slot a { display: inline-block; line-height: 0; }
.ad-banner img { width: 100%; max-width: 970px; }
.ad-box img { width: 100%; max-width: 300px; }
</style>
