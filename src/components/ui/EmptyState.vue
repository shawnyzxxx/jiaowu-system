<template>
  <div class="flex flex-col items-center justify-center py-16 text-center">
    <div class="text-ink-soft text-[14px] font-medium">{{ title }}</div>
    <div v-if="description" class="text-ink-muted text-[13px] mt-1">{{ description }}</div>
    <div class="mt-4">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ title: string; description?: string }>()
</script>
