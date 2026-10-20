<template>
  <button
    class="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-md text-[14px] font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    :class="variantClass"
    :disabled="disabled || loading"
    @click="$emit('click', $event)"
  >
    <span v-if="loading" class="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
    <slot />
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{ variant?: 'primary' | 'outline' | 'ghost' | 'danger'; loading?: boolean; disabled?: boolean; block?: boolean }>(),
  { variant: 'primary', loading: false, disabled: false, block: false },
)
defineEmits<{ (e: 'click', ev: MouseEvent): void }>()

const variantClass = computed(() => {
  const v = {
    primary: 'bg-primary text-white hover:bg-primary-hover',
    outline: 'border border-line bg-white text-ink hover:bg-surface',
    ghost: 'text-ink-soft hover:bg-surface',
    danger: 'bg-error text-white hover:opacity-90',
  }[props.variant]
  return `${v} ${props.block ? 'w-full' : ''}`
})
</script>
