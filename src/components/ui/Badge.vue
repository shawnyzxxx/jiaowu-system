<template>
  <span class="inline-flex items-center px-2 py-0.5 rounded-md text-[12px] font-medium" :class="colorClass">
    <slot />
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{ color?: 'blue' | 'green' | 'gray' | 'red' | 'amber' }>(), { color: 'gray' })
const colorClass = computed(
  () =>
    ({
      blue: 'bg-primary-soft text-primary',
      green: 'bg-emerald-50 text-success',
      gray: 'bg-surface text-ink-soft',
      red: 'bg-red-50 text-error',
      amber: 'bg-amber-50 text-warning',
    })[props.color],
)
</script>
