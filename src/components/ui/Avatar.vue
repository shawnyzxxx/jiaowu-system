<template>
  <div
    class="rounded-full flex items-center justify-center text-white font-medium shrink-0"
    :class="sizeClass"
    :style="{ backgroundColor: color }"
  >
    {{ name.slice(0, 1) }}
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{ name: string; color: string; size?: 'sm' | 'md' | 'lg' }>(), {
  size: 'md',
})

const sizeClass = computed(() => {
  return { sm: 'w-6 h-6 text-[11px]', md: 'w-8 h-8 text-[13px]', lg: 'w-12 h-12 text-[18px]' }[props.size]
})
</script>
