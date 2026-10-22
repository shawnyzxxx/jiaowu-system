<template>
  <div class="relative">
    <!-- 隐藏的拼图 clipPath 定义 -->
    <svg width="0" height="0" style="position: absolute">
      <defs>
        <clipPath id="puzzleClip">
          <rect x="6" y="10" width="30" height="28" rx="5" />
          <circle cx="39" cy="24" r="6" />
        </clipPath>
      </defs>
    </svg>

    <div
      ref="track"
      class="relative h-12 rounded-md select-none touch-none overflow-hidden"
      :style="{ backgroundImage: imgUrl, backgroundSize: '100% 100%' }"
      @pointermove="onMove"
      @pointerup="onUp"
      @pointercancel="onUp"
    >
      <!-- 缺口：图片被挖掉并变暗 -->
      <div class="absolute top-0 h-full" :style="gapStyle" />
      <!-- 拼图块：显示缺失的图片片段，拖动补齐 -->
      <div
        class="absolute top-0 h-full cursor-grab"
        :style="pieceStyle"
        @pointerdown="onDown"
      >
        <span v-if="ok" class="absolute inset-0 flex items-center justify-center text-white font-bold text-sm" style="text-shadow: 0 1px 2px rgba(0,0,0,.5)">✓</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { verifySlider } from '../../lib/captcha'

const emit = defineEmits<{ (e: 'success'): void }>()

const IMG = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="48" viewBox="0 0 360 48">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#6fb8e8"/>
      <stop offset="1" stop-color="#d9eefc"/>
    </linearGradient>
  </defs>
  <rect width="360" height="34" fill="url(#sky)"/>
  <circle cx="292" cy="13" r="7" fill="#ffd54f"/>
  <ellipse cx="60" cy="12" rx="18" ry="5" fill="#ffffff" opacity="0.85"/>
  <ellipse cx="200" cy="9" rx="22" ry="6" fill="#ffffff" opacity="0.7"/>
  <path d="M0 34 L62 16 L120 34 Z" fill="#7fb3d5"/>
  <path d="M80 34 L180 12 L280 34 Z" fill="#5d9bc0"/>
  <path d="M240 34 L320 18 L360 34 Z" fill="#4c86a8"/>
  <rect y="34" width="360" height="14" fill="#9ad08f"/>
</svg>`
const imgUrl = `url("data:image/svg+xml;utf8,${encodeURIComponent(IMG)}")`

const track = ref<HTMLElement>()
const offset = ref(0)
const target = ref(0)
const trackW = ref(360)
const ok = ref(false)
let dragging = false

const gapStyle = computed(() => ({
  left: target.value + 'px',
  width: '48px',
  backgroundImage: imgUrl,
  backgroundSize: `${trackW.value}px 48px`,
  backgroundPosition: `${-target.value}px 0`,
  clipPath: 'url(#puzzleClip)',
  filter: 'brightness(0.45) saturate(0.7)',
}))

const pieceStyle = computed(() => ({
  left: offset.value + 'px',
  width: '48px',
  backgroundImage: imgUrl,
  backgroundSize: `${trackW.value}px 48px`,
  backgroundPosition: `${-target.value}px 0`,
  clipPath: 'url(#puzzleClip)',
  filter: ok.value ? 'brightness(1) drop-shadow(0 0 3px rgba(22,163,74,.6))' : 'drop-shadow(0 2px 3px rgba(0,0,0,.3))',
}))

onMounted(() => {
  const rect = track.value!.getBoundingClientRect()
  trackW.value = rect.width
  const max = Math.max(80, rect.width - 48)
  target.value = Math.floor(max * 0.5) + Math.floor(Math.random() * (max * 0.4))
})

function onDown(e: PointerEvent) {
  if (ok.value) return
  dragging = true
  ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
}

function onMove(e: PointerEvent) {
  if (!dragging || ok.value) return
  const rect = track.value!.getBoundingClientRect()
  const max = rect.width - 48
  offset.value = Math.min(max, Math.max(0, e.clientX - rect.left))
}

function onUp() {
  if (!dragging || ok.value) return
  dragging = false
  if (verifySlider(offset.value, target.value)) {
    ok.value = true
    emit('success')
  } else {
    offset.value = 0
  }
}
</script>
