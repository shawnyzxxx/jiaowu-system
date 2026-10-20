<template>
  <div class="bg-white rounded-lg border border-line shadow-subtle overflow-auto">
    <div class="min-w-[760px] grid grid-cols-[56px_repeat(7,1fr)]">
      <div class="h-10 flex items-center justify-center text-[12px] text-ink-muted border-b border-r border-line bg-surface">节次</div>
      <div
        v-for="d in 7"
        :key="d"
        class="h-10 flex items-center justify-center text-[13px] font-medium border-b border-line"
        :class="d < 7 ? 'border-r' : ''"
      >
        周{{ ['一', '二', '三', '四', '五', '六', '日'][d - 1] }}
      </div>

      <template v-for="slot in 8" :key="slot">
        <div class="h-[76px] flex items-center justify-center text-[12px] text-ink-muted border-b border-r border-line bg-surface">
          {{ slot }}
        </div>
        <div v-for="d in 7" :key="d" class="h-[76px] p-1 border-b border-line" :class="d < 7 ? 'border-r' : ''">
          <CourseCard v-for="e in entriesAt(d, slot)" :key="e.id" :entry="e" :show-class="showClass" />
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { ScheduleEntry } from '../../types'
import CourseCard from './CourseCard.vue'

const props = withDefaults(defineProps<{ entries: ScheduleEntry[]; showClass?: boolean }>(), { showClass: false })

const byCell = computed(() => {
  const map: Record<string, ScheduleEntry[]> = {}
  for (const e of props.entries) {
    const key = `${e.dayOfWeek}-${e.startSlot}`
    ;(map[key] ??= []).push(e)
  }
  return map
})

function entriesAt(d: number, slot: number): ScheduleEntry[] {
  return byCell.value[`${d}-${slot}`] ?? []
}
</script>
