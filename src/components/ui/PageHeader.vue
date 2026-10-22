<template>
  <div class="mb-5">
    <h1 class="text-[20px] font-semibold">{{ title }}</h1>
    <p v-if="description" class="text-[13px] text-ink-muted mt-1">{{ description }}</p>
  </div>
</template>

<script setup lang="ts">
defineProps<{ title: string; description?: string }>()
</script>
