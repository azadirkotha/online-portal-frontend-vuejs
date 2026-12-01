<!-- VideoPlayer.vue
  Video player with its own controls: play / pause, seek bar (with buffered range), time,
  volume + mute, playback speed, picture-in-picture, fullscreen.

  Usage:
    <VideoPlayer :src="article.videoUrl" :poster="article.image" :title="article.title" />

  Mouse: click = play / pause, double click = fullscreen.
  Keyboard (player focused): Space or K play/pause, ← → seek 5 s, J L seek 10 s,
                             ↑ ↓ volume, M mute, F fullscreen, Esc closes the speed menu.
  Only one player plays at a time (starting one pauses the others).
  Volume and mute are remembered between videos.
-->
<script>
// shared by every player on the page
let activeVideo = null
</script>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, defineProps } from 'vue'

defineProps({
  src: { type: String, required: true },
  poster: { type: String, default: '' },
  title: { type: String, default: '' },
})

const PREF_KEY = 'newsPlayerPrefs'
const RATES = [0.5, 0.75, 1, 1.25, 1.5, 2]

const root = ref(null)
const video = ref(null)

const playing = ref(false)
const ended = ref(false)
const waiting = ref(false)
const failed = ref(false)
const current = ref(0)
const duration = ref(0)
const buffered = ref(0)
const volume = ref(1)
const muted = ref(false)
const rate = ref(1)
const showSpeed = ref(false)
const showControls = ref(true)
const isFullscreen = ref(false)
const canPip = ref(false)
const seeking = ref(false)

// ---------- helpers ----------
const clamp = (n, a, b) => Math.min(b, Math.max(a, n))
const toBn = (s) => String(s).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d])
const fmt = (sec) => {
  sec = Number.isFinite(sec) ? Math.max(0, Math.floor(sec)) : 0
  const h = Math.floor(sec / 3600)
  const m = Math.floor((sec % 3600) / 60)
  const s = sec % 60
  const mm = h ? String(m).padStart(2, '0') : String(m)
  return toBn((h ? h + ':' : '') + mm + ':' + String(s).padStart(2, '0'))
}
const rateLabel = (r) => toBn(r) + '×'

const progressPct = computed(() => (duration.value ? (current.value / duration.value) * 100 : 0))
const bufferedPct = computed(() => (duration.value ? (buffered.value / duration.value) * 100 : 0))
const volumeValue = computed(() => (muted.value ? 0 : volume.value))
const volIcon = computed(() => {
  if (muted.value || volume.value === 0) return 'mute'
  return volume.value < 0.5 ? 'low' : 'high'
})

// ---------- play / pause ----------
async function toggle() {
  const v = video.value
  if (!v) return
  if (v.paused || v.ended) {
    try { await v.play() } catch (_) { /* blocked or failed: the error event shows a message */ }
  } else {
    v.pause()
  }
}

function onPlay() {
  const v = video.value
  playing.value = true
  ended.value = false
  if (activeVideo && activeVideo !== v) activeVideo.pause() // one video at a time
  activeVideo = v
  poke()
}
function onPause() {
  playing.value = false
  waiting.value = false
  showControls.value = true
  clearTimeout(hideTimer)
}
function onEnded() {
  ended.value = true
  playing.value = false
  showControls.value = true
}

// ---------- time / buffering ----------
function updateBuffered() {
  const v = video.value
  if (!v || !v.buffered || !v.buffered.length) return
  for (let i = 0; i < v.buffered.length; i++) {
    if (v.buffered.start(i) <= v.currentTime && v.buffered.end(i) >= v.currentTime) {
      buffered.value = v.buffered.end(i)
      return
    }
  }
}
function onTimeUpdate() {
  if (!seeking.value) current.value = video.value.currentTime
  updateBuffered()
}
function onMeta() {
  const d = video.value.duration
  duration.value = Number.isFinite(d) ? d : 0
}
function onError() {
  failed.value = true
  playing.value = false
  waiting.value = false
}

function onSeekInput(e) { seeking.value = true; current.value = Number(e.target.value) }
function onSeekChange(e) {
  video.value.currentTime = Number(e.target.value)
  seeking.value = false
  ended.value = false
}
function seekBy(sec) {
  const v = video.value
  if (!v || !duration.value) return
  v.currentTime = clamp(v.currentTime + sec, 0, duration.value)
  current.value = v.currentTime
}

