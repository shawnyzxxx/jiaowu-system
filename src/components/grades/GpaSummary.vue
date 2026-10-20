<template>
  <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
    <StatCard label="平均学分绩点" :value="gpa.toFixed(2)" hint="加权平均" />
    <StatCard label="总学分" :value="totalCredits" />
    <StatCard label="已修课程" :value="count" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import StatCard from '../ui/StatCard.vue'
import type { Grade } from '../../types'
import { calcAverageGpa } from '../../lib/gpa'
import { courses } from '../../mock/courses'

const props = defineProps<{ grades: Grade[] }>()

const creditOf = (g: Grade) => courses.find(c => c.id === g.courseId)?.credits ?? 0

const gpa = computed(() => calcAverageGpa(props.grades.map(g => ({ score: g.score, credits: creditOf(g) }))))
const totalCredits = computed(() => props.grades.reduce((s, g) => s + creditOf(g), 0))
const count = computed(() => props.grades.length)
</script>
