<template>
  <div class="bg-white rounded-lg border border-line shadow-subtle p-4">
    <div class="text-[13px] text-ink-soft">{{ label }}</div>
    <div class="text-[24px] font-semibold mt-1">{{ value }}</div>
    <div v-if="hint" class="text-[12px] text-ink-muted mt-1">{{ hint }}</div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ label: string; value: string | number; hint?: string }>()
</script>
