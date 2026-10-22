<template>
  <Card padding="none">
    <div class="px-4 py-3 border-b border-line text-[14px] font-medium">通知公告</div>
    <div class="divide-y divide-line">
      <div v-for="n in list" :key="n.id" class="px-4 py-3">
        <div class="flex items-center gap-2">
          <span class="text-[13px] font-medium">{{ n.title }}</span>
          <Badge v-if="n.target_role" color="blue">{{ roleLabel(n.target_role) }}</Badge>
        </div>
        <div class="text-[12px] text-ink-muted mt-1">{{ n.content }}</div>
        <div class="text-[11px] text-ink-muted mt-1">{{ n.created_at }}</div>
      </div>
    </div>
  </Card>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import Card from '../ui/Card.vue'
import Badge from '../ui/Badge.vue'
import { getNotifications } from '../../services/notifications'
import type { NotificationRow } from '../../api/types'

const list = ref<NotificationRow[]>([])

function roleLabel(r: string) {
  return { student: '学生', teacher: '教师' }[r] ?? r
}

onMounted(async () => {
  try {
    list.value = await getNotifications()
  } catch {
    list.value = []
  }
})
</script>
