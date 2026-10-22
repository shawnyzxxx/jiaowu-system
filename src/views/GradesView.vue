<template>
  <AppShell>
    <PageHeader :title="header.title" :description="header.description" />
    <template v-if="auth.role === 'student'">
      <GpaSummary :grades="grades.myGrades" :courses="grades.allCourses" class="mb-4" />
      <GradeTable :grades="grades.myGrades" :courses="grades.allCourses" title="我的成绩" />
    </template>
    <template v-else-if="auth.role === 'teacher'">
      <AiImportPanel class="mb-4" />
      <GradeImportPanel />
    </template>
    <GradeTable v-else :grades="grades.myGrades" :courses="grades.allCourses" title="全校成绩" />
  </AppShell>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import AppShell from '../components/layout/AppShell.vue'
import PageHeader from '../components/ui/PageHeader.vue'
import GpaSummary from '../components/grades/GpaSummary.vue'
import GradeTable from '../components/grades/GradeTable.vue'
import GradeImportPanel from '../components/grades/GradeImportPanel.vue'
import AiImportPanel from '../components/grades/AiImportPanel.vue'
import { useGradesStore } from '../stores/grades'
import { useAuthStore } from '../stores/auth'

const grades = useGradesStore()
const auth = useAuthStore()

const header = computed(() => {
  if (auth.role === 'teacher') return { title: '成绩录入', description: '选择课程与学期，上传 PDF 成绩单导入成绩' }
  if (auth.role === 'admin') return { title: '全校成绩', description: '查看全校学生的成绩记录' }
  return { title: '我的成绩', description: '查看各学期成绩、绩点与学分' }
})

onMounted(() => grades.load())
</script>
