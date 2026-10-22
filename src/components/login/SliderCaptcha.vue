<template>
  <div
    ref="track"
    class="relative h-12 rounded-md select-none touch-none overflow-hidden"
    style="background: linear-gradient(120deg, #e8f1ff 0%, #d7e6ff 45%, #c3d8ff 100%)"
    @pointermove="onMove"
    @pointerup="onUp"
    @pointercancel="onUp"
  >
    <!-- 拼图缺口（凹槽） -->
    <div class="absolute top-0 h-full" :style="{ left: target + 'px', width: '48px' }">
      <svg viewBox="0 0 48 48" class="w-full h-full">
        <rect x="6" y="10" width="30" height="28" rx="5" fill="#ffffff" stroke="#9db8e0" stroke-width="1.5" stroke-dasharray="4 3" />
        <circle cx="39" cy="24" r="6" fill="#ffffff" stroke="#9db8e0" stroke-width="1.5" stroke-dasharray="4 3" />
      </svg>
    </div>

    <!-- 可拖动拼图块 -->
    <div
      class="absolute top-0 h-full flex items-center cursor-grab"
      :style="{ left: offset + 'px', width: '48px' }"
      @pointerdown="onDown"
    >
      <div class="relative w-full h-full">
        <svg viewBox="0 0 48 48" class="w-full h-full transition-colors duration-150">
          <rect x="6" y="10" width="30" height="28" rx="5" :fill="ok ? '#16a34a' : '#3b82f6'" />
          <circle cx="39" cy="24" r="6" :fill="ok ? '#16a34a' : '#3b82f6'" />
        </svg>
        <span v-if="ok" class="absolute inset-0 flex items-center justify-center text-white text-sm font-bold">✓</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { verifySlider } from '../../lib/captcha'

const emit = defineEmits<{ (e: 'success'): void }>()

const track = ref<HTMLElement>()
const offset = ref(0)
const target = ref(0)
const ok = ref(false)
let dragging = false

onMounted(() => {
  const rect = track.value!.getBoundingClientRect()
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
