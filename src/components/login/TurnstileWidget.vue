<template>
  <div ref="container" class="min-h-[65px]" />
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

const props = defineProps<{ sitekey: string }>()
const emit = defineEmits<{ (e: 'success'): void; (e: 'expired'): void }>()

const container = ref<HTMLElement>()
let widgetId: string | undefined

function render() {
  if (!window.turnstile || !container.value) return
  widgetId = window.turnstile.render(container.value, {
    sitekey: props.sitekey,
    theme: 'light',
    callback: () => emit('success'),
    'expired-callback': () => emit('expired'),
    'error-callback': () => emit('expired'),
  })
}

function ensureLoaded(): Promise<void> {
  return new Promise(resolve => {
    if (window.turnstile) return resolve()
    const existing = document.querySelector('script[data-turnstile]')
    if (existing) {
      existing.addEventListener('load', () => resolve())
      return
    }
    const s = document.createElement('script')
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
    s.async = true
    s.setAttribute('data-turnstile', '1')
    s.onload = () => resolve()
    document.head.appendChild(s)
  })
}

onMounted(async () => {
  await ensureLoaded()
  render()
})

onBeforeUnmount(() => {
  if (widgetId && window.turnstile) window.turnstile.remove(widgetId)
})
</script>
