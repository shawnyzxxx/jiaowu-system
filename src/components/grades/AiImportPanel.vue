<template>
  <Card>
    <div class="mb-3">
      <div class="text-[14px] font-medium">智能识别导入</div>
      <div class="text-[12px] text-ink-muted mt-0.5">上传 PDF，AI 自动识别姓名 / 班级 / 课程 / 学期 / 成绩，自动建学生和课程</div>
    </div>

    <div class="flex items-center gap-3 flex-wrap">
      <label class="flex-1 min-w-[240px]">
        <input type="file" accept="application/pdf" class="hidden" @change="onFile" />
        <div
          class="h-10 px-3 rounded-md border border-dashed border-line bg-surface flex items-center text-[13px] text-ink-muted cursor-pointer hover:border-primary transition-colors"
        >
          {{ fileName || '选择 PDF 成绩单' }}
        </div>
      </label>
      <Button :disabled="!fileName" :loading="previewing" @click="preview">识别预览</Button>
      <Button :disabled="!result || !result.count" :loading="importing" @click="importNow">确认入库</Button>
    </div>

    <div v-if="error" class="text-[12px] text-error mt-2">{{ error }}</div>

    <div v-if="result" class="mt-4">
      <div class="text-[13px] text-ink-soft mb-2">识别出 {{ result.count }} 条{{ result.dryRun ? '（预览，未入库）' : '' }}</div>
      <div class="max-h-64 overflow-auto rounded-md border border-line">
        <table class="w-full text-[13px]">
          <thead>
            <tr class="text-left text-ink-soft border-b border-line bg-surface">
              <th class="px-3 py-2 font-medium">学号</th>
              <th class="px-3 py-2 font-medium">姓名</th>
              <th class="px-3 py-2 font-medium">课程</th>
              <th class="px-3 py-2 font-medium">成绩</th>
              <th class="px-3 py-2 font-medium">学期</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(r, i) in result.rows" :key="i" class="border-b border-line last:border-0">
              <td class="px-3 py-2">{{ r.student_id }}</td>
              <td class="px-3 py-2">{{ r.name }}</td>
              <td class="px-3 py-2">{{ r.course }}</td>
              <td class="px-3 py-2 font-medium">{{ r.score }}</td>
              <td class="px-3 py-2 text-ink-muted">{{ r.semester }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </Card>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import Card from '../ui/Card.vue'
import Button from '../ui/Button.vue'
import { importAi } from '../../services/grades'
import { useGradesStore } from '../../stores/grades'
import { useToastStore } from '../../stores/toast'
import type { AiImportResult } from '../../api/types'

const grades = useGradesStore()
const toast = useToastStore()

const fileName = ref('')
const file = ref<File | null>(null)
const result = ref<AiImportResult | null>(null)
const error = ref('')
const previewing = ref(false)
const importing = ref(false)

function onFile(e: Event) {
  const f = (e.target as HTMLInputElement).files?.[0] ?? null
  file.value = f
  fileName.value = f?.name ?? ''
  result.value = null
  error.value = ''
}

function buildForm(dryRun: boolean): FormData {
  const form = new FormData()
  form.set('file', file.value!)
  form.set('dry_run', String(dryRun))
  return form
}

async function preview() {
  previewing.value = true
  error.value = ''
  try {
    result.value = await importAi(buildForm(true))
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    previewing.value = false
  }
}

async function importNow() {
  importing.value = true
  error.value = ''
  try {
    const res = await importAi(buildForm(false))
    toast.push('success', `已导入 ${res.count} 条成绩`)
    result.value = null
    file.value = null
    fileName.value = ''
    await grades.load()
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    importing.value = false
  }
}
</script>
