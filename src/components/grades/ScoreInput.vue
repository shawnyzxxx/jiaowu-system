<template>
  <div class="flex items-center gap-2">
    <input
      type="number"
      min="0"
      max="100"
      :value="modelValue ?? ''"
      class="w-20 h-9 px-2 rounded-md border border-line text-[13px] outline-none focus:border-primary text-center"
      @input="onInput"
    />
    <span class="text-[12px] text-ink-muted w-24">{{ label }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { scoreToGpa, scoreToLevel } from '../../lib/gpa'

const props = defineProps<{ modelValue: number | null }>()
const emit = defineEmits<{ (e: 'update:modelValue', v: number | null): void }>()

const label = computed(() => {
  if (props.modelValue == null) return ''
  return `${scoreToLevel(props.modelValue)} · ${scoreToGpa(props.modelValue).toFixed(1)}`
})

function onInput(e: Event) {
  const v = (e.target as HTMLInputElement).value
  if (v === '') return emit('update:modelValue', null)
  const n = Math.max(0, Math.min(100, Number(v)))
  emit('update:modelValue', n)
}
</script>
