<template>
  <div class="bg-white rounded-lg border border-line shadow-subtle overflow-hidden">
    <div class="flex items-center justify-between px-4 py-3 border-b border-line">
      <div class="text-[14px] font-medium">{{ title }}</div>
      <Select v-model="semesterId" :options="semesterOptions" placeholder="全部学期" />
    </div>

    <div v-if="filtered.length" class="overflow-x-auto">
      <table class="w-full text-[13px]">
        <thead>
          <tr class="text-left text-ink-soft border-b border-line">
            <th class="px-4 py-2.5 font-medium">课程</th>
            <th class="px-4 py-2.5 font-medium">学分</th>
            <th class="px-4 py-2.5 font-medium">成绩</th>
            <th class="px-4 py-2.5 font-medium">绩点</th>
            <th class="px-4 py-2.5 font-medium">等第</th>
            <th class="px-4 py-2.5 font-medium">学期</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="g in filtered" :key="g.id" class="border-b border-line last:border-0 hover:bg-surface">
            <td class="px-4 py-2.5">{{ g.course_name ?? g.course_code }}</td>
            <td class="px-4 py-2.5">{{ creditOf(g.course_code) }}</td>
            <td class="px-4 py-2.5 font-medium" :class="g.score < 60 ? 'text-error' : ''">{{ g.score }}</td>
            <td class="px-4 py-2.5">{{ g.grade_point != null ? g.grade_point.toFixed(1) : '-' }}</td>
            <td class="px-4 py-2.5">
              <Badge :color="levelColor(g.score)">{{ g.grade_level ?? '-' }}</Badge>
            </td>
            <td class="px-4 py-2.5 text-ink-muted">{{ semesterName(g.semester) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <EmptyState v-else title="暂无成绩" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { CourseRow, GradeRow } from '../../api/types'
import { semesters } from '../../mock/semesters'
import Select from '../ui/Select.vue'
import Badge from '../ui/Badge.vue'
import EmptyState from '../ui/EmptyState.vue'

const props = withDefaults(defineProps<{ grades: GradeRow[]; courses: CourseRow[]; title?: string }>(), {
  title: '成绩列表',
})

const semesterId = ref('')
const semesterOptions = semesters.map(s => ({ value: s.id, label: s.name }))

const filtered = computed(() => (semesterId.value ? props.grades.filter(g => g.semester === semesterId.value) : props.grades))

const creditOf = (code: string) => props.courses.find(c => c.course_code === code)?.credit ?? 0
const semesterName = (id: string | null) => semesters.find(s => s.id === id)?.name ?? id ?? '-'
function levelColor(score: number) {
  if (score >= 90) return 'green'
  if (score >= 80) return 'blue'
  if (score >= 70) return 'gray'
  if (score >= 60) return 'amber'
  return 'red'
}
</script>
