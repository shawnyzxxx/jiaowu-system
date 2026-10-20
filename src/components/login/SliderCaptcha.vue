<template>
  <div
    ref="track"
    class="relative h-10 rounded-md bg-surface border border-line select-none touch-none"
    @pointermove="onMove"
    @pointerup="onUp"
    @pointercancel="onUp"
  >
    <div class="absolute inset-y-0 left-0 bg-primary-soft rounded-md" :style="{ width: offset + 'px' }" />
    <div
      class="absolute top-0 h-10 w-10 flex items-center justify-center text-ink-muted text-[14px]"
      :style="{ left: target + 'px' }"
    >
      {{ ok ? '✓' : '▣' }}
    </div>
    <div
      class="absolute top-0 h-10 w-10 rounded-md bg-white border border-line shadow-card flex items-center justify-center cursor-grab"
      :class="ok ? 'text-success' : 'text-primary'"
      :style="{ left: offset + 'px' }"
      @pointerdown="onDown"
    >
      {{ ok ? '✓' : '→' }}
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
  const max = Math.max(80, rect.width - 40)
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
  const max = rect.width - 40
  offset.value = Math.min(max, Math.max(0, e.clientX - rect.left - 20))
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
