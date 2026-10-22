import { defineStore } from 'pinia'
import type { ScheduleRow } from '../api/types'
import { useAuthStore } from './auth'
import * as scheduleService from '../services/schedule'

export const useScheduleStore = defineStore('schedule', {
  state: () => ({ entries: [] as ScheduleRow[], loading: false }),
  actions: {
    async load(semesterId?: string) {
      const auth = useAuthStore()
      const user = auth.user
      if (!user) return
      this.loading = true
      try {
        if (user.role === 'student') this.entries = await scheduleService.getStudentSchedule(user.id, semesterId)
        else if (user.role === 'teacher') this.entries = await scheduleService.getTeacherSchedule(user.id, semesterId)
        else this.entries = await scheduleService.getAllSchedule(semesterId)
      } finally {
        this.loading = false
      }
    },
  },
})
