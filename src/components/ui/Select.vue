<template>
  <select
    :value="modelValue"
    class="h-9 px-3 rounded-md border border-line bg-white text-[14px] outline-none focus:border-primary"
    @change="$emit('update:modelValue', ($event.target as HTMLSelectElement).value)"
  >
    <option v-if="placeholder" value="" disabled>{{ placeholder }}</option>
    <option v-for="o in options" :key="o.value" :value="o.value">{{ o.label }}</option>
  </select>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{ modelValue: string; options: { value: string; label: string }[]; placeholder?: string }>(),
  { placeholder: '' },
)
defineEmits<{ (e: 'update:modelValue', v: string): void }>()
</script>
