<script setup>
import { onMounted, onBeforeUnmount } from "vue";
import { usePopupAdStore } from "@/store/popupAd";

/*
  Popup ad view. Which ad, when, and how often is decided in the popupAd store
  (fed by the backend), so this component can sit on any page: <AdPopup />.
  If the popup is already open when the visitor moves to another page, it stays open.
*/
const store = usePopupAdStore();
let timer = null;
let gone = false;

const onKeydown = (e) => {
  if (e.key === "Escape" && store.open) store.close();
};

onMounted(async () => {
  window.addEventListener("keydown", onKeydown);
  await store.load();                         // one request per visit, shared by all pages
  if (gone || !store.prepare()) return;       // left the page meanwhile / nothing to show
  timer = setTimeout(() => store.show(), store.waitMs());
});

onBeforeUnmount(() => {
  gone = true;
  clearTimeout(timer);
  window.removeEventListener("keydown", onKeydown);
});
</script>

<template>
  <Teleport to="body">
    <Transition name="ad-pop">
      <div
        v-if="store.open && store.ad"
        class="ad-overlay"
        role="dialog"
        aria-modal="true"
        aria-label="বিজ্ঞাপন"
        @click.self="store.close()"
      >
        <div class="ad-box">
          <button class="ad-close" type="button" aria-label="বন্ধ করুন" @click="store.close()">&times;</button>

          <!-- no link = plain picture; the click goes through the API so it is counted -->
          <component
            :is="store.ad.click_url ? 'a' : 'div'"
            :href="store.ad.click_url || undefined"
            class="ad-link"
            :target="store.ad.click_url ? (store.ad.new_tab === false ? '_self' : '_blank') : undefined"
            :rel="store.ad.click_url ? 'sponsored noopener' : undefined"
            @click="store.close()"
          >
            <img :src="store.ad.image" :alt="store.ad.alt || 'বিজ্ঞাপন'" />
          </component>

          <span class="ad-label">বিজ্ঞাপন</span>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.ad-overlay {
  position: fixed; inset: 0; z-index: 9999;
  display: flex; align-items: center; justify-content: center;
  padding: 1rem;
  background: rgba(0, 0, 0, 0.6);
}

.ad-box {
  position: relative;
  width: min(37.5rem, 100%);
  max-height: 90vh;
  background: #fff;
  border-radius: 0.5rem;
  box-shadow: 0 1rem 3rem rgba(0, 0, 0, 0.4);
  overflow: hidden;
}

.ad-link { display: block; color: inherit; text-decoration: none; }
.ad-link:focus-visible { outline: 2px solid #f21b3f; outline-offset: -2px; }
.ad-box img { display: block; width: 100%; height: auto; max-height: 90vh; object-fit: contain; }

.ad-close {
  position: absolute; top: 0.5rem; right: 0.5rem; z-index: 2;
  width: 2.25rem; height: 2.25rem;
  border: 0; border-radius: 50%; cursor: pointer;
  background: rgba(0, 0, 0, 0.65); color: #fff;
  font-size: 1.5rem; line-height: 1;
}
.ad-close:hover { background: #000; }
.ad-close:focus-visible { outline: 2px solid #f7c948; outline-offset: 2px; }

.ad-label {
  position: absolute; left: 0.5rem; bottom: 0.5rem;
  padding: 0.125rem 0.5rem; border-radius: 3px;
  background: rgba(0, 0, 0, 0.55); color: #fff; font-size: 0.6875rem;
  font-family: 'Noto Sans Bengali', 'SolaimanLipi', sans-serif;
}

/* open / close animation */
.ad-pop-enter-active, .ad-pop-leave-active { transition: opacity 0.25s ease; }
.ad-pop-enter-active .ad-box, .ad-pop-leave-active .ad-box { transition: transform 0.25s ease; }
.ad-pop-enter-from, .ad-pop-leave-to { opacity: 0; }
.ad-pop-enter-from .ad-box, .ad-pop-leave-to .ad-box { transform: translateY(1.25rem) scale(0.96); }

@media (prefers-reduced-motion: reduce) {
  .ad-pop-enter-active, .ad-pop-leave-active,
  .ad-pop-enter-active .ad-box, .ad-pop-leave-active .ad-box { transition: none; }
}
</style>