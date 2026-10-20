<template>
  <label class="block">
    <span v-if="label" class="block text-[13px] text-ink-soft mb-1.5">{{ label }}</span>
    <input
      :type="type"
      :value="modelValue"
      :placeholder="placeholder"
      class="w-full h-10 px-3 rounded-md border bg-white text-[14px] outline-none transition-colors focus:border-primary"
      :class="error ? 'border-error' : 'border-line'"
      @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    />
    <span v-if="error" class="block text-[12px] text-error mt-1">{{ error }}</span>
  </label>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{ modelValue: string; label?: string; type?: string; error?: string; placeholder?: string }>(),
  { type: 'text', label: '', error: '', placeholder: '' },
)
defineEmits<{ (e: 'update:modelValue', v: string): void }>()
</script>
