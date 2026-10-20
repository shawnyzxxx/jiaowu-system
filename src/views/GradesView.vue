<template>
  <AppShell>
    <template v-if="auth.role === 'student'">
      <GpaSummary :grades="grades.myGrades" class="mb-4" />
      <GradeTable :grades="grades.myGrades" title="我的成绩" />
    </template>
    <GradeEntryForm v-else-if="auth.role === 'teacher'" />
    <GradeTable v-else :grades="grades.myGrades" title="全校成绩" />
  </AppShell>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import AppShell from '../components/layout/AppShell.vue'
import GpaSummary from '../components/grades/GpaSummary.vue'
import GradeTable from '../components/grades/GradeTable.vue'
import GradeEntryForm from '../components/grades/GradeEntryForm.vue'
import { useGradesStore } from '../stores/grades'
import { useAuthStore } from '../stores/auth'

const grades = useGradesStore()
const auth = useAuthStore()

onMounted(() => grades.load())
</script>
