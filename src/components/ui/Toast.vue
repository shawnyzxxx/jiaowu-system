<template>
  <div class="fixed top-4 right-4 z-[60] space-y-2">
    <div
      v-for="t in toast.items"
      :key="t.id"
      class="px-4 py-2.5 rounded-md text-white text-[13px] shadow-card"
      :class="colorOf(t.type)"
    >
      {{ t.text }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { useToastStore } from '../../stores/toast'

const toast = useToastStore()
function colorOf(t: string) {
  return { success: 'bg-success', error: 'bg-error', info: 'bg-ink' }[t] ?? 'bg-ink'
}
</script>
