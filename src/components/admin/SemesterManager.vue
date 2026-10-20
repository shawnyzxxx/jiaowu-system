<template>
  <Card padding="none">
    <div class="px-4 py-3 border-b border-line text-[14px] font-medium">学期管理</div>
    <div class="divide-y divide-line">
      <div v-for="s in semester.semesters" :key="s.id" class="flex items-center justify-between px-4 py-3">
        <div class="flex items-center gap-2">
          <span class="text-[13px]">{{ s.name }}</span>
          <Badge v-if="s.id === semester.current?.id" color="green">当前</Badge>
        </div>
        <Button v-if="s.id !== semester.current?.id" variant="outline" @click="setCurrent(s.id)">设为当前</Button>
      </div>
    </div>
  </Card>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import Card from '../ui/Card.vue'
import Badge from '../ui/Badge.vue'
import Button from '../ui/Button.vue'
import { useSemesterStore } from '../../stores/semester'

const semester = useSemesterStore()
onMounted(() => {
  if (!semester.semesters.length) semester.init()
})
async function setCurrent(id: string) {
  await semester.setCurrent(id)
}
</script>
