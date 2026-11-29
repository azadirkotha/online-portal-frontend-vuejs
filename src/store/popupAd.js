import { defineStore } from "pinia";
import { ref } from "vue";
import { useCrudStore } from "@/store/crud";

const SLOT = "site_popup";            // the popup place defined in the Rust backend (src/models/ad.rs)
const STORAGE_KEY = "popup_ads_seen"; // ids of the popup ads this browser has already been shown
const MAX_REMEMBERED = 50;
const DELAY_MS = 3000;                // first-time visitors see the popup this long after they arrive

// Same variable ArticleBody uses (it ends with /api). Only needed for the impression ping.
const API_BASE = (process.env.VUE_APP_BASE_API_URL || "/api").replace(/\/+$/, "");

const readSeen = () => {
  try {
    const list = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(list) ? list.filter((n) => Number.isInteger(n)) : [];
  } catch {
    return [];
  }
};
const writeSeen = (list) => {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); } catch { /* private mode: in-memory copy still works */ }
};

/*
  Popup ad, fed by the backend (GET /api/ads?page=site -> slots.site_popup).
    - first-time visitor                 -> popup 3s after arriving on the site
    - returning visitor, ad already seen -> nothing
    - returning visitor, NEW ad (new id) -> popup immediately
  Several popup ads can be booked at once: the visitor gets one they haven't seen, once per visit.
  An edited ad keeps its id, so to show an updated creative to everyone again, create it as a new ad.
*/
export const usePopupAdStore = defineStore("popupAd", () => {
  const crud = useCrudStore();

  const candidates = ref([]);            // live popup ads from the API
  const ad = ref(null);                  // the one chosen for this visit
  const open = ref(false);

  const startedAt = Date.now();          // the store is created on the first page of the visit
  const seen = ref(readSeen());
  const newVisitor = seen.value.length === 0;
  let shownThisVisit = false;
  let loading = null;

  // Fetch once per visit, however many pages ask.
  function load() {
    if (!loading) {
      loading = (async () => {
        try {
          const res = await crud.getRaw("/ads?page=site");
          if (res?.status === 200) candidates.value = res.data?.slots?.[SLOT] || [];
        } catch { /* no popup if the API is down */ }
      })();
    }
    return loading;
  }

  // Choose the ad for this visit (once). Returns false when there is nothing to show.
  function prepare() {
    if (shownThisVisit || open.value) return false;
    if (!ad.value) {
      const fresh = candidates.value.filter((a) => a?.image && !seen.value.includes(a.id));
      ad.value = fresh.length ? fresh[Math.floor(Math.random() * fresh.length)] : null;
    }
    return !!ad.value;
  }

  // New visitor: whatever is left of the 3s since they arrived (so changing page doesn't restart it).
  // Returning visitor with a new ad: no wait.
  function waitMs() {
    if (!newVisitor) return 0;
    return Math.max(0, DELAY_MS - (Date.now() - startedAt));
  }

  function show() {
    if (!ad.value) return;
    open.value = true;
    shownThisVisit = true;
    seen.value = [...seen.value.filter((id) => id !== ad.value.id), ad.value.id].slice(-MAX_REMEMBERED);
    writeSeen(seen.value);
    track(ad.value.id);
  }

  function close() {
    open.value = false;
  }

  // POST /api/ads/impressions { ids: [..] }
  function track(id) {
    try {
      fetch(`${API_BASE}/ads/impressions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: [id] }),
        keepalive: true,
      }).catch(() => {});
    } catch { /* counting is best effort */ }
  }

  return { ad, open, load, prepare, waitMs, show, close };
});