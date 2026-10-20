<template>
  <div class="inline-flex items-center gap-1 p-1 rounded-lg bg-surface">
    <button
      v-for="o in options"
      :key="o.value"
      class="px-3 h-8 rounded-md text-[13px] transition-colors"
      :class="modelValue === o.value ? 'bg-white shadow-subtle text-ink font-medium' : 'text-ink-soft hover:text-ink'"
      @click="$emit('update:modelValue', o.value)"
    >
      {{ o.label }}
    </button>
  </div>
</template>

<script setup lang="ts">
defineProps<{ modelValue: string; options: { value: string; label: string }[] }>()
defineEmits<{ (e: 'update:modelValue', v: string): void }>()
</script>
