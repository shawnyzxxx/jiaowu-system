<template>
  <header class="h-14 shrink-0 bg-white border-b border-line flex items-center justify-between px-6">
    <div class="flex items-center gap-2 min-w-0">
      <h1 class="text-[15px] font-semibold">{{ route.meta.title ?? '' }}</h1>
      <span class="text-[12px] text-ink-muted truncate">明德大学智慧教务系统</span>
    </div>
    <div class="text-[12px] text-ink-muted shrink-0">{{ today }}</div>
  </header>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const today = computed(() => {
  const d = new Date()
  const w = ['日', '一', '二', '三', '四', '五', '六'][d.getDay()]
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 星期${w}`
})
</script>