// ---------- volume ----------
function loadPrefs() {
  try {
    const p = JSON.parse(localStorage.getItem(PREF_KEY) || 'null')
    if (p) {
      video.value.volume = clamp(Number(p.volume), 0, 1)
      video.value.muted = !!p.muted
    }
  } catch (_) { /* storage blocked: keep the defaults */ }
}
function savePrefs() {
  try {
    localStorage.setItem(PREF_KEY, JSON.stringify({ volume: video.value.volume, muted: video.value.muted }))
  } catch (_) { /* ignore */ }
}
function onVolume() {
  volume.value = video.value.volume
  muted.value = video.value.muted
  savePrefs()
}
function setVolume(e) {
  const v = video.value
  const val = clamp(Number(e.target.value), 0, 1)
  v.volume = val
  v.muted = val === 0
}
function changeVolume(delta) {
  const v = video.value
  v.muted = false
  v.volume = clamp(v.volume + delta, 0, 1)
}
function toggleMute() {
  const v = video.value
  v.muted = !v.muted
  if (!v.muted && v.volume === 0) v.volume = 0.5
}

// ---------- speed ----------
function setRate(r) {
  video.value.playbackRate = r
  rate.value = r
  showSpeed.value = false
}

// ---------- fullscreen / picture-in-picture ----------
const fsElement = () => document.fullscreenElement || document.webkitFullscreenElement
function toggleFullscreen() {
  const el = root.value
  const v = video.value
  if (fsElement()) {
    (document.exitFullscreen || document.webkitExitFullscreen).call(document)
  } else if (el.requestFullscreen) {
    el.requestFullscreen().catch(() => {})
  } else if (el.webkitRequestFullscreen) {
    el.webkitRequestFullscreen()
  } else if (v.webkitEnterFullscreen) {
    v.webkitEnterFullscreen() // iPhone Safari: native fullscreen player
  }
}
function onFsChange() { isFullscreen.value = fsElement() === root.value }

async function togglePip() {
  const v = video.value
  try {
    if (document.pictureInPictureElement === v) await document.exitPictureInPicture()
    else await v.requestPictureInPicture()
  } catch (_) { /* not available right now */ }
}

// ---------- controls visibility ----------
let hideTimer = null
function poke() {
  showControls.value = true
  clearTimeout(hideTimer)
  if (playing.value && !showSpeed.value) {
    hideTimer = setTimeout(() => { showControls.value = false }, 2500)
  }
}
function onLeave() {
  if (playing.value && !showSpeed.value) showControls.value = false
}

// click = play / pause, double click = fullscreen
let clickTimer = null
function onSurfaceClick() {
  showSpeed.value = false
  if (clickTimer) {
    clearTimeout(clickTimer)
    clickTimer = null
    toggleFullscreen()
    return
  }
  clickTimer = setTimeout(() => { clickTimer = null; toggle() }, 220)
}

// ---------- keyboard ----------
function onKey(e) {
  const tag = e.target.tagName
  const onField = tag === 'INPUT' || tag === 'SELECT'
  switch (e.key) {
    case ' ':
    case 'k':
    case 'K':
      if (tag === 'BUTTON' && e.key === ' ') return // let the focused button handle it
      e.preventDefault(); toggle(); break
    case 'ArrowLeft': if (onField) return; e.preventDefault(); seekBy(-5); break
    case 'ArrowRight': if (onField) return; e.preventDefault(); seekBy(5); break
    case 'j': case 'J': e.preventDefault(); seekBy(-10); break
    case 'l': case 'L': e.preventDefault(); seekBy(10); break
    case 'ArrowUp': if (onField) return; e.preventDefault(); changeVolume(0.05); break
    case 'ArrowDown': if (onField) return; e.preventDefault(); changeVolume(-0.05); break
    case 'm': case 'M': e.preventDefault(); toggleMute(); break
    case 'f': case 'F': e.preventDefault(); toggleFullscreen(); break
    case 'Escape': if (showSpeed.value) { showSpeed.value = false } return
    default: return
  }
  poke()
}

onMounted(() => {
  const v = video.value
  canPip.value = !!document.pictureInPictureEnabled && !v.disablePictureInPicture
  loadPrefs()
  volume.value = v.volume
  muted.value = v.muted
  document.addEventListener('fullscreenchange', onFsChange)
  document.addEventListener('webkitfullscreenchange', onFsChange)
})

