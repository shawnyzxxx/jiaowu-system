<template>
  <div class="space-y-4">
    <Card>
      <div class="flex items-center gap-3">
        <span class="text-[13px] text-ink-soft shrink-0">选择课程</span>
        <Select :model-value="selectedId" :options="courseOptions" placeholder="请选择课程" @update:model-value="selectedId = $event" />
      </div>
    </Card>

    <Card v-if="roster" padding="none">
      <div class="flex items-center justify-between px-4 py-3 border-b border-line">
        <div>
          <div class="text-[14px] font-medium">{{ roster.course.name }}</div>
          <div class="text-[12px] text-ink-muted">{{ roster.classId }} · {{ roster.students.length }} 人</div>
        </div>
        <div class="flex gap-2">
          <Button variant="outline" :loading="saving" @click="saveDraft">保存草稿</Button>
          <Button :loading="publishing" @click="publish">发布成绩</Button>
        </div>
      </div>
      <div class="divide-y divide-line">
        <div v-for="s in roster.students" :key="s.id" class="flex items-center gap-4 px-4 py-3">
          <Avatar :name="s.name" :color="s.avatarColor" size="sm" />
          <div class="w-24 truncate text-[13px] font-medium">{{ s.name }}</div>
          <div class="flex-1 text-[12px] text-ink-muted truncate">{{ s.id }}</div>
          <ScoreInput :model-value="scoreOf(s.id)" @update:model-value="v => setScore(s.id, v)" />
        </div>
      </div>
    </Card>
    <EmptyState v-else title="请选择课程开始录入成绩" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import Card from '../ui/Card.vue'
import Button from '../ui/Button.vue'
import Select from '../ui/Select.vue'
import Avatar from '../ui/Avatar.vue'
import EmptyState from '../ui/EmptyState.vue'
import ScoreInput from './ScoreInput.vue'
import { useGradesStore } from '../../stores/grades'
import { useToastStore } from '../../stores/toast'
import type { Grade } from '../../types'

const grades = useGradesStore()
const toast = useToastStore()

const selectedId = ref('')
const saving = ref(false)
const publishing = ref(false)
const scores = ref<Record<string, number>>({})

const courseOptions = computed(() => grades.rosters.map(r => ({ value: r.course.id, label: r.course.name })))
const roster = computed(() => grades.rosters.find(r => r.course.id === selectedId.value))

const gradeByStudent = computed(() => {
  const map: Record<string, Grade> = {}
  for (const g of roster.value?.grades ?? []) map[g.studentId] = g
  return map
})

watch(courseOptions, opts => {
  if (!selectedId.value && opts.length) selectedId.value = opts[0].value
})

function scoreOf(studentId: string): number | null {
  const g = gradeByStudent.value[studentId]
  if (!g) return null
  return scores.value[g.id] ?? g.score
}
function setScore(studentId: string, v: number | null) {
  const g = gradeByStudent.value[studentId]
  if (!g) return
  scores.value[g.id] = v ?? 0
}

async function saveDraft() {
  saving.value = true
  try {
    for (const [gradeId, score] of Object.entries(scores.value)) {
      await grades.save(gradeId, score)
    }
    scores.value = {}
    toast.push('success', '草稿已保存')
  } finally {
    saving.value = false
  }
}
async function publish() {
  if (!roster.value) return
  publishing.value = true
  try {
    await grades.publish(roster.value.course.id)
    toast.push('success', '成绩已发布')
  } finally {
    publishing.value = false
  }
}
</script>
