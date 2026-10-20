import { defineStore } from 'pinia'
import type { Grade } from '../types'
import type { RosterCourse } from '../services/grades'
import { useAuthStore } from './auth'
import * as gradesService from '../services/grades'

export const useGradesStore = defineStore('grades', {
  state: () => ({ myGrades: [] as Grade[], rosters: [] as RosterCourse[], loading: false }),
  actions: {
    async load() {
      const auth = useAuthStore()
      if (!auth.user) return
      this.loading = true
      try {
        if (auth.role === 'student') this.myGrades = await gradesService.getStudentGrades(auth.user.id)
        else if (auth.role === 'teacher') this.rosters = await gradesService.getCourseRoster(auth.user.id)
        else this.myGrades = await gradesService.getAllPublishedGrades()
      } finally {
        this.loading = false
      }
    },
    async save(gradeId: string, score: number) {
      await gradesService.saveGrade(gradeId, score)
      await this.load()
    },
    async publish(courseId: string) {
      const auth = useAuthStore()
      await gradesService.publishGrades(auth.user!.id, courseId)
      await this.load()
    },
  },
})
