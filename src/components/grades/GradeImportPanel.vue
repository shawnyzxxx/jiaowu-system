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
      <div class="flex items-center justify-between mb-3">
        <div class="text-[14px] font-medium">导入成绩</div>
        <Button variant="outline" :disabled="!selectedCode" :loading="downloading" @click="downloadTemplate">
          下载成绩单模板
        </Button>
      </div>
      <div class="flex items-center gap-3 flex-wrap">
        <label class="flex-1 min-w-[240px]">
          <input type="file" accept="application/pdf,.csv" class="hidden" @change="onFile" />
          <div
            class="h-10 px-3 rounded-md border border-dashed border-line bg-surface flex items-center text-[13px] text-ink-muted cursor-pointer hover:border-primary transition-colors"
          >
            {{ fileName || '选择 PDF 或 CSV 文件（含 学号 + 成绩）' }}
          </div>
        </label>
        <Button :disabled="!fileName || !selectedCode" :loading="previewing" @click="preview">预览解析</Button>
        <Button :disabled="!parsed || !parsed.count" :loading="committing" @click="commit">确认入库</Button>
      </div>
      <div class="text-[12px] text-ink-muted mt-2">支持 PDF（教务导出的成绩单）或 CSV（下载模板填写后上传）</div>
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
const downloading = ref(false)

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

function isCsv(f: File) {
  return f.name.toLowerCase().endsWith('.csv')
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

async function importFile(dryRun: boolean): Promise<PdfImportResult> {
  const form = buildForm(dryRun)
  return isCsv(file.value!) ? grades.importCsv(form) : grades.importPdf(form)
}

async function preview() {
  previewing.value = true
  error.value = ''
  try {
    parsed.value = await importFile(true)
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
    const res = await importFile(false)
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

async function downloadTemplate() {
  if (!selectedCode.value || !semester.value) return
  downloading.value = true
  try {
    const roster = await grades.getRoster(selectedCode.value, semester.value)
    const lines = ['学号,姓名,成绩']
    for (const s of roster.students) lines.push(`${s.student_id},${s.name},`)
    const csv = '﻿' + lines.join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${selectedCourse.value?.course_name ?? '成绩单'}-${semester.value}.csv`
    a.click()
    URL.revokeObjectURL(url)
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    downloading.value = false
  }
}
</script>
