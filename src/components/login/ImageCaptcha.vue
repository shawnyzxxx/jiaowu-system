<template>
  <div>
    <div class="flex items-center gap-2">
      <div
        class="flex-1 h-10 rounded-md border border-line bg-surface flex items-center justify-center gap-1 select-none cursor-pointer"
        @click="refresh"
      >
        <span v-for="(ch, i) in chars" :key="i" class="text-[18px] font-bold" :style="{ color: colorOf(i), transform: `rotate(${rot[i]}deg)` }">
          {{ ch }}
        </span>
      </div>
      <button class="text-[12px] text-primary shrink-0" @click="refresh">换一张</button>
    </div>
    <div class="mt-2">
      <Input v-model="input" placeholder="请输入验证码" :error="err" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { generateImageCaptcha, verifyImageCaptcha } from '../../lib/captcha'
import Input from '../ui/Input.vue'

const emit = defineEmits<{ (e: 'success'): void }>()

const colors = ['#2563eb', '#0ea5e9', '#f59e0b', '#ef4444', '#10b981', '#8b5cf6']
const chars = ref<string[]>([])
const rot = ref<number[]>([])
const input = ref('')
const err = ref('')

function refresh() {
  const text = generateImageCaptcha(4)
  chars.value = text.split('')
  rot.value = text.split('').map(() => Math.floor(Math.random() * 40) - 20)
  input.value = ''
  err.value = ''
}

function colorOf(i: number) {
  return colors[i % colors.length]
}

watch(input, v => {
  if (!chars.value.length) return
  if (v.trim().length < chars.value.length) {
    err.value = ''
    return
  }
  if (verifyImageCaptcha(v, chars.value.join(''))) {
    err.value = ''
    emit('success')
  } else {
    err.value = '验证码错误'
  }
})

refresh()
</script>
