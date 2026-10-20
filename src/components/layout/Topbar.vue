<template>
  <header class="h-14 shrink-0 bg-white border-b border-line flex items-center justify-between px-6">
    <h1 class="text-[15px] font-semibold">{{ route.meta.title ?? '' }}</h1>
  </header>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'

const route = useRoute()
</script>