onBeforeUnmount(() => {
  clearTimeout(hideTimer)
  clearTimeout(clickTimer)
  document.removeEventListener('fullscreenchange', onFsChange)
  document.removeEventListener('webkitfullscreenchange', onFsChange)
  const v = video.value
  if (v) {
    v.pause()
    if (activeVideo === v) activeVideo = null
  }
})
</script>

<template>
  <div
    ref="root"
    class="player"
    :class="{ fs: isFullscreen, idle: playing && !showControls }"
    tabindex="0"
    role="region"
    :aria-label="title ? 'ভিডিও: ' + title : 'ভিডিও প্লেয়ার'"
    @keydown="onKey"
    @mousemove="poke"
    @mouseleave="onLeave"
    @touchstart.passive="poke"
    @focusin="poke"
  >
    <video
      ref="video"
      class="media"
      :src="src"
      :poster="poster"
      preload="metadata"
      playsinline
      @click="onSurfaceClick"
      @play="onPlay"
      @pause="onPause"
      @ended="onEnded"
      @timeupdate="onTimeUpdate"
      @loadedmetadata="onMeta"
      @durationchange="onMeta"
      @progress="updateBuffered"
      @waiting="waiting = true"
      @playing="waiting = false"
      @canplay="waiting = false"
      @error="onError"
      @volumechange="onVolume"
    ></video>

    <p v-if="failed" class="msg" role="alert">
      ভিডিওটি চালানো যায়নি। আপনার ব্রাউজার এই ভিডিও ফরম্যাট সমর্থন নাও করতে পারে।
    </p>

    <!-- big centre button while paused -->
    <button
      v-else-if="!playing && !waiting"
      type="button"
      class="big-play"
      :aria-label="ended ? 'আবার চালান' : 'ভিডিও চালান'"
      @click="toggle"
    >
      <svg v-if="!ended" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
      <svg v-else viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5V1L7 6l5 5V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z" /></svg>
    </button>

    <span v-if="waiting && !failed" class="spinner" role="status" aria-label="লোড হচ্ছে"></span>

    <!-- control bar -->
    <div v-if="!failed" class="bar" :class="{ show: showControls || !playing }">
      <div class="seek">
        <div class="track" aria-hidden="true">
          <span class="buf" :style="{ width: bufferedPct + '%' }"></span>
          <span class="prog" :style="{ width: progressPct + '%' }"></span>
        </div>
        <input
          class="range seek-range"
          type="range"
          min="0"
          :max="duration || 0"
          step="0.1"
          :value="current"
          :disabled="!duration"
          aria-label="ভিডিওর সময়"
          :aria-valuetext="fmt(current) + ' / ' + fmt(duration)"
          @input="onSeekInput"
          @change="onSeekChange"
        />
      </div>

      <div class="row">
        <div class="group">
          <button type="button" class="btn" :aria-label="playing ? 'বিরতি' : 'চালান'" @click="toggle">
            <svg v-if="!playing" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
            <svg v-else viewBox="0 0 24 24" aria-hidden="true"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" /></svg>
          </button>

          <div class="volume">
            <button type="button" class="btn" :aria-label="volIcon === 'mute' ? 'শব্দ চালু করুন' : 'শব্দ বন্ধ করুন'" @click="toggleMute">
              <svg v-if="volIcon === 'mute'" viewBox="0 0 24 24" aria-hidden="true"><path d="M16.5 12A4.5 4.5 0 0 0 14 7.97v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.8 8.8 0 0 0 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3 3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a9 9 0 0 0 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4 9.91 6.09 12 8.18V4z" /></svg>
              <svg v-else-if="volIcon === 'low'" viewBox="0 0 24 24" aria-hidden="true"><path d="M18.5 12A4.5 4.5 0 0 0 16 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM5 9v6h4l5 5V4L9 9H5z" /></svg>
              <svg v-else viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" /></svg>
            </button>
            <input
              class="range vol-range"
              type="range"
              min="0"
              max="1"
              step="0.05"
              :value="volumeValue"
              :style="{ '--v': volumeValue * 100 + '%' }"
              aria-label="শব্দের মাত্রা"
              @input="setVolume"
            />
          </div>

          <span class="time">{{ fmt(current) }} / {{ fmt(duration) }}</span>
        </div>

        <div class="group">
          <div class="speed">
            <button
              type="button"
              class="btn text"
              aria-haspopup="true"
              :aria-expanded="showSpeed"
              aria-label="চালানোর গতি"
              @click="showSpeed = !showSpeed; poke()"
            >{{ rateLabel(rate) }}</button>
            <ul v-if="showSpeed" class="menu" role="menu">
              <li v-for="r in RATES" :key="r" role="none">
                <button type="button" role="menuitemradio" :aria-checked="r === rate" :class="{ on: r === rate }" @click="setRate(r)">{{ rateLabel(r) }}</button>
              </li>
            </ul>
          </div>

          <button v-if="canPip" type="button" class="btn" aria-label="ছোট উইন্ডোতে দেখুন" @click="togglePip">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 11h-8v6h8v-6zm4 8V4.98C23 3.88 22.1 3 21 3H3c-1.1 0-2 .88-2 1.98V19c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2zm-2 .02H3V4.97h18v14.05z" /></svg>
          </button>

          <button type="button" class="btn" :aria-label="isFullscreen ? 'ফুলস্ক্রিন থেকে বের হন' : 'ফুলস্ক্রিন'" @click="toggleFullscreen">
            <svg v-if="!isFullscreen" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z" /></svg>
            <svg v-else viewBox="0 0 24 24" aria-hidden="true"><path d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z" /></svg>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* rem sizes: scale with the root font-size on big monitors */
