<template>
  <AppShell>
    <template v-if="auth.role === 'student'">
      <GpaSummary :grades="grades.myGrades" :courses="grades.allCourses" class="mb-4" />
      <GradeTable :grades="grades.myGrades" :courses="grades.allCourses" title="我的成绩" />
    </template>
    <GradeImportPanel v-else-if="auth.role === 'teacher'" />
    <GradeTable v-else :grades="grades.myGrades" :courses="grades.allCourses" title="全校成绩" />
  </AppShell>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import AppShell from '../components/layout/AppShell.vue'
import GpaSummary from '../components/grades/GpaSummary.vue'
import GradeTable from '../components/grades/GradeTable.vue'
import GradeImportPanel from '../components/grades/GradeImportPanel.vue'
import { useGradesStore } from '../stores/grades'
import { useAuthStore } from '../stores/auth'

const grades = useGradesStore()
const auth = useAuthStore()

onMounted(() => grades.load())
</script>
