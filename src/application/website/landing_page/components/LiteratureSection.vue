<!-- LiteratureSection.vue : 1 center story, 2 on the left, 2 on the right (images optional) -->
<script setup>
import { computed, defineProps } from 'vue'
import PlayIcon from './PlayIcon.vue'
// import ViewCount from './ViewCount.vue'

const props = defineProps({
  title: { type: String, required: true },
  slug: { type: String, default: '' },
  items: { type: Array, required: true },
});

// items[0] = center, [1]+[2] = left (top, bottom), [3]+[4] = right (top, bottom)
const center = computed(() => props.items[0] || null);
const left = computed(() => props.items.slice(1, 3));
const right = computed(() => props.items.slice(3, 5));
</script>

<template>
  <section class="lit">
    <header class="lit-header">
      <h2>{{ title }}</h2>
      <router-link :to="'/' + slug" class="see-more">আরও দেখুন →</router-link>
    </header>

    <div class="lit-grid">
      <!-- left: 2 stories -->
      <div class="lit-col lit-left">
        <article v-for="s in left" :key="s.id" class="lit-item">
          <router-link v-if="s.image" class="thumb" :to="'/news/' + encodeURIComponent(s.slug)" tabindex="-1" aria-hidden="true">
            <img :src="s.image" alt="" />
            <PlayIcon v-if="s.isVideo" size="sm" />
          </router-link>
          <div class="meta">
            <span>{{ s.date }}</span>
            <!-- <ViewCount :count="s.views" /> -->
          </div>
          <router-link :to="'/news/' + encodeURIComponent(s.slug)"><h4>{{ s.title }}</h4></router-link>
          <p v-if="s.summary" class="details" :class="s.image ? 'with-img' : 'no-img'">{{ s.summary }}</p>
        </article>
      </div>

      <!-- center: 1 story -->
      <article v-if="center" class="lit-center">
        <router-link v-if="center.image" class="thumb" :to="'/news/' + encodeURIComponent(center.slug)" tabindex="-1" aria-hidden="true">
          <img :src="center.image" alt="" />
          <PlayIcon v-if="center.isVideo" size="lg" />
        </router-link>
        <div class="meta">
          <span>{{ center.date }}</span>
          <ViewCount :count="center.views" />
        </div>
        <router-link :to="'/news/' + encodeURIComponent(center.slug)"><h3>{{ center.title }}</h3></router-link>
        <p v-if="center.summary" class="details center-details" :class="center.image ? 'with-img' : 'no-img'">{{ center.summary }}</p>
      </article>

      <!-- right: 2 stories -->
      <div class="lit-col lit-right">
        <article v-for="s in right" :key="s.id" class="lit-item">
          <router-link v-if="s.image" class="thumb" :to="'/news/' + encodeURIComponent(s.slug)" tabindex="-1" aria-hidden="true">
            <img :src="s.image" alt="" />
            <PlayIcon v-if="s.isVideo" size="sm" />
          </router-link>
          <div class="meta">
            <span>{{ s.date }}</span>
            <ViewCount :count="s.views" />
          </div>
          <router-link :to="'/news/' + encodeURIComponent(s.slug)"><h4>{{ s.title }}</h4></router-link>
          <p v-if="s.summary" class="details" :class="s.image ? 'with-img' : 'no-img'">{{ s.summary }}</p>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.lit { margin-bottom: 2.5rem; }
.lit-header {
  display: flex; justify-content: space-between; align-items: center;
  margin-bottom: 1.125rem; padding-bottom: 0.625rem; border-bottom: 3px double #222;
}
h2 { font-family: 'Noto Serif Bengali', serif; font-size: 1.5rem; margin: 0; color: #006a4e; }
.see-more { font-size: 0.875rem; color: #f21b3f; text-decoration: none; font-weight: 600; }
.see-more:hover { color: #d1173a; }
a { color: inherit; text-decoration: none; }

/* newspaper style: thin rules between the three columns */
.lit-grid { display: grid; grid-template-columns: 1fr 1.8fr 1fr; align-items: stretch; }
.lit-col { display: flex; flex-direction: column; min-width: 0; }
.lit-left { padding-right: 1.25rem; border-right: 1px solid #c9c9c9; }
.lit-right { padding-left: 1.25rem; border-left: 1px solid #c9c9c9; }
.lit-center { padding: 0 1.25rem; min-width: 0; }

/* the two side stories share the column height: one on top, one below */
.lit-item { flex: 1; padding: 0 0 1rem; min-width: 0; }
.lit-item + .lit-item { padding: 1rem 0 0; border-top: 1px solid #e2e2e2; }

.thumb { position: relative; display: block; margin-bottom: 0.625rem; background: #eee; }
.thumb img { width: 100%; display: block; object-fit: cover; }
.lit-item .thumb img { aspect-ratio: 3 / 2; }
.lit-center .thumb img { aspect-ratio: 16 / 10; }

.meta { display: flex; align-items: center; flex-wrap: wrap; gap: 0.125rem 0.625rem; font-size: 0.75rem; color: #999; margin-bottom: 0.375rem; }

/* headlines are smaller than in the normal category sections (those use 1.0625rem / 0.875rem) */
h3 { font-family: 'Noto Serif Bengali', serif; font-size: 0.9375rem; line-height: 1.5; font-weight: 700; margin: 0; color: #222; }
h4 { font-size: 0.8125rem; line-height: 1.5; font-weight: 600; margin: 0; color: #222; }
.lit-center a:hover h3, .lit-item a:hover h4 { color: #f21b3f; }

/* longer text under the headline */
.details {
  font-size: 0.8125rem; line-height: 1.7; color: #555; margin: 0.5rem 0 0;
  display: -webkit-box; -webkit-box-orient: vertical; overflow: hidden;
  -webkit-line-clamp: 4;
}
.center-details { font-size: 0.875rem; }

/* side stories: 4 lines without a photo, 2 lines with a photo */
.details.no-img { -webkit-line-clamp: 4; }
.details.with-img { -webkit-line-clamp: 2; }

/* center story: 8 lines without a photo, 4 lines with a photo */
.center-details.no-img { -webkit-line-clamp: 8; }
.center-details.with-img { -webkit-line-clamp: 4; }

@media (max-width: 1100px) {
  .lit-grid { grid-template-columns: 1fr 1fr; }
  .lit-center { grid-column: 1 / -1; order: -1; padding: 0 0 1.125rem; margin-bottom: 1.125rem; border-bottom: 1px solid #c9c9c9; }
  .lit-left { padding-right: 0.875rem; }
  .lit-right { padding-left: 0.875rem; }
}
@media (max-width: 600px) {
  .lit-grid { grid-template-columns: 1fr; }
  .lit-left, .lit-right { padding: 0; border: 0; }
  .lit-left { margin-bottom: 1rem; }
  .lit-item, .lit-item + .lit-item { padding: 0 0 0.875rem; margin-bottom: 0.875rem; border-top: 0; border-bottom: 1px solid #e2e2e2; flex: none; }
}
</style>