.player {
  position: relative; width: 100%; aspect-ratio: 16 / 9; background: #000; overflow: hidden;
  user-select: none; -webkit-user-select: none; color: #fff; outline: none;
  font-family: 'Noto Sans Bengali', 'SolaimanLipi', sans-serif;
}
.player:focus-visible { outline: 2px solid #006a4e; outline-offset: 2px; }
.player.idle { cursor: none; }
.player.fs { aspect-ratio: auto; width: 100%; height: 100%; }

/* contain (not cover): the whole picture is always visible */
.media { width: 100%; height: 100%; display: block; object-fit: contain; background: #000; cursor: pointer; }

.msg {
  position: absolute; inset: 0; margin: 0; display: flex; align-items: center; justify-content: center;
  padding: 1.5rem; text-align: center; font-size: 0.9375rem; line-height: 1.6; background: rgba(0, 0, 0, 0.75);
}

.big-play {
  position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
  width: 4.5rem; height: 4.5rem; border-radius: 50%; padding: 0; cursor: pointer;
  background: rgba(0, 0, 0, 0.55); border: 2px solid rgba(255, 255, 255, 0.9); color: #fff;
  display: flex; align-items: center; justify-content: center; transition: background 0.2s, transform 0.2s;
}
.big-play svg { width: 55%; height: 55%; fill: currentColor; }
.big-play:hover { background: rgba(242, 27, 63, 0.9); transform: translate(-50%, -50%) scale(1.06); }
.big-play:focus-visible { outline: 2px solid #fff; outline-offset: 3px; }

.spinner {
  position: absolute; top: 50%; left: 50%; width: 3rem; height: 3rem; margin: -1.5rem 0 0 -1.5rem;
  border: 3px solid rgba(255, 255, 255, 0.3); border-top-color: #fff; border-radius: 50%;
  animation: spin 0.8s linear infinite; pointer-events: none;
}
@keyframes spin { to { transform: rotate(360deg); } }

/* ---------- control bar ---------- */
.bar {
  position: absolute; left: 0; right: 0; bottom: 0; padding: 1.5rem 0.75rem 0.375rem;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.8), rgba(0, 0, 0, 0));
  opacity: 0; pointer-events: none; transition: opacity 0.25s;
}
.bar.show, .bar:focus-within { opacity: 1; pointer-events: auto; }

.row { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; }
.group { display: flex; align-items: center; gap: 0.25rem; min-width: 0; }

.btn {
  display: inline-flex; align-items: center; justify-content: center; min-width: 2.25rem; height: 2.25rem;
  padding: 0 0.375rem; background: transparent; border: 0; border-radius: 4px; color: #fff; cursor: pointer;
  font: inherit; font-size: 0.8125rem; font-weight: 600;
}
.btn svg { width: 1.5rem; height: 1.5rem; fill: currentColor; }
.btn:hover { background: rgba(255, 255, 255, 0.18); }
.btn:focus-visible { outline: 2px solid #fff; outline-offset: -2px; }

.time { font-size: 0.8125rem; margin-left: 0.375rem; white-space: nowrap; }

/* seek bar: coloured track underneath, transparent range input on top */
.seek { position: relative; height: 1.125rem; margin-bottom: 0.125rem; }
.track { position: absolute; left: 0; right: 0; top: 50%; height: 0.25rem; margin-top: -0.125rem; background: rgba(255, 255, 255, 0.3); border-radius: 2px; transition: height 0.15s, margin-top 0.15s; }
.seek:hover .track { height: 0.375rem; margin-top: -0.1875rem; }
.buf, .prog { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 2px; }
.buf { background: rgba(255, 255, 255, 0.45); }
.prog { background: #f21b3f; }

.range { -webkit-appearance: none; appearance: none; background: transparent; margin: 0; cursor: pointer; }
.range:focus { outline: none; }
.seek-range { position: absolute; inset: 0; width: 100%; height: 100%; }
.seek-range::-webkit-slider-runnable-track { background: transparent; height: 1.125rem; }
.seek-range::-moz-range-track { background: transparent; height: 1.125rem; }
.seek-range::-webkit-slider-thumb { -webkit-appearance: none; width: 0.875rem; height: 0.875rem; margin-top: 0.125rem; border-radius: 50%; border: 0; background: #f21b3f; transform: scale(0); transition: transform 0.15s; }
.seek-range::-moz-range-thumb { width: 0.875rem; height: 0.875rem; border-radius: 50%; border: 0; background: #f21b3f; transform: scale(0); transition: transform 0.15s; }
.seek:hover .seek-range::-webkit-slider-thumb, .seek-range:focus-visible::-webkit-slider-thumb { transform: scale(1); }
.seek:hover .seek-range::-moz-range-thumb, .seek-range:focus-visible::-moz-range-thumb { transform: scale(1); }
.seek-range:disabled { cursor: default; }

/* volume */
.volume { display: flex; align-items: center; }
.vol-range {
  width: 4.5rem; height: 0.25rem; margin-left: 0.25rem; border-radius: 2px;
  background: linear-gradient(to right, #fff var(--v, 100%), rgba(255, 255, 255, 0.3) var(--v, 100%));
}
.vol-range::-webkit-slider-runnable-track { background: transparent; height: 0.25rem; }
.vol-range::-moz-range-track { background: transparent; height: 0.25rem; }
.vol-range::-webkit-slider-thumb { -webkit-appearance: none; width: 0.75rem; height: 0.75rem; margin-top: -0.25rem; border-radius: 50%; border: 0; background: #fff; }
.vol-range::-moz-range-thumb { width: 0.75rem; height: 0.75rem; border-radius: 50%; border: 0; background: #fff; }
.vol-range:focus-visible { outline: 2px solid #fff; outline-offset: 4px; }

/* speed menu */
.speed { position: relative; }
.menu {
  position: absolute; right: 0; bottom: 2.5rem; margin: 0; padding: 0.25rem 0; list-style: none; min-width: 5rem;
  background: rgba(20, 20, 20, 0.95); border-radius: 6px; box-shadow: 0 4px 16px rgba(0, 0, 0, 0.5);
}
.menu button {
  display: block; width: 100%; padding: 0.375rem 0.875rem; background: transparent; border: 0; color: #fff;
  font: inherit; font-size: 0.8125rem; text-align: left; cursor: pointer;
}
.menu button:hover { background: rgba(255, 255, 255, 0.15); }
.menu button.on { color: #f7c948; font-weight: 700; }
.menu button:focus-visible { outline: 2px solid #fff; outline-offset: -2px; }

/* phones and tablets use the device volume buttons */
@media (hover: none) { .vol-range { display: none; } }
@media (max-width: 600px) {
  .big-play { width: 3.5rem; height: 3.5rem; }
  .time { font-size: 0.71875rem; margin-left: 0.125rem; }
  .btn { min-width: 2rem; height: 2rem; }
  .btn svg { width: 1.25rem; height: 1.25rem; }
}
@media (prefers-reduced-motion: reduce) {
  .bar, .track, .big-play, .seek-range::-webkit-slider-thumb, .seek-range::-moz-range-thumb { transition: none; }
  .spinner { animation-duration: 2s; }
}
</style>