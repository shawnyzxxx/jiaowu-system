import { defineStore } from 'pinia'
import type { Semester } from '../types'
import * as semesterService from '../services/semester'

export const useSemesterStore = defineStore('semester', {
  state: () => ({ semesters: [] as Semester[], current: null as Semester | null, loading: false }),
  actions: {
    async init() {
      this.semesters = await semesterService.getSemesters()
      this.current = await semesterService.getCurrentSemester()
    },
    async setCurrent(id: string) {
      await semesterService.setCurrentSemester(id)
      this.current = this.semesters.find(s => s.id === id) ?? null
    },
  },
})
