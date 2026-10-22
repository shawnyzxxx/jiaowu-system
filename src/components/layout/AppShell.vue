<template>
  <div class="flex h-full">
    <Sidebar />
    <div class="flex-1 flex flex-col min-w-0">
      <Topbar />
      <main class="flex-1 overflow-auto p-6">
        <NotificationCarousel v-if="auth.role !== 'admin'" class="mb-5" />
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import Sidebar from './Sidebar.vue'
import Topbar from './Topbar.vue'
import NotificationCarousel from '../notification/NotificationCarousel.vue'
import { useAuthStore } from '../../stores/auth'

const auth = useAuthStore()
</script>
