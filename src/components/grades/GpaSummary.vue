<template>
  <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
    <StatCard label="平均学分绩点" :value="gpa.toFixed(2)" hint="加权平均" />
    <StatCard label="总学分" :value="totalCredits" />
    <StatCard label="已修课程" :value="grades.length" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import StatCard from '../ui/StatCard.vue'
import type { CourseRow, GradeRow } from '../../api/types'

const props = defineProps<{ grades: GradeRow[]; courses: CourseRow[] }>()

const creditOf = (g: GradeRow) => props.courses.find(c => c.course_code === g.course_code)?.credit ?? 0

const gpa = computed(() => {
  const total = props.grades.reduce((s, g) => s + creditOf(g), 0)
  if (total === 0) return 0
  const weighted = props.grades.reduce((s, g) => s + (g.grade_point ?? 0) * creditOf(g), 0)
  return Math.round((weighted / total) * 100) / 100
})
const totalCredits = computed(() => props.grades.reduce((s, g) => s + creditOf(g), 0))
</script>
