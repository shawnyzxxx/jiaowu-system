<template>
  <div v-if="items.length" class="relative overflow-hidden rounded-lg border border-line bg-white shadow-subtle">
    <div class="flex items-center gap-3 px-4 py-3">
      <span class="shrink-0 inline-flex items-center px-2 py-0.5 rounded-md bg-primary-soft text-primary text-[12px] font-medium">通知</span>
      <div class="flex-1 min-w-0 overflow-hidden">
        <Transition name="fade" mode="out-in">
          <div :key="current" class="truncate">
            <span class="text-[13px] font-medium">{{ items[current]?.title }}</span>
            <span class="text-[13px] text-ink-soft ml-2">{{ items[current]?.content }}</span>
          </div>
        </Transition>
      </div>
      <div class="flex items-center gap-1 shrink-0">
        <button
          v-for="(n, i) in items"
          :key="n.id"
          class="w-1.5 h-1.5 rounded-full transition-colors"
          :class="i === current ? 'bg-primary' : 'bg-line'"
          @click="current = i"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useAuthStore } from '../../stores/auth'
import { getNotifications } from '../../services/notifications'
import type { NotificationRow } from '../../api/types'

const auth = useAuthStore()
const items = ref<NotificationRow[]>([])
const current = ref(0)
let timer: number | undefined

onMounted(async () => {
  try {
    items.value = await getNotifications(auth.role ?? undefined)
  } catch {
    items.value = []
  }
  if (items.value.length > 1) {
    timer = window.setInterval(() => {
      current.value = (current.value + 1) % items.value.length
    }, 5000)
  }
})

onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
})
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
