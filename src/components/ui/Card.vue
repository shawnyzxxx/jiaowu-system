<template>
  <div class="bg-white rounded-lg border border-line shadow-subtle" :class="paddingClass">
    <slot />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{ padding?: 'none' | 'md' | 'lg' }>(), { padding: 'md' })
const paddingClass = computed(() => ({ none: '', md: 'p-4', lg: 'p-6' })[props.padding])
</script>
