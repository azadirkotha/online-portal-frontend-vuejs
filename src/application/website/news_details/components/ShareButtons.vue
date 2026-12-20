<script setup>
import { computed, defineProps } from "vue";

const props = defineProps({
  url: { type: String, required: true },
  title: { type: String, default: "" },
});

const links = computed(() => {
  const u = encodeURIComponent(props.url);
  const t = encodeURIComponent(props.title);
  return [
    {
      key: "facebook",
      label: "ফেসবুক",
      href: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
      path: "M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.413c0-3.026 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.971h-1.513c-1.491 0-1.956.93-1.956 1.886v2.264h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z",
    },
    {
      key: "twitter",
      label: "টুইটার",
      href: `https://twitter.com/intent/tweet?url=${u}&text=${t}`,
      path: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z",
    },
    {
      key: "linkedin",
      label: "লিংকডইন",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
      path: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
    },
  ];
});
</script>

<template>
  <div class="share">
    <span class="share-label">শেয়ার করুন:</span>
    <a
      v-for="s in links"
      :key="s.key"
      :href="s.href"
      :class="['btn', s.key]"
      :title="s.label"
      target="_blank"
      rel="noopener noreferrer"
      :aria-label="s.label + '-এ শেয়ার করুন'"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path :d="s.path" fill="currentColor" />
      </svg>
    </a>
  </div>
</template>

<style scoped>
.share { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin: 0 0 18px; }
.share-label { font-size: 13px; color: #777; }
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  color: #333;
  background: #efefef;
  border-radius: 50%;
  text-decoration: none;
  transition: all 0.2s;
}
.btn svg { width: 16px; height: 16px; }
.btn:hover { color: #fff; }
.btn.facebook:hover { background: #1877f2; }
.btn.twitter:hover { background: #111; }
.btn.linkedin:hover { background: #0a66c2; }
.btn:focus-visible { outline: 2px solid #f21b3f; outline-offset: 2px; }
</style>