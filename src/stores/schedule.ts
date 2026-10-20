import { defineStore } from 'pinia'
import type { ScheduleEntry } from '../types'
import { useAuthStore } from './auth'
import * as scheduleService from '../services/schedule'

export const useScheduleStore = defineStore('schedule', {
  state: () => ({ entries: [] as ScheduleEntry[], loading: false }),
  actions: {
    async load() {
      const auth = useAuthStore()
      if (!auth.user) return
      this.loading = true
      try {
        if (auth.role === 'student') this.entries = await scheduleService.getStudentSchedule(auth.user.id)
        else if (auth.role === 'teacher') this.entries = await scheduleService.getTeacherSchedule(auth.user.id)
        else this.entries = await scheduleService.getAllSchedule()
      } finally {
        this.loading = false
      }
    },
  },
})
