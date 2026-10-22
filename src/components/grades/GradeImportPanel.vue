<template>
  <div class="space-y-4">
    <Card>
      <div class="flex items-center gap-3 flex-wrap">
        <span class="text-[13px] text-ink-soft shrink-0">选择课程</span>
        <Select v-model="selectedCode" :options="courseOptions" placeholder="请选择课程" class="min-w-[220px]" />
        <span class="text-[13px] text-ink-soft shrink-0">学期</span>
        <Select v-model="semester" :options="semesterOptions" class="min-w-[200px]" />
      </div>
    </Card>

    <Card>
      <div class="text-[14px] font-medium mb-3">导入成绩（PDF）</div>
      <div class="flex items-center gap-3 flex-wrap">
        <label class="flex-1 min-w-[240px]">
          <input type="file" accept="application/pdf" class="hidden" @change="onFile" />
          <div
            class="h-10 px-3 rounded-md border border-dashed border-line bg-surface flex items-center text-[13px] text-ink-muted cursor-pointer hover:border-primary transition-colors"
          >
            {{ fileName || '选择 PDF 文件（含 学号 + 成绩）' }}
          </div>
        </label>
        <Button :disabled="!fileName || !selectedCode" :loading="previewing" @click="preview">预览解析</Button>
        <Button :disabled="!parsed || !parsed.count" :loading="committing" @click="commit">确认入库</Button>
      </div>
      <div v-if="error" class="text-[12px] text-error mt-2">{{ error }}</div>
      <div v-if="parsed" class="mt-4">
        <div class="text-[13px] text-ink-soft mb-2">解析出 {{ parsed.count }} 条（预览，尚未入库）</div>
        <div class="max-h-64 overflow-auto rounded-md border border-line">
          <table class="w-full text-[13px]">
            <thead>
              <tr class="text-left text-ink-soft border-b border-line bg-surface">
                <th class="px-3 py-2 font-medium">学号</th>
                <th class="px-3 py-2 font-medium">姓名</th>
                <th class="px-3 py-2 font-medium">成绩</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(r, i) in parsed.rows" :key="i" class="border-b border-line last:border-0">
                <td class="px-3 py-2">{{ r.student_id }}</td>
                <td class="px-3 py-2">{{ r.name }}</td>
                <td class="px-3 py-2 font-medium">{{ r.score }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </Card>

    <GradeTable :grades="courseGrades" :courses="grades.allCourses" :title="`本课程已录入成绩（${selectedCode || '未选择'}）`" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import Card from '../ui/Card.vue'
import Button from '../ui/Button.vue'
import Select from '../ui/Select.vue'
import GradeTable from './GradeTable.vue'
import { useGradesStore } from '../../stores/grades'
import { useAuthStore } from '../../stores/auth'
import { useToastStore } from '../../stores/toast'
import { semesters } from '../../mock/semesters'
import type { PdfImportResult } from '../../api/types'

const grades = useGradesStore()
const auth = useAuthStore()
const toast = useToastStore()

const selectedCode = ref('')
const semester = ref(semesters.find(s => s.current)?.id ?? '')
const fileName = ref('')
const file = ref<File | null>(null)
const parsed = ref<PdfImportResult | null>(null)
const error = ref('')
const previewing = ref(false)
const committing = ref(false)

const courseOptions = computed(() => grades.courses.map(c => ({ value: c.course_code, label: `${c.course_name}（${c.course_code}）` })))
const selectedCourse = computed(() => grades.courses.find(c => c.course_code === selectedCode.value))
const semesterOptions = semesters.map(s => ({ value: s.id, label: s.name }))
const courseGrades = computed(() =>
  grades.teacherGrades.filter(g => g.course_code === selectedCode.value && g.semester === semester.value),
)

function onFile(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0] ?? null
  file.value = f
  fileName.value = f?.name ?? ''
  parsed.value = null
  error.value = ''
}

function buildForm(dryRun: boolean): FormData {
  const form = new FormData()
  form.set('file', file.value!)
  form.set('course_code', selectedCode.value)
  form.set('course_name', selectedCourse.value?.course_name ?? '')
  form.set('semester', semester.value)
  form.set('teacher_id', auth.user!.id)
  form.set('dry_run', String(dryRun))
  return form
}

async function preview() {
  previewing.value = true
  error.value = ''
  try {
    parsed.value = await grades.importPdf(buildForm(true))
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    previewing.value = false
  }
}

async function commit() {
  committing.value = true
  error.value = ''
  try {
    const res = await grades.importPdf(buildForm(false))
    toast.push('success', `已导入 ${res.count} 条成绩`)
    parsed.value = null
    file.value = null
    fileName.value = ''
    await grades.reloadTeacherGrades()
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    committing.value = false
  }
}
</script>
