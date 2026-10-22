<template>
  <Select
    :model-value="semester.current?.id ?? ''"
    :options="semester.semesters.map(s => ({ value: s.id, label: s.name }))"
    @update:model-value="onChange"
  />
</template>

<script setup lang="ts">
import Select from '../ui/Select.vue'
import { useSemesterStore } from '../../stores/semester'
import { useScheduleStore } from '../../stores/schedule'

const semester = useSemesterStore()
const schedule = useScheduleStore()

async function onChange(id: string) {
  await semester.setCurrent(id)
  await schedule.load(id)
}
</script>
