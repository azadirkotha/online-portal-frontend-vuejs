import { ref, computed, watch } from "vue";

// Base URL of the Rust API. Put VITE_API_URL=https://api.yourportal.com in your .env for production.
const API = (process.env.VUE_APP_BASE_API_URL).replace(/\/$/, "");
const REFRESH_AFTER_MS = 60_000; // a new campaign shows up within a minute without a page reload

const pages = new Map(); // page -> { slots, at }

/**
 * The live ads for one kind of page: "home" | "category" | "tag" | "article".
 * Returns a ref like { home_banner_1: [ad, ...], home_box_1: [], ... }.
 * One request per page, shared by every ad component on it.
 */
export function useAds(page) {
  let entry = pages.get(page);
  if (!entry || Date.now() - entry.at > REFRESH_AFTER_MS) {
    const slots = entry ? entry.slots : ref({});
    entry = { slots, at: Date.now() };
    pages.set(page, entry);
    fetch(`${API}/ads?page=${encodeURIComponent(page)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`Ads request failed (${r.status})`))))
      .then((d) => { slots.value = d.slots || {}; })
      .catch(() => { /* no ads is better than a broken page */ });
  }
  return entry.slots;
}

// ---- impressions: one small request for everything shown within the same moment ----
let queue = [];
let timer = null;

function flush() {
  const ids = queue;
  queue = [];
  if (!ids.length) return;
  fetch(`${API}/ads/impressions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ids }),
    keepalive: true,
  }).catch(() => {});
}

export function reportImpression(adId) {
  queue.push(adId);
  clearTimeout(timer);
  timer = setTimeout(flush, 800);
}

/**
 * Shared by <AdBox> and <AdBanner>.  Pass the component's props in.
 *  - `ad` given            -> shown as it is (your existing way, nothing is fetched)
 *  - `page` + `name` given -> the ad is taken from the backend; when several ads share the place,
 *                             each visitor sees one of them at random
 * Returns { current } = the object the template renders, or null when the place is empty.
 * Fields from the backend are mapped to the ones your components already use:
 *   click_url -> href (clicks are counted, then the visitor is sent on), alt -> headline, new_tab -> newTab.
 */
export function useAdSlot(props) {
  const slots = props.page ? useAds(props.page) : null;
  const seed = Math.random();

  const picked = computed(() => {
    if (props.ad || !slots) return null;
    const list = slots.value[props.name] || [];
    return list.length ? list[Math.floor(seed * list.length)] : null;
  });

  const current = computed(() => {
    if (props.ad) return props.ad;
    const a = picked.value;
    if (!a) return null;
    return {
      ...a, // headline / text / cta / colours / size pass straight through if the backend sends them
      href: a.click_url || "",
      headline: a.headline || a.alt,
      newTab: a.new_tab,
    };
  });

  let reported = null;
  watch(picked, (a) => {
    if (a && a.id !== reported) {
      reported = a.id;
      reportImpression(a.id);
    }
  }, { immediate: true });

  return { current };
}